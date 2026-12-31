/* LONDON: one city plug-in. Everything the engine needs is in the object at the bottom.
   Ground, river, both bridges, Big Ben, the Palace, the streets on both banks, traffic, boats and people, and Christmas in the garden. */
import * as THREE from 'three';
import { STAFF, STEAM, signBoard, stall, fir, gift, cane, deer, lightArch, snowman } from '../engine/noel.js';
import { WATER, FLOOR, M, rnd, rr, pick, reseed, district, at, mtx, put, stamp, memo, thin, box, cyl, ball, lathe, beam, archPanel, frustum, merged, bulb, string, spot, lamp, WARM, blockR, blockE, solid, tree } from '../engine/kit.js';

/* honey limestone of Westminster, grey granite of the bridges, painted ironwork */
const GOLDEN = 0xb4976a, TRIM = 0xc9b188, SHADE = 0x937750, GRANITE = 0xaaa597, PALE = 0xc6bfae, PORT = 0xb9ab92, PORTL = 0xd2c7b1;
const GREEN = 0x5f8f74, GREENL = 0x86b096, GREEND = 0x3f6652, BLUE = 0x4f92bd, BLUEL = 0x9ccbe0, WHITE = 0xe6ebec, BLACK = 0x1d2022, SLATE = 0x59626c, GILT = 0xd6a53e;
const bx = (w, h, d, x, y, z, c) => [thin(), c, mtx(x, y + h / 2, z, w, h, d)];
const pane = () => memo('ldn-lpane', () => new THREE.PlaneGeometry(1, 1));
const cone4 = () => memo('ldn-cone4', () => new THREE.CylinderGeometry(0, .7071, 1, 4, 1).rotateY(Math.PI / 4)); /* a 1 x 1 x 1 pyramid */
const smooth = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const pyr = (w, h, x, y, z, c, m = 'lit', d = w) => put(cone4(), m, c, mtx(x, y + h / 2, z, w, h, d));
const oct = (r, h, x, y, z, c, m = 'lit', top = 1) => put(memo('ldn-oct' + top, () => new THREE.CylinderGeometry(top, 1, 1, 8).rotateY(Math.PI / 8)), m, c, mtx(x, y + h / 2, z, r, h, r));
const glass = (x, y, z, w, h) => stamp('glass', pane, 'glass', mtx(x, y + h / 2, z, w, h, 1), false);

/* ---------- the river ---------- */
const BL = -9.3, BR = z => 10.5 + 1.5 * Math.max(0, Math.min(1, (16 - z) / 24));
/* Westminster Bridge */
const WZ = -2, WW = 4.6, WX0 = BL - .2, WX1 = 11.9;
const deckW = x => { const t = (x - WX0) / (WX1 - WX0); return t <= 0 || t >= 1 ? 0 : .78 * (1 - (2 * t - 1) ** 2); };
/* Tower Bridge */
/* Tower Bridge mirrors about its middle, TC: every distance on it is measured from there */
const TZ = -17, TC = 1.375, TA = TC - 4.25, TB = TC + 4.25, TX0 = TC - 11.375, TX1 = TC + 11.375;
const deckT = x => x < TA ? .68 * smooth((x - TX0) / (TA - TX0)) : x > TB ? .68 * smooth((TX1 - x) / (TX1 - TB)) : .68 + .14 * (1 - ((x - (TA + TB) / 2) / (TB - TA) * 2) ** 2);

/* ---------- street furniture ---------- */
/* embankment lamp: fluted post, dolphins round the foot, one globe and a small crown */
function globeLamp(x, z, y = .1, c = BLACK) {
  blockE(x, z, .09); cyl(.1, .09, x, y, z, 0x8d897f, 'stone', 8); cyl(.07, .1, x, y + .09, z, c, 'metal', 8, .8); for (const a of [0, 2.09, 4.19]) { ball(.035, x + Math.cos(a) * .05, y + .24, z + Math.sin(a) * .05, c, 'metal', 1.5, 6); }
  cyl(.026, .9, x, y + .18, z, c, 'metal', 8, .7); ball(.034, x, y + .6, z, c, 'metal', .7, 8); beam([x - .11, y + .97, z], [x + .11, y + .97, z], .014, c, 'metal');
  ball(.075, x, y + 1.17, z, 0xfff0cf, 'glow', 1, 12); cyl(.045, .03, x, y + 1.08, z, c, 'metal', 8, 1.3); cyl(.03, .05, x, y + 1.24, z, c, 'metal', 6, .2); bulb(x, y + 1.17, z, 0xffcf8a, 2.2, 3); lamp(x, z, '255,184,104', 2.6, .85);
}
/* Westminster Bridge lamp: green and gilt, three lanterns */
function tripleLamp(x, y, z) {
  oct(.11, .16, x, y, z, GREENL, 'paint'); cyl(.045, .3, x, y + .16, z, GREEN, 'paint', 8, .7); cyl(.024, .72, x, y + .44, z, GREEN, 'paint', 8, .8); ball(.045, x, y + .48, z, GILT, 'metal', .8, 8);
  const head = (X, Y, s) => { oct(.05 * s, .15 * s, X, Y, z, 0xfff0cf, 'glow', 1.45); oct(.085 * s, .07 * s, X, Y + .15 * s, z, GREEN, 'paint', .25); ball(.016, X, Y + .235 * s, z, GILT, 'metal', 1, 6); bulb(X, Y + .08, z, 0xffcf8a, 2.1, 3); };
  beam([x - .2, y + .98, z], [x + .2, y + .98, z], .02, GREEN, 'paint'); for (const s of [-1, 1]) { beam([x, y + .84, z], [x + s * .19, y + .98, z], .014, GREEN, 'paint'); head(x + s * .2, y + 1.0, .9); } head(x, y + 1.16, 1.1); lamp(x, z, '255,186,110', 2.5, .85);
}
const bench = (x, y, z, r) => at(x, y, z, r, () => { for (let i = 0; i < 3; i++) box(.62, .014, .045, 0, .13, -.05 + i * .055, 0x7a5636, 'wood'); for (let i = 0; i < 2; i++) box(.62, .045, .014, 0, .19 + i * .07, -.09, 0x7a5636, 'wood'); for (const s of [-.27, .27]) { box(.025, .22, .16, s, 0, 0, BLACK, 'metal'); box(.025, .32, .02, s, 0, -.09, BLACK, 'metal'); } });

/* ---------- gothic parts, each made once and repeated ---------- */
/* a tall window: three pointed lights, a crossbar, tracery in the head and a hood above */
const gothic = (w, h) => () => {
  const l = [bx(.06, h + .05, .1, -w / 2 - .03, 0, .03, TRIM), bx(.06, h + .05, .1, w / 2 + .03, 0, .03, TRIM), bx(w + .16, .05, .14, 0, -.05, .03, TRIM), bx(w + .16, .045, .15, 0, h + .02, .035, TRIM), bx(w, .03, .055, 0, h * .46, .02, TRIM)];
  for (const s of [-1, 1]) l.push(bx(.028, h, .06, s * w / 6, 0, .02, TRIM));
  for (let i = -1; i <= 1; i++) for (const s of [-1, 1]) for (const y of [h * .46 - .07, h - .1]) l.push([thin(), TRIM, mtx(i * w / 3 + s * w / 11, y + .02, .018, .025, w / 4.2, .045, 0, 0, s * .72)]);
  l.push(bx(w, .035, .04, 0, h - .02, .015, TRIM)); return merged(l);
};
const win = (key, w, h, x, y, z) => { stamp('winG' + key, gothic(w, h), 'lit', mtx(x, y, z), true); glass(x, y, z + .006, w, h); };
/* carved band under each row of windows */
const panelBand = () => { const l = [bx(.72, .04, .07, 0, 0, .02, TRIM), bx(.72, .04, .07, 0, .28, .02, TRIM)]; for (let i = 0; i < 6; i++) l.push(bx(.022, .24, .045, -.36 + i * .144, .04, .01, TRIM)); for (let i = 0; i < 5; i++) l.push([thin(), i % 2 ? SHADE : TRIM, mtx(-.288 + i * .144, .165, .015, .075, .075, .05, 0, 0, .785)]); return merged(l); };
/* buttress that steps back as it climbs and ends in a crocketed pinnacle */
const buttress = H => () => {
  const l = [bx(.24, .5, .3, 0, 0, .1, TRIM), bx(.18, H * .42, .24, 0, .45, .08, GOLDEN), bx(.21, .05, .28, 0, H * .42 + .4, .08, TRIM), bx(.15, H * .36, .19, 0, H * .42 + .43, .06, GOLDEN), bx(.18, .05, .22, 0, H * .78 + .4, .06, TRIM), bx(.13, H * .22, .15, 0, H * .78 + .42, .05, GOLDEN), bx(.17, .05, .19, 0, H + .33, .05, TRIM), bx(.1, .22, .1, 0, H + .37, .05, TRIM)];
  for (const f of [.2, .5]) l.push(bx(.05, H * .22, .02, 0, H * f, .2, TRIM)); l.push([cone4(), TRIM, mtx(0, H + .84, .05, .12, .52, .12)]); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) l.push([thin(), TRIM, mtx(s * (.055 - i * .014), H + .68 + i * .12, .05, .03, .025, .03)]); l.push([new THREE.SphereGeometry(.024, 6, 5), TRIM, mtx(0, H + 1.12, .05)]); return merged(l);
};
/* pierced battlements */
const parapet = () => { const l = [bx(.72, .05, .1, 0, 0, 0, TRIM), bx(.72, .04, .08, 0, .2, 0, TRIM)]; for (let i = 0; i < 6; i++) l.push(bx(.035, .16, .05, -.3 + i * .12, .05, 0, TRIM)); for (let i = 0; i < 3; i++) l.push(bx(.13, .11, .08, -.24 + i * .24, .23, 0, TRIM), bx(.15, .025, .1, -.24 + i * .24, .34, 0, TRIM)); return merged(l); };

/* one long gothic front: L wide, standing at the current spot and facing +z */
const EAVES = 5.15;
function front(L, { rich = true, H = EAVES } = {}) {
  const n = Math.max(1, Math.round(L / .74)), g = L / n, X = i => -L / 2 + g * (i + .5), k = g / .72;
  if (rich) {
    box(L, .42, .1, 0, .1, .03, SHADE, 'lit'); box(L, .07, .16, 0, .5, .05, TRIM, 'lit');
    for (let i = 0; i < n; i++) { win('0', .44, .95, X(i), .78, .005); win('1', .44, 1.2, X(i), 2.2, .005); win('0', .44, .95, X(i), 3.86, .005); for (const y of [1.84, 3.5, 4.88]) stamp('panG', panelBand, 'lit', mtx(X(i), y, .005, k, y > 4 ? .8 : .95, 1), false); stamp('parG', parapet, 'lit', mtx(X(i), H, .03, k)); }
    for (let i = 0; i <= n; i++) stamp('butG' + H, buttress(H), 'lit', mtx(-L / 2 + g * i, .1, 0));
  } else { for (let i = 0; i < n; i++) for (const [y, h] of [[.6, .8], [2.05, 1.0], [3.75, .85]]) { stamp('winC', () => merged([bx(.05, 1, .06, -.2, 0, .02, TRIM), bx(.05, 1, .06, .2, 0, .02, TRIM), bx(.03, 1, .04, 0, 0, .01, TRIM), bx(.46, .06, .09, 0, 1, .02, TRIM), bx(.46, .06, .09, 0, -.06, .02, TRIM), bx(.4, .035, .04, 0, .5, .01, TRIM)]), 'lit', mtx(X(i), y, .005, 1, h, 1), false); glass(X(i), y, .011, .36, h); } for (const y of [1.72, 3.4, 4.88]) box(L, .07, .08, 0, y, .02, TRIM, 'lit'); for (let i = 0; i < n; i++) stamp('parG', parapet, 'lit', mtx(X(i), H, 0, k)); }
}
/* pitched slate roof with a ridge of ironwork and small ventilators; long side along x or z */
function roof(w, d, x, y, z, h = 1.0) {
  const lx = w > d, t = lx ? d : w, i = t * .44, L = lx ? w : d; frustum(w, d, h, lx ? [.1, .1, i, i] : [i, i, .1, .1], x, y, z, pick([0x5d666f, 0x656e76, 0x565f69]), 'slate');
  at(x, y + h, z, lx ? 0 : Math.PI / 2, () => { box(L - .3, .035, .16, 0, 0, 0, 0x6d757c, 'slate'); stamp('ridge' + L.toFixed(1), () => { const l = [bx(L - .4, .012, .012, 0, .1, 0, BLACK)]; for (let k = 0, n = Math.round(L / .12); k < n; k++) l.push(bx(.012, .13, .012, -L / 2 + .25 + k * (L - .5) / n, .02, 0, BLACK)); return merged(l); }, 'dark', mtx(0, 0, 0), false); });
}
/* octagonal corner turret with a pointed cap */
function turret(x, z, y0, y1, r = .24, cap = 1.0) {
  oct(r, y1 - y0, x, y0, z, GOLDEN); for (let k = 0, n = Math.round((y1 - y0) / 1.1); k <= n; k++) oct(r * 1.13, .06, x, y0 + (y1 - y0) * k / n - .03, z, TRIM);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; box(.05, y1 - y0, .05, x + Math.cos(a) * r * .97, y0, z + Math.sin(a) * r * .97, TRIM, 'lit', -a); box(.045, .5, .045, x + Math.cos(a) * r * .8, y1, z + Math.sin(a) * r * .8, TRIM, 'lit', -a); pyr(.07, .16, x + Math.cos(a) * r * .8, y1 + .5, z + Math.sin(a) * r * .8, TRIM); }
  oct(r * .55, .55, x, y1, z, SHADE); oct(r * .9, .06, x, y1 + .5, z, TRIM); oct(r * .8, cap, x, y1 + .55, z, TRIM, 'lit', .06); ball(.045, x, y1 + cap + .56, z, GILT, 'metal', 1, 8); cyl(.009, .24, x, y1 + cap + .58, z, GILT, 'metal', 5);
}
/* square pavilion tower at the ends and middle of the river front */
function pavilion(x, z, s, H, faces = [0, 1, 2, 3]) {
  box(s, H, s, x, .1, z, GOLDEN, 'lit'); blockR(x, z, s + .4, s + .4);
  for (const f of faces) at(x, 0, z, f * Math.PI / 2, () => at(0, 0, s / 2, 0, () => {
    const n = 2, g = (s - .5) / n; box(s, .42, .12, 0, .1, .03, SHADE, 'lit'); box(s, .07, .18, 0, .5, .05, TRIM, 'lit');
    for (let i = 0; i < n; i++) { const X = -g / 2 + i * g; for (const [k, y] of [['0', .78], ['1', 2.2], ['0', 3.86], ['0', 5.12]]) if (y + 1 < H) win(k, .44, k === '1' ? 1.2 : .95, X, y, .005); for (const y of [1.84, 3.5, 4.84, H - .25]) stamp('panG', panelBand, 'lit', mtx(X, y, .005, g / .72, .9, 1), false); stamp('parG', parapet, 'lit', mtx(X, H + .1, .03, g / .72)); }
    box(.09, H, .12, 0, .1, .03, TRIM, 'lit'); box(s, .07, .16, 0, H + .02, .03, TRIM, 'lit'); }));
  for (const a of [-1, 1]) for (const b of [-1, 1]) turret(x + a * s / 2, z + b * s / 2, .1, H + .45, .21, .85);
  frustum(s - .3, s - .3, 1.05, [.5, .5, .5, .5], x, H + .1, z, SLATE, 'slate'); box(s - 1.25, .04, s - 1.25, x, H + 1.15, z, 0x6d757c, 'slate');
}

/* ---------- Palace of Westminster ---------- */
const PX0 = -21, PX1 = -10.45, PZ0 = 6.6, PZ1 = 21.1, PT = 2.3, CZ = 16.3;
function palace() {
  const H = EAVES, w = PX1 - PX0, d = PZ1 - PZ0, cx = (PX0 + PX1) / 2, cz = (PZ0 + PZ1) / 2, xi0 = PX0 + PT, xi1 = PX1 - PT, wi = xi1 - xi0;
  blockR(cx, cz, w + .5, d + .5); const B = (a, b, x, z) => box(a, H, b, x, .1, z, GOLDEN, 'lit');
  B(PT, d, PX0 + PT / 2, cz); B(PT, d, PX1 - PT / 2, cz); B(wi, PT, cx, PZ0 + PT / 2); B(wi, PT, cx, PZ1 - PT / 2); B(wi, PT, cx, CZ);
  const y = H + .06; roof(PT - .25, d - .25, PX0 + PT / 2, y, cz); roof(PT - .25, d - .25, PX1 - PT / 2, y, cz); for (const z of [PZ0 + PT / 2, CZ, PZ1 - PT / 2]) roof(w - PT, PT - .25, cx, y, z, .98);
  /* outside fronts */
  at(PX1, 0, cz, Math.PI / 2, () => front(d)); at(cx, 0, PZ1, 0, () => front(w)); at(PX0, 0, cz, -Math.PI / 2, () => front(d)); at(cx, 0, PZ0, Math.PI, () => front(w));
  /* courtyards */
  const yard = (z0, z1) => { const L = z1 - z0, c = (z0 + z1) / 2; box(wi, .05, L, cx, .08, c, 0x9c968a, 'cobble'); at(xi0, 0, c, Math.PI / 2, () => front(L, { rich: false })); at(xi1, 0, c, -Math.PI / 2, () => front(L, { rich: false })); at(cx, 0, z0, 0, () => front(wi, { rich: false })); at(cx, 0, z1, Math.PI, () => front(wi, { rich: false })); lamp(cx, c, '255,190,110', 2.6, .7); };
  yard(PZ0 + PT, CZ - PT / 2); yard(CZ + PT / 2, PZ1 - PT);
  /* glazed hall standing in the large courtyard, as in the picture */
  { const x = cx - .5, z = 13.4; box(3.2, 2.9, 1.5, x, .1, z, GOLDEN, 'lit'); frustum(3.3, 1.6, .7, [.1, .1, .7, .7], x, 3, z, 0x8b9398, 'slate'); for (const s of [-1, 1]) at(x, 0, z + s * .75, s > 0 ? 0 : Math.PI, () => { for (let i = 0; i < 4; i++) win('0', .44, .95, -1.14 + i * .76, 1.55, .005); }); }
  pavilion(PX1 - .75, PZ1 - .75, 1.9, 6.1); pavilion(PX1 - .75, CZ, 1.9, 6.1, [0, 1, 2]); pavilion(PX1 - .75, PZ0 + .8, 1.9, 6.7); pavilion(PX0 + .7, PZ1 - .7, 1.5, 5.7);
  /* small chimney stacks and pinnacled vents along the ridges */
  for (const [x, z] of [[PX0 + 1.15, 13.4], [PX0 + 1.15, 7.9], [-14, 7.75], [-17.4, 7.75], [PX1 - 1.15, 10.6], [PX1 - 1.15, 13.4], [-14, PZ1 - 1.15], [-17.6, PZ1 - 1.15]]) { box(.34, 1.05, .34, x, y + .5, z, GOLDEN, 'lit'); box(.42, .06, .42, x, y + 1.5, z, TRIM, 'lit'); for (const a of [-1, 1]) for (const b of [-1, 1]) pyr(.1, .3, x + a * .14, y + 1.56, z + b * .14, TRIM); pyr(.26, .5, x, y + 1.56, z, SLATE, 'slate'); }
  /* the Central Tower: eight-sided lantern and spire */
  at(-19.6, 0, 17.1, 0, () => {
    const r = 1.05; oct(r * 1.12, .9, 0, 4.9, 0, GOLDEN); oct(r * 1.2, .1, 0, 5.75, 0, TRIM); oct(r, 2.5, 0, 5.8, 0, GOLDEN);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = r * .924; at(Math.sin(a) * q, 0, Math.cos(a) * q, a, () => { win('L', .36, 1.75, 0, 6.15, .005); box(.6, .06, .1, 0, 8.05, .02, TRIM, 'lit'); pyr(.5, .42, 0, 8.3, -.06, TRIM, 'lit', .1); });
      const b = a + Math.PI / 8, X = Math.sin(b) * r * 1.02, Z = Math.cos(b) * r * 1.02; oct(.12, 2.75, X, 5.8, Z, TRIM); oct(.12, .75, X, 8.55, Z, TRIM, 'lit', .05); beam([X, 8.5, Z], [X * .52, 9.3, Z * .52], .06, TRIM, 'lit'); }
    oct(r * 1.08, .1, 0, 8.28, 0, TRIM); oct(r * .92, .5, 0, 8.35, 0, GOLDEN, 'lit', .62); oct(.52, 1.05, 0, 8.7, 0, GOLDEN); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; at(Math.sin(a) * .48, 0, Math.cos(a) * .48, a, () => glass(0, 8.92, .012, .16, .66)); const b = a + Math.PI / 8, X = Math.sin(b) * .53, Z = Math.cos(b) * .53; box(.06, 1.1, .06, X, 8.7, Z, TRIM, 'lit', b); pyr(.09, .34, X, 9.8, Z, TRIM); }
    oct(.57, .07, 0, 9.74, 0, TRIM); oct(.46, 1.85, 0, 9.8, 0, GOLDEN, 'lit', .05); for (let k = 0; k < 6; k++) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8, q = .45 * (1 - k * .155); ball(.028, Math.sin(a) * q, 9.95 + k * .28, Math.cos(a) * q, TRIM, 'lit', 1, 5); } ball(.06, 0, 11.68, 0, GILT, 'gold', 1, 8); cyl(.012, .4, 0, 11.7, 0, GILT, 'metal', 5);
  });
  /* the smaller square tower with a dark lantern cap */
  at(-19.85, 0, 10, 0, () => { box(.86, 1.6, .86, 0, 4.9, 0, GOLDEN, 'lit'); box(.98, .08, .98, 0, 6.45, 0, TRIM, 'lit'); for (let f = 0; f < 4; f++) at(0, 0, 0, f * Math.PI / 2, () => { for (const s of [-1, 1]) glass(s * .17, 5.75, .437, .14, .55); }); for (const a of [-1, 1]) for (const b of [-1, 1]) { box(.13, 1.75, .13, a * .42, 4.9, b * .42, TRIM, 'lit'); pyr(.13, .38, a * .42, 6.62, b * .42, TRIM); }
    oct(.36, .72, 0, 6.5, 0, 0x3b424a, 'slate'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; box(.045, .72, .045, Math.sin(a) * .36, 6.5, Math.cos(a) * .36, 0x59626c, 'slate', a); } oct(.42, .06, 0, 7.2, 0, 0x59626c, 'slate'); oct(.36, .85, 0, 7.26, 0, 0x3b424a, 'slate', .05); ball(.04, 0, 8.12, 0, GILT, 'metal', 1, 8); });
  for (const [x, z] of [[-13, 21.7], [-18, 21.7], [-9.95, 12], [-9.95, 18.4]]) lamp(x, z, '255,176,92', 3, .9);
}

/* ---------- Big Ben ---------- */
const BB = [-18.35, 4.5];
function bigBen() {
  at(BB[0], 0, BB[1], 0, () => {
    blockR(BB[0], BB[1], 2.9, 2.9); const W = 2.16, S = 9.0, C = 11.5;
    box(2.75, .5, 2.75, 0, .1, 0, SHADE, 'lit'); box(2.6, .12, 2.6, 0, .58, 0, TRIM, 'lit'); box(W, S, W, 0, .1, 0, GOLDEN, 'lit');
    for (const a of [-1, 1]) for (const b of [-1, 1]) { /* corner buttresses climb the full height */
      const x = a * W / 2, z = b * W / 2; box(.42, 1.1, .42, x, .1, z, TRIM, 'lit'); box(.34, S - .2, .34, x, .3, z, GOLDEN, 'lit'); for (const [u, v] of [[a * .175, 0], [0, b * .175]]) box(u ? .025 : .09, S - 1.5, u ? .09 : .025, x + u, 1.2, z + v, TRIM, 'lit'); for (let k = 0; k < 8; k++) box(.4, .06, .4, x, 1.2 + k * 1.08, z, TRIM, 'lit'); }
    for (let f = 0; f < 4; f++) at(0, 0, 0, f * Math.PI / 2, () => {
      const Z = W / 2;
      /* ribbed shaft: tall slits between fine ribs, carved bands across */
      for (let i = 0; i < 9; i++) box(i % 2 ? .035 : .06, 7.75, i % 2 ? .04 : .075, -.8 + i * .2, .7, Z + .02, i % 2 ? GOLDEN : TRIM, 'lit');
      for (let k = 0; k < 7; k++) { const y = 1.2 + k * 1.08; box(1.8, .07, .1, 0, y, Z + .02, TRIM, 'lit'); box(1.8, .04, .07, 0, y + .2, Z + .02, TRIM, 'lit'); for (let i = 0; i < 8; i++) { put(memo('box'), 'lit', SHADE, mtx(-.7 + i * .2, y + .135, Z + .03, .075, .075, .04, 0, 0, .785)); if (i % 2 && k < 7) glass(-.7 + i * .2, y + .34, Z + .012, .075, .56); put(memo('box'), 'lit', TRIM, mtx(-.7 + i * .2, y + .98, Z + .025, .1, .1, .03, 0, 0, .785)); } }
      /* arcade under the clock */
      box(2.0, .08, .14, 0, 8.42, Z + .03, TRIM, 'lit'); for (let i = 0; i < 7; i++) { put(archPanel(.26, .5, .08, .16, .42, 6), 'lit', TRIM, mtx(-.78 + i * .26, 8.5, Z + .03)); glass(-.78 + i * .26, 8.52, Z + .004, .15, .36); }
      /* clock room */
      const D = 1.29; box(2.62, .1, .1, 0, S + .02, D, TRIM, 'lit'); box(2.7, .1, .16, 0, S + .12, D, GILT, 'glowsoft'); for (let i = 0; i < 13; i++) box(.07, .16, .14, -1.2 + i * .2, S - .1, D - .02, TRIM, 'lit');
      const y = S + 1.28, R = .84; box(2.06, 2.06, .06, 0, y - 1.03, D + .01, SHADE, 'lit'); for (const s of [-1, 1]) { box(.09, 2.1, .12, s * 1.0, y - 1.05, D + .03, GILT, 'glowsoft'); box(2.1, .09, .12, 0, y + s * 1.0 - .045, D + .03, GILT, 'glowsoft'); }
      for (const a of [-1, 1]) for (const b of [-1, 1]) { ball(.12, a * .8, y + b * .8, D + .035, GILT, 'glowsoft', 1, 10); ball(.055, a * .62, y + b * .86, D + .04, GILT, 'glowsoft', 1, 6); ball(.055, a * .86, y + b * .62, D + .04, GILT, 'glowsoft', 1, 6); }
      const disc = (r, z, c, m) => put(memo('ldn-disc', () => new THREE.CircleGeometry(1, 56)), m, c, mtx(0, y, z, r, r, 1), 0), ring = (r, t, z, c, m) => put(memo('ldn-ring' + (t / r).toFixed(3), () => new THREE.RingGeometry(1 - t / r, 1, 56)), m, c, mtx(0, y, z, r, r, 1), 0);
      disc(R + .06, D + .045, 0x2a2c30, 'dark'); disc(R, D + .052, 0xf6f0de, 'dial'); ring(R + .08, .06, D + .06, GILT, 'glowsoft'); ring(R - .03, .016, D + .058, 0x2b3038, 'dark'); ring(R - .24, .014, D + .058, 0x2b3038, 'dark'); ring(.3, .014, D + .058, 0x57606b, 'dark'); disc(.045, D + .085, 0x20242a, 'dark');
      const bar = (a, r0, r1, w, z, c = 0x20242a, m = 'dark') => put(memo('box'), m, c, mtx(Math.sin(a) * (r0 + r1) / 2, y + Math.cos(a) * (r0 + r1) / 2, z, w, r1 - r0, .008, 0, 0, -a), 0);
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; for (const o of i % 3 ? [-.035, .035] : [-.055, 0, .055]) bar(a + o, R - .2, R - .06, .02, D + .06); bar(a, .3, R - .25, .009, D + .056, 0x8a8f92); bar(a + Math.PI / 12, .07, .3, .007, D + .056, 0x8a8f92); } for (let i = 0; i < 60; i++) bar(i * Math.PI / 30, R - .035, R, .008, D + .06);
      /* ten past ten */
      bar(305 * Math.PI / 180, -.12, .45, .06, D + .075); bar(60 * Math.PI / 180, -.18, .74, .034, D + .08);
      /* belfry: open arches with light behind them */
      box(2.72, .1, .14, 0, C - .02, D, TRIM, 'lit'); for (let i = 0; i < 9; i++) { put(archPanel(.26, .72, .1, .17, .6, 6), 'lit', i % 2 ? TRIM : GOLDEN, mtx(-1.04 + i * .26, C + .1, 1.16)); } box(2.44, .06, .16, 0, C + .8, 1.16, GILT, 'glowsoft'); for (let i = 0; i < 15; i++) pyr(.09, .15, -1.12 + i * .16, C + .86, 1.2, i % 2 ? GILT : TRIM, i % 2 ? 'metal' : 'lit');
      /* roof lights with gilded gables */
      for (const [k, n, Y] of [[0, 4, 12.62], [1, 3, 13.3]]) for (let i = 0; i < n; i++) { const X = (i - (n - 1) / 2) * .44, q = 1.16 - (Y + .1 - 12.4) * .34; box(.17, .26, .2, X, Y, q - .06, 0x434b54, 'slate'); glass(X, Y + .03, q + .042, .1, .2); pyr(.24, .2, X, Y + .25, q - .06, GILT, 'glowsoft', .24); }
      /* lantern */
      for (let i = 0; i < 5; i++) put(archPanel(.22, .72, .06, .14, .62, 6), 'lit', GILT, mtx(-.44 + i * .22, 14.38, .54)); box(1.24, .06, .12, 0, 15.1, .55, GILT, 'glowsoft'); for (let i = 0; i < 7; i++) pyr(.07, .13, -.5 + i * .166, 15.16, .56, GILT, 'glowsoft'); box(.2, .3, .16, 0, 15.3, .42, 0x434b54, 'slate'); pyr(.28, .26, 0, 15.6, .42, GILT, 'glowsoft', .2);
      lamp(0, 2.2, '255,176,92', 2.8, .9);
    });
    box(2.58, C - S, 2.58, 0, S + .05, 0, GOLDEN, 'lit'); box(2.1, .8, 2.1, 0, C, 0, 0x6e5426, 'glowsoft'); box(2.5, .07, 2.5, 0, C + .82, 0, TRIM, 'lit');
    for (const a of [-1, 1]) for (const b of [-1, 1]) { oct(.15, C - S + .3, a * 1.27, S, b * 1.27, TRIM); oct(.15, .7, a * 1.27, C + .3, b * 1.27, TRIM, 'lit', .05); ball(.035, a * 1.27, C + 1.02, b * 1.27, GILT, 'glowsoft', 1, 6); box(.16, .85, .16, a * 1.12, C, b * 1.12, TRIM, 'lit'); beam([a * 1.17, 12.4, b * 1.17], [a * .56, 14.26, b * .56], .06, GILT, 'glowsoft'); box(.1, .85, .1, a * .53, 14.3, b * .53, TRIM, 'lit'); pyr(.12, .5, a * .55, 15.15, b * .55, GILT, 'glowsoft'); beam([a * .56, 15.2, b * .56], [a * .05, 18.2, b * .05], .035, GILT, 'glowsoft'); }
    frustum(2.36, 2.36, 1.88, [.6, .6, .6, .6], 0, 12.4, 0, 0x4f5862, 'slate'); box(1.24, .08, 1.24, 0, 14.26, 0, GILT, 'glowsoft'); box(.86, .75, .86, 0, 14.34, 0, 0x8a6a2c, 'glowsoft'); box(1.18, .08, 1.18, 0, 15.08, 0, TRIM, 'lit');
    frustum(1.14, 1.14, 3.05, [.52, .52, .52, .52], 0, 15.16, 0, 0x4f5862, 'slate'); cyl(.05, .3, 0, 18.15, 0, GILT, 'glowsoft', 8, .7); ball(.1, 0, 18.5, 0, GILT, 'gold', 1, 12); cyl(.016, .85, 0, 18.55, 0, GILT, 'glowsoft', 6, .6); box(.26, .03, .03, 0, 19.05, 0, GILT, 'glowsoft'); box(.03, .03, .26, 0, 19.05, 0, GILT, 'glowsoft'); ball(.035, 0, 19.42, 0, GILT, 'gold', 1, 8);
  });
  /* low wing that ties the tower to the palace */
  box(1.9, 3.6, 1.1, BB[0], .1, 6.15, GOLDEN, 'lit'); roof(1.9, 1.3, BB[0], 3.72, 6.15, .6);
}

/* ---------- Westminster Bridge: five green iron arches on granite piers ---------- */
function westminster() {
  const L = WX1 - WX0, n = 5, sp = L / n, hw = WW / 2, SP = -.92, crown = i => deckW(WX0 + (i + .5) * sp) - .2, pw = .3, y0 = x => .06 + deckW(WX0 + x);
  /* arch curve: x runs along the bridge */
  const arch = (i, t) => { const a = i * sp + pw, b = (i + 1) * sp - pw, u = Math.PI * t; return [(a + b) / 2 - Math.cos(u) * (b - a) / 2, SP + Math.sin(u) * (crown(i) - SP)]; };
  const side = lift => { const s = new THREE.Shape(); s.moveTo(0, y0(0) - .18); s.lineTo(0, -1.4); for (let i = 0; i < n; i++) { s.lineTo(i * sp + pw - lift, -1.4); for (let k = 0; k <= 22; k++) { const [x, y] = arch(i, k / 22); s.lineTo(x + (x < (i + .5) * sp ? -1 : 1) * lift * Math.abs(1 - k / 11), y + lift); } s.lineTo((i + 1) * sp - pw + lift, -1.4); } s.lineTo(L, -1.4); s.lineTo(L, y0(L) - .18); for (let k = 0; k <= 40; k++) { const x = L * (1 - k / 40); s.lineTo(x, y0(x) - .18); } return s; };
  at(WX0, 0, WZ, 0, () => {
    put(new THREE.ExtrudeGeometry(side(.02), { depth: WW - .3, bevelEnabled: false }).translate(0, 0, -(WW - .3) / 2), 'plain', GREEND, null);
    for (const q of [-1, 1]) at(0, 0, q * hw, q > 0 ? 0 : Math.PI, () => { const X = x => q > 0 ? x : -x, Z = -.05, B = (a, b, t, c, z = 0) => beam([X(a[0]), a[1], Z + z], [X(b[0]), b[1], Z + z], t, c, 'paint');
      for (let i = 0; i < n; i++) {
        for (let k = 0; k < 22; k++) { const a = arch(i, k / 22), b = arch(i, (k + 1) / 22); B(a, b, .13, GREENL, .02); B([a[0], a[1] + .13], [b[0], b[1] + .13], .03, GREEND, .05); }
        /* spandrels: slim uprights */
        const c0 = (i + .5) * sp; for (let k = 1; k < 15; k++) { const x = i * sp + pw + k * (sp - 2 * pw) / 15, u = (x - c0) / (sp / 2 - pw), ya = SP + Math.sqrt(Math.max(0, 1 - u * u)) * (crown(i) - SP), yt = y0(x) - .12; if (yt - ya > .12) B([x, ya, 0], [x, yt, 0], .03, GREEN); }
      }
      for (let k = 0; k < 40; k++) { const a = L * k / 40, b = L * (k + 1) / 40; B([a, y0(a) - .06], [b, y0(b) - .06], .1, GREENL, .04); B([a, y0(a) + .05], [b, y0(b) + .05], .05, GREEN, .06); B([a, y0(a) + .42], [b, y0(b) + .42], .055, GREENL, .02); B([a, y0(a) + .2], [b, y0(b) + .2], .02, GREEN, 0); }
      for (let k = 0; k < 150; k++) { const x = L * (k + .5) / 150; box(.022, .36, .03, X(x), y0(x) + .05, Z + .02, GREEN, 'paint'); }
    });
    /* granite piers with pointed noses and a lamp above each */
    for (let i = 0; i <= n; i++) for (const q of [-1, 1]) { const x = i * sp, y = y0(x), end = i === 0 || i === n; if (!end) { const s = new THREE.Shape(); s.moveTo(-pw - .06, 0); s.lineTo(pw + .06, 0); s.lineTo(pw + .06, .35); s.lineTo(0, .78); s.lineTo(-pw - .06, .35); s.closePath(); put(memo('ldn-nose', () => new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).rotateX(-Math.PI / 2)), 'stone', GRANITE, mtx(x, -2, q * (hw - .15), 1, 1.35, 1, 0, q > 0 ? Math.PI : 0)); put(memo('ldn-nose'), 'stone', PALE, mtx(x, -.66, q * (hw - .15), 1.05, .1, 1.05, 0, q > 0 ? Math.PI : 0)); }
      oct(.3, y + .72, x, -.6, q * (hw - .02), GRANITE, 'stone'); oct(.34, .08, x, y - .08, q * (hw - .02), PALE, 'stone'); oct(.32, .08, x, y + .4, q * (hw - .02), PALE, 'stone'); oct(.24, .1, x, y + .48, q * (hw - .02), PALE, 'stone', .7); at(x, y + .56, q * (hw - .02), 0, () => tripleLamp(0, 0, 0)); if (!end) box(pw * 2 + .02, 1.6, WW - .35, x, -2, 0, GRANITE); }
    /* deck: road, kerbs and pavements follow the hump */
    const N = 44; for (let k = 0; k < N; k++) { const a = L * k / N, b = L * (k + 1) / N, X = (a + b) / 2, y = (deckW(WX0 + a) + deckW(WX0 + b)) / 2, r = Math.atan2(deckW(WX0 + b) - deckW(WX0 + a), L / N), l = L / N * 1.04; put(memo('box'), 'road', 0x66676b, mtx(X, y - .06, 0, l, .14, 3.24, 0, 0, r), 0); for (const q of [-1, 1]) { put(memo('box'), 'pave', 0xb5ada0, mtx(X, y + .02, q * 1.9, l, .18, .62, 0, 0, r), 0); put(memo('box'), 'stone', 0xc9c3b6, mtx(X, y + .02, q * 1.6, l, .19, .06, 0, 0, r), 0); } if (k % 2) put(memo('box'), 'road', 0xd8d6cf, mtx(X, y + .013, 0, l * .55, .01, .06, 0, 0, r), 0); }
  });
}

/* ---------- Tower Bridge ---------- */
const steel = (a, b, t, c) => beam(a, b, t, c, 'paint');
function tower(x) {
  at(x, 0, TZ, 0, () => {
    /* river pier, rounded at both ends */
    const pier = memo('ldn-tpier', () => { const s = new THREE.Shape(), w = 1.62, l = 1.55; s.moveTo(-w, -l); s.bezierCurveTo(-w, -l - 1.1, -.7, -l - 1.55, 0, -l - 1.55); s.bezierCurveTo(.7, -l - 1.55, w, -l - 1.1, w, -l); s.lineTo(w, l); s.bezierCurveTo(w, l + 1.1, .7, l + 1.55, 0, l + 1.55); s.bezierCurveTo(-.7, l + 1.55, -w, l + 1.1, -w, l); return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 14 }).rotateX(-Math.PI / 2); });
    const P = (k, y, h, c) => put(pier, 'stone', c, mtx(0, y, 0, k, h, k)); P(1.06, -3, 2.05, 0x8f8a7e); P(1, -1.5, 1.75, GRANITE); P(1.05, .02, .12, PALE); P(1.05, .3, .14, PALE); P(.97, .4, .06, 0xa49d8f);
    for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, c = Math.cos(a), s = Math.sin(a), X = 1.6 * c, Z = s * 1.62 + Math.sign(s) * 1.4; if (Math.abs(Z) < 1.35) continue; const a2 = a + 6.283 / 22, s2 = Math.sin(a2); box(.05, .24, .05, X, .46, Z, BLUEL, 'paint'); if (Math.sign(s2) === Math.sign(s)) for (const y of [.58, .69]) beam([X, y, Z], [1.6 * Math.cos(a2), y, s2 * 1.62 + Math.sign(s2) * 1.4], .02, BLUEL, 'paint'); }
    for (const q of [-1, 1]) { cyl(.42, .5, -.35, .45, q * 2.25, PORT, 'lit', 12); cyl(.5, .3, -.35, .95, q * 2.25, SLATE, 'slate', 12, .1); for (let i = 0; i < 6; i++) at(-.35, 0, q * 2.25, i * 1.047, () => glass(0, .62, .418, .16, .22)); }
    const W = 1.95, D = 2.3, y0 = .46, y1 = 2.95, yT = 6.7;
    /* road passes through the foot of the tower */
    at(0, y0, 0, Math.PI / 2, () => { put(archPanel(D, y1 - y0, W, 1.5, 2.05, 18), 'lit', PORT, null); for (const s of [-1, 1]) { put(archPanel(1.78, 2.28, .08, 1.5, 2.05, 18), 'lit', PORTL, mtx(0, 0, s * (W / 2 + .03))); } });
    box(W, yT - y1, D, 0, y1, 0, PORT, 'lit');
    for (const [y, h] of [[y1 - .05, .1], [4.15, .08], [5.3, .08], [yT - .1, .12]]) box(W + .16, h, D + .16, 0, y, 0, PORTL, 'lit');
    for (let f = 0; f < 4; f++) at(0, 0, 0, f * Math.PI / 2, () => { const Lf = f % 2 ? D : W, Z = (f % 2 ? W : D) / 2, n = 3, g = (Lf - .65) / n;
      const trio = (y, h) => { for (let i = 0; i < n; i++) { const X = (i - 1) * g; glass(X, y, Z + .008, g * .52, h); box(.05, h + .1, .07, X - g * .32, y - .03, Z + .02, PORTL, 'lit'); box(.05, h + .1, .07, X + g * .32, y - .03, Z + .02, PORTL, 'lit'); box(.02, h, .04, X, y, Z + .015, PORTL, 'lit'); box(g * .6, .025, .04, X, y + h * .55, Z + .015, PORTL, 'lit'); pyr(g * .74, .2, X, y + h, Z + .03, PORTL, 'lit', .08); } box(Lf - .5, .05, .1, 0, y - .08, Z + .03, PORTL, 'lit'); };
      trio(3.2, .68); trio(4.38, .62); trio(5.55, .72); if (f % 2 === 0) { trio(1.95, .6); trio(.95, .55); }
      /* battlements and a tall gabled dormer over each face */
      for (let i = 0, m = Math.round(Lf / .2); i < m; i++) box(.11, .16, .1, -Lf / 2 + (i + .5) * Lf / m, yT + .02, Z + .02, PORTL, 'lit');
      box(.78, .95, .5, 0, yT, Z - .24, PORT, 'lit'); glass(0, yT + .22, Z + .018, .3, .52); box(.03, .52, .04, 0, yT + .22, Z + .02, PORTL, 'lit'); for (const s of [-1, 1]) { box(.09, 1.2, .1, s * .38, yT, Z, PORTL, 'lit'); pyr(.12, .3, s * .38, yT + 1.2, Z, PORTL); }
      { const g3 = memo('ldn-gable', () => { const s = new THREE.Shape(); s.moveTo(-.42, 0); s.lineTo(.42, 0); s.lineTo(0, .75); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: .5, bevelEnabled: false }); }); put(g3, 'slate', SLATE, mtx(0, yT + .95, Z - .5)); put(g3, 'lit', PORTL, mtx(0, yT + .95, Z - .02, 1.02, 1.05, .1)); pyr(.08, .24, 0, yT + 1.7, Z + .01, PORTL); }
      if (f % 2) { box(1.7, .3, .28, 0, 5.02, Z + .12, PORTL, 'lit'); for (let i = 0; i < 4; i++) box(.08, .22, .2, -.6 + i * .4, 4.84, Z + .1, PORTL, 'lit'); }
      lamp(0, Z + 1.1, '255,184,104', 2.2, .8); });
    /* corner turrets */
    for (const a of [-1, 1]) for (const b of [-1, 1]) { const X = a * W / 2, Z = b * D / 2; oct(.3, .5, X, y0, Z, PORTL); oct(.25, yT - y0 + .5, X, y0, Z, PORT); for (const y of [1.6, 2.92, 4.15, 5.3, 6.62, 7.1]) oct(.29, .09, X, y, Z, PORTL); for (let i = 0; i < 4; i++) { const q = i * Math.PI / 2; at(X, 0, Z, q, () => glass(0, 5.75, .236, .07, .5)); } oct(.23, 1.45, X, 7.18, Z, SLATE, 'slate', .05); ball(.05, X, 8.66, Z, GILT, 'gold', 1, 8); cyl(.01, .28, X, 8.68, Z, GILT, 'metal', 5); }
    /* steep main roof with a gilded lantern */
    frustum(W - .1, D - .1, 2.1, [.72, .72, .86, .86], 0, yT, 0, SLATE, 'slate'); box(.5, .07, .56, 0, yT + 2.08, 0, PORTL, 'lit'); for (const a of [-1, 1]) for (const b of [-1, 1]) cyl(.022, .3, a * .17, yT + 2.14, b * .19, GILT, 'metal', 6); box(.42, .05, .48, 0, yT + 2.42, 0, GILT, 'metal'); pyr(.42, .42, 0, yT + 2.46, 0, GILT, 'gold', .46); cyl(.014, .5, 0, yT + 2.8, 0, GILT, 'metal', 6); ball(.045, 0, yT + 3.3, 0, GILT, 'gold', 1, 8);
    blockR(x, TZ - 1.05, 2, .7); blockR(x, TZ + 1.05, 2, .7);
  });
}
/* small gatehouse where the chains come down on each bank */
function gatehouse(x) {
  at(x, 0, TZ, Math.PI / 2, () => { const w = 2.85, d = 1.25, h = 2.9; put(archPanel(w, h, d, 1.62, 2.1, 18), 'lit', PORT, mtx(0, -.05, 0)); for (const s of [-1, 1]) { put(archPanel(1.92, 2.35, .08, 1.62, 2.1, 18), 'lit', PORTL, mtx(0, -.05, s * (d / 2 + .02))); for (const y of [.08, 2.45, h - .06]) for (const q of y < 2.3 ? [-1, 1] : [0]) box(y < 2.3 ? .55 : w + .1, .1, .1, q * 1.16, y, s * (d / 2 + .02), PORTL, 'lit'); for (let i = 0; i < 9; i++) box(.16, .17, .1, -w / 2 + .17 + i * .314, h, s * (d / 2 - .02), PORTL, 'lit'); for (const q of [-1, 1]) at(q * 1.16, 0, s * d / 2, s > 0 ? 0 : Math.PI, () => { glass(0, 1.2, .008, .2, .6); box(.3, .05, .06, 0, 1.12, .02, PORTL, 'lit'); pyr(.32, .18, 0, 1.8, .02, PORTL, 'lit', .08); }); }
    for (const q of [-1, 1]) at(q * w / 2, 0, 0, q * Math.PI / 2, () => { for (const y of [.7, 1.75]) { glass(0, y, .01, .3, .62); for (const o of [-.18, .18]) box(.05, .68, .06, o, y - .03, .02, PORTL, 'lit'); box(.025, .62, .04, 0, y, .015, PORTL, 'lit'); box(.46, .05, .08, 0, y - .07, .02, PORTL, 'lit'); pyr(.44, .2, 0, y + .62, .03, PORTL, 'lit', .08); } for (const y of [.08, 1.52, 2.45, h - .06]) box(d + .05, .09, .1, 0, y, .02, PORTL, 'lit'); for (let i = 0; i < 4; i++) box(.16, .17, .1, -.45 + i * .3, h, -.02, PORTL, 'lit'); });
    frustum(1.9, d - .2, .95, [.35, .35, .45, .45], 0, h + .02, 0, SLATE, 'slate'); box(1.2, .05, .08, 0, h + .96, 0, PORTL, 'lit'); for (const a of [-1, 1]) for (const b of [-1, 1]) { oct(.17, h + .3, a * w / 2, .02, b * d / 2, PORT); oct(.2, .07, a * w / 2, h + .28, b * d / 2, PORTL); oct(.16, .55, a * w / 2, h + .34, b * d / 2, PORTL, 'lit', .05); } });
  blockR(x, TZ - 1.15, 1.5, .75); blockR(x, TZ + 1.15, 1.5, .75); lamp(x - 1, TZ, '255,184,104', 2, .8); lamp(x + 1, TZ, '255,184,104', 2, .8);
}
function towerBridge() {
  /* deck in short straight pieces, so the road rises gently to the towers */
  const x0 = BL - .3, x1 = 12.1, N = 56; for (let k = 0; k < N; k++) { const a = x0 + (x1 - x0) * k / N, b = x0 + (x1 - x0) * (k + 1) / N, X = (a + b) / 2, ya = deckT(a), yb = deckT(b), y = (ya + yb) / 2, l = (b - a) * 1.03, r = Math.atan2(yb - ya, b - a), mid = X > TA + 1 && X < TB - 1, S = (h, d, dy, z, c, m) => put(memo('box'), m, c, mtx(X, y + dy, TZ + z, l, h, d, 0, 0, r), 0);
    S(.12, 1.44, -.055, 0, 0x66676b, 'road'); for (const q of [-1, 1]) { const inT = Math.abs(X - TA) < 1 || Math.abs(X - TB) < 1; S(.12, .4, .0, q * .9, 0xaaa396, 'pave'); if (inT) continue; S(mid ? .16 : .2, .07, -.12, q * 1.12, BLUE, 'paint'); S(.035, .1, -.23, q * 1.12, WHITE, 'paint'); S(.04, .07, .36, q * 1.12, BLUEL, 'paint'); S(.03, .05, .1, q * 1.12, BLUE, 'paint'); const g = (b - a) / 2; for (const o of [0, 1]) { const u = a + o * g, v = u + g, yu = deckT(u), yv = deckT(v), z = TZ + q * 1.12; steel([u, yu + .1, z], [u, yu + .36, z], .025, WHITE); steel([u, yu + .11, z], [v, yv + .35, z], .016, BLUEL); steel([u, yu + .35, z], [v, yv + .11, z], .016, BLUEL); } } S(.08, 2.1, -.2, 0, 0x3c5262, 'plain'); if (k % 2) S(.01, .05, .012, 0, 0xd8d6cf, 'road'); }
  /* lifting span: deep curved girders, thickest at the towers, meeting in the middle */
  const xa = TA + 1.5, xb = TB - 1.5, c = (xa + xb) / 2, low = x => deckT(x) - .24 - .62 * ((x - c) / (xb - c)) ** 2; for (const q of [-1, 1]) for (const zz of [1.1, .45]) { const n = 26, z = TZ + q * zz; for (let k = 0; k < n; k++) { const a = xa + (xb - xa) * k / n, b = xa + (xb - xa) * (k + 1) / n; steel([a, low(a), z], [b, low(b), z], .07, BLUE); if (zz > 1) { steel([a, low(a), z], [a, deckT(a) - .2, z], .03, BLUEL); if (Math.abs(a - c) > .7) steel(k < n / 2 ? [a, low(a), z] : [a, deckT(a) - .2, z], k < n / 2 ? [b, deckT(b) - .2, z] : [b, low(b), z], .024, BLUEL); } } } box(.04, .02, 2.1, c, deckT(c) + .008, TZ, 0x2c2f33, 'dark');
  tower(TA); tower(TB); gatehouse(TC - 11.475); gatehouse(TC + 11.475);
  /* high walkways */
  { const a = TA + .98, b = TB - .98, L = b - a, m = (a + b) / 2, y = 5.35; for (const q of [-1, 1]) { const Z = TZ + q * .78; box(L, .07, .5, m, y, Z, BLUE, 'paint'); box(L, .06, .5, m, y + .66, Z, BLUEL, 'paint'); frustum(L, .46, .14, [0, 0, .16, .16], m, y + .72, Z, 0x8fa3ae, 'slate'); box(L, .46, .3, m, y + .12, Z, 0x27353f, 'dark'); const n = 18; for (const s of [-1, 1]) { const z = Z + s * .24; for (let i = 0; i <= n; i++) { const u = a + L * i / n; steel([u, y + .05, z], [u, y + .68, z], .035, WHITE); if (i < n) { const v = a + L * (i + 1) / n; steel([u, y + .08, z], [v, y + .64, z], .022, BLUEL); steel([u, y + .64, z], [v, y + .08, z], .022, BLUEL); } } at(m, 0, z, s > 0 ? 0 : Math.PI, () => { for (let i = 0; i < n; i++) glass(-L / 2 + L * (i + .5) / n, y + .18, -.085, L / n * .8, .3); }); } } }
  /* suspension cables: each is one smooth tube that sweeps down from the tower, almost touches the deck, and rises to the gatehouse */
  const cable = (pts, r) => put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 72, r, 10), 'paint', BLUEL, null, 0);
  for (const q of [-1, 1]) { const z = TZ + q * 1.16; for (const [xt, xl, xg] of [-1, 1].map(s => [TC + s * 5.1, TC + s * 9, TC + s * 11.125])) {
    const yl = deckT(xl) + .62, y = x => { const e = (x - xl) * (xt - xl) > 0 ? [xt, 5.15] : [xg, 2.75]; return yl + (e[1] - yl) * ((x - xl) / (e[0] - xl)) ** 2; }, n = 36, X = t => xt + (xg - xt) * t, s = Math.sign(xg);
    for (const [o, r] of [[.09, .045], [-.09, .045]]) cable(Array.from({ length: n + 1 }, (_, k) => [X(k / n), y(X(k / n)) + o, z]), r);
    for (let d = .3; d < Math.abs(xg - xt) - .15; d += .34) { const x = xt + s * d; steel([x, y(x) + .09, z], [x, deckT(x) + .34, z], .02, WHITE); }
    /* back stays, from the gatehouse down to an anchor block on the bank */
    const b0 = [xg + s * .9, 2.75], b1 = [xg + s * 2.75, .2]; for (const o of [.07, -.07]) cable(Array.from({ length: 9 }, (_, k) => { const t = k / 8; return [b0[0] + (b1[0] - b0[0]) * t, b0[1] + (b1[1] - b0[1]) * t - .3 * t * (1 - t) + o, z]; }), .04);
    box(.42, .24, .3, xg + s * 2.72, .1, z, GRANITE); blockR(xg + s * 1.95, z, 1.9, .2);
  } }
}

/* lamp posts along the river, in four runs: [x at this z, the z of each post]. Christmas lights hang from post to post */
const LAMPS = [[() => BL - .42, [8.1, 11.4, 14.7, 18, 21.2]], [() => BL - .45, [-13.6, -10.6, -7.4]], [z => BR(z) + .55, [-13.8, -10.8, -7.8]], [z => BR(z) + .55, [3.2, 6.4, 9.6, 12.8, 16, 19.2, 21.5]]];
/* the garden: middle of the crossing paths, where the tree stands */
const GX = 17.15, GZ = 17.15;

/* ---------- ground ---------- */
function ground() {
  const plate = (x0, z0, x1, z1, y, c, m) => box(x1 - x0, y + .02, z1 - z0, (x0 + x1) / 2, -.02, (z0 + z1) / 2, c, m), P = 0xb5ada0, F = BL - .15;
  /* left bank */
  plate(-22, -22, F, 22, 0, 0x66676b, 'road'); for (const [a, b] of [[-22, -18.0], [-16.0, -3.6], [-.4, 22]]) plate(-22, a, F, b, .1, P, 'pave');
  plate(-22, -.4, F, 6.2, .112, 0xaea696, 'pave'); plate(PX1 + .1, 6.3, F, 21.95, .12, 0xc9bb9c, 'pave');
  plate(-12.6, .35, -9.75, 5.7, .16, 0x5f7d38, 'grass'); box(2.95, .09, .09, -11.17, .1, .32, 0x9d978a); box(.09, .09, 5.4, -12.62, .1, 3, 0x9d978a);
  /* yard railings along the road */
  for (const [a, b] of [[-21.9, -19.4], [-18.2, -12.7]]) { box(b - a, .12, .1, (a + b) / 2, .1, -.02, 0x9d978a); stamp('winRail' + a, () => { const n = Math.round((b - a) / .09), l = [bx(b - a, .02, .02, 0, .36, 0, BLACK), bx(b - a, .02, .02, 0, .05, 0, BLACK)]; for (let i = 0; i <= n; i++) l.push(bx(.014, .44, .014, -(b - a) / 2 + i * (b - a) / n, 0, 0, BLACK)); return merged(l); }, 'dark', mtx((a + b) / 2, .22, -.02), false); blockR((a + b) / 2, 0, b - a, .1); for (const x of [a, b]) { box(.2, .75, .2, x, .1, -.02, GOLDEN, 'lit'); pyr(.24, .16, x, .85, -.02, TRIM); } }
  /* right bank: its edge bends gently, so it is drawn as a shape */
  const land = (z0, z1, y, c, m, x1 = 22, off = 0) => { const s = new THREE.Shape(); s.moveTo(x1, -z0); s.lineTo(x1, -z1); for (let i = 0; i <= 12; i++) { const z = z1 + (z0 - z1) * i / 12; s.lineTo(BR(z) + .15 + off, -z); } s.closePath(); put(new THREE.ExtrudeGeometry(s, { depth: y + .02, bevelEnabled: false }).rotateX(-Math.PI / 2), m, c, mtx(0, -.02, 0)); };
  land(-22, 22, 0, 0x66676b, 'road'); for (const [a, b] of [[-22, -18.0], [-16.0, -3.6], [-.4, 22]]) land(a, b, .1, P, 'pave');
  /* front garden: four lawns and crossing gravel paths */
  plate(12.7, 12.3, 21.6, 21.6, .115, 0xc4b08a, 'pave'); for (const [a, b] of [[13, 12.6], [17.5, 12.6], [13, 17.5], [17.5, 17.5]]) { plate(a, b, a + 3.8, b + 3.8, .16, 0x5f7d38, 'grass'); } cyl(2.15, .15, GX, .015, GZ, 0xc4b08a, 'pave', 48);
  /* lines on the road */
  for (let x = -21.4; x < 22; x += 1.1) { if (x < WX0 - .4 || x > WX1 + .4) box(.55, .012, .06, x, .004, WZ, 0xd8d6cf, 'road'); if (x < -11 || x > 13.8) box(.5, .012, .05, x, .004, TZ, 0xd8d6cf, 'road'); }
  for (const x of [-11.6, 14.2]) for (let i = 0; i < 9; i++) box(1, .012, .17, x, .004, -3.4 + i * .35, 0xd8d6cf, 'road');
  /* quay walls, coping, parapet */
  const run = (X, dir, skip) => { for (let i = 0; i < 40; i++) { const z = -21.45 + i * 1.1, z2 = z + .55, xa = X(z - .55), xb = X(z2), x = (xa + xb) / 2, a = Math.atan2(xb - xa, 1.1), l = 1.12; box(.32, 2.6, l, x, -2.55, z, 0xa39c8c, 'stone', a); box(.42, .16, l, x + dir * .03, -1.35, z, 0x7d8a6a, 'stone', a); if (Math.abs(z - WZ) > 1.7 && Math.abs(z - TZ) > .8) box(.4, .1, l, x, .02, z, PALE, 'stone', a); if (skip(z)) continue; box(.2, .32, l, x, .1, z, 0xb7b0a0, 'stone', a); box(.29, .07, l, x, .42, z, PALE, 'stone', a); solid.push([x, z, .3, .56, 0]); if (i % 2) { box(.3, .5, .3, x, .1, z, PALE, 'stone', a); ball(.05, x + dir * .19, -.42, z, 0x3a4038, 'metal', 1, 6); } } };
  run(() => BL, 1, z => Math.abs(z - WZ) < 2.4 || Math.abs(z - TZ) < 1.6 || (z > .6 && z < 1.9) || Math.abs(z + 8.2) < .5); run(BR, -1, z => Math.abs(z - WZ) < 2.4 || Math.abs(z - TZ) < 1.6);
  /* boat steps beside the bridge, and a stone landing upstream */
  for (let i = 0; i < 13; i++) box(.62, .1, .24, BL + .48, -.04 - i * .095, .95 + i * .22, 0xb7b0a0); beam([BL + .82, .32, .85], [BL + .82, -.85, 3.7], .035, 0x6a5a45, 'wood'); for (let i = 0; i < 4; i++) box(.05, 1.6 - i * .22, .05, BL + .82, -1.4, 1.0 + i * .85, 0x6a5a45, 'wood');
  { /* stone landing: broad steps from a gap in the wall down to a low platform, one solid block with the quay */
    const z = -8.25, w = 1.5, x0 = BL + .14, n = 8, rise = .108, run = .135; for (let k = 0; k < n; k++) { const top = .1 - (k + 1) * rise, x = x0 + run * (k + .5); box(run + .01, top + 2.6, w, x, -2.6, z, 0xa39c8c); box(run + .035, .045, w + .05, x + .012, top - .04, z, PALE); }
    const xp = x0 + run * n, top = .1 - (n + 1) * rise; box(.95, top + 2.6, w + .1, xp + .475, -2.6, z, 0xa39c8c); box(1.0, .07, w + .18, xp + .485, top - .05, z, PALE); box(1.0, .14, w + .16, xp + .48, -1.33, z, 0x7d8a6a);
    for (const q of [-1, 1]) for (const [x, y] of [[BL, .1], [xp + .8, top + .02]]) { cyl(.075, .2, x, y, z + q * (x === BL ? .62 : .6), 0x2a2d2f, 'metal', 10, .85); ball(.085, x, y + .22, z + q * (x === BL ? .62 : .6), 0x2a2d2f, 'metal', .6, 10); } }
  /* embankment lamps */
  for (const [X, zs] of LAMPS) for (const z of zs) globeLamp(X(z), z); globeLamp(BL - .45, -21); globeLamp(BR(-21) + .55, -21); for (const x of [-20.8, -16.2, 15.6, 19.8]) { globeLamp(x, -3.95); globeLamp(x, x < 0 ? -.72 + .55 : -.05); }
  for (const z of [9.7, 13, 16.3]) bench(BL - .75, .12, z, Math.PI / 2); for (const z of [4.8, 8, 11.2]) bench(BR(z) + .85, .1, z, -Math.PI / 2);
}

/* ---------- the streets on both banks ---------- */
const CREAM = 0xd6cebd, STUCCO = 0xcbc6b9, REDBR = 0x8d4e38, TANBR = 0xa07a52, PORTLAND = 0xb7ae9c, LEAD = 0x5a636d, NAVY = 0x46525f, BRONZE = 0x3b3c3a;
/* sash window: flat arch with keystone, sill, white frame and glazing bars; t = colour of the stone round it */
const sashG = (t, p) => () => { const w = .3, h = .56, l = [bx(w + .16, .075, .06, 0, h, .015, t), bx(.055, .1, .08, 0, h - .005, .02, t), bx(w + .14, .04, .1, 0, -.04, .03, t), bx(w, .024, .04, 0, h - .024, .008, p), bx(w, .028, .05, 0, h * .49, .01, p), bx(.013, h, .03, 0, 0, .006, p), bx(w, .011, .026, 0, h * .25, .006, p), bx(w, .011, .026, 0, h * .74, .006, p)]; for (const s of [-1, 1]) l.push(bx(.024, h, .045, s * (w / 2 - .012), 0, .008, p), bx(.03, h, .035, s * (w / 2 + .015), 0, .008, t)); return merged(l); };
const sash = (x, y, z, { t = CREAM, p = 0xe9e6dc, sx = 1, sy = 1 } = {}) => { stamp('winS' + t.toString(16) + p.toString(16), sashG(t, p), 'plain', mtx(x, y, z, sx, sy, 1)); glass(x, y, z + .005, .3 * sx, .56 * sy); };
/* chimney stack with a corbelled head and a row of clay pots along its length */
function stack(x, z, y, h, w, d, c = REDBR) { box(w, h, d, x, y, z, c, 'brick'); box(w + .07, .06, d + .07, x, y + h * .72, z, CREAM, 'plain'); box(w + .09, .07, d + .09, x, y + h, z, CREAM, 'plain'); const L = Math.max(w, d), n = Math.max(2, Math.round(L / .17)); for (let i = 0; i < n; i++) { const o = -L / 2 + (i + .5) * L / n; cyl(.046, .2, x + (w >= d ? o : 0), y + h + .07, z + (w >= d ? 0 : o), 0xa9623f, 'plain', 8, .78); } }
/* round column with base and capital */
const column = (x, y, z, h, r, c = CREAM) => { box(r * 2.7, .06, r * 2.7, x, y, z, c, 'plain'); cyl(r * 1.2, .05, x, y + .06, z, c, 'plain', 14, .9); cyl(r, h - .22, x, y + .1, z, c, 'plain', 14, .86); cyl(r * .95, .06, x, y + h - .13, z, c, 'plain', 14, 1.3); box(r * 2.7, .07, r * 2.7, x, y + h - .07, z, c, 'plain'); };
/* triangular gable, facing +z, sitting on y */
const gable = (w, h, t, x, y, z, c, m) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); put(new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }).translate(0, 0, -t), m, c, mtx(x, y, z)); };
/* dormer window on a sloping roof, facing +z */
const dormer = (x, y, z, c = STUCCO, s = 1) => { box(.42 * s, .56 * s, .5, x, y, z - .25, c, 'plain'); sash(x, y + .07 * s, z + .004, { t: c, sx: .8 * s, sy: .72 * s }); box(.52 * s, .05, .56, x, y + .56 * s, z - .24, LEAD, 'slate'); };
/* clipped box hedge */
const hedge = (w, d, x, z, h = .24, y = .1) => { box(w, h, d, x, y, z, 0x47682f, 'hedge'); blockR(x, z, w - .2, d - .2); };

const doors = [];
/* a Georgian or Victorian house at the current spot, front to +z. faces: [front, right, back, left], 0 = party wall */
function house(w, d, o) {
  const { H = 3.62, wall = REDBR, m = 'brick', t = CREAM, base = 1, faces = [1, 1, 1, 1], rows = [[.4, 1], [1.36, 1.14], [2.28, 1], [3.02, .74]], bay = .66, door = -1, top = 'mansard', slate = LEAD, rise = .82, bands = 0, quoins = 1, stacks = [-1, 1] } = o;
  box(w, H, d, 0, .1, 0, wall, m); if (base) box(w + .03, 1.02, d + .03, 0, .1, 0, t, 'stone');
  for (let f = 0; f < 4; f++) if (faces[f]) at(0, 0, 0, f * Math.PI / 2, () => {
    const L = f % 2 ? d : w, Z = (f % 2 ? w : d) / 2, n = Math.max(2, Math.round(L / bay)), g = L / n, X = i => -L / 2 + g * (i + .5), zb = Z + (base ? .015 : 0);
    box(L + .04, .16, .05, 0, .1, zb + .01, t, 'stone'); box(L + .06, .07, .1, 0, 1.12, Z + .03, t, 'plain'); if (rows.length > 3) box(L, .05, .06, 0, rows[2][0] - .12, Z + .015, t, 'plain');
    for (let k = 0; k < bands; k++) { const y = 1.34 + k * (H - 1.34) / bands; box(L + .03, .055, .03, 0, y, Z + .005, t, 'plain'); }
    rows.forEach(([y, sy], k) => { for (let i = 0; i < n; i++) { if (!k && f === 0 && i === door) continue; sash(X(i), y, k ? Z : zb, { t, sy }); if (k === 1 && f === 0 && o.balcony) { box(.5, .04, .16, X(i), y - .07, Z + .08, BLACK, 'dark'); for (let q = 0; q < 7; q++) box(.01, .16, .01, X(i) - .22 + q * .073, y - .03, Z + .15, BLACK, 'dark'); box(.47, .014, .014, X(i), y + .13, Z + .15, BLACK, 'dark'); } } });
    if (base) for (let k = 1; k < 5; k++) box(L + .02, .016, .012, 0, .1 + k * .2, zb + .001, 0xa59d8d, 'plain');
    if (door >= 0 && f === 0) { const x = X(door); doors.push([spot(x, .66, zb + .035), spot(x, .66, zb + 1)]); box(.5, .07, .3, x, .1, zb + .13, CREAM, 'stone'); box(.42, .05, .2, x, .17, zb + .09, CREAM, 'stone'); box(.3, .62, .03, x, .2, zb + .005, o.paint || 0x1b2b3d, 'paint'); for (const s of [-1, 1]) { box(.065, .8, .09, x + s * .19, .18, zb + .03, t, 'plain'); for (const y of [.27, .52]) box(.085, .18, .012, x + s * .065, y, zb + .022, 0x0f1a26, 'paint'); } glass(x, .84, zb + .03, .3, .12); box(.52, .07, .16, x, .98, zb + .05, t, 'plain'); ball(.014, x + .09, .5, zb + .035, GILT, 'gold', 1, 6); lamp(x, Z + .4, '255,190,110', 1.5, .7); }
    /* cornice with small brackets, and a parapet */
    box(L + .1, .07, .12, 0, .1 + H - .12, Z + .03, t, 'plain'); box(L + .18, .055, .2, 0, .1 + H - .04, Z + .05, t, 'plain'); const q = Math.round(L / .17); for (let i = 0; i < q; i++) box(.05, .055, .09, -L / 2 + (i + .5) * L / q, .1 + H - .17, Z + .04, t, 'plain');
    if (quoins && m === 'brick') for (const s of [-1, 1]) if (faces[(f + (s > 0 ? 1 : 3)) % 4]) for (let k = 0, c = Math.floor((H - 1.2) / .15); k < c; k++) box(k % 2 ? .2 : .13, .125, .025, s * (L / 2 - (k % 2 ? .1 : .065) + .012), 1.2 + k * .15, Z + .004, t, 'plain');
  });
  const y = .1 + H, e = i => faces[i] ? .34 : .02;
  if (top === 'mansard') { frustum(w - .06, d - .06, rise, [e(3), e(1), e(0), e(2)], 0, y, 0, slate, 'slate'); const a = w - .06 - e(3) - e(1), b = d - .06 - e(0) - e(2), cx = (e(3) - e(1)) / 2, cz = (e(2) - e(0)) / 2; frustum(a + .08, b + .08, .16, [.4, .4, .4, .4], cx, y + rise, cz, 0x79828a, 'slate'); box(a * .3, .16, b * .24, cx, y + rise + .1, cz, 0x8b9298, 'plain');
    for (let f = 0; f < 4; f++) if (faces[f]) at(0, 0, 0, f * Math.PI / 2, () => { const L = f % 2 ? d : w, Z = (f % 2 ? w : d) / 2, n = Math.max(1, Math.round(L / bay) - (L > 2.4 ? 1 : 0)), k = L > 2.4 ? 2 : 1; for (let i = 0; i < n; i += k) dormer((i - (n - 1) / 2) * L / (n + .2), y + .08, Z - .1, t, .92); }); }
  else if (top === 'pitch') { frustum(w, d + .12, rise, [0, 0, d / 2 + .05, d / 2 + .05], 0, y, 0, slate, 'slate'); box(w, .05, .1, 0, y + rise - .02, 0, 0x79828a, 'slate'); for (const s of [-1, 1]) if (faces[s > 0 ? 1 : 3] || o.gables) at(s * w / 2, 0, 0, s * Math.PI / 2, () => { gable(d + .1, rise + .1, .16, 0, y - .02, .012, wall, m); const l = [d / 2 + .08, y], a = [0, y + rise + .13]; for (const q of [-1, 1]) beam([q * l[0], l[1], -.05], [0, a[1], -.05], .075, t, 'plain', .22); box(.16, .14, .2, 0, y + rise + .1, -.05, t, 'plain'); if (rise > 1.1) sash(0, y + .22, .016, { t, sy: .85 }); });
    if (o.dormers) for (const s of [1, -1]) at(0, 0, 0, s > 0 ? 0 : Math.PI, () => { for (let i = 0; i < o.dormers; i++) dormer((i - (o.dormers - 1) / 2) * w / o.dormers, y + .12, d / 2 - .28, t, .9); }); }
  else { frustum(w + .14, d + .14, rise, [d * .42, d * .42, d / 2 + .05, d / 2 + .05], 0, y, 0, slate, 'slate'); }
  for (const s of stacks) stack(s * (w / 2 - .14), top === 'mansard' ? 0 : -d * .18, y + (top === 'mansard' ? rise - .1 : rise * .45), .72, .22, .8, m === 'brick' ? wall : TANBR);
}

/* ---------- Portcullis House: stone grid, bronze roof whose ribs gather into tall chimneys ---------- */
function portcullis() {
  const x0 = -21.2, x1 = -12, z0 = -10.6, z1 = -4.45, w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, H = 4.35, t = 2.05, y = .1 + H;
  blockR(cx, cz, w + .1, d + .1);
  at(cx, 0, cz, 0, () => {
    for (const s of [-1, 1]) { box(w, H, t, 0, .1, s * (d - t) / 2, BRONZE, 'dark'); box(t, H, d - 2 * t, s * (w - t) / 2, .1, 0, BRONZE, 'dark'); }
    box(w - 2 * t, .06, d - 2 * t, 0, .1, 0, 0x9c968a, 'pave');
    const grid = (L, Z, inner) => { /* one front, facing +z */
      const n = Math.round(L / .62), g = L / n; if (!inner) { box(L, .12, .14, 0, .1, Z + .03, PORTLAND); box(L, .1, .16, 0, 1.12, Z + .04, PORTLAND); }
      for (let i = 0; i <= n; i++) if (inner || (i && i < n)) { box(inner ? .09 : .23, H, inner ? .08 : .2, -L / 2 + i * g, .1, Z + .04, inner ? 0x8a6a48 : 0xc9bfab, inner ? 'wood' : 'stone'); if (!inner) box(.21, .09, .22, -L / 2 + i * g, .1 + H - .1, Z + .05, PORTLAND); }
      for (let k = 0; k < 5; k++) { const Y = k ? 1.3 + (k - 1) * .78 : .26, h = k ? .56 : .8; for (let i = 0; i < n; i++) { const X = -L / 2 + (i + .5) * g; glass(X, Y, Z + .012, g - .2, h); stamp('winP', () => merged([bx(1, .035, .05, 0, 0, .012, 0x55534c), bx(1, .03, .09, 0, .74, .03, 0x8f8a7c), bx(.02, 1, .03, 0, 0, .012, 0x55534c), bx(.04, 1, .04, -.48, 0, .012, 0x55534c), bx(.04, 1, .04, .48, 0, .012, 0x55534c)]), 'dark', mtx(X, Y, Z + .004, g - .19, h, 1), false); } if (k && !inner) box(L, .13, .13, 0, Y - .17, Z + .03, 0xbdb3a0); } };
    for (let f = 0; f < 4; f++) at(0, 0, 0, f * Math.PI / 2, () => { const L = f % 2 ? d : w, Z = (f % 2 ? w : d) / 2; grid(L - 1.0, Z, false);
      box(L + .24, .1, .2, 0, y - .04, Z + .05, 0x4d5450, 'metal'); box(L + .3, .05, .12, 0, y + .05, Z + .1, 0x5f6b66, 'metal'); for (let i = 0, n = Math.round(L / .3); i < n; i++) { box(.1, .1, .05, -L / 2 + (i + .5) * L / n, y + .1, Z - .02, 0xd9d7cc, 'glowsoft'); } lamp(-L / 4, Z + .8, '255,196,120', 2.2, .6); lamp(L / 4, Z + .8, '255,196,120', 2.2, .6); });
    for (const s of [-1, 1]) { at(0, 0, s * (d / 2 - t), s > 0 ? Math.PI : 0, () => grid(w - 2 * t, 0, true)); at(s * (w / 2 - t), 0, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2, () => grid(d - 2 * t, 0, true)); }
    /* rounded glass corners with pale green bands */
    for (const a of [-1, 1]) for (const b of [-1, 1]) { const X = a * (w / 2 - .42), Z = b * (d / 2 - .42); cyl(.5, H, X, .1, Z, 0x1d272c, 'dark', 20); for (let k = 0; k < 6; k++) cyl(.53, .06, X, k ? .98 + (k - 1) * .78 + .16 : .1, Z, 0x7fb5a6, 'paint', 20); for (let i = 0; i < 4; i++) { const q = Math.atan2(a, b) + (i - 1.5) * .42; at(X, 0, Z, q, () => { for (let k = 0; k < 5; k++) glass(0, k ? 1.3 + (k - 1) * .78 : .26, .5, .17, k ? .56 : .8); }); } }
    /* roof: up from the eaves to a ridge, then down to the courtyard */
    const rise = 1.25, r = 1.35, drop = .45, W = w + .2, D = d + .2; const P = [], quad = (a, b, c, e) => P.push(...a, ...b, ...c, ...a, ...c, ...e), ring = (i, Y) => [[-W / 2 + i, Y, D / 2 - i], [W / 2 - i, Y, D / 2 - i], [W / 2 - i, Y, -D / 2 + i], [-W / 2 + i, Y, -D / 2 + i]];
    const A = ring(0, y + .08), B = ring(r, y + rise), C = ring(t + .1, y + rise - drop), E = ring(t + .1, y - .1); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(A[i], A[j], B[j], B[i]); quad(B[i], B[j], C[j], C[i]); quad(C[i], C[j], E[j], E[i]); }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.computeVertexNormals(); put(G, 'dark', 0x68665f, null, 0);
    /* chimneys stand on the ridge; ribs fan down from each to the wall piers */
    const rx = W / 2 - r, rz = D / 2 - r, pots = []; for (let i = 0; i < 5; i++) for (const s of [-1, 1]) pots.push([-rx + i * rx / 2, s * rz]); for (const s of [-1, 1]) pots.push([s * rx, 0]);
    for (const [X, Z] of pots) { cyl(.46, .34, X, y + rise - .14, Z, 0x6f6c63, 'dark', 16, .62); cyl(.27, .12, X, y + rise + .18, Z, 0x5d5b54, 'dark', 16, .8); cyl(.19, 1.0, X, y + rise + .28, Z, 0x5f5d56, 'dark', 16, .94); for (let i = 0; i < 8; i++) { const q = i * .785; box(.02, .9, .02, X + Math.cos(q) * .19, y + rise + .32, Z + Math.sin(q) * .19, 0x7f7c72, 'dark', -q); } cyl(.235, .09, X, y + rise + 1.22, Z, 0x6b6a63, 'dark', 16); cyl(.2, .05, X, y + rise + 1.31, Z, 0x26282a, 'dark', 16, .8); }
    const near = (X, Z) => pots.reduce((p, q) => (q[0] - X) ** 2 + (q[1] - Z) ** 2 < (p[0] - X) ** 2 + (p[1] - Z) ** 2 ? q : p), rib = (X, Z) => { const q = near(X, Z), dx = q[0] - X, dz = q[1] - Z, l = Math.hypot(dx, dz) || 1; beam([X, y + .12, Z], [q[0] - dx / l * .32, y + rise + .02, q[1] - dz / l * .32], .05, 0x85827a, 'dark'); };
    for (let i = 0, n = Math.round(W / .42); i <= n; i++) for (const s of [-1, 1]) rib(-W / 2 + i * W / n, s * D / 2); for (let i = 1, n = Math.round(D / .42); i < n; i++) for (const s of [-1, 1]) rib(s * W / 2, -D / 2 + i * D / n);
    /* roof lights near the corners of the courtyard */
    for (const a of [-1, 1]) for (const b of [-1, 1]) put(memo('box'), 'cabin', 0xffffff, mtx(a * (w / 2 - 2.6), y + .74, b * (D / 2 - .73), .52, .03, .42, b * Math.atan2(rise, r), 0, 0));
    lamp(0, 0, '255,196,120', 2.4, .6);
  });
}

/* ---------- red brick houses and stone offices behind the embankment ---------- */
function northBank() {
  /* banded brick house with a steep gable, tall chimneys and corner turrets, as on the embankment by Westminster */
  blockR(-14.45, -13.3, 4.6, 4.1); at(-14.45, 0, -13.3, Math.PI / 2, () => {
    house(3.7, 4.5, { H: 4.1, wall: REDBR, t: 0xd3c9b5, top: 'pitch', rise: 1.75, gables: 1, bands: 8, quoins: 0, dormers: 3, stacks: [], slate: 0x737b83, rows: [[.4, 1], [1.42, 1.05], [2.36, 1], [3.24, .95]], door: 2, paint: 0x23402f });
    for (const s of [-1, 1]) { const x = s * 1.85, z = 2.25; cyl(.3, 3.4, x, 1.5, z, REDBR, 'brick', 16); cyl(.1, .5, x, 1.02, z, CREAM, 'plain', 16, 3); for (let k = 0; k < 7; k++) cyl(.315, .055, x, 1.6 + k * .46, z, 0xd3c9b5, 'plain', 16); cyl(.36, .08, x, 4.86, z, 0xd3c9b5, 'plain', 16); cyl(.35, .85, x, 4.94, z, 0x5c656e, 'slate', 16, .04); ball(.04, x, 5.82, z, GILT, 'metal', 1, 8); for (const q of [-.5, .4]) at(x, 0, z, q + (s > 0 ? .4 : -.3), () => { for (const y of [2.42, 3.32]) glass(0, y, .304, .14, .42); }); }
    for (const [x, z] of [[-1.5, 0], [.2, -.5], [1.5, .2]]) stack(x, z, 5.1, 1.55, .34, .62);
  });
  /* plainer brick block behind it */
  blockR(-19.2, -13.3, 4, 4.1); at(-19.2, 0, -13.3, 0, () => house(3.9, 4.0, { H: 4.55, wall: 0x8c4630, rows: [[.4, 1], [1.36, 1.05], [2.24, 1], [3.1, .95], [3.94, .7]], rise: .95, stacks: [-1], slate: 0x5d6670 }));
  /* pale stone offices stepping down to a round end by the river */
  const office = (w, d, H, faces, c = PORTLAND) => { box(w, H, d, 0, .1, 0, c); const n = Math.round((H - 1) / .74); for (let f = 0; f < 4; f++) if (faces[f]) at(0, 0, 0, f * Math.PI / 2, () => { const L = f % 2 ? d : w, Z = (f % 2 ? w : d) / 2, m = Math.max(2, Math.round(L / .5)), g = L / m; box(L + .04, .1, .1, 0, 1.0, Z + .02, CREAM); box(L + .12, .1, .16, 0, H + .02, Z + .04, CREAM); for (let i = 0; i < m; i++) { const X = -L / 2 + (i + .5) * g; officeWin(X, .3, Z, .62); for (let k = 0; k < n; k++) officeWin(X, 1.24 + k * .74, Z, .5); } for (let i = 0; i <= m; i++) box(.075, H - 1, .06, -L / 2 + i * g, 1.05, Z + .02, c); }); };
  const officeWin = (x, y, z, h) => { stamp('winO', () => merged([bx(.38, .05, .08, 0, -.05, .02, CREAM), bx(.38, .05, .06, 0, 1, .015, CREAM), bx(.014, 1, .03, 0, 0, .008, 0x40464a), bx(.32, .03, .03, 0, .68, .008, 0x40464a), bx(.02, 1, .04, -.16, 0, .01, 0x40464a), bx(.02, 1, .04, .16, 0, .01, 0x40464a)]), 'plain', mtx(x, y, z, 1, h, 1), false); glass(x, y, z + .005, .32, h); };
  blockR(-17.4, -20.15, 7.7, 3); blockE(-13.65, -20.15, 1.45);
  at(-19.75, 0, -20.15, 0, () => { office(2.9, 2.9, 5.9, [1, 1, 1, 1]); box(2.5, .42, 2.5, 0, 6.1, 0, 0xa39b8a); box(2.7, .07, 2.7, 0, 6.5, 0, 0x8f969a, 'plain'); box(1.0, .3, .8, -.3, 6.57, -.2, 0x8b9196, 'plain'); });
  at(-15.95, 0, -20.15, 0, () => { office(4.7, 2.9, 4.25, [1, 0, 1, 0], 0xb0a690); box(4.2, .55, 2.2, -.2, 4.4, 0, 0x7f888e, 'slate'); box(4.4, .06, 2.4, -.2, 4.95, 0, 0x979da1, 'plain'); for (const x of [-1.4, -.2, 1.1]) box(.7, .24, .6, x, 5.0, 0, 0x8b9196, 'plain'); for (const s of [-1, 1]) at(0, 0, s * 1.1, s > 0 ? 0 : Math.PI, () => { for (let i = 0; i < 8; i++) glass(-2.0 + i * .5, 4.5, .008, .34, .32); }); });
  at(-13.65, 0, -20.15, 0, () => { const r = 1.45, H = 4.25; cyl(r, H, 0, .1, 0, 0xb0a690, 'stone', 40); for (const [y, q, h] of [[1.0, 1.02, .1], [H + .02, 1.05, .1], [.1, 1.02, .14]]) cyl(r * q, h, 0, y, 0, CREAM, 'stone', 40); for (let i = 0; i < 10; i++) at(0, 0, 0, Math.PI / 2 + (i - 4.5) * .345, () => { officeWin(0, .3, r - .008, .62); for (let k = 0; k < 4; k++) officeWin(0, 1.24 + k * .74, r - .008, .5); }); cyl(r * .84, .55, 0, 4.4, 0, 0x69737b, 'slate', 32, .96); cyl(r * .86, .06, 0, 4.95, 0, 0x979da1, 'plain', 32); cyl(r * .5, .22, 0, 5.0, 0, 0x8b9196, 'plain', 24); for (let i = 0; i < 12; i++) at(0, 0, 0, Math.PI / 2 + (i - 5.5) * .3, () => glass(0, 4.5, r * .835, .22, .3)); });
  for (const [x, z] of [[-14, -18.3], [-19, -18.3], [-11.8, -13.2], [-19, -10.95]]) lamp(x, z, '255,190,110', 2.2, .55);
}

/* ---------- white and brick terraces ---------- */
function terraces() {
  const X = 18, D = 3.6; blockR(X, -9.85, D + .1, 10.6);
  const row = [
    [2.4, { wall: STUCCO, m: 'plain', t: 0xd6d2c7, slate: NAVY, faces: [1, 0, 1, 1], H: 3.62, door: 1, paint: 0x15181c, stacks: [1], balcony: 1 }],
    [1.8, { wall: TANBR, faces: [1, 0, 1, 0], H: 3.45, door: 0, paint: 0x23402f, stacks: [], top: 'pitch', rise: .95, dormers: 2 }],
    [2.5, { wall: 0xc9c1ae, m: 'plain', t: 0xd5cfc0, faces: [1, 0, 1, 0], H: 3.7, door: -1, stacks: [-1, 1], top: 'pitch', rise: .95 }],
    [1.8, { wall: 0x9b704a, faces: [1, 0, 1, 0], H: 3.5, door: 2, paint: 0x7a1f24, stacks: [], top: 'pitch', rise: .95, dormers: 2 }],
    [2.0, { wall: REDBR, faces: [1, 1, 1, 0], H: 3.78, door: 1, paint: 0x1b2b3d, stacks: [-1, 1], top: 'pitch', rise: 1.0, dormers: 2, gables: 1 }]
  ];
  let z = -4.6; row.forEach(([w, o], i) => { const c = z - w / 2; z -= w; at(X, 0, c, Math.PI / 2, () => { house(w, D - (i % 2 ? .16 : 0), o); const F = D / 2;
    if (i === 2) { /* the grand middle house: pediment, and a porch on four columns */
      gable(w + .1, .62, .3, 0, 3.82, F + .1, 0xd5cfc0, 'plain'); gable(w - .5, .4, .02, 0, 3.9, F + .12, 0xc9c0ab, 'plain'); ball(.09, 0, 4.03, F + .11, 0xd5cfc0, 'plain', 1, 10);
      for (const x of [-.95, -.33, .33, .95]) { column(x, .17, F + .52, 1.0, .055, 0xe4dfd2); } box(2.3, .07, .72, 0, .1, F + .33, CREAM, 'stone'); box(2.25, .12, .7, 0, 1.17, F + .3, 0xd5cfc0, 'plain'); for (let k = 0; k < 15; k++) box(.03, .17, .03, -1.05 + k * .15, 1.29, F + .6, 0xd5cfc0, 'plain'); box(2.2, .03, .05, 0, 1.46, F + .6, 0xd5cfc0, 'plain'); box(.32, .72, .03, 0, .17, F + .02, 0x15181c, 'paint'); blockR(X + F + .35, c, .6, 2.2); lamp(0, F + .6, '255,190,110', 1.6, .8); }
    else { /* front garden: hedge, a little green, iron railings */
      for (const s of i === 0 ? [1] : [-1, 1]) { const q = s * (w / 4 + .06); box(w / 2 - .34, .05, .62, q, .1, F + .42, 0x5f7d38, 'grass'); box(w / 2 - .34, .2, .13, q, .1, F + .68, 0x47682f, 'hedge'); for (let k = 0; k < 3; k++) ball(rr(.08, .13), q + rr(-.2, .2), .2, F + .28 + rr(-.08, .1), pick([0x55783a, 0x47682f, 0x6a8a48]), 'hedge', .9, 8); }
      stamp('railF' + w, () => { const l = [bx(w - .1, .014, .014, 0, .3, 0, BLACK), bx(w - .1, .014, .014, 0, .06, 0, BLACK)], n = Math.round(w / .075); for (let k = 0; k <= n; k++) { const x = -w / 2 + .05 + k * (w - .1) / n; if (Math.abs(x) > .22 || i === 0) l.push(bx(.011, .36, .011, x, 0, 0, BLACK)); } return merged(l); }, 'dark', mtx(0, .1, F + .8), false); blockR(X + F + .42, c, .75, w - .1); } }); });
  /* corner house beyond Tower Bridge road */
  blockR(19.3, -20.15, 3.8, 2.9); at(19.3, 0, -20.15, Math.PI / 2, () => house(2.9, 3.8, { H: 3.7, wall: 0x9a5335, slate: NAVY, rise: .9, door: 2, paint: 0x15181c, stacks: [] }));
}

/* ---------- the brick hall with its pale temple front ---------- */
function hall() {
  const T = 0xd8d0be; blockR(16.6, 7.2, 2, 9.2); blockR(17.5, 3.8, 3.6, 2.4); blockR(19.1, 9.8, 3.8, 2.8);
  const tall = [[.55, 1.75], [2.05, .8]]; const wing = (w, d, faces, o) => house(w, d, { H: 2.75, wall: REDBR, t: T, base: 0, faces, rows: tall, bay: .82, stacks: [], slate: 0x757d85, top: 'hip', rise: .85, ...o });
  at(16.6, 0, 8.4, Math.PI / 2, () => wing(6.8, 2, [1, 0, 1, 1], { top: 'pitch', rise: .85 }));
  at(17.45, 0, 3.8, 0, () => wing(3.7, 2.42, [1, 1, 1, 1], { H: 3.0, rise: 1.0 }));
  for (const [x, z] of [[16.6, 6.2], [16.6, 8.7], [16.6, 11.1]]) stack(x, z, 3.15, 1.15, .5, .3);
  /* temple: columns and pediment to the street, tall windows down the sides */
  at(19.1, 0, 9.8, Math.PI / 2, () => { const w = 2.8, d = 3.8, H = 2.35, F = d / 2, c = T; box(w + .1, .16, d + .1, 0, .1, 0, 0xb9b09d); box(w, H, d - .75, 0, .1, -.375, c); box(w, .4, d, 0, .1 + H - .06, 0, c); box(w + .14, .08, d + .14, 0, 2.74, 0, CREAM, 'plain'); box(w + .06, .05, d + .06, 0, 2.4, 0, CREAM, 'plain');
    frustum(w + .16, d + .06, .72, [w / 2 + .06, w / 2 + .06, 0, 0], 0, 2.82, 0, 0x6d757d, 'slate'); gable(w + .22, .8, .22, 0, 2.8, F + .06, c, 'stone'); gable(w - .5, .5, .02, 0, 2.88, F + .075, 0xc3b9a4, 'plain'); for (const s of [-1, 1]) beam([s * (w / 2 + .12), 2.84, F - .02], [0, 3.63, F - .02], .06, CREAM, 'plain', .26); ball(.12, 0, 3.05, F + .07, CREAM, 'plain', 1, 12);
    for (let i = 0; i < 4; i++) column(-1.17 + i * .78, .24, F - .17, 2.16, .125, 0xe0d9c9); for (let k = 0; k < 3; k++) box(w - .1 + k * .02, .055, .16, 0, .1 + k * .055, F + .3 - k * .1, 0xc3bba9); box(.52, 1.25, .04, 0, .26, F - .74, 0x3a2a1c, 'wood'); for (const s of [-1, 1]) { sash(s * .85, .6, F - .74, { t: c, sy: 1.9 }); box(.08, 1.4, .08, s * .32, .26, F - .72, CREAM, 'plain'); }
    for (const s of [-1, 1]) at(s * w / 2, 0, -.375, s * Math.PI / 2, () => { for (let i = 0; i < 4; i++) sash(-1.14 + i * .76, .7, 0, { t: c, sy: 2.1 }); for (let i = 0; i <= 4; i++) box(.12, 2.2, .07, -1.5 + i * .75, .2, .02, c); }); lamp(0, F + .5, '255,196,120', 2.2, .8); });
  /* small green court between the wings */
  box(2.9, .06, 2.5, 19.4, .1, 6.7, 0x5f7d38, 'grass'); hedge(.16, 2.5, 20.85, 6.7); hedge(2.2, .16, 19.0, 5.42); for (const [x, z] of [[18.3, 6], [18.3, 7.4], [19.9, 7.5]]) { ball(.26, x, .3, z, 0x55783a, 'hedge', .9, 12); blockE(x, z, .2); }
  for (const [x, z] of [[14.9, 4.5], [14.9, 9], [19.6, 6.4], [17.4, 12.1]]) lamp(x, z, '255,190,110', 2, .6);
}

/* ---------- trees, phone box, small things on the pavements ---------- */
const TREES = [[-10.75, -5.6, 1.3], [-10.7, -8.6, 1.15], [-10.8, -11.4, 1.35], [-10.7, -14.0, 1.2], [-11.2, 2.7, 1.05], [-10.8, -20.4, 1.2], [13.3, -5.9, 1.25], [13.5, -8.7, 1.35], [13.6, -11.5, 1.2], [13.7, -14.1, 1.3], [13.6, -20.2, 1.15], [12.4, 3.7, 1.2], [12.6, 6.5, 1.3], [12.6, 9.4, 1.2], [14.2, 13.9, 1.3], [14.1, 19.6, 1.35], [20.4, 14.1, 1.2]];
function greenery() {
  for (const [x, z, s] of TREES) { const lawn = z > 12.6 || x === -11.2; tree(x, z, s, { full: 1500, y: lawn ? .16 : .1, tone: [0x6f9040, 0x82a34a, 0x5b8036, 0x93b258] }); if (!lawn) { cyl(.34, .03, x, .1, z, 0x54452f, 'grass', 16); for (let i = 0; i < 10; i++) { const a = i * .628; box(.05, .05, .2, x + Math.cos(a) * .35, .1, z + Math.sin(a) * .35, 0x8f897c, 'stone', -a); } } }
  /* red telephone box */
  at(21.2, .1, 3.0, 0, () => { const R = 0xb8141b, s = .32, h = .86; blockR(21.2, 3, .3, .3); box(s + .04, .07, s + .04, 0, 0, 0, 0x7d0f14, 'paint'); box(s - .04, h - .1, s - .04, 0, .06, 0, 0xf2ddb0, 'glowsoft'); for (const a of [-1, 1]) for (const b of [-1, 1]) box(.045, h, .045, a * (s / 2 - .02), 0, b * (s / 2 - .02), R, 'paint'); for (let f = 0; f < 4; f++) at(0, 0, 0, f * Math.PI / 2, () => { const Z = s / 2 - .012; box(s, .15, .02, 0, .04, Z, R, 'paint'); for (let i = 0; i < 7; i++) box(s - .06, .012, .016, 0, .19 + i * .078, Z, R, 'paint'); for (const x of [-.06, .06]) box(.012, .55, .016, x, .19, Z, R, 'paint'); box(s, .13, .024, 0, h - .13, Z, R, 'paint'); box(s - .09, .05, .012, 0, h - .095, Z + .012, 0xf4eedd, 'glowsoft'); }); box(s + .05, .035, s + .05, 0, h, 0, R, 'paint'); put(memo('ldn-dome', () => new THREE.SphereGeometry(1, 16, 6, 0, 6.2832, 0, 1.5708)), 'paint', R, mtx(0, h + .03, 0, .19, .09, .19)); lamp(0, .3, '255,200,130', 1.1, .7); });
  /* litter bins, low bollards at the crossings, finger post */
  for (const [x, z] of [[-11.9, -3.95], [15.0, -4.0], [13.4, .1], [20.9, 12.2]]) { cyl(.085, .27, x, .1, z, 0x20282a, 'metal', 12, 1.08); cyl(.1, .03, x, .37, z, 0x2f393b, 'metal', 12); blockE(x, z, .05); }
  for (const x of [-12.5, -10.75, 13.35, 15.05]) for (const z of [-3.8, -.22]) { if (x < 0 && z > -1) continue; cyl(.034, .26, x, .1, z, BLACK, 'metal', 8, .85); ball(.036, x, .37, z, BLACK, 'metal', 1, 8); }
  at(13.0, .1, -4.4, .4, () => { cyl(.022, 1.0, 0, 0, 0, BLACK, 'metal', 8, .8); ball(.032, 0, 1.03, 0, BLACK, 'metal', 1, 8); for (const [y, r, l] of [[.9, 0, .34], [.82, 1.6, .28], [.74, 3.0, .3]]) box(l, .055, .016, Math.cos(r) * l / 2, y, -Math.sin(r) * l / 2, 0x1d3f5c, 'paint', r); });
  for (const [x, z, r] of [[-11.6, -7.1, Math.PI / 2], [-11.6, -12.7, Math.PI / 2], [14.6, -7.3, -Math.PI / 2], [14.6, -12.8, -Math.PI / 2], [14.3, 17.15, 0], [20.2, 17.15, Math.PI], [17.15, 20.0, Math.PI / 2]]) { bench(x, .1, z, r); blockR(x, z, .4, .4); }
}

/* ---------- Christmas: tree, market, lights ---------- */
signBoard('signLondon', ['Crumpets', 'Roast chestnuts', 'Hot chocolate', 'Gingerbread', 'Wooden toys', 'Baubles', 'Cheese', 'Mulled wine']);
const HOLLY = 0x2b5a35, BERRY = 0xb3202a;
/* a real wire with bulbs on it, tied to something at both ends */
function wire(a, b, sag, n, s = .9) { const N = 10, P = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t) + .03, a[2] + (b[2] - a[2]) * t]; for (let i = 0; i < N; i++) beam(P(i / N), P((i + 1) / N), .008, 0x25282b, 'dark'); string(a, b, sag, n, WARM, s); }
function pole(x, z, h) { blockE(x, z, .07); cyl(.05, .05, x, .1, z, BLACK, 'metal', 10, .8); cyl(.019, h - .1, x, .12, z, BLACK, 'metal', 8, .72); ball(.032, x, h + .03, z, GILT, 'metal', 1, 10); }
/* fir wreath with berries and a red bow, facing +z */
const wreathG = r => () => { const l = []; for (let i = 0; i < 16; i++) { const a = i * .3927; l.push([new THREE.IcosahedronGeometry(1, 0), i % 2 ? HOLLY : 0x3c7044, mtx(Math.cos(a) * r, Math.sin(a) * r, (i % 3) * .006, r * .3, r * .3, r * .24, i, i * 2, 0)]); if (i % 3 === 1) l.push([new THREE.SphereGeometry(r * .1, 6, 5), BERRY, mtx(Math.cos(a) * r, Math.sin(a) * r, r * .3)]); } for (const s of [-1, 1]) l.push([new THREE.SphereGeometry(1, 8, 6), BERRY, mtx(s * r * .3, -r * .95, r * .3, r * .32, r * .2, r * .12, 0, 0, s * .35)], [thin(), BERRY, mtx(s * r * .16, -r * 1.35, r * .28, r * .16, r * .62, r * .06, 0, 0, s * .22)]); l.push([new THREE.SphereGeometry(r * .13, 6, 5), BERRY, mtx(0, -r * .95, r * .38)]); return merged(l); };
const wreath = (x, y, z, ry, r = .07) => stamp('winWreath' + r, wreathG(r), 'plain', mtx(x, y, z, 1, 1, 1, 0, ry), false);

function christmas() {
  /* the big tree stands in a wooden tub where the garden paths cross, presents all round */
  at(GX, .165, GZ, 0, () => { cyl(.55, .3, 0, 0, 0, 0x6e4a2c, 'wood', 10, 1.08); cyl(.605, .05, 0, .27, 0, BERRY, 'cloth', 24); for (let i = 0; i < 10; i++) box(.03, .3, .02, Math.sin(i * .6283) * .56, 0, Math.cos(i * .6283) * .56, 0x4a3323, 'wood', i * .6283);
    for (let i = 0; i < 17; i++) { const a = i * .3696 + .2, s = rr(.15, .28), q = rr(1.32, 1.66); gift(Math.cos(a) * q, 0, Math.sin(a) * q, s, pick([0xb01f28, 0x2c5a3c, 0xe9e2d6, 0x24476b, 0x8f1a22]), pick([0xdba63f, 0xf3e9d6, 0xb01f28]), a * 2); } lamp(0, 0, '255,180,100', 4, 1); });
  fir(GX, .37, GZ, 5.5, 1.58, { big: true }); blockE(GX, GZ, 1.75);
  /* market: four stalls along the river side, three with their backs to the hall */
  [2, 1, 0, 7].forEach((t, i) => stall(12.12, 14.25 + i * 1.7, Math.PI / 2, t, i, 'signLondon')); [4, 5, 3].forEach((t, i) => stall(16.25 + i * 1.7, 12.45, 0, t, i + 1, 'signLondon'));
  /* lights over the front of the stalls, from pole to pole */
  const P = [[13.05, 21.35], [13.05, 17.15], [13.05, 13.0], [17.15, 13.62], [21.3, 13.62]]; for (const [x, z] of P) pole(x, z, 2.15); for (let i = 0; i < P.length - 1; i++) wire([P[i][0], 2.15, P[i][1]], [P[i + 1][0], 2.15, P[i + 1][1]], .28, 18);
  /* lights from lamp post to lamp post along both banks, and a wreath on every post */
  for (const [X, zs] of LAMPS) { for (const z of zs) for (const s of [-1, 1]) wreath(X(z) + s * .035, .86, z, s * Math.PI / 2, .075); for (let i = 0; i < zs.length - 1; i++) wire([X(zs[i]), 1.13, zs[i]], [X(zs[i + 1]), 1.13, zs[i + 1]], .17, Math.round(Math.abs(zs[i + 1] - zs[i]) * 4.4), .85); }
  /* a wreath on every front door */
  for (const [a, b] of doors) wreath(...a, Math.atan2(b[0] - a[0], b[2] - a[2]), .06);
  /* ways into the garden: an arch of lights with candy canes */
  lightArch(GX, .12, 21.3, 0, .5, 1.08); lightArch(21.3, .12, GZ, Math.PI / 2, .5, 1.08); for (const s of [-1, 1]) { blockE(GX + s * .5, 21.3, .05); blockE(21.3, GZ + s * .5, .05); cane(GX + s * .78, .16, 21.15, 1.2, .3); cane(21.15, .16, GZ + s * .78, 1.2, 1.2); }
  /* reindeer drawn in lights, small lit firs */
  deer(18.75, .17, 15.0, .5, 1.1); deer(20.15, .17, 15.75, .785 + Math.PI, .95, 1);
  for (const [x, z] of [[12.15, 12.9], [12.15, 20.95], [15.05, 12.5], [21.45, 8.0], [21.45, 11.6], [-10.15, .95], [-10.15, 5.2]]) { fir(x, x < 0 ? .16 : .1, z, rr(1.15, 1.45), .42); blockE(x, z, .33); }
}
/* only once snow has settled: two teams on the front lawn, a snowman being built, others round the city */
const PLAY = { A: [[18.05, 20.35], [18.5, 20.95], [18.35, 19.75]], B: [[20.3, 18.05], [20.95, 18.5], [20.85, 17.95]], build: [[20.27, 20.75, -.2], [20.87, 20.42, 2.3]], y: .165 };
const snowProps = () => district(-1, () => {
  snowman(20.6, .17, 20.75, .85, .785); for (const [x, y, z, s, r] of [[-11.9, .16, 4.7, .95, .785], [21.35, .1, 6.6, .85, 1.2], [15.1, .1, -4.5, .85, .8], [-11.35, .1, -9.9, .85, 1.2]]) { snowman(x, y, z, s, r); blockE(x, z, .3); }
  for (const [x, z] of [[18.85, 19.95], [20.05, 18.75]]) at(x, .18, z, -.785, () => { for (let k = 0; k < 3; k++) for (let i = 0; i < 7 - k; i++) ball(.062, -.3 + i * .1 + k * .05, .045 + k * .075, rr(-.015, .015), 0xffffff, 'snow', .85, 9); });
  for (const [x, z] of [[17.85, 19.95], [20.65, 18.4], [19.9, 20.9]]) for (let i = 0; i < 6; i++) ball(.035, x + (i % 3) * .06, .2 + (i > 2 ? .05 : 0), z + (i > 2 ? .02 : 0), 0xffffff, 'snow', 1, 8);
});

function build() {
  reseed(41); doors.length = 0;
  district(0, ground); district(.6, westminster); district(1.0, palace); district(1.5, bigBen); district(1.2, towerBridge);
  district(.8, portcullis); district(1.1, northBank); district(.9, terraces); district(1.3, hall); district(1.7, greenery); district(1.9, christmas);
  /* the slab under the city */
  const g = [], side = (pts, y1 = -.02) => { const e = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], -p[1]))), { depth: y1 - FLOOR, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, FLOOR, 0), m = new THREE.Mesh(e, M.earth); m.castShadow = m.receiveShadow = true; g.push(m); };
  side([[-22, -22], [-22, 22], [BL, 22], [BL, -22]]); const R = [[22, 22], [22, -22]]; for (const z of [-22, -8, 16, 22]) R.push([BR(z), z]); side(R);
  side([[BL - .1, -21.9], [BL - .1, 21.9], [12.1, 21.9], [12.1, -21.9]], -3.5);
  return g;
}

/* where people may walk: pavements, embankments, the yard and garden, and the footways of both bridges */
const walkable = (x, z) => {
  if (Math.abs(x) > 21.6 || Math.abs(z) > 21.6) return false;
  const w = Math.abs(z - WZ), t = Math.abs(z - TZ), left = x < BL - .3, right = x > BR(z) + .35;
  if (!left && !right) return (w > 1.7 && w < 2.1) || (t > .8 && t < 1.0);
  if (w < 1.72 || t < 1.1) return false;
  if (x > 17.5 && z > 17.5 && x < 21.4 && z < 21.4) return false; /* the front lawn is kept for snow play */
  if (right || z < -3) return true;
  return z < 6.1 ? z > .15 && x < -12.8 : z > 6.4 && x > PX1 + .4;
};
/* traffic keeps to the left, as in Britain. It drives on at one edge of the slab and off at the other */
const lane = (z, dir) => [-23.7, -12, 0, 12, 23.7].map(x => [x * dir, z]);
const TRAFFIC = [
  [lane(WZ - .8, 1), 1.15, ['bus', 'cab', 'cab', 'bus', 'cab', 'cab', 'cab']], [lane(WZ + .8, -1), 1.1, ['cab', 'bus', 'cab', 'cab', 'cab', 'bus', 'cab']],
  [lane(TZ - .37, 1), .9, ['cab', 'cab', 'bus', 'cab']], [lane(TZ + .37, -1), .9, ['cab', 'bus', 'cab', 'cab']]
];
/* Boats pass through the middle arches of Westminster Bridge and turn before Tower Bridge. Each loop starts under the bridge, heading for the front of the slab.
   They can never meet: the two loops keep apart, and the two boats on a loop share one speed, always far apart */
const BOATS = [
  [[[-3.08, -2], [-3.08, 3], [-4, 6.5], [-5.4, 11.5], [-5, 16], [-2.4, 17.6], [.2, 14.5], [.9, 9], [1.2, 3], [1.2, -2], [1.2, -6], [.9, -10], [-1, -11.8], [-3.6, -11.3], [-4.6, -9], [-3.3, -6]], 2, .42, 'cruiser', [0, .37]],
  [[[5.48, -2], [5.48, 3], [4.6, 9], [4.4, 14.8], [6.4, 17], [8.2, 14], [8.9, 9], [9.5, 3], [9.7, -2], [9.6, -7], [8.8, -10.4], [6.4, -11.3], [5, -9], [5.3, -6]], 2, .3, ['barge', 'launch']]
];

export default {
  id: 'london', title: 'London', build, snowProps, play: PLAY, sparks: [], walkable, roads: [], traffic: TRAFFIC, boats: BOATS,
  roadY: (x, z) => .005 + (Math.abs(z - WZ) < 2 ? deckW(x) : Math.abs(z - TZ) < 1.5 ? deckT(x) : 0),
  groundY: (x, z) => .12 + (Math.abs(z - WZ) < 2.4 ? deckW(x) : Math.abs(z - TZ) < 1.2 && x > BL - .3 && x < 12.1 ? deckT(x) - .05 : x > 12.95 && z > 12.55 && x < 21.35 && z < 21.35 ? .05 : 0),
  isWater: (x, z) => x > BL && x < BR(z),
  water: { area: [BL - .1, 12.1, -22, 22], shore: (x, z) => Math.min(x - BL - .16, BR(z) - .16 - x), spill: [[[BL, 22], [10.6, 22]], [[12.1, -22], [BL, -22]]] },
  gutters: [[-20.4, 22, .5, .02], [-14.2, 22, .8, .02], [14.6, 22, .7, .02], [22, 9.4, .7, .1], [22, -9.2, .7, .1], [22, -2.4, .8, .02]],
  smoke: () => [...STEAM],
  get staff() { return STAFF; },
  life: {
    people: 330, roomy: true,
    sled: { x: 21.3, z: -14.9, a: Math.PI / 2, l: 9.6, sp: .24 },
    extras: [ /* Father Christmas and his queue */
      { x: 15.55, z: 18.55, a: .785, kind: 3, s: 1.12, vendor: 1, c: [0xb5121b, 0xb5121b, 0xe6b997, 0x5b3d26, 0xf6f1e8] },
      { x: 15.93, z: 18.88, a: -2.36, s: .62 }, { x: 16.15, z: 19.15, a: -2.36, s: .66 }, { x: 16.0, z: 19.4, a: -2 },
      /* parents at the edge of the front lawn, watching the children when it snows */
      { x: 17.9, z: 19.06, a: .7 }, { x: 17.68, z: 19.14, a: .3 }, { x: 19.05, z: 17.72, a: 1.1 }, { x: 19.55, z: 20.95, a: -1.2 }, { x: 19.35, z: 21.05, a: -1.5, s: .66 }, { x: 21.05, z: 19.75, a: 3.0 }, { x: 21.1, z: 20.0, a: 3.4 },
      /* neighbours chatting by the terrace gardens, clear of the sled */
      { x: 20.86, z: -6.95, a: 1.4 }, { x: 20.9, z: -6.7, a: -1.7 }, { x: 20.88, z: -11.2, a: 1.7 }, { x: 20.84, z: -10.94, a: -1.4 }]
  }
};
