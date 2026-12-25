# GB power grid map: instructions for Claude Code

An explorable 3D map of Great Britain's electricity system, with live Elexon data.
It's a single-file three.js (r128) app served by GitHub Pages:
https://adnanr34.github.io/gb-power-map/

The owner is not a developer. Explain things in plain English, lead every update report with the Pages link, and put any approval question in its own paragraph at the end.

## Shared workflow

Start with [HANDOVER.md](HANDOVER.md), the relevant issue and [TEAM.md](TEAM.md). Read [PRODUCT_VISION.md](PRODUCT_VISION.md), [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) and [DATA_SOURCES.md](DATA_SOURCES.md) for project decisions. Check [AGENTS.md](AGENTS.md) for shared review criteria. Keep review-only tasks read-only. Both assistants follow the branch and approval rules in [TEAM.md](TEAM.md). Keep AI model names and IDs out of commit messages.

## Where things are
- `index.html`: the built site (generated; never edit by hand).
- `terrain_*.jpg/webp`, `lm/*.bin`, `thumb.jpg`: site assets.
- `src/`: the source code. Edit here.
  - `template.html`: the base page (data and logic). `APPVER` holds the version number.
  - `parts/*.js`, `parts/head.html`: the features, styles and HTML. `build.py` splices them into the template.
  - `tools/build.py`: builds `index.html` at the repo root. It asserts each replacement matches exactly once.
  - `tools/blender/*.py`: Blender (bpy) model scripts that write `lm/*.bin`.
    - `python3 src/tools/blender/city.py london glasgow`
    - `python3 src/tools/blender/stations.py`
  - `tools/towns.py`: rebuilds the list of towns people can search for (`parts/placenames.js`) from the OS Open Names download.
  - `tools/terrain.py`, `tools/relief.py`: rebuild the height map and terrain images. They need downloaded Natural Earth files; rarely needed.
  - `tests/`: Playwright test kit (see below).
- `tools/snapshot.py` and `.github/workflows/snapshot.yml`: the free scheduled data snapshot.
- `TEAM.md`: the development team's roles, what counts as a release, the v1.0 goal, and the start and end meetings. Follow it for every release.
- `ROADMAP.md`: the plan, and how every update is checked (sections A, B and C). Read it before starting work.
- `CHANGELOG.md`: one entry per release, linked to its commit.
- `PANEL.md`: the simulated panel study behind v0.18.1, with questions for real people.

## Build
```
python3 src/tools/build.py          # writes index.html
```

## Test

Use a home directory outside the checkout. Check port 8765 is free before starting. Keep the server running across commands and skip the stop command if the process has changed or exited.
```
(cd src/tests && npm install)       # once per session, check Playwright availability
src/tests/build_audit.sh            # from the repo root: builds index.html and audit.html (adds the __W() test hook)
python3 -m http.server 8765 --bind 127.0.0.1 >"$HOME/.gb-map-8765.log" 2>&1 &
echo "$!" > "$HOME/.gb-map-8765.pid"
(cd src/tests && node smoke.js 1280 800 d)
# In a later command, confirm the saved process is still this test server.
ps -p "$(cat "$HOME/.gb-map-8765.pid")" -o pid,args
# Only after confirming the command and working directory belong to this run
kill "$(cat "$HOME/.gb-map-8765.pid")"
```

Each script takes `width height tag`. It writes screenshots to `src/tests/out/` (git-ignored) and prints `errors []` when clean.

| Script | What it checks |
|---|---|
| `smoke.js` | Main features: replay, scenarios, text view, share |
| `journey.js` | Every moment of the journey at one size: the pop-out fits without scrolling, stays off the panels and the glowing spot, its question opens and closes, labels stay clear (`node journey.js 390 844 m 0-9 live.json [lite]`; about 25 seconds, skips 3D drawing) |
| `beats.js` | How the journey behaves: buttons, glowing spots, Back, Skip, dots, the machines, lines and countries on both maps, the day, the 50 Hz pulse, keyboard, glossary, town search and cards (`node beats.js 1280 800 d live.json`; add `a`, `b`, `c`, `d` (the day, the ride, the street and the ending) or `e` (the hold and the ride with movement on) to run one part) |
| `longest.js` | The last scenes with their longest words (a forecast for tomorrow, Stornoway, Northern Ireland) on the two smallest screens (`node longest.js live.json`; quick) |
| `motion.js` | Moves between scenes, frame by frame on its own clock: nothing changes while visible, labels close before the camera moves, stations never pop in or out (skips 3D drawing). `node motion.js 390 780 m pics 0-3` saves real frames of those moves to look at |
| `pace.js` | Time to read: the glowing spot waits for the words, the old words stay as they were while the map sets off, and nothing changes by itself (`node pace.js 390 844 m live.json 0-3`, then `4-6` and `7-9`; under two minutes each) |
| `closer.js` | The things in the kitchen, the kettle's wobble, the closer views from eleven towns, every source in view when chosen, and the hint (`node closer.js 390 844 m live.json [lite]`; quick) |
| `colours.js` | The colour-blind colours reach every coloured thing, stay easy to tell apart and show up on the map; no scene repeats a question; estimates are labelled (`node colours.js 390 844 m live.json [lite]`; quick) |
| `cases.js` | What every pop-out and answer says live, in each what-if and in a replay; flags long ones (over 55 words) and bad figures (quick) |
| `visitors.js` | Not a test: the six visitors of check B go through the whole journey their own way (`node visitors.js live.json [adult|student|savvy|keyboard|oldphone|colour]`); prints everything each one reads and counts touches and words, for judging the goal |
| `perf_moves.js` | The heaviest frame in each move, and the page's own time per frame while the day plays |
| `scenes.js` | Not a test: a contact sheet of every moment with its caption and word count (`node scenes.js 1280 800 d live.json - 0-3`; scenes run from 0 to 9; put `lite` in place of `-` for the 2D map) |
| `camera.js` | The camera never jumps (every Next, Back, after moving the map, and closing), what each closer view talks about is on the screen, shade follows the source buttons, and the details window is clear of the panels (skips 3D drawing). Add `a`, `b` or `c` at the end to run one part |
| `journey_a11y.js` | Restoring settings after the journey, and an axe accessibility audit |
| `menu_return.js` | ☰ → Main menu mid-journey, restoring settings, and axe |
| `widths.js` | Eight screen widths, every journey moment: nothing runs off the side (`node widths.js live.json`; about two minutes) |
| `settings_a11y.js` | Settings in the menu and panel, axe, Tab trap, Esc |
| `pembroke.js` | The stations drawn by script: detail levels, steam, chimney lights and the gas filter (`node pembroke.js`, then `node pembroke.js Staythorpe`, which also checks the river runs downhill and no house stands in the yard, and `node pembroke.js Marchwood`, which checks the yard is level, there's water at the quay and the plain copy takes over at a distance) |
| `sizes.js` | Sites don't overlap, stand on land and stay near their real places; solar farms keep all their panels; near-miss taps; how close the camera goes (quick) |
| `joins.js` | Every line, cable and working site reaches its substation, lines end on the equipment, and no substation is hidden inside a station (`node joins.js`; add `v` to list the substations that were moved; quick) |
| `perf.js` | Triangles and draw calls against the speed budget in ROADMAP.md |
| `replay_text.js` | Replay text and the no-data note |
| `lite_map.js` | The 2D lite map |
| `layout.js` | Seven screen sizes: panels under their buttons, the bar's groups, the folding top card, the hint (skips 3D drawing, so it's quick) |
| `screens_a11y.js` | Axe on 17 main screens with the carbon service down (`node screens_a11y.js 1280 800 d [live.json]`); takes about a minute |
| `shots.js` | Not a test: close-up pictures by name (`node shots.js drax,street,cel`; the names are in the file) for judging looks |
| `visit.js` | A visitor walk-through with the carbon service down (`node visit.js 390 844 adult [live.json]`): prints what each panel says and takes pictures |

Testing tips:
- The suite is quicker run three scripts at a time in the background (each on its own size). Don't rebuild while it runs, because the scripts load `audit.html`.
- Blender isn't preinstalled: `pip install bpy` in a virtual environment outside the repo works (5.3.1 needs Python 3.13), and each model script takes seconds.
- Use `reducedMotion:'reduce'` in screenshot scripts: the software GPU is slow, so camera flights are caught mid-move otherwise.
- All the accessibility scripts skip 3D drawing now, so each takes about a minute or less. Only `smoke.js`, `lite_map.js`, `perf.js` and `perf_moves.js` still draw (two to four minutes each).
- Wait for a pop-out to finish fading in before an axe audit, or it reports false contrast faults.
- Use mock-ups before scope approval. For an approved coded trial use a separate copy and keep it off the live site.
- Keep screenshots few and small (contact sheets), because they use a lot of usage.

## Lessons learned
Read these before building. At the end of every release, add what was learned here (short, specific, one line each) and remove any that are no longer true.

Testing:
- Write up all six visitors in detail (liked, confused by, would change) before publishing, not after: v0.18.3's one-line summary hid five faults. Check a visitor's complaint against the code before fixing it; one of them was wrong.
- Try things as a first-time visitor would, starting with their own town: the panel study (`PANEL.md`) found missing towns and a card left open for the wrong place.
- `src/tests/page.js` opens the page for a test and skips 3D drawing from the very start, which cuts loading at desktop size from about 45 seconds to a few. Use it in new test scripts, and draw only in the ones that take pictures.
- A test that finishes in a second or prints nothing hasn't tested anything: read its log, not just its exit code. `perf.js` takes scenes and one width (`node perf.js 0,2 1280`), not `width height tag`.
- `beats.js`, `camera.js`, `journey_a11y.js`, `menu_return.js`, `screens_a11y.js` and `journey.js` need `width height tag`; a runner that leaves them out fails with `NaN`.
- Stopping a test run leaves its browsers going and slows everything after: close the ones you started before running again.
- Run at most three test scripts at once. More than that causes time-outs that look like faults; a crash saying "browser has been closed" usually means the runner's own time limit was too short.
- `journey_a11y.js` and `menu_return.js` compare settings before and after. Haze keeps easing for a few seconds, so wait before comparing.
- Test what a visitor does out of order: press the same scene button twice, choose a what-if or 24h mid-scene, switch 2D/3D mid-journey. The v0.18.0 code review found faults in all of these that the ordinary walk-throughs missed.
- A screenshot taken too soon can show stripes across the 3D map: it's a half-drawn frame. Wait about 10 seconds.
- In screenshot scripts, set `localStorage['gbmap.liteAsked']='1'`, or the "Switch to 2D map" offer covers the page.
- In the test page, `p.ready()` skips the reading time and `p.ready(ms,true)` keeps it. A script that presses the next thing must wait for the glowing spot or a button first, or it fails now and then.
- `innerText` is empty while a pop-out is fading in; use `textContent` to compare words.
- If every script times out while loading, the page has a typing mistake in its code: pull the script out of `index.html` and run `node --check` on it.
- Test each new button from a fresh page: "Replay 24h" worked only if the visitor had opened the replay before. And test with the outside service down, counting requests.
- To test large browser text, use the DevTools call `Page.setFontSizes` (standard 32) before the page loads.

Design (what the owner told us after trying v0.18.0 and v0.18.1):
- The journey must not feel like a slide show on top of the map. The visitor does things on the map, and words appear in pop-outs beside them. Reading is fine at a sensible length, and every scene needs its own way to learn more.
- The journey answers one question: "Where does the electricity that powers my kettle come from, and how does it get to my home?" The sources, and how they make electricity, are the main story; the trip home is two scenes near the end. It starts and ends in the kitchen.
- Don't pick a station for the visitor without saying why (Drax, Pembroke and Dinorwig all looked random), and don't grey out something that's still live.
- Give people time to read. A pop-out that never moves still feels rushed if something pulses for the next tap as soon as the words appear.
- When the map does something the visitor didn't choose (a pin that isn't their guess, a source with no pins after dark), say why there and then, or it looks like a fault.
- Answer a guess in the headline first, then explain. Something with nothing to show (solar at night) must still show where it is.
- Move the camera to what's being talked about; the whole country needn't always be in view.

Code:
- Type sizes are in `rem`. Don't set a font size on `html`, or every `rem` shrinks with it.
- An invisible tap area (`::after` with a negative `inset`) inside a scrolling box makes it scroll. In the journey card, extend upwards only.
- Anything fetched from inside `tourTick` runs every frame: after a failure, wait before asking again (`fcLoad` in `ride.js`).
- Don't put a changing value (such as the day's position) into a scene's HTML: the pop-out is redrawn and a drag is cut off. Set it afterwards, as `dayCard` does.
- `tKit()` says whether the scene is in the kitchen (the first and the last). Don't test for scene 0.
- The ride home is in `ride.js`: `ridePlan` picks the route on arrival, `rideGo` is a tween with its own `path`, and `rideSkip` brings it in to land. Anything that ends or skips a move must go through `rideSkip`.
- Ofgem's price is in `CAPS` (`ride.js`) and needs a new line every three months.
- The adult visitor's limit is 800 words, and v0.19.0 uses 799. Trim something before adding to the journey.
- The 2D lite map has its own view. A change to the opening view must be checked there too, including with 2D already saved as the preference.
- `build.py` matches exact lines in the template, so changing one of them means updating `build.py`.
- The journey changes the map only through `FX` in `tour.js`: fade out, move, fade in. Anything new a scene shows needs a strength there (`FXK`) and in `fxNames`, or it will pop in.
- Each scene's camera is in `CAMS` (`tour.js`). The closer views use `nearAt` and `nearFit`; the whole country (`gb`) is only for "See all the lines" and the 2D map's opening question. A view that depends on a choice needs that choice in its name in `fxNames`, or the camera won't move.
- In a closer view, whatever must be touched has to be framed with the subject: a pin on the biggest wind farm fell off the phone screen. `tPin` and `srcFar` pick a big station near the visitor's town.
- Words that name a live leader ("the biggest", "the busiest") need the scene to restart when the leader changes, because the camera and the glowing spot were set for the old one. Don't swap the subject inside a function the words call: the redraw then hides the change (`tPin`, `lnT0`).
- Source colours live in `TYPES`, and `srcPal` (`carbon.js`) swaps them for the colour-blind setting. Never copy a source colour into a constant at load: read `TYPES` when drawing, or add the copy to `srcPal`.
- A station's output is a report if it has `units`, and otherwise our share-out: use `tEst(s)` (`tour.js`) so the words say which.
- Some sites stand for a whole area (`cl:1` in `data.js`, such as "Wessex solar"): call them a group of farms, never one.
- Pressing the button for what's already chosen must still bring the map back if the visitor has dragged it away (`camAgain`).
- A pop-out placed while the camera is still flying lands in the wrong spot: `sayTick` waits for a fixed point on the map to stop moving first.
- Only scene 1 explains tapping. Later scenes' words are about electricity; the hint (`#tnud`, `nudShow`) helps anyone who stops, or who joined part-way.
- The kitchen's things and their figures are `APPL` in `home.js`, kept apart from the journey for "Inside your home" (after v1.0). The kettle is its own model so it can wobble.
- Journey scenes are the `TOUR_STEPS` list in `tour.js`. A moment has words (`t`), a place to point at (`at`), either a glowing spot (`act`, `do`) or a button (`go`), and a question (`ask`). `low` keeps more room under the map on phones for a tall pop-out.
- The scene 4 models are in `machine.js`: `MACHS` holds the words, `machBuild` the shapes. On the 2D map there's no kitchen (use `ketAt`) and no model (`MACH.g` is empty), so anything pointing at it needs a fallback.
- `controls.minDistance` is raised near the ground (`landmarks.js`), so a close-up scene must be let through there or the camera stops short.
- The closest-zoom limit (`zoomTick` in `landmarks.js`) must never move the camera during the journey or just after it closes: it caused two jumps in v0.18.1.
- When scenes are added or reordered, check everything that opens one by number (`TOUR.street`), the glossary's way in, and shared links. The v0.18.1 code review found all three broken while every test passed.
- `typeof X==='undefined'` guards hide wrong names: the journey's town box quietly had no towns because the list was called something else. Test the box, not just the main search.
- `TOUR.i` changes before the moment does, so reset `TOUR.k` with it: a shorter scene otherwise asks for a moment that isn't there.
- Someone who chose a Northern Ireland town must never read "your kettle" or "your power" beside Britain's figures: check `tNI()` in every new pop-out.
- "A day in seconds" borrows `VIEW` and `state.scen`. Anything else that borrows them must put them back only if the visitor hasn't changed them meanwhile (`dayTaken`).
- Going to another scene must freeze the old words (`sayHold`) before anything else changes, or they are rewritten in front of the reader. The day scene did this in both directions.
- A scene that zooms in to one thing must fix which thing it is (`TOUR.ln`, `TOUR.cty`), because the "busiest" can change when live figures refresh.
- A button that keeps the visitor in the same moment must give keyboard focus back to itself (`SAY.fid`).
- Labels on the map (`TAGS`) only name places that can be seen, so check each screen size for missing ones as well as colliding ones.
- If a pop-out gets taller than its scene's `low` allows, it covers the glowing spot, and scene 2 has no other way on. Try the small phones on the 2D map too (`closer.js 320 640 s live.json lite`).
- How big everything is drawn is `SIZE` in `template.html` (stations, closed stations, towns, pylons, substations, turbines, solar). Change it there, then run `sizes.js`: it checks nothing overlaps, stands in the sea, loses panels or is hard to tap.
- Separating crowded sites (`declump`) once checked only that a site's middle stayed on land, so 13 of them hung over the sea. It counts wet corners now.
- Stations drawn by script (`pembroke.js`, `staythorpe.js`) share the tools in `sitekit.js`: shapes, painted ground, detail levels and night light. Add a new one there and in `HERO` (`landmarks.js`), not by copying a file.
- Shared parts for gas stations are in `gaskit.js`; `marchwood.js` shows how to use them. Register a scripted station in `DRAWN` (`sitekit.js`) with its chimneys, lights and draw function, and in `HERO`.
- A new scripted station needs a plain copy for a distance (`p.swap` in `sitekit.js`): about 32,000 triangles each would add up over 20 stations.
- The ordinary gas stations turn themselves by a chance number. A script that replaces one must set its own direction, or it faces the wrong way: Marchwood's harbour was first dug into a hillside.
- Look at a new station in all three map styles. The low-poly style's facets are 0.75 across, and flooded Marchwood's yard; `SITE_FACETS` gives a waterside site its own small ones.
- Before drawing a real station, look at the site plan in its environmental permit (often on the last pages) and at real photographs. Staythorpe was built once from the permit's words alone, with the wrong layout, and had to be rebuilt.
- To draw something at an angle, use `K.turn(x,z,angle,draw)` in `sitekit.js`: draw it round 0, 0 as if it faced the front. Add a row of small `solids` for its shading, because those can't be turned.
- The map's scenery comes from one run of random numbers (`rnd`). A new station model must use as many as the old one did (Staythorpe keeps seven trees), or every later house, tree and wind turbine moves. Use `siteRnd` inside a station.
- Land points are 0.25 apart, too coarse to dig a river bed: level the flood plain, lay the water on top and let grassy banks give it depth. Give a site's ground to `SITE_KEEP` so low-poly woods and big facets stay out of it.
- Trees are the costly part of a landscape: many small round shapes, each drawn again for its shadow. Count triangles by area before trimming, and put reeds and other tiny things in the closest layer, which casts no shadow.
- To show that a change left everything else alone, compare positions with the old build, and check that the one thing that should differ does: two runs of the same build also look "identical".
- Links from sites to the grid are in `joins.js`. A substation's model may be moved clear of a station, but distances and town matching use its first place (`hx`, `hz`), or the power flows change. Compare every flow with the old build after touching either.
- `nearestNode` runs before the substations are moved as well as after, so `hx` may not exist yet.
- On the 2D map a site is one dot at its centre, so anything that starts at a plot's edge needs its own start there (`jc`).
- Journey pop-outs must fit 320x640 and a phone held sideways (844x390) without scrolling; those two sizes fail first.
- The washing-machine line is hidden on purpose while the carbon service is serving an older half-hour.

## Release steps

Follow [the release workflow](TEAM.md) for both assistants. For application releases raise `APPVER` in `src/template.html`, draft the changelog, rebuild and check a clean build matches the proposed page. Run A in full, B as specified, C when due and all item checks. For Pembroke run `node pembroke.js` from `src/tests` against the audit build. Inspect rendered views separately.

After explicit publication approval and merge, check the Pages run for the merged commit. Compare the SHA-256 of the cache-busted live index with the generated page in that commit. Check the displayed version, open the map and exercise the changed feature. Record the URL, commit, time and results. A matching version label alone missed the distinction between PR 1 and the previous release. Keep previews private. The legacy public Claude preview “GB power map” may predate PR 1. Its current contents are unverified. Updating it requires separate explicit owner permission. Follow [preview requirements](DESIGN_SYSTEM.md) for candidates.

## Working style
- Own routine work through testing and fixes in this session. Apply [TEAM’s review rule](TEAM.md#when-to-seek-a-second-opinion). Keep the owner out of technical exchanges.
- Each release in ROADMAP.md names a suggested model (see "Choosing a model" there). If the session is on a stronger model than suggested, that's fine. If it's on a lighter one and the work stalls, tell the owner to switch with `/model`.
- Batch the owner's requests; send the rewrite and assumptions first if a hook asks for it.
- Check outside facts (capacities, dates, rules) against official sources; label modelled figures as estimates.

## Plugins and skills to use
Use these when they're available in the session; if one is missing, carry on without it. This file, ROADMAP.md and the owner's requests win over any plugin's advice, and plugin reviews add to checks A, B and C rather than replacing them.

| Plugin or skill | Use it for |
|---|---|
| Impeccable (`impeccable:impeccable`) | Main design plugin: critique, layout, animation and polish. Refine the map's existing look; don't redesign it unless the owner asks |
| UI Design Review (`ui-design-review:ui-review`) | Optional interface critique. Resolve defects within scope and surface only meaningful choices |
| Superpowers (`superpowers:*`) | How the work is done: planning, tracing the cause of bugs, checking before calling work done |
| Design (`design:ux-copy`, `design:accessibility-review`) | Wording of journey text, glossary and cards; accessibility beyond the axe audit |
| `dataviz` (built in) | Before building or changing any chart, dial or meter |
| `code-review` (built in) | Checking the changes before publishing |

- Use one main design plugin at a time: UI/UX Pro Max and Frontend Design overlap with Impeccable.
- Keep making 3D models with the Blender scripts. Meshy is a paid service, so ask the owner first.

## Hand-off to the next version

Explain the planned app changes, checks and uncertainties, then wait for the owner's separate go-ahead before editing. Honour prior decisions. Keep routine fixes and retests here. On an actual transfer supply [one short prompt](HANDOVER.md#ready-to-paste-prompts). After verification stop until the owner chooses the next task.
