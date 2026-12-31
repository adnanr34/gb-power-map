# Final independent electricity acceptance · 31 December 2026

**CLEAR for e5ef97452f28d983cc367540eb28d361b94f2635.** Both previous release blockers passed. I recommend closing the electricity review and continuing final product qualification. The remaining discrepancies occur in controlled outage or malformed-data cases. I found no material visitor risk in the sampled service data. This is an electricity decision only.

[Exact app](https://github.com/adnanr34/gb-power-map/commit/e5ef97452f28d983cc367540eb28d361b94f2635) · [Fifth review answers](https://github.com/adnanr34/gb-power-map/blob/0190202/REVIEW.md#fifth-electricity-review-of-a3b9c78) · [Previous review at dd872cd](https://github.com/adnanr34/gb-power-map/blob/dd872cd/reviews/product/a3b9c78/README.md) · [Plan](PLAN.md) · [Reproduction and limits](EVIDENCE.md) · [Handover](HANDOVER.md) · [Checksums](SHA256SUMS)

I verified index.html **before testing**. SHA-256 was `fe23c75527c2d740c2f8f49aae31819ccaa9064dd6f89b385617bce59dead752`. Later commits through 01902021c5adf88853fce0e835adb1ef5aec4e3e change records only.

## What real visitors could encounter

**Actual public feeds.** In [Chromium](browser.log) the unchanged candidate showed 47% wind and 35.1 GW demand at 18:30 UK. The Journey identified wind. Coryton showed 460 MW declared and East Anglia solar was stopped after dark. Replay at 18:25 also showed 460 MW and nighttime solar. This is one observation of the candidate with public data.

**Independent sample.** I fetched the 6th and 21st of each month in 2026. The [national reader](real.log) matched **138,240 of 138,240** figures across 6,912 five-minute times and 20 sources. The [snapshot history](realpy.log) matched the same rows and its latest mix matched each day's last interval. I found no missing rows, absent generation fields, blanks, repeated source-times or incomplete intervals. The service can behave differently during outages. This sample cannot measure the probability of network failure or prove a zero annual failure rate.

**The 20-minute hold is reasonable.** I compared CCGT plus OCGT against its own earlier output within each sampled UTC day. This estimates what reusing a reading would cost during a gap. It does not describe actual error on days without gaps.

| Separation | Pairs | Mean absolute change | 95th percentile | Largest |
|---|---:|---:|---:|---:|
| 5 minutes | 6,888 | 84 MW | 285 MW | 2,185 MW |
| 20 minutes | 6,816 | 291 MW | 979 MW | 2,728 MW |
| 2 hours | 6,336 | 1,398 MW | 4,777 MW | 9,493 MW |

Twenty minutes covers four missed five-minute updates, with about one fifth of the average movement seen over two hours. Rapid changes can still alter a close source ranking. Keep the upper limit. At 20 minutes the original value still stands. At 25 minutes the display returns to the last complete moment. Repeated reads did not extend the hold. [Boundary evidence](cross.log). My sample supports the rationale independently of Claude's different figures and date selection.

## Previous blockers

### 1. National continuity — passed

**Controlled browser test with simulated unit failure.** Repeat [short.py](short.py) with the original 11:55 gas figure of 11,000 MW. At noon send only the latest interval, leave gas null and keep wind and nuclear unchanged. [Chromium results](short.log) show gas still winning, 47% then 46%, with demand 23.7 GW both times. The small share change accompanies the changing solar estimate. The previous candidate fell to 0% gas and 12.7 GW. Replay one step back still gives 47%.

**Reader and snapshot fixtures.** [Comparison](matrix.log) · [Python output](matrix-py.log)

- Null, empty, whitespace, an omitted row and a missing generation property on a short browser refresh all retained 11,000 MW. Explicit zero became zero. The Python missing-property exception is listed below.
- In a multi-interval response both readers and the saved file retained 4,200 MW with its original 11:55 time. The file kept the raw history gap. The page resolved it when displayed.
- A valid 6,000 plus a blank in either order gave 6,000. A later published 3,000 beat 6,000 in both orders. A publication tie selected 6,000. Separate national answers also selected the larger tied value.
- Three blank opening steps were removed. The first available figure at 10:15 was never copied backwards. An explicitly blank source with no valid observation produced no complete moment. The snapshot stopped without emitting a replacement. When a previously seen main source disappeared, the page fell back. A new reader that has never seen that source has a narrower rule, discussed below.
- At 20 minutes all four paths agreed on noon. At 25 they agreed on 11:55, when the held figure was exactly 20 minutes old. An internal gap also resolved to the same prior complete time in direct and saved replay. A smaller source missing entirely dropped out after the limit, while an unresolved explicit blank prevented advancing.

### 2. Wind corrections — passed

**Controlled computations using actual candidate functions.** [Wind matrix](wind.log). Start with an offshore/onshore split of 500/7,500 MW, then deliver 7,500/500 with a later publication for the same period. Alternate which reader receives the correction. Compare the original object and the second object immediately, without another network refresh.

Both now see 7,500/500. With all station requests refused, estimated offshore output moved from **774 to 7,681 MW in both views**. With 355 zero declarations or 353 after omissions the split still updated in both directions. The zero-declaration fixtures produced matching zero offshore site totals, as distinct from the estimated outage control. I did not independently observe an identical redraw sequence on a physical device.

## Three previous minor findings — passed

1. **Saved wind.** [Snapshot-to-page test](isolate.log) retained the interval start and publication times, then preserved 500/7,500 through a direct refresh without a split. [Untimed and expired readings](wind.log) were excluded.
2. **Separate answers with equal publication time.** The larger value won in either order for wind, solar and national gas. No conflicting equal-publication pairs appeared in the [wind and solar archive scan](stress.log).
3. **Short solar gaps.** A single missing daylight step now returns “some”. Full absence returns “all”. [Chromium](chart.log) showed “Solar (no figures)” on the Journey day and a corresponding replay warning. The one-step boundary was tested numerically, with both chart labels checked in source.

## Remaining findings — all minor

The first three are controlled reproductions. Each underlying malformed or missing national data condition occurred **zero times in the 24-day sample**. None was seen in the public-feed browser run.

| Finding | How to repeat and visitor impact | Recommendation |
|---|---|---|
| Journey day clock can be ahead of the figures | [Browser test](gap.log). End valid gas at 10:55, leave it blank until noon, and increase wind at 11:20. Scrub to 11:55. Replay correctly says 11:15. Journey chapter 6 displays and announces **11:55** alongside the 11:15 mix of 63% gas, 23% nuclear and 14% wind. The percentages agree. The time does not. | Use the resolved frame time in [dayClock](https://github.com/adnanr34/gb-power-map/blob/e5ef974/src/parts/tour.js#L556-L576) for visible and spoken text. |
| Import chart can draw an unknown cable as zero | [Chart functions](charts.log). Give INTFR 2,000 MW at 02:00, then five explicit blanks. At 02:25 the mix chart and replay use 02:20 and 2,000 MW. The separate [import series](https://github.com/adnanr34/gb-power-map/blob/e5ef974/src/parts/imex.js#L15-L17) drops to zero. A 1,000 MW correction restores agreement. A visitor could infer a temporary halt in imports. | Mark unavailable points or align with the resolved time. |
| A missing JSON property stops the snapshot | [Python test](matrix-py.log), absentField. Delete the generation key from one otherwise valid national row. The [Python reader](https://github.com/adnanr34/gb-power-map/blob/e5ef974/tools/snapshot.py#L17-L24) raises KeyError. The page can still use a prior value. The script emits no replacement so saved figures could age. Null, empty strings and omitted rows work. | Treat an absent key like an explicit blank. |

Two further boundary differences and one theoretical risk merit recording.

- **Minor · minimum history length.** Give the reader 11 complete steps after trimming. Direct history declines it, while the saved replay fallback accepts a nonempty trimmed history. At exactly 12 direct replay accepts it but Journey's day selector requires more than 12. [Matrix](matrix.log) and [day selector](https://github.com/adnanr34/gb-power-map/blob/e5ef974/src/parts/tour.js#L540-L556). A very short history may be available on one surface and an older day on another. All 24 sampled days were complete. No service outage rate was measured. Apply the same minimum to all three paths.
- **Minor · never-seen source.** In an empty isolated reader omit gas from every response. Wind and nuclear alone qualify because [natFull](https://github.com/adnanr34/gb-power-map/blob/e5ef974/src/parts/replay.js#L39-L47) requires main sources already seen. Python requires all three. This matches the stated page convention. The embedded snapshot normally establishes all three, so the isolated case does not establish a normal visitor failure. Zero sampled days lacked gas. Keep this assumption documented.
- **Minor · theoretical publication ambiguity.** [Controlled case](cross.log). Give the saved copy an older 6,500 MW value fetched at noon and a conflicting 5,200 MW direct correction published at 11:58 for the same 11:50 period. The saved fetch timestamp wins in either order. A correction published after noon wins. This requires the saved answer itself to have missed an already published revision. No national duplicates were found, and real cross-request frequency is unknown. Preserve original publication times if this occurs operationally.

## Regression evidence

- **Early publications and corrections.** [Archive](count.log) again contained 1,427 early intervals, all with later readings. [Boundary check](isolate.log) rejected a row 60 ms early and accepted one exactly at close. [March pair](periods.log) gave 10,722 MW solar in both orders and views. [5,000 synthetic batches](stress.log) had zero reverse-order differences and zero selection mismatches.
- **Solar fallback.** [180, 240 and 241 minutes](first.log) all used the newer saved single, giving 2,257 MW live and replay. Adding yesterday's observation gave 1,240 in both. Switching national source kept the 1,952 MW noon estimate and wind inputs. The [December archive](archive.log) retained 1,499 MW.
- **Time boundaries and isolation.** [Browser](browser.log) showed a 250 MW daytime regional estimate and real zero at 00:05 with “It was dark”. [Numeric checks](probe.log) accepted 27 hours, excluded 28 and 29. The [two-hour join and 1,000 replay reads](isolate.log) passed. Neither calculated wind or solar nor held national gas became a raw observation.
- **Stations.** [76 mapped entries among 115 sites](probe.log) had no incomplete shutdown or resting claims across omissions, PN and BOALF batch failures, total failure and zero gas. [Snapshot](fixture.log) retained 285 of 355 IDs with the other 70 listed in both failure lists and all 49 rows intact. Successful omissions and total outage retain the previous distinct behaviour.
- **Frequency and colours.** [Dial and 20 answer templates](answers.log) changed to historical wording at 20 minutes. [Particle assignments](probe.log) matched the key, including the small biomass and battery contributions at the 2D sampling stride. These are functional checks without a physical visibility or screen-reader claim.
- **Normal solar accuracy.** [Paired calculations](panels.log) matched a3b9c78 across 50 saved copies and both daylight panels. Mean absolute error remained 436.58 MW for 32 daylight copies, 843.30 for 8,295 available fixed-delay cases and 796.14 for 8,212 available publication-time cases. The latter two exclude 16 and 23 unavailable values. Large individual estimation errors remain possible.

No implementation, PR, merge, deployment or publication. The minor items can be tracked in routine maintenance. The evidence does not justify another general electricity review.

**CLEAR**
