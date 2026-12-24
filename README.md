# GB power map

An explorable 3D map of Great Britain's electricity system in a miniature, tilt-shift style.
Power stations, wind farms, hydro, solar and interconnectors are sized by capacity, and transmission
lines and cables (thicker for higher voltage) carry animated flows.

Live at **https://adnanr34.github.io/gb-power-map/**

Working on the map? Start with the [handover](HANDOVER.md), [product vision](PRODUCT_VISION.md), [design checks](DESIGN_SYSTEM.md) and [source register](DATA_SOURCES.md). See [team roles](TEAM.md) and the [roadmap](ROADMAP.md) before proposing a release.

- **Live generation:** *Live now* mode fetches real-time generation by fuel type and per-interconnector
  flows from Elexon's BMRS API every 5 minutes, straight from the browser. Line flows come from a simplified DC power-flow model. The other
  scenarios use approximate data (c. 2025). Tap the mix bar for the full generation mix.
- **Per-station output:** in *Live now* mode, 57 stations and wind farms (about 190 Elexon BM units) show
  their own output: each unit's physical notification for the current half-hour, overridden by any
  accepted National Grid instruction (BOALF). Stations without unit data, such as the regional onshore
  wind clusters and solar, are estimated and labelled as such.
- **24-hour replay:** press *24h* in the bottom bar to scrub or play back the last day in 5-minute
  steps: the mix, line flows, per-station output and the lighting all follow the replayed time
  (weather stays live). Press *Live* to return to now.
- **Carbon intensity:** the stats bar shows GB's grid carbon intensity (g CO₂/kWh), and *Layers →
  Display → Carbon intensity by region* tints the 14 regions from clean to high, from the NESO
  Carbon Intensity API. Tap a region for its mix. It follows the 24-hour replay too. Region outlines are approximate.
- **Shareable links:** the address bar always holds a link to what you're looking at (camera, selected
  station or region, layers, scenario, time of day, weather and replay time). *Share* on the stats bar
  or a card copies it, or opens the share sheet on phones.
- **Live weather:** current conditions at 25 places across GB and Northern Ireland come from Open-Meteo
  every 15 minutes. Clouds, rain, snow, fog, wind and thunderstorms appear where they're reported.
  Weather presets are also available.
- **Day and night** follow your clock, or the replayed time.
- **Saved data:** a free GitHub Actions job (`.github/workflows/snapshot.yml`, running `tools/snapshot.py`) saves the
  latest figures every half hour to the `data` branch; the map falls back to it when Elexon can't be reached.
- **Detailed stations:** Drax, Sizewell B, Hinkley Point C, Pembroke and Dinorwig are Blender models (`lm/stations.bin`),
  loaded only when you fly close.
- **Welcome and About:** a loading screen, and an *About* panel (from the main menu or ☰ Menu) explaining Great Britain vs the UK, where each figure comes from, a glossary, credits, licences and privacy.
- **Batteries:** twelve of the largest battery storage sites, modelled in Blender, show live charging (blue light
  strips) or discharging (green) from Elexon unit data; the stats bar shows the national battery figure from every
  battery unit Elexon lists. Sites and connections from NESO's Transmission Entry Capacity register.
- **Main menu:** a full-screen title screen shown each time the map opens (not for shared links): an offshore wind farm
  built from the map's turbines, spinning at Britain's live wind output, with the menu (Start exploring, Your power’s journey, How it works,
  About the data, Text view) on the right. How it works and About the data open as screens in the menu, with Back to menu and
  Go to the map. Arrow keys move through the menu. Press *Menu* at the top of the map (top right on wide screens), then *Main menu*, to open it again.
- **Your power’s journey** (main menu or Help; formerly the guided tour) steps (or, with Play, auto-plays) through four chapters with live figures in
  plain words: making power, moving it (the supergrid lit up, and the live 50 Hz frequency), delivering it, and a
  finale where streams of light from every running source pour into a Blender-made example street that shows substations, the underground cable,
  the green street substation and homes with rooftop solar, with power flowing as glowing dots. Station cards show
  how many homes' average use each station covers (Ofgem's typical 2,500 kWh a year).
  Sixteen steps (since 2026-12-20) open with what the journey covers, then demand and the mix, wind, solar, nuclear, biomass at Drax, gas, pumped hydro,
  links to other countries, the step-up to the transmission network, mains frequency, Scotland's wind heading south,
  the street, the home and the live mix, ending with the live carbon intensity when that service has data.
  The journey runs in a clear daytime presentation look with only a few major city labels. The camera moves in smooth
  arcs; whole-country and Scotland views look along the line from Land's End to John o' Groats so the fuel pins stand up, other wide views end north up,
  and the street and home use an isometric angle. Wide views dim the map so lit lines and columns stand out, and
  "From station to grid" waits for the visitor to press "Pull back to see the network". Fuel pins (an icon per fuel, bigger for more output, never smaller than a readable minimum) show each source
  on the map, keys tie the text's colours to the map, the station steps explain how nuclear, gas, solar and pumped hydro
  make power, and the last step returns to the normal live view with every layer on. The visitor's own settings come
  back if they leave the journey early.
- **Menu and Settings:** the ☰ Menu button on the map opens a small menu: back to the main menu, Settings, Help or About.
  Settings (also in the main menu) holds the 2D lite map, tables, colour-blind colours, labels, flow animation,
  art style (Miniature, Illustrated or the new Low poly), soft-edge focus and quality. Low poly redraws the land and sea as flat-coloured
  facets with low-poly woods; the carbon map and snow/wet weather don't show on its ground yet. The Layers panel keeps sources, lines and the carbon map.
- **Versions:** the release number shows in the main menu and About; [CHANGELOG.md](CHANGELOG.md) lists each release
  with the commit it was made at.
- **Imports and exports:** *Imports* in the bottom bar shows every interconnector's live flow, how full each cable
  is, which countries Britain is importing from or exporting to, and a 24-hour chart of net imports. The country
  labels at sea show each link's live flow.
- **Wind:** the wind chip in the top panel opens a compass with the current wind speed and direction, the windiest
  and calmest places, and how much the wind farms are making; optional wind arrows show it across the map. Every
  wind farm has Blender-made turbines (built into the page) that turn to face their local
  wind and spin at their own farm's output.
- **Text view:** every figure on the map as plain tables: key figures, generation by source, interconnector
  flows, carbon intensity by region, and all stations with capacity, output and whether it's measured or estimated
  (sortable and filterable). Open it from *Layers → Display*, the help panel, or the *Skip to a text view* link
  that keyboard and screen-reader users reach first. It follows the replay and scenarios.
- **2D lite map:** *Layers → Display → 2D map (lite)* swaps the 3D scene for a flat map drawn on a plain
  canvas: lines coloured by load with flow dots, stations filled by output, and the carbon overlay. The 3D renderer
  pauses while it's on. It's offered automatically if the 3D map stays slow at its lowest quality, and remembered on
  the device. Browsers without WebGL get the 2D map automatically, with a short note explaining why.
- **Art style:** *Layers → Display → Art style* switches between *Miniature* (the default tilt-shift look) and
  *Illustrated*: flat banded colour and soft, simple shading, like a cel-shaded animation. Share links keep the
  style you're using. The 2D map keeps its own flat look.
- **Models:** each power station sits on its own small raised plot with roads, trees and buildings drawn for its
  type (domed reactors, gas turbine halls and stacks, biomass domes, converter halls, dams and pumped-storage
  reservoirs on raised terraces). Overhead lines bend around the plots. Substations are fenced
  yards, each town has a raised centre with miniature landmarks (London's and Glasgow's landmarks, river walls, roads, cars and people are detailed models made with Blender, each city downloaded only when you fly close) ringed by gable-roofed houses and glass office towers, the coast has foam, and tilting towards the
  horizon shows a painted sky.
- **Accessibility:** *Layers → Display → Colour-blind-friendly colours* switches the carbon map and line
  loads to a blue-to-brown palette that stays readable with red-, green- or blue-weak colour vision (remembered
  on your device). The map works from the keyboard: arrow keys or WASD pan, + and − zoom, / searches, Esc closes panels. Over a town centre you can zoom much closer, to see the miniatures up close.

Contains BMRS data © Elexon Limited copyright and database right 2026 ([licence](https://www.elexon.co.uk/bsc/data/balancing-mechanism-reporting-agent/copyright-licence-bmrs-data/)).
Weather data by [Open-Meteo.com](https://open-meteo.com/) (CC BY 4.0).
Carbon intensity from the [Carbon Intensity API](https://carbonintensity.org.uk/) (NESO, CC BY 4.0).

Open `index.html` in a browser, or serve the folder with any static host.

## Source code

The site is built from the files in `src/` (`python3 src/tools/build.py` writes `index.html`). See `CLAUDE.md` for how to build, test and release.

## For the owner: moving to the next version
Each release is built in its own fresh session. When you've checked a release and are ready for the next, Claude will remind you to open a new session and will give you a prompt to paste (the rule is in `CLAUDE.md`, under "Hand-off to the next version"). The new session first tells you what that version will change and waits for you to agree before it builds anything.

