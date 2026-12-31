/* UI: the title, the weather bar and its drawing for videos */
import { stage, setWeather, fit } from './stage.js';
import { titleSVG, titleHeight, titleTop } from './title.js';
import { WEATHER } from './weather.js';
import * as sound from './sound.js';
import * as lofi from './lofi.js';

export const $ = id => document.getElementById(id);
export const ORDER = ['sunny', 'sunset', 'rain', 'snow', 'christmas'];
/* names and icons on a 24 x 24 grid */
export const ITEMS = {
  sunny: ['Sunny', 'M12 7.5a4.5 4.5 0 100 9 4.5 4.5 0 000-9zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5'],
  sunset: ['Sunset', 'M7 17a5 5 0 0110 0zM2 17h20M6 20.5h12M12 4v4M9.5 6L12 8.5 14.5 6M4.5 9.5L6 11M19.5 9.5L18 11'],
  rain: ['Rainstorm', 'M7 14.5a4 4 0 01.3-8A5.5 5.5 0 0118 7.6a3.5 3.5 0 01-.5 6.9zM8 17.5l-1 3M12.5 17.5l-1 3M17 17.5l-1 3'],
  snow: ['Snowfall', 'M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2L3.8 16.8M9.5 4L12 6.5 14.5 4M9.5 20l2.5-2.5 2.5 2.5'],
  christmas: ['Christmas Eve', 'M12 2.5l4 5.5h-2.4l3.6 4.8h-2.7l4 5.2H5.5l4-5.2H6.8l3.6-4.8H8zM12 18v3.5']
};
/* bar measurements in CSS pixels, shared by the page and the videos */
export const BAR = { h: 48, pad: 4, cell: 44, icon: 20, gap: 8, side: 15, font: '500 15px "Helvetica Neue",Helvetica,Inter,Arial,sans-serif', bottom: 22, low: 14 }; /* low: distance from the edge in teasers */
const pen = document.createElement('canvas').getContext('2d');
export const labelWidth = k => { pen.font = BAR.font; return pen.measureText(ITEMS[k][0]).width; };
export const pill = k => BAR.side * 2 + BAR.icon + BAR.gap + labelWidth(k);

const narrow = () => innerWidth <= 560;
export function buildUI() {
  $('wx').innerHTML = '<i id="thumb"></i>' + ORDER.map((k, i) => `<button data-w="${k}" aria-pressed="false" aria-label="${ITEMS[k][0]}" title="${ITEMS[k][0]} (${i + 1})"><svg viewBox="0 0 24 24"><path d="${ITEMS[k][1]}"/></svg><span>${ITEMS[k][0]}</span></button>`).join('');
  $('wx').onclick = e => { const b = e.target.closest('button'); if (b) setWeather(b.dataset.w); };
  /* music and city sound: one tap on, one tap off */
  $('snd').onclick = () => $('snd').setAttribute('aria-pressed', sound.toggle());
  $('lnote').onclick = () => { lofi.state.on ? lofi.pause() : lofi.play(); sound.rest(lofi.state.on); $('lnote').setAttribute('aria-pressed', lofi.state.on); };
  stage.onWeather = paint; addEventListener('resize', () => { place(); paint(stage.weather); }); document.fonts?.ready.then(() => paint(stage.weather));
  $('fps').onclick = () => document.body.classList.add('nofps'); let dn = [0, 0]; stage.canvas.addEventListener('pointerdown', e => dn = [e.clientX, e.clientY]); stage.canvas.addEventListener('click', e => { if (Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) < 6) clean(false); });
  addEventListener('keydown', e => { if (e.target.closest?.('select') || e.metaKey || e.ctrlKey || stage.director) return; const k = e.key.toLowerCase(), n = +e.key; if (k === 'h') clean(!document.body.classList.contains('clean')); if (k === 'escape') clean(false); if (k === 'f') document.body.classList.toggle('nofps'); if (n >= 1 && n <= 5) setWeather(ORDER[n - 1]); });
  place();
}
/* the city dock. Wide screens: a column on the left, the name comes out on hover. Phones: a miniature of the city beside the weather; a tap turns the row into all the cities, picking one, or a tap elsewhere, folds it back */
export function buildDock(cities, pick) {
  const bar = $('bar'), now = $('now'), row = $('cities'), mini = c => `<img src="minis/${c.id}.webp" alt="" width="480" height="576" style="height:auto" draggable="false">`;
  const fold = open => { bar.classList.toggle('open', open); now.setAttribute('aria-expanded', open); row.inert = narrow() && !open; now.inert = $('wx').inert = open; }, side = () => { const s = narrow() ? 0 : 84; if (s !== stage.side) { stage.side = s; fit(); } };
  const words = c => `<b class="short" aria-hidden="true">${c.short || c.name}</b><b class="long" aria-hidden="true">${c.name}</b>`, wide = c => { pen.font = BAR.font.replace('15px', '12px'); return Math.ceil(pen.measureText(c.name).width); };
  row.innerHTML = cities.map((c, i) => `<button data-c="${c.id}" style="--i:${i};--n:${wide(c)}px" aria-label="${c.name}" aria-pressed="false">${mini(c)}${words(c)}</button>`).join('');
  now.onclick = () => { fold(true); row.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true }); };
  row.onclick = e => { const b = e.target.closest('button'); if (!b || stage.busy) return; fold(false); if (narrow()) now.focus({ preventScroll: true }); if (b.getAttribute('aria-pressed') !== 'true') pick(b.dataset.c); };
  addEventListener('pointerdown', e => { if (bar.classList.contains('open') && !e.target.closest?.('#dock')) fold(false); }, true);
  addEventListener('keydown', e => { if (e.key === 'Escape' && bar.classList.contains('open')) { fold(false); now.focus(); } });
  addEventListener('resize', () => { fold(narrow() && bar.classList.contains('open')); side(); }); fold(false); side();
  return c => { now.innerHTML = mini(c); now.setAttribute('aria-label', `${c.name}. Change city`); for (const b of row.children) b.setAttribute('aria-pressed', b.dataset.c === c.id); };
}
export const clean = on => document.body.classList.toggle('clean', on);
export function setTitle(name) { stage.title = name; $('name').innerHTML = titleSVG(name); stage.canvas.setAttribute('aria-label', `3D model of ${name}`); }
/* keeps title and bar inside the picture, also when a recording frame is smaller than the window */
export function place(r) { r ??= { x: 0, y: 0, w: innerWidth, h: innerHeight }; const u = $('ui').style; u.left = r.x + 'px'; u.top = r.y + 'px'; u.width = r.w + 'px'; u.height = r.h + 'px'; u.setProperty('--th', titleHeight(r.w, r.h) + 'px'); u.setProperty('--tt', titleTop(r.h) + 'px'); }
function paint(k) {
  if (!k || !$('thumb')) return; document.body.classList.toggle('lite', !!WEATHER[k].ink); const small = narrow(), cell = small ? ($('wx').clientWidth - BAR.pad * 2) / 5 : BAR.cell;
  ORDER.forEach((id, i) => { const b = $('wx').children[i + 1], on = id === k, w = on && !small ? pill(id) : cell; b.setAttribute('aria-pressed', on); b.style.width = w + 'px'; b.querySelector('span').style.width = on && !small ? labelWidth(id) + 1 + 'px' : 0; if (on) { $('thumb').style.width = w + 'px'; $('thumb').style.transform = `translateX(${i * cell}px)`; } });
}
export function fadeTitle() { const z = stage.zoom; $('name').style.opacity = Math.max(0, Math.min(1, (z - .55) / .25)); }

/* ---------- the same bar, painted into a video frame ---------- */
export function barLayout(k, cw, ch) { const w = BAR.pad * 2 + BAR.cell * 4 + pill(k), x = (cw - w) / 2, y = ch - (stage.director ? BAR.low : BAR.bottom) - BAR.h; let q = x + BAR.pad; return { x, y, w, cells: ORDER.map(id => { const c = { id, x: q, w: id === k ? pill(id) : BAR.cell }; q += c.w; return c; }) }; }
export function drawBar(g, s, k, cw, ch) { /* s: animated state, k: pixels per CSS pixel */
  const L = barLayout(stage.weather, cw, ch), ease = 1 - Math.exp(-s.dt * 11), to = (a, b) => a + (b - a) * ease; s.x = to(s.x ?? L.x, L.x); s.w = to(s.w ?? L.w, L.w); s.c ??= L.cells.map(c => ({ x: c.x, w: c.w, on: +(c.id === stage.weather) })); s.c.forEach((c, i) => { c.x = to(c.x, L.cells[i].x); c.w = to(c.w, L.cells[i].w); c.on = to(c.on, +(L.cells[i].id === stage.weather)); });
  const i = ORDER.indexOf(stage.weather), t = L.cells[i]; s.tx = to(s.tx ?? t.x, t.x); s.tw = to(s.tw ?? t.w, t.w); const R = (x, y, w, h) => { g.beginPath(); g.roundRect(x, y, w, h, h / 2); };
  g.save(); g.scale(k, k); g.save(); g.shadowColor = 'rgba(20,28,44,.22)'; g.shadowBlur = 22 * k; g.shadowOffsetY = 7 * k; g.fillStyle = 'rgba(255,255,255,.35)'; R(s.x, L.y, s.w, BAR.h); g.fill(); g.restore();
  g.save(); R(s.x, L.y, s.w, BAR.h); g.clip(); if ('filter' in g) { g.filter = `blur(${14 * k}px)`; const p = 30; g.drawImage(g.canvas, (s.x - p) * k, (L.y - p) * k, (s.w + 2 * p) * k, (BAR.h + 2 * p) * k, s.x - p, L.y - p, s.w + 2 * p, BAR.h + 2 * p); g.filter = 'none'; } g.fillStyle = 'rgba(246,247,249,.6)'; g.fillRect(s.x, L.y, s.w, BAR.h); g.restore(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1; R(s.x + .5, L.y + .5, s.w - 1, BAR.h - 1); g.stroke();
  g.fillStyle = '#fff'; R(s.tx, L.y + BAR.pad, s.tw, BAR.h - BAR.pad * 2); g.fill(); g.font = BAR.font; g.textBaseline = 'middle'; g.fillStyle = g.strokeStyle = '#14181f'; g.lineCap = g.lineJoin = 'round';
  s.c.forEach((c, j) => { const id = ORDER[j], ix = c.x + (BAR.cell - BAR.icon) / 2 + (BAR.side - (BAR.cell - BAR.icon) / 2) * c.on; g.save(); g.translate(ix, L.y + (BAR.h - BAR.icon) / 2); g.scale(BAR.icon / 24, BAR.icon / 24); const p = new Path2D(ITEMS[id][1]); if (c.on > .02) { g.globalAlpha = c.on; g.fill(p); g.globalAlpha = 1; } g.lineWidth = 1.8; g.stroke(p); g.restore(); if (c.on > .02) { g.save(); g.beginPath(); g.rect(c.x, L.y, c.w - 6, BAR.h); g.clip(); g.globalAlpha = c.on ** 2; g.fillText(ITEMS[id][0], ix + BAR.icon + BAR.gap, L.y + BAR.h / 2 + .5); g.restore(); } });
  g.restore();
}
