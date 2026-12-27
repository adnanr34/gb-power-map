# Adaptive Selection · keyboard and orientation refinement

**Recommendation** — move this isolated candidate to physical validation. Hold production integration for v0.20.0 and any v1.0 readiness claim. The owner approved this refinement and its evidence only. No physical trials have been conducted.

[Standalone patch against rc.4](standalone.patch) · [Frozen verification plan](PLAN.md) · [Rebuild and checks](METHOD.md) · [Handover](HANDOVER.md) · [Manifest](SHA256SUMS)

## Using the prototype

Tab from the map to a visible group. Arrows move by direction. Type a name to filter the sources, cities and lines in the current view, including unmarked objects. Enter opens the first result. Use the list to choose another match. Escape closes the card and returns focus to the same object when available. Enter can reopen it. The highlighted name sits above city labels and a ring marks the location. A compact hint omits rotation on the flat map.

## Six matched checks

The first number counts the old arrow sequence. The second counts groups available for directional navigation after tip dismissal. These are control counts, not measured keystrokes. The name column counts city labels in 3D and canvas text strings in 2D with the tip open.

| Layout and log | Arrow stops | Names | Before | After | Focus after Escape |
|---|---:|---:|---|---|---|
| [2D 320×568](lite320.json) |137 → 16|5 → 7|[Map](../orientation/lite320-open.jpg)|[Map](lite320-open.jpg)|[Lincolnshire solar](lite320-return.jpg)|
| [2D 390×844](lite390.json) |111 → 24|14 → 16|[Map](../orientation/lite390-open.jpg)|[Map](lite390-open.jpg)|[IFA2](lite390-return.jpg)|
| [2D 844×390](lite844.json) |190 → 11|1 → 4|[Map](../orientation/lite844-open.jpg)|[Map](lite844-open.jpg)|[Harker to Stella West](lite844-return.jpg)|
| [2D 1280×800](lite1280.json) |142 → 53|9 → 9|[Map](../orientation/lite1280-open.jpg)|[Map](lite1280-open.jpg)|[Drax](lite1280-return.jpg)|
| [3D 390×844](map390.json) |96 → 29|6 → 6|[Obscured focus](../orientation/map390-focus.jpg)|[Map](map390-open.jpg)|[Norton to Lackenby](map390-return.jpg)|
| [3D 1280×800](map1280.json) |134 → 49|12 → 12|[Map](../orientation/map1280-open.jpg)|[Map](map1280-open.jpg)|[Norton to Kirkstall](map1280-return.jpg)|

All six known-name checks opened and reopened the expected card. Cancelling the filter preserved the return target. Tab from the first group reached Zoom in. Holding an arrow while browsing left the camera stable. Groups stayed within six. In landscape 2D the map now shows Liverpool, Manchester and Birmingham alongside Leeds. Counts do not guarantee readability at all zooms.

[2D control checks](controls.txt) at 320px and 1280px covered Space, Escape, Next, the sixth choice, card close, keyboard pan and the pin setting. A short plus tap produced no measured zoom change in either final run. [Held plus and minus and both zoom buttons](zoom.txt) worked. Verify quick taps on hardware. The 320px filter axe sample reported 14 passed rules, no violations and two unresolved checks for contrast and label/name matching. It does not certify accessibility. Check with a screen reader and physical keyboards. Other risks include directional reachability across irregular clusters and discoverability of the type-to-find shortcut.

All six targets were deliberately reused from the prior review. These are unscored automated regressions, with no estimate of human selection accuracy. The earlier 14/14 figures belong to a different build. Use the [physical protocol](../validation/PHYSICAL.md) as a starting point, freeze fresh cases against the full exposure history, and compare the final patch with clean rc.4 separately on each platform.
