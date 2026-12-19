# Roadmap

Planned updates, in suggested order. Nothing here is built yet. Tick items off as they're done.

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
   - [x] *Illustrated* style in Layers → Display: banded light and hard-edged shadows on every model, ink outlines from depth edges, flatter terrain detail, deeper blue sea, cool blue shade, flat cartoon steam. Kept in share links (`style=cel`). Miniature stays the default
   - [x] Fixed: dark horizontal stripes across the map in Illustrated (hard-edged cloud shadows; clouds no longer cast shadows in that style)
   - [x] *Toy town* style: bright isometric-game look with vivid green land, clean blue sea, soft light shadows, glossy colour and no blur (`style=toy`)
   - [x] *Illustrated, no outlines* (`style=flat`): the illustrated look without ink lines, with soft, lighter shadows so cloud shadows can stay. To compare with Illustrated and keep one
   - [ ] Possible next steps: seasonal looks for Toy town (autumn trees, snow-covered winter, spring flowers), stylised water (foam edges), a hand-painted sky, outline thickness that grows close up

3. **Loading and welcome screens**
   - Loading screen, menu, and a short explanation of what the app shows
   - "GB vs UK" labelling: live data covers Great Britain. Northern Ireland is part of the all-island market with Ireland, so either label it clearly as linked through the Moyle interconnector or add NI data if a usable feed exists.
   - About the data: what's measured, what's estimated, what's modelled (line flows are a simplified model, not measured flows)
   - Glossary (MW vs GWh, interconnector, load factor), with tap-to-explain labels
   - "Not an official National Grid or NESO product" note
   - Data licences and credits (Elexon, NESO CC BY, Carbon Intensity API, Open-Meteo non-commercial terms)
   - Privacy note: visitors' browsers contact the data providers directly; no cookies or tracking

4. **Consumer guided fly-by**: an overview of how the grid and generation work, a tour of each energy source, aimed at everyday consumers
   - Include the hidden half of the grid: local distribution networks, substation to street to house
   - Rooftop solar shows up as lower demand rather than generation; explain this where demand is shown
   - Household-scale comparisons, e.g. "this station right now ≈ X million homes"

5. **Who runs the network: regions by operator**
   - Transmission owners (the high-voltage grid): National Grid Electricity Transmission (England and Wales), SP Energy Networks (southern Scotland), SSEN Transmission (northern Scotland), shown as coloured areas with their lines
   - Distribution network operators (local networks): the 14 licence areas, run by six companies, with outlines and names
   - Tap a region to see who runs it and what that means for you, e.g. who to call in a power cut (105 in GB)
   - Link to the carbon-intensity layer, which already uses these 14 regions

6. **Live imports and exports**: live interconnector flows to and from other countries

7. **Wind speed and direction indicator**
   - Wind readout with a compass
   - Local wind arrows on the map
   - Turbines turn to face the local wind and spin at their farm's actual output
   - Rename the stats "wind" figure to "wind share"

8. **Forecast mode (next 24 hours)**
   - Best time to use electricity: "Cleanest hours today: 1–5am"

9. **Tea-time mode (the kettle effect)**: TV pickup spikes from simultaneous kettle boils during ad breaks, soap credits and match half-times
   - Live 50 Hz frequency dial showing supply and demand balanced second by second
   - How balancing works: why pumped storage and batteries matter

10. **Wind curtailment**: when wind farms are paid to switch off because the grid can't carry the power

11. **Battery storage**: battery sites and live charge/discharge

12. **History of the grid**: how the grid and generation have changed over the last century, with fly-bys, the changing energy mix, and new transmission lines and power stations being built

13. **Future grid**: what's planned, e.g. new transmission lines (Eastern Green Link), Hinkley Point C, Sizewell C, more offshore wind and batteries, the clean-power goals. Reuses the history-mode machinery.

14. **Your bill explained**: why household bills don't move minute by minute with the wholesale market

15. **Demand side**: what uses electricity (homes, industry, EV charging, heat pumps) and how that's changing. City demand is currently shared out by population.

16. **Sharing and reach**
    - Link previews: an image and description when the link is posted on social media or in messaging apps
    - Save the current view as a picture
    - Schools mode: short lessons and quizzes built on the tour and history mode
    - Feedback button and privacy-friendly usage counts

17. **Free automatic data refresh**: a GitHub Actions job that runs the snapshot script on a timer, so saved data and the 24-hour history stay fresh without using Claude usage (confirm GitHub's current free terms for public repos first)

18. **Polish and extras**
    - Crowded sites (Humber/Trent overlaps)
    - Mobile bar layout
    - Prices

## Top priorities among the newer ideas

1. GB vs UK labelling (with item 3)
2. Best time to use electricity (with item 8)
3. About the data, glossary and not-official note (with item 3)
4. Colour-blind-safe colours and text view (with item 1)
5. Free automatic data refresh (item 17)
