/* TITLE: hand-drawn tall lettering. Each letter is [width, strokes] on a 380-high grid, drawn with a 23-wide pen. */
const r = '20.5 20.5 0 0', bowl = `M11.5 32A${r} 1 52.5 32V348A${r} 1 11.5 348Z`;
const L = {
  A: [64, `M11.5 86V32A${r} 1 52.5 32V380M52.5 176A${r} 0 11.5 176V348A${r} 0 52.5 348`], B: [64, `M11.5 11.5H32A${r} 1 52.5 32V166A${r} 1 32 186.5A${r} 1 52.5 207V348A${r} 1 32 368.5H11.5ZM11.5 186.5H32`],
  C: [64, `M52.5 128V32A${r} 0 11.5 32V348A${r} 0 52.5 348V252`], D: [64, `M11.5 11.5H32A${r} 1 52.5 32V348A${r} 1 32 368.5H11.5Z`], E: [58, 'M58 11.5H11.5V368.5H58M11.5 188H52'], F: [56, 'M56 11.5H11.5V380M11.5 188H50'],
  G: [64, `M52.5 128V32A${r} 0 11.5 32V348A${r} 0 52.5 348V200H32`], H: [64, 'M11.5 0V380M52.5 0V380M11.5 188H52.5'], I: [23, 'M11.5 0V380'], J: [64, `M52.5 0V348A${r} 1 11.5 348V262`], K: [64, `M11.5 0V380M52.5 0V166A${r} 1 32 186.5H11.5M32 186.5A${r} 1 52.5 207V380`],
  L: [56, 'M11.5 0V368.5H56'], M: [105, `M11.5 380V32A${r} 1 52.5 32V380M52.5 32A${r} 1 93.5 32V380`], N: [64, `M11.5 380V32A${r} 1 52.5 32V380`], O: [64, bowl], P: [64, `M11.5 380V32A${r} 1 52.5 32V200A${r} 1 11.5 200`], Q: [64, bowl + 'M34 300L62 378'],
  R: [64, `M11.5 380V32A${r} 1 52.5 32V170A${r} 1 32 190.5H11.5M32 190.5A${r} 1 52.5 211V380`], S: [64, `M52.5 128V32A${r} 0 11.5 32V132C11.5 190 52.5 192 52.5 250V348A${r} 1 11.5 348V252`], T: [66, 'M0 11.5H66M33 11V380'], U: [64, `M11.5 0V348A${r} 0 52.5 348V0`],
  V: [72, 'M11.5 0L36 368L60.5 0'], W: [105, `M11.5 0V348A${r} 0 52.5 348V0M52.5 348A${r} 0 93.5 348V0`], X: [70, 'M11.5 0L58.5 380M58.5 0L11.5 380'], Y: [64, `M11.5 0V166A${r} 0 52.5 166M52.5 0V348A${r} 1 11.5 348V300`], Z: [64, 'M0 11.5H52.5V96L11.5 284V368.5H64'],
  ',': [23, 'M11.5 345V420'], '-': [50, 'M4 188H46'], '.': [23, 'M11.5 357V380']
};
export function layout(word) { let x = 0; const parts = []; for (const ch of word.toUpperCase()) { if (ch === ' ') { x += 44; continue; } const g = L[ch]; if (!g) continue; parts.push([g[1], x]); x += g[0] + 14; } return { parts, width: Math.max(1, x - 14), height: 380 }; }
export function titleSVG(word) { const t = layout(word); return `<svg viewBox="0 0 ${t.width} 380" role="img" aria-label="${word}" fill="none" stroke="currentColor" stroke-width="23" stroke-miterlimit="6">${t.parts.map(([d, x]) => `<path d="${d}" transform="translate(${x} 0)"/>`).join('')}</svg>`; }
/* the same lettering painted into a video frame */
export function drawTitle(g, word, cx, top, height, colour) { const t = layout(word), k = height / 380; g.save(); g.translate(cx - t.width * k / 2, top); g.scale(k, k); g.beginPath(); g.rect(-20, 0, t.width + 40, 380); g.clip(); g.strokeStyle = colour; g.lineWidth = 23; g.miterLimit = 6; for (const [d, x] of t.parts) { g.save(); g.translate(x, 0); g.stroke(new Path2D(d)); g.restore(); } g.restore(); }
/* a comfortable height for a frame of this size, in CSS pixels */
export const titleHeight = (w, h) => Math.max(54, Math.min(84, Math.min(w, h) * .092)), titleTop = h => Math.max(16, Math.min(40, h * .035));
