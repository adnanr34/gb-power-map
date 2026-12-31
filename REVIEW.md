# Product review and release evidence · 31 December 2026

[Live map](https://adnanr34.github.io/gb-power-map/) · [Release notes](CHANGELOG.md) · [Decisions](DECISIONS.md) · [Next work](ROADMAP.md)

## v1.0.0 · Private candidate, not published

Application commit `a3b9c780d8e8ad47f98cbd36dc348b91bcd93817` on `claude/funny-dijkstra-aigkk5`, built from main `5fef071c1c080990ebb9ea0340ffbe8bbb251995`. `index.html` SHA-256 `d7550de7ceb23a667e0e07a607566454766c4b8c9e72af1e660ddd9a49a1f0e5`. A clean rebuild matched byte for byte. Later commits on the branch change records only. All results are from a test computer that draws in software, except the Pixel 8 Pro readings below. Simulated visitors aren't people.

| Area | Result and limits |
| --- | --- |
| A | **103 of 103 checks passed on this build, in one run.** Drax's gold outline now takes 25.8 ms against a limit of 30. Within the passes, 11 drawing counts are over a landscape limit (below). They're recorded exceptions with their own ceilings and still print `OVER`. No limit was raised. |
| B | All six simulated visitors finished the whole journey with no page errors. [Write-ups](CHANGELOG.md). |
| C | Speed compared with v0.20.1 below. No faults from the automated accessibility audits of the menus, settings and journey at phone and desktop sizes. No screen reader was used. |
| Pixel 8 Pro | Dragging upright by finger: 53 frames a second, longest pause 0.09 s, no blur noticed. Measured on `fbd3311`. The dragging code hasn't changed since. |
| Journey | Scene 2 has 23 pixels to spare at 390 wide and 43 at 412. Scene 6 sideways has 22. On v0.20.1 the first scrolled by 11 and the last had 1 to spare. Dragging the day slider no longer moves it. |
| Opening view | Upright 1.61 to 1.62 million triangles, sideways 1.67. With every shadow, 3.19 and 3.25. In rain, snow, storm and fog at most 1.75. All within 1.80 and 3.50, in all three art styles. |
| After exploring | **Over the limit.** Upright 1.85 million (2.10 before), 3.57 with shadows. Sideways 1.96 (2.13 before), 3.69 with shadows, 748 draw calls against 720. |
| Flying in, sideways | **Slightly over the limit** for a moment: 2.23 and 2.24 million against 2.20 on the way to Hornsea and London, with 748 and 750 draw calls. **Drax sometimes too.** It was within the limit in this run (2.13), but on an earlier build (`974290b`) one full run gave 2.26, and one of four repeats 2.30. v0.20.1 gave 2.31 in one repeat. It depends on whether the pylons and other detail arrive in the same moment. So `frames_use_l` can fail now and then. |
| Close views | At most 0.84 million, 3.38 with shadows. Models at most 110 MB of 115. |
| First zoom | Longest pause 83 ms (limit 100). Slowed four times, 246 ms (limit 250), at Staythorpe. The builds before gave 195 to 214, and nothing in the zoom changed, so expect this one to sit close to its limit now and then. |
| First visit | Download 1,479 KB of 1,500 (v0.20.1: 1,471). Two opening times each, v0.20.1 then this build: 4G 8.7 and 9.7 s, 9.5 and 9.4. Slow 4G 10.5 and 12.1, the same. Slow 4G with a slowed processor 16.8 and 18.0, 18.7 and 18.6. 3G 20.4 and 20.5, 20.0 and 21.0. The slowed processor was about a second slower this time. Four earlier comparisons went both ways, so it isn't a clear change. |
| Station data | Page against snapshot, measured on 30 December on earlier builds, not repeated on this one. At 14:55 UTC the page and the snapshot script again agreed on all 16,752 replay values and on 346 of 349 live units. The other three differed by 1 MW, being read two seconds apart. At 11:43 UTC the page and the snapshot script agreed on all 349 units and all 16,752 replay values. Over 24 hours the mapped gas stations were 89 to 253 MW below the national gas figure. The two are different measurements and need not match. The first snapshots after publication used the corrected code. |

### Owner's readings on the earlier build, `8f84021` · 30 December 2026

One phone, not named. The softest-picture figures were not sent. Each figure is one reading.

| Action | Frames a second | Longest pause |
| --- | --- | --- |
| Drag the opening map, upright | 40 | 0.32 s |
| The same, sideways | 59 | 0.12 s |
| Zoom to Staythorpe | 60 | 0.09 s |
| Zoom to Drax | 60 | 0.18 s |
| Zoom to London | 60 | 0.18 s |
| Zoom out and drag, upright | **30** | 0.27 s |
| The same, sideways | 50 | 0.16 s |
| Hornsea, blades turning | 60 | 0.10 s |
| 24-hour replay | 45 | 0.11 s |
| Illustrated style | 60 | 0.33 s |

Scenes 3 and 6 passed. The owner couldn't find the Breakfast button, which is present in the preview. The preview's speed box covers part of that card.

Dragging upright is the weak point, and slower after exploring. The cause isn't known. Upright draws slightly fewer shapes than sideways, so the shape count alone doesn't explain it. Upright was also tried first each time. Compare with the v0.20.1 copy on the same phone before calling it new.

**Second round, same day, opening map dragged upright.** v0.20.1: 30 frames a second, 0.11 s, softened to 70%, then 30, 0.12 s, 100%. v1.0.0: 26, 0.13 s, 70%, then 30, 0.12 s, 70%. So the slowness was already in v0.20.1, and softening the picture hardly helps.

**What was found.** An earlier note here called the pins the likely cause. **That was wrong.** The pins did make the browser do needless work, and that fix stays, but leaving things out one at a time on the owner's phone showed something else:

| Dragging upright by itself, phone screen 448 x 998 | Frames a second |
| --- | --- |
| As it is (twice) | 47, 46 |
| No pins / pins the old way | 47 / 47 |
| No pins or names | 48 |
| Shadows held still | 47 |
| No blur | 49 |
| Half the dots across and down | **59** |
| Empty map | 60 |

So the time goes on the number of dots drawn, not on shapes, shadows, pins or page code. The map already draws fewer dots while a slow phone moves it, but one long hitch could spoil its average, and it went back to full sharpness after ten moves. It now ignores the longest frame of each ten, softens a phone at once and holds that while it's needed. `smooth.js glide` checks this with made-up frame times. The third and fourth rounds below show what happened on the phone.

**Third round, on `00d7034`, same screen size (448 x 998).** The phone slowed down during the test: the same sharp picture gave 41 frames a second first and 30 last.

| By itself | Frames a second | Longest pause |
| --- | --- | --- |
| Always sharp, first / last | 41 / 30 | 92 / 92 ms |
| Auto, as visitors get | 45 | 75 ms |
| No blur | 35 | 167 ms |
| Half the dots | 47 | 75 ms |
| Empty map | 89 | 58 ms |

Then dragging by finger: 36 frames a second, softened 0% of the time, longest pause 0.25 s. **So the fix in `00d7034` didn't work on the phone.** The likely reason: the map goes sharp for a moment to check that softening helps, and one comparison, spoiled by the phone's own drift, switched softening off for ten drags. `smooth.js glide` now repeats that with made-up frame times and fails on `00d7034`. The map now compares with the soft picture before and after, and gives up only after two failures running. Fewer dots help less than in the round before (47 against 59), so some of the cost lies elsewhere. The next preview also tries a quarter of the dots. This changes the app, so `00d7034` is no longer the candidate and A, B and C must be repeated once the phone readings settle it.

**Fourth round, on `fbd3311`, same screen size. Confirmed on the Pixel 8 Pro.** Dragging by finger: **53 frames a second, longest pause 0.09 s, softened 83% of the time** (36, 0.25 s and 0% the round before). The owner said the picture didn't look blurry.

| By itself | Frames a second | Longest pause |
| --- | --- | --- |
| Always sharp, four times | 42, 42, 42, 40 | 75 to 92 ms |
| Auto, as visitors get | 55 | 75 ms |
| Half the dots | 56 | 58 ms |
| A quarter of the dots | 70 | 67 ms |
| Empty map | 112 | 33 ms |

Softening further would be faster, but 53 already passes the 50 the map aims for, so sharpness was kept. The owner confirmed that these readings are from the Pixel 8 Pro. The earlier rounds have the same screen size. Nothing has been received from the Galaxy S23 Ultra.

### Independent electricity review

ChatGPT's read-only review of 30 December 2026 is on `docs/review-evidence` at [bebe69d](https://github.com/adnanr34/gb-power-map/blob/bebe69d/reviews/product/v100/README.md). Its checksums match. It covers v0.20.1's station data fix, which it confirms, and an earlier candidate. Each finding was checked against the code before anything was changed. Its verdict was to hold publication until these are settled. Its second review, below, covers the fixes and the new solar method.

| Finding | Confirmed? | Outcome in this candidate |
| --- | --- | --- |
| **Essential.** One refused request for grid instructions makes running stations read as stopped | Yes, live and in the replay | Fixed. The request is tried again, then those stations are shown as estimates or as having no figure. The snapshot script already dropped all station figures on any failure. It now tries again first |
| **Essential.** The text view calls declared plans "Measured" | Yes | Fixed. It says "Declared", and names units that sent nothing. A station with an unreported unit reads "No output reported", not "Not running" |
| Saved replay ends on a figure up to 25 minutes old | Yes | Fixed. The saved file gets one more reading at its end. In-between steps say they're filled in |
| Station cards give the national figures' time | Yes | Fixed. They give their own |
| Closing the journey on its last card resets the visitor's settings | Yes, by design | Changed. X and Escape put everything back. "Replay 24h" and "Windy night" still set up the map they need |
| "56% of your kettle" implies too much precision | Yes, scene 3 | Changed to "of Britain's power", also in scene 6 |
| France counted as two cables, not three links | Yes | Fixed: "3 links" |
| Scene 2 scrolls 13 pixels after a window shrinks to 320 wide | Yes | Fixed. The shorter words now appear when the screen gets small |
| Saved figures 58 minutes old called "right now" in the journey | Yes | Changed. Anything 20 minutes old or more gives its time, the same limit as "Live" |
| Order numbers over a million, shared end times, gaps at the start of a day | Possible, not seen in data | Tightened in both the page and the script |
| Pin help, focus on the first place, why the ride starts elsewhere | Suggestions | Left for later |

### Second electricity review, of `e147b6e`

ChatGPT's second read-only review is at [ed534f5](https://github.com/adnanr34/gb-power-map/blob/ed534f5/reviews/product/e147b6e/README.md). Its verdict was to hold. Each finding was checked against the code first. Its recheck is below. New cases in `figures.js` for the first three page faults fail on `e147b6e` and pass now.

| Finding | Confirmed? | Outcome in this candidate |
| --- | --- | --- |
| **Essential.** A station with no report could still say "Not running" | Yes, live, in the replay and in the journey | Fixed. It needs a report from every unit, even when all requests fail or the national figure is zero |
| **Essential.** One failed batch loses every station in the saved figures | Yes | Fixed in `tools/snapshot.py`. With one batch refused it kept 280 of 350 units and listed the other 70. Works only after a merge |
| Usable solar readings could be thrown away, giving zero | Yes, three ways | Fixed. In daylight with nothing usable it says "No figure" |
| Solar can be wrong by more than 2 GW | Yes. Its worst case was repeated: 7,675 MW against 764 | Method kept, as it advised. The notes in the map and [data notes](DATA_SOURCES.md) say several gigawatts |
| The journey's key didn't always match its lights | Yes | Fixed. Both come from one list, and every source shown gets at least five lights |
| Older figures described as if current | Yes | Fixed on every journey card |
| South Humber's new name isn't formally confirmed | Yes | Wording changed to "probable" |
| Pin help, focus, why the example station was picked, cues beyond colour | Suggestions | Left for later |

### Third electricity review, of `7f2f3ad`

ChatGPT's recheck is at [8496634](https://github.com/adnanr34/gb-power-map/blob/8496634/reviews/product/7f2f3ad/README.md). It passed the station reports, the snapshot's partial failures, the colour key and the accuracy figures. Its verdict was still to hold, for solar and one sentence. Every fault was confirmed in the code. Its recheck is below. The new cases in `figures.js` fail on `7f2f3ad` and pass now.

| Finding | Outcome in this candidate |
| --- | --- |
| A blank newest solar reading counted as zero, live | Fixed. Blanks are skipped. Wind had the same fault, found while fixing this |
| A midday reading could be shown at midnight in the replay | Fixed. A later reading never fills in for an earlier time |
| With no solar figure, the journey's list of sources still said 0% | Fixed. It shows a dash, read aloud as "no figure" |
| A newer reading could be lost to a shorter answer. A saved single reading was ignored. Readings over 28 hours old gave zero in the replay | Fixed. All readings are combined, under the same rules everywhere |
| "The busiest station … is …, making" with older figures, and a busiest station making 0.0 GW | Fixed. The check of older wording now catches this form on every card and optional answer |
| The South Humber note's first sentence was too definite | Reworded |

The earlier fixes dealt with one case at a time, which is why this review found more. The solar code now has one set of rules. On normal data its estimates are unchanged: 916 of 916 compared were identical. In 60,000 random mixes of missing readings, none was negative or absurd, none was changed by a later reading, and solar was never over 150 MW more than an hour from daylight.

### Fourth electricity review, of `c64fe42`

ChatGPT's recheck is at [03a6a92](https://github.com/adnanr34/gb-power-map/blob/03a6a924c04bd89402e4e1f88ba4f9c3073fc338/reviews/product/c64fe42/README.md). It passed the stations, the colour key, blanks, midnight and normal solar figures. Its verdict was to hold, for two faults. Both were confirmed, the first on Elexon's own data. **It hasn't seen these fixes.** The new cases in `figures.js` fail on `c64fe42` and pass now, apart from two that guard this build's own code.

| Finding | Outcome in this candidate |
| --- | --- |
| **Blocker.** Elexon sometimes sends a half-hour twice, with a corrected figure. The live map and the replay picked different ones, so the journey's biggest source could change | Fixed. The figure published last counts, in any order. For 17 March at 13:00 both orders now give 10,722 MW |
| **Blocker.** Solar depended on which request failed: a newer saved reading could be missed, and changing to the saved national figures dropped solar already here | Fixed. Every reading goes into one store that the live map, replay and journey share. The saved copy is asked once the newest reading is 2 hours 55 minutes old |
| An empty answer such as `""` counted as zero | Fixed, for national figures and station levels too. A real zero is still zero |
| The frequency dial could say "Live" with an old reading | Fixed. After 20 minutes it says "From Elexon at" and "was" |
| Three older cards still sounded current | Fixed |
| Missing solar looked like none made on the day charts | Fixed. The replay and the journey's chart say when solar figures are missing |

**Found while fixing, not in the report.** In March and April 2026 Elexon published 1,427 half-hours before they had ended. Their offshore wind averaged 10 MW, against 6,145 after correction. The wind split would have been badly wrong. Such figures are now left out. For solar this cut the average miss on those days from 1,322 to 1,087 MW. None were found in other months.

On normal data the solar estimate is unchanged: 4,000 of 4,000 compared were identical. In 4,000 random mixes of repeats, blanks and gaps, neither the order nor a later reading ever changed the answer.

### Found while qualifying

- **The map could stop for good.** A phone can take the graphics away a moment before telling the page. A frame drawn in that gap could throw an error, and nothing moved again. One full run hit it by chance. The map now skips such frames and restarts its drawing afterwards. `smooth.js same styles` forces the case: it failed before the fix.
- **Solar and daylight.** With figures from before dawn read after it, the journey gave solar as 0% without saying it had been dark. It now goes by the time of the figures.

### After dark

Running the suite at dusk showed that night lights added 48 drawing steps to every view, on v0.20.1 too. All earlier readings of the opening view had been taken by day. The lights are now drawn together, and the picture is the same on every dot. After exploring, the night view fell from 760 to 714 steps upright and from 796 to 748 sideways. `frames.js` now measures by day and by night. The limits haven't changed.

### Journey colour key

At 22:10 on 30 December biomass made 1% of Britain's power, but all the biomass stations on the map were resting. The journey's key showed a biomass colour with no lights to match, as v0.20.1 does. `colours.js` caught it on `fbd3311`. The key and the lights now come from the same list.

**Open before any release:**

1. **An independent recheck of the fixes** to the fourth review's findings, on wind and solar readings. The [team rule](TEAM.md#when-to-seek-a-second-opinion) asks for one, because they change electricity figures.
2. **Phone readings from the Galaxy S23 Ultra.** Dragging is confirmed on the Pixel 8 Pro (fourth round above).
3. **The opening view after exploring** is still about 2% over its limit upright (1.85 million against 1.80) and 9% sideways. **Accepted by the owner for v1.0.0 on 31 December 2026**, together with the brief peaks while flying in. The limits themselves stay as they are. Look again if the Galaxy S23 Ultra struggles.

Any change to the app makes a new candidate and repeats A, B and C.

## v0.20.1 · See what you picked

[PR 28](https://github.com/adnanr34/gb-power-map/pull/28) merged at [3d5c80c6713727a3b31af6ffc3331d40a157cd6f](https://github.com/adnanr34/gb-power-map/commit/3d5c80c6713727a3b31af6ffc3331d40a157cd6f) on 30 December 2026. [Pages run 52730979357](https://github.com/adnanr34/gb-power-map/actions/runs/52730979357) succeeded. Both the live homepage and cache-busted HTML matched the merged file. SHA-256 `f2f0dad8d1b630add24f61790f2386dc195c1d20e9cc13da27588ead8113720a`.

The following results come from the release report. The documentation review did not rerun the application suite.

| Area | Result and limits |
| --- | --- |
| Selection | Gold outlines shipped in 3D and 2D. With pins off, substation hits improved from 471/664 to 639/664 across 83 sites and eight directions. Buildings obscured the other 25. This is separate from the earlier pin study. |
| Data | Old readings received timestamps. A longer lookup caught more grid instructions. In the 08:10 example mapped gas rose from 537 to 2,925 MW against 3,120 MW nationally. National totals did not change. [Snapshot and independent verification](DATA_SOURCES.md) remain follow-ups. |
| Test computer | Software rendering measured first-zoom pauses of 57 ms and 115 ms with fourfold slowdown. Models used 108 MB. Initial download was 1,471 KB. Portrait opening geometry was 1.62 million triangles, 3.21 million including shadows. Landscape opening reached 1.83 million against the portrait reference of 1.80 million. |
| Owner phone | Pixel 8 Pro reported 60 FPS and a 220 ms longest pause. Actions were unspecified. No Galaxy S23 Ultra result. |
| Qualification | A passed 90/92. After a heading edit the affected subset passed 30/32 with the same failures. All six B perspectives ran in full. C is next due for v1.0. |

**Next:** [resolve the Journey layout and slider failures](HANDOVER.md), review the landscape opening and verify the data changes before final A–C qualification. No independent review of the station data correction was reported in PR 28.

## Published baseline

### v0.20.0 · Historical comparison

| Record | Verified reference |
| --- | --- |
| v0.20.0-rc.12 | [39261f30466f4dfa036d549722e2b0f5107cbf1d](https://github.com/adnanr34/gb-power-map/commit/39261f30466f4dfa036d549722e2b0f5107cbf1d) |
| v0.20.0 candidate | [3b28c4cc2a18a24536c07f4dbabfb870f557bac7](https://github.com/adnanr34/gb-power-map/commit/3b28c4cc2a18a24536c07f4dbabfb870f557bac7) on `claude/dreamy-shannon-sj9fui` |
| Published main | [fa2075b5485ff2164904fd6aafe6077a3cd059b4](https://github.com/adnanr34/gb-power-map/commit/fa2075b5485ff2164904fd6aafe6077a3cd059b4) via [PR 26](https://github.com/adnanr34/gb-power-map/pull/26) |
| Deployment | [Pages success](https://github.com/adnanr34/gb-power-map/actions/runs/52657852307), 01:51 UTC. No formal GitHub Release or tag found. |
| Live HTML SHA-256 | `97a0e79001dccdf7a13121cbf5958bdd9fd4017edafc09f031d4c9339a1c7a7b` |

The owner signed off and authorised publication. The review compared the homepage and cache-busted HTML with the merge. All three model binaries, three terrain assets and the thumbnail matched. These observations predate PR 28. Issues 2, 3, 4 and 6 remained open with no open PRs. See [handover](HANDOVER.md) for their dispositions. No later release branch was visible.

## What the evidence establishes

- **Release report.** The builder recorded a clean matching rebuild, A at 89/89, six full simulated B walkthroughs and C completed with no accessibility findings. PR 26 had no independent second reviewer. This documentation review ran no build or release suite.
- **Selection.** The recorded acceptance check covered 92 simulated taps and 109 clicks at opening. Of these, 61 and 52 respectively offered the place in a chooser. No wrong destinations were reported. Preserve the accepted 90% gate and distinguish target availability from first-card completion by people.
- **Owner phone.** Dragging reached 50 FPS with a 230 ms longest pause. Zooming to Drax reached 55 FPS with 150 ms. The release report did not identify this handset. Earlier Pixel 8 Pro readings belong to earlier builds. Second-phone and older-phone results remain unreported.
- **Test computer.** Opening geometry measured 1.62 million triangles, 3.21 million with shadows, and 280 ordinary draw calls. Close views measured up to 0.71 and 2.75 million triangles respectively. Pins took 1.30–1.34 times the page work with pins off. Initial download was 1,462 KB against 1,500 KB. First visits took 2.3 s on 4G, 6.6 s on slow 4G, 20.5 s on 3G and 11.3 s on slow 4G with fourfold CPU slowdown. Repeat visit took 1.4 s.
- **Independent observation.** Chrome lacked WebGL. The 2D map showed saved figures before live readings arrived. Keadby’s chooser showed four generation entries before six lines and focused Close. This check gives no new 3D, physical-phone or assistive-technology performance evidence.

## Checks raised at v0.20.0

This register preserves the earlier review. The v0.20.1 results above supersede the original status of the outline, stale labels, substation selection and performance measurements.

| Check | Evidence and action |
| --- | --- |
| Selected object | Built in v0.20.1 with its own checks (`outline.js`); see the [changelog](CHANGELOG.md). Recheck on the v1.0 candidate. |
| Data trust | Reproduce the saved-data wording risk in [Journey and station status](DATA_SOURCES.md). Check source time, GB coverage, modelled paths, estimates and late recovery. Resolve confirmed misleading claims before v1.0. |
| Historical risks | Recheck a substation beside a station and landscape shadow costs. Earlier reports alone cannot establish a current fault. Verify long names, enlarged text, rotation and replay. |
| Performance | Retain the published thresholds. Record exact peak memory and normal and slowed first-zoom timings. The current suite covers these, but the release summary lacks the raw final values. |
| Access | Check focus return, long choosers, text view, 2D, reduced motion, tablet layouts and restored settings. Record actual screen-reader use separately if available. |
| Later refinements | Consider pin help, focus on the first place, grouping towns, Ratcliffe search order, paired capacities on the short card and clearer pale pins. Simulated suggestions alone do not add releases. |

After stabilisation, qualify one exact v1.0 candidate under [A–C](ROADMAP.md). Run all six B perspectives in full. Keep the final [team gate](TEAM.md#v10) open until then. Outside recruitment is optional. Preserve separate owner acceptance and publication approval.

## Evidence inheritance

Start from the [v0.20.0 handover](https://github.com/adnanr34/gb-power-map/blob/92a7ff6509235d071c5b92f076bc465e32afc12e/reviews/product/v020/HANDOVER.md), [the protocol](https://github.com/adnanr34/gb-power-map/blob/f102cf726c98d426607425ac6457c0fffe3201b2/reviews/README.md) and [full chained handover](https://github.com/adnanr34/gb-power-map/blob/f102cf726c98d426607425ac6457c0fffe3201b2/reviews/journey/rc10/HANDOVER.md) on `docs/review-evidence`. Check newer branch records first. The 20 review manifests passed for 2,036 entries from their respective directories. Separate rc.4, rc.9 and rc.10 manifests passed for 108, 8 and 8 files on their matching exports.

The [rc.10 comparison](https://github.com/adnanr34/gb-power-map/blob/f102cf726c98d426607425ac6457c0fffe3201b2/reviews/adaptive-selection/rc10/README.md) retains both builds’ model timeouts and missed first-zoom limits. Later release checks supersede the hold. The original cause remains unverified. The [existing Journey review](https://github.com/adnanr34/gb-power-map/blob/f102cf726c98d426607425ac6457c0fffe3201b2/reviews/journey/rc10/README.md) covered one 22-step scripted route per orientation under reduced motion. See [later creative decisions](CREATIVE.md).
