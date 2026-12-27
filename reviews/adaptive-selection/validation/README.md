# Adaptive Selection 01 · Hold for isolated refinement

Pass two opened six more intended cards across the two automated sets. **No human accuracy estimate exists.** For v0.20.0 and v1.0, keep the design isolated and resolve obscured targets, hover disagreement and fallback crowding before asking people to validate it. This review authorises no implementation.

[Plan](PLAN.md) · [Matched evidence](PAIRS.md) · [Attempts](attempts.csv) · [Findings](FINDINGS.md) · [Method](METHOD.md) · [Physical study](PHYSICAL.md) · [Handover](HANDOVER.md) · [Manifest](SHA256SUMS)

## All automated starts

| Emulation | Clean rc.4 | Pass two | Change | Wrong cards A/B | No card A/B |
|---|---|---|---|---|---|
| 390×844 touch | 7/14 (50.0%) | 9/14 (64.3%) | +2 | 4/2 | 3/3 |
| 1280×800 mouse | 7/14 (50.0%) | 11/14 (78.6%) | +4 | 5/2 | 2/1 |

No recovery after first card, so eventual counts equal first-card counts. No 30s timeouts. Uskmouth required one extra chooser action on B per platform. Only the actual visible card counted. The script used the first row without name matching. All 28 pairs matched on recorded camera, layers, replay, scenario and point.

For scale only, Wilson 95% reference ranges are 26.8–73.2% for 7/14, 38.8–83.7% for 9/14 and 52.4–92.4% for 11/14. Fixed tasks in one browser violate independent random sampling. These ranges cannot quantify uncertainty about people. Physical phone and desktop each have zero starts on both builds. Neither has an estimable success rate or interval.

Pass two corrected Glasgow and Leeds on mobile. Five failures persisted on both builds. Blackhillock and Wessex were outside the phone viewport. These are setup failures retained in the denominator. Manchester intercepted both line taps. The tip covered Cardiff on both platforms. On desktop Wessex opened Southampton and the close line opened Manchester. The candidate also corrected Thurrock and the overview line on desktop. No correct baseline task became incorrect. All remaining B failures were off-screen or intercepted. Human navigation, choice and recovery could change these results substantially.

## Historical evidence

The [separate original named replay](named.txt) reproduced 9/10 phone and 10/10 desktop at 1366×850 with known-answer selection. One phone point was skipped as covered and counts as unsuccessful. No point-in-chooser scores are credited. The [old study](../pass-2/README.md) behind 75.6% and 86.5% remains unreproducible. The roadmap's 63% is separate. No comparisons to those percentages.

The owner approved this validation and storing records only on docs/review-evidence. The next decision is whether to authorise a new isolated pass. No production integration, PR, merge or publication.
