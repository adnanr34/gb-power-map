# Working on GB Power Map

Follow the release sequence in [TEAM.md](TEAM.md) and supply [short prompts linked to the full brief](HANDOVER.md#ready-to-paste-prompts) at every transition. Planning and independent review are separate from development. Start with [README](README.md), [Claude's technical notes](CLAUDE.md), [roadmap](ROADMAP.md), [team process](TEAM.md) and [handover](HANDOVER.md). Check the latest main branch, open issues and pull requests before editing. Use the issue to identify the builder, reviewer and files in scope.

Explain decisions in plain English. The owner chooses the design and authorises a release. A proposal, a prototype and permission to publish are separate decisions. For a review request, report findings without editing. Keep private conversations, keys and account information out of this public repository.

Edit source under src/. Run `python3 src/tools/build.py` from the repository root to regenerate index.html. Never hand-edit the generated page. For tests use the audit build and instructions in CLAUDE.md. Follow the release checks in ROADMAP.md. Documentation-only changes need link and consistency checks, no application version bump.

## Code Review Rules

### Map and journey
Flag hidden controls, captions covering the selected object, broken touch or keyboard access, lost settings and incorrect camera positions. Verify the 2D fallback and reduced motion. Use [the design checks](DESIGN_SYSTEM.md).

### Data and rendering
Check units, dates, provenance and separation of live, saved, estimated and simulated values against [the source register](DATA_SOURCES.md). Check filters, zoom transitions and day/night lighting. Ask for measurements when rendering work changes.

### Release safety
Check that a clean rebuild matches the proposed index.html. Point to a file and reproduction steps for each defect. Rank by visitor impact, list untested areas, and distinguish a real device from a simulated screen. A review cannot authorise publication.
