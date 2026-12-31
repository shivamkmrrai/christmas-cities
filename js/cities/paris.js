/* PARIS: one city plug-in. Everything the engine needs is in the object at the bottom. */
import * as THREE from 'three';
import { fir, stall, cart, cane, gift, balloons, snowman, deer, lightArch, STAFF, STEAM } from '../engine/noel.js';
import { H, WATER, FLOOR, M, small, rnd, rr, pick, reseed, district, at, mtx, put, stamp, memo, thin, box, cyl, ball, lathe, beam, archPanel, frustum, merged, bulb, string, lamp, blockR, blockE, solid, tree, bulbs, WARM, PARTY } from '../engine/kit.js';

const LIME = 0xd9c9ab, LIGHT = 0xe6d9c0, ZINC = 0x76838f, IRON = 0x84705a, BLACK = 0x1d2022;
const bx = (w, h, d, x, y, z, c) => [thin(), c, mtx(x, y + h / 2, z, w, h, d)];
/* bank of the Seine */
const bankL = 9.5;
const B0 = 3.4, B1 = 8.8;
const bankR = z => z < B0 ? 16.5 : z > B1 ? 23 : 16.5 + 6.5 * (1 - Math.cos((z - B0) / (B1 - B0) * Math.PI)) / 2;
const bankEnd = B0 + (B1 - B0) * Math.acos(1 - 11 / 6.5) / Math.PI;

/* ---- one detailed French window, repeated ~1500 times ---- */
const winGeo = rail => () => {
  const w = .36, h = .64, S = 0xe2d5bb, P = 0xe9e6dd, l = [
    bx(.07, h + .06, .09, -w / 2 - .035, 0, .02, S), bx(.07, h + .06, .09, w / 2 + .035, 0, .02, S), bx(w + .22, .07, .13, 0, h + .02, .03, S), bx(w + .3, .035, .17, 0, h + .09, .04, S), bx(w + .16, .045, .13, 0, -.045, .03, S), bx(.08, .12, .12, 0, h - .02, .04, S),
    bx(.025, h, .035, -w / 2 + .012, 0, .005, P), bx(.025, h, .035, w / 2 - .012, 0, .005, P), bx(.032, h, .04, 0, 0, .008, P), bx(w, .025, .035, 0, h - .025, .005, P), bx(w, .02, .03, 0, h * .68, .004, P), bx(w, .02, .03, 0, h * .34, .004, P)];
  if (rail) { for (let i = 0; i < 9; i++) l.push(bx(.01, .2, .01, -w / 2 + .01 + i * w / 8.4, 0, .1, BLACK)); l.push(bx(w + .04, .016, .022, 0, .2, .1, BLACK), bx(w + .04, .012, .016, 0, .02, .1, BLACK), bx(w, .01, .012, 0, .13, .1, BLACK)); }
  return merged(l);
};
const railGeo = () => { const l = [bx(1, .022, .03, 0, .25, 0, BLACK), bx(1, .014, .018, 0, .02, 0, BLACK), bx(1, .01, .014, 0, .19, 0, BLACK)]; for (let i = 0; i < 14; i++) l.push(bx(.011, .24, .011, -.5 + (i + .5) / 14, .01, 0, BLACK)); for (let i = 0; i < 4; i++) l.push([memo('ringlet', () => new THREE.TorusGeometry(.045, .007, 3, 7)), BLACK, mtx(-.375 + i * .25, .11, 0)]); return merged(l); };
const winFar = () => { const w = .36, h = .64, S = 0xe2d5bb, P = 0xe9e6dd; return merged([bx(w + .22, .07, .1, 0, h + .02, .03, S), bx(w + .16, .045, .1, 0, -.045, .03, S), bx(.07, h, .06, -w / 2 - .035, 0, .02, S), bx(.07, h, .06, w / 2 + .035, 0, .02, S), bx(.032, h, .03, 0, 0, .012, P), bx(w, .025, .025, 0, h * .55, .01, P)]); };
const pane = () => new THREE.PlaneGeometry(1, 1);
const win = (x, y, z, rail = 1, s = 1) => { stamp(rail === 9 ? 'winF' : rail ? 'winR' : 'winP', rail === 9 ? winFar : winGeo(rail), 'dark', mtx(x, y, z, s, s, 1), true); stamp('glass', pane, 'glass', mtx(x, y + .32 * s, z + .006, .36 * s, .64 * s, 1), false); };
const wreath = (x, y, z, s = 1) => { put(memo('wreath', () => new THREE.TorusGeometry(.13, .038, 6, 14)), 'hedge', 0x2f5a30, mtx(x, y, z, s, s, s)); box(.07 * s, .06 * s, .03, x, y - .16 * s, z + .03, 0xb3202a, 'cloth'); for (let i = 0; i < 5; i++) { const a = i * 1.257; bulb(x + Math.cos(a) * .13 * s, y + Math.sin(a) * .13 * s, z + .05, WARM[i % 3], .5); } };

const SHOPS = [[0x7a1f22, 0xb32d2c], [0x1f3d33, 0x2f6b52], [0x20303f, 0xe9e2d0], [0x3a2a1e, 0xc7a05a], [0x16181a, 0xb32d2c]];
/* a Haussmann building. faces: {0:+z,1:+x,2:-z,3:-x}, 2 = street front, 1 = courtyard side */
function haus(x, z, w, d, faces) {
  const tone = pick([LIME, 0xd4c3a2, 0xdccdb3, 0xcfbf9f, 0xe0d2b9]), g0 = 1.12, f = .86 + rr(-.015, .015), n = 4, h = g0 + f * n + .16, mh = 1.08;
  at(x, 0, z, 0, () => {
    box(w, h, d, 0, 0, 0, tone);
    for (const s in faces) at(0, 0, 0, s * Math.PI / 2, () => {
      const L = s % 2 ? d : w, D = s % 2 ? w : d, Zf = D / 2, nb = Math.max(2, Math.round(L / .72)), g = L / nb, full = faces[s] === 2, X = i => -L / 2 + g * (i + .5);
      if (full) {
        const sh = pick(SHOPS), door = Math.floor(nb / 2);
        box(L, .1, .1, 0, 0, Zf + .02, 0xa39880); box(L, .08, .16, 0, g0 - .02, Zf + .05, LIGHT); box(L, .05, .22, 0, g0 + .06, Zf + .07, LIGHT);
        for (let i = 0; i < nb; i++) {
          box(.12, g0 - .1, .09, X(i) - g / 2, .1, Zf + .02, LIGHT);
          if (i === door) { put(archPanel(g - .1, g0 - .12, .08, .36, .82, 8), 'stone', LIGHT, mtx(X(i), .02, Zf + .02)); box(.36, .8, .02, X(i), .02, Zf + .01, 0x27402f, 'wood'); wreath(X(i), .6, Zf + .06, .8); }
          else { box(g - .14, .16, .07, X(i), g0 - .3, Zf + .03, sh[0], 'paint'); box(g - .14, .18, .06, X(i), .02, Zf + .02, sh[0], 'paint'); stamp('shop', pane, 'shop', mtx(X(i), .51, Zf + .025, g - .16, .62, 1), false); box(.02, .62, .03, X(i), .2, Zf + .03, sh[0], 'paint');
            if (rnd() < .5) { put(memo('box'), 'cloth', sh[1], mtx(X(i), .86, Zf + .22, g - .1, .015, .44, .42)); box(g - .1, .07, .01, X(i), .7, Zf + .42, sh[1], 'cloth'); } }
        }
        for (let i = 0; i < nb; i += 2) lamp(X(i), Zf + .5, pick(['255,190,110', '255,168,84', '255,205,140']), 1.5, .62);
      } else box(L, .1, .06, 0, g0, Zf, LIGHT);
      for (let k = 0; k < n; k++) {
        const y = g0 + .12 + k * f, balc = full && (k === 1 || k === 3);
        for (let i = 0; i < nb; i++) win(X(i), y, Zf, !full || s > 1 ? 9 : balc ? 0 : 1, k === 3 ? .92 : 1);
        if (balc && s > 1) box(L, .055, .27, 0, y - .1, Zf + .12, LIGHT); else if (balc) { box(L, .055, .27, 0, y - .1, Zf + .12, LIGHT); for (let i = 0; i <= nb; i++) box(.06, .13, .18, -L / 2 + g * i, y - .22, Zf + .08, LIGHT); for (let i = 0; i < nb; i++) stamp('rail', railGeo, 'dark', mtx(X(i), y - .045, Zf + .24, g, 1, 1)); string([-L / 2, y + .2, Zf + .27], [L / 2, y + .2, Zf + .27], 0, Math.round(L * 5), WARM, .55); }
        else if (full) box(L, .03, .05, 0, y - .1, Zf + .01, LIGHT);
        if (full && k === 1 && rnd() < .35) wreath(0, y + .32, Zf + .05, 1.1);
      }
      box(L, .1, .2, 0, h - .1, Zf + .08, LIGHT); box(L, .05, .3, 0, h, Zf + .12, LIGHT); for (let i = 0, q = Math.round(L / .16); i < q; i++) box(.06, .07, .12, -L / 2 + (i + .5) * L / q, h - .17, Zf + .06, LIGHT);
      if (full) string([-L / 2, h - .02, Zf + .3], [L / 2, h - .02, Zf + .3], 0, Math.round(L * 4), WARM, .6);
      /* dormers */
      for (let i = 0; i < nb; i++) { const q = i % 2 === 0 || full; if (!q) continue; box(.46, .72, .3, X(i), h + .12, Zf - .16, LIGHT, 'plain'); win(X(i), h + .17, Zf - .005, s > 1 || !full ? 9 : 0, .78); put(memo('dorm', () => new THREE.CylinderGeometry(.27, .27, .42, 10, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).scale(1, .55, 1)), 'slate', ZINC, mtx(X(i), h + .83, Zf - .17)); }
    });
    const i = k => faces[k] ? .34 : 0, J = k => faces[k] ? .8 : 0; const a = w - i(3) - i(1), b = d - i(0) - i(2);
    frustum(w, d, mh, [i(3), i(1), i(0), i(2)], 0, h + .05, 0, pick([0x5b6672, 0x64707b, 0x545e69]), 'slate');
    frustum(a + .06, b + .06, .34, [J(3), J(1), J(0), J(2)], (i(3) - i(1)) / 2, h + mh + .05, (i(0) - i(2)) / 2, ZINC, 'slate');
    /* chimney stacks with rows of clay pots */
    const across = !faces[1] || !faces[3]; for (const q of [-1, 1]) { const cx = across ? q * (w / 2 - .16) : rr(-.2, .2), cz = across ? 0 : q * (d / 2 - .5), lw = across ? .22 : .9, ld = across ? .95 : .22; box(lw, 1, ld, cx, h + mh - .15, cz, 0xb9a88c, 'brick'); box(lw + .06, .05, ld + .06, cx, h + mh + .85, cz, LIGHT); for (let p = 0; p < 5; p++) { const o = -.36 + p * .18; cyl(.045, .2, cx + (across ? 0 : o), h + mh + .9, cz + (across ? o : 0), 0xa65f3e, 'plain', 7, .8); } }
    if (rnd() < .5) { beam([.3, h + mh + .3, 0], [.3, h + mh + 1.1, 0], .014, BLACK, 'dark'); for (let p = 0; p < 4; p++) beam([.12, h + mh + .75 + p * .09, 0], [.48, h + mh + .75 + p * .09, 0], .009, BLACK, 'dark'); }
  });
}
/* a block: buildings wrapped round a courtyard */
function block(x0, z0, x1, z1, t = 2.9) {
  const w = x1 - x0, d = z1 - z0; blockR((x0 + x1) / 2, (z0 + z1) / 2, w, d);
  const row = (a, b, fn) => { const L = b - a, n = Math.max(1, Math.round(L / 3.4)); for (let i = 0; i < n; i++) fn(a + L * (i + .5) / n, L / n); };
  haus(x0 + t / 2, z0 + t / 2, t, t, { 2: 2, 3: 2 }); haus(x1 - t / 2, z0 + t / 2, t, t, { 2: 2, 1: 2 }); haus(x0 + t / 2, z1 - t / 2, t, t, { 0: 2, 3: 2 }); haus(x1 - t / 2, z1 - t / 2, t, t, { 0: 2, 1: 2 });
  row(x0 + t, x1 - t, (c, l) => { haus(c, z0 + t / 2, l, t, { 2: 2, 0: 1 }); haus(c, z1 - t / 2, l, t, { 0: 2, 2: 1 }); });
  row(z0 + t, z1 - t, (c, l) => { haus(x0 + t / 2, c, t, l, { 3: 2, 1: 1 }); haus(x1 - t / 2, c, t, l, { 1: 2, 3: 1 }); });
  box(w - 2 * t, .06, d - 2 * t, (x0 + x1) / 2, .1, (z0 + z1) / 2, 0x8f8a80, 'pave');
}

/* ---- Eiffel Tower, beam by beam ---- */
const EX = -2.5, EZ = -2.4;
const PROF = [[0, 4.75], [1.5, 4.0], [3, 3.35], [4.5, 2.85], [6.8, 2.1], [9.1, 1.6], [11, 1.28], [13.5, 1.0], [17, .72], [21.8, .42]];
const hw = y => { for (let i = 1; i < PROF.length; i++) if (y <= PROF[i][0]) { const [a, b] = PROF[i - 1], [c, d] = PROF[i], t = (y - a) / (c - a); return b + (d - b) * t; } return .42; };
const lw = y => y < 4.5 ? 1.75 - .5 * y / 4.5 : y < 9.1 ? 1.25 - .4 * (y - 4.5) / 4.6 : Math.min(hw(y), .85);
const sparks = [];
function eiffel() {
  const spark = (a, b) => { const t = rnd(); sparks.push(EX + a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, EZ + a[2] + (b[2] - a[2]) * t); };
  const B = (a, b, t) => { beam(a, b, t, IRON); if (rnd() < .55) spark(a, b); };
  at(EX, 0, EZ, 0, () => {
    const face = (p, q, r, s, t, dbl) => { /* p,q bottom - r,s top: lattice panel */
      const m = (u, v, k) => u.map((e, i) => e + (v[i] - e) * k); B(p, s, t); B(q, r, t); B(r, s, t * 1.25);
      if (dbl) { const c = m(p, q, .5), e = m(r, s, .5), l = m(p, r, .5), o = m(q, s, .5); B(c, l, t * .7); B(c, o, t * .7); B(e, l, t * .7); B(e, o, t * .7); }
    };
    const lv = [0, .9, 1.8, 2.7, 3.6, 4.5, 5.45, 6.4, 7.3, 8.2, 9.1];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const c = y => { const o = hw(y), i = o - lw(y); return [[o * sx, y, o * sz], [i * sx, y, o * sz], [i * sx, y, i * sz], [o * sx, y, i * sz]]; };
      for (let k = 0; k < lv.length - 1; k++) { const a = c(lv[k]), b = c(lv[k + 1]); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; B(a[i], b[i], k < 5 ? .13 : .1); face(a[i], a[j], b[i], b[j], k < 5 ? .055 : .045, k < 7); } }
      const o = 4.75 - .85; for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) box(.62, .42, .62, sx * o + a * .72, 0, sz * o + b * .72, 0xb9ab92); blockR(EX + sx * o, EZ + sz * o, 2.2, 2.2);
    }
    /* upper shaft */
    const ys = [9.1]; while (ys.at(-1) < 21.4) ys.push(Math.min(21.8, ys.at(-1) + .42 + hw(ys.at(-1)) * .42));
    for (let k = 0; k < ys.length - 1; k++) { const y0 = ys[k], y1 = ys[k + 1], a = hw(y0), b = hw(y1), C = (r, y) => [[r, y, r], [-r, y, r], [-r, y, -r], [r, y, -r]], P = C(a, y0), Q = C(b, y1);
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; B(P[i], Q[i], .085); face(P[i], P[j], Q[i], Q[j], .036, a > .75);
        const gp = Math.max(0, a - lw(y0)), gq = Math.max(0, b - lw(y1)); if (gp > .06) for (const u of [-1, 1]) { const f = (p, q, g, r) => { const mx = (p[0] + q[0]) / 2, mz = (p[2] + q[2]) / 2, k = g / r; return [mx + (p[0] - mx) * k * u, p[1], mz + (p[2] - mz) * k * u]; }; B(f(P[i], P[j], gp, a), f(Q[i], Q[j], gq, b), .05); } } }
    /* the four great arches */
    for (let s = 0; s < 4; s++) at(0, 0, 0, s * Math.PI / 2, () => {
      const N = 22, z = y => hw(y) - .06, p = (a, r) => { const y = .75 + Math.sin(a) * r * 1.02; return [Math.cos(a) * r, y, z(Math.max(0, y))]; };
      for (let i = 0; i < N; i++) { const a = i / N * Math.PI, b = (i + 1) / N * Math.PI, A = p(a, 3.02), C = p(b, 3.02), D = p(a, 3.32), E = p(b, 3.32); beam(A, C, .08, IRON); beam(D, E, .06, IRON); beam(A, E, .03, IRON); beam(D, C, .03, IRON); beam(A, D, .035, IRON); if (i % 2) bulb(A[0], A[1], A[2] + .06, 0xffc36b, .8); }
    });
    /* platforms */
    const deck = (y, r, h, n) => { box(r * 2, .1, r * 2, 0, y, 0, IRON, 'iron'); box(r * 2 + .16, .06, r * 2 + .16, 0, y + h, 0, 0x8a6d50, 'iron'); for (let s = 0; s < 4; s++) at(0, 0, 0, s * Math.PI / 2, () => { for (let i = 0; i <= n; i++) { const x = -r + 2 * r * i / n; box(.035, h, .05, x, y + .05, r, IRON, 'iron'); box(.02, .26, .02, x, y + h + .06, r + .05, IRON, 'iron'); if (i < n) put(memo('arcl', () => new THREE.TorusGeometry(.5, .07, 4, 7, Math.PI)), 'iron', IRON, mtx(x + r / n, y + h - .13, r, r / n * 1.7, .16, .5)); } box(r * 2 + .1, .025, .03, 0, y + h + .32, r + .05, IRON, 'iron'); }); };
    deck(4.5, 3.02, .36, 26); box(3.9, .5, 3.9, 0, 4.92, 0, 0x6e5540, 'iron'); for (let s = 0; s < 4; s++) at(0, 0, 0, s * Math.PI / 2, () => { for (let i = 0; i < 9; i++) stamp('glass', pane, 'glass', mtx(-1.7 + i * .425, 5.17, 1.96, .36, .34, 1), false); string([-3, 4.86, 3.12], [3, 4.86, 3.12], 0, 30, WARM, .7); });
    deck(9.1, 1.78, .3, 16); box(2, .42, 2, 0, 9.5, 0, 0x6e5540, 'iron');
    box(1.3, .1, 1.3, 0, 21.7, 0, IRON, 'iron'); box(1.02, .42, 1.02, 0, 21.8, 0, 0x6e5540, 'iron'); box(1.36, .07, 1.36, 0, 22.2, 0, IRON, 'iron'); for (let s = 0; s < 4; s++) at(0, 0, 0, s * Math.PI / 2, () => { for (let i = 0; i <= 10; i++) box(.018, .22, .018, -.62 + i * .124, 22.27, .62, IRON, 'iron'); box(1.26, .02, .02, 0, 22.48, .62, IRON, 'iron'); });
    box(.66, .5, .66, 0, 22.27, 0, IRON, 'iron'); cyl(.36, .3, 0, 22.77, 0, IRON, 'iron', 12, .7); cyl(.2, .4, 0, 23.05, 0, IRON, 'iron', 10, .6); cyl(.07, 1.1, 0, 23.4, 0, IRON, 'iron', 8, .6); cyl(.03, 1.5, 0, 24.4, 0, IRON, 'iron', 6, .4); for (let i = 0; i < 5; i++) box(.24, .03, .03, 0, 24 + i * .2, 0, IRON, 'iron', i); bulb(0, 25.95, 0, 0xff3020, 1.6, 2);
    /* lift rails + ice rink under the tower */
    box(.4, 12.6, .4, 0, 9.2, 0, 0x5c4633, 'iron');
    cyl(2.45, .1, 0, .06, 0, 0x7c5a3e, 'wood', 40); cyl(2.3, .115, 0, .06, 0, 0xb9d6e4, 'ice', 40); for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283, q = [Math.cos(a) * 2.4, .14, Math.sin(a) * 2.4], a2 = (i + 1) / 30 * 6.283, q2 = [Math.cos(a2) * 2.4, .4, Math.sin(a2) * 2.4]; box(.03, .27, .03, q[0], .14, q[2], 0xf0ede6, 'paint'); beam([q[0], .4, q[2]], q2, .03, 0xf0ede6, 'paint'); bulb(q[0], .46, q[2], WARM[i % 3], .8); }
    blockE(EX, EZ, 2.5); lamp(0, 0, '255,190,110', 5.5, .75); for (const a of [-1, 1]) for (const b of [-1, 1]) lamp(a * 3.9, b * 3.9, '255,150,60', 3.4, .95);
  });
}

/* ---- Arc de Triomphe ---- */
function arc() {
  at(-16, 0, -2, Math.PI / 2, () => {
    blockR(-16, -2, 3.4, 6.2); const S = 0xdccdb1, W = 6, D = 2.9;
    put(archPanel(W, 4.7, D, 2.05, 3.95, 24), 'stone', S, null); for (const s of [-1, 1]) for (const q of [-1, 1]) { put(archPanel(1.1, 2.5, .06, .74, 2.2, 14), 'stone', 0xe5d8bf, mtx(s * (W / 2 + .01), 0, 0, 1, 1, 1, 0, Math.PI / 2)); }
    for (const s of [-1, 1]) box(.02, 1.9, .7, s * (W / 2 + .02), .05, 0, 0x2b241d, 'dark');
    box(W + .3, .3, D + .3, 0, 0, 0, 0xb9ab92); box(W + .16, .12, D + .16, 0, 2.75, 0, 0xe8dcc4);
    for (const f of [0, Math.PI]) at(0, 0, 0, f, () => { const Z = D / 2;
      for (const s of [-1, 1]) { box(1.5, .75, .16, s * 2.02, .3, Z + .05, S); /* sculpture groups: overlapping figures */ for (let i = 0; i < 9; i++) { const x = s * 2.02 + rr(-.42, .42), y = 1.05 + rr(0, .75), t = rr(.8, 1.15); cyl(.1 * t, .5 * t, x, y, Z + .1, 0xe2d5bc, 'plain', 7, .7); ball(.07 * t, x, y + .57 * t, Z + .13, 0xe2d5bc, 'plain', 1.15, 8); beam([x, y + .42 * t, Z + .14], [x + rr(-.3, .3), y + rr(.3, .8), Z + .24], .06, 0xe2d5bc, 'plain'); } put(memo('wing', () => new THREE.ConeGeometry(.16, .7, 5)), 'plain', 0xe2d5bc, mtx(s * 2.02 - .25, 2.25, Z + .1, 1, 1, .5, 0, 0, .7)); put(memo('wing'), 'plain', 0xe2d5bc, mtx(s * 2.02 + .25, 2.25, Z + .1, 1, 1, .5, 0, 0, -.7));
        box(1.35, .85, .07, s * 2.02, 3.05, Z + .02, 0xe5d9c0); for (let i = 0; i < 12; i++) { const x = s * 2.02 - .58 + i * .105; cyl(.035, .5 + rr(0, .14), x, 3.12, Z + .07, 0xd9ccb2, 'plain', 5); ball(.038, x, 3.75, Z + .08, 0xd9ccb2, 'plain', 1, 6); } }
      const r = 1.03; for (let i = 0; i < 17; i++) { const a = i / 16 * Math.PI; put(memo('box'), 'stone', 0xe8dcc4, mtx(Math.cos(a) * 1.13, 2.92 + Math.sin(a) * 1.13, Z + .03, .2, .19, .1, 0, 0, a)); } box(.28, .42, .2, 0, 3.98, Z + .05, 0xe8dcc4); });
    box(W + .1, .42, D + .1, 0, 4.7, 0, S); for (const f of [0, 1, 2, 3]) at(0, 0, 0, f * Math.PI / 2, () => { const L = f % 2 ? D : W, Z = (f % 2 ? W : D) / 2 + .07; for (let i = 0, n = Math.round(L / .1); i < n; i++) { cyl(.028, .24, -L / 2 + (i + .5) * L / n, 4.77, Z, 0xd9ccb2, 'plain', 5); ball(.03, -L / 2 + (i + .5) * L / n, 5.04, Z, 0xd9ccb2, 'plain', 1, 5); } for (let i = 0, n = Math.round(L / .17); i < n; i++) box(.08, .1, .14, -L / 2 + (i + .5) * L / n, 5.1, Z + .05, 0xe8dcc4); for (let i = 0, n = Math.round(L / .62); i < n; i++) { const x = -L / 2 + (i + .5) * L / n; put(memo('shield', () => new THREE.CylinderGeometry(.17, .17, .08, 14).rotateX(Math.PI / 2)), 'plain', 0xe5d9c0, mtx(x, 5.9, Z - .02)); box(.07, .8, .07, x + L / n / 2, 5.5, Z - .03, 0xe5d9c0); } });
    box(W + .5, .13, D + .5, 0, 5.2, 0, 0xe8dcc4); box(W, 1.05, D, 0, 5.33, 0, S); box(W + .3, .12, D + .3, 0, 6.36, 0, 0xe8dcc4); box(W - .1, .22, D - .1, 0, 6.48, 0, S); box(W - .5, .1, D - .5, 0, 6.68, 0, 0xa79c88, 'pave');
    lamp(0, 0, '255,180,100', 3.6, 1); for (const s of [-1, 1]) for (const q of [-1, 1]) lamp(s * 2, q * 2.1, '255,170,90', 2, .8);
    string([-3.1, 6.5, 1.65], [3.1, 6.5, 1.65], 0, 36, WARM, .8); string([-3.1, 6.5, -1.65], [3.1, 6.5, -1.65], 0, 36, WARM, .8); for (const s of [-1, 1]) string([s * 3.1, 6.5, -1.65], [s * 3.1, 6.5, 1.65], 0, 18, WARM, .8);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, x = Math.cos(a) * 4, z = Math.sin(a) * 4; cyl(.05, .3, x, .08, z, 0x34383a, 'dark', 8, .8); ball(.05, x, .42, z, 0x34383a, 'dark'); beam([x, .3, z], [Math.cos(a + .52) * 4, .3, Math.sin(a + .52) * 4], .018, BLACK, 'dark'); }
  });
}

function lampPost(x, z, two = 0) {
  blockE(x, z, .08); cyl(.075, .1, x, .1, z, BLACK, 'metal', 8, .8); cyl(.05, .16, x, .2, z, BLACK, 'metal', 8, .6); cyl(.024, .95, x, .34, z, BLACK, 'metal', 7, .8); ball(.035, x, .62, z, BLACK, 'metal');
  const head = (X, Z, y) => { cyl(.05, .15, X, y, Z, 0xfff0cf, 'glow', 6, 1.45); cyl(.09, .06, X, y + .15, Z, BLACK, 'metal', 6, .3); bulb(X, y + .08, Z, 0xffcf8a, 2.4, 3); };
  if (two) { beam([x - .2, 1.18, z], [x + .2, 1.18, z], .022, BLACK, 'metal'); head(x - .2, z, 1.2); head(x + .2, z, 1.2); } else head(x, z, 1.28);
  put(memo('bow', () => new THREE.TorusGeometry(.06, .018, 5, 10)), 'cloth', 0xb3202a, mtx(x, .95, z + .03)); lamp(x, z, '255,184,104', 2.7, .85);
}
/* lit star hanging across a street */
function star(x, y, z, r, c = 0xffd28a) { for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + .314, k = i % 2 ? r : r * .45, b = (i + 1) / 10 * 6.283 + .314, l = i % 2 ? r * .45 : r; string([x + Math.cos(a) * k, y + Math.sin(a) * k, z], [x + Math.cos(b) * l, y + Math.sin(b) * l, z], 0, 3, [c], .6); } }
/* a slim pole and a real wire, so every string of lights hangs from something */
function pole(x, z, h) { blockE(x, z, .07); cyl(.05, .05, x, .1, z, BLACK, 'metal', 10, .8); cyl(.019, h - .1, x, .12, z, BLACK, 'metal', 8, .72); ball(.032, x, h + .03, z, 0xdba63f, 'metal', 1, 10); beam([x, h - .1, z], [x, h - .03, z + .09], .01, BLACK, 'metal'); }
function wire(a, b, sag, n, cs, s) { const N = 12, P = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t) + .03, a[2] + (b[2] - a[2]) * t]; for (let i = 0; i < N; i++) beam(P(i / N), P((i + 1) / N), .008, 0x25282b, 'dark'); string(a, b, sag, n, cs, s); }
const CAR = [19.3, -8.4], XT = [19.2, -.6];

function build() {
  reseed(23); sparks.length = 0;
  /* ground plates */
  const plate = (x0, z0, x1, z1, y, c, m) => box(x1 - x0, y + .02, z1 - z0, (x0 + x1) / 2, -.02, (z0 + z1) / 2, c, m);
  district(0, () => {
    plate(-22, -22, 9.45, 22, .0, 0x6b6c70, 'road');
    const P = 0xb5ada0; /* pavements with kerbs */
    for (const [a, b, c, d] of [[-22, 9.6, -11.7, 22], [-10.2, 9.6, 3.3, 22], [-22, -22, -10, -11.6], [-8.4, -22, 7 - 3.4, -11.6], [8.1, -22, 9.5, 22], [-10, -7.8, 4.3, 4.7]]) { plate(a, b, c, d, .1, P, 'pave'); }
    plate(-9.7, -7.5, 4, 4.4, .115, 0xc9b999, 'pave'); /* pale esplanade */
    for (const [a, b, c, d] of [[-9.4, -7.2, -7.7, 2.2], [2.75, -7.2, 3.8, 2.2], [-7.2, -7.3, 2.2, -7.25 + .5]]) { plate(a, b, c, d, .16, 0x5f7d38, 'grass'); }
    plate(-22, 3.55, -11.75, 5.1, .1, P, 'pave');
    cyl(5.6, .02, -16, 0, -2, 0x7d7a77, 'cobble', 64); cyl(4.15, .1, -16, 0, -2, 0xb9b0a1, 'pave', 48);
    /* crossings + lane lines */
    const cross = (x, z, n, ax) => { for (let i = 0; i < n; i++) box(ax ? .17 : 1, .012, ax ? 1 : .17, x + (ax ? i * .34 : 0), .004, z + (ax ? 0 : i * .34), 0xd8d6cf, 'road'); };
    cross(-10.1, 5.2, 10, 0); cross(3.9, 5.2, 10, 0); cross(4.95, 9.1, 9, 1); cross(4.95, 3.6, 9, 1); cross(-10.4, -10.9, 9, 0); cross(3.9, -10.9, 9, 0); cross(4.95, -11.4, 9, 1);
    for (let z = -21.5; z < 22; z += 1.1) if (!(z > 3 && z < 10) && !(z > -12 && z < -8)) box(.06, .012, .55, 6.35, .004, z, 0xd8d6cf, 'road');
    for (let x = -21.5; x < 4; x += 1.1) { box(.55, .012, .06, x, .004, 6.95, 0xd8d6cf, 'road'); if (x > -9) box(.55, .012, .06, x, .004, -9.7, 0xd8d6cf, 'road'); }
    /* quay wall, lower walk, parapet, bookstalls */
    box(.3, 1.5, 44, 9.6, -1.42, 0, 0xb3a68f); box(1.15, .8, 44, 10.2, WATER - .5, 0, 0xa3977f, 'pave'); for (let i = 0; i < 40; i++) { const z = -21.4 + i * 1.1; if (Math.abs(z + 4) < 1.5 || Math.abs(z + 19.4) < 1.3) continue; box(.2, .36, 1.1, 9.45, .1, z, 0xc6baa3); box(.28, .06, 1.12, 9.45, .46, z, 0xd9cdb6); if (i % 4 === 1 && z > 1) { box(.26, .24, .8, 9.42, .5, z, 0x2c4a37, 'wood'); put(memo('box'), 'wood', 0x2c4a37, mtx(9.34, .82, z, .03, .3, .82, 0, 0, .5)); for (let b = 0; b < 9; b++) box(.12, .1, .06, 9.38, .72, z - .34 + b * .085, pick([0x9c3a30, 0xd9cba8, 0x34506b, 0x6d7a4a]), 'cloth'); } if (i % 5 === 2) { cyl(.05, .12, 10.62, WATER + .3, z, BLACK, 'metal', 8, 1.2); put(memo('tyre', () => new THREE.TorusGeometry(.09, .035, 6, 12)), 'dark', 0x17181a, mtx(10.8, WATER + .16, z + .4, 1, 1, 1, 0, Math.PI / 2)); } }
    blockR(9.5, 0, .3, 44);
  });
  /* right bank */
  district(.15, () => {
    const s = new THREE.Shape(); s.moveTo(16.5, 22); for (let i = 0; i <= 24; i++) { const z = B0 + i * (bankEnd - B0) / 24; s.lineTo(Math.min(22, bankR(z)), -z); } s.lineTo(22, 22); s.closePath();
    put(new THREE.ExtrudeGeometry(s, { depth: .1, bevelEnabled: false }).rotateX(-Math.PI / 2), 'pave', 0xc7b898, mtx(0, .02, 0));
    for (let i = 0; i < 66; i++) { const z = -21.7 + i * .46, z2 = z + .46, x = Math.min(22, bankR(z)), x2 = Math.min(22, bankR(z2)); if (z > bankEnd) break; const l = Math.hypot(x2 - x, .46), a = Math.atan2(x2 - x, .46); box(.3, 1.5, l + .08, (x + x2) / 2, -1.4, (z + z2) / 2, 0xb3a68f, 'stone', a); if (Math.abs(z + 4) < 1.4 || Math.abs(z + 19.4) < 1.2) continue; box(.18, .34, l + .05, (x + x2) / 2, .1, (z + z2) / 2, 0xc6baa3, 'stone', a); box(.26, .06, l + .06, (x + x2) / 2, .44, (z + z2) / 2, 0xd9cdb6, 'stone', a); solid.push([(x + x2) / 2, z, .4, .4, 1]); }
    /* formal garden */
    at(19.4, .1, -15, 0, () => { for (const a of [-1, 1]) for (const b of [-1, 1]) { box(1.6, .05, 1.9, a * 1.25, 0, b * 1.6, 0x587a36, 'grass'); for (const [w, d, x, z] of [[1.7, .14, 0, .92], [1.7, .14, 0, -.92], [.14, 1.9, .8, 0], [.14, 1.9, -.8, 0]]) box(w, .24, d, a * 1.25 + x, 0, b * 1.6 + z, 0x3b5a2b, 'hedge'); for (let i = 0; i < 26; i++) ball(.05, a * 1.25 + rr(-.6, .6), .1, b * 1.6 + rr(-.7, .7), pick([0xb93a44, 0xe9dfe6, 0xc96a8a]), 'hedge', 1, 5); put(memo('topi', () => new THREE.ConeGeometry(.2, .7, 9)), 'hedge', 0x365428, mtx(a * 1.25, .4, b * 1.6)); } cyl(.68, .16, 0, 0, 0, LIGHT, 'stone', 24); cyl(.09, .5, 0, .1, 0, LIGHT, 'stone', 8); cyl(.16, .07, 0, .55, 0, LIGHT, 'stone', 14, 2); });
    blockE(19.4, -15, .7); for (const a of [-1, 1]) for (const b of [-1, 1]) blockR(19.4 + a * 1.25, -15 + b * 1.6, 1.8, 2);
    [[17.4, -20.8], [21.3, -20.9], [21.3, -17.4], [21.5, -12.4], [17.3, -10.6], [21.4, -6.3], [17.3, -6.4]].forEach(a => tree(a[0], a[1], rr(.85, 1), { y: .1 }));
    [[17.1, -14], [17.1, -9], [21.5, -10], [17.1, -1.6], [21.6, 1.0], [21.5, -14.5]].forEach(a => lampPost(...a));
    /* carousel base */
    at(CAR[0], .1, CAR[1], 0, () => { cyl(1.5, .14, 0, 0, 0, 0xa33a32, 'paint', 32); cyl(1.52, .04, 0, .12, 0, 0xe0b04a, 'metal', 32); cyl(.34, 1.5, 0, .14, 0, 0xe9dcc0, 'paint', 12); const n = 16; for (let i = 0; i < n; i++) { put(memo('canopy', () => new THREE.CylinderGeometry(.12, 1.62, .62, 3, 1, true, 0, Math.PI / 8)), 'cloth', i % 2 ? 0xb3302d : 0xf0e4cc, mtx(0, 1.95, 0, 1, 1, 1, 0, i * Math.PI / 8)); put(memo('box'), 'paint', i % 2 ? 0xe0b04a : 0xb3302d, mtx(Math.sin((i + .5) * Math.PI / 8) * 1.57, 1.56, Math.cos((i + .5) * Math.PI / 8) * 1.57, .62, .2, .04, 0, (i + .5) * Math.PI / 8)); bulb(Math.sin(i * Math.PI / 8) * 1.64, 1.48, Math.cos(i * Math.PI / 8) * 1.64, WARM[i % 3], 1); bulb(Math.sin(i * Math.PI / 8) * .9, 1.98, Math.cos(i * Math.PI / 8) * .9, WARM[i % 3], .8); } cyl(.06, .3, 0, 2.2, 0, 0xe0b04a, 'metal', 8, .4); star(0, 2.6, 0, .14); lamp(0, 0, '255,178,92', 3.4, 1); });
    blockE(...CAR, 1.6);
    /* the big Christmas tree */
    at(XT[0], .1, XT[1], 0, () => { cyl(.52, .3, 0, 0, 0, 0x6e4a2c, 'wood', 10, 1.08); cyl(.575, .05, 0, .27, 0, 0xb01f28, 'cloth', 24); for (let i = 0; i < 10; i++) box(.03, .3, .02, Math.sin(i * .6283) * .53, 0, Math.cos(i * .6283) * .53, 0x4a3323, 'wood', i * .6283);
      for (let i = 0; i < 15; i++) { const a = i * .419 + .2, s = rr(.13, .25), q = rr(.82, 1.12); gift(Math.cos(a) * q, 0, Math.sin(a) * q, s, pick([0xb01f28, 0x2c5a3c, 0xe9e2d6, 0x24476b, 0x8f1a22]), pick([0xdba63f, 0xf3e9d6, 0xb01f28]), a * 2); } lamp(0, 0, '255,180,100', 3.8, 1); });
    fir(XT[0], .3, XT[1], 5.1, 1.5, { big: true });
    /* lawn at the water's edge */
    { const g = new THREE.Shape(); g.moveTo(17, -2.75); for (let i = 0; i <= 20; i++) { const z = 2.75 + i * (bankEnd - 3.05) / 20; g.lineTo(Math.min(21.75, bankR(z) + .5), -z); } g.lineTo(21.75, -2.75); g.closePath(); put(new THREE.ExtrudeGeometry(g, { depth: .04, bevelEnabled: false }).rotateX(-Math.PI / 2), 'grass', 0x5f7d38, mtx(0, .1, 0)); }
    for (const z of [1.35, 1.85, 2.35]) lightArch(18.25, .12, z, 0); deer(19.75, .17, 3.35, .785, 1.15); deer(21.15, .17, 3.35, .785 + Math.PI, 1.0, 1);
    for (const [x, z, s] of [[17.35, 2.6, .85], [19.2, 2.6, .85], [17.35, .55, 1], [21.3, -1.9, 1]]) cane(x, .1, z, s * 1.25, .785); for (const [x, z] of [[16.95, 1.7], [21.6, 2.35], [17.2, -12.7], [21.5, -11.1]]) { fir(x, .1, z, rr(1.15, 1.45), .44); blockE(x, z, .35); }
    cart(21.05, -3.0, -Math.PI / 2, 0, 0); cart(20.7, -11.0, 0, 2, 1); cart(17.5, -2.45, Math.PI / 2, 1, 2); balloons(20.55, 1.35); blockE(20.55, 1.35, .3);
    blockE(...XT, 1.35);
  });
  /* bridges */
  const bridge = (z, wd, x1) => { const x0 = 9.3, L = x1 - x0, n = 2, sp = L / n, top = t => .1 + .5 * (1 - (2 * t - 1) ** 2);
    const s = new THREE.Shape(); s.moveTo(0, .02); for (let i = 0; i < n; i++) { const a = i * sp + .28, b = (i + 1) * sp - .28, c = (a + b) / 2; s.lineTo(a, -1.35); s.lineTo(a, -.9); s.absellipse(c, -.9, (b - a) / 2, .98, Math.PI, 0, true); s.lineTo(b, -1.35); } s.lineTo(L, .02); for (let i = 0; i <= 24; i++) s.lineTo(L * (1 - i / 24), top(1 - i / 24));
    at(x0, 0, z, 0, () => { put(new THREE.ExtrudeGeometry(s, { depth: wd, bevelEnabled: false, curveSegments: 14 }).translate(0, 0, -wd / 2), 'stone', 0xcfc1a6, null);
      for (let i = 0; i < 24; i++) { const a = i / 24, b = (i + 1) / 24, y = (top(a) + top(b)) / 2, r = Math.atan2(top(b) - top(a), L / 24), X = (a + b) / 2 * L; put(memo('box'), 'road', 0x6b6c70, mtx(X, y + .01, 0, L / 24 * 1.05, .05, wd - .5, 0, 0, r)); for (const q of [-1, 1]) { put(memo('box'), 'pave', 0xb5ada0, mtx(X, y + .05, q * (wd / 2 - .22), L / 24 * 1.05, .08, .3, 0, 0, r)); put(memo('box'), 'stone', 0xdccfb6, mtx(X, y + .4, q * (wd / 2 - .02), L / 24 * 1.06, .055, .14, 0, 0, r)); for (const u of [-.25, .25]) cyl(.035, .3, X + u * L / 24, y + .08, q * (wd / 2 - .02), 0xdccfb6, 'stone', 6, .8); if (i % 6 === 3) { const Y = y; at(X, Y - .05, q * (wd / 2 - .05), 0, () => lampPost(0, 0, 1)); } } }
      for (let i = 1; i < n; i++) for (const q of [-1, 1]) { cyl(.34, .85, i * sp, -1.4, q * wd / 2, 0xbfb299, 'stone', 10); cyl(.36, .2, i * sp, -.55, q * wd / 2, 0xdccfb6, 'stone', 10, .3); }
      for (const q of [-1, 1]) string([0, .62, q * (wd / 2 + .08)], [L, .62, q * (wd / 2 + .08)], -.5, 44, WARM, .8); }); };
  district(.5, () => { bridge(-4, 2.5, 16.8); bridge(-19.4, 2.2, 16.8); });
  district(.7, arc);
  district(1.0, () => block(-21.2, 10.4, -12.4, 21.2)); district(1.25, () => block(-9.5, 10.4, 2.6, 21.2)); district(1.5, () => block(-21.2, -21.2, -10.8, -12.4)); district(1.75, () => block(-7.7, -21.2, 2.9, -12.4));
  district(2.1, eiffel);
  district(1.3, () => {
    /* avenue trees and lamps */
    for (let i = 0; i < 9; i++) { tree(8.75, -20.5 + i * 5.1, rr(.85, 1), { y: .1 }); if (i < 8) lampPost(8.75, -18 + i * 5.1); }
    for (let i = 0; i < 5; i++) { tree(-9 + i * 2.7, 9.98 - .06, .8, { y: .1 }); } for (let i = 0; i < 4; i++) { tree(-21 + i * 2.7, 9.92, .8, { y: .1 }); tree(-20.3 + i * 2.9, -11.95, .75, { y: .1 }); tree(-7.3 + i * 3, -11.95, .75, { y: .1 }); }
    for (let i = 0; i < 4; i++) { tree(-8.6, -6.6 + i * 2.7, rr(.95, 1.15), { y: .1 }); tree(3.25, -6.6 + i * 2.7, rr(.85, 1), { y: .1 }); }
    for (const x of [-19.6, -14.2, -7.7, -2.3, 2.9]) lampPost(x, 9.75); for (const x of [-9.8, -5, 0, 4.1]) lampPost(x, 4.55); for (const x of [-18, -12, -5.8, .2]) lampPost(x, -11.75);
    [0, 5, 1, 3, 7, 4].forEach((t, i) => stall(-7.9 + i * 2, 3.3, 0, t, i)); [2, 6, 3, 1, 5].forEach((t, i) => stall(-20.6 + i * 1.9, 4.05, 0, t, i + 1));
    for (const [x, z] of [[-9.5, 4.3], [3.85, 4.3], [-9.5, 2.4], [3.95, 2.45]]) cane(x, .1, z, 1.15, 0); for (const [x, z] of [[-9.4, 3.3], [3.75, 3.35], [-21.6, 4.7], [-12.05, 4.6], [-9.35, -7.4], [3.9, -7.4]]) { fir(x, .1, z, rr(1.1, 1.4), .42); blockE(x, z, .33); }
    /* strings of lights over the avenue */
    for (const x of [-19.65, -15.85, -12.35, -6.9, -2.9, 1.1]) { const z = x < -11 ? 4.95 : 4.62; pole(x, z, 2.75); wire([x, 3.25, 10.36], [x, 2.75, z], .3, 24, WARM, .95); beam([x, 2.72, (10.36 + z) / 2], [x, 2.52, (10.36 + z) / 2], .006, 0x25282b, 'dark'); star(x, 2.22, (10.36 + z) / 2, .3); }
    for (let i = 0; i < 5; i++) { const z = 11.4 + i * 2.3; pole(8.5, z, 2.75); wire([2.66, 3.3, z], [8.5, 2.75, z], .3, 24, WARM, .95); }
    /* cafe terrace on the corner */
    for (let i = 0; i < 9; i++) { const x = 3, z = 11.4 + i * 1.05; if (i === 4) continue; cyl(.012, .25, x, .1, z, BLACK, 'metal', 5); cyl(.11, .02, x, .35, z, 0xe2ddd2, 'paint', 12); cyl(.02, .06, x + .03, .37, z, 0xf4efe4, 'paint', 7); for (const q of [-1, 1]) { box(.12, .015, .12, x, .24, z + q * .24, 0x8a5a36, 'wood'); box(.12, .18, .015, x, .25, z + q * .3, 0x8a5a36, 'wood'); for (const u of [-.05, .05]) box(.012, .15, .012, x + u, .1, z + q * .24, BLACK, 'metal'); } solid.push([x, z, .2, .4, 1]); }
    /* newspaper kiosk + metro sign + benches */
    at(8.75, .1, 9.4, 0, () => { cyl(.3, .85, 0, 0, 0, 0x244a38, 'paint', 8); cyl(.42, .08, 0, .85, 0, 0x244a38, 'metal', 8); ball(.3, 0, .95, 0, 0x2f5c47, 'metal', .7, 12); cyl(.03, .25, 0, 1.12, 0, 0x244a38, 'metal', 6, .3); for (let i = 0; i < 8; i++) box(.16, .5, .02, Math.sin(i * .785) * .29, .2, Math.cos(i * .785) * .29, pick([0xd9b24a, 0xb94a3a, 0x3f7a9a, 0xe9e2d0]), 'glowsoft', i * .785); }); blockE(8.75, 9.4, .4);
    for (const [x, z, r] of [[-7.4, 1.2, 1.57], [-7.4, -4, 1.57], [2.5, -1.4, 1.57], [2.5, -5.2, 1.57], [10.2, 5, 1.57], [10.2, 12, 1.57], [18, -12.4, 0], [20.6, -12.4, 0]]) at(x, x > 10 && x < 11 ? WATER + .3 : .12, z, r, () => { for (let i = 0; i < 3; i++) box(.62, .012, .045, 0, .13, -.05 + i * .055, 0x5c7a4a, 'wood'); for (let i = 0; i < 2; i++) box(.62, .045, .012, 0, .19 + i * .07, -.09, 0x5c7a4a, 'wood'); for (const s of [-.26, .26]) { box(.02, .14, .16, s, 0, 0, BLACK, 'metal'); box(.02, .3, .02, s, 0, -.09, BLACK, 'metal'); } });
  });
  /* the slab under the city */
  const g = [], side = (pts, y0) => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], -p[1]))); const e = new THREE.ExtrudeGeometry(s, { depth: -.02 - y0, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, y0, 0); const m = new THREE.Mesh(e, M.earth); m.castShadow = m.receiveShadow = true; g.push(m); };
  side([[-22, -22], [-22, 22], [9.5, 22], [9.5, -22]], FLOOR); const R = [[22, -22], [16.5, -22]]; for (let i = 0; i <= 24; i++) { const z = B0 + i * (bankEnd - B0) / 24; R.push([Math.min(22, bankR(z)), z]); } side(R, FLOOR);
  side([[9.4, -21.9], [9.4, 21.9], [21.9, 21.9], [21.9, -21.9]], FLOOR); { const p = g.at(-1).geometry.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > -1) p.setY(i, -3.5); }
  return g;
}
/* only appears once snow has settled */
const PLAY = { A: [[17.55, 3.15], [17.9, 4.0], [18.5, 3.2]], B: [[20.35, 4.35], [20.95, 4.75], [20.2, 5.35]], build: [[21.05, 6.05, -.2], [21.62, 5.85, 2.7]], y: .145 };
const snowProps = () => district(-1, () => {
  snowman(21.35, .16, 6.15, .85, .5); snowman(3.95, .1, 1.75, .95, .7); snowman(16.98, .1, -.2, .8, 1.2); snowman(-21.55, .1, 3.9, .85, .6); snowman(-9.55, .1, 1.5, .8, .9);
  for (const [x, z] of [[3.95, 1.75], [16.98, -.2], [-21.55, 3.9], [-9.55, 1.5]]) blockE(x, z, .3);
  for (const [x, z, r] of [[18.55, 3.95, .7], [19.85, 4.75, .7]]) at(x, .16, z, r, () => { for (let k = 0; k < 3; k++) for (let i = 0; i < 7 - k; i++) ball(.062, -.3 + i * .1 + k * .05, .045 + k * .075, rr(-.015, .015), 0xffffff, 'snow', .85, 9); });
  for (const [x, z] of [[17.3, 3.5], [20.75, 5.3], [18.2, 2.95]]) for (let i = 0; i < 6; i++) ball(.035, x + (i % 3) * .06, .185 + (i > 2 ? .05 : 0), z + (i > 2 ? .02 : 0), 0xffffff, 'snow', 1, 8);
});
/* which spots people may walk on */
const walkable = (x, z) => {
  if (Math.abs(x) > 21.5 || Math.abs(z) > 21.5) return false;
  if (x > 9.3 && x < bankR(z) + .4) return false;
  if (x > 16) return Math.abs(z + 4) > 1.3 && z < 2.6;
  if (x < -11.95 && z > 4.6 && z < 5.0) return true;
  if (x > 8.15) return true;
  if (x > 4.2) return false;
  if ((x + 16) ** 2 + (z + 2) ** 2 < 4.1 ** 2) return true;
  if (x > -9.9 && z > -7.7 && z < 4.6) return true;
  if (z > 9.65 || z < -11.65) return !(x > -11.6 && x < -10.3) && x < 3.2 && !(x > -10 && x < -8.5 && z < 0);
  return false;
};
/* closed loops for cars: [points, how many, speed] */
const rect = (a, b, c, d, r = 1.1) => [[a + r, b], [(a + c) / 2, b], [c - r, b], [c, b + r], [c, (b + d) / 2], [c, d - r], [c - r, d], [(a + c) / 2, d], [a + r, d], [a, d - r], [a, (b + d) / 2], [a, b + r]];
const ROADS = [
  [rect(-11, -10.4, 7.4, 7.9), 7, 1.25], [rect(-10.4, -9.0, 5.3, 6.0).reverse(), 6, 1.1],
  [Array.from({ length: 16 }, (_, i) => [-16 + Math.cos(i * .3927) * 4.85, -2 - Math.sin(i * .3927) * 4.85]), 4, .9],
  [[[5.4, -4.5], [8, -4.5], [13, -4.5], [17.3, -4.5], [18.1, -4], [17.3, -3.5], [13, -3.5], [8, -3.5], [5.4, -3.5], [4.8, -4]], 3, .9]
];
const roadY = (x, z) => x > 9.3 && x < 16.8 && Math.abs(z + 4) < 1 ? .05 + .5 * (1 - (2 * (x - 9.3) / 7.5 - 1) ** 2) : .005;
const BOATS = [[[[11.75, -14.8], [11.75, -9], [11.75, -4], [11.8, 3], [12.2, 11], [13, 17], [15.2, 19.2], [17.4, 17.2], [17.3, 12.5], [15.6, 6], [14.95, 0], [14.95, -7], [14.9, -14.5], [13.3, -16.8]], 3, .42]];

export default {
  id: 'paris', title: 'Paris', build, snowProps, walkable, sparks, roads: ROADS, roadY, boats: BOATS, play: PLAY,
  isWater: (x, z) => x > 10.8 && x < bankR(z),
  /* height people walk at: pavement, or the hump of a bridge */
  groundY: (x, z) => x > 9.4 && x < 16.6 ? .17 + .5 * (1 - (2 * (x - 9.3) / 7.5 - 1) ** 2) : .12,
  water: { area: [9.4, 22, -22, 22], shore: (x, z) => Math.min(x - 10.78, bankR(z) - .12 - x), spill: [[9.5, 22], [22, 22], [22, bankEnd - .04]] },
  gutters: [[-20.6, 22, .5, .02], [-10.9, 22, .8, .02], [5.3, 22, .7, .02], [7.6, 22, .4, .02], [22, -7.4, .7, .1], [22, -16.2, .7, .1]],
  smoke: () => [...STEAM, [-19, 7.6, 12], [-14, 7.6, 19.6], [-4, 7.6, 11.8], [1, 7.6, 19.4], [-18, 7.6, -19.8], [-1, 7.6, -19.8]],
  get staff() { return STAFF; },
  life: {
    people: 330,
    skaters: { x: EX, z: EZ, r: [.9, 2.05], n: 16, y: .175 },
    sled: { x: 8.35, z: 10.9, a: Math.PI / 2, l: 9.4, sp: .24 },
    extras: [ /* Santa and his queue */
      { x: 21.0, z: .15, a: .75, kind: 3, s: 1.12, vendor: 1, c: [0xb5121b, 0xb5121b, 0xe6b997, 0x5b3d26, 0xf6f1e8] },
      { x: 21.3, z: .52, a: -2.2, s: .62 }, { x: 21.05, z: .72, a: -1.7, s: .66 }, { x: 21.45, z: .8, a: -2.2 }],
    flocks: [{ n: 13, x: 13, z: 4, r: [3.5, 5.6], h: [8, 11], speed: .24, stretch: 1.7 }, { n: 13, x: EX, z: EZ, r: [6, 9], h: [13, 17], speed: .29 }],
    pigeons: [[-13.9, -5.2], [-5.6, 4.25]],
    swans: { x: 20, z: 15.5, rx: .85, rz: 3.6 },
    carousel: CAR
  }
};
