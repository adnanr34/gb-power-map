# Gas stations, second group: designs and measurements

**30 December 2026 update.** Published through [PR 20](https://github.com/adnanr34/gb-power-map/pull/20). Seabank’s capacity was subsequently corrected to 1,205 MW in rc.8. Check C was completed on the final v0.20.0 release. See [release notes](../../CHANGELOG.md). The original design and test record follows.

Seabank, Didcot B, Saltend and Little Barford. **Status: the owner approved the pictures on 26 December 2026,** including Didcot B's round chimneys and Little Barford's estimated 64 m height. They are built into the map in v0.20.0-rc.5 ([PR 20](https://github.com/adnanr34/gb-power-map/pull/20), signed off by the owner on 27 December 2026): the parts are in `src/parts/gaskit.js` and the layouts in `src/parts/gassites.js`.

![The four designs](sheet.jpg)

## What's in this folder
| File | What it is |
|---|---|
| `sheet.jpg` | The approved pictures |
| `shoot.js` | Takes pictures of the stations from `audit.html` |

To take pictures: `npm install` in `src/tests`, `bash src/tests/build_audit.sh`, `python3 -m http.server 8765 --bind 127.0.0.1` from the repo root, `export NODE_PATH=$(npm root -g)`, then `node design/gas-group-2/shoot.js <folder> <name:x:y:z...>`. `node src/tests/run_all.js seabank didcot saltend barford` checks the layouts.

Layouts use thousandths of a station's scale: 1000 = 70 m of height, x runs east, z runs south. Heights are to scale (65 m = 929, 85 m = 1214, 101 m = 1443). Horizontal distances are squeezed.

Pictures on the sheet, as `shoot.js` arguments, with `W=960 H=640 DSF=2 CLEAR=1` (no `CLEAR` for the last):
`sea:-1600:1080:2050:-20:370:-20` `did:-1350:1050:2750:100:480:0` `sal:-1250:900:2300:50:420:0` `bar:1350:750:1700:60:400:-60` `bar-fan:640:360:1050:120:130:350` `sea-fun:-650:850:900:-60:640:-150` `did-top:-700:1350:900:60:1000:-250` `hum:-3500:5200:-6500:200:0:3000`

## New shared parts
- `gkFans`: a low row of cooling fans, any length and number. All four stations.
- `gkHouse` with `top:'funnel'`: a boiler house with a funnel-shaped top. Seabank and Little Barford.
- `gkShaft`: a round concrete chimney with two metal flues. Didcot B. It replaces the square chimney first asked for: see below.
- `gkTracks`: railway lines. Little Barford.

## Measurements
Sources: Environment Agency permits (site plan in Schedule 7), OS OpenMap Local building outlines (downloaded December 2026) and photographs. Numbers in brackets are Geograph photo numbers.

### Seabank (permit EPR/BV3006IN/V005)
- **Permit:** three chimneys, 65 m. Three fan rows of 8.
- **Outlines:** rows about 120 m long. Two boilers with a hall of about 32 × 121 m, and one boiler with a hall of about 54 × 39 m. The real site is turned 27 to 28°; the layout squares it up.
- **Photos** (575033, 3311849, 1962360, 1602975, 7447077): polished metal chimneys in light and dark strips with teal collars, funnel-shaped boiler tops, curved roofs, pale cladding with teal strips, a domed tank.
- **Estimated:** eaves about 30 m. The planned extra gas turbine isn't built, so isn't drawn.

### Didcot B (permit EPR/YP3930LZ/V011)
- **Permit:** two chimneys of 85 m and one of 101 m.
- **The two main chimneys are round, not square.** OS draws circles about 18 m wide, the permit plan draws circles, and 1234004 shows a curved rim. From far off (6564023) they look square.
- The 101 m chimney is thin with a blue top (5437071, 6564023). It serves standby engines, so it is drawn without steam.
- **Outlines:** fan rows about 222 m and 208 m long, 25 m wide, about 27° one way; the main block sits about 14° the other.
- **Estimated:** 12 fans a row (9 or 10 can be seen), and building heights.

### Saltend (permit EPR/QP3539LE/V012)
- **Permit:** three chimneys of 65 m, small ones of 45 m and 46 m. The site plan is a clear aerial view.
- **Counted on the plan:** 15 fans in each of two rows. Rows 247 × 22 m, leaning about 13°, with a storm basin between them.
- **Outlines:** hall 123 × 69 m, three separate boiler houses of 29.5 × 42 m.
- **Estimated from 5641066:** boilers about 36 m, hall 25 to 26 m.
- The creek (Hedon Haven) is real and on the west. The map's sea lies to the east, so the bank and sea wall there are illustrative.

### Little Barford (permit EPR/AP3630LG/V006)
- **The permit gives no chimney height.** Matching a 2023 Wikimedia Commons aerial photo to the OS outlines gives about 64 m, give or take 5 m. Also eaves about 33 m, funnel top about 43 m, chimney about 7.3 m wide.
- **Outlines:** boiler houses 18.6 m wide with an 11 m gap. Two fan rows of about 173 × 19 m. The layout squares up a turn of about 22°.
- **Photos:** steel frames round the chimneys, mustard air intakes, beige halls, a pitched-roof gatehouse. River to the west, East Coast Main Line to the east.
- **Estimated:** 12 fans a row (at least 11 can be seen in 1833648).

### Illustrative on all four
Squeezed distances, building heights unless given above, small sheds, transformers and pipes, trees, cars, the boat, the shape of the river and creek, and the orange band, which is the map's colour for gas.

## Checks on the trial (26 December 2026)
The results for the built version are in its changelog entry and hand-over report.

| Check | Result |
|---|---|
| Added to the page, compressed | 6.8 KB, against a limit of about 7 KB |
| Usual map view, once detail has loaded | 2.559M triangles, against 2.532M for the live map measured the same way: about 1% more |
| Triangles close up / far away | Seabank 19,580 / 1,846; Didcot 23,088 / 1,796; Saltend 15,240 / 398; Little Barford 27,316 / 2,546 |
| Roads through buildings, anything outside the fence, clashes | None |
| Saltend's neighbours (gap, map units) | Hull 0.11, Creyke Beck substation 0.62, Killingholme substation 0.97, South Humber stations 1.31. It fits |
| Other sites moved | None. Station capacities unchanged |

The usual view measures above the 2.0 million in PHASE5.md even on the live map, with this method (1280 × 760). Compare like with like.

## Changed when they were built in
- **Saltend's north-east corner** lay over the map's sea (0.287 below level, against a limit of 0.03) and its road ran outside the sea wall. The wall, fence, road and beach now step in to follow the coast, and the lowest point of the yard is 0.024 below level.
- **Saltend:** the north road goes round the transformers. The small boilers and their two thin chimneys moved about 165 lengths east, out of the end of a cooling row. Two tanks and some parked cars moved slightly.
- **Seabank:** parked cars moved off a road and a basin.
- **All four:** the steps on the cooling rows run along the end wall, not out across the road.

## Checks on the built version (v0.20.0-rc.5, 26 December 2026)
| Check | Result |
|---|---|
| `run_all.js` (check A's automated part, the simulated journeys of check B, `joins.js` and `sizes.js`) | 63 of 63 passed |
| Looked at by eye | All four by day and night in the three drawing styles, in 2D, and with their details open at phone size |
| Added to the page, compressed | 7.2 KB, including the notes in the station details |
| Usual map view, once detail has loaded | 2.559M triangles, against 2.533M for the live map measured the same way |
| Other sites, towns, substations and power flows | Unchanged (234 places and 111 lines compared with the live build) |
| Check C | Not run: due with the final v0.20.0 |
| Speed on real phones | Not measured |

### The six simulated visitors
All six finished the journey without errors; its words are unchanged. What the new stations mean for each:

| Visitor | Liked | Confused by | Would change |
|---|---|---|---|
| Curious adult, phone | The four are easy to tell apart, Saltend's blue and Didcot's towers above all | Little Barford can show 0 MW and no steam, so it looks switched off (it is) | Nothing |
| Student, laptop | Chimney heights they can quote | The estimate notes are a tap away, under "Site details" | Nothing |
| Energy-savvy, large screen | Estimates are named, and unit data is unchanged | "To scale" covers chimneys only; the note says buildings and spacing are illustrative | Nothing |
| Keyboard and screen reader | Search opens each station and the note is plain text | Nothing new | Nothing |
| Older phone | The 2D map is unchanged and the page is only 7 KB bigger | Nothing new | Nothing |
| Colour-blind | The name labels and chimney shapes tell stations apart without colour | Nothing new | Nothing |
