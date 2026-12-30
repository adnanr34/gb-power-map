# What Powers the UK? · Independent v1.0 qualification review

30 December 2026 · [Engineering brief](BRIEF.md) · [Evidence and reproductions](EVIDENCE.md) · [Handover](HANDOVER.md) · [Checksums](SHA256SUMS)

## A. Executive judgement

**Continue final qualification. Hold publication.** A first-time visitor can follow electricity to a kettle and explore the map. Trust in the figures still depends on two essential corrections. A failed balancing-instruction request can make running stations appear idle, and the text presentation calls declarations measured. Keep further feature development outside this release.

The owner requested independent product, creative and electricity review. Claude owns implementation and engineering qualification. The owner approved the outline, v0.20.1 publication and the later storage of this review on the evidence branch. No application changes, builds, merges, deployments or publication are authorised by this record.

## B. Versions and subsequent evidence

| Record | Revision |
|---|---|
| [Main](https://github.com/adnanr34/gb-power-map/commit/5fef071c1c080990ebb9ea0340ffbe8bbb251995) | 5fef071c1c080990ebb9ea0340ffbe8bbb251995 |
| [Published v0.20.1](https://github.com/adnanr34/gb-power-map/commit/3d5c80c6713727a3b31af6ffc3331d40a157cd6f) | 3d5c80c6713727a3b31af6ffc3331d40a157cd6f |
| Previous application | fa2075b5485ff2164904fd6aafe6077a3cd059b4 |
| [Candidate sampled independently](https://github.com/adnanr34/gb-power-map/compare/5fef071c1c080990ebb9ea0340ffbe8bbb251995...fc81bbe4b2c6559c9643ce787bf7c452a36df32d) | fc81bbe4b2c6559c9643ce787bf7c452a36df32d |
| Inherited evidence | 92a7ff6509235d071c5b92f076bc465e32afc12e and f102cf726c98d426607425ac6457c0fffe3201b2 |

Main, the [homepage](https://adnanr34.github.io/gb-power-map/) and a cache-busted response matched SHA-256 f2f0dad8d1b630add24f61790f2386dc195c1d20e9cc13da27588ead8113720a. The sampled candidate HTML hashed to 6d5dbbabca194896b5de805427b2c5c712710c420f81f1bd838119066891ad36. [Pages](https://github.com/adnanr34/gb-power-map/actions/runs/52738129081) succeeded at the documentation revision. PR 29 restored HANDOVER.md and PHASE5.md, 105 and 112 lines, matching the restored blobs. The prior review verified 2,040 inherited manifest entries. The repository check found 43 branches, no open PR, no tags or formal releases. Issues 2, 3 and 6 concern earlier design work. Issue 4 concerns Future Network.

### Update at evidence transfer

The [newer candidate record](https://github.com/adnanr34/gb-power-map/blob/7ef9e68efe559ae1ca70902ee9254f8ff7dc3d4d/REVIEW.md) identifies application 8f84021bafdd88654f48aeb4e2c09176dc81c9fd. The builder reports 102/102 checks with ten over-limit performance readings accepted by the test harness, six simulated walkthroughs and automated accessibility checks. The earlier failing run and unresolved exceptions remain material. Opening geometry improved. After exploration the recorded landscape view reached 1.95 million triangles, 3.68 million with shadows and 746 calls. An unnamed owner phone recorded 40 FPS dragging upright and 30 after exploration. The preview speed box affected the Breakfast control observation. These are separate builder and owner records. No independent full retest of this newer build is claimed.

The builder also reports unit parity at 11:43. That supports successful retrieval and leaves the failed-request case open. The [13:36 scheduled run](https://github.com/adnanr34/gb-power-map/actions/runs/52761271337) succeeded and data advanced to 8bc1568fb6f09951942bf3af5a27ee57c0af8ec9 at 13:37. All independent numeric results below refer to the frozen 11:19 run.

## C. Independent electricity review

The BOALF default filter selects instruction segments by their start time. A still-effective instruction can start before the query. The two-hour correction in PR 28 is justified. The maximum observed duration was 87 minutes in 36,122 segments, against 88 minutes in earlier project samples. Two hours is a defensible operating assumption. It is not a proven upper bound. The short PN query returned covering records starting earlier than its window.

The 11:19 run used corrected main. At 11:19:10 UTC, PN alone yielded 0 MW mapped gas, the old short lookup 784 MW and the corrected and wider windows both 2,716 MW. All 349 reported unit values and all 48 stored historical sample sets agreed with independent reconstruction. See [methods, official references and failure reproduction](EVIDENCE.md), [frozen JSON](snapshot-1119.json) and [all 21 gas groups](gas-1119.csv).

| 30 December UTC | National CCGT + OCGT MW | Mapped profile MW | Gap MW |
|---|---:|---:|---:|
| 08:10 | 3120 | 2771 | 349 |
| 10:45 | 3316 | 2829 | 487 |
| 11:10 | 3110 | 2711 | 399 |

At 08:10 I reproduced the national total but obtained 450 → 2,771 MW at that exact instant. Preserve the earlier 537 → 2,925 MW example as reported. Sampling time or revised records may explain the difference. The cause remains uncertain. Across 48 aligned saved instants the observed gap was 101–492 MW. Fawley Cogen outside the mapping contributed an 80 MW profile at 11:10. The rest of the difference cannot be fully attributed. National operational metering is averaged over five minutes. Mapped values are point estimates from declarations and instructions with different coverage. Keep the totals independent.

Latest applicable acceptance by time and number worked on these records. Browser modulo one million and Python full-number ordering could diverge beyond the sample maximum of 251,505. Compare full keys, test same-time ties, shared endpoints, discontinuous segments and rounding of half MW. Live PN takes the last covering row while history takes the first. UTC arithmetic is suitable for a rolling day. Check UK dates on non-UK devices and repeated autumn hours. National gaps can carry earlier figures forward or default to zero. Saved unit interpolation can carry a neighbour into a missing observation. Missing coverage needs an explicit state.

Signed storage survived the observed sample. Of 145 battery IDs, 140 reported, net +93 MW. The other absent ID was a gas unit. The Python snapshot can discard the unit section on retrieval failure while the browser accepts PN alone. The workflow's minimum validation only requires national fuel and time. A successful run alone cannot establish station completeness.

## D. Product quality

The cream controls, dark teal identity, amber actions, miniature terrain and red kettle give the product a recognisable character. Start exploring and the Journey are clear choices. Keep the GB coverage disclosure near the title. Search, station details and Find substation linked Keadby successfully. A 14-entry chooser near Edinburgh put places ahead of network connections. Escape returned to the 2D canvas. Gold and dark edging kept Drax visible with enlarged text. Check the 3D outline when detailed models unload.

The saved panel showed 30.3 GW supply, 56% wind, 3.1 GW gas, 4.7 GW nuclear and 3.8 GW net imports. Explain the derivation of demand and solar estimates. Line flow was described as modelled. France supplied 3,492 MW across three codes. Norway received power. Charging signs were retained. The carbon fallback identified approximately 60 g CO₂/kWh as its own estimate. Check advice against stale states and distinguish national data from regional forecasts. Weather uses separate Open-Meteo observations. The first returned timestamp represents multiple locations. Show electricity and weather times together during replay. Live weather accuracy and every regional carbon path remain unverified.

## E. Simulated visitor perspectives

| Perspective and task | Evidence, learning and difficulty | Action |
|---|---|---|
| Curious phone visitor asking what boils the kettle | Complete walkthrough linked the guess and final answer. A household percentage implies unwarranted precision. | P1 use national shares |
| Student aged 14–16 following generation home | Nuclear cutaway, voltage steps and frequency recovery explained the process. A different return station and cable count could confuse. | P1 correct count, P2 explain example changes |
| Professional checking station figures | Compared Elexon, cards, replay and national totals. Failed retrieval recreated false zeros. | P0 protect data quality |
| Keyboard and screen-reader perspective seeking the same information | Keyboard search, Escape and sortable text tables worked. The table misstated provenance. Chooser focus began on Close. No spoken-output test. | P0 align terminology, P2 improve focus |
| Older phone on a slow connection | Direct WebGL-disabled fallback recovered from embedded 19 December data to live 12:05. Blocking Three.js produced a retry screen. No physical speed inference. | P0 protect partial data, P2 improve dependency resilience |
| Colour-blind perspective identifying fuels and direction | Enabled alternative palette. Icons and words supplement colour. Dense pins and storage lighting need final visual checks. | P2 reinforce non-colour cues |

## F. Devices, accessibility and historical evidence

Ordinary 2D exploration left approximately 81%, 85%, 82%, 91%, 92% and 96% of the map clear at 320×640, 390×844, 844×390, 768×1024, 1366×768 and 1920×1080 respectively. These estimates use persistent header, dock and zoom rectangles, excluding temporary hints, markers and expanded panels. At 320×640 with browser standard font 22 px the Drax card left 59% clear while the subject and next action remained visible. Preserve the 80% exploration aim.

Direct live interaction and controlled unchanged HTML covered reduced motion, 2D, keyboard, text view, saved data and errors. Software WebGL showed the miniature opening. Sustained rendering and screenshot attempts timed out. No claim of full independent visual coverage across all three styles, current 3D transitions, physical speed or actual screen-reader speech.

Retain [the full prior evidence register](../v020/README.md). The original 63% roadmap figure and reported 75.6% / 86.5% remain separate. The latter methods and exact covered-panel state remain missing. Validation 01 phone 7/14 → 9/14 and desktop 7/14 → 11/14 preceded pass three 7/14 → 14/14 and 6/14 → 14/14. Later refinements were unscored. The guided owner pilot first results were 11/14 and 13/14, eventual 13/14 both, one abandonment each, fixed order and changed cues. Exclude unguided attempts and codes X, Y and T. Formal physical study remains 0/24 per device, optional. Keep earlier model timeouts. In v0.20.0, 92 taps and 109 clicks reached or offered the intended item. Published substation probes improved from 471/664 to 639/664. These are distinct outcomes, with no population accuracy inference.

## G. Existing Journey

1. Town choice and kettle guess gave the visitor a purpose. Preserve the example street.
2. The shared-grid explanation and illustrative lights worked. Test resize separately from a cold start.
3. Change household percentages to national supply shares.
4. Nuclear machinery made the energy conversion clear. Identify representative examples.
5. Estimated transmission was clear. Correct the French count.
6. Keep the day slider stationary. Distinguish observed, interpolated and held frames.
7. The experiment showed “Simplified example, not live”, a drop to 49.83 Hz and recovery to 50 Hz. Keep single-press support.
8. After Race Bank & Lincs and a nuclear example at Sizewell B, the ride used Hornsea because wind led. Explain that switch. The arrival clarified that the route is illustrative.
9. The example street and voltage reductions explained the final connection.
10. Returning to the guess and approximate 3p boil was satisfying. Keep the GB and separate all-island grid explanation. Ordinary final dismissal should restore prior settings.

The published record retained an 11 px scene 2 failure at 390, 1 px spare sideways in scene 6 and a desktop slider shift. The sampled mix showed no shift on either build at 1366×768. The candidate reduced resize overflow from 27 to 13 px. A fresh 320 load fitted. Later builder tests report 23 px spare at 390 and 22 sideways in scene 6. Different cases must remain separate.

## H–K. Defects, mandatory checks and acceptance

Use [the ranked technical brief](BRIEF.md) for both P0s, seven P1s, affected files and confirmation steps. The published engineering result was 90/92, then 30/32 in the affected subset. Later results above supersede the scheduling position. A green suite with documented exceptions needs explicit disposition.

- A. Verify exact source, clean regeneration, console, accessibility, keyboards, all six widths, styles, loading, failure recovery, signed flows, data provenance, restoration, version, changelog and rollback. Retain 90% selection goal and connected-line checks.
- Keep the established opening 1.8/3.5 million and close 2.2/4.5 million triangle limits without/with shadows, 420/720 calls, 115 MB models, 1.5 MB initial transfer and 100/250 ms zoom budgets. Resolve or record owner decisions on exceptions.
- B. Repeat six full simulated visitor walkthroughs on the final revision.
- C. Compare phone and desktop performance, audit accessibility and review first use. Keep failures visible.
- Present matched views, private interactive preview and exact SHA. Obtain acceptance and separate publication authority. After authorised publication verify Pages, live bytes, assets and a subsequent scheduled snapshot.

## L–M. Direction and recommendation

Proceed through stabilisation and v1.0 qualification. Hold publication pending P0 correction, P1 disposition and final evidence. Keep [The Switch](https://github.com/adnanr34/gb-power-map/blob/5fef071c1c080990ebb9ea0340ffbe8bbb251995/CREATIVE.md) and all 20 opening decisions, roughly 32 seconds of opening movement and four to six minutes overall. Preserve kitchen bookends, mobile-first design, reduced motion, 2D, optional sound and on-demand assets. Follow with cinematic feasibility, nuclear redevelopment using Pembroke B as benchmark, wider Journey production, landscape and hydro, geographically anchored weather, then Future Network and education. Retain local clouds, precipitation, fog, wind, gusts, turbine orientation, timestamps, None/Low/Medium/High intensity, readability and performance. No creative implementation in this review.
