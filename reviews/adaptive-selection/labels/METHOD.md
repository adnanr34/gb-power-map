# Reproduce the colour comparison

[Plan](PLAN.md) frozen locally at 6eb61563d7bd3968d96e1da11da23b7d4b13ca51. Use the sibling setup in [the preceding method](../cards/METHOD.md). Use two clean rc.4 exports named cards-final and labels. Apply only [accepted A](../cards/final/standalone.patch) or [proposed B](standalone.patch) respectively. Run python src/tools/build.py. A and B reproduced byte identically. Reversing only [the CSS difference](change.diff) on a copy of B and rebuilding restored A. Verified private preview HTML, stations.bin and terrain_c.webp against B. Preview contains no study instrumentation.

Copy the Python files here into lab/labels. Use a fresh folder and run the first two commands concurrently. Use /workspace/shared for the self-contained gallery.

    python -u check.py A A >A.log 2>&1
    python -u check.py B B >B.log 2>&1
    python assessment.py >assessment.txt
    python gallery.py
    python verify.py >gallery.log 2>&1

Use the local Three r128 files from lab/replay/study. Chromium mobile emulation with touch enabled and no selection tasks. External feeds blocked. Set UTC lighting clocks for 19 December and force the sky to settle. Both times show the same saved snapshot at 15:50 UTC, not historical 02:00 and 12:00 flows. Idle control overrides only the displayed interconnector readings in the test page. Reduced motion and on-demand 3D renders do not measure animation, performance or hardware behaviour. Attempt rows identify captures, not people or accuracy trials. CSV archived as LF. The gallery embeds all 20 PNGs without modification. The 320px gallery test switches all views, lighting and comparison modes.
