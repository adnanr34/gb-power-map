# Design checks for the miniature map

Use these as starting points for trials. The owner chooses the final layouts.

## Screen space
- As a design aim, leave 80% of the map visible during ordinary exploration. Measure the combined area of persistent panels, counting overlaps once. Expanded reading views and accessibility settings may need more space. Prioritise a visible subject, readable text and usable controls over the percentage.
- Keep one main panel open. Give the subject the space left beside or above it. Keep search, collapse, close, back and the next action reachable. Restore focus and the previous view on close.
- Keep the warm cream controls and rounded corners. Pair colour with text or symbols. Test keyboard, touch, zoomed text and reduced motion.
- In the journey, try one short prompt, one visible action and an immediate response. Put further reading behind a choice. Respect the existing word budget and restore visitor settings.

## World
- Miniature uses soft shadows, muted materials, rounded edges and recognisable silhouettes. Illustrated uses lighter colours, clear outlines and simpler shading. Keep low-poly and 2D usable.
- Use [Pembroke Model B](https://github.com/adnanr34/gb-power-map/commit/edd8070d52b9401c6ad28e55cdb64ae0eea517ae) as the visual benchmark. Follow the [rebuild and branch safety instructions](DECISIONS.md) before inspecting it. Fit buildings into the terrain with planted edges, connected roads and local paving. Keep each site recognisable at middle distance and reveal equipment as visitors approach. Adapt the layout and materials to each type of infrastructure. Keep the coast intact. Check for floating buildings, buried equipment, disconnected cables and competing labels. Protect night lights and fuel colours.
- A landmark model can be illustrative. Avoid suggesting that invented equipment or modelled routes represent surveyed positions.

## Preview before publication
Identify the branch and exact commit. For documentation, give the owner links and a change summary. For early concepts or purely static refinements, matched pictures alone suffice when they show the whole change. Compare phone and desktop with the same camera, data time, weather, style and graphics quality. Include difficult states such as a selected station under a caption.

For 3D models, interface, journey or behaviour changes, supply both matched views and a private interactive link. For data or performance work include measurements and provide an interactive preview whenever behaviour changes. Build from source and serve the complete candidate with its assets. For example, use a personal Codex Cloud HTTP preview and send the owner the tested clickable link in chat with any expiry. The owner should only need to click and sign in. Keep private links out of public GitHub records.

If the builder lacks private hosting, give the other assistant a complete handover to preview the same commit privately. If neither can, report the gap and pause acceptance where interaction is required. Localhost on a remote machine is inaccessible to the owner. Never publish a candidate to Pages or a public mirror for review. Record evidence and limits in the PR and retain the roadmap checks.
