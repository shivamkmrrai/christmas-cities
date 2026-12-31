/* CARS: smooth, toy-like car bodies shaped from a few numbers, and headlights that shine from the lamps onto the road.
   A car faces +x and stands on y = 0. Every car has: paint (bodywork), trim (tyres, mirrors, plates), win (glass), lit (lamps) */
import * as THREE from 'three';
import { U, merged, mtx, memo } from './kit.js';

const lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
/* a calm curve through a few points [x, y] */
const curve = P => x => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return lerp(P[i - 1][1], P[i][1], ease((x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]))); return P.at(-1)[1]; };
const NC = 5, NF = 6;
/* once round the car at one height: a rectangle with round corners. sides = places along the side, 0 front to 1 back */
function ring({ xf, xr, w, rf, rr, bow = .02 }, sides) {
  const L = [], f = (z, x) => [x - bow * (z / w) ** 2, z];
  for (let i = 0; i <= NF; i++) L.push(f(lerp(-(w - rf), w - rf, i / NF), xf)); const c0 = xf - rf - bow * ((w - rf) / w) ** 2;
  for (let i = 1; i < NC; i++) { const a = i / NC * 1.5708; L.push([c0 + rf * Math.cos(a), w - rf + rf * Math.sin(a)]); }
  for (const s of sides) L.push([lerp(c0, xr + rr, s), w]);
  for (let i = 1; i < NC; i++) { const a = i / NC * 1.5708; L.push([xr + rr - rr * Math.sin(a), w - rr + rr * Math.cos(a)]); }
  for (let i = 0; i <= NF; i++) L.push([xr, lerp(w - rr, -(w - rr), i / NF)]);
  for (let i = 1; i < NC; i++) { const a = i / NC * 1.5708; L.push([xr + rr - rr * Math.cos(a), -(w - rr) - rr * Math.sin(a)]); }
  for (const s of [...sides].reverse()) L.push([lerp(c0, xr + rr, s), -w]);
  for (let i = 1; i < NC; i++) { const a = i / NC * 1.5708; L.push([c0 + rf * Math.sin(a), -(w - rf) - rf * Math.cos(a)]); }
  return L;
}
/* layers of rings become one smooth skin; kind(i, j) names the part a cell belongs to, so glass and paint share one curved surface */
function skin(rows, kind) {
  const n = rows[0].length, V = rows.flat(2), ix = []; for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; ix.push(a, a + n, b, b, a + n, b + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setIndex(ix); g.computeVertexNormals(); const N = g.attributes.normal, out = {};
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n; i++) { const o = out[kind(i, j)] ??= { p: [], n: [] }, q = (j * n + i) * 6; for (let k = 0; k < 6; k++) { const v = ix[q + k]; o.p.push(V[v * 3], V[v * 3 + 1], V[v * 3 + 2]); o.n.push(N.getX(v), N.getY(v), N.getZ(v)); } }
  for (const k in out) { const o = out[k], q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(o.n, 3)); out[k] = q; } return out;
}
const K0 = 0x0d0e10, bx = (w, h, d, x, y, z, c) => [new THREE.BoxGeometry(w, h, d), c, mtx(x, y + h / 2, z)], sp = (r, x, y, z, c, a = 1, b = 1, e = 1) => [new THREE.SphereGeometry(r, 12, 9), c, mtx(x, y, z, a, b, e)];
/* tyre with round shoulders and a hub cap; hub: 'disc' plain light cap, 'dish' silver bowl, 'steel' five holes */
const tyre = (r, t) => [[r * .55, -t], [r * .88, -t], [r * .97, -t * .8], [r, -t * .45], [r, t * .45], [r * .97, t * .8], [r * .88, t], [r * .55, t]].map(p => new THREE.Vector2(...p));
const wheels = (xs, r, z, hub, c) => xs.flatMap(x => [-1, 1].flatMap(s => { const t = .036, M = mtx(x, r, s * z), cap = hub === 'dish' ? [[0, t * .35], [r * .22, t * .3], [r * .5, t * .75], [r * .62, t * 1.06], [r * .68, t * .9]] : [[0, t * 1.12], [r * .4, t * 1.08], [r * .6, t * .98], [r * .66, t * .8]];
  const l = [[new THREE.LatheGeometry(tyre(r, t), 22).rotateX(Math.PI / 2), 0x121315, M], [new THREE.LatheGeometry(cap.map(p => new THREE.Vector2(...p)).reverse(), 20).rotateX(s * Math.PI / 2), c, M], [new THREE.CylinderGeometry(r * .13, r * .13, .006, 10).rotateX(Math.PI / 2), hub === 'dish' ? 0xe4e6e8 : 0xb4b8bc, mtx(x, r, s * (z + (hub === 'dish' ? t * .5 : t * 1.13)))]];
  if (hub === 'steel') for (let i = 0; i < 5; i++) { const a = i * 1.2566; l.push([new THREE.CylinderGeometry(r * .11, r * .11, .004, 8).rotateX(Math.PI / 2), 0x26282b, mtx(x + Math.cos(a) * r * .40, r + Math.sin(a) * r * .40, s * (z + t * 1.08))]); } return l; }));

/* o: xf, xr front and back; w half width; rf, rr corner radius; belt [[x, y]...] height of bonnet, waist and boot; cab: cabin at waist and at roof; r wheel size; axles; face: 'bar' | 'eyes' | 'round' */
export function car(o, colour) {
  const { xf, xr, w, rf = .10, rr = .09, r = .098, axles = [.36, -.355], low = .068 } = o, belt = curve(o.belt), R = r + .017, paint = [], trim = [], win = [], lit = [], G = 0x000000;
  /* side points: close together round the wheel arches */
  const c0 = xf - rf - .012, c1 = xr + rr, at = x => (c0 - x) / (c0 - c1), S = [0, 1]; for (const a of axles) { S.push(at(a + R + .001), at(a - R - .001)); for (let i = 0; i <= 10; i++) S.push(at(a + R * Math.cos(i / 10 * Math.PI))); } for (let i = 1; i < 6; i++) { const s = i / 6; if (!S.some(q => Math.abs(q - s) < .05)) S.push(s); }
  const sides = S.filter(s => s >= 0 && s <= 1).sort((a, b) => a - b), n0 = NF + 1 + NC - 1, n1 = n0 + sides.length, m0 = n1 + (NC - 1) * 2 + NF + 1, m1 = m0 + sides.length, onSide = i => i >= n0 && i < n1 || i >= m0 && i < m1;
  const foot = (x, i) => { if (!onSide(i)) return low; for (const a of axles) if (Math.abs(x - a) < R) return Math.max(low, r + Math.sqrt(Math.max(0, R * R - (x - a) ** 2))); return low; };
  const SH = o.shoulder || [[0, .020], [.10, .007], [.30, .001], [.52, 0], [.70, .004], [.82, .011], [.91, .021], [.97, .033], [1, .046]], rows = [];
  const inset = v => { for (let i = 1; i < SH.length; i++) if (v <= SH[i][0]) return lerp(SH[i - 1][1], SH[i][1], (v - SH[i - 1][0]) / (SH[i][0] - SH[i - 1][0])); return SH.at(-1)[1]; }, nose = o.nose || 1.25, hull = e => ({ xf: xf - e * nose, xr: xr + e, w: w - e, rf, rr });
  for (const [v, e] of SH) rows.push(ring(hull(e), sides).map(([x, z], i) => { const f = foot(x, i); return [x, lerp(f, belt(x), v), z]; }));
  for (const k of [.8, .45, 0]) rows.push(ring(hull(SH.at(-1)[1]), sides).map(([x, z]) => [x, belt(x) + .013 * (1 - k * k), z * k]));
  paint.push([skin(rows, () => 'a').a, colour, null]);
  /* a sheet that lies on the nose or the tail: middle s0, half length, height range; round = round ends */
  const sheet = (end, s0, half, y0, y1, c, list, { off = .004, round = false, part } = {}) => { const n = 18, m = 5, P = [], ix = []; for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, s = s0 + u * half, H = (y1 - y0) / 2, ym = (y0 + y1) / 2, over = Math.max(0, Math.abs(u) * half - (half - H)) / H, h = round ? H * Math.sqrt(Math.max(0, 1 - over * over)) : H;
      for (let j = 0; j < m; j++) { const y = ym + h * (j / (m - 1) * 2 - 1); const q = hull(inset(Math.min(1, Math.max(0, (y - low) / (belt(end > 0 ? xf : xr) - low))))), a = Math.abs(s), sg = Math.sign(s) || 1, rad = end > 0 ? q.rf : q.rr, flatz = q.w - rad, bow = end > 0 ? .02 : 0, X = end > 0 ? q.xf : -q.xr; let x, z, nx, nz; if (a <= flatz) { x = X - bow * (a / q.w) ** 2; z = a; nx = 1; nz = 0; } else { const t = Math.min(1.5708, (a - flatz) / rad); x = X - bow * (flatz / q.w) ** 2 - rad + rad * Math.cos(t); z = flatz + rad * Math.sin(t); nx = Math.cos(t); nz = Math.sin(t); } P.push((x + nx * off) * end, y, (z + nz * off) * sg); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; end > 0 ? ix.push(a, a + 1, b, b, a + 1, b + 1) : ix.push(a, b, a + 1, b, b + 1, a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(ix); g.computeVertexNormals(); list.push([g, c, null]); };
  /* cabin: glass and pillars are one curved shell */
  const C = o.cab, cs = o.glass || [[0, 0], [.02, 1], [.49, 0], [.52, 1], [.96, 0], [1, 0]], fr = cs.map(q => q[0]), T = [0, .11, .3, .5, .7, .86, .95, 1], cab = [], N0 = NF + 1, M0 = N0 + NC - 1;
  const box4 = t => ({ xf: lerp(C.xf0, C.xf1, t) + Math.sin(t * Math.PI) * .012, xr: lerp(C.xr0, C.xr1, t) - Math.sin(t * Math.PI) * .012, w: lerp(C.w0, C.w1, t) + Math.sin(t * Math.PI) * .006, rf: lerp(.05, .055, t), rr: lerp(.05, .055, t), bow: .022 });
  for (const t of T) cab.push(ring(box4(t), fr).map(([x, z]) => { const y0 = belt(x) - .012; return [x, y0 + (C.y - .014 - y0) * t, z]; }));
  for (const [e, y, k] of [[.007, .006, 1], [.02, .012, 1], [.045, .016, 1], [.045, .021, .6], [.045, .023, 0]]) { const q = box4(1); cab.push(ring({ ...q, xf: q.xf - e, xr: q.xr + e, w: q.w - e }, fr).map(([x, z]) => [x, C.y - .014 + y, z * k])); }
  const nS = fr.length, tot = cab[0].length, glassAt = (i, j) => { if (j < 1 || j > 4) return 'p'; const rear = M0 + nS + NC - 1, back = rear + NF + NC, end = back + nS; if (i <= NF || i === tot - 1) return 'w'; if (i >= M0 - 1 && i < M0 + nS - 1) return i >= M0 && cs[i - M0][1] ? 'w' : 'p'; if (o.rearGlass !== false && i >= rear - 1 && i <= rear + NF) return 'w'; if (i >= back - 1 && i < end) { const s = nS - 2 - (i - (back - 1)); return s >= 0 && s < nS - 1 && cs[s][1] ? 'w' : 'p'; } return 'p'; };
  const shell = skin(cab, glassAt); paint.push([shell.p, colour, null]); if (shell.w) win.push([shell.w, G, null]);
  /* wheels, dark wheel wells, wheel-arch lips, mirrors, handles */
  trim.push(bx(xf - xr - .10, .15, 2 * (w - .085), (xf + xr) / 2, low - .008, 0, 0x08090a), ...wheels(axles, r, w - .032, o.hub || 'disc', o.cap || 0xd9dcde));
  for (const a of axles) for (const s of [-1, 1]) paint.push([new THREE.TorusGeometry(R + .003, .009, 6, 20, Math.PI), colour, mtx(a, r, s * (w - .001), 1, 1, .8)]);
  const mx = C.xf0 - .085; for (const s of [-1, 1]) { trim.push(sp(.03, mx, belt(mx) + .045, s * (w + .028), o.mirror || 0x15171a, .7, .72, 1.1), bx(.018, .014, .05, mx, belt(mx) + .022, s * (w + .002), 0x15171a)); for (const x of o.handles || [.06, -.17]) trim.push(bx(.05, .013, .012, x, belt(x) - .068, s * (w - .001), o.handle || 0x2a2d31)); }
  /* the face */
  const Y = o.lampY || .19, Zl = o.lampZ || .15;
  if (o.face === 'bar') { sheet(1, 0, .226, Y - .021, Y + .021, 0x15171a, trim, { round: true, off: .002 }); sheet(1, 0, .215, Y - .011, Y + .011, 0xfff4e2, lit, { round: true }); for (const s of [-1, 1]) sheet(1, s * Zl, .038, Y - .015, Y + .015, 0xffffff, lit, { round: true, off: .008 }); sheet(1, 0, .16, .082, .118, 0x17191c, trim, { round: true }); }
  else if (o.face === 'eyes') { sheet(1, 0, .222, Y - .036, Y + .036, 0x101214, trim, { round: true }); for (const s of [-1, 1]) { sheet(1, s * Zl * 1.1, .029, Y - .029, Y + .029, 0xfff6e6, lit, { round: true, off: .008 }); sheet(1, s * Zl * 1.1, .014, Y - .014, Y + .014, 0x101214, trim, { round: true, off: .011 }); } }
  else { /* round lamps beside an upright grille */ for (const s of [-1, 1]) { sheet(1, s * Zl, .037, Y - .037, Y + .037, 0xb9bdc2, trim, { round: true }); sheet(1, s * Zl, .030, Y - .030, Y + .030, 0xfff2da, lit, { round: true, off: .009 }); } sheet(1, 0, .082, Y - .05, Y + .042, 0xb9bdc2, trim); for (let i = 0; i < 7; i++) sheet(1, -.066 + i * .022, .0075, Y - .042, Y + .034, 0x15171a, trim, { off: .007 }); sheet(1, 0, .2, .075, .1, 0x24272b, trim, { round: true, off: .008 }); }
  if (o.tail === 'bar') sheet(-1, 0, .2, .205, .228, 0xff1a10, lit, { round: true }); else for (const s of [-1, 1]) sheet(-1, s * .165, .034, .175, .24, 0xff1a10, lit, { round: true });
  sheet(-1, 0, .055, .125, .162, 0xe9e6da, trim); sheet(-1, 0, .19, .076, .105, 0x17191c, trim, { round: true }); if (o.face !== 'bar') sheet(1, 0, .05, .1, .13, 0xe9e6da, trim, { off: .011 });
  return { paint, trim, win, lit, len: xf - xr, w: w * 2, h: C.y, axle: axles[0], beam: xf, lamps: [xf - .01, Y, Zl] };
}
/* the shapes */
export const SHAPES = {
  /* smooth saloon with a sloping back */ sedan: { xf: .59, xr: -.585, w: .235, belt: [[-.58, .272], [-.42, .302], [-.1, .300], [.24, .287], [.46, .262], [.58, .222]], cab: { xf0: .345, xf1: .07, xr0: -.49, xr1: -.22, w0: .206, w1: .168, y: .452 }, face: 'bar', tail: 'bar' },
  /* short, friendly hatchback with ring lamps */ hatch: { xf: .555, xr: -.55, w: .24, belt: [[-.55, .285], [-.3, .300], [.1, .298], [.3, .288], [.46, .276], [.55, .255]], cab: { xf0: .285, xf1: .10, xr0: -.53, xr1: -.365, w0: .21, w1: .172, y: .468 }, face: 'eyes', hub: 'dish', cap: 0xc2c6ca, axles: [.345, -.335], lampY: .196 },
  /* town taxi: saloon with a real boot */ taxi: { xf: .59, xr: -.585, w: .235, belt: [[-.58, .280], [-.44, .300], [-.1, .300], [.24, .290], [.46, .268], [.58, .235]], cab: { xf0: .315, xf1: .09, xr0: -.405, xr1: -.25, w0: .206, w1: .170, y: .458 }, face: 'round', hub: 'steel', cap: 0xc9ccd0, lampY: .188 },
  /* London cab: long bonnet, upright cabin */ cab: { xf: .565, xr: -.56, w: .23, rf: .085, rr: .11, belt: [[-.55, .285], [-.4, .302], [0, .302], [.2, .296], [.44, .284], [.555, .255]], cab: { xf0: .195, xf1: .085, xr0: -.475, xr1: -.375, w0: .205, w1: .180, y: .482 }, face: 'round', hub: 'steel', cap: 0x9da1a6, axles: [.345, -.335], lampY: .200, mirror: 0x0b0c0f, handle: 0xb9bdc2 },
  /* small delivery van */ van: { xf: .49, xr: -.48, w: .222, rf: .09, rr: .05, r: .09, belt: [[-.48, .30], [.2, .30], [.36, .285], [.48, .245]], cab: { xf0: .425, xf1: .245, xr0: -.478, xr1: -.462, w0: .207, w1: .192, y: .565 }, glass: [[0, 0], [.02, 1], [.30, 0], [1, 0]], face: 'eyes', axles: [.29, -.29], lampY: .19, handles: [.13] }
};

/* ---------- headlights: two soft beams leave the lamps, tilt down and widen; where they land the road itself gets lighter, so its colour, markings and snow stay visible ---------- */
const CUT = 'if(max(abs(q.x),abs(q.y))>21.98)discard;', REACH = 2.7;
const poolM = memo('headlight-pool', () => new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
  vertexShader: 'attribute vec3 e;varying vec3 v;varying vec2 q;void main(){v=e;vec4 w=instanceMatrix*vec4(position,1.);q=w.xz;gl_Position=projectionMatrix*modelViewMatrix*w;}',
  fragmentShader: `varying vec3 v;varying vec2 q;uniform float uNight;void main(){${CUT}float d=v.x,I=0.;for(int i=0;i<2;i++){float s=i==0?-1.:1.,c=s*v.z*(1.+.10*d),k=(v.y-c)/(.055+.195*d);I+=exp(-k*k*1.5);}
I*=smoothstep(.02,.62,d)*exp(-max(d-.5,0.)*1.45)*smoothstep(${REACH.toFixed(1)},1.3,d);gl_FragColor=vec4(vec3(1.,.80,.54)*I*uNight*4.6,1.);}` }));
const rayM = memo('headlight-ray', () => new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `attribute vec3 e;varying vec3 v,n,c;varying float h;varying vec2 q;void main(){v=e;h=position.y;vec4 w=instanceMatrix*vec4(position,1.);q=w.xz;vec3 F=normalize(mat3(instanceMatrix)*vec3(1.,-.12,0.));n=normalize(mat3(instanceMatrix)*normal);c=cameraPosition-w.xyz;vec4 m=modelViewMatrix*w;if(e.z>1.5){float on=smoothstep(-.15,.55,dot(F,normalize(c)));h=on;m.xyz+=vec3(e.xy*.20,.06);}gl_Position=projectionMatrix*m;}`,
  fragmentShader: `varying vec3 v,n,c;varying float h;varying vec2 q;uniform float uNight;void main(){${CUT}float a;if(v.z>1.5){float r=length(v.xy);a=(exp(-r*r*26.)*1.1+exp(-r*5.)*.42)*smoothstep(1.,.55,r)*h;}else{float f=abs(dot(normalize(n),normalize(c)));a=pow(f,2.2)*exp(-v.x*2.3)*smoothstep(1.,.55,v.x)*smoothstep(.0,.07,h)*.30;}gl_FragColor=vec4(vec3(1.,.86,.66)*a*uNight,1.);}` }));
/* lamps = [front of the lamps, their height, distance from the middle] */
export function headlights([x, y, z], count) {
  const geo = (p, e, n, ix) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('e', new THREE.Float32BufferAttribute(e, 3)); if (n) g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setIndex(ix); return g; };
  const p = [], e = [], W = 1.0, X0 = -.02; for (const [a, b] of [[0, -1], [0, 1], [1, 1], [1, -1]]) { const d = lerp(X0, REACH, a); p.push(x + d, .034, b * W); e.push(d, b * W, z); }
  const P = [], E = [], N = [], I = [], len = 1.15, nr = 16, nl = 7; for (const s of [-1, 1]) { const o = P.length / 3; for (let j = 0; j <= nl; j++) { const t = j / nl, d = t * len, R = .015 + .165 * d, cy = lerp(y, .015, t); for (let i = 0; i <= nr; i++) { const a = i / nr * 6.28318; P.push(x + d, cy + Math.cos(a) * R * .8, s * z * (1 + .1 * d) + Math.sin(a) * R); N.push(-.12, Math.cos(a), Math.sin(a)); E.push(t, 0, 0); } }
    for (let j = 0; j < nl; j++) for (let i = 0; i < nr; i++) { const a = o + j * (nr + 1) + i, b = a + nr + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = P.length / 3; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(x + .012, y, s * z); N.push(1, 0, 0); E.push(a, b, 2); } I.push(g, g + 1, g + 2, g, g + 2, g + 3); }
  return [new THREE.InstancedMesh(geo(p, e, null, [0, 1, 2, 0, 2, 3]), poolM, count), new THREE.InstancedMesh(geo(P, E, N, I), rayM, count)].map((m, i) => { m.frustumCulled = false; m.renderOrder = 2 + i; return m; });
}
