# Electricity and weather sources

Use this register to check meaning. Confirm the actual source timestamp and fallback in the running app before making a freshness claim.

| Display | Input and interpretation | Code |
| --- | --- | --- |
| Generation mix and international flows | Elexon BMRS. Show the reporting period and direction. | [Live data](src/parts/live.js) |
| Station output | Unit notifications and accepted adjustments where available. Identify estimated clusters. | [Unit mapping](src/parts/bmu.js) |
| Weather | Open-Meteo. Weather can stay current during electricity replay. | [Weather](src/parts/weather.js) |
| Carbon intensity | NESO Carbon Intensity API. Use g CO₂/kWh and distinguish regions from national values. | [Carbon](src/parts/carbon.js) |
| Transmission | Simplified network calculation. Identify modelled flows. | [App source](src/template.html) |
| Fallback | Show the saved observation time and that live access failed. | [Snapshot](tools/snapshot.py) |

## Future Network research

Start with [issue 4](https://github.com/adnanr34/gb-power-map/issues/4). No future projects or dates have been verified for this feature yet.

For each record capture project name, promoter, technology, region, capacity and units, stated status, delivery window, source title and URL, publication date, date checked, location precision, conflicting evidence and reviewer. Distinguish power (MW) from stored energy (MWh).

Use project promoters and regulator decisions for project facts. Use published NESO pathways for scenarios. Record a commitment separately from a proposed date. Mark unknowns explicitly. Never turn a national scenario into a specific local route. Keep future data separate from live readings, historical replay and user experiments.
