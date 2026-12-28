# Reproducing the landscape comparison

First [plan](PLAN.md) at ac17310f3ca21fafa65d4327e0e0eb9b18f4a053. Narrow [revision plan](final/PLAN.md) at f0db133ae4014fe21e2e7f91036c9c20bf049feb. Use the sibling layout in [the prior method](../framing/METHOD.md) with clean rc.4 exports named framing, landscape and landscape-final. Apply exactly one standalone.patch from [A](../framing/standalone.patch), [initial B](standalone.patch) or [proposed B](final/standalone.patch) respectively. Run python src/tools/build.py. Never stack patches. Only the proposed B is offered for acceptance. A clean standalone rebuild matched proposed B byte for byte. Reversing only [the final difference](final/change.diff) and rebuilding reproduced A. Private server returned matching A and proposed B HTML and matching B stations.bin and terrain_c.webp. No instrumented preview.

Copy check.py, final/final.py, assess.py, gallery.py and verify.py to lab/landscape. Use fresh output directories. Run each mode pair concurrently. The second pair used a separate export while the first finished.

    python -u check.py flat flat >flat.log 2>&1
    python -u check.py map map >map.log 2>&1
    python -u final.py flat narrow-flat B >narrow-flat.log 2>&1
    python -u final.py map narrow-map B >narrow-map.log 2>&1
    python assess.py >assessment.txt
    python gallery.py
    python verify.py >gallery.log

Use the containing folder and attempt ID together. CSVs record selection starts, with subsequent input checkpoints in JSON and scripts. Raw logs omit trailing spaces in the archive and CSVs use LF. Initial A/B pairs in flat and map. Final B in narrow-flat and narrow-map. Compare against original A before extra touch input. Gallery embeds original JPEGs at /workspace/shared/Landscape-replay.html. The 320px gallery check tests all three display modes.

Chromium 156 phone emulation with touch and keyboard, UTC, three synthetic replay frames, local Three r128, saved data and blocked external feeds. 3D refreshed on demand for captures only. No speed, smoothness or human accuracy estimates. The tap at 73 percent on a three-position range left noon selected. This does not establish touch scrubbing precision or a defect. The keyboard changed the time and real touch events in the emulator opened and closed the details. No hardware validation, real replay history, variable browser chrome, cutouts, full list of site names or screen reader checks.
