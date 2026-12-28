# Adaptive Selection · A quieter first view

28 December 2026 · Codex · roadmap 41 and 64 · On 28 December 2026 the owner accepted the quieter pins with the [single-list menu](../menu/README.md) and compact replay as the isolated prototype baseline in the review conversation. No integration authority.

[Method](METHOD.md) · [Frozen plan](PLAN.md) · [Menu-to-pin difference](change.diff) · [Full candidate](standalone.patch) · [Handover](HANDOVER.md) · [All files](FILES.md) · [Checksums](SHA256SUMS)

## Creative review

Compare the [accepted opening](map/A390opening.jpg) with the [proposal](map/B390opening.jpg). There are still 23 markers at 390 × 844. Previously 22 showed numbers, 18 of them six. At the wider scales a small three-dot mark now says there is more to choose. The lighter outlines let the fuel colours stand out. The routes across central England are easier to follow without reading a row of counts. The effect is deliberately modest. The tiny marks on the white line diamonds are less obvious than the old numbers, and a touch visitor must open the menu or zoom closer to learn how many places it contains.

[Regional](map/B390region.jpg) and [close](map/B390close.jpg) views show the change in emphasis. Below a camera distance of 55 the counts return. This threshold is a design choice between the existing 69 and 30 views. [Keyboard focus](flat/B844focused.jpg) and [mouse hover](flat/B844hover.jpg) reveal counts individually. The count remains in the accessible name and in the accepted list. Forced-colour styling requests the number throughout. Native screen readers and forced colours have not been tested on hardware.

The [320px fallback](flat/B320map.jpg) shows why reducing the prominence of the count helps but does not solve label crowding. All 16 markers still represent groups. The existing label collisions near Middlesbrough and Leeds remain. No changes to the camera, marker placement, group membership, output scaling, menu or replay controls.

## Checks and recommendation

At 112, the five views retained matching positions, tap rectangles, membership and accessible names. Selecting the centre, the count area and Space gave identical names in the same order. The first, fourth and sixth choices opened all 15 intended cards in each version. Enter opened the last row in each group and Escape returned focus to that choice. The landscape list scrolled and the open menu survived rotation. The Preston point still offered both choices, the Heysham to Penwortham line opened and the compact Midlands solar card appeared at noon. Hams Hall battery and Lincolnshire solar retained subdued styling where visible. The tiny dots remove the quick count at a distance. The miniature gains more attention without reducing the number of places on offer.

Accepted candidate recorded at local commit 01fe295eaf5bbf8ea6d622d7d6db8cd2f4862928. Retain the previous menu version for comparison. No release recommendation for v1.0. The narrow replay framing issue, dense 2D labels, hardware accessibility, desktop and compatibility with current main remain open. Wider human validation is outstanding and optional under TEAM.md. Preserve the [personal pilot](../mobile-pilot/README.md), first 11/14 to 13/14, eventual 13/14 on each, original replay failure and separate physical confirmation. No rescoring.
