/* ADVERTS: drawings for the glowing screens, painted in code on places of 512 x 512 dots (names 1024 x 512).
   A city picks what it wants, or paints its own, and hands the list to screenBoard() in kit.js */

/* ---- the sports brand ---- */
export const SWOOSH = 'M24 7.8L6.442 15.276c-1.456.616-2.679.925-3.668.925-1.12 0-1.933-.392-2.437-1.177-.317-.504-.41-1.143-.28-1.918.13-.775.476-1.6 1.036-2.478.467-.71 1.232-1.643 2.297-2.8a6.122 6.122 0 00-.784 1.848c-.28 1.195-.028 2.072.756 2.632.373.261.886.392 1.54.392.522 0 1.11-.084 1.764-.252L24 7.8z';
const tick = (g, x, y, w, c, turn = 0) => { g.save(); g.translate(x, y); g.rotate(turn); g.scale(w / 24, w / 24); g.translate(-12, -12); g.fillStyle = c; g.fill(new Path2D(SWOOSH)); g.restore(); };
export const swoosh = g => tick(g, 256, 256, 486, '#fff');
const text = (g, t, x, y, font, c, max, gap = 0) => { g.font = font; g.letterSpacing = gap + 'px'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; const w = g.measureText(t).width; g.save(); g.translate(x + gap / 2, y); if (max && w > max) g.scale(max / w, max / w); g.fillText(t, 0, 0); g.restore(); g.letterSpacing = '0px'; };
export const nike = g => { g.save(); g.translate(512, 196); g.transform(1, 0, -.2, 1, 0, 0); text(g, 'NIKE', 0, 0, '800 condensed 330px Futura, "Futura Condensed ExtraBold", "Helvetica Neue"', '#fff', 700, 4); g.restore(); tick(g, 540, 385, 560, '#fff'); };

/* ---- quiet luxury, the second real brand ---- */
export function monogram(g) { /* a large leaning L; a smaller upright V stands higher, over its stem, and leaves the foot of the L free */
  const G = '#d9ab5c', L = Object.assign(document.createElement('canvas'), { width: 512, height: 512 }).getContext('2d'); L.fillStyle = G; L.textBaseline = 'alphabetic';
  L.font = 'italic 480px "Bodoni 72", Didot, "Times New Roman", serif'; L.fillText('L', 45, 440); const f = '400 335px "Bodoni 72", Didot, "Times New Roman", serif';
  L.font = f; L.globalCompositeOperation = 'destination-out'; L.lineWidth = 11; L.lineJoin = 'round'; L.strokeText('V', 250, 350); L.fillText('V', 250, 350); L.globalCompositeOperation = 'source-over'; L.fillText('V', 250, 350); g.drawImage(L.canvas, 0, 0);
}
export const vuitton = g => text(g, 'LOUIS VUITTON', 512, 256, '500 104px Futura, "Avenir Next", "Helvetica Neue"', '#e6c081', 960, 22);

/* ---- beauty product: a glass bottle with a dropper, and its invented Korean name ("spring day light") ---- */
export function bottle(g) {
  const R = (x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }, G = (x0, x1, ...s) => { const q = g.createLinearGradient(x0, 0, x1, 0); s.forEach((c, i) => q.addColorStop(i / (s.length - 1), c)); return q; };
  R(218, 18, 76, 92, 30, G(218, 294, '#fff', '#f8dfe0', '#e8b9bd')); R(206, 98, 100, 62, 10, G(206, 306, '#f6e2c6', '#fffaf0', '#d8b487')); R(222, 156, 68, 26, 4, '#e9cfd0');
  R(146, 176, 220, 312, 54, G(146, 366, '#f7b9c4', '#ffe9e6', '#fbd0d3', '#ee9fb0')); g.globalAlpha = .55; R(162, 300, 188, 172, 42, G(162, 350, '#f08ba2', '#ffc9cb', '#e87a96')); g.globalAlpha = .8; R(172, 204, 16, 240, 8, '#fff'); g.globalAlpha = 1;
  R(196, 268, 120, 128, 8, 'rgba(255,252,248,.95)'); text(g, '봄날', 256, 316, '700 50px "Apple SD Gothic Neo"', '#a24459', 104); text(g, 'BOMNAL', 256, 366, '500 19px "Avenir Next"', '#a24459', 100, 4);
}
export const bomnal = g => { text(g, '봄날의 빛', 512, 216, '600 190px "Apple SD Gothic Neo"', '#8f3350', 940); text(g, 'BOMNAL', 512, 372, '500 72px "Avenir Next"', '#8f3350', 800, 30); };

/* ---- a tin of invented lemonade, name in Japanese ("lemon weather") ---- */
export function drink(g) {
  const q = g.createLinearGradient(150, 0, 362, 0);['#d99a00', '#ffd83a', '#fff2a0', '#ffc91f', '#c98200'].forEach((c, i) => q.addColorStop(i / 4, c)); const m = g.createLinearGradient(150, 0, 362, 0);['#8f979e', '#f6f8fa', '#b4bbc1', '#eef1f3', '#7f868c'].forEach((c, i) => m.addColorStop(i / 4, c));
  g.fillStyle = m; g.beginPath(); g.ellipse(256, 48, 88, 20, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(168, 48); g.lineTo(150, 84); g.lineTo(362, 84); g.lineTo(344, 48); g.fill(); g.beginPath(); g.moveTo(150, 440); g.lineTo(172, 478); g.quadraticCurveTo(256, 500, 340, 478); g.lineTo(362, 440); g.fill(); g.fillStyle = q; g.fillRect(150, 82, 212, 360);
  g.save(); g.beginPath(); g.rect(150, 82, 212, 360); g.clip(); g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(256, 182, 74, 0, 7); g.fill(); g.fillStyle = '#ffcf26'; g.beginPath(); g.arc(256, 182, 64, 0, 7); g.fill(); g.strokeStyle = '#fff6d8'; g.lineWidth = 7; for (let i = 0; i < 4; i++) { const a = i * .785; g.beginPath(); g.moveTo(256 - Math.cos(a) * 64, 182 - Math.sin(a) * 64); g.lineTo(256 + Math.cos(a) * 64, 182 + Math.sin(a) * 64); g.stroke(); }
  g.fillStyle = '#1c7f4b'; g.fillRect(150, 286, 212, 96); g.restore(); text(g, 'レモン', 256, 336, '700 62px "Hiragino Sans", "Hiragino Kaku Gothic ProN"', '#fffdf2', 190); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(176, 90, 12, 344);
}
export const lemon = g => { text(g, 'レモン日和', 512, 222, '800 176px "Hiragino Sans", "Hiragino Kaku Gothic ProN"', '#fff', 960); text(g, 'LEMON BIYORI', 512, 366, '700 66px "Avenir Next"', '#fff', 800, 14); };

/* the mascot (a 3D model, see stars.js) says hello: in Korean, Japanese or English */
export const greeting = (t, font = '800 200px "Avenir Next"', c = '#7a2f1d') => g => text(g, t, 512, 256, font, c, 940);
/* a shop name for posters: one big line, one small */
export const shopName = (a, b, c = '#fff') => g => { text(g, a, 512, 214, '800 180px "Hiragino Sans", "Avenir Next"', c, 960); text(g, b, 512, 360, '600 70px "Avenir Next"', c, 900, 12); };

/* ---- beauty product in soft pastel: a cream jar with an opened lid, and its invented Japanese name ("flower drop") ---- */
export function creamJar(g) {
  const R = (x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }, G = (x0, x1, ...s) => { const q = g.createLinearGradient(x0, 0, x1, 0); s.forEach((c, i) => q.addColorStop(i / (s.length - 1), c)); return q; };
  /* glass jar */ R(92, 246, 328, 218, 62, G(92, 420, '#b9a5d8', '#f3ecff', '#dccdf2', '#fbf7ff', '#a893cd')); R(126, 292, 260, 146, 40, G(126, 386, '#f7c7d6', '#fff1f3', '#f9d3dd', '#eda9c0')); R(108, 268, 18, 160, 9, 'rgba(255,255,255,.85)');
  /* rim and a swirl of cream */ R(110, 206, 292, 52, 20, G(110, 402, '#c59f63', '#fff0cc', '#e2be82', '#fff6de', '#b48b4e')); g.fillStyle = '#fff8f6'; g.beginPath(); g.moveTo(140, 212); g.bezierCurveTo(140, 150, 214, 168, 224, 128); g.bezierCurveTo(232, 92, 262, 74, 288, 60); g.bezierCurveTo(276, 96, 306, 108, 318, 136); g.bezierCurveTo(332, 168, 376, 160, 374, 212); g.closePath(); g.fill();
  g.strokeStyle = '#f1cfd9'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(168, 196); g.bezierCurveTo(214, 214, 300, 200, 346, 176); g.moveTo(222, 150); g.bezierCurveTo(250, 168, 288, 158, 306, 136); g.stroke();
  /* label with a five-petal flower */ R(176, 314, 160, 104, 12, 'rgba(255,253,251,.95)'); g.fillStyle = '#ec8fae'; for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.5708; g.beginPath(); g.ellipse(256 + Math.cos(a) * 14, 342 + Math.sin(a) * 14, 12, 8.5, a, 0, 7); g.fill(); } g.fillStyle = '#fbe2a0'; g.beginPath(); g.arc(256, 342, 6, 0, 7); g.fill(); text(g, '花しずく', 256, 390, '700 32px "Hiragino Maru Gothic ProN", "Hiragino Sans"', '#8a4a86', 146);
}
export const hanashizuku = g => { text(g, '花しずく', 512, 212, '600 196px "Hiragino Maru Gothic ProN", "Hiragino Sans"', '#7a3568', 940); text(g, 'HANA SHIZUKU', 512, 372, '500 66px "Avenir Next"', '#7a3568', 800, 22); };

/* ---- a tin of invented green tea with milk, name in Japanese ("tea of the forest") ---- */
export function matcha(g) {
  const q = g.createLinearGradient(150, 0, 362, 0);['#4f7a1c', '#8fbf3f', '#d4ec92', '#93c23f', '#456c18'].forEach((c, i) => q.addColorStop(i / 4, c)); const m = g.createLinearGradient(150, 0, 362, 0);['#8f979e', '#f6f8fa', '#b4bbc1', '#eef1f3', '#7f868c'].forEach((c, i) => m.addColorStop(i / 4, c));
  g.fillStyle = m; g.beginPath(); g.ellipse(256, 48, 88, 20, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(168, 48); g.lineTo(150, 84); g.lineTo(362, 84); g.lineTo(344, 48); g.fill(); g.beginPath(); g.moveTo(150, 440); g.lineTo(172, 478); g.quadraticCurveTo(256, 500, 340, 478); g.lineTo(362, 440); g.fill(); g.fillStyle = q; g.fillRect(150, 82, 212, 360);
  g.save(); g.beginPath(); g.rect(150, 82, 212, 360); g.clip(); /* hills and a steaming bowl */ g.fillStyle = '#2f5a18'; g.beginPath(); g.moveTo(140, 250); g.quadraticCurveTo(200, 176, 262, 240); g.quadraticCurveTo(318, 190, 372, 246); g.lineTo(372, 300); g.lineTo(140, 300); g.fill(); g.fillStyle = '#fffbe9'; g.beginPath(); g.moveTo(188, 206); g.lineTo(324, 206); g.quadraticCurveTo(320, 282, 256, 284); g.quadraticCurveTo(192, 282, 188, 206); g.fill(); g.fillStyle = '#7fae34'; g.beginPath(); g.ellipse(256, 208, 66, 13, 0, 0, 7); g.fill();
  g.strokeStyle = '#fffbe9'; g.lineWidth = 8; g.lineCap = 'round'; for (const x of [226, 256, 286]) { g.beginPath(); g.moveTo(x, 182); g.quadraticCurveTo(x + 14, 162, x, 146); g.quadraticCurveTo(x - 14, 130, x, 112); g.stroke(); } g.fillStyle = '#fffbe9'; g.fillRect(150, 306, 212, 92); g.restore(); text(g, '森のお茶', 256, 354, '800 48px "Hiragino Sans", "Hiragino Kaku Gothic ProN"', '#2f5a18', 196); g.fillStyle = 'rgba(255,255,255,.42)'; g.fillRect(176, 90, 12, 344);
}
export const matchaName = g => { text(g, '森のお茶', 512, 222, '800 200px "Hiragino Sans", "Hiragino Kaku Gothic ProN"', '#fff', 960); text(g, 'FOREST TEA', 512, 372, '700 70px "Avenir Next"', '#fff', 800, 16); };
