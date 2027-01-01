/* NOEL: Christmas details any city can reuse: firs, stalls, carts, canes, snowmen, light figures */
import * as THREE from 'three';
import { figure, joined } from './people.js';
import { M, mat, small, rnd, rr, pick, at, mtx, put, stamp, memo, thin, box, cyl, ball, beam, frustum, merged, bulb, string, lamp, blockR, blockE, spot, WARM, PARTY } from './kit.js';

export const STEAM = [], STAFF = [];
export function resetNoel() { STEAM.length = STAFF.length = 0; }
const BLACK = 0x1d2022, RED = 0xb01f28, CREAM = 0xf3e9d6, GOLD = 0xdba63f;

/* ---- fir tree: drooping boughs in whorls; snow rests on them as soft pads ---- */
const curve = t => .13 * t - .34 * t * t;
const geoOf = (p, n, c) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; };
const bough = (rows, seedless) => () => {
  const p = [], n = [], c = [], a = new THREE.Color(0x173a24), b = new THREE.Color(0x3f7a45), k = new THREE.Color();
  for (let i = 0; i < rows; i++) { const t = .1 + .9 * i / (rows - 1), y = curve(t), len = (.27 * (1 - .62 * t) + .035);
    for (const s of [-1, 1]) for (const u of [0, 1, 2]) { const d = [.62 + rr(-.1, .1), u === 2 ? .5 : u ? .16 : -.16, s * (u === 2 ? .3 : .82)], l = Math.hypot(...d), w = .013, L = len * rr(.8, 1.12), q = [-d[2] / l * w, 0, d[0] / l * w];
      p.push(t - q[0], y, -q[2], t + q[0], y, q[2], t + d[0] / l * L, y + d[1] / l * L, d[2] / l * L);
      for (let v = 0; v < 3; v++) { n.push(.25 + t * .3, .86, s * .38); k.copy(a).lerp(b, v === 2 ? .55 + .45 * t : .12 + .3 * t); c.push(k.r, k.g, k.b); } } }
  return geoOf(p, n, c);
};
const pad = () => { const g = new THREE.SphereGeometry(1, small ? 7 : 10, small ? 4 : 7).toNonIndexed(), P = g.attributes.position, c = []; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), t = .27 + .74 * (x + 1) / 2, h = Math.sin(x * 9 + 1) * Math.cos(z * 5 + x * 4); P.setXYZ(i, t, curve(t) + .028 + (y > 0 ? y * (.062 + .016 * h) : y * .018), z * .155 * (1.12 - .6 * t) * (1 + .22 * h)); c.push(1, 1, 1); } g.computeVertexNormals(); const N = g.attributes.normal; for (let i = 0; i < N.count; i++) { const v = new THREE.Vector3(N.getX(i), N.getY(i) + .9, N.getZ(i)).normalize(); N.setXYZ(i, v.x, v.y, v.z); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; };
export function fir(x, y0, z, HT, R, { big = false, lights = 1 } = {}) {
  at(x, y0, z, 0, () => {
    cyl(R * .07, HT * .97, 0, 0, 0, 0x4b3626, 'wood', 7, .15); cyl(R * (big ? .74 : .5), HT * .84, 0, HT * .13, 0, 0x14301e, 'needle', 14, .02);
    const T = big ? 19 : 11, base = HT * .11;
    for (let k = 0; k < T; k++) { const t = k / T, y = base + (HT - base) * Math.pow(t, .94), n = Math.max(5, Math.round((big ? 21 : 13) * (1 - t) + 3));
      for (const inner of big ? [0, 1] : [0]) for (let i = 0; i < n; i++) {
        const a = (i + (k % 2) * .5 + inner * .5 + rr(-.13, .13)) / n * 6.283, r = R * (Math.pow(1 - t, .88) * (inner ? .74 : 1) * rr(.93, 1.06) + .045), tilt = -.16 + .72 * t * t + (inner ? .14 : 0), Y = y + (inner ? (HT - base) / T * .5 : 0);
        const m = mtx(0, Y, 0, r, r * (.95 + .5 * t), r, 0, -a, tilt); stamp(big ? 'needleB' : 'needleS', bough(big ? (small ? 18 : 30) : 14), 'needle', m); stamp('padB', pad, 'snowpad', m, false);
        const tx = r * (Math.cos(tilt) + .21 * Math.sin(tilt)), ty = Y + r * (Math.sin(tilt) - .21 * Math.cos(tilt)) * (.95 + .5 * t);
        if (big && !inner && i % 2 === k % 2 && k < T - 2) { const s = rr(.045, .066) * (1 - .3 * t); ball(s, Math.cos(a) * tx * .97, ty - .05 - s, Math.sin(a) * tx * .97, pick([RED, RED, GOLD, 0xe8e3d8, 0x8f1a22]), 'metal', 1, 12); cyl(.012, .025, Math.cos(a) * tx * .97, ty - .058, Math.sin(a) * tx * .97, GOLD, 'metal', 6); }
        if (lights && (!inner || i % 2)) bulb(Math.cos(a) * tx * (inner ? .98 : .8), ty + r * .06, Math.sin(a) * tx * (inner ? .98 : .8), rnd() < .86 ? pick(WARM) : pick(PARTY), big ? .8 : .6, 1);
      } }
    if (big) { /* gold bead garland winding down */ let L = null; for (let i = 0; i <= 230; i++) { const t = i / 230, y = base + .1 + (HT - base) * .93 * t, r = R * Math.pow(1 - t, .88) * .95 + .05, a = t * 6.283 * 7.5, q = [Math.cos(a) * r, y - .05 * Math.sin(i * .8) ** 2, Math.sin(a) * r]; if (L) beam(L, q, .017, GOLD, 'metal'); L = q; } }
    topStar(0, HT + (big ? .27 : .07), 0, big ? .33 : .085); 
  });
}
export function topStar(x, y, z, s) {
  const g = memo('star5', () => { const p = [], o = i => { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .42 : 1; return [Math.cos(a) * r, Math.sin(a) * r, 0]; }; for (let i = 0; i < 10; i++) { const a = o(i), b = o((i + 1) % 10); p.push(...a, ...b, 0, 0, .3, ...b, ...a, 0, 0, -.3); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.computeVertexNormals(); return q; });
  put(g, 'gold', 0xffc95e, mtx(x, y, z, s, s, s, 0, Math.PI / 4)); bulb(x, y, z, 0xffdf9e, 14 * s, 3);
}
export function gift(x, y, z, s, c, r = GOLD, ry = 0) { at(x, y, z, ry, () => { const h = s * .78; box(s, h, s, 0, 0, 0, c, 'paint'); box(s * 1.04, h * .18, s * 1.04, 0, h * .84, 0, c, 'paint'); box(s * 1.06, h * 1.03, s * .15, 0, 0, 0, r, 'paint'); box(s * .15, h * 1.03, s * 1.06, 0, 0, 0, r, 'paint'); for (const q of [-1, 1]) put(memo('loop', () => new THREE.TorusGeometry(1, .28, 6, 12)), 'paint', r, mtx(q * s * .15, h * 1.14, 0, s * .15, s * .11, s * .13, 0, .3 * q, .5 * q)); }); }

/* ---- striped candy cane ---- */
const caneGeo = () => { const p = [], n = [], c = [], pts = []; for (let i = 0; i <= 12; i++) pts.push([0, .46 * i / 12]); for (let i = 1; i <= 12; i++) { const a = Math.PI - i / 12 * 3.5; pts.push([.095 + Math.cos(a) * .095, .46 + Math.sin(a) * .095]); }
  const S = 12, w = new THREE.Color(0xf7f2ea), r = new THREE.Color(0xc2202b), V = (i, j) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l, q = j / S * 6.283, N = [-ty * Math.cos(q), tx * Math.cos(q), Math.sin(q)]; return [[pts[i][0] + N[0] * .03, pts[i][1] + N[1] * .03, N[2] * .03], N]; };
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < S; j++) { const q = [V(i, j), V(i + 1, j), V(i + 1, j + 1), V(i, j + 1)], k = Math.floor((i * 2 + j) / 4) % 3 === 0 ? r : Math.floor((i * 2 + j) / 4) % 3 === 1 ? w : w; for (const e of [0, 2, 1, 0, 3, 2]) { p.push(...q[e][0]); n.push(...q[e][1]); c.push(k.r, k.g, k.b); } } return geoOf(p, n, c); };
export function cane(x, y, z, s = 1, ry = 0) { stamp('cane', caneGeo, 'candy', mtx(x, y, z, s, s, s, 0, ry)); for (const q of [-1, 1]) put(memo('bowL', () => new THREE.SphereGeometry(1, 8, 6)), 'cloth', RED, mtx(x + Math.cos(ry) * q * .05 * s, y + .36 * s, z - Math.sin(ry) * q * .05 * s, .045 * s, .03 * s, .028 * s, 0, ry, q * .4)); blockE(...spot(x, 0, z).filter((_, i) => i !== 1), .1); }

/* ---- painted signs ---- */
const NAMES = ['Crêpes', 'Marrons chauds', 'Chocolat chaud', "Pain d'épices", 'Jouets en bois', 'Boules de Noël', 'Fromages', 'Vin chaud'];
/* paints one board of eight signs. A city can add its own words: signBoard('signXyz', [...8 names]), then pass that name to stall() */
export function signBoard(key, NAMES) { if (M[key]) return; const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); NAMES.forEach((n, i) => { const y = i * 128; g.fillStyle = ['#7c1e22', '#24452f', '#3a2618', '#7c1e22', '#1f3a52', '#24452f', '#6b4a1e', '#5a1730'][i]; g.fillRect(0, y, 1024, 128); g.strokeStyle = '#e4c27a'; g.lineWidth = 7; g.strokeRect(14, y + 12, 996, 104); g.fillStyle = '#f8ead0'; g.font = 'italic 700 78px Georgia, "Times New Roman", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 512, y + 67); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; M[key] = mat({ map: t, vertexColors: true, roughness: .7 }, `gS=.15;gE=diffuseColor.rgb*(uNight*.75);`); }
signBoard('sign', NAMES);
const signGeo = i => memo('sign' + i, () => { const g = new THREE.PlaneGeometry(1, 1), u = g.attributes.uv; for (let k = 0; k < 4; k++) u.setY(k, 1 - (i + 1 - u.getY(k)) / 8); return g; });
const scallop = () => new THREE.CircleGeometry(1, 8, Math.PI, Math.PI);
const STRIPES = [[RED, CREAM], [0x2c5a3c, CREAM], [0xb8862f, CREAM], [0x24476b, CREAM]];

/* goods on the counter, so each stall reads as its own shop */
function goods(type, w, y, z) {
  const X = i => -w / 2 + .1 + i * (w - .2) / 9;
  if (type === 0) { for (const x of [-.36, 0]) { cyl(.13, .035, x, y, z, 0x24262a, 'metal', 18); cyl(.115, .012, x, y + .035, z, 0xe9c27c, 'plain', 18); } for (let i = 0; i < 6; i++) cyl(.085, .012, .34, y + i * .012, z, 0xe3b66c, 'plain', 14); for (let i = 0; i < 3; i++) cyl(.022, .09, .5, y, z - .06 + i * .055, [0x5a2d16, 0xc98a2d, 0xa8262c][i], 'paint', 8); }
  if (type === 1) { cyl(.17, .1, -.3, y, z, 0x2a2624, 'metal', 16, 1.15); for (let i = 0; i < 26; i++) ball(.022, -.3 + rr(-.13, .13), y + .11, z + rr(-.12, .12), pick([0x5a2f18, 0x74401f]), 'paint', .85, 6); for (let i = 0; i < 6; i++) { put(memo('cone8', () => new THREE.ConeGeometry(1, 1, 9)), 'plain', 0xd9c39a, mtx(.05 + i * .095, y + .06, z, .036, .12, .036, Math.PI)); for (let k = 0; k < 4; k++) ball(.018, .05 + i * .095 + rr(-.02, .02), y + .125, z + rr(-.02, .02), 0x64371c, 'paint', 1, 5); } }
  if (type === 2 || type === 7) { for (const x of [-.4, -.14]) { cyl(.095, .2, x, y, z, type === 7 ? 0x8c4a2a : 0xb9bdc2, 'metal', 16); cyl(.1, .02, x, y + .2, z, 0xd7dadd, 'metal', 16); ball(.02, x, y + .235, z, 0x222222, 'paint', 1, 6); } for (let i = 0; i < 9; i++) { const x = .08 + (i % 5) * .095, q = z + (i > 4 ? .07 : -.02); cyl(.024, .055, x, y, q, type === 7 ? 0xb23a2f : 0xf3ede0, 'paint', 10, 1.15); cyl(.022, .004, x, y + .054, q, type === 7 ? 0x5a1022 : 0x4a2614, 'paint', 10); } }
  if (type === 3) { for (let i = 0; i < 9; i++) { ball(.05, X(i) + .04, y + .32, z + .02, 0x9a5a2a, 'plain', 1, 8); box(.05, .008, .012, X(i) + .04, y + .33, z + .066, 0xf6efe2, 'paint'); beam([X(i) + .04, y + .37, z], [X(i) + .04, y + .46, z], .004, RED, 'cloth'); } for (let i = 0; i < 3; i++) { const x = -.38 + i * .38; box(.16, .1, .13, x, y, z, 0xa8683a, 'plain'); frustum(.2, .17, .08, [.02, .02, .084, .084], x, y + .1, z, 0xf4ece0, 'plain'); } }
  if (type === 4) for (let i = 0; i < 9; i++) { const x = X(i), c = pick([RED, 0x24476b, 0x2c5a3c]); cyl(.026, .06, x, y, z, 0x1d2430, 'paint', 8); cyl(.029, .06, x, y + .06, z, c, 'paint', 8); ball(.024, x, y + .142, z, 0xe6b997, 'plain', 1, 8); cyl(.023, .045, x, y + .16, z, 0x15171b, 'paint', 8, 1.1); }
  if (type === 5) for (let i = 0; i < 22; i++) ball(rr(.03, .05), -w / 2 + .1 + (i % 11) * (w - .2) / 10, y + .035 + (i > 10 ? .06 : 0), z + (i > 10 ? -.05 : .04), pick([RED, GOLD, 0xd9dde2, 0x2c5a3c, 0x24476b]), 'metal', 1, 10);
  if (type === 6) for (let i = 0; i < 6; i++) { const x = -.45 + i * .18; cyl(.085, .05, x, y, z, pick([0xe6b54a, 0xeed9a0, 0xd99a3a]), 'plain', 16); if (i % 2) cyl(.07, .045, x, y + .05, z, 0xf0e4c4, 'plain', 16); }
}
export function stall(x, z, ry, type, i = 0, sign = 'sign') {
  at(x, .1, z, ry, () => {
    const w = 1.34, d = .92, h = .98, W = [0x8a5a34, 0x7a4d2c, 0x94643b][i % 3], [c1, c2] = STRIPES[i % 4];
    box(w + .1, .05, d + .1, 0, 0, 0, 0x5b3d26, 'wood'); box(w, h, .05, 0, .04, -d / 2 + .02, W, 'wood'); for (const s of [-1, 1]) { box(.05, h, d, s * (w / 2 - .02), .04, 0, W, 'wood'); box(.075, h + .02, .075, s * (w / 2 - .01), .04, d / 2, 0x5b3d26, 'wood'); }
    for (let k = 0; k < 9; k++) box(w / 9 - .012, .33, .035, -w / 2 + (k + .5) * w / 9, .05, d / 2 - .01, W, 'wood'); box(w + .08, .035, .28, 0, .38, d / 2 - .04, 0xb98552, 'wood');
    box(w - .12, .44, .02, 0, .46, -d / 2 + .06, 0xffc67a, 'glow'); for (const yy of [.56, .74]) { box(w - .14, .015, .1, 0, yy, -d / 2 + .11, 0x5b3d26, 'wood'); for (let k = 0; k < 11; k++) box(.05, rr(.05, .11), .05, -w / 2 + .15 + k * .105, yy + .015, -d / 2 + .11, pick([RED, GOLD, CREAM, 0x2c5a3c, 0x6b4a32]), 'paint'); }
    goods(type, w, .416, d / 2 - .03);
    /* pitched shingle roof with carved edge */
    const rh = .44, rd = d + .34; frustum(w + .26, rd, rh, [0, 0, rd / 2 - .012, rd / 2 - .012], 0, h + .02, 0, 0x5d4230, 'slate'); box(w + .3, .035, .05, 0, h + .02 + rh - .01, 0, 0x4a3323, 'wood'); for (let k = 0; k < 13; k++) put(memo('scallop', scallop), 'wood', 0xe8d9ba, mtx(-w / 2 - .06 + (k + .5) * (w + .12) / 13, h + .045, rd / 2 + .004, .053, .06, 1));
    /* striped awning */
    const n = 11, aw = (w + .1) / n, len = .42; for (let k = 0; k < n; k++) { const cx = -w / 2 - .05 + (k + .5) * aw, c = k % 2 ? c2 : c1; put(memo('box'), 'awning', c, mtx(cx, h - .1, d / 2 + .19, aw, .012, len, .38)); put(memo('scallop'), 'awning', c, mtx(cx, h - .176, d / 2 + .388, aw / 2, .065, 1)); }
    /* sign, lanterns, fairy lights, wreath */
    box(.96, .17, .03, 0, h + .13, rd / 2 - .06, 0x3a2618, 'wood'); put(signGeo(type), sign, 0xffffff, mtx(0, h + .215, rd / 2 - .043, .93, .145, 1));
    string([-w / 2 - .1, h + .05, rd / 2 + .03], [w / 2 + .1, h + .05, rd / 2 + .03], .025, 13, i % 2 ? PARTY : WARM, .75); for (const s of [-1, 1]) { string([s * (w / 2 + .13), h + .05, rd / 2], [s * (w / 2 + .13), h + rh, 0], 0, 5, WARM, .6); cyl(.032, .07, s * .5, h - .28, d / 2 + .12, 0xffd08a, 'glow', 6); cyl(.045, .03, s * .5, h - .21, d / 2 + .12, BLACK, 'metal', 6, .3); bulb(s * .5, h - .245, d / 2 + .12, 0xffc36b, 1.5, 3); }
    lamp(0, .75, '255,172,86', 2.1, 1);
    if ([0, 1, 2, 7].includes(type)) STEAM.push(spot(-.25, .62, d / 2));
    const f = Math.atan2(Math.cos(ry), Math.sin(ry)), who = (a, b, e) => { const p = spot(a, 0, b); STAFF.push({ x: p[0], z: p[2], ...e }); };
    who(.12, -.05, { a: f, y: .15, c: [pick([0x8c2a2c, 0x2c4a3a, 0x3a3f52]), 0x23262c, , , CREAM], kind: 1, vendor: 1 }); const q = [1, 2, 2, 3][i % 4]; for (let k = 0; k < q; k++) who(-.3 + k * .34 + rr(-.06, .06), d / 2 + .44 + (k % 2) * .14, { a: f + Math.PI + rr(-.35, .35) });
  });
  blockR(x, z, ry ? 1.5 : 1.6, ry ? 1.6 : 1.5);
}
/* ---- small street carts under a striped parasol ---- */
export function cart(x, z, ry, type, i = 0) {
  at(x, .1, z, ry, () => { const [c1, c2] = STRIPES[i % 4]; box(.78, .28, .4, 0, .15, 0, c1, 'paint'); box(.8, .03, .42, 0, .3, 0, GOLD, 'metal'); box(.86, .03, .46, 0, .42, 0, 0xb98552, 'wood'); box(.78, .1, .4, 0, .33, 0, c2, 'paint'); put(signGeo(type), 'sign', 0xffffff, mtx(0, .24, .206, .68, .12, 1));
    for (const s of [-1, 1]) { put(memo('wheel', () => { const l = [[new THREE.TorusGeometry(.14, .014, 6, 20), 0x3a2618, null]]; for (let k = 0; k < 5; k++) l.push([new THREE.BoxGeometry(.27, .012, .012), 0x3a2618, mtx(0, 0, 0, 1, 1, 1, 0, 0, k * .628)]); return merged(l); }), 'wood', 0, mtx(s * .22, .15, .23)); put(memo('wheel'), 'wood', 0, mtx(s * .22, .15, -.23)); }
    beam([.41, .4, 0], [.62, .46, 0], .02, 0x3a2618, 'wood'); goodsSmall(type); cyl(.012, .95, -.3, .44, -.1, 0xe9e2d2, 'metal', 6); for (let k = 0; k < 12; k++) put(memo('para', () => new THREE.CylinderGeometry(.02, .56, .2, 2, 1, true, 0, Math.PI / 6)), 'awning', k % 2 ? c1 : c2, mtx(-.1, 1.42, 0, 1, 1, 1, 0, k * Math.PI / 6)); ball(.025, -.1, 1.54, 0, GOLD, 'metal');
    for (let k = 0; k < 12; k++) bulb(-.1 + Math.cos(k * .5236) * .56, 1.31, Math.sin(k * .5236) * .56, WARM[k % 3], .65); lamp(0, .2, '255,172,86', 1.7, .95); STEAM.push(spot(0, .55, 0));
    const f = Math.atan2(Math.cos(ry), Math.sin(ry)), who = (a, b, e) => { const p = spot(a, 0, b); STAFF.push({ x: p[0], z: p[2], ...e }); }; who(0, -.36, { a: f, c: [0x3a3f52, 0x23262c, , , CREAM], kind: 1, vendor: 1 }); who(-.12, .46, { a: f + Math.PI }); who(.16, .5, { a: f + Math.PI + .3, s: .66 }); });
  blockR(x, z, 1.1, 1.1);
}
function goodsSmall(type) { at(0, .035, .02, 0, () => { if (type === 1) { cyl(.14, .07, .12, .415, 0, 0x2a2624, 'metal', 14, 1.1); for (let i = 0; i < 18; i++) ball(.02, .12 + rr(-.1, .1), .49, rr(-.1, .1), 0x64371c, 'paint', .9, 6); cyl(.09, .02, .12, .39, 0, 0xff6a1a, 'glow', 12); } else if (type === 0) { cyl(.13, .03, .12, .415, 0, 0x24262a, 'metal', 16); cyl(.11, .012, .12, .445, 0, 0xe9c27c, 'plain', 16); } else { cyl(.085, .18, .1, .415, 0, 0xb9bdc2, 'metal', 14); for (let i = 0; i < 4; i++) cyl(.022, .05, .25 + (i % 2) * .07, .415, -.05 + (i > 1) * .09, 0xf3ede0, 'paint', 9, 1.15); } }); }
export function balloons(x, z) { for (let i = 0; i < 13; i++) { const a = i * 2.4, r = .045 * Math.sqrt(i) + .03, p = [x + Math.cos(a) * r * 2, 1.02 + (i % 4) * .085 + .1 * (1 - r * 4), z + Math.sin(a) * r * 2]; beam([x + .06, .36, z + .05], p, .003, 0xdddddd, 'dark'); ball(.075, ...p, pick([0xc8303a, 0xe3b13f, 0xe9e2d6, 0x2f6f9c, 0x3f8a5a, 0xc96f8a]), 'balloon', 1.18, 14); } STAFF.push({ x, z, a: .8, c: [0x7a1f24, 0x23262c, , , GOLD], kind: 1 }, { x: x - .1, z: z + .45, a: -1.4, s: .64 }, { x: x + .4, z: z + .25, a: 2.8, s: .6 }); }

/* ---- snowman ---- */
export function snowman(x, y, z, s, ry) { at(x, y, z, ry, () => { const W = 0xffffff; ball(.2 * s, 0, .16 * s, 0, W, 'snow', .88, 18); ball(.145 * s, 0, .4 * s, 0, W, 'snow', .92, 18); ball(.1 * s, 0, .6 * s, 0, W, 'snow', .97, 16); put(memo('nose', () => new THREE.ConeGeometry(1, 1, 8)), 'plain', 0xe07a28, mtx(0, .6 * s, .135 * s, .017 * s, .095 * s, .017 * s, Math.PI / 2)); for (const q of [-1, 1]) { ball(.013 * s, q * .036 * s, .633 * s, .088 * s, 0x111111, 'paint', 1, 6); beam([q * .12 * s, .44 * s, 0], [q * .33 * s, .56 * s, .04 * s], .014 * s, 0x4b3626, 'wood'); beam([q * .27 * s, .525 * s, .03 * s], [q * .31 * s, .62 * s, .02 * s], .009 * s, 0x4b3626, 'wood'); } for (let i = 0; i < 5; i++) ball(.008 * s, (i - 2) * .019 * s, (.57 + Math.abs(i - 2) * .006) * s, .097 * s, 0x111111, 'paint', 1, 5); for (let i = 0; i < 3; i++) ball(.014 * s, 0, (.33 + i * .07) * s, (.142 - Math.abs(i - 1) * .006) * s, 0x111111, 'paint', 1, 6); put(memo('ring', () => new THREE.TorusGeometry(1, .28, 8, 18)), 'cloth', RED, mtx(0, .51 * s, 0, .088 * s, .088 * s, .09 * s, Math.PI / 2)); box(.045 * s, .16 * s, .02 * s, .055 * s, .36 * s, .13 * s, RED, 'cloth', .2); cyl(.12 * s, .014 * s, 0, .685 * s, 0, 0x16181c, 'cloth', 16); cyl(.074 * s, .12 * s, 0, .695 * s, 0, 0x16181c, 'cloth', 14, 1.08); cyl(.078 * s, .025 * s, 0, .7 * s, 0, RED, 'cloth', 14); }); }
export const sledGeo = () => { const w = 0x9a6a3c, r = 0xb01f28; const l = [[new THREE.BoxGeometry(.34, .012, .035), w, mtx(0, .075, -.05)], [new THREE.BoxGeometry(.34, .012, .035), w, mtx(0, .075, 0)], [new THREE.BoxGeometry(.34, .012, .035), w, mtx(0, .075, .05)]]; for (const s of [-1, 1]) l.push([new THREE.BoxGeometry(.4, .012, .014), r, mtx(.01, .012, s * .07)], [new THREE.TorusGeometry(.04, .007, 5, 8, 2.6), r, mtx(.2, .05, s * .07, 1, 1, 1, 0, 0, -1.5)], [new THREE.BoxGeometry(.012, .06, .012), w, mtx(-.1, .045, s * .07)], [new THREE.BoxGeometry(.012, .06, .012), w, mtx(.1, .045, s * .07)]);
  /* child sitting on it */ return joined([merged(l), figure('sit', [0x2f6f9c, 0x2a3347, 0xe6b997, 0x3a2416, 0xc8303a], 1, 0, .022).applyMatrix4(mtx(-.07, .088, 0, .30, .30, .30))]); };

/* ---- figures drawn in fairy lights ---- */
const trace = (pts, n, s = .62) => { for (let i = 0; i < pts.length - 1; i++) { beam(pts[i], pts[i + 1], .014, 0xf1ead8, 'candy'); const l = Math.hypot(...pts[i].map((v, k) => v - pts[i + 1][k])); string(pts[i], pts[i + 1], 0, Math.max(1, Math.round(l * n)), [0xffe2b0, 0xffd28a], s); } };
export function deer(x, y, z, ry, s = 1, graze = 0) { at(x, y, z, ry, () => { const P = (a, b, c = 0) => [a * s, b * s, c * s], hx = graze ? .42 : .34, hy = graze ? .2 : .72; for (const q of [-.06, .06]) { trace([P(-.24, .42, q), P(-.28, .2, q), P(-.25, 0, q)], 17); trace([P(.17, .4, q), P(.19, .2, q), P(.17, 0, q)], 17); trace([P(-.26, .46, q), P(0, .43, q), P(.18, .47, q)], 17); } trace([P(-.28, .52), P(-.33, .44)], 17); trace([P(-.28, .52), P(0, .5), P(.2, .53), P(hx - .04, hy - .02), P(hx + .1, hy - .05), P(hx, hy - .1), P(.22, .42)], 17); if (!graze) for (const q of [-1, 1]) { trace([P(hx - .03, hy), P(hx - .08, hy + .16, q * .09), P(hx - .02, hy + .28, q * .13)], 17, .5); trace([P(hx - .08, hy + .16, q * .09), P(hx - .17, hy + .22, q * .12)], 17, .5); } lamp(0, 0, '255,205,140', 1.1, .55); }); }
export function lightArch(x, y, z, ry, w = .62, h = 1.12) { at(x, y, z, ry, () => { const p = [[-w, 0, 0], [-w, h - w, 0]]; for (let i = 1; i < 12; i++) { const a = Math.PI * (1 - i / 12); p.push([Math.cos(a) * w, h - w + Math.sin(a) * w, 0]); } p.push([w, h - w, 0], [w, 0, 0]); for (let i = 0; i < p.length - 1; i++) { beam(p[i], p[i + 1], .034, 0xe6dcc6, 'metal'); } trace(p, 20, .75); topStar(0, h + .07, 0, .07); }); }
