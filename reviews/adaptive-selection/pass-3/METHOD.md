# Pass three · audit trail

[Plan at 853fa0d](https://github.com/adnanr34/gb-power-map/blob/853fa0d1c2dc6ee6638322dabb705d246ce78fef/reviews/adaptive-selection/pass-3/PLAN.md) · [Frozen candidate at 39f7ea4](https://github.com/adnanr34/gb-power-map/blob/39f7ea4a4a6c082e9311ff021e494c8972c7d75b/reviews/adaptive-selection/pass-3/pass-3.patch) · [Stress correction at 58cf362](https://github.com/adnanr34/gb-power-map/blob/58cf362806b3514a7e3f2d3962ba2573d4dd3843/reviews/adaptive-selection/pass-3/refinement/standalone.patch)

The design was developed on a disposable copy of rc.4 using the recovered pass-two sources. Both saved diffs are self-contained against the original clean base. Apply only one per export. Codex changed only the isolated selection code, styles, settings and corresponding build hook. At 1379c00 the first build failed because the original compiler inserts extra towns by matching the literal city handler. The selection logic was committed before looking at any baseline outputs. After the first six phone baseline outputs were visible, the only candidate edit was to repair this insertion anchor. No candidate input had run. Use 39f7ea4, not the earlier intermediate commit.

A and B ran as separate processes, each phone then desktop. Their execution overlapped. Each A task preceded its corresponding B task. No synthetic timing comparison. The scripts use Playwright 1.62.0, Python 3.12, Linux Chromium 156.0.8078.79 and local Three.js. The [previous method](../validation/METHOD.md) explains audit rendering and the embedded 19 December 2026 15:50 UTC snapshot. Real tap and mouse events were sent to projected anchors. Scenarios, pin toggle, replay and layer changes were set programmatically. Only a first visible chooser row could be activated. The runner reads visible card state and selected object after input. This cannot exclude a transient intermediate card or measure human discovery.

## Rebuild in a fresh scratch environment

Begin at the evidence repository root. The fixed paths must be unused. Keep audit HTML private. Copy the scripts into a new run directory preserving the reviews hierarchy and previous validation JSON files needed by regress.py. Change into that copy for test commands. Never rerun in the archive, where the harness skips existing IDs.

```sh
P=$PWD/reviews/adaptive-selection/pass-3
for d in study third refined cand
do
  mkdir /tmp/$d
  git archive 0e6a9d040dddecfe9914c0f1b22d59edc8f5338b | tar -x -C /tmp/$d
done
(cd /tmp/third && git apply "$P/pass-3.patch")
(cd /tmp/refined && git apply "$P/refinement/standalone.patch")
npm ci --ignore-scripts --no-audit --no-fund --prefix /tmp/cand/src/tests
for d in study third refined
do
  (cd /tmp/$d && bash src/tests/build_audit.sh)
done
```

From the new empty pass-3 output directory containing the runner copies run the following. Routes intercept HTML and vendor scripts. External feeds are blocked. For the separate archive procedure use [validation 01](../validation/named.txt), where the original pass-two script was already repeated. It cannot reproduce the unarchived 75.6% and 86.5% study.

```sh
python3 validate.py A
python3 validate.py B
python3 summarise.py
python3 checks.py >stress.txt
python3 priority.py >priority.txt
python3 narrow.py >narrow.txt
cd refinement
bash follow.sh
python3 overflow.py >overflow.txt
```

The [correction](refinement/PLAN.md) was isolated following the 320px stress finding, while fresh tests continued on frozen sources. It uses identical controls and label layout with a six-member cap per displayed marker and individual arrow stops for otherwise unmarked objects. A proximity chooser can include other neighbours as well. Pages show five choices at once. Its repeated tasks are unscored diagnostics with 3D repaint disabled. Read their JSON for card identity. The separate 3D stress screenshots use rendered frames. Stress comparisons reuse the same [clean baseline captures](../validation/PAIRS.md) and stress files in that directory, with settings and browser unchanged.

The 2D overlap heuristic samples text rectangles, marker sizes and centre hit tests at three fixed distances. It cannot establish all continuous zooms, full badge bounds, every panel state or legibility in motion. The largest group keyboard check seeds focus, traverses the chooser with Tab and reads the final selected object. Middle and last refer to zero-based indices floor(n/2) and n−1. Closed-site diagnostics intentionally tap between neighbours. Hover uses a separate name overlay, with first choice and additional count for a group.

Run refinement/visible.py from its directory for the separate rendered line checks. The earlier regress.py captures show only the overlay over an unpainted WebGL canvas. Use the visible-* images for rendered context. Run verify.py after both the scored and replay runs to validate all 28 paired states and produce the evidence links. All original artifacts remain separate.
