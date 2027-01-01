/* VEHICLES: extra kinds of road traffic and river boats that a city can ask for by name.
   city.traffic = [[[points], speed, ['bus', 'cab', ...]], ...]   open roads: vehicles drive on at one edge of the slab and off at the other
                  an optional fourth value gives the place on the road where each vehicle starts (0 to 1), so that roads which cross can be timed
                  an optional fifth value is a function (vehicle number, time) that says how far along the road, in units, a vehicle is; below 0 it is not there. For cars that stop at signals
   city.trains  = [{ path: [[x, y, z], ...], kind: 'bullet', cars: 5, speed, every: seconds between trains, start: seconds }, ...]   trains whose cars bend with the track
   city.boats   = [[[points], how many, speed, 'cruiser'], ...]   closed loops, as before; the name is optional, and may be a list to mix kinds */
import * as THREE from 'three';
import { person } from './people.js';
import { car, SHAPES, headlights } from './cars.js';
import { detailed, U, mat, merged, mtx, rnd, rr, pick, put, box, cyl, ball, beam, memo } from './kit.js';

const outline = p => { const s = new THREE.Shape(); p.forEach((q, i) => i ? (q.length > 2 ? s.quadraticCurveTo(...q) : s.lineTo(...q)) : s.moveTo(...q)); s.closePath(); return s; };
const solidOf = (s, d, b) => new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 6 }).translate(0, 0, -(d - 2 * b) / 2);
const b = (w, h, d, x, y, z, c) => [new THREE.BoxGeometry(w, h, d), c, mtx(x, y + h / 2, z)];
const wheel = (x, z, r) => [-1, 1].flatMap(s => [[new THREE.CylinderGeometry(r, r, .07, 18).rotateX(Math.PI / 2), 0x101113, mtx(x, r, s * z)], [new THREE.CylinderGeometry(r * .58, r * .58, .076, 12).rotateX(Math.PI / 2), 0x9a9ea3, mtx(x, r, s * z)], [new THREE.CylinderGeometry(r * .2, r * .2, .084, 8).rotateX(Math.PI / 2), 0x3a3d40, mtx(x, r, s * z)]]);

/* cars come from cars.js. sign: 1 New York taxi (chequers, lit roof sign), 2 Tokyo taxi (green band, lit roof lamp), 3 London cab */
function motor(shape, colour, sign) {
  const k = car(SHAPES[shape], colour), S = SHAPES[shape], z = S.w + .0025, y = S.cab.y, TR = 0x17191c, X = (S.cab.xf1 + S.cab.xr1) / 2 + .02;
  if (sign === 1) for (const s of [-1, 1]) { for (let i = 0; i < 14; i++) k.trim.push(b(.026, .014, .004, -.235 + i * .028, i % 2 ? .206 : .220, s * z, TR)); k.trim.push(b(.13, .036, .004, .0, .15, s * z, 0xf6f3ea)); }
  if (sign === 2) for (const s of [-1, 1]) k.trim.push(b(.47, .03, .004, -.01, .185, s * z, 0x1f7a4a));
  if (sign) { const w = sign === 3 ? .16 : .19; k.trim.push(b(.075, .014, w + .02, X, y + .002, 0, sign === 3 ? 0x0b0c0f : TR)); k.lit.push([solidOf(outline([[-.026, 0], [-.02, .05], [.02, .05], [.026, 0]]), w, .006), sign === 3 ? 0xff9d1e : 0xffe2a0, mtx(X, y + .014, 0)]); }
  return { ...k, body: merged([...k.paint, ...k.trim]), win: merged(k.win), lit: merged(k.lit) };
}

/* every vehicle faces +x and has three layers: bodywork, windows (warm at night) and lamps */
const KINDS = {
  taxi: () => motor('taxi', 0xf2a900, 1), sedan: () => motor('sedan', 0x14171c), saloon: () => motor('sedan', 0x2a3440), cabYellow: () => motor('hatch', 0xf0b400, 2), white: () => motor('sedan', 0xe6e8e8), silver: () => motor('sedan', 0x979da3), red: () => motor('hatch', 0xa31d20), blue: () => motor('hatch', 0x27568a), cab: () => motor('cab', 0x0d0e11, 3), van: () => motor('van', 0xe6e6e1),
  citybus() { /* single-decker town bus: pale body, green band, doors on the kerb side (left) */
    const L = 2.3, W = .6, H = .86, C = 0xe9e6da, G = 0x2f7d4f, h = L / 2, Z = W / 2, body = [], win = [], lit = [];
    body.push([solidOf(outline([[-h, .1], [-h, H - .1], [-h, H - .02, -h + .1, H - .02], [h - .12, H - .02], [h - .02, H - .02, h, H - .14], [h, .1]]), W, .03), C, null], b(.7, .05, .36, -.5, H - .02, 0, 0xc9c6ba), b(.4, .04, .3, .4, H - .02, 0, 0xc9c6ba), b(L - .06, .07, W - .05, 0, .06, 0, 0x17181a));
    for (const s of [-1, 1]) { const z = s * Z; body.push(b(L - .1, .09, .008, 0, .24, z, G), b(L - .1, .02, .008, 0, .2, z, 0xd9a53a), b(L - .12, .27, .006, 0, .42, z, 0x20262a)); for (const x of [-.66, .68]) body.push([new THREE.CylinderGeometry(.14, .14, .012, 18, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2), 0x0c0d0f, mtx(x, .115, z)]);
      for (let i = 0; i < 7; i++) win.push(b(.275, .23, .01, -.93 + i * .31, .44, z, 0xffffff)); lit.push([new THREE.SphereGeometry(.034, 10, 7), 0xfff0d0, mtx(h + .004, .2, s * .21, .5, .9, 1.35)], b(.012, .09, .04, -h - .002, .24, s * .25, 0xff1a10)); body.push(b(.05, .1, .03, h + .02, .52, s * (Z + .04), 0x101113)); }
    for (const x of [-.31, .93]) { win.push(b(.25, .5, .012, x, .13, -Z - .001, 0xffffff)); body.push(b(.014, .5, .018, x, .13, -Z - .001, G)); }
    win.push(b(.012, .3, W - .08, h + .001, .38, 0, 0xffffff), b(.012, .24, W - .14, -h - .001, .46, 0, 0xffffff)); body.push(b(.014, .05, .3, h + .002, .1, 0, 0x17181a), b(.014, .04, .14, h + .008, .13, 0, 0xe9e6da)); lit.push(b(.014, .075, .4, h - .006, .71, 0, 0xffb52e), b(.3, .06, .008, .35, .7, -Z, 0xffb52e));
    body.push(...wheel(-.66, Z - .035, .108), ...wheel(.68, Z - .035, .108)); return { body: merged(body), win: merged(win), lit: merged(lit), len: L, w: W, h: H, axle: .67, lamps: [h + .01, .2, .21] };
  },
  bus() { /* double-decker */
    const L = 2.44, W = .62, H = 1.1, RED = 0xb01218, DEEP = 0x860d12, h = L / 2, Z = W / 2, body = [], win = [], lit = [];
    body.push([solidOf(outline([[-h + .03, .1], [-h + .03, H - .1], [-h + .03, H - .03, -h + .12, H - .03], [h - .2, H - .03], [h - .08, H - .03, h - .06, H - .14], [h - .03, .5], [h - .03, .1]]), W, .03), RED, null]);
    body.push(b(L - .2, .02, W - .12, -.02, H - .004, 0, DEEP), b(.34, .016, .3, -.6, H + .012, 0, 0x6d0a0e), b(L - .1, .07, W - .05, 0, .06, 0, 0x17181a));
    for (const s of [-1, 1]) {
      body.push(b(L - .16, .012, .008, 0, .655, s * Z, 0xe8e2d2), b(L - .16, .012, .008, 0, .30, s * Z, DEEP));
      body.push(b(.92, .1, .008, s * -.1, .672, s * (Z + .001), 0xe9e4d6), b(.3, .07, .01, s * -.1 - .26, .687, s * (Z + .001), 0x24507a), b(.4, .02, .01, s * -.1 + .14, .72, s * (Z + .001), 0x3a3d42)); /* a plain poster panel */
      for (const x of [-.72, .72]) body.push([new THREE.CylinderGeometry(.15, .15, .012, 18, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2), 0x0c0d0f, mtx(x, .12, s * Z)]);
      for (let i = 0; i < 7; i++) win.push(b(.285, .2, .008, -.98 + i * .316, .8, s * Z, 0xffffff));
      for (let i = 0; i < 7; i++) if (s > 0 || (i !== 3 && i !== 6)) win.push(b(.285, .22, .008, -.98 + i * .316, .375, s * Z, 0xffffff));
      body.push(b(.05, .1, .03, h - .02, .5, s * (Z + .05), 0x101113), b(.09, .012, .012, h - .05, .6, s * (Z + .03), 0x101113));
      lit.push([new THREE.SphereGeometry(.036, 10, 7), 0xfff0d0, mtx(h - .012, .2, s * .22, .5, .9, 1.35)], b(.014, .1, .04, -h - .002, .24, s * .26, 0xff1a10));
    }
    for (const x of [-.032, .916]) { win.push(b(.27, .47, .01, x, .125, -Z - .001, 0xffffff)); body.push(b(.014, .47, .016, x, .125, -Z - .001, 0x2a0608)); for (const o of [-.14, .14]) body.push(b(.014, .49, .014, x + o, .12, -Z - .001, 0x2a0608)); } /* doors on the kerb side */
    win.push([new THREE.BoxGeometry(.012, .27, W - .1), 0xffffff, mtx(h - .008, .47, 0, 1, 1, 1, 0, 0, .06)], [new THREE.BoxGeometry(.012, .23, W - .1), 0xffffff, mtx(h - .035, .89, 0, 1, 1, 1, 0, 0, .1)], b(.012, .2, W - .16, -h - .002, .8, 0, 0xffffff), b(.012, .14, W - .24, -h - .002, .46, 0, 0xffffff));
    body.push(b(.02, .1, W - .1, h - .02, .645, 0, 0x0b0c0e), b(.014, .06, .34, h, .11, 0, 0x17181a), b(.012, .05, .16, h + .004, .1, 0, 0xe9e6da), b(.012, .05, .16, -h - .004, .13, 0, 0xe2c84a), b(.012, .14, .3, -h - .002, .24, 0, 0x5d090d)); for (let i = 0; i < 4; i++) body.push(b(.014, .012, .28, -h - .004, .255 + i * .03, 0, 0x240405));
    for (let i = 0; i < 9; i++) lit.push(b(.006, i % 3 ? .042 : .055, .024, h - .006, .67, -.17 + i * .034 + (i > 2 ? .045 : 0), 0xffb52e)); /* destination blind */
    body.push(...wheel(-.72, Z - .035, .115), ...wheel(.72, Z - .035, .115));
    return { body: merged(body), win: merged(win), lit: merged(lit), len: L, w: W, h: H, axle: .72, lamps: [h + .005, .2, .22] };
  }
};

/* open roads end at the edge of the slab: whatever is past it is cut away, like the ground */
const CUT = 'if(max(abs(P.x),abs(P.z))>21.98)discard;';
export function makeTraffic(city, group) {
  if (!city.traffic) return null;
  const o = { vertexColors: true, side: THREE.DoubleSide }, colour = f => `${CUT}gS=${f[0]};gE=diffuseColor.rgb*uNight*${f[1]};`;
  const paint = mat({ ...o, roughness: .24, metalness: .12, envMapIntensity: 1.4 }, colour(['.55', '.035'])), lampM = mat({ ...o, roughness: .5 }, `${CUT}gS=.2;gE=diffuseColor.rgb*(uNight*2.6+.12);`);
  /* bus windows glow at night (white); car glass (black) is smoked and stays dark */ const glassM = mat({ ...o, roughness: .07, envMapIntensity: 1.5 }, `${CUT}gS=0.;gE=vec3(1.,.72,.42)*uNight*mix(.07,.62,vColor.r);diffuseColor.rgb=mix(vec3(.030,.034,.039),vec3(.007,.011,.015),vColor.r);`);
  const all = {}, list = [];
  for (const [pts, sp, names, starts, where] of city.traffic) { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], 0, p[1])), false, 'centripetal'); if (where) c.arcLengthDivisions = 700; const L = c.getLength(); names.forEach((k, i) => { const v = { c, L, sp, k, i, where, o: starts ? starts[i] * L : (i + rr(-.14, .14)) / names.length * L }; (all[k] ??= []).push(v); list.push(v); }); }
  const sets = Object.entries(all).map(([k, l]) => { const K = memo('vehicle-' + k, KINDS[k]), ms = [...[[K.body, paint], [K.win, glassM], [K.lit, lampM]].map(([g, m]) => { const q = new THREE.InstancedMesh(g, m, l.length); q.receiveShadow = true; q.frustumCulled = false; return detailed(q); }), ...headlights(K.lamps, l.length)]; for (const q of ms) group.add(q); return { K, l, ms }; });
  const D = new THREE.Object3D(), p = new THREE.Vector3(), d = new THREE.Vector3();
  return {
    shadows: list.length * 3,
    update(t, w, shade) {
      for (const { K, l, ms } of sets) {
        l.forEach((v, i) => { let u = (((v.o + t * v.sp) % v.L) + v.L) % v.L / v.L; if (v.where) { const s = v.where(v.i, t); if (s < 0 || s > v.L) { D.matrix.makeScale(0, 0, 0); for (const m of ms) m.setMatrixAt(i, D.matrix); return; } u = s / v.L; } v.c.getPointAt(u, p); v.c.getTangentAt(u, d); const y = s => city.roadY(p.x + d.x * s, p.z + d.z * s), a = y(-K.axle), f = y(K.axle), r = Math.atan2(-d.z, d.x);
          D.position.set(p.x, (a + f) / 2, p.z); D.rotation.set(0, r, 0); D.rotateZ(Math.atan2(f - a, 2 * K.axle)); D.updateMatrix(); for (const m of ms) m.setMatrixAt(i, D.matrix);
          const n = K.len > 1.6 ? 3 : 1; for (let q = 0; q < n; q++) { const s = (q - (n - 1) / 2) * K.len / n; shade(p.x + d.x * s, y(s) + .012, p.z + d.z * s, K.h, K.w * .52, K.len / n * .54, r); } });
        for (const m of ms) m.instanceMatrix.needsUpdate = true; ms[3].visible = ms[4].visible = w.night > .05;
      }
    }
  };
}

/* ---- trains: every car hangs between two points of the track, so a long train bends with the line. Cars face +x, y = 0 is the top of the rails ---- */
/* the outside of a car: cross-sections [x, half width, top, colour from a nose panel?]. Each side runs down through these places: [share of half width, share of height, colour of the strip below it] */
const shell = (secs, side) => { const P = [], ix = [], cols = [], n = side.length * 2 - 1, ring = [...side.map(q => [q[0], q[1]]), ...side.slice(0, -1).reverse().map(q => [-q[0], q[1]])].slice(0, n);
  for (const [x, hw, top] of secs) for (const [a, f] of ring) P.push(x, .10 + f * (top - .10), a * hw);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); for (let i = 0; i < secs.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b2 = i * n + (j + 1) % n, k = j < side.length - 1 ? j : n - 1 - j, c = secs[i][3]?.[k] ?? side[Math.min(k, side.length - 1)][2]; ix.push(a, b2, a + n, b2, b2 + n, a + n); cols.push(c); }
  g.setIndex(ix); g.computeVertexNormals(); const q = g.toNonIndexed(), C = new Float32Array(q.attributes.position.count * 3), k = new THREE.Color(); cols.forEach((c, f) => { k.set(c); for (let v = 0; v < 6; v++) k.toArray(C, (f * 6 + v) * 3); }); q.setAttribute('color', new THREE.BufferAttribute(C, 3)); return q; };
const joined = L => { const o = {}; for (const a of ['position', 'normal', 'color']) o[a] = L.flatMap(g => Array.from(g.attributes[a].array)); const g = new THREE.BufferGeometry(); for (const a in o) g.setAttribute(a, new THREE.Float32BufferAttribute(o[a], 3)); return g; };
const bogies = xs => xs.flatMap(x => [b(.62, .07, .5, x, .05, 0, 0x26282b), ...[-.19, .19].flatMap(q => [-1, 1].map(s => [new THREE.CylinderGeometry(.075, .075, .05, 14).rotateX(Math.PI / 2), 0x55595d, mtx(x + q, .078, s * .21)]))]);
/* length, half width, height, colours: roof, wall, window band, stripe, skirt; nose = how long the pointed end is (0: flat front) */
const TRAINS = {
  bullet: { len: 3.7, hw: .39, h: .88, wall: 0xf4f6f6, stripe: 0x14499c, skirt: 0x6a7378, nose: 2.25 },
  city: { len: 3.0, hw: .385, h: .9, roof: 0x9aa1a5, wall: 0xc4c9cb, band: 0x1b2024, stripe: 0x2e9a57, skirt: 0x5d6468, nose: 0, door: 0xaeb5b8 },
  metro: { len: 2.7, hw: .36, h: .84, roof: 0x8f979b, wall: 0xcfd3d4, band: 0x1b2024, stripe: 0xe0762a, skirt: 0x50565a, nose: 0, door: 0xb5bcbf },
  /* narrow-gauge mountain train: red cars, light roof, pale window band, slanted front */
  alpine: { len: 2.5, hw: .325, h: .84, roof: 0xc9cdcf, wall: 0xb5161c, band: 0xe9e3d3, stripe: 0xd9d6cc, skirt: 0x33373b, nose: 0, alpine: 1 }
};
/* a car of the bullet train. The nose is a wide flat bill with a raised ridge in the middle that grows into the hump of the cab; t = 0 at the tip, 1 where the full body begins */
const through = tab => t => { let i = 0; while (i < tab.length - 2 && t > tab[i + 1][0]) i++; const m = k => k <= 0 || k >= tab.length - 1 ? 0 : (() => { const a = (tab[k][1] - tab[k - 1][1]) / (tab[k][0] - tab[k - 1][0]), b = (tab[k + 1][1] - tab[k][1]) / (tab[k + 1][0] - tab[k][0]); return a * b <= 0 ? 0 : 2 * a * b / (a + b); })(), [x0, y0] = tab[i], [x1, y1] = tab[i + 1], h = x1 - x0, u = Math.max(0, Math.min(1, (t - x0) / h)), u2 = u * u, u3 = u2 * u; return y0 * (2 * u3 - 3 * u2 + 1) + m(i) * h * (u3 - 2 * u2 + u) + y1 * (3 * u2 - 2 * u3) + m(i + 1) * h * (u3 - u2); };
const NOSE = { top: through([[0, .20], [.006, .275], [.02, .335], [.05, .39], [.10, .435], [.20, .475], [.32, .515], [.44, .575], [.54, .67], [.64, .795], [.75, .905], [.88, .975], [1, 1]]), side: through([[0, .20], [.006, .262], [.02, .315], [.05, .362], [.10, .398], [.20, .425], [.32, .445], [.44, .48], [.54, .53], [.64, .61], [.75, .73], [.88, .90], [1, 1]]), low: through([[0, .20], [.006, .165], [.02, .14], [.05, .122], [.12, .114], [1, .114]]), ridge: through([[0, .3], [.1, .24], [.3, .25], [.45, .36], [.6, .50], [.8, .62], [1, .7]]), wide: t => t >= .5 ? 1 : (1 - (1 - t / .5) ** 2.7) ** .40, dip: through([[0, 0], [.05, .01], [.18, .035], [.42, .045], [.6, .02], [.75, 0], [1, 0]]) };
const TOPQ = [0, .07, .14, .21, .28, .36, .44, .52, .60, .68, .76, .83, .89, .935, .97, .99, 1], SIDEV = [.78, .56, .42, .419, .2, 0];
function bulletSkin(T, t) { /* returns the outside at t as a function: q 0..1 over the top, 1..2 down the side */
  const c = NOSE.top(t), f = NOSE.side(t), lo = NOSE.low(t), w = Math.max(.0001, NOSE.wide(t)), k = Math.min(1, Math.max(0, (t - .45) / .55)), m = lo + (f - lo) * (.50 + .073 * k * k), n = 2.5 + .9 * k, r = NOSE.ridge(t), d = NOSE.dip(t);
  return q => { if (q <= 1) return [q * w * T.hw, (m + (f - m) * (1 - q ** n) ** (1 / n) + (c - f) * Math.exp(-((q / r) ** 2)) * (1 - q ** 4) - d * Math.exp(-(((q - .56) / .20) ** 2))) * T.h]; const v0 = 2 - q, sk = .42 + .50 * (1 - Math.min(1, t / .5)) ** 1.4, v = v0 <= .42 ? v0 / .42 * sk : sk + (v0 - .42) / .58 * (1 - sk); return [w * T.hw * (1 - .10 * (1 - v) ** 3), (lo + (m - lo) * v) * T.h]; }; }
function bulletCar(T, end) {
  const h = T.len / 2, X1 = h - .03, L = end ? T.nose : 0, x0 = X1 - L, xt = t => X1 - t * L, qs = [...TOPQ, ...SIDEV.map(v => 2 - v)], body = [], win = [], lit = [], full = bulletSkin(T, 1), rows = [[-X1, 1, .95], [-X1 + .05, 1, 1]]; if (end) { for (let i = 30; i >= 0; i--) rows.push([xt((i / 30) ** 1.8), (i / 30) ** 1.8, 1]); } else rows.push([X1 - .05, 1, 1], [X1, 1, .95]);
  const P = [], ix = [], cols = [], n = qs.length * 2 - 1; for (const [x, t, s] of rows) { const F = bulletSkin(T, t), R = qs.map(F); for (const [z, y] of [...R, ...R.slice(1).reverse().map(([z, y]) => [-z, y])]) P.push(x, .1 + (y - .1) * (y > .3 ? .5 + s * .5 : 1), z * s); }
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b2 = i * n + (j + 1) % n, k = j < qs.length - 1 ? j : n - 1 - j; ix.push(a, b2, a + n, b2, b2 + n, a + n); cols.push(j === qs.length - 1 || qs[Math.min(k, qs.length - 1)] >= 1.58 ? T.skirt : T.wall); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(ix); g.computeVertexNormals(); if (end) { const N = g.attributes.normal; for (let j = 0; j < n; j++) N.setXYZ((rows.length - 1) * n + j, 1, .1, 0); } const flatG = g.toNonIndexed(), C = new Float32Array(flatG.attributes.position.count * 3), k = new THREE.Color(); cols.forEach((c, f) => { k.set(c); for (let v = 0; v < 6; v++) k.toArray(C, (f * 6 + v) * 3); }); flatG.setAttribute('color', new THREE.BufferAttribute(C, 3)); const parts = [flatG];
  /* a coloured patch lying on the skin: at(u, v) gives [t, q signed]; both 0..1 */
  const patch = (at, nu, nv, out, hex, list) => { const pt = (u, v) => { const [t, q] = at(u, v), F = a => { const b = bulletSkin(T, Math.max(0, Math.min(1, a[0]))), [z, y] = b(Math.abs(a[1])); return new THREE.Vector3(xt(a[0]), y, z * Math.sign(a[1] || 1)); }, p = F([t, q]), e1 = F([t + .004, q]).sub(p), e2 = F([t, q + .01]).sub(p), m = e1.cross(e2).normalize(); if (m.y * 1 + p.z * m.z * 3 < 0) m.negate(); return p.addScaledVector(m, out); }; const p = [], f = (a, b, c) => p.push(...a.toArray(), ...b.toArray(), ...c.toArray()); const G = Array.from({ length: nu + 1 }, (_, i) => Array.from({ length: nv + 1 }, (_, j) => pt(i / nu, j / nv))); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = G[i][j], b = G[i + 1][j], c = G[i + 1][j + 1], d = G[i][j + 1], nn = new THREE.Vector3().crossVectors(b.clone().sub(a), c.clone().sub(a)), mid = a.clone().add(c).multiplyScalar(.5); if (nn.y + nn.z * mid.z * 3 > 0) { f(a, b, c); f(a, c, d); } else { f(a, c, b); f(a, d, c); } } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.computeVertexNormals(); const col = new Float32Array(p.length), K = new THREE.Color(hex); for (let i = 0; i < p.length; i += 3) K.toArray(col, i); q.setAttribute('color', new THREE.BufferAttribute(col, 3)); q.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); list.push(q); };
  const lamps = [];
  if (end) { /* dark windscreen wrapped round the hump, with a thin post either side */
    const Q = s => .74 * Math.max(0, s) ** .62 * Math.max(0, 1 - s ** 7) ** .5; patch((u, v) => { const s = u, q = (v * 2 - 1) * Q(s); return [.485 + .205 * s + .035 * q * q, q]; }, 18, 16, .006, 0x0c1218, parts); for (const s of [-1, 1]) patch((u, v) => [.553 + .125 * u + v * .010, s * (.36 + .10 * u)], 6, 1, .010, 0x59636b, parts);
    /* slim slanted headlights near the tip */ for (const s of [-1, 1]) { const at = (k, o) => (u, v) => [.050 + .105 * u + (v - .5) * k * Math.sin(Math.PI * Math.min(1, .16 + u * .84)), s * (.60 + .27 * u + o * (v - .5))]; patch(at(.095, -.10), 8, 3, .005, 0x181d22, parts); patch(at(.034, -.035), 8, 2, .009, 0xfff6e2, lamps); }
    /* blue lines start as a sharp point behind the cab */ for (const s of [-1, 1]) { patch((u, v) => [.60 + .40 * u, s * (1.36 - .10 * u ** .8 + (v - .5) * .17 * u ** .75)], 14, 1, .004, T.stripe, parts); patch((u, v) => [.80 + .20 * u, s * (1.425 + (v - .5) * .045 * u ** .6)], 6, 1, .004, T.stripe, parts); } }
  /* closed ends between the cars */ body.push(b(.012, T.h - .2, T.hw * 1.7, -X1, .13, 0, 0x3a3f43), b(.05, T.h * .68, .34, -X1, .14, 0, 0x202326)); if (!end) body.push(b(.012, T.h - .2, T.hw * 1.7, X1, .13, 0, 0x3a3f43), b(.05, T.h * .68, .34, X1, .14, 0, 0x202326));
  const a0 = -X1 + .02, a1 = end ? x0 : X1 - .02, yq = q => full(q)[1], line = (q, d) => [yq(q + d / 2), yq(q - d / 2)], pill = new THREE.Shape(); { const w = .047, H = .068, r = .028; pill.moveTo(-w + r, -H); pill.lineTo(w - r, -H); pill.quadraticCurveTo(w, -H, w, -H + r); pill.lineTo(w, H - r); pill.quadraticCurveTo(w, H, w - r, H); pill.lineTo(-w + r, H); pill.quadraticCurveTo(-w, H, -w, H - r); pill.lineTo(-w, -H + r); pill.quadraticCurveTo(-w, -H, -w + r, -H); } const pillG = () => new THREE.ExtrudeGeometry(pill, { depth: .006, bevelEnabled: false, curveSegments: 4 }).translate(0, 0, -.003);
  for (const s of [-1, 1]) { const z = s * (T.hw + .003); for (const [q, d] of [[1.26, .17], [1.425, .045]]) { const [y0, y1] = line(q, d); body.push(b(a1 - a0, y1 - y0, .008, (a0 + a1) / 2, y0, s * T.hw, T.stripe)); }
    const doors = end ? [a0 + .15, x0 - .10] : [a0 + .15, X1 - .17]; for (const x of doors) { body.push(b(.006, .46, .012, x - .075, .2, z, 0xaab1b5), b(.006, .46, .012, x + .075, .2, z, 0xaab1b5), b(.156, .006, .012, x, .655, z, 0xaab1b5)); win.push([pillG(), 0xffffff, mtx(x, .545, z, .62, .95, 1)]); } const w0 = doors[0] + .17, w1 = doors[1] - .17, m = Math.max(2, Math.round((w1 - w0) / .155)); for (let i = 0; i <= m; i++) win.push([pillG(), 0xffffff, mtx(w0 + (w1 - w0) * i / m, .53, z)]); }
  body.push(b(end ? .7 : 1.6, .03, .34, end ? -.95 : 0, T.h - .014, 0, 0xdde1e2)); body.push(...bogies(end ? [-h + .62, .30] : [-h + .6, h - .6])); if (!end) body.push(b(.3, .03, .3, .1, T.h + .01, 0, 0x8b9296), [new THREE.BoxGeometry(.34, .014, .02), 0x3a3f43, mtx(.02, T.h + .1, 0, 1, 1, 1, 0, 0, .5)], [new THREE.BoxGeometry(.34, .014, .02), 0x3a3f43, mtx(.02, T.h + .24, 0, 1, 1, 1, 0, 0, -.45)], b(.03, .014, .44, .16, T.h + .305, 0, 0x3a3f43));
  return { body: joined([...parts, merged(body)]), win: merged(win), lit: lamps.length ? joined(lamps) : null };
}
function alpineCar(T, end) {
  const h = T.len / 2, X1 = h - .03, R = T.wall, side = [[0, 1, T.roof], [.42, .995, T.roof], [.72, .965, T.roof], [.90, .91, T.roof], [.97, .855, R], [1, .80, T.band], [1, .455, R], [1, .315, T.stripe], [1, .285, R], [.985, .13, T.skirt], [.90, .0, T.skirt], [0, 0, T.skirt]], body = [], win = [], lit = [], glass = Array(12).fill(0x12181d), secs = [[-X1, T.hw * .95, T.h - .025], [-X1 + .035, T.hw, T.h]];
  /* the driver's end leans back above the windows and is a little narrower */
  if (end) secs.push([X1 - .34, T.hw, T.h], [X1 - .20, T.hw * .965, T.h * .985], [X1 - .11, T.hw * .92, T.h * .93]); else secs.push([X1 - .035, T.hw, T.h], [X1, T.hw * .95, T.h - .025]);
  const g = shell(secs, side), z = T.hw + .002;
  body.push(b(.012, T.h - .17, T.hw * 1.84, -X1, .12, 0, 0x3a3f43), b(.05, T.h * .70, .30, -X1 - .01, .14, 0, 0x202326)); if (!end) body.push(b(.012, T.h - .17, T.hw * 1.84, X1, .12, 0, 0x3a3f43), b(.05, T.h * .70, .30, X1 + .01, .14, 0, 0x202326));
  if (end) { const F = outline([[X1 - .13, .10], [X1 + .012, .10], [X1 + .012, .40], [X1 - .02, .455], [X1 - .125, T.h - .055], [X1 - .20, T.h - .02], [X1 - .20, .10]]); body.push([solidOf(F, T.hw * 1.84, .02), R, null], b(.03, .10, T.hw * 1.5, X1 + .012, .055, 0, 0x2a2d30), b(.012, .022, T.hw * 1.78, X1 + .012, .262, 0, T.stripe));
    /* wide windscreen in three parts */ const sl = Math.atan2(.105, T.h - .055 - .455); win.push([new THREE.BoxGeometry(.012, .285, T.hw * 1.62), 0xffffff, mtx(X1 - .069, .620, 0, 1, 1, 1, 0, 0, sl)]); for (const s of [-1, 1]) body.push([new THREE.BoxGeometry(.018, .30, .016), R, mtx(X1 - .066, .620, s * .092, 1, 1, 1, 0, 0, sl)]);
    for (const s of [-1, 1]) { lit.push([new THREE.CylinderGeometry(.030, .030, .02, 12).rotateZ(Math.PI / 2), 0xfff2d6, mtx(X1 + .012, .345, s * .215)]); body.push([new THREE.CylinderGeometry(.039, .039, .012, 12).rotateZ(Math.PI / 2), 0xb9bdc0, mtx(X1 + .010, .345, s * .215)], [new THREE.CylinderGeometry(.022, .022, .05, 8).rotateZ(Math.PI / 2), 0x3a3f43, mtx(X1 + .04, .13, s * .17)]); } lit.push([new THREE.CylinderGeometry(.022, .022, .02, 10).rotateZ(Math.PI / 2), 0xfff2d6, mtx(X1 - .128, T.h - .045, 0)]); }
  const a0 = -X1 + .10, a1 = end ? X1 - .30 : X1 - .10, doors = end ? [a0 + .14] : [a0 + .14, a1 - .14]; for (const s of [-1, 1]) { for (const x of doors) { body.push(b(.20, .60, .008, x, .135, s * z, R), b(.006, .60, .012, x - .1, .135, s * z, 0x6d0c10), b(.006, .60, .012, x + .1, .135, s * z, 0x6d0c10), b(.006, .60, .012, x, .135, s * z, 0x6d0c10)); for (const q of [-.05, .05]) win.push(b(.066, .22, .014, x + q, .44, s * z, 0xffffff)); }
    const w0 = doors[0] + .13, w1 = end ? a1 : doors[1] - .13, m = Math.round((w1 - w0) / .235), k = (w1 - w0) / m; for (let i = 0; i < m; i++) { const x = w0 + (i + .5) * k; body.push(b(k * .92, .272, .006, x, .405, s * z, 0xb9bdc0)); win.push(b(k * .82, .235, .012, x, .423, s * z, 0xffffff)); } if (end) win.push(b(.14, .20, .012, X1 - .215, .455, s * (z - .010), 0xffffff)); }
  body.push(...bogies([-h + .46, h - .50]).map(q => q)); for (const x of end ? [-.55] : [-.6, .1, .7]) body.push(b(.34, .035, .30, x, T.h - .012, 0, 0xaeb3b6)); for (let x = -X1 + .12; x < (end ? X1 - .4 : X1); x += .11) body.push(b(.012, .010, T.hw * 1.35, x, T.h - .008, 0, 0xb4b9bc));
  if (end) { const K = 0x3a3f43; body.push(b(.36, .03, .30, .10, T.h + .005, 0, 0x5b6165), [new THREE.BoxGeometry(.30, .014, .018), K, mtx(.04, T.h + .08, 0, 1, 1, 1, 0, 0, .42)], [new THREE.BoxGeometry(.30, .014, .018), K, mtx(.04, T.h + .20, 0, 1, 1, 1, 0, 0, -.42)], b(.028, .014, .38, .17, T.h + .255, 0, K)); }
  return { body: joined([g, merged(body)]), win: merged(win), lit: lit.length ? merged(lit) : null };
}
function trainCar(T, end) {
  if (T.nose) return bulletCar(T, end); if (T.alpine) return alpineCar(T, end);
  const h = T.len / 2, X1 = h - .03, side = [[0, 1, T.roof], [.46, .992, T.roof], [.76, .955, T.wall], [.93, .87, T.wall], [.99, .76, T.band], [1, .70, T.band], [1, .47, T.wall], [1, .36, T.stripe], [.995, .29, T.wall], [.97, .13, T.skirt], [.90, .0, T.skirt], [0, 0, T.skirt]], body = [], win = [], lit = [], secs = [[-X1, T.hw * .94, T.h - .03], [-X1 + .04, T.hw, T.h]], pointed = end && T.nose;
  if (pointed) { const N = 12, x0 = X1 - T.nose, dark = [T.band, T.band, T.band, T.band]; secs.push([x0, T.hw, T.h]); for (let i = 1; i <= N; i++) { const t = i / N, x = x0 + T.nose * (1 - (1 - t) ** 1.15), w = Math.sqrt(Math.max(.0, 1 - t ** 3.2)), y = Math.sqrt(Math.max(0, 1 - t ** 2.1)); secs.push([x, Math.max(.05, T.hw * w), .10 + Math.max(.10, (T.h - .10) * (.30 + .70 * y) * (1 - .55 * t ** 6)), i >= 3 && i <= 5 ? dark : null]); } for (const q of secs) if (q[3] === null) q.pop(); secs.push([X1 + .012, .012, .16]); }
  else secs.push([X1 - .04, T.hw, T.h], [X1, T.hw * .94, T.h - .03]);
  const g = shell(secs, side), caps = [[-X1, 0xffffff]]; if (!pointed) caps.push([X1, 1]);
  /* closed ends: gangway wall, or the driver's window at the front */
  for (const [x] of caps) body.push(b(.012, T.h - .16, T.hw * 1.8, x, .12, 0, end && x > 0 ? T.wall : 0x3a3f43)); if (!(end && !T.nose)) body.push(b(.05, T.h * .7, .34, X1, .14, 0, 0x202326)); body.push(b(.05, T.h * .7, .34, -X1, .14, 0, 0x202326));
  if (end && !T.nose) { win.push(b(.02, .3, T.hw * 1.6, X1 + .004, .46, 0, 0xffffff)); body.push(b(.016, .06, T.hw * 1.7, X1 + .006, .36, 0, T.stripe), b(.024, .32, .02, X1 + .004, .45, .1, T.wall), b(.03, .1, T.hw * 1.6, X1, .1, 0, 0x2a2d30)); for (const s of [-1, 1]) lit.push(b(.016, .05, .08, X1 + .006, .27, s * .24, 0xfff0d0)); lit.push(b(.02, .05, .3, X1 + .002, .78, 0, 0xffb52e)); }
  if (pointed) for (const s of [-1, 1]) lit.push([new THREE.SphereGeometry(.05, 10, 7), 0xfff4dc, mtx(X1 - .42, .40, s * .235, 1.5, .5, .6, 0, s * -.5, 0)]);
  /* windows and doors along the sides, things on the roof */
  const a0 = -h + .28, a1 = pointed ? X1 - T.nose - .02 : h - .28, many = T.nose ? Math.round((a1 - a0) / .22) : 0; for (const s of [-1, 1]) { const z = s * (T.hw + .002);
    if (T.nose) { for (let i = 0; i < many; i++) win.push(b(.13, .13, .01, a0 + (i + .5) * (a1 - a0) / many, .49, z, 0xffffff)); body.push(b(.16, .5, .008, a0 - .12, .2, z, T.door)); win.push(b(.07, .13, .012, a0 - .12, .5, z, 0xffffff)); }
    else for (let i = 0; i < 3; i++) { const x = (i - 1) * T.len * .315; body.push(b(.34, .57, .01, x, .16, z, T.door), b(.012, .57, .014, x, .16, z, 0x4a5054)); for (const q of [-.085, .085]) win.push(b(.1, .24, .014, x + q, .44, z, 0xffffff)); for (const q of [-1, 1]) if (Math.abs(x + q * .34) < h - .2) win.push(b(.27, .2, .012, x + q * .325, .465, z, 0xffffff)); } }
  if (T.nose) body.push(b(.9, .03, .36, -.35, T.h - .012, 0, 0xcfd4d6)); else for (const x of [-.7, .7]) body.push(b(.75, .06, .42, x, T.h - .02, 0, 0x7f878b));
  body.push(...bogies(pointed ? [-h + .62, .45] : [-h + .6, h - .6])); if (!end) body.push(b(.3, .03, .3, .1, T.h + .01, 0, 0x5b6165), [new THREE.BoxGeometry(.34, .014, .02), 0x3a3f43, mtx(.02, T.h + .1, 0, 1, 1, 1, 0, 0, .5)], [new THREE.BoxGeometry(.34, .014, .02), 0x3a3f43, mtx(.02, T.h + .24, 0, 1, 1, 1, 0, 0, -.45)], b(.03, .014, .44, .16, T.h + .305, 0, 0x3a3f43));
  return { body: joined([g, merged(body)]), win: merged(win), lit: lit.length ? merged(lit) : null };
}
export const trainSize = k => TRAINS[k];
export function makeTrains(city, group) {
  if (!city.trains?.length) return null;
  /* what lies past the edge of the slab is cut away; where a car is cut you look at a plain dark section */
  const o = { vertexColors: true, side: THREE.DoubleSide }, inner = (day, night) => `if(!gl_FrontFacing){diffuseColor.rgb=vec3(.16,.15,.14);gE=vec3(${day})+vec3(1.,.74,.44)*uNight*${night};}`;
  const paint = mat({ ...o, roughness: .22, metalness: .1, envMapIntensity: 1.4 }, `${CUT}gS=.4*smoothstep(.01,.10,max(diffuseColor.r,diffuseColor.b));gE=diffuseColor.rgb*uNight*.07;${inner('.02', '.35')}`), lampM = mat({ ...o, roughness: .5 }, `${CUT}gS=.2;gE=diffuseColor.rgb*(uNight*2.6+.25);`), glassM = mat({ ...o, color: 0x141b21, roughness: .07, envMapIntensity: 1.5 }, `${CUT}gS=0.;gE=mix(vec3(1.,.80,.55),vec3(.9,.95,1.),.25)*(uNight*1.05+(P.y<-1.?.45:.0));`);
  const sets = {}, runs = city.trains.map(r => { const c = new THREE.CatmullRomCurve3(r.path.map(p => new THREE.Vector3(...p)), false, 'centripetal'); c.arcLengthDivisions = 1400; const T = TRAINS[r.kind], S = sets[r.kind] ??= { T, ends: 0, mids: 0 }, run = { ...r, c, L: c.getLength(), T, S, e: S.ends, m: S.mids }; S.ends += 2; S.mids += Math.max(0, r.cars - 2); return run; });
  for (const k in sets) { const S = sets[k], make = (end, n) => { const G = memo('train-' + k + end, () => trainCar(S.T, end)); return [[G.body, paint], [G.win, glassM], [G.lit, lampM]].filter(e => e[0] && n).map(([g, m]) => { const q = new THREE.InstancedMesh(g, m, n); q.receiveShadow = true; q.frustumCulled = false; group.add(q); return detailed(q); }); }; S.me = make(1, S.ends); S.mm = make(0, S.mids); }
  const D = new THREE.Object3D(), p = new THREE.Vector3(), q = new THREE.Vector3(), away = new THREE.Matrix4().makeScale(0, 0, 0);
  return { update(t) {
    for (const r of runs) { const { T, S } = r, head = r.where ? r.where(t) : (((t + (r.start || 0)) % r.every) + r.every) % r.every * r.speed, half = T.len / 2, gap = .07;
      for (let i = 0; i < r.cars; i++) { const mid = head - half - i * (T.len + gap), end = i === 0 || i === r.cars - 1, a = mid + half - .6, b2 = mid - half + .6, ms = end ? S.me : S.mm, n = end ? r.e + (i ? 1 : 0) : r.m + i - 1; let M = away;
        if (b2 > 0 && a < r.L) { r.c.getPointAt(a / r.L, p); r.c.getPointAt(b2 / r.L, q); D.position.copy(p).add(q).multiplyScalar(.5); p.sub(q); D.rotation.set(0, Math.atan2(-p.z, p.x), 0); D.rotateZ(Math.atan2(p.y, Math.hypot(p.x, p.z))); if (i && end) D.rotateY(Math.PI); D.updateMatrix(); M = D.matrix; }
        for (const m of ms) m.setMatrixAt(n, M); } }
    for (const k in sets) for (const m of [...sets[k].me, ...sets[k].mm]) m.instanceMatrix.needsUpdate = true;
  } };
}

/* ---- boats: drawn at the water line, facing +x ---- */
const hull = (L, W, blunt = .22) => { const s = new THREE.Shape(), l = L / 2, w = W / 2; s.moveTo(-l, -w * .8); s.quadraticCurveTo(-l - .06, 0, -l, w * .8); s.quadraticCurveTo(-l * .8, w, -l * .5, w); s.lineTo(L * blunt, w); s.quadraticCurveTo(l * .86, w * .86, l, 0); s.quadraticCurveTo(l * .86, -w * .86, L * blunt, -w); s.lineTo(-l * .5, -w); s.quadraticCurveTo(-l * .8, -w, -l, -w * .8); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 10 }).rotateX(-Math.PI / 2); };
const COAT = [0x1d232c, 0x6d5136, 0x3a4250, 0x7a1f24, 0x9a8464, 0x2d4038, 0xb9a88a, 0x24344f], FACE = [0xe6b997, 0xd49f78, 0xa8714c, 0x6d4630];
const HAIRS = [0x1a1310, 0x3a2416, 0x6b4526, 0xa77b45], TINTS = [0xb3262b, 0xd8c9a8, 0x35506e, 0xe0a53a];
/* somebody on a boat: on a bench ('bust', legs hidden by the seat in front) or standing on deck */
const rider = (x, y, z, pose = 'bust', o = {}) => { const k = Math.floor(rnd() * 3); person(pose, x, y, z, o.a || 0, [o.coat ?? pick(COAT), 0x23262c, pick(FACE), pick(HAIRS), o.tint ?? pick(TINTS)], { s: pose === 'bust' ? .37 : .40, kind: o.kind ?? k, look: o.look ?? k % 2, reach: o.reach }); }; /* reach: see figure() in people.js. In a low boat the feet rest on the boards, legs drawn up or stretched out */
const rail = (x0, x1, y, z, c = 0xe9e9e4) => { for (const h of [.07, .13]) box(x1 - x0, .01, .01, (x0 + x1) / 2, y + h, z, c, 'paint'); const n = Math.round((x1 - x0) / .2); for (let i = 0; i <= n; i++) box(.012, .14, .012, x0 + (x1 - x0) * i / n, y, z, c, 'paint'); };
const pane = (x, y, z, w, h, f = 0) => put(memo('bg', () => new THREE.PlaneGeometry(1, 1)), 'cabin', 0xffffff, mtx(x, y + h / 2, z, w, h, 1, 0, f));
export const BOATS = {
  cruiser: { /* white passenger boat: glazed saloon below, open deck and wheelhouse above */
    w: .52, l: 1.6, deck: .20, lights: [-1.2, 1.0, .5, .43], build(i) {
      const WH = 0xf1f0ea, h = hull(3.3, 1), band = [0x1d3a63, 0x8c1c22][i % 2]; put(h, 'paint', WH, mtx(0, -.16, 0, 1, .36, 1)); put(h, 'paint', band, mtx(0, -.17, 0, 1.006, .14, 1.012)); put(h, 'paint', band, mtx(0, .1, 0, 1.006, .03, 1.014)); put(h, 'wood', 0xa98256, mtx(0, .195, 0, .97, .015, .94));
      box(2.3, .28, .8, -.14, .2, 0, WH, 'paint'); for (const s of [-1, 1]) { for (let k = 0; k < 10; k++) pane(-1.17 + k * .228, .265, s * .404, .18, .15, s < 0 ? Math.PI : 0); } pane(1.014, .27, 0, .66, .16, Math.PI / 2); box(2.44, .03, .9, -.14, .47, 0, WH, 'paint'); box(2.36, .012, .82, -.14, .5, 0, 0xb9ab92, 'wood');
      rail(-1.32, .98, .5, .43); rail(-1.32, .98, .5, -.43); for (const z of [-.3, -.1, .1, .3]) for (let k = 0; k < 7; k++) { const x = -1.15 + k * .2; box(.1, .06, .13, x, .51, z, 0x35506e, 'paint'); if (rnd() < .55) rider(x, .55, z); }
      box(.42, .27, .5, .52, .51, 0, WH, 'paint'); for (const s of [-1, 1]) pane(.52, .61, s * .254, .32, .12, s < 0 ? Math.PI : 0); pane(.734, .61, 0, .42, .13, Math.PI / 2); box(.52, .03, .6, .52, .78, 0, band, 'paint'); cyl(.01, .3, .45, .8, 0, 0xdddddd, 'metal', 6); cyl(.055, .16, -1.28, .5, 0, band, 'paint', 10, .85);
      for (const s of [-1, 1]) { beam([1.05, .34, s * .4], [1.6, .37, s * .03], .012, 0xe9e9e4, 'paint'); for (let k = 0; k < 4; k++) { const t = k / 4; box(.011, .14, .011, 1.05 + .52 * t, .2, s * (.4 - .3 * t * t), 0xe9e9e4, 'paint'); } for (const x of [-.8, .1, .8]) ball(.045, x, .08, s * .52, 0x1c1e21, 'dark', 1.2, 8); } rider(1.18, .21, .1, 'stand'); rider(-1.45, .21, -.1, 'stand');
      cyl(.008, .34, -1.6, .2, 0, 0xdddddd, 'metal', 5);
    }
  },
  barge: { /* long working barge turned river boat: dark hull, varnished cabin */
    w: .44, l: 1.75, deck: .17, lights: [-1.05, .95, .4, .3], build() {
      const h = hull(3.5, .86, .3), K = 0x23262b, WD = 0x6e4629; put(h, 'paint', K, mtx(0, -.18, 0, 1, .36, 1)); put(h, 'paint', 0x7a2420, mtx(0, -.17, 0, 1.006, .1, 1.012)); put(h, 'wood', 0x8a6844, mtx(0, .175, 0, .975, .015, .93)); put(h, 'paint', 0xc9b98f, mtx(0, .15, 0, 1.008, .025, 1.014));
      box(2.15, .24, .58, -.05, .18, 0, WD, 'wood'); for (const s of [-1, 1]) for (let k = 0; k < 9; k++) { pane(-1.01 + k * .24, .25, s * .294, .15, .11, s < 0 ? Math.PI : 0); box(.02, .24, .02, -1.13 + k * .24, .18, s * .296, 0x4c2f1a, 'wood'); } pane(1.029, .25, 0, .36, .12, Math.PI / 2);
      box(2.26, .035, .68, -.05, .42, 0, 0xb8ad97, 'plain'); box(1.9, .03, .42, -.05, .455, 0, 0x9c917c, 'plain'); for (let k = 0; k < 5; k++) box(.2, .035, .22, -.85 + k * .4, .485, 0, 0x4c5a62, 'paint');
      box(.4, .36, .52, -1.36, .18, 0, WD, 'wood'); for (const s of [-1, 1]) pane(-1.36, .36, s * .264, .28, .12, s < 0 ? Math.PI : 0); pane(-1.156, .47, 0, .3, .06, Math.PI / 2); box(.5, .03, .62, -1.36, .54, 0, 0x2b2f33, 'paint'); cyl(.026, .26, -.98, .45, .16, K, 'metal', 8);
      for (const s of [-1, 1]) for (const x of [-1, -.2, .7]) put(memo('tyre', () => new THREE.TorusGeometry(.06, .024, 7, 14)), 'dark', 0x141517, mtx(x, .05, s * .445)); cyl(.03, .07, 1.35, .18, 0, K, 'metal', 8); rider(1.2, .19, .12, 'stand'); rider(1.28, .19, -.1, 'stand'); cyl(.01, .42, 1.5, .18, 0, 0xc9c3b0, 'metal', 6);
    }
  },
  rowboat: { /* wooden rowing boat with someone at the oars, which dip and swing */
    w: .22, l: .62, deck: .06, build(i) {
      const W = [0x9a6236, 0x7b4a2a, 0xa9713f][i % 3], h = hull(1.18, .42, .1), T = [0xc8423a, 0x2f6f9c, 0xe0a53a][i % 3]; put(h, 'wood', W, mtx(0, -.15, 0, 1, .22, 1)); put(h, 'wood', 0x5a3a22, mtx(0, .055, 0, .90, .018, .82)); put(h, 'paint', 0xe9e2d2, mtx(0, .035, 0, 1.012, .02, 1.03));
      for (const x of [-.34, -.04, .28]) box(.09, .02, .36, x, .085, 0, 0xb5824f, 'wood'); rider(-.04, .11, 0, 'row', { coat: T, kind: 0, look: 2, reach: .092 }); if (i % 2) rider(.30, .11, 0, 'sit', { a: Math.PI, kind: 0, look: 0, reach: .092 });
    },
    move(g, t, i) { const S = g.userData; if (!S.oars) { const geo = merged([[new THREE.BoxGeometry(.012, .012, .52), 0xc9a06a, mtx(0, 0, .22)], [new THREE.BoxGeometry(.05, .008, .13), 0xc9a06a, mtx(0, 0, .50)]]), m = mat({ vertexColors: true, roughness: .8 }, ''); S.oars = [1, -1].map(s => { const o = new THREE.Mesh(geo, m); o.position.set(.10, .125, s * .185); if (s < 0) o.rotation.y = Math.PI; g.add(o); return o; }); }
      const a = t * 1.7 + i * 2, sw = Math.sin(a) * .5, dip = .20 + .16 * Math.cos(a); S.oars.forEach((o, k) => { o.rotation.set(k ? -dip * -1 : dip, k ? Math.PI + sw : -sw, 0, 'YXZ'); }); }
  },
  canoe: { /* small canoe with one paddler: the first is red, the second blue */
    w: .16, l: .55, deck: .06, build(i) { const h = hull(1.05, .30, .0); put(h, 'paint', [0xc2342b, 0x2a6ea8][i % 2], mtx(0, -.13, 0, 1, .20, 1)); put(h, 'wood', 0x5a3a22, mtx(0, .055, 0, .86, .018, .70)); rider(-.06, .075, 0, 'row', { coat: [0xe0a53a, 0xc8423a][i % 2], kind: 0, look: 1 + i % 2, tint: 0x35506e, reach: .004 }); beam([.05, .23, -.34], [.05, .15, .34], .012, 0xc9a06a, 'wood'); box(.012, .05, .10, .05, .205, -.36, 0xe9e2d2, 'paint'); box(.012, .05, .10, .05, .115, .36, 0xe9e2d2, 'paint'); }
  },
  launch: { /* small open wooden boat with a load under canvas */
    w: .3, l: 1.05, deck: .13, build() {
      const h = hull(2.1, .6, .16); put(h, 'paint', 0x24303b, mtx(0, -.17, 0, 1, .3, 1)); put(h, 'wood', 0x8a5a34, mtx(0, .1, 0, 1.01, .035, 1.02)); put(h, 'wood', 0x5a3a22, mtx(0, .115, 0, .93, .022, .86)); for (const x of [-.45, -.1, .25, .55]) box(.09, .03, x > .5 ? .36 : .5, x, .145, 0, 0x9a6a3e, 'wood');
      put(memo('tarp', () => new THREE.CylinderGeometry(.5, .5, 1, 12, 1, false, -Math.PI / 2, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2)), 'cloth', 0x7b4a33, mtx(.12, .14, 0, .68, .26, .44));
      box(.26, .26, .34, -.58, .14, 0, 0xe4dfd2, 'paint'); for (const s of [-1, 1]) pane(-.58, .25, s * .174, .18, .09, s < 0 ? Math.PI : 0); pane(-.448, .25, 0, .24, .09, Math.PI / 2); box(.34, .025, .42, -.58, .4, 0, 0x7a2420, 'paint'); rider(-.86, .14, .02, 'stand'); rider(.55, .18, 0, 'sit', { reach: .105 });
    }
  }
};
