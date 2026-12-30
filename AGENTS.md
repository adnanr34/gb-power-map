# Working on GB Power Map

See [the handover](HANDOVER.md), [release evidence](REVIEW.md) and [creative decisions](CREATIVE.md) before using an older brief. Carry the [review protocol](https://github.com/adnanr34/gb-power-map/blob/f102cf726c98d426607425ac6457c0fffe3201b2/reviews/README.md) forward for evidence work. Verify newer records directly.

Follow [TEAM.md](TEAM.md#release-workflow). Keep planning, implementation, checks and fixes with one builder where possible. Use [handover prompts](HANDOVER.md#ready-to-paste-prompts) only for a real transfer. Start with [README](README.md), [technical notes](CLAUDE.md), [roadmap](ROADMAP.md) and [handover](HANDOVER.md). Check current main, open issues and pull requests. Identify the builder, files in scope and any specific risk requiring independent review.

Explain decisions in plain English. The owner chooses the design and authorises a release. A proposal, a prototype and permission to publish are separate decisions. For a review request, report findings without editing. Keep private conversations, keys and account information out of this public repository.

Edit source under src/. Run `python3 src/tools/build.py` from the repository root to regenerate index.html. Never hand-edit the generated page. For tests use the audit build and instructions in CLAUDE.md. Follow the release checks in ROADMAP.md. Documentation-only changes need link and consistency checks, no application version bump.

## Code Review Rules

### Map and journey
Flag hidden controls, captions covering the selected object, broken touch or keyboard access, lost settings and incorrect camera positions. Verify the 2D fallback and reduced motion. Use [the design checks](DESIGN_SYSTEM.md).

### Data and rendering
Check units, dates, provenance and separation of live, saved, estimated and simulated values against [the source register](DATA_SOURCES.md). Check filters, zoom transitions and day/night lighting. Ask for measurements when rendering work changes.

### Release safety
Check that a clean rebuild matches the proposed index.html. Point to a file and reproduction steps for each defect. Rank by visitor impact, list untested areas, and distinguish a real device from a simulated screen. A review cannot authorise publication.
