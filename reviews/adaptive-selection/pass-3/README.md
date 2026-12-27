# Adaptive Selection · pass three

**Keep this work isolated for v0.20.0 and v1.0.** The fresh scripted picks were accurate, but the scored version made some groups much worse. The separate corrected version reduced that crowding at the cost of a long keyboard sequence. Review that trade-off before physical testing. No integration or publication decision has been made.

[Plan](PLAN.md) · [Matched screenshots and states](PAIRS.md) · [Attempt log](attempts.csv) · [Reproduction](METHOD.md) · [Handover](HANDOVER.md) · [Checksums](SHA256SUMS)

## Fresh automated results

| Platform | Clean rc.4 | Frozen pass three | Change | Extra chooser actions A / B |
|---|---|---|---|---|
| 390×844 touch | 7/14 (50%) | 14/14 (100%) | +7 | 0 / 4 |
| 1280×800 mouse | 6/14 (42.9%) | 14/14 (100%) | +8 | 0 / 3 |

On mobile, A opened seven wrong cards. On desktop A opened seven wrong cards and no card for Sheffield. B opened no wrong cards. All starts count, no timeouts. Eventual counts equal first-card counts because the runner stopped at the first card. The test picked the first visible row without supplying the name. Proximity, not discovery, was tested with known anchor coordinates. The new cases differ from pass two, so do not infer a percentage improvement over that pass.

Illustrative 95% Wilson ranges are 26.8–73.2% for 7/14, 21.4–67.4% for 6/14 and 78.5–100% for 14/14. These fixed cases are not a random sample. There are zero physical human starts on each build and platform. Human accuracy and uncertainty are unknown. The 90% goal remains unverified.

## Two distinct artifacts

1. **Scored build** [pass-3.patch](pass-3.patch). Shared point ranking, city label choices, hover cue, closed-site ordering, control and label avoidance, five choices per page. The [stress log](stress.txt) exposed a severe side effect of attaching obscured objects to distant groups. At 320px the largest overview group grew from 20 to 92. The last-member keyboard script exhausted its key loop and opened Shoreham instead of Aberthaw B. Landscape reached 102. Do not advance this build.
2. **Review candidate** [refinement/standalone.patch](refinement/standalone.patch). Independent full diff against rc.4. Apply this alone. Groups now hold at most six objects, with individual arrow stops for unmarked objects. Nearby lists can still combine multiple neighbours. This is a correction informed by stress results. It has **no independent fresh score**. The [replay](refinement/repeat.txt) uses exposed tasks. Its 3D result images test card UI with scene painting disabled. Use the normal stress captures below for visual review.

## What changed on screen

| View | Pass two | Frozen pass three | Corrected |
|---|---|---|---|
| 320px 2D | [Before](../validation/stress-320-B-112.jpg) | [92 in one group](stress-320-B-112.jpg) | [After](refinement/stress-320-B-112.jpg) |
| Landscape 2D | [Before](../validation/stress-844-B-112.jpg) | [Before cap](stress-844-B-112.jpg) | [After](refinement/stress-844-B-112.jpg) |
| 320px 3D | [Before](../validation/narrow-320-B.jpg) | [Before cap](narrow-320-B.jpg) | [After](refinement/narrow-320-B.jpg) |
| Landscape 3D | [Before](../validation/narrow-844-B.jpg) | [Before cap](narrow-844-B.jpg) | [After](refinement/narrow-844-B.jpg) |

- **Coverage and hover.** [Regression log](refinement/regress.txt) shows the line and Preston both available at the historic covered point. The line card opened. The original panel state remains unknown. Previously blocked Manchester and Southampton cases also opened the intended cards when the named row was chosen. Four of five desktop probes showed the intended name in the new cue. The Deeside cue was absent once despite the correct internal hover object. Internal hover can remain stale over city labels. Do not claim perfect prediction.
- **Space.** [2D checks](refinement/stress.txt) flagged no label-label, label-pin or label-centre control collisions in 12 sampled layouts. This comes partly from showing fewer labels. The landscape overview retained only one measured label versus six in pass two. The tip still occupies map space. [3D stress](refinement/narrow.txt) found no sampled marker centres under controls or intersections with recorded label rectangles.
- **Priority.** At three points between closed and working sites the active neighbour ranked above the closed one. [Observation](refinement/priority.txt) · [Ferrybridge](refinement/priority-Ferrybridge.jpg). No claim about all sites. At 320px the overview kept 28 zero-output anchors and a 15.5px target size for 4 MW at Connah’s Quay. Individual icons can still be grouped. Settings, pin storage off/on, zoom and pan were exercised.
- **Keyboard.** First, middle and last group cards opened at both tested widths. Tab from the canvas, arrows, Space, Enter, Next and Escape worked. Cancelling returned focus to the pin. Card exit did not demonstrate exact pin restoration. [Individual stop check](refinement/overflow.txt) found 148 extra keyboard stops at 320px. Forward traversal to the last took 157 right arrows, though left wraps to the end. The middle took 84. Provide faster keyboard access before advancing. No screen reader or physical keyboard trial.

## Decision

Recommend a focused keyboard and orientation review of the correction before physical trials. Preserve complete target access while shortening navigation and retaining useful geographic names. Neither prototype is signed off for integration. The [historical study gap](../pass-2/README.md) remains. Do not compare these counts with 63%, 75.6%, 86.5% or the scripted named replay.

## Follow-up verification

The correction replay opened all 28 previously exposed targets, with four extra actions per platform. No new score is claimed. [Rendered recheck](refinement/visible.txt) with a settled frame and a second mouse movement showed the [Deeside cue](refinement/cue.jpg) and opened the matching card. Keep the earlier missing cue visible as a timing risk. On mobile see the [Preston chooser](refinement/visible-list-390.jpg) and [line card](refinement/visible-card-390.jpg). The first row was used in this recheck.

Branch check found main and live matching rc.5 at 39a2c46. GitHub's open records endpoint returned issues 2, 3, 4 and 6, no open PRs. No production files changed on the evidence branch.
