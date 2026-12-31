/* NAVIGATE: swipe to move, pinch to zoom, drag to turn, double-click to go back */
import * as THREE from 'three';
import { stage, HOME } from './stage.js';

const { ctl, camera, canvas } = stage, right = new THREE.Vector3(), up = new THREE.Vector3(), d = new THREE.Vector3();
let zoomLeft = 0, px = 0, py = 0, fly = null, hide = 0;
const unit = () => 2 * Math.tan(camera.fov * Math.PI / 360) * camera.position.distanceTo(ctl.target) / canvas.clientHeight;
/* slide the view across the screen by x, y world units, staying near the city */
function move(x, y) { camera.updateMatrixWorld(); right.setFromMatrixColumn(camera.matrixWorld, 0); up.setFromMatrixColumn(camera.matrixWorld, 1); d.copy(ctl.target); ctl.target.addScaledVector(right, x).addScaledVector(up, y); limit(); d.subVectors(ctl.target, d); camera.position.add(d); }
function limit() { const k = Math.max(0, Math.min(1, (1.02 - stage.zoom) / .45)), r = 5 + 17 * k, t = ctl.target; t.x = Math.max(-r, Math.min(r, t.x)); t.z = Math.max(-r, Math.min(r, t.z)); t.y = Math.max(HOME.y - 1 - 5 * k, Math.min(HOME.y + 2 + 20 * k, t.y)); }
/* zoom keeps whatever is under the pointer in place */
function zoomBy(f) { const D = camera.position.distanceTo(ctl.target), N = Math.max(ctl.minDistance, Math.min(ctl.maxDistance, D * f)), k = 1 - N / D; if (Math.abs(k) < 1e-5) return; const b = canvas.getBoundingClientRect(), u = unit(); move((px - b.left - b.width / 2) * u * k, -(py - b.top - b.height / 2) * u * k); d.subVectors(camera.position, ctl.target).multiplyScalar(N / D); camera.position.copy(ctl.target).add(d); stage.zoom = N / stage.fullDistance; }
/* the buttons step aside while you explore up close */
export function busyHands() { if (stage.zoom > .9) return; document.body.classList.add('moving'); clearTimeout(hide); hide = setTimeout(() => document.body.classList.remove('moving'), 650); }

canvas.parentElement.addEventListener('wheel', e => {
  if (e.target !== canvas) return; e.preventDefault(); e.stopImmediatePropagation(); if (stage.director) return; fly = null; px = e.clientX; py = e.clientY;
  /* a pinch arrives as a wheel event with ctrl held; a mouse wheel moves in big whole steps */
  const mouse = e.deltaMode !== 0 || (e.deltaX === 0 && Math.abs(e.deltaY) >= 90 && Number.isInteger(e.deltaY));
  if (e.ctrlKey || e.metaKey) zoomLeft += Math.max(-60, Math.min(60, e.deltaY)) * (mouse ? .004 : .011); else if (mouse) zoomLeft += Math.sign(e.deltaY) * .16; else { const u = unit(); move(e.deltaX * u, -e.deltaY * u); } busyHands();
}, { passive: false, capture: true });
/* Safari reports pinches this way */
let g0 = 1; for (const n of ['gesturestart', 'gesturechange']) canvas.addEventListener(n, e => { e.preventDefault(); if (n === 'gesturestart') g0 = 1; px = e.clientX; py = e.clientY; zoomLeft -= Math.log(e.scale / g0); g0 = e.scale; busyHands(); });
canvas.addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; if (e.buttons) busyHands(); }); canvas.addEventListener('pointerdown', () => { fly = null; });

export function goHome() { fly = { t: 0, p: camera.position.clone(), q: ctl.target.clone() }; }
canvas.addEventListener('dblclick', goHome);
addEventListener('keydown', e => { if (e.target.closest?.('select,button,input') || stage.director) return; const s = unit() * 70, K = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, s], ArrowDown: [0, -s] }[e.key]; if (K) { move(...K); busyHands(); } if (e.key === '0') goHome(); if (e.key === '+' || e.key === '=' || e.key === '-') { const b = canvas.getBoundingClientRect(); px = b.left + b.width / 2; py = b.top + b.height / 2; zoomLeft += e.key === '-' ? .2 : -.2; } });

export function tickNavigate(dt) {
  if (Math.abs(zoomLeft) > 1e-4) { const s = zoomLeft * (1 - Math.exp(-dt * 16)); zoomLeft -= s; zoomBy(Math.exp(s)); }
  if (fly) { fly.t = Math.min(1, fly.t + dt / .9); const k = 1 - (1 - fly.t) ** 3, sph = new THREE.Spherical().setFromVector3(d.subVectors(fly.p, fly.q)); const r = sph.radius + (stage.fullDistance - sph.radius) * k, ph = sph.phi + (.955 - sph.phi) * k, th = sph.theta + (Math.PI / 4 - sph.theta) * k; ctl.target.lerpVectors(fly.q, HOME, k); camera.position.setFromSphericalCoords(r, ph, th).add(ctl.target); if (fly.t >= 1) fly = null; }
}
