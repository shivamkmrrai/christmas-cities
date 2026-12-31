/* NEW YORK: one city plug-in, Times Square. Everything the engine needs is in the object at the bottom.
   Ground and avenues, the red steps, the slim screen tower, theatre row, the podium with the dark tower, the skyline behind, traffic, people, Christmas. */
import * as THREE from 'three';
import { person } from '../engine/people.js';
import { STAFF, STEAM, signBoard, stall, cart, fir, gift, cane, deer, lightArch, snowman } from '../engine/noel.js';
import { FLOOR, M, mat, flat, rnd, rr, pick, reseed, district, at, mtx, put, stamp, memo, thin, box, cyl, ball, lathe, beam, frustum, merged, bulb, string, lamp, WARM, PARTY, blockR, blockE, rounded, plate, offset, band, screen, sheet, screenBoard, curtain, shining, FILMS as F } from '../engine/kit.js';
import { filmStrip } from '../engine/stars.js';
import { swoosh, bottle, drink, monogram, nike, bomnal, lemon, greeting, vuitton, shopName } from '../engine/adverts.js';

screenBoard('screen', [[1, swoosh], [2, bottle], [3, drink], [6, monogram], [8, nike], [10, bomnal], [12, lemon], [14, greeting('안녕!', '800 260px "Apple SD Gothic Neo"')], [16, vuitton], [18, shopName('モモ書店', 'MOMO BOOKS')]], filmStrip('cat'));
shining('road', .5); shining('pave', .5); /* wet streets mirror the coloured light */
M.towerGlow = curtain([.40, 7.6, .85]); /* the dark tower mirrors the screens below it */

const BLACK = 0x1d2022, STEEL = 0x8d9499, DARK = 0x24272c, LIMESTONE = 0xbfa988, CREAM = 0xd8cbb2, TAN = 0xa58c6c, REDBR = 0x7d3b2b, BROWNBR = 0x6b4636, GREY = 0x9a9a96, PINKGR = 0xb58a7c, HOLLY = 0x2b5a35, BERRY = 0xb3202a, GILT = 0xd6a53e, GRANITE = 0x8b8a86;
const bx = (w, h, d, x, y, z, c) => [thin(), c, mtx(x, y + h / 2, z, w, h, d)];
const pane = () => memo('ny-pane', () => new THREE.PlaneGeometry(1, 1));
const quarter = (k, fn) => at(0, 0, 0, k * Math.PI / 2, fn);

/* ---------- the map: every kerb and lane is worked out from these ---------- */
/* middle of the avenue that slants across the slab */
const ax = z => .69 + .185 * (z - 6) - .095 * Math.sqrt((z - 6) ** 2 + 4);
const AW = 2.15, CX0 = 3.95, CX1 = 8.3, BZ0 = .5, BZ1 = 5.45, SZ = 17.85, DZ0 = 2.1, DZ1 = 4.85, EZ0 = -16.3, EZ1 = -13.4;
const along = (z0, z1, off, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const z = z0 + (z1 - z0) * i / n; return [ax(z) + off, z]; });
/* the six pavements. k draws them a little smaller, for the paving inside its kerb stones */
const PAVES = k => [
  rounded([[-22, 22], ...along(22, DZ1 + 1.2, -AW - k), [ax(DZ1) - AW - k, DZ1 + k, .9], [-22, DZ1 + k]], 1),
  rounded([[-22, DZ0 - k], [ax(DZ0) - AW - k, DZ0 - k, .9], ...along(DZ0 - 1.2, -22, -AW - k), [-22, -22]], 1),
  rounded([...along(-22, -.4, AW + k), [ax(1.25) + AW + k, 1.25 - k, .75], [CX0 - k, 1.25 - k, .9], [CX0 - k, -22]], 1),
  rounded([[CX1 + k, EZ1 + k, .8], [22, EZ1 + k], [22, BZ0 - k], [CX1 + k, BZ0 - k, 1.2]], 1),
  rounded([[CX1 + k, -22], [22, -22], [22, EZ0 - k], [CX1 + k, EZ0 - k, .8]], 1),
  rounded([[3.05 + k, BZ1 + k, 1.7], [22, BZ1 + k], [22, SZ - k], [ax(SZ) + AW + k, SZ - k, 1.3], ...along(16, 10, AW + k, 6)], 1)];
const inside = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if (b > z !== e > z && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };
const WALK = PAVES(.22);

/* the red steps: tall end, low end, both sides */
const TK = { x0: 5.2, x1: 11.6, z0: 8.7, z1: 13.7, h: 2.4, n: 21 };
const stairY = x => .1 + TK.h * Math.max(0, Math.min(1, (TK.x1 - x) / (TK.x1 - TK.x0 - .5)));

/* ---------- painted signs: one sheet, one material that shares its shader with the market signs ---------- */
const WORDS = {
  tkts: [0, 0, 1024, 400, g => { g.fillStyle = '#cfcac0'; g.fillRect(0, 0, 1024, 400); g.fillStyle = '#a80610'; g.font = '800 330px "Helvetica Neue", Arial'; g.letterSpacing = '6px'; g.fillText('TKTS', 512, 212, 960); g.letterSpacing = '0px'; }],
  star: [1024, 0, 1024, 200, ['#2a0d10', '#ffd98a', '800 128px "Avenir Next Condensed", "Helvetica Neue"', 'THE STARLIGHT', 12]], revue: [1024, 200, 1024, 200, ['#f7efe0', '#7c1420', '800 116px "Avenir Next Condensed"', 'WINTER REVUE  TONIGHT', 4]],
  bway: [0, 400, 512, 128, ['#0d6b45', '#fff', '600 84px "Helvetica Neue"', 'BROADWAY', 4]], av7: [512, 400, 512, 128, ['#0d6b45', '#fff', '600 84px "Helvetica Neue"', '7 AV', 4]],
  coffee: [1024, 400, 1024, 128, ['#0c6f86', '#e8fdff', '700 84px "Avenir Next"', 'COFFEE  커피', 8]], bagels: [0, 528, 1024, 128, ['#8c1220', '#ffe9c8', '800 88px "Avenir Next"', 'BAGELS & SOUP', 8]],
  noodle: [1024, 528, 1024, 128, ['#d81e66', '#fff', '800 88px "Apple SD Gothic Neo"', '국수집  NOODLES', 8]], gifts: [0, 656, 1024, 128, ['#0b7fa6', '#eaffff', '800 88px "Avenir Next"', 'CITY GIFTS', 14]],
  pizza: [1024, 656, 1024, 128, ['#a3201c', '#ffe08a', '800 88px "Avenir Next"', 'PIZZA BY THE SLICE', 4]], music: [0, 784, 1024, 128, ['#1c1d52', '#b9c8ff', '800 84px "Hiragino Sans"', '音楽の店  RECORDS', 4]],
  diner: [1024, 784, 1024, 240, ['#c01a1e', '#fff', '800 170px "Avenir Next Condensed"', 'RED DINER', 14]], news: [0, 912, 512, 128, ['#17412f', '#f5ecd2', '700 84px "Avenir Next"', 'NEWS', 14]], bus: [512, 912, 512, 128, ['#1b4fa0', '#fff', '700 84px "Avenir Next"', 'BUS', 14]],
  books: [0, 1040, 1024, 128, ['#28333c', '#ffd9a0', '700 84px "Avenir Next"', 'OLD BOOKS', 10]], shoes: [1024, 1040, 1024, 128, ['#1f1f24', '#ffffff', '700 84px "Avenir Next"', 'HATS & GLOVES', 8]],
  p0: [0, 1180, 420, 640, 0], p1: [420, 1180, 420, 640, 1], p2: [840, 1180, 420, 640, 2], p3: [1260, 1180, 420, 640, 3], deli: [1024, 1830, 1024, 128, ['#2d5d2f', '#fff6dc', '800 88px "Avenir Next"', 'CORNER DELI', 8]], hotel: [0, 1830, 1024, 128, ['#33231a', '#ffcf86', '700 88px "Avenir Next"', 'HOTEL MAPLE', 14]]
};
{ const c = document.createElement('canvas'); c.width = c.height = 2048; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle';
  /* four theatre posters: moon over a lake, dancer, snowy street, singing bird */
  const poster = [g => { g.fillStyle = '#16244f'; g.fillRect(0, 0, 420, 640); g.fillStyle = '#ffe9ae'; g.beginPath(); g.arc(270, 170, 78, 0, 7); g.fill(); g.fillStyle = '#28457f'; g.beginPath(); g.moveTo(0, 420); g.lineTo(130, 260); g.lineTo(230, 400); g.lineTo(320, 310); g.lineTo(420, 420); g.fill(); g.fillStyle = '#4b78b8'; g.fillRect(0, 418, 420, 110); g.fillStyle = '#ffe9ae'; for (let i = 0; i < 5; i++) g.fillRect(232 - i * 5, 432 + i * 18, 76 + i * 10, 5); g.font = '700 64px Didot'; g.fillText('Moonlake', 210, 586, 380); },
    g => { g.fillStyle = '#c21f3a'; g.fillRect(0, 0, 420, 640); g.fillStyle = '#ffd7a8'; g.beginPath(); g.arc(216, 150, 30, 0, 7); g.fill(); g.strokeStyle = '#ffd7a8'; g.lineCap = 'round'; g.lineWidth = 17; g.beginPath(); g.moveTo(216, 185); g.lineTo(210, 290); g.moveTo(214, 205); g.lineTo(120, 130); g.moveTo(214, 205); g.lineTo(312, 150); g.moveTo(206, 330); g.lineTo(196, 480); g.moveTo(216, 330); g.lineTo(330, 410); g.stroke(); g.fillStyle = '#fff3e2'; g.beginPath(); g.moveTo(212, 250); g.quadraticCurveTo(330, 330, 320, 372); g.quadraticCurveTo(210, 340, 100, 372); g.quadraticCurveTo(94, 330, 212, 250); g.fill(); g.font = '700 64px Didot'; g.fillText('First Snow', 210, 576, 380); },
    g => { g.fillStyle = '#e9b44c'; g.fillRect(0, 0, 420, 640); for (let i = 0; i < 6; i++) { g.fillStyle = ['#23424a', '#2f5a5f', '#1b343c'][i % 3]; g.fillRect(i * 72, 250 - (i * 53) % 130, 66, 400); g.fillStyle = '#ffe6a3'; for (let k = 0; k < 10; k++) if ((i * 3 + k * 5) % 4) g.fillRect(i * 72 + 12 + (k % 2) * 26, 280 + Math.floor(k / 2) * 40 - (i * 53) % 90, 16, 22); } g.fillStyle = '#fff7ea'; g.fillRect(0, 510, 420, 130); g.fillStyle = '#7a1b22'; g.font = '800 58px "Avenir Next Condensed"'; g.fillText('CITY OF BELLS', 210, 580, 380); },
    g => { g.fillStyle = '#1f6f63'; g.fillRect(0, 0, 420, 640); g.fillStyle = '#ffd166'; g.beginPath(); g.ellipse(210, 270, 108, 88, -.3, 0, 7); g.fill(); g.beginPath(); g.arc(290, 190, 56, 0, 7); g.fill(); g.fillStyle = '#ef6f4c'; g.beginPath(); g.moveTo(340, 176); g.lineTo(398, 190); g.lineTo(340, 206); g.fill(); g.fillStyle = '#1b2b2a'; g.beginPath(); g.arc(304, 178, 8, 0, 7); g.fill(); g.fillStyle = '#e39a2b'; g.beginPath(); g.ellipse(180, 280, 62, 38, .5, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '700 64px Didot'; g.fillText('Wrensong', 210, 560, 380); }];
  for (const k in WORDS) { const [x, y, w, h, p] = WORDS[k]; g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, w, h); g.clip(); if (typeof p === 'function') p(g); else if (typeof p === 'number') poster[p](g); else { g.fillStyle = p[0]; g.fillRect(0, 0, w, h); g.fillStyle = p[1]; g.font = p[2]; g.letterSpacing = p[4] + 'px'; g.fillText(p[3], w / 2, h / 2 + 4, w - 40); g.letterSpacing = '0px'; } g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; M.signCity = mat({ map: t, vertexColors: true, roughness: .7 }, `gS=.15;gE=diffuseColor.rgb*(uNight*.75);`); }
const signGeo = k => memo('ny-sign-' + k, () => { const [x, y, w, h] = WORDS[k], g = new THREE.PlaneGeometry(1, 1), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, (x + 3 + u.getX(i) * (w - 6)) / 2048, 1 - (y + 3 + (1 - u.getY(i)) * (h - 6)) / 2048); return g; });
/* a sign w x h with its centre at x, y, facing +z */
const sign = (k, x, y, z, w, h) => put(signGeo(k), 'signCity', 0xffffff, mtx(x, y, z, w, h, 1), 0);

/* ---------- windows ---------- */
/* sash window in a stone frame: sill, lintel, side frames, meeting rail. f = far version for sides hardly ever seen */
const winG = (T, P, f) => () => merged(f ? [bx(1.3, .11, .1, 0, 1, .02, T), bx(1.3, .09, .12, 0, -.09, .02, T), bx(1, .05, .03, 0, .5, .012, P)]
  : [bx(1.36, .13, .1, 0, 1, .025, T), bx(1.4, .1, .13, 0, -.1, .03, T), bx(.1, 1, .05, -.5, 0, .012, P), bx(.1, 1, .05, .5, 0, .012, P), bx(1, .06, .05, 0, .5, .012, P), bx(1, .05, .04, 0, .95, .01, P), bx(.05, .5, .03, 0, .5, .008, P)]);
const glass = (x, y, z, w, h) => stamp('glass', pane, 'glass', mtx(x, y + h / 2, z, w, h, 1), false);
const win = (x, y, z, w, h, near, T = CREAM, P = 0x4a4e50) => { stamp(`win${near ? 'N' : 'F'}${T}-${P}`, winG(T, P, !near), 'dark', mtx(x, y, z, w, h, 1), false); glass(x, y, z + .006, w, h); };

/* a flat roof: parapet, gravel, stair house, air units, pipes and ducts */
function roof(w, d, y, c, o = {}) {
  const { par = .22, boxes = 2, house: ho = 1, gravel = 0x8d8a84 } = o; box(w - .1, .03, d - .1, 0, y, 0, gravel, 'plain');
  for (const s of [-1, 1]) { box(w, par, .1, 0, y, s * (d / 2 - .05), c, 'plain'); box(.1, par, d - .2, s * (w / 2 - .05), y, 0, c, 'plain'); box(w + .06, .04, .16, 0, y + par, s * (d / 2 - .05), CREAM, 'plain'); box(.16, .04, d - .22, s * (w / 2 - .05), y + par, 0, CREAM, 'plain'); }
  const m = Math.min(w, d); if (ho) { const hx = -w * .16, hz = -d * .14, W = m * .42, D = m * .34, H = .5 + m * .07; box(W, H, D, hx, y, hz, c, 'plain'); box(W + .08, .05, D + .08, hx, y + H, hz, 0x6f7275, 'plain'); box(.17, .34, .02, hx + W * .2, y + .03, hz + D / 2 + .005, 0x3a3f45, 'paint'); box(W * .4, H * .5, D * .5, hx, y + H + .05, hz, GREY, 'plain'); cyl(.03, .3, hx - W * .3, y + H + .05, hz, STEEL, 'metal', 8); }
  for (let i = 0; i < boxes; i++) { const X = w * (.24 - (i % 3) * .24), Z = d * (.26 - Math.floor(i / 3) * .3); box(.42, .24, .34, X, y + .05, Z, 0x9aa0a4, 'metal'); cyl(.12, .03, X, y + .29, Z, 0x3b4044, 'metal', 14); cyl(.10, .035, X, y + .29, Z, 0x767c80, 'metal', 6); for (const s of [-1, 1]) box(.44, .05, .04, X, y, Z + s * .13, 0x55595c, 'metal'); }
  if (m > 2.4) { beam([w * .3, y + .12, -d * .36], [-w * .05, y + .12, -d * .36], .1, 0xa9aeb1, 'metal'); beam([w * .3, y + .12, -d * .36], [w * .3, y + .12, d * .05], .1, 0xa9aeb1, 'metal'); for (let i = 0; i < 3; i++) cyl(.025, .2 + i * .05, -w * .34 + i * .16, y, d * .36, STEEL, 'metal', 7); }
}
/* moulded top edge with little blocks under it */
function cornice(w, d, y, c, s = 1, near = [1, 1, 1, 1]) {
  box(w + .1 * s, .09 * s, d + .1 * s, 0, y - .2 * s, 0, c, 'plain'); box(w + .22 * s, .06 * s, d + .22 * s, 0, y - .05 * s, 0, c, 'plain'); box(w + .32 * s, .05 * s, d + .32 * s, 0, y + .01 * s, 0, c, 'plain');
  for (let k = 0; k < 2; k++) if (near[k]) quarter(k, () => { const L = k ? d : w, Z = (k ? w : d) / 2, n = Math.round(L / (.17 * s)); for (let i = 0; i < n; i++) stamp('dent' + c, () => merged([bx(1, 1, 1, 0, 0, 0, c)]), 'dark', mtx(-L / 2 + (i + .5) * L / n, y - .12 * s, Z + .05 * s, .07 * s, .08 * s, .11 * s), false); });
}
/* ground floor shops along one wall of length L, facing +z: glass, piers, sign band, awnings */
function shops(L, Z, h, { bay = 1.05, pier = 0x5c5650, names = [], awn = .4, tint = '255,196,130', door = 1, hue = [0x7a1f22, 0x1f3d33, 0x20303f] } = {}) {
  const n = Math.max(1, Math.round(L / bay)), g = L / n; box(L, .1, .1, 0, 0, Z + .02, 0x54524e); box(L, .07, .14, 0, h - .07, Z + .04, pier, 'plain');
  for (let i = 0; i <= n; i++) box(.13, h - .1, .1, -L / 2 + Math.min(Math.max(i * g, .065), L - .065), .1, Z + .03, pier, 'plain');
  for (let i = 0; i < n; i++) { const X = -L / 2 + (i + .5) * g, w = g - .15, c = hue[i % hue.length], gh = h - .5; stamp('shop', pane, 'shop', mtx(X, .16 + gh / 2, Z + .03, w, gh, 1), false); box(w, .1, .06, X, .1, Z + .03, c, 'paint'); if (door && i % 3 === 1) { box(.02, gh, .03, X - .15, .16, Z + .035, 0x2a2d30, 'metal'); box(.02, gh, .03, X + .15, .16, Z + .035, 0x2a2d30, 'metal'); } else box(.02, gh, .03, X, .16, Z + .035, 0x2a2d30, 'metal'); box(w, .02, .03, X, .16 + gh * .72, Z + .035, 0x2a2d30, 'metal');
    const nm = names[i % Math.max(1, names.length)]; if (nm) { box(w, .24, .07, X, h - .34, Z + .03, DARK, 'dark'); sign(nm, X, h - .22, Z + .07, Math.min(w - .04, 1.6), .2); } else box(w, .2, .05, X, h - .32, Z + .03, c, 'paint');
    if (rnd() < awn) { put(memo('box'), 'awning', c, mtx(X, h - .42, Z + .24, w, .014, .44, .45)); box(w, .06, .01, X, h - .57, Z + .43, c, 'awning'); } if (i % 2 === 0) lamp(X, Z + .5, tint, 1.6, .62); }
}
/* windows and piers over one wall, from height y0 to y1 */
function wall(L, Z, y0, y1, near, { bay = .5, fl = .64, ww = .26, wh = .4, T = CREAM, P, piers = 0, pierC, belts = 0, skip } = {}) {
  const n = Math.max(1, Math.round(L / bay)), g = L / n, m = Math.max(1, Math.floor((y1 - y0 - .08) / fl)), f = (y1 - y0) / m; for (let k = 0; k < m; k++) { const y = y0 + k * f + (f - wh) / 2; for (let i = 0; i < n; i++) if (!skip || !skip(i, k, n, m)) win(-L / 2 + (i + .5) * g, y, Z, ww, wh, near, T, P); if (belts && k % belts === 0) box(L + .02, .05, .05, 0, y0 + k * f - .02, Z + .01, T, 'plain'); }
  if (piers) for (let i = 0; i <= n; i++) { if (!near && i % 2) continue; box(.09, y1 - y0, .07, -L / 2 + Math.min(Math.max(i * g, .045), L - .045), y0, Z + .015, pierC || T, 'plain'); }
}
/* a masonry building at x, z: ground floor h0, then floors of windows, cornice and roof. shop = list of sides with shops */
function masonry(x, z, w, d, H, o = {}) {
  const { c = BROWNBR, m = 'brick', T = CREAM, h0 = 1.15, shop = [], sides = [1, 1, 1, 1], names, top = 1, cs = 1 } = o; blockR(x, z, w, d);
  at(x, 0, z, 0, () => { box(w, H, d, 0, 0, 0, c, m); box(w + .06, .08, d + .06, 0, h0, 0, T, 'plain');
    for (let s = 0; s < 4; s++) if (sides[s]) quarter(s, () => { const L = s % 2 ? d : w, Z = (s % 2 ? w : d) / 2; wall(L - .16, Z, h0 + .12, H - .26 * cs, s < 2, { T, ...o }); if (shop.includes(s)) shops(L, Z, h0, { names, ...o.shops }); });
    if (top) { cornice(w, d, H, o.corn || T, cs); roof(w, d, H + .06 * cs, c, o.roof); } });
}

/* ---------- ground: roadway, pavements with granite kerbs, crossings, lane lines ---------- */
const PAINT = 0xd8d6cf, YELLOW = 0xd7a51e;
const stripe = (x, z, w, l, a = 0, c = PAINT) => box(w, .012, l, x, .004, z, c, 'roadShine', a);
/* zebra from a to b across a road; r = length of the bars */
const zebra = (a, b, r = 1.05) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(l / .34), an = Math.atan2(b[0] - a[0], b[1] - a[1]); for (let i = 0; i < n; i++) { const t = (i + .5) / n; stripe(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, r, .17, an); } };
function ground() {
  box(44, .02, 44, 0, -.02, 0, 0x55575b, 'roadShine');
  for (const P of PAVES(0)) plate(P, -.02, .085, 0x8f8f8c, 'stone'); for (const P of PAVES(.14)) plate(P, .05, .1, 0xa9a49a, 'paveShine');
  /* a paler, finer floor for the square, in two tones */
  plate(rounded([[4.3, 6.6, 1], [21.2, 6.6], [21.2, 17], [4.9, 17, 1]], 1), .08, .106, 0xb9b3a8, 'paveShine');
  for (let x = 13; x < 21; x += 2) box(.12, .012, 10.3, x, .1, 11.8, 0x8d877d, 'plain'); for (let z = 8.2; z < 17; z += 2.1) box(9.4, .012, .12, 16.4, .1, z, 0x8d877d, 'plain');
  /* the slanting avenue: three lanes, one way towards the front */
  for (let z = -21.5; z < 21; z += 1.15) { if (z > 1.4 && z < 9.6 || z > 16.8 && z < 19) continue; const s = Math.atan(ax(z + .3) - ax(z - .3)) * 1.6; for (const o of [-.65, .65]) if (z < 17 || o < 0) stripe(ax(z) + o, z, .06, .6, s); }
  /* the avenue on the right of the island: two lanes down, one lane up, a double yellow line between */
  for (let z = -21.5; z < -.6; z += 1.15) stripe(5.25, z, .06, .6); for (const q of [6.5, 6.62]) { box(.045, .012, 8.1, q, .004, -17.95, YELLOW, 'roadShine'); box(.045, .012, 12.4, q, .004, -7.1, YELLOW, 'roadShine'); }
  /* the avenue on the right, with traffic both ways */
  for (let x = 10; x < 22; x += 1.15) if (x < 18.6) stripe(x, 3.7, .6, .06); for (const q of [2.2, 2.32]) box(10.2, .012, .045, 14.1, .004, q, YELLOW, 'roadShine');
  /* the street in front, the side streets */
  for (let x = 7.6; x < 22; x += 1.15) if (x < 18) stripe(x, 19.85, .6, .06); for (let x = -21.5; x < -6; x += 1.15) stripe(x, 3.5, .6, .04, 0, 0x9b9a95); for (let x = 9.8; x < 19; x += 1.15) stripe(x, -14.85, .6, .04, 0, 0x9b9a95);
  const A = (z, r) => zebra([ax(z) - AW + .15, z], [ax(z) + AW - .15, z], r); A(1.0); A(9.0); A(17.4);
  zebra([-4.6, DZ0 + .1], [-4.6, DZ1 - .1]); zebra([CX0 + .15, -.55], [CX1 - .15, -.55]); zebra([9.05, BZ0 + .15], [9.05, BZ1 - .15]); zebra([19.6, BZ0 + .15], [19.6, BZ1 - .15]); zebra([5.9, SZ + .15], [5.9, 21.9]); zebra([19.4, SZ + .15], [19.4, 21.9]); zebra([20.7, EZ0 + .15], [20.7, EZ1 - .15]); zebra([9.3, EZ0 + .15], [9.3, EZ1 - .15]);
  /* stop lines */
  for (const [x, z, w, l] of [[ax(-.1), -.1, 4, .16], [5.15, -1.45, 2.3, .16], [18.5, 3.95, .16, 2.9], [10.05, 1.35, .16, 1.6], [18.3, 19.85, .16, 3.8]]) stripe(x, z, w, l);
  /* drains and manholes: flat iron covers */
  for (const [x, z] of [[1.9, 11.5], [-3.4, -7], [5.8, -8.4], [13.4, 4.6], [11.2, 20.9], [-12, 3.1], [15.4, -15.4]]) { cyl(.2, .008, x, .003, z, 0x34363a, 'metal', 18); cyl(.14, .01, x, .003, z, 0x44474b, 'metal', 12); }
}

/* ---------- the red steps with the ticket booth under them ---------- */
const SITTERS = [];
function redSteps() {
  const { x0, x1, z0, z1, h, n } = TK, cz = (z0 + z1) / 2, D = z1 - z0, run = (x1 - x0 - .5) / n, RED = 0xb5121d;
  /* white side walls with a rising top edge; glass rail above */
  for (const s of [-1, 1]) { const z = s > 0 ? z1 : z0, S = new THREE.Shape([[x0, 0], [x1 - .05, 0], [x1 - .05, .06], [x0 + .5, h + .02], [x0, h + .02]].map(p => new THREE.Vector2(...p))); put(new THREE.ExtrudeGeometry(S, { depth: .12, bevelEnabled: false }), 'plain', 0xefece6, mtx(0, .1, z - .06)); beam([x0, h + .15, z], [x0 + .5, h + .15, z], .16, 0xf4f2ee, 'paint', .05); beam([x0 + .5, h + .15, z], [x1, .16, z], .16, 0xf4f2ee, 'paint', .05);
    for (let i = 0; i <= 10; i++) { const x = x0 + .1 + i * (x1 - x0 - .3) / 10; box(.025, .4, .025, x, stairY(x) + .04, z, 0xc9ced2, 'metal'); } beam([x0 + .1, h + .5, z], [x0 + .5, h + .5, z], .03, 0xd9dde0, 'metal'); beam([x0 + .5, h + .5, z], [x1 - .2, .55, z], .03, 0xd9dde0, 'metal'); }
  /* the steps: glowing red risers, darker treads */
  for (let i = 0; i < n; i++) { const x = x0 + .5 + (i + .5) * run, y = h * (1 - (i + .5) / n); box(run + .01, y, D - .14, x, .1, cz, RED, 'glowsoft'); box(run - .05, .012, D - .2, x - .02, .1 + y, cz, 0x8d0f18, 'paint'); box(.02, .02, D - .16, x + run / 2 - .01, .1 + y - .012, cz, 0xff4a45, 'glowsoft'); }
  box(.5, h, D - .14, x0 + .25, .1, cz, 0x8a1018, 'paint'); box(.5, .02, D - .16, x0 + .25, .1 + h, cz, 0x9c121c, 'paint'); for (let i = 0; i <= 8; i++) box(.02, .4, .02, x0 + .05, h + .12, z0 + .1 + i * (D - .2) / 8, 0xc9ced2, 'metal'); box(.03, .03, D, x0 + .05, h + .5, cz, 0xd9dde0, 'metal');
  /* three handrails down the flight */
  for (const q of [-1.25, 0, 1.25]) { beam([x0 + .7, h + .38, cz + q], [x1 - .4, .5, cz + q], .025, 0xd9dde0, 'metal'); for (let i = 0; i < 8; i++) { const x = x0 + .75 + i * .74; box(.02, .34, .02, x, stairY(x) - .02, cz + q, 0xd9dde0, 'metal'); } }
  /* big letters on the white side, and the ticket windows on the tall end */
  sign('tkts', x0 + 1.62, 1.02, z1 + .064, 2.5, .97); at(x0, 0, cz, -Math.PI / 2, () => { sign('tkts', 0, 2.05, .02, 1.5, .58); for (let i = 0; i < 6; i++) { const X = -2 + i * .8; box(.62, .62, .03, X, .75, .01, 0xffd9a0, 'glowsoft'); box(.72, .05, .2, X, .7, .08, 0xd9dcde, 'metal'); box(.03, 1.3, .06, X - .4, .1, .02, 0xd9dcde, 'metal'); } box(D - .1, .1, .5, 0, 1.55, .22, 0xefece6, 'plain'); });
  lamp(x0 + 3, cz, '255,40,48', 5.4, .95); lamp(x1 + .4, cz, '255,46,50', 2.8, .85); lamp(x0 + 1.5, z1 + .7, '255,120,110', 2.4, .6); lamp(x0 - .7, cz, '255,205,150', 2, .7);
  /* thin walls keep walkers off the sides; the low end is open, so people climb up */
  blockR(cz * 0 + (x0 + x1) / 2, z1 + .02, x1 - x0, .06); blockR((x0 + x1) / 2, z0 - .02, x1 - x0, .06); blockR(x0 - .02, cz, .06, D); for (const q of [-1.25, 0, 1.25]) blockR(x0 + 3.3, cz + q, 5.4, .02);
  /* people sitting on the steps, looking down the square */
  for (const [i, q] of [[3, -1.9], [4, .5], [6, -.65], [6, -.4], [8, 1.75], [9, 2.05], [10, -1.8], [11, .75], [12, -.7], [13, 1.8], [14, -2.05], [15, .4], [16, -.75], [5, 1.6]]) sitter(x0 + .5 + (i + 1) * run - .054, .112 + h * (1 - (i + .5) / n), cz + q, h / n); /* right at the edge, so that the shins hang in front of the step and the shoes stand on the next one */
}
/* a small sitting figure, facing +x */
function sitter(x, y, z, rise) { const C = pick([0x1d232c, 0x7a1f24, 0x3a4250, 0x9a8464, 0x24344f, 0x2d4038, 0xb9a88a]), L = pick([0x1c1f26, 0x2a3347, 0x3b3530]), S = pick([0xe6b997, 0xd49f78, 0xa8714c, 0x6d4630]); const turn = rr(-.35, .35), H = pick([0x1a1310, 0x3a2416, 0xb3262b, 0xd8c9a8]); for (let i = 0; i < 11; i++) rnd(); /* keeps every other random choice in the city as it was */ person('sit', x, y + .003, z, turn, [C, L, S, [0x1a1310, 0x3a2416][SITTERS.length % 2], H], { kind: 0, look: SITTERS.length % 3, reach: (rise + .002) / .43 }); SITTERS.push([x, z]); }

/* ---------- statue on its stone base, two tall white flagpoles, shelter, benches, news boxes ---------- */
const FLAGS = [[13.2, 14.35], [12.8, 8.2]], ST = [15.9, 12];
function square() {
  at(ST[0], .1, ST[1], Math.PI / 4, () => { const G = 0x77746e; blockE(...ST, .95); box(1.7, .1, 1.7, 0, 0, 0, 0x9b978e); box(1.4, .1, 1.4, 0, .1, 0, 0x8d8982); box(1.08, .12, 1.08, 0, .2, 0, G); box(.82, .78, .82, 0, .32, 0, 0x6f6c66); for (const s of [0, 1, 2, 3]) quarter(s, () => { box(.6, .5, .03, 0, .44, .41, 0x827f78); box(.34, .16, .02, 0, .62, .43, 0x8a6a3c, 'metal'); }); box(.98, .08, .98, 0, 1.1, 0, 0x8d8982); box(.88, .06, .88, 0, 1.18, 0, G);
    /* bronze man in a long coat, a book against his chest, hat in the other hand */
    const B = 0x4a3a28, m = 'metal'; at(0, 1.24, 0, 0, () => { box(.42, .05, .36, 0, 0, 0, B, m); for (const s of [-1, 1]) { cyl(.055, .3, s * .07, .05, 0, B, m, 10, .9); ball(.06, s * .075, .075, .05, B, m, .6, 10); } lathe([[.17, .2], [.155, .34], [.125, .52], [.135, .68], [.115, .78], [.05, .84], [.045, .9]], 0, 0, 0, B, m, 20); beam([0, .22, .165], [0, .76, .12], .02, 0x5c4a34, m); for (let i = 0; i < 4; i++) ball(.012, .025, .36 + i * .1, .15 - i * .01, 0x6a5539, m, 1, 6);
      ball(.085, 0, .98, .005, B, m, 1.18, 14); ball(.088, 0, 1.01, -.015, 0x40321f, m, 1, 14); ball(.018, 0, .975, .09, B, m, 1.2, 8); for (const s of [-1, 1]) ball(.055, s * .135, .74, 0, B, m, 1, 10); beam([.15, .74, 0], [.19, .54, .06], .07, B, m); beam([.19, .54, .06], [.04, .56, .17], .06, B, m); beam([-.15, .74, 0], [-.21, .52, .02], .07, B, m); beam([-.21, .52, .02], [-.2, .36, .08], .06, B, m); box(.13, .17, .045, .02, .48, .18, 0x5c4a34, m, .15); cyl(.1, .015, -.2, .3, .1, 0x40321f, m, 16); cyl(.06, .07, -.2, .31, .1, 0x40321f, m, 14); });
    lamp(0, 0, '255,205,150', 2.4, .55); });
  for (const [x, z] of FLAGS) { cyl(.3, .14, x, .1, z, 0x4a4d50, 'metal', 20); cyl(.22, .16, x, .24, z, 0x36393c, 'metal', 20, .7); cyl(.055, 6.1, x, .3, z, 0xe9ebec, 'paint', 12, .5); ball(.075, x, 6.45, z, GILT, 'gold', 1, 12); for (const y of [2.6, 4.4]) cyl(.062, .05, x, y, z, 0xbfc4c7, 'metal', 10); blockE(x, z, .3); }
  /* bus shelter: green frame, glass, lit poster, bench */
  at(14.2, .1, 17.1, 0, () => { const G = 0x20493a, w = 2.1, d = .72, h = 1.02; blockR(14.2, 17.1, w, d); for (const a of [-1, 1]) for (const b of [-1, 1]) box(.05, h, .05, a * (w / 2 - .03), 0, b * (d / 2 - .03), G, 'paint'); box(w + .16, .07, d + .2, 0, h, 0, G, 'paint'); box(w + .06, .03, d + .1, 0, h + .07, 0, 0x36645a, 'paint'); for (let i = 0; i < 3; i++) { box(.58, .78, .012, -.68 + i * .66, .12, -d / 2 + .03, 0xffffff, 'cabin'); box(.03, h, .03, -1.0 + i * .66, 0, -d / 2 + .03, G, 'paint'); } box(.012, .78, d - .1, -w / 2 + .03, .12, 0, 0xffffff, 'cabin');
    box(.08, .86, d - .08, w / 2 - .04, .08, 0, G, 'paint'); at(w / 2 + .002, 0, 0, Math.PI / 2, () => sign('p2', 0, .52, .002, .5, .76)); at(w / 2 - .085, 0, 0, -Math.PI / 2, () => sign('p0', 0, .52, .002, .5, .76)); sign('bus', -.55, h + .035, d / 2 + .104, .5, .064 * 1.2); for (let i = 0; i < 3; i++) box(1.2, .015, .06, -.2, .22, -.14 + i * .075, 0x8a5a36, 'wood'); for (const s of [-.7, .3]) box(.04, .22, .2, s, 0, -.07, 0x3a3f42, 'metal'); lamp(0, .3, '255,226,180', 1.9, .7); });
  /* news boxes in a row, orange street box, mail box */
  for (const [x, z, c] of [[15.75, 17.35, 0xb3202a], [16.05, 17.35, 0xc8322b], [16.35, 17.35, 0x1d4f8c], [11.35, 17.4, 0xe0661c], [11.65, 17.4, 0xd9b51f], [-1.6, 13.2, 0xb3202a], [-1.62, 13.5, 0x1d4f8c], [9.0, -.02, 0xe0661c], [9.32, 0, 0x2e6b49]]) { blockR(x, z, .2, .2); box(.2, .1, .16, x, .1, z, 0x2c2f32, 'metal'); box(.24, .3, .2, x, .2, z, c, 'paint'); box(.18, .13, .01, x, .33, z + .101, 0xe9e4d6, 'glowsoft'); box(.24, .03, .2, x, .5, z, c, 'paint'); }
  for (const [x, z] of [[8.75, -11.2], [21.2, -.1]]) { blockR(x, z, .3, .3); box(.28, .34, .26, x, .18, z, 0x1c3f7c, 'paint'); put(memo('ny-mail', () => new THREE.CylinderGeometry(.5, .5, 1, 14, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2)), 'paint', 0x1c3f7c, mtx(x, .52, z, .28, .24, .26)); for (const a of [-1, 1]) for (const b of [-1, 1]) box(.03, .1, .03, x + a * .11, .1, z + b * .1, 0x1c3f7c, 'paint'); box(.2, .03, .02, x, .55, z + .13, 0xd9dde0, 'metal'); }
  /* long granite benches, planters with clipped yew, bollards */
  for (const [x, z, l, r] of [[21.15, 9.6, 1.9, Math.PI / 2], [21.15, 13.2, 1.9, Math.PI / 2], [18.4, 17.2, 1.7, 0], [8.9, 17.2, 1.7, 0], [6.6, 16.9, 1.3, 0]]) at(x, .1, z, r, () => { box(l, .16, .34, 0, .05, 0, 0x7f7d78); box(l - .1, .05, .26, 0, 0, 0, 0x4a4947); box(l + .04, .04, .38, 0, .21, 0, 0xa5a29b); }), blockR(x, z, r ? .4 : l, r ? l : .4);
  for (const [x, z] of [[4.75, 7.35], [4.55, 15.5], [20.9, 6.3], [20.9, 17.05], [-2.4, 7.2], [-1.5, 17.2]]) { blockR(x, z, .56, .56); frustum(.62, .62, .34, [-.04, -.04, -.04, -.04], x, .1, z, 0x55534f, 'stone'); ball(.29, x, .56, z, 0x2f5230, 'hedge', .86, 12); for (let i = 0; i < 7; i++) bulb(x + Math.cos(i * .9) * .27, .6 + (i % 3) * .07, z + Math.sin(i * .9) * .27, WARM[i % 3], .6); }
  for (let i = 0; i < 12; i++) { const x = 7 + i * 1.12; if (Math.abs(x - 9.05) > .7 && x < 18.6) { cyl(.045, .3, x, .1, BZ1 + .3, 0x3a3d40, 'metal', 10, .9); ball(.046, x, .41, BZ1 + .3, 0x55595c, 'metal', .7, 10); } }
}

/* ---------- lamp posts, traffic lights, small street things ---------- */
const POSTS = [[3.9, 9.4], [4.35, 13.6], [21.45, 7.9], [21.4, 15.6], [10.4, 17.45], [17.4, 17.45], [6.4, 6.0], [11.4, 6.0], [16.2, 6.0], [-.75, 21.1], [-1.05, 16.4], [-1.55, 11.8], [-2.15, 8.0], [-7.4, 21.4], [-12.6, 21.4], [-18.2, 21.4], [-4.0, 1.2], [-4.75, -2.6], [-6.0, -7.4], [-7.7, -13.4], [-9.0, -18.6], [2.9, .55], [3.6, -4.6], [3.6, -11.6], [3.6, -17], [8.65, -3.4], [8.65, -8.2], [11.0, .1], [15.2, .1], [19.0, .1], [21.4, -5.6], [21.4, -11], [12.5, -16.65], [17.5, -16.65], [-9.8, 1.7], [-15.5, 1.7], [-9.8, 5.25], [-15.5, 5.25]];
const wreathG = r => () => { const l = []; for (let i = 0; i < 16; i++) { const a = i * .3927; l.push([new THREE.IcosahedronGeometry(1, 0), i % 2 ? HOLLY : 0x3c7044, mtx(Math.cos(a) * r, Math.sin(a) * r, (i % 3) * .006, r * .3, r * .3, r * .24, i, i * 2, 0)]); if (i % 3 === 1) l.push([new THREE.SphereGeometry(r * .1, 6, 5), BERRY, mtx(Math.cos(a) * r, Math.sin(a) * r, r * .3)]); } for (const s of [-1, 1]) l.push([new THREE.SphereGeometry(1, 8, 6), BERRY, mtx(s * r * .3, -r * .95, r * .3, r * .32, r * .2, r * .12, 0, 0, s * .35)], [thin(), BERRY, mtx(s * r * .16, -r * 1.35, r * .28, r * .16, r * .62, r * .06, 0, 0, s * .22)]); l.push([new THREE.SphereGeometry(r * .13, 6, 5), BERRY, mtx(0, -r * .95, r * .38)]); return merged(l); };
const wreath = (x, y, z, ry, r = .07) => stamp('winWreath' + r, wreathG(r), 'plain', mtx(x, y, z, 1, 1, 1, 0, ry), false);
function lampPost(x, z) {
  blockE(x, z, .08); const K = 0x2a2e31; cyl(.085, .1, x, .1, z, K, 'metal', 10, .85); cyl(.055, .2, x, .2, z, K, 'metal', 10, .6); cyl(.027, 1.55, x, .36, z, K, 'metal', 8, .8); ball(.04, x, .8, z, K, 'metal', .7, 10); ball(.03, x, 1.94, z, K, 'metal', 1, 8);
  for (const s of [-1, 1]) { beam([x, 1.72, z], [x + s * .19, 1.9, z], .02, K, 'metal'); cyl(.055, .13, x + s * .2, 1.78, z, 0xfff0cf, 'glow', 8, 1.3); cyl(.08, .05, x + s * .2, 1.91, z, K, 'metal', 8, .3); bulb(x + s * .2, 1.84, z, 0xffcf8a, 2.1, 3); }
  for (const s of [0, Math.PI]) wreath(x + Math.sin(s) * .035, 1.3, z + Math.cos(s) * .035, s, .09); wreath(x + .035, 1.3, z, Math.PI / 2, .09); lamp(x, z, '255,190,118', 2.5, .72);
}
/* traffic light: post at x, z, arm of length l turned by ry over the road, yellow boxes */
function signal(x, z, ry, l, name) {
  blockE(x, z, .08); at(x, .1, z, ry, () => { const K = 0x5a6064, Y = 0xe0a81c; cyl(.08, .12, 0, 0, 0, K, 'metal', 10, .8); cyl(.035, 2.35, 0, .1, 0, K, 'metal', 10, .8); beam([0, 2.1, 0], [l, 2.42, 0], .035, K, 'metal'); beam([0, 1.75, 0], [l * .4, 2.22, 0], .018, K, 'metal');
    const head = (X, Y0, Z, f) => at(X, Y0, Z, f, () => { box(.11, .33, .09, 0, 0, 0, Y, 'paint'); for (let i = 0; i < 3; i++) { cyl(.001, .001, 0, 0, 0, Y, 'paint', 3); put(memo('ny-lens', () => new THREE.CylinderGeometry(1, 1, 1, 14).rotateX(Math.PI / 2)), i ? 'dark' : 'glow', [0x35d06a, 0x3a2c08, 0x3a0d0b][i], mtx(0, .06 + i * .105, .047, .036, .036, .012)); box(.09, .012, .05, 0, .095 + i * .105, .065, Y, 'paint'); } });
    head(l - .08, 2.06, 0, Math.PI / 2); head(l - .08, 2.06, .1, -Math.PI / 2); head(.09, 1.25, 0, 0); if (name) { box(.52, .13, .02, .42, 1.62, 0, 0x0d6b45, 'paint'); sign(name, .42, 1.685, .0115, .5, .115); at(.42, 1.685, -.0115, Math.PI, () => sign(name, 0, 0, 0, .5, .115)); } });
}
function street() {
  for (const p of POSTS) lampPost(...p);
  signal(4.35, 6.35, -2.5, 2.2, 'bway'); signal(3.45, .15, -.15, 2, 'av7'); signal(-3.15, 1.55, -.6, 2, 'bway'); signal(8.85, .1, -Math.PI / 2, 2.1, 'av7'); signal(20.95, 5.95, Math.PI / 2, 2.2, 'av7'); signal(5.1, 17.35, Math.PI, 2.3, 'bway'); signal(20.6, 17.5, -Math.PI / 2, 2.1); signal(8.85, -13.1, Math.PI / 2, 1.4); signal(-.95, 18.9, 0, 1.6, 'bway');
  /* fire hydrants and litter baskets */
  for (const [x, z] of [[-1.35, 14.6], [9.6, .15], [21.55, -8], [-4.4, -.4], [18.2, 5.85], [-16.6, 21.55]]) { blockE(x, z, .06); cyl(.05, .2, x, .1, z, 0xb3202a, 'paint', 10, .9); ball(.05, x, .31, z, 0xb3202a, 'paint', .8, 10); for (const s of [-1, 1]) beam([x, .23, z], [x + s * .075, .23, z], .04, 0xc9ced2, 'metal'); }
  for (const [x, z] of [[4.5, 11.6], [12.2, 6.1], [17.0, 17.35], [21.3, 11.4], [-1.9, 9.6], [-4.3, 21.3], [9.0, -5.6], [13.4, .05], [2.3, -3.4]]) { blockE(x, z, .1); cyl(.1, .3, x, .1, z, 0x2c3a33, 'metal', 14, 1.12); cyl(.12, .025, x, .4, z, 0x46564e, 'metal', 14); }
}

/* ---------- the slim tower on the island, covered in stacked screens ---------- */
function slimTower() {
  const X = 2.0, Z = -1.75, w = 2.0, d = 2.1; blockR(X, Z, w + .5, d + .5);
  at(X, 0, Z, 0, () => { const H = 13.6; box(w + .36, .14, d + .36, 0, .1, 0, 0x6d6b67); box(w - .12, H, d - .12, 0, .1, 0, 0x1b1e23, 'dark');
    /* glass lobby, thin floor lines and pale corner posts */
    for (let s = 0; s < 4; s++) quarter(s, () => { const L = s % 2 ? d : w, q = (s % 2 ? w : d) / 2; stamp('shop', pane, 'shop', mtx(0, .62, q - .045, L - .3, .72, 1), false); for (let i = 0; i < 5; i++) box(.03, .8, .05, -L / 2 + .15 + i * (L - .3) / 4, .22, q - .04, STEEL, 'metal'); for (const e of [-1, 1]) box(.09, H, .09, e * (L / 2 - .045), .1, q - .045, 0x3c4148, 'metal'); if (s > 1) { sheet(L - .2, H - 2, 0, 1.6, q - .055, 6, 20, 0x2b3640); } });
    /* front (+z) and right (+x): the screens, from the pavement up */
    const f = d / 2, L = [-w / 2 + .1, w / 2 - .1], S = (k, y, h, seed, film, mv) => at(0, 0, 0, k * Math.PI / 2, () => { const a = k ? d : w, q = (k ? w : d) / 2; screen([[-a / 2 + .1, q], [a / 2 - .1, q]], y, h, seed, film, mv, { frame: .06, deep: .08, off: .05 }); });
    S(0, 3.45, 2.25, 2, F.swirl, 1); S(0, 5.85, 2.35, 7, F.shoe, 1); S(0, 8.35, .85, 1, F.silk, 0); S(0, 9.35, 1.5, 4, F.orb, 1); S(0, 11.0, 2.3, 9, F.mascot, 1);
    S(1, 3.45, 2.5, 11, F.beauty, 1); S(1, 6.1, 2.4, 6, F.silk, 1); S(1, 8.65, 2.1, 3, F.drink, 0); S(1, 10.9, 2.4, 5, F.sparkle, 0);
    /* wrap-round boxes near the ground, with rounded corner */
    const wrap = o => rounded([[-w / 2 - o, f + o], [w / 2 + o, f + o, .35], [w / 2 + o, -f * .55]]); for (const [y, h, sd, fm, mv] of [[1.42, .82, 1, F.silk, 1], [2.42, .8, 5, F.poster, 0]]) { band(wrap(.05), y - .1, h + .2, .22, 0x15171b, 'dark'); screen(wrap(.27), y, h, sd, fm, mv, { frame: 0, off: .012 }); }
    band(wrap(.05), 1.18, .06, .34, 0xd9dde0, 'metal'); for (let i = 0; i < 9; i++) bulb(-w / 2 + i * .25, 1.17, f + .36, WARM[i % 3], .8);
    /* square lantern on top with the round emblem on each side */
    box(w - .3, .3, d - .3, 0, H + .1, 0, 0x2b3036, 'metal'); for (const a of [-1, 1]) for (const b of [-1, 1]) box(.07, .5, .07, a * .55, H + .1, b * .6, STEEL, 'metal'); box(1.62, 1.72, 1.62, 0, H + .55, 0, 0x15181c, 'dark'); for (let k = 0; k < 4; k++) quarter(k, () => screen([[-.76, .81], [.76, .81]], H + .65, 1.52, 1, F.emblem, 0, { frame: 0, off: .015 })); box(1.74, .07, 1.74, 0, H + 2.27, 0, 0x3a4048, 'metal'); cyl(.03, .7, 0, H + 2.3, 0, STEEL, 'metal', 8, .5); bulb(0, H + 3.05, 0, 0xff3020, 1.6, 2);
  });
  lamp(X, Z + 1.9, '255,70,110', 3.8, .95); lamp(X + 2, Z, '190,90,255', 3.4, .85); lamp(X - 1.8, Z + 1, '90,190,255', 2.6, .6);
}

/* ---------- theatre row on the left ---------- */
const gold = (P, y, n, s = .85) => { /* a row of warm bulbs along a line */ const len = [0]; for (let i = 1; i < P.length; i++) len.push(len[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const T = len.at(-1); for (let k = 0; k <= n; k++) { const q = k / n * T; let i = 1; while (i < P.length - 1 && len[i] < q) i++; const t = (q - len[i - 1]) / (len[i] - len[i - 1] || 1); bulb(P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, y, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t, WARM[k % 3], s, k % 4 ? 0 : 1); } };
function theatre() {
  const X0 = -11.1, X1 = -3.75, Z0 = 13.1, Z1 = 19.35, R = 2.3, H = 3.7, C = 0xcdb88f, L = 0xe2d2ae;
  blockR((X0 + X1) / 2 - R / 2, (Z0 + Z1) / 2, X1 - X0 - R, Z1 - Z0); blockR((X0 + X1) / 2, (Z0 + Z1 - R) / 2, X1 - X0, Z1 - Z0 - R); blockE(X1 - R, Z1 - R, R);
  plate(rounded([[X0, Z1], [X1, Z1, R], [X1, Z0], [X0, Z0]], 1), 0, H, C, 'stone');
  const front = rounded([[X0 + 3.1, Z1], [X1, Z1, R], [X1, Z0]]); for (const [y, h, t, c] of [[0, .14, .08, 0x8f8168], [1.12, .1, .06, L], [1.32, .06, .1, L], [3.42, .1, .1, L], [3.52, .1, .2, L], [3.62, .14, .28, L]]) band(front, y, h, t, c, 'plain'); band(offset(front, -.12), H, .3, .12, L, 'plain');
  /* round corner: tall posters between slim columns, framed by gold bulbs */
  const cut = (a, b) => front.filter((p, i) => i >= a && i <= b); const corner = cut(1, 11); for (let i = 0; i < 7; i++) { const a = (i + .5) / 7 * Math.PI / 2; at(X1 - R + Math.sin(a) * R, 0, Z1 - R + Math.cos(a) * R, a, () => { if (i % 2 === 0) { sign('p' + (i / 2) % 4, 0, 2.38, .05, .5, .82); box(.6, .92, .04, 0, 1.92, 0, 0x2a1a12, 'paint'); } else { box(.4, 1.5, .03, 0, 1.62, 0, 0x3a2418, 'paint'); glass(0, 1.7, .03, .3, .62); glass(0, 2.42, .03, .3, .62); } cyl(.05, 1.9, .28, 1.4, .06, GILT, 'metal', 10); box(.36, .86, .03, 0, .14, .02, 0xffcf8c, 'glowsoft'); box(.03, .9, .05, 0, .12, .03, 0x5a2a1a, 'paint'); box(.42, .05, .05, 0, 1.0, .03, GILT, 'metal'); }); }
  gold(offset(corner, .13), 1.5, 34); gold(offset(corner, .13), 3.38, 34);
  /* the big curved canopy with a lit edge */
  const canopy = rounded([[X0 + 3.4, Z1], [X1, Z1, R], [X1, Z1 - 5.2]]); band(canopy, 1.16, .05, .95, 0x6b2430, 'paint'); band(offset(canopy, .8), 1.02, .3, .18, 0xf6e2b0, 'glowsoft'); band(canopy, 1.12, .035, .8, 0xffd68e, 'glow'); for (const y of [1.03, 1.31]) gold(offset(canopy, 1.0), y, 74, .8); for (let i = 0; i < 9; i++) lamp(X1 - R + Math.sin(i * .196) * (R + 1), Z1 - R + Math.cos(i * .196) * (R + 1), '255,190,96', 1.9, .62);
  at(X1 + .985, 1.17, Z1 - 3.75, Math.PI / 2, () => sign('revue', 0, 0, .012, 2.1, .26)); at(X0 + 4.05, 1.17, Z1 + .985, 0, () => sign('star', 0, 0, .012, 1.05, .205));
  /* the tall left front: pilasters, high windows, pink-lit canopy, name on top */
  at(X0 + 1.6, 0, Z1, 0, () => { const w = 3.2; box(w, 4.55, .5, 0, 0, -.18, 0xbfa77c); box(w + .16, .12, .66, 0, 4.55, -.18, L, 'plain'); box(w - .5, .62, .3, 0, 4.67, -.2, 0x3a1a1e, 'paint'); sign('star', 0, 4.98, -.04, w - .6, .5); for (let i = 0; i < 5; i++) { const x = -w / 2 + .2 + i * (w - .4) / 4; box(.2, 2.6, .12, x, 1.62, .08, L, 'plain'); box(.28, .12, .16, x, 4.2, .1, L, 'plain'); box(.26, .1, .15, x, 1.55, .09, L, 'plain'); if (i < 4) { const c = x + (w - .4) / 8; box(.4, 2.3, .02, c, 1.75, .075, 0x4a3524, 'paint'); for (let k = 0; k < 3; k++) glass(c, 1.8 + k * .76, .09, .3, .66); for (let k = 0; k < 4; k++) box(.34, .025, .03, c, 1.78 + k * .76, .095, GILT, 'metal'); } }
    for (const s of [-1, 1]) for (let k = 0; k <= 15; k++) bulb(s * (w / 2 - .04), 1.6 + k * .19, .12, WARM[k % 3], .85); for (let k = 0; k <= 14; k++) bulb(-w / 2 + .04 + k * (w - .08) / 14, 4.46, .12, WARM[k % 3], .85);
    box(w - .1, .3, 1.0, 0, 1.05, .58, 0x7a1430, 'paint'); box(w - .06, .22, .03, 0, 1.09, 1.09, 0xff5c8c, 'glowsoft'); for (const s of [-1, 1]) box(.03, .22, 1.0, s * (w / 2 - .035), 1.09, .59, 0xff5c8c, 'glowsoft'); sign('revue', 0, 1.2, 1.11, 1.9, .18); box(w - .2, .02, .9, 0, 1.03, .58, 0xffc9b0, 'glow'); for (let k = 0; k <= 22; k++) for (const y of [1.06, 1.34]) bulb(-w / 2 + .05 + k * (w - .1) / 22, y, 1.12, k % 2 ? 0xff86a8 : 0xffd28a, .75);
    for (let i = 0; i < 6; i++) { box(.4, .84, .04, -1.27 + i * .51, .12, .085, 0x5a2a1a, 'paint'); box(.32, .62, .02, -1.27 + i * .51, .24, .11, 0xffcf8c, 'glowsoft'); box(.02, .3, .03, -1.27 + i * .51 + .1, .4, .125, GILT, 'metal'); } lamp(0, 1.1, '255,110,140', 2.8, .85); });
  /* the wall along the avenue: framed posters and one tall screen */
  for (const x of [-7.42, -6.62]) { box(.56, .9, .04, x, 1.95, Z1 + .02, 0x2a1a12, 'paint'); sign(x < -7 ? 'p1' : 'p2', x, 2.4, Z1 + .045, .48, .8); } for (const x of [-7.8, -7.02, -6.24]) { cyl(.05, 1.9, x, 1.4, Z1 + .06, GILT, 'metal', 10); }
  at(X1, 0, 0, Math.PI / 2, () => { for (const u of [-16.75, -16.15, -15.55]) { box(.4, 1.5, .03, u, 1.62, .01, 0x3a2418, 'paint'); glass(u, 1.7, .03, .3, .62); glass(u, 2.42, .03, .3, .62); } for (const u of [-17.05, -16.45, -15.85, -15.25]) cyl(.05, 1.9, u, 1.4, .06, GILT, 'metal', 10); for (let i = 0; i < 3; i++) { const u = -(Z0 + .5 + i * .72); box(.6, .95, .04, u, 1.95, .02, 0x2a1a12, 'paint'); sign('p' + (3 - i), u, 2.43, .045, .5, .84); } });
  /* roof: plant, and the great curved screen on its steel frame. Left part a mosaic, right part flowing colour */
  at((X0 + X1) / 2 - .6, 0, (Z0 + Z1) / 2 - .6, 0, () => { box(X1 - X0 - 2.4, .04, Z1 - Z0 - 2.0, 0, H, 0, 0x8d8a84, 'plain'); box(2.4, .8, 1.6, -1.5, H, -1.1, GREY, 'plain'); box(2.5, .06, 1.7, -1.5, H + .8, -1.1, 0x73777a, 'plain'); for (const x of [.2, 1.0]) { box(.5, .3, .4, x, H + .05, -1.5, 0x9aa0a4, 'metal'); cyl(.14, .03, x, H + .35, -1.5, 0x3b4044, 'metal', 14); } });
  const big = rounded([[X0 + 2.7, Z1 - .28], [X1 - .28, Z1 - .28, R], [X1 - .28, Z0 + 1.1]]), half = Math.floor(big.length / 2); screen(big.slice(0, half + 1), 4.35, 2.5, 13, F.mosaic, 1, { deep: .16 }); screen(big.slice(half), 4.35, 2.5, 18, F.silk, 1, { deep: .16 });
  const back = offset(big, -.45); for (let i = 0; i < big.length; i += 2) { const a = offset(big, -.16)[i], b = back[i]; beam([a[0], H, a[1]], [a[0], 6.8, a[1]], .05, 0x3a3f44, 'metal'); beam([b[0], H, b[1]], [a[0], 5.9, a[1]], .04, 0x3a3f44, 'metal'); } band(offset(big, -.4), 4.24, .035, .22, 0x55595c, 'metal');
  lamp(-1.7, 19.4, '255,150,90', 4, .7); lamp(-1.9, 15.4, '255,96,150', 3.6, .75);
}
/* three narrow buildings between the theatre and the side street, all covered in screens */
function row() {
  const X1 = -4.25, X0 = -8.4, x = (X0 + X1) / 2, w = X1 - X0; const body = (z0, z1, H, c, m = 'plain') => { const z = (z0 + z1) / 2, d = z1 - z0; blockR(x, z, w, d); at(x, 0, z, 0, () => { box(w, H, d, 0, 0, 0, c, m); cornice(w, d, H, 0x8d877c, .8, [z0 < 6, 1]); roof(w, d, H + .05, c, { boxes: 2, house: 0 }); }); };
  const side = (z0, z1, fn) => at(X1, 0, (z0 + z1) / 2, Math.PI / 2, () => fn(z1 - z0)); /* facing the avenue: left end = larger z */
  body(10.6, 13.05, 4.1, 0xb9a583); side(10.6, 13.05, L => { shops(L, 0, 1.15, { names: ['bagels', 'coffee'], pier: 0x6a5f4e }); screen([[-L / 2 + .15, .02], [-.12, .02]], 1.45, 2.3, 4, F.runner, 1); for (const y of [1.45, 2.64]) screen([[.08, .02], [L / 2 - .12, .02]], y, 1.08, y > 2 ? 9 : 8, y > 2 ? F.orb : F.poster, 0); gold([[-L / 2 + .06, .1], [L / 2 - .06, .1]], 1.32, 14); gold([[-L / 2 + .06, .1], [L / 2 - .06, .1]], 3.88, 14); });
  body(7.9, 10.6, 4.5, 0x3d3a3e); side(7.9, 10.6, L => { shops(L, 0, 1.1, { names: ['music', 'gifts'], pier: 0x2d2f33, hue: [0x24476b] }); box(L - .1, 2.0, .1, 0, 1.35, .02, GILT, 'metal'); screen([[-L / 2 + .2, .08], [L / 2 - .2, .08]], 1.5, 1.7, 15, F.silk, 1, { frame: 0 }); gold([[-L / 2 + .08, .15], [L / 2 - .08, .15]], 1.4, 18); gold([[-L / 2 + .08, .15], [L / 2 - .08, .15]], 3.3, 18); });
  at(X1 - .2, 0, 9.3, Math.PI / 2, () => { screen([[-1.25, 0], [1.25, 0]], 4.85, 1.35, 5, F.beauty, 1, { deep: .14 }); for (const s of [-1, 0, 1]) { beam([s, 4.5, -.18], [s, 6.1, -.18], .05, 0x3a3f44, 'metal'); beam([s, 4.5, -.7], [s, 5.6, -.2], .04, 0x3a3f44, 'metal'); } });
  body(4.95 + .35, 7.9, 3.3, 0x5b5560); side(5.3, 7.9, L => { shops(L, 0, 1.05, { names: ['noodle', 'pizza'], pier: 0x3b3a40, hue: [0xb3305a] }); screen([[-L / 2 + .1, .02], [.05, .02]], 1.3, 1.6, 7, F.drink, 1); screen([[.18, .02], [L / 2 - .1, .02]], 1.3, 1.6, 17, F.swirl, 1); });
  /* tall blade screens and the pale one at the street corner */
  at(X1 - .15, 0, 7.45, Math.PI / 2, () => { screen([[-.4, 0], [.4, 0]], 3.6, 2.3, 1, F.nap, 1, { deep: .16 }); beam([0, 3.3, -.22], [0, 5.9, -.22], .07, 0x3a3f44, 'metal'); }); at(X1 - .1, 0, 6.35, Math.PI / 2, () => { screen([[-.45, 0], [.45, 0]], 3.6, 3.1, 0, F.swoosh, 1, { deep: .16 }); beam([0, 3.3, -.22], [0, 6.7, -.22], .07, 0x3a3f44, 'metal'); });
  const c = rounded([[X1 - 1.0, 5.3 - .02], [X1 + .06, 5.3 - .02]].reverse()); at(X1 - .75, 0, 5.62, Math.PI / 2, () => { screen([[-.65, .62], [.35, .62]], 3.55, 2.2, 5, F.poster, 0, { deep: .5 }); });
  lamp(X1 + 1.1, 11.8, '255,170,90', 2.8, .75); lamp(X1 + 1.1, 9.2, '255,90,120', 3, .8); lamp(X1 + 1.2, 6.4, '120,150,255', 3, .8);
}
/* red brick houses with iron fire stairs, left of the theatre */
function brickHouses() {
  const fire = (x, z, y0, n, f, w = 1.15) => { /* landings joined by slanting stairs, and a ladder at the foot */ const K = 0x24262a; for (let k = 0; k < n; k++) { const y = y0 + k * f; box(w, .025, .36, x, y, z + .18, K, 'metal'); for (const q of [0, .11, .22]) box(w, .014, .014, x, y + .05 + q, z + .35, K, 'metal'); for (let i = 0; i <= 8; i++) box(.012, .26, .012, x - w / 2 + i * w / 8, y + .02, z + .35, K, 'metal'); for (const s of [-1, 1]) { box(.012, .014, .36, x + s * w / 2, y + .27, z + .18, K, 'metal'); beam([x + s * w * .42, y, z + .3], [x + s * w * .42, y - .2, z + .02], .018, K, 'metal'); }
        if (k < n - 1) { const s = k % 2 ? 1 : -1; for (const q of [.14, .26]) beam([x - s * w * .36, y + .03, z + q], [x + s * w * .3, y + f, z + q], .02, K, 'metal'); for (let i = 1; i < 8; i++) box(.05, .012, .13, x - s * w * .36 + s * w * .66 * i / 8, y + .03 + (f - .03) * i / 8, z + .2, K, 'metal'); } } for (const q of [-.06, .06]) beam([x + w * .3 + q, y0, z + .3], [x + w * .3 + q, y0 - .55, z + .3], .014, K, 'metal'); for (let i = 0; i < 5; i++) box(.12, .012, .012, x + w * .3, y0 - .1 - i * .1, z + .3, K, 'metal'); };
  masonry(-12.5, 17.35, 2.7, 5.3, 5.2, { c: REDBR, T: 0xb9a78e, bay: .62, fl: .92, ww: .3, wh: .54, shop: [0], sides: [1, 0, 1, 1], names: ['books', 'deli'], shops: { awn: .6 }, roof: { boxes: 3 }, corn: 0x5a3a2c }); fire(-12.5, 20.0, 1.62, 4, .86, 1.5);
  masonry(-14.85, 17.55, 1.95, 4.9, 3.6, { c: 0x8e4030, T: 0xc2b195, bay: .6, fl: 1.05, ww: .32, wh: .6, shop: [0], sides: [1, 0, 1, 1], names: ['shoes'], shops: { awn: 0 }, corn: 0x6d4a38 });
}
/* ---------- the tower of travel trunks at the far left, after the Louis Vuitton building on Fifth Avenue: six trunks on top of each other, the edges drawn in light ---------- */
/* the canvas: grey leather with the two letters, flowers in circles, pointed stars and small flowers. One tile is 1.1 units */
const TILE = 1.1, trunkCanvas = () => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#8b8d92'; g.fillRect(0, 0, 512, 512); const I = '#dcdad4', B = '#8b8d92';
  const petals = (x, y, r, w, a = 0) => { for (let i = 0; i < 4; i++) { g.save(); g.translate(x, y); g.rotate(a + i * Math.PI / 2); g.beginPath(); g.ellipse(0, -r * .56, r * w, r * .46, 0, 0, 7); g.fill(); g.restore(); } }, dot = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const starOf = (x, y, r, k) => { g.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 - Math.PI / 2, b = a + Math.PI / 2; if (!i) g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.quadraticCurveTo(x + Math.cos(a + Math.PI / 4) * r * k, y + Math.sin(a + Math.PI / 4) * r * k, x + Math.cos(b) * r, y + Math.sin(b) * r); } g.closePath(); };
  for (const [x, y, k] of [[128, 128, 0], [384, 128, 1], [128, 384, 1], [384, 384, 0]]) { if (k) { g.fillStyle = I; dot(x, y, 64); g.fillStyle = B; petals(x, y, 54, .27, Math.PI / 4); g.fillStyle = I; dot(x, y, 9); } else { g.lineWidth = 9; g.strokeStyle = I; starOf(x, y, 76, .34); g.stroke(); g.fillStyle = I; petals(x, y, 36, .26); g.fillStyle = B; dot(x, y, 6); } }
  /* small flowers, and between them the two interlocked letters */
  g.textAlign = 'center'; g.textBaseline = 'middle'; for (const x of [0, 256, 512]) for (const y of [0, 256, 512]) { g.fillStyle = I; if ((x + y) / 256 % 2) { g.font = 'italic 700 98px "Bodoni 72", Didot, "Times New Roman", serif'; g.fillText('L', x - 17, y + 15); g.font = '700 92px "Bodoni 72", Didot, "Times New Roman", serif'; g.lineWidth = 5; g.strokeStyle = B; g.strokeText('V', x + 13, y - 9); g.fillText('V', x + 13, y - 9); } else { petals(x, y, 46, .27); g.fillStyle = B; dot(x, y, 7); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
/* the canvas glows softly where the light strips run along its edges. Vertex colour is not a colour here: how far it is to the right and to the top edge */
M.trunk ??= mat({ vertexColors: true, map: trunkCanvas(), roughness: .6 }, `vec3 tc=texture2D(map,vMapUv).rgb;float dl=min(min(vMapUv.x*${TILE.toFixed(2)},vColor.r*10.),min(vMapUv.y*${TILE.toFixed(2)},vColor.g*10.));float gr=n3(P*vec3(38.,60.,38.));diffuseColor.rgb=tc*(.86+.20*gr)*(.92+.14*fbm(P*1.3));gH+=gr*.004;gS=.1;
gE=(tc*.62+.05)*vec3(1.,.70,.33)*uNight*mix(.45,1.,uNight)*(1.45*exp(-dl*4.6)+.42*exp(-dl*1.2)+.11);`);
M.trunkLight ??= flat({ vertexColors: true, roughness: .5 }, [0, 3.7, .30], [1, .68, .30]);
M.chrome ??= flat({ vertexColors: true, roughness: .15, metalness: .78, envMapIntensity: 2.6 }, [0, .16, .06], [1, .95, .88]);
M.strap ??= flat({ vertexColors: true, roughness: .7 }, [.2, .42, 0], [1, .74, .36]);
const CHROME = 0xf1f3f5, HIDE = 0x17191d, SLAT = 0xb08a5c;
const rivetG = () => merged([[new THREE.SphereGeometry(1, 8, 3, 0, 6.2832, 0, Math.PI / 2).rotateX(Math.PI / 2), CHROME]]), disc = (r, x, y, z, h = .05) => [new THREE.CylinderGeometry(r, r * 1.04, h, 16).rotateX(Math.PI / 2), CHROME, mtx(x, y, z)], knob = (r, x, y, z, c = CHROME) => [new THREE.SphereGeometry(r, 12, 8), c, mtx(x, y, z, 1, 1, .7)];
/* a metal tab with a round end, reaching inwards from a corner */
const tabG = () => { const s = new THREE.Shape(); s.moveTo(0, -.5); s.lineTo(.62, -.5); s.absarc(.62, 0, .5, -Math.PI / 2, Math.PI / 2); s.lineTo(0, .5); const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 8 }); return merged([[g, CHROME]]); };
const lockG = () => merged([[new THREE.BoxGeometry(.62, .46, .05), CHROME, mtx(0, -.48, .025)], [new THREE.BoxGeometry(.40, .52, .07), CHROME, mtx(0, -.08, .035)], ...[[-.27, -.67], [.27, -.67], [-.27, -.29], [.27, -.29], [-.22, .14], [.22, .14], [0, .2]].map(([x, y]) => disc(.10, x, y, .035, .07)), disc(.17, 0, -.12, .09, .10), [new THREE.BoxGeometry(.17, .46, .08), 0xd2d6da, mtx(0, -.22, .12)], knob(.075, 0, -.12, .16), knob(.05, 0, -.47, .07, 0x1a1c1f), ...[[-.27, -.67], [.27, -.67], [-.22, .14], [.22, .14]].map(([x, y]) => knob(.04, x, y, .08))]);
const claspG = () => merged([[new THREE.BoxGeometry(.20, .66, .06), CHROME, mtx(0, -.18, .03)], ...[[-.11, .12], [.11, .12], [-.11, -.40], [.11, -.40], [0, .18], [0, -.52]].map(([x, y]) => disc(.075, x, y, .035, .07)), disc(.12, 0, -.06, .08, .09), [new THREE.BoxGeometry(.11, .34, .07), 0xd2d6da, mtx(0, -.20, .10)], knob(.055, 0, -.06, .14)]);
/* a hanging handle, and the long one on the short side of the big trunk */
const gripG = () => merged([[new THREE.TorusGeometry(.36, .075, 10, 22, Math.PI).rotateZ(Math.PI), HIDE, mtx(0, 0, .10, 1, .78, 1)], ...[-1, 1].flatMap(s => [disc(.10, s * .36, .02, .05, .09), knob(.06, s * .36, .02, .15)]), disc(.13, 0, .05, .04, .08), [new THREE.BoxGeometry(.16, .24, .07), CHROME, mtx(0, .04, .05)], knob(.05, 0, .10, .10)]);
const longGripG = () => merged([[new THREE.CapsuleGeometry(.17, 1.5, 6, 14).rotateZ(Math.PI / 2), HIDE, mtx(0, 0, .16, 1, 1, .8)], ...[-1, 1].flatMap(s => [[new THREE.BoxGeometry(.24, .46, .30), CHROME, mtx(s * .62, 0, .15)], disc(.12, s * .62, .24, .06, .1), disc(.12, s * .62, -.24, .06, .1), knob(.06, s * .62, 0, .31)])]);
const labelG = () => merged([[new THREE.BoxGeometry(.66, .46, .05), HIDE, mtx(0, 0, .025)], [new THREE.BoxGeometry(.46, .26, .02), 0x3a3d44, mtx(0, 0, .055)], ...Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 4, k = Math.floor(a), f = a - k, p = [[-.29 + .58 * f, .195], [.29, .195 - .39 * f], [.29 - .58 * f, -.195], [-.29, -.195 + .39 * f]][k]; return knob(.017, p[0], p[1], .055); })]);
const onTrunk = (key, geo, x, y, z, k = 1) => stamp('trunk-' + key, geo, 'chrome', mtx(x, y, z, k, k, k));
/* one trunk: w wide, d deep, from y up, h high. band and slat: where the dark lid band and the pale leather strap run, 0 to 1 */
function trunk(w, d, y, h, { e = .19, band: lid, slat, face = [], big = .05 } = {}) {
  box(w, h, d, 0, y, 0, HIDE, 'dark'); box(w - .3, .02, d - .3, 0, y + h, 0, 0x54524f, 'plain');
  for (let s = 0; s < 4; s++) quarter(s, () => { const L = s % 2 ? d : w, q = (s % 2 ? w : d) / 2, W = L - 2 * e, H = h - 2 * e, riv = (x, Y, r, z) => stamp('rivet', rivetG, 'chrome', mtx(x, Y, z, r, r, r), false);
    const g = new THREE.PlaneGeometry(W, H), u = g.attributes.uv; g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: 4 }, (_, i) => [(1 - u.getX(i)) * W / 10, (1 - u.getY(i)) * H / 10, 0]).flat(), 3)); for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) * W / TILE, u.getY(i) * H / TILE); put(g, 'trunk', 0, mtx(0, y + h / 2, q + .012), 0);
    /* strips of light just inside the frame */ for (const k of [-1, 1]) { box(.042, H, .03, k * (W / 2 - .021), y + e, q + .012, 0xffe2a8, 'trunkLight'); box(W, .042, .03, 0, k < 0 ? y + e : y + h - e - .042, q + .012, 0xffe2a8, 'trunkLight'); }
    /* raised frame of dark leather */ for (const Y of [y, y + h - e]) box(L + .08, e, .05, 0, Y, q + .015, HIDE, 'dark'); for (const k of [-1, 1]) box(e + .04, h, .05, k * (L / 2 - e / 2 + .02), y, q + .015, HIDE, 'dark');
    const n = Math.round(L / .42); for (let i = 1; i < n; i++) for (const Y of [y + e / 2, y + h - e / 2]) riv(-L / 2 + i * L / n, Y, Y > y + h / 2 ? big : .026, q + .04); if (s < 2) { const m = Math.round(H / .2); for (let i = 0; i < m; i++) for (const k of [-1, 1]) riv(k * (L / 2 - e / 2), y + e + (i + .5) * H / m, .017, q + .04); }
    if (slat) { const Y = y + h * slat; box(L - .1, .20, .045, 0, Y - .10, q + .012, SLAT, 'strap'); for (const k of [-1, 1]) stamp('trunk-tab', tabG, 'chrome', mtx(k * (L / 2 + .045), Y, q + .055, -k * .46, .30, .03)); }
    if (lid) { const Y = y + h * lid; box(L - .1, .26, .05, 0, Y - .13, q + .012, HIDE, 'dark'); for (let i = 1; i < n; i++) riv(-L / 2 + i * L / n, Y, .055, q + .062); for (const k of [-1, 1]) stamp('trunk-tab', tabG, 'chrome', mtx(k * (L / 2 + .045), Y, q + .06, -k * .52, .32, .03)); }
    /* metal corners */ const c = Math.min(.34, h * .26); for (const k of [-1, 1]) for (const Y of [y + c * .40, y + h - c * .40]) stamp('trunk-tab', tabG, 'chrome', mtx(k * (L / 2 + .05), Y, q + .045, -k * c * 1.1, c * .8, .035));
    const Y = y + h * (lid || .5); for (const [what, x, dy = 0, k = 1] of face[s % 2] || []) onTrunk(what, { lock: lockG, clasp: claspG, grip: gripG, long: longGripG, label: labelG }[what], x, Y + dy, q + (what === 'lock' || what === 'clasp' ? .05 : .015), k); });
}
function trunkTower() {
  const X = -18.7, Z = 17.3; blockR(X, Z, 5.4, 5.9);
  at(X, 0, Z, 0, () => { box(5.36, .5, 5.86, 0, 0, 0, HIDE, 'dark');
    const LOCKS = [['lock', 0], ['clasp', -1.75], ['clasp', 1.75]], CASE = k => [['grip', 0, .05, k], ['clasp', -1.55 * k, .12, .55 * k], ['clasp', 1.55 * k, .12, .55 * k]];
    trunk(5.3, 5.8, .42, 3.75, { band: .80, slat: .27, face: [LOCKS, [['long', -.5, -1.05], ['label', 1.75, -.62]]] });
    trunk(5.3, 5.8, 4.17, 3.95, { band: .84, slat: .45, face: [[['label', 1.7, -.62]], LOCKS] });
    at(-.05, 0, -.05, 0, () => trunk(4.95, 5.45, 8.12, 1.42, { face: [CASE(1), CASE(1)] }));
    at(-.3, 0, -.35, 0, () => { trunk(4.0, 4.4, 9.54, 1.06, { e: .15, big: .04, face: [CASE(.8), CASE(.8)] }); trunk(3.7, 4.05, 10.6, 1.45, { e: .15, big: .04, face: [CASE(.8), CASE(.8)] }); });
    at(-.4, 0, -.5, 0, () => trunk(2.45, 2.75, 12.05, .88, { e: .13, big: .034, face: [[['clasp', -.7, .1, .42], ['clasp', .7, .1, .42], ['clasp', 0, .1, .5]], [['grip', 0, .02, .6]]] }));
    lamp(0, 3.5, '255,206,128', 3.4, .95); lamp(-1.9, 3.6, '255,206,128', 2.4, .6); lamp(1.9, 3.6, '255,206,128', 2.4, .6); });
}

/* ---------- blocks behind the theatre row ---------- */
/* the L-shaped tower whose two inner walls carry very tall screens */
function screenTower() {
  const x0 = -15.0, xi = -11.75, x1 = -8.55, z0 = 5.35, zi = 7.7, z1 = 12.6, H0 = 6.4, H = 13.2, C = 0xb3a58e; blockR((x0 + xi) / 2, (z0 + z1) / 2, xi - x0, z1 - z0); blockR((xi + x1) / 2, (z0 + zi) / 2, x1 - xi, zi - z0);
  const wing = (a, b, c, d, y0, y1, col, m, sides, o) => at((a + b) / 2, 0, (c + d) / 2, 0, () => { box(b - a, y1 - y0, d - c, 0, y0, 0, col, m); for (let s = 0; s < 4; s++) if (sides[s]) quarter(s, () => wall((s % 2 ? d - c : b - a) - .15, (s % 2 ? b - a : d - c) / 2, y0 + .15, y1 - .15, s < 2, o)); });
  const lo = { bay: .44, fl: .6, ww: .27, wh: .38, T: 0xc4b8a2, P: 0x33383b, piers: 1, pierC: 0xc4b8a2 }; wing(x0, xi, z0, z1, 0, H0, C, 'stone', [1, 1, 1, 1], lo); wing(xi, x1, z0, zi, 0, H0, 0x8d8474, 'stone', [1, 1, 1, 0], { ...lo, T: 0x9c937f, pierC: 0x9c937f });
  wing(x0, xi, z0, z1 - .5, H0, H, 0x2a2e35, 'dark', [0, 0, 0, 0], lo); wing(xi, x1 - .3, z0, zi, H0, H - .45, 0x2a2e35, 'dark', [0, 0, 0, 0], lo);
  /* slate-blue glass on the outer walls */ sheet(z1 - .5 - z0 - .1, H - H0, x0 - .012, H0, (z0 + z1 - .5) / 2, 11, 11, 0x5a7c9a, 'curtain', -Math.PI / 2); sheet(xi - x0 - .1, H - H0, (x0 + xi) / 2, H0, z1 - .488, 8, 11, 0x5a7c9a); sheet(x1 - x0 - .4, H - H0 - .45, (x0 + x1) / 2 - .15, H0, z0 - .012, 15, 10, 0x5a7c9a, 'curtain', Math.PI); sheet(zi - z0 - .1, H - H0 - .45, x1 - .288, H0, (z0 + zi) / 2, 6, 10, 0x5a7c9a, 'curtain', Math.PI / 2);
  for (let i = 0; i <= 8; i++) box(.05, H - H0, .06, x0 + .05 + i * (xi - x0 - .1) / 8, H0, z1 - .47, 0x4a515a, 'metal');
  /* the pair of tall screens meeting in the inner corner, each with a bright steel edge */
  at(xi, 0, 0, Math.PI / 2, () => screen([[-(z1 - 1.05), 0], [-(zi + .35), 0]], H0 + .35, H - H0 - .75, 12, F.shoe, 1, { deep: .12, off: .13 })); screen([[xi + .4, zi], [x1 - .75, zi]], H0 + .35, H - H0 - 1.2, 16, F.silk, 1, { deep: .12, off: .13 });
  for (const [x, z] of [[xi + .06, z1 - .75], [xi + .06, zi + .16], [x1 - .5, zi + .06]]) box(.1, H - H0 - .3, .1, x, H0 + .1, z, 0x9aa1a7, 'metal'); for (const y of [H0 + .06, H - .28]) box(.12, .09, z1 - zi - .7, xi + .06, y, (z1 + zi) / 2 - .28, 0x9aa1a7, 'metal'); for (const y of [H0 + .06, H - .72]) box(x1 - xi - .5, .09, .12, (x1 + xi) / 2 - .2, y, zi + .06, 0x9aa1a7, 'metal');
  /* roof railings, stage lights, plant */ at((x0 + xi) / 2, 0, (z0 + z1 - .5) / 2, 0, () => roof(xi - x0, z1 - .5 - z0, H, 0x3a4048, { boxes: 3, gravel: 0x6f7174 })); at((xi + x1 - .3) / 2, 0, (z0 + zi) / 2, 0, () => roof(x1 - .3 - xi, zi - z0, H - .45, 0x3a4048, { boxes: 1, house: 0, gravel: 0x6f7174 })); for (let i = 0; i < 6; i++) { beam([xi + .02, H + .2, zi + .7 + i * .7], [xi + .34, H + .34, zi + .7 + i * .7], .025, STEEL, 'metal'); box(.08, .07, .12, xi + .36, H + .27, zi + .7 + i * .7, DARK, 'metal'); }
  lamp(xi + 1.5, zi + 1.4, '220,80,220', 3, .5);
}
function leftSkyline() {
  /* dark brick block and the slim grey tower */
  masonry(-18.1, 11.35, 4.4, 3.5, 9.0, { c: 0x5d4334, T: 0x7d6650, bay: .52, fl: .66, shop: [3], piers: 1, pierC: 0x4f392d, roof: { boxes: 3 } }); at(-18.4, 9.15, 11.1, 0, () => { box(2.2, 1.1, 1.8, 0, 0, 0, 0x5d4334, 'brick'); box(2.3, .07, 1.9, 0, 1.1, 0, 0x8b8f92, 'plain'); });
  blockR(-17.85, 7.05, 3.7, 3.4); at(-17.85, 0, 7.05, 0, () => { const w = 3.7, d = 3.4, H = 14.1, C = 0x9d9b95; box(w, H, d, 0, 0, 0, C); for (let s = 0; s < 4; s++) quarter(s, () => { const L = s % 2 ? d : w, q = (s % 2 ? w : d) / 2; wall(L - .1, q, 1.5, H - .5, s < 2, { bay: .42, fl: .6, ww: .24, wh: .4, T: 0xb1aea6, P: 0x3d4347, piers: 1, pierC: 0xb4b2ab }); if (s > 1) shops(L, q, 1.3, { pier: 0x7f7d77 }); }); cornice(w, d, H, 0xb4b2ab, .7); roof(w, d, H + .05, C, { boxes: 2, house: 0 }); box(2.1, 1.25, 1.9, -.25, H, -.2, 0xaaa8a1, 'plain'); box(2.2, .08, 2.0, -.25, H + 1.25, -.2, 0x8b8f92, 'plain'); for (let i = 0; i < 3; i++) cyl(.05, .3 + i * .15, -.8 + i * .4, H + 1.3, -.2, STEEL, 'metal', 8); });
  /* blue-green glass tower with pale striped shoulders and a stepped crown */
  const X = -15.7, Z = -2.35; blockR(X, Z, 6.0, 6.0); at(X, 0, Z, 0, () => { const G = 0x5f9fb0, S = 0xb9c1c2, tier = (w, y0, y1, k, cz = 1) => { box(w - .1, y1 - y0, w - .1, 0, y0, 0, 0x23383f, 'dark'); for (let s = 0; s < 4; s++) quarter(s, () => { const q = w / 2, n = Math.round((y1 - y0) / .5), f = (y1 - y0) / n, c = w * k; sheet(c, y1 - y0, 0, y0, q + .03, Math.round(c / .34), n, G); box(.07, y1 - y0, .1, -c / 2, y0, q, 0x8fa0a3, 'metal'); box(.07, y1 - y0, .1, c / 2, y0, q, 0x8fa0a3, 'metal'); if (s < 2) for (let i = 1; i < 6; i++) box(.025, y1 - y0, .05, -c / 2 + i * c / 6, y0, q + .03, 0x55747b, 'metal');
          /* striped shoulders: pale bands over dark glass */ const e = (w - c) / 2; for (const t of [-1, 1]) { sheet(e, y1 - y0, t * (w - e) / 2, y0, q - .02, 3, n, 0x4a7585); for (let i = 0; i < n; i++) { if (s > 1 && i % 2) continue; box(e + .04, f * .5, .08, t * (w - e) / 2, y0 + i * f, q - .02, S, 'plain'); } } }); };
      tier(6.0, 1.6, 9.6, .52); box(6.1, .16, 6.1, 0, 9.55, 0, S, 'plain'); box(5.9, .5, 5.9, 0, 9.1, 0, 0x39454a, 'dark'); tier(5.4, 9.7, 14.5, .5); box(5.5, .2, 5.5, 0, 14.45, 0, S, 'plain');
      /* the notched front corner: a dark glass prow up to a small arched head */ for (const [a, y0, y1] of [[3.0, 1.6, 9.5], [2.7, 9.7, 13.6]]) { box(.72, y1 - y0, .72, a - .3, y0, a - .3, 0x1f3a44, 'dark'); at(a - .3, 0, a - .3, 0, () => { sheet(.6, y1 - y0, 0, y0, .372, 2, Math.round((y1 - y0) / .5), 0x1e4a58); sheet(.6, y1 - y0, .372, y0, 0, 2, Math.round((y1 - y0) / .5), 0x1e4a58, 'curtain', Math.PI / 2); box(.82, .1, .82, 0, y1, 0, S, 'plain'); }); }
      /* crown: two pale steps, louvres, open frame on top */ box(4.7, .9, 4.7, 0, 14.6, 0, 0xa7b0b2, 'plain'); for (let s = 0; s < 4; s++) quarter(s, () => { for (let i = 0; i < 11; i++) box(.22, .6, .05, -2.0 + i * .4, 14.75, 2.35, 0x4c5a60, 'metal'); }); box(4.8, .1, 4.8, 0, 15.5, 0, S, 'plain'); box(3.7, .8, 3.7, 0, 15.6, 0, 0xb3bbbc, 'plain'); box(3.8, .08, 3.8, 0, 16.4, 0, S, 'plain');
      for (const a of [-1, 1]) for (const b of [-1, 1]) { box(1.2, .5, .1, a * 1.25, 16.48, b * 1.85, 0xc3cacb, 'plain'); box(.1, .5, 1.2, a * 1.85, 16.48, b * 1.25, 0xc3cacb, 'plain'); } box(2.2, .3, 1.8, 0, 16.48, 0, 0x7d878b, 'metal'); for (const x of [-.6, .6]) cyl(.3, .06, x, 16.78, 0, 0x3b4044, 'metal', 16);
      box(6.0, 1.6, 6.0, 0, 0, 0, 0xa8aeb0, 'plain'); quarter(3, () => shops(6, 3, 1.5, { pier: 0x7f878a })); quarter(2, () => shops(6, 3, 1.5, { pier: 0x7f878a })); quarter(0, () => shops(6, 3, 1.5, { pier: 0x7f878a, names: ['shoes', 'coffee', 'books'] })); });
  /* its grey stone annexe with a glass front */
  blockR(-11.6, -2.6, 2, 3.6); at(-11.6, 0, -2.6, 0, () => { box(2.1, 5.4, 3.6, 0, 0, 0, 0xa3a5a3); quarter(0, () => sheet(1.5, 3.4, 0, 1.6, 1.81, 4, 6, 0x2f6f6a)); quarter(1, () => sheet(2.6, 1.9, 0, 3.2, 1.06, 7, 3, 0x2f6f6a)); roof(2.1, 3.6, 5.4, 0xa3a5a3, { boxes: 2, house: 0 }); });
  /* the low building with bands of cyan light */
  const cx = -8.4, cz = -1.5; blockR(cx, cz, 4.3, 5.3); at(cx, 0, cz, 0, () => { const w = 4.3, d = 5.3, N = 0x232b3b, CY = 0x35d8f2; box(w, 2.9, d, 0, 0, 0, N, 'dark'); box(w + .1, .12, d + .1, 0, 2.9, 0, 0x55606f, 'metal'); for (let s = 0; s < 2; s++) quarter(s, () => { const L = s ? d : w, q = (s ? w : d) / 2, n = Math.round(L / .42); shops(L, q, 1.05, { names: s ? ['gifts', 'coffee', 'music'] : ['gifts'], pier: 0x2a3344, hue: [0x1d6f8a], awn: 0, tint: '110,215,255' }); for (let i = 0; i <= n; i++) if (s) { box(.14, 1.75, .22, -L / 2 + .07 + i * (L - .14) / n, 1.1, q + .06, 0x2e3a55, 'paint'); box(.03, 1.6, .02, -L / 2 + .07 + (i + .5) * (L - .14) / n, 1.15, q + .02, CY, 'glowsoft'); } });
    screen([[-w / 2 + .5, d / 2], [w / 2 - .35, d / 2]], 1.3, 1.5, 19, F.sparkle, 1, { deep: .12, off: .13 });
    /* set-back upper floors: three glowing bands on the long side, a tall screen on the corner */
    at(-.35, 0, -.25, 0, () => { const W = 3.2, D = 4.4; box(W, 2.5, D, 0, 3.0, 0, 0x1d2736, 'dark'); quarter(1, () => { for (let i = 0; i < 3; i++) { box(D - .1, .4, .06, 0, 3.2 + i * .78, W / 2 + .01, CY, 'glowsoft'); box(D - .1, .05, .09, 0, 3.17 + i * .78, W / 2 + .01, 0xb9f6ff, 'glowsoft'); box(D + .02, .24, .1, 0, 3.66 + i * .78, W / 2, 0x27344a, 'paint'); } }); screen([[-W / 2 + .12, D / 2], [W / 2 - .12, D / 2]], 3.25, 2.0, 7, F.luxury, 1, { deep: .1, off: .1 }); roof(W, D, 5.5, 0x4a5563, { boxes: 3, house: 0 }); });
    lamp(.6, d / 2 + .9, '80,205,255', 3.6, .95); lamp(w / 2 + 1, 0, '70,200,255', 3.8, .95); lamp(w / 2 + 1, -2, '90,170,255', 2.6, .7); });
  /* slim red-brown tower: polished granite front with a dark slot, dark glass side */
  blockR(-10.6, -8.75, 3.4, 3.4); at(-10.6, 0, -8.75, 0, () => { const w = 3.3, H = 12.4, P = 0xa8786a; box(w - .06, H, w - .06, 0, 0, 0, 0x2a2224, 'dark'); quarter(0, () => { box(1.15, H + .7, .2, -w / 2 + .56, 0, w / 2 - .06, P, 'plain'); box(1.15, H + .7, .2, w / 2 - .56, 0, w / 2 - .06, P, 'plain'); sheet(1.0, H - 1.6, 0, 1.5, w / 2 - .02, 3, 19, 0x3a2a2c); box(1.1, .9, .22, 0, H - .2, w / 2 - .06, P, 'plain'); for (let i = 0; i < 17; i++) for (const s of [-1, 1]) box(1.1, .012, .01, s * (w / 2 - .56), 1.4 + i * .66, w / 2 + .042, 0x8c6156, 'plain'); });
    quarter(1, () => { sheet(w - .5, H - 1.4, .2, 1.4, w / 2, 9, 19, 0x4a3238); for (let i = 0; i <= 9; i++) box(.035, H - 1.4, .07, -w / 2 + .45 + i * (w - .5) / 9, 1.4, w / 2, 0x54383a, 'metal'); box(.42, H + .7, .2, -w / 2 + .2, 0, w / 2 - .06, P, 'plain'); }); for (const s of [2, 3]) quarter(s, () => sheet(w, H - 1.4, 0, 1.4, w / 2, 9, 19, 0x4a3238));
    box(w, .7, w, 0, H, 0, 0x8c6156, 'plain'); put(memo('ny-barrel', () => new THREE.CylinderGeometry(.5, .5, 1, 18, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2).rotateX(0)), 'plain', P, mtx(-w / 2 + .56, H + .7, 0, 1.12, .7, w)); roof(w, w, H + .7, 0x8c6156, { boxes: 1, house: 0 }); quarter(0, () => shops(w, w / 2 + .05, 1.3, { pier: P, names: ['shoes'] })); quarter(1, () => shops(w, w / 2 + .05, 1.3, { pier: P, names: ['hotel', 'coffee'] }));
    /* a round lit sign on the corner */ cyl(.34, 2.3, w / 2 + .1, 1.7, w / 2 + .1, 0x15181c, 'dark', 20); const R = Array.from({ length: 13 }, (_, i) => { const a = -1.0 + i * .30; return [w / 2 + .1 + Math.sin(a) * .345, w / 2 + .1 + Math.cos(a) * .345]; }); screen(R, 1.85, 2.0, 7, F.silk, 0, { frame: 0, off: .012 }); lamp(w / 2 + .6, w / 2 + .6, '110,170,255', 2.4, .7); });
  /* the red diner building with lit signs */
  blockR(-7.9, -5.75, 2.9, 2.6); at(-7.95, 0, -5.75, 0, () => { const w = 2.7, d = 2.5; box(w, 3.0, d, 0, 0, 0, 0x4a2622, 'brick'); cornice(w, d, 3.0, 0x7d5a48, .8); roof(w, d, 3.05, 0x4a2622, { boxes: 1, house: 0 }); quarter(1, () => { shops(d, w / 2, 1.15, { names: ['pizza', 'bagels'], hue: [0xa3201c], awn: 1 }); for (let i = 0; i < 4; i++) win(-.9 + i * .6, 1.55, w / 2, .4, .7, 1, 0xd9b98c, 0xc9973f); box(d, .3, .1, 0, 2.42, w / 2 + .02, 0xc01a1e, 'glowsoft'); gold([[-d / 2, w / 2 + .1], [d / 2, w / 2 + .1]], 2.38, 14); gold([[-d / 2, w / 2 + .1], [d / 2, w / 2 + .1]], 2.76, 14); }); quarter(0, () => { shops(w, d / 2, 1.15, { names: ['pizza'], hue: [0xa3201c] }); });
    for (const [x, y, z, W, r] of [[.5, 4.0, .55, 1.9, Math.PI / 4], [.2, 3.5, -.7, 1.4, Math.PI / 2]]) at(x, 0, z, r, () => { box(W + .08, W * .3, .14, 0, y - W * .15, -.09, DARK, 'dark'); sign('diner', 0, y, -.01, W, W * .27); for (const s of [-1, 1]) beam([s * W * .35, 3.0, -.1], [s * W * .35, y, -.1], .05, 0x3a3f44, 'metal'); }); lamp(w / 2 + 1, 0, '255,90,60', 3, .9); });
  /* pale low house, beige masonry tower and filler blocks up the avenue */
  masonry(-9.55, -12.2, 2.9, 2.7, 4.5, { c: 0xb9b3a6, m: 'stone', T: 0xcfc8b9, bay: .56, fl: .78, wh: .46, shop: [0, 1], names: ['books', 'deli'] });
  masonry(-12.2, -15.8, 3.6, 3.2, 10.2, { c: 0xb39e7d, m: 'stone', T: 0xcab691, bay: .5, fl: .64, shop: [1], belts: 5, roof: { boxes: 2 } }); at(-12.4, 10.3, -15.9, 0, () => { box(1.8, 1.0, 1.6, 0, 0, 0, 0xa8926f); box(1.95, .1, 1.75, 0, 1.0, 0, 0xcab691, 'plain'); });
  masonry(-11.95, -19.7, 4.3, 3.3, 5.4, { c: REDBR, shop: [1], names: ['deli', 'coffee'] }); masonry(-18.7, -9.6, 5.4, 5.0, 6.6, { c: 0x7a5440, T: 0xb59f80, piers: 1, pierC: 0x6b4838, shop: [3], roof: { boxes: 3 } }); masonry(-19.6, -17.6, 3.6, 7.0, 3.4, { c: 0x8e4030, T: 0xc2b195, bay: .58, fl: .82, shop: [3, 2], sides: [1, 0, 1, 1], roof: { boxes: 3 } }); masonry(-16.4, -17.6, 2.6, 7.0, 2.7, { c: LIMESTONE, m: 'stone', T: 0xcdbb98, bay: .56, fl: .8, shop: [2], sides: [1, 1, 1, 0], roof: { boxes: 2 } });
}

/* ---------- the island behind the slim tower: green glass tower and masonry ---------- */
function middle() {
  const X = .75, Z = -8.3, w = 4.0, d = 4.2; blockR(X, Z, w, d); at(X, 0, Z, 0, () => { const H = 19.2, G = 0x5fa595; box(w - .1, H, d - .1, 0, 0, 0, 0x18302c, 'dark');
    /* the right-hand part stops lower; the left part rises into a glass screen wall */
    for (let s = 0; s < 4; s++) quarter(s, () => { const L = s % 2 ? d : w, q = (s % 2 ? w : d) / 2; sheet(L, H - 2.4, 0, 2.4, q, Math.round(L / .32), 31, G); if (s < 2) { for (let i = 0; i <= 12; i++) box(.028, H - 2.4, .06, -L / 2 + .02 + i * (L - .04) / 12, 2.4, q, 0x3f7f74, 'metal'); for (let i = 0; i < 8; i++) box(L * (.35 + .4 * ((i * 7) % 5) / 5), .07, .08, L * (((i * 3) % 5) / 5 - .4) * .35, 9.4 + i * 1.18, q + .01, 0x9fd8cc, 'glowsoft'); } for (const e of [-1, 1]) box(.12, H, .12, e * (L / 2 - .05), 0, q - .04, 0x7fa39c, 'metal'); });
    box(w * .62, 1.7, d, -w * .19, H, 0, 0x1d3a36, 'dark'); at(-w * .19, 0, 0, 0, () => { for (let s = 0; s < 4; s++) quarter(s, () => { const L = s % 2 ? d : w * .62, q = (s % 2 ? w * .62 : d) / 2 + .012; sheet(L, 1.7, 0, H, q, Math.round(L / .32), 3, 0x3c8577); box(L + .05, .08, .1, 0, H + 1.7, q, 0xa9cfc7, 'metal'); }); roof(w * .62 - .2, d - .2, H + 1.6, 0x6f7a78, { boxes: 2, house: 0, par: .12 }); }); at(w * .31, 0, 0, 0, () => roof(w * .38, d, H, 0x6f7a78, { boxes: 0, house: 0 }));
    /* lattice mast on the left corner, thin rod behind */ for (const a of [-1, 1]) for (const b of [-1, 1]) beam([-w / 2 + .3 + a * .12, H + 1.7, d / 2 - .3 + b * .12], [-w / 2 + .3, H + 3.2, d / 2 - .3], .025, 0xd9dde0, 'metal'); for (let i = 0; i < 4; i++) { const r = .24 * (1 - i / 4.6); box(r, .018, r, -w / 2 + .3, H + 1.85 + i * .3, d / 2 - .3, 0xc8322b, 'metal'); } cyl(.012, 1.7, -.3, H + 1.7, -1.2, 0xd9dde0, 'metal', 6); bulb(-w / 2 + .3, H + 3.25, d / 2 - .3, 0xff3020, 1.5, 2);
    screen([[-1.2, d / 2], [.2, d / 2]], 15.2, 1.25, 5, F.orb, 1, { deep: .1, off: .1 }); quarter(1, () => { screen([[-d / 2 + .25, w / 2], [d / 2 - .6, w / 2]], 2.9, 3.6, 4, F.runner, 1, { deep: .12, off: .13 }); });
    box(w + .1, .12, d + .1, 0, 2.4, 0, 0x9fb3ae, 'metal'); for (const s of [0, 1, 3]) quarter(s, () => { const L = s % 2 ? d : w; box(L, 1.1, .06, 0, 1.3, (s % 2 ? w : d) / 2, 0x1d2c2a, 'dark'); shops(L, (s % 2 ? w : d) / 2 + .02, 1.3, { pier: 0x4b6762, names: ['coffee', 'gifts', 'shoes'], awn: 0 }); }); lamp(w / 2 + 1, .5, '255,160,60', 3.4, .9); });
  masonry(.35, -14.35, 4.4, 3.9, 9.6, { c: 0xa99476, m: 'stone', T: 0xc6b491, bay: .5, fl: .64, belts: 4, shop: [1, 3], names: ['deli', 'books'], roof: { boxes: 3 } }); at(2.55, 0, -14, Math.PI / 2, () => { screen([[-1.3, 0], [.7, 0]], 1.8, 2.5, 10, F.silk, 0, { deep: .12, off: .13 }); }); lamp(3.4, -14, '255,150,60', 2.6, .7);
  masonry(-.35, -19.35, 6.0, 4.1, 6.4, { c: 0x6e4434, T: 0xb7a486, shop: [1, 3], names: ['noodle', 'deli', 'coffee'], roof: { boxes: 3 } });
}

/* ---------- the podium wrapped in big curved screens, with the dark office tower on it ---------- */
function podium() {
  const X0 = 9.65, X1 = 20.0, Z0 = -12.4, Z1 = -.95, H = 5.0, K = 0x26292f; blockR((X0 + X1) / 2, (Z0 + Z1) / 2, X1 - X0, Z1 - Z0);
  plate(rounded([[X0, Z1, 1.1], [X1, Z1, 1.7], [X1, Z0], [X0, Z0]], 1), 0, H, K, 'dark'); const face = rounded([[X0, Z0 + .3], [X0, Z1, 1.1], [X1, Z1, 1.7], [X1, Z0 + 5.4]]); for (const [y, h, t, c] of [[0, .12, .06, 0x55585c], [1.34, .08, .12, 0x4a4f56], [4.62, .1, .1, 0x5b6168], [4.9, .16, .24, 0x6b7178]]) band(face, y, h, t, c, 'metal'); band(offset(face, -.1), 5.0, .3, .1, 0x4a4f56, 'metal');
  plate(rounded([[X0 + .3, Z1 - .3, .9], [X1 - .3, Z1 - .3, 1.4], [X1 - .3, Z0 + .3], [X0 + .3, Z0 + .3]], 1), H, H + .02, 0x74787b, 'plain'); for (const [x, z] of [[10.4, -4.6], [10.4, -7.4], [11.2, -11.4], [12.4, -11.4], [14.6, -11.2]]) { box(.6, .36, .5, x, H, z, 0x8d9398, 'metal'); cyl(.16, .03, x, H + .36, z, 0x3b4044, 'metal', 14); } beam([10.4, H + .12, -10.8], [10.4, H + .12, -3.6], .1, 0xa9aeb1, 'metal');
  /* shops all along, with lit name bands */
  at((X0 + X1) / 2 - .3, 0, Z1, 0, () => shops(X1 - X0 - 3.4, .02, 1.34, { bay: 1.16, pier: 0x3a3e45, names: ['noodle', 'gifts', 'pizza', 'coffee', 'music'], awn: 0, hue: [0x1d2a35, 0x5a1730] })); at(X1, 0, Z1 - 4.4, Math.PI / 2, () => shops(4.4, .02, 1.34, { pier: 0x3a3e45, names: ['gifts', 'coffee', 'bagels'], awn: 0, hue: [0x1d2a35] })); at(X0, 0, -7, -Math.PI / 2, () => shops(9.2, .02, 1.34, { pier: 0x3a3e45, names: ['pizza', null, 'gifts'], awn: .2 }));
  for (let i = 0; i < 4; i++) { const a = (i + .5) / 4 * Math.PI / 2; for (const [cx, r, s] of [[X1 - 1.7, 1.7, 1], [X0 + 1.1, 1.1, -1]]) at(cx + s * Math.sin(a) * r, 0, Z1 - r + Math.cos(a) * r, s * a, () => { stamp('shop', pane, 'shop', mtx(0, .6, .03, r * .34, .84, 1), false); box(.05, 1.2, .07, r * .19, .1, .02, 0x3a3e45, 'metal'); box(r * .36, .2, .05, 0, 1.08, .03, s > 0 ? 0x35d8f2 : 0xff5c9c, 'glowsoft'); }); }
  /* the wrap of screens: left corner, two flat ones, the big one round the right corner, one more */
  const seg = (P, sd, fm, mv) => screen(P, 1.62, 2.86, sd, fm, mv, { deep: .1, off: .13 }); seg(rounded([[X0, Z1 - 3.4], [X0, Z1, 1.1], [X0 + 1.25, Z1]]), 8, F.silk, 1); seg([[X0 + 1.45, Z1], [X0 + 4.1, Z1]], 13, F.beauty, 1); seg([[X0 + 4.3, Z1], [X0 + 6.7, Z1]], 9, F.luxury, 0); seg(rounded([[X0 + 6.9, Z1], [X1, Z1, 1.7], [X1, Z1 - 3.5]]), 6, F.shoe, 1); seg([[X1, Z1 - 3.7], [X1, Z1 - 5.9]], 10, F.orb, 0); at(X0, 0, -9, -Math.PI / 2, () => screen([[-2.4, 0], [1.6, 0]], 1.62, 2.86, 3, F.sparkle, 0, { off: .13 }));
  /* the dark brick house built into its far end, with posters */
  at(X1 - 1.6, 0, Z0 + 2.7, 0, () => { box(3.3, 5.7, 5.2, .02, 0, 0, 0x3b3634, 'brick'); quarter(1, () => { shops(5.2, 1.68, 1.25, { names: ['bagels', 'books', 'shoes', 'deli'], pier: 0x57504b }); wall(2.6, 1.67, 1.45, 5.3, 1, { bay: .5, fl: .74, T: 0x6d655e, P: 0x2c2f31, skip: () => 0 }); }); at(1.67, 0, 0, Math.PI / 2, () => { screen([[1.35, 0], [2.5, 0]], 1.55, 2.0, 17, F.mascot, 0, { off: .08 }); screen([[1.35, 0], [2.5, 0]], 3.75, 1.45, 3, F.drink, 0, { off: .08 }); }); cornice(3.3, 5.2, 5.7, 0x6d655e, .8); at(0, 0, 0, 0, () => roof(3.3, 5.2, 5.75, 0x3b3634, { boxes: 3 })); quarter(2, () => wall(3.0, 2.6, 1.5, 5.4, 0, { T: 0x6d655e })); });
  /* roof: plant, and the two high screens standing on the edge */
  at((X0 + X1) / 2, 0, Z1 - 1.4, 0, () => { for (const [x, z] of [[3.7, -.7], [2.9, -.7], [4.35, -2.2], [4.35, -3.0], [4.35, -4.4]]) { box(.6, .36, .5, x, H, z, 0x8d9398, 'metal'); cyl(.16, .03, x, H + .36, z, 0x3b4044, 'metal', 14); cyl(.13, .04, x, H + .36, z, 0x767c80, 'metal', 6); } beam([4.35, H + .12, -5.4], [4.35, H + .12, -1.6], .1, 0xa9aeb1, 'metal'); });
  const hi = rounded([[X0 + .15, Z1 - 3.9], [X0 + .15, Z1 - .15, 1.5], [X0 + 3.6, Z1 - .15]]), hi2 = rounded([[X0 + 4.0, Z1 - .1], [X0 + 6.4, Z1 - .5, .8], [X0 + 8.4, Z1 - .85]]); screen(hi, 5.55, 3.4, 5, F.nap, 1, { deep: .18, off: .05 }); screen(hi2, 5.5, 2.0, 3, F.sparkle, 1, { deep: .16, off: .05 });
  for (const [P, h] of [[hi, 8.7], [hi2, 7.3]]) { const A = offset(P, -.18), B = offset(P, -.75); for (let i = 0; i < P.length; i += Math.max(1, Math.floor(P.length / 7))) { beam([A[i][0], H, A[i][1]], [A[i][0], h, A[i][1]], .06, 0x3a3f44, 'metal'); beam([B[i][0], H, B[i][1]], [A[i][0], h - .7, A[i][1]], .045, 0x3a3f44, 'metal'); } }
  for (const [x, z, c, r, a] of [[X0 + .4, Z1 + 1.1, '190,80,255', 3.6, .95], [X0 + 3, Z1 + 1.2, '255,150,170', 2.8, .7], [X0 + 5.6, Z1 + 1.2, '255,180,90', 2.8, .7], [X1 - .4, Z1 + .9, '255,60,170', 4.2, .98], [X1 + 1.0, Z1 - 3, '230,80,220', 3, .85], [X1 + 1, Z1 - 7.6, '255,140,120', 2.6, .65], [X0 - .9, -5.5, '150,90,255', 3, .8], [X0 - .9, -9.4, '80,220,200', 2.6, .6]]) lamp(x, z, c, r, a);
  /* the tower: dark steel and glass, a notch on the right side, a solid band and a deep parapet on top, thin mast */
  at(14.5, 0, -6.55, 0, () => { const w = 6.9, d = 6.3, y0 = 5.0, H = 22.4, n = 27, G = 0x66788c; box(w - .1, H - y0, d - .1, 0, y0, 0, 0x14171b, 'dark'); for (let s = 0; s < 4; s++) quarter(s, () => { const L = s % 2 ? d : w, q = (s % 2 ? w : d) / 2, hs = H - y0 - 1.7, bays = Math.round(L / .33); sheet(L, hs, 0, y0, q, bays, n, G, s < 2 ? 'towerGlow' : 'curtain'); const st = s < 2 ? 1 : 3; for (let i = 0; i <= bays; i += st) box(.035, hs, .075, -L / 2 + i * L / bays, y0, q + .01, 0x3d4650, 'metal'); for (let k = 0; k <= n; k += st) box(L + .04, .06, .05, 0, y0 + k * hs / n, q, 0x313941, 'metal');
        box(L + .06, 1.7, .06, 0, H - 1.7, q, 0x23272d, 'metal'); if (s < 2) for (let i = 0; i <= bays; i++) box(.05, 1.6, .08, -L / 2 + i * L / bays, H - 1.68, q + .02, 0x363d46, 'metal'); });
    /* the recessed dark strip on the right-hand side */ quarter(1, () => { box(.5, H - y0 + .02, .1, -.95, y0, w / 2 + .02, 0x0d0f12, 'dark'); for (const e of [-1.24, -.66]) box(.1, H - y0, .2, e, y0, w / 2 + .04, 0x454e58, 'metal'); });
    box(w + .1, .08, d + .1, 0, H, 0, 0x5b636b, 'metal'); roof(w, d, H + .02, 0x2b3036, { boxes: 0, house: 0, par: .3, gravel: 0x74777a }); box(3.4, .95, 1.9, .5, H, -.3, 0x8b9094, 'metal'); box(3.5, .06, 2.0, .5, H + .95, -.3, 0x6b7074, 'metal'); for (const x of [-.4, .5, 1.4]) { cyl(.32, .08, x, H + 1.0, -.3, 0x4a4f53, 'metal', 18); cyl(.26, .09, x, H + 1.0, -.3, 0x23272b, 'metal', 6); } for (let i = 0; i < 5; i++) box(.4, .28, .34, -2.6 + i * .62, H + .04, 1.9, 0x9aa0a4, 'metal'); beam([-2.8, H + .2, -2], [2.6, H + .2, -2], .14, 0xa9aeb1, 'metal');
    /* mast */ cyl(.16, .5, -2.2, H, .9, 0xc4c9cc, 'metal', 10, .7); cyl(.07, 1.6, -2.2, H + .5, .9, 0xe4e7e8, 'metal', 10, .7); cyl(.035, 1.5, -2.2, H + 2.1, .9, 0xe4e7e8, 'metal', 8, .5); for (let i = 0; i < 4; i++) box(.3 - i * .05, .02, .02, -2.2, H + 1.1 + i * .4, .9, 0xc4c9cc, 'metal'); bulb(-2.2, H + 3.7, .9, 0xff3020, 1.7, 2); });
}
/* beige and brown blocks at the far right, behind the side street */
function rightBlocks() {
  masonry(11.35, -19.35, 4.3, 4.3, 9.4, { c: 0xa9a08e, m: 'stone', T: 0xc0b7a3, bay: .62, fl: .68, ww: .24, shop: [0, 3], names: ['books', 'hotel'], roof: { boxes: 3 } }); masonry(14.65, -19.6, 2.1, 3.9, 3.7, { c: 0x8a3b29, T: 0xb9a78e, shop: [0], names: ['pizza', 'deli'], sides: [1, 0, 1, 0] });
  const X = 18.25, Z = -19.3; masonry(X, Z, 4.9, 4.4, 9.2, { c: 0x7b5743, T: 0xcdb999, bay: .5, fl: .72, ww: .24, wh: .44, h0: 1.3, shop: [0, 1], names: ['hotel', 'coffee', 'shoes', 'deli'], corn: 0xcdb999, cs: 1.5, roof: { boxes: 4, gravel: 0xa39c90 } });
  /* pale stone corners, base floor and top floor */ at(X, 0, Z, 0, () => { for (const [y, h] of [[1.32, .9], [7.4, 1.4]]) for (let s = 0; s < 4; s++) quarter(s, () => { const L = s % 2 ? 4.4 : 4.9, q = (s % 2 ? 4.9 : 4.4) / 2, n = Math.round((L - .16) / .5), g = (L - .16) / n; for (let i = 0; i <= n; i++) box(.2, h, .035, -L / 2 + .08 + i * g, y, q + .008, 0xc3ae8c, 'plain'); box(L + .04, .1, .08, 0, y + h, q, 0xcdb999, 'plain'); }); for (const x of [-1.6, -.6]) box(.7, .7, .6, x, 9.4, -.9, 0xa8a39a, 'plain'); box(1.5, 1.2, 1.2, 1.0, 9.4, -1, 0xb4a992, 'plain'); });
  lamp(13, -16.2, '255,190,110', 2.4, .6); lamp(18, -16.2, '255,190,110', 2.4, .6); lamp(21, -19, '255,190,110', 2, .6);
}

/* ---------- Christmas: tree, market, lights ---------- */
signBoard('signNewYork', ['Pancakes', 'Hot chestnuts', 'Hot chocolate', 'Gingerbread', 'Wooden toys', 'Baubles', 'Cheese', 'Warm cider']);
const TREE = [18.3, 9.15];
function wire(a, b, sag, n, s = .9, cs = WARM) { const N = 12, P = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t) + .03, a[2] + (b[2] - a[2]) * t]; for (let i = 0; i < N; i++) beam(P(i / N), P((i + 1) / N), .008, 0x25282b, 'dark'); string(a, b, sag, n, cs, s); }
function pole(x, z, h) { blockE(x, z, .07); cyl(.05, .05, x, .1, z, BLACK, 'metal', 10, .8); cyl(.019, h - .1, x, .12, z, BLACK, 'metal', 8, .72); ball(.032, x, h + .03, z, GILT, 'metal', 1, 10); }
function star(x, y, z, r, ry) { at(x, y, z, ry, () => { for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + .314, b = (i + 1) / 10 * 6.283 + .314, k = i % 2 ? r : r * .45, l = i % 2 ? r * .45 : r, p = [Math.cos(a) * k, Math.sin(a) * k, 0], q = [Math.cos(b) * l, Math.sin(b) * l, 0]; beam(p, q, .014, 0xe6dcc6, 'metal'); string(p, q, 0, 3, [0xffd28a], .6); } }); }
function christmas() {
  const [X, Z] = TREE; at(X, .1, Z, 0, () => { cyl(.55, .3, 0, 0, 0, 0x6e4a2c, 'wood', 10, 1.08); cyl(.605, .05, 0, .27, 0, BERRY, 'cloth', 24); for (let i = 0; i < 10; i++) box(.03, .3, .02, Math.sin(i * .6283) * .56, 0, Math.cos(i * .6283) * .56, 0x4a3323, 'wood', i * .6283); for (let i = 0; i < 16; i++) { const a = i * .3927 + .2, s = rr(.15, .27), q = rr(1.2, 1.5); gift(Math.cos(a) * q, 0, Math.sin(a) * q, s, pick([0xb01f28, 0x2c5a3c, 0xe9e2d6, 0x24476b, 0x8f1a22]), pick([0xdba63f, 0xf3e9d6, 0xb01f28]), a * 2); } lamp(0, 0, '255,180,100', 3.8, 1); });
  fir(X, .3, Z, 5.4, 1.5, { big: true }); blockE(X, Z, 1.6);
  /* market: five stalls along the avenue side of the square, two carts in front */
  [2, 1, 4, 3, 5].forEach((t, i) => stall([7.9, 9.6, 11.3, 14.3, 16][i], 7.0, 0, t, i, 'signNewYork')); cart(12.1, 16.6, 0, 1, 0); cart(20.3, 11.35, Math.PI / 2, 2, 2);
  /* lights over the market and from the two flagpoles to the lamp posts */
  const P = [[6.9, 7.85], [12.8, 8.2], [16.85, 7.75]]; pole(...P[0], 2.3); pole(...P[2], 2.3); wire([P[0][0], 2.3, P[0][1]], [12.8, 2.6, 8.2], .4, 32); wire([12.8, 2.6, 8.2], [P[2][0], 2.3, P[2][1]], .3, 21);
  const F0 = FLAGS[0], F1 = FLAGS[1]; for (const [a, b, h] of [[F0, F1, 0], [F0, [10.4, 17.45], 1], [F0, [17.4, 17.45], 1], [F1, [11.4, 6.0], 1]]) wire([a[0], 4.4, a[1]], [b[0], h ? 1.94 : 4.4, b[1]], .55, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) * 5)); 
  /* across the slanting avenue, lamp post to lamp post, with a star in the middle */
  for (const [a, b] of [[[-1.05, 16.4], [4.35, 13.6]], [[-1.55, 11.8], [3.9, 9.4]]]) { const p = [a[0], 1.94, a[1]], q = [b[0], 1.94, b[1]]; for (const e of [p, q]) { cyl(.02, .9, e[0], 1.94, e[2], 0x2a2e31, 'metal', 8, .8); ball(.03, e[0], 2.86, e[2], GILT, 'metal', 1, 8); } wire([p[0], 2.8, p[2]], [q[0], 2.8, q[2]], .3, 28); const m = [(p[0] + q[0]) / 2, (p[2] + q[2]) / 2]; beam([m[0], 2.52, m[1]], [m[0], 2.36, m[1]], .008, 0x25282b, 'dark'); star(m[0], 2.1, m[1], .27, Math.PI / 2 - Math.atan2(q[2] - p[2], q[0] - p[0]) - Math.PI / 2); }
  /* along the pavements, from post to post */
  for (const L of [[[-7.4, 21.4], [-12.6, 21.4], [-18.2, 21.4]], [[11.0, .1], [15.2, .1], [19.0, .1]], [[21.4, -5.6], [21.4, -11]], [[21.45, 7.9], [21.4, 15.6]], [[-9.8, 5.25], [-15.5, 5.25]], [[12.5, -16.65], [17.5, -16.65]]]) for (let i = 0; i < L.length - 1; i++) wire([L[i][0], 1.94, L[i][1]], [L[i + 1][0], 1.94, L[i + 1][1]], .3, Math.round(Math.hypot(L[i][0] - L[i + 1][0], L[i][1] - L[i + 1][1]) * 4.4), .85);
  /* a big wreath on the theatre, canes at the steps, small firs, reindeer of light on the island */
  wreath(-9.5, 4.12, 19.78, 0, .2); for (const z of [TK.z0 - .28, TK.z1 + .32]) cane(TK.x1 + .1, .1, z, 1.35, .785);
  for (const [x, z] of [[12.45, 9.2], [12.45, 13.3], [18.3, 6.3], [20.7, 14.9], [-3.1, 6.1], [-5.2, 1.5], [1.7, .55], [2.95, -5.5], [.2, -4.9], [21.3, -1.4], [21.3, -12.6]]) { fir(x, .1, z, rr(1.15, 1.45), .42); blockE(x, z, .33); }
  deer(1.5, .1, -4.9, .5, .95); lightArch(20.4, .1, 6.0, 0, .45, 1.02); for (const s of [-1, 1]) blockE(20.4 + s * .45, 6.0, .05); blockE(1.5, -4.9, .4);
}
/* only once snow has settled: two teams in the front corner of the square, a snowman being built, two more in the city */
const PLAY = { A: [[17.35, 13.75], [17.6, 14.6], [17.25, 15.4]], B: [[19.75, 13.6], [20.1, 14.3], [19.7, 15.2]], build: [[18.75, 16.2, -.2], [19.3, 15.95, 2.7]], y: .12 };
const snowProps = () => district(-1, () => {
  snowman(19.02, .1, 16.35, .85, .785); for (const [x, z, s, r] of [[-2.0, 18.7, .9, .785], [-20.7, 21.45, .85, .5], [21.35, -7.2, .85, 1.3]]) { snowman(x, .1, z, s, r); blockE(x, z, .3); }
  for (const [x, z] of [[18.05, 14.6], [19.2, 14.4]]) at(x, .11, z, 1.5708, () => { for (let k = 0; k < 3; k++) for (let i = 0; i < 7 - k; i++) ball(.062, -.3 + i * .1 + k * .05, .045 + k * .075, rr(-.015, .015), 0xffffff, 'snow', .85, 9); });
  for (const [x, z] of [[17.2, 14.2], [20.1, 14.8], [18.3, 16.5]]) for (let i = 0; i < 6; i++) ball(.035, x + (i % 3) * .06, .14 + (i > 2 ? .05 : 0), z + (i > 2 ? .02 : 0), 0xffffff, 'snow', 1, 8);
});

/* the screens colour the streets between them: wide soft pools of light, seen from dusk on */
function screenLight() { for (const [x, z, c, r, a] of [[-1.2, 3.2, '255,60,150', 5.2, .8], [5.6, 2.6, '180,70,255', 5.4, .8], [-2.2, 9.6, '255,70,120', 4.6, .75], [3.4, 5.4, '255,80,190', 4.2, .55], [11.5, 2.6, '120,90,255', 4.8, .75], [17.4, 2.8, '255,60,170', 4.8, .8], [-2.6, -5, '60,170,255', 4.4, .75], [6, -6, '255,130,70', 4.4, .7], [6, -13, '230,90,190', 3.8, .55], [-.9, 14.8, '255,150,80', 4.4, .65], [14.5, 6.2, '225,70,210', 4.4, .5], [21, -3.4, '215,80,240', 3.4, .6]]) lamp(x, z, c, r, a); }
function build() {
  reseed(71); SITTERS.length = 0;
  district(0, ground); district(.5, redSteps); district(.7, square); district(.8, theatre); district(.95, row); district(.9, brickHouses); district(1.2, trunkTower); reseed(2018301630); /* everything after the trunks starts from its own number, so that it stays as it is when the trunks change */ district(1.35, screenTower); district(1.55, leftSkyline); district(1.7, middle); district(1.9, slimTower); district(1.4, podium); district(1.6, rightBlocks); district(1.8, street); district(2.0, christmas); district(1.0, screenLight);
  const e = new THREE.ExtrudeGeometry(new THREE.Shape([[-22, -22], [22, -22], [22, 22], [-22, 22]].map(p => new THREE.Vector2(...p))), { depth: -.02 - FLOOR, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, FLOOR, 0), m = new THREE.Mesh(e, M.earth); m.castShadow = m.receiveShadow = true; return [m];
}

/* ---------- traffic: keeps to the right, as in the USA ----------
   Everybody drives at one speed, in slots of equal length, and every road is a whole number of slots long. So two roads that cross are timed once and stay timed for ever. */
const SPEED = 1.15, SLOT = 7.2;
const bez = (a, b, c, d, n = 9) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); });
const way = (P, kinds, phase, least = 1) => { /* stretches the far end, off the slab, until the length is right */ const len = Q => new THREE.CatmullRomCurve3(Q.map(p => new THREE.Vector3(p[0], 0, p[1])), false, 'centripetal').getLength(), a = P.at(-2), b = P.at(-1), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(least, Math.ceil(len(P) / SLOT)); let e = 0, Q = P; for (let i = 0; i < 30; i++) { Q = [...P.slice(0, -1), [b[0] + (b[0] - a[0]) / l * e, b[1] + (b[1] - a[1]) / l * e]]; const d = n * SLOT - len(Q); if (Math.abs(d) < 1e-7) break; e += d; }
  const k = [], s = []; for (let i = 0; i < n; i++) { const v = kinds[i % kinds.length]; if (v) { k.push(v); s.push((i + phase) / n); } } return [Q, SPEED, k, s]; };
const T = 'taxi', S = 'sedan', G = 'saloon', avenue = (z0, z1, o) => along(z0, z1, o, Math.max(2, Math.round(Math.abs(z1 - z0) / 3))), slope = z => (ax(z + .1) - ax(z - .1)) / .2;
/* down the slanting avenue, then left into the avenue on the right */
const leftTurn = (o, zB) => { const z = -1.3, x = ax(z) + o; return [...avenue(-23.6, z, o).slice(0, -1), ...bez([x, z], [x + slope(z) * 3.4, z + 3.4], [6.2, zB], [10.6, zB]), [14, zB], [18, zB], [23.6, zB]]; };
/* down the avenue on the right of the island, across the junction, down the slanting avenue, then left along the front */
const across = (x, o, zS, zt) => [[x, -23.6], [x, -18], [x, -12], [x, -6], ...bez([x, -.6], [x, 3.8], [ax(10.6) + o - slope(10.6) * 4.6, 6], [ax(10.6) + o, 10.6]), [ax(13) + o, 13], ...bez([ax(zt) + o, zt], [ax(zt) + o + .2, zt + (zS - zt) * .62], [ax(zt) + o + (zS - zt) * .42, zS], [ax(zt) + o + (zS - zt) + .3, zS]), [10, zS], [14, zS], [18, zS], [23.6, zS]];
const TRAFFIC = [
  way(avenue(-23.6, 23.6, -1.3), [T, 0, S, 0], .30), way([...avenue(-23.6, .4, -1.3).slice(0, -1), ...bez([ax(.4) - 1.3, .4], [ax(.4) - 1.1, 2.4], [-3.6, 3.5], [-5.6, 3.5]), [-9, 3.5], [-15, 3.5], [-23.6, 3.5]], [0, T, 0, G], .30),
  way(leftTurn(0, 4.55), [T, T, S, T, 0, T, T], 0), way(leftTurn(1.3, 3.05), [T, S, T, T, T, 0, T], .1167),
  way(across(4.65, 0, 20.75, 16.2), [T, T, 0, T, S, T, T, T, G, T], .1667), way(across(5.85, 1.3, 19.05, 15.6), [T, 0, T, T, G, T, T, S, T], .0167),
  way([[23.6, 1.38], [18, 1.38], [13, 1.38], ...bez([10.6, 1.38], [8.6, 1.38], [7.35, .3], [7.35, -1.8]), [7.35, -6], [7.35, -12], [7.35, -18], [7.35, -23.6]], [T, 0, T, 0, T, 0, G], .2, 7),
  way([[23.6, 1.38], [18, 1.38], [13, 1.38], ...bez([10.6, 1.38], [8.6, 1.38], [7.35, .3], [7.35, -1.8]), [7.35, -6], [7.35, -10], ...bez([7.35, -12.4], [7.35, -14.2], [8.3, -14.85], [10.2, -14.85]), [14, -14.85], [18, -14.85], [23.6, -14.85]], [0, T, 0, S, 0, T, 0], .2, 7)
];

/* the top of the step at x */
const treadY = x => { const i = Math.floor((x - TK.x0 - .5) / ((TK.x1 - TK.x0 - .5) / TK.n)); return i < 0 ? .12 + TK.h : .112 + TK.h * (1 - (Math.min(i, TK.n - 1) + .5) / TK.n); };
const inTK = (x, z) => x > TK.x0 && x < TK.x1 && z > TK.z0 && z < TK.z1;
export default {
  id: 'new-york', title: 'New York', build, snowProps, play: PLAY, sparks: [], roads: [], traffic: TRAFFIC, boats: [], water: null, isWater: () => false, roadY: () => .005, skyCap: 4.5, clouds: [[-20, 23.0, -11, 7.6, 3.2, 5.4], [-10, 26.0, -21, 9.4, 4.0, 6.2], [6, 24.2, -22, 8.0, 3.4, 5.6], [12, 29.0, -17, 7.4, 3.1, 5.2], [-23, 21.6, 4, 6.0, 2.5, 4.6], [23, 26.4, -13, 5.6, 2.3, 4.2], [-3, 28.6, -12, 6.6, 2.6, 4.6]],
  walkable: (x, z) => Math.abs(x) < 21.65 && Math.abs(z) < 21.65 && !(x > 17 && x < 20.4 && z > 13.3 && z < 16.7) && (!inTK(x, z) || x < TK.x1 - .3) && WALK.some(P => inside(P, x, z)),
  groundY: (x, z) => inTK(x, z) ? treadY(x) : .12,
  /* people standing on the red steps: both shoes flat on one step, clear of the step above and of the edge */
  settle(f) { if (!inTK(f.x, f.z) || f.x < TK.x0 + .5) return; const run = (TK.x1 - TK.x0 - .5) / TK.n, k = f.x - TK.x0 - .5, i = Math.floor(k / run); f.x = TK.x0 + .5 + i * run + Math.max(.07, Math.min(run - .05, k - i * run)); },
  gutters: [[-15.5, 22, .7, .1], [.4, 22, 1.2, .02], [8.4, 22, .8, .02], [14.6, 22, .7, .02], [20.4, 22, .5, .02], [22, 4.9, .9, .02], [22, 12.6, .7, .1], [22, -14.3, .8, .02], [22, -6.4, .6, .1]],
  smoke: () => [...STEAM],
  get staff() { return STAFF; },
  life: {
    people: 620, roomy: true,
    sled: { x: -20.6, z: 20.98, a: 0, l: 9.6, sp: .24 },
    extras: [ /* Father Christmas by the tree, and his queue */
      { x: 16.35, z: 9.75, a: .785, kind: 3, s: 1.12, vendor: 1, c: [0xb5121b, 0xb5121b, 0xe6b997, 0x5b3d26, 0xf6f1e8] }, { x: 16.62, z: 10.15, a: -2.2, s: .62 }, { x: 16.82, z: 10.4, a: -2.3, s: .66 }, { x: 17.0, z: 10.66, a: -2.2 },
      /* friends and parents round the front corner of the square */
      { x: 16.75, z: 13.9, a: .2 }, { x: 16.8, z: 14.9, a: -.1 }, { x: 16.72, z: 15.1, a: .3, s: .66 }, { x: 18.2, z: 13.05, a: 1.4 }, { x: 18.45, z: 13.02, a: 1.7 }, { x: 20.62, z: 14.0, a: 3.0 }, { x: 20.65, z: 15.9, a: -2.9 }, { x: 17.9, z: 16.85, a: -1.4 },
      /* window shoppers and theatre goers along the front left */
      { x: -19.3, z: 21.5, a: -1.5 }, { x: -19.05, z: 21.45, a: -1.7, s: .66 }, { x: -15.6, z: 21.5, a: 1.5 }, { x: -14.3, z: 21.5, a: -1.4 }, { x: -14.05, z: 21.52, a: -1.8 }, { x: -10.4, z: 21.45, a: -1.5 }, { x: -10.1, z: 21.5, a: -1.6 }, { x: -9.85, z: 21.45, a: -1.9, s: .62 }, { x: -8.6, z: 21.5, a: -1.2 }],
    flocks: [{ n: 13, x: 13, z: 13, r: [3.5, 5.6], h: [8.5, 11], speed: .24 }, { n: 11, x: 12, z: 13, r: [6, 8], h: [13, 16], speed: .27 }],
    pigeons: [[9.2, 15.5], [-1.9, 15.4]]
  }
};
