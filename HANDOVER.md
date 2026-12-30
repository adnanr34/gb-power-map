# GB Power Map handover

Follow the owner’s current task and [TEAM workflow](TEAM.md#release-workflow). Continue work in place when possible. The planning brief below applies only when planning. A handover grants no permission to edit, post, merge or publish.

## Next Session Brief

**What Powers the UK? · v0.20.0 is live · v0.20.1 is a private candidate · next formal release v1.0.0**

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

#### Pins, dots and smoother phones: v0.20.0-rc.12

- **v0.20.0-rc.12** ([PR 25](https://github.com/adnanr34/gb-power-map/pull/25)) combines the pins and dots (rc.10), their fixes (rc.11) and the drawing savings in `src/parts/smooth.js`. The owner signed it off on 28 December 2026, without speed readings from the Pixel 8 Pro or Galaxy S23 Ultra.
- The [changelog](CHANGELOG.md) has the timings and checks. Close to a station a frame takes about a third less time on a test computer; the opening view is about level.
- What it left open is built in v0.20.0 below.

#### Easy to explore: v0.20.0

- **v0.20.0** ([PR 26](https://github.com/adnanr34/gb-power-map/pull/26)) is built on rc.12. The owner signed it off on 30 December 2026 after trying it on a phone. The owner chose the three pin designs from mock-ups: places before lines, a pylon and joined dots for lines and cables, and pins 14 to 34 dots wide by live output.
- The five small faults, named here because no earlier record did: the search list ran off short, wide screens; closed stations came above working ones in search; a station at rest read "0 MW declared"; paired stations didn't list each capacity; and journey scenes 2 and 6 could scroll on a phone.
- The slow-connection test found three more, all fixed: a fonts service that never answers left the page blank; if the 3D software failed, the loading screen stayed for ever; and if Elexon never answered, the map kept its built-in figures. The [changelog](CHANGELOG.md) has the results.
- **Next: v0.20.1**, a gold outline round whatever is selected ([ROADMAP](ROADMAP.md) item 116). The owner authorised building and testing it privately on 30 December 2026. It's a local candidate waiting for the owner's review: it's backed up on the branch `claude/exciting-carson-s973tt`; nothing is merged or published. After it comes a final check-over, then v1.0.0, with checks A, B and C on one version. Larger work waits until after v1.0.
- **When v0.20.1 is published:** the half-hourly snapshot job runs from main, so the saved figures keep missing grid instructions until then. Afterwards check that its gas stations add up to nearly the national gas figure. On some nights `colours` fails until the job has the fix.
- **For the check-over before v1.0** (all in v0.20.0 too, and each depends on the day's figures): with six sources at 1% or more, journey scene 2 scrolls 11 pixels on a 390-wide phone and scene 6 sideways has 1 pixel to spare (`roomy`); on a computer the day slider shifts sideways while it's dragged, so it lands on the wrong time (`beats_d`).
- **Known and left for the owner:** held sideways, the opening view draws 1.83 million shapes on v0.20.0 and v0.20.1 alike (limit 1.80, set for a phone held upright). No station goes over its limit held sideways any more.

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

- **Claude Code leads phases 5 and 6**, infrastructure, landscape and environment, from the latest main. Staythorpe (v0.19.2), smaller models (v0.19.3), grid connections (v0.19.4) and Marchwood on its waterfront (v0.19.5) are published. Shoreham, Great Yarmouth, Coryton and Langage follow in v0.20.0-rc.3 ([PR 18](https://github.com/adnanr34/gb-power-map/pull/18)); Seabank, Didcot B, Saltend and Little Barford follow in v0.20.0-rc.5 ([PR 20](https://github.com/adnanr34/gb-power-map/pull/20)); Peterhead, Grain, Connah's Quay and Severn Power follow in v0.20.0-rc.7 ([PR 22](https://github.com/adnanr34/gb-power-map/pull/22)), signed off by the owner on a Pixel 8 Pro on 28 December 2026 and not yet tried on the Galaxy S23 Ultra. The last 7 ordinary gas stations follow in v0.20.0-rc.8 ([PR 23](https://github.com/adnanr34/gb-power-map/pull/23)), signed off by the owner on 28 December 2026 and not yet tried on a real phone. Smooth zooming on phones follows in v0.20.0-rc.6 ([PR 21](https://github.com/adnanr34/gb-power-map/pull/21)), signed off by the owner on a Pixel 8 Pro on 27 December 2026 and not yet tried on the Galaxy S23 Ultra. Two journey texts scroll slightly with some data, in the live version too (see the changelog). Seabank's capacity is corrected to 1,205 MW in v0.20.0-rc.8. Its phone budget has room again in drawing steps, but the page to download is 1,443 of 1,500 KB. **Phone speed comes first** ([budget](ROADMAP.md), A3), and new stations must fit it. Small-screen, panel and accessibility fixes to the shared interface follow in v0.20.0-rc.4 ([PR 19](https://github.com/adnanr34/gb-power-map/pull/19)), which lists them for ChatGPT. [PHASE5](PHASE5.md) gives the order. Avoid unrelated interface changes, tell the owner about any change that affects the shared interface or camera, and get approval before publishing.
- **ChatGPT leads the interface and journey.** Treat 80% map visibility as an aim. Preserve accessibility, search, selection, live controls and 2D. Keep changes separate from Claude’s model work.
- Protect the existing v1.0 commitments. Outside feedback is optional for all releases. Prioritise the owner’s experience, address observed obstacles, aim for at least 90% correct taps and clicks and verify connected, visible lines. The v0.20.0 audit (check C) is done; the next is due with v1.0.0. Preserve the six simulated perspectives, the backlog and checks A–C.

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
