/* VIDEO: an automatic teaser and a do-it-yourself recorder. Both make a real 60 FPS MP4. */
import { stage, render, setFrame, setWeather, skipOpening, allReady, HOME } from './stage.js';
import { $, BAR, place, drawBar, barLayout, clean } from './ui.js';
import { drawTitle, titleHeight, titleTop } from './title.js';
import { WEATHER } from './weather.js';

const FORMATS = { wide: [1920, 1080], square: [1080, 1080], tall: [1080, 1350] }, FPS = 60, K = 1.35; /* K: output pixels per design pixel */
/* how the city sits in each shape: near < 1 brings it closer, lift moves it up or down */
const FRAMING = { wide: { near: .9, lift: .015 }, square: { near: .97, lift: 0 }, tall: { near: .99, lift: -.01 } };
/* the teaser script: [second, weather]. Change times or order here. */
export const SCRIPT = { length: 26, clicks: [[3.6, 'sunset'], [8.4, 'rain'], [14.2, 'snow'], [19.2, 'christmas']], turn: .84 };
let format = 'wide', big = false, job = null, saver = null, last = null;
window.claude?.use?.('downloads').then(d => { saver = d; }).catch(() => { });

/* ---------- encoder ---------- */
async function encoder(w, h, live) {
  if (!window.VideoEncoder) throw new Error('This browser cannot make videos. Please open the page in Chrome.');
  const { Muxer, ArrayBufferTarget } = await import('https://cdn.jsdelivr.net/npm/mp4-muxer@5.2.2/build/mp4-muxer.mjs'), base = { width: w, height: h, framerate: FPS, bitrate: w * h > 3e6 ? 60e6 : 24e6, bitrateMode: 'variable', latencyMode: live ? 'realtime' : 'quality' };
  let cfg; for (const codec of ['avc1.640034', 'avc1.640033', 'avc1.64002a', 'avc1.4d002a', 'avc1.42e02a', 'vp09.00.41.08']) { const c = { ...base, codec, ...(codec.startsWith('avc') ? { avc: { format: 'avc' } } : {}) }; if ((await VideoEncoder.isConfigSupported(c).catch(() => ({}))).supported) { cfg = c; break; } } if (!cfg) throw new Error('This browser has no suitable video encoder. Please try Chrome.');
  const mux = new Muxer({ target: new ArrayBufferTarget(), video: { codec: cfg.codec.startsWith('avc') ? 'avc' : 'vp9', width: w, height: h, frameRate: live ? undefined : FPS }, fastStart: 'in-memory', firstTimestampBehavior: 'offset' }); let fail = null;
  const enc = new VideoEncoder({ output: (c, m) => mux.addVideoChunk(c, m), error: e => { fail = e; } }); enc.configure(cfg); let n = 0;
  return { get queue() { return enc.encodeQueueSize; }, add(cv, us, dur) { if (fail) throw fail; const f = new VideoFrame(cv, { timestamp: Math.round(us), duration: Math.round(dur) }); enc.encode(f, { keyFrame: n++ % 120 === 0 }); f.close(); }, async done() { await enc.flush(); if (fail) throw fail; enc.close(); mux.finalize(); return new Blob([mux.target.buffer], { type: 'video/mp4' }); }, stop() { try { enc.close(); } catch { } } };
}

/* ---------- one finished picture: city, title, bar, cursor ---------- */
const arrow = new Path2D('M0 0V17.3L4.1 13.4L6.8 19.6L9.6 18.4L6.9 12.3H12.6Z');
function compose(g, W, H, k, s) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(stage.canvas, 0, 0, W, H); const cw = W / k, ch = H / k;
  s.lite = (s.lite ?? +!!WEATHER[stage.weather].ink) + (+!!WEATHER[stage.weather].ink - (s.lite ?? +!!WEATHER[stage.weather].ink)) * (1 - Math.exp(-s.dt * 4)); const m = (a, b) => Math.round(a + (b - a) * s.lite), al = stage.director ? 1 : Math.max(0, Math.min(1, (stage.zoom - .55) / .25)); drawTitle(g, stage.title, W / 2, titleTop(ch) * k, titleHeight(cw, ch) * k, `rgba(${m(20, 251)},${m(26, 248)},${m(38, 242)},${al})`);
  if (!s.noBar) drawBar(g, s, k, cw, ch); const c = s.cursor; if (c && c.a > .01) { g.save(); g.globalAlpha = c.a; g.translate(c.x * k, c.y * k); const z = k * 1.35 * (1 - .13 * c.down); g.scale(z, z); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 5 * k; g.shadowOffsetY = 2 * k; g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineWidth = 2.6; g.lineJoin = 'round'; g.stroke(arrow); g.shadowColor = 'transparent'; g.fillStyle = '#0b0b0d'; g.fill(arrow); g.restore(); }
}

/* ---------- automatic teaser ---------- */
const smooth = t => { t = Math.max(0, Math.min(1, t)); return t * t * t * (t * (t * 6 - 15) + 10); };
function cursorTrack(cw, ch) { /* waits nearby, glides in, clicks, rests, and leaves at the end */
  const keys = [{ t: 1.1, x: cw / 2 + 330, y: ch + 40 }]; let before = 'sunny';
  SCRIPT.clicks.forEach(([t, w], i) => { const c = barLayout(before, cw, ch).cells.find(e => e.id === w), x = c.x + c.w / 2, y = ch - BAR.low - BAR.h / 2 + 2; keys.push({ t: t - .4, x, y }, { t: t + .75, x, y }); const next = SCRIPT.clicks[i + 1]; if (next) keys.push({ t: t + 2.1, x: x + 64, y: y - 78 }, { t: next[0] - 1.9, x: x + 70, y: y - 74 }); else keys.push({ t: t + 2.6, x: cw / 2 + 380, y: ch + 60 }); before = w; });
  return t => { let i = 0; while (i < keys.length - 2 && t > keys[i + 1].t) i++; const a = keys[i], b = keys[i + 1], u = smooth((t - a.t) / (b.t - a.t)), lift = Math.sin(u * Math.PI) * Math.min(16, Math.hypot(b.x - a.x, b.y - a.y) * .06); let down = 0; for (const [c] of SCRIPT.clicks) down = Math.max(down, smooth(1 - Math.abs(t - c) / .13)); return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u - lift, down, a: 1 }; };
}
async function teaser(opt = {}) {
  const fps = opt.fps || FPS, shape = opt.shape || format, uhd = opt.big ?? big, [w0, h0] = FORMATS[shape], W = w0 * (uhd ? 2 : 1), H = h0 * (uhd ? 2 : 1), cw = w0 / K, ch = h0 / K, k = W / cw, F = FRAMING[shape], total = Math.round((opt.length || SCRIPT.length) * fps); await open('Preparing…'); job = { stop: false }; const J = job, was = stage.weather; let enc;
  try {
    await allReady(); enc = await encoder(W, H, false); const cv = $('shot'), g = cv.getContext('2d', { alpha: false }); cv.width = W; cv.height = H;
    stage.tempo = 1.55; const { camera, ctl } = stage; let t = 0; const az0 = Math.PI / 4 - SCRIPT.turn / 2; stage.director = () => { ctl.target.copy(HOME); camera.position.setFromSphericalCoords(stage.fullDistance * F.near, .955, az0 + SCRIPT.turn * t / SCRIPT.length).add(ctl.target); camera.lookAt(ctl.target); };
    /* always drawn at double HD size; HD videos are then shrunk by exactly half, which is what makes them crisp */
    setFrame({ w: cw, h: ch, ratio: w0 * (opt.sharp ?? 2) / cw, lift: F.lift, crisp: uhd ? 1 : 2 }); setWeather('sunny', true); skipOpening(); const track = cursorTrack(cw, ch), s = { dt: 1 / fps }, todo = SCRIPT.clicks.map(c => [...c]); for (let i = 0; i < 4; i++) render(1 / fps);
    const start = performance.now(); for (let f = 0; f < total; f++) {
      if (J.stop) throw new Error('stopped'); t = f / fps; while (todo.length && t >= todo[0][0]) setWeather(todo.shift()[1]); render(1 / fps); s.cursor = track(t); compose(g, W, H, k, s); opt.onFrame?.(f, cv); enc.add(cv, f * 1e6 / fps, 1e6 / fps); while (enc.queue > 6) await new Promise(r => setTimeout(r, 2));
      if (f % 4 === 0) { const p = (f + 1) / total, left = Math.round((performance.now() - start) / 1000 * (1 / p - 1)); $('prog').style.transform = `scaleX(${p})`; $('vmsg').textContent = `Drawing your video, frame by frame: ${Math.round(p * 100)}%${f > 90 ? `, about ${left < 60 ? left + ' seconds' : Math.ceil(left / 60) + ' min'} left` : ''}`; await new Promise(r => setTimeout(r)); }
    }
    $('vmsg').textContent = 'Finishing…'; finish(await enc.done(), 'teaser');
  } catch (e) { enc?.stop(); if (e.message === 'stopped') close(); else fail(e); }
  finally { stage.director = null; stage.tempo = 1; job = null; setFrame(null); setWeather(was, true); const c = stage.camera; c.position.setFromSphericalCoords(stage.fullDistance, .955, Math.PI / 4).add(HOME); stage.ctl.target.copy(HOME); }
}

/* ---------- record it yourself ---------- */
export const recording = () => job?.live;
async function manual() {
  panel(false); const [W, H] = FORMATS[format]; let enc; try { await allReady(); enc = await encoder(W, H, true); } catch (e) { await open(''); return fail(e); }
  const cv = document.createElement('canvas'), g = cv.getContext('2d', { alpha: false }); cv.width = W; cv.height = H; clean(false); document.body.classList.add('rec');
  const J = job = { live: true, enc, cv, g, W, H, s: { cursor: { x: 0, y: 0, a: 0, down: 0 } }, t0: 0, last: 0, n: 0 };
  J.size = () => { const k = Math.min((innerWidth - 48) / W, (innerHeight - 100) / H), w = Math.round(W * k), h = Math.round(H * k), r = { x: Math.round((innerWidth - w) / 2), y: 66, w, h }; J.rect = r; J.k = W / w; setFrame({ w, h, ratio: J.k }); Object.assign(stage.canvas.style, { left: r.x + 'px', top: r.y + 'px', width: w + 'px', height: h + 'px' }); place(r); stage.onWeather(stage.weather); }; J.size(); addEventListener('resize', J.size);
  J.move = e => { const c = J.s.cursor; c.x = e.clientX - J.rect.x; c.y = e.clientY - J.rect.y; c.a = c.x > 0 && c.y > 0 && c.x < J.rect.w && c.y < J.rect.h ? 1 : 0; }; J.press = e => { J.pressed = e.type === 'pointerdown'; }; addEventListener('pointermove', J.move, true); addEventListener('pointerdown', J.press, true); addEventListener('pointerup', J.press, true);
}
/* called after every frame while recording */
export function capture(t) { const J = job; if (!J?.live || J.ending) return; J.t0 ||= t; const dt = J.last ? (t - J.last) / 1000 : 1 / 60; if (J.last && t - J.last < 14) return; J.last = t; J.s.dt = dt; const c = J.s.cursor; c.down += ((J.pressed ? 1 : 0) - c.down) * .4; J.s.noBar = document.body.classList.contains('clean') || document.body.classList.contains('moving'); compose(J.g, J.W, J.H, J.k, J.s); const sec = (t - J.t0) / 1000; $('rectime').textContent = `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`; try { if (J.enc.queue < 10) J.enc.add(J.cv, (t - J.t0) * 1000, dt * 1e6); } catch (e) { stopManual(e); } if (sec > 180) stopManual(); }
async function stopManual(err) { const J = job; if (!J || J.ending) return; J.ending = true; removeEventListener('resize', J.size); removeEventListener('pointermove', J.move, true); removeEventListener('pointerdown', J.press, true); removeEventListener('pointerup', J.press, true); document.body.classList.remove('rec'); stage.canvas.removeAttribute('style'); setFrame(null); place(); stage.onWeather(stage.weather); await open('Finishing…'); job = null; if (err instanceof Error) { J.enc.stop(); return fail(err); } try { finish(await J.enc.done(), 'recording'); } catch (e) { fail(e); } }

/* ---------- panels ---------- */
const panel = on => { $('vpanel').hidden = !on; $('rec').setAttribute('aria-expanded', on); };
async function open(msg) { panel(false); $('vbox').hidden = false; $('vbox').dataset.state = 'work'; $('vmsg').textContent = msg; $('prog').style.transform = 'scaleX(0)'; await new Promise(r => setTimeout(r, 40)); }
function close() { $('vbox').hidden = true; const v = $('vplay'); v.pause(); if (v.src) { URL.revokeObjectURL(v.src); v.removeAttribute('src'); } last = null; }
function fail(e) { $('vbox').hidden = false; $('vbox').dataset.state = 'fail'; $('vmsg').textContent = e.message || 'Something went wrong while making the video.'; }
function finish(blob, kind) { last = { blob, name: `${(stage.title || 'city').toLowerCase().replace(/[^a-z]+/g, '-')}-${kind}.mp4` }; $('vbox').dataset.state = 'done'; $('vmsg').textContent = `Your video is ready (${(blob.size / 1e6).toFixed(0)} MB).`; const v = $('vplay'); v.src = URL.createObjectURL(blob); v.play().catch(() => { }); }
async function save() {
  if (!last) return; if (saver) { try { await saver.save({ filename: last.name, data: last.blob }); $('vmsg').textContent = 'Saved to your downloads.'; } catch (e) { $('vmsg').textContent = e.code === 'declined' ? 'Not saved. Press Save video to try again.' : 'Saving did not work here. Right-click the video and choose Save Video As.'; } return; }
  if (window.claude?.use) { $('vmsg').textContent = 'Right-click the video and choose Save Video As.'; return; } const a = document.createElement('a'); a.href = $('vplay').src; a.download = last.name; a.click();
}
export function buildVideo() {
  $('rec').onclick = () => panel($('vpanel').hidden); $('vfmt').onclick = e => { const b = e.target.closest('button'); if (!b) return; format = b.dataset.f; for (const x of $('vfmt').children) x.setAttribute('aria-pressed', x === b); };
  $('vq').onclick = e => { const b = e.target.closest('button'); if (!b) return; big = b.dataset.q === '4k'; for (const x of $('vq').children) x.setAttribute('aria-pressed', x === b); };
  $('vauto').onclick = () => teaser(); $('vman').onclick = manual; $('vhide').onclick = () => { panel(false); clean(true); }; $('recstop').onclick = () => stopManual(); $('vsave').onclick = save; $('vclose').onclick = () => { if (job) job.stop = true; else close(); };
  addEventListener('pointerdown', e => { if (!$('vpanel').hidden && !e.target.closest('#vpanel,#rec')) panel(false); }); addEventListener('keydown', e => { if (e.key === 'Escape') panel(false); });
}
export const test = { teaser, manual, stopManual, get last() { return last; } };
