# Roadmap

Planned updates, in suggested order. Tick items off as they're done. Reordered on 2026-12-20 now that detailed models can be made in Blender.

## Next up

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
   - [ ] Still to do: tap-to-explain words in station cards linking to the glossary; check Elexon's exact attribution wording on its licence page
4. **Free automatic data refresh** (done 2026-12-20)
   - [x] A GitHub Actions job (free for public repositories) runs the snapshot script every half hour and saves the latest figures, the last 24 hours and the carbon data to a separate `data` branch, replacing a single commit each time so the repository doesn't grow and the site isn't rebuilt
   - [x] The map uses that saved file whenever it can't reach Elexon directly, including for the replay. No Claude usage involved
   - [ ] Note: GitHub pauses scheduled jobs in a repository with no activity for 60 days; re-enable it from the Actions tab if the saved data stops updating

5. **Power stations modelled in Blender** (started 2026-12-20)
   - [x] First five, made with Blender for their existing plots and loaded only when you fly close (one 170 KB file): Drax (twelve cooling towers, boiler house, turbine hall, 259 m chimney, four biomass domes, a pellet train), Sizewell B (the white dome, turbine hall, stack, and the closed Sizewell A blocks), Hinkley Point C under construction (two EPR reactors, the giant ring crane, tower cranes, steel turbine-hall frames, site cabins), Pembroke (five gas turbine units with boilers and stacks, seawater forebay), Dinorwig (the slate-quarried mountain with its reservoir on top and the lake below)
   - [x] Steam and red aviation lights move to the new chimneys and towers; no extra drawing cost until you're near them; older browsers keep the simpler versions
   - [x] Onshore and offshore wind turbines (with item 6)
   - [ ] Next: a typical gas plant and nuclear station used across many sites, then more individual stations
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
   - [ ] Later: more battery sites as they're built; state of charge isn't published, so it isn't shown


8. **Live imports and exports** (done 2026-12-20)
   - [x] An *Imports* button in the bottom bar opens a panel: the net figure and its share of the power in use, which countries Britain is importing from and exporting to, and every link with a two-way bar, its flow and how full the cable is
   - [x] A 24-hour chart of net imports (fetched fresh from Elexon when the saved copy is over 30 minutes old), with the busiest import and export times
   - [x] The country labels out at sea show each link's live flow ("France: sending 2.5 GW")
   - [x] Follows the 24-hour replay and the what-if scenarios
   - [ ] Later: prices on each side of the link, to show why power flows the way it does (needs a European price source)


9. **Consumer guided fly-by** (done 2026-12-20)
   - [x] A 13-stop guided tour (from the welcome screen or Help): the mix, wind, nuclear, gas, solar, pumped storage, batteries, imports, the pylon network, then down to a street and a home, each with live figures in plain words; Back/Next, arrow keys, Esc to leave; follows replay and what-ifs
   - [x] The hidden half of the grid: a Blender-made example street (built into the page, about 5,400 triangles) with a 33,000-volt pole line, a primary substation, an underground cable shown glowing, the green street substation, a terrace with two rooftop-solar houses, an electric car and a heat pump. Glowing dots show power flowing; on sunny days they also run from the panels into the homes. Placed automatically on the flattest clear spot in lowland England, labelled "Your street (example)"
   - [x] Rooftop solar explained in the tour and on the demand figure (it shows as lower demand, not generation)
   - [x] Household comparisons on every station card ("average use of about 8.6 million homes"), based on Ofgem's typical household figure of 2,500 kWh a year (from July 2026)
   - [x] Tour v2 (2026-12-20): four chapters (Making power, Moving power, Delivering power, Where your power comes from), 16 stops; auto-play with a progress bar (off for reduced motion; pauses when you take over the map); slow camera drifts, a pulsing marker on each subject, counting-up figures, a mix donut and a voltage ladder
   - [x] How the transmission network works: step-up at Drax with its lines lit, the 400 kV / 275 kV supergrid glowing with pulses in the direction of flow, balancing with Britain's live mains frequency from Elexon on a dial, and the Scotland–England lines
   - [x] Finale: streams of light from every running source flow into the example street, sized by live output, with "of every 10 kettles boiled right now" in the mix's colours
   - [ ] Later: spoken narration, and more example places (a farm, a factory)


10. **Forecast mode (next 24 hours)**
   - Best time to use electricity: "Cleanest hours today: 1–5am"


11. **Who runs the network: regions by operator**
   - Transmission owners (the high-voltage grid): National Grid Electricity Transmission (England and Wales), SP Energy Networks (southern Scotland), SSEN Transmission (northern Scotland), shown as coloured areas with their lines
   - Distribution network operators (local networks): the 14 licence areas, run by six companies, with outlines and names
   - Tap a region to see who runs it and what that means for you, e.g. who to call in a power cut (105 in GB)
   - Link to the carbon-intensity layer, which already uses these 14 regions


12. **Tea-time mode (the kettle effect)**: TV pickup spikes from simultaneous kettle boils during ad breaks, soap credits and match half-times
   - Live 50 Hz frequency dial showing supply and demand balanced second by second
   - How balancing works: why pumped storage and batteries matter


13. **Wind curtailment**: when wind farms are paid to switch off because the grid can't carry the power


14. **Future grid**: what's planned, e.g. new transmission lines (Eastern Green Link), Hinkley Point C, Sizewell C, more offshore wind and batteries, the clean-power goals. Built first; history mode then reuses its timeline machinery.


15. **History of the grid**: how the grid and generation have changed over the last century, with fly-bys, the changing energy mix, and new transmission lines and power stations being built


16. **Sharing and reach**
    - Link previews: an image and description when the link is posted on social media or in messaging apps, using a picture of the map rendered in Blender
    - Save the current view as a picture
    - Schools mode: short lessons and quizzes built on the tour and history mode
    - Feedback button and privacy-friendly usage counts


17. **Your bill explained**: why household bills don't move minute by minute with the wholesale market


18. **Demand side**: what uses electricity (homes, industry, EV charging, heat pumps) and how that's changing. City demand is currently shared out by population.


19. **Polish and extras**
    - Mobile bar layout
    - Prices

20. **Blender landmarks for other towns**: Cardiff, Edinburgh, Belfast, Manchester and others, added one town at a time alongside other work, since they're decoration rather than grid information. Seasonal looks (autumn trees, snowy winter, spring flowers) also fit here

## Why this order (2026-12-20)

- Items 1 to 4 are done and item 5 has started. The wind indicator comes next, with Blender turbine models.
- Blender power stations, wind and batteries moved up: Blender makes these much better, and stations are what the map is about.
- Town landmarks moved to the end: they're decoration, so they're added a town at a time alongside other work.
- Future grid comes before history because it needs only a few new models.
