// Canlı Karatay'ın yakın plan yüzü: köşedeki telefonla (harita-telefon.js) aynı görünüş, dört kat keskin. Ara sahnede eldeki telefonun ekranına giydirilir (elde-telefon.js).
//   const e = new CanliEkran(h, { nokta, mer, ol, bakan });  e.yak(i);  e.yazi = { m, renk, y (satırın yeri; elde tutulan telefonda başparmağın üstünde kalsın) };  e.ciz(t);  e.tuval
import { defterVeri } from '../defter-ekran.js';
const TAU = Math.PI * 2, kir = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), K = 4;
export const EN = 384, BOY = 512;
export class CanliEkran {
  /** nokta: canli.js'teki liste; mer: ortadaki yer; ol: metre başına piksel (384 enli ekranda); bakan: kaç kişi bakıyor (0: yazmaz) */
  constructor(h, { nokta, mer = [142, 181], ol = 1.55, bakan = 0 } = {}) { Object.assign(this, { N: nokta, mer, ol, bakan }); const c = this.tuval = document.createElement('canvas'); c.width = EN * K; c.height = BOY * K; this.g = c.getContext('2d'); this.v = nokta.map(() => 0); this.dal = nokta.map(() => -9); this.yazi = null; this.karart = 0; this.taban = null; this.soz = this._veri(h); }
  async _veri(h) {
    try {
      const v = await defterVeri(h.al), c = document.createElement('canvas'); c.width = EN * K; c.height = BOY * K; const g = c.getContext('2d'); g.scale(K, K); g.lineCap = g.lineJoin = 'round'; for (const [renk, kat, say] of [['#1b2024', 1.9, 1], ['#ffcf8a', 1, 0.42]]) { g.strokeStyle = renk; for (const l of v.yol.values()) for (const y of l) { if (y.s > 3) continue; const p = y.p; let ic = false; for (let i = 0; i < p.length; i += 2) { const [a, b] = this.px(p[i], p[i + 1]); if (a > -90 && a < EN + 90 && b > -90 && b < BOY + 90) { ic = true; break; } } if (!ic) continue; g.lineWidth = kat * [2.6, 1.9, 1.3, 0.9][y.s]; g.globalAlpha = say * [1, 0.85, 0.7, 0.55][y.s]; g.beginPath(); for (let i = 0; i < p.length; i += 2) { const [a, b] = this.px(p[i], p[i + 1]); i ? g.lineTo(a, b) : g.moveTo(a, b); } g.stroke(); } } this.taban = c; } catch (e) { console.warn('canlı ekran:', e.message); }
  }
  px(x, z) { return [EN / 2 + (x - this.mer[0]) * this.ol, 250 + (z - this.mer[1]) * this.ol]; }
  /** Nokta yanar ve bir halka yollar. an: şimdiki saniye */
  yak(i, an, guc = 1) { this.v[i] = guc; this.dal[i] = an; }
  /** v: noktaların nefesi 0…1 */
  ciz(t, nefes = 1) {
    const { g } = this; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#040506'; g.fillRect(0, 0, EN * K, BOY * K); if (this.taban) g.drawImage(this.taban, 0, 0); g.setTransform(K, 0, 0, K, 0, 0); g.globalCompositeOperation = 'lighter';
    this.N.forEach((q, i) => { const w = this.v[i]; if (w <= 0) return; const [x, y] = this.px(q[2], q[3]), d = t - this.dal[i], vur = Math.exp(-Math.max(0, d) * 1.6), R = 15 + 12 * nefes + 34 * vur, r = g.createRadialGradient(x, y, 0, x, y, R); r.addColorStop(0, q[4]); r.addColorStop(0.14, q[4]); r.addColorStop(0.24, q[4] + '55'); r.addColorStop(1, q[4] + '00'); g.globalAlpha = w * (0.45 + 0.55 * nefes); g.fillStyle = r; g.fillRect(x - R, y - R, 2 * R, 2 * R); g.globalAlpha = w; g.fillStyle = q[4]; g.beginPath(); g.arc(x, y, 3.4, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(x, y, 1.7, 0, TAU); g.fill(); if (d >= 0 && d < 1.6) { g.globalAlpha = (1 - d / 1.6) * 0.75; g.strokeStyle = q[4]; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y, 6 + d * 40, 0, TAU); g.stroke(); } });
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = 'rgba(4,5,6,.8)'; g.fillRect(0, 0, EN, 46); g.fillStyle = '#d9d4c8'; g.font = '600 23px system-ui, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('Canlı Karatay', 18, 24); const n = this.v.filter(q => q > 0).length; g.textAlign = 'right'; g.fillStyle = '#ffb347'; if (n) g.fillText(String(n), 366, 24);
    const y = this.yazi, q = y?.y ?? 479; if (y) { g.globalAlpha = y.a ?? 1; g.fillStyle = 'rgba(8,9,10,.92)'; g.fillRect(0, q - 33, EN, BOY - q + 33); g.fillStyle = y.renk; g.beginPath(); g.arc(25, q, 7, 0, TAU); g.fill(); g.fillStyle = '#f2efe8'; g.textAlign = 'left'; g.font = '600 25px system-ui, sans-serif'; g.fillText(y.m, 46, q + 1, y.yildiz ? 288 : 326); if (y.yildiz) this._yildiz(354, q, 12, y.yildiz); g.globalAlpha = 1; } else if (this.bakan) { g.fillStyle = 'rgba(4,5,6,.75)'; g.fillRect(0, 456, EN, 56); g.fillStyle = '#d9d4c8'; g.textAlign = 'center'; g.font = '600 25px system-ui, sans-serif'; g.fillText(`${this.bakan} kişi bakıyor`, EN / 2, 485); }
    if (this.karart > 0) { g.globalAlpha = kir(this.karart); g.fillStyle = '#040506'; g.fillRect(0, 0, EN, BOY); g.globalAlpha = 1; }
  }
  /** Kar yıldızı: altı kol */
  _yildiz(x, y, r, a) { const { g } = this; g.save(); g.translate(x, y); g.strokeStyle = '#bfe6ff'; g.lineWidth = 2; g.lineCap = 'round'; g.globalAlpha *= a; g.beginPath(); for (let i = 0; i < 6; i++) { const c = Math.cos(i * TAU / 6 + 0.52), s = Math.sin(i * TAU / 6 + 0.52); g.moveTo(0, 0); g.lineTo(c * r, s * r); for (const k of [-1, 1]) { const d = i * TAU / 6 + 0.52 + k * 0.8; g.moveTo(c * r * 0.58, s * r * 0.58); g.lineTo(c * r * 0.58 + Math.cos(d) * r * 0.32, s * r * 0.58 + Math.sin(d) * r * 0.32); } } g.stroke(); g.restore(); }
}
