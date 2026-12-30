# Panel study: what should the journey be?

**Historical study.** Use the prompts below for optional feedback. [Current testing rules](TEAM.md#release-workflow) make recruitment optional for every release. Keep the six [simulated walkthroughs](ROADMAP.md) separate. See the [approved opening](CREATIVE.md) for later decisions.

Done on 2026-12-22, on v0.18.0, before building v0.18.1.

**These are simulated people, not real ones.** Claude made them up and played each part. Nobody was interviewed, so don't quote them as research or read the numbers as survey results. What is real: everything under "What the map did" was tried on the actual page (phone and desktop, real figures from 16:45 that day). What they think and want is an informed guess, to be checked with real people using the sheet at the end.

Each was asked, before seeing the map: *"Where does the electricity that powers my kettle come from, and how does it get to my home?"* They were then told: "This is a live 3D map of Britain's electricity. Explore it however you like, then try the journey." Afterwards: "What form would you like that journey to take?"

## The panel

| Who | Knows | First answer to the kettle question | What the map did | The journey they'd like |
|---|---|---|---|---|
| **Moira**, 71, she, retired school cook, Stornoway; tablet, large text | Little | "Under the sea from the mainland, I think. Before that, no idea" | Searched Stornoway: nothing found | Slow, big words, no rushing. A voice reading it out. "Show me my island" |
| **Callum**, 17, he, sixth-former, Aberdeen; phone | Some, from school | "Wind farms, mostly" | Aberdeen's card gave its demand in MW, not its sources. The journey said gas 46%, wind 18% | A guess first, then the real answer. Things to change and break. "Not a worksheet" |
| **Priya**, 34, she, night-shift nurse, Leicester; phone, prepayment meter | Little | "The meter? I just know when it runs out" | Liked the washing machine line. Found no costs anywhere | Two minutes, then stop. What it costs, and when it's cheaper |
| **Gareth**, 52, he, hill farmer with one small turbine, near Aberystwyth; old laptop, slow connection | Good, practical | "Some from my turbine, the rest down the poles from I don't know where" | Searched Aberystwyth: nothing found | Follow the wire backwards from the house. Works on a slow line, so the 2D map must do it too |
| **Siobhán**, 45, she, primary teacher, Derry/Londonderry; classroom screen | Little | "Power stations here, and some from the South" | The search result says "Town or city (Ireland)", though the city is in Northern Ireland, and the last place's card stayed open | One screen a class can do together, with a question at each step. An honest word on Northern Ireland's separate grid |
| **Dean**, 39, he, electrician, Doncaster; phone | Strong from the meter inwards | "Substation, green box, your fuse board. Before that, gas and wind" | Searched Doncaster: nothing found | "Skip my end, show me the power station end." Real voltages, on request |
| **Grace**, 29, she, barista, rents in south London; phone | None | "The wall. Honestly, the wall" | Opening view: glowing lines and city names, with no power stations to spot | Tap things, see things move, one sentence each. Would leave at the first paragraph |
| **Harold**, 83, he, retired miner, Barnsley; laptop, hard of hearing | Strong, but of the coal years | "It used to be coal. We dug it. Now it's windmills and gas" | Searched Barnsley: nothing found | Happy to read plenty. How it works now compared with then. No sound without words |
| **Fatima**, 41, she, runs a bakery, Bradford; phone | Some, from her bills | "From whoever I pay" | Searched Bradford: nothing found | What's running when her ovens go on at 4am. Drag to her own time of day |
| **Tom**, 26, he, call-centre worker, Cardiff; blind, uses a screen reader | Some | "Gas, wind, nuclear. I don't know how it's shared out" | The text view and the journey's words can be read aloud, but the idea sits mostly in the pictures | The same story in words, with the same choices to make. Not a list of labels |
| **Elena**, 36, she, power engineer, Warwick; large screen | Expert | "It's a pool. You can't trace a unit to one station" | Searched Warwick: nothing found. Asked what the 7% "Other" is: nothing says | Keep "it's a mix, not your own power station" at the centre. Estimates labelled. Detail on request |
| **Alex**, 31, they, delivery driver with an electric van, Norwich; phone | Some | "Offshore wind, because I can see it from the coast" | Norwich's card gave demand and a substation, not where the power comes from | Pick a source, see how it works, skip the rest. When to charge |

## What they'd agree on
1. **Start with me.** They search for their own town first. The journey uses one example street, the same for everybody.
2. **Let me guess first.** Most guesses were wrong or half right, and the surprise is what makes people want the answer. "What's boiling your kettle right now? Tap your guess."
3. **Both halves of the question matter:** where it comes from, *and* how it gets to my home.
4. **Show me, with a line or two of words.** Do something, see it happen, read a short explanation, then choose whether to go deeper.
5. **Let me choose the source.** Few would sit through how all six work. One chosen well, with the rest there if wanted.
6. **Finish with something I can use:** my own answer, what the boil cost, and a better time to use power.

## Where they'd differ
| Question | One side | The other | A way to serve both |
|---|---|---|---|
| How much to read | Grace, Callum, Priya: a sentence | Harold, Elena, Siobhán: plenty | Short pop-out, with a proper learn-more in every scene |
| Pace | Priya: two minutes | Moira, Harold: no rush | The visitor's own actions set the pace; nothing moves on by itself |
| Direction | Gareth: follow the wire back from the house | Dean: start at the power station | Go back up to the sources, then ride home with the power |
| Sound | Moira: read it to me | Harold: can't hear it | Optional voice, always with the words (planned for after v1.0) |
| Touch or words | Most: tap and drag | Tom: the same story in words | Every action has a spoken version with the same choices |

## Faults found on the map (real, seen on the page)
- Six of the panel’s 12 home towns aren’t found by search: Stornoway, Aberystwyth, Doncaster, Barnsley, Bradford and Warwick. Postcodes aren't understood either
- Belfast and Derry/Londonderry are labelled "Town or city (Ireland)" in search. They're in Northern Ireland
- Choosing Belfast or Derry/Londonderry, or a region, leaves the last place's card open, so the card is about the wrong place
- A town's card gives its demand and substation, but not where its power comes from
- Station cards say what a station makes, but not how it works
- "Other" (7%) isn't explained where it appears
- On a phone at night, the opening view shows lines and city names but no power stations you can pick out

## What this suggests for v0.18.1 (the owner agreed to all of it, 2026-12-22)
- **Scene 1:** choose your town, or keep the example street. Then guess: "What's boiling your kettle right now?"
- **Scenes 4 to 6** become one shorter stretch: the visitor picks the source they want to see inside, and can pick another or move on
- **The trip home** gets two scenes: across the country on the big lines, then down through the street to the kitchen
- **Scene 10** gives a personal ending: your guess against the answer, your mix, the cost of one boil, and when power is likely to be cleaner
- Fix the search and card faults above, because a visitor's own town is the first thing they try
- Northern Ireland: say plainly that it runs on a different grid, and answer the question as far as the data allows

## Checking with real people
Optional for every release. If someone wants to try the map, the prompts below can help. Let them explore without coaching and note where they get stuck.
1. Before they see it: "Where does the electricity for your kettle come from, and how does it get to your home?" Write down their words.
2. Hand them the map: "Have a look around." What do they touch first? Where do they stop?
3. Let them try the journey. Note where they skip, sigh or smile.
4. Ask the kettle question again. What changed?
5. "What would you have liked more of? Less of?"
6. "Would you rather have read it, tapped it, watched it or listened to it?"
