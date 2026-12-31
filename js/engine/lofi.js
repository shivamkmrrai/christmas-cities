/* LOFI: a small music player. Every track is composed here and played live, no audio files.
   A track = { name, bpm, bars, bar(band, n, t, rnd) }: bar() writes bar number n, starting at time t, with the instruments of the band.
   The music button plays and pauses the first track in TRACKS */

const hz = m => 440 * 2 ** ((m - 69) / 12);
const dice = s => () => (s = s * 16807 % 2147483647) / 2147483647;

/* ---------- the band: instruments, room, tape and record crackle. Works in a live player and in a silent test render ---------- */
function makeBand(ac, out) {
  const loops = [], G = (v, to) => { const g = ac.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
  const F = (type, f, q, to) => { const k = ac.createBiquadFilter(); k.type = type; k.frequency.value = f; k.Q.value = q; if (to) k.connect(to); return k; };
  const lfo = (f, depth, param) => { const o = ac.createOscillator(); o.frequency.value = f; o.connect(G(depth, param)); o.start(); loops.push(o); };
  const R = dice(4711), buf = (sec, fn, ch = 1) => { const n = Math.floor(ac.sampleRate * sec), b = ac.createBuffer(ch, n, ac.sampleRate); for (let c = 0; c < ch; c++) fn(b.getChannelData(c), n); return b; };
  const noise = buf(2, d => { for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1; });

  /* tape: soft saturation, dull top end, and a slow drift in pitch */
  const glue = ac.createDynamicsCompressor(); glue.threshold.value = -18; glue.ratio.value = 2.5; glue.attack.value = .02; glue.release.value = .22; glue.connect(out);
  const dull = F('lowpass', 5200, .3, glue), warm = ac.createWaveShaper(); warm.curve = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh((i / 512 - 1) * 1.5) / 1.5); warm.oversample = '2x'; warm.connect(dull);
  const tape = ac.createDelay(.1); tape.delayTime.value = .02; tape.connect(warm); lfo(.43, .0011, tape.delayTime); lfo(4.7, .00006, tape.delayTime);
  const mix = G(1, tape);
  /* a small room */
  const room = ac.createConvolver(); room.buffer = buf(1.7, (d, n) => { let l = 0; for (let i = 0; i < n; i++) { l += ((R() * 2 - 1) - l) * .28; d[i] = l * (1 - i / n) ** 3.2; } }, 2); room.connect(G(.55, mix)); const send = F('highpass', 220, .5, room);
  /* keys: gently swaying from left to right, and ducking a little under the kick */
  const duck = G(1, mix), sway = ac.createStereoPanner(); sway.connect(G(2.1, duck)); lfo(.8, .22, sway.pan); const keys = F('lowpass', 1900, .4, sway); keys.connect(G(.40, send));
  const lead = F('lowpass', 2100, .4, G(1.15, mix)); lead.connect(G(.45, send));
  const low = F('lowpass', 420, .5, G(.62, mix)), drums = G(1, mix); drums.connect(G(.10, send));
  /* the record: soft hiss and a few small pops */
  { const s = ac.createBufferSource(); s.buffer = buf(7, (d, n) => { for (let i = 0; i < n; i++) d[i] = (R() * 2 - 1) * .0035; for (let k = 0; k < 74; k++) { const p = Math.floor(R() * (n - 90)), a = .02 + .10 * R() ** 4; for (let i = 0; i < 70; i++) d[p + i] += a * Math.exp(-i / 9) * (R() * 2 - 1); } }, 2); s.loop = true; s.connect(F('highpass', 500, .3, G(.8, glue))); s.start(); loops.push(s); }

  const env = (g, t, peak, attack, hold, fall) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + attack); g.gain.setTargetAtTime(peak * .42, t + attack, .55); g.gain.setTargetAtTime(0, t + Math.max(attack, hold), fall); };
  const tone = (type, f, g, t, end, bend = 0) => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (bend) { o.frequency.setValueAtTime(f * (1 - bend), t); o.frequency.linearRampToValueAtTime(f, t + .06); } o.connect(g); o.start(t); o.stop(end); return o; };
  const hit = (t, dur, v, filters, to) => { const s = ac.createBufferSource(), g = G(0, to); s.buffer = noise; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); let n = s; for (const [ty, f, q] of filters) { const k = F(ty, f, q); n.connect(k); n = k; } n.connect(g); s.start(t, (t * 7.31) % 1.6, dur + .02); };
  return {
    end() { for (const o of loops) o.stop(); },
    /* electric piano: a pure tone, its own soft overtone, and a short chime at the start of the note */
    key(m, t, dur, v, to = keys) { const f = hz(m), g = G(0, to), end = t + dur + 1.1; env(g, t, v, .006, dur, .16); const o = tone('sine', f, g, t, end), body = G(0, o.frequency), chime = G(0, o.frequency); body.gain.setValueAtTime(f * (.5 + v * 5), t); body.gain.setTargetAtTime(f * .22, t, .35); chime.gain.setValueAtTime(f * .30 * v * 8, t); chime.gain.setTargetAtTime(0, t, .05); tone('sine', f * 1.0015, body, t, end); tone('sine', f * 7, chime, t, t + .5); },
    chord(notes, t, dur, v) { notes.forEach((m, i) => this.key(m, t + i * .011, dur, v * (i === notes.length - 1 ? 1.15 : .92))); },
    /* melody: the same piano, higher and rounder, with a slow vibrato */
    sing(m, t, dur, v) { const f = hz(m), g = G(0, lead), end = t + dur + 1.4; env(g, t, v, .012, dur, .24); const o = tone('sine', f, g, t, end, .012), k = G(0, o.frequency); k.gain.setValueAtTime(f * .55, t); k.gain.setTargetAtTime(f * .10, t, .18); tone('sine', f * 2, k, t, end); const vib = G(0, o.detune); vib.gain.setTargetAtTime(7, t + .25, .25); tone('sine', 4.6, vib, t, end); },
    bass(m, t, dur, v) { const f = hz(m), g = G(0, low), end = t + dur + .5; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.setTargetAtTime(v * .62, t + .012, .3); g.gain.setTargetAtTime(0, t + dur, .05); tone('sine', f, g, t, end); tone('triangle', f, G(.42, g), t, end); tone('sine', f * 2, G(.16, g), t, end); },
    kick(t, v) { v *= .75; const g = G(0, drums), o = ac.createOscillator(); o.frequency.setValueAtTime(125, t); o.frequency.exponentialRampToValueAtTime(50, t + .07); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.setTargetAtTime(0, t + .06, .075); o.connect(g); o.start(t); o.stop(t + .6); hit(t, .02, v * .22, [['lowpass', 1400, .4]], drums); duck.gain.setTargetAtTime(.74, t, .012); duck.gain.setTargetAtTime(1, t + .07, .13); },
    snare(t, v) { hit(t, .19, v, [['bandpass', 1500, .7], ['lowpass', 3600, .4]], drums); const g = G(0, drums); g.gain.setValueAtTime(v * .38, t); g.gain.exponentialRampToValueAtTime(.0001, t + .13); tone('triangle', 186, g, t, t + .16); },
    hat(t, v, open = 0) { hit(t, open ? .22 : .055, v, [['highpass', 5200, .5], ['lowpass', 9000, .4]], drums); }
  };
}

/* ---------- 1. Late night: upbeat jazz chillhop with electric piano, 94 beats a minute ---------- */
/* chord = [bass note, notes of the right hand] */
const C1 = {
  Bbmaj9: [34, [62, 65, 69, 72]], Am7: [33, [60, 64, 67, 74]], Gm9: [31, [58, 62, 65, 69]], C9sus: [36, [58, 62, 65, 67]], C13b9: [36, [58, 61, 64, 69]], Fmaj9: [29, [57, 60, 64, 67]],
  Dm9: [38, [53, 57, 60, 64]], Ebmaj9: [39, [55, 58, 62, 65]], G13: [31, [53, 57, 59, 64]], D7alt: [38, [54, 60, 65, 70]]
};
const VERSE = [['Bbmaj9'], ['Am7'], ['Gm9'], ['C9sus', 'C13b9'], ['Fmaj9'], ['Dm9'], ['Gm9'], ['C9sus']];
const BRIDGE = [['Ebmaj9'], ['Ebmaj9'], ['Dm9'], ['G13'], ['Gm9'], ['C13b9'], ['Fmaj9'], ['D7alt']];
/* melodies, one list per bar: [beat, note, length in beats] */
const TUNE_A = [[[.5, 74, .22], [.75, 77, .6], [1.5, 74, .4], [2, 72, .6], [2.75, 69, .8]], [[.5, 72, .22], [.75, 74, .6], [1.5, 72, .4], [2, 69, .6], [2.75, 67, .8]], [[.5, 69, .22], [.75, 70, .6], [1.5, 74, .4], [2, 77, .6], [2.75, 74, .8]], [[.5, 72, .4], [1, 74, .4], [1.5, 72, .4], [2.5, 70, .4], [3, 69, .6]], [[.5, 72, .22], [.75, 76, .6], [1.5, 72, .4], [2, 69, .6], [2.75, 67, .8]], [[.5, 69, .22], [.75, 72, .6], [1.5, 74, .4], [2, 77, .6], [2.75, 76, .8]], [[.5, 74, .22], [.75, 77, .6], [1.5, 74, .4], [2, 70, .6], [2.75, 69, .8]], [[.5, 67, .4], [1, 69, .4], [1.5, 72, 1.7]]];
const TUNE_B = [[[.5, 70, .5], [1, 74, 1.9]], [[2.5, 72, .5], [3, 70, .9]], [[1, 69, 2.4]], [[1.5, 71, .5], [2, 76, 1.8]], [[.5, 74, 1.4], [2, 70, 1.8]], [[1, 73, .5], [1.5, 72, .9], [2.5, 69, 1.4]], [[1, 67, .5], [1.5, 69, .5], [2, 72, 1.9]], [[2, 70, .5], [2.5, 72, .5], [3, 66, .9]]];
const TUNE_C = [[[2.5, 77, 1.4]], [[.5, 76, .5], [1, 72, 1.9]], [[1.5, 69, .5], [2, 70, .5], [2.5, 74, 1.4]], [[1, 70, .9], [2.5, 69, .5], [3, 67, .9]], [[1, 64, .5], [1.5, 67, .5], [2, 72, 1.8]], [[.5, 76, .5], [1, 74, .5], [1.5, 69, 2]], [[2, 65, .5], [2.5, 69, 1.4]], [[1, 67, 2.6]]];
/* right hand: short, bouncy jazz rhythms, often just ahead of the beat */
const COMP = [[[0, .7], [1.5, .9], [2.75, .7]], [[0, .45], [1.5, .3], [2.25, .3], [3.5, .4]], [[0, .9], [1.75, .35], [2.5, .8]], [[.5, .3], [1.5, .9], [3, .35]]];
/* the song, in parts of 8 bars: d drums (.5 = only hats and rim), m melody, w walking bass */
const FORM = [{ c: VERSE, d: .5 }, { c: VERSE, d: 1, m: TUNE_A }, { c: BRIDGE, d: 1, w: 1, m: TUNE_B }, { c: VERSE, d: 1, m: TUNE_A }, { c: VERSE, d: .5, w: 1, m: TUNE_C }, { c: BRIDGE, d: 1, w: 1 }, { c: VERSE, d: 1, w: 1, m: TUNE_A }];
const LATE = {
  name: 'Late night', bpm: 94, bars: FORM.length * 8,
  bar(band, n, t, r) {
    const beat = 60 / this.bpm, S = FORM[Math.floor(n / 8) % FORM.length], i = n % 8, ch = S.c[i], next = C1[(S.c[i + 1] || FORM[(Math.floor(n / 8) + 1) % FORM.length].c[0])[0]];
    /* swing: the late sixteenths lean back, and no two notes are exactly alike */
    const at = p => t + (p + (Math.round(p * 4) % 2 ? .075 : 0)) * beat + r() * .007, vel = v => v * (.86 + r() * .28);
    if (ch.length > 1) ch.forEach((k, j) => { band.chord(C1[k][1], at(j * 2), .8 * beat, vel(.085)); band.chord(C1[k][1], at(j * 2 + 1.5), .3 * beat, vel(.062)); });
    else for (const [p, l] of COMP[Math.floor(r() * COMP.length)]) band.chord(C1[ch[0]][1], at(p), l * beat, vel(p ? .072 : .086));
    { const root = C1[ch[0]][0], half = C1[ch[1] || ch[0]][0], near = next[0] + (next[0] > half ? -1 : 1);
      if (S.w && !ch[1]) [root, root + (/sus/.test(ch[0]) ? 5 : /m\d/.test(ch[0]) ? 3 : 4), root + (/alt/.test(ch[0]) ? 8 : 7), near].forEach((m, k) => band.bass(m, at(k), .82 * beat, vel(k % 2 ? .27 : .32)));
      else { band.bass(root, at(0), .9 * beat, vel(.34)); band.bass(root, at(1.25), .22 * beat, vel(.18)); band.bass(ch[1] ? half : root + 7, at(ch[1] ? 2 : 1.75), .55 * beat, vel(.28)); band.bass(ch[1] ? half : root, at(2.75), .5 * beat, vel(.26)); band.bass(near, at(3.5), .4 * beat, vel(.24)); } }
    const full = S.d === 1;
    if (full) { band.kick(at(0), vel(.50)); band.kick(at(r() < .5 ? 1.75 : 2.25), vel(.34)); band.kick(at(2.5), vel(.44)); if (i % 2 && r() < .6) band.kick(at(3.75), vel(.28)); }
    for (const p of [1, 3]) band.snare(at(p) + .01, vel(full ? .26 : .10)); if (full && r() < .5) band.snare(at(2.75), vel(.05)); if (i === 7) { band.snare(at(3.5), vel(.12)); band.snare(at(3.75), vel(.16)); }
    /* hats: a jazz ride pattern, long, short-short */
    for (const [p, v] of [[0, .075], [.5, .045], [1, .10], [1.75, .06], [2, .075], [2.5, .045], [3, .10], [3.75, .06]]) if (r() > .05) band.hat(at(p), vel(v)); if (full && r() < .5) band.hat(at(1.5), vel(.05), 1);
    if (S.m) for (const [p, m, l] of S.m[i]) band.sing(m + 12, at(p) + .006, l * beat, vel(.088));
  }
};
export const TRACKS = [LATE];

/* ---------- the player ---------- */
const LEVEL = .078, AHEAD = 18; /* LEVEL: background music, below the rain and the wind. AHEAD: notes are written this many seconds ahead, so that the music never stops while a city is being built */
let ac, cur = null, timer = 0, off = 0, from = 0;
export const state = { i: 0, on: false };
const barLen = tr => 240 / tr.bpm;
function start(n = 0) {
  if (cur) { const { g, band } = cur; g.gain.cancelScheduledValues(ac.currentTime); g.gain.setTargetAtTime(0, ac.currentTime, .06); setTimeout(() => { band.end(); g.disconnect(); }, 600); }
  const g = ac.createGain(), tr = TRACKS[state.i]; g.gain.value = LEVEL; g.connect(ac.destination); const t = ac.currentTime + .1; cur = { g, tr, band: makeBand(ac, g), n, t, r: dice(20261223 + n) }; from = 0;
}
function write() { while (cur.t < ac.currentTime + AHEAD) { cur.tr.bar(cur.band, cur.n % cur.tr.bars, cur.t, cur.r); cur.n++; cur.t += barLen(cur.tr); } }
export function play() { clearTimeout(off); ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); if (!cur) start(from); cur.g.gain.cancelScheduledValues(ac.currentTime); cur.g.gain.setTargetAtTime(LEVEL, ac.currentTime, .08); state.on = true; write(); clearInterval(timer); timer = setInterval(write, 1000); }
export function pause() { if (!ac) return; state.on = false; clearInterval(timer); cur.g.gain.cancelScheduledValues(ac.currentTime); cur.g.gain.setTargetAtTime(0, ac.currentTime, .08); off = setTimeout(() => ac.suspend(), 450); }
/* for tests: a stretch of a track as sound data, without playing it */
export async function render(i, from, bars) { const tr = TRACKS[i], len = 240 / tr.bpm, oc = new OfflineAudioContext(2, Math.ceil(44100 * (bars * len + 1)), 44100), g = oc.createGain(); g.connect(oc.destination); const band = makeBand(oc, g), r = dice(20261223); for (let n = 0; n < bars; n++) tr.bar(band, (from + n) % tr.bars, .1 + n * len, r); return oc.startRendering(); }
