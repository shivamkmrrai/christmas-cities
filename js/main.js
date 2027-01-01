/* MAIN: starts everything and runs the clock */
import { stage, loadCity, render, pace, restPace, warmUp } from './engine/stage.js';
import { buildUI, buildDock, setTitle, fadeTitle, $ } from './engine/ui.js';
import { tickNavigate } from './engine/navigate.js';
import { buildVideo, capture, recording } from './engine/video.js';
import { CITIES } from './cities/index.js';
import { small } from './engine/kit.js';

buildUI(); buildVideo();
$('city').innerHTML = CITIES.filter(c => !c.hidden).map(c => `<option value="${c.id}"${c.load ? '' : ' disabled'}>${c.name}${c.load ? '' : ' (coming next)'}</option>`).join('');
/* the city menu is 100 px wide and grows only when a name needs more room */
const ruler = document.createElement('canvas').getContext('2d');
function fitMenu(name) { const s = getComputedStyle($('city')); ruler.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; $('city').style.width = Math.max(100, Math.ceil(ruler.measureText(name).width + parseFloat(s.paddingLeft) + parseFloat(s.paddingRight)) + 2) + 'px'; }
const markDock = buildDock(CITIES.filter(c => c.load && !c.hidden), id => show(id));
async function show(id) { const c = CITIES.find(e => e.id === id && e.load) || CITIES[0]; $('city').value = c.id; fitMenu(c.name); markDock(c); setTitle(c.name); const { default: city } = await c.load(); await new Promise(r => setTimeout(r)); const extras = loadCity(city); extras.then(fetchOthers).catch(console.error); }
/* once the first city is complete, the files of the others are downloaded in the background but not started, so that switching does not wait for the internet and nothing stutters */
let fetched = false;
function fetchOthers() {
  if (fetched) return; fetched = true; const files = new Set(CITIES.filter(c => c.load && !c.hidden).flatMap(c => [`./cities/${c.id}.js`, ...(c.needs || []).map(n => `./engine/${n}.js`)]));
  for (const f of files) document.head.append(Object.assign(document.createElement('link'), { rel: 'modulepreload', href: new URL(f, import.meta.url).href }));
}
$('city').onchange = e => show(e.target.value);

warmUp(); show(location.hash.slice(1) || 'paris');
let last = 0, seen = 0, odd = false, was = 0, gap = 16.7; /* gap: the usual time between two calls, which shows how fast this screen is */
function loop(t) {
  requestAnimationFrame(loop); if (was) gap += (Math.min(t - was, 50) - gap) * .05; was = t; if (stage.half && (odd = !odd) && !stage.director) return;
  if (small && gap < 11 && last && t - last < 12 && !stage.director) return; /* fast phone screens (120 a second): an even 60 looks smoother than a speed that jumps up and down */
  const dt = last ? Math.max(0, Math.min((t - last) / 1000, .05)) : 0; last = t; if (stage.director || !stage.life) return;
  pace(t, n => { $('fps').firstChild.data = n + ' '; }); tickNavigate(dt); render(dt); fadeTitle(); if (recording()) capture(t);
  if (++seen === 2) { $('msg').classList.add('off'); document.body.classList.remove('boot'); window.__readyAt = performance.now(); }
}
requestAnimationFrame(loop); document.addEventListener('visibilitychange', restPace);
