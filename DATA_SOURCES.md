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

## Review follow-ups · 30 December 2026

- v0.20.1 gives times for stale figures in the Journey and cards. The v1.0.0 candidate checks each state separately in `stale.js`: live, saved at 57 and 62 minutes, built in, live arriving late, what-if, replay and back. That found one fault: a page left open with no connection kept "right now" on an open card after its figures passed one hour. It now changes by itself within a minute.
- [Live](src/parts/live.js), [replay](src/parts/replay.js) and [snapshot](tools/snapshot.py) logic now look back two hours for grid instructions that began before the requested period. The longest instruction found on three sampled days was 88 minutes. This sample cannot establish a maximum. A fourth check, over the 24 hours to 11:43 UTC on 30 December, read 19,950 instruction rows. The longest lasted 87 minutes. The page and the snapshot script, given the same moment and real Elexon data, agreed on all 349 units and on all 16,752 half-hourly replay values. `orders.js` covers overlapping instructions, same-minute acceptances and the start of replay with made-up data. Keep declared output distinct from metered generation.
- At the documentation check, the [10:22 UTC snapshot](https://github.com/adnanr34/gb-power-map/actions/runs/52729966760) preceded the 10:28 UTC merge. The [11:19 UTC run](https://github.com/adnanr34/gb-power-map/actions/runs/52739044854) used the updated code (commit `5fef071`). Its 22 mapped gas entries came to 2,946 MW (unit time 11:19:10) against 3,110 MW nationally (11:10). Over the 24 hours to 11:43 the stations were 89 to 253 MW below the national figure, 160 on average, with a national mean of 2,753 MW. Nuclear was 35 MW below on average. Biomass is far below (126 against 471 MW), because only two biomass stations are on the map. Exact equality isn't expected: the stations' figures are declared levels plus instructions, the national ones are metered, and some small plants aren't mapped.
- The v0.20.0 [site list](src/parts/data.js) adds individual capacities for paired sites using DUKES 5.11. The existing totals were retained. Verify each site's status and publication year separately. A declaration, a modelled output and a metered reading carry different meanings.
- [Weather](src/parts/weather.js) samples 25 locations on a 15-minute refresh schedule. Record observation times separately from fetch times and the electricity replay clock. See [item 43](CREATIVE.md#weather-and-landscape) for the requested revision.

## Future Network research

Start with [issue 4](https://github.com/adnanr34/gb-power-map/issues/4). Eastern Green Link 1 and Hinkley Point C are suggested research examples. Their existing map entries do not verify future dates or status for the timeline. No future projects or dates have been verified for this feature yet.

For each record capture project name, promoter, technology, region, capacity and units, stated status, delivery window, source title and URL, publication date, date checked, location precision, conflicting evidence and reviewer. Distinguish power (MW) from stored energy (MWh).

Use project promoters and regulator decisions for project facts. Use published NESO pathways for scenarios. Record a commitment separately from a proposed date. Mark unknowns explicitly. Never turn a national scenario into a specific local route. Keep future data separate from live readings, historical replay and user experiments.
