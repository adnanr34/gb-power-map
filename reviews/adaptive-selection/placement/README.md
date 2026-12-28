# Mobile offshore label placement · 41 and 64

The owner accepted B as the isolated prototype baseline on 28 December 2026. The comparisons retain their original A and B labels. The Netherlands value clears the zoom buttons. Belgium now sits just above the lower bar, and France is readable over the Channel. Leaving clear labels in place keeps the initial composition familiar.

|View|Accepted|Proposed|Movement in CSS pixels|
|---|---|---|---|
|North Sea at night|[A](A/east02.png)|[B](B/east02.png)|Netherlands up 36, Belgium left 42 and up 26|
|North Sea by day|[A](A/east12.png)|[B](B/east12.png)|Same|
|Channel at night|[A](A/channel02.png)|[B](B/channel02.png)|France up 28|
|Channel by day|[A](A/channel12.png)|[B](B/channel12.png)|Same|
|Opening|[A](A/opening02.png)|[B](B/opening02.png)|Unchanged|
|Small phone|[A](A/west02.png)|[B](B/west02.png)|Unchanged|

Ten country-label overlaps with controls across eleven paired checkpoints fell to zero. Counts include repeated views and the idle control. No visible country labels were lost in these pairs. The largest move was 49.4px. Text, values, colours, exchange symbols and other visible label positions matched. The London card automatically changed the camera. [Turning](B/turn02.png) and [returning](B/back02.png) preserved the portrait layout on return. [Closing](B/closed02.png) restored the original view.

For short or narrow screens in 3D exploration, an obstructed offshore label tries nearby control edges within 64px. A label may temporarily disappear if no local gap remains. The London render did not force this limit. A separate [geometry check](geometry.log) combined the captured London card with the east camera rectangles. The Netherlands label moved 12px and Belgium was hidden. That check did not render a new view.

This pass leaves 2D, tours and wider screens alone. The tests concern settled layouts. Live movement, fast dragging, other overlays, device performance, screen readers and hardware readability remain unverified. Keep for v0.20.0 evaluation only. No v1.0 clearance.

[Measurements](assessment.txt) · [Method](METHOD.md) · [All files](FILES.md) · [Handover](HANDOVER.md)
