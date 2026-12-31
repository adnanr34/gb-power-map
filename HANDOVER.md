# GB Power Map handover

**31 December 2026 · Independent electricity recheck of a3b9c78** — [Report](reviews/product/a3b9c78/README.md) · [Reproduction](reviews/product/a3b9c78/EVIDENCE.md) · [Handover](reviews/product/a3b9c78/HANDOVER.md). HOLD for national blanks and wind revisions arriving through replay. Earlier results remain historical.

**31 December 2026 · Independent electricity recheck of c64fe42** — [Report](reviews/product/c64fe42/README.md) · [Reproduction](reviews/product/c64fe42/EVIDENCE.md) · [Handover](reviews/product/c64fe42/HANDOVER.md). HOLD for conflicting publications and solar fallback. Earlier reviews remain historical.

**31 December 2026 · Independent electricity recheck** — [Report](reviews/product/7f2f3ad/README.md) · [Reproduction](reviews/product/7f2f3ad/EVIDENCE.md) · [Handover](reviews/product/7f2f3ad/HANDOVER.md). HOLD 7f2f3ad. The mapped station tests passed. Solar and Journey discrepancies remain.

**30 December 2026 · Independent electricity follow-up** — [Report](reviews/product/e147b6e/README.md) · [Reproduction](reviews/product/e147b6e/EVIDENCE.md) · [Handover](reviews/product/e147b6e/HANDOVER.md). Hold e147b6e pending corrections and retest. This finding applies to the reviewed revision only.

**30 December 2026 · Independent v1.0 review** — [Engineering brief](reviews/product/v100/BRIEF.md) · [Report](reviews/product/v100/README.md) · [Evidence](reviews/product/v100/EVIDENCE.md) · [Handover](reviews/product/v100/HANDOVER.md). Continue qualification. Two essential data issues remain at review time. Earlier instructions below are historical.

[30 December 2026 · v0.20.0 review and next steps](reviews/product/v020/HANDOVER.md). Item 116 precedes v1.0 qualification. The Switch opening is approved. Earlier candidate holds and planning prompts below are historical.

[Journey creative review](reviews/journey/rc10/README.md) · [Historical rc.10 handover](reviews/journey/rc10/HANDOVER.md). Switch-first opening approved. Next is a written mobile storyboard only. Claude’s performance work remains separate.

Adaptive Selection · [rc.10 private candidate](reviews/adaptive-selection/rc10/README.md) · [Adaptive Selection handover](reviews/adaptive-selection/rc10/HANDOVER.md). Built on published rc.9 for performance checks. No publication permission.

Follow the owner’s current task and [TEAM workflow](TEAM.md#release-workflow). Continue work in place when possible. The planning brief below applies only when planning. A handover grants no permission to edit, post, merge or publish.

## Next Session Brief

**Phase 1 accepted · What Powers the UK? · v0.20.0-rc.2**

Act as Product Development Lead and Creative Director. Use plain English with the Product Owner. Challenge assumptions and explain your recommendation. The goal is an explorable miniature electricity system where the map remains central.

**First check the record.** Verify [main](https://github.com/adnanr34/gb-power-map/tree/main), [live map](https://adnanr34.github.io/gb-power-map/), open issues and PRs. Report changes since the checkpoint. Allow subsequent documentation-only merges. Stop if the published app differs unexpectedly or the brief conflicts with a newer decision. Say what you actually inspected, including whether you could see the 3D scene. Software rendering cannot establish real phone speed.

Read [TEAM](TEAM.md), [ROADMAP](ROADMAP.md), [AGENTS](AGENTS.md), [CLAUDE](CLAUDE.md), [README](README.md), [PRODUCT_VISION](PRODUCT_VISION.md), [DESIGN_SYSTEM](DESIGN_SYSTEM.md), [DECISIONS](DECISIONS.md), [DATA_SOURCES](DATA_SOURCES.md), [CHANGELOG](CHANGELOG.md), [PANEL](PANEL.md) and both [issue](.github/ISSUE_TEMPLATE/task.md) and [PR](.github/pull_request_template.md) templates.

### Verified starting point

- [PR 15](https://github.com/adnanr34/gb-power-map/pull/15) published Phase 1 with Marchwood at `2d23776`. The owner accepted the interface. The wider Journey story is a separate creative task. Station timestamps remain a separate question.
- Use the [efficient working defaults](TEAM.md#efficient-working-defaults). For an ideas-only request, keep the release planning checklist for when the owner requests a development plan.

#### Earlier Pembroke trial

- [PR 8](https://github.com/adnanr34/gb-power-map/pull/8) published the integrated Pembroke model from `feature/pembroke-v0.19.1` at `1bb3708174012f658b6671be9622cf541469af3b`. [Merge 1597f27](https://github.com/adnanr34/gb-power-map/commit/1597f2720fe977f8fab3fe7f8a84f00dcbaf3e52) passed [Pages deployment](https://github.com/adnanr34/gb-power-map/actions/runs/51698700565). The homepage and cache-busted page matched the candidate byte for byte, SHA-256 `71330c5a7844932d01402e1a61a0b6506efd62762970279da8804de3196aded2`. The station asset matched too. The owner confirmed it works.
- The owner waived independent review for this release. Older-phone speed remains unmeasured. Use the published model as the benchmark. Do not repeat the comparison or integration as a prerequisite to new work.
- The [Phase 0 record](DECISIONS.md) is historical. The PR 5 description and issue 6 comment remain drafts only. Ask before posting.

### Separate open work

Check the current status before acting. Keep these tasks separate. An open issue alone does not require a new review or authorise work.

| Next task | Suggested lead | Return to the owner |
| --- | --- | --- |
| [6 · Model B comparison](https://github.com/adnanr34/gb-power-map/issues/6) | ChatGPT | Selection complete. Preserve the result and any remaining evidence gaps. |
| [2 · Interface](https://github.com/adnanr34/gb-power-map/issues/2) | ChatGPT | Phase 1 accepted. Retain the agreed design. |
| [3 · Pembroke](https://github.com/adnanr34/gb-power-map/issues/3) | Claude Code | Independent read-only review of PR 1, risks and missing evidence |
| [4 · Future Network](https://github.com/adnanr34/gb-power-map/issues/4) | ChatGPT | Two sourced project examples for Claude to check |

The owner chose Claude’s **Model B** blind as the visual benchmark only. Preserve `claude/amazing-brown-rpsb8z` at [edd8070](https://github.com/adnanr34/gb-power-map/commit/edd8070d52b9401c6ad28e55cdb64ae0eea517ae). Its saved index shows PR 1. Only a later authorised review may rebuild it from source in isolation using `python3 src/tools/build.py`. Follow [current branch rules](DECISIONS.md), ignore historical push instructions and never edit index.html by hand.

### Current responsibilities

- **Claude Code leads phases 5 and 6**, infrastructure, landscape and environment, from the latest main. Staythorpe (v0.19.2), smaller models (v0.19.3), grid connections (v0.19.4) and Marchwood on its waterfront (v0.19.5) are published. Shoreham, Great Yarmouth, Coryton and Langage follow in v0.20.0-rc.3 ([PR 18](https://github.com/adnanr34/gb-power-map/pull/18)); 15 ordinary gas stations remain. Small-screen, panel and accessibility fixes to the shared interface follow in v0.20.0-rc.4 ([PR 19](https://github.com/adnanr34/gb-power-map/pull/19)), which lists them for ChatGPT. [PHASE5](PHASE5.md) gives the order. Avoid unrelated interface changes, tell the owner about any change that affects the shared interface or camera, and get approval before publishing.
- **ChatGPT leads the interface and journey.** Treat 80% map visibility as an aim. Preserve accessibility, search, selection, live controls and 2D. Keep changes separate from Claude’s model work.
- Protect the existing v1.0 commitments. Outside feedback is optional for all releases. Prioritise the owner’s experience, address observed obstacles, aim for at least 90% correct taps and clicks and verify connected, visible lines. Run the scheduled v0.20.0 audit. Preserve the six simulated perspectives, the backlog and checks A–C.

### Planning deliverable and stopping point

Use the simulated start panel internally. Recommend one visitor outcome, scope, exclusions, risks, evidence, checks and builder. Carry forward existing decisions. For a planning-only request, stop with the recommendation and unresolved owner choices. No implementation, posts or publication.

### Other outstanding records

Check the Ofgem update due by 31 March 2027 and pending battery and station sources. Preserve the [Intertek R66141](https://www.gov.uk/government/publications/household-electricity-survey) follow-up for wash cycles (page 271) and LCD televisions (page 363). For restoration use the last verified release applicable to the incident and the [emergency procedure](TEAM.md#emergency-restoration-only). The earlier v0.19.0 baseline predates both Pembroke releases.

## Ready-to-paste prompts

### Journey creative discussion

```text
Act as my Product Development Lead and Creative Director for What Powers the UK? (https://github.com/adnanr34/gb-power-map). Phase 1 was published in PR #15 and I accepted it. Claude leads infrastructure and landscape.

Start with a short creative discussion about Your Power’s Journey. How could switching on a kettle lead to one delightful discovery about Britain’s shared grid? Keep the kitchen opening and ending. Give me two brief ideas in plain English, recommend one and end with one decision. Use tools only where needed. No renders, code, GitHub posts or publication yet.
```

### Reusable planning prompt

```text
Act as my Product Development Lead and Creative Director for https://github.com/adnanr34/gb-power-map.
Read HANDOVER.md on main first. Verify the current project state and follow its Next Session Brief for planning only.
Use plain English. Stop for my approval. No edits, builds, posts, merges or publication.
```

### How to hand over

Keep routine discussions, tests and fixes with the builder. Use the authorised issue, PR or branch brief as the shared record. If posting is not authorised, keep the record in chat. Share private previews directly with the owner.

When work actually moves, the outgoing assistant verifies the references and supplies one short, complete block. Link to the record and fill in anything missing. Include the repository and live links, task, role, branch, base and exact candidate where available, approved decisions, scope, exclusions, risks, checks, evidence, unresolved issues, next action and authority limits. A reviewer gets the exact comparison and specific risk. Include previous findings for a targeted follow-up.

The receiving assistant reads the record directly. If access fails, explain the gap once. Never ask the owner to write technical prompts, carry routine messages back and forth or start a new session for a minor correction.
