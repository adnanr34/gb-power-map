# Roadmap

## Current priorities after v1.0.0

The owner approved this sequence on 30 December 2026. See [decisions](DECISIONS.md), [handover](HANDOVER.md), [release evidence and outstanding checks](REVIEW.md) and [approval rules](TEAM.md#release-workflow). The detailed earlier briefs preserve their original scope and test requirements. Later dated outcomes supersede their scheduling instructions.

1. **Stabilise the published map.** Items 41, 42, 64, 66 and 116 shipped. Preserve the accepted interface and Adaptive Selection. Address the two data-dependent Journey failures, review landscape rendering and check grid instruction coverage. See the [handover](HANDOVER.md) for reproduction details.
   The v1.0.0 candidate fixes both Journey failures and explains the landscape reading. It also found that solar reads zero on winter mornings, on the published map too. See [the source register](DATA_SOURCES.md#review-follow-ups--30-december-2026). The candidate now fixes that and what ChatGPT's data review found. ChatGPT's independent check ended CLEAR. **Steps 1 and 2 are done: v1.0.0 shipped on 31 December 2026.** Its [deferred items](REVIEW.md#final-electricity-review-of-e5ef974) wait for a later release.
2. **Qualify v1.0.** Resolve confirmed barriers to access, correct data interpretation or selection. Repeat checks A, B and C on the same final version. Keep the [80% exploration aim](DESIGN_SYSTEM.md), 90% selection goal and connected-line tests. [Panel feedback](PANEL.md) and outside participation are optional. Keep the six simulated visitors.
3. **Cinematic Journey.** Planning may continue. After v1.0, assess the approved opening and on-demand assets first. Retain today's Journey until an accepted replacement is ready. See the [creative plan](CREATIVE.md).
4. **Infrastructure and landscape.** [Stages 1 and 2](PHASE5.md) shipped. Nuclear is the next proposed family after v1.0, then hydro with landscape work. Keep Model B as the visual benchmark. Coordinate weather geography and item 43 before increasing density or seasonal effects.

5. **Future Network.** [Research two projects](https://github.com/adnanr34/gb-power-map/issues/4) in parallel when authorised. Follow [the source register](DATA_SOURCES.md). After v1.0, use item 14 for a fixed-camera comparison from today through 2050, with status, dates, uncertainty and a return to the prior live view. Reuse the timeline for history (15). Later compare published scenarios, constraints and delays without inferring local routes. Keep Build your own mix separate, clearly simulated and resettable.

Revisit visitor feedback, accessibility and speed at every planning meeting. Preserve all named backlog items and dependencies below. The owner chooses the order after v1.0.

## How every update is checked (added 2026-12-20)

Complete pre-release checks before publication. Close A8 and record the final merged commit for A9 on the issue after deployment. Batch the final changelog link as specified in TEAM. Items also list their own extra checks.

### A. Quality and performance checks (before every release)
1. **No errors:** a scripted run through the main features (menu, map, journey, 24-hour replay, what-ifs, text view, 2D lite map) on a desktop-sized and a phone-sized screen, with no errors in the browser console.
2. **Accessibility:** an automated WCAG 2.1 AA audit (axe) with zero issues on desktop and phone; everything usable by keyboard alone; labels for screen readers; reduced-motion respected; colours checked with the colour-blind palette.
3. **Speed budget** (baseline re-measured 2026-12-20, every drawing pass in a frame added up, shadows included): the normal map view costs about 2.0 million triangles and 340–390 draw calls on desktop and phone; the page itself about 870 KB (350 KB compressed); detailed models load only when you fly close. A new feature shouldn't add more than about a third to that, or must say why. (Item 1 recorded 1.1 million triangles and 150 draw calls on 2026-12-19; the models added since then probably explain most of the rise, but the two may not have been measured the same way. A speed check-up is due, see C.)
   **Phones come first** (the owner's decision, 27 December 2026): where phone and desktop speed conflict, the phone wins. The phone budget, at High quality on a 448 × 900 screen, is checked by `zoom.js`:

   | | Triangles | With shadows | Draw calls | With shadows |
   |---|---|---|---|---|
   | Opening view | 1.8 million | 3.5 million | 420 | 720 |
   | Close to a station or city | 2.2 million | 4.5 million | 420 | 720 |

   `frames.js` counts single frames exactly, in every style and weather, and again after visiting places. The v1.0.0 candidate meets the opening limits on a fresh page in both directions. After most stations have been built, the opening view reaches 1.84 million upright and 1.95 sideways (3.57 and 3.68 with shadows, and 746 draw calls sideways). The limits stand. Bringing this view under them is open work, before or with the next model family.

   Models take at most 115 MB of memory, and at most 1.5 MB is downloaded before the map shows. The first zoom to a station or city must never pause the map for more than 100 ms on the test computer, or 250 ms with its processor slowed four times (best of three runs). New stations have to fit within this.
4. **Looks right at every size:** screenshots at six widths, from a small phone (320 px) to a large screen (1920 px), with nothing cut off or overlapping.
5. **Data cases:** live, replay, what-ifs, night and day, zero and negative figures (for example no sun, exporting, power flowing north), and the live feed failing (the free saved snapshot takes over).
6. **Facts:** every new fact checked against a current official source; estimates and modelled figures labelled as such.
7. **Leaves things as it found them:** features that change the view (the journey, for example) put the visitor's settings back afterwards.
8. **Preview and live verification.** Check the [required preview evidence](DESIGN_SYSTEM.md) before approval. After authorised merge verify Pages against the merged commit. Update any public mirror only with explicit permission.
9. **Version recorded** (added 2026-12-20): the version number raised and CHANGELOG.md updated with the release and PR reference pending the final commit link (add a tag only if authorised and supported).

### B. User testing (simulated visitor walkthroughs)
For every release people will see, the assigned tester takes on these visitors, tries a set of everyday tasks on the real page at their screen size, and reports what they liked, what confused them, what didn't work and what they'd change. Fixes are made and the test repeated before release, and a short summary goes to the owner.

**Focused testing (agreed 2026-12-21):** checks run once per release, not once per item. Section A always runs in full. In section B, the visitors a release could affect get a full walk-through and the others a quick look; a release that changes the interface (menus, panels, buttons, the bar) gets all six in full. For example, a colour change gets the colour-blind visitor in full, and heavier scenery gets the older-phone visitor in full.

| Visitor | Screen | What they're like |
|---|---|---|
| Curious adult | Phone | Knows nothing about electricity; short attention span; wants a simple answer |
| School student (14–16) | Laptop | Doing homework; needs clear facts and units they can quote |
| Energy-savvy visitor | Large screen | An engineer or journalist checking that figures and wording are accurate |
| Keyboard and screen-reader user | Desktop | Can't use a mouse or can't see the map; relies on labels and the text view |
| Older phone, slow connection | Small phone | Low patience for loading; checks the 2D lite map and the saved data |
| Colour-blind visitor | Laptop | Red-green colour blindness; checks charts and keys can be read without colour |

Typical tasks: "Where does my power come from right now?", "Is now a good time to run the washing machine?", "Which countries are sending us power?", "Why is Scotland's power going south?", "Find Drax and say what it burns". This is a simulation: it catches most problems early but isn't a substitute for real visitors, so the feedback button (item 16) will add real views later.

### C. Every five items
Done 2026-12-20 with the v0.10.0 release (see item 9) and 2026-12-21 with v0.15.0 (speed the same as v0.14.0: about 2.0 million triangles and 360–410 draw calls in the normal view; zero accessibility issues on 14 screens at desktop and phone sizes), and 2026-12-22 with v0.16.0 (about 2.1 million triangles and 370–420 draw calls in the normal view; 10 screens audited at desktop and phone sizes, one button label fixed, now zero issues), and 2026-12-22 with v0.17.0 (speed the same as v0.16.0, about 2.0–2.1 million triangles and 370–420 draw calls in the normal view; 15 screens audited at desktop and phone sizes, one faint table fixed, now zero issues). Done again on 2026-12-30 for v0.20.0 (1.62 million triangles and 280 draw calls in the phone-sized opening test; the accessibility audit found no issues). Next due with v1.0.0 (later dates are in the release plan). The early speed check on rc.6 was an interim measurement. The final v0.20.0 audit supersedes that interim status.

Each C audit compares phone and desktop speed with the baseline, checks accessibility across the site and reviews the experience of a first-time visitor.

## Release plan

The team in `TEAM.md` looks after this plan: it says what counts as a release, holds the v1.0 goal, and reviews the direction at the start and end of every release. If a release proves too big for one development session, split it rather than dropping checks.

### The way to v1.0
| Next | Goal | Covers |
|---|---|---|
| **v0.19.1 published** | Pembroke Model B | Shared gas changes excluded. See [release evidence](HANDOVER.md#verified-starting-point). |
| **v0.20.0 Easy to explore** (published 2026-12-30) | Select what you meant to, and see every line | 41, 64, 66, 42, a loading test on a slow connection, and any reported obstacles |
| **v0.20.1 See what you picked** (published 30 December 2026) | Whatever you select is clearly marked, close up and from far out | 116 |
| **v1.0.0 Ready to share** (published 31 December 2026) | The v1.0 goal in `TEAM.md` is met | Nothing new: checks A, B and C all pass on one version |

### After v1.0
Ideas to choose from, not a queue. They have names and no numbers; a start meeting gives one a number when it's picked. Details are further down, under the same names.

| Idea | Covers |
|---|---|
| Build your own mix | Its own section; also where the journey ends |
| Machines that piece themselves together | Owner's request (2026-12-23): in scene 4 ("How it's made"), the parts inside a power source appear one by one, as if being assembled, so it's clear what each part is and how they join. For all the sources. Must keep: a way to skip it, no waiting before the visitor can act, the finished machine straight away with reduced motion, and something suitable on the 2D map, which has no model. It should replace words rather than add them (the journey is at its 800-word limit). Models are in `machine.js` |
| Pictures for the 2D street | On the 2D map the trip down the street has words and a glowing spot but nothing to look at (older-phone visitor, v0.19.0) |
| The street in your own town | 99 (owner's request). Comes forward if real people notice the mismatch |
| Nations on the map | 88 (owner's request) |
| Turn the map quickly | Owner's request (2026-12-30), like Google Maps: a button that switches between looking straight down and the tilted view without changing the graphics (separate from the 2D lite map), and a compass that shows which way is north and turns the map to it when pressed. Agree the look and place from mock-ups first; phones first, and keep the [80% exploration aim](DESIGN_SYSTEM.md) |
| Models finished | Typical gas plant and nuclear station |
| Who runs your network | 11 and 19 |
| Past and future of the grid | 14 and 15 |
| Keeping the balance | 12 and 13, one-source spotlight, new battery sites |
| Your power, your bill | 10 and 17, prices at each end of the undersea links, missing carbon factors, and the wholesale price in the day scene (part of 83) |
| What uses the power | 18, example places (a farm, a factory), 63 |
| Share and learn | 16, spoken narration |
| Towns, seasons and styles | 20, Low poly follow-ups, more individual stations, 43 |

Text written before 2026-12-23 may use old numbers: "v0.18.5" is now v0.19.0, and the old v0.18.6 and v0.19.0 to v0.28.0 are the names above.

### Done
| Release | Covers |
|---|---|
| v0.17.0 A journey that's easier to follow | 44, 45, 47–53, glossary button, tap-to-explain words |
| v0.17.1 Quick fixes | 54–60 |
| Design review (done 2026-12-22, built nothing) | Direction chosen: "Hands on the grid". See "Design review outcome" below |
| v0.17.2 First impressions | 67–72 |
| v0.18.0 Hands on the grid | 46, 61, 62, 73 (the eight scenes) |
| Panel study (simulated, done 2026-12-22, built nothing) | What a varied panel would want from the journey. See `PANEL.md`; the owner added its suggestions to v0.18.1 |
| v0.18.1 The map is the journey (built 2026-12-22) | 78–82, 89 (replaces 74–77), with v0.18.0's day, kettle test and street carried over into the new pop-outs |
| v0.18.2 Room to read | 90–98 (the owner's feedback on scenes 1 to 5, 2026-12-23) |
| v0.18.3 A closer look (built 2026-12-23) | 100–103, 105, 106 (the owner's ideas after v0.18.2, 2026-12-23) |
| v0.18.4 What the visitors noticed (built 2026-12-23) | 107–111 (findings from playing the six visitors in v0.18.3) |
| v0.19.0 The rest of the journey (built 2026-12-23) | 83 (without the wholesale price), 84–87, 104, and the smaller points under v0.18.4 (except the loading test, which is in v0.20.0) |

Check C was done for v0.20.0 and is next due with v1.0.0.

## Next up

The detailed briefs below include historical delivery records. Use the release plan above for current priorities.

1. **Performance, quality and accessibility review** (started 2026-12-19)
   - [x] Frame rate: clouds draw only visible puffs with lighter geometry; station aprons merged; shadows redrawn less often. Triangles per frame about 3.4M → 1.1M, draw calls 343 → 150 (desktop) and 350 → 170 (phone).
   - [x] Colour-blind-safe colours: optional blue-to-brown palette for the carbon map and line loads
   - [x] Text contrast to WCAG AA, visible keyboard focus on the map and search, keyboard zoom, map landmark (automated audit: 27 issues → 0)
   - [x] Carbon layer shows in the saved-snapshot view (artifact copy)
   - [x] Terrain colour image as WebP with JPEG fallback (114 KB smaller, no visible change). The relief (normal) image stays JPEG: as WebP it saved another 220 KB but visibly softened the hill shading
   - [x] Text view: all figures as tables (key figures, mix, interconnectors, regional carbon, sortable station list), for screen readers and people without 3D graphics
   - [x] 2D "lite" map for low-end devices (offered automatically when the 3D map stays slow)
   - [x] No-WebGL fallback: the app loads with the 2D map and text view, and explains why


2. **Cel-shaded art style**: clean, crisp cel-shaded animation look, offered as a switchable style first (started 2026-12-19)
   - [x] *Illustrated* style in Layers → Display (`style=cel`): banded light, soft lighter shadows (cloud shadows included), flatter terrain detail, deeper blue sea, cool blue shade, flat cartoon steam. Miniature stays the default
   - [x] Tried and dropped (2026-12-19): an ink-outlined version (its hard shadows turned cloud shadows into dark stripes) and a bright *Toy town* look. Old links to them open Illustrated and Miniature
   - [x] Redesigned models (2026-12-19), for both styles: every station sits on its own raised plot (lawn, perimeter road, kerb in the fuel's colour) that stays level on hills. Nuclear has domed reactors with blue bands and arcs, red-and-white stacks, a cooling-water pond, tanks, offices and a switchyard. Gas, biomass, interconnector and hydro sites are rebuilt in the same style, with window bands that glow at night
   - [x] Crowded sites no longer cut into each other: neighbouring plots are nudged apart (at most about 20 km) or made a little smaller. Pylons are kept off station plots
   - [x] Substations are small fenced plots with finned transformers, gantries and a control building; pylons have girth bracing, insulator discs and an earth-wire peak; towns have gable-roofed houses with chimneys and office towers with glass bands in city centres
   - [x] Shore foam: a white edge and ripples rolling in along every coast. Painted sky: a gradient dome with brushy cloud streaks, a sun glow and stars at night, seen when the view is tilted towards the horizon
   - [x] Hydro and pumped storage redrawn: the upper reservoir sits on a raised terrace; hydro schemes have a buttressed dam with a spillway, penstocks, a powerhouse and tailrace; pumped storage has a walled upper reservoir, a lower lake joined by penstocks, a tunnel portal, a surge shaft and a switchyard
   - [x] Overhead lines bend around station plots, with no span crossing a plot (except lines that end at that station), and onshore wind turbines keep clear of plots
   - [x] Town centres (2026-12-19): every labelled town and city has a round raised plaza with miniature landmarks (for example London's Elizabeth Tower, London Eye, Shard, Gherkin, St Paul's and Tower Bridge on the Thames; Edinburgh Castle on its rock and the Scott Monument; the Liver Building; the Tyne Bridge and Angel of the North; Stoke's bottle kilns; Titanic Belfast and the Harland & Wolff cranes; Dublin's Spire). Houses and office towers ring the outside. Landmarks carry fine detail (arched and banded windows that light up at night, clock faces with hands, buttresses, pinnacles and battlements, the Gherkin's spirals, the Eye's capsules, Tower Bridge's walkways and chains), and each plaza has lamp posts, benches and flower beds Coastal plazas slide inland; lines, pylons, turbines, substations and station plots keep clear of them
   - [x] Town centre close-ups (2026-12-19): the zoom limit drops from 6 to 1.4 over a town centre and eases back away from it; every town's landmarks re-spaced from an automatic footprint check so none overlap or hang off the edge; Glasgow re-laid along the Clyde with a new Armadillo (stepped aluminium hull shells whose flared lips open onto framed glass bands, floodlit with glowing glazing at night), a glazed entrance front with a curved glass foyer; landmarks now stand on the plaza lawn rather than sinking into it, and a river check keeps buildings off the water, the Finnieston Crane, the Gallery of Modern Art and the Duke of Wellington statue with its traffic cone
   - [x] More lifelike landmarks (2026-12-20): bevelled block edges, roofs with eaves, smoother round shapes, stone sills, lintels and string courses on every windowed building, columns with bases and capitals; rebuilt Selfridges (blue form with silver discs), the Scott Monument (open gothic arches and tiers in weathered stone) and a rounded Wellington statue; the OVO Hydro added beside the Armadillo, glowing violet at night
   - [x] Detailed town centre pilot (2026-12-20, London and Glasgow): ring road with kerbs, centre dashes, pavements, lamps and moving cars; curved paths, a small square, hedges, flower beds, bushes, mixed trees, benches and people; stone river walls, bridge parapets and boats; Big Ben and Parliament in honey limestone with a black-and-gold spire, ribbed St Paul's dome, lattice Finnieston Crane. Next: roll out to other towns if liked, or try imported 3D models for hero landmarks
   - [x] Landmarks modelled in Blender (2026-12-20, London): Big Ben (Elizabeth Tower) and Tower Bridge rebuilt with the free 3D program Blender, run by script, with Gothic window tracery, gilded clock faces that glow at night, the belfry, the iron spire with dormers and the lantern, and for the bridge the Gothic towers with corner turrets, the arched road openings, the high-level lattice walkways, the bascules, the suspension chains and the shore towers; the Thames now widens into the Pool of London round the bridge piers. The models are packed small (about 150 KB together) and load a moment after the map; older browsers keep the simpler versions
   - [x] All London and Glasgow landmarks modelled in Blender (2026-12-20): London has the Houses of Parliament and Victoria Tower, the London Eye, St Paul's, the Gherkin with its spiral, the Shard, the Cheesegrater and the Walkie-Talkie. Glasgow has the Armadillo with its glazed bands, the Hydro, the Finnieston Crane, the Wellington statue with its cone, the Gallery of Modern Art, the City Chambers, a church and a tower. Both cities also have the ring road with kerbs, lines, lamps and bus shelters (London has red phone and post boxes), stone river walls with embankment lamps and bridge parapets, Blender-made cars, boats, people, trees, bushes, flower beds and benches. Each city is one small file (London about 560 KB, Glasgow about 320 KB) that downloads only when you fly close. Browsers that can't unpack it keep the simpler versions


3. **Loading and welcome screens** (done 2026-12-20)
   - [x] Loading screen: title, a spinning wind turbine and a moving bar that keep animating while the map is built, and short grid facts while it downloads
   - [x] First-visit welcome: what the map shows, how to move around (touch or mouse wording), replay and sky buttons, the GB-only note, and buttons to start, read about the data or open the text view. Shown as a main menu on every visit (since 2026-12-20), styled as a full-screen game-style title screen with an offshore wind farm spinning at live wind speed, and How it works and About the data as in-menu screens; skipped for shared links and the no-WebGL view; keyboard and screen-reader friendly
   - [x] About panel (from Help, the welcome, or "About" in the stats bar): Great Britain vs the UK and Northern Ireland's all-island market; where each number comes from, tagged measured, declared, estimated, modelled or illustrated; a glossary (MW vs GWh, capacity, load factor, interconnector, transmission vs distribution, rooftop solar, pumped storage, carbon intensity); a not-official note; credits and licences; a privacy note
   - [x] Done in v0.17.0: tap-to-explain words in station cards linking to the glossary; Elexon's attribution wording was checked on its licence page in v0.15.0 (year and licence link added)
4. **Free automatic data refresh** (done 2026-12-20)
   - [x] A GitHub Actions job (free for public repositories) runs the snapshot script every half hour and saves the latest figures, the last 24 hours and the carbon data to a separate `data` branch, replacing a single commit each time so the repository doesn't grow and the site isn't rebuilt
   - [x] The map uses that saved file whenever it can't reach Elexon directly, including for the replay. No Claude usage involved
   - [ ] Note: GitHub pauses scheduled jobs in a repository with no activity for 60 days; re-enable it from the Actions tab if the saved data stops updating

5. **Power stations modelled in Blender** (started 2026-12-20)
   - [x] First five, made with Blender for their existing plots and loaded only when you fly close (one 170 KB file): Drax (twelve cooling towers, boiler house, turbine hall, 259 m chimney, four biomass domes, a pellet train), Sizewell B (the white dome, turbine hall, stack, and the closed Sizewell A blocks), Hinkley Point C under construction (two EPR reactors, the giant ring crane, tower cranes, steel turbine-hall frames, site cabins), Pembroke (five gas turbine units with boilers and stacks, seawater forebay), Dinorwig (the slate-quarried mountain with its reservoir on top and the lake below)
   - [x] Steam and red aviation lights move to the new chimneys and towers; no extra drawing cost until you're near them; older browsers keep the simpler versions
   - [x] Onshore and offshore wind turbines (with item 6)
   - [ ] Moved to “Models finished, lines connected”: a typical gas plant and nuclear station used across many sites. More individual stations: “Towns, seasons and styles”
6. **Wind speed and direction indicator** (done 2026-12-20)
   - [x] Wind readout with a compass: a chip in the top panel and a Wind panel (speed in mph, Beaufort description, direction, windiest and calmest places, wind farm output and share of capacity)
   - [x] Local wind arrows on the map (switch on in the Wind panel), longer and warmer-coloured in stronger wind
   - [x] Blender turbines for every wind farm: tapered tower, nacelle, twisted three-blade rotor; offshore ones on yellow transition pieces with work decks and boat landings. Built into the page (15 KB), detailed close up and simple further away, so the overview costs the same as before
   - [x] Turbines turn to face the local wind (live readings, or the weather preset) and spin at their own farm's output, parking when it makes nothing; a wind farm's card shows its local wind
   - [x] The stats "wind" figure is now "wind share"


7. **Battery storage** (done 2026-12-20)
   - [x] Checked the data: Elexon's national fuel totals don't separate batteries (they sit inside "Other"), but every battery unit is listed individually and its half-hourly plan is signed (negative while charging). About 145 battery units, 7.7 GW
   - [x] Twelve of the largest built battery sites on the map (from NESO's connection register, matched to their Elexon units), with Blender-made battery yards: rows of battery containers, inverter skids and a substation with its control building. Built into the page (8 KB)
   - [x] Live charging and discharging for each site; roof light strips glow green when sending power and blue when charging, pulsing faster the harder they work; cables show the direction of flow
   - [x] A "batteries charging / discharging" figure in the stats bar, from every battery unit Elexon lists; also in the replay and the free half-hourly snapshot
   - [x] Battery storage layer chip; scenarios show illustrative battery behaviour (charging on windy nights and sunny afternoons, discharging on still winter evenings)
   - [ ] Moved to “Keeping the balance”: more battery sites as they're built; state of charge isn't published, so it isn't shown


8. **Live imports and exports** (done 2026-12-20)
   - [x] An *Imports* button in the bottom bar opens a panel: the net figure and its share of the power in use, which countries Britain is importing from and exporting to, and every link with a two-way bar, its flow and how full the cable is
   - [x] A 24-hour chart of net imports (fetched fresh from Elexon when the saved copy is over 30 minutes old), with the busiest import and export times
   - [x] The country labels out at sea show each link's live flow ("France: sending 2.5 GW")
   - [x] Follows the 24-hour replay and the what-if scenarios
   - [ ] Moved to “Your power, your bill”: prices on each side of the link, to show why power flows the way it does (needs a European price source)


9. **Consumer guided fly-by** (done 2026-12-20)
   - [x] A 13-stop guided tour (from the welcome screen or Help): the mix, wind, nuclear, gas, solar, pumped storage, batteries, imports, the pylon network, then down to a street and a home, each with live figures in plain words; Back/Next, arrow keys, Esc to leave; follows replay and what-ifs
   - [x] The hidden half of the grid: a Blender-made example street (built into the page, about 5,400 triangles) with a 33,000-volt pole line, a primary substation, an underground cable shown glowing, the green street substation, a terrace with two rooftop-solar houses, an electric car and a heat pump. Glowing dots show power flowing; on sunny days they also run from the panels into the homes. Placed automatically on the flattest clear spot in lowland England, labelled "Your street (example)"
   - [x] Rooftop solar explained in the tour and on the demand figure (it shows as lower demand, not generation)
   - [x] Household comparisons on every station card ("average use of about 8.6 million homes"), based on Ofgem's typical household figure of 2,500 kWh a year (from July 2026)
   - [x] Tour v2 (2026-12-20): four chapters (Making power, Moving power, Delivering power, Where your power comes from), 16 stops; auto-play with a progress bar (off for reduced motion; pauses when you take over the map); slow camera drifts, a pulsing marker on each subject, counting-up figures, a mix donut and a voltage ladder
   - [x] How the transmission network works: step-up at Drax with its lines lit, the 400 kV / 275 kV supergrid glowing with pulses in the direction of flow, balancing with Britain's live mains frequency from Elexon on a dial, and the Scotland–England lines
   - [x] Finale: streams of light from every running source flow into the example street, sized by live output, with "of every 10 kettles boiled right now" in the mix's colours
   - [x] Renamed **Your power's journey** (2026-12-20), started from the main menu; Back/Play/Next with auto-play off by default; the subject kept clear of the card; a tidier screen while it runs
   - [x] Journey v3 (2026-12-20): clear daytime presentation look with only major city labels; smooth camera arcs that always end north up (isometric for the street and home); coloured columns for each source; colour keys tying the text to the map; how nuclear, gas and solar work; the list of connected countries; ends on the normal live view with all layers on; the visitor's settings come back if they leave early
   - [x] Journey v4 (2026-12-20): 15 steps from an outside review, checked and corrected: demand and mix together, wind, solar (wording for day, cloud and night), nuclear, a new biomass step at Drax (coal closed in 2024; Drax's 2027 contract), gas, pumped hydro (making power or not, other hydro, batteries), links to other countries (pink cables, exporting wording, Northern Ireland described correctly), step-up and the transmission network in one pull-back, mains frequency (accurate wording on 50 Hz), Scotland's wind heading south (or north), street, home, "mixed like water", and a live carbon figure at the end when the carbon service has data. Busiest running station shown if a named one is off; a note if live figures fail; no 0% slices; closed coal sites hidden; solar ring centred on the panels; a note on the 2D lite map where the 3D visuals don't show
   - [x] Checks (2026-12-20): section A passed (no errors; zero accessibility issues on desktop and phone; six widths; live, replay, what-if, night, exporting, reversed flow and missing data; settings restored when leaving early or via Menu; lite map); section B visitor test done, findings below
   - [x] Journey v5 (2026-12-20, release v0.10.0): an opening stop explaining what the journey covers; no soft-edge blur while it runs; whole-country and Scotland views from the south-west so the columns stand up (wider columns there); the map dims behind lit lines and columns on wide views; "From station to grid" waits for "Pull back to see the network"; the street stop frames the substation, green box and cable to the houses; the home stop frames the last three houses; solar panels face south, turned slightly west
   - [x] Settings in the main menu and from the map's ☰ Menu (Main menu, Settings, About); the Layers panel's Display tab is now just the carbon map; version number and CHANGELOG.md. Tags remain optional under A9
   - [x] Journey v6 (2026-12-21, release v0.11.0): fuel pins replace the columns (icon per fuel, sized by output with a minimum); long views along Land's End to John o' Groats; a halo round the houses in "Mixed like water"; an interactive 50 Hz stop (moving wave, supply-and-demand balance, a "half a million kettles" test with batteries and pumped hydro responding)
   - [ ] Other ways to show generators, now placed: icons sized by output in v0.20.0 (instead of sized circles), regional stacked bars in “Who runs your network”, a one-source spotlight in the journey in v0.18.1 and on the main map in “Keeping the balance”. Turbines and smoke that follow live output, and icons in the mix bar, are already done
   - [x] From the visitor test: colour-blind source colours done in v0.12.0 (item 23: hydro teal, imports muted magenta, biomass olive). Gas and battery fixed in v0.12.1 (battery is now indigo). Mix-bar slices got icons and the top three labels in v0.13.0 (item 24)
   - [x] From the visitor test: 16 steps is still long on a phone and most cards scroll there; replaced by the eight-scene journey in v0.18.0
   - [x] The live carbon figure depends on the Carbon Intensity service, which had no new data after 17:30 on 19 December 2026; since v0.16.0 the map shows its own labelled estimate until the service publishes again. Moved to “Your power, your bill”: factors for the Norway, Belgium and Denmark links if an official source is found
   - [ ] Moved: spoken narration to “Share and learn”, more example places (a farm, a factory) to “What uses the power”


**Choosing a model (added 2026-12-21).** Each release suggests one, to save usage. Rule of thumb: if the change is already clearly specified and mostly mechanical (colours, sizes, wording, moving a label), use **Sonnet**. If Claude must work out how (new 3D models, new graphics techniques, new features with calculations, layout redesigns, app-wide accessibility, stubborn bugs), use **Opus**. **Haiku** is for questions and text-only edits such as roadmap notes, not releases. Switch with `/model`. Switch up to Opus mid-session if the same fix takes two or more tries, a result looks wrong without a clear reason, tests or the speed check keep failing, or Claude starts guessing. Switching down for the changelog and publishing steps is fine.

**Visual design update (done 2026-12-22; from the design review of 2026-12-21).** An expert-style review of the look, the interface and the 3D models (the Low poly style was left out) found that the scenery, especially the clouds, terrain and red labels, competes with the electricity data. Five releases, in this order, before item 10:

   **v0.12.0: Calmer, grounded map (done 2026-12-21).** Testing: A in full; B in full for the colour-blind, older-phone and curious-adult visitors **Suggested model: Sonnet** (clearly specified tuning).
   - [x] 1. Clouds: about half as many, thinner and slightly see-through, mostly offshore and at the edges; they fade when zooming in or when a card or journey step is open
   - [x] 5. Water: rivers, reservoirs and ponds in the sea's blue family (darker middle, lighter edge, pale shoreline) instead of bright cyan
   - [x] 7. Thinner station bases: about a fifth of the height, with land-coloured sides; set into slopes; no overhang over the sea or overlaps
   - [x] 8. Ground shadows: a soft dark patch under buildings, trees and turbines
   - [x] 21. Country labels: white pills like the cities, with a two-way-arrow icon and a pink accent; "idle" in quiet grey, not alarm red
   - [x] 22. City label dots: neutral green instead of gas orange
   - [x] 23. Colour-blind-safe fuel colours: hydro deep teal (apart from wind blue), imports magenta-grey (apart from nuclear purple), biomass olive (apart from gas orange)
   - [x] 29. Text scale: four sizes only (title, heading, body, caption), captions at least 12 px in a darker grey

   **v0.13.0: Models carry the data (done 2026-12-21).** Testing: A in full with extra focus on speed; B in full for the colour-blind, energy-savvy and older-phone visitors **Suggested model: Opus** (new model variants and live-data links).
   - [x] 9. Fuel-colour accents on every station (roof stripe or chimney band) matching the key, bar and pins
   - [x] 10. Gas station variety: chimney count by capacity, varied hall length and rotation, one or two layout variants
   - [x] 11. Lighter industrial palette: light warm concrete cooling towers, mid-grey roofs, dark only at chimney tips
   - [x] 14. Smoke plumes: thinner and wispier, sized by live output
   - [x] 15. Battery status lights: green while charging, amber while discharging
   - [x] 16. Solar panels catch a slight blue glint in daylight
   - [x] 17. Sea cables: thinner and lighter than the current dark dashes
   - [x] 24. Mix bar: tiny icons for the slices and labels on the top three
   - [x] 25. Line hierarchy: 400 kV lines thicker with a slight glow

   **v0.14.0: Base map and night (done 2026-12-21).** Testing: A in full with extra focus on speed and phones; B in full for the older-phone, curious-adult and colour-blind visitors **Suggested model: Opus** (hardest graphics work, phone speed).
   - [x] 2. Terrain colour: softer and cooler by about 20–30%, muted sandy brown for hills (not gas orange), lower relief contrast
   - [x] 3. Calmer sea texture
   - [x] 4. Close-up terrain detail: a fine grass and rock pattern fades in near the ground
   - [x] 6. Night land: faint coastline outline, slightly lifted land tone, warmer and denser city lights
   - [x] 12. Consistent sizes: onshore turbines about a third smaller up close; one size ratio for turbines, pylons and buildings
   - [x] 13. Lines that look like cables: constant on-screen thickness while zooming, visibly carried by the pylons

   **v0.15.0: One finished product (done 2026-12-21).** Testing: A in full; B in full for all six visitors (interface change); C full check-up due here **Suggested model: Opus** (layout rework affecting every visitor).
   - [x] 26. One brand system: the menu and loading screen keep the sky scene but use the map's rounded font in sentence case and its green main button; orange only for focus rings
   - [x] 27. Smaller top-left card: scenarios in a "Scenarios ▾" chip, a one-sentence live line, collapsed to the title bar after the first visit
   - [x] 28. The current scenario shown as a selected tab, not a green action button
   - [x] 30. Bottom bar grouped as figures | mix bar | actions; the data credit moves into About. Found in v0.13.0: on wide screens in live mode the figures beside the mix bar squeeze it, so smaller slices show only their icon (Nuclear 12% had no label at 1280 px); give the mix bar more room
   - [x] 31. Info card header: a fuel-colour top stripe or the pin icon as a badge
   - [x] 32. Hint toast moved above the bar on the left, off the map centre
   - [x] 33. Gentle 150 ms fade or slide for cards and panels
   - [x] 38. Main menu at short screen heights (found in v0.13.0; already there before it): at about 420 px tall, such as a phone turned sideways, the version and "independent project" small print overlaps the Settings button. Let the menu scroll or tighten its spacing
   - [x] 36. Desktop layout (owner's testing, 2026-12-21): the menu bar sits top left but some of its buttons (Layers, for example) open their panel in the top right, so mouse users keep crossing the screen. Move the menu to the right-hand side with its panels opening directly beneath it; the stats bar stays at the bottom. Check the phone layout still works and the keyboard order follows the new position

   **v0.16.0: Polish (done 2026-12-22).** Testing: A in full; B in full for the curious-adult and school-student visitors. **Suggested model: Sonnet**, switching to Opus for the hero-station Blender work if it struggles.
   - [x] 18. Hero stations: Hinkley Point C with a smaller base and grass and car-park patches; Dinorwig's mountain matched to the land with deeper reservoirs; Drax domes in warm pellet beige; Sizewell B's dome the brightest white on the map; give the five Blender hero stations the fuel-colour band the other stations got in v0.13.0 (item 9)
   - [x] 19. Landmarks: floor lines on the Shard; thin edges on the round city bases
   - [x] 20. Your street: a few neighbouring streets or a park around it
   - [x] 34. Illustrated style: the cloud fix, made softer than solid white
   - [x] 35. Illustrated style: a soft ink outline on coastlines and terrain flattened to 3–4 tones. Found in v0.14.0: the smoother sea now shows a faint straight-edged step in blue off the east coast in this style; soften it here
   - [x] 39. Low poly style: the clouds don't appear, because their drawing code fails with this style's flat shading (found in v0.14.0; already there in v0.13.0)
   - [x] 40. From the v0.15.0 check-up: "Is now a good time to run the washing machine?" can't be answered on the map while the Carbon Intensity service is down (still returning errors on 2026-12-21). Say so plainly where the carbon figure would be, and consider an estimate worked out from the live mix, labelled as an estimate
   - [x] 37. Wind gust animation (owner's request, 2026-12-21): each gust line ends in a small curl, like the curl in the "windy" weather icon

   These also cover two open items under item 9: colour-blind source colours (23) and "patterns for colour-blind visitors" (24).


**Journey and map feedback (historical brief, owner's feedback on v0.16.0, 2026-12-22).** Thirteen points, numbered 41–53 in the order they were given, grouped so that work on the same code or model happens once. Releases v0.17.0 to v0.20.0, in this order, before "Build your own mix" (v0.21.0). Points 54–66 are the owner's feedback on v0.17.0 (desktop, 2026-12-22): they add v0.17.1 and join v0.18.0 and v0.19.0, with a design review between v0.17.1 and v0.18.0. Points 67–77 come from that review. The causes below were found by reading the code; confirm them on screen before fixing.

   **v0.17.0: A journey that's easier to follow (done 2026-12-22).** Testing: A in full; B in full for all six visitors (the journey's interface changes); C is due with this release. **Suggested model: Opus** (layout redesign).
   Build 44 and 45 first, as one design: the other items are written to fit it.
   - [x] 44. Phones: the card can take up to 52% of the screen height and its text scrolls without an obvious sign. Aim for about a third at most, with one short idea at a time and no scrolling at normal text size on a 390 px phone. Longer detail goes behind a clear "Read more"
   - [x] 45. Desktop: the card sits bottom right with all its text, so visitors read instead of looking at the map. Replace long text with pop-out labels: short labels with a thin line to the thing they describe, shown one or two at a time as the visitor presses Next. A slim caption keeps the title, Back, Play and Next. The labels must follow the camera, stay on screen, be read out by screen readers, and have a text equivalent in the 2D lite map
   - [x] 47. "Storing power with water": the line "Giant batteries cover shorter bursts" isn't clear. Reword to say that battery sites do the same job as the lake but run flat sooner, and what they're doing now. Check typical running times against official sources before quoting hours (done without hours: no official figure could be opened, only an industry analyst's 1.6 hours)
   - [x] 48. "Links across the sea": say "pink cables" instead of "mauve", and remove "the same colour as imports in the mix". Check that the cables look pink to people, not purple
   - [x] 49. "From station to grid": remove the "Pull back to see the network" button. The first Next zooms out to the network, the second moves on, and Back reverses it. (Today Next skips the network view altogether unless the button is pressed first)
   - [x] 50. "Fifty times a second": split into short beats: what 50 Hz is, the live reading, then the kettle test on its own. During the test the text is one line at a time beside the dial, each stage waits long enough to be read (today the whole test runs in 12 seconds) or for the visitor to press Next, and the pins appear after the line that explains them. Added at the owner's request: the lit network pulses as one, slowed about 100 times
   - [x] 51. "Wind heading south": the key shows wind farms as a blue bar, like a line. Show the wind pin there instead. Check every other key in the journey for the same problem
   - [x] 52. "Down to your street": pop-out labels on the model for the 33 kV pole line, the primary substation (33,000 to 11,000 volts), the underground cable and the green box, named "distribution substation" (11,000 to 230 volts). Networks also call it a secondary substation; use one name throughout, including the text view and glossary
   - [x] 53. "Inside your home": the heat pump is behind the end house. Move it to the side wall, clear of the car and charger, and label it, the charger and the solar panels. Same Blender file as the street (`street.py`), so rebuild once for 52 and 53
   - [x] Glossary button in the journey, and tap-to-explain words in station cards (from items 3 and 9): use the same pop-out design

   **v0.17.1: Quick fixes (done 2026-12-22).** Testing: A in full; B in full for the curious adult, the older phone and the keyboard and screen-reader visitors, a quick look for the others. **Suggested model: Opus** (camera work).
   - [x] 54. Shadows stay when sources are switched off, and some come from models no longer used (Dinorwig shows several). Cause: the soft dark patches under buildings (`buildBlobs` in `stations.js`) are drawn once as a single mesh, never follow the source filters, and keep the patches of the old buildings that the detailed stations replaced. Tie each patch to its source, and replace the old patches when a detailed model loads. Check every detailed station, and the real sun shadows too
   - [x] 55. The camera jumps before some moves (2 to 3, 9 to 10, 11 to 12). Cause, measured: `tourFly` lowers the zoom limit before the move starts, so the view snaps from about 246–262 to 210. Every move must start exactly where the camera is, even if the visitor has moved it. Add a test that compares the frames just before and after each press
   - [x] 56. Finish leaves the camera where it is. Today the picture shifts as the space kept for the card is removed at once, and the zoom limit comes back
   - [x] 57. The details window for a source, line or city opens on the right, not bottom left (desktop). Keep it clear of the top card and its panels
   - [x] 58. "Your power's journey" in the map's own menu (☰), not only on the main menu
   - [x] 59. Journey wording: "Links across the sea" explains exporting as well as importing, whichever way power is flowing; "Wind heading south" explains curtailment (wind farms asked, and paid, to switch off when the lines are full) in a sentence, with a glossary entry. The full feature stays in “Keeping the balance”. Check the wording against NESO or Ofgem
   - [x] 60. "Mixed like water" (step 15): the whole map in frame, including the north of Scotland, and the view stays still while the text changes

   **Design review (after v0.17.1, before v0.18.0; owner's request, 2026-12-22).** A session of its own that builds nothing. The owner finds the app good but too dependent on clicks and reading. It comes after v0.17.1 so known faults don't distract, and before v0.18.0 because it may change the shape of the journey. The prompt is in "Design review prompt" below. **Suggested model: Opus.**
   - [x] Review done, direction chosen by the owner ("Hands on the grid", 2026-12-22), and v0.18.0 onwards updated to match

   **Design review outcome (2026-12-22, on v0.17.1).** Read this before v0.17.2 to v0.19.0.
   - The verdict: a distinctive world and clear data, but the journey is a slideshow on top of it. The one thing people should remember: *your power is a mix, and it changes all day*
   - Measured on a 390 px phone with live data: 40 presses and about 1,150 words, plus about 830 behind "Read more". 23 of the 40 presses leave the camera where it is. Play takes about 7½ minutes (calculated). The best scene, step 15, takes 37 presses to reach. The map fills 58–70% of the screen
   - Tapping each of the 59 working sites in the opening phone view selected the right one 37 times (63%)
   - Directions not chosen: A, a shorter tour with the same Next button (about 14 presses, still a slideshow); C, one slider from kettle to power station (hardest to keep smooth on older phones)
   - Scrolling and swiping were ruled out because they clash with moving the map. Dragging happens only on a strip at thumb height; the map keeps its own gestures
   - Open questions for any voluntary feedback: do they notice they can drag and hold, where do they give up, what do they remember a day later, is it smooth on an older phone, and does it work with a real screen reader

   **v0.17.2: First impressions.** Small fixes from the design review. Testing: A in full; B in full for the curious adult, the older phone and the keyboard and screen-reader visitors, a quick look for the others. **Suggested model: Sonnet** (clearly specified fixes).
   - [x] 67. Phones, first view: show all of Britain (today London and the south-east are off screen) and the "gas is supplying 44%" sentence, and put words under Imports, 24h and Share. The "drag, pinch, tap" hint never appears, because closing the menu marks it as seen (`ui.js`); show it on the first visit to the map
   - [x] 68. Tapping a station during the journey on a phone opens its details window under the journey card, with pop-out labels over its title. Show one short fact in the journey card instead
   - [x] 69. Country labels: one total per country. "Ireland: idle" showed while another cable was sending Ireland 0.5 GW, and France was split into 2.5 and 1.0 GW
   - [x] 70. The washing machine answer when the figure is the map's own estimate: at about 13:00 on 2026-12-22 the service said 153 g, "no rush", while the estimate said 180 g, "wait if you can". Soften the advice when the estimate is close to a boundary. Make the answer easier to spot
   - [x] 71. Readability: darken the search hint (2.8:1, needs 4.5:1) and check the menu's small print; enlarge small buttons towards 44 px (most top-bar buttons are 36 px high, "Read more" 24, and the "Capacity" glossary word 21, under the 24 px minimum); make text follow the visitor's browser text-size setting, and check that the 320 px journey card still works at 200%
   - [x] 72. Main menu: two large buttons (Start exploring, Your power's journey) and the rest smaller. Correct "about five minutes" in the journey's introduction (v0.18.0 changes it again)

   - Done 2026-12-22. Found while testing, not changed: at 320 px the bar's figures and buttons now sit on two rows; no washing-machine line shows while the Carbon Intensity service is serving an older half-hour; `journey_a11y.js` times out at 1280 x 800 here (v0.17.1 does too)

   **v0.18.0: Hands on the grid.** Testing: A in full with extra focus on speed; B in full for all six visitors (the journey's interface changes). **Suggested model: Opus** (graphics techniques and a new journey).
   Replaces the 16 steps with eight scenes. Targets: about 12 presses or drags in all, about 150 words, and 20 words or fewer on screen per moment. This release builds the scenes, captions and smooth moves with Next working throughout, plus the kettle switch; v0.18.1 adds the other actions. Build both close together.
   - [x] 73. The eight scenes. Captions follow the live figures, so write versions for calm, dark, exporting and north-flowing conditions. Reuse the pins, light streams, 24-hour replay, kettle test and street
      1. **Your kettle:** the street, then light pouring in from all over Britain (today's step 15). Do: switch the kettle on. "Your kettle is on. Right now it's 44% gas, 21% wind."
      2. **Who's making it:** pins arrive one source at a time, undersea cables included. Do: tap a source to light it up. "Bigger pin, more power. Tap a source."
      3. **A day in seconds:** the sun rises and sets while sources grow and shrink. Do: drag the day. "Drag through the last day. Watch gas fill the gaps."
      4. **Look inside (optional):** a close-up of one station. Do: choose nuclear, biomass, gas or water. "Pick one to visit."
      5. **Power on the move:** lines light up and flow across the border. Do: tap the glowing line. "About 3.7 GW is heading south to England (estimated)." Curtailment is an optional extra here
      6. **Keep the lights on:** the grid's pulse slows. Do: hold to release Dinorwig's water. "Everyone's boiled a kettle. Hold to help. Simplified example."
      7. **Down to your street:** the camera drops from pylons to the front door. Do: drag the voltage down. "400,000 volts becomes 230 at your socket."
      8. **Your kettle now:** ten kettles coloured by source, and the carbon figure. Do: explore the map (and, after v1.0, build your own mix). "Moderate carbon right now: 153 g per kWh."
      - Rules: Back and Next always work, beside every action; people can jump between scenes; one pop-out label at a time, shown automatically; today's longer explanations stay behind "Read more"; estimates and simplified examples stay labelled
      - It must also work in the 2D lite map, by keyboard and with reduced motion. Any sound, such as a kettle click, is off by default
      - Desktop check (the design review looked mainly at phones): design every scene for 1280 x 800 as well as the phone. Britain fills more of the screen in the whole-country scenes (today it's small, with a lot of empty sea), the card never covers the south coast, and mouse dragging and hover are planned from the start. Look at every scene on desktop before release
      - The journey's test scripts assume 16 steps, so update them with it
   - [x] 46. Seamless moves between scenes. The step numbers below are v0.17.1's; they show the causes, so check the same faults in the new scenes. Cause: pins, lit lines, markers, labels and station layers all switch on or off in a single frame as the 2.2-second camera move starts; only the dark veil fades. Fade each one out, move, then fade the next in; time the camera by distance; load detailed models before the camera sets off. Reduced motion keeps its simple cut
      - 2 to 3: all the pins vanish and every station except wind disappears at once
      - 4 to 5: step 4 shows solar only, so the other stations reappear beside the south-west solar farm while the camera is still there. Bring them back once the camera has left
      - 9 to 10: the pink cables, labels and veil go at once as the camera drops to Drax
      - 11 to 12: the lit network swaps to the border lines and the wind pins grow in at the same moment
      - Check all the other moves too, forwards, with Back, on Play and when pressed quickly. Add a test that captures frames through each move
   - [x] 61. Icons and labels that have opened close before the camera moves, in the reverse of how they appeared (part of the same work as 46)
   - [x] 62. How power gets from the transmission network to the local one: today it's one sentence in "Read more" of step 13. Make it part of scene 7, showing the large substation where the two networks meet, and a glossary entry. Check the voltages and the substation's name against National Grid or NESO
   - [x] Found while testing v0.17.1, not fixed there: on a slow device the "Switch to 2D map" offer can cover the journey card; on desktop the south coast sits behind the card in "Links across the sea" and "Over to you" (`tourFit`, made for item 60, can frame the whole-country scenes)
   - Done 2026-12-22. The journey is eight scenes and 12 presses, about 190 words of captions. The build grew by 4%. The code review found four faults, all fixed: scene 3 overrode the visitor's own 24h or what-if choice, pressing scene 3 twice left the map in the past, switching from 2D to 3D lost the pins, and scene 3 could play an old day when fresh figures were available.
   - Dropped: the separate short version of about 6 steps, because the journey itself is now short

   **Panel study, before v0.18.1 (owner's request, 2026-12-22).** Results in `PANEL.md`. Read it before v0.18.1.
   - [x] Twelve simulated consumers from across the UK answered the kettle question, explored v0.18.0 and said what form the journey should take. They're made up, so treat their wishes as ideas to test; the faults listed there are real
   - [x] The owner chose to add all the suggestions to v0.18.1 (2026-12-22). They're in items 78 to 87 and 89
   - The owner has made external testing optional. Keep the six questions for anyone who volunteers.
   - The owner's full question is now "Where does the electricity that powers my kettle come from **and how does it get to my home?**", so the trip home has two scenes (items 85 and 86)

   **v0.18.1: The map is the journey (owner's direction, 2026-12-22, after trying v0.18.0).** Testing: A in full with extra focus on speed; B in full for all six visitors. **Suggested model: Opus** (a new way of moving through the journey, on phone, desktop, keyboard and 2D map).
   In the owner's words: "more interactive and less reading. Text should appear as pop out on the map. I don't want this to be a slide show that sits on top of the map!" Reading a box while watching a busy map is "like trying to read subtitles for a foreign movie and missing all the major scenes". This replaces "Drag, hold and choose" and takes in its items 74–77.

   The owner then corrected the "less reading" part: "Reading is fine at appropriate lengths. I just don't want it in the slideshow format that it is in now. There should always be an option to read more/learn more/why? that should be designed in to the sections of the journey. Interactive, engaging and informative is what I want this to be."

   Then, on what it's about: "The journey is about how energy is generated and the various power sources that are used to power your home. Think where does the electricity that is used to boil my kettle come from?"

   **The goal:** someone leaves able to answer *"Where does the electricity that powers my kettle come from, and how does it get to my home?"*: which sources power their home, how they make electricity, why the mix changes, and the trip home. The sources are the main story; the trip home is two scenes near the end. The journey starts and ends in their kitchen (the owner likes this start), and every scene ties back to the kettle

   Rules for every scene:
   - **Doing moves the story on.** The visitor taps, drags or holds something on the map, the map answers, and the next thing to touch glows. There is no journey card and no slide-style Next button
   - **Words live on the map**, in pop-outs beside the thing they describe, one at a time. Length follows the idea: usually one or two short sentences, more where it earns its place. Let the map show what it can, and use words for what it can't: why, how, and what it means at home. Never make people read and watch something move at the same time: movement finishes first, or waits
   - **What stays fixed is tiny:** ten dots (jump to a scene), Back, a quiet "Skip" and ×, at the bottom right on desktop and along the bottom on phones. After a few idle seconds the thing to touch pulses again; nobody gets stuck
   - **Every scene has a way to learn more**, designed with the scene and not added on. Name it as the question a curious person would ask there ("Why not use only wind and solar?", "Why does gas go up and down?"). It opens in the same pop-out, carries straight on from the words just read, is a short paragraph or two, and shows it on the map or in a small picture where that helps. The scene waits while it's open. v0.18.0's "Read more" text often didn't match its caption and sometimes gave too much detail, so rewrite it rather than moving it across
   - The camera frames each thing with room for its pop-out. Pop-outs never cover what they describe, and nothing needs scrolling at 320x640 or 844x390
   - Every touch has a keyboard equivalent and a spoken label, a comfortable tap size (44 px), and works with reduced motion and on the 2D map. A single press can stand in for a hold or a drag. Tapping elsewhere still explores the map without breaking the journey
   - Captions follow the live figures (calm, dark, exporting, north-flowing). Estimates and simplified examples stay labelled
   - Keep v0.18.0's smooth moves (`FX`). Test scripts that press Next need changing with it. Measure as the design review did: touches, words per scene, and how often the map shows the idea
   - **Test the goal:** after the journey, each of the six visitors says in their own words which sources are boiling their kettle, how at least one of them makes electricity, why the mix changes through the day, and roughly how it reaches the house. Where one can't, fix that scene

   Before building, show the owner the full script (what you do, what you read, and the learn-more question and answer for all ten scenes) and scenes 1 to 3 as pictures on a phone and on desktop. If it's too much for one session, build the new way of moving and scenes 1 to 5, with item 89, first, and the rest as the next version.

   **Agreed with the owner before building (2026-12-22):** two versions (v0.18.1: the new way of moving, scenes 1 to 5 and item 89; v0.18.2, now v0.19.0: scenes 6 to 10). No Play button and no postcode search. The high-voltage network and why it exists joins scene 5. Until v0.18.4, the v0.18.0 day, kettle test, street and ending run in the new pop-outs, so v0.18.1 has nine dots.

   Built in v0.18.1 (2026-12-22): scenes 1 to 5, item 89, and the older day, kettle test, street and ending moved into the pop-outs. Choices made while building:
   - Scene 4's animations are one working model per source (`machine.js`), made from simple shapes in the page itself, so they add little to its size and work at every station. The 2D map lists the steps in words instead
   - On the smallest phones the running model's pop-out leaves out the row of source buttons, so the model stays in view; Back brings them back
   - The town list is Great Britain's cities and towns from OS Open Names. Northern Ireland isn't in it, so six of its cities were added by hand; a fuller list belongs with item 88

   The ten scenes (wording is a draft; reshaped 2026-12-22 around the sources, then after the panel study):
   - [x] 78. **1. Your kettle, your guess:** tap the kettle itself in the kitchen. "What's boiling your kettle right now?" The visitor guesses by tapping a source. They can choose their town first, or keep the example street; the choice is optional, stays in their browser and never blocks the start
   - [x] 79. **2. It comes from everywhere:** the camera pulls out as light pours in from all over Britain, coloured by source, and the guess meets the answer. The mix bar fills in step with it. It's grey during the journey today (`body.touring #bar`), which the owner took for a fault: keep it in colour. Learn more: "Is it really a mix?" (the grid blends every source, so nobody's kettle has its own power station, and choosing a town doesn't change that)
   - [x] 80. **3. Meet the sources:** tap any pin; it lights up its kind, dims the rest and says what it is and how much of the kettle it's boiling. No station is labelled for no reason (the Drax label goes). Say what "Other" is
   - [x] 81. **4. How it's made:** the visitor picks the source they want to see inside, sets it going, and can pick another or move on. Nobody has to sit through them all
      - Wind (change the wind and see the output follow), sun (change the sunshine; electricity made directly, with nothing turning), gas and biomass (fuel, heat, spin), nuclear (splitting atoms, heat, spin), hydro (falling water, spin). Anything the visitor changes is a labelled example
      - Point out what most share: something spins a generator (not solar)
      - A learn more for each: "Why not use only wind and solar?" (can cover Scottish wind and full power lines, `R.b6`, estimated), "Why do we still use gas?", "Why can't nuclear go up and down like gas?"
      - The heart of the journey and the most new work: a short, clear animation for each source, close to its model. Detailed models exist for Sizewell B, Drax, Pembroke and Dinorwig; check what a turbine and a solar farm need close up. If the map picks the station, say why this one. Check how each source works against official sources (NESO, DESNZ, the operators)
   - [x] 82. **5. The lines that join it all up** (owner's request, 2026-12-22: the transmission network and its purpose, carrying power across, into and out of Britain; was "From over the sea")
      - Across Britain: the map dims and the high-voltage network lights up and flows. Tap a line to see where it runs and roughly how much it's carrying (an estimate; say so). Learn more: "Why do we need such big lines?" (much of the wind is in Scotland and at sea, most people live further south, and when lines are full some wind farms are paid to make less)
      - Into and out of Britain: tap a neighbouring country to see whether it's sending or receiving (live). Learn more: "Why buy power from abroad?"
   (Items 83 to 87 are v0.19.0.)
   - [x] 83. (the wholesale price is after v1.0) **6. A day in seconds:** drag the sun across the sky, or a strip at thumb height, and see which sources would boil the kettle at breakfast, noon, teatime and 3am. The wholesale price moves with it: "Electricity cost 13p a unit at 10pm. By 4:30pm it was 17p." Say that wholesale is what suppliers pay. Free from Elexon every half hour (`/balancing/pricing/market-index`, £ per MWh; ignore rows priced 0; checked 2026-12-22 from the command line, so check it from a browser too), and add it to the saved snapshot
   - [x] 84. **7. Everyone boils a kettle:** the map's beat stumbles. Hold to call in the fast sources: all the batteries and pumped hydro stations, not Dinorwig alone. Learn more: "What happens if they're too slow?", with August 2019. Confirmed in Ofgem's report (read 2026-12-22): the beat fell below 48.8 Hz, about 1.15 million customers lost power, and supply was restored within 45 minutes. The example stays labelled as simplified
      - Owner's feedback (2026-12-23): the scene never says why anyone should care about 50 Hz. Say it in the pop-out itself, not only behind the question: if the beat falls too far, some areas are cut off automatically to protect the rest, as in August 2019
      - Owner's feedback: Dinorwig gets a label and the batteries get nothing. Label the batteries too, and show them acting first
   - [x] 85. **8. Across the country:** the ride home begins. Leave from the source giving the most right now (say so) and ride the big lines to the substation nearest the visitor's town, or to the example street. The route is an illustration, not a trace of their own power. Learn more: "Why so many volts?"
   - [x] 86. **9. Down your street:** through the grid supply point, the substation and the green box to the kitchen, tapping each step as the voltage falls. It's the same example street for every town, labelled as one; item 99 places it by the visitor's town
   - [x] 87. **10. Your answer:** the kettle clicks off. The visitor's guess against the answer, "This is the energy mix that boils ten kettles right now", carbon in plain words ("Each unit releases about 205 g of CO₂. That's high for Britain."), cost ("Boiling yours costs about 3p"), and when power is likely to be cleaner (NESO's carbon forecast; say it's a forecast, and leave it out when the service is down)
      - Cost: a two-minute boil is about 0.1 kWh. Confirmed on Ofgem's page (2026-12-22): the price cap's average rate is 26.32p a unit to 31 December 2026 and 32.69p from 1 January to 31 March 2027, for Direct Debit, with no VAT on electricity from 1 October 2026 to 30 June 2027. Show the date; it changes every three months. Learn more: "Why doesn't my bill change every half hour?"; the fuller version stays in “Your power, your bill”
      - Owner's feedback (2026-12-23): the finish is abrupt, with no conclusion and no satisfying loop. Come back to the same kitchen where it began, let the kettle click off, and answer the opening question in a sentence or two (where it came from, how it got here) before offering what to do next
   - [x] 89. **Faults the panel met** (seen on the real page, v0.18.0)
      - Search can't find many sizeable towns (Bradford, Doncaster, Barnsley, Warwick, Aberystwyth, Stornoway). Add a fuller list of UK places from an openly licensed official source, credited in About, without adding much to the page's size. A place on the list needn't be drawn on the map. No postcode search (owner's choice). The official lists (OS Open Names, ONS Index of Place Names) download from hosts this environment doesn't allow yet, so ask the owner to allow one
      - Belfast and Derry/Londonderry are labelled "Town or city (Ireland)" (`XTOWNS` in `ui.js`): say Northern Ireland, and keep Ireland for Dublin
      - Choosing one of those, or a region, leaves the last place's card open. Close it, and give Northern Ireland's places a short card of their own
      - A town's card says where its power comes from (the shared mix, and the nearest large sources), not only its demand; a station's card gets one line on how it works
      - On a phone at night, the opening view shows no power stations. v0.20.0's pins (41) should fix this, so only check it here
   - Northern Ireland: someone choosing a town there is told plainly that it shares a separate grid with Ireland, and what this map can and can't answer for them. Never show Britain's mix as theirs
   - Reading and pace: nothing moves on by itself. A screen-reader visitor gets the same story and the same choices in words, including the guess

   **v0.18.2: Room to read.** The owner tried v0.18.1 (2026-12-23), likes the new interactive journey and its flow, and asked for these changes to scenes 1 to 5. Testing: A in full with extra focus on speed; B in full for all six visitors. **Suggested model: Opus** (new camera moves and animation).
   - [x] 90. **Ask for the town first:** the journey opens by asking where the visitor is from, with a clear "Use the example street" button beside it. Still optional, and still kept only in their browser. The street itself moves in item 99. Item 78 made the choice a small button; this replaces that
   - [x] 91. **Glossary words underlined:** every word the glossary defines is underlined the first time it appears in each pop-out and answer, and tapping it shows the definition. Only three are today (`gw_` in `tour.js`)
   - [x] 92. **The guess and the answer are clearer:** someone who guessed gas was taken to wind farms and thought it was a fault. It wasn't: the glowing pin goes to whatever is making the most, and wind had overtaken gas. Make the result the headline ("Not quite: it's wind right now") and say why the pin goes there
   - [x] 93. **Sources that are resting still show:** tapping solar after dark shows no pins, because `tPins` leaves out stations making under 20 MW. Show them faded and labelled as resting, on the 3D and 2D maps. Don't make them look closed
   - [x] 94. **A more dynamic angle in "How it's made":** the camera looks almost side-on and never moves (`machCam`). Use a lower, three-quarter view with a slow drift. Keep it still with reduced motion, keep the labels on their parts, and keep the pop-out off the model on every screen size
   - [x] 95. **Solar in plain words:** "Light knocks electricity loose" is too cryptic. Use "Sunlight sets electricity flowing", and check the other machine labels for the same fault
   - [x] 96. **Fly in to the power line:** in scene 5 the whole country is always in view, so the chosen line is too small to see. Move in to that line and its two ends, and offer a way back out to choose another. This is the place not to fit all of Britain on the screen (`camera.js` checks that it does, so change that check for this moment only)
   - [x] 97. **Name the cables:** in "Into and out of Britain", label each cable on the map with its country. Several share a country, and they must not collide on a phone
   - [x] 98. **Time to read, in every scene.** The owner found all the pop-outs too quick. Measured on v0.18.1 (15 of 16 moments, phone and desktop): they never moved, changed or closed by themselves in about four seconds of watching, but the glowing spot starts pulsing the moment the words appear, although the words take about 3 to 12 seconds to read; they fade in 0.16 seconds; and in place replies (kettle on, machine started, every kettle on) swap in under 0.03 seconds
      - Words first, then the invitation: the glowing spot and the yellow button stay calm until there's been time to read, longer for longer text. They still work straight away for quick readers, and for keyboard and screen-reader visitors
      - Slower fades, and a clear change when new words replace old ones
      - Words stay while the map sets off, so a tap doesn't snatch them away (today they close before the camera moves, and `motion.js` checks that, so update it)
      - Make going back to reread clearer than the small arrow
      - "A day in seconds" runs for about 40 seconds, not 22 (`DAY_S`), with the pause button easier to spot
      - A pacing test: for every moment, how long after the words the spot starts to pulse against the reading time, and that nothing moves or closes by itself

   **Choices made in v0.18.2, agreed with the owner before building (2026-12-23):** glossary words have light dotted underlines, common ones such as "power" and "grid" included; hollow pins show only for the source that was tapped; cables sending power out and stations pumping water uphill are called that, not "resting"; where names would collide, a country with two cables gets one label ("France · 2 cables"); the last scene's words stay for about the first second of a move. On the very smallest phones the map moves to the chosen country's cables, because the whole country no longer fits above the pop-out. Item 98 covers all nine scenes, so v0.18.4 needs only to keep to it (`pace.js` checks).

   **v0.18.3: A closer look.** The owner's ideas after v0.18.2 went live (2026-12-23), as a release of their own before the rest of the journey (agreed 2026-12-23), so v0.19.0's scenes are built with the closer view and the new tapping rule from the start. Before building, show the owner pictures of the closer view on a phone and on desktop. Testing: A in full with extra focus on speed; B in full for all six visitors. **Suggested model: Opus** (new models and camera moves).
   - [x] 100. **More than a kettle:** show up to five things that use electricity in the home. Suggested: kettle, fridge (already drawn), TV, washing machine, phone charger. The kettle stays the thread of the story; tapping another says what it uses compared with a kettle. Check typical figures against an official source. Fits with item 63's "Inside your home" (“What uses the power”), so build it to be reused there
   - [x] 101. **The kettle wobbles while it boils:** a slight wobble with its steam, from the moment it's switched on, so the tap clearly did something. Still with reduced motion, where the light and steam show it instead. It stops when the kettle clicks off (87)
   - [x] 102. **Scene 2 from closer in, and explained better:** the whole country is in view (`camK:'gb'`), so the flow is hard to see. Use a closer, tilted view with the streams coming towards the visitor's town, big enough to see their colours. Say what the moving lights are, what the colours mean and where they're going. The lights are an illustration: every source feeds one shared grid, so never suggest a power station is sending power to one house
   - [x] 103. **The closer view everywhere the far-out one is used:** scenes 2, 3, 5 (its first view and, except on the smallest phones, the cables), 6, 7 and 9. Not everything fits when closer, so: the view goes to what's being talked about; anything off the screen can be reached by dragging; pins and names that matter to the words stay in view. `camera.js` checks that all of Britain fits in these scenes, so change that check. Show the owner the pictures first (see above). Check speed, because closer views draw more detail
   - [x] 105. **Teach the controls once:** scene 1 shows that glowing things can be tapped; later scenes don't repeat "Tap the glowing spot". Their words are only about electricity. If someone does nothing for a while, a short hint appears. Someone who joins at a later scene (a shared link, the dots) still gets the hint, and spoken labels for screen readers stay
   - [x] 106. **Small design points from checking v0.18.2:** in scene 5 the glowing spot covers Manchester's name; "Use the example street" looks less important than the town box; the wind model is a little lost among the real turbines behind it; on the 2D map the opening question sits over an ordinary patch of map

   **Choices made in v0.18.3, agreed with the owner before building (2026-12-23):** the pin in scene 2 goes to a big station near the visitor's town, not the biggest in the country, so it's on the screen; for a town in Northern Ireland the lights go to the example street and the words say why; the whole country is still shown for "See all the lines"; scene 6 is a little further out than the rest. Household figures come from the government's Household Electricity Survey (2010–11), the newest official measured source found, and the pop-out gives its date; the phone charger is our own estimate. Look for newer figures in “What uses the power”.

   **v0.18.4: What the visitors noticed.** Five fixes the owner asked for after reading the visitors' feedback on v0.18.3 (2026-12-23), as a small release before the rest of the journey.
   - [x] 107. The colour-blind setting covers the power sources too. The standard colours are unchanged
   - [x] 108. The falling number in the kettle test is said in words for screen readers
   - [x] 109. The busiest line, and any station that doesn't report its own output, are labelled as our estimate
   - [x] 110. No scene asks the same question twice
   - [x] 111. Area-wide solar and wind sites are called groups of farms
   - [x] Smaller points from the same feedback, placed on 2026-12-23: say how big a boil the kitchen comparisons assume, and that the survey covers homes in England (all now in v0.19.0 except the loading test, which is in v0.20.0); keep scene 4 on the wind farm lit up in scene 2; a small colour key on the smallest phones; words for "bigger pin" and "hollow pins" that don't rely on sight; and a loading test on a slow connection

   **v0.19.0: The rest of the journey.** Items 83 to 87 above, with the owner's feedback added to 84 and 87, and item 104, plus the smaller points under v0.18.4 except the loading test. The team moved item 99 and the wholesale price in 83 to after v1.0 (`TEAM.md`, 2026-12-23). In 84, build on the question "What if it slowed too far?" added in v0.18.4. Keep to v0.18.3's closer view (103) and its rule of not repeating instructions (105). Testing: A in full with extra focus on speed; B in full for all six visitors, including the test of the goal. **Suggested model: Opus**.
   - [ ] 99. (after v1.0) **The street in the visitor's own town** (owner's request, 2026-12-23): choose Glasgow, and the kitchen and street are placed there. With no town, the usual spot is used
      - Medium difficulty. Today `buildHome` picks one quiet, flat spot when the map loads (`homeSpot`), levels the ground there (`homeLevel`) and never moves. It needs to put the old ground back, find a clear spot at the edge of the chosen town, level that, and move the model, its label, its lights and the trees around it
      - Keep clear of stations, substations, power lines, the coast, and the detailed London and Glasgow models
      - It's still the same example street, labelled as one. Towns in Northern Ireland keep the usual spot, because they're on a separate grid
      - Moving it must be quick, never happen while it's in view, and work when the town is changed mid-journey
   - [x] 104. **Tap the equipment to move on (with 85 and 86):** on the way home, the visitor taps the thing itself (grid supply point, substation, green box, meter) and the camera goes to the next, in place of the yellow button. Keyboard, screen-reader and 2D map visitors get the same steps

   **What the six visitors said about v0.19.0** (played by Claude before publishing, 2026-12-23; clues, not proof). All six could answer the goal's four questions: what boils the kettle, how one source works, why the mix changes, and how it gets home. The curious adult on a phone read 799 words with 30 touches (706 and 23 in v0.18.4); six of the touches were extras.
   - **Curious adult (phone, Bradford).** Liked: the ride, and coming back to the same kitchen to be told about their guess. Confused by: "unit" beside the carbon figure (fixed: it now says kWh). Would change: the street should be in Bradford (99)
   - **Student (laptop, reads every question).** Liked: "Why so many volts?" straight after riding the lines. Confused by: the step from 132,000 to 33,000 volts happening at a substation that isn't drawn; the words say so. Would change: draw the missing substation
   - **Energy-savvy visitor (large screen).** Liked: batteries acting before hydro, and the estimates labelled. Confused by: nothing says the ride takes the shortest way along the map's lines, not where power is really flowing. Would change: say so in the answer to the question
   - **Keyboard and screen reader.** Liked: arrow keys move through the day, and each time is read out with its sources; Enter does what holding does. Confused by: the right arrow used to jump past the ride's ending (fixed). Would change: nothing blocking
   - **Older phone (2D map, Stornoway).** Liked: being told the ride stops at Beauly, and how far there's still to go. Confused by: the street, which is only a glowing spot on the 2D map. Would change: small pictures of the equipment
   - **Colour-blind visitor (laptop).** Liked: the day's sources named in words beside the chart. Confused by: the ride's first stretch keeping its old colour when the setting was changed (fixed). Would change: name the sources on the chart itself

   **Keep up to date:** the cost in the last scene comes from `CAPS` in `ride.js`. Ofgem's price for April to June 2027 should be out in late February 2027; add it before 31 March, or the words will name an old price's months.

   **Original v0.19.1 model trial brief** (see published scope above) (improvement; agreed with the owner, 2026-12-23). Testing: A in full with extra focus on speed; B in full for the older-phone, curious-adult and colour-blind visitors. **Suggested model: Opus** (model work).
   Progress on 24 December: Pembroke only was published in [PR 1](https://github.com/adnanr34/gb-power-map/pull/1). The earlier comparison included Staythorpe. No wider rollout has been authorised.

   - [ ] 112. **More solid, less like plastic**, on Pembroke and the shared gas station only (Staythorpe is a good one to look at): soft shading in corners, under roofs and where walls meet the ground, worked out in Blender or by script and stored in the model; and slight colour variation and weathering
      - Build it in a copy first and show the owner before-and-after pictures, close up, by day and night, in all three art styles. Stop there until the owner agrees
      - Keep the crisp miniature look: no surface pictures (textures) in this trial. Fuel colours and the glow at night must still read clearly
      - Report what it adds to loading and drawing, and what doing every Blender model would add
      - If the owner likes it, the end meeting recommends when the rest follow for owner approval. Later ideas, in order: detailed shared gas and nuclear stations (already under "Models finished"), more small parts (pipes, ladders, doors, railings), better trees and hedges, and free textures last (Poly Haven's are CC0, but its site isn't on this environment's allowed list)

   **Nations on the map.** Testing: A in full; B in full for the energy-savvy, colour-blind and curious-adult visitors. **Suggested model: Opus** (estimates that must be fair).
   - [ ] 88. A label for each of England, Scotland, Wales, Northern Ireland and Ireland, showing power made and power used, where data allows (owner's request, 2026-12-22). Call the set "UK nations and Ireland"
      - England, Scotland, Wales: no public live figures by nation were found (Elexon's demand figures are for all of Great Britain). Power made: add up the map's own stations. Power used: share out live demand by the government's yearly figures (Energy Trends, "Electricity generation and supply in Scotland, Wales, Northern Ireland and England"). Label both as estimates, and check them against the modelled Scottish border flow
      - Northern Ireland and Ireland: the grid operators' dashboard (smartgriddashboard.com) covers each separately. Not yet checked: whether its data can be read by a program and reused. If not, show only the cable flows already on the map, and say so
      - To check these, the session's network settings need: www.smartgriddashboard.com, www.soni.ltd.uk, www.gov.uk, assets.publishing.service.gov.uk. For the facts in items 84 and 87, www.ofgem.gov.uk
      - They must not crowd the map or clash with the country labels at sea

   **v0.20.0: Easy to explore** (published 30 December 2026). Item 42, slow loading and check C completed. Original test brief follows. Testing: A in full with extra focus on speed; B in full for all six visitors (selecting changes, and a new setting). **Suggested model: Opus** (clickable icons across every view).
   Do 41 and 64 first, as one design. Repeat the review's tap test (63% right on v0.17.1) and beat it clearly. Closed stations are faded and never win a tap over a working one.
   Desktop check: run the same test with mouse clicks at 1280 x 800, once before the change (the review didn't measure it) and once after, and check that hovering shows what a click will select.
   - [x] 41. (pins in v0.20.0-rc.12; sized by live output, with pale pins for stations at rest, in v0.20.0) Source icons on the main map: a setting that shows the journey's fuel pins, sized by live output with a minimum size, so stations at low or zero output still show (today the journey hides anything under 20 MW). Zero output looks quieter, such as a paler pin. Pins open the station card, follow the layer chips, replay and scenarios, include batteries, and thin out or group where they would overlap. They start on (design review, 2026-12-22), with a setting to turn them off
   - [x] 64. (built in v0.20.0-rc.12, with a list to choose from; places before lines, and symbols for lines and cables, in v0.20.0) Easier selecting: one coloured dot per source, line and city, in its own colour, as the place to press. Today models sit close together, their selection areas overlap, and nothing shows that lines can be pressed. Design it with 41, since the pins could be the dots for sources. Dots need a comfortable tap size on phones, must not crowd the map, and must work by keyboard
   - Dropped after the design review: 65, the trial of labels that expand into the details
   - [x] 66. (built in v0.20.0-rc.9) Underground and subsea cables are hard to see: make them brighter and thicker in all three art styles, by day and night, and check them for colour-blind visitors

   **v0.20.1: See what you picked** (an improvement; owner's request, 2026-12-30, after trying v0.20.0). Testing: A in full with extra focus on speed; B in full for the curious-adult, older-phone, keyboard and colour-blind visitors, a quick look for the others. **Suggested model: Opus** (a new drawing step over every kind of model). Published on 2026-12-30 ([PR 28](https://github.com/adnanr34/gb-power-map/pull/28)). The [changelog](CHANGELOG.md) has what was built, its cost and its checks. It also fixes running stations that read "Not running" (owner's go-ahead, 2026-12-30). The notes below are the plan as approved.
   - [x] 116. A gold outline round whatever is selected, in place of the yellow ring. Before v0.20.1 the ring disappeared close up and selected lines showed only an MW label. The owner was shown three options as pictures (outline, outline with a gold tint, outline with the rest of the map dimmed) and asked for the outline.
      - Look: a thin gold line with a faint dark edge round the main buildings, which keep their own colours. Leave out low clutter such as trees, pipework and yard gantries. It must also show for closed stations, in all three art styles, by day and night, and for colour-blind visitors
      - Covers stations, wind farms, solar, batteries, interconnectors, substations, lines and cables. Towns need a mark of their own, and the 2D map a matching style
      - How the trial did it: on selection, copy the chosen model's triangles once out of the joined station meshes (by the footprint in `siteLayout`, only from its own type's meshes). Each frame, draw them flat into a small mask, then draw the edge of that mask over the finished picture, only in the part of the screen the model covers
      - Trial cost on a test computer, close to Pembroke: about 4% more drawing time a frame, two more draw calls, up to about 20,000 more triangles, and up to about 30 ms once at selection. Dimming the rest cost about 20%
      - Still to solve: the outline must turn with the turbine blades, and thin blades looked speckled; lines must follow their real route, not a straight one; pick the shapes again when a detailed station replaces the simple one; keep the journey's own highlights as they are
      - Limits: the phone budget as it stands, and no change to power flows, station positions, capacities or the journey

   **Models finished, lines connected** (42 and ordinary gas delivered, other families follow v1.0). Testing: A in full with extra focus on speed; B in full for the energy-savvy, older-phone and curious-adult visitors; C is due. **Suggested model: Opus** (new models and geometry checks).
   Item 42's check stays in the test kit, so later model changes can't break the lines again.
   - [ ] One review of every model's size, once all the families are redrawn (stage 7 in [PHASE5.md](PHASE5.md); agreed 2026-12-26)
   - [ ] Item 5 originally proposed Blender kits for gas and nuclear. Gas uses the delivered scripted kit. Retain the nuclear requirement and review any remaining material work under item 112 before commissioning duplicate work.
   - [x] 42. (v0.19.4, finished at the shores in v0.20.0-rc.9) Lines that don't connect to anything. Write a check that lists every line and cable end (overhead, underground, undersea, wind farm and interconnector) and its distance and height gap from the substation, station or landing point it should meet, then fix the gaps and look at each one close up in all three art styles. Keep the check in the test kit so later model changes can't break it


**Build your own mix (owner's request, 2026-12-21; after the journey and map feedback; replaces the earlier wind-speed-only idea).** It reuses the main-map pins from v0.20.0, the drag controls from v0.18.1 (item 83) and the checked lines from v0.20.0, and the journey's last scene leads into it. A hypothetical scenario where every source has its own dial and the visitor shares out Britain's demand between them, seeing the result on the map.
   **Suggested model: Opus** (new feature with calculations that must be fair and accurate).
   - [ ] A "Build your own mix" panel next to the existing scenarios, starting from the live mix, with one dial per source: offshore wind, onshore wind, solar, nuclear, gas, biomass, hydro, batteries and pumped storage, and imports (coal left out: Britain's last coal plant closed in 2024)
   - [ ] Getting to 100%: demand stays at the live figure and the dials share it out. A running total shows "100%" in green, or how much is missing or over. Two ways to balance: "auto-balance" (raising one source nudges the unlocked others down in proportion; a padlock keeps a source fixed) or manual, where the map shows a gap or surplus until it adds up
   - [ ] Realism limits: each dial stops at what Britain's installed capacity could deliver (e.g. nuclear can't exceed its fleet; solar is zero at night), shown as a mark on the dial with a short reason, plus an optional "ignore limits" switch for imaginary futures, clearly labelled
   - [ ] Optional weather helpers: a wind-speed dial (calm to storm, in mph with the Beaufort name) that sets both wind dials from a typical turbine power curve (nothing below about 3 m/s, full output around 12–13 m/s, safety shutdown above about 25 m/s), and a sunshine dial for solar
   - [ ] On the map: each station's output scales with its source's dial, fuel pins and the mix bar resize, turbines spin faster or stop, smoke grows or fades, line and interconnector flows and the Scotland-to-England flow update, and lines show strain when too much power must travel south (links to item 13, wind curtailment)
   - [ ] Results line and card: carbon per kWh, the share of low-carbon power, and a plain summary, e.g. "With 60% wind, carbon falls to 45 g/kWh, but on a calm day you'd need X GW of backup"
   - [ ] Presets to start from: live now, a windy night, a still winter evening, a sunny spring afternoon, and "clean power 2030"-style targets (figures checked against official sources when built)
   - [ ] Clearly marked as hypothetical (a banner and different bar styling); a reset back to live; shareable as a link; works in the 2D lite map and the text view
   - Testing: A in full; B in full for the curious adult and school student (is it understandable and fun?), the energy-savvy visitor (fair modelling, limits and wording), the keyboard and screen-reader user (every dial works with arrow keys and is announced with its value) and the colour-blind visitor (dials labelled, not just coloured)


**Later releases (grouped 2026-12-22; the owner asked for items 11, 14, 15 and 19 to be in a release, so they come first).** Items 10–20 below hold the details, checks and user tests; each release does everything listed under its items.

   **Who runs your network.** Items 11 and 19. Testing: A in full; B in full for all six visitors (the phone bar and region selection change the interface). **Suggested model: Opus** (new map layer and selection).
   **Past and future of the grid.** Items 14 and 15, in that order, sharing one timeline. Testing: A in full with extra focus on speed; B in full for the curious adult, school student, energy-savvy and older-phone visitors; C is due. **Suggested model: Opus** (timeline, new models). The largest of these: expect to split it, with 14 first.
   **Keeping the balance.** Items 12 and 13, building on the journey's "Keep the lights on" scene, plus:
   - [ ] A one-source spotlight on the main map: pick a source and the rest dims (from item 9; the journey gets it in v0.18.1)
   - [ ] Battery sites built since the last check (from item 7)
   - Testing: A in full; B in full for the curious adult, school student and energy-savvy visitors. **Suggested model: Opus** (new live data and calculations)

   **Your power, your bill.** Items 10 and 17, plus:
   - [ ] Prices on each side of the undersea links (from item 8), if a free European price source allows it
   - [ ] Carbon factors for the Norway, Belgium and Denmark links in the map's own estimate, if an official source is found
   - Testing: A in full; B in full for the curious adult, energy-savvy and keyboard and screen-reader visitors. **Suggested model: Opus** (forecasts and prices)

   **What uses the power.** Item 18, plus:
   - [ ] More example places for the journey: a farm and a factory (from item 9)
   - [ ] 63. (moved from v0.18.0) "Inside your home": moving dots or a glow show power flowing to the heat pump, and through the charger into the car. Camera closer and slightly raised, so the charger is easy to see
   - Testing: A in full; B in full for the curious adult, school student and energy-savvy visitors; C is due. **Suggested model: Opus** (new models and demand figures)

   **Share and learn.** Item 16, plus:
   - [ ] Spoken narration for the journey (from item 9), with captions and an off switch
   - Testing: A in full; B in full for all six visitors. **Suggested model: Opus** (lessons, quizzes and narration)

   **Towns, seasons and styles.** Item 20, plus:
   - [ ] Low poly follow-ups: the carbon map and snow/wet weather on its ground, and matching towns and landmarks
   - [ ] More individual stations in Blender (from item 5)
   - [ ] [Phase 6 weather revision](CREATIVE.md#weather-and-landscape) extends item 43 with anchored conditions, wind cues, timestamps and replay clarity.
   - [ ] 43. (moved from v0.20.0) Weather effects setting: None, Low, Medium, High. High restores the weather from before v0.12.0, which halved and thinned the clouds; Medium is today's look; None hides the effects but keeps the wind figures. At every level, clouds over the map turn see-through, with an outline just visible enough to show they're there (owner's choice, 2026-12-22), so High can have the full number of clouds without hiding stations and lines; clouds out at sea can stay solid. Check the outline in all three art styles, by day and night. Low suits slower devices
   - Testing: A in full with extra focus on speed; B in full for the curious adult, older-phone and colour-blind visitors; C is due. **Suggested model: Opus** (new models)


10. **Forecast mode (next 24 hours)** (“Your power, your bill”)
   - Best time to use electricity: "Cleanest hours today: 1–5am"
   - Checks: forecasts compared with what actually happened over a week; clearly labelled as a forecast; works when the forecast feed is down
   - User test: "When should I charge my car today?" answered by each visitor in under a minute


11. **Who runs the network: regions by operator** (“Who runs your network”)
   - Transmission owners (the high-voltage grid): National Grid Electricity Transmission (England and Wales), SP Energy Networks (southern Scotland), SSEN Transmission (northern Scotland), shown as coloured areas with their lines
   - Distribution network operators (local networks): the 14 licence areas, run by six company groups (confirm names and owners against Ofgem's licence list when built), with outlines and names
   - Select a region (owner's request, 2026-12-22) by tapping the map, from a list or search, or by keyboard. It lights up with its outline and opens a card showing:
      - the operator: its name, logo-free colour, and the company that owns it
      - what it does for you, and what it doesn't (your supplier sends the bill)
      - who to call in a power cut (105 in GB) and a link to the operator's website
      - basic facts: homes and businesses served, area covered, length of lines and cables, and which transmission owner feeds it
      - the region's carbon figure and mix, when the service has them, with a small stacked bar by source (from item 9)
   - Also in the text view and the 2D lite map. Replace today's approximate region shapes with NESO's published licence-area boundaries, simplified to fit the page budget
   - Link to the carbon-intensity layer, which already uses these 14 regions
   - Checks: region outlines and company names against official sources; region colours readable for colour-blind visitors; speed budget with outlines on
   - User test: "Who do I call in a power cut where I live?"


12. **Tea-time mode (the kettle effect)** (“Keeping the balance”): TV pickup spikes from simultaneous kettle boils during ad breaks, soap credits and match half-times
   - Live 50 Hz frequency dial showing supply and demand balanced second by second
   - How balancing works: why pumped storage and batteries matter
   - Checks: frequency figures and spike sizes against Elexon and NESO; works in replay
   - User test: the curious adult and the student explain the kettle effect back in their own words


13. **Wind curtailment** (“Keeping the balance”): when wind farms are paid to switch off because the grid can't carry the power
   - Checks: curtailment figures against Elexon balancing data; clearly says what's measured and what's estimated
   - User test: the energy-savvy visitor checks the wording on payments is fair


14. **Future grid** (“Past and future of the grid”): what's planned, e.g. new transmission lines (Eastern Green Link), Hinkley Point C, Sizewell C, more offshore wind and batteries, the clean-power goals. Built first; history mode then reuses its timeline machinery.
   - Checks: dates and capacities against official project sources; planned items look clearly different from built ones; speed budget with new models


15. **History of the grid** (“Past and future of the grid”): how the grid and generation have changed over the last century, with fly-bys, the changing energy mix, and new transmission lines and power stations being built
   - Checks: historic figures against official statistics (DESNZ Energy Trends and DUKES); speed budget while the timeline plays
   - User test: the student uses it for a homework question


16. **Sharing and reach** (“Share and learn”)
    - Link previews: an image and description when the link is posted on social media or in messaging apps, using a picture of the map rendered in Blender
    - Save the current view as a picture
    - Schools mode: short lessons and quizzes built on the tour and history mode
    - Feedback button and privacy-friendly usage counts
    - Checks: previews tested in common apps; no personal data collected; privacy note updated


17. **Your bill explained** (“Your power, your bill”): why household bills don't move minute by minute with the wholesale market
   - Checks: price-cap figures against Ofgem's latest published cap; date stamped
   - User test: the curious adult reads it on a phone and explains their bill back


18. **Demand side** (“What uses the power”): what uses electricity (homes, industry, EV charging, heat pumps) and how that's changing. City demand is currently shared out by population.
   - Checks: demand figures against official statistics; estimates labelled


19. **Polish and extras** (“Who runs your network”)
    - Phone bar layout: review it once the region button and v0.20.0's settings are in
    - Prices: the current wholesale electricity price for Britain in the mix panel, dated and labelled as not what households pay (item 17 explains why)
    - Checks: the six-width screenshot check on every bar change

20. **Blender landmarks for other towns** (“Towns, seasons and styles”): Cardiff, Edinburgh, Belfast, Manchester and others, added one town at a time alongside other work, since they're decoration rather than grid information. Seasonal looks (autumn trees, snowy winter, spring flowers) also fit here
   - Checks: each town's file size and triangle count within the budget; loads only when you fly close

## Design review prompt (added 2026-12-22)

Used on 2026-12-22 for v0.17.1; the result is in "Design review outcome" above. Kept in case another review is wanted. It builds nothing.

```
Act as a Senior Product Designer specialising in interactive data visualisation, scrollytelling and mobile-first UX. Review the GB power map and tell me how to make it something people explore and feel, not something they click and read through. This is a review only: don't change the site, and don't change the roadmap until I've chosen a direction.

THE PROBLEM
The app is good, but the experience and the journey rely on lots of clicks and reading. In v0.17.0 the journey has 16 steps split into 40 short ideas, so finishing it takes about 40 presses. Challenge that structure; don't just polish it.

START HERE
- Read CLAUDE.md, ROADMAP.md (including my feedback and v0.17.1 to v0.21.0) and CHANGELOG.md.
- The live site is https://adnanr34.github.io/gb-power-map/. Use the test kit in src/tests to take screenshots.
- Look at a phone first (390 x 844), then a small phone (320 px), then desktop (1280 x 800). Keep screenshots few and small.
- Go through it as three people: a curious adult on a phone with two minutes, a 15-year-old doing homework, and someone who uses only a keyboard or screen reader.

MEASURE FIRST
- Presses and words on screen for each journey step, and in total.
- Presses and words before a new visitor sees something interesting.
- Presses needed to answer: "Where does my power come from right now?", "Is now a good time to run the washing machine?" and "What does Drax burn?"
- For each journey step, mark whether the map shows the idea or only the text explains it.

REVIEW
1. The first 30 seconds: is it clear what this is and what to do?
2. The story: which steps to keep, merge, cut or make optional. What is the one thing people should remember?
3. Show, don't tell: for each text-heavy step, how could movement, size, colour, sound or something to play with replace the words?
4. How people move through it: compare scrolling or swiping, dragging a timeline, autoplay, tapping things on the map, and today's Next button. Scrolling and swiping may clash with moving the 3D map, so say how you'd solve that on a phone.
5. Phone use: thumb reach, tap sizes, one-handed use, how much of the map stays visible.
6. The main map: finding and selecting sources, lines and cities, and whether the live data is understood at a glance.
7. The data visuals: are they honest, readable and clear without colour?

RULES FOR YOUR IDEAS
- They must work in this single-file three.js site, within the speed budget in ROADMAP.md, on older phones and the 2D lite map.
- Keep it accessible: every gesture needs a keyboard and button alternative, reduced motion must be respected, and sound must be off by default.
- Keep figures accurate and estimates labelled. Less text must not mean less truth.
- Say what already works and should stay.
- Separate what you measured or saw from your professional opinion. You are not real users, so say what should be tested with real people.
- If you compare with other products or quote research, check it and link it. Don't rely on memory.

GIVE ME, IN PLAIN ENGLISH (I'm not a developer)
1. Your verdict in three sentences.
2. The measurements, in a small table.
3. The five biggest problems, most important first, each with where it happens, why it matters and what you'd do.
4. Two or three different directions for the journey, with a simple phone and desktop mock-up of each: one modest, one bold. For each, estimate the presses and words compared with today, and give the main risk.
5. The one you recommend, and why.
6. A step-by-step outline of the recommended journey: what people see, what they do, and the few words on screen (aim for 20 or fewer per moment).
7. Quick wins, and how your ideas would change v0.18.0, v0.19.0 and later releases: what to add, change, move or drop.

Then stop and ask me which direction I want. Once I choose, update ROADMAP.md to match. Don't build anything in this session.
```

## Also done 2026-12-21 (release v0.11.0)
- [x] Phone layout: slimmer top bar (search behind an icon), two-row stats bar with icon buttons; Help moved into the ☰ Menu and duplicate buttons removed
- [x] Pylons thinned where lines meet a substation or share a corridor
- [x] Loading screen restyled to match the main menu
- [x] Low poly art style, first version (Settings → Art style)
- [ ] Moved to “Towns, seasons and styles”: Low poly follow-ups (carbon map, snow and wet weather, towns and landmarks)

## Why this order (2026-12-20)

- Updated 2026-12-22: the owner's journey and map feedback goes first, because it fixes what visitors meet today. Within it, the journey's layout comes before its transitions, the pins come before "Build your own mix" (which needs them), and the line check comes after the last model change.
- Also 2026-12-22: every open item now has a release. Items 11, 14, 15 and 19 moved ahead of 10, 12 and 13 at the owner's request.

- Items 1 to 4 are done and item 5 has started. The wind indicator comes next, with Blender turbine models.
- Blender power stations, wind and batteries moved up: Blender makes these much better, and stations are what the map is about.
- Town landmarks moved to the end: they're decoration, so they're added a town at a time alongside other work.
- Future grid comes before history because it needs only a few new models.
- From 2026-12-20 every item goes through the quality, speed and user-testing checks above before it's ticked off.
