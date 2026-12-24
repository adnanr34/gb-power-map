# Design checks for the miniature map

Use these as starting points for trials. The owner chooses the final layouts.

## Screen space
- Aim to leave 80% of the map visible during ordinary exploration. Measure the combined area of persistent panels, counting overlaps once. Expanded reading views may need more space.
- Keep one main panel open. Give the subject the space left beside or above it. Keep search, collapse, close, back and the next action reachable. Restore focus and the previous view on close.
- Keep the warm cream controls and rounded corners. Pair colour with text or symbols. Test keyboard, touch, zoomed text and reduced motion.
- In the journey, try one short prompt, one visible action and an immediate response. Put further reading behind a choice. Respect the existing word budget and restore visitor settings.

## World
- Miniature uses soft shadows, muted materials, rounded edges and recognisable silhouettes. Illustrated uses lighter colours, clear outlines and simpler shading. Keep low-poly and 2D usable.
- Use [Pembroke Model B](https://github.com/adnanr34/gb-power-map/commit/edd8070d52b9401c6ad28e55cdb64ae0eea517ae) as the visual benchmark. Fit buildings into the terrain with planted edges, connected roads and local paving. Keep each site recognisable at middle distance and reveal equipment as visitors approach. Adapt the layout and materials to each type of infrastructure. Keep the coast intact. Check for floating buildings, buried equipment, disconnected cables and competing labels. Protect night lights and fuel colours.
- A landmark model can be illustrative. Avoid suggesting that invented equipment or modelled routes represent surveyed positions.

## Preview before publication
Build the branch locally and serve it over HTTP as in [CLAUDE.md](CLAUDE.md). Keep previews separate from the live site. Give the owner matched before/after pictures or a private preview with the branch and commit. Show the same camera, data time, weather, art style and graphics level. Include a phone and desktop, and show the hardest state, such as a caption open over a selected station. Record tests and limits in the pull request. Apply all applicable roadmap checks before release.
