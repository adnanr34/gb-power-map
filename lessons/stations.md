# Lessons: stations, landscape and grid links

Read this before changing a station, its ground, the size of things, or the lines and cables. Add to it at the end of a release: short, specific, one line each.

- How big everything is drawn is `SIZE` in `template.html` (stations, closed stations, towns, pylons, substations, turbines, solar). Change it there, then run `sizes.js`: it checks nothing overlaps, stands in the sea, loses panels or is hard to tap.
- Separating crowded sites (`declump`) once checked only that a site's middle stayed on land, so 13 of them hung over the sea. It counts wet corners now.
- Stations drawn by script (`pembroke.js`, `staythorpe.js`) share the tools in `sitekit.js`: shapes, painted ground, detail levels and night light. Add a new one there and in `HERO` (`landmarks.js`), not by copying a file.
- Shared parts for gas stations are in `gaskit.js`; `marchwood.js` shows how to use them. Register a scripted station in `DRAWN` (`sitekit.js`) with its chimneys, lights and draw function, and in `HERO`.
- A new scripted station needs a plain copy for a distance (`p.swap` in `sitekit.js`): about 32,000 triangles each would add up over 20 stations.
- The ordinary gas stations turn themselves by a chance number. A script that replaces one must set its own direction, or it faces the wrong way: Marchwood's harbour was first dug into a hillside.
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
