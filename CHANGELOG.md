# Changelog

Each release of the GB power map is listed here, newest first. Version numbers follow the pattern **major.minor.patch**: the middle number goes up for each batch of new features, the last for small fixes. Links identify published merges where available. Some candidates shipped together in a later release.

The version shown in the main menu and About panel follows the latest numbered release.

## v1.0.0 · Ready to share · 31 December 2026 · [PR 30](https://github.com/adnanr34/gb-power-map/pull/30) · [e5ef974](https://github.com/adnanr34/gb-power-map/commit/e5ef97452f28d983cc367540eb28d361b94f2635)

Built on v0.20.1. Nothing new to learn: no new feature, station, capacity or journey step. The solar estimate and a few words change, as below. [Results and open checks](REVIEW.md).

- **Fixed: journey scene 2 could scroll on a phone.** With six sources each making 1% or more, its card was up to 34 pixels too tall. The room kept for it was measured on a quieter day. It now has room for the longest names with every source making something, at all the phone sizes tested from 320 to 412 pixels wide. The Galaxy S23 Ultra's width (384) was among the worst.
- **Fixed: journey scene 6 held sideways had 1 pixel to spare.** The words "Boiling the kettle:" are now only read aloud at that size, which leaves 22.
- **Fixed: the day slider could jump sideways while being dragged.** When the sentence above it changed from one line to two, the whole card moved, and the clock landed on a different time (0.30 of the way along in place of 0.20). The sentence now always has room for its longest version, and the card never moves while the slider is held. Pressing a time button no longer moves the slider by 4 pixels either.
- **Fixed: "right now" on a card left open for an hour with no connection.** Cards already gave the time of the figures, but one that was open when they turned an hour old kept saying "Not running right now". It now changes within a minute.
- **Fixed: the "Breakfast" button could split as "Breakfas / t"** on phones 320, 360 and 375 pixels wide. Each button is now as wide as its word needs, and `journey.js` and `fits.js` fail if any word on a journey card is split.
- **Pins slide more cheaply while the map is dragged.** The browser rechecked the page about 19 times a frame upright, and painted every pin again. It's now about 2 times, with no repainting. Nothing looks different. A test on the owner's phone showed that this wasn't what made dragging slow.
- **Dragging on a slower phone softens the picture sooner, and keeps it soft.** The phone test showed that the cost is the number of dots drawn. One long hitch could fool the map into going back to full sharpness. It sharpens again as soon as the map is still. On the owner's phone the first version of this never softened at all, because one unlucky comparison switched it off. It now needs two. On the Pixel 8 Pro, dragging went from 36 to 53 frames a second and the longest pause from 0.25 to 0.09 seconds, with no blur noticed.
- **Fixed: solar said 0% on winter mornings.** Elexon's solar figure arrives about two and a half hours late. The estimate that fills the gap failed when the sun had barely been up. It now also uses yesterday at the same time. On real December figures the average error halved, from 885 to 444 MW. It's still an estimate, and a sudden change in the weather can still make it wrong by several gigawatts for an hour or two. [Method and accuracy](DATA_SOURCES.md#review-follow-ups--30-december-2026).
- **Fixed: a failed request could make running power stations read "Not running".** If Elexon doesn't answer for some stations, they now show an estimate or "No figure just now". This covers live figures, the replay and the journey, and holds even if every request fails. Found by ChatGPT's [independent reviews](REVIEW.md#independent-electricity-review).
- **Clearer about where figures come from.** The text view says "Declared", not "Measured". Station cards give their own time. Nothing 20 minutes old or more is called "now" (it was an hour). The journey says "of Britain's power", and counts France's three links.
- **Fixed: closing the journey on its last card** changed the visitor's own settings. X and Escape now put them back.
- **Fixed: South Humber Bank's biggest unit** changed its name at Elexon in November or December 2026 (`T_SHBA-1` to `T_SHBA-3`), so the map would have missed it running. The new name is the probable successor, not a confirmed one.
- **Fixed: solar readings could be thrown away** when one request failed, giving zero. A blank reading also counted as zero, for wind too, and the replay could show a midday reading at midnight. Elexon sometimes sends a half-hour twice, with a corrected figure, and the live map and the replay could pick different ones. All readings now go into one store shared by the live map, the replay and the journey, and the figure published last counts. In daylight with none at all, the map says "No figure", and the day charts say when solar is missing.
- **Fixed: a blank national figure could count as zero.** If Elexon sent no figure for gas, say, the map could show 0% and name the wrong biggest source. The figure before it now stands in for up to 20 minutes. After that the map stays at the last complete time and says so. Elexon hasn't sent such a blank in the 73 days of 2026 checked.
- **Fixed: a corrected wind reading** heard first by the replay now changes the live map straight away.
- **Fixed: early wind figures.** In March and April 2026 Elexon published some half-hours before they had ended, with almost no wind, then corrected them. The map now leaves such figures out.
- **The frequency dial stops saying "Live"** when its last reading is 20 minutes old.
- **Fixed: the saved figures could lose every station** when one request failed. They now keep what arrived. This starts working after a merge.
- **Fixed: the map could stop moving for good** if a phone took the page's graphics away at the wrong moment.
- **Older figures are told in the past tense** on every journey card and optional answer, and solar's "It was dark" goes by the time of the figures.
- **Fixed: the journey's colour key** could list a source, such as biomass, when all of its stations on the map were resting and it sent no lights. The key and the lights now come from one list.
- **Night lights are drawn together.** They took 48 drawing steps and now take 2, with exactly the same picture.
- **Lighter after exploring.** Detailed models of London, Glasgow and Staythorpe stayed on show after zooming back out, so the opening view grew with every place visited: from 1.62 to 2.10 million shapes upright. Far away, the simple versions now come back, as they already did for most gas stations. It now reaches 1.84 million. That's still over the limit of 1.80, which hasn't been changed.
- **The 1.83 million reading sideways** was a measuring mistake: the moving clouds' shadows were counted into the picture. The opening view sideways is 1.66 million, within the limit.
- **New checks:** `fits.js`, `slider.js`, `stale.js`, `frames.js` and `figures.js`, with the real days that caused the faults kept in `src/tests/fixtures/`.
- **Checks:** all 105 passed on the final build. Eleven drawing counts after exploring or while flying in are over a landscape limit and are recorded as known exceptions. Flying to Drax can also go over for one frame, as it can on v0.20.1. Speed, download and opening times are otherwise the same as v0.20.1. No accessibility faults or page errors were found. These are from a test computer. Dragging was also confirmed on a Pixel 8 Pro.
- **Simulated visitors** (automated runs of the whole journey, read through afterwards; not real people):
  - *Curious adult (phone, Bradford):* finished in 795 words (figures for 16:45 on 31 December, already dark: wind 48%, imports 19%, nuclear 13%, gas 9%). Liked guessing wind and being told straight away, with the time of the figures. Could be confused that scene 1 points to Walney but the ride home starts from Hornsea. Would change: use one wind farm throughout, or say why it changes.
  - *Student (laptop, every "why" question opened):* finished in 1,991 words. Liked the taps-and-pool answer on whether it's really a mix. Could be confused by the voltage steps, because one substation is described but not drawn. Would change: draw it.
  - *Energy-savvy (large screen, every question opened):* finished in 2,008 words. Liked that estimates are named as estimates, with a time on each figure. Could be confused that the last card lists five sources adding up to 97%, with one called Other: hydro (2%) and biomass (1%) are left off. Would change: list them all.
  - *Keyboard only (desktop):* reached the end without a mouse in 875 words, and liked that the biggest stations are named in words. Could be confused by the voltage list, which is read out in full on three cards. Would change: a shorter card on scene 2, and that list said once. Not tried with a real screen reader.
  - *Older phone (small, 2D map, Stornoway):* finished in 849 words. Liked that the last 90 miles on smaller lines and cables are explained. Could be confused that the street is the same for every town. Would change: show less text on a small screen.
  - *Colour-blind (laptop, colour-blind colours):* finished in 785 words without needing colour alone, because every source has its name and symbol. Liked that solar's figure is called an estimate. Could be confused that nothing beside it says how it's made. Would change: say so there.

## v0.20.1 · See what you picked · 30 December 2026 · [PR 28](https://github.com/adnanr34/gb-power-map/pull/28) · [3d5c80c](https://github.com/adnanr34/gb-power-map/commit/3d5c80c6713727a3b31af6ffc3331d40a157cd6f)

[Pages deployment](https://github.com/adnanr34/gb-power-map/actions/runs/52730979357) succeeded. See [verification and open checks](REVIEW.md).

Built on v0.20.0. No station position, capacity, interface layout or journey step changes. How power flows are worked out doesn't change, but some stations' live outputs do, because of the fix below. The owner chose the look from pictures (a thin gold outline, no tint, nothing dimmed), tried a private copy on a Pixel 8 Pro and approved publication on 30 December 2026.

- **Whatever you select has a gold outline** with a thin dark edge, in place of the yellow ring that vanished close up. It works for stations of every kind (closed and unfinished ones too), wind farms, solar, batteries, interconnectors, substations, lines, cables, towns and searched places, in all three art styles, by day and night. The thing keeps its own colours.
- **It follows what's really drawn.** Turbine blades and their outline turn together. Lines and cables are outlined along their route, and an interconnector together with its cable. When a detailed station replaces the plain one, the outline changes with it. Trees, fences, pipes, cranes and yard equipment are left out.
- **From far away** a wind farm has one line round the whole farm, and small things have a small circle that the outline grows out of as you get closer.
- **The 2D map matches:** the same gold line and dark edge. Towns, substations and searched places are marked there for the first time.
- **Fixed: old figures called "right now".** When the live service can't be reached, the map shows saved figures. If they were an hour old or more, the top card already said "was", but the journey still said "right now", and cards said "Not running right now", "Output now", "Flow now" and "Demand now". They now give the time, such as "at 14:30".
- **Fixed: a tap on a substation could open the station beside it.** With the pins off, tapping each of the 83 substations from eight sides picked the right one 471 times in 664 on v0.20.0, and never at Kergord or Neilston. It's now 639. In the other 25 a neighbouring building stands in front.
- **What the outline costs** (phone-sized picture, test computer): nothing until something is selected. Then 4 to 21 more drawing steps and 1,000 to 35,000 more shapes a frame while the view moves, and one step when it's still. Selecting takes 21 ms at most, on top of the card. It uses about 2.4 MB of working pictures.
- **Speed limits, all met:** the opening view (1.62 million shapes, 3.21 with every shadow redrawn), close up (at most 0.64 and 2.80) and models (108 MB) are the same as v0.20.0. The page to download is 1,471 KB, 9 more (limit 1,500). The longest pause on a first zoom is 57 ms (limit 100), and 115 ms with the processor slowed four times (limit 250). These are from a test computer that draws in software.
- **On the owner's Pixel 8 Pro:** 60 frames a second, with a longest pause of 0.22 seconds. The owner didn't say which actions these cover. Not yet tried on the Galaxy S23 Ultra.
- **Known and left alone:** with a phone held sideways, the opening view draws 1.83 million shapes against a limit of 1.80, as v0.20.0 does. No station measured goes over its limit sideways any more.
- **Fixed: some running stations showed "Not running".** When a station runs only because the grid tells it to, Elexon lists that as an instruction. The map asked for instructions in a two-minute window, but Elexon returns only those that start inside it, so most were missed. It now looks back two hours; the longest instruction found on three sample days lasted 88 minutes. At 08:10 on 30 December gas was making 3,120 MW: the old way found 537 MW at the gas stations, the new way 2,925. The start of the 24-hour replay is fixed too, and so is a rounding slip that could keep the older of two instructions accepted in the same minute. The national totals were always right and don't change. It downloads about 50 KB more every five minutes while live. The saved figures (`tools/snapshot.py`) have the same fix, from the first half-hourly run after publication.
- **Checks:** 90 of 92 passed on the full run. The two failures are journey faults that v0.20.0 has too, on days with today's mix of sources (below). One heading changed after that run, so every check that reads the journey or the cards was run again: 30 of 32 passed, with the same two failures. No accessibility faults and no page errors. The outline also stayed on through every what-if, a replay and a turned screen at phone, tablet and desktop sizes, and Escape clears it.
- **Found, not changed (in v0.20.0 too):** when six sources each make 1% or more, scene 2 of the journey scrolls by 11 pixels on a 390-pixel-wide phone, and scene 6 held sideways has almost no room to spare. On a computer, the day slider can shift sideways while it's being dragged, so the clock lands on a different time.
- **Simulated visitors** (automated runs of the whole journey plus a look at the outline; not real people):
  - *Curious adult (phone, in full):* liked that Drax stands out at once and stays marked close up, and finished the journey in 790 words. Confused by a gold ring round a town, when a station's line hugs its buildings. Would change: a line in the help.
  - *Student (laptop, in full):* liked following one power line across the country. Confused that a wind farm goes from one big ring to separate turbines while zooming in. Would change: nothing.
  - *Energy-savvy (large screen, in full):* liked that an interconnector is marked with its cable. Confused, on the first build, that every gas station said "Not running" while gas was 12% of supply (now fixed). Would change: nothing more.
  - *Keyboard and screen reader (desktop, in full):* liked that `/`, a name and Enter marks the place, and Escape clears it. Confused by nothing new; the outline is only for the eye, and the card already says the name. Would change: nothing.
  - *Older phone (small, 2D map, in full):* liked that towns and substations are now marked on the 2D map. Confused that old figures carry a date in the journey, which makes some sentences longer. Would change: say it once at the start.
  - *Colour-blind (laptop, in full):* liked that the mark is a shape with a dark edge, so it doesn't rely on gold. Confused near undersea cables, which are yellow too. Would change: a slightly wider line round cables.

## v0.20.0 · Easy to explore · 30 December 2026 · [PR 26](https://github.com/adnanr34/gb-power-map/pull/26) · [fa2075b](https://github.com/adnanr34/gb-power-map/commit/fa2075b5485ff2164904fd6aafe6077a3cd059b4)

[Pages run 52657852307](https://github.com/adnanr34/gb-power-map/actions/runs/52657852307) succeeded. [Deployment checks and evidence limits](REVIEW.md).

Built on rc.12. No power flow, station position, capacity or journey word or step changes. The owner chose the three pin designs from mock-ups and signed the release off on 30 December 2026.

- **Places come first.** A pin's list shows working stations and towns, then closed stations, then lines under "Power lines and cables". A line never leads a pin that holds a place.
- **Lines and cables have symbols:** a pylon for overhead lines, two joined dots for buried and undersea cables.
- **Pins show output.** They're 14 to 34 dots wide by what each station is making, live, in a replay or in a what-if. A working station making under 20 MW goes pale. Closed stations keep their grey look.
- **A station at rest says so:** "Not running right now" instead of "0 MW declared".
- **Stations shown as a pair list the capacity of each,** from the government's list of power stations (DUKES 5.11). The totals are unchanged.
- **Search:** the list no longer runs off short, wide screens, and closed stations come after working ones that match equally well.
- **Journey scenes 2 and 6** have slightly closer lines, so the longest station name no longer makes them scroll on a phone.
- **The 2D map suggestion** never covers a card, list or panel.
- **Slow or broken connections:** if the fonts never answer, the map opens anyway (before, the page stayed blank). If the 3D software fails, a message says so with a "Try again" button, and it offers one after 30 seconds if loading is very slow. If Elexon says nothing for 8 seconds, the saved figures show (before, the built-in ones stayed). A late answer still replaces them.
- **Slow-connection test (first visit, test computer):** the map opens in 2.3 seconds on 4G, 6.6 on slow 4G, 20.5 on 3G, and 11.3 on slow 4G with the processor slowed four times. A second visit takes 1.4 seconds.
- **Checks:** all 89 passed. Every working station in the opening view was tapped or clicked: 92 on a phone and 109 on a desktop, none wrong. Some stations sit in groups, so 61 and 52 of them were offered in a list. Opening view 1.62 million shapes, 3.21 with shadows (limits 1.8 and 3.5); close up at most 0.71 and 2.75 (limits 2.2 and 4.5). Page to download 1,462 KB (limit 1,500). Moving the map with pins on takes 1.30 to 1.34 times the page's work with them off, slightly more than rc.12 measured alongside (1.23 to 1.29; limit 1.8). On the owner's phone, dragging the map ran at 50 frames a second with a longest pause of 0.23 seconds, and the zoom to Drax at 55 with 0.15.
- **Simulated visitors** (automated runs of everyday tasks on the main map and the whole journey, plus a look at pictures; not real people):
  - *Curious adult (phone, in full):* liked that the fullest pin (23 places) now starts with Grain, not a power line, and finished the journey in 780 words. Confused by searching "Ratcliffe": the substation comes above the closed power station. Would change: put the station first.
  - *Student (laptop, in full):* liked that Drax and Pembroke say "Not running right now". Confused by why some pins are bigger or paler, which the main map doesn't explain. Would change: one line about it in the help.
  - *Energy-savvy (large screen, in full):* liked seeing the capacity of each station in a pair, and the search finding Didcot B before its substation. Confused that those capacities only show after opening the site details. Would change: mention both stations on the short card.
  - *Keyboard and screen reader (desktop, in full):* liked that lines have a heading of their own, that focus returns to the pin, and that `/` still opens search. Confused that a list still opens on the close button. Would change: start on the first place.
  - *Older phone (small, 2D map, in full):* liked that the 2D map has the same sizes, symbols and order, and that saved figures show their time. Confused by towns mixed in with stations in a list of 19. Would change: group towns together.
  - *Colour-blind (laptop, in full):* liked that lines are told apart by shape, and that pale pins differ by brightness, not only colour. Confused that a small pin and a pale one can look alike from far out. Would change: a thicker ring on pale pins.

## v0.20.0-rc.12 · Smoother on phones · 28 December 2026 · [PR 25](https://github.com/adnanr34/gb-power-map/pull/25) · [39261f3](https://github.com/adnanr34/gb-power-map/commit/39261f30466f4dfa036d549722e2b0f5107cbf1d)

Built on rc.11. No feature, figure, station or journey step changes. At rest the map looks the same. The owner signed it off on 28 December 2026, without speed readings from a phone.

- **Shadows are kept, not redrawn.** With clouds in the sky, every other frame redrew the shadow of everything on the map, about 1.5 million extra shapes, so frames came unevenly. Now only what moves (clouds and turning blades) is drawn again, 10 to 20 times a second.
- **Nothing off screen is drawn close up.** Land, buildings, pylons, turbines and batteries outside the view are skipped.
- **Less wasted work on the picture:** edges are smoothed once instead of twice, and the blur is skipped where there's nothing to blur.
- **A safety net on Auto quality:** if the map moves at under about 50 frames a second, the 3D picture is drawn a little smaller (down to 70%) until it stops, then goes back to full sharpness. Labels and buttons stay sharp. High quality and the Illustrated style never do this.
- **Shapes drawn a frame, with clouds, rc.11 and rc.12:** opening view 2.46 and 1.60 million; close to a station 3.10 and 0.84 million. The heaviest frames went from twice the work of the lightest to 1.1 times.
- **Speed on a test computer that draws in software, not a phone:** close to a station a frame takes 231 to 240 ms, against 353 in rc.9 and 353 to 375 in rc.11, about a third less. At the opening view it's about level (462 to 500 ms against 500). The page's own work is about level with rc.11: dragging 12.5 ms against 11.8, zooming 16.4 against 15.7. Opening time is unchanged.
- **Tests:** `smooth.js` counts the shapes, compares every dot with a full redraw in seven views (all three styles, and night), looks for smeared shadows and checks the safety net. A review found shadows smearing in the Illustrated style, the safety net switching itself off, and a sea floor fault in very old browsers. All three are fixed, and the first two have tests that failed before the fix.
- **Checks:** 84 of 86 passed. Both failures are the journey text at 2.0 that scrolls by 24 pixels, which rc.9 has too. Close to a station a phone draws at most 0.65 million shapes at the places measured, 2.74 million with a full shadow redraw (limits 2.2 and 4.5). Page to download 1,460 KB (limit 1,500). No phone speed readings yet.
- **Simulated visitors** (automated runs of everyday tasks on the main map and of the journey, plus a look at pictures; not real people). Screens and wording are the same as rc.11, so its remarks still stand:
  - *Curious adult (phone, in full):* liked that labels stay crisp when the 3D picture softens, and that the soft picture is hard to tell from the sharp one. Confused by the same long pin lists (BritNed's holds 18). Would change: stations and towns before lines.
  - *Student (laptop, in full):* liked that search, card and details all worked first time. Confused when a pin's first place is a power line. Would change: places before lines.
  - *Energy-savvy (large screen, in full):* liked that replay and shadows still agree with the time of day. Confused by Drax at 0 MW without a reason. Would change: say on the card that it isn't running just now.
  - *Keyboard and screen reader (desktop, in full):* liked that arrows, `+` and `/` work as before and focus comes back to the pin. Confused that a pin's menu opens with the close button focused. Would change: start on the first place.
  - *Older phone (small, 2D map, in full):* liked that the 2D map is untouched. Confused that the replay button sits below the edge of the GB mix panel (the same in rc.9). Would change: move it up.
  - *Colour-blind (laptop, in full):* liked that symbols and colours are unchanged in every style. Confused by the plain grey diamonds for lines. Would change: a small line symbol.

## v0.20.0-rc.11 · Faster pins · Published as part of rc.12

Built on rc.10, which wasn't published either. Nothing about the map, stations, figures or journey changes.

- **Faster:** in rc.10 the pins made moving the map take 30 to 55% more work a frame than in rc.9. Most of that is won back. Each place keeps its own pin, and pins are grouped afresh about seven times a second while the map moves instead of on every frame. The replay slider is back to about rc.9's speed.
- **Every nearby place is listed.** A pin's list stopped at six places and left the rest out without saying so. Now it holds them all and scrolls.
- **Double-tapping a group zooms in,** as elsewhere on the map. It used to open a card for whichever place was under the finger.
- **Replay from a place** shows the full controls with Play again.
- **Keyboard:** `+` and `−` zoom after a card is closed, and `/` opens the main search.
- **2D map:** a station's name no longer covers its own dot.
- **Screen readers** no longer hear the card again at every step of the replay slider.
- **The first-visit tip** sits clear of the bar, and says two fingers turn the map. It said "twist", which does nothing.
- **Tests:** `pins.js` checks the pins' speed and all of the above. It fails on rc.10.
- **Speed on a test computer, not a phone** (work per frame in ms for rc.9, rc.10 and rc.11): dragging 20, 28 and 21; zooming 25, 33 and 28; turning 25, 31 and 27; replay 27, 30 and 27; moving the 2D map 18, 25 and 23. With the computer slowed four times: dragging 55, 109 and 71; zooming 71, 112 and 86. The pins still cost something, so rc.11 isn't quite as fast as rc.9 while the map moves.
- **Checks:** 79 of 82 passed on `ab6e3d4`. Two failures are the journey text at 2.0 that scrolls by 24 pixels, which rc.9 has too. The third was a slip in the new pin test, since corrected and passed three times in a row. Page to download 1,455 KB (limit 1,500). Not yet tried on a real phone.
- **Known and left alone:** held sideways, some stations go over the triangle limit with shadows, as they do in rc.9. On a computer, the pins look up what's under the mouse on every movement. A tap on a substation beside a station can open the station.
- **Simulated visitors** (automated runs of everyday tasks on the main map and of the journey, plus a look at pictures; not real people):
  - *Curious adult (phone, in full):* liked that a pin lists everything near it, and that Play is there when starting the replay from a place. Confused by long lists: BritNed's pin holds 18 places, at least half of them power lines. They run nearest first, but nothing says so. Would change: put stations and towns before lines.
  - *Student (laptop, in full):* liked choosing one place and getting its card at once. Confused when the first place offered was a power line (Didcot to Iver), when they had pointed at what looked like a town or station. Would change: the same, places before lines.
  - *Energy-savvy (large screen, in full):* liked that "declared" and "estimated" outputs are told apart, and that no nearby line is left out any more. Confused by Drax showing 0 MW without a reason. Would change: say on the card that the station isn't running just now.
  - *Keyboard and screen reader (desktop, in full):* liked that arrows move between pins, that the highlight is never lost while zooming, and that the replay no longer reads the card out at every step. Confused that typing W, A, S or D on a pin starts a search, though those keys move the map elsewhere. Would change: say how many places a list holds when it opens.
  - *Older phone (small, 2D map, in full):* liked names that stay off their dots, and double-tap to zoom. Confused that the replay button is below the edge of the GB mix panel, so it takes a scroll to find (the same in rc.9). Would change: move it up.
  - *Colour-blind (laptop, in full):* liked that pins carry a symbol as well as a colour, with the colour-blind setting on. Confused by the plain grey diamonds for lines, which look like buttons with nothing on them. Would change: a small line symbol.

## v0.20.0-rc.10 · Adaptive Selection · Published as part of rc.12

- Pins and dots respond to zoom. When several places are close together, choose from a nearby list with touch or keyboard.
- Focus and Share appear on selection. In landscape on phones the card sits beside the compact replay controls. Changing replay time keeps the selection.
- Import and export labels use the map palette and adjust their placement around controls.

## v0.20.0-rc.9 · Cables you can see · 28 December 2026 · [PR 24](https://github.com/adnanr34/gb-power-map/pull/24) · [062ff0d](https://github.com/adnanr34/gb-power-map/commit/062ff0d56cc760460168e55ce2f1368f89878f6c)

Finishes roadmap items 42 (lines that join up) and 66 (cables that are easy to see).

- **Undersea cables** are pale yellow with a dark edge, and thicker. They were thin, pale lines on pale water. They're drawn just clear of the surface, because the water tinted them. That's for show: the real ones lie on or under the sea bed.
- **Buried cables** are orange and white stripes with a dark edge. They were dark dashes on dark grass.
- Both stay bright at night and work in all three art styles and on the 2D map. Stripes, not colour, tell buried from undersea, so colour-blind visitors can too. The Layers panel's key matches.
- **Fixed:** 17 stretches of buried cable dipped out of sight near a shore, so the cable seemed to stop short. They now reach the water. Cables under a redrawn gas station's yard are still hidden on purpose.
- In the journey, cables keep their earlier slim look, so that they don't compete with the lines being talked about.
- Power flows, stations, substations, pylons and towns are unchanged (compared one by one).
- **Tests:** `joins.js` fails if a buried cable dips out of sight, and `colours.js` checks the edge and stripes with three kinds of colour blindness.
- **Checks:** 80 of 80 passed on `4a630e5`. Page to download 1,444 KB (limit 1,500). The owner tried the private copy on a phone on 28 December 2026: the cables look clear and the longest pause was 0.09 s. The owner signed off the cables and asked for them to be published. Still open for v0.20.0: 41 and 64 (pins and dots), five small faults, the slow-connection loading test, the six-visitor write-up and check C.

- **Simulated visitors** (six automated runs of the journey, plus a look at pictures of the main map; not real people):
  - *Colour-blind (in full, laptop, simulated red-green):* liked cables that stand out from land and sea in 3D and 2D. Confused by buried stripes that look yellow and white from far off, close to the undersea colour. Would change: name the cable type when a line is pointed at.
  - *Curious adult (phone):* liked seeing where the sea cables go. Might take the white moving dashes on a sea cable for stripes. Would like the key closer to the map.
  - *Student (laptop):* liked that the journey reads as before. The key sits in the Lines tab of Layers, which takes two presses to find.
  - *Energy-savvy (large screen):* figures and flows unchanged. Would point out that cables are drawn on the water, though the real ones lie on or under the sea bed.
  - *Keyboard and screen reader (desktop):* no change to names, order or focus. The new look adds nothing for them.
  - *Older phone (small, 2D map):* the new colours show in 2D and the page is 1 KB bigger. The slow-connection loading test is still to be done.

## v0.20.0-rc.8 · The last seven ordinary gas stations · 28 December 2026 · [PR 23](https://github.com/adnanr34/gb-power-map/pull/23) · [a9968d5](https://github.com/adnanr34/gb-power-map/commit/a9968d55dedad7104744387a67ad739c4d92dea3)
Stage 2 of [the infrastructure plan](PHASE5.md): the fourth and last group. The owner asked for it to be built overnight on 28 December 2026 without their input, and signed it off afterwards. Designs, sources, measurements and photograph credits are in [design/gas-group-4](design/gas-group-4/README.md). Contains OS data © Crown copyright and database right 2026.

- **Damhead Creek & Medway, Keadby 1 & 2, South Humber, West Burton & Cottam, Rye House & Enfield, Rocksavage & Carrington, and Spalding & Sutton Bridge** now look like the real places. Each of these stands for two or more real stations, so two are drawn side by side with a hedge between them, and the details say so. Killingholme is counted in South Humber's capacity but isn't drawn.
- **Capacities corrected** to [DUKES 5.11, May 2026](https://www.gov.uk/government/statistics/electricity-chapter-5-digest-of-united-kingdom-energy-statistics-dukes): Damhead Creek & Medway 1,500 to 1,560 MW, Keadby 1,600 to 1,572, South Humber 3,200 to 3,570, West Burton & Cottam 1,775 to 1,777, Rye House & Enfield 1,160 to 1,123, Rocksavage & Carrington 1,690 to 1,694, Spalding & Sutton Bridge 1,710 to 2,068, and Seabank 1,150 to 1,205. The map's gas total goes from 29.4 to 30.2 GW. All are drawn at their earlier size, so nothing around them moves. Estimated outputs of gas stations in what-ifs shift slightly, because they are shared out by capacity.
- **Immingham's newest unit** (T_HUMR-4) is now included in South Humber's live output.
- Positions, sizes, houses, connections and the flows on all 110 lines are the same as in v0.20.0-rc.7 (compared one by one). No cable touches a building or comes inside a fence at any of the seven.
- **Estimated:** chimney heights at South Humber Bank (70 m), West Burton (70 m), Sutton Bridge (75 m) and Medway (65 m, weak); Carrington's colours and shapes, as no open photograph was found; building heights, fan numbers, water and spacing. The station details and the About panel say so.
- **Phone speed:** ordinary models are now drawn in fewer steps and stored in about half the memory, with no visible change. The opening view takes 279 drawing steps, or 480 with shadows, against 391 and 705 in v0.20.0-rc.7 (limit 420 and 720). With all seven new stations visited, models take 103 MB (limit 115). On phones each new station's shadow is cast by its plain copy, which can't be told apart at that size; without that, West Burton and Spalding were slightly over the limit. The busiest close view, West Burton, now draws 4.24 million triangles with shadows (limit 4.5). The slowed zoom to Staythorpe, run three times on each version in turn, has a middle result of 163 ms against 166 ms (limit 250). Not yet tried on a real phone.
- **Fixed:** in fog, rain and snow the detailed gas stations stood out clear while everything round them was hazy. The transformer yards at Drax and Sizewell B had the same fault. All now share the haze.
- **Tests:** `pembroke.js` and `wires.js` cover the seven, and `zoom.js budget` can be given places by name; the full check now measures all seven at phone size.

## v0.20.0-rc.7 · Four more gas stations, and clearer lines · 28 December 2026 · [PR 22](https://github.com/adnanr34/gb-power-map/pull/22) · [9773bb8](https://github.com/adnanr34/gb-power-map/commit/9773bb81ff52fbf11394c0687c73ee3eccc3da83)
Stage 2 of [the infrastructure plan](PHASE5.md): the third group, from the pictures the owner approved on 27 December 2026. Sources, measurements and photograph credits are in [design/gas-group-3](design/gas-group-3/README.md). Contains OS data © Crown copyright and database right 2026.

- **Peterhead** has its two concrete chimneys on the cliff, **Grain** three silver ones beside the gas terminal, **Connah's Quay** four white square towers by the Dee, and **Severn Power** green buildings with five silver steam pipes.
- **Grain's capacity is corrected** from 1,275 MW to 1,404 MW ([DUKES 5.11, May 2026](https://www.gov.uk/government/statistics/electricity-chapter-5-digest-of-united-kingdom-energy-statistics-dukes)), so the map's gas total goes from 29.3 to 29.4 GW. Estimated outputs of gas stations in what-ifs shift slightly, because they are shared out by capacity. Grain is still drawn at its earlier size, so that nothing around it moves.
- **Power lines pass outside the fence** at Connah's Quay and Severn Power. At Severn one cable crossed a corner of the yard. No cable touched a building there, before or after, but from a low angle a line can still pass in front of a station. Where lines connect, their lengths used for the power flows, and the flows themselves are unchanged. Seabank was looked at too: two cables cross a corner of its yard and touch nothing, so it was left as it is.
- Each station's details, and the About panel, say what is estimated: the chimney heights at Connah's Quay (80 m) and Severn Power (60 m, a weak estimate), building heights, fan numbers, water and spacing. Peterhead's 170 m comes from a photographer's note.
- **Phone speed:** the four stations took model memory from 103 to 109 MB in the standard test. Storing the land's shading and the stations' finishes in smaller numbers brings it back to 103 MB (113 MB after visiting all four, limit 115), with no visible change. Drawing steps with shadows in the opening view go from 687 to 705 (limit 720). The slowed zoom to Staythorpe, run six times on each version in turn, has a middle result of 164 ms, against 167 ms for v0.20.0-rc.6. On the owner's Pixel 8 Pro the longest pause was 0.16 s at Peterhead, 0.09 s at Grain, 0.16 s at Connah's Quay and 0.11 s at Severn Power. Not yet tried on the Galaxy S23 Ultra.
- **Tests:** new `wires.js` fails if an overhead cable touches a redrawn gas station's real shapes, or comes inside the fence at the two sites above. `pembroke.js` covers the four new stations and fails if anything hides a chimney's orange gas band, near or far: the review found Peterhead's hidden from far away, and it was fixed before release.

## v0.20.0-rc.6 · Smooth zooming on phones · 27 December 2026 · [PR 21](https://github.com/adnanr34/gb-power-map/pull/21) · [8602cb2](https://github.com/adnanr34/gb-power-map/commit/8602cb25116b9507984babcd43265638d6cc200c)
Speed only. The look at High quality, figures, power flows, station positions and the journey's words and order are unchanged. Times are from a test computer, with a phone-sized screen and the drawing itself left out.

- **The first zoom no longer stops the map.** It used to build all 15 detailed stations at once, a pause of about 1.8 seconds. Now only stations near where you're heading are built, a few thousandths of a second in each frame, and the longest pause is 0.05 to 0.07 seconds. The plain model stays until its replacement is ready, which then fades in over a third of a second. London and Glasgow do the same.
- **The map opens sooner:** about 2.2 seconds instead of 2.6, with every position and flow the same.
- **On the owner's Pixel 8 Pro at High quality**, the longest pause on a zoom is 0.23 seconds at Staythorpe, 0.18 at Drax and 0.20 at London, at 43 to 58 frames a second, and the owner signed it off as smooth. Nearly all of what's left is the phone's browser or graphics chip, not the map's own code. The earlier version wasn't timed on the phone.
- **Models take less memory:** about 105 MB at most, from 115.
- **Tests:** `zoom.js` fails if a first zoom pauses the map, if a station flashes or vanishes while it changes, or if the new phone speed budget in ROADMAP.md is passed.
- **Known:** with the data of 27 December, two journey texts are slightly too long for their box, which scrolls: scene 2 by 24 pixels on an upright phone and scene 6 by 15 pixels on its side. v0.20.0-rc.5 does the same, so three journey checks fail with that data; the other 64 of 67 pass.

## v0.20.0-rc.5 · Four more gas stations · 27 December 2026 · [PR 20](https://github.com/adnanr34/gb-power-map/pull/20) · [39a2c46](https://github.com/adnanr34/gb-power-map/commit/39a2c4607f393bc68936930977b769bec6a4fe08)
Stage 2 of [the infrastructure plan](PHASE5.md): the second group, from the pictures the owner approved on 26 December 2026.

- Seabank, Didcot B, Saltend and Little Barford are redrawn from the site plans in their environmental permits (EPR/BV3006IN/V005, EPR/YP3930LZ/V011, EPR/QP3539LE/V012 and EPR/AP3630LG/V006), Ordnance Survey building outlines and photographs. Contains OS data © Crown copyright and database right 2026.
- **Seabank** has three polished chimneys on funnel-shaped boiler houses. **Didcot B** has two round concrete chimneys (85 m) and a thin one with a blue top (101 m). **Saltend** has three blue boiler houses between a creek and the sea. **Little Barford** stands between the river and the railway.
- Each station's details say what is estimated or illustrative. Little Barford's chimney height (about 64 m) is worked out from a photograph, because its permit doesn't give one, and the About panel says so.
- **Corrected since the approved pictures:** Saltend's north-east corner now follows the coast. Its road ran outside the sea wall and the end of the wall hung in the air. Its north road now passes behind the transformers, its two thin chimneys no longer stand inside a cooling row, and Seabank's parked cars are off the road.
- Capacities and power flows are unchanged and no other site has moved.
- **Tests:** `pembroke.js` covers all four, and now fails if one building stands inside another or a road leaves a walled yard.

## v0.20.0-rc.4 · Small screens and first steps · 26 December 2026 · [PR 19](https://github.com/adnanr34/gb-power-map/pull/19) · [0e6a9d0](https://github.com/adnanr34/gb-power-map/commit/0e6a9d040dddecfe9914c0f1b22d59edc8f5338b)
Fixes for faults the test kit found after the Phase 1 redesign.

- **Journey on small phones and phones held sideways:** every card fits without scrolling, with the same words. On "Your street" the last voltage step and the question were hidden. "Your answer" is no longer cut short.
- **A tip on moving the map** (drag, zoom, rotate) shows once again after the opening menu. The redesign had switched it off.
- **Panels:** Settings and the others no longer cover the bottom bar (on a phone held sideways, the bar waits until the panel closes), a station card is put away while Imports and exports is open, and Wind opens beneath the menu on mid-size screens.
- **Screen readers and voice control:** the chapter button's name matches its words, and the Settings headings are in order.
- **Tests:** four were waiting for a Next button that is now greyed out instead of hidden, so three never finished. They and the panel tests now follow the redesign. The checks for overlaps, cut-off text and accessibility are as strict as before.

## v0.20.0-rc.3 · Four gas stations by water and field · 26 December 2026 · [PR 18](https://github.com/adnanr34/gb-power-map/pull/18) · [e2c7fa2](https://github.com/adnanr34/gb-power-map/commit/e2c7fa2ef972a5cb0a499e624683114efa483cde)
Stage 2 of [the infrastructure plan](PHASE5.md): the first group after Marchwood.

- Shoreham, Great Yarmouth, Coryton and Langage are redrawn in Marchwood's style, arranged as on the site plans in their environmental permits (EPR/DP3433DM/V003, EPR/KP3531US/V008, EPR/EP3833LY/V003 and EPR/AP3633BL/V006).
- **Shoreham** stands between a dock and the beach, with the tallest chimney of the four (100 m). **Great Yarmouth** has the river on one side and the beach on the other. Both are cooled by water, so their cooling fans have gone.
- **Coryton** has two chimneys side by side and a large air cooler on legs. **Langage** has two boiler houses with one shared chimney, and an air cooler, inside a planted bank.
- Chimneys are to scale with each other: 100 m, 70 m, 55 m and 65 m. Great Yarmouth's height comes from a summary of an operator's note, not the note itself.
- Colours, roofs, building heights, neighbours, boats and small details are illustrative. We haven't been able to compare them with photographs. Distances are squeezed.
- The ground at the two coastal stations is lower, so that they meet the water. Power flows, wind turbines and the other stations haven't moved.
- Plymouth's round base shows in full. The ground raised for Langage covered about half of it, on the live map too. A test now checks every town's base.
- A buried cable that crosses one of these yards is hidden there. The About panel says which gas stations show their real chimneys.

## v0.20.0-rc.2 · What Powers the UK? · Phase 1 candidate · [2d23776](https://github.com/adnanr34/gb-power-map/commit/2d237760015c7ca9e68a7b8fe3163734cf5d85e5)

Published through [PR #15](https://github.com/adnanr34/gb-power-map/pull/15) with Marchwood from v0.19.5. The owner accepted Phase 1.

- Explore a larger map with compact search and controls. Open the electricity mix or a station card for more detail. Swipe cards on mobile or use the buttons and keyboard.
- Follow the existing ten Journey chapters using an illustrated guide and fold the story away to see the map.
- Updated the opening screen, settings, weather, layers, scenarios and replay. The electricity figures cover Great Britain. Northern Ireland is planned.
- The wider Journey redesign, selection targets and cable improvements remain separate work.

## v0.19.5 · Marchwood on the water · 25 December 2026 · [PR 14](https://github.com/adnanr34/gb-power-map/pull/14), [b918317](https://github.com/adnanr34/gb-power-map/commit/b9183177ad2d306d4a0e1b9dcc29d55f4135575e)
Stage 2 of [the infrastructure plan](PHASE5.md): the pilot for the other gas stations.

- Marchwood, near Southampton, is redrawn from the site plan in its environmental permit (EPR/BL6217IM/V011) and photographs: two tall boiler houses with chimneys through their roofs, blue stepped air intakes, the big turbine hall and the brick building by the water.
- It has its own waterfront: a quay, a gravel wharf with a dredger alongside, moored yachts, a rocky shore and trees. Windows and lamps light up after dark.
- The cooling fans have gone, because the real station is cooled by sea water.
- The ground there is lower, and a short stretch of coast has moved inland to meet the quay. Distances are squeezed, and vehicles, doors and other small details are illustrative.
- The parts are shared (`gaskit.js`), ready for other gas stations. From far away a plain copy takes over, with about a fourteenth of the detail, so that more stations like this won't slow the map.

## v0.19.4 · Everything joins up · 25 December 2026 · [PR 12](https://github.com/adnanr34/gb-power-map/pull/12), [8c76327](https://github.com/adnanr34/gb-power-map/commit/8c763270073d1517c9300a6f656f0f5bc1a37e48)
Stage 1 of [the infrastructure plan](PHASE5.md).

- Every working site now has a link drawn to the grid. 78 had none: all the gas, nuclear, biomass, hydro, battery, solar and onshore wind sites.
- Gas, nuclear, biomass and hydro stations use overhead lines. Wind, solar and batteries use buried cables. The station's details say the route is an example.
- Overhead lines come down onto the substation's equipment. They used to stop in the air above it.
- Buried cables are striped light and dark, and follow the ground, so they show up on any surface, by day and night. Undersea cables are brighter and thicker.
- 30 substations that were hidden inside a station, or cut into one, now stand beside it. Only the model moves: the power-flow figures are unchanged.
- Corrected: Severn Power feeds the grid in south Wales. The map had it joining at Seabank, across the Severn.
- New test, `joins.js`, fails if a line, cable or site is ever left unconnected.

## v0.19.3 · Room to breathe · 25 December 2026 · [0ae5122](https://github.com/adnanr34/gb-power-map/commit/0ae51227998f440dc7c6559207f87da7b826bc61)

The map was crowded, so the models are smaller and more of the country shows between them.
- **Smaller models:** power stations, battery sites, cable stations, towns, houses and pylons are about a third smaller. Wind turbines and solar farms are a quarter smaller, and substations a fifth.
- **Closed coal stations** are now less than half their old size, so working stations stand out. They're still there to select.
- **Nearer their real places:** fewer sites have to be moved apart, and fewer hang over the shoreline.
- **Tidier towns:** houses and office blocks no longer stand inside power stations and substation yards, and seaside towns sit further back from the cliff, on lower mounds.
- **Solar farms** keep all their panels. Seven of the eight were missing some where a town or station was in the way, and the South East and Lincolnshire farms had none at all.
- **Easier to tap:** a tap that just misses a small station or substation now picks it.
- **Closer views:** you can zoom in closer, and searching for a station or town flies nearer.

Sizes still follow each station's capacity, never its live output.

## v0.19.2 · Staythorpe and the River Trent · [PR 10](https://github.com/adnanr34/gb-power-map/pull/10) · [98b8723](https://github.com/adnanr34/gb-power-map/commit/98b8723d7b43c02e8d16614ab4a0c65a4d89b8de)

Staythorpe in Nottinghamshire has been rebuilt to follow the real site plan and photographs, with the countryside around it.
- **The station:** two large pale halls, each shared by two units, and four bare metal chimneys standing in two close pairs. Three long banks hold 28 cooling fans, two big white tanks stand beside the chimneys, and the old brick pump house sits on its arches above the river. The chimneys now have only a light wisp, because the site was designed to avoid visible plumes.
- **The River Trent:** the first river in the countryside on this map. It sweeps round the station in a wide bend, between grassy banks with willows, and fades into the land at both ends. The water stands still for visitors who ask for less movement.
- **Around it:** the Lincoln to Nottingham railway, a lane to the village, fields of bare soil, oilseed rape and young corn, and warm lighting after dark. Zoom in for the smaller details.
- **Fixed:** houses that poked up through the old station have been removed, and low-poly land no longer pokes up through painted ground.
- **Illustrative:** distances are squeezed together to fit the map. The fields, doors, fittings and small buildings are illustrative, and so are the orange chimney bands, which mark gas stations across the map. The big substation across the railway and the line joining it to the station aren't drawn.

Pembroke and every other station keep their designs.

## v0.19.1 · Pembroke · [PR 8](https://github.com/adnanr34/gb-power-map/pull/8) · [1597f27](https://github.com/adnanr34/gb-power-map/commit/1597f2720fe977f8fab3fe7f8a84f00dcbaf3e52)

Pembroke now has five chimneys with steam that responds to generation, a painted yard that follows the shoreline and lit buildings after dark. Zoom in to see the pipework, roof details and switchyard. The small fittings are illustrative. The station reuses shared points in its 3D shapes and uses a smaller yard texture to reduce memory use. Other gas stations retain their existing designs.

## Unnumbered update · 24 December 2026

[PR 1](https://github.com/adnanr34/gb-power-map/pull/1) placed Pembroke on the terrain with planting, local paving, additional building detail, yard lighting and industrial fittings that appear as visitors approach. [Published commit](https://github.com/adnanr34/gb-power-map/commit/3f57ede). The displayed version stayed at v0.19.0. The shared gas model was unchanged.

## v0.19.0 (23 December 2026, commit [e25e549](https://github.com/adnanr34/gb-power-map/commit/e25e549))
The rest of the journey: the electricity comes home, and the question is answered.
- **Drag through the day:** pull a marker along the last 24 hours, or jump to breakfast, noon, teatime or 3am, and see what would boil the kettle at that moment.
- **Why the beat matters:** the scene now says what happens if it falls too far, as in August 2019. Hold a button to call for help (one press works too). Batteries are named and act first, then all the pumped hydro stations.
- **Ride home along the big lines (new scene):** set off from the biggest station of whichever source is making the most, and follow the lines to the big substation nearest your town. It's labelled as an example, because nobody's own power can be traced. Skip, an arrow key or a touch on the map hurries it along.
- **Down your street, by touching the equipment:** grid supply point, substation, green box and meter, with the voltage falling at each.
- **Your answer:** back in the same kitchen, the kettle clicks off. Your guess against the answer, how the power got there, what the boil cost, how much carbon it released, and when power should be cleaner (NESO's forecast).
- **Smaller points:** kitchen comparisons say how big a boil is and that the survey covered homes in England; "How it's made" stays on the wind farm you were just looking at; the smallest phones get the colour key; the biggest stations are also given in words, for people who can't see the pins.
- **Fixed before release:** a code review found seven faults, among them a button that did nothing and non-stop requests to the carbon service when it was down.

## v0.18.4 (23 December 2026, commit [45bc249](https://github.com/adnanr34/gb-power-map/commit/45bc249))
What the visitors noticed: five fixes from playing the six visitors in v0.18.3.
- **Colours that are easier to tell apart:** the colour-blind setting now covers the power sources too: the moving lights, pins, bar, charts and labels. Before, wind and nuclear looked almost the same to many people with red-green colour blindness. "Is it really a mix?" says where the setting is.
- **The kettle test in words:** screen readers now hear the beat fall from 50 to 49.83 hertz, and climb back.
- **Estimates say so:** the busiest line is now called our estimate, and so is a station's output when it doesn't report its own.
- **New questions:** "What if it slowed too far?", "How fast can they help?" and "What else is on the street?" replace questions that came round twice.
- **Groups of farms:** a whole area's solar or wind farms are no longer described as if they were one site.

## v0.18.3 (23 December 2026, commit [776bdd9](https://github.com/adnanr34/gb-power-map/commit/776bdd9))
A closer look: the journey moves in close, so you can see what it's talking about.
- **Closer views:** the map now flies to your town, the source, the line or the cable being talked about, instead of showing all of Britain from far away. Drag the map to see the rest.
- **What the moving lights are:** "It comes from everywhere" now says what the lights are, what their colours mean and where they're heading, with your town named on the map. It also says it's a picture, not a route.
- **More than a kettle:** the kitchen has a fridge, a washing machine, a TV and a phone on charge. Tap one to compare it with boiling the kettle.
- **The kettle wobbles while it boils.** It stays still if your device asks for reduced motion.
- **Tapping is explained once,** in the first scene. After that the words are only about electricity, and a short hint appears if you stop for a while or join part-way.
- **Northern Ireland:** the lights no longer fly to a town there, because it's on a separate grid. They go to the example street, and the words say why.
- **Tidied up:** town names slide out from under the glowing spot, "Use the example street" is easier to see, the wind model stands out from the turbines behind it, and the 2D map opens the journey on the whole country, then puts your kettle on your own town.

## v0.18.2 (23 December 2026, commit [b4c2f17](https://github.com/adnanr34/gb-power-map/commit/b4c2f17))
Room to read: a calmer pace, and clearer answers in the first five scenes.
- **Time to read, in every scene:** nothing glows for your next tap until you've had time to read. Words fade in and out gently, the last scene's words stay up while the map sets off, and "A day in seconds" plays more slowly, with a bigger pause button. The Back button has its name on it.
- **Your town first:** the journey opens by asking where your kettle is, with "Use the example street" beside it. It's still optional, and kept only in your browser.
- **Your guess gets a straight answer:** "You're right" or "Not quite: it's wind right now", then why the glowing pin is where it is.
- **Tap any underlined word:** every word in the glossary is underlined the first time it appears in a pop-out or an answer.
- **Resting sources still show:** tap solar after dark and its pins are there, drawn hollow. Cables sending power out and stations pumping water uphill say so.
- **How it's made:** the models are seen from a three-quarter angle that drifts slowly (it stays still with reduced motion). The labels are in plainer words: "Sunlight sets electricity flowing".
- **Fly in to a power line:** the map moves in to the line you choose and names both ends. "See all the lines" takes you back out.
- **The cables have names:** each cable abroad is labelled with its country.

## v0.18.1 (22 December 2026, commit [cbdc5a1](https://github.com/adnanr34/gb-power-map/commit/cbdc5a1))
The map is the journey: words now appear in pop-outs on the map, and you move on by touching things instead of pressing Next.
- **A new way through:** something on the map glows, you tap it, and the map answers. The card that sat over the map has gone. What's left is a small strip: nine dots, Back, Skip and ×. Every scene has a question to open, such as "Why not use only wind and solar?"
- **1. Your kettle, your guess:** start in the kitchen, choose your town if you like, switch the kettle on and guess what's boiling it.
- **2. It comes from everywhere:** light pours in from all over Britain, and your guess meets the answer. The mix bar stays in colour.
- **3. Meet the sources:** tap any pin, or a button, to see what it is and how much of your kettle it's boiling. "Other" is explained at last.
- **4. How it's made:** a small working model, opened up, rises out of a real station. Set gas, wind, nuclear, solar, hydro or biomass going, change the wind, the sunshine or the power, and see how many kettles it could boil. Those figures are examples, and labelled as such.
- **5. The lines that join it all up:** tap any big power line to see where it runs and roughly how much it's carrying, then tap a neighbouring country to see whether it's sending or receiving.
- **The day, the kettle test, the street and the ending** carry over from v0.18.0 into the new pop-outs. They get their own redesign in a later release.
- **Find your town:** search and the journey now know about 1,430 towns and cities, up from 33, including Bradford, Doncaster, Warwick, Aberystwyth and Stornoway. Welsh and Gaelic names work too. (Names: Ordnance Survey, Open Government Licence.)
- **Better cards:** a town's card says where its power comes from and the nearest big sources. A station's card says how it works in one line.
- **Northern Ireland:** Belfast and Derry/Londonderry are no longer labelled as Ireland. Its cities have their own card, and the journey says plainly that they're on a separate grid.
- **Fixed:** choosing a region no longer leaves the last place's card open.

## v0.18.0 (22 December 2026, commit [ffeebd5](https://github.com/adnanr34/gb-power-map/commit/ffeebd5))
Hands on the grid: the journey is now eight short scenes you can finish in about 12 presses, instead of 16 steps and about 40.
- **The eight scenes:** Your kettle, Who's making it, A day in seconds, Look inside, Power on the move, Keep the lights on, Down to your street, and Your kettle now. Captions are 20 words or fewer, and change when it's calm, dark, exporting or when power is flowing north. The longer explanations are still there behind "Read more".
- **Switch the kettle on:** a button in the first scene lights the kitchen, then power pours in from all over Britain.
- **A day in seconds:** the last 24 hours play by themselves, with a pause button and a small chart. With reduced motion switched on, it waits for you to press play.
- **Smooth moves:** what's lit up fades out, the camera moves, then the next things fade in. Labels close before the camera sets off and open one at a time. Longer trips take longer, and stations no longer pop in and out.
- **Jump to any scene** with the row of buttons at the top of the card.
- **Grid supply point:** a new model beside the street shows where the national network hands power to the local one, with a glossary entry.
- **Bigger map on desktop:** the card sits at the left, so Britain is larger and the south coast is clear.
- **2D map:** the journey now draws its pins, lit lines and streams of light there too.
- **Fixed:** the "Switch to 2D map" offer no longer covers the journey, and the haze no longer washes over the map when the camera pulls back quickly.

## v0.17.2 (22 December 2026, commit [e4d59b2](https://github.com/adnanr34/gb-power-map/commit/e4d59b2))
First impressions: small fixes from the design review.
- **Phones, first view:** the map opens showing all of Britain, Shetland included, on the 3D map and the 2D map. The sentence saying what's supplying most power stays in view, and Imports, 24h and Share have words under them. The "drag, pinch, tap" hint now appears the first time you reach the map.
- **Tapping during the journey:** on phones, one short fact appears in the journey card instead of a details window hidden underneath it.
- **Country labels:** one label and one total per country.
- **Washing machine:** a short answer under the top sentence. When the carbon figure is our own estimate and close to where the advice changes, the advice is gentler.
- **Readability:** a darker search hint, a backing behind the menu's small print, bigger tap areas, and text that follows your browser's text-size setting.
- **Main menu:** "Start exploring" and "Your power's journey" are large, the rest smaller. The journey's introduction now says about seven minutes on Play.

## v0.17.1 (22 December 2026, commit [59989e8](https://github.com/adnanr34/gb-power-map/commit/59989e8))
Quick fixes: a steadier camera in the journey, tidier shadows, and details on the right.
- **Camera:** every move in the journey starts exactly where the camera is, even if you've moved the map. Starting, going back and closing the journey no longer make the picture jump, the haze eases in and out, and the map stays still while the text changes within a step.
- **Finish and ×:** the camera stays where it is. If that's further out than usual, the normal zoom limit returns as you zoom back in.
- **Mixed like water:** one move straight to the whole map, fitted to your screen, from the south coast to Shetland. It no longer stops at the street first.
- **Shadows:** the soft dark patches under buildings now go when you switch a source off. Drax, Sizewell B, Hinkley Point C, Pembroke and Dinorwig no longer show patches left by the simpler models they replace.
- **Details window:** on larger screens it opens on the right, under the top card. It moves to the left of the Sky, Wind, Layers or Imports panel if one is open.
- **Menu:** "Your power's journey" is now in the map's own menu.
- **Wording:** "Links across the sea" explains exporting as well as importing, whichever way power is flowing. "Wind heading south" explains curtailment: wind farms are asked, and paid, to switch off when the lines are full. It's in the glossary too.

## v0.17.0 (22 December 2026, commit [c258999](https://github.com/adnanr34/gb-power-map/commit/c258999))
A journey that's easier to follow: one short idea at a time, with labels on the map instead of long text beside it.
- **Smaller card:** each press of Next shows one short idea, with small dots for how many are left in that step. On phones the card takes about a quarter to a third of the screen instead of half, and nothing needs scrolling at normal text size. On larger screens it's a slim caption at the bottom centre. The longer explanations are behind "Read more".
- **Pop-out labels:** one or two at a time, each with a thin line to the thing it describes. They follow the camera, stay on screen and keep clear of the panels. Screen readers read them out, and the 2D lite map shows them as text.
- **Fifty times a second:** the whole network now pulses together, slowed down about 100 times, while the undersea direct-current cables stay steady. The kettle test is its own set of steps, one line at a time beside the dial, and waits for you; the pulse slows during the dip (exaggerated so it can be seen). The battery and hydro pins appear after the line that explains them. Nothing pulses for visitors who ask for reduced motion.
- **From station to grid:** Next zooms out to the network, Next again moves on, and Back reverses it.
- **Down to your street and Inside your home:** labels for the 33 kV pole line, primary substation, underground cable, distribution substation, meter box, solar panels, car charger and heat pump. The heat pump has moved from behind the end house to its side wall, where it can be seen.
- **Links across the sea:** the cables are pinker, and the text says so. **Storing power with water:** says plainly that battery sites do the same job as the lake but run flat sooner.
- **Keys:** wind farms are shown by their pin instead of a blue bar, and the kettles by kettles.
- **Glossary:** a button in the journey, with that step's words first, and words with a dotted underline in station cards that explain themselves when tapped. New entries: grid, voltage, frequency, high-voltage DC cable, substation, primary substation, distribution substation, battery storage and heat pump.
- Fixed: country names running off the edge of phones during the journey, and dark stripes and a pale, sharp-edged patch that could appear when the camera was pulled right back (seen on our software test graphics). On a phone held sideways, the journey card now sits at the left so the map gets the rest.

## v0.16.0 (22 December 2026, commit [bb7f8f3](https://github.com/adnanr34/gb-power-map/commit/bb7f8f3))
Polish: the best-known stations, your street, the two other art styles and the wind get their finishing touches, and the carbon question has an answer even when the carbon service is down.
- **Carbon figure when the service is down:** the Carbon Intensity service has been failing since 19 December. The map now says so and shows its own figure, marked as an estimate, in the bottom bar, the full mix panel, the text view and the end of the journey. It multiplies the live mix by the service's own published carbon factor for each fuel (links to Norway, Belgium and Denmark are left out because it publishes none for them). Tested against 658 half-hours the service published on 14 days between August and December 2026, it was typically within 15 g, 9 times in 10 within 27 g, and gave the same low/moderate/high rating 82% of the time. The service's own figure comes back by itself when it recovers.
- **"Is now a good time to run the washing machine?"** The full mix panel and the text view now answer in a plain sentence, but only when the figures are less than an hour old.
- **Hero stations** (rebuilt in Blender): each has its fuel-colour band. Hinkley Point C is on a smaller plot with grass, trees and car parks, and both reactors now have their domes (the second was lifted on in July 2025; the old model still had it on the ground). Dinorwig's mountain is the green of the land around it, with its upper lake sunk in a crater and deeper-coloured water. Drax's biomass domes are a pale cream to hint at the wood pellets inside (the real ones are white), which leaves Sizewell B's dome the brightest white on the map.
- **Landmarks:** the Shard's floor lines can be seen, and town bases have a thin stone edge over grassy banks instead of a tall stone drum.
- **Your street** now sits in a small neighbourhood, with a park, pond and football pitch in front and a side road and back street of plain houses behind.
- **Wind gusts** end in a small curl, like the "windy" weather icon.
- **Illustrated style:** soft, see-through clouds; land in four flat tones; a soft ink line round the coast; and no more straight-edged step in the sea.
- **Low poly style:** clouds appear again.
- Fixed: stations that are closed or still being built no longer say they're "shown running at the average rate". Starting the journey closes the full mix panel, which used to cover it on larger screens. The Wind button's spoken label matches what it shows.

## v0.15.0 (21 December 2026, commit [c53ab9c](https://github.com/adnanr34/gb-power-map/commit/c53ab9c))
One finished product: the menu, the map and its panels now look and behave like one thing, with the controls together on the right.
- **Main menu and loading screen:** the same rounded lettering as the map, in ordinary sentence case, with a green "Start exploring" button. Orange is only used for the keyboard focus outline, which no longer appears round the map for people using touch or a mouse.
- **Top card:** moved to the top right on wide screens, with Menu, Sky, Wind and Layers opening directly beneath their buttons. It says one live sentence ("At 21:15, wind is supplying 37% of Britain's power."). It's open on a first visit and folded to its title bar after that, unless you choose otherwise. When folded, search is behind an icon.
- **Scenarios:** behind a "Scenarios" button, with the chosen one outlined and ticked. If the card is folded while a scenario is on, it still says which one and offers "Back to live".
- **Bottom bar:** three groups: figures, mix bar and buttons. The mix bar is taller and names every source that fits, not just the top three. The Scotland-to-England figure is also in the full mix panel, marked as modelled, so phones can see it.
- **Data credit:** moved from the bar into About, Help and the text view, now with the year and a link to the licence, as Elexon's licence asks.
- **Station cards:** the fuel's icon as a coloured badge.
- **Hint:** how to move around now appears at the bottom left, above the bar.
- **Movement:** cards and panels fade in over 150 ms; nothing moves for visitors who ask for reduced motion.
- **Short screens, such as a phone on its side:** the menu fits without overlapping the small print, and the bottom bar no longer covers the top card.
- Fixed: Settings and About fill the width on phones, the "Art style" box is no longer cut off, and the main menu's wind figure can be read where it crosses the turbine.

## v0.14.0 (21 December 2026, commit [c0e2bc1](https://github.com/adnanr34/gb-power-map/commit/c0e2bc1))
Base map and night: the land and sea step back, the night map can be read, and the power lines look like cables.
- **Land colours:** softer, cooler greens and muted sandy hills instead of orange-gold ones, with gentler hill shading. The shape and height of the hills are unchanged. Station lawns are toned to match.
- **Calmer sea:** a smoother sea floor, quieter surf and fewer flecks in strong wind, so sea cables and wind farms are easier to see.
- **Close-up detail:** a fine grass and rock pattern fades in as you zoom in, where the hills used to look blurry. It isn't drawn from further out.
- **Night:** a faint outline of the coast, a slightly lighter land tone, and warmer city lights (more than twice as many).
- **Consistent sizes:** onshore wind turbines are about a third smaller, so they stand about a quarter taller than a typical pylon instead of nearly twice as tall. Offshore turbines are still bigger.
- **Lines that look like cables:** lines keep the same thickness on screen at every zoom instead of swelling into ribbons. Close up, each overhead line parts into two cables that hang from the pylons' arms and sag between them.
- The land pictures are about a quarter smaller to download.

## v0.13.0 (21 December 2026, commit [0f1bcc5](https://github.com/adnanr34/gb-power-map/commit/0f1bcc5))
Models carry the data: the station models and lines now say more about what's happening on the grid.
- **Fuel colours on every station:** each station carries a band in its fuel's colour from the key and mix bar: gas chimneys have an orange band, the biomass chimney an olive one, nuclear domes and reactor blocks purple, hydro powerhouses and pumped-storage portals teal, interconnector converter halls mauve, battery control buildings indigo, offshore substations blue and solar-farm rails yellow. (Onshore wind farms have no buildings, so their turbines speak for themselves. The five Blender-made hero stations keep their own models.)
- **Gas stations look less alike:** one boiler and chimney for roughly every 420 MW, a turbine hall as long as its units, four mirrored or turned-round layouts, and either an air-cooled condenser on stilts or a row of fan cooling cells.
- **Lighter industrial colours:** pale warm-concrete cooling towers, mid-grey roofs, light chimney bands, and dark only at the chimney tips.
- **Smoke and steam:** thinner and wispier, and now sized by each station's live output as well as fading with it.
- **Battery lights:** steady green while charging, pulsing amber while sending power to the grid (they were green and blue). Amber is much lighter than green and only amber pulses, so the two stay distinct for red-green colour-blind visitors.
- **Solar panels** catch a faint blue sheen in daylight.
- **Sea cables** are thinner and a paler sea-blue, so they no longer read as dark dashes.
- **Mix bar:** every slice wide enough has a tiny icon (turbine, sun, atom, flame, leaf, drop, arrows, lightning bolt), and the three biggest sources are labelled ("Gas 38%", or just "24%" beside the icon when the slice is narrow). The labels re-fit when the window changes size, and icon and text colours are picked per slice for contrast. Screen readers hear every slice's name and share.
- **About:** says the number of chimneys on a gas station is a rough guide to its size, and that smoke follows each station's output.
- **400 kV lines** are about twice as thick as 275 kV lines and have a slight glow, so the backbone of the network stands out.
- Fixed: the 50 Hz stop of the journey called the battery pins "green"; they're indigo since v0.12.1.

## v0.12.1 (21 December 2026, commit [5c8af43](https://github.com/adnanr34/gb-power-map/commit/5c8af43))
- Battery storage is now indigo-blue instead of lime green, so it can no longer be mistaken for gas orange by visitors with red-green colour blindness (the two were almost identical to them). Every source colour is now at least about 30 steps apart on a standard colour-difference scale under red-green colour blindness simulations, or clearly different in lightness.

## v0.12.0 (21 December 2026, commit [29b4808](https://github.com/adnanr34/gb-power-map/commit/29b4808))
Calmer, grounded map: the scenery is quieter so the electricity data stands out.
- **Clouds:** about half as many, thinner and slightly see-through, gathered offshore and towards the edges of the screen; they fade away when you zoom in, or while a card or the journey is open.
- **Water:** reservoirs, ponds, tanks and rivers are now in the sea's blue family (darker middle, lighter edge, pale shoreline) instead of bright cyan.
- **Station bases:** the ground under each station is levelled into its slope, so the base stands only a little above the land. The base sides are land-coloured instead of concrete.
- **Ground shadows:** a soft dark patch under station buildings, trees and onshore wind turbines (one extra drawing step in total).
- **Labels:** country labels are white pills like the city labels, with a two-way-arrow icon in a pink-purple accent, and "idle" in quiet grey instead of alarm red. City label dots are green instead of gas orange.
- **Colour-blind-safe fuel colours:** hydro is deep teal (was blue, close to wind), imports are a muted magenta (was pink, close to nuclear's purple), biomass is olive (was tan, close to gas orange). The journey's wording now says "mauve cables".
- **Text sizes:** four sizes only (title 22 px, heading 17 px, body 14 px, caption 12 px). Captions are never smaller than 12 px and use a darker grey. The big titles on the main menu and loading screen, the large numerals and the labels inside charts keep their own sizes for now.

## v0.11.0 (21 December 2026, commit [91eba7d](https://github.com/adnanr34/gb-power-map/commit/91eba7d))
- New **Low poly** art style (Settings → Art style): faceted land and sea in flat pastel colours, beaches, rock and snow on the hills, low-poly woods, and faceted models. The carbon map and snow/wet weather don't show on the low-poly ground yet.
- Your power's journey: fuel pins (an icon per fuel, bigger for more output, with a minimum size) replace the coloured columns; whole-UK and Scotland views now look along the line from Land's End to John o' Groats; "Mixed like water" shows a glowing halo round the houses; "Fifty times a second" has a moving wave, a supply-and-demand balance, the lit network, and a "switch on half a million kettles" test that shows batteries and pumped hydro responding (a simplified example).
- Phones: a slimmer top bar with search behind an icon, and a two-row stats bar with icon buttons, so more of the map shows. Help moved into the ☰ Menu (Main menu, Settings, Help, About); duplicate buttons removed.
- Pylons no longer pile up where lines meet a substation or share a corridor.
- The loading screen now matches the main menu.

## v0.10.0 (20 December 2026, commit [035f3ac](https://github.com/adnanr34/gb-power-map/commit/035f3ac))
- Your power's journey: a new opening stop explains what the journey covers; no soft-edge blur during the journey; whole-country and Scotland views are seen at an angle from the south-west so the coloured columns stand up; the map dims behind lit lines and columns on wide views so they stand out; "From station to grid" waits for you to press "Pull back to see the network"; "Down to your street" frames the substation, green box and cables to the houses; "Inside your home" frames the last three houses.
- Solar farm panels now face south, turned slightly west (they faced north before).
- New **Settings**: in the main menu and from the ☰ Menu button on the map, which now opens a small menu with Main menu, Settings and About. The Layers panel's Display tab is now just the carbon map.
- Version number and this changelog added.

## v0.9.0 (20 December 2026, commit [025734f](https://github.com/adnanr34/gb-power-map/commit/025734f))
- Main menu every visit, with a spinning turbine close-up, How it works and About screens, and a Menu button on the map.
- Guided tour, renamed **Your power's journey**, rebuilt four times (chapters, auto-play, live figures, coloured source columns, biomass at Drax, pink undersea cables, 15 steps).
- An example street showing the path from substation to home.

## v0.8.0 (20 December 2026, commit [16b6dc1](https://github.com/adnanr34/gb-power-map/commit/16b6dc1))
- Live imports and exports panel with a 24-hour chart and country labels.
- Battery storage: twelve battery yards that charge and discharge live.
- Wind compass, wind arrows, and turbines that face the wind.

## v0.7.0 (20 December 2026, commit [513666a](https://github.com/adnanr34/gb-power-map/commit/513666a))
- Detailed Blender models: London and Glasgow landmarks, rivers, roads and cars; Drax, Sizewell B, Hinkley Point C, Pembroke and Dinorwig.
- Loading screen, first-visit welcome and About panel; half-hourly data snapshot as a backup.

## v0.6.0 (19 December 2026, commit [e6d4e39](https://github.com/adnanr34/gb-power-map/commit/e6d4e39))
- Illustrated art style; redesigned stations, grid and towns; landmark centres for every town and city.

## v0.5.0 (19 December 2026, commit [68ac056](https://github.com/adnanr34/gb-power-map/commit/68ac056))
- Text view of every figure, a 2D lite map for slower devices, a no-WebGL fallback, and an accessibility and performance pass.
- Roadmap of planned updates added.

## v0.4.0 (19 December 2026, commit [fdd90f1](https://github.com/adnanr34/gb-power-map/commit/fdd90f1))
- Per-station live output from Elexon, a 24-hour replay slider, the carbon-intensity layer and shareable links.

## v0.3.0 (19 December 2026, commit [e28d261](https://github.com/adnanr34/gb-power-map/commit/e28d261))
- New interface: search, sky chip, Layers panel with key, phone bottom sheets; live weather from Open-Meteo; performance work.

## v0.2.0 (18–19 December 2026, commit [6c0696a](https://github.com/adnanr34/gb-power-map/commit/6c0696a))
- Miniature relief map with Northern Ireland, scale-model stations, pylons and cables, night lighting and weather.

## v0.1.0 (18 December 2026, commit [2e0bbab](https://github.com/adnanr34/gb-power-map/commit/2e0bbab))
- First live map of the GB grid using Elexon data.
