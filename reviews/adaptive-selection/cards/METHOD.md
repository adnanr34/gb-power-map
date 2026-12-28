# Reproduce the all-card comparison

First [plan](PLAN.md) at 35fce341b9e70115052280d69a3938f4c97bfb71. [Correction](final/PLAN.md) at e2fc95422b05e4c023e5b5a87f0da909134cd6bc. Follow the [earlier setup](../actions/METHOD.md). Use separate clean rc.4 exports named actions for [station-only A](../actions/standalone.patch), cards for [first B](standalone.patch) and cards-final for [proposed B](final/standalone.patch). Apply just one standalone patch in each and run python src/tools/build.py. Both B exports reproduced from their patches and reversing only their respective change.diff reproduced A. The owner-only preview file and two sampled assets matched proposed B. No test bridge in the preview.

Copy check.py, final/final.py, assess.py, gallery.py and verify.py to lab/cards. Run each pair in parallel in fresh folders. Both B versions have their own files and every output folder has its own attempts.csv.

    python -u check.py flat flat >flat.log 2>&1
    python -u check.py map map >map.log 2>&1
    python -u final.py flat final-flat B >final-flat.log 2>&1
    python -u final.py map final-map B >final-map.log 2>&1
    python assess.py flat map final-flat final-map >assessment.txt
    python gallery.py
    python verify.py >gallery.log 2>&1

Chromium 156 Linux, UTC, emulated phone touch, DPR 1, reduced motion, SwiftShader Low painted only at screenshot checkpoints or WebGL disabled. Local Three r128. External feeds blocked. Saved data on ordinary cards. Three synthetic noon replay frames for underground and subsea. The setup invokes the app's selection function on the real map objects. This isolates card actions from selection accuracy. B uses touchscreen taps or keyboard Enter, Tab and Space on the controls. After closing, the test passes the intercepted URL fragment through parseLink and linkView in the existing page. Shared selection IDs and the camera are recorded. Original time data must still be available for a real replay link. No native share, external recipient, clipboard write, cross-device journey, fresh page load or physical validation.

First A against final B is the gallery comparison. First and corrected B use the same scenario settings. All actions and link reopens are in the corresponding JSON. Keys recorded in the CSV. Directory and attempt ID identify each row. Logs omit trailing spaces and CSVs use LF in this archive. An early local assessment script used the wrong directory variable. Fixed before final analysis, no browser runs affected. See [index](FILES.md).
