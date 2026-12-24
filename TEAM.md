# The development team

Set up on 2026-12-23 at the owner's request. The team checks the direction at the start of every release, and takes lessons at the end.

## Release workflow

At every transition provide a [short, ready-to-paste prompt](HANDOVER.md#ready-to-paste-prompts) pointing to the complete brief and relevant task record. Include any missing context directly. A review prompt always names the exact candidate.

The Product Owner has final say on design, scope, spending, merge and publication. ChatGPT/Codex leads product planning, creative direction, interface and user experience, interactive storytelling and Future Network design and research. Claude Code leads 3D modelling, landscape integration, architecture, data integration and performance. Either implements within its brief. The other assistant reviews independently. Split mixed work into separately owned changes so nobody reviews their own work.

Apply this sequence to every release, including improvements and urgent repairs. The sole exception is the exact emergency restoration below. Scale the paperwork to the change. Keep approvals, independent review and checks intact.

1. Open a fresh ChatGPT planning session. Read [the Next Session Brief](HANDOVER.md) and verify GitHub and the live version.
2. Review the roadmap, open issues, pull requests, prior lessons and real feedback. Run the start meeting below.
3. Propose one visitor outcome, version, scope, exclusions, responsibilities, risks, measurable acceptance criteria and tests. Include the case against.
4. Stop for the owner's scope approval. Return for approval if scope changes.
5. For visual changes show comparable concepts, recommend one and record the owner's design choice. Use existing renders or mock-ups before coding. A coded trial needs its own approved scope.
6. Give the owner a short [development prompt](HANDOVER.md#ready-to-paste-prompts) for a fresh session with the chosen builder. The builder must explain the changes, files affected, checks and uncertainties in plain English and wait for a separate owner go-ahead before editing. Planning approval alone is insufficient.
7. Start a dedicated branch from current main. Record its base, owner and files on the issue. Keep prototypes intact. Coordinate parallel tasks and serialize shared edits. Never push directly to main or use the snapshot data branch.
8. Update the version and draft changelog, build from source, test and open a pull request with the preview evidence required for that change and any gaps. Share private links with the owner directly. Follow [design checks](DESIGN_SYSTEM.md) and [roadmap A–C](ROADMAP.md). Keep audit builds out of the release.
9. Supply a fresh, read-only review prompt for the other assistant. Compare the exact candidate with its base, reproduce tests and inspect rendered views where applicable. Report defects by impact with file, reproduction steps and evidence. Separate preferences and unknowns. Automated reviews and simulations supplement this review.
10. Give the owner a return prompt for the original development session. There the builder resolves agreed findings, records dispositions, retests and refreshes the preview. The builder supplies a second short review prompt with the new commit and previous findings. The other assistant rechecks the fixes and final diff in a fresh read-only session and returns findings with a prompt for the original builder. Repeat after further edits. If main moves, reconcile it, rebuild combined source and repeat affected checks and review.
11. Present the final commit, preview, acceptance results, unresolved risks and rollback plan to the owner. Stop for acceptance. Failed or missing required checks stay open.
12. Obtain explicit permission to merge and publish that revision. Acceptance alone is insufficient. A changed candidate needs renewed approval. Merge only the approved PR. Treat a main merge as a Pages deployment. Public mirrors and tags require explicit coverage too.
13. Verify Pages against the merged revision as described in [CLAUDE.md](CLAUDE.md). If it fails, report the difference, keep the release open and propose a fix or revert through an approved PR.
14. Hold the end meeting. Record the merged commit, deployment evidence and remaining work. Put deployment URL, time, checks, results, lessons and follow-ups on the release issue promptly. Include planned documentation, roadmap, changelog and handover changes in the release PR at step 8. Batch routine post-release records, including the final commit link, into the next reviewed PR. Correct material inaccuracies promptly through an owner-approved PR. Request the owner's verification.
15. Once verified, provide the reusable planning prompt for the next fresh ChatGPT planning session. Stop here.

For documentation alone, check links, consistency and changed paths. No app version bump or application release. Keep independent review and owner merge approval. Verify that the served application stays unchanged after merge.

## Emergency restoration only

If the live app breaks, identify the failure, last verified commit and impact of reverting. Obtain one explicit owner instruction to restore and publish that exact version. On a dedicated branch from current main restore only the application and its matching assets and source. Verify the rebuilt output against that version, preserve unrelated work and merge only the dedicated restoration PR. Stop if the target, scope or base changes or an exact match fails. Never bypass repository protections.

Verify Pages immediately, record the incident and evidence on the issue and supply the other assistant a short prompt for a fresh read-only review straight away. Review the restoration immediately after deployment. No new fixes, design changes or features qualify. Permanent repairs follow all 15 steps.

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
> A first-time visitor can follow electricity to their own kettle, explore the map and trust the figures, on a phone or a computer.

It's ready when:
- [x] the journey is finished, from the kitchen and back to it (v0.19.0)
- [ ] people can select what they meant to: at least 90% of taps and clicks right (it was 63% of taps on v0.17.1) (v0.20.0)
- [ ] lines and cables join up and can be seen (v0.20.0)
- [ ] three to five real people have tried it, and what tripped them up is fixed
- [ ] checks A, B and C all pass on the same version

## The start meeting (before any building)
Read this file, ROADMAP.md, the lessons in CLAUDE.md and anything the owner or real visitors have said since. Then:
1. **Goal:** say the release's goal in one sentence. If that's impossible, it's too big or unclear.
2. **Direction:** is this still the right next step towards v1.0? What has changed?
3. **Each role speaks**, from evidence (a test result, the code, the owner's words, a real visitor), not taste.
4. **The case against:** write down the best argument for not doing it, or for doing something else.
5. **Recommend** what's in, what's out, whether it's a release or an improvement, and whether to split it.

The owner gets the result in the plain-English summary, with any changes to the plan first. **Nothing is built until the owner agrees.**

## The end meeting (after publishing)
1. Did it meet its goal? Say what shows it.
2. What went well, what went wrong, and what surprised us?
3. **Lessons:** add them to "Lessons learned" in CLAUDE.md, and remove any that are no longer true.
4. **New ideas** go on the "After v1.0" list, unless something is broken or confusing.
5. **Suggest changes to the roadmap** and give reasons. The owner sees them in the release report.
6. Tick off anything done under v1.0 above.

## Keeping it useful
- A meeting is a page at most. If every role agrees straight away, look harder for the case against.
- Comments from the simulated visitors are clues. On their own they can't add a release; a real person's or the owner's can.
- Add each meeting to the log below in ten lines or fewer, newest first.

## Meeting log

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
