# Phase 5 plan: infrastructure

**30 December 2026 · Stages 1 and 2 delivered.** The owner approved the plan on 25 December and brought gas forward. Connections shipped in v0.19.4 with shore and visibility work completed in rc.9. The owner chose Marchwood for the v0.19.5 pilot. The fourth gas group shipped in rc.8. See the [release log](CHANGELOG.md) for approvals and tests. Stages 3–7 remain after v1.0. Nuclear is next subject to the [release workflow](TEAM.md).

## The goal
Every piece of Britain's electricity system on the map looks like what it is, sits in its landscape and visibly joins the grid.

Someone should be able to look at a station and say what kind it is without reading the label, then follow a line from it to a town.

## Where we are
| | On the map | Drawn to the Pembroke standard |
|---|---|---|
| Gas | 22 | All 22 entries covered by the family rollout, including grouped sites. See stage 2 for the sequence. |
| Nuclear | 5 | none; Sizewell B and Hinkley Point C have their own earlier models |
| Biomass | 2 | none; Drax has its own earlier model |
| Hydro and pumped storage | 12 | none; Dinorwig has its own earlier model |
| Batteries | 12 | none |
| Undersea links | 9 | none |
| Offshore wind farms | 22 | none; they use a detailed turbine |
| Onshore wind farms | 17 | none; they use a detailed turbine |
| Solar farms | 8 | none |
| Closed coal | 6 | none |

### Before stage 1

Historical observations on v0.19.3, retained for regression comparisons
- All 104 overhead lines start and finish at a substation.
- **78 working sites have no link drawn to the grid:** every gas, nuclear, biomass, hydro, battery, onshore wind and solar site. Only offshore wind farms and undersea links have a cable.
- From some angles, lines end in the air above a substation and don't meet its equipment.
- The usual map view draws about 2.0 million triangles, which is the baseline in [ROADMAP.md](ROADMAP.md).

## Three rules
1. **Families, not one-offs.** Staythorpe's drawing added about 17 KB to a 535 KB page (compressed). Drawing the other 20 gas stations that way would make the page about 60% bigger. Each family gets one good kit of parts and a few layouts. Only stations people would recognise get their own model.
2. **One family at a time.** Each starts with one private pilot. The rest follow only if the owner likes it.
3. **Real first, then simplified.** Look at the site plan and photographs before drawing. Say what is illustrative.

## The stages

### Stage 1. Everything joins up (delivered, original brief)
Roadmap items 42 and 66. The v1.0 goal needs both.
- Draw a short connection from each of the 78 sites to its substation. Wind and solar entries that stand for many farms get one line, described as illustrative.
- Bring line ends down onto the substation's equipment, and give substations a clearer shape.
- Make underground and undersea cables easier to see, in all three styles, by day and night.
- Add a test that fails if any line, cable or station is left unconnected, so later work can't break it.

**Done when:** the test finds no gaps, and the owner can follow a line from any working station to the grid. The map must not feel crowded again: compare it with v0.19.3 from the same camera positions.

### Stage 2. The gas family (delivered before v1.0)
- **Published sequence.** Marchwood shipped in v0.19.5. Shoreham, Great Yarmouth, Coryton and Langage followed using layouts in `gassites.js`. A [second group of four](design/gas-group-2/README.md) followed in v0.20.0-rc.5, and a [third](design/gas-group-3/README.md) followed in v0.20.0-rc.7. The [last seven](design/gas-group-4/README.md) followed in v0.20.0-rc.8, two stations side by side on each plot. That completes the ordinary gas stations.
- Pembroke, Staythorpe and Marchwood were followed by groups of 4, 4, 4 and 7. The first group shipped in [PR 18](https://github.com/adnanr34/gb-power-map/pull/18). The last seven entries represent clusters. Keep the individual capacity explanations and illustrative boundaries.
- The original plan proposed a large, medium and small kit. Review the delivered layouts against item 112’s material comparison before calling that separate trial complete. No repeat rollout is scheduled.

**Why second:** it's the largest family of station models, and the two best models already belong to it.

### Stage 3. Nuclear (after v1.0)
- Draw the older British design once, for Heysham, Hartlepool and Torness. Heysham is two stations and should look like it.
- Bring Sizewell B and Hinkley Point C up to the standard. Show Hinkley as a building site for as long as it is one.
- Check each station's current status with its operator first.

### Stage 4. Water: hydro and pumped storage (after v1.0)
- Dams, pipes, lochs and hillside power stations. Start with Cruachan, inside its mountain, then refresh Dinorwig.
- Plan this together with Phase 6, because the landscape is most of the picture.

### Stage 5. Biomass and closed coal (after v1.0)
- Refresh Drax, the largest station on the map, and draw Lynemouth.
- Check what still stands at each closed coal site. If it has been cleared, propose to the owner whether to show it cleared or remove it.

### Stage 6. Wind, solar, batteries and undersea links (after v1.0)
- Mostly small improvements to repeated models: offshore platforms, turbine bases, panel rows, battery blocks and converter halls.
- **Why last:** they already read clearly, and there are hundreds of turbines, so extra detail costs the most speed here.

### Stage 7. One review of every model's size (last, once stages 2 to 6 are done)
Agreed with the owner on 26 December 2026, after Langage's ground covered part of Plymouth.
- Compare every kind of model side by side: stations with each other, and with cities, houses, pylons, substations and turbines.
- Look hard at the crowded places: Langage and Plymouth, Shoreham and Brighton, and the Thames Estuary.
- Check it on a phone as well as a large screen.
- Show the owner pictures of any proposed size changes first. Then change them together, because each one shifts the spacing around it.

**Why last:** until every family is redrawn, new models would be judged against old ones, and the work would be done twice.

## How every stage runs
1. **Look:** gather site plans, photographs and current facts from official sources.
2. **Agree:** show the owner the plan and a picture of the idea. Wait for a yes.
3. **Pilot:** build one example and give the owner a private version to try.
4. **Roll out:** apply it to the rest of the family.
5. **Check:** run the roadmap's checks A, B and, when due, C, plus `sizes.js` and the connection test. Compare with the live map from the same camera positions.
6. **Publish:** only after the owner says so. Then check the live site and record the lessons.

## Limits to hold
The [A3 phone limits](ROADMAP.md) govern every family. The original 2 million triangle estimate and 40 KB per-family allowance predate those limits. In v0.20.1 the initial download was 1,471 of 1,500 KB and models used 108 of 115 MB. The v1.0.0 candidate also counts the opening view after visiting places, where every built station adds to it. That view is over its limit (see [the review](REVIEW.md)), so each new family needs a plain far copy, checked with `frames.js all`. Check download, memory, draw calls, shadows, model swaps, selection and first zoom before rollout. See [the review](REVIEW.md) for the landscape exception.

- **Detail:** loads only when someone flies close, and is lighter on phones.
- **Size:** follows capacity, never live output. Only steam, turbines, lights and flow follow live data.
- **Always protected:** the journey, search, selecting, accessibility, the 2D map, fuel colours and night lights.

## What could go wrong
| Risk | What we do |
|---|---|
| Phones slow down | Record hardware and timings separately. The latest release has one phone report. A second phone and physical older-phone results are missing. |
| Connections crowd the map | Keep them short and thin, and hide them when zoomed out if needed |
| A connection looks like a surveyed route | Say in the station's details that it is illustrative |
| Stations in a family all look the same | Vary the layout, size and direction, and draw the famous ones individually |
| Work clashes with ChatGPT's interface work | See below |

## Who does what
- **Claude Code:** everything drawn on the map in this plan, and its tests.
- **ChatGPT:** the interface and the journey, including pins and selecting (items 41 and 64).
- **Shared:** protect the published connection checks, pins (41 and 64) and gold outline (116). Check actual routes, rotating blades, plain-to-detailed model changes, camera transitions and 2D with each new family. Coordinate hydro with [Phase 6](CREATIVE.md#weather-and-landscape). Future projects remain separate under issue 4.

## Remaining owner decisions

For each later family agree the look, private pilot and rollout. Obtain explicit publication permission for each exact candidate. Preserve the final stage 7 scale comparison.
