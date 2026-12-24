# Start here for the next session

Last project checkpoint, 24 December 2026. Check current main and open pull requests before relying on this note.

**Published app at this checkpoint** [Pembroke PR 1](https://github.com/adnanr34/gb-power-map/pull/1) at [3f57ede](https://github.com/adnanr34/gb-power-map/commit/3f57ede). [Deployment succeeded](https://github.com/adnanr34/gb-power-map/actions/runs/51580403505). A local build, zoom/filter test and selected software-rendered desktop and phone-sized views passed. Real-device speed and the complete release checks remain unverified.

| Next task | Suggested lead | Return to the owner |
| --- | --- | --- |
| [6 · Model B follow-up](https://github.com/adnanr34/gb-power-map/issues/6) | ChatGPT | Independent review of the selected prototype, including intermediate zoom and mobile performance evidence |
| [2 · Interface](https://github.com/adnanr34/gb-power-map/issues/2) | ChatGPT | Three comparable layouts and a recommendation before implementation |
| [3 · Pembroke](https://github.com/adnanr34/gb-power-map/issues/3) | Claude Code | Independent read-only review of PR 1, risks and missing evidence |
| [4 · Future Network](https://github.com/adnanr34/gb-power-map/issues/4) | ChatGPT | Two sourced project examples for Claude to check |

These are open tasks. Opening an issue does not start a session. The owner selected [Model B](DECISIONS.md) as the visual benchmark. To inspect it, build commit edd8070 from source with `python3 src/tools/build.py`. Its checked-in page predates the prototype. Keep the review of the published model in issue 3 separate. The vote does not authorise publication.

## When handing work over

Record decisions in [the decision log](DECISIONS.md). Update the issue with the branch, commit, files touched, decisions, test results, what remains uncertain and the next action. Link previews and the pull request. Update this page when the project checkpoint changes. Keep the issue as the current task record if two sessions are running.

## Phase 0 checkpoint

[PR 5](https://github.com/adnanr34/gb-power-map/pull/5) proposes the workflow on `docs/shared-project-workflow` against `main`. Read its latest head and merge status on GitHub. The PR description predates the Model B vote. The decision stands independently of the proposed release order. No Model B development or publication approval is recorded here.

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
| Fresh builder | Confirm approvals, use the named branch, build, test, preview and prepare the PR. Give the independent review prompt. No merge. |
| Fresh other assistant | Review the pinned diff read-only. Rebuild in an isolated copy, check evidence and return ranked findings plus a prompt back to the builder. No edits or publication. |
| Original development session | Confirm agreed fixes, address them, repeat tests and review and present the candidate. Wait for explicit publication approval. Follow TEAM steps 12–15. |

The issue tracks active work and the PR tracks the candidate and review. Record accepted decisions in DECISIONS, source changes in DATA_SOURCES, design rules in DESIGN_SYSTEM and release evidence in CHANGELOG. Keep HANDOVER short and current. Record lessons in CLAUDE and meetings in TEAM. Link the final PR and verified commit from the next checkpoint.
