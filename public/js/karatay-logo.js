// Karatay Belediyesi logosu: iki karenin kesiştiği sekiz köşeli yıldız, sivri kemer, kümbet. Binadaki levha ve görev yerindeki işaret aynı çizimi kullanır.
/** Ortası (0, 0), yaklaşık 410 × 457 birim. renk: { beyaz, yesil, ara, ic } */
export function logoCiz(g, { beyaz: BEYAZ, yesil: YESIL, ara, ic }) {
  const kare = (y, a, renk) => { g.save(); g.rotate(a); g.fillStyle = renk; g.fillRect(-y, -y, 2 * y, 2 * y); g.restore(); };
  kare(180, 0, BEYAZ); kare(180, Math.PI / 4, BEYAZ); kare(168, 0, YESIL); kare(167, Math.PI / 4, YESIL);
  g.fillStyle = BEYAZ; for (const a of [0, 1, 3]) { g.save(); g.rotate(a * Math.PI / 2 + (a === 3 ? 0 : 0)); g.beginPath(); g.moveTo(0, -205); g.lineTo(31, -174); g.lineTo(-31, -174); g.fill(); g.restore(); }
  g.fillStyle = BEYAZ; g.fillRect(-145, -140, 290, 292);
  g.fillStyle = ara; g.fillRect(-131, -128, 262, 120);
  const kemer = (w2, ust, alt) => { g.beginPath(); g.moveTo(-w2, alt); g.lineTo(-w2, ust + w2 * 0.9); g.bezierCurveTo(-w2, ust + w2 * 0.35, -w2 * 0.42, ust + 6, 0, ust); g.bezierCurveTo(w2 * 0.42, ust + 6, w2, ust + w2 * 0.35, w2, ust + w2 * 0.9); g.lineTo(w2, alt); g.closePath(); };
  g.fillStyle = BEYAZ; kemer(143, -136, 152); g.fill(); g.fillStyle = YESIL; kemer(130, -124, 152); g.fill(); g.fillStyle = BEYAZ; kemer(100, -94, 152); g.fill(); g.fillStyle = ic; kemer(89, -82, 152); g.fill();
  g.fillStyle = BEYAZ; g.beginPath(); g.moveTo(-9, -88); g.lineTo(9, -88); g.lineTo(12, -40); g.lineTo(96, 100); g.lineTo(88, 252); g.lineTo(-88, 252); g.lineTo(-96, 100); g.lineTo(-12, -40); g.fill();
  g.fillStyle = YESIL; g.beginPath(); g.moveTo(0, -36); g.lineTo(82, 98); g.lineTo(-82, 98); g.fill(); g.fillRect(-76, 126, 152, 114);
  g.fillStyle = ara; g.fillRect(-79, 106, 158, 14);
  g.strokeStyle = BEYAZ; g.lineWidth = 3; for (const k of [-50, -25, 0, 25, 50]) { g.beginPath(); g.moveTo(k * 0.06, -30); g.lineTo(k, 98); g.moveTo(k, 124); g.lineTo(k, 240); g.stroke(); }
}
