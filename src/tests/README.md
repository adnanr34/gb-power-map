# The test kit

Run every release check with one command. It builds the map, serves it on port 8765, runs the tests three at a time, prints only what went wrong, and stops its own server.
```
node src/tests/run_all.js                 # everything: about 20 minutes, so run it in the background
node src/tests/run_all.js joins camera    # only the checks whose names contain these words
node src/tests/run_all.js --list          # the names
```
- Full output is in `src/tests/out/log/`. Open a log only for a check that failed.
- "Passed" means the script finished, printed its closing words and reported no fault. It doesn't judge looks or words: still look at pictures, and read what the six visitors read (`visitor_*.log`).
- Don't rebuild while it runs, because the tests load `audit.html`.
- When you add a test script, add it to `JOBS` in `run_all.js` and to the table below.

## Running one script by hand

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
| `roomy.js` | The two journey cards that nearly fill a phone (scene 2 upright, scene 6 sideways), with gas leading and the longest station name: neither may scroll (`node roomy.js live.json`; quick). `FONTS=folder` uses real web fonts instead of the stand-in |
| `fits.js` | The same two cards at 16 set-ups (phones from 320 to 412 wide, sideways, 2D, text at one and a half times the size), with the worst words six sources can produce: nothing is cut off, buttons stay 44 px, and at normal text size nothing scrolls (`node fits.js [390x844 390x844:24 390x844:lite]`; about a minute for half of them) |
| `slider.js` | The day slider and its card stay still while the hour changes: dragged by mouse and finger, moved by keys, and playing by itself, with a real day that used to move it and a made-up day whose sources keep swapping. The clock, the sentence and the slider must agree (`node slider.js`; about a minute) |
| `frames.js` | Exactly what one frame draws, against the phone budget in ROADMAP.md: `looks` (styles, night, weather), `use` (selecting, close up, on the way in, coming back out, turning the phone, the replay), `all` (every model loaded). Add `side` for landscape. `OVER` marks the two parts known to be over the budget (the opening view after exploring, and sideways the flight in from it); anything heavier than they are now fails |
| `cards.js` | The search list stays on the screen and puts closed stations after working ones; a station at rest says so; paired stations list each capacity; the 2D suggestion never covers a card or panel (`node cards.js live.json`; quick) |
| `stale.js` | Every wording for the age of the figures: live, saved (17, 23 and 62 minutes old), built in, live arriving late, a page left open with no connection, a what-if, a replay and back. Nothing old may say "now", and every card gives its time (`node stale.js [words in a case's name]`; about 70 seconds, skips 3D drawing) |
| `loading.js` | The page opens, or says why not, when the fonts, the 3D software or Elexon refuse or never answer (`node loading.js live.json [words in a case's name]`; about two minutes) |
| `motion.js` | Moves between scenes, frame by frame on its own clock: nothing changes while visible, labels close before the camera moves, stations never pop in or out (skips 3D drawing). `node motion.js 390 780 m pics 0-3` saves real frames of those moves to look at |
| `pace.js` | Time to read: the glowing spot waits for the words, the old words stay as they were while the map sets off, and nothing changes by itself (`node pace.js 390 844 m live.json 0-3`, then `4-6` and `7-9`; under two minutes each) |
| `closer.js` | The things in the kitchen, the kettle's wobble, the closer views from eleven towns, every source in view when chosen, and the hint (`node closer.js 390 844 m live.json [lite]`; quick) |
| `colours.js` | The colour-blind colours reach every coloured thing, stay easy to tell apart and show up on the map; no scene repeats a question; estimates are labelled (`node colours.js 390 844 m live.json [lite]`; quick) |
| `figures.js` | Figures that are late, missing or refused, with a pretend Elexon: late solar on a real winter day (`fixtures/solar-december.json`), one or all instruction requests refused, live and in a replay, units or whole stations nobody reports, solar with no readings anywhere, a half-hour sent twice or too early, empty answers, the end of a saved replay, the journey's key against its lights, older figures told in the past tense on every card, and closing the journey on its last card (`node figures.js [words in a case's name]`; about a minute, skips 3D drawing) |
| `snapshot.js` | The saved figures (`tools/snapshot.py`) from a pretend Elexon: blanks, repeats, corrections and gaps in both orders (no browser; quick) |
| `cases.js` | What every pop-out and answer says live, in each what-if and in a replay; flags long ones (over 55 words) and bad figures (quick) |
| `visitors.js` | Not a test: the six visitors of check B go through the whole journey their own way (`node visitors.js live.json [adult|student|savvy|keyboard|oldphone|colour]`); prints everything each one reads and counts touches and words, for judging the goal |
| `perf_moves.js` | The heaviest frame in each move, and the page's own time per frame while the day plays |
| `scenes.js` | Not a test: a contact sheet of every moment with its caption and word count (`node scenes.js 1280 800 d live.json - 0-3`; scenes run from 0 to 9; put `lite` in place of `-` for the 2D map) |
| `camera.js` | The camera never jumps (every Next, Back, after moving the map, and closing), what each closer view talks about is on the screen, shade follows the source buttons, and the details window is clear of the panels (skips 3D drawing). Add `a`, `b` or `c` at the end to run one part |
| `journey_a11y.js` | Restoring settings after the journey, and an axe accessibility audit |
| `menu_return.js` | ☰ → Main menu mid-journey, restoring settings, and axe |
| `widths.js` | Eight screen widths, every journey moment: nothing runs off the side (`node widths.js live.json`; about two minutes) |
| `settings_a11y.js` | Settings in the menu and panel, axe, Tab trap, Esc |
| `pembroke.js` | The stations drawn by script: detail levels, steam, chimney lights and the gas filter (`node pembroke.js`, then `node pembroke.js Staythorpe`, which also checks the river runs downhill and no house stands in the yard, and `node pembroke.js Marchwood`, which checks the yard is level, there's water at the quay and the plain copy takes over at a distance; `Keadby`, `Humber`, `Burton`, `Spalding`, `Damhead`, `Rye`, `Rocksavage`, `Shoreham`, `Yarmouth`, `Coryton`, `Langage`, `Seabank`, `Didcot`, `Saltend` and `Barford` check the same things for the stations built from a layout in `gassites.js`; the last four also check that no building stands inside another, and Saltend that its roads stay level inside the sea wall; `Peterhead`, `Grain`, `Connah` and `Severn` are checked the same way) |
| `wires.js` | No overhead cable touches a redrawn gas station's real shapes, and passing lines stay outside the fence at the stations marked `wires` in `gassites.js` (`node wires.js`, then names to look at only those; add `v` to print where the lines run; quick) |
| `sizes.js` | Sites don't overlap, stand on land and stay near their real places; solar farms keep all their panels; near-miss taps; how close the camera goes (quick) |
| `joins.js` | Every line, cable and working site reaches its substation, lines end on the equipment, no substation is hidden inside a station, and no land covers a town's base (`node joins.js`; add `v` to list the substations that were moved; quick) |
| `perf.js` | Triangles and draw calls against the speed budget in ROADMAP.md |
| `orders.js` | A station running only on a grid instruction never reads "Not running", live and in the replay |
| `outline.js` | The gold outline round a selected thing: `works` (everything selectable has one, only a line is drawn, it follows cables and turns with blades, changes with the detailed model, all three styles by day and night, substations beside stations can be tapped) and `cost` (extra drawing steps, triangles, memory and the pause when something is picked) |
| `zoom.js` | Phones first: `pause` (add `4` for a processor slowed four times) fails if a first zoom to a station or London stops the map, `swap` if a station flashes or vanishes while its detailed model takes over, `budget` if the phone speed budget in ROADMAP.md is passed (add names to measure other places). The pause runs time the page, so `run_all.js` runs them alone at the end; by hand, run nothing else at the same time. `SIDE=1` measures a phone held sideways |
| `pins.js` | The selection pins: `speed` fails if they cost too much while the map moves (it times the page, so `run_all.js` runs it alone at the end), `works` checks that every nearby place is listed and can be tapped, the order, symbols, sizes and pale pins, double-tap, 2D names, Play in the replay, the keys and the first-visit tip (`node pins.js works live.json`) |
| `smooth.js` | The map stays smooth on a phone: `work` counts the shapes drawn a frame with clouds out, and how uneven frames are; `same` (and `same styles`) compares every dot of the picture and the shadows with a full redraw, in all styles and by night, looks for smears while running and after the phone takes the graphics away; `glide` checks with made-up frame times that the picture softens only while the map moves too slowly |
| `phone_preview.py` | Not a test: makes a private copy of the site in `out/preview/` with a small speed readout, and a "Test speed" button that drags the map by itself and leaves out one thing at a time, for trying on a real phone. The published page never has it |
| `replay_text.js` | Replay text and the no-data note |
| `lite_map.js` | The 2D lite map |
| `layout.js` | Seven screen sizes: panels under their buttons, the bar's groups, the folding top card, the hint (skips 3D drawing, so it's quick) |
| `screens_a11y.js` | Axe on 17 main screens with the carbon service down (`node screens_a11y.js 1280 800 d [live.json]`); takes about a minute |
| `shots.js` | Not a test: close-up pictures by name (`node shots.js drax,street,cel`; the names are in the file) for judging looks |
| `visit.js` | A visitor walk-through with the carbon service down (`node visit.js 390 844 adult [live.json]`): prints what each panel says and takes pictures |

## Tips
- The suite is quicker run three scripts at a time in the background (each on its own size). Don't rebuild while it runs, because the scripts load `audit.html`.
- Use `reducedMotion:'reduce'` in screenshot scripts: the software GPU is slow, so camera flights are caught mid-move otherwise.
- All the accessibility scripts skip 3D drawing now, so each takes about a minute or less. Only `smoke.js`, `lite_map.js`, `perf.js` and `perf_moves.js` still draw (two to four minutes each).
- Wait for a pop-out to finish fading in before an axe audit, or it reports false contrast faults.

## Lessons
Add to these at the end of a release: short, specific, one line each.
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
- When a control changes how it shows something (the last Next button went from hidden to greyed out), search the tests for the old sign. Three tests waited for it for ever and looked merely slow.
- Nothing is drawn unless a test asks for it, so positions aren't worked out either: call `updateMatrixWorld(true)` on the whole station before aiming a ray at it. A ray that misses everything looks like a pass, so also check that it hit something, and run a new check on the faulty version to see it fail.
- Check a double-tap in 3D as well as in 2D, and on a pin's count as well as its middle: they run different code.
- Hidden buttons stay in the page now, so pick pins by `visibility` as well as by class. A test that didn't failed now and then.
- Compare speed as a ratio on the same computer (pins on against pins off), several turns each. A limit in milliseconds changes with the machine.
- A count of shapes passes when nothing is drawn at all. Give it a lower limit too.
- To compare two pictures of a moving map, stop the loop and freeze `performance.now`: the low-poly sea ripples by the clock.
- Skipping the draw calls doesn't skip copies (`blitFramebuffer`), which software does very slowly. Leave both out, or neither, or a saving looks like a loss.
- Run at least two frames the way the page does, in each art style, and read `getError`. Single frames drawn by the test hid smeared shadows in the Illustrated style.
- Write the expected answer in a random test separately from the app's own code, or both can share a mistake.
- Test an outside service that never answers as well as one that refuses. They fail differently: a silent fonts service left the page blank, while a refused one didn't.
- The journey's card checks use today's biggest stations, so a longer name can still overflow. `roomy.js` uses the longest one.
- An error in a script loaded from another site only gives "Script error." with no `e.error`. Use `e.message` as well.
- Turning drawing off while something loads leaves new models without a position. If a test does that, draw once before measuring, and don't trust a picture made from the first frame.
- Test wording twice: with figures from ten minutes ago and from three hours ago. "Right now" was wrong only in the second case.
- Close a case's pages when it ends. `figures.js` left them all open, and past about 35 the browser ran out of memory and unrelated cases failed.
- Run each new case on the old build. If it passes there too, it doesn't test the fault.
- `const` names are shared by all the parts: a second `tNow` stopped the whole page from loading. Search for a name before adding it.
- When a check fails only on some days, compare the national totals with the stations' own figures before blaming the check. `colours` was right: gas was running and no gas station said so.
- When a service filters by time, read which time. Elexon's instruction list goes by when each one starts, so a short window misses those already running. Make the stand-in follow the same rule, or the test passes on the fault.
- A check that passes today can fail tomorrow on the day's figures. Run a new failure on the last release with the same `live.json` before blaming the change. For wording, also try figures dated two days ago: the longer date made a phone's card scroll.
- Count what a frame draws, frame by frame (`frames.js`). Sampling by the clock mixed the moving clouds' shadows into some frames, and made the landscape opening look 0.17 million triangles heavier than it is.
- Measure the opening view again after visiting places and flying back, not just on a fresh page: it had been a quarter over its limit since the detailed stations arrived, and every check started from a fresh page.
- When the day's figures make a check fail, save them in `fixtures/` so the fault can always be repeated. GitHub's `data` branch keeps only the newest, but older ones can often still be read through the commit numbers in the repository's event list.
- Test phones at their real widths: a Galaxy S23 Ultra is 384 across, between the 360 and 390 most checks use, and scene 2 overflowed most there.
- Look at real pictures after changing a border or padding by even 2 pixels: "Breakfast" split into "Breakfas / t", and 99 of 100 checks passed over it. The journey checks now look for split words.
- Test a page left open for an hour with no connection, by moving its clock on. Wording that was right when drawn goes out of date by itself.
- Count what's drawn by night as well as by day. Every reading before 30 December 2026 was taken in daylight and missed 48 steps.
- A tap on "empty" map can land on a pin, depending on the day's figures. Close whatever it opens before going on.
