# All mobile selection summaries · 41 and 64

The owner accepted final B as the isolated prototype baseline on 28 December 2026. Share, Focus and Close stay in the same order when moving from a station to a city or circuit. The first card keeps the selected name prominent. Manchester uses 13 more CSS pixels in portrait. The Norton to Hartlepool card saves 34px because both endpoint names now fit together below the tools. The [first narrow render](flat/Bugselected.jpg) split the word underground. The [final card](final-flat/Bugselected.jpg) puts the time next to the icons and uses a full line for the cable type.

|Card|Earlier station-only pass|Proposed|
|---|---|---|
|Manchester|[3D](map/Acityselected.jpg)|[3D](final-map/Bcityselected.jpg) · [Focus](final-map/Bcityfocused.jpg)|
|Norton to Hartlepool overhead line|[3D](map/Aohselected.jpg)|[3D](final-map/Bohselected.jpg)|
|Iver to Elstree underground cable|[3D](map/Augselected.jpg)|[3D](final-map/Bugselected.jpg)|
|Shetland HVDC link|[3D](map/Adcselected.jpg)|[3D](final-map/Bdcselected.jpg)|
|Hartlepool substation|[2D](flat/Anodeselected.jpg)|[2D](final-flat/Bnodeselected.jpg)|
|Dublin|[2D](flat/Aplaceselected.jpg)|[2D](final-flat/Bplaceselected.jpg)|
|West Midlands carbon region|[2D](flat/Aregionselected.jpg)|[2D](final-flat/Bregionselected.jpg)|
|Hartlepool station|[2D](flat/Asiteselected.jpg)|[2D](final-flat/Bsiteselected.jpg)|

Each example passed in 3D and 2D. Targets were at least 44 × 44 CSS pixels with distinct hit areas. Focus moved the camera, Details and Back worked, and Close restored the prior camera. Generated links reopened the selected card through the local link handler. Lines use endpoint IDs, voltage, mode and circuit name. These keys were unique across all 111 routes in this build. Three representative circuits were exercised. The 2D links also record the flat map centre and scale. 3D camera parameters retain existing rounding.

The mobile summary layout applies up to 700px wide or 500px high outside tours. Supporting link and camera handling is shared. Desktop, actual phone sharing, recipient access, new page loads, physical selection and rc.7 compatibility remain outstanding. Private prototype links require private access and older builds lack the new circuit handler. No v0.20.0 integration or v1.0 release clearance.

[Handover](HANDOVER.md) · [Method](METHOD.md) · [Measurements](assessment.txt) · [All evidence](FILES.md)
