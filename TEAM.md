# The development team

Set up on 2026-12-23 at the owner's request. The team checks the direction at the start of every release, and takes lessons at the end.

## Shared responsibilities

The owner sets direction, selects designs and approves publication. For the trial, ChatGPT/Codex leads visual direction, 3D modelling, interface design, storytelling and Future Network research. Claude Code leads architecture, data integration, performance and technical review. Revisit these roles after [the blind Pembroke comparison](https://github.com/adnanr34/gb-power-map/issues/6). For this comparison only, both build independently from the same starting point in separate branches. Keep each entry private from the other builder until both are complete and withhold author identities from the owner until the visual vote. Either can implement. The other reviews the actual changes independently. A simulated panel cannot substitute for that review.

1. Read [the handover](HANDOVER.md) and check the issue for scope, ownership and the latest branch. Follow the start meeting below before building a release.
2. Use one branch per task from current main. Agree file ownership before parallel work. Keep changes to shared files sequential. Rebuild index.html from the combined source after integrating changes.
3. Open a pull request with reproduction steps, matched previews for visible changes, results and gaps. Use the [design checks](DESIGN_SYSTEM.md). Never post private information.
4. For Claude-built work, request Codex review through GitHub when enabled, or give ChatGPT the pull request link. For ChatGPT-built work, ask Claude Code to inspect that link in a separate session. Supply the issue and commit. Record actual findings and retest fixes. Verify visual behaviour separately.
5. Wait for the owner's publication decision. Merge only the reviewed scope, verify the Pages deployment against the merged commit, then complete the end meeting and handover. Keep small documentation tasks proportionate. No direct pushes to main.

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
- **The team decides:** the order of work, what goes in a release, splitting one that's too big, moving items later, and whether something is a release, an improvement or an idea.
- **Only the owner decides:** the v1.0 goal, dropping something the owner asked for (the team may move it later, and must say so), anything that costs money, and whether to start building.
- The owner can overrule any decision, at any time, without giving a reason.

## What counts as a release
| | What it is | Number | Example |
|---|---|---|---|
| **Formal release** | Visitors can do or understand something **new** | The middle number goes up: v0.19.0 | The ride home |
| **Improvement** | Something already released gets **fixed or made clearer**. Nothing new to learn | The last number goes up: v0.19.1 | Colour-blind colours for the lights |
| **Idea** | Anything else, however good | None, until a start meeting picks it | A label for each nation |

If it's hard to tell, ask: "Would we tell a visitor about it as something new to try?" If yes, it's a formal release.

**A formal release** has one goal in one sentence, a start meeting, the owner's go-ahead, checks A and B (and C when due), a change log entry, an end meeting, and the owner's "verified".

**An improvement** has at most five fixes, fits in one session, and gets check A plus check B for the visitors it affects. Its start and end meetings are a line or two each.

**No more than two improvements follow a formal release.** After that, move on, and put what's left on the list. Wrong figures, a broken page or something a visitor can't use are always fixed straight away and don't count towards the two.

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
5. **Decide:** what's in, what's out, whether it's a release or an improvement, and whether to split it.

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
- Comments from the visitors Claude plays are clues. On their own they can't add a release; a real person's or the owner's can.
- Add each meeting to the log below in ten lines or fewer, newest first.

## Meeting log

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
