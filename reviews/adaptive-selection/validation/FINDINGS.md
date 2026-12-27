# Findings outside the fresh score

## Selections hidden by labels

**High impact.** At 390×844, repeat the [archived named sequence](named.txt) at distance 32. The archived script skips the line because the point is covered. [Instrumenting that sequence](line.py) gave the identical point (88.4563, 449.4339). The top element was a city label. A real emulated tap opened [Preston](original-card.jpg). Dismissing the tip [still opened Preston](dismiss-tip-card.jpg). At the same distance after [recentering](recenter.jpg), the [actual line card](recenter-card.jpg) opened. [Event observations](line.txt). This reproduces the coordinate and sequence. The old log did not preserve its panel state, so the identity of the old obstruction cannot be proven.

The [mobile overview line](390-B-04.json) and [close line](390-B-11.json) both land on Manchester. The latter also fails on [desktop](1280-B-11.json). The map needs a visible route to both the label and underlying line. Preserve city access. The 2D fallback separately returns sites before lines in src/parts/lite.js at litePick. These 3D label observations do not test that 2D code path.

## Hover and map space

**High impact.** Compare the desktop candidate's internal hover object with the card at the same canvas position. [Glasgow](1280-B-03.json) reports Whitelee, [Penwortham to Deeside](1280-B-04.json) reports Fiddlers Ferry and [Thurrock](1280-B-05.json) reports Damhead Creek & Medway. No highlighted pin was recorded at these points. Hover can use the original pick while adaptiveTap uses pinChoices in src/parts/ui.js. A stored hover object alone does not prove a visible tooltip. Use a shared decision for hover and click. Do not infer hover from stale state over DOM labels.

**High impact on small screens.** Compare [320px clean](stress-320-A-112.jpg) with [pass two](stress-320-B-112.jpg). Labels already compete for space. Edinburgh and Leeds lose text beneath markers. The [regional view](stress-320-B-57.jpg) crowds the Heysham area. The introduction tip occupies a large part of the map. Check [landscape](stress-844-B-112.jpg) and [desktop](stress-1280-B-112.jpg). [2D stress observations](stress.txt) cover all three planned scales, not every continuous zoom. Estimate rectangles are approximate. The 3D checks found no intersections with the recorded label boxes at the two stress sizes but 11 of 20 and 8 of 14 group centres respectively hit non-canvas elements. [Narrow 3D](narrow-320-B.jpg) · [Landscape 3D](narrow-844-B.jpg) · [Log](narrow.txt). Respect control bounds and leave enough room to see the miniature.

## Keyboard and controls

[Keyboard follow-up](keyboard.txt) reached pins from the 2D canvas with Tab, used arrows, Space and Enter, and opened the first, middle and final cards in the largest overview groups at 320px (20 items) and 1280px (10). Expansion and scrolling worked. Cancelling via Escape returned focus to the pin. After selecting then closing a card focus moved to the canvas, losing the prior pin position. The follow-up seeded the chosen pin before each subcase. No physical keyboard or screen reader was used.

2D zoom, keyboard pan and Settings were exercised across four sizes. The setting persisted 0 then 1 in local storage and removed then restored the pin elements. No cross-session persistence test. At 320px overview, 28 zero-output site anchors remained in the candidate list. Connah’s Quay at 4 MW had a 15.5px marker size. Grouping can still hide individual symbols. This is evidence of retained targets, not proof of individual legibility. Active-vs-closed competition needs explicit handling because the ranking in pinChoices is distance-based.

[Priority follow-up](priority.txt) tapped 45% of the way from three closed sites to their nearest active neighbour inside the touch radius at 320px. Closed sites preceded active neighbours in all three lists. [Ferrybridge C](priority-Ferrybridge.jpg) ranked first with Drax fourth. No automatic closed card opened in those three cases. The concern is ordering, not a measured rate of wrong closed cards. [Script](priority.py).

The 844px candidate Settings panel remained open 350ms after immediate Escape in the first 3D check. With 1.2 seconds allowed for focus to settle, Escape closed it at both sizes and focus returned to the menu button. Treat the timing issue as unresolved.
