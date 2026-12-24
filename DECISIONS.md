# Product decisions

Record outcome, reason, scope, evidence and open questions here. Use the issue for work in progress.

## 24 December 2026 — Pembroke

The owner chose the integrated terrain direction and authorised publication of [PR 1](https://github.com/adnanr34/gb-power-map/pull/1). Removing the raised platform helped the site belong in the landscape. Layered detail keeps fine fittings for closer views. Limit this decision to Pembroke. Verify the approach independently before extending it.

Lessons from the renders: inspect aerial views for overlapping objects, check lights after changing materials, and compare zoom transitions with the gas layer hidden. Drawing counts alone cannot establish phone performance.

## 24 December 2026 — Shared development

The owner approved setting up a shared workflow. One assistant builds and the other reviews. The owner decides on publication. GitHub holds the agreed record. The next design decision is the interface layout. No layout, future pathway or wider model rollout has been selected.

## 24 December 2026 — Pembroke Model B

The owner chose [Model B](https://github.com/adnanr34/gb-power-map/commit/edd8070d52b9401c6ad28e55cdb64ae0eea517ae) by Claude Code in the [blind comparison](https://github.com/adnanr34/gb-power-map/issues/6). Use it as the visual benchmark for future infrastructure. The owner also agreed to the [division of work](TEAM.md).

Both prototypes passed the zoom and gas filter checks. The phone views were simulated. Actual mobile speed and maintainability remain unscored. Publication and changes to other sites still need separate approval.

Follow current owner instructions and the approved workflow on main when inspecting older revisions. Before PR 5 merges, use the owner’s instructions and the reviewed TEAM rules on `docs/shared-project-workflow`. Ignore obsolete direct-push instructions in old copies of CLAUDE.md, including pre-merge main. Never push directly to main.

The trial branch is `claude/amazing-brown-rpsb8z`. ChatGPT and Claude developed competing entries independently. The owner selected B blind. The saved index at `edd8070` is identical to the published PR 1 page. In a separate checkout of the linked commit, run `python3 src/tools/build.py` from the root before visual review. Serve the rebuilt page over HTTP. Leave the prototype branch untouched. Use the result to judge form, materials and integration. Optimisation, integration into main, rollout and publication each remain outside the vote.
