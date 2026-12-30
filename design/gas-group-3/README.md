# Gas stations, third group: designs and measurements

**30 December 2026 update.** Published through [PR 22](https://github.com/adnanr34/gb-power-map/pull/22). The rc.7 review found two cables crossing a corner of Seabank’s yard without touching equipment. The route was retained. See [release notes](../../CHANGELOG.md). The original design and test record follows.

Peterhead, Grain, Connah's Quay and Severn Power. **Status: the owner approved the pictures on 27 December 2026,** with two changes to make when they are built in: bend the drawn power lines around Connah's Quay and Severn Power, and correct Grain's capacity from 1,275 MW to 1,404 MW. **Built in for v0.20.0-rc.7,** where the measurements below were repeated: see the [changelog](../../CHANGELOG.md).

![The four designs](sheet.jpg)

## What's in this folder
| File | What it is |
|---|---|
| `sheet.jpg` | The pictures: today's simple model, then the new design by day and night, at normal and phone size |
| `power-lines.jpg` | Connah's Quay and Severn Power with the map's power lines showing, today and new |
| `designs.patch` | The designs as a change to `src/` of v0.20.0-rc.6 (commit 8602cb2): `git apply design/gas-group-3/designs.patch`, then `python3 src/tools/build.py`. Checked on a clean copy |
| `shoot.js` | Takes pictures of the stations from `audit.html` |

To take pictures: apply the patch in a separate copy, `npm install` in `src/tests`, `bash src/tests/build_audit.sh`, `python3 -m http.server 8765 --bind 127.0.0.1` from the repo root, `export NODE_PATH=$(npm root -g)`, then `node design/gas-group-3/shoot.js <folder> <name:x:y:z...>`. Two at a time at most: more overload the software drawing and time out.

Layouts use thousandths of a station's scale: 1000 = 70 m of height, x runs east, z runs south. Heights in metres below are to scale. Horizontal distances are squeezed.

Main pictures, as `shoot.js` arguments, with `W=1080 H=760 DSF=1.25 CLEAR=1` (`CLEAR` hides the map's power lines): `pet:-2100:1450:4200:0:1200:0` `gra:-1650:1150:2650:-60:560:-60` `con:-2000:1200:-1900:0:470:0` `sev:-900:1000:2450:0:330:-30`. Add `::night` for night.

## New shared parts (`gaskit.js`)
- `gkSquare`: a square chimney tower with a round metal top. Connah's Quay.
- `gkTaper`: a tall tapering concrete chimney with a dark top. Peterhead. `tall` in a layout lists chimneys without steam; each carries a red light at night.
- `gkFans` with `tub`: tub-shaped fans. `gkShaft` with `cap`, `pot` and `tone`: a black top. `gkCooler` with `wall`, `col` and `duct`: taller coloured walls and fat steam pipes.
- `far` in a layout draws extra shapes in the far-off copy. `bank` stops the hillside poking through the painted ground where a steep bank starts.

## Measurements
Sources: official papers named below, OS OpenMap Local building outlines (October 2026 issue; contains OS data © Crown copyright and database right 2026, Open Government Licence) and photographs from Geograph (numbers in brackets; credits at the end).

### Peterhead
- **Official:** the Peterhead carbon capture papers on GOV.UK (Basis of Design; Basic Design and Engineering Package) say the present station uses "the existing 90 m repowering stack". So steam comes from the 90 m chimney, and the 170 m one has none.
- **170 m** is from a photographer's note (7200003), not an official paper.
- **Outlines:** main block 187 × 184 m, a separate building of 115 × 71 m to the south. The real site is turned about 20°.
- **Photos:** pale grey blocks, a mustard end wall, black tops, a grassy cliff over Sandford Bay.
- **Estimated:** boiler house about 48 m high; chimney widths.

### Grain (permit EPR/EP3533RY/V007)
- **Permit:** three 93 m chimneys, one a unit; cooling by river water, so no cooling towers.
- **Outlines:** hall 155 × 62 m, three boiler houses of 27 × 21 m about 50 m apart. Real turn about 55°, squared up here.
- **Photos:** slim silver chimneys with a ring platform, about 8.6 m wide; the gas terminal's domed tanks next door (5451635).
- **Estimated:** boiler houses about 28 m. Two tanks stand for the whole terminal. The two small standby turbines and the demolished 244 m chimney aren't drawn.

### Connah's Quay
- **Outlines:** one hall about 145 × 133 m, four cooling rows of 141 × 23 m. Real turn about 55°, drawn at 34°.
- **Photos:** four white square towers with a round louvre and a round metal top, pale green hall, tub-shaped fans, the Dee behind. 7350728 is titled "Shotton Power Station", but its position and fans are Connah's Quay's.
- **Chimney height estimated at 80 m.** A photo matched to the outlines gives 70 to 78 m; an extract of a planning paper, seen only in search results, says 85 m.
- **Estimated:** 9 fans a row (at least 9 can be seen), building heights.

### Severn Power
- **Outlines:** two units of about 113 × 48 m side by side, raised cooling block 98.5 × 60.5 m. Real turn and drawn turn both 23°.
- **Photos:** sage-green buildings, fat silver chimneys with ring platforms, a cooling block on steel legs with five silver steam pipes up one end, reedbeds.
- **Chimney height is a weak estimate: 60 m** (photos suggest 45 to 65 m).
- **Estimated:** 40 fans under the block, block about 24 m high. The closed brick Uskmouth coal station next door is left out (owner's choice).

### Illustrative on all four
Squeezed distances, small sheds, transformers, pipes, tanks, trees, cars, and the shape and place of the channels, reeds and river banks at Grain, Connah's Quay and Severn Power. The orange band is the map's colour for gas.

### Not seen
The permits and site plans for Peterhead (SEPA) and for Connah's Quay and Severn (Natural Resources Wales): their websites couldn't be reached. They could settle the two estimated chimney heights.

## Capacity and status (December 2026)
| Station | Map | DUKES 5.11 (May 2026) | Running? |
|---|---|---|---|
| Peterhead | 1,180 MW | 1,180 MW | Yes |
| Grain | **1,275 MW** | **1,404 MW** (Elexon: three units of 468 MW) | Yes |
| Connah's Quay | 1,380 MW | 1,380 MW | Yes |
| Severn Power | 850 MW | 850 MW | Yes |

The owner approved correcting Grain to 1,404 MW when the designs are built in.

## Checks on the trial (27 December 2026)
Phone size, High quality, on a test computer. Real phones: not measured.

| Check | Limit | Today | With the four designs |
|---|---|---|---|
| Longest pause, first zoom: Staythorpe, Drax, London | 100 ms | not measured | 60, 39, 49 ms |
| The same to Peterhead, Grain, Connah's Quay, Severn | 100 ms | not measured | 52, 52, 48, 58 ms |
| Processor slowed four times: Staythorpe, Drax, London | 250 ms | 182, 148, 154 ms | 216, 141, 132 ms |
| The same to the four | 250 ms | not measured | 132, 155, 165, 172 ms |
| Opening view, triangles (with shadows) | 1.8M (3.5M) | 1.703M (3.324M) | 1.691M (3.302M) |
| Opening view, draw calls (with shadows) | 420 (720) | 382 (687) | 391 (705) |
| Close to the four, most triangles (with shadows) | 2.2M (4.5M) | not measured | 1.914M (4.214M) |
| Close to the four, most draw calls (with shadows) | 420 (720) | not measured | 225 (660) |
| Model memory, standard test | 115 MB | 103 MB | 109 MB |
| Model memory, after going close to all four instead | 115 MB | not measured | 115 MB: at the limit |
| Download before the map shows | 1,500 KB | 1,423 KB | 1,429 KB |
| Added to the page, compressed | about 7 KB | | 6.7 KB |

Each pause is one run: `zoom.js` stops as soon as all are within the limit.

| Check | Result |
|---|---|
| Triangles close up / far away | Peterhead 18,004 / 744; Grain 24,982 / 748; Connah's Quay 19,320 / 2,210; Severn 22,838 / 1,230 |
| Layouts (`pembroke.js`) | All four pass: no roads through buildings, nothing outside the fence, no clashes |
| `sizes.js`, `joins.js`, `zoom.js swap` | Pass |
| Other sites, substations and lines (115, 83, 111) | Positions, capacities and lines unchanged. The ground under four neighbours and three substations moved by up to 0.052 map units, most at Severn's substation (0.052) and BritNed (0.018) |
| Power lines | Hidden on the sheet; see `power-lines.jpg`. Peterhead and Grain look clear. At Connah's Quay and Severn Power the map's lines run low across the site, among the cooling rows and past the boiler house. The lines are unchanged: today's simple models are turned round by a chance number, so the lines pass behind them. The new layouts face the right way (within 15°, like every station), which puts buildings under the lines. Severn was moved slightly and its cooling block lowered to help |
| Full test run, the 2D map, journey, checks B and C | Not run: due when they are built in |

## For whoever builds these in
- Memory and draw calls are close to their limits. A further group will need savings first.
- Settle the power lines at Connah's Quay and Severn Power (`power-lines.jpg`). Approved: bend the drawn lines around the two sites, keeping their ends and flows. Look with the lines on: checking only the points of a line misses the stretches between them, and counting every cable includes ones hidden underground.
- Seabank, already on the map, may have the same fault: some points of a line fall inside its hall and a chimney. Not looked at. *(Checked for v0.20.0-rc.7: no cable touches Seabank, Connah's Quay or Severn Power. That reading joined the end of one of a line's two cables to the start of the other.)*
- Add the estimates above to each station's note in `data.js`.

## Photograph credits
From [Geograph](https://www.geograph.org.uk), all [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/). Used for reference only: none is copied into the pictures.
- **Peterhead:** Bill Harrison (7200003), JThomas (6609844), Richard Webb (6571606, 6571615), Ralph Greig (7431100), Roger Cornfoot (4522145), Mike Pennington (3710500), Colin Park (8243089).
- **Grain:** Chris Whippet (5106760, 5107777, 4954710), Roger A Smith (5293876), Chris (5535588), Oast House Archive (5451635).
- **Connah's Quay:** Chris (4695455), N Chadwick (7350728), David Smith (7542443), Ceri Thomas (3792376), Peter Aikman (2716840), Carys Brewster (2378859), Mat Fascione (6162457), Mike Parker (7040873), Matt Harrop (4451274).
- **Severn Power:** M J Roscoe (6945076), Robin Drayton (6620600, 5527482, 5237240, 4505988, 2989308, 5090633), Chris Andrews (5368087).
