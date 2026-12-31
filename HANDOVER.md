# GB Power Map handover

Follow the owner’s current task and [TEAM workflow](TEAM.md#release-workflow). Continue work in place when possible. The planning brief below applies only when planning. A handover grants no permission to edit, post, merge or publish.

## Next Session Brief

**30 December 2026 · What Powers the UK? · v0.20.1 published, then v1.0.0 on 31 December**

[PR 28](https://github.com/adnanr34/gb-power-map/pull/28) published [See what you picked](https://github.com/adnanr34/gb-power-map/commit/3d5c80c6713727a3b31af6ffc3331d40a157cd6f). Start from current main, allowing for later documentation merges. [PR 30](https://github.com/adnanr34/gb-power-map/pull/30) then published v1.0.0, described below. Larger features can now be proposed, one at a time. Check for private work before duplicating it.

Carry the [v0.20.0 evidence handover](https://github.com/adnanr34/gb-power-map/blob/92a7ff6509235d071c5b92f076bc465e32afc12e/reviews/product/v020/HANDOVER.md) forward with the full inherited record below. Check for later entries on `docs/review-evidence`. Read historical instructions in light of newer owner decisions.

Read the [review and open checks](REVIEW.md), [decisions](DECISIONS.md) and [creative plan](CREATIVE.md). The [evidence protocol](https://github.com/adnanr34/gb-power-map/blob/f102cf726c98d426607425ac6457c0fffe3201b2/reviews/README.md) and [entire inherited handover](https://github.com/adnanr34/gb-power-map/blob/f102cf726c98d426607425ac6457c0fffe3201b2/reviews/journey/rc10/HANDOVER.md) remain part of every transfer. Follow newer decisions for current work. Retrieve records directly and keep private evidence private.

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

#### See what you picked · v0.20.1

The owner tried the private candidate on a Pixel 8 Pro and approved publication. Item 116 shipped across 3D and 2D. The release also corrected stale time labels and missed grid instructions, and improved substation selection. See [measured results and limitations](REVIEW.md) and the [release log](CHANGELOG.md).

**Before v1.0**

- Reproduce both failures with six sources at 1% or more. In `roomy`, scene 2 scrolls 11 px at 390 px wide and scene 6 has only 1 px spare in landscape. In `beats_d`, dragging the desktop day slider can shift the control and select the wrong time. Both also occurred on v0.20.0. Preserve the input figures for retesting.
- Recheck the landscape opening at 1.83 million triangles against the 1.80 million portrait reference. No measured landscape station exceeded its limit. Record the owner’s decision on the opening separately.
- Check a [saved snapshot](DATA_SOURCES.md) generated after the release. Compare mapped gas output with the national figure at comparable times and rerun `colours` if the old data caused a night failure. Review the two-hour instruction lookup across live data, replay and snapshots.
- Keep the full [v1.0 gate](TEAM.md#v10) open. Retest fixes, then run A, all six B walkthroughs and C together.

#### v1.0.0 · Ready to share · 31 December 2026 · [PR 30](https://github.com/adnanr34/gb-power-map/pull/30)

Built on `claude/funny-dijkstra-aigkk5` from main `5fef071`. The owner set the scope: final stabilisation, no new features, no publication without separate approval. Application commit `e5ef97452f28d983cc367540eb28d361b94f2635`, page SHA-256 `fe23c75527c2d740c2f8f49aae31819ccaa9064dd6f89b385617bce59dead752`. It replaces `e147b6e`, `7f2f3ad`, `c64fe42` and `a3b9c78`, which ChatGPT reviewed and put on hold. All 105 checks pass. [Results](REVIEW.md), [changes](CHANGELOG.md).

- Both journey faults above are fixed, with the figures that caused them kept in `src/tests/fixtures/`.
- The landscape opening is 1.66 million triangles, within the limit. The 1.83 million reading included the moving clouds' shadows. The opening view after visiting places is over the limit and stays open work.
- A snapshot made after the v0.20.1 release used the corrected code. Page and snapshot agree on every unit.
- ChatGPT's review of v0.20.1's station data arrived the same day. Its findings are fixed or answered in [the review](REVIEW.md#independent-electricity-review). Solar on winter mornings is fixed too.
- ChatGPT's second review, of `e147b6e`, found more faults in the figures. They're fixed and listed in [the review](REVIEW.md#second-electricity-review-of-e147b6e).
- Its third, of `7f2f3ad`, passed the stations and found solar faults. They're [fixed too](REVIEW.md#third-electricity-review-of-7f2f3ad).
- Its fourth, of `c64fe42`, found that repeated and missing readings could give different answers in different views. All views now [share one store](REVIEW.md#fourth-electricity-review-of-c64fe42).
- Its fifth, of `a3b9c78`, found that a blank national figure could turn into zero, and that a wind correction didn't reach the live map. National figures now [share a store too](REVIEW.md#fifth-electricity-review-of-a3b9c78).
- ChatGPT's final review of this build is [CLEAR](https://github.com/adnanr34/gb-power-map/blob/16076b1/reviews/product/e5ef974/README.md). Its minor items are [deferred](REVIEW.md#final-electricity-review-of-e5ef974). Both phones drag at over 50 frames a second.
- The owner approved publication of this exact build on 31 December 2026. The owner accepted the small overruns on the drawing limits for v1.0.0 on 31 December 2026; the limits stay as they are.
- The saved copy of the figures (`tools/snapshot.py`) uses main's code, so its half of the fixes only takes effect after a merge. Check the first one made afterwards.
- Changing the app after this makes a new candidate: run A, all six B walkthroughs and C on it again.
- This file and PHASE5.md were once emptied by a script that opened them for writing before reading them. PR 29 restored them. Check file sizes after every merge.

### Separate open work

Check the current status before acting. Keep these tasks separate. An open issue alone does not require a new review or authorise work.

| Next task | Suggested lead | Return to the owner |
| --- | --- | --- |
| [6 · Model B comparison](https://github.com/adnanr34/gb-power-map/issues/6) | ChatGPT | Selection complete. Preserve the result and any remaining evidence gaps. |
| [2 · Interface](https://github.com/adnanr34/gb-power-map/issues/2) | ChatGPT | Phase 1 accepted. Retain the agreed design. |
| [3 · Pembroke](https://github.com/adnanr34/gb-power-map/issues/3) | Claude Code | Historical PR 1 request. Preserve the later release-specific waiver and remaining evidence gaps. |
| [4 · Future Network](https://github.com/adnanr34/gb-power-map/issues/4) | ChatGPT | Two sourced project examples for Claude to check |

The owner chose Claude’s **Model B** blind as the visual benchmark only. Preserve `claude/amazing-brown-rpsb8z` at [edd8070](https://github.com/adnanr34/gb-power-map/commit/edd8070d52b9401c6ad28e55cdb64ae0eea517ae). Its saved index shows PR 1. Only a later authorised review may rebuild it from source in isolation using `python3 src/tools/build.py`. Follow [current branch rules](DECISIONS.md), ignore historical push instructions and never edit index.html by hand.

### Current responsibilities

- **Claude Code** leads performance, architecture, data integration and [Phases 5 and 6](PHASE5.md). Grid connections, the ordinary gas family and zoom improvements shipped. Claude delivered item 116. Preserve its outline during model changes.
- **ChatGPT** leads product coordination, interface, selection experience, storytelling, Journey, weather requirements and Future Network research. Review readiness independently without changing the candidate. Keep the selected subject visible and treat 80% map visibility as an aim.
- **Owner** decides scope, design, acceptance and publication. Agree changes to shared camera, selection, assets and rendering with one builder. Keep release approval separate.
- Protect the [v1.0 commitments](TEAM.md#v10). Check C passed for v0.20.0 and is next due on the v1.0 candidate alongside A and all six B walkthroughs. Outside participation remains optional.

### Planning deliverable and stopping point

Use the simulated start panel internally. Recommend one visitor outcome, scope, exclusions, risks, evidence, checks and builder. Carry forward existing decisions. For a planning-only request, stop with the recommendation and unresolved owner choices. No implementation, posts or publication.

### Other outstanding records

Check the Ofgem update due by 31 March 2027 and pending battery and station sources. Preserve the [Intertek R66141](https://www.gov.uk/government/publications/household-electricity-survey) follow-up for wash cycles (page 271) and LCD televisions (page 363). For restoration use the last verified release applicable to the incident and the [emergency procedure](TEAM.md#emergency-restoration-only). The earlier v0.19.0 baseline predates both Pembroke releases.

## Ready-to-paste prompts

### Journey creative discussion

```text
Continue planning The Switch for https://github.com/adnanr34/gb-power-map. Read the latest HANDOVER.md, CREATIVE.md and REVIEW.md, then recover the full inherited evidence at docs/review-evidence starting from 92a7ff6509235d071c5b92f076bc465e32afc12e. Verify newer decisions, manifests, main and live directly. Preserve the approved opening, proposed chapter treatments and outstanding checks. Assess on-demand loading against the current phone budget. Planning only. No builds, renders, changes or posting.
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
