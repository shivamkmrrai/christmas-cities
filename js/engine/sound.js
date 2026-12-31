/* SOUND: made live in the browser, no audio files */
let ac, out, ch = {}, on = false, next = 0, hush = false;
/* the Christmas tune rests while other music plays; rain and wind go on */
export const rest = q => { hush = q; };
/* "Silent Night" (1818), music-box style: [semitones from C5, beats] */
const TUNE = [[7, 1.5], [9, .5], [7, 1], [4, 3], [7, 1.5], [9, .5], [7, 1], [4, 3], [14, 2], [14, 1], [11, 3], [12, 2], [12, 1], [7, 3], [9, 2], [9, 1], [12, 1.5], [11, .5], [9, 1], [7, 1.5], [9, .5], [7, 1], [4, 3], [9, 2], [9, 1], [12, 1.5], [11, .5], [9, 1], [7, 1.5], [9, .5], [7, 1], [4, 3], [14, 2], [14, 1], [17, 1.5], [14, .5], [11, 1], [12, 3], [16, 3], [12, 1.5], [7, .5], [4, 1], [7, 1.5], [5, .5], [2, 1], [0, 6]];
let ti = 0;
function init() {
  ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = 0; 
  /* everything passes through this: it takes the hiss and the hard edge off, so that long listening is easy on the ear */
  const soft = ac.createBiquadFilter(), top = ac.createBiquadFilter(); soft.type = 'highshelf'; soft.frequency.value = 2400; soft.gain.value = -7; top.type = 'lowpass'; top.frequency.value = 7000; top.Q.value = .3; out.connect(soft).connect(top).connect(ac.destination);
  const b = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; l = l * .97 + w * .03; d[i] = w * .5 + l * 3; }
  /* the end of the loop melts into its start, so that the repeat is not heard */
  const f = ac.sampleRate * .4 | 0, end = d.length - f; for (let i = 0; i < f; i++) d[i] = d[i] * Math.sqrt(i / f) + d[end + i] * Math.sqrt(1 - i / f);
  const mk = (type, f, q) => { const s = ac.createBufferSource(), k = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; s.loop = true; s.loopEnd = end / ac.sampleRate; k.type = type; k.frequency.value = f; k.Q.value = q; g.gain.value = 0; s.connect(k).connect(g).connect(out); s.start(0, Math.random() * 3); return { g, k }; };
  ch = { rain: mk('highpass', 1900, .4), pour: mk('bandpass', 520, .6), wind: mk('bandpass', 340, 1.3), city: mk('lowpass', 210, .4) };
}
function note(st, t, v = .11) { for (const [m, a, d] of [[1, 1, 1.7], [2, .35, 1.1], [4.02, .16, .5]]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 523.25 * 2 ** (st / 12) * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + .008); g.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .05); } }
export function toggle() { if (!ac) init(); on = !on; ac.resume(); out.gain.setTargetAtTime(on ? .7 : 0, ac.currentTime, .25); return on; }
export function thunder() { if (!on) return; const t = ac.currentTime + .5, s = ac.createBufferSource(), k = ac.createBiquadFilter(), g = ac.createGain(); const n = ac.sampleRate * 4, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { l = l * .985 + (Math.random() * 2 - 1) * .12; d[i] = l; } s.buffer = b; k.type = 'lowpass'; k.frequency.value = 190; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.8, t + .35); g.gain.exponentialRampToValueAtTime(.25, t + 1.3); g.gain.exponentialRampToValueAtTime(.001, t + 3.8); s.connect(k).connect(g).connect(out); s.start(t); }
export function tick(w, time) {
  if (!on) return; const t = ac.currentTime, set = (c, v) => c.g.gain.setTargetAtTime(v, t, .5); set(ch.rain, w.rain * .15); set(ch.pour, w.spill * .3); set(ch.wind, (.024 + w.storm * .24) * (.7 + .3 * Math.sin(time * .7))); ch.wind.k.frequency.setTargetAtTime(320 + 170 * Math.sin(time * .5) * w.storm, t, .4); set(ch.city, .144);
  if (w.xmas && !hush) { if (next < t) next = t + .4; while (next < t + .6) { const [s, b] = TUNE[ti]; note(s - 0, next); next += b * .62; ti = (ti + 1) % TUNE.length; if (!ti) next += 3; } } else { ti = 0; next = 0; }
}
