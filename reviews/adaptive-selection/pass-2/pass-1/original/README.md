# Adaptive Selection review build

This is an isolated experiment against 0e6a9d0. Serve the unpacked prototype directory with python3 -m http.server 8765 --bind 127.0.0.1 and visit http://127.0.0.1:8765/. The two Three.js files are bundled locally. The map retains the original external data requests and saved snapshot fallback.

Choose Start exploring. Try a single symbol, a numbered group, and the same area after zooming. Use Settings to toggle Selection pins or 2D map. On desktop hover, then Tab to the pins, use arrows, Enter and Escape. Check whether the first four choices match what you meant. Try closing a card, turning off an energy layer, a scenario and replay. No data about your selections is sent by the prototype.

## Reproduction

In a fresh isolated checkout at 0e6a9d0 place this review folder beside the checkout. Apply git apply ../review/adaptive.patch and run bash src/tests/build_audit.sh. Install the locked dependencies with npm ci in src/tests. Use Python Playwright with /usr/bin/chromium. Start the local server in the checkout root as above. From that root run python ../review/check.py audit and python ../review/lite.py audit. The script serves the audit build via a test route with a temporary hook and restricts rendering to requested frames for software WebGL. External feeds are blocked and reduced motion is enabled.

The output for each type gives trials, original picker correct, immediate prototype correct, chooser openings, and intended object in first four including direct hits. The unchanged picker runs at the same coordinates in the same frame. Views use distances 105 and 32, tilt 0.75, targets (-1,14) and (-1,11). Test the centre and four offsets given in measure.js scaled by 12 CSS pixels on mobile and 5 on desktop. Only centres and offsets on the 3D canvas count. Existing label clicks are excluded. Sites use model origins, cities use ground positions and lines use a sample in their first visible segment. This favours marker locations. It does not measure discovery, whole-line hits or human accuracy. Pins-off images show the same prototype scene with markers hidden.

Run python ../review/input3d.py audit for Chromium input checks on the 3D canvas without GPU drawing. These check whether a grouped and an ungrouped tap lead to cards. They are smoke checks, not part of the accuracy score. The 2D test disables WebGL. It checks the chooser, keyboard, card, scenario change, replay panel and hiding fuel layers. It does not replay a full day.
