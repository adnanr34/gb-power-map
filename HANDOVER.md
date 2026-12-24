# Start here for the next session

Last project checkpoint, 24 December 2026. Check current main and open pull requests before relying on this note.

**Published app at this checkpoint** [Pembroke PR 1](https://github.com/adnanr34/gb-power-map/pull/1) at [3f57ede](https://github.com/adnanr34/gb-power-map/commit/3f57ede). [Deployment succeeded](https://github.com/adnanr34/gb-power-map/actions/runs/51580403505). A local build, zoom/filter test and selected software-rendered desktop and phone-sized views passed. Real-device speed and the complete release checks remain unverified.

| Next task | Suggested lead | Return to the owner |
| --- | --- | --- |
| [6 · Model B follow-up](https://github.com/adnanr34/gb-power-map/issues/6) | ChatGPT | Independent review of the selected prototype, including intermediate zoom and mobile performance evidence |
| [2 · Interface](https://github.com/adnanr34/gb-power-map/issues/2) | ChatGPT | Three comparable layouts and a recommendation before implementation |
| [3 · Pembroke](https://github.com/adnanr34/gb-power-map/issues/3) | Claude Code | Independent read-only review of PR 1, risks and missing evidence |
| [4 · Future Network](https://github.com/adnanr34/gb-power-map/issues/4) | ChatGPT | Two sourced project examples for Claude to check |

These tasks were open at the checkpoint. Check GitHub for later changes. Follow the current owner and [branch safety rules](DECISIONS.md) even when inspecting an old checkout. Opening an issue does not start a session. The owner selected [Model B](DECISIONS.md) as the visual benchmark. To inspect it, build commit edd8070 from source with `python3 src/tools/build.py`. Its checked-in page predates the prototype. Keep the review of the published model in issue 3 separate. The vote does not authorise publication.

## When handing work over

Record decisions in [the decision log](DECISIONS.md). Update the issue with the branch, commit, files touched, decisions, test results, what remains uncertain and the next action. Link the PR and describe preview evidence. Send private links directly. Keep deployment evidence current on the issue and batch routine checkpoint updates under TEAM step 14. Keep the issue as the current task record if two sessions are running.

## Phase 0 checkpoint

[PR 5](https://github.com/adnanr34/gb-power-map/pull/5) tracks the workflow from `docs/shared-project-workflow` into `main`. Check GitHub for the final head, merge status and deployment evidence. If open, finish review and wait for explicit owner permission naming the commit. If merged, confirm the live page still matches `3f57ede` before handing over. If closed without merge, stop and report. Documentation approval gives no authority to develop or publish Model B.

After Phase 0 approval and completion, start fresh ChatGPT planning. Compare the live baseline at `3f57ede` (v0.19.0 plus PR 1) with the current main. Plan the [Pembroke candidate](ROADMAP.md) and keep issues 3 and 6 distinct. Never use the saved index on `claude/amazing-brown-rpsb8z` as Model B evidence. Check the [decision and rebuild instructions](DECISIONS.md). Recheck the Ofgem deadline before 31 March 2027.

## Ready-to-paste prompts

The outgoing assistant writes the whole prompt in a single copyable block for the owner. Fill in actual details from GitHub and the agreed brief. Never leave blanks for the owner. Mark absent branches or commits as pending, name the proposed branch, and flag any evidence that could not be verified.

Include every time

- Destination assistant, new or returning session, role, objective, version, approved scope, exclusions, risks and measurable acceptance criteria.
- https://github.com/adnanr34/gb-power-map and https://adnanr34.github.io/gb-power-map/ plus relevant issue, PR, preview and commit links. Name base and working branches, exact base, head, prototype and published commits as applicable. Recheck refs before acting and report drift.
- Owner decisions, permissions granted and withheld, open questions, unresolved findings, changed files, tests run and missing, next action and where to stop. Keep private evidence out of public records.
- Read HANDOVER, TEAM, ROADMAP, AGENTS, CLAUDE, README, PRODUCT_VISION, DESIGN_SYSTEM, DECISIONS, DATA_SOURCES and CHANGELOG in the repository. Consult PANEL for visitor testing. Use plain English. Edit app source only in src/ and never edit the generated page manually.

Add instructions for the destination

| Destination | Required instructions and return |
| --- | --- |
| Fresh ChatGPT planning | Verify status, run the simulated start meeting, propose scope and stop for approval. After approval supply concepts where appropriate, record the chosen direction and write the builder prompt. No implementation. |
| Fresh builder | Explain the plan, tests and uncertainties in plain English. Wait for a separate owner go-ahead before editing even after planning approval. Then use the named branch, build, test, preview and prepare the PR. Give the independent review prompt. No merge. |
| Fresh other assistant | Review the pinned diff read-only. For app changes rebuild in an isolated copy. For documents check paths, links and consistency. Check evidence and return ranked findings plus a prompt back to the builder. No edits or publication. |
| Original development session | Confirm agreed fixes, address them, retest and refresh evidence. Supply a second complete prompt naming the corrected commit. Wait for the other assistant’s fresh read-only recheck before presenting the candidate for acceptance. Wait for explicit publication approval. Follow TEAM steps 12–15. |

The issue tracks active work and the PR tracks the candidate and review. Record deployment evidence immediately on the issue and batch routine file updates under TEAM step 14. Record accepted decisions in DECISIONS, source changes in DATA_SOURCES, design rules in DESIGN_SYSTEM and release evidence in CHANGELOG. Keep HANDOVER short and current. Record lessons in CLAUDE and meetings in TEAM. Link the final PR and verified commit from the next checkpoint.

### Reusable outline

The outgoing assistant replaces every bracketed field before delivery and includes the relevant destination instructions above.

```text
[Assistant and session type], act as [role]. Use plain English. Your objective is [outcome and version].
Repository https://github.com/adnanr34/gb-power-map
Live https://adnanr34.github.io/gb-power-map/
[Issue, PR, private preview and commit links, branches, base, published, prior, current and prototype hashes or explicit pending status]. Recheck and report drift.
Read HANDOVER, TEAM, ROADMAP, AGENTS, CLAUDE, README, PRODUCT_VISION, DESIGN_SYSTEM, DECISIONS, DATA_SOURCES, CHANGELOG and PANEL. Work in src/ for app edits. Never edit index.html by hand.
[Decisions, approvals, exclusions, files, risks, acceptance criteria, findings, completed and missing tests].
[Destination instructions, next action, required evidence, return prompt and explicit stopping point].
```

### Next planning session after verified Phase 0 merge

At delivery the outgoing assistant adds the exact reviewed head, merged commit links, live comparison result and any later changes to this block. These references are pending in the pre-merge record.

```text
ChatGPT, start a fresh GB Power Map planning session as Product Development Lead and Creative Director. I am the owner. Use plain English.
Repository https://github.com/adnanr34/gb-power-map
Live https://adnanr34.github.io/gb-power-map/
Check https://github.com/adnanr34/gb-power-map/pull/5 from docs/shared-project-workflow into main. Confirm the approved merge and current main. Report drift. Phase 0 changed documentation and templates only. Compare live with v0.19.0 plus unnumbered PR 1 at https://github.com/adnanr34/gb-power-map/commit/3f57ede63861e87eee311d2e2134f8cae2142a7a. Stop if Phase 0 is incomplete or the baseline differs unexpectedly.
Read HANDOVER, TEAM, ROADMAP, AGENTS, CLAUDE, README, PRODUCT_VISION, DESIGN_SYSTEM, DECISIONS, DATA_SOURCES, CHANGELOG and PANEL on main.
Review the status of these separate tasks without starting any of them.
https://github.com/adnanr34/gb-power-map/issues/2 layouts
https://github.com/adnanr34/gb-power-map/issues/3 published Pembroke review
https://github.com/adnanr34/gb-power-map/issues/4 Future Network research
https://github.com/adnanr34/gb-power-map/issues/6 winning prototype
I selected Claude’s Model B blind as visual benchmark only. Preserve claude/amazing-brown-rpsb8z at https://github.com/adnanr34/gb-power-map/commit/edd8070d52b9401c6ad28e55cdb64ae0eea517ae. Its saved page is PR 1. Any later authorised visual review requires an isolated rebuild from src/ using python3 src/tools/build.py. Never hand-edit index.html or follow historical push instructions.
Run the TEAM simulated start meeting. Assess proposed Pembroke-only v0.19.1 against the existing roadmap. Proposed branch feature/pembroke-v0.19.1 is pending, with no candidate or preview yet. Consider Claude as builder and ChatGPT as independent reviewer. Exclude shared gas, interface changes and wider rollout. Explain the strongest case against proceeding. Cover intermediate zoom, terrain, gas filter, selection, day and night in all styles, private interactive preview, matched phone and desktop pictures, loading and rendering costs, accessibility and real phone evidence. Prior simulated checks leave real performance and full release checks open. Preserve A, focused B, C when due, real visitors, v0.20.0 and v1.0 commitments. Keep 80% map visibility as an aim. Check the Ofgem deadline of 31 March 2027.
Propose one goal, scope, risks and measurable acceptance criteria. Stop for my planning approval. No edits, development, merge or publication. After approval show appropriate concepts and wait for design choices before giving me the complete fresh builder prompt. The builder must explain the work and wait for my separate go-ahead.
```
