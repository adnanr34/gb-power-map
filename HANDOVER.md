# GB Power Map handover

Start with the role and revision in the owner's prompt. The brief below is for planning only. Builders and reviewers follow their named task and the [handover rules](#ready-to-paste-prompts). A handover never grants permission to edit, post, merge or publish.

## Next Session Brief

**Fresh ChatGPT planning session · Phase 0 accepted · Proposed v0.19.1**

Act as Product Development Lead and Creative Director. Use plain English with the Product Owner. Challenge assumptions and explain your recommendation. The goal is an explorable miniature electricity system where the map remains central.

**First check the record.** Verify [main](https://github.com/adnanr34/gb-power-map/tree/main), [live map](https://adnanr34.github.io/gb-power-map/), open issues and PRs. Report changes since the checkpoint. Allow subsequent documentation-only merges. Stop if the published app differs unexpectedly or the brief conflicts with a newer decision. Say what you actually inspected, including whether you could see the 3D scene. Software rendering cannot establish real phone speed.

Read [TEAM](TEAM.md), [ROADMAP](ROADMAP.md), [AGENTS](AGENTS.md), [CLAUDE](CLAUDE.md), [README](README.md), [PRODUCT_VISION](PRODUCT_VISION.md), [DESIGN_SYSTEM](DESIGN_SYSTEM.md), [DECISIONS](DECISIONS.md), [DATA_SOURCES](DATA_SOURCES.md), [CHANGELOG](CHANGELOG.md), [PANEL](PANEL.md) and both [issue](.github/ISSUE_TEMPLATE/task.md) and [PR](.github/pull_request_template.md) templates.

### Verified starting point

- The owner accepted [PR 5](https://github.com/adnanr34/gb-power-map/pull/5) after all 12 corrections. Reviewed head on `docs/shared-project-workflow` was [b53d563](https://github.com/adnanr34/gb-power-map/commit/b53d5636a36044c40dc9e2f1269cfa7f4c999d3f). The same-session recheck was a one-time exception. Future rechecks use fresh sessions.
- [Merge c3d281f](https://github.com/adnanr34/gb-power-map/commit/c3d281fd80ab901062e504300df8e18b49a5481f) changed documentation and templates only. [Pages succeeded](https://github.com/adnanr34/gb-power-map/actions/runs/51684717868). The owner accepted verification on 24 December 2026.
- Both the homepage and a fresh index download matched [3f57ede](https://github.com/adnanr34/gb-power-map/commit/3f57ede63861e87eee311d2e2134f8cae2142a7a) byte for byte, v0.19.0 plus unnumbered [PR 1](https://github.com/adnanr34/gb-power-map/pull/1). Each was 1,176,614 bytes with SHA-256 `a03b3a4da931d4e40da7f9d3fd4e762b10b174a664595d1c50ea81c7fee9769c`. PR 1 had selected software-rendered and zoom/filter checks. Full release checks and real-device speed remain unverified.
- Branch protection was off at this checkpoint. Never push directly to main. The PR 5 description and issue 6 comment were approved as drafts only. Ask before posting to GitHub.

### Separate open work

Check status only. Do not start these tasks.

| Next task | Suggested lead | Return to the owner |
| --- | --- | --- |
| [6 · Model B follow-up](https://github.com/adnanr34/gb-power-map/issues/6) | ChatGPT | Independent review of the selected prototype, including intermediate zoom and mobile performance evidence |
| [2 · Interface](https://github.com/adnanr34/gb-power-map/issues/2) | ChatGPT | Three comparable layouts and a recommendation before implementation |
| [3 · Pembroke](https://github.com/adnanr34/gb-power-map/issues/3) | Claude Code | Independent read-only review of PR 1, risks and missing evidence |
| [4 · Future Network](https://github.com/adnanr34/gb-power-map/issues/4) | ChatGPT | Two sourced project examples for Claude to check |

The owner chose Claude’s **Model B** blind as the visual benchmark only. Preserve `claude/amazing-brown-rpsb8z` at [edd8070](https://github.com/adnanr34/gb-power-map/commit/edd8070d52b9401c6ad28e55cdb64ae0eea517ae). Its saved index shows PR 1. Only a later authorised review may rebuild it from source in isolation using `python3 src/tools/build.py`. Follow [current branch rules](DECISIONS.md), ignore historical push instructions and never edit index.html by hand.

### Planning deliverable and stopping point

1. Run the simulated start meeting in TEAM. Assess whether Pembroke is still the right priority. Include the strongest case against it and whether a read-only assessment should precede integration. Keep the published site review separate from the prototype assessment.
2. Propose one goal, exclusions, risks, measurable acceptance criteria, preview and test plan, roles and session order. Consider Claude Code building and ChatGPT reviewing on proposed branch `feature/pembroke-v0.19.1`. No candidate or preview exists at this checkpoint. Exclude shared gas, Staythorpe, other sites, interface, journey, Future Network and unrelated architecture. Retain item 112 follow-ups.
3. Use ROADMAP and DESIGN_SYSTEM for detail. Cover the five-unit silhouette, terrain, coast, lighting, overlap, intermediate zoom, selection and gas filtering. Require matched day/night views across styles, phone and desktop, private interaction, 2D and accessibility. Compare loading and frame costs with PR 1, consider wider rollout costs and identify missing device evidence. Keep PR 1 live if the candidate falls short.
4. Explain effects on real visitor testing, v0.20.0 and v1.0. Preserve checks A, B and C as applicable, six visitor perspectives, 90% selection accuracy, connected visible lines, three to five real visitors and the existing backlog. A previous 960 × 640 view suggested about 35% panel coverage. Treat 80% visibility as an aim alongside usable controls and subject visibility. Check the Ofgem deadline of 31 March 2027 and outstanding battery and station sources.
5. Present decisions and **stop for planning approval**. No edits, branch creation, prototype builds, issue work, posts, merging or publication. After approval, present appropriate concepts and obtain design decisions before providing a short builder prompt. The builder must separately explain the work and wait for the owner's go-ahead.

### Six points carried forward

For a later approved documentation batch. No action in planning.

1. Distinguish the owner-verified [v0.19.0](https://github.com/adnanr34/gb-power-map/commit/e25e549c48c62222a9f9591e08012f3c668f8395) restoration reference from published PR 1. Restoring the former would remove PR 1 and requires explicit permission.
2. Clarify owner-only Cloud preview access and check the owner can open the link.
3. Use a full GitHub address for DESIGN_SYSTEM in the PR template.
4. Reconcile the interface decision wording with proposed Pembroke-first sequencing.
5. Use “aim” for 80% visibility and specify Model B only, excluding shared gas, in the roadmap row.
6. Record [Intertek R66141](https://www.gov.uk/government/publications/household-electricity-survey) evidence. Page 271 reports half of wash cycles below 0.5 kWh. Page 363 reports 199 kWh/year for LCD televisions.

## Ready-to-paste prompts

### Reusable planning prompt

```text
Act as my Product Development Lead and Creative Director for https://github.com/adnanr34/gb-power-map.
Read HANDOVER.md on main first. Verify the current project state and follow its Next Session Brief for planning only.
Use plain English. Stop for my approval. No edits, builds, posts, merges or publication.
```

### How to hand over

At every transition the outgoing assistant checks the latest refs, updates the authorised task record and supplies one short, filled-in block. Keep the complete context in the brief and linked records. The owner never assembles a prompt.

- Keep the next planning brief on main through reviewed PRs. Prepare its successor in the release PR, mark unknown merge evidence pending and link to the release record. Verify actual deployment and owner acceptance before handing over. Batch later file updates under TEAM step 14.
- For active tasks use the named issue, PR or branch brief. Include scope, risks, decisions, exclusions, acceptance criteria, exact revisions, evidence, untested areas, findings, next action and stopping point there. Keep parallel work separate. Send private preview links only in chat.
- During read-only work or without posting permission, leave GitHub untouched. Include any missing decisions, findings and links directly in the short prompt. If the record is inaccessible or stale, report the gap before proceeding. Never infer permission from a branch or task description.
- For each task prompt name the assistant, session type, role, repository, task link, branch, exact commit and authority limit. Include the base for reviews and the previous commit for rechecks. Verify refs before acting. Fill all details yourself.

| Destination | Instructions to include |
| --- | --- |
| Fresh builder | Summarise the approved scope, risks and tests. Wait for separate permission before editing. Follow TEAM through preview and review handoff. |
| Fresh other assistant | Review the pinned diff read-only. Check evidence, report ranked findings and provide a return prompt for the original builder. No edits or posts. |
| Original builder | Address only agreed findings, retest and refresh evidence. Provide the new commit and a fresh independent recheck prompt. |
| Fresh independent recheck | Review corrections against prior findings and the full candidate against its base. Return results and a short return prompt. Stop for owner acceptance and separate explicit merge permission. |
