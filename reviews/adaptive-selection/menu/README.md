# Adaptive Selection · One list per numbered pin

Codex · roadmap 41 and 64 · 27 December 2026. Owner approved only the menu refinement recommended after the [mobile visual review](../mobile-visual/README.md). It is complete in isolation. Await owner review. No remote writes or release permission.

[Plan](PLAN.md) frozen locally at 4f068c114eb47986631342cf012be8c03e1b58d8 · [Source](standalone.patch) · [Menu difference](change.diff) · [Checks](check.py) · [Handover](HANDOVER.md) · [Inventory](FILES.md) · [Checksums](SHA256SUMS)

Touching a numbered symbol or its count now returns its own ordered members before proximity matching. Taps on unmarked map points still use proximity. A single native scrolling region replaces pages. The heading, count and Close remain fixed. The scroll hint appears when needed. The menu can grow to 70% of viewport height. This takes more room while open on narrow phones. Opening density, replay controls and camera framing are unchanged.

## Evidence

* [Hartlepool before](touch/A844touch.jpg) and [after](touch/B844touch.jpg). At 844 × 390, touch previously offered eleven places and Space six. Both now offer the same six. [A swipe](touch/B844swipe.jpg) revealed Lynemouth. The prompt still says Scroll for more with eight pixels left in this capture. [Its card](touch/B844choice5.jpg) opened. Rotation while open preserved all six rows.
* [320 before](touch/A320touch.jpg) and [after](touch/B320touch.jpg). All six names fit. Likewise at 390 and 448 portrait. The rows measured 49–51 CSS pixels high, with no horizontal overflow in the sampled lists.
* [Drax 3D before](map/A390touch.jpg) and [after](map/B390touch.jpg). In all five sampled groups the same camera and group were verified. Touch, number and Space produced identical ordered names. First, fourth and sixth choices opened all 15 intended cards. Tab through to the sixth item and Enter opened it in each group. Escape returned focus to the selected object in all five. Close dismissed the chooser. The [Preston point](map/B390preston.jpg) retained the line and city, the line opened, and [compact replay](map/B390replay.jpg) still showed Midlands solar at noon. The 3D renderer painted at camera setup, so subsequent captures check overlays and card identity, not refreshed selection rings or motion.
* [Fallback log](touch.log) · [3D log](map.log) · [Fallback starts](touch/attempts.csv) · [3D starts](map/attempts.csv). Both scripts ran concurrently with A before B within each. Initial sandbox browser startup failed before testing. No starts lost. Rows are diagnostic actions. Extra taps record chooser selection, not swipes. Rotation and dismissal are intermediate checks. Card IDs reflect visible cards at the checkpoints. No new accuracy trial or uncertainty estimate. Prior personal phone scores remain 11/14 and 13/14 first, 13/14 eventual each, with replay failure retained. Wider validation, hardware accessibility and desktop remain open.

## Reproduction

In a scratch parent with an evidence clone named evidence, build the source twice using the plan in separate clean rc.4 exports outside any enclosing Git worktree. Apply only standalone.patch for menu. For the before export also reverse change.diff before building. Verify both generated hashes against PLAN.md. The build includes the replay rules from the confirmed kit without its guided bridge. Before matches that kit after removing the bridge, restoring normal rendering and normalising the two Three.js library URLs.

Use the [rebuild instructions](../mobile-pilot/README.md#reproduce-in-isolation) from a sibling lab directory for assets. Copy check.py to lab/menu and put the before export's generated page there as before.html. From lab/menu run python -u check.py flat touch and python -u check.py map map with separate log files. Use Python 3.12 Playwright and system Chromium. Keep runs in fresh directories. Test Chromium was 156.0.8078.79. Browser instrumentation, participant logs and builds stay private.

Recommendation for v0.20.0 is to retain this menu for owner testing. No acceptance or v1.0 readiness claim. Keep the narrow replay issue and crowded opening for separate decisions.
