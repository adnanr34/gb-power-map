# What Powers the UK?

An explorable 3D map of Great Britain's electricity system in a miniature, tilt-shift style.
Power stations, wind farms, hydro, solar and interconnectors are sized by capacity, and transmission
lines and cables (thicker for higher voltage) carry animated flows.

Live at **https://adnanr34.github.io/gb-power-map/**

**Published on 30 December 2026** · [v0.20.1, See what you picked](CHANGELOG.md) · [Review and checks](REVIEW.md)

The electricity figures cover Great Britain. Northern Ireland shares a separate electricity system with Ireland. The map illustrates how electricity can reach a home. A national mix cannot identify the exact source at a socket.

Working on the map? Start with the [handover](HANDOVER.md), [product vision](PRODUCT_VISION.md), [design checks](DESIGN_SYSTEM.md) and [source register](DATA_SOURCES.md). See [team roles](TEAM.md) and the [roadmap](ROADMAP.md) before proposing a release.

- **Selecting places.** A gold outline marks the selection in 3D and 2D. It follows line and cable routes and changes with model detail. Pins follow output, while the physical models are sized by capacity. Pins range from 14 to 34 pixels. Working stations below 20 MW look paler. Select a group to find working places and towns, closed stations, then power lines and cables. Use *Settings → Selection pins* to switch pins off.
- **Live generation:** *Live now* mode fetches real-time generation by fuel type and per-interconnector
  flows from Elexon's BMRS API every 5 minutes, straight from the browser. Line flows come from a simplified DC power-flow model. The other
  scenarios use approximate data (c. 2025). Tap the mix bar for the full generation mix.
- **Per-station output:** in *Live now* mode, 57 stations and wind farms (about 190 Elexon BM units) use
  declared output: each unit's physical notification for the current half-hour, overridden by any
  accepted National Grid instruction (BOALF). Stations without unit data, such as the regional onshore
  wind clusters and solar, are estimated and labelled as such. Declared output can differ from metered generation.
- **24-hour replay:** choose *GB mix → 24h replay* to scrub or play back the last day in 5-minute
  steps: the mix, line flows, per-station output and the lighting all follow the replayed time
  (weather stays live). Press *Live* to return to now.
- **Carbon intensity:** the stats bar shows GB's grid carbon intensity (g CO₂/kWh), and *Layers →
  Display → Carbon intensity by region* tints the 14 regions from clean to high, from the NESO
  Carbon Intensity API. Tap a region for its mix. It follows the 24-hour replay too. Region outlines are approximate.
- **Shareable links:** the address bar always holds a link to what you're looking at (camera, selected
  station or region, layers, scenario, time of day, weather and replay time). *Menu → Share view*
  or a card copies it, or opens the share sheet on phones.
- **Live weather:** current conditions at 25 places across GB and Northern Ireland come from Open-Meteo
  every 15 minutes. The map estimates conditions between sample locations. Cloud and haze movement is illustrative. Weather stays current during electricity replay.
  Weather presets are also available.
- **Day and night** follow your clock, or the replayed time.
- **Saved data:** a free GitHub Actions job (`.github/workflows/snapshot.yml`, running `tools/snapshot.py`) saves the
  latest figures every half hour to the `data` branch; the map requests it if Elexon fails or stays silent for eight seconds. A late live response can replace saved values. The page also carries a built-in snapshot.
- **Detailed stations:** Drax, Sizewell B, Hinkley Point C and Dinorwig are Blender models (`lm/stations.bin`),
  loaded only when you fly close. The gas family includes 22 entries. Pembroke and Staythorpe are drawn by script on ground levelled and painted for them (`src/parts/sitekit.js` holds the shared tools).
- **Welcome and About:** a loading screen, and an *About* panel (from the main menu or ☰ Menu) explaining Great Britain vs the UK, where each figure comes from, a glossary, credits, licences and privacy.
- **Batteries:** twelve of the largest battery storage sites, modelled in Blender, show live charging (blue light
  strips) or discharging (green) from Elexon unit data; the stats bar shows the national battery figure from every
  battery unit Elexon lists. Sites and connections from NESO's Transmission Entry Capacity register.
- **Main menu:** a full-screen title screen shown each time the map opens (not for shared links): an offshore wind farm
  built from the map's turbines, spinning at Britain's live wind output, with the menu (Start exploring, Your power’s journey, How it works,
  Settings, About the data, Text view) on the right. How it works and About the data open as screens in the menu, with Back to menu and
  Go to the map. Arrow keys move through the menu. Press *Menu* at the top of the map (top right on wide screens), then *Main menu*, to open it again.
- **Your power’s journey** starts in the kitchen. Guess what powers your kettle, explore the sources, drag through the day and help balance the grid. Follow an example route home and see the mix, cost and carbon for a boil. The ten scenes include optional questions and ways to skip ahead.
- **Menu and Settings:** the ☰ Menu button on the map opens a small menu: back to the main menu, Settings, Help or About.
  Settings (also in the main menu) holds the 2D lite map, tables, colour-blind colours, labels, flow animation,
  art style (Miniature, Illustrated or Low poly), soft-edge focus and quality. Low poly redraws the land and sea as flat-coloured
  facets with low-poly woods; the carbon map and snow/wet weather don't show on its ground yet. The Layers panel keeps sources, lines and the carbon map.
- **Versions:** the release number shows in the main menu and About; [CHANGELOG.md](CHANGELOG.md) lists release history and available merge links.
- **Imports and exports:** *Imports and exports* in the GB mix panel shows every interconnector's live flow, how full each cable
  is, which countries Britain is importing from or exporting to, and a 24-hour chart of net imports. The country
  labels at sea show each link's live flow.
- **Wind:** *Menu → Wind conditions* opens a compass with the current wind speed and direction, the windiest
  and calmest places, and how much the wind farms are making; optional wind arrows show it across the map. Every
  wind farm has Blender-made turbines (built into the page) that turn to face their local
  wind and spin at their own farm's output.
- **Text view:** every figure on the map as plain tables: key figures, generation by source, interconnector
  flows, carbon intensity by region, and all stations with capacity, output and whether it's declared or estimated
  (sortable and filterable). Open it from *Menu → Data tables*, the help panel, or the *Skip to a text view* link
  that keyboard and screen-reader users reach first. It follows the replay and scenarios.
- **2D lite map:** *Settings → 2D map (lite)* swaps the 3D scene for a flat map drawn on a plain
  canvas: lines coloured by load with flow dots, stations filled by output, and the carbon overlay. The 3D renderer
  pauses while it's on. It's offered automatically if the 3D map stays slow at its lowest quality, and remembered on
  the device. Browsers without WebGL get the 2D map automatically, with a short note explaining why.
- **Art style:** *Settings → Art style* offers Miniature (the default tilt-shift look), Illustrated (soft shading) and Low poly (angular terrain). Share links keep the
  style you're using. The 2D map keeps its own flat look.
- **Models:** Pembroke sits directly on the terrain with planting and local paving, and Staythorpe on a flood plain beside the River Trent. Many other stations sit on their own small raised plot with roads, trees and buildings drawn for their
  type (domed reactors, gas turbine halls and stacks, biomass domes, converter halls, dams and pumped-storage
  reservoirs on raised terraces). Overhead lines bend around the plots. Substations are fenced
  yards, each town has a raised centre with miniature landmarks (London's and Glasgow's landmarks, river walls, roads, cars and people are detailed models made with Blender, each city downloaded only when you fly close) ringed by gable-roofed houses and glass office towers, the coast has foam, and tilting towards the
  horizon shows a painted sky.
- **Accessibility:** *Settings → Colour-blind-friendly colours* switches the carbon map and line
  loads to a blue-to-brown palette that stays readable with red-, green- or blue-weak colour vision (remembered
  on your device). The map works from the keyboard: arrow keys or WASD pan, + and − zoom, / searches, Esc closes panels. Over a town centre you can zoom much closer, to see the miniatures up close.

Contains BMRS data © Elexon Limited copyright and database right 2026 ([licence](https://www.elexon.co.uk/bsc/data/balancing-mechanism-reporting-agent/copyright-licence-bmrs-data/)).
Weather data by [Open-Meteo.com](https://open-meteo.com/) (CC BY 4.0).
Carbon intensity from the [Carbon Intensity API](https://carbonintensity.org.uk/) (NESO, CC BY 4.0).

Serve the folder over HTTP so the map can load its assets.

## Source code

The site is built from the files in `src/` (`python3 src/tools/build.py` writes `index.html`). See `CLAUDE.md` for how to build, test and release.

## For the owner

Choose the scope and design, then give the builder the go-ahead. The same assistant handles routine checks and fixes and brings you a preview. You decide whether to accept it and separately whether to publish. Independent review is reserved for high-risk changes or your request. Continue in the same chat or use the [short planning prompt](HANDOVER.md#reusable-planning-prompt) when starting elsewhere. See the [release workflow](TEAM.md#release-workflow).
