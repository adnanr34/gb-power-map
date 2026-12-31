# Independent electricity recheck · 31 December 2026

**HOLD 7f2f3ad.** The original false shutdowns at mapped stations are fixed in the tested cases. Solar can still appear as zero when the latest row is blank, and a midday solar reading can be shown at midnight in replay. These failures change what visitors learn from the map. They are separate from the acknowledged uncertainty of estimating solar output.

[Exact application](https://github.com/adnanr34/gb-power-map/commit/7f2f3ad4c9bf670c43e8678eede307b2ea1bc43c) · [Comparison](https://github.com/adnanr34/gb-power-map/compare/e147b6e8a390bb9dbb9b61d86906c1d16411c62e...7f2f3ad4c9bf670c43e8678eede307b2ea1bc43c) · [Earlier review](../e147b6e/README.md) · [Claude's answers](https://github.com/adnanr34/gb-power-map/blob/08a4a88/REVIEW.md#second-electricity-review-of-e147b6e) · [Plan](PLAN.md) · [Reproduction and logs](EVIDENCE.md) · [Handover](HANDOVER.md) · [Checksums](SHA256SUMS)

The unchanged candidate HTML matched `dff622f8a82dacdd05dff3832426c563d5830d11511df67dab02bc0fe63a9dc4`. I tested it in Chromium using the built-in 2D map. With real Elexon access it showed 47% wind and 34.1 GW demand at 12:10 UK, East Anglia solar at 414 MW estimated and 411 MW in the 12:05 replay. The Journey identified wind and showed the source key. Outages below are controlled tests, not claims that Elexon actually sent those responses during this visit.

## 1. Mapped station reporting · passed the outage matrix

The same omitted-unit responses that produced “Not running” for Coryton in e147b6e now give “No figure just now” on the live and replay cards. South Humber with five of six units reporting zero gives “No output reported”. All six reporting zero still permits “Not running”. The Journey excluded the two incompletely reported gas sites from its resting count, leaving 20 instead of 22.

I checked the card and Journey predicates across all 76 mapped entries in the 115-site test set. No incomplete site returned a shutdown or resting claim in the candidate matrix. Cases included successful omissions, zero declarations, valid empty instructions, separately refusing PN and BOALF for one batch or all, and zero national gas. All batches failing with national gas zero left Coryton without a figure and no resting gas count. Positive estimates can still be shown. The solar sites are regional estimates and have a separate problem below.

## 2. Snapshot and page · partial failures fixed, coverage detail limited

Running the existing snapshot script with one persistent failure previously lost the entire set. Now 285 of the 355 requested IDs were retained and the exact other 70 listed in both `unitsOff` and `hist.u.off`. All 49 simulated history rows retained the successful IDs. Both PN and BOALF failures passed. The earlier 280/350 example is not the size of this complete synthetic input.

With the resulting snapshot served to the candidate, Coryton showed 333 MW estimated both on the saved card and in saved replay. Removing only the failure markers in the isolated calculation changed both results to zero, confirming that the page consumes them.

**Limit.** The lists identify failed batches only. A successful response omitting two IDs leaves both lists empty, with 353 values. Complete request failure produces null units, an empty live failure list and null history units. The page handles those cases safely for shutdown wording, but the lists are not an inventory of every unavailable unit. The scheduled job has not been changed or run by this review.

## 3. Solar · release hold

**A. A null quantity overrides a good reading.** On 31 December at noon UTC, return a healthy national feed and two Solar rows starting at 11:15 and 11:45, with quantities 1,400 and null. Search East Anglia solar, then open the 11:55 replay and Journey → Meet the sources → Solar. The live station said “Not running right now”, replay showed 214 MW estimated and the live Journey showed 0% with eight sites resting. The [live reader](https://github.com/adnanr34/gb-power-map/blob/7f2f3ad/src/parts/live.js#L11-L19) converts the latest null to zero. The history reader skips it. The later false zero wins over the valid series.

**B. A future observation is carried backwards into the night.** Return just one solar period starting 11:45 UTC with 1,700 MW and a full day of national history. Scrub to 00:05 that morning and open East Anglia solar. The browser showed 250 MW estimated, identical to noon. A separate calculation returned 1,700 MW nationally at midnight. The same problem occurs before the first point of a short multi-row series. [sunAt and frameAt](https://github.com/adnanr34/gb-power-map/blob/7f2f3ad/src/parts/replay.js#L12-L21) accept later data before checking darkness. After the 07:10 test initially showed zero, restoring only late-morning rows also produced 206 MW at that unchanged pre-dawn time.

**C. Missing daylight is still displayed as 0% in the Journey.** Refuse wind-and-solar and the saved file at noon. The station correctly says “No figure just now”. Choose Solar in chapter 3. The heading confirms no figure, while the source selector on the same card says “Solar 0%”. [The selector](https://github.com/adnanr34/gb-power-map/blob/7f2f3ad/src/parts/tour.js#L169) formats every missing share as a percentage.

**D. Newest usable data is not guaranteed across requests.** In the isolated reader, cache 1,800 MW at noon and then return only 700 MW at the 11:00 midpoint. Both fetch paths estimated 799 MW at noon despite the newer cached observation. Refuse the direct request and provide a saved file containing a valid top-level observation but no history rows. Both paths return no figure. A 29-hour-old saved series gave no figure live but zero in daylight replay. The [replay conversion](https://github.com/adnanr34/gb-power-map/blob/7f2f3ad/src/parts/replay.js#L44-L60) bypasses the live age guard. See [controlled results](paths.log).

**Confirmed improvements.** Removing the top-level solar fields from the 22 December 11:10 archive now preserves 1,499 MW instead of dropping to zero. A newer saved history was used when the direct request failed. Without readings the map distinguishes daytime absence from night zero. On the same open daylight page, restoring the feed and pressing Refresh data changed East Anglia from no figure to 250 MW and the Journey to 9% solar. Keep these improvements.

## 4. Accuracy notes · numerical findings reproduced

The [source notes](https://github.com/adnanr34/gb-power-map/blob/08a4a88/DATA_SOURCES.md#L30-L39) correctly report the earlier independent comparisons. I repeated the calculations against this candidate.

| Sample | Earlier published method | Candidate |
|---|---:|---:|
| 32 December daylight copies, mean absolute error | 891.06 MW | 436.58 MW |
| 8,311 daylight half-hours, fixed lag | 1,203.15 MW | 842.42 MW |
| January by publication time | 501.93 MW | 573.53 MW |

Fixed delay improved 3,016 periods and worsened 761. On 15 February at 10:15 UTC I reproduced 7,675 MW estimated versus 764 MW observed, an error of 6,911 MW. The subsequent 10:45 and 12:15 pairs also agree. The warning about several gigawatts is justified. One upstream file had changed bytes. The replacement and excluded run are recorded separately. The original nine fortnight selections were not reconstructed. The operational promises about newest readings, stale replay and missing daylight need qualification until section 3 passes.

## 5. Journey colour key · passed assignment checks

With gas 29,900 MW, biomass 100 and battery discharge 90, the key named all three. The actual stream allocation produced 1,987, 7 and 6 lights, including 398, 1 and 1 in the every-fifth sample used for 2D. Small imports, combined wind, threshold exclusion, exports and charging also behaved correctly in the tested sets. The live browser key included batteries and imports. This verifies assigned colours and sampling, not physical perception or 3D pixel visibility.

## 6. Age and darkness · main wording fixed, one exception

At 19 minutes 59.94 seconds the helper returned “right now”. At exactly 20 minutes it returned “at 11:40”. With the browser at noon, the 07:10 Journey correctly said “It was dark”, as did 00:05 replay. The 11:40 daytime observation did not. The main guess, mix and resting text used past tense in the older cases.

**Remaining wording.** At noon set the national reading to 11:40. Go to Meet the sources → How much power is that altogether? The first sentence says Britain “was using” power. The next says “The busiest station on this map is …, making …”. This also occurred at 00:05 replay. The [optional answer](https://github.com/adnanr34/gb-power-map/blob/7f2f3ad/src/parts/tour.js#L220) uses a fixed present tense. In the synthetic all-zero declarations case it also named a busiest station making 0.0 GW. Avoid naming a leader when no eligible station has positive output. I did not test every optional answer or the exact repaint delay on an unattended page.

## 7. South Humber · confirmed wording

The later [data record](https://github.com/adnanr34/gb-power-map/blob/08a4a88/DATA_SOURCES.md#L39) describes T_SHBA-3 as the **probable** successor to T_SHBA-1 and retains both dates of overlap and the absence of formal confirmation. The map uses T_SHBA-3. The record's opening sentence is more definite than the evidence, so the qualification should lead. This review does not establish a formal rename.

## Decision

Retain the estimator and station safeguards. Recheck nulls, time coverage, cache precedence, overnight replay, missing shares and the optional historical answer on the next exact revision. No new feature is needed. This is a focused electricity review only.

**HOLD**

