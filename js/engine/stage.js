/* STAGE: draws a city: camera, sun, reflections, shading, weather changes. Knows nothing about any one city. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { U, M, WATER, FLOOR, blank, small, districts, leafMesh, lampMap, resetKit, WIND, breezyLeaf, pickLevel } from './kit.js';
import { resetNoel } from './noel.js';
import { river, makeFx, envFor } from './sky.js';
import { WEATHER } from './weather.js';
import { makeLife } from './life.js';
import * as sound from './sound.js';

export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const canvas = document.getElementById('c');
/* shared state other files may read or change */
export const stage = { canvas, weather: '', tempo: 1, zoom: 1, held: false, busy: false, director: null, frames: 0, onWeather() { } };

/* ---------- renderer, sun and backdrop ---------- */
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(16, 1, 9, 600);
const sun = new THREE.DirectionalLight(0xffffff, 1), hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1); sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 2048 : 4096); Object.assign(sun.shadow.camera, { left: -36, right: 36, top: 36, bottom: -36, near: 1, far: 150 }); sun.shadow.bias = -.0005; sun.shadow.normalBias = .03; sun.shadow.radius = 2.4; scene.add(sun, sun.target, hemi);
const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthWrite: false, depthTest: false, uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, f: { value: 0 }, s: { value: 0 }, asp: { value: 1 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,.9999,1.);}', fragmentShader: `varying vec2 v;uniform vec3 a,b;uniform float f,s,asp;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}void main(){vec3 c=mix(b,a,smoothstep(.0,1.,v.y));c+=b*.10*smoothstep(.95,.0,length((v-vec2(.5,.42))*vec2(asp,1.)*.8));vec2 g=v*vec2(asp,1.)*70.,k=floor(g);float r=h(k);c+=vec3(.8,.88,1.)*s*step(.99,r)*smoothstep(.1,.0,length(fract(g)-.5-(vec2(h(k+3.),h(k+7.))-.5)*.7))*smoothstep(.45,.8,v.y);c+=f;c+=(h(v*917.)-.5)*.008;gl_FragColor=vec4(c,1.);}` })); bg.frustumCulled = false; bg.renderOrder = -10; scene.add(bg);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(260, 260).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: .3, color: 0x1a2438, depthWrite: false })); floor.position.y = FLOOR; floor.receiveShadow = true; scene.add(floor);
{ const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), k = 256 / 80; g.filter = 'blur(9px)'; g.fillStyle = '#000'; g.fillRect(128 - 22 * k, 128 - 22 * k, 44 * k, 44 * k); const m = new THREE.Mesh(new THREE.PlaneGeometry(80, 80).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: .55, depthWrite: false })); m.position.y = FLOOR + .01; m.renderOrder = -2; scene.add(m); }

/* ---------- the mirror image used by water and puddles ---------- */
const mir = new THREE.PerspectiveCamera(), rt = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: 0 });
const pl = new THREE.Plane(), cp = new THREE.Vector4(), q4 = new THREE.Vector4(), tg = new THREE.Vector3(), upv = new THREE.Vector3();
function mirror() {
  const y = C?.city.water?.mirror ?? WATER; /* city.water.mirror: height of the main water, if it is not the usual one */ mir.position.set(camera.position.x, 2 * y - camera.position.y, camera.position.z); tg.copy(ctl.target); tg.y = 2 * y - tg.y; upv.set(0, 1, 0).applyQuaternion(camera.quaternion); upv.y *= -1; mir.up.copy(upv); mir.lookAt(tg); mir.near = camera.near; mir.far = camera.far; mir.layers.set(1); mir.updateMatrixWorld(); mir.projectionMatrix.copy(camera.projectionMatrix);
  U.uReflM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(mir.projectionMatrix).multiply(mir.matrixWorldInverse);
  pl.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, y + .02, 0)).applyMatrix4(mir.matrixWorldInverse); cp.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const e = mir.projectionMatrix.elements; q4.set((Math.sign(cp.x) + e[8]) / e[0], (Math.sign(cp.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); cp.multiplyScalar(2 / cp.dot(q4)); e[2] = cp.x; e[6] = cp.y; e[10] = cp.z + 1; e[14] = cp.w;
  U.uRefl.value = blank; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, mir); renderer.setRenderTarget(null); U.uRefl.value = rt.texture;
}

for (const o of [bg, sun, hemi]) o.layers.enable(1); /* water mirrors the sky and its light */
/* ---------- camera ---------- */
export const HOME = new THREE.Vector3(0, 3.2, 0);
const ctl = new OrbitControls(camera, canvas); ctl.enableDamping = true; ctl.screenSpacePanning = true; ctl.minPolarAngle = .35; ctl.maxPolarAngle = 1.46; ctl.minAzimuthAngle = Math.PI / 4 - Math.PI / 3; ctl.maxAzimuthAngle = Math.PI / 4 + Math.PI / 3; ctl.target.copy(HOME); let dist0 = 0;
ctl.addEventListener('start', () => stage.held = true); ctl.addEventListener('end', () => stage.held = false);
Object.assign(stage, { camera, ctl, renderer, scene, fullDistance: 0 });

/* ---------- picture: city, corner shading, glow, colour ---------- */
/* One pass draws the city once, then takes corner shading from that same picture at half size */
const sceneRT = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, samples: small ? 2 : 4, depthTexture: new THREE.DepthTexture(8, 8, THREE.UnsignedIntType) }), aoRT = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, depthBuffer: false });
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', un = { d: { value: null }, c: { value: null }, o: { value: null }, pi: { value: new THREE.Matrix4() }, pr: { value: new THREE.Matrix4() }, tx: { value: new THREE.Vector2() }, on: { value: 1 } };
const POS = `uniform sampler2D d;uniform mat4 pi,pr;uniform vec2 tx;varying vec2 v;vec3 vp(vec2 u){u=(floor(u/tx+.25)+.5)*tx;vec4 q=pi*vec4(vec3(u,texture2D(d,u).r)*2.-1.,1.);return q.xyz/q.w;}`;
const aoQ = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: un, vertexShader: VS, fragmentShader: POS + `void main(){float z=texture2D(d,v).r;if(z>=.99999){gl_FragColor=vec4(1.,1e3,0.,1.);return;}vec3 p=vp(v);vec3 r=vp(v+vec2(tx.x,0.))-p,l=p-vp(v-vec2(tx.x,0.)),t=vp(v+vec2(0.,tx.y))-p,b=p-vp(v-vec2(0.,tx.y));vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));
float R=.9,sr=R*pr[1][1]/-p.z*.5;vec2 as=vec2(tx.y/tx.x,1.);as.x=tx.x/tx.y;float ph=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))*6.283,s=0.;
for(int i=0;i<${small ? 6 : 12};i++){float k=(float(i)+.5)/${small ? 6 : 12}.,a=ph+float(i)*2.4;vec3 q=vp(v+vec2(cos(a),sin(a))*as*sr*k)-p;float dd=dot(q,q);s+=max(0.,dot(q,n)-.012-.0004*-p.z)/(dd+.03)*smoothstep(R*R,0.,dd);}
gl_FragColor=vec4(clamp(1.-s*${small ? .27 : .135},0.,1.),-p.z,0.,1.);}`, depthTest: false, depthWrite: false }));
const mixQ = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: un, vertexShader: VS, fragmentShader: POS + `uniform sampler2D c,o;uniform float on;void main(){vec4 k=texture2D(c,v);float z=texture2D(d,v).r,a=1.;if(on>.5&&z<.99999){float D=-vp(v).z,w=0.,s=0.;for(int y=0;y<${small ? 2 : 4};y++)for(int x=0;x<${small ? 2 : 4};x++){vec2 q=texture2D(o,v+(vec2(x,y)-${small ? .5 : 1.5})*tx*${small ? 3 : 2}.).rg;float g=1./(.02+abs(q.y-D)*4.);s+=q.x*g;w+=g;}a=s/w;}a=mix(1.,a,clamp(k.a,0.,1.));k.rgb=min(k.rgb,vec3(60.));vec2 vg=(v-.5)*vec2(1.,.9);k.rgb*=1.-.42*dot(vg,vg);gl_FragColor=vec4(k.rgb*mix(vec3(a*a),vec3(a),.5),1.);}`, depthTest: false, depthWrite: false }));
class CityPass extends Pass { setSize(w, h) { sceneRT.setSize(w, h); aoRT.setSize(Math.ceil(w / 2), Math.ceil(h / 2)); un.tx.value.set(1 / w, 1 / h); } render(r, write) { r.setRenderTarget(sceneRT); r.clear(); r.render(scene, camera); un.d.value = sceneRT.depthTexture; un.c.value = sceneRT.texture; un.o.value = aoRT.texture; un.pi.value.copy(camera.projectionMatrixInverse); un.pr.value.copy(camera.projectionMatrix); if (un.on.value) { r.setRenderTarget(aoRT); un.o.value = null; aoQ.render(r); un.o.value = aoRT.texture; } r.setRenderTarget(write); mixQ.render(r); } }
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false })); composer.addPass(new CityPass());
const bloom = new UnrealBloomPass(new THREE.Vector2(8, 8), .3, .45, 1.); if (small) { const size = bloom.setSize; bloom.setSize = (w, h) => size.call(bloom, w / 2, h / 2); } /* phones: the glow is soft anyway, so half size is enough */ composer.addPass(bloom); composer.addPass(new OutputPass());
/* used for videos only: crisps fine edges, and never brighter or darker than the pixels around them, so no halos */
const crispQ = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { c: { value: null }, tx: { value: new THREE.Vector2() }, amt: { value: .6 } }, vertexShader: VS, fragmentShader: `uniform sampler2D c;uniform vec2 tx;uniform float amt;varying vec2 v;void main(){vec3 m=texture2D(c,v).rgb,a=texture2D(c,v+vec2(tx.x,0.)).rgb,b=texture2D(c,v-vec2(tx.x,0.)).rgb,d=texture2D(c,v+vec2(0.,tx.y)).rgb,e=texture2D(c,v-vec2(0.,tx.y)).rgb;vec3 lo=min(m,min(min(a,b),min(d,e))),hi=max(m,max(max(a,b),max(d,e)));vec3 s=m+(m-(a+b+d+e)*.25)*amt*2.;gl_FragColor=vec4(clamp(s,lo-.03,hi+.03),1.);}`, depthTest: false, depthWrite: false }));
class CrispPass extends Pass { constructor() { super(); this.enabled = false; } render(r, write, read) { const u = crispQ.material.uniforms; u.c.value = read.texture; u.tx.value.set(stage.crisp / read.width, stage.crisp / read.height); r.setRenderTarget(this.renderToScreen ? null : write); crispQ.render(r); } }
const crisp = new CrispPass(); composer.addPass(crisp);

/* ---------- size: fills the window, or a fixed frame while recording ---------- */
let quality = 1, ceil = 1, frameSize = null;
const cap = (w, h) => Math.min(devicePixelRatio, small ? 1.5 : 2, Math.sqrt((small ? 1.2e6 : 4.2e6) / (w * h)));
export function setFrame(f) { frameSize = f; crisp.enabled = !!f?.crisp; stage.crisp = f?.crisp || 1; U.uLine.value = stage.crisp > 1 ? 1.9 : 1; fit(); } /* {w, h, ratio, lift, crisp} or null */
export function fit() {
  const w = frameSize?.w ?? innerWidth, h = frameSize?.h ?? innerHeight; if (!w || !h) return; const ratio = frameSize?.ratio ?? cap(w, h) * quality;
  renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); composer.setPixelRatio(ratio); composer.setSize(w, h); rt.setSize(Math.round(w * ratio * .45), Math.round(h * ratio * .45));
  const side = frameSize || !stage.side ? 0 : stage.side, room = 66 * h / (w - side), away = Math.max(0, Math.min(1, (room - 56) / 12)); /* stage.side: pixels on the left kept free for the dock; the city only moves over when the window has no space to spare */
  camera.aspect = w / h; bg.material.uniforms.asp.value = w / h; camera.setViewOffset(w, h, -side / 2 * away, h * (frameSize?.lift ?? (w < 640 ? 0 : -.03)), w, h);
  const d = Math.max(side ? room : (!frameSize && w <= 560 ? 63 : 66) / camera.aspect, 68) / 2 / Math.tan(camera.fov * Math.PI / 360); if (!dist0) camera.position.setFromSphericalCoords(d, .955, Math.PI / 4).add(ctl.target); else camera.position.sub(ctl.target).multiplyScalar(d / dist0).add(ctl.target);
  dist0 = stage.fullDistance = d; ctl.minDistance = d * .085; ctl.maxDistance = d * 1.25; camera.updateProjectionMatrix(); ctl.update();
}
fit(); addEventListener('resize', () => { if (!frameSize) fit(); });

/* ---------- weather: every number glides from the old weather to the new ---------- */
const NUM = ['sunI', 'hemi', 'env', 'exp', 'snow', 'wet', 'rain', 'snowfall', 'storm', 'night', 'cloud', 'clouds', 'grey', 'leaf', 'rainbow', 'bloom', 'amb', 'warm', 'breeze'], COL = ['sunC', 'sky', 'gnd', 'top', 'bot'], pm = new THREE.PMREMGenerator(renderer), envs = {};
const now = { spill: 0, sun: new THREE.Vector3() }, SPEED = { breeze: 2.2, snow: .5, wet: .9, leaf: .7, rain: 1.1, snowfall: .8, rainbow: .35 }; let goal, since = 0, flash = 0, nextBolt = 6;
export function setWeather(k, instant) {
  const from = stage.weather; if (k === from && !instant) return; stage.weather = k; since = 0; const w = WEATHER[k]; goal = { warm: 0, breeze: (k === 'sunny' || k === 'sunset') && !calm ? 1 : 0, ...w }; for (const c of COL) goal[c] = new THREE.Color(w[c]); goal.sun = new THREE.Vector3(...w.sun); scene.environment = envs[k] ??= envFor(pm, w);
  nextBolt = 3.2; /* the rainbow comes with every return to sunny, see weather.js */
  if (instant) { for (const n of NUM) now[n] = goal[n]; for (const c of COL) now[c] = goal[c].clone(); now.sun.copy(goal.sun); now.spill = goal.rain; }
  stage.onWeather(k);
}
const warmC = new THREE.Color();
function blend(dt) {
  since += dt; const k = s => 1 - Math.exp(-dt * s * stage.tempo); for (const n of NUM) now[n] += (goal[n] - now[n]) * k(n === 'rainbow' && !goal[n] ? 3.2 : SPEED[n] || 1.5); /* a rainbow comes slowly but is gone within 2 seconds of leaving sunny */ for (const c of COL) now[c].lerp(goal[c], k(1.5)); now.sun.lerp(goal.sun, k(1.3)); now.spill += ((goal.rain ? 1 : 0) - now.spill) * k(goal.rain ? .55 : .7);
  flash *= Math.exp(-dt * 5); if (goal.storm > .5 && goal.rain && !calm && since > nextBolt) { flash = .75; nextBolt = since + 9 + Math.random() * 8; sound.thunder(); }
  sun.position.copy(now.sun).multiplyScalar(1.5); U.uSunV.value.set(-now.sun.x / now.sun.y, -now.sun.z / now.sun.y, (.16 + .4 * Math.min(1, now.sunI / 5)) * (1 - .35 * now.wet)); { const l = Math.hypot(U.uSunV.value.x, U.uSunV.value.y); if (l > 2.4) { U.uSunV.value.x *= 2.4 / l; U.uSunV.value.y *= 2.4 / l; } } sun.color.copy(now.sunC); sun.intensity = now.sunI + flash * 3; hemi.color.copy(now.sky); hemi.groundColor.copy(now.gnd); hemi.intensity = now.hemi + flash * 1.4; scene.environmentIntensity = now.env; renderer.toneMappingExposure = now.exp; bloom.strength = now.bloom;
  bg.material.uniforms.a.value.copy(now.top); bg.material.uniforms.b.value.copy(now.bot); bg.material.uniforms.f.value = flash * .16; bg.material.uniforms.s.value = Math.max(0, now.night - .6) * 2; floor.material.opacity = .55 - .2 * now.night;
  U.uSnow.value = now.snow; const sp = calm ? (goal.snow > .5 ? 1 : 0) : THREE.MathUtils.smoothstep(now.snow, .34, .62); C.play.visible = sp > .01 && clock - born > 1.5; C.play.scale.y = Math.max(.001, sp); U.uWet.value = now.wet; U.uRain.value = now.rain; U.uStorm.value = now.storm; U.uNight.value = now.night; U.uCloud.value = now.cloud; U.uSpill.value = now.spill; U.uAmb.value.copy(warmC.copy(now.bot).lerp(new THREE.Color(1, 1, 1), .35)).multiplyScalar(now.amb);
  C.fx.snow.material.uniforms.amt.value = now.snowfall; C.fx.snow.visible = now.snowfall > .01; C.fx.rain.visible = C.fx.crowns.visible = now.rain > .01; C.fx.splash.visible = now.spill > .01; for (const f of C.fx.falls) f.visible = now.spill > .01; const c = C.fx.clouds.material.uniforms; c.amt.value = now.clouds; c.grey.value = now.grey; c.flash.value = flash * .5; c.warm.value = now.warm; c.sunD.value.copy(now.sun).normalize(); c.sunC.value.copy(now.sunC).multiplyScalar(.16 + now.sunI * .135); C.fx.clouds.visible = now.clouds > .02; C.fx.rainbow.material.uniforms.amt.value = now.rainbow; C.fx.rainbow.visible = now.rainbow > .01; C.fx.spark.material.uniforms.amt.value = THREE.MathUtils.smoothstep(now.night, .7, 1); C.fx.spark.visible = now.night > .7;
  for (const p of C.pads) p.visible = now.snow > .17; /* snow on the branches: flat and hidden until then */
  if (C.city.smokeLevel) C.fx.steam.material.uniforms.amt.value = C.city.smokeLevel(now); /* more smoke in cold weather */
  if (C.fx.petals) { WIND.uBreeze.value = now.breeze; C.fx.petals.visible = now.breeze > .01; }
}

/* ---------- loading a city ---------- */
let C = null, clock = 0, born = 0, frame = 0;
const pop = x => x <= 0 ? .0001 : x >= 1 ? 1 : 1 + 2.1 * (x - 1) ** 3 + 1.1 * (x - 1) ** 2, step = THREE.MathUtils.smoothstep;
const hm = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'varying float y;void main(){vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\np=modelMatrix*p;y=p.y;gl_Position=projectionMatrix*viewMatrix*p;}', uniforms: { cap: { value: 1e4 } }, fragmentShader: 'varying float y;uniform float cap;void main(){gl_FragColor=vec4(min(cap,max(0.,y)));}' }); /* cap: see city.skyCap */
/* a picture from straight above: tells every wall and street how much sky it can see */
const hrt = new THREE.WebGLRenderTarget(512, 512, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), oc = new THREE.OrthographicCamera(-22, 22, 22, -22, 1, 80); oc.position.set(0, 40, 0); oc.up.set(0, 0, 1); oc.lookAt(0, 0, 0); oc.scale.x = -1; oc.updateMatrixWorld(); U.uHgt.value = hrt.texture;
function heightMap(root, cap = 1e4) { hm.uniforms.cap.value = cap; const s = new THREE.Scene(); s.overrideMaterial = hm; s.add(root); renderer.setRenderTarget(hrt); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(s, oc); renderer.setRenderTarget(null); }

/* start preparing materials on the graphics card while the city is still being built */
export function warmUp() {
  setWeather('sunny', true); blendLights(); const g = new THREE.BoxGeometry(), n = g.attributes.position.count, w = new THREE.Group(); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
  for (const k of ['stone', 'plain', 'slate', 'brick', 'iron', 'wood', 'cloth', 'paint', 'hedge', 'grass', 'road', 'pave', 'cobble', 'awning', 'needle', 'snowpad', 'sign']) w.add(new THREE.Mesh(g, M[k])); for (const k of ['dark', 'needle', 'snowpad', 'candy']) w.add(new THREE.InstancedMesh(g, M[k], 1)); w.add(new THREE.InstancedMesh(g, M.glass, 1), new THREE.InstancedMesh(g, M.shop, 1), new THREE.Mesh(g, M.earth), new THREE.Mesh(g, M.leaf));
  renderer.setRenderTarget(sceneRT); renderer.compile(w, camera, scene); renderer.setRenderTarget(null);
}
function blendLights() { sun.position.copy(now.sun).multiplyScalar(1.5); sun.color.copy(now.sunC); sun.intensity = now.sunI; }

export async function loadCity(city) {
  const old = C; stage.busy = true; resetKit(); resetNoel();
  /* city.breeze = { dir: [x, z], every, speed, petals: how many times the usual number, mayLand(x, z) }: a light breeze in sunny weather and at sunset that sways the trees and loosens petals */
  if (city.breeze) { const [a, b] = city.breeze.dir, l = Math.hypot(a, b); WIND.uAir.value.set(a / l, b / l, city.breeze.every || 16, city.breeze.speed || 6); WIND.uStir.value = calm ? 0 : 1; }
  const root = new THREE.Group(), still = new THREE.Group(); root.add(still);
  for (const m of city.build()) still.add(m); for (const d of districts) still.add(d.group);
  const mine = [...districts]; heightMap(still, city.skyCap); root.add(still); /* city.skyCap: towers count as no taller than this when streets are shaded, so that streets between towers are not black */
  const leaves = leafMesh(); root.add(leaves); if (city.breeze) leaves.material = breezyLeaf(); if (city.water && !city.water.own) river(root, city.water); /* city.water.own: the city builds its own water, see alpine.js */ const lampT = lampMap();
  const alive = new THREE.Group(), play = new THREE.Group(); root.add(alive, play); if (city.snowProps) play.add(city.snowProps());
  const life = makeLife(city, alive, play), holder = new THREE.Group(), fx = makeFx(holder, city); fx.bulbs(); fx.sparkle(city.sparks || []); fx.smoke(city.smoke ? city.smoke() : []); root.add(holder);
  for (const [b, g] of life.deckLights) { const n = g.attributes.position.count, k = [], s = []; for (let i = 0; i < n; i++) { k.push(1, .62, .24); s.push(.7, 0, i); } g.setAttribute('k', new THREE.Float32BufferAttribute(k, 3)); g.setAttribute('s', new THREE.Float32BufferAttribute(s, 3)); const p = new THREE.Points(g, fx.bulbMat); p.frustumCulled = false; b.add(p); }
  alive.traverse(o => o.castShadow = false); life.still.forEach(o => o.castShadow = false);
  /* water mirrors big shapes and lights, not window frames */
  root.traverse(o => { if (!o.userData.tiny) o.layers.enable(1); if (o.userData.noReflect) o.layers.set(0);
    /* phones: only big shapes are mirrored, so that a frame with a new mirror image is hardly heavier than the others */
    if (small && o.isMesh && (o.isInstancedMesh || (o.geometry.boundingSphere || (o.geometry.computeBoundingSphere(), o.geometry.boundingSphere)).radius < 2.5)) o.layers.set(0); }); fx.petals?.layers.set(0); const own = [...fx.falls, fx.rain, fx.snow, fx.splash, fx.crowns]; for (const o of [...own, fx.clouds, fx.rainbow]) o.layers.set(0);
  /* effects the sunny view does not need are prepared later, in the background */
  const later = new THREE.Group(); for (const o of [...own, fx.spark]) later.add(o); root.remove(play);
  const prepare = (o) => { renderer.setRenderTarget(sceneRT); const p = renderer.compileAsync(o, camera, scene); renderer.setRenderTarget(null); return p; };
  await prepare(root);
  if (old) { scene.remove(old.root); old.root.traverse(o => { o.geometry?.dispose(); o.userData.levels?.forEach(g => g.dispose()); if (o.isInstancedMesh) o.dispose(); }); old.lampT.dispose(); }
  const pads = [], lod = []; root.traverse(o => { if (o.userData.snow) pads.push(o); if (o.userData.levels) lod.push(o); });
  U.uLamp.value = lampT; scene.add(root); C = { pads, lod, city, root, mine, leaves, alive, play, life, fx, lampT }; born = clock; frame = 0; stage.busy = false; stage.life = life; restPace();
  C.ready = (async () => { await new Promise(r => setTimeout(r, old || calm ? 50 : 900)); for (const k in WEATHER) { envs[k] ??= envFor(pm, WEATHER[k]); await new Promise(r => setTimeout(r, 30)); } await prepare(play); await prepare(later); root.add(play); while (later.children.length) fx.group.add(later.children[0]); stage.allReady = true; })();
  return C.ready;
}
export const allReady = () => C?.ready;
/* the opening: districts rise in turn */
export const skipOpening = () => { born = clock - 9; };
function rise() {
  const e = calm ? 99 : clock - born; for (const d of C.mine) { const k = Math.max(.0001, pop((e - .05 - d.delay * .42) / .95)); d.group.scale.y = k; d.group.visible = k > .001; }
  C.leaves.geometry.setDrawRange(0, Math.floor(C.leaves.userData.n * now.leaf * step(e, .9, 1.8) / 3) * 3); C.alive.visible = e > 1.3; U.uBulb.value = step(e, 1.3, 2.1); C.fx.steam.visible = e > 1.6; return e < 2.2;
}

/* ---------- one frame ---------- */
const shadowSun = new THREE.Vector3(); let shadowLeaf = -1, shadowSnow = -1;
export function render(dt) {
  if (!C) return; clock += dt; U.uTime.value = clock; blend(dt); const rising = rise(); C.life.update(clock, dt, now); sound.tick({ rain: now.rain, spill: now.spill, storm: now.storm, xmas: stage.weather === 'christmas' }, clock);
  if (stage.director) stage.director(dt); else { const far = step(stage.zoom, .7, .95); ctl.autoRotate = !calm && !stage.held && far > 0; ctl.autoRotateSpeed = .5 * Math.cos(clock * .13) * far; ctl.update(dt); }
  const D = camera.position.distanceTo(ctl.target); stage.zoom = D / dist0; U.uPx.value = canvas.height / (2 * Math.tan(camera.fov * Math.PI / 360) * D); for (const m of C.lod) pickLevel(m, U.uPx.value * (light ? .6 : 1), !!frameSize); camera.near = Math.max(6, D - 70); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  if (frame > 0 && (frame % (light ? 4 : 2) === 0 || frame < 4 || stage.director)) mirror();
  /* shadows are redrawn only while the sun is moving or the city is rising */
  const moved = shadowSun.distanceTo(now.sun) > (small ? .12 : .04) || Math.abs(shadowLeaf - now.leaf) > .02 || Math.abs(shadowSnow - now.snow) > .06 || rising || frame < 4; if (moved && (frame % (small ? 7 : 3) === 0 || frame < 4)) { renderer.shadowMap.needsUpdate = true; shadowSun.copy(now.sun); shadowSnow = now.snow; shadowLeaf = rising ? -1 : now.leaf; }
  composer.render(); frame++; stage.frames++;
}
/* keeps things smooth: picture sharpness gives way before movement does */
let tick = 0, t0 = 0, bad = 0, good = 0, settle = 0, before = 0, step3 = 0, light = false;
const sharp = q => { quality = q; settle = Math.min(settle, 7); fit(); };
export function pace(t, show) {
  if (!t0) { t0 = t; tick = 0; return; } tick++; const el = t - t0; if (el < 500) return; const fps = tick * 1000 / el; tick = 0; t0 = t; show(Math.round(fps)); if (document.hidden || frameSize || settle++ < 9) return;
  if (fps < (small ? 50 : 56)) { good = 0; if (++bad >= 2) { bad = 0; slower(fps); } }
  else { bad = 0; if (++good > 12 && quality < ceil - .06 && fps > 75) { good = 0; quality = Math.min(ceil, quality * 1.08); fit(); } }
}
/* every change of sharpness costs a short hitch, so: few, large steps. A step that did not help is taken back, because then sharpness was not the problem, or the phone is saving power */
function slower(fps) {
  if (step3 === 0) {
    const helped = !before || fps > before * 1.08; if (helped && quality > .6) { before = fps; ceil = quality * .97; sharp(Math.max(.55, quality * .75)); return; }
    if (!helped) sharp(Math.min(1, quality / .75)); step3 = helped || small ? 1 : 2; if (step3 === 1) { un.on.value = 0; light = small; settle = Math.min(settle, 7); }
  } else if (step3 === 1) { step3 = 2; stage.half = small && fps > 33 && fps < 48; } /* last resort on phones: every second frame, because an even 30 looks smoother than a jumpy 40 */
}
export function restPace() { t0 = 0; bad = 0; settle = Math.min(settle, 5); }
/* for tests */
export const debug = { now, set: t => { clock = t; born = Math.min(born, t - 9); }, reset: () => { frame = 0; } };
