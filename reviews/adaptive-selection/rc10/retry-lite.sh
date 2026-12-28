set -eu
cd "$(dirname "$0")"
here=$PWD
cd ../../rc10-verify
python3 -m http.server 8765 --bind 127.0.0.1 >"$here/lite-http.log" 2>&1 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
sleep 1
kill -0 "$pid"
cmp audit.html <(curl -fsS http://127.0.0.1:8765/audit.html)
NODE_OPTIONS="--require=$here/fallback.cjs" node src/tests/lite_map.js 390 844 m >"$here/lite-retry.log" 2>&1
