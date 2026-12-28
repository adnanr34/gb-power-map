# Landscape replay · Proposal for the isolated prototype

On 28 December 2026 the owner accepted the final side layout as the isolated prototype baseline. A and B retain their original comparison labels. The selected installation still has geographic context when details open. At 568px the earlier 3D view left London at the card edge. The proposal keeps London and Cambridge in sight below the site. The right side is partly covered and a peripheral label can still fall beneath the toolbar. Compact cards keep readable actions. Longer details scroll within the panel.

|View|Accepted A|Final proposal B|Clear height A → B|Slider width A → B|
|---|---|---|---|---|
|844 × 390 3D|[Before](map/A844selected.jpg)|[After](narrow-map/B844selected.jpg)|161 → 260|348 → 315|
|568 × 320 3D|[Before](map/A320turn568.jpg)|[After](narrow-map/B320turn568.jpg)|91 → 182|322 → 192|
|844 × 390 2D|[Before](flat/A844selected.jpg)|[After](narrow-flat/B844selected.jpg)|161 → 260|348 → 315|
|568 × 320 2D|[Before](flat/A320turn568.jpg)|[After](narrow-flat/B320turn568.jpg)|91 → 182|322 → 192|

Clear height in CSS pixels is the vertical gap from the toolbar bottom to the first lower panel in the central map column, measured in the open map to the left of the proposed card. It does not measure total exposed area. The initial [side layout](map/B320turn568.jpg) had an 80px track. Placing the time above it reclaimed 112px of track for 8px of map height. See [details before](map/A320details.jpg), [details after](narrow-map/B320details.jpg) and [portrait return](narrow-map/B320turn320.jpg).

Scope is selected-place replay on landscape screens at least 540 CSS pixels wide and at most 500 high. The toolbar and timeline align with the remaining map. The camera can pan to keep the subject clear without changing zoom or tilt. Other formats retain the prior layout. The 320px and 390px portrait checks, Site details, Back, keyboard changes, rotation, Close, Escape and Replay ↑ worked in the tested paths. Dismissal restored the camera and focus to the timeline at the chosen time. No new human results. Finger precision remains unverified with a full day of data.

Keep this for v0.20.0 prototype evaluation. Confirm on a phone before recommending integration. No release or v1.0 clearance. The evidence is on the isolated rc.4 base, independent of live rc.7.

[Handover](HANDOVER.md) · [Method and plans](METHOD.md) · [Measurements](assessment.txt) · [All files](FILES.md)
