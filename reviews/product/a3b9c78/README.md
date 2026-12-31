# Independent electricity recheck · 31 December 2026

**HOLD a3b9c780d8e8ad47f98cbd36dc348b91bcd93817.** Both previous blockers passed their original examples. I would keep the candidate private for two remaining problems. A blank national refresh can change the answer to the kettle question. A wind correction arriving through replay can leave the live map using the superseded split.

[Exact application](https://github.com/adnanr34/gb-power-map/commit/a3b9c780d8e8ad47f98cbd36dc348b91bcd93817) · [Previous report](https://github.com/adnanr34/gb-power-map/blob/03a6a92/reviews/product/c64fe42/README.md) · [Fourth review answers](https://github.com/adnanr34/gb-power-map/blob/381cc82/REVIEW.md#fourth-electricity-review-of-c64fe42) · [Plan](PLAN.md) · [How to repeat](EVIDENCE.md) · [Handover](HANDOVER.md) · [Checksums](SHA256SUMS)

The SHA-256 of index.html was **d7550de7ceb23a667e0e07a607566454766c4b8c9e72af1e660ddd9a49a1f0e5**. The two later commits through 381cc82 changed records only. I used the exact HTML in Chromium's 2D mode, isolated its calculation functions and ran the existing snapshot script against controlled responses.

**What happened on actual feeds.** [Chromium](browser.log) showed 47% wind, 37.3 GW demand at 17:05 UK, Coryton at 460 MW declared and zero solar after dark. The 17:00 replay and Journey were consistent with those observations. A separate [national request](upstream.log) contained 4,120 values at 206 times and no null generation. I did not see either blocker happen on the public feed during this check. The following faults use deliberately constructed inputs.

## Release-blocking 1 · Blank national data can erase a known figure

**Synthetic, observed in Chromium.** [Browser evidence](short.log) · [Reader tests](rules.log) · [Snapshot tests](levels.log)

1. At 11:55 supply gas (CCGT) 11,000 MW, wind 7,000, nuclear 4,000 and the normal two-row solar fixture. Refuse unit requests. Start the Journey and guess wind. Gas wins at 47% and demand is 23.7 GW.
2. Refresh at noon. Return just the new national interval with gas null, wind and nuclear unchanged. Retain 11:55 in history. Open Meet the sources → Gas.
3. **Gas falls to 0%, demand falls to 12.7 GW and wind wins at 55%.** Replay one step back shows gas at 47%. The previous valid figure was on the page. Only the response was short.

[fetchLive](https://github.com/adnanr34/gb-power-map/blob/a3b9c78/src/parts/live.js#L10-L16) searches the current response for the previous value. When that response contains none, the old fuel object is replaced and dispatch treats the absent key as zero. An ordinary multi-interval answer does pass.

**Other ways to reproduce the same national inconsistency, all synthetic.** Supply 4,200 MW at 11:55 followed by 6,000 and a blank for the same noon interval, with wind available throughout. Live and the snapshot top level keep 6,000. Both histories give 4,200. Reverse the last two rows and browser history gives 6,000. With a leading blank and only a later 6,000, [history](https://github.com/adnanr34/gb-power-map/blob/a3b9c78/src/parts/replay.js#L42-L47) instead extends 6,000 backwards. [Snapshot history](https://github.com/adnanr34/gb-power-map/blob/a3b9c78/tools/snapshot.py#L84-L95) has the same fill rule.

**Acceptance** — A blank must not overwrite a usable same-interval value. Otherwise use the latest valid earlier value, including one already loaded for a short refresh. When none exists, distinguish unknown from zero. Test both orders and the start of history. Keep an explicit numeric zero.

## Release-blocking 2 · A correction delivered by replay leaves live wind behind

**Synthetic, reproduced with the candidate’s readers and station calculations.** [Wind allocation](late.log) · [Same-time comparison](rules.log)

1. Fix national wind at 8,000 MW. Refuse unit batches to expose estimated allocation. At noon load the 10:15 period with offshore/onshore 500/7,500 MW, published at 11:00.
2. Request history with a correction for that period published at 11:55, now 7,500/500. Compare the noon replay frame with live at that same instant before another live poll.
3. The store and replay have the correction. Live still dispatches 500/7,500. Summing estimated offshore sites gives **774 MW live versus 7,681 MW in replay**. The GB wind total stays 8,000. A separate test with two valid solar revisions showed solar updated in both views.

The later publication wins in the store. [Live dispatch](https://github.com/adnanr34/gb-power-map/blob/a3b9c78/src/parts/live.js#L41-L48) still reads the wind split copied into the live object. [Replay](https://github.com/adnanr34/gb-power-map/blob/a3b9c78/src/parts/replay.js#L65-L77) reads the store. This affects estimated station output. It does not show a change in the national wind share. The extreme split and full station outage are stress inputs. The same-time reader discrepancy also occurs with unit requests succeeding.

**Acceptance** — With a correction arriving first through either reader, recompute both views from the winning observations at the displayed time. Confirm matching estimated allocation on return to live without another poll.

## Minor findings

- **Saved wind without history lacks a usable time. Synthetic.** Load saved national figures with top-level onshore/offshore 7,500/500 and no history. Then return fresh national figures with wind-and-solar refused. Both split inputs disappear. Conversely, give the saved object those same top-level values and only 29-hour-old history. The timed store rejects them, but [applyLive](https://github.com/adnanr34/gb-power-map/blob/a3b9c78/src/parts/live.js#L106) falls back to the untimed values. [Results](late.log). The synthetic stale object is outside the normal eight-hour snapshot query. Preserve interval and publication times for single wind readings if they are to be reused. The requested direct-to-saved case passed.
- **Equal publication times across responses. Synthetic.** Deliver 700 then 9,000 MW separately for the same solar period with identical publication time. Reverse the calls. [wsMerge](https://github.com/adnanr34/gb-power-map/blob/a3b9c78/src/parts/replay.js#L28-L31) keeps whichever arrived last, unlike the larger-value tie rule within one answer. [Results](rules.log). Use a consistent tie rule. [No such conflict](stress.log) appeared in the archive.
- **Short chart gaps remain unlabelled. Synthetic.** Give a daylight chart 16 five-minute steps with the first 11 missing, then try 12. [sunMiss](first.log) starts warning at 12. The whole-day and hour-long warnings work. A shorter gap still has zero height without a warning. This follows the documented threshold and is a minor communication limitation.

## What passed again

| Check | Independent result |
|---|---|
| March revisions | [Actual rows](periods.log) for 17 March 11:30, evaluated at 13:00 in both orders, gave 10,722 MW estimated solar and 9,848.783/8,849.988 MW offshore/onshore in both readers. [Snapshot](saved.log) kept the actual solar reading of 10,774 MW and the same wind pair. The estimate and the observation serve different purposes. |
| Two valid revisions and blanks | [Reader matrix](first.log) and [snapshot](saved.log) ignored trailing nulls, empty strings and spaces. [Chromium with March values](revision.log) and [two post-close publications](both.log) used a December test clock and controlled national totals. Solar won at 37% in live and replay Journeys. The national wind share was 32%. The wind split itself was checked numerically. [5,000 shuffled batches](stress.log) had no single-response order changes or mismatches against an independent selector. |
| Short solar answer | [180, 240 and 241 minutes](first.log) all used the newer saved single of 1,700 MW. Noon estimates were 2,257 MW live and replay, or 1,240 with yesterday’s additional 50 MW point. |
| Switch to saved national data | [Controlled applyLive](first.log) retained the 10:45 solar observation and wind inputs 1,601/1,602. The noon estimate stayed 1,952 MW against a same-time control. |
| Four previous minor issues | Blanks passed. [Dial and 20 optional answers](answers.log) changed from “Live from Elexon” at 19:59 to “From Elexon at” and “was” at 20 minutes. The idle leader disappeared. [Older Journey](time.log) said “for that time”. Chapter 5 and the Northern Ireland ending use past forms in source. [Both day charts](chart.log) disclosed total solar absence. Partial coverage caveat above. |
| Replay isolation | [1,000 frame reads](rules.log) produced a 1,100 MW interpolation between 500 and 1,700 without adding any reading or changing the stored arrays. The two-hour join worked and later changes beyond that gap had no effect. |
| National and unit blanks | When 4,200 preceded a blank in one answer, [live and replay](rules.log) and [snapshot](levels.log) retained 4,200. A blank Coryton unit endpoint removed the unit and marked it unavailable. Numeric zero remained valid. A station may still show a separately estimated amount. |
| Station status and saved figures | [Matrix](probe.log) covered 76 mapped entries among 115 sites. No incomplete station was falsely called stopped or resting under omissions, failed PN or BOALF batches, all failures and zero gas. [Snapshot](fixture.log) retained 285 of 355 IDs and named the other 70 in both lists across 49 rows. Successful omissions and total failure remain distinct. [Saved Coryton](browser.log) showed 333 MW estimated live and replay. [22 December](archive.log) retained 1,499 MW without its single. |
| Midnight, expiry and key | [Browser](browser.log) showed East Anglia at 250 MW by day and stopped at 00:05. [Calculations](probe.log) gave no daylight figure at 28 or 29 hours, with 27 still usable. Key entries matched particle assignments in all three fixtures, including small contributions, imports, exports and charging. |

## Early publications and solar accuracy

**I agree with excluding premature readings.** The [archive count](count.log) is **1,427 distinct half-hours**, 601 in March and 826 in April. All three series share those intervals. All had later usable publications. Offshore wind averaged **9.85 MW early versus 6,145.40 MW later**. Onshore averaged 46.77 versus 4,837.54 MW. Some solar values were unchanged. Early publication is a poor basis for treating the full interval as measured. The [boundary test](rules.log) rejected a reading 60 ms before closing and accepted one exactly at close.

I counted 2,926 of the 2,928 possible March–April UTC starts. A fresh [Elexon query](upstream.log) also omitted 3 April 06:30 and 07:00. No early entries occurred outside those months in the available sample. I cannot certify intervals absent from the feed.

On [1,325 paired daylight half-hours](early.log) across the 51 affected UTC dates, excluding early readings reduced mean absolute solar error from **1,314.42 to 1,078.46 MW**. It helped 766 and worsened 430. This independently supports the direction of Claude’s 1,322 to 1,087 result. I did not reproduce those exact averages.

[Normal-data regression](panels.log) found no numeric changes against c64fe42 in 50 snapshots, 8,311 fixed-lag daylight cases or 8,235 publication-time cases. The 32 daylight snapshots still averaged 436.58 MW error. Excluding unavailable values gave 843.30 MW over 8,295 and 796.14 MW over 8,212 respectively. The previous large February miss remains. These are accuracy checks on selected data, separate from the request-order tests.

**Limits.** The live service was sampled once in the browser. Outages, revisions arriving on separate requests and blank national rows were controlled tests. The dial was evaluated at fixed ages without waiting through a real outage. No physical-device, screen-reader or 3D visibility claim is made. No change to the app, PR, merge, deployment or publication was made.

**HOLD**
