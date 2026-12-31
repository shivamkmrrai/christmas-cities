---
name: miniature-world
description: Build an interactive 3D miniature world in the browser - a city, village, harbour, landmark or invented place standing on a cut-away block of earth, with five weathers, day and night, people, traffic, boats and sound. Use when someone asks for a 3D diorama, isometric city, miniature world, tiny town, snow globe style scene, or wants to add a place to the Christmas cities project. Not for 3D printing, CAD, floor plans or flat maps.
---
# Miniature world

The engine is finished: weather, light, snow, water, people, traffic, sound, camera and buttons. You write one file, the place itself.

The person may not be a programmer. Speak plainly, show pictures, and do the technical steps for them.

## 1. Agree on the place
Ask only for what is missing: which place, and the 3 to 5 things people must recognise. Then write a short plan and wait for a yes:
- a map of the 44 x 44 ground with coordinates: landmarks, blocks, roads, water, open squares
- each landmark with the 6 to 10 features that make it recognisable
- the local house: walls, floors, windows, roof
- what moves, and one special night moment

A picture from the person is the layout to follow. For a real place, look up the landmarks instead of guessing. Do not add real brand names or logos unless the person asks and may use them.

## 2. Make the project
```
python3 <this skill's folder>/scripts/start.py <new folder> --name "Space Port"
```
This copies the engine and turns the starter town into `js/cities/space-port.js`. It never writes into a folder that has files in it.

If the script says the engine is missing, this skill was installed without the rest of its repository. Ask the person to install the whole plugin.

If you are already inside a copy of the full project, skip the script: copy `js/cities/starter.js` and add a line to `js/cities/index.js`.

## 3. Build it
Read `docs/BUILD-A-CITY.md` in the new project first. It lists the sizes, tools, materials and every field of a city file. Then read the starter file from top to bottom. The finished cities the guide mentions, such as `paris.js`, are in `js/cities/` of this plugin, two folders above this skill's folder. Read them as examples, do not copy them.

Work in this order and look at the result after each step: ground and roads, landmarks, houses, streets, life, Christmas.

- Change only the city file. If the engine lacks something, add it as a general option that is off by default.
- Tall things go at the back, near (-22, -22). The camera looks from +x +z.
- Use `stamp()` for anything repeated, such as windows. Use `box()`, `cyl()`, `beam()` for single parts.
- Call `blockR` or `blockE` for every solid thing, so people walk round it.
- Get the proportions of a landmark right before its details.
- Mountains need broken, rocky shapes. Smooth cones look like toys.
- Replace the starter's houses and lighthouse completely. A recoloured starter is not a new place.

## 4. Look at it
Run `python3 -m http.server 4173` in the project and open `http://localhost:4173`. Opening `index.html` directly does not work.

Before you say it is done, go through "Before you call it done" in the guide: all five weathers, far and close, on a wide screen and a phone width. Say plainly what you could not check.

## 5. Share it
- **As a Claude artifact:** where a tool publishes files from disk, publish `index.html` and everything in `css`, `js` and `minis`, each at its own relative path. Without such a tool, give the person the folder. Never paste the files into one page.
- **As a website:** it is a plain folder. Any static host works, such as GitHub Pages or Vercel, with no build step.

Keep `LICENSE` with every copy.
