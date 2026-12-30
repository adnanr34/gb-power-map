# Reproduction record · 30 December 2026

[Report](README.md) · [Engineering brief](BRIEF.md) · [Archived public snapshot](snapshot-1119.json) · [Station calculation](gas-1119.csv)

## Frozen inputs

The JSON is the public data branch file retrieved at [74f24fdf9d9d6a11281d98bbff5abec865fc615e](https://github.com/adnanr34/gb-power-map/commit/74f24fdf9d9d6a11281d98bbff5abec865fc615e). That branch is replaced on each run. Use the local archive here for reproducibility. The CSV is a retrospective calculation from this file and the pinned mapping. All times are UTC.

- [Published application source](https://github.com/adnanr34/gb-power-map/tree/5fef071c1c080990ebb9ea0340ffbe8bbb251995/src) · [PR 28](https://github.com/adnanr34/gb-power-map/pull/28) · [snapshot code](https://github.com/adnanr34/gb-power-map/blob/5fef071c1c080990ebb9ea0340ffbe8bbb251995/tools/snapshot.py) · [workflow run](https://github.com/adnanr34/gb-power-map/actions/runs/52739044854)
- [Elexon BOALF stream definition](https://bmrs.elexon.co.uk/api-documentation/endpoint/datasets/BOALF/stream) · [BSC technical glossary](https://bscdocs.elexon.co.uk/bsc-module/bsc/bsc-section-x-2-technical-glossary) · [FUELINST definition](https://www.elexon.co.uk/bsc/glossary/instantaneous-generation-by-fuel-type/)
- Public Elexon queries used in the independent analysis include [PN](https://data.elexon.co.uk/bmrs/api/v1/datasets/PN/stream?from=2026-12-30T11:18Z&to=2026-12-30T11:20Z), [short BOALF](https://data.elexon.co.uk/bmrs/api/v1/datasets/BOALF/stream?from=2026-12-30T11:18Z&to=2026-12-30T11:20Z), [two-hour BOALF](https://data.elexon.co.uk/bmrs/api/v1/datasets/BOALF/stream?from=2026-12-30T09:19Z&to=2026-12-30T11:20Z), [wide BOALF](https://data.elexon.co.uk/bmrs/api/v1/datasets/BOALF/stream?from=2026-12-29T06:00Z&to=2026-12-30T11:20Z), [historical PN](https://data.elexon.co.uk/bmrs/api/v1/datasets/PN/stream?from=2026-12-29T11:10Z&to=2026-12-30T11:20Z), [fuel](https://data.elexon.co.uk/bmrs/api/v1/datasets/FUELINST/stream?publishDateTimeFrom=2026-12-30T08:00Z&publishDateTimeTo=2026-12-30T11:40Z) and [unit register](https://data.elexon.co.uk/bmrs/api/v1/reference/bmunits/all?format=json). Historical services may revise records. Contains Elexon BMRS data © Elexon Limited 2026.

## Independent calculation

1. From src/parts/data.js take the 21 gas site rows. Match names to src/parts/bmu.js. There are 52 distinct gas IDs and 355 distinct configured IDs overall. The battery aggregate deliberately overlaps site lists.
2. Parse UTC times. At the target time retain segments covering the instant, endpoints inclusive for comparison with the app. Interpolate linearly in MW between levels. Use the starting level for a zero-length segment. Start with PN, then take the applicable instruction with the latest acceptance time and highest acceptance number for ties. Use full numbers. Round each unit to whole MW for comparison with the snapshot.
3. Sum reporting units for each gas group and floor negative group totals at zero. Preserve absences separately. Keep storage signed. Do not scale station totals to match national generation.
4. Compare at 11:19:10 with the archived units. Independent analysis found 349 of 349 returned values matched. The 48 saved half-hour rows also matched at their stored instants. This comparison does not validate every intervening five-minute frame.
5. Compare CCGT plus OCGT by startTime against reconstructed profiles. The three aligned comparisons are in the report. At 10:45 and 11:10 the mapped profiles were stable over the following five minutes in the sampled calculation.

| 11:19:10 calculation | Gas MW | Returned unit values differing from archive |
|---|---:|---:|
| PN alone | 0 | 42 |
| Short lookup | 784 | 39 |
| Two hours | 2716 | 0 |
| Wide lookup | 2716 | 0 |

Grain T_GRAI-7 acceptance 168692 spans 11:07–11:37 at 260 MW. T_KEAD-2 acceptance 49168 ramps from 672 to 820 MW between 11:19 and 11:24. At ten seconds this is 672 + 148 × 10 / 300 = 676.93 MW. Keadby and Coryton demonstrate the difference between a plan and an accepted adjustment.

## Browser observations

Controlled Chromium 131, 390×844, reduced motion, 2D, published HTML and its Three.js r128 dependencies. For the failure comparison fix the clock to 11:19:10Z. Supply FUELINST rows for 11:10, filter the linked PN and two-hour BOALF responses to each requested bmUnit batch, and disable unrelated remote feeds. Open Text view. Repeat with HTTP 503 for just the BOALF batch containing T_PEMB-11. Separately use the archived saved response with direct feeds unavailable.

| Station | Success MW | One failed batch MW | Saved MW |
|---|---:|---:|---:|
| Keadby | 677 | 0 | 677 |
| Coryton | 460 | 0 | 460 |
| Shoreham | 220 | 0 | 220 |

National gas stayed at 3.1 GW. The failed values were marked “Measured”. This was deliberate browser fault injection, not an observed production outage. For saved replay use Home then End on the replay slider and search Keadby. The last displayed time is 11:10, with 790 MW from 10:45. The aligned 11:10 profile was 672 MW.

## Evidence limits

This is a retrospective independent review. It had no precommitted experiment plan, human scoring or formal attempt log. Original temporary raw Elexon responses, screenshots and browser harnesses were not retained when the review environment reset. The frozen GitHub snapshot, derived station table, request windows, settings, observed outcomes and reproductions are supplied here. No reconstructed participant logs or claims of statistical confidence. Failed rendering attempts and testing limits remain in the report. No private conversations, audit builds or credentials are included.
