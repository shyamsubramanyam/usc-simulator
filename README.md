# USC Simulator

A walkable 3D University Park campus in the browser, built from real OpenStreetMap data. Get a breakfast burrito at Dulce, a drink at Rock & Reilly's (say hi to Auggie Rose), a party at Sigma Chi, and trade bonds on the terminal at Marshall.

**Play:** https://shyamsubramanyam.github.io/usc-simulator/

A fan project. Not affiliated with or endorsed by the University of Southern California.

## Story: Senior Fall
You have 14 in-game days until winter break, told in five chapters: Welcome Back, The Row & The Heart, Villain Era, Finals Week and The Last Night. Take your Corporate Finance final at Fertitta Hall on Day 12 or 13; studying at Leavey gives you hints. On Day 14, be at Tommy Trojan by 10pm and choose where to spend the last night. Your stats and that choice decide which of 13 endings you get. After the ending you can keep playing in free roam. The phone has a **Story** app that shows your current chapter.

You can fight anyone you can talk to, and flirt with any student in the crowd.

## Controls
| Key | Action |
|---|---|
| WASD / arrows | Move · Shift to run · Space to jump |
| Hold into a wall | Climb onto the roof |
| E | Use / enter / talk |
| B | Summon a bike (E to ride) |
| R (hold) | Swing |
| T | Throw a football |
| G | Fight On ✌ |
| V | First person |
| F / N | Fast-forward · skip an hour |
| J / L / M | Next mission · things to do · map |
| H / Esc | Hide keys · menu |

On a phone you get an on-screen joystick and buttons.

## What's real
- **Campus:** 2,300+ buildings, roads, walkways and trees from OpenStreetMap (Exposition Park to West Adams). Heights come from OSM where it has them.
- **Time:** the clock starts at the current Los Angeles time.
- **Weather:** the live Open-Meteo forecast for LA. Data from the last build is baked in as a fallback.
- **Terminal:** the Treasury curve and ICE BofA credit spreads are seeded from FRED. Prices then move by simulation, and the corporate issuers are fictional.

## Working on it
Everything ships as a single `index.html`, so there's no framework and no npm.

```
src/shell.html          page markup + CSS (HUD, dialogs, title screen)
src/js/01-world.js      renderer, buildings, roads, trees, landmarks, sky, weather model
src/js/02-player.js     character, physics, collisions, camera, input, HUD, main loop
src/js/03-ui-missions.js dialogs, missions, places, map, menu, customization, NPC crowd, drunk shader, audio
src/js/04-venues.js     interiors (Rock's, Sigma Chi, Palms, Dulce, Ministry of Coffee, Marshall), minigames, cars
src/js/05-systems.js    terminal, Coliseum game, chalk, phone, live weather
data/world.json         processed OSM geometry + named places
data/weather.json       baked LA forecast
data/rates.json         FRED rates/spreads snapshot
tools/                  scripts that regenerate data/
build.py                concatenates everything into index.html
```

1. Edit files in `src/`.
2. Run `python3 build.py`.
3. Open `index.html` in a browser to test.
4. Commit **both** your `src/` changes **and** the rebuilt `index.html`, because GitHub Pages serves `index.html`.

To avoid stepping on each other, work on a branch, open a pull request, and merge.

**Adding a place:** add an entry to the `PL` list in `tools/prep_world_2.py` (id, name, kind, lat/lon, description), re-run the data tools, then give it behavior in `ACT` (03) or as an interior (04).

**Refreshing data:**
```
bash tools/fetch_osm.sh && python3 tools/parse_osm.py && python3 tools/prep_world_1.py && python3 tools/prep_world_2.py
python3 tools/fetch_weather.py
python3 tools/fetch_rates.py
```

## Credits
Map data © OpenStreetMap contributors (ODbL). Weather: Open-Meteo. Rates: FRED, Federal Reserve Bank of St. Louis; ICE BofA indices. 3D: three.js.
