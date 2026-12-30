# Product review and release evidence · 30 December 2026

[Live map](https://adnanr34.github.io/gb-power-map/) · [Release notes](https://github.com/adnanr34/gb-power-map/blob/fa2075b5485ff2164904fd6aafe6077a3cd059b4/CHANGELOG.md) · [Decisions](https://github.com/adnanr34/gb-power-map/blob/fa2075b5485ff2164904fd6aafe6077a3cd059b4/DECISIONS.md) · [Next work](https://github.com/adnanr34/gb-power-map/blob/fa2075b5485ff2164904fd6aafe6077a3cd059b4/ROADMAP.md)

## Published baseline

| Record | Verified reference |
| --- | --- |
| v0.20.0-rc.12 | [39261f30466f4dfa036d549722e2b0f5107cbf1d](https://github.com/adnanr34/gb-power-map/commit/39261f30466f4dfa036d549722e2b0f5107cbf1d) |
| v0.20.0 candidate | [3b28c4cc2a18a24536c07f4dbabfb870f557bac7](https://github.com/adnanr34/gb-power-map/commit/3b28c4cc2a18a24536c07f4dbabfb870f557bac7) on `claude/dreamy-shannon-sj9fui` |
| Published main | [fa2075b5485ff2164904fd6aafe6077a3cd059b4](https://github.com/adnanr34/gb-power-map/commit/fa2075b5485ff2164904fd6aafe6077a3cd059b4) via [PR 26](https://github.com/adnanr34/gb-power-map/pull/26) |
| Deployment | [Pages success](https://github.com/adnanr34/gb-power-map/actions/runs/52657852307), 01:51 UTC. No formal GitHub Release or tag found. |
| Live HTML SHA-256 | `97a0e79001dccdf7a13121cbf5958bdd9fd4017edafc09f031d4c9339a1c7a7b` |

The owner signed off and authorised publication. The review compared the homepage and cache-busted HTML with the merge. All three model binaries, three terrain assets and the thumbnail matched. The release was still live at the documentation check. Issues 2, 3, 4 and 6 remained open with no open PRs. See [handover](https://github.com/adnanr34/gb-power-map/blob/fa2075b5485ff2164904fd6aafe6077a3cd059b4/HANDOVER.md) for their dispositions. No later release branch was visible.

## What the evidence establishes

- **Release report.** The builder recorded a clean matching rebuild, A at 89/89, six full simulated B walkthroughs and C completed with no accessibility findings. PR 26 had no independent second reviewer. This documentation review ran no build or release suite.
- **Selection.** The recorded acceptance check covered 92 simulated taps and 109 clicks at opening. Of these, 61 and 52 respectively offered the place in a chooser. No wrong destinations were reported. Preserve the accepted 90% gate and distinguish target availability from first-card completion by people.
- **Owner phone.** Dragging reached 50 FPS with a 230 ms longest pause. Zooming to Drax reached 55 FPS with 150 ms. The release report did not identify this handset. Earlier Pixel 8 Pro readings belong to earlier builds. Second-phone and older-phone results remain unreported.
- **Test computer.** Opening geometry measured 1.62 million triangles, 3.21 million with shadows, and 280 ordinary draw calls. Close views measured up to 0.71 and 2.75 million triangles respectively. Pins took 1.30–1.34 times the page work with pins off. Initial download was 1,462 KB against 1,500 KB. First visits took 2.3 s on 4G, 6.6 s on slow 4G, 20.5 s on 3G and 11.3 s on slow 4G with fourfold CPU slowdown. Repeat visit took 1.4 s.
- **Independent observation.** Chrome lacked WebGL. The 2D map showed saved figures before live readings arrived. Keadby’s chooser showed four generation entries before six lines and focused Close. This check gives no new 3D, physical-phone or assistive-technology performance evidence.

## Open checks for the next candidate

| Check | Evidence and action |
| --- | --- |
| Selected object | Close-up ring can disappear and lines lack a persistent mark. Verify item 116 across model swaps, blades, routes, styles, keyboard and 2D. |
| Data trust | Reproduce the saved-data wording risk in [Journey and station status](https://github.com/adnanr34/gb-power-map/blob/fa2075b5485ff2164904fd6aafe6077a3cd059b4/DATA_SOURCES.md). Check source time, GB coverage, modelled paths, estimates and late recovery. Resolve confirmed misleading claims before v1.0. |
| Historical risks | Recheck a substation beside a station and landscape shadow costs. Earlier reports alone cannot establish a current fault. Verify long names, enlarged text, rotation and replay. |
| Performance | Retain the published thresholds. Record exact peak memory and normal and slowed first-zoom timings. The current suite covers these, but the release summary lacks the raw final values. |
| Access | Check focus return, long choosers, text view, 2D, reduced motion, tablet layouts and restored settings. Record actual screen-reader use separately if available. |
| Later refinements | Consider pin help, focus on the first place, grouping towns, Ratcliffe search order, paired capacities on the short card and clearer pale pins. Simulated suggestions alone do not add releases. |

After item 116 and stabilisation, qualify one exact v1.0 candidate under [A–C](https://github.com/adnanr34/gb-power-map/blob/fa2075b5485ff2164904fd6aafe6077a3cd059b4/ROADMAP.md). Run all six B perspectives in full. Keep the final [team gate](https://github.com/adnanr34/gb-power-map/blob/fa2075b5485ff2164904fd6aafe6077a3cd059b4/TEAM.md#v10) open until then. Outside recruitment is optional. Preserve separate owner acceptance and publication approval.

## Evidence inheritance

Start from [the protocol](https://github.com/adnanr34/gb-power-map/blob/f102cf726c98d426607425ac6457c0fffe3201b2/reviews/README.md) and [full chained handover](https://github.com/adnanr34/gb-power-map/blob/f102cf726c98d426607425ac6457c0fffe3201b2/reviews/journey/rc10/HANDOVER.md) on `docs/review-evidence`. Check newer branch records first. The 20 review manifests passed for 2,036 entries from their respective directories. Separate rc.4, rc.9 and rc.10 manifests passed for 108, 8 and 8 files on their matching exports.

The [rc.10 comparison](https://github.com/adnanr34/gb-power-map/blob/f102cf726c98d426607425ac6457c0fffe3201b2/reviews/adaptive-selection/rc10/README.md) retains both builds’ model timeouts and missed first-zoom limits. Later release checks supersede the hold. The original cause remains unverified. The [existing Journey review](https://github.com/adnanr34/gb-power-map/blob/f102cf726c98d426607425ac6457c0fffe3201b2/reviews/journey/rc10/README.md) covered one 22-step scripted route per orientation under reduced motion. See [later creative decisions](CREATIVE.md).
