# Independent electricity follow-up · 30 December 2026

**HOLD e147b6e.** A station with no report can still say “Not running”. Usable solar readings can disappear. Correct both paths, align the Journey colour key and document the observed solar errors before independent retest.

[Comparison](https://github.com/adnanr34/gb-power-map/compare/5fef071c1c080990ebb9ea0340ffbe8bbb251995...e147b6e8a390bb9dbb9b61d86906c1d16411c62e) · [Earlier brief](../v100/BRIEF.md) · [Reproduction, scripts and monthly results](EVIDENCE.md) · [Input URLs and hashes](inputs.tsv) · [Handover](HANDOVER.md) · [Checksums](SHA256SUMS)

ChatGPT independently reviewed Claude's claude/funny-dijkstra-aigkk5 for v1.0 qualification following item 116. The review started with [Independent electricity review](https://github.com/adnanr34/gb-power-map/blob/e147b6e/REVIEW.md) and [Review follow-ups](https://github.com/adnanr34/gb-power-map/blob/e147b6e/DATA_SOURCES.md). The owner authorised the evidence record only. This recommendation applies to the named revision. Two subsequent documentation commits did not change the application tested.

| Revision | Commit |
|---|---|
| Main, v0.20.1 baseline | 5fef071c1c080990ebb9ea0340ffbe8bbb251995 |
| Candidate | e147b6e8a390bb9dbb9b61d86906c1d16411c62e |
| Earlier evidence | bebe69dc3d1faa25ec7820165c7445fc42dcc218 |

## P0 · Missing reports still produce false shutdowns

Controlled responses exercised candidate functions with mapped unit IDs and a reduced station set. These diagnostics simulate outages. [Requests and dispatch](https://github.com/adnanr34/gb-power-map/blob/e147b6e/src/parts/live.js#L19-L73) · [Replay](https://github.com/adnanr34/gb-power-map/blob/e147b6e/src/parts/replay.js#L28-L56) · [Status](https://github.com/adnanr34/gb-power-map/blob/e147b6e/src/template.html#L571)

| Case | Live | Replay |
|---|---|---|
| Every unit reports zero | Not running right now | Not running at this time |
| Five of six South Humber units report zero | No output reported | No output reported |
| Successful response omits Coryton's only unit | **Not running right now** | **Not running at this time** |
| One BOALF batch fails twice, no residual generation | No figure just now | No figure just now |
| All BOALF batches fail, national fuel zero | **Not running right now** | **Not running at this time** |

1. Return successful zero-level PN responses except omit T_COSO-1 and T_SHBA-3. Return valid empty BOALF arrays. Keep national CCGT at 3,000 MW. Run fetchUnits and liveDispatch, then histUnits and frameAt. Coryton has no reporting units. Its peers' zero output gives a zero estimate. Only rejected batches set miss. With no s.units, offNow bypasses the partial-report safeguard. [figures.js line 39](https://github.com/adnanr34/gb-power-map/blob/e147b6e/src/tests/figures.js#L39) opens both cards but asserts only on South Humber.
2. Fail every BOALF batch twice and set national gas to zero. unitRows throws and callers lose coverage. The same unsupported shutdown returns. Keep the successful single-batch protections, national figures, valid empty instructions and two-hour lookup.
3. [snapshot.py](https://github.com/adnanr34/gb-power-map/blob/e147b6e/tools/snapshot.py) retries, but one persistent failure can discard all station figures. Direct history unit requests lack the live timeout. A prolonged hang was not tested. Journey's isRest can label an unavailable station below 20 MW as resting.

Require every mapped unit to report before asserting a shutdown. Distinguish incomplete declarations, estimates, no figure and simulated output on cards, text tables, accessible names, Journey and replay. Preserve coverage through saved history. Test PN and BOALF independently, total failure, successful omissions, delays, recovery and valid empty instructions.

## P1 · Solar fallback can discard usable readings

[solarEst and sunAt](https://github.com/adnanr34/gb-power-map/blob/e147b6e/src/parts/replay.js#L8-L18) blend the last reading scaled by solar elevation with yesterday's value at the same time. Low sun favours yesterday. Half-hour midpoints and this persistence estimate are reasonable for delayed generation. The method cannot infer a large change in cloud cover.

- Retain hist.ws.solar in the 22 December 11:10 UTC saved observation and clear solarAt and solar. Output falls from **1,499 to 0 MW**. The early return ignores valid history. The snapshot's eight-hour and 28-hour requests can fail independently.
- Code inspection found a rejected replay wind/solar request with healthy FUELINST becomes an empty series. frameAt returns null and solarEst turns it into zero. An empty LIVE.sun array can also prevent a later saved-data retry.
- Check usability before selecting cached observations. Distinguish unavailable daylight generation from genuine zero. Test both directions of request failure, overnight values, late recovery and live/replay consistency.

## P1 · Average solar accuracy improved, individual misses exceed 2 GW

Mean absolute error in MW against subsequently available Elexon AGWS. The improvement is corroborated. The precise original means and nine sample ranges remain unverified.

| Sample | Count | Main | Candidate | Worse / better |
|---|---:|---:|---:|---:|
| Reported December | 32 | 885 | 444 | — |
| Recovered December daylight copies | 32 | 891.06 | 436.58 | 5 / 27 |
| Reported nine fortnights | unspecified | 1,214 | 860 | — |
| Independent fixed 160-minute delay | 8,311 | 1,203.15 | 842.42 | 761 / 3,016 |
| Publication-time sensitivity | 8,235 | 1,121.25 | 795.29 | 790 / 2,878 |

December maxima matched exactly at 3,848 and 2,349 MW. On 22 December at 11:10 UTC the estimates were 0 and 1,499 against 3,848 MW. On 29 December at 12:50 they were 2,757 and 3,104 against 2,244 MW. The latter worsened by 347 MW.

**15 February 2026 at 10:15 UTC** illustrates the risk. Yesterday's corresponding value was 7,907 MW. The reference was 764 MW. Under fixed delay, main returned 0 and the candidate 7,675, an absolute error of **6,911 MW**. At 10:45 the estimates were 189 and 6,677 against 886 MW. With publication timestamps the 10:15 candidate estimate was 4,419 MW, still 3,655 MW high. [Source periods](https://data.elexon.co.uk/bmrs/api/v1/generation/actual/per-type/wind-and-solar?from=2026-02-14T00%3A00Z&to=2026-02-16T00%3A00Z&format=json)

Retain the estimator. Explain that errors can reach several GW, affecting totals, shares, leading source, carbon and Journey answers. The broader fixed-delay sample did not confirm unchanged June or worse January. January deteriorated from 502 to 574 MW under publication-time filtering.

## P1 · Journey colour key

[hasLight](https://github.com/adnanr34/gb-power-map/blob/e147b6e/src/parts/tour.js#L123-L124) correctly shares the active, above-20-MW selection with [streams](https://github.com/adnanr34/gb-power-map/blob/e147b6e/src/parts/tour.js#L406-L412) and groups both wind types. But vFlow requires at least 1% of the mix and tMix excludes batteries. With 29,900 MW gas, 100 MW biomass and 90 MW battery discharge, all three qualify for streams and only Gas appears in the key. This tested eligibility and key HTML. Particle rounding and [2D sampling](https://github.com/adnanr34/gb-power-map/blob/e147b6e/src/parts/lite.js#L66-L68) can remove small contributions. Match the key to represented colours and retest small sources, imports, storage and narrow layouts.

## P2 · South Humber Bank

**Probable successor, formal replacement unconfirmed.** The [register](https://data.elexon.co.uk/bmrs/api/v1/reference/bmunits/all) lists both IDs with EPUKI, 821.4 MW generation and −10 MW demand capacity. T_SHBA-3 lacked an EIC. [Notifications](https://data.elexon.co.uk/bmrs/api/v1/datasets/PN/stream?from=2026-11-23T00%3A00Z&to=2026-11-28T00%3A00Z&bmUnit=T_SHBA-1&bmUnit=T_SHBA-2&bmUnit=T_SHBA-3) overlap for 35½ hours. T_SHBA-3 starts 24 November 00:00 UTC. T_SHBA-1 ends 25 November 11:30. Across the retrieved late-October to December records both declared only zero levels (1,320 and 1,729 distinct segments respectively). T_SHBA-2 continued independently (4,172 segments, maximum absolute level 551 MW). No formal succession notice or metered equivalence was established. Use -3 provisionally, avoid double counting and preserve the transition for future historical mapping.

## Earlier review disposition

| Earlier item | Result for e147b6e |
|---|---|
| P0 failed instructions | Partial. Single failed batch improved. Both coverage defects above remain. |
| P0 provenance | Core fix in textview.js. Declared plans adjusted by instructions are explained. Prefer counts out of reporting units and explicit charging/discharging for signed batteries. |
| P1 replay endpoint | Archived Keadby 790 MW retains 10:45 at 11:10. Supplying the verified final 672 MW endpoint gives 672 at 11:10 and 696 at 11:05 marked filled. No new production snapshot generated. Test nearest-sample handling when either neighbour is missing. |
| P1 station time | figAt uses unitsAt for station declarations. Archived 677 MW at 11:19:10 remains distinct from national 11:10. |
| P1 exit | Source restores settings on ordinary X and Escape. Deliberate onward actions retain their own setup. Full state combinations untested. |
| P1 national shares | Scene 3 showed “Wind: 51% of Britain’s power”. Scene 2 explains the shared grid. |
| P1 France | icN counts codes for IFA, IFA2 and ElecLink across grouped objects. |
| P1 resize | Chromium 2D reduced motion, example street, gas guess. Zero internal overflow at 390×844 → 320×640 → 844×390 → 390×844. Next opened scene 3. |
| P1 saved time | At 12:08 the 11:10 observation showed its time. The following body still said “Gas is making 9%”. Use historical tense throughout. Retest 5, 19, 20, 59, 60 and 90 minutes, embedded data and recovery. |

JavaScript's combined acceptance time and number key differs from Python's tuple. No actual misordering was established. Leading missing fuel values may inherit the first later value. Retain pin help, focus, example-station explanation, dependency resilience and non-colour cues on the backlog.

**Hold this revision pending coverage and solar corrections, aligned key, corrected evidence and independent retest.**
