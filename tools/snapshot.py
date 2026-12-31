"""Fetch the latest GB generation snapshot from Elexon BMRS and print it as JSON
in the shape the map's live mode reads (same logic as fetchLive() in index.html)."""
import json, time, urllib.request, datetime as dt
API = "https://data.elexon.co.uk/bmrs/api/v1"
def get(p):
    # one more try: a single failed request would otherwise cost every station its figure
    try: return json.load(urllib.request.urlopen(API + p, timeout=30))
    except Exception: time.sleep(2); return json.load(urllib.request.urlopen(API + p, timeout=30))
rows = get("/datasets/FUELINST?format=json")["data"]
at = max(r["startTime"] for r in rows)
fuel = {r["fuelType"]: r["generation"] for r in rows if r["startTime"] == at}
now = dt.datetime.now(dt.timezone.utc); f = now - dt.timedelta(hours=8)
iso = lambda d: d.strftime("%Y-%m-%dT%H:%MZ")
ws = {}
try:
    for r in get(f"/generation/actual/per-type/wind-and-solar?from={iso(f)}&to={iso(now)}&format=json")["data"]:
        k = r["psrType"]
        if r["quantity"] is None: continue
        if k not in ws or r["startTime"] > ws[k]["startTime"]: ws[k] = r
except Exception: pass
q = lambda k: ws[k]["quantity"] if k in ws else None
# unit outputs now: physical notification, overridden by the latest National Grid acceptance in force
import os, urllib.parse
# the station-to-unit list: from parts/bmu.js in the source folder, or from the built index.html in the site repo
_root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
_src = os.path.join(_root, "parts", "bmu.js")
if os.path.exists(_src):
    B = json.loads(open(_src).read().split("const BMU=", 1)[1].rstrip().rstrip(";"))
else:
    import re
    B = json.loads(re.search(r"const BMU=(\{.*?\});", open(os.path.join(_root, "index.html")).read()).group(1))
ids = sorted({u for v in B.values() for u in v})
# Elexon returns the instructions (BOALF) that START inside the time asked for, not all those in force.
# So look back further than any lasts: the longest found was 88 minutes (same as ORDERS_BACK in live.js)
BACK = dt.timedelta(hours=2)
# plans (PN) and instructions (BOALF) for every unit, 70 at a time. If either request for a batch fails, those units are listed in `off` and get no
# figure: without its instructions a running station would look stopped. The other batches keep theirs (same as unitRows in live.js)
def unit_rows(start, end):
    pn, bo, off = [], [], []
    for i in range(0, len(ids), 70):
        b = ids[i:i+70]; q = "&".join("bmUnit=" + urllib.parse.quote(u) for u in b)
        try: p, o = [get(f"/datasets/{ds}/stream?from={iso(start - back)}&to={iso(end)}&{q}") for ds, back in (("PN", dt.timedelta(0)), ("BOALF", BACK))]
        except Exception: off += b; continue
        pn += p; bo += o
    if len(off) == len(ids): raise RuntimeError("no units")
    return pn, bo, off
P = lambda s: dt.datetime.fromisoformat(s.replace("Z", "+00:00"))
def lvl(r):
    a, b = P(r["timeFrom"]), P(r["timeTo"])
    if not a <= now <= b: return None
    return r["levelFrom"] + (r["levelTo"] - r["levelFrom"]) * ((now - a) / (b - a) if b > a else 0)
units, acc, pf, units_off = {}, {}, {}, []
try:
    pn, bo, units_off = unit_rows(now - dt.timedelta(minutes=1), now + dt.timedelta(minutes=1))
    for r in pn:
        v = lvl(r); f0 = P(r["timeFrom"])
        if v is not None and f0 >= pf.get(r["bmUnit"], f0): units[r["bmUnit"]] = v; pf[r["bmUnit"]] = f0
    for r in bo:
        v = lvl(r)
        if v is None: continue
        k = (r.get("acceptanceTime") or "", r.get("acceptanceNumber") or 0)
        if r["bmUnit"] not in acc or k > acc[r["bmUnit"]]: acc[r["bmUnit"]] = k; units[r["bmUnit"]] = v
    units = {k: round(v) for k, v in units.items()}
except Exception: units, units_off = {}, []
# 24-hour history for the replay slider: national mix every 5 minutes, wind and solar half-hourly, units every 30 minutes
def history():
    ms = lambda s: int(P(s).timestamp() * 1000)
    t1 = int(now.timestamp() // 300 * 300 * 1000); t0 = t1 - 24 * 3600 * 1000
    di = lambda m: dt.datetime.fromtimestamp(m / 1000, dt.timezone.utc)
    rows = get(f"/datasets/FUELINST/stream?publishDateTimeFrom={iso(di(t0))}&publishDateTimeTo={iso(di(t1 + 300000))}")
    N = (t1 - t0) // 300000 + 1; f = {}
    for r in rows:
        i = round((ms(r["startTime"]) - t0) / 300000)
        if 0 <= i < N: f.setdefault(r["fuelType"], [None] * N)[i] = r["generation"]
    n = N
    while n > 0 and not any(a[n - 1] is not None for a in f.values()): n -= 1
    for k in f:
        a = f[k][:n]; z = next((x for x in a if x is not None), 0)
        for i in range(n):
            if a[i] is None: a[i] = a[i - 1] if i else z
        f[k] = a
    ws = {"off": [], "on": [], "solar": []}; K = {"Wind Offshore": "off", "Wind Onshore": "on", "Solar": "solar"}
    try:
        for r in get(f"/generation/actual/per-type/wind-and-solar?from={iso(di(t0 - 4 * 3600000))}&to={iso(di(t1))}&format=json")["data"]:
            if r["psrType"] in K and r["quantity"] is not None: ws[K[r["psrType"]]].append([ms(r["startTime"]) + 900000, r["quantity"]])
    except Exception: pass
    for k in ws: ws[k].sort()
    u = None
    try:
        hpn, hbo, hoff = unit_rows(di(t0), di(t1 + 300000))
        by = {}
        for k, rr in (("p", hpn), ("b", hbo)):
            for r in rr:
                by.setdefault(r["bmUnit"], {"p": [], "b": []})[k].append((ms(r["timeFrom"]), ms(r["timeTo"]), r["levelFrom"], r["levelTo"], (r.get("acceptanceTime") or "", r.get("acceptanceNumber") or 0)))
        def lv(sg, t):
            if not sg[0] <= t <= sg[1]: return None
            return sg[2] + (sg[3] - sg[2]) * ((t - sg[0]) / (sg[1] - sg[0]) if sg[1] > sg[0] else 0)
        uids = sorted(by); step = 1800000; v = []
        # half-hourly, and one more at the very end, so the last moments aren't up to 25 minutes old
        T = [t0 + i * step for i in range((n - 1) * 300000 // step + 1)]; end = t0 + (n - 1) * 300000
        for t in T + ([end] if end > T[-1] else []):
            row = []
            for x in uids:
                val = max(((sg[0], y) for sg in by[x]["p"] for y in [lv(sg, t)] if y is not None), default=(0, None))[1]; kk = None
                for sg in by[x]["b"]:
                    if kk is not None and sg[4] <= kk: continue
                    y = lv(sg, t)
                    if y is not None: val, kk = y, sg[4]
                row.append(None if val is None else round(val))
            v.append(row)
        u = {"t0": t0, "step": step, "ids": uids, "v": v, "off": hoff, **({"end": end} if end > T[-1] else {})}
    except Exception: pass
    return {"t0": t0, "step": 300000, "f": f, "n": n, "ws": ws, "u": u}
# carbon intensity: national and regional, half-hourly over the last 24 hours (same shape as ciBuild() in the page)
def carbon():
    C = "https://api.carbonintensity.org.uk"; n_ = iso(now)
    g = lambda p: json.load(urllib.request.urlopen(C + p, timeout=30))["data"]
    nat = g(f"/intensity/{n_}/pt24h"); reg = [d for d in g(f"/regional/intensity/{n_}/pt24h") if len(d.get("regions", [])) >= 14]
    idx = ["very low", "low", "moderate", "high", "very high"]
    T = lambda s: int(P(s.replace("Z", ":00Z") if len(s) == 17 else s).timestamp() * 1000)
    nm = {T(d["from"]): d["intensity"] for d in nat}
    R = lambda d: sorted(d["regions"], key=lambda r: r["regionid"])[:14]
    t = [T(d["from"]) for d in reg]
    ii = lambda s: idx.index(s) if s in idx else -1
    return {"t": t, "fuels": [m["fuel"] for m in R(reg[0])[0]["generationmix"]],
            "nat": [(nm[x].get("actual") if nm.get(x) and nm[x].get("actual") is not None else (nm[x]["forecast"] if nm.get(x) else None)) for x in t],
            "ni": [ii((nm.get(x) or {}).get("index")) for x in t],
            "r": [[r["intensity"]["forecast"] for r in R(d)] for d in reg], "ri": [[ii(r["intensity"]["index"]) for r in R(d)] for d in reg],
            "m": [[[round(m["perc"], 1) for m in r["generationmix"]] for r in R(d)] for d in reg]}
try: ci = carbon()
except Exception: ci = None
try: hist = history()
except Exception: hist = None
print(json.dumps({"at": at, "fuel": fuel, "off": q("Wind Offshore"), "on": q("Wind Onshore"),
  "solar": q("Solar"), "solarAt": ws.get("Solar", {}).get("startTime"), "src": "Elexon BMRS",
  "units": units or None, "unitsOff": units_off, "unitsAt": now.strftime("%Y-%m-%dT%H:%M:%SZ") if units else None,
  "fetched": now.strftime("%Y-%m-%dT%H:%M:%SZ"), "hist": hist, "ci": ci}, separators=(",", ":")))
