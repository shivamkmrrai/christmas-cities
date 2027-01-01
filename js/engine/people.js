/* PEOPLE: rounded little figures with a face, hair, clothes, hands and shoes. 1 unit tall, facing +x.
   Every piece carries a number: colour slot + 10 x limb.
   slots: 0 coat, 1 trousers, 2 skin, 3 hair, 4 accent (scarf, hat, bag), 5 dark, 6 white, 7 lips, 8 ears and nose, 9 leather. limbs: 1, 2 legs, 3, 4 arms */
import * as THREE from 'three';
import { merged, mtx, memo, put, weld, small } from './kit.js';

/* a soft, slightly square tube through rows [y, half depth, half width, shift x, shift z]; both ends are closed */
export function loft(rows, seg = 12, pw = 2.5, shape) {
  const V = [], ix = [], R = [[rows[0][0], 0, 0, rows[0][3], rows[0][4]], ...rows, [rows.at(-1)[0], 0, 0, rows.at(-1)[3], rows.at(-1)[4]]], f = v => Math.sign(v) * Math.abs(v) ** (2 / pw);
  R.forEach(([y, a, b, cx = 0, cz = 0]) => { for (let i = 0; i < seg; i++) { const t = (i + .5) / seg * 6.28318; let p = [cx + f(Math.cos(t)) * a, y, cz + f(Math.sin(t)) * b]; if (shape) p = shape(...p); V.push(...p); } });
  for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < seg; i++) { const a = j * seg + i, b = j * seg + (i + 1) % seg; if (j) ix.push(a, a + seg, b); if (j < R.length - 2) ix.push(b, a + seg, b + seg); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
/* pebble: a ball with slightly square sides */
export const blob = (a, h, b, x, y, z, seg = 8, n = 5, pw = 2.4) => loft(Array.from({ length: n }, (_, i) => { const t = (i + .5) / n * Math.PI, s = Math.sin(t) ** .85; return [y - Math.cos(t) * h, a * s, b * s, x, z]; }), seg, pw);
const P = (g, slot, limb = 0, m = null) => [g, 0xffffff, m, slot + limb * 10];
const bx = (w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) => [new THREE.BoxGeometry(w, h, d), mtx(x, y, z, 1, 1, 1, rx, ry, rz)], B = (slot, limb, ...q) => { const [g, m] = bx(...q); return P(g, slot, limb, m); };
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

const HEAD = [[.800, .040, .042, .010], [.812, .058, .060, .008], [.842, .071, .073, .004], [.885, .075, .078], [.930, .075, .077], [.965, .066, .067, -.002], [.986, .042, .043, -.003]];
const grown = (e, from = 0) => HEAD.slice(from).map(([y, a, b, c = 0], i, l) => [y + (i === l.length - 1 ? e : i > l.length - 3 ? e * .7 : 0), a + e, b + e, c]);
/* hair is the head a little larger, cut off along a hairline that is high in front and low behind */
const hair = (e, line, low = 0, high = 9) => loft([...(low ? [[low, .070 + e, .074 + e, -.012], [low + .04, .074 + e, .078 + e, -.010]] : []), [.838, .073 + e, .075 + e, 0], [.86, .075 + e, .077 + e, 0], [.885, .075 + e, .078 + e], [.91, .075 + e, .078 + e], ...grown(e, 4)], 16, 2.5, (x, y, z) => [x, Math.min(high, Math.max(y, line(x, z))), z]);
export function face(l, { brow = 3, smile = .030 } = {}) {
  l.push(P(loft([[.775, .032, .034], [.81, .032, .034]], 10), 2), P(loft(HEAD, 16, 2.6), 2), P(blob(.013, .014, .012, .082, .876, 0, 7, 4), 8));
  for (const s of [-1, 1]) l.push(P(blob(.007, .0165, .0135, .0725, .901, s * .031, 8, 5), 6), P(blob(.0045, .0105, .0085, .0785, .899, s * .029, 7, 4), 5), B(brow, 0, .010, .0075, .032, .0755, .930, s * .032, s * .16), P(blob(.013, .019, .009, -.004, .888, s * .083, 7, 5), 8));
  l.push(B(7, 0, .006, .0055, smile, .0755, .846, 0), ...[-1, 1].map(s => B(7, 0, .006, .0052, .011, .0750, .8492, s * smile * .60, -s * -.75)));
}
export const HAIR = {
  quiff: l => l.push(P(hair(.009, x => .846 + .112 * smooth(-.035, .05, x)), 3), P(blob(.040, .020, .058, .036, .994, .008, 9, 5), 3), P(blob(.030, .015, .040, .052, .980, -.020, 8, 4), 3)),
  crop: l => l.push(P(hair(.007, x => .850 + .108 * smooth(-.02, .045, x)), 3), P(blob(.045, .012, .050, .010, .998, .0, 9, 4), 3)),
  long: l => l.push(P(hair(.012, x => .765 + .195 * smooth(.012, .058, x), .765), 3), P(blob(.030, .018, .062, .046, .978, .012, 9, 4), 3)),
  bun: l => l.push(P(hair(.010, x => .845 + .115 * smooth(-.01, .055, x)), 3), P(blob(.036, .034, .036, -.052, 1.012, 0, 9, 6), 3), P(blob(.024, .014, .058, .050, .976, 0, 9, 4), 3)),
  bob: l => l.push(P(hair(.015, x => .822 + .122 * smooth(.02, .060, x), .822), 3), P(blob(.020, .018, .064, .062, .957, 0, 9, 4), 3)),
  under: l => l.push(P(hair(.007, x => .765 + .175 * smooth(.012, .058, x), .765, .940), 3)),
  hat: l => l.push(P(hair(.007, x => .846 + .10 * smooth(-.01, .03, x)), 3), P(loft([[.925, .083, .086], [.955, .084, .087], [.985, .073, .076], [1.010, .050, .052], [1.022, .022, .023]], 14), 4), P(loft([[.915, .086, .089], [.922, .092, .095], [.942, .092, .095], [.950, .085, .088]], 14), 4), P(blob(.024, .024, .024, 0, 1.040, 0, 8, 6), 6)),
  cap: l => l.push(P(hair(.007, x => .848 + .10 * smooth(-.01, .03, x)), 3), P(loft([[.935, .084, .087], [.955, .090, .092], [.978, .082, .085], [.996, .050, .055]], 14), 0), P(blob(.040, .007, .058, .078, .940, 0, 9, 4), 0))
};
/* a beard covers the jaw and stops at the ears */
const jaw = (x, y, z, top) => x < -.006 ? [x * .4, Math.min(y, .85), z * .5] : [x, Math.min(y, top + .03 * smooth(.062, .02, x)), z];
const beard = l => l.push(P(loft([[.792, .044, .046, .012], [.806, .064, .067, .010], [.835, .078, .080, .005], [.862, .081, .0835, .001], [.885, .0805, .0835]], 16, 2.6, (x, y, z) => jaw(x, y, z, .866)), 3), P(blob(.008, .009, .034, .084, .860, 0, 8, 4), 3));
const tache = l => l.push(...[-1, 1].map(s => P(blob(.009, .0085, .021, .082, .859, s * .016, 7, 4), 3, 0)));
const scarf = l => l.push(P(new THREE.TorusGeometry(.051, .022, 7, 14), 4, 0, mtx(.004, .800, 0, 1.02, 1.1, 1, Math.PI / 2)), P(loft([[.640, .009, .024, .092], [.70, .010, .023, .096], [.785, .013, .020, .070]], 8, 3), 4, 0));

function legs(l, boots) {
  for (const [s, k] of [[-1, 1], [1, 2]]) { const z = s * .053;
    l.push(P(loft([[.052, .043, .043, .002, z], [.090, .042, .042, .002, z], [.25, .044, .043, .002, z], [.40, .053, .050, 0, z], [.505, .056, .052, 0, z]], 10), 1, k));
    if (boots) l.push(P(loft([[.03, .042, .040, .002, z], [.10, .046, .045, .002, z], [.20, .049, .048, .002, z], [.215, .050, .049, .002, z]], 10), 9, k)); else l.push(P(loft([[.044, .046, .046, .002, z], [.050, .049, .048, .002, z], [.074, .049, .048, .002, z], [.080, .045, .044, .002, z]], 10), 1, k));
    /* shoe: rounded toe on a dark sole */ l.push(P(blob(.072, .030, .041, .030, .036, z, 10, 5, 2.6), 9, k), P(loft([[.0, .072, .040, .031, z], [.013, .075, .043, .031, z]], 10, 2.8), 5, k)); }
}
function arms(l, slot = 0, glove = 2) {
  for (const [s, k] of [[-1, 3], [1, 4]]) { const z = q => s * q;
    l.push(P(loft([[.452, .029, .028, .014, z(.156)], [.458, .036, .035, .014, z(.156)], [.482, .036, .035, .013, z(.155)], [.488, .032, .031, .013, z(.155)], [.60, .036, .034, .004, z(.148)], [.70, .040, .037, 0, z(.135)], [.752, .037, .034, 0, z(.122)], [.778, .022, .020, 0, z(.108)]], 10), slot, k), P(blob(.023, .034, .015, .018, .428, z(.157), 8, 5), glove, k), P(blob(.0085, .020, .009, .041, .438, z(.149), 6, 4), glove, k)); }
}
const JACKET = [[.425, .078, .108], [.435, .085, .115], [.50, .082, .110], [.60, .084, .114], [.69, .084, .121], [.745, .073, .112], [.780, .050, .072], [.800, .030, .038]];
const LONG = [[.235, .098, .114], [.245, .106, .122], [.36, .098, .114], [.50, .083, .100], [.55, .080, .097], [.63, .084, .106], [.70, .082, .117], [.750, .071, .108], [.782, .048, .070], [.800, .030, .038]];
const button = (l, xs) => xs.forEach(([x, y]) => l.push(P(blob(.005, .007, .007, x, y, 0, 6, 3), 5)));

/* kind 0: short coat and trousers; 1: long coat and knitted hat; 2: long coat with a belt. Each kind comes in a few variations */
export const LOOKS = [3, 2, 3, 1];
export function human(kind, look = 0) { if (kind === 3) return santa(); const l = []; face(l, { smile: look === 1 ? .024 : .032 }); legs(l, kind === 2); arms(l);
  if (kind === 0) {
    l.push(P(loft(JACKET, 16), 0));
    if (look === 0) { /* white shirt and bow tie in an open coat */ HAIR.quiff(l); l.push(P(loft([[.565, .006, .008, .082], [.65, .008, .022, .083], [.735, .010, .036, .074], [.785, .012, .040, .044]], 8, 3), 6), ...[-1, 1].map(s => P(blob(.012, .019, .021, .078, .768, s * .021, 7, 4), 4)), P(blob(.013, .010, .009, .082, .768, 0, 6, 4), 4)); button(l, [[.091, .60], [.092, .645], [.091, .69]]); }
    if (look === 1) { HAIR.crop(l); beard(l); scarf(l); l.push(P(blob(.040, .088, .070, -.108, .635, 0, 10, 6, 3), 4), P(blob(.018, .040, .050, -.146, .600, 0, 8, 5, 3), 4)); button(l, [[.086, .49], [.087, .55], [.088, .61]]); }
    if (look === 2) { HAIR.cap(l); tache(l); scarf(l); button(l, [[.086, .49], [.087, .55], [.088, .61]]); }
  }
  if (kind === 1) { l.push(P(loft(LONG, 16), 0)); scarf(l); if (look) HAIR.under(l); HAIR.hat(l); button(l, [[.100, .36], [.090, .45], [.083, .54], [.088, .62]]); }
  if (kind === 2) { l.push(P(loft(LONG, 16), 0), P(loft([[.520, .083, .100], [.524, .088, .105], [.552, .087, .104], [.556, .081, .098]], 14), 4), B(6, 0, .008, .024, .030, .088, .538, 0)); [HAIR.long, HAIR.bun, HAIR.bob][look](l); button(l, [[.098, .40], [.091, .46], [.089, .61], [.088, .67]]); if (look === 1) scarf(l); else l.push(P(loft([[.752, .066, .088], [.775, .066, .082], [.800, .048, .056], [.806, .042, .048]], 14), 4));
    if (look !== 1) l.push(P(blob(.044, .038, .017, .014, .335, .160, 8, 5, 3), 4, 4), P(new THREE.TorusGeometry(.028, .005, 5, 10), 4, 4, mtx(.014, .375, .160))); }
  return merged(l);
}
function santa() { const l = []; face(l, { brow: 4 });
  for (const [s, k] of [[-1, 1], [1, 2]]) { const z = s * .062; l.push(P(loft([[.18, .056, .054, 0, z], [.30, .062, .058, 0, z], [.48, .068, .062, 0, z]], 10), 0, k), P(loft([[.03, .050, .047, .002, z], [.12, .054, .051, .002, z], [.205, .056, .054, .002, z]], 10), 5, k), P(loft([[.196, .056, .054, .002, z], [.202, .062, .060, .002, z], [.226, .062, .060, .002, z], [.232, .056, .054, .002, z]], 10), 4, k), P(blob(.080, .034, .048, .034, .038, z, 10, 5, 2.6), 5, k)); }
  l.push(P(loft([[.375, .112, .128], [.40, .128, .144], [.48, .142, .156], [.56, .140, .156], [.65, .116, .142], [.735, .086, .122], [.785, .055, .075], [.80, .03, .04]], 18), 0), P(loft([[.362, .112, .128], [.368, .126, .142], [.402, .134, .150], [.410, .124, .140]], 16), 4), P(loft([[.496, .143, .157], [.500, .149, .163], [.532, .149, .163], [.536, .142, .156]], 18), 5), B(4, 0, .012, .044, .052, .150, .516, 0), B(5, 0, .014, .024, .030, .152, .516, 0), P(loft([[.545, .006, .018, .139], [.64, .008, .018, .119], [.76, .010, .018, .078]], 8, 3), 4));
  arms(l, 0, 5); for (const [s, k] of [[-1, 3], [1, 4]]) l.push(P(loft([[.462, .036, .035, .014, s * .156], [.468, .044, .043, .014, s * .156], [.494, .044, .043, .013, s * .155], [.500, .036, .035, .013, s * .155]], 10), 4, k));
  /* full beard, moustache, hat with a bent tip, sack */
  l.push(P(loft([[.690, .020, .026, .098], [.715, .036, .048, .082], [.765, .054, .068, .052], [.815, .076, .080, .016], [.862, .081, .084, .002], [.885, .080, .083]], 16, 2.4, (x, y, z) => jaw(x, y, z, .864)), 4), ...[-1, 1].map(s => P(blob(.014, .013, .028, .090, .857, s * .020, 8, 4), 4)), P(hair(.009, x => .846 + .10 * smooth(-.01, .03, x)), 4));
  l.push(P(loft([[.930, .088, .091], [.938, .097, .100], [.965, .097, .100], [.973, .087, .090]], 16), 4), P(loft([[.965, .084, .087], [1.00, .076, .078, -.006], [1.045, .056, .058, -.022], [1.085, .036, .037, -.050], [1.100, .020, .020, -.082], [1.085, .010, .010, -.112]], 12), 0), P(blob(.027, .027, .027, -.122, 1.072, 0, 8, 6), 4), P(blob(.115, .145, .125, -.175, .655, .045, 12, 7, 2.2), 3), P(blob(.045, .040, .048, -.120, .815, .055, 9, 5), 3)); return merged(l); }

/* ---- the same people as fixed little models, for boats, steps and platforms. pose: 'stand', 'sit', 'row' (sitting, arms forward), 'bust' (sitting, no legs). y = 0 is the ground, or the seat. reach: how far below the seat the soles are, for somebody 1 unit tall (longer shins, same shoes) ---- */
const c1 = new THREE.Color();
export function figure(pose, [coat, legsC, skin, hairC, acc], kind = 0, look = 0, reach = .22) {
  const src = memo('person' + kind + look, () => human(kind, look)), A = src.attributes, n = A.position.count, p = [], N = [], C = [], sat = pose !== 'stand', lift = sat ? -.455 : 0, col = i => c1.set(i === 5 ? 0x1b1a1c : i === 6 ? 0xf3efe6 : i === 9 ? 0x3a2416 : i === 7 ? 0x8a4a3c : [coat, legsC, skin, hairC, acc][i === 8 ? 2 : i]);
  for (let i = 0; i < n; i++) { const part = A.part.getX(i), limb = Math.floor(part / 10), slot = Math.round(part % 10); if (pose === 'bust' && (limb === 1 || limb === 2)) continue; let x = A.position.getX(i), y = A.position.getY(i), z = A.position.getZ(i), a = A.normal.getX(i), b = A.normal.getY(i);
    if (sat && (limb === 1 || limb === 2)) { const t = .49 - y; if (t < .235) { [x, y] = [t + .01, .49 + x]; [a, b] = [-b, a]; } else { x += .225; y += .235 - (reach - .22) * Math.min(1, (t - .235) / .155); } }
    if (sat && !limb && y < .45) y = .45; /* a long coat ends at the seat */
    if (limb > 2 && sat) { const w = pose === 'row' ? 1.15 : .55, X = x, Y = y - .77, c = Math.cos(w), s = Math.sin(w); x = X * c - Y * s; y = X * s + Y * c + .77; [a, b] = [a * c - b * s, a * s + b * c]; }
    p.push(x, y + lift, z); N.push(a, b, A.normal.getZ(i)); const q = col(slot); slot === 8 ? C.push(q.r, q.g * .82, q.b * .78) : C.push(q.r, q.g, q.b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g;
}
export const person = (pose, x, y, z, turn, colours, { m = 'cloth', s = .43, kind = 0, look = 0, reach } = {}) => put(weld(figure(pose, colours, kind, look, reach), small ? .014 / s : 0), m, 0xffffff, mtx(x, y, z, s, s, s, 0, turn), 0);
/* several coloured models as one */
export const joined = L => { const g = new THREE.BufferGeometry(); for (const [k, n] of [['position', 3], ['normal', 3], ['color', 3]]) { const a = []; for (const q of L) for (const v of q.attributes[k].array) a.push(v); g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); } g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; };
