// Haritada işten başka yaşayanlar: çarşıdaki yedi ölçer, rampadaki sekizinci, sahadan yazanlar ve kenarda ovanın mahalleleri.
// Noktalar telefondakiyle birdir (alet/harita-telefon.js): 4. görevde yandıkları yerde, 8'de büyük ekranda da aynı yerde dururlar.
import * as HT from './alet/harita-telefon.js';
export const RAMPA = HT.RAMPA || [763, 2360], BUZ = HT.BUZ || '#9fd8ff', SAHA = HT.NOKTA.filter(q => q[5] !== 'ova');
const YEDI = [[172, 207], [147, 181], [122, 204], [95, 184], [115, 154], [147, 152], [174, 158]];
/** Sekiz ölçer [iş, yer, x, z, renk]; son sıradaki rampadır */
export const olcerler = kayit => HT.olcerler ? HT.olcerler(kayit) : (l => [...(l.length === 7 ? l : YEDI), RAMPA].map(([x, z], i) => ['Ölçer', i === 7 ? 'Karaman Caddesi' : 'Çarşı', x, z, '#8fe3a8']))((kayit?.k?.defter || []).filter(q => q.tur === 'olcer' && Math.hypot(q.x - RAMPA[0], q.z - RAMPA[1]) > 60).slice(0, 7).map(q => [q.x, q.z]));
/** Ovanın mahalleleri: şehirden otuz, yetmiş kilometre ötede, haritanın doğu kenarında [ad, kuzeyden saat yönünde derece]. Yavşankuyu 7. görevde "Bizi de goy haritaya" diye yazmıştır */
export const OVA = [['Obruk', 44], ['Kızören', 57], ['Yavşankuyu', 70], ['Sakyatan', 82], ['İsmil', 100], ['Hayıroğlu', 118]];
const sik = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), yum = (a, b, v) => { const t = sik((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Işıyan nokta. vur 0…1: yeni seslenmiş, halkası açılıyor */
export function nokta(g, x, y, r, renk, a = 1, vur = 0) {
  if (a <= 0) return; g.save(); g.globalAlpha *= a; g.globalCompositeOperation = 'lighter'; const R = r * (3.4 + 3 * vur), q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, renk); q.addColorStop(0.22, renk + '99'); q.addColorStop(0.5, renk + '2a'); q.addColorStop(1, renk + '00'); g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R); g.globalCompositeOperation = 'source-over'; g.fillStyle = renk; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); if (vur > 0.02) { g.globalAlpha *= vur; g.strokeStyle = renk; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y, r + (1 - vur) * r * 9, 0, 7); g.stroke(); } g.restore();
}
/** Haritanın altında duran küçük ışıklar. px(x, z) → [x, y] */
export function yerler(g, px, { olcer = [], saha = [], t = 0, w, h, a = 1, rampa = '', alt = 0, yazi }) {
  for (const [i, q] of saha.entries()) { const [x, y] = px(q[2], q[3]); if (x > 0 && y > 0 && x < w && y < h) nokta(g, x, y, 1.9, q[4], a * 0.5, Math.max(0, 1 - ((t + i * 1.37) % 13) / 1.2) * 0.6); }
  for (const [i, q] of olcer.entries()) { const [x, y] = px(q[2], q[3]), son = i === olcer.length - 1, r = son ? BUZ : q[4], vur = Math.max(0, 1 - ((t + i * 0.55) % 6) / 1.1); if (x > 4 && y > 4 && x < w - 4 && y < h - alt) { nokta(g, x, y, 2.7, r, a, vur); continue; } if (!son || !rampa) continue;
    const X = sik(x, w * 0.16, w - w * 0.16), Y = h - alt - 15; nokta(g, X, Y, 2.7, r, a, vur); g.save(); g.globalAlpha *= a * 0.9; g.font = `600 12.5px ${yazi}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = 'rgba(10,12,16,.9)'; g.strokeText(rampa, X + 11, Y); g.fillStyle = r; g.fillText(rampa, X + 11, Y); g.beginPath(); g.moveTo(X - 4, Y + 7); g.lineTo(X, Y + 11); g.lineTo(X + 4, Y + 7); g.strokeStyle = r; g.lineWidth = 1.6; g.stroke(); g.restore(); }
}
/** Ova: kenarda küçük ışıklar ve adları. l: [{ ad, yon, yan: yandığı an ya da null }] */
export function ovaCiz(g, l, { t, w, h, a = 1, alt = 0, yazi }) {
  const Y0 = Math.min(96, h * 0.22), Y1 = h - alt - 34; g.save(); g.font = `600 ${w < 700 ? 11 : 12.5}px ${yazi}`; g.textAlign = 'right'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  for (const q of l) { const y = Y0 + (q.yon - 40) / 82 * (Y1 - Y0), x = w - 17, v = q.yan === null ? 0 : 1, s = v ? Math.max(0, t - q.yan) : 0, yeni = v ? Math.max(0, 1 - s / 5) : 0, k = v ? yum(0, 0.6, s) : 0; g.globalAlpha = a * (v ? 0.5 + 0.5 * yeni : 0.26); if (v) nokta(g, x, y, 2.3 + 1.4 * yeni, '#ffd9a0', k, q.isim ? Math.max(0, 1 - (s % 2.2) / 1.4) * yeni : 0); else { g.strokeStyle = '#8d8d89'; g.lineWidth = 1.3; g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.stroke(); } g.lineWidth = 4; g.strokeStyle = 'rgba(10,12,16,.9)'; g.strokeText(q.ad, x - 11, y); g.fillStyle = v ? '#e9dabe' : '#a7a49c'; g.fillText(q.ad, x - 11, y); }
  g.restore();
}

/** Telefondan deftere: köşedeki telefon sayfanın ortasına gelir ve büyür, içindeki harita meydana dalar, sonra camın kenarı bütün sayfaya açılır; geçtiği yerde kâğıt ışığa döner. Noktalar hep yerindedir */
const Z = { tut: 0.4, orta: 1.5, dal: 4.1, otur: 6.0, ac: 5.5, son: 7.4 }, KAGIT_YUZ = '#0a0c10';
export class TelefonAcilis {
  /** e: CanliEkran; kutu: telefonun ekrandaki yeri [x, y, en, boy]; tuval: telefonun kendi yüzü; mer, ol: onun haritası */
  constructor(e, { kutu, tuval, mer, ol, olcer, saha, veri }) {
    Object.assign(this, { e, kutu, tuval, mer, ol, olcer, saha }); this.son = Z.son; const H = this.H = Math.round(Math.min(1500, e.h * 0.8 * e.pd * 1.7)), W = this.W = Math.round(H * 0.75), t = this.t = document.createElement('canvas'), k = H / 512; t.width = W; t.height = H; const g = t.getContext('2d'); g.fillStyle = '#06080a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#ffcf8a'; g.lineCap = g.lineJoin = 'round'; const u = 300 / ol, L = veri.al(veri.yol, mer[0] - u, mer[1] - u, mer[0] + u, mer[1] + u);
    for (const y of L) { if (y.s > 3) continue; const p = y.p; let ic = false; for (let i = 0; i < p.length; i += 2) { const [a, b] = this.yuz(p[i], p[i + 1]); if (a > -20 && a < 404 && b > -20 && b < 532) { ic = true; break; } } if (!ic) continue; g.lineWidth = Math.max(1, k * [2.0, 1.5, 1.0, 0.62][y.s]); g.globalAlpha = [0.62, 0.5, 0.36, 0.2][y.s]; g.beginPath(); for (let i = 0; i < p.length; i += 2) { const [a, b] = this.yuz(p[i], p[i + 1]); g[i ? 'lineTo' : 'moveTo'](a * k, b * k); } g.stroke(); } g.globalAlpha = 1;
  }
  /** Telefonun 384 × 512'lik yüzündeki yer */
  yuz(x, z) { return [192 + (x - this.mer[0]) * this.ol, 250 + (z - this.mer[1]) * this.ol]; }
  ciz(g, t, kagit) {
    const e = this.e, { w, h } = e, k1 = yum(Z.tut, Z.orta, t), k2 = yum(Z.ac, Z.son, t) ** 1.5, bh = Math.min(h * 0.8, w * 0.8 * 4 / 3), A = this.kutu, B = [w / 2 - bh * 0.375, h * 0.485 - bh / 2, bh * 0.75, bh], C = [-6, -6, w + 12, h + 12], R = A.map((v, i) => { const q = v + (B[i] - v) * k1; return q + (C[i] - q) * k2; }), rx = R[0] + R[2] / 2, ry = R[1] + R[3] / 2;
    kagit(); g.fillStyle = `rgba(8,9,12,${0.42 * k1})`; g.fillRect(0, 0, w, h);
    const S0 = (A[3] + (B[3] - A[3]) * k1) / 512 * this.ol, S1 = e.O, k = yum(Z.dal, Z.otur, t), S = S0 * (S1 / S0) ** k, n = Math.abs(S1 / S0 - 1) < 1e-3 ? k : (1 / S - 1 / S0) / (1 / S1 - 1 / S0), c1 = e._yer(rx, ry), c0 = [this.mer[0], this.mer[1] + 6 / this.ol], cx = c0[0] + (c1[0] - c0[0]) * n, cz = c0[1] + (c1[1] - c0[1]) * n, px = (x, z) => [(x - cx) * S + rx, (z - cz) * S + ry], yol = r => { g.beginPath(); g.roundRect(R[0], R[1], R[2], R[3], r); }, r = Math.max(0, R[2] * 0.07 * (1 - k2)), kal = Math.max(2.5, R[3] * 0.011) * (1 - k2);
    g.save(); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 34 * k1; g.shadowOffsetY = 12 * k1; g.fillStyle = '#15181b'; g.beginPath(); g.roundRect(R[0] - kal, R[1] - kal, R[2] + 2 * kal, R[3] + 2 * kal, r + kal); g.fill(); g.restore(); if (k2 > 0) { g.save(); g.globalCompositeOperation = 'lighter'; const a = Math.sin(Math.PI * Math.min(1, k2 * 1.05)); for (const [en, q] of [[70, 0.07], [38, 0.12], [14, 0.24]]) { g.strokeStyle = `rgba(255,176,92,${q * a})`; g.lineWidth = en; yol(r); g.stroke(); } g.restore(); }
    g.save(); yol(r); g.clip(); g.fillStyle = KAGIT_YUZ; g.fillRect(R[0], R[1], R[2], R[3]); { const [x, y] = px(this.mer[0] - 192 / this.ol, this.mer[1] - 250 / this.ol), en = 384 / this.ol * S; g.drawImage(this.t, x, y, en, en * 4 / 3); }
    const a2 = yum(Z.dal + 0.7, Z.otur - 0.2, t); if (a2 > 0) { const s = e.sayfa, en = s.w / s.olcek * S * e.pd, bo = s.h / s.olcek * S * e.pd, [x, y] = px(s.x, s.z); g.globalAlpha = a2; g.drawImage(s.t, x - en / 2, y - bo / 2, en, bo); g.globalAlpha = 1; } { const [x, y] = px(e.cay[0], e.cay[1]); this.halka?.(g, x, y, e.cay[2] * S, a2); }
    for (const [i, q] of this.saha.entries()) { const [x, y] = px(q[2], q[3]); nokta(g, x, y, 1.9 + 0.8 * (1 - k), q[4], (0.5 + 0.4 * (1 - k)) * k1, Math.max(0, 1 - Math.abs(t - 2.7 - i * 0.045) / 0.9)); } for (const [i, q] of this.olcer.entries()) { const [x, y] = px(q[2], q[3]), son = i === this.olcer.length - 1; nokta(g, x, y, 2.7, son ? BUZ : q[4], k1, Math.max(0, 1 - Math.max(0, t - 1.6 - i * 0.14) / 1.1) * (t > 1.6 + i * 0.14 ? 1 : 0)); }
    // ortada dururken: hangisi nedir
    const y0 = yum(1.7, 2.2, t) * (1 - yum(Z.dal - 0.3, Z.dal + 0.2, t)), f = Math.max(12, R[3] * 0.031); if (y0 > 0) { g.globalAlpha = y0; g.font = `600 ${f}px ${this.yazi}`; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = 'rgba(6,8,10,.92)'; const O = this.olcer, [ax, ay] = px(O[0][2], O[0][3]), [bx, by] = px(O.at(-1)[2], O.at(-1)[3]); for (const [m, x, y, c, yan] of [['Çarşı, yedi ölçer', ax - f * 0.7, ay - f * 1.15, O[0][4], 'left'], ['Karaman Caddesi, −7°', bx - f * 0.9, by, BUZ, 'right']]) { const g0 = g.measureText?.(m).width || 0; g.textAlign = yan; const X = yan === 'left' ? Math.min(x, R[0] + R[2] - g0 - 8) : Math.max(x, R[0] + g0 + 8); g.strokeText(m, X, y); g.fillStyle = c; g.fillText(m, X, y); } g.globalAlpha = 1; }
    { const u = R[3] / 512 * (1 - k2), a = 1 - k2; if (a > 0.01) { g.globalAlpha = a; g.fillStyle = 'rgba(4,5,6,.78)'; g.fillRect(R[0], R[1], R[2], 46 * u); g.fillStyle = '#d9d4c8'; g.font = `600 ${23 * u}px ${this.yazi}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('Canlı Karatay', R[0] + 18 * u, R[1] + 24 * u); g.textAlign = 'right'; g.fillStyle = '#ffb347'; g.fillText(String(this.olcer.length + this.saha.length), R[0] + R[2] - 18 * u, R[1] + 24 * u); g.globalAlpha = 1; } } const a0 = 1 - yum(0.3, 1.2, t); if (a0 > 0 && this.tuval) { g.globalAlpha = a0; g.drawImage(this.tuval, R[0], R[1], R[2], R[3]); g.globalAlpha = 1; } g.restore();
  }
  boz() { this.t.width = 0; }
}
