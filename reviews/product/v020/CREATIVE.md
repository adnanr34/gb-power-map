# Cinematic Journey and weather

Planning record · 30 December 2026 · [Release order](https://github.com/adnanr34/gb-power-map/blob/fa2075b5485ff2164904fd6aafe6077a3cd059b4/ROADMAP.md) · [Evidence](REVIEW.md)

The owner approved Concept A and all 20 opening decisions. This summary preserves the supplied direction. The later local Journey and progress documents were unavailable, so their full wording and individual decision numbers remain unverified. The earlier [rc.10 review](https://github.com/adnanr34/gb-power-map/blob/f102cf726c98d426607425ac6457c0fffe3201b2/reviews/journey/rc10/README.md) describes the existing Journey. Creative planning is active. New renders, development, integration and publication need separate approval.

## The Switch

1. **Kitchen.** Open close on the existing red kettle in warm early morning sunlight. A lived-in miniature British kitchen suggests people through their belongings, with nobody visible. Invite the visitor to “Put the kettle on.” The kettle itself is the primary control.
2. **Response.** The mechanical switch moves, an amber indicator comes on and the kettle begins a gentle boiling wobble. Make the response immediate, including for keyboard users.
3. **Neighbourhood.** Pull back in one continuous dollhouse reveal through the kitchen, house and street. A toaster, washing machine and another kettle connect the neighbouring households to the story.
4. **Shared grid.** Reveal the local connections beneath the pavement. Follow the green cabinet, countryside and pylons out to the national map. Let the visitor see Britain’s shared grid before offering an optional prediction about the leading source.
5. **Return.** Offer town selection just before the ride home. Match the opening kitchen composition. Steam rises, the kettle wobbles and switches off automatically. Close with “Anyone for tea?”

Aim for approximately 32 seconds of opening movement. Design for phones first in both orientations, with reduced motion and meaningful 2D alternatives. Sound remains optional future work.

## Proposed treatments

The working duration is four to six minutes. The opening and agreed bookends above guide the proposal. Detailed production treatments still need review.

| Chapter | What the visitor does or discovers |
| --- | --- |
| 1. The Switch | Switch on the kettle and see households sharing the grid. |
| 2. The Mix | Explore a national energy ribbon and distinguish national shares from a single home’s supply. |
| 3. The Sources | Choose miniature generation sites and see their contribution. |
| 4. Inside the Machine | Change output in a cutaway. Preserve the requested optional assembly sequence and instant reduced-motion alternative. |
| 5. The Grid | Follow connections. Label estimated flow separately from the names of the endpoints. |
| 6. A Day in Britain | Move through the day and discover how generation and demand change. |
| 7. The Balancing Act | Change simulated demand and help frequency recover towards 50 Hz. |
| 8. Your Route Home | Choose a town or continue with an example. Preserve the Northern Ireland explanation. |
| 9. The Ride Home | Follow one illustrative descent with optional stops. Explain any change of station. |
| 10. Anyone for Tea? | Return to the kitchen, recall the discovery and optionally explore cost and carbon. |

## First feasibility question after v1.0

Can the opening run smoothly without slowing down ordinary map visits? ChatGPT leads narrative, framing and access. Claude leads rendering, memory and loading. Keep the existing Journey available until an accepted replacement is ready.

Evaluate loading kitchen and street assets on request, reusing the national scene, preparing only upcoming detail and releasing unused assets on exit. Measure cold and repeated starts, peak memory, shadow cost, transition pauses, interruption and retry. The existing model loader provides a precedent. It does not establish cinematic performance. Protect [A3](https://github.com/adnanr34/gb-power-map/blob/fa2075b5485ff2164904fd6aafe6077a3cd059b4/ROADMAP.md) and the 800-word budget. Preserve skip, back, keyboard operation, a still sequence, illustrated 2D content and settings restoration.

## Weather and landscape

The owner requested a Phase 6 revision extending [item 43](https://github.com/adnanr34/gb-power-map/blob/fa2075b5485ff2164904fd6aafe6077a3cd059b4/ROADMAP.md). ChatGPT leads experience requirements and Claude leads data and rendering. Coordinate local terrain with each station family, especially reservoirs and mountain sites in stage 4. Broader planting, town landmarks, seasons and Low poly ground effects remain later work.

- Keep weather tied to the reported region and observation time. If it rains in Glasgow, keep the cloud and rainfall over Glasgow until observations change. Apply the same principle to snow, thunderstorms and local fog. Allow movement within a formation.
- Show wind speed and direction with indicators, gusts, slanted precipitation and local turbine orientation. Keep wind information available when visual effects are off.
- Label weather time and regional uncertainty. During electricity replay explicitly identify current weather. Only describe historical weather if observations match the selected time. Label presets and hypothetical experiments separately.
- **None** hides effects. **Low** favours slower devices. **Medium** retains the current visual density. **High** targets the fuller pre-v0.12.0 coverage within budget. Keep clouds transparent over the map with subtle outlines. Offshore clouds may remain solid where they preserve readability.
- Compare all three styles by day and night. Protect pins, routes and labels, mobile performance, keyboard and text access, reduced motion and 2D. Establish geographic accuracy before adding seasonal density.
