/* STARS of the advertising screens: a cat, a panda, a runner and a running shoe, modelled in 3D.
   filmStrip('cat' or 'panda') photographs them in 120 poses, once, on a sheet of 10 x 12 pictures; the screens in kit.js then play the pictures as films.
   0-47 the runner, one full stride. 48-95 the mascot waves. 96-111 the shoe turns. 112-119 the mascot breathes in its sleep */
import * as THREE from 'three';
import { loft, blob, face, HAIR } from './people.js';
import { SWOOSH } from './adverts.js';
import { small } from './kit.js';

export const SHEET = { across: 10, down: 12 };
const mats = {}, paint = (c, r = .55, o = {}) => mats[c + '_' + r + (o.name || '')] ??= new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0, ...o });
const mesh = (g, c, r, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(g, c.isMaterial ? c : paint(c, r)); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; return m; };
const group = (x, y, z, ...kids) => { const g = new THREE.Group(); g.position.set(x, y, z); if (kids.length) g.add(...kids); return g; };
/* pebble that is a wide, b high, c deep */
const peb = (a, b, c, pw = 2.3, seg = 28, n = 16) => blob(a, b, c, 0, 0, 0, seg, n, pw);
const pill = (r0, r1, l) => loft([[0, r0 * .55, r0 * .55], [-r0 * .35, r0 * .9, r0 * .9], [-r0 * .8, r0, r0], [-l + r1 * .8, r1, r1], [-l + r1 * .3, r1 * .85, r1 * .85], [-l, r1 * .45, r1 * .45]].reverse(), 20, 2);

/* ---------- the mascot: one body, two characters ---------- */
const CAST = {
  cat: { fur: 0xf6a043, belly: 0xfff0dc, ear: 0xf6a043, inner: 0xffb7a6, arm: 0xf6a043, paw: 0xfff0dc, leg: 0xfff0dc, scarf: 0xe0322f, stripe: 0xd8761f, nose: 0xe8697a },
  panda: { fur: 0xfdfaf4, belly: 0xfdfaf4, ear: 0x2c2c36, inner: 0x474653, arm: 0x2c2c36, paw: 0x2c2c36, leg: 0x2c2c36, scarf: 0x36a35a, patch: 0x34343f, nose: 0x23232b }
};
function headOf(K, asleep) {
  const h = group(0, 0, 0, mesh(peb(.268, .208, .205, 2.5, 40, 24), K.fur, .62)), eyes = [];
  for (const s of [-1, 1]) {
    if (K.patch) { h.add(mesh(peb(.078, .076, .056, 2), K.ear, .6, s * .195, .185, -.02)); h.add(mesh(peb(.044, .043, .02, 2), K.inner, .7, s * .192, .183, .036)); h.add(mesh(peb(.064, .078, .030, 2.1), K.patch, .6, s * .108, -.004, .176, .05, s * .32, s * -.55)); }
    else { h.add(mesh(loft([[0, .098, .056], [.05, .086, .050], [.10, .064, .040], [.135, .038, .026], [.152, .016, .012]], 24, 2.1), K.ear, .62, s * .168, .112, -.01, 0, 0, s * -.34)); h.add(mesh(loft([[0, .064, .02], [.045, .056, .02], [.085, .036, .016], [.108, .012, .008]], 20, 2), K.inner, .7, s * .168, .126, .034, 0, 0, s * -.34)); }
    /* eye with two sparkles, or a closed lid */
    if (asleep) h.add(mesh(new THREE.TorusGeometry(.036, .0085, 10, 20, 2.5), K.patch ? 0x0b0b10 : 0x4a2214, .5, s * .108, .012, .212, 0, s * .28, Math.PI + .32));
    else { const e = group(s * .106, .002, .196, mesh(peb(.040, .051, .022, 2), 0x120d12, .08), mesh(peb(.0145, .0165, .008, 2), paint(0xffffff, .3, { emissive: 0xffffff, emissiveIntensity: .7, name: 'w' }), 0, -.012, .019, .020), mesh(peb(.0065, .007, .005, 2), paint(0xffffff, .3, { emissive: 0xffffff, emissiveIntensity: .7, name: 'w' }), 0, .015, -.020, .020)); e.rotation.y = s * .26; h.add(e); eyes.push(e); }
    h.add(mesh(peb(.040, .024, .012, 2), 0xff9a94, .8, s * .188, -.062, .158, 0, s * .72, 0));
    h.add(mesh(new THREE.TorusGeometry(.019, .0052, 8, 16, 2.7), K.patch ? 0x23232b : 0x5b2c1c, .6, s * .0185, -.072, .234, .1, s * .12, Math.PI + .2));
    if (K.stripe) { for (const y of [-.045, -.075]) h.add(mesh(new THREE.CylinderGeometry(.0028, .0016, .115, 6), 0xfff6ea, .6, s * .232, y, .150, 0, s * .55, s * (1.57 + (y + .06) * 7))); }
  }
  if (K.stripe) for (const [x, l] of [[-.058, .036], [0, .050], [.058, .036]]) h.add(mesh(peb(.0145, l, .016, 2), K.stripe, .65, x, .188 - Math.abs(x) * .20, .098, -1.02, 0, 0));
  h.add(mesh(peb(.092, .060, .045, 2.1), K.belly, .7, 0, -.064, .176)); h.add(mesh(peb(.0215, .0150, .013, 2), K.nose, .25, 0, -.036, .224)); return { h, eyes };
}
function mascot(kind) {
  const K = CAST[kind], { h: head, eyes } = headOf(K), neck = group(0, -.085, .0, head); head.position.set(0, .188, .012);
  const body = group(0, -.44, 0, mesh(peb(.168, .182, .142, 2.3, 36, 20), K.fur, .65, 0, .178, 0), mesh(peb(.120, .132, .05, 2.1), K.belly, .75, 0, .165, .102));
  if (K.patch) body.add(mesh(loft([[.255, .171, .146], [.262, .175, .150], [.30, .163, .140], [.335, .130, .112]], 32, 2.3), K.arm, .65));
  for (const s of [-1, 1]) body.add(mesh(peb(.067, .044, .082, 2.2), K.leg, .7, s * .098, .044, .078), mesh(peb(.028, .022, .012, 2), K.patch ? 0x8d848c : 0xffb7a6, .8, s * .098, .040, .154));
  const arm = s => { const g = group(s * .142, .300, .055, mesh(pill(.050, .047, .165), K.arm, .65), mesh(peb(.053, .049, .050, 2), K.paw, .7, 0, -.150, .002)); for (const [x, y] of [[-.020, -.158], [0, -.166], [.020, -.158]]) g.add(mesh(peb(.0085, .0085, .005, 2), K.patch ? 0x8d848c : 0xffb7a6, .8, x, y + .004, .050)); g.add(mesh(peb(.0175, .0145, .006, 2), K.patch ? 0x8d848c : 0xffb7a6, .8, 0, -.138, .050)); return g; };
  const L = arm(-1), R = arm(1); L.rotation.set(-.42, 0, .20); body.add(L, R);
  /* scarf with a hanging end; tail or a sprig of bamboo */
  const sc = paint(K.scarf, .8); body.add(mesh(new THREE.TorusGeometry(.126, .040, 14, 40).rotateX(Math.PI / 2), sc, 0, 0, .352, .008), mesh(loft([[-.150, .034, .012], [-.145, .038, .014], [-.02, .034, .016], [.02, .026, .016]], 16, 3), sc, 0, -.072, .340, .146, -.16, 0, .12)); for (let i = 0; i < 3; i++) body.add(mesh(new THREE.BoxGeometry(.072, .009, .031), 0xfff4e4, .8, -.0555 - i * .0022, .212 + i * .018, .164 - i * .003, -.16, 0, .12));
  if (K.stripe) { const c = new THREE.CatmullRomCurve3([[-.10, .06, -.09], [-.22, .05, -.09], [-.275, .13, -.07], [-.255, .23, -.05]].map(p => new THREE.Vector3(...p))); body.add(mesh(new THREE.TubeGeometry(c, 30, .034, 14), K.fur, .65), mesh(peb(.0365, .048, .0365, 2), K.belly, .7, -.255, .235, -.05, 0, 0, -.2)); }
  else { const cane = group(-.150, .13, .150, mesh(new THREE.CylinderGeometry(.011, .011, .30, 12), 0x7cb84a, .5, 0, .04, 0)); for (const y of [-.03, .06, .14]) cane.add(mesh(new THREE.CylinderGeometry(.0135, .0135, .008, 12), 0x4f8a2f, .5, 0, y, 0)); for (const [x, y, r] of [[.034, .195, -.9], [-.030, .185, .8], [.030, .115, -1.15], [-.012, .225, .15]]) cane.add(mesh(peb(.012, .046, .006, 2), 0x4fa23c, .5, x, y, .004, 0, 0, r)); cane.rotation.z = .20; body.add(cane); }
  body.add(neck); neck.position.y = .355; const root = group(0, 0, 0, body);
  return { root, pose(u) { /* u 0 to 1: lifts the arm, waves three times, lowers it, blinks */
    const e = (a, b) => { const t = Math.max(0, Math.min(1, (u - a) / (b - a))); return t * t * (3 - 2 * t); }, up = e(.02, .20) * (1 - e(.80, .97)), w = Math.sin((u - .16) / .62 * 6 * Math.PI) * e(.12, .22) * (1 - e(.74, .82));
    R.rotation.set(-.42 + .30 * up, 0, -.20 + up * 2.42 + w * .34); R.scale.setScalar(1 + .16 * up); R.position.x = .142 + .012 * up; neck.rotation.z = .11 * up - w * .035; neck.rotation.y = -.10 * up; body.rotation.z = -.035 * up; body.scale.set(1 + .014 * w * w, 1 - .018 * w * w, 1);
    const bl = Math.max(1 - Math.abs(u - .10) / .035, 1 - Math.abs(u - .88) / .035, 0), sm = up * .16; for (const q of eyes) q.scale.y = Math.max(.08, 1 - bl - sm); } };
}
function sleeper(kind) {
  const K = CAST[kind], { h } = headOf(K, true), belly = group(.085, -.245, -.06, mesh(peb(.300, .195, .200, 2.2, 40, 24), K.fur, .65)); h.scale.setScalar(.92); h.position.set(-.130, -.175, .125); h.rotation.set(.10, .06, .13); const root = group(0, .06, 0, belly, h);
  if (K.stripe) { for (const x of [0, .085, .165]) belly.add(mesh(peb(.017, .070, .024, 2), K.stripe, .65, x, .178 - x * .32, .085, -.95, 0, -x * 1.6)); const c = new THREE.CatmullRomCurve3([[.36, -.33, -.02], [.42, -.39, .10], [.28, -.405, .22], [.08, -.41, .25]].map(p => new THREE.Vector3(...p))); root.add(mesh(new THREE.TubeGeometry(c, 34, .036, 14), K.fur, .65), mesh(peb(.056, .037, .038, 2), K.belly, .7, .07, -.41, .252)); }
  else { belly.add(mesh(peb(.108, .150, .186, 2.2), K.arm, .65, -.09, -.030, .030)); root.add(mesh(peb(.085, .055, .095, 2.2), K.leg, .7, .315, -.385, .10)); }
  for (const x of [-.245, -.02]) root.add(mesh(peb(.070, .038, .062, 2.2), K.paw, .7, x, -.398, .225)); const sc = paint(K.scarf, .8); root.add(mesh(peb(.150, .052, .12, 2.2), sc, 0, -.085, -.345, .10));
  return { root, pose(u) { const b = .5 - .5 * Math.cos(u * Math.PI); belly.scale.set(1 + .012 * b, 1 + .045 * b, 1 + .02 * b); h.position.y = -.175 + .007 * b; } };
}

/* ---------- the runner, in the same style as the people in the streets ---------- */
const TONES = [0, 0, 0xc98a5e, 0x24140d, 0, 0x120d10, 0xffffff, 0x8a4636, 0xb87850, 0];
function runner() {
  const SK = 0xc98a5e, TOP = 0xff5a1f, SH = 0x1a2030, l = []; face(l, { smile: .036 }); HAIR.crop(l); const head = group(0, -.80, 0); for (const [g, , m, part] of l) { const o = new THREE.Mesh(g, paint(TONES[part % 10], .6)); if (m) o.applyMatrix4(m); o.castShadow = o.receiveShadow = true; head.add(o); }
  head.add(mesh(loft([[.945, .083, .086], [.950, .087, .090], [.972, .084, .087], [.976, .078, .081]], 24, 2.5), 0xffffff, .7)); const nod = group(.012, .305, 0, head);
  const trunk = group(0, .50, 0, mesh(loft([[-.02, .066, .080], [.02, .074, .088], [.09, .070, .084], [.17, .079, .100], [.235, .076, .108], [.270, .056, .086], [.292, .036, .046]], 26, 2.4), TOP, .6), mesh(loft([[-.060, .060, .078], [-.045, .076, .094], [.012, .078, .092], [.028, .073, .086]], 26, 2.4), SH, .6), nod);
  trunk.add(mesh(peb(.012, .012, .004, 2), 0xffffff, .5, .078, .20, 0)); const limbs = [];
  const shoe = () => { const g = group(0, -.232, 0, mesh(loft([[-.040, .070, .034, .026], [-.034, .078, .038, .028], [-.016, .078, .037, .028], [-.012, .070, .032, .026]], 24, 2.6), 0xffffff, .5), mesh(peb(.066, .031, .033, 2.3), 0xc8f23a, .5, .020, -.004, 0), mesh(loft([[0, .034, .030, -.012], [.034, .031, .028, -.012]], 18, 2.3), 0xc8f23a, .5)); g.add(mesh(peb(.028, .009, .0345, 2), 0x15171c, .5, .016, .000, 0, 0, 0, .35)); return g; };
  for (const s of [-1, 1]) {
    const knee = group(0, -.218, 0, mesh(pill(.041, .030, .235), SK, .55), mesh(loft([[-.228, .034, .034], [-.150, .0385, .0385], [-.144, .034, .034]], 22, 2), 0xffffff, .8), shoe()), hip = group(0, .475, s * .052, mesh(pill(.058, .043, .245), SK, .55), mesh(loft([[-.125, .062, .058], [-.118, .066, .062], [-.03, .066, .060], [.022, .050, .046]], 22, 2.2), SH, .6), knee);
    const elbow = group(0, -.150, 0, mesh(pill(.029, .024, .155), SK, .55), mesh(peb(.029, .034, .025, 2.2), SK, .55, .004, -.166, 0), mesh(loft([[-.140, .027, .027], [-.112, .0285, .0285]], 16, 2), s > 0 ? 0xffffff : 0x15171c, .7)), arm = group(0, .235, s * .114, mesh(pill(.038, .030, .172), SK, .55), mesh(loft([[-.062, .044, .043], [-.054, .047, .046], [-.01, .046, .044], [.020, .030, .030]], 20, 2.1), TOP, .6), elbow);
    trunk.add(arm); limbs.push({ s, hip, knee, arm, elbow }); }
  const lift = group(0, 0, 0, trunk, ...limbs.map(q => q.hip)), root = group(-.01, -.452, 0, lift); lift.rotation.y = -.52; root.scale.setScalar(.85);
  return { root, pose(u) { const f0 = u * 6.28318; lift.position.y = .030 + .030 * Math.abs(Math.sin(f0 + .35)); trunk.rotation.z = -.15; trunk.rotation.y = .16 * Math.sin(f0); nod.rotation.set(0, -.13 * Math.sin(f0), .10);
    for (const { s, hip, knee, arm, elbow } of limbs) { const f = f0 + (s > 0 ? Math.PI : 0), a = .20 + .84 * Math.sin(f), k = .22 + 1.35 * (.5 + .5 * Math.sin(f + 1.25)) ** 2; hip.rotation.z = a; knee.rotation.z = -k; knee.children[2].rotation.z = .30 * Math.sin(f + 1.2); arm.rotation.set(s * -.10, 0, .15 - .82 * Math.sin(f)); elbow.rotation.z = 1.42 + .22 * Math.sin(f); } } };
}

/* ---------- the running shoe: toe to the right, 1 unit long ---------- */
const curve = P => x => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const a = P[i - 1], b = P[i], m = j => { const p = P[Math.max(0, j - 1)], q = P[Math.min(P.length - 1, j + 1)]; return (q[1] - p[1]) / (q[0] - p[0]); }, h = b[0] - a[0], t = (x - a[0]) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * a[1] + (t3 - 2 * t2 + t) * h * m(i - 1) + (-2 * t3 + 3 * t2) * b[1] + (t3 - t2) * h * m(i); } return P.at(-1)[1]; };
function trainer() {
  const bot = curve([[0, .060], [.12, .012], [.35, 0], [.62, .006], [.82, .040], [1, .118]]), top = curve([[0, .215], [.12, .190], [.4, .150], [.7, .135], [.9, .140], [1, .150]]), ws = curve([[0, .060], [.035, .112], [.14, .142], [.38, .128], [.62, .160], [.78, .166], [.90, .142], [.96, .102], [.988, .062], [1, .018]]);
  const up = curve([[.015, .400], [.05, .490], [.12, .462], [.22, .440], [.31, .500], [.36, .478], [.50, .375], [.66, .285], [.80, .246], [.91, .222], [.965, .190], [.985, .160]]), wu = curve([[.015, .050], [.05, .092], [.14, .116], [.34, .116], [.55, .136], [.74, .148], [.88, .128], [.945, .092], [.972, .056], [.985, .016]]);
  const grid = (nx, na, fn, colour) => { const P = [], C = [], ix = [], c = new THREE.Color(); for (let i = 0; i <= nx; i++) for (let j = 0; j <= na; j++) { const p = fn(i / nx, j / na); P.push(...p); c.set(colour(...p, j / na)); C.push(c.r, c.g, c.b); } for (let i = 0; i < nx; i++) for (let j = 0; j < na; j++) { const a = i * (na + 1) + j, b = a + na + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
  const pw = (v, e) => Math.sign(v) * Math.abs(v) ** e, side = (x, k) => { const a = k * Math.PI, y0 = top(x) - .03, H = up(x) - y0, W = wu(x); return [x, y0 + H * pw(Math.sin(a), .80), W * pw(Math.cos(a), .72) * (1 - .10 * Math.sin(a))]; };
  const ORANGE = 0xff4d14, WHITE = 0xfbfaf7, GREY = 0xdfe3e8, NAVY = 0x161c2b;
  const upper = grid(130, 60, (u, v) => side(.015 + u * .970, v), (x, y, z, v) => { const h = (y - top(x)) / Math.max(.05, up(x) - top(x)), c = Math.abs(v - .5) * 2; if (x < .20 - .10 * h) return ORANGE; if (x > .84 + .07 * h) return GREY; if (x > .33 && x < .70 && c < .30 + (x - .33) * .12) return NAVY; const dot = Math.sin(x * 210) * Math.sin(v * 120); return dot > .55 ? 0xe9ebee : WHITE; });
  const sole = grid(120, 48, (u, v) => { const x = u, a = v * 6.28318, m = (bot(x) + top(x)) / 2, H = (top(x) - bot(x)) / 2; return [x, m + H * pw(Math.sin(a), .55), ws(x) * pw(Math.cos(a), .42) * (1 + .05 * Math.cos(a * 2 - .6))]; }, (x, y) => y < bot(x) + .022 ? NAVY : y > bot(x) + .030 + .055 * (1 - x) * 1.6 && x < .42 - (y - .1) * .8 ? ORANGE : WHITE);
  const V = r => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: r, side: THREE.DoubleSide }), g = group(-.5, -.23, 0, mesh(upper, V(.62), 0), mesh(sole, V(.45), 0));
  /* mouth of the shoe with a padded collar, tongue, pull tab, laces */
  g.add(mesh(peb(.108, .030, .070, 2.1), 0x0e1118, .9, .175, .452, 0, 0, 0, -.10)); const ringC = new THREE.CatmullRomCurve3(Array.from({ length: 24 }, (_, i) => { const a = i / 24 * 6.28318; return new THREE.Vector3(.178 + Math.cos(a) * .118, .456 + .030 * Math.cos(a * 2) - .012 * Math.cos(a), Math.sin(a) * .078); }), true); g.add(mesh(new THREE.TubeGeometry(ringC, 60, .020, 12, true), NAVY, .75)); g.add(mesh(peb(.026, .080, .056, 2.6), NAVY, .7, .318, .500, 0, 0, 0, .42), mesh(peb(.008, .026, .030, 2.8), WHITE, .6, .322, .535, 0, 0, 0, .42), mesh(new THREE.TorusGeometry(.026, .009, 8, 16), ORANGE, .6, .030, .500, 0, 0, Math.PI / 2 * .9, 0));
  for (let i = 0; i < 6; i++) { const x = .375 + i * .052, L = [.24, .33, .42, .5, .58, .67, .76].map((v, k) => { const [X, Y, Z] = side(x + (i % 2 ? 1 : -1) * (v - .5) * .05, v); return new THREE.Vector3(X, Y + .010, Z); }); g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L), 20, .0095, 8), 0xffffff, .7)); }
  for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([[.345, .492, 0], [.33, .545, s * .035], [.365, .560, s * .075], [.395, .485, s * .060], [.375, .470, s * .008]].map(p => new THREE.Vector3(...p))); g.add(mesh(new THREE.TubeGeometry(c, 26, .0085, 8), 0xffffff, .7)); }
  /* the sign, laid on both sides: found by looking where the side is at that height */
  const onSide = (x, y) => { let a = 0, b = .5; for (let i = 0; i < 16; i++) { const m = (a + b) / 2; side(x, m)[1] < y ? a = m : b = m; } return side(x, a)[2]; }, cv = document.createElement('canvas'); cv.width = 720; cv.height = 300; const q = cv.getContext('2d'); q.scale(30, 30); q.translate(0, -6.6); q.fillStyle = '#fff'; q.fill(new Path2D(SWOOSH)); const tx = new THREE.CanvasTexture(cv);
  for (const s of [-1, 1]) { const P = [], T = [], ix = [], nx = 40, ny = 16, X0 = .20, X1 = .70, Y0 = .175, Y1 = .385; for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) { const u = i / nx, v = j / ny, x = X0 + (X1 - X0) * u, y = Math.min(up(x) - .02, Y0 + (Y1 - Y0) * v + .06 * (.5 - u)); P.push(x, y, (onSide(x, y) + .0045) * s); T.push(1 - u, v); } for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const a = i * (ny + 1) + j, b = a + ny + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); } const d = new THREE.BufferGeometry(); d.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); d.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); d.setIndex(ix); d.computeVertexNormals(); if (s < 0) d.attributes.normal.array.forEach((v, i, a) => a[i] = -v);
    const m = new THREE.Mesh(d, new THREE.MeshStandardMaterial({ color: 0x10141f, roughness: .35, map: null, alphaMap: tx, alphaTest: .5, side: THREE.DoubleSide })); m.receiveShadow = true; g.add(m); }
  const root = group(0, .02, 0, g); root.scale.setScalar(.92); return { root, pose(u) { root.rotation.set(.30, -.62 + 1.05 * u, .10); } };
}

/* ---------- the photo session ---------- */
const sheets = {};
export function filmStrip(kind) {
  if (sheets[kind]) return sheets[kind]; const { across: nx, down: ny } = SHEET, px = small ? 170 : 340, W = nx * px, H = ny * px, r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(W, H, false); r.setClearColor(0, 0); r.autoClear = false; r.clear(); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.setScissorTest(true);
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(2 * Math.atan(.5 / 3.6) * 57.2958, 1, .5, 9); cam.position.set(0, .30, 3.588); cam.lookAt(0, 0, 0); sc.add(new THREE.HemisphereLight(0xffffff, 0xe6c8d0, 2.15));
  for (const [c, i, x, y, z, sh] of [[0xfff1de, 2.7, -1.6, 2.6, 2.6, 1], [0xbcd3ff, 1.0, 2.6, .6, 1.4], [0xffffff, 2.3, 1.2, 1.8, -2.6], [0xffffff, 1.4, -2.2, .8, -1.6]]) { const l = new THREE.DirectionalLight(c, i); l.position.set(x, y, z); if (sh) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); Object.assign(l.shadow.camera, { left: -.75, right: .75, top: .75, bottom: -.75, near: .5, far: 7 }); l.shadow.radius = 5; l.shadow.normalBias = .012; } sc.add(l); }
  for (const [model, first, n, u] of [[runner(), 0, 48, i => i / 48], [mascot(kind), 48, 48, i => i / 47], [trainer(), 96, 16, i => i / 15], [sleeper(kind), 112, 8, i => i / 7]]) { sc.add(model.root); for (let i = 0; i < n; i++) { const k = first + i, x = k % nx * px, y = H - (Math.floor(k / nx) + 1) * px; model.pose(u(i)); r.setViewport(x, y, px, px); r.setScissor(x, y, px, px); r.render(sc, cam); } sc.remove(model.root); model.root.traverse(o => o.geometry?.dispose()); }
  const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(r.domElement, 0, 0); r.dispose(); r.forceContextLoss(); return sheets[kind] = c;
}
