# Gas stations, fourth and last group: designs and measurements

Damhead Creek & Medway, Keadby 1 & 2, South Humber, West Burton & Cottam, Rye House & Enfield, Rocksavage & Carrington, and Spalding & Sutton Bridge. **Status: built for v0.20.0-rc.8.** On 28 December 2026 the owner asked for this work to run overnight without their input, so the design choices below were made without them. They have not yet seen or approved the pictures.

![The seven designs](sheet.jpg)

`sheet.jpg` shows each station by day and by night, and from far off at phone size. `shoot.js` takes the pictures: see [the third group](../gas-group-3/README.md) for how to run it.

## The main choice: two stations on one plot
Each of these map entries stands for two or more real stations. The most recognisable parts of two are drawn side by side, with a hedge between them. Each station's details say so, and how far apart they really are where that is a long way.

| Map entry | Left | Right | Not drawn |
|---|---|---|---|
| Keadby 1 & 2 | Keadby 2 | Keadby 1 | They really are next to each other |
| South Humber, Immingham & Killingholme | South Humber Bank | Immingham | Killingholme, and Immingham's new unit |
| West Burton & Cottam | West Burton B | Cottam Development Centre | The closed coal stations |
| Spalding & Sutton Bridge | Spalding | Sutton Bridge | Spalding's extension |
| Damhead Creek & Medway (plot turned half round) | Medway | Damhead Creek | |
| Rye House & Enfield | Rye House | Enfield | |
| Rocksavage & Carrington | Rocksavage | Carrington | |

The other way was to draw one real station for each entry. That would have been simpler, but the name would promise something the map doesn't show.

## Capacity
From [DUKES 5.11, May 2026](https://www.gov.uk/government/statistics/electricity-chapter-5-digest-of-united-kingdom-energy-statistics-dukes). Every station keeps its earlier drawn size (`szMw`), so nothing moves.

| Map entry | Was | Now | Made up of |
|---|---|---|---|
| Damhead Creek & Medway | 1,500 | **1,560** | 805 + 755 |
| Keadby 1 & 2 | 1,600 | **1,572** | 732 + 840 |
| South Humber, Immingham & Killingholme | 3,200 | **3,570** | South Humber Bank 1,400, Immingham 1,252, its new unit 299, Killingholme 619 |
| West Burton & Cottam | 1,775 | **1,777** | 1,332 + 445 |
| Rye House & Enfield | 1,160 | **1,123** | 715 + 408 |
| Rocksavage & Carrington | 1,690 | **1,694** | 810 + 884 |
| Spalding & Sutton Bridge | 1,710 | **2,068** | Spalding 950, its extension 299, Sutton Bridge 819 |
| Seabank (redrawn earlier) | 1,150 | **1,205** | |

The map's gas total goes from 29.4 to 30.2 GW. Immingham's new unit (Elexon `T_HUMR-4`) now counts in the Humber's live output too.

## Chimneys
1000 in a layout is 70 m of height. Heights below are to scale; distances along the ground are squeezed.

| Station | Height | Source |
|---|---|---|
| Keadby 2, Keadby 1 | 75 m; two of 60 m and one of 47 m (a second of 47 m isn't drawn) | Environmental permit |
| Immingham | 90 m, one wide with four flues and one slim | Permit |
| South Humber Bank | 70 m | **Estimate** from photographs |
| West Burton B | 70 m | **Estimate** from photographs |
| Cottam Development Centre | 75 m, and 40 m bypass | Permit |
| Spalding | 78 m | Permit |
| Sutton Bridge | 75 m | **Estimate** from photographs |
| Damhead Creek | 75 m | Permit |
| Medway | 65 m | **Weak:** Wikipedia only |
| Rye House | 58 m | A Hertfordshire County Council planning paper about the site next door |
| Enfield | 65 m, 7 m wide | Permit |
| Rocksavage | 70 m | Permit |
| Carrington | 75 m | Permit |

Permits, all on GOV.UK (`assets.publishing.service.gov.uk/media/…`): Keadby `6852ab23235ba1380b6aa68d`, Immingham `68a438ab32d2c63f869343d4`, Cottam `5e21c8c9ed915d1f1c13f677`, Damhead Creek `5e440a53e5274a6d2f754ea9`, Enfield `5e5501dce90e074dc668a3e2`, Rocksavage `5ede497386650c6f84f4aa7f`, Carrington `5e5fa84ce90e077e35bed137`, Spalding (uploads, file 883721). The permits for South Humber Bank (`5a818803ed915d74e33feb77`) and Sutton Bridge (`5e3ac31a40f0b6090ad56221`) give no height.

## What the photographs show
[Geograph](https://www.geograph.org.uk) numbers; the page is `geograph.org.uk/photo/<number>`. All are CC BY-SA 2.0. None is copied into the map.

- **Keadby:** tall cream Keadby 2 with one bright chimney (7880703, 7890879 Chris Allen); a long row of white fans; Keadby 1's grey blocks with a plum stripe and chimneys on steel frames (4594015 Graham Hogg; 5940797 Ian S; 6811372 Patrick Hall); the canal in front (7890900 Chris Allen).
- **South Humber Bank:** white chimneys on blue frames, pale halls (7704969, 7704967 Simon Tomson; 3716861, 3716875 Nigel Thompson; 2524962 Jonathan Thacker). **Immingham:** a fat chimney with a black top behind long cooling rows (155159, 155043 David Wright, from 2006).
- **West Burton B:** three white units with ringed chimneys, and cooling blocks with big round fans (5366543 Mat Fascione; 5086762, 5090721 Chris Morgan; 2193611 Jonathan Thacker). **Cottam:** blue-grey boiler house, a tall and a short silver chimney (4949743 Mat Fascione; 4152838 Alan Murray-Rust; 3040561 Jonathan Thacker).
- **Spalding:** long white hall, two dark chimneys, a big raised cooler (8430339 Simon Tomson; 8430334, 6857682, 6857674 Chris; 7205356, 5437950 Bob Harvey). **Sutton Bridge:** white chimneys on red frames (6571497 Hugh Venables; 7255927 David Howard; 1874589 Richard Humphrey; 4359808 Chris Allen; 3401886 J.Hannan-Briggs; 4957335 Chris).
- **Damhead Creek:** a dark grey cooler on braced legs (1819252 Chris Whippet; 1076819 David Anstiss). **Medway:** slate foot, white louvres, a switchyard in front (648321 Richard Dorrell; 1628366 David Anstiss).
- **Rye House:** three silver chimneys on yellow frames, a white cooler with blue pipes (6689114, 3550467, 3488430 N Chadwick; 3067821 Derek Harper). **Enfield:** one chimney beside a two-tone block (3187368, 3187942 Robin Webster; 7601416 Chris Allen; 3257878 N Chadwick).
- **Rocksavage:** spiral ribs on the chimneys, a long row of white fans (5804679 Chris Allen; 1003835 Alan Murray-Rust; 4757220 Ian Greig). **Carrington:** only its pylons (5236063, 5236540 Benjamin Shaw).

Building outlines are from OS OpenMap Local, October 2026. Contains OS data © Crown copyright and database right 2026, Open Government Licence.

## Estimated or illustrative
- **Carrington's colours and building shapes are estimates.** Its outline shows two matching units and a long cooling row, but no open close-up photograph was found.
- Building heights, chimney widths, fan numbers, Medway's cooling row, tanks, small sheds, transformers, pipes, trees, cars, and the shape of the canal and rivers.
- The orange band on each chimney is the map's colour for gas.
