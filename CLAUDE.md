# GB power grid map: instructions for Claude Code

See [the handover](HANDOVER.md), [release evidence](REVIEW.md) and [creative decisions](CREATIVE.md) before using an older brief. Carry the [review protocol](https://github.com/adnanr34/gb-power-map/blob/f102cf726c98d426607425ac6457c0fffe3201b2/reviews/README.md) forward for evidence work. Verify newer records directly.

An explorable 3D map of Great Britain's electricity system, with live Elexon data.
It's a single-file three.js (r128) app served by GitHub Pages:
https://adnanr34.github.io/gb-power-map/

The owner is not a developer. Explain things in plain English, lead every update report with the Pages link, and put any approval question in its own paragraph at the end.

## Shared workflow

Start with [HANDOVER.md](HANDOVER.md), the relevant issue and [TEAM.md](TEAM.md). Read [PRODUCT_VISION.md](PRODUCT_VISION.md), [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) and [DATA_SOURCES.md](DATA_SOURCES.md) for project decisions. Check [AGENTS.md](AGENTS.md) for shared review criteria. Keep review-only tasks read-only. Both assistants follow the branch and approval rules in [TEAM.md](TEAM.md). Keep AI model names and IDs out of commit messages.

## Where things are
- `index.html`: the built site (generated; never edit by hand).
- `terrain_*.jpg/webp`, `lm/*.bin`, `thumb.jpg`: site assets.
- `src/`: the source code. Edit here.
  - `template.html`: the base page (data and logic). `APPVER` holds the version number.
  - `parts/*.js`, `parts/head.html`: the features, styles and HTML. `build.py` splices them into the template.
  - `tools/build.py`: builds `index.html` at the repo root. It asserts each replacement matches exactly once.
  - `tools/blender/*.py`: Blender (bpy) model scripts that write `lm/*.bin`.
    - `python3 src/tools/blender/city.py london glasgow`
    - `python3 src/tools/blender/stations.py`
  - `tools/towns.py`: rebuilds the list of towns people can search for (`parts/placenames.js`) from the OS Open Names download.
  - `tools/terrain.py`, `tools/relief.py`: rebuild the height map and terrain images. They need downloaded Natural Earth files; rarely needed.
  - `tests/`: Playwright test kit (see Test below).
- `lessons/`: what earlier releases taught us, by subject (see Lessons learned).
- `tools/snapshot.py` and `.github/workflows/snapshot.yml`: the free scheduled data snapshot.
- `TEAM.md`: the development team's roles, what counts as a release, the v1.0 goal, and the start and end meetings. Follow it for every release.
- `ROADMAP.md`: the plan, and how every update is checked (sections A, B and C). Read it before starting work.
- `CHANGELOG.md`: published merges and candidate history.
- `PANEL.md`: the simulated panel study behind v0.18.1, with questions for real people.

## Build
```
python3 src/tools/build.py          # writes index.html
```

## Test
```
node src/tests/run_all.js            # every check: see src/tests/README.md for timing
node src/tests/run_all.js joins pem  # only the checks whose names contain these words
```
It builds the map, runs the tests three at a time and prints only the failures. During development run the checks a change affects, then all of them once on the finished version. Don't read the logs of checks that passed, except the six visitors' for check B.

[src/tests/README.md](src/tests/README.md) says what each script checks, how to run one by hand, and the testing lessons. Read it before writing or fixing a test.

- Use mock-ups before scope approval. For an approved coded trial use a separate copy and keep it off the live site.
- Keep screenshots few and small (contact sheets), because they use a lot of usage.

## Lessons learned
Detailed lessons are kept by subject, to save reading. **Read the file for what you're about to change, before you build:**

| Changing | Read |
|---|---|
| The journey: scenes, words, camera, the ride home | [lessons/journey.md](lessons/journey.md) |
| Stations, landscape, sizes, lines and cables | [lessons/stations.md](lessons/stations.md) |
| Tests, or a test that fails | [src/tests/README.md](src/tests/README.md) |

At the end of every release, add what was learned to the right file (short, specific, one line each) and remove any that are no longer true. Only lessons that apply to nearly every change belong here:
- Write up all six visitors in detail (liked, confused by, would change) before publishing, not after: v0.18.3's one-line summary hid five faults. Check a visitor's complaint against the code before fixing it; one of them was wrong.
- Try things as a first-time visitor would, starting with their own town: the panel study (`PANEL.md`) found missing towns and a card left open for the wrong place.
- Type sizes are in `rem`. Don't set a font size on `html`, or every `rem` shrinks with it.
- An invisible tap area (`::after` with a negative `inset`) inside a scrolling box makes it scroll. In the journey card, extend upwards only.
- The 2D lite map has its own view. A change to the opening view must be checked there too, including with 2D already saved as the preference.
- Read a file before opening it for writing. A script that opened HANDOVER.md and PHASE5.md for writing first emptied both, and the empty files were merged. In a script, read, change, check the length, then write.
- `build.py` matches exact lines in the template, so changing one of them means updating `build.py`.
- Source colours live in `TYPES`, and `srcPal` (`carbon.js`) swaps them for the colour-blind setting. Never copy a source colour into a constant at load: read `TYPES` when drawing, or add the copy to `srcPal`.
- A station's output is a report if it has `units`, and otherwise our share-out: use `tEst(s)` (`tour.js`) so the words say which.
- Some sites stand for a whole area (`cl:1` in `data.js`, such as "Wessex solar"): call them a group of farms, never one.
- `typeof X==='undefined'` guards hide wrong names: the journey's town box quietly had no towns because the list was called something else. Test the box, not just the main search.
- To show that a change left everything else alone, compare positions with the old build, and check that the one thing that should differ does: two runs of the same build also look "identical".
- The washing-machine line is hidden on purpose while the carbon service is serving an older half-hour.

## Release steps

Follow [the release workflow](TEAM.md) for both assistants. For application releases raise `APPVER` in `src/template.html`, draft the changelog, rebuild and check a clean build matches the proposed page. Run A in full, B as specified, C when due and all item checks. `run_all.js` covers A's automated checks. Inspect rendered views separately.

After explicit publication approval and merge, check the Pages run for the merged commit. Compare the SHA-256 of the cache-busted live index with the generated page in that commit. Check the displayed version, open the map and exercise the changed feature. After every merge, documentation included, check that no file was emptied or cut short: `git ls-tree -r -l HEAD` against the commit before. Record the URL, commit, time and results. A matching version label alone missed the distinction between PR 1 and the previous release. Keep previews private. The legacy public Claude preview “GB power map” may predate PR 1. Its current contents are unverified. Updating it requires separate explicit owner permission. Follow [preview requirements](DESIGN_SYSTEM.md) for candidates.

## Working style
- Own routine work through testing and fixes in this session. Apply [TEAM’s review rule](TEAM.md#when-to-seek-a-second-opinion). Keep the owner out of technical exchanges.
- Each release in ROADMAP.md names a suggested model (see "Choosing a model" there). If the session is on a stronger model than suggested, that's fine. If it's on a lighter one and the work stalls, tell the owner to switch with `/model`.
- Batch the owner's requests; send the rewrite and assumptions first if a hook asks for it.
- Check outside facts (capacities, dates, rules) against official sources; label modelled figures as estimates.

## Plugins and skills to use
Use these when they're available in the session; if one is missing, carry on without it. This file, ROADMAP.md and the owner's requests win over any plugin's advice, and plugin reviews add to checks A, B and C rather than replacing them.

| Plugin or skill | Use it for |
|---|---|
| Impeccable (`impeccable:impeccable`) | Main design plugin: critique, layout, animation and polish. Refine the map's existing look; don't redesign it unless the owner asks |
| UI Design Review (`ui-design-review:ui-review`) | Optional interface critique. Resolve defects within scope and surface only meaningful choices |
| Superpowers (`superpowers:*`) | How the work is done: planning, tracing the cause of bugs, checking before calling work done |
| Design (`design:ux-copy`, `design:accessibility-review`) | Wording of journey text, glossary and cards; accessibility beyond the axe audit |
| `dataviz` (built in) | Before building or changing any chart, dial or meter |
| `code-review` (built in) | Checking the changes before publishing |

- Use one main design plugin at a time: UI/UX Pro Max and Frontend Design overlap with Impeccable.
- Keep making 3D models with the Blender scripts. Meshy is a paid service, so ask the owner first.

## Hand-off to the next version

Explain the planned app changes, checks and uncertainties, then wait for the owner's separate go-ahead before editing. Honour prior decisions. Keep routine fixes and retests here. On an actual transfer supply [one short prompt](HANDOVER.md#ready-to-paste-prompts). After verification stop until the owner chooses the next task.
