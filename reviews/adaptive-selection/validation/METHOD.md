# Reproducing validation 01

[Plan committed before testing](https://github.com/adnanr34/gb-power-map/blob/4848ff5dfa8bc2a086e9c5c89e5800e05daf4cb7/reviews/adaptive-selection/validation/PLAN.md) · [Original files and checksums](../pass-2/FILES.md)

Use an empty scratch environment with Python 3.12, Playwright 1.62.0 and /usr/bin/chromium 156.0.8078.79 on Linux. Use fresh paths for each run. From the repository root with the evidence branch checked out, prepare disposable exports. Never apply either patch to the evidence checkout or main.

```sh
V=$PWD/reviews/adaptive-selection/validation
P=$V/../pass-2/pass-2/original
mkdir /tmp/study /tmp/cand /tmp/newrun
git archive 0e6a9d040dddecfe9914c0f1b22d59edc8f5338b | tar -x -C /tmp/study
cp -r /tmp/study/. /tmp/cand/
cp -r "$P" /tmp/review
cp "$V"/*.py /tmp/newrun/
cp reviews/attempts.csv /tmp/newrun/header.csv
(cd /tmp/study && bash src/tests/build_audit.sh)
cd /tmp/cand
git apply /tmp/review/adaptive.patch
npm ci --ignore-scripts --no-audit --no-fund --prefix src/tests
bash src/tests/build_audit.sh
python3 ../review/tasks.py audit > /tmp/newrun/named.txt
python3 /tmp/newrun/line.py audit > /tmp/newrun/line.txt
cd /tmp/newrun
python3 validate.py
python3 checks.py > stress.txt
python3 keyboard.py > keyboard.txt
python3 summarise.py
```

Playwright intercepts the HTML and library requests directly. No external data service is needed. The first sandboxed browser launch failed before loading the site. Runs used a permitted local browser process. The audit hook requests individual rendered frames under software WebGL. The pre-input images show the settled scene. Result images document UI state and can retain the prior 3D frame behind a card. This cannot assess smoothness. Some diagnostic runs ran concurrently. Do not interpret timing as device performance.

Both exports use the saved 2026-12-19 15:50 UTC snapshot. Noon uses the identical synthetic three-frame replay in validate.py. Scenario is windy. The off/on battery sequence and state setup use DOM actions. Selection uses Playwright touch or mouse input. The keyboard checks use real key events with seeded starting focus. The pin setting is changed by DOM click inside Settings. Coordinates are projected from the target, so discovery is untested. Closed or covered positions are not repaired. A requested point outside the viewport is an unsuccessful start, not a valid physical tap.

Read [attempts.csv](attempts.csv) with the matching JSON and JPG by attempt ID. Names are object identifiers in the archived scripts. Task types follow PLAN.md. Card identity comes from the visible card container and selected data object. Polling after input cannot exclude transient intermediate UI. No exact start timestamps were collected. Duration includes the observation waits and is not a response-time metric. No automated retries or recovery after a wrong card. Hover records the underlying object and highlighted group label separately. A group alone cannot predict a card.

[Named replay](named.txt) follows the original task script and includes known-answer chooser selection and projected probes. [Line diagnostic](line.txt) adds input to that sequence and then changes the camera as a separate diagnostic. [Stress log](stress.txt) records 2D label bounding-box estimates using canvas text widths and 14px height, control hit tests at label centres and approximate pin bounds. These are flags for visual inspection. [Keyboard follow-up](keyboard.txt) corrects the initial diagnostic's focus reader, which read the fuel icon span instead of the text span. Both logs are preserved. The follow-up is unscored.

The SHA-256 of the line beginning `const SNAP=` including LF in each generated index is `f2c53cd1778919832a93a653b17d9d4e86830d17631f0157b6a46c73f7a24501`. Run `python3 narrow.py` from the new run directory for 3D stress captures. The line diagnostic writes JPGs into /tmp/review. The two “dismiss tip” filenames use hyphens in the archive.
