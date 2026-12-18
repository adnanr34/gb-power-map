# GB power map

An explorable 3D map of Great Britain's electricity system, drawn as a hex-tiled strategy-game world.
Power stations, wind farms, hydro, solar and interconnectors are sized by capacity, and transmission
lines (thicker for higher voltage) carry animated flows.

**Live now** mode fetches real-time generation by fuel type and per-interconnector flows from
Elexon's BMRS API every 5 minutes, straight from the browser. Station outputs are national totals
shared out by capacity, and line flows come from a simplified DC power-flow model. The other
scenarios use approximate data (c. 2025).

Contains BMRS data © Elexon Limited copyright and database right.

Open `index.html` in a browser, or serve the folder with any static host (GitHub Pages: Settings → Pages →
Deploy from branch → `main` / root).
