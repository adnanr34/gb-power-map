# Product decisions

Record outcome, reason, scope, evidence and open questions here. Use the issue for work in progress.

## Current workflow

The owner wants to avoid repeated review cycles and acting as a messenger. [TEAM](TEAM.md#release-workflow) governs current work. One builder handles routine checks, fixes and verification. Use independent review for high-risk changes or at the owner’s request. Preserve the emergency exception, quality checks and owner control of design, development and publication.

## 30 December 2026 — Release order and creative scope

- The owner accepted Phase 1 and published v0.20.0 after choosing places before lines, distinct line and cable symbols and output-sized pins. [Publication evidence](REVIEW.md) records the deployment and open questions.
- A selected place could lose its mark close up. The owner chose a thin gold outline with a dark edge, keeping original colours and the rest of the map visible. The owner approved publication after trying the outline on a Pixel 8 Pro. Item 116 shipped in v0.20.1. Stabilise the existing Journey and qualify v1.0 on a single candidate. Keep new model families and major features after v1.0.
- The owner requested correction of running stations reported as idle. [PR 28](https://github.com/adnanr34/gb-power-map/pull/28) changed the station instruction lookup. National totals and the network calculation remain unchanged. See [the source register](DATA_SOURCES.md) for residual checks.
- The owner approved Concept A, The Switch, and all 20 opening decisions. Creative planning is active. The [written plan](CREATIVE.md) distinguishes the approved direction from proposed chapter treatments, asset experiments and the requested weather revision. No authority to produce renders or implement these features follows from this entry.
- [PR 8](https://github.com/adnanr34/gb-power-map/pull/8) published the integrated Pembroke model. Staythorpe and the ordinary gas rollout subsequently shipped under separate approvals. Nuclear remains the next proposed family.
- The owner retains release authority. Historical trial, evidence transfer and release permissions applied only to their original scope.

The records below describe earlier decisions. The former mandatory handover and repeat-review rules are superseded.

## 24 December 2026 — Pembroke

The owner chose the integrated terrain direction and authorised publication of [PR 1](https://github.com/adnanr34/gb-power-map/pull/1). Removing the raised platform helped the site belong in the landscape. Layered detail keeps fine fittings for closer views. Limit this decision to Pembroke. Verify the approach independently before extending it.

Lessons from the renders: inspect aerial views for overlapping objects, check lights after changing materials, and compare zoom transitions with the gas layer hidden. Drawing counts alone cannot establish phone performance.

## 24 December 2026 — Shared development

The owner approved setting up a shared workflow. One assistant builds and the other reviews. The owner decides on publication. GitHub holds the agreed record. The next design decision is the interface layout. No layout, future pathway or wider model rollout has been selected.

## 24 December 2026 — Pembroke Model B

The owner chose [Model B](https://github.com/adnanr34/gb-power-map/commit/edd8070d52b9401c6ad28e55cdb64ae0eea517ae) by Claude Code in the [blind comparison](https://github.com/adnanr34/gb-power-map/issues/6). Use it as the visual benchmark for future infrastructure. The owner also agreed to the [division of work](TEAM.md).

Both prototypes passed the zoom and gas filter checks. The phone views were simulated. Actual mobile speed and maintainability remain unscored. Publication and changes to other sites still need separate approval.

Follow current owner instructions and the approved workflow on main when inspecting older revisions. Ignore obsolete direct-push instructions in old copies of CLAUDE.md, including pre-merge main. Never push directly to main.

The trial branch is `claude/amazing-brown-rpsb8z`. ChatGPT and Claude developed competing entries independently. The owner selected B blind. The saved index at `edd8070` is identical to the published PR 1 page. In a separate checkout of the linked commit, run `python3 src/tools/build.py` from the root before visual review. Serve the rebuilt page over HTTP. Leave the prototype branch untouched. Use the result to judge form, materials and integration. Optimisation, integration into main, rollout and publication each remain outside the vote.

## Phase 0 independent review of PR 5

The owner accepted all twelve corrections to [the reviewed revision](https://github.com/adnanr34/gb-power-map/commit/bafcb3446b3183cf140ae8b859e29dae815c1374). None were declined. This decision covers documentation only. The other assistant must recheck the corrected revision before acceptance. Merge requires separate permission for the named commit.

| Finding | Agreed outcome |
| --- | --- |
| 1 | Builder supplies a new prompt for the other assistant to recheck corrections read-only. |
| 2 | Restore the 21 December requirement for a separate builder explanation and owner go-ahead. |
| 3 | Use the private interactive preview and static picture rules in DESIGN_SYSTEM. The owner retains 80% ordinary map visibility as an aim. |
| 4 | HANDOVER includes an outline and a planning prompt to complete with verified merge evidence. |
| 5 | Only exact emergency restoration gets the single approval route and immediate independent review after deployment. |
| 6 | Current rules supersede obsolete prototype instructions. Rebuild before inspecting Model B. |
| 7 | Expanded DATA_SOURCES and labelled outstanding evidence. |
| 8 | Track deployment on the issue and batch routine record changes. Check PR status at handover. |
| 9 | Separate historic roadmap sections from active commitments and mark v0.19.1 as proposed. |
| 10 | Flag the legacy public preview and require separate permission to update it. |
| 11 | Keep the test server process number outside the checkout across commands. |
| 12 | Point to TEAM, restore the commit message restriction and log the 24 December decisions. |
