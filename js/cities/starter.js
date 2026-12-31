/* STARTER: a small harbour town, made to be copied.
   Copy this file, rename it, add a line to index.js, and change it piece by piece. docs/BUILD-A-CITY.md explains every step.

   The ground is a square of 44 x 44 units: x and z go from -22 to 22, y is up.
   The camera looks from +x +z, so the corner at (22, 22) is nearest and tall things belong at the back, near (-22, -22).
   A person is 0.43 tall, one floor of a house about 0.86. Roads are at y = 0, pavements at y = 0.1, the water at y = -1.15. */
import * as THREE from 'three';
import { fir, stall, cart, cane, snowman, deer, lightArch, STAFF, STEAM } from '../engine/noel.js';
import { WATER, FLOOR, M, rr, pick, reseed, district, at, mtx, put, stamp, memo, box, cyl, ball, beam, frustum, bulb, string, lamp, blockR, blockE, tree, WARM } from '../engine/kit.js';

/* ---------- 1. the plan: change these numbers first ---------- */
const QUAY = 10;                             /* land lies left of this line, water right of it */
const ROAD = { x0: -14.4, z0: -13.4, x1: 4.4, z1: 13.4, w: 2.4 }; /* a ring road round the square: its middle line and its width */
const TREE = [-5, 1];                        /* the big Christmas tree */
const TOWER = [7.4, -15.6];                  /* the lighthouse */
const WALLS = [0xb5523f, 0xd9a24a, 0x54748a, 0xe4d8c0, 0x6f8a63, 0xc98468], ROOFS = [0x4a4f57, 0x5b4238, 0x3f4a52];
const BLACK = 0x1d2022, WHITE = 0xece6da;

/* ---------- 2. small parts, used many times ---------- */
/* stamp() draws hundreds of the same thing for the price of one. Use it for windows, lamps, fences */
const pane = () => new THREE.PlaneGeometry(1, 1), frame = () => new THREE.BoxGeometry(1, 1, 1);
function win(x, y, z, w = .36, h = .52) {
  stamp('starterFrame', frame, 'paint', mtx(x, y + h / 2, z, w + .1, h + .1, .06)); stamp('starterPane', pane, 'glass', mtx(x, y + h / 2, z + .036, w, h, 1), false);
  box(.03, h, .02, x, y, z + .04, WHITE, 'paint'); box(w, .03, .02, x, y + h * .55, z + .04, WHITE, 'paint'); box(w + .18, .05, .14, x, y - .09, z + .04, WHITE, 'paint');
}
function lampPost(x, z) {
  blockE(x, z, .08); cyl(.07, .12, x, .1, z, BLACK, 'metal', 8, .7); cyl(.026, 1.15, x, .2, z, BLACK, 'metal', 8, .8);
  cyl(.055, .16, x, 1.35, z, 0xfff0cf, 'glow', 6, 1.4); cyl(.1, .07, x, 1.51, z, BLACK, 'metal', 6, .3); bulb(x, 1.43, z, 0xffcf8a, 2.4, 3); lamp(x, z);
}
/* a string of lights always hangs between two real things: here two poles and a wire */
function lights(a, b, h = 2.6, sag = .35) {
  for (const [x, z] of [a, b]) { blockE(x, z, .07); cyl(.03, h, x, .1, z, BLACK, 'metal', 8, .7); ball(.04, x, h + .12, z, 0xdba63f, 'metal'); }
  const P = t => [a[0] + (b[0] - a[0]) * t, h - sag * 4 * t * (1 - t) + .03, a[1] + (b[1] - a[1]) * t]; for (let i = 0; i < 12; i++) beam(P(i / 12), P((i + 1) / 12), .008, BLACK, 'dark');
  string([a[0], h, a[1]], [b[0], h, b[1]], sag, 26, WARM, .95);
}

/* ---------- 3. a house. Inside at(x, y, z, turn, ...) everything is built round 0, 0 with the front facing +z ---------- */
function house(x, z, turn, w = 2.9, d = 3.2, floors = 3) {
  const wall = pick(WALLS), roof = pick(ROOFS), f = .86, h = .2 + floors * f, rise = w * .52, side = Math.abs(Math.sin(turn)) > .5;
  blockR(x, z, side ? d : w, side ? w : d);             /* people walk round it */
  at(x, .1, z, turn, () => {
    box(w, h, d, 0, 0, 0, wall, 'brick'); box(w + .1, .16, d + .1, 0, 0, 0, 0x8d8a84); box(w + .12, .07, d + .12, 0, h - .04, 0, WHITE, 'paint');
    /* gable roof: slopes left and right, a triangle of wall in front and behind */
    frustum(w + .34, d + .34, rise, [w / 2 + .15, w / 2 + .15, 0, 0], 0, h, 0, roof, 'slate');
    for (const s of [0, Math.PI]) at(0, 0, 0, s, () => { const g = new THREE.Shape([[-w / 2, 0], [w / 2, 0], [0, rise * .9]].map(p => new THREE.Vector2(...p))); put(new THREE.ShapeGeometry(g), 'brick', wall, mtx(0, h, d / 2 + .175)); win(0, h + .22, d / 2 + .18, .32, .42); for (const q of [-1, 1]) beam([q * (w / 2 + .19), h - .02, d / 2 + .19], [0, h + rise + .02, d / 2 + .19], .05, WHITE, 'paint', .13); });
    /* front: a door, a shop window, rows of windows */
    const n = Math.max(2, Math.round(w / .95)), g = w / n, X = i => -w / 2 + g * (i + .5), front = d / 2 + .02;
    box(.46, .92, .06, X(0), .1, front, pick([0x274a3b, 0x7a1f22, 0x22384d]), 'wood'); box(.62, .08, .3, X(0), 1.05, front + .1, WHITE, 'paint'); bulb(X(0), .98, front + .14, WARM[0], 1.4, 3);
    for (let i = 1; i < n; i++) { box(g - .1, .74, .05, X(i), .2, front, 0x33291f, 'wood'); stamp('starterShop', pane, 'shop', mtx(X(i), .57, front + .03, g - .2, .62, 1), false); box(g - .06, .06, .16, X(i), .94, front + .05, WHITE, 'paint'); }
    for (let k = 1; k < floors; k++) for (let i = 0; i < n; i++) win(X(i), .2 + k * f + .12, front);
    for (const s of [-1, 1]) at(0, 0, 0, s * Math.PI / 2, () => { for (let k = 1; k < floors; k++) for (const q of [-1, 0, 1]) win(q * d * .29, .2 + k * f + .12, w / 2 + .02); });
    at(0, 0, 0, Math.PI, () => { for (let k = 0; k < floors; k++) for (const q of [-1, 1]) win(q * w * .24, .2 + k * f + .12, front); });
    string([-w / 2, h - .06, d / 2 + .1], [w / 2, h - .06, d / 2 + .1], 0, Math.round(w * 5), WARM, .7);
    box(.36, rise * .9, .36, w * .24, h + rise * .3, -d * .2, 0x8a5a48, 'brick'); STEAM.push([...at0(w * .24, h + rise * 1.25, -d * .2, x, z, turn)]);
    lamp(0, d / 2 + .5, '255,190,110', 1.7, .6);
  });
}
/* where a point of a turned house ends up in the town */
const at0 = (a, y, b, x, z, t) => [x + a * Math.cos(t) + b * Math.sin(t), y + .1, z - a * Math.sin(t) + b * Math.cos(t)];

/* ---------- 4. the landmark. Give it the few features everybody would recognise ---------- */
const sparks = [];                           /* points that sparkle at night */
function lighthouse(x, z) {
  blockE(x, z, 1.7); sparks.length = 0;
  at(x, .1, z, 0, () => {
    cyl(1.75, .5, 0, 0, 0, 0x9a9286, 'stone', 28, .94);
    for (let i = 0; i < 6; i++) { const r = 1.25 - i * .1; cyl(r, 1.6, 0, .5 + i * 1.6, 0, i % 2 ? 0xb8322c : 0xf0ebe0, 'plain', 32, (r - .1) / r); }
    for (let i = 0; i < 4; i++) at(0, 0, 0, Math.PI / 4 + i * .5, () => win(0, 1.5 + i * 2.1, 1.13 - i * .13, .26, .44));
    cyl(1.05, .16, 0, 10.1, 0, BLACK, 'metal', 28); for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283; box(.025, .4, .025, Math.cos(a), 10.26, Math.sin(a), BLACK, 'metal'); bulb(Math.cos(a), 10.7, Math.sin(a), WARM[i % 3], .9); }
    put(memo('starterRing', () => new THREE.TorusGeometry(1, .025, 6, 40).rotateX(Math.PI / 2)), 'metal', BLACK, mtx(0, 10.66, 0));
    cyl(.5, 1.05, 0, 10.26, 0, 0xffe2a4, 'glow', 12); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; box(.04, 1.05, .04, Math.cos(a) * .55, 10.26, Math.sin(a) * .55, BLACK, 'metal'); }
    cyl(.78, .75, 0, 11.31, 0, 0xb8322c, 'metal', 24, .1); ball(.11, 0, 12.12, 0, 0xdba63f, 'metal'); lamp(0, 0, '255,200,120', 4.5, 1);
    for (let i = 0; i < 90; i++) { const y = rr(.6, 10), a = rr(0, 6.283), r = 1.3 - y * .062; sparks.push(x + Math.cos(a) * r, y + .1, z + Math.sin(a) * r); }
  });
}

/* ---------- 5. put the town together. district(delay, ...) groups things that rise from the ground together ---------- */
const plate = (x0, z0, x1, z1, y, c, m) => box(x1 - x0, y + .02, z1 - z0, (x0 + x1) / 2, -.02, (z0 + z1) / 2, c, m);
function build() {
  reseed(7);                                 /* the same number always gives the same town */
  const { x0, z0, x1, z1, w } = ROAD, k = w / 2;
  district(0, () => {                        /* ground */
    plate(-22, -22, QUAY, 22, 0, 0x6b6c70, 'road'); const P = 0xb5ada0;
    plate(-22, -22, x0 - k, 22, .1, P, 'pave'); plate(x0 - k, -22, x1 + k, z0 - k, .1, P, 'pave'); plate(x0 - k, z1 + k, x1 + k, 22, .1, P, 'pave'); plate(x1 + k, -22, QUAY, 22, .1, P, 'pave');
    plate(x0 + k, z0 + k, x1 - k, z1 - k, .1, 0xc4b79f, 'cobble');
    for (let x = x0 + 2; x < x1 - 1; x += 1.1) for (const z of [z0, z1]) box(.5, .012, .06, x, .004, z, 0xd8d6cf, 'road'); for (let z = z0 + 2; z < z1 - 1; z += 1.1) for (const x of [x0, x1]) box(.06, .012, .5, x, .004, z, 0xd8d6cf, 'road');
    box(.4, 1.6, 44, QUAY - .1, -1.5, 0, 0xa79b86); box(.5, .1, 44, QUAY - .1, .1, 0, 0xd2c7b2); blockR(QUAY, 0, .5, 44);                /* quay wall */
    for (let i = 0; i < 14; i++) { const z = -20.8 + i * 3.2; cyl(.09, .22, QUAY - .5, .1, z, BLACK, 'metal', 10, .8); ball(.1, QUAY - .5, .34, z, BLACK, 'metal'); blockE(QUAY - .5, z, .1); }
  });
  district(.3, () => {                       /* houses: a row on the left looking at the square, a row at the back */
    for (let i = 0; i < 9; i++) house(-18.7, -13 + i * 3.35, Math.PI / 2, 3.05, rr(3, 3.4), pick([2, 3, 3, 4]));
    for (let i = 0; i < 6; i++) house(-14.6 + i * 3.3, -18.1, 0, 3.05, rr(3, 3.4), pick([3, 3, 4])); house(-18.7, -18.1, Math.PI / 4, 3.1, 3.1, 4);
  });
  district(.7, () => lighthouse(...TOWER));
  district(1, () => {                        /* the square: tree, market, lights */
    const [x, z] = TREE; cyl(1.9, .35, x, .1, z, 0x8f8778, 'stone', 32); fir(x, .4, z, 7.4, 2.5, { big: true }); blockE(x, z, 2.5); lamp(x, z, '255,190,110', 6, .9);
    for (let i = 0; i < 4; i++) { stall(-10.6 + i * 3.2, -9.6, 0, i, i); stall(-10.6 + i * 3.2, 10.2, Math.PI, i + 4, i + 1); } cart(-10.8, -3.6, Math.PI / 2, 1, 0); cart(.9, 5.2, -Math.PI / 2, 2, 1);
    for (const q of [-6.6, 7.2]) { lights([-12.4, q], [-5, q]); lights([-5, q], [2.4, q]); } for (const q of [-1.1, 1.1]) cane(x + q * 2.8, .1, z + 3.4, 1.3); lightArch(x, .1, 8.2, 0); deer(1, .1, -3.6, .6, 1.2); deer(.2, .1, -2.7, .9, 1, 1);
  });
  district(1.3, () => {                      /* trees and lamps along the streets, a small park in front */
    plate(-20.5, 16.4, 3.6, 21, .13, 0x5f7d38, 'grass'); for (let i = 0; i < 8; i++) tree(-19 + i * 3, i % 2 ? 19.6 : 17.8, rr(.9, 1.15), { y: .1 });
    for (let i = 0; i < 9; i++) if (Math.abs(-19.6 + i * 4.7 - TOWER[1]) > 2.6) tree(7.6, -19.6 + i * 4.7, rr(.85, 1), { y: .1 });
    for (let i = 0; i < 8; i++) lampPost(8.9, -11 + i * 4.4); for (const z of [-11, -5.5, 5.5, 11]) { lampPost(-12.7, z); lampPost(2.7, z); }
  });
  /* the block of earth under the town, and the river bed */
  const slab = (a, b, top) => { const m = new THREE.Mesh(new THREE.BoxGeometry(b - a, top - FLOOR, 43.98).translate((a + b) / 2, (top + FLOOR) / 2, 0), M.earth); m.castShadow = m.receiveShadow = true; return m; };
  return [slab(-22, QUAY - .3, -.02), slab(QUAY - .4, 21.95, -3.5)];
}

/* ---------- 6. where everybody may go ---------- */
const inSquare = (x, z) => x > ROAD.x0 + 1.4 && x < ROAD.x1 - 1.4 && z > ROAD.z0 + 1.4 && z < ROAD.z1 - 1.4;
const onRoad = (x, z) => x > ROAD.x0 - 1.4 && x < ROAD.x1 + 1.4 && z > ROAD.z0 - 1.4 && z < ROAD.z1 + 1.4 && !inSquare(x, z);
/* a closed loop with soft corners, for cars */
const loop = (a, b, c, d, r = 1.3) => [[a + r, b], [(a + c) / 2, b], [c - r, b], [c, b + r], [c, (b + d) / 2], [c, d - r], [c - r, d], [(a + c) / 2, d], [a + r, d], [a, d - r], [a, (b + d) / 2], [a, b + r]];
const L = .52, { x0, z0, x1, z1 } = ROAD;

/* ---------- 7. snow play: only there while snow lies ---------- */
const snowProps = () => district(-1, () => { snowman(-1.6, .1, 17.6, 1, .5); snowman(6.2, .1, 15.6, .85, .8); snowman(-11.2, .1, 4.6, .9, 1); });

export default {
  id: 'starter', title: 'Starter', build, snowProps, sparks,
  walkable: (x, z) => Math.abs(x) < 21.5 && Math.abs(z) < 21.5 && x < QUAY - .5 && !onRoad(x, z),
  groundY: () => .12,                        /* the height people walk at */
  roads: [[loop(x0 - L, z0 - L, x1 + L, z1 + L, 1.7), 8, 1.2], [loop(x0 + L, z0 + L, x1 - L, z1 - L).reverse(), 7, 1.05]], /* [points, how many cars, speed] */
  roadY: () => .005,
  boats: [[[[13, -17], [13, -6], [13, 6], [13, 17], [16, 19.4], [19, 17], [19, 6], [19, -6], [19, -17], [16, -19.4]], 4, .42]],
  isWater: x => x > QUAY,
  /* area: the box that holds the water. shore: distance to land. spill: the edge of the block where water is cut open. For a town without water: water: null, boats: [] */
  water: { area: [QUAY, 22, -22, 22], shore: x => x - QUAY - .1, spill: [[QUAY, 22], [22, 22], [22, -22]] },
  gutters: [[-18, 22, .6, .02], [-8, 22, .6, .02], [2, 22, .6, .02]],
  smoke: () => STEAM,
  get staff() { return STAFF; },
  play: { A: [[-6.2, 18.4], [-5.6, 19.2], [-6.4, 19.8]], B: [[-3.2, 18.6], [-2.8, 19.4], [-3.4, 20]], build: [[-1.2, 17.2, 2.4], [-2.1, 17.9, -.6]], y: .16 },
  life: {
    people: 230, roomy: true,
    flocks: [{ n: 11, x: 13, z: 2, r: [3.5, 5.6], h: [8, 11], speed: .24, stretch: 1.7 }],
    pigeons: [[-9.5, 1.5]],
    swans: { x: 11.3, z: 12, rx: .35, rz: 2.6 }
  }
};
