# Electricity and weather sources

This partial register identifies inputs and assumptions. Checks on 24 December 2026 covered the source code and the external references identified below. Confirm the actual source timestamp and fallback in the running app before making a freshness claim.

| Display | Input and interpretation | Code |
| --- | --- | --- |
| Generation mix and international flows | Elexon BMRS. Show the reporting period and direction. | [Live data](src/parts/live.js) |
| Station output | Unit notifications and accepted adjustments where available. Identify estimated clusters. | [Unit mapping](src/parts/bmu.js) |
| Weather | Open-Meteo. Weather can stay current during electricity replay. | [Weather](src/parts/weather.js) |
| Carbon intensity | NESO Carbon Intensity API. Use g CO₂/kWh and distinguish regions from national values. | [Carbon](src/parts/carbon.js) |
| Transmission | Simplified network calculation. Identify modelled flows. | [App source](src/template.html) |
| Fallback | Show the saved observation time and that live access failed. | [Snapshot](tools/snapshot.py) |

## Journey, stations and storage

| Display | Evidence and limits | Implementation |
| --- | --- | --- |
| Cost per boil | [Ofgem unit rates](https://www.ofgem.gov.uk/your-energy-supply/your-energy-bill/energy-price-cap-unit-rates-and-standing-charges) confirmed Direct Debit averages of 26.32p/kWh for Oct–Dec 2026 and 32.69p/kWh for Jan–Mar 2027. Multiply by the assumed 0.1 kWh. Actual tariffs vary. Check and add Apr–Jun by **31 March 2027** through an approved change. After expiry the last dated rate persists. | [CAPS and capNow](src/parts/ride.js) |
| Grid frequency | [Elexon BMRS FREQ](https://data.elexon.co.uk/bmrs/api/v1/datasets/FREQ?format=json) returned frequency in Hz and measurement time. The journey polls every 15 seconds on that scene. Distinguish the latest observation, nominal 50 Hz and simulated kettle disturbance. | [tourFreq and vFreq](src/parts/tour.js) |
| Station capacity | The bundled site list holds approximate ratings in MW, dated around 2025. Check operating status and operator evidence per site before claiming current capacity. Original references for every rating remain unverified. | [Site list](src/parts/data.js) |
| Battery sites and flows | [README](README.md) attributes sites and connections to the NESO Transmission Entry Capacity register. External register access returned HTTP 403, so individual entries remain unchecked. The app combines Elexon physical notifications and accepted adjustments where available. Negative MW indicates charging. The national net sums reporting units in the battery list and can cover more than the displayed sites. Stored energy and charge levels cannot be inferred from that figure. | [Unit list](src/parts/bmu.js), [calculation](src/parts/live.js), [display](src/parts/battery.js) |
| Cleaner hours | [NESO Carbon Intensity API sample](https://api.carbonintensity.org.uk/intensity/2026-12-24T12:00Z/fw24h) returned separate forecast and actual fields. The app uses the forward 24-hour forecast in g CO₂/kWh. It omits the advice in replay, scenarios or with insufficient data. | [Endpoint](src/parts/carbon.js), [fcLoad and fcSay](src/parts/ride.js) |
| Kitchen comparisons | [Household Electricity Survey](https://www.gov.uk/government/publications/household-electricity-survey), England 2010–11, Intertek R66141. The report supports the fridge-freezer average of 427 kWh/year. Washer and TV comparisons are rounded examples from the code, pending individual cross-checks. A 3 kW kettle running two minutes uses 0.1 kWh. Phone charging is an estimate based on 19 Wh plus losses. | [APPL and assumptions](src/parts/home.js) |

## Future Network research

Start with [issue 4](https://github.com/adnanr34/gb-power-map/issues/4). No future projects or dates have been verified for this feature yet.

For each record capture project name, promoter, technology, region, capacity and units, stated status, delivery window, source title and URL, publication date, date checked, location precision, conflicting evidence and reviewer. Distinguish power (MW) from stored energy (MWh).

Use project promoters and regulator decisions for project facts. Use published NESO pathways for scenarios. Record a commitment separately from a proposed date. Mark unknowns explicitly. Never turn a national scenario into a specific local route. Keep future data separate from live readings, historical replay and user experiments.
