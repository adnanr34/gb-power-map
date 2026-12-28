# Immediate actions · Reproduction

[Original diagnostic](PLAN.md) frozen at e95341c1ed80c035a8ba2cfa5f135d935c749bae. [Probe correction](RETRY.md) frozen at 3cd0708d6a3cabee7dd740ede5eb7fd2aff7675e. The first probe tried to measure a missing heading on the closed card. Each of the 16 initial setup rows stopped before a selection. Keep the original logs and JSON separate from the corrected run. No product change between runs.

Use the isolated sibling setup from [landscape](../landscape/METHOD.md). A in landscape-final with [accepted patch](../landscape/final/standalone.patch), B in actions with [candidate patch](standalone.patch). Never stack. A clean export reproduced B. Reversing [only the difference](change.diff) and rebuilding reproduced A. Private preview HTML for both and B stations.bin and terrain_c.webp matched local files. No instrumented code in the preview.

Copy the Python files here to lab/actions. Use fresh output folders and run the two modes in parallel per pair. The original two commands reproduce the setup error only. Use retry.py for comparison.

    python -u check.py flat flat >flat.log 2>&1
    python -u check.py map map >map.log 2>&1
    python -u retry.py flat flat2 >flat2.log 2>&1
    python -u retry.py map map2 >map2.log 2>&1
    python assess.py flat2 map2 >assessment.txt
    python gallery.py
    python verify.py >gallery.log 2>&1

Chromium 156 mobile emulation in UTC, reduced motion, local Three r128, SwiftShader Low or WebGL disabled. External feeds blocked. Hartlepool uses the ordinary map with saved data. Midlands solar uses the three-step synthetic fixture. Turn cases start in portrait. Compare A and B through selection and first turn, before candidate-only interactions. Original JPEGs embedded in the gallery with a separate candidate-only Focus view. 3D painted on demand at screenshot checkpoints. Other geometry from live browser layout. No speed measurements.

Each attempts.csv uses the containing directory and ID together. The extra selection taps field covers chooser steps only. More input appears in the scripts and JSON. Log lines archived without trailing whitespace and CSVs use LF. Tests inject local replacements for navigator.share and clipboard. A captured payload demonstrates link generation only. Native sharing, exact re-opening by recipients, physical touch, screen readers, enlarged text, uncommon long names and real replay feeds remain unverified.
