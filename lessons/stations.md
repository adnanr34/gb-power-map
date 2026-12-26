# Lessons: stations, landscape and grid links

Read this before changing a station, its ground, the size of things, or the lines and cables. Add to it at the end of a release: short, specific, one line each.

- How big everything is drawn is `SIZE` in `template.html` (stations, closed stations, towns, pylons, substations, turbines, solar). Change it there, then run `sizes.js`: it checks nothing overlaps, stands in the sea, loses panels or is hard to tap.
- Separating crowded sites (`declump`) once checked only that a site's middle stayed on land, so 13 of them hung over the sea. It counts wet corners now.
- Stations drawn by script (`pembroke.js`, `staythorpe.js`) share the tools in `sitekit.js`: shapes, painted ground, detail levels and night light. Add a new one there and in `HERO` (`landmarks.js`), not by copying a file.
- Shared parts for gas stations are in `gaskit.js`; `marchwood.js` shows how to use them. Register a scripted station in `DRAWN` (`sitekit.js`) with its chimneys, lights and draw function, and in `HERO`.
- A new scripted station needs a plain copy for a distance (`p.swap` in `sitekit.js`): about 32,000 triangles each would add up over 20 stations.
- The ordinary gas stations turn themselves by a chance number. A script that replaces one must set its own direction, or it faces the wrong way: Marchwood's harbour was first dug into a hillside.
- An ordinary gas station is now a layout in `gassites.js`, turned into a station by `gkStation` (`gaskit.js`): fence line, roads, solid shapes, chimneys, water, beach and small parts. Copy one of those, not `marchwood.js`. Four of them cost about 10 KB compressed.
- Chimney places in a layout must match where `gkBoiler` puts them (its chimney is off centre, and turning moves it), or the steam and orange band float beside the chimney. Look at each one closely.
- Lowering a station's ground can lift or drop its neighbours. Compare the height of every site and substation with the old build: Coryton's shelf first raised Thurrock battery.
- While sites are being built, later ones have only their planned place and size (`x0`, `z0`, `sc0`). Using `x` or `sc` gave an empty number, and the whole map failed to start.
- A beach needs its own smooth slope (`shore`), with the ground below it cut a little deeper. Draped straight over the land it comes out ragged.
- Turned buildings and straight roads don't mix by eye: painted roads ran through the halls at Coryton and Langage and looked fine from above. `pembroke.js <station>` now checks every road and corner in a layout.
- Cables from the sea are drawn with points 0.6 apart, wider than a dock, so one hung in the air across Shoreham's. Near these yards they get closer points and stay below the yard, beach and dock (`gkUnder`).
- When a station gets its real chimneys, check the About panel's words about chimneys and size.
- The saved figures can say a station is off, so a test for steam must set its output first.
- Look at a new station in all three map styles. The low-poly style's facets are 0.75 across, and flooded Marchwood's yard; `SITE_FACETS` gives a waterside site its own small ones.
- Before drawing a real station, look at the site plan in its environmental permit (often on the last pages) and at real photographs. Staythorpe was built once from the permit's words alone, with the wrong layout, and had to be rebuilt.
- To draw something at an angle, use `K.turn(x,z,angle,draw)` in `sitekit.js`: draw it round 0, 0 as if it faced the front. Add a row of small `solids` for its shading, because those can't be turned.
- The map's scenery comes from one run of random numbers (`rnd`). A new station model must use as many as the old one did (Staythorpe keeps seven trees), or every later house, tree and wind turbine moves. Use `siteRnd` inside a station.
- Land points are 0.25 apart, too coarse to dig a river bed: level the flood plain, lay the water on top and let grassy banks give it depth. Give a site's ground to `SITE_KEEP` so low-poly woods and big facets stay out of it.
- Trees are the costly part of a landscape: many small round shapes, each drawn again for its shadow. Count triangles by area before trimming, and put reeds and other tiny things in the closest layer, which casts no shadow.
- Links from sites to the grid are in `joins.js`. A substation's model may be moved clear of a station, but distances and town matching use its first place (`hx`, `hz`), or the power flows change. Compare every flow with the old build after touching either.
- `nearestNode` runs before the substations are moved as well as after, so `hx` may not exist yet.
- On the 2D map a site is one dot at its centre, so anything that starts at a plot's edge needs its own start there (`jc`).
- Blender isn't preinstalled: `pip install bpy` in a virtual environment outside the repo works (5.3.1 needs Python 3.13), and each model script takes seconds.
- Towns are built before the ground is levelled for stations, so raised ground can bury a town: Langage hid half of Plymouth, unnoticed, until the owner saw it. Anything that raises land goes through `belowTowns` (`terrain.js`), and `joins.js` checks every town.
- Check a chimney's shape against OS outlines and the permit plan, not only photographs: Didcot B's look square from far off and are round.
- True building sizes come from the OS OpenMap Local download. Geograph's pages refuse automated reading, but its API (`api.geograph.org.uk`) gives photo details.
- To hide the map's power lines in a design picture, hide the meshes whose material has `uDash`, at every draw: `shoot.js` in `design/gas-group-2` does it.
- Look at a new station from straight above and from all four sides before showing pictures: Saltend's approved view hid a road outside the sea wall, a road under the transformers and a shed inside a cooling row.
- The layout tests only see what is in `solids`. Put sheds there too, and check transformers, tanks, steps and parked cars by eye.
- The map's coast may cut across a waterside plot. Print the ground's height over the plot first, then step the wall, fence, road and beach (`shore`'s fourth value) in to follow it.
- Land points are about 270 of a station's lengths apart, so lowering one outside a yard also lowers the yard's edge. Reshape the painted beach above the land instead.
- Red chimney lights blink, so one night picture can show a station without them.
