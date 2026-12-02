# USC Simulator — notes for Claude

- Single-file browser game. Source lives in `src/`; `python3 build.py` produces `index.html`. Always rebuild and commit `index.html` with source changes (GitHub Pages serves it).
- three.js **r128** UMD from cdnjs (global `THREE`). Don't use APIs added after r128.
- The JS files are numbered and share state through `window.__W` (world, from 01) and `window.GAME` (`G`, everything else). Later files may wrap functions from earlier ones (e.g. `G.placeAct`).
- World coordinates: meters, x = east, z = south, origin = Tommy Trojan (34.0205678, -118.2854346).
- Interiors are built far away at x ≥ 7000 and entered by teleport (`G.enter(id)` / `G.exitRoom()`).
- Keep facts about USC accurate. If unsure, leave it out. Terminal issuers are deliberately fictional; benchmarks come from FRED.
- Test headless with Playwright + Chrome (`--use-angle=swiftshader`). Wait for `window.GAME.ready`, then click `#play`.
