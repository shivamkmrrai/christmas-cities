# Build your own city

You make one file. The engine does weather, light, snow, water, people, traffic and sound.

## Start in five minutes

1. Copy `js/cities/starter.js` to `js/cities/my-town.js`. In the copy, set `id: 'my-town'` and `title: 'My Town'` near the bottom.
2. Add a line to `js/cities/index.js`:
   ```js
   { id: 'my-town', name: 'My Town', short: 'MYT', hidden: true, load: () => import('./my-town.js') },
   ```
   `hidden: true` keeps it out of the dock while you work. Until you make its dock picture (see below), the console shows one "404" for it. That is fine.
3. Start the server (see the README) and open `http://localhost:4173/#my-town`.
4. Change a number, save, reload. If you still see the old version, turn on **Disable cache** in your browser's developer tools.

## The ground

| Thing | Size |
|---|---|
| The square of ground | 44 x 44 units, from -22 to 22 on x and z. y is up |
| Camera | Looks from +x +z. The corner (22, 22) is nearest |
| Pavement, road, water | y = 0.1, 0 and -1.15 |
| Bottom of the block | y = -4.2 |
| A person | 0.43 tall |
| One floor of a house | about 0.86 |

Put tall things at the back, near (-22, -22). In front they hide everything else. Landmarks look right when they are stylised: the Eiffel Tower here is 26 units tall, far too small for its people, and still feels huge.

## Plan before you build

Write this down first. It saves the most time.

1. A map: landmarks, blocks, roads, water and open squares, with coordinates.
2. Three to five landmarks, each with the features everybody would recognise. Get the proportions right before the details.
3. The local house: walls, floors, windows, roof, shopfronts.
4. What moves: cars, boats, people, birds.
5. One special night moment, such as a sparkling tower.

## Building tools

All from `js/engine/kit.js`. Colours are written like `0xb5523f`. `m` is a material name.

| Tool | Makes |
|---|---|
| `box(w, h, d, x, y, z, colour, m)` | A box. x, z is its middle, y its underside |
| `cyl(r, h, x, y, z, colour, m, sides, top)` | A cylinder. `top` below 1 makes it narrower at the top |
| `ball(r, x, y, z, colour, m)` | A ball. y is its middle |
| `beam([x,y,z], [x,y,z], thickness, colour, m)` | A bar between two points |
| `frustum(w, d, h, [left, right, front, back], x, y, z, colour, m)` | A roof block. The four numbers say how far each side leans in |
| `at(x, y, z, turn, () => { ... })` | Builds everything inside round a new middle point, turned |
| `put(geometry, m, colour, mtx(x, y, z, ...))` | Any Three.js geometry |
| `stamp(name, geometry, m, mtx(...))` | The same, for a part you repeat many times. Much faster: use it for windows |
| `tree(x, z, size)` | A street tree that loses its leaves in winter |
| `string(a, b, sag, count)`, `bulb(x, y, z)` | Fairy lights |
| `lamp(x, z)` | Warm light on the ground and walls at night |
| `blockR(x, z, w, d)`, `blockE(x, z, r)` | Tells people to walk round this rectangle or circle |
| `district(delay, () => { ... })` | Groups things that rise from the ground together. Delay 0 to 2 |
| `rr(a, b)`, `pick([...])` | A random number, a random choice. Always the same result for the same `reseed()` |

**Materials:** `stone` `lit` `plain` `slate` `brick` `iron` `metal` `dark` `wood` `cloth` `paint` `gold` `hedge` `grass` `road` `pave` `cobble` `ice` `snow` `glass` `shop` `glow` `glowsoft`. Snow, wet streets and lit windows come with them. `glass` is a window that lights up at night, `glow` always shines after dark.

**Christmas things**, from `noel.js`: `fir` `stall` `cart` `cane` `gift` `balloons` `snowman` `deer` `lightArch`.

## What a city file gives to the engine

| Field | Meaning |
|---|---|
| `id`, `title` | Short name and shown name |
| `build()` | Builds everything, returns the block of earth |
| `walkable(x, z)` | True where people may walk |
| `groundY(x, z)` | The height people walk at |
| `roads`, `roadY(x, z)` | Closed loops of points: `[points, how many cars, speed]`, and their height |
| `boats` | The same as roads, on water |
| `isWater(x, z)` | True over water |
| `water` | `null`, or `area`, `shore` and `spill` as in the starter |
| `gutters` | Thin streams of rain off the edge: `[x, z, width, height]` |
| `sparks` | Points that sparkle at night: x, y, z, x, y, z ... May be empty |
| `smoke()`, `staff` | Keep these two lines as they are in the starter |
| `play`, `snowProps()` | Children, snowmen and walls that appear with the snow |
| `life` | `people` (how many), and if you like `skaters`, `sled`, `extras`, `flocks`, `pigeons`, `swans`, `carousel` |

**No water?** Use `water: null, boats: [], isWater: () => false`, and make one slab of earth for the whole square. `js/cities/new-york.js` does this.

## Learn from the other cities

| You want | Look at |
|---|---|
| A river, a bridge, an iron tower | `paris.js` |
| Buses, taxis, brick terraces | `london.js` |
| Glowing screens and skyscrapers | `new-york.js` |
| A train, a mountain, falling petals | `tokyo.js` |
| Hills, a lake, a cable car | `interlaken.js` |

## The dock picture

When the city is finished, make its small picture with `tools/minis.js`. The steps are at the top of that file. Save it as `minis/my-town.webp`, then remove `hidden: true`.

The dock is drawn for five cities. If you add yours, take one out, or check that the row still fits on a phone.

## Before you call it done

1. No red errors in the browser console.
2. Look at all five weathers, from far and close up.
3. Nobody walks through walls or on water. Boats never touch.
4. Every string of lights is tied to something at both ends.
5. The city is not hidden behind the title or the weather bar, on a computer and on a phone.
6. The frame counter (key F) stays above 50 in the rain. If not: use `stamp()` for small parts, and leave out details on sides the camera never sees.

## Changing the engine

If the engine lacks something, add it as a general option that is off unless a city asks for it. Then check that the other cities still look the same.
