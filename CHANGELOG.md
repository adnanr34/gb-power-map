# Changelog

Each release of the GB power map is listed here, newest first. Version numbers follow the pattern **major.minor.patch**: the middle number goes up for each batch of new features, the last for small fixes. Each heading gives the commit the release was made at, so any past version can be looked at again on GitHub.

The version shown in the map's main menu and About panel matches the newest entry here.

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
