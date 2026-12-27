# Reproduce the keyboard review

[Plan](PLAN.md) at 4b7c322b7e87c898d44c53fcc62d327234272f46 · [standalone prototype](standalone.patch) at af9d1ee2108f2684c864778ec919506b99897f7a · [comparison](compare.py)

This evidence branch contains no production changes. Codex developed from the reviewed correction in a disposable checkout. The final patch includes all required changes since rc.4. Do not stack patches or substitute newer main. Patch SHA-256 is 6012fb4030e2536aa0ad162ee6d6f7566a979684220b81d43f90f17c8ebb512b. A second clean export reproduced audit.html byte for byte. Generated index.html SHA-256 is ec97261b90c6ffb14efaa6b683fd23cf1f5d8205934277a7c15590fc1c68561f.

For a separately authorised rerun, start at repo root in an empty scratch environment with /tmp/keymap and /tmp/cand unused. Keep the audit build private. Python 3.12, Playwright 1.62.0, system Chromium on Linux, UTC, DPR 1, reduced motion, SwiftShader or WebGL disabled. External feeds blocked. The [runner](harness.py) shares the previous audit hook, local Three.js and 19 December 2026 15:50 UTC embedded data. HTML and scripts are served by browser routes. The audit requests rendered 3D frames on demand. This cannot assess render speed or motion in production.

```sh
K=$PWD/reviews/adaptive-selection/keyboard
mkdir /tmp/keymap /tmp/cand /tmp/check-keys
git archive 0e6a9d040dddecfe9914c0f1b22d59edc8f5338b | tar -x -C /tmp/keymap
git archive 0e6a9d040dddecfe9914c0f1b22d59edc8f5338b | tar -x -C /tmp/cand
(cd /tmp/keymap && git apply "$K/standalone.patch" && bash src/tests/build_audit.sh)
npm ci --ignore-scripts --no-audit --no-fund --prefix /tmp/cand/src/tests
mkdir /tmp/check-keys/run
cp -r "$K/../orientation" /tmp/check-keys/
cp "$K"/*.py /tmp/check-keys/run/
cd /tmp/check-keys/run
python3 test.py
python3 controls.py
python3 zoom.py
python3 compare.py
```

[Six-layout diagnostic](test.py) starts at the map canvas and compares before and after dismissing the tip. The previously unmarked object comes from the corresponding orientation log. One typed letter starts the filter. The remaining text is inserted, so this checks input and matching but does not measure typing effort. Enter takes the first result. The Chromium accessibility snapshot records roles and names. The limited axe check covers the open 320px filter only. No physical devices or human participants. The earlier [initial run](initial/) is retained because code inspection found a potentially unnamed button before the first selection. The final patch hides the return button until needed and retires it after focus leaves. The six layouts and control diagnostics were repeated.

[Group checks](controls.py) seed focus on the first six-item group and use Space, Escape, Enter and Tab to open the last item. Keyboard pan and zoom act on the map rather than a pin. A short plus tap is frame dependent, so [held keys and zoom buttons](zoom.py) are checked separately. The original full selection, replay and pointer protocols have not been rerun for this keyboard-only review.
