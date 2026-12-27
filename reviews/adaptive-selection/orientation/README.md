# Adaptive Selection · keyboard and orientation review

**Recommendation for v0.20.0 and v1.0** — keep the corrected design isolated. Authorise one targeted change to keyboard navigation, focus and first-view guidance before the physical accuracy study. Retain the six-member cap and shared selection behaviour. No new design or integration is approved by this review.

The reviewed source diff exactly matched [the correction](../pass-3/refinement/standalone.patch) at 83a417b. No application source changed. [Frozen plan](PLAN.md) · [Runner](review.py) · [Summary script](summary.py) · [Handover](HANDOVER.md)

## Findings in priority order

1. **Focused target obscured.** In [390px 3D](map390-focus.jpg), Manchester covers the focused Norton to Lackenby text. Dismiss the tip, focus the map, press Tab and then Right 29 times. Enter opens the line. The visible focus outline alone does not tell the visitor which line will open. The unmarked button in src/parts/explore.css is centred in the pin layer beneath city labels. Put its full name above labels and controls, and indicate the object's actual map position.
2. **Finding and returning to a target.** Arrow keys cycle through the complete button list in src/parts/ui.js, including many individually unmarked objects. Even using wraparound, the farthest stop in landscape 2D takes 95 arrow steps. This is a calculated maximum within the ring, not a minimum across other mechanisms such as search. In all six cases, closing the card sent focus to the canvas. Tab then returned to index zero. Keep one map tab stop, use directional arrows for nearby displayed groups, and provide direct keyboard filtering across every source, city and line. Preserve the originating object by ID on close with a clear fallback if it disappears. Keep cancellation behaviour, which [previously returned to the pin](../pass-3/refinement/stress.txt).
3. **First-view orientation.** In [landscape 2D](lite844-open.jpg) the tip covers the middle of the map. Only Leeds is labelled. [After dismissal](lite844-dismissed.jpg), Liverpool, Manchester and Birmingham return without changing zoom. The touch tip in src/parts/ui.js also advertises rotation, while src/parts/lite.js handles two pointers as zoom. Use a compact mode-specific hint outside the central map area. Keep city names visible without restoring collisions. Include visible and keyboard guidance for group navigation.

## Checks and evidence

Names are unique canvas text strings drawn in 2D or displayed city elements in 3D. Counts are indicators of geographic context, not proof of readability. Stops and unmarked counts use the dismissed state. The final column is floor(stops / 2) assuming shortest direction from the first button.

| Mode and log | Tip → dismissed | Stops | Unmarked | Max arrows |
|---|---|---:|---:|---:|
| [2D 320×568](lite320.json) | [5](lite320-open.jpg) → [7](lite320-dismissed.jpg) |137|121|68|
| [2D 390×844](lite390.json) | [14](lite390-open.jpg) → [19](lite390-dismissed.jpg) |111|87|55|
| [2D 844×390](lite844.json) | [1](lite844-open.jpg) → [4](lite844-dismissed.jpg) |190|179|95|
| [2D 1280×800](lite1280.json) | [9](lite1280-open.jpg) → [9](lite1280-dismissed.jpg) |142|89|71|
| [3D 390×844](map390.json) | [6](map390-open.jpg) → [6](map390-dismissed.jpg) |96|67|48|
| [3D 1280×800](map1280.json) | [12](map1280-open.jpg) → [12](map1280-dismissed.jpg) |134|85|67|

In all six runs Tab reached the first pin, Left wrapped to the last, Enter on the first unmarked stop opened the expected object, and the recorded camera target remained stable during a 550ms right-arrow hold. Labels were read from DOM attributes, not a screen reader. These are targeted keyboard regressions with seeded canvas focus. No physical or human trials. No new accuracy score. Retain the [previous findings and limits](../pass-3/README.md).

To reproduce, use the [pass-three scratch setup](../pass-3/METHOD.md) for refined and cand, then run python3 review.py from a fresh copy of this directory with sibling pass-3/refinement intact. Use python3 summary.py to inspect the logs. Test the same six layouts after any authorised fix. Verify readable focus, a short route to unmarked targets, card return by object, and useful geographic names with the hint still open. Recheck keyboard pan, zoom, group paging, cancellation, pins off and screen-reader output.
