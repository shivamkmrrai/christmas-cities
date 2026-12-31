# Christmas cities

Five small 3D cities at Christmas, and a kit for building your own. Everything you see is made in code with [Three.js](https://threejs.org): no 3D files, no build step, no framework.

[![Christmas cities: five cities, five weathers](docs/showreel.webp)](https://shivamkmrrai.github.io/christmas-cities/docs/showreel.mp4)

**[Watch the film with sound](https://shivamkmrrai.github.io/christmas-cities/docs/showreel.mp4)** · **[Open the live cities](https://shivamkmrrai.github.io/christmas-cities/)**

- **Five cities:** Paris, London, New York, Tokyo, Interlaken
- **Five weathers:** sunny, sunset, rainstorm, snowfall, Christmas Eve
- **Alive:** people, cars, boats, birds, smoke, snowball fights
- **Sound:** wind, rain and music, all made live in the browser

## Run it

You need [Python](https://www.python.org) (already on many computers) or [Node](https://nodejs.org).

```
python3 -m http.server 4173
```

or

```
npx serve . -l 4173
```

Then open `http://localhost:4173`. Double-clicking `index.html` does not work, because browsers block code modules in plain files.

## Build your own world

1. Press **Use this template** on GitHub, or fork the repo.
2. Open `http://localhost:4173/#starter`. This is a small harbour town, made to be copied.
3. Copy `js/cities/starter.js`, add one line to `js/cities/index.js`, and start changing it.

<img src="minis/starter.webp" width="180" alt="The starter town: a lighthouse on a quay">

You write only the place: ground, buildings, roads. The engine gives you weather, light, snow, water, people, traffic and sound. **[docs/BUILD-A-CITY.md](docs/BUILD-A-CITY.md)** explains each step.

It does not have to be a real city. A fishing village, a space port or your own street works the same way.

### With the Claude skill

This repo is also a Claude plugin. In Claude Code, run these two lines:

```
/plugin marketplace add shivamkmrrai/christmas-cities
/plugin install miniature-world@miniature-worlds
```

Then ask: "Make a 3D miniature world of [your place]". The skill plans it with you, copies the engine into a new folder, builds the place and can publish it as a Claude artifact.

### With another AI assistant

Most of this project was made by describing it to an AI. Open the folder in a coding assistant and try:

> Read docs/BUILD-A-CITY.md and js/cities/starter.js. Then plan a new city for me: [your place]. List the landmarks and where they stand on the 44 x 44 ground. Wait for my yes before you write code. Do not change the engine files or the other cities.

## Where things are

| Path | What it holds |
|---|---|
| `js/cities/` | One file per city, and `index.js`, the list in the dock |
| `js/cities/starter.js` | The town to copy |
| `js/engine/kit.js` | Materials and building tools |
| `js/engine/noel.js` | Christmas trees, stalls, carts, snowmen, light figures |
| `js/engine/weather.js` | The five weathers, one row of numbers each |
| `js/engine/life.js`, `people.js`, `cars.js`, `vehicles.js` | Everything that moves |
| `js/engine/sky.js` | Water, rain, snow, clouds, rainbow, fairy lights |
| `js/engine/stage.js` | Camera, sun, shadows, loading a city |
| `js/engine/sound.js`, `lofi.js` | Sound and music |
| `js/engine/title.js` | The hand-drawn title lettering, A to Z |
| `js/engine/ui.js`, `css/style.css` | Dock, weather bar, buttons |
| `skills/miniature-world/` | The Claude skill for building new worlds |
| `tools/minis.js` | Makes the dock picture of a city |

## Keys

1 to 5 weather, arrows move, + and - zoom, 0 full view, H hide the buttons, F frame counter.

## Put it online

It is a plain folder, so any static host works. On [Vercel](https://vercel.com): **Add New > Project**, pick your repo, framework preset **Other**, leave the build fields empty, **Deploy**.

## Contributing

New cities, fixes and ideas are welcome. Please keep city facts in the city's own file, keep the engine general, and check all five weathers before you open a pull request.

## Licence

The code is under the [MIT licence](LICENSE): use it, change it, share it, also in paid work. Keep the licence text.

- **Brand names are not included.** Some billboards in New York and Tokyo show real brands (Nike, Louis Vuitton). Those names and logos belong to their owners, who have no connection to this project. Replace them before you use those two cities in your own work.
- Three.js and mp4-muxer (both MIT) load from jsDelivr. The Inter font loads from Google Fonts.
- The Christmas tune is "Silent Night" (1818). The lofi track was written for this project.
