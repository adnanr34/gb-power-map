# Engineering handover · v1.0 electricity review

30 December 2026 · [Independent report](README.md) · [Reproduction and observations](EVIDENCE.md)

The two-hour lookup works. Keep it. Please address these findings against the current candidate. The original browser observations used v0.20.1 and limited checks on fc81bbe4. At [7ef9e68e](https://github.com/adnanr34/gb-power-map/commit/7ef9e68efe559ae1ca70902ee9254f8ff7dc3d4d) the live request still converts a failed BOALF batch to an empty list. The replay, text view, exploration and tour JS files match the earlier candidate. Recheck the latest head before work.

## P0 · Correct before publication

1. **BOALF failure can report false shutdowns.** In src/parts/live.js fetchUnits and replay.js fetchHist, distinguish a failed request from a valid empty response. A 503 on the batch containing T_PEMB-11 discarded every instruction batch. Keadby 677, Coryton 460 and Shoreham 220 MW all became zero. National gas stayed at 3.1 GW. Keep national figures available. Mark affected stations unavailable or explicitly degraded, retain genuine timestamps and suppress unsupported shutdown claims. Align tools/snapshot.py behaviour. Extend src/tests/orders.js to cover one failed batch, all failed, valid empty, delayed completion and recovery in live and replay.
2. **Unit declarations labelled measured.** In src/parts/textview.js TV_SRC and explanatory text, align with explore.js, live.js and src/template.html. Show declared output adjusted by instructions, estimated output and missing coverage distinctly. T_SHBA-1 is absent, so the South Humber group has five of six reporting. An absent reading cannot establish a shutdown. Check text tables, accessible names, cards, signed storage, replay and Journey. Check tour.js tEst, which depends on source wording.

## P1 · Resolve or record the owner's decision

1. **Saved replay endpoint.** tools/snapshot.py history and replay.js frameAt hold the 10:45 station sample at 11:10. Keadby shows 790 MW instead of the reconstructed 672. Include a final correctly timed sample or disclose sample age. Label interpolated values. Verify both ends, ramps and gaps.
2. **Station time.** explore.js readingTime/siteSummary uses national 11:10 for 677 MW at 11:19:10. Use unitsAt for unit-derived figures. Check national and station timestamps independently.
3. **Exit behaviour.** In tour.js tourEnd/tourLive, ordinary X on chapter 10 resets the visitor's scenario, weather, time and filters. Compare Windy winter night → Journey → guide → chapter 10 → X with an early exit. Preserve settings on dismissal or document an explicit exception. Test Escape, replay and intentional Live actions separately.
4. **National shares.** In tour.js scene 3, use “Wind supplied 56% of Great Britain's electricity” with the appropriate tense. Make the household analogy clear on the main path.
5. **France.** Scene 5 counts two map objects for IFA, IFA2 and ElecLink. Omit the count or count underlying interconnectors. Preserve summed MW and approved grouping.
6. **Resize.** Retest scene 2 in 2D with reduced motion, example street, gas guess and the archived snapshot. Resize 390×844 → 320×640. Earlier candidate showed 13 px internal scroll versus zero on cold 320. Verify the newer CSS, rotation and next action before treating this as open on the final build.
7. **Recent saved observations.** A saved mix roughly 58 minutes old still yielded “right now” in the Journey. Use its observation time. The later one-hour card refresh fix addresses a different case. Test 5, 19, 20, 59, 60 and 90 minutes, embedded data and late recovery.

Keep the recorded rendering exceptions and phone results visible. Requalify the exact final revision after changes under existing A–C requirements. No new feature programme or recruitment requirement follows from this review.
