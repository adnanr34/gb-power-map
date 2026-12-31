# The development team

Set up on 2026-12-23 at the owner's request. The team checks the direction at the start of every release, and takes lessons at the end.

## Release workflow

**One builder owns the work from proposal to verification.** Keep routine work in the same session. Use a new session when context is lost, the owner asks or someone else actually needs to take over. The owner should never have to relay technical discussions, compose prompts or approve the same decision twice.

ChatGPT/Codex leads product planning, creative direction, interface design, storytelling and Future Network research. Claude Code leads infrastructure models, landscape, architecture, data integration and performance. Either can build within the agreed scope. The Product Owner decides scope, design, spending, rollout, merge and publication.

**Owner decision on testing.** This is a personal learning project that the owner may share later. The owner is the primary user. Outside feedback is welcome whenever available, with no minimum number of participants. No release, including v1.0, depends on recruiting visitors. This supersedes older testing plans. Keep technical checks, simulated walkthroughs and publication approvals in place. Report simulated findings separately from observations of people using the map.

### Efficient working defaults

- Start creative discussions in plain English. Agree on a shortlist before rendering and refine one preferred prototype unless the owner asks for comparisons.
- Use tools to resolve a specific question or check a result. Reuse verified work while its inputs are unchanged. Check affected features during development, run the required release checks together on the candidate and retest what fixes could affect. Keep all accessibility, safety and approval requirements.
- Group related changes and routine documentation with the next suitable release. Resolve routine issues independently. Avoid duplicate investigations, repeated handovers and reviews beyond the rules below.
- Keep updates short. Explain the recommendation and end with the decision needed to proceed or conclude. If nothing remains, say so without proposing another task.
- For a fresh chat, carry forward the last accepted result, any relevant open question and the immediate task. Use the [short starting prompts](HANDOVER.md#ready-to-paste-prompts) when helpful.

### Parallel work on Phases 1, 5 and 6

- **Phase 1 · ChatGPT/Codex** owns the interface, navigation and opening experience. The published name is **What Powers the UK?** Its electricity figures currently cover Great Britain. Keep that coverage clear until Northern Ireland is included.
- **Phases 5 and 6 · Claude Code** owns infrastructure, landscape and environment. Keep interface edits limited to what the phase needs. Each builder starts from current main on a separate branch and can continue while the other phase is in progress.
- **Shared changes.** Read the latest merged work before building. In the existing change description, flag any changes to camera behaviour, model scale, selection, shared controls or the build process. Name the affected files and behaviour. Use the repository record so the owner need not relay messages.
- **Integration.** ChatGPT/Codex incorporates published changes into active private interface previews, preserves the previous preview and rebuilds from the combined source. Check the opening views, station selection, mobile gestures and affected infrastructure before presenting the combined preview. The release workflow below still applies, including separate permissions for posting and publishing.

### From idea to release

1. **Agree the outcome.** Check main, the live app, open issues and PRs, prior decisions and real feedback. Run the start panel below internally. Recommend one outcome, exclusions, risks and measurable checks. Show comparable concepts where helpful. Record the owner's scope and design choices. Before building, explain the changes and uncertainties in plain English and wait for the owner's explicit go-ahead. Planning alone does not authorise development. Carry forward decisions already made.
2. **Build and check.** Use a dedicated branch from current main. Record the base, builder and files in scope. Preserve prototypes and the data branch. Never push directly to main. For parallel work, isolate changes, coordinate shared files and rebuild generated output from combined source. If main changes, check for conflicts and repeat affected tests. Keep audit builds private.
3. **Finish the work.** Update the version and draft changelog for app releases. Build from source, verify clean regeneration, run [roadmap checks](ROADMAP.md) A in full, B at the specified depth and C when due, plus item checks. Fix in-scope defects and retest without waiting for another planning round. Apply the review rule below. Bundle remaining choices in one plain-English recommendation. Ask again only for a meaningful change to scope, cost, design or risk, a genuine blocker or an outstanding approval.
4. **Show the result.** Provide the [required preview](DESIGN_SYSTEM.md), exact candidate, results, gaps and rollback plan. Separate measured results from simulations. Failed or missing checks stay visible. Record acceptance. If the owner requests changes, update the same branch and preview and highlight what changed. Preserve all unaffected decisions.
5. **Publish only with permission.** Obtain permission before posting on GitHub. Use a pull request. Keep AI model names and IDs out of commit messages. Acceptance or positive feedback alone never authorises merging or publishing. Require explicit owner permission for the exact candidate and intended destination. Recheck base and head immediately before merging. Stop on drift. Reconcile the changes, rerun affected checks and renew approval for a changed candidate. A main merge deploys Pages. Tags and public mirrors need separate authority.
6. **Verify and finish.** Follow [CLAUDE.md](CLAUDE.md) to check Pages and the live feature. Compare the sizes of all files with the previous commit, because a merge has emptied documents before. Report discrepancies and propose a repair or restoration if needed. Record the URL, time, merged commit, evidence, gaps and lessons in the authorised task record or chat. Run the end panel internally. Include planned documentation in the release PR and batch final links and routine updates into the next suitable change. After owner verification, stop. No automatic next task or handover.

**Documentation only.** A direct request to update documents authorises drafting those changes. Check links, consistency and changed paths. Skip the application build, version bump, simulated release meetings and routine second review. Keep GitHub and merge permissions. After a documentation merge verify that the served application is unchanged.

### When to seek a second opinion

- **Default:** the builder checks routine work, including documentation, layout, individual model or landscape changes and local fixes. A large diff alone does not trigger review.
- **Exception:** use an independent read-only review for high-risk changes such as electricity calculations, live data integrity, major shared architecture, or when the owner requests it. Identify the specific risk early. If the other assistant is unavailable, explain the remaining risk once and recommend a way forward. Only the owner can waive that review. Record the waiver for that change only. Never present an automated check as independent review.
- **One pass:** the other assistant reviews the exact base and candidate, tests the relevant behaviour and returns one ranked report with evidence, reproduction steps and unknowns. The builder owns fixes, records outcomes and reruns affected checks. Defer preferences and unrelated ideas. A further review is limited to a material unresolved or newly introduced high risk, or an explicit owner request. Never restart the full cycle for routine corrections. Escalate an unresolved decision once with a recommendation.
- **Only hand over when needed.** Use [one short prompt](HANDOVER.md#ready-to-paste-prompts) if work actually changes hands. Read shared records directly. Never require a return prompt just to continue.

## Emergency restoration only

If the live app breaks, identify the failure, last verified commit and impact of reverting. Obtain one explicit owner instruction to restore and publish that exact version. On a dedicated branch from current main restore only the application and its matching assets and source. Verify the rebuilt output against that version, preserve unrelated work and merge only the dedicated restoration PR. Stop if the target, scope or base changes or an exact match fails. Never bypass repository protections.

Verify Pages immediately, record the incident and evidence, and arrange one immediate independent read-only review of the restoration. No new fixes, design changes or features qualify. Permanent repairs follow the normal workflow.

## Planning panel

**The following perspectives are simulated by the assistant running the meeting.** They make sure each question gets asked from every side. They can't replace real visitors, and they don't cost anything extra.

## Who's on it
| Role | Cares about | Always asks |
|---|---|---|
| **Owner** (a real person) | The vision | Has the final say on everything |
| **Product lead** (runs the meeting) | Direction and size | "Does this get us closer to the goal, or is it just a good idea?" |
| **Visitor champion** | The people using the map | "Would a first-time visitor notice, understand and enjoy this?" |
| **Electricity expert** | Facts and honest labels | "Is it true, checked and clearly marked if estimated?" |
| **Engineer** | Effort, speed, risk | "What's the simplest way, and what could it break?" |
| **Quality lead** | Faults and checks | "How do we know it works? What are we leaving broken?" |

## What the team decides
- **The team recommends** the order of work, what goes in a release, splitting one that's too big, moving items later, and whether something is a release, an improvement or an idea.
- **The owner also decides** the v1.0 goal, dropping something the owner asked for (the team may propose moving it later and must say why), anything that costs money, and whether to start building.
- The owner can overrule any decision, at any time, without giving a reason.

## What counts as a release
| | What it is | Number | Example |
|---|---|---|---|
| **Formal release** | Visitors can do or understand something **new** | The middle number goes up: v0.19.0 | The ride home |
| **Improvement** | Something already released gets **fixed or made clearer**. Nothing new to learn | The last number goes up: v0.19.1 | Colour-blind colours for the lights |
| **Idea** | Anything else, however good | None, until a start meeting picks it | A label for each nation |

If it's hard to tell, ask: "Would we tell a visitor about it as something new to try?" If yes, it's a formal release.

**A formal release** has one goal in one sentence, a start meeting, the owner's go-ahead, checks A and B (and C when due), a change log entry, an end meeting, and the owner's "verified".

**An improvement** has at most five fixes, fits in one development session, and gets A in full, B under the focused testing rules and C when due. Its start and end meetings are a line or two each.

**No more than two improvements follow a formal release.** After that, move on, and put what's left on the list. Wrong figures, a broken page or something a visitor can't use take priority under the same workflow and don't count towards the two.

## v1.0

The owner approved item 116 followed by final qualification on 30 December 2026. Claude delivered the outline in v0.20.1. The next review covers the [remaining checks](HANDOVER.md). ChatGPT leads weather requirements with Claude responsible for environmental rendering. See [the review](REVIEW.md) for evidence limits. Preserve the [creative plan](CREATIVE.md) outside this release.
> A first-time visitor can follow electricity to their own kettle, explore the map and trust the figures, on a phone or a computer.

It's ready when:
- [x] the journey is finished, from the kitchen and back to it (v0.19.0)
- [x] people can select what they meant to: at least 90% of taps and clicks right (it was 63% of taps on v0.17.1; on v0.20.0, all 92 simulated taps and 109 clicks reached the target or offered it in a list) (v0.20.0)
- [x] lines and cables join up and can be seen (v0.20.0)
- [x] checks A, all six B walkthroughs and C all pass on the same final v1.0 candidate (`e5ef974`, 31 December 2026, with the drawing overruns the owner accepted; [results](REVIEW.md))

## The start meeting (before any building)
Read this file, ROADMAP.md, the lessons CLAUDE.md points to for this work, and anything the owner or real visitors have said since. Then:
1. **Goal:** say the release's goal in one sentence. If that's impossible, it's too big or unclear.
2. **Direction:** is this still the right next step towards v1.0? What has changed?
3. **Each role speaks**, from evidence (a test result, the code, the owner's words, a real visitor), not taste.
4. **The case against:** write down the best argument for not doing it, or for doing something else.
5. **Recommend** what's in, what's out, whether it's a release or an improvement, and whether to split it.

The owner gets the result in the plain-English summary, with any changes to the plan first. **Nothing is built until the owner agrees.**

## The end meeting (after publishing)
1. Did it meet its goal? Say what shows it.
2. What went well, what went wrong, and what surprised us?
3. **Lessons:** add them to the file for their subject ("Lessons learned" in CLAUDE.md lists them), and remove any that are no longer true.
4. **New ideas** go on the "After v1.0" list, unless something is broken or confusing.
5. **Suggest changes to the roadmap** and give reasons. The owner sees them in the release report.
6. Tick off anything done under v1.0 above.

## Keeping it useful
- A meeting is a page at most. If every role agrees straight away, look harder for the case against.
- Comments from the simulated visitors are clues. On their own they can't add a release; a real person's or the owner's can.
- Add each meeting to the log below in ten lines or fewer, newest first.

## Meeting log

### After v0.19.1 — Simplify collaboration

- The owner confirmed the published Pembroke map works. Physical-device benchmarking remains outstanding.
- Keep routine testing and fixes with one builder. Reserve independent review for the risks above. The meetings below record earlier practice.

### v1.0.0 candidate (30 December 2026, not published)

- **Goal:** a private v1.0.0 candidate the owner can try on a phone, qualified on one exact build. Nothing new to learn. The owner set the scope and asked for no new features.
- **The case against:** v0.20.1 already works. Answer: its journey cards overflowed on some days, its day slider could land on the wrong time, and the opening view grew heavier with every place visited.
- Both journey faults came from words whose length changes with the day. They're fixed at the cause and repeatable from saved figures.
- The landscape reading of 1.83 million was a measuring mistake. A larger one had been missed: the opening view after exploring reached 2.10 million upright. It's now 1.84, still over the limit of 1.80.
- The v0.20.1 station data fix went out with no independent review. ChatGPT's came the same day: it confirmed the fix and found two serious faults beside it, both now fixed. Get the second opinion before publishing, not after.
- Reading what the simulated colour-blind visitor was shown led to a bigger fault: solar read 0% on winter mornings, when it's really up to about 10% of supply. The owner asked for it to be fixed in this candidate.
- The pins were called the likely cause of slow dragging from test-computer figures. The owner's phone showed otherwise. Name a cause only once leaving it out has fixed the fault.
- The independent electricity review ended CLEAR and both phones passed on 31 December. Next: the owner's decision on publishing.

### v0.20.1 (30 December 2026)

- **Goal:** whatever you select is clearly marked, close up and from far out (item 116). The owner chose the look and authorised a private build. They tried it on a Pixel 8 Pro and approved publishing the same day.
- Four suspected faults were tested on v0.20.0 before anything was changed. The release corrected stale labels in the journey and on cards, and improved substation selection. The fourth, shadow budgets sideways, no longer happens at stations.
- A failing colour check led to a fault in the live data: the old two-minute query missed grid instructions, so some running stations read "Not running". It's in v0.20.0 too. The owner asked for it to be fixed in this candidate, and the correction shipped.
- Next: the check-over, then v1.0.0 with checks A, B and C on one version.

### After v0.20.0 (30 December 2026)

- It met its goal: none of 201 taps and clicks picked the wrong place, and lines now have symbols of their own.
- Trying it on a phone led to the next step: a selected place should stay marked close up (v0.20.1, item 116).
- Making services refuse or never answer found three faults that slowing the connection didn't: a blank page, an endless loading screen and old figures.
- "Five small faults" were handed over without names, so they had to be found again. Name every open fault in HANDOVER.md.
- Kept for after v1.0: a line in the help about pin sizes, lists that start on the first place, towns grouped in long lists.

### After v0.20.0-rc.12 (built 28 December 2026)

- Fewer shapes didn't mean faster everywhere: the gain was close up, and the opening view stayed level. Time real drawing as well as counting shapes.
- Two faults hid behind passing tests until the code review: smeared shadows in one art style, and a safety net that switched itself off.

### After v0.20.0-rc.8 (built 28 December 2026, overnight)

- Checking the first four stations in full before starting the last three kept faults small and easy to trace.
- Measuring only the usual three places hid two new stations over the phone limit. Measure every place that changed.
- The code review and a look in fog each found a fault that every test had passed.

### After v0.20.0-rc.7 (built 28 December 2026)

- Two early readings that blamed a line or a zoom were wrong. Test the real shapes, and repeat a timing in turn with today's map, before calling something a fault.
- See every new check fail on the faulty version first: one passed because it was looking at nothing.

### 24 December 2026 — Owner decisions and Phase 0 record

- The owner selected Claude’s Model B blind as a visual benchmark only. PR 1 remains the published Pembroke baseline.
- The owner retained separate builder permission, independent rechecks and explicit publication approval. The 80% visibility figure is a design aim.
- The [review outcomes](DECISIONS.md) concern documentation. No new release or rollout was approved.

### 2026-12-23: end of v0.19.0 (The rest of the journey)
- **Goal met:** the journey runs from the kitchen and back to it, and all six played visitors could answer the four questions. Real people haven't tried it yet.
- **Went well:** building the trip home first and the day last; the ride reads clearly on a phone; speed is unchanged.
- **Went wrong:** every test passed while seven faults were there. The code review found them, mostly in what happens when a service is down or something changes mid-scene.
- **Length:** the adult reads 799 words (limit 800) with 30 touches (limit 29), after a round of trimming. Anything new in the journey should now replace something.
- **Suggested to the owner:** let real people try the journey before the model trial (v0.19.1), because their findings matter more to v1.0; pictures for the 2D street go on the "After v1.0" list; add Ofgem's April price by 31 March 2027.
- **The case against:** the model trial is small and already agreed, and finding people takes time, so it could run while the owner looks for them.
- **The owner decided** (2026-12-23): v0.19.0 is verified, and the order stays as it was, so the model trial (v0.19.1) is next and real people try it after that. New idea added to "After v1.0": machines that piece themselves together.

### 2026-12-23: first meeting (after v0.18.4)
**Decided**
- The definitions above. By them, "The rest of the journey" is a formal release, because the ride home is new, so it's v0.19.0 and not v0.18.5.
- v1.0 is two releases away: v0.19.0 (the journey) and v0.20.0 (easy to explore), with real people trying it in between.
- Selecting things and joining up the lines stay before v1.0. The Product lead wanted them later; the Quality lead showed that they're faults people meet today.
- Moved to after v1.0, not dropped: the street in the visitor's own town (99) and nation labels (88), both the owner's requests, and the wholesale price in the day scene (part of 83).

**Agreed by the owner** the same day, with one addition: a small model trial (112) as v0.19.1, straight after v0.19.0. It isn't needed for v1.0.

**The case against:** the kitchen says "Bradford" while the street is somewhere else, so 99 might matter more than we think. The Engineer rates it the riskiest item left. Watch whether real people notice; if they do, bring it forward.

**Lesson:** the v0.18 releases kept growing because nothing said when to stop. Hence the limit of two improvements.
