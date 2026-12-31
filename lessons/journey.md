# Lessons: the journey

Read this before changing the journey: its scenes, words, camera, town box or the ride home. Add to it at the end of a release: short, specific, one line each.

## What the owner told us after trying v0.18.0 and v0.18.1
- The journey must not feel like a slide show on top of the map. The visitor does things on the map, and words appear in pop-outs beside them. Reading is fine at a sensible length, and every scene needs its own way to learn more.
- The journey answers one question: "Where does the electricity that powers my kettle come from, and how does it get to my home?" The sources, and how they make electricity, are the main story; the trip home is two scenes near the end. It starts and ends in the kitchen.
- Don't pick a station for the visitor without saying why (Drax, Pembroke and Dinorwig all looked random), and don't grey out something that's still live.
- Give people time to read. A pop-out that never moves still feels rushed if something pulses for the next tap as soon as the words appear.
- When the map does something the visitor didn't choose (a pin that isn't their guess, a source with no pins after dark), say why there and then, or it looks like a fault.
- Answer a guess in the headline first, then explain. Something with nothing to show (solar at night) must still show where it is.
- Move the camera to what's being talked about; the whole country needn't always be in view.

## Code
- Anything fetched from inside `tourTick` runs every frame: after a failure, wait before asking again (`fcLoad` in `ride.js`).
- Don't put a changing value (such as the day's position) into a scene's HTML: the pop-out is redrawn and a drag is cut off. Set it afterwards, as `dayCard` does.
- `tKit()` says whether the scene is in the kitchen (the first and the last). Don't test for scene 0.
- The ride home is in `ride.js`: `ridePlan` picks the route on arrival, `rideGo` is a tween with its own `path`, and `rideSkip` brings it in to land. Anything that ends or skips a move must go through `rideSkip`.
- Ofgem's price is in `CAPS` (`ride.js`) and needs a new line every three months.
- The adult visitor's limit is 800 words, and v0.19.0 uses 799. Trim something before adding to the journey.
- The journey changes the map only through `FX` in `tour.js`: fade out, move, fade in. Anything new a scene shows needs a strength there (`FXK`) and in `fxNames`, or it will pop in.
- Each scene's camera is in `CAMS` (`tour.js`). The closer views use `nearAt` and `nearFit`; the whole country (`gb`) is only for "See all the lines" and the 2D map's opening question. A view that depends on a choice needs that choice in its name in `fxNames`, or the camera won't move.
- In a closer view, whatever must be touched has to be framed with the subject: a pin on the biggest wind farm fell off the phone screen. `tPin` and `srcFar` pick a big station near the visitor's town.
- Words that name a live leader ("the biggest", "the busiest") need the scene to restart when the leader changes, because the camera and the glowing spot were set for the old one. Don't swap the subject inside a function the words call: the redraw then hides the change (`tPin`, `lnT0`).
- Pressing the button for what's already chosen must still bring the map back if the visitor has dragged it away (`camAgain`).
- A pop-out placed while the camera is still flying lands in the wrong spot: `sayTick` waits for a fixed point on the map to stop moving first.
- Only scene 1 explains tapping. Later scenes' words are about electricity; the hint (`#tnud`, `nudShow`) helps anyone who stops, or who joined part-way.
- The kitchen's things and their figures are `APPL` in `home.js`, kept apart from the journey for "Inside your home" (after v1.0). The kettle is its own model so it can wobble.
- Journey scenes are the `TOUR_STEPS` list in `tour.js`. A moment has words (`t`), a place to point at (`at`), either a glowing spot (`act`, `do`) or a button (`go`), and a question (`ask`). `low` keeps more room under the map on phones for a tall pop-out.
- The scene 4 models are in `machine.js`: `MACHS` holds the words, `machBuild` the shapes. On the 2D map there's no kitchen (use `ketAt`) and no model (`MACH.g` is empty), so anything pointing at it needs a fallback.
- `controls.minDistance` is raised near the ground (`landmarks.js`), so a close-up scene must be let through there or the camera stops short.
- The closest-zoom limit (`zoomTick` in `landmarks.js`) must never move the camera during the journey or just after it closes: it caused two jumps in v0.18.1.
- When scenes are added or reordered, check everything that opens one by number (`TOUR.street`), the glossary's way in, and shared links. The v0.18.1 code review found all three broken while every test passed.
- `TOUR.i` changes before the moment does, so reset `TOUR.k` with it: a shorter scene otherwise asks for a moment that isn't there.
- Someone who chose a Northern Ireland town must never read "your kettle" or "your power" beside Britain's figures: check `tNI()` in every new pop-out.
- "A day in seconds" borrows `VIEW` and `state.scen`. Anything else that borrows them must put them back only if the visitor hasn't changed them meanwhile (`dayTaken`).
- Going to another scene must freeze the old words (`sayHold`) before anything else changes, or they are rewritten in front of the reader. The day scene did this in both directions.
- A scene that zooms in to one thing must fix which thing it is (`TOUR.ln`, `TOUR.cty`), because the "busiest" can change when live figures refresh.
- A button that keeps the visitor in the same moment must give keyboard focus back to itself (`SAY.fid`).
- Labels on the map (`TAGS`) only name places that can be seen, so check each screen size for missing ones as well as colliding ones.
- If a pop-out gets taller than its scene's `low` allows, it covers the glowing spot, and scene 2 has no other way on. Try the small phones on the 2D map too (`closer.js 320 640 s live.json lite`).
- Journey pop-outs must fit 320x640 and a phone held sideways (844x390) without scrolling; those two sizes fail first.
- Small-screen rules must come last in `journey.css`: it is loaded after `head.html`, so a new general style there undoes the compact layout. Run `journey.js` at 320x640 and 844x390 after any style change, and `longest.js` for the longest live wording.
- A sentence that changes while a card is in use needs room kept for its longest version (`dayRoom`), and a card must not be placed again while its slider is held (`DAY.hold`). One extra line of text moved the whole day card under the visitor's finger.
- A pressed button with a thicker border is taller, and moves everything around it. Give the unpressed one the same border in a see-through colour.
- `low` for scene 2 is the height of its card with every source making something. It was measured on a quiet day, so a day with six sources overflowed. Work out the worst case (`fits.js`); don't measure today's.
- A source can make 1% in plants that aren't on the map while all of its stations rest. A key to things drawn on the map must be made from what's drawn (`lightMix`: the key and the lights read the same list), not from the national shares.
