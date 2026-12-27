// Kapu Camii (İhyaiyye), Konya + batısındaki şadırvan.
// Taban: OSM w265382882 (saçak çizgisi; 38,5 x 41,8 m, dört kenarı farklı), şadırvan w525693993.
// İç duvar boyları kaynaklı (sosyalarastirmalar.com makalesi: kuzey-güney 33,83; doğu 28,33; batı 31,36 m).
// Yükseklikler kaynaklı değil: OSM köşeleri bilinen üç fotoğrafın (yenikonya.com.tr, belgelerletarih.com) ortak kamera çözümünden; hata payı yaklaşık 0,3 m.
// Dışarıdan kubbe GÖRÜNMEZ: içteki bağdadi kubbeler tek kurşun kırma çatının altındadır. Minare tektir (doğu yüzünde).
import { Yapici, ozelMalzeme, THREE } from '../ortak.js';

export const OSM = ['w265382882', 'w525693993'];

const D = Math.PI / 180;
const KURSUN = '#a4a6a6', KURSUN2 = '#8b8e8f', BAKIR = '#c98a5c', MERMER = '#d9d4c8', KOYU = '#54463b', DEMIR = '#2b2a29';

// ---------- yardımcılar ----------
/** Kemer noktaları, sağ üzengiden sola. w: yarı en, h: yükselti (h > w: sivri) */
function kemer(w, h, n = 8, k = 0) {
  const p = [];
  if (h <= w * 1.001) { for (let i = 0; i <= 2 * n; i++) { const a = i / (2 * n) * Math.PI; p.push([(w + k) * Math.cos(a), (h + k) * Math.sin(a)]); } return p; }
  const c = (h * h - w * w) / (2 * w), r = w + c + k, a = Math.acos(c / r);
  for (let i = 0; i <= n; i++) { const t = i / n * a; p.push([-c + r * Math.cos(t), r * Math.sin(t)]); }
  for (let i = n - 1; i >= 0; i--) p.push([-p[i][0], p[i][1]]);
  return p;
}
/** Ayaklı kemer yolu: açıklık yarı eni w, ayak boyu a, kemer yükseltisi h; tabanı y0 */
function gozYolu(x, y0, w, a, h, n = 8, k = 0) { const p = [[x + w + k, y0]]; for (const [u, v] of kemer(w, h, n, k)) p.push([x + u, y0 + a + v]); p.push([x - w - k, y0]); return p; }
const dort = (x, y0, w, h) => [[x + w / 2, y0], [x + w / 2, y0 + h], [x - w / 2, y0 + h], [x - w / 2, y0]];
const cember = (x, y0, r, n = 14) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(i / n * 2 * Math.PI), y0 + r * Math.sin(i / n * 2 * Math.PI)]);
const yolYap = (T, p) => { const s = new T(); p.forEach(([a, b], i) => i ? s.lineTo(a, b) : s.moveTo(a, b)); s.closePath(); return s; };
const cik = (s, der) => { const g = new THREE.ExtrudeGeometry(s, { depth: der, bevelEnabled: false }); g.translate(0, 0, -der); return g; };
const karis = (P, Q, k) => [P[0] + (Q[0] - P[0]) * k, P[1] + (Q[1] - P[1]) * k];
const ara = (P, Q, t) => karis(P, Q, t / Math.hypot(Q[0] - P[0], Q[1] - P[1])); // P'den t metre ötesi

// ---------- cephe atlası: [x, y, en, boy piksel, en, boy metre] ----------
const H = {
  altPen: [0, 0, 180, 336, 1.45, 2.7], ustPen: [184, 0, 92, 150, 0.72, 1.18], yuvarlak: [184, 154, 150, 150, 2.1, 2.1], cini: [340, 0, 250, 470, 2.2, 4.1], nKapi: [594, 0, 220, 420, 2.1, 4.0],
  batKapi: [818, 0, 170, 370, 1.45, 3.2], tuglaKemer: [0, 340, 200, 140, 1.95, 1.35], demir: [0, 484, 240, 130, 2.1, 1.15], dukkan: [244, 474, 330, 220, 4.15, 2.9], tavan: [578, 474, 250, 250, 3.6, 3.6],
  sadKemer: [0, 700, 280, 98, 2.76, 0.95], mukarnas: [0, 618, 240, 78, 3, 1], rail: [832, 374, 190, 90, 2, 1], cesme: [0, 802, 420, 180, 5.6, 2.5], ekCam: [424, 730, 200, 120, 3.4, 2.0],
  dogKapi: [628, 730, 130, 220, 1.5, 2.6], panjur: [762, 730, 100, 90, 1, 0.9], korkuluk: [424, 854, 200, 80, 2, 0.9], sebeke: [866, 730, 150, 60, 2, 0.75], havuz: [424, 938, 200, 80, 2.1, 1.35]
};
const CAM = '#0e1c38', AHSAP = '#5b3122';
function cizAtlas(g, W, HH, r) {
  g.clearRect(0, 0, W, HH);
  const hucre = (ad, fn) => { const [x, y, w, h, en, boy] = H[ad]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x + w / 2, y + h); g.scale(w / en, -h / boy); fn(en, boy); g.restore(); };
  const dik = (renk, x, y, w, h) => { g.fillStyle = renk; g.fillRect(x, y, w, h); };
  const goz = (renk, w, a, h, x = 0, y0 = 0) => { g.beginPath(); gozYolu(x, y0, w, a, h, 12).forEach(([p, q], i) => i ? g.lineTo(p, q) : g.moveTo(p, q)); g.closePath(); if (renk) { g.fillStyle = renk; g.fill(); } };
  const cizgi = (renk, kal, ...p) => { g.strokeStyle = renk; g.lineWidth = kal; g.beginPath(); p.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.stroke(); };
  const daire = (renk, x, y, q, kal = 0) => { g.beginPath(); g.arc(x, y, q, 0, 7); if (kal) { g.strokeStyle = renk; g.lineWidth = kal; g.stroke(); } else { g.fillStyle = renk; g.fill(); } };
  const kafes = (renk, x, y, w, h, s, kal) => { g.fillStyle = renk; for (let a = x; a <= x + w + 0.001; a += s) g.fillRect(a - kal / 2, y, kal, h); for (let b = y; b <= y + h + 0.001; b += s) g.fillRect(x, b - kal / 2, w, kal); };

  hucre('altPen', () => { // ahşap doğramalı, demir kafesli büyük pencere
    dik(AHSAP, -0.73, 0, 1.46, 2.7); for (const x of [-0.63, 0.05]) for (const [a, b] of [[0.1, 0.55], [0.75, 0.85], [1.7, 0.85]]) dik(CAM, x, a, 0.58, b); for (const x of [-0.34, 0.34]) dik(AHSAP, x - 0.02, 0, 0.04, 2.7);
    kafes('#1d1a18', -0.68, 0.1, 1.36, 2.5, 0.227, 0.022); dik('rgba(0,0,0,.4)', -0.73, 2.45, 1.46, 0.25); dik('rgba(0,0,0,.35)', -0.73, 0, 0.14, 2.7); });
  hucre('ustPen', () => { dik(AHSAP, -0.36, 0, 0.72, 1.18); dik(CAM, -0.29, 0.07, 0.58, 1.02); dik(AHSAP, -0.02, 0, 0.04, 1.18); dik(AHSAP, -0.36, 0.56, 0.72, 0.05); kafes('#1d1a18', -0.3, 0.06, 0.6, 1.04, 0.2, 0.02); dik('rgba(0,0,0,.4)', -0.36, 1.0, 0.72, 0.18); });
  hucre('yuvarlak', () => { daire('#bfa58a', 0, 1.05, 1.03); daire('#93806c', 0, 1.05, 1.03, 0.04); for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * Math.PI; cizgi('#8d7b68', 0.025, [Math.cos(a) * 0.74, 1.05 + Math.sin(a) * 0.74], [Math.cos(a) * 1.03, 1.05 + Math.sin(a) * 1.03]); } daire(AHSAP, 0, 1.05, 0.74); daire(CAM, 0, 1.05, 0.65); dik(AHSAP, -0.03, 0.4, 0.06, 1.3); dik(AHSAP, -0.65, 1.02, 1.3, 0.06); daire(AHSAP, 0, 1.05, 0.3, 0.05); });
  hucre('cini', () => { // revak arka duvarındaki çini çerçeveli açıklık
    goz('#93a0b0', 1.08, 2.55, 1.5); goz('#cfd3d2', 1.0, 2.55, 1.4); for (let i = 0; i < 150; i++) { const t = r() * 3.4, s = r() < 0.5 ? -1 : 1; const x = t < 2.55 ? 0.9 : 0.9 * Math.sqrt(Math.max(0, 1 - ((t - 2.55) / 1.4) ** 2)); daire(['#5f7aa6', '#6f9db0', '#8d7596'][i % 3], s * (x + (r() - 0.5) * 0.12), t, 0.035 + r() * 0.03); }
    goz('#5b6f98', 0.8, 2.5, 1.12); goz('#e8e4da', 0.74, 2.5, 1.04); g.save(); goz(null, 0.74, 2.5, 1.04); g.clip(); dik('#7b739f', -0.8, 2.45, 1.6, 1.2); for (let i = 0; i < 90; i++) daire(['#c9ccd8', '#8fa9bd', '#8d80a6', '#96606a'][i % 4], (r() - 0.5) * 1.4, 2.5 + r() * 1.05, 0.03 + r() * 0.04); g.restore();
    dik('#a79b88', -0.74, 2.0, 1.48, 0.45); dik('#b7ab98', -0.74, 0, 1.48, 2.02); dik('#241d1a', -0.56, 0, 1.12, 2.0); dik(AHSAP, -0.56, 0, 0.09, 2.0); dik(AHSAP, 0.47, 0, 0.09, 2.0); dik(AHSAP, -0.04, 0, 0.08, 2.0); dik(CAM, -0.44, 0.9, 0.38, 0.95); dik(CAM, 0.06, 0.9, 0.38, 0.95); });
  hucre('nKapi', () => { goz('#c9b49a', 1.04, 2.75, 1.05); goz('#8f7a66', 0.86, 2.7, 0.88); g.save(); goz(null, 0.8, 2.68, 0.82); g.clip(); dik('#a8682f', -0.8, 0, 1.6, 4); dik(CAM, -0.72, 2.25, 1.44, 1.2); for (const x of [-0.36, 0, 0.36]) dik('#a8682f', x - 0.025, 2.2, 0.05, 1.4); dik('#a8682f', -0.8, 2.75, 1.6, 0.06); for (const x of [-0.72, 0.06]) { dik('#8a5224', x, 0.12, 0.66, 0.85); dik(CAM, x + 0.05, 1.1, 0.56, 1.0); dik('#a8682f', x + 0.31, 1.05, 0.05, 1.1); dik('#a8682f', x, 1.55, 0.66, 0.05); } dik('#5d3514', -0.03, 0, 0.06, 2.2); g.restore(); });
  hucre('batKapi', () => { goz('#2e211b', 0.72, 2.15, 1.0); g.save(); goz(null, 0.66, 2.13, 0.94); g.clip(); dik('#4b2a1f', -0.7, 0, 1.4, 3.2); for (const x of [-0.6, 0.05]) { dik('#5d3627', x, 0.12, 0.55, 0.8); dik(CAM, x + 0.04, 1.1, 0.47, 0.95); dik('#4b2a1f', x + 0.25, 1.05, 0.05, 1.05); } dik(CAM, -0.5, 2.25, 1.0, 0.55); dik('#4b2a1f', -0.03, 0, 0.06, 3.1); dik('#4b2a1f', -0.7, 2.1, 1.4, 0.12); g.restore(); });
  hucre('tuglaKemer', () => { // pencere üstü sivri kör kemer: taş çerçeve, tuğla dolgu
    goz('#b8a48d', 0.94, 0.15, 1.17); goz('#877563', 0.78, 0.13, 1.02); g.save(); goz(null, 0.74, 0.12, 0.98); g.clip(); dik('#c2a48c', -0.8, 0, 1.6, 1.2); for (let j = 0; j < 16; j++) for (let i = -9; i < 9; i++) { const v = r(); g.fillStyle = v < 0.4 ? '#a77c65' : v < 0.75 ? '#b28a72' : '#96705c'; g.fillRect(i * 0.1 + (j % 2) * 0.05, j * 0.07, 0.092, 0.055); } g.restore(); });
  hucre('demir', () => { dik(DEMIR, -1.05, 1.03, 2.1, 0.06); dik(DEMIR, -1.05, 0.1, 2.1, 0.05); dik(DEMIR, -1.05, 0.78, 2.1, 0.035); for (let i = 0; i <= 14; i++) dik(DEMIR, -1.05 + i * 0.15 - 0.013, 0.1, 0.026, 0.95); dik(DEMIR, -1.05, 0, 0.09, 1.15); dik(DEMIR, 0.96, 0, 0.09, 1.15); });
  hucre('dukkan', () => { // sundurma altındaki dükkân yüzü
    dik('#4a3c33', -2.08, 0, 4.16, 2.9); dik('#cdbfa6', -2.08, 2.45, 4.16, 0.45); dik('#7a2f28', -1.6, 2.52, 1.3, 0.3); dik('#47606c', 0.4, 2.52, 1.2, 0.3); dik('#e8dcc0', -1.5, 2.6, 1.1, 0.08); dik('#e8dcc0', 0.5, 2.6, 1.0, 0.08);
    dik('#1c1817', -1.95, 0, 1.85, 2.42); dik('#5f4637', 0.1, 0, 1.85, 2.42); for (let j = 0; j < 16; j++) dik(j % 2 ? '#543c2f' : '#6b5040', 0.1, j * 0.151, 1.85, 0.12);
    const K = ['#8a3b34', '#56687a', '#c9b27c', '#5b6f4c', '#d8d2c4', '#6e5a70', '#34363a']; for (let i = 0; i < 26; i++) dik(K[i % 7], -1.9 + (i % 13) * 0.14, 1.35 - (i > 12 ? 1.2 : 0) + r() * 0.1, 0.12, 0.7 + r() * 0.2); dik('#ffe2a0', -1.7, 2.25, 1.3, 0.07); dik('rgba(18,14,12,.6)', -2.08, 0, 4.16, 2.2); dik('rgba(18,14,12,.35)', -2.08, 2.2, 4.16, 0.7); dik('#5f5348', -0.1, 0, 0.18, 2.45); dik('#77695a', -2.08, 0, 0.14, 2.45); dik('#77695a', 1.94, 0, 0.14, 2.45); });
  hucre('tavan', () => { dik('#8d5048', -1.8, 0, 3.6, 3.6); dik('#b0b4ba', -1.62, 0.18, 3.24, 3.24); dik('#838c9c', -1.4, 0.4, 2.8, 2.8); dik('#c5beb8', -1.28, 0.52, 2.56, 2.56); for (let i = 0; i < 500; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * 1.2; daire(['#8d6d78', '#8f97a6', '#e2dcd2'][i % 3], Math.cos(a) * q, 1.8 + Math.sin(a) * q, 0.03 + r() * 0.03); } daire('#b9b4bb', 0, 1.8, 1.0, 0.07); g.fillStyle = '#8f2f38'; g.beginPath(); g.ellipse(0, 1.8, 0.24, 0.42, 0, 0, 7); g.fill(); });
  hucre('sadKemer', () => { // şadırvan: iki kemerli beyaz pano (kemer içleri boş)
    dik('#e6ddcd', -1.38, 0, 2.76, 0.95); for (const x of [-0.69, 0.69]) goz('#7d3626', 0.6, 0.02, 0.6, x); for (const x of [-1.34, 0, 1.34]) dik('#6f2f22', x - 0.05, 0, 0.1, 0.95); dik('#6f2f22', -1.38, 0.88, 2.76, 0.07);
    g.globalCompositeOperation = 'destination-out'; for (const x of [-0.69, 0.69]) { goz(null, 0.52, 0, 0.54, x, -0.01); g.fill(); } g.globalCompositeOperation = 'source-over'; });
  hucre('mukarnas', () => { dik('#5e5044', -1.5, 0, 3, 1); for (let j = 0; j < 4; j++) for (let i = 0; i < 15; i++) { const x = -1.5 + i * 0.2143 + (j % 2) * 0.107, y0 = j * 0.25; dik('#a8967f', x - 0.085, y0 + 0.13, 0.17, 0.1); g.fillStyle = '#8f7e6a'; g.beginPath(); g.moveTo(x - 0.085, y0 + 0.13); g.lineTo(x + 0.085, y0 + 0.13); g.lineTo(x, y0 + 0.01); g.fill(); dik('#c0ae96', x - 0.085, y0 + 0.21, 0.17, 0.03); } });
  hucre('rail', () => { dik('#a06a55', -1, 0, 2, 1); for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) dik(r() < 0.5 ? '#94604d' : '#ab7560', -1 + i * 0.1667 + (j % 2) * 0.08, j * 0.083, 0.155, 0.068); for (let i = 0; i < 4; i++) dik('#d8c9b4', -1 + i * 0.5, 0, 0.1, 1); dik('#cdbba4', -1, 0.9, 2, 0.1); dik('#cdbba4', -1, 0, 2, 0.08); });
  hucre('cesme', () => { // doğudaki 12 musluklu mermer abdest sırası
    for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) { const v = 176 + r() * 44 | 0; dik(`rgb(${v},${v},${v + 2})`, -2.8 + i * 0.467, j * 0.625, 0.46, 0.617); } for (let i = 0; i < 12; i++) { const x = -2.57 + i * 0.467; dik('#1f7f96', x - 0.1, 1.95, 0.2, 0.2); daire('#d9e6ea', x, 2.05, 0.06); dik('#a77f3a', x - 0.03, 0.95, 0.06, 0.12); dik('#8a8f94', x - 0.16, 0.12, 0.32, 0.42); } dik('#7d8286', -2.8, 0, 5.6, 0.1); });
  hucre('ekCam', () => { dik('#d8d0c0', -1.7, 0, 3.4, 2); dik(CAM, -1.6, 0.1, 3.2, 1.8); kafes('#7c2a22', -1.6, 0.1, 3.2, 1.8, 0.45, 0.06); });
  hucre('dogKapi', () => { dik('#5a3420', -0.75, 0, 1.5, 2.6); dik('#b86f2e', -0.66, 0, 1.32, 2.5); for (const x of [-0.6, 0.04]) for (const [a, b] of [[0.12, 0.7], [0.95, 0.8], [1.9, 0.5]]) { dik('#93521f', x, a, 0.56, b); dik('#c98240', x + 0.08, a + 0.08, 0.4, b - 0.16); } dik('#5a3420', -0.02, 0, 0.04, 2.5); });
  hucre('panjur', () => { dik('#6c5240', -0.5, 0, 1, 0.9); for (let j = 0; j < 8; j++) { dik('#8f6f57', -0.42, 0.07 + j * 0.1, 0.84, 0.055); dik('#3a2a20', -0.42, 0.125 + j * 0.1, 0.84, 0.035); } });
  hucre('korkuluk', () => { dik('#dfdace', -1, 0.78, 2, 0.12); dik('#dfdace', -1, 0, 2, 0.1); for (let i = 0; i < 9; i++) { const x = -0.9 + i * 0.225; dik('#d6d0c3', x - 0.035, 0.05, 0.07, 0.75); g.fillStyle = '#e4dfd4'; g.beginPath(); g.ellipse(x, 0.35, 0.075, 0.2, 0, 0, 7); g.fill(); } });
  hucre('sebeke', () => { dik(DEMIR, -1, 0.69, 2, 0.06); dik(DEMIR, -1, 0, 2, 0.05); for (let i = 0; i < 9; i++) { daire('#33302d', -0.89 + i * 0.222, 0.37, 0.1, 0.035); dik(DEMIR, -1 + i * 0.222 - 0.015, 0, 0.03, 0.7); } });
  hucre('havuz', () => { dik('#c3beb2', -1.05, 0, 2.1, 1.35); dik('#aaa498', -0.92, 0.15, 1.84, 0.95); dik('#cfcabf', -0.84, 0.22, 1.68, 0.8); goz('#a39d91', 0.42, 0.25, 0.42, 0, 0.27); daire('#a77f3a', 0, 0.62, 0.06); dik('#dad5ca', -1.05, 1.2, 2.1, 0.15); dik('#8f897d', -1.05, 0, 2.1, 0.08); });
}
function cizTas(g, w, h, r) { // yamalı kesme taş: pembemsi bej, açık gri ve koyu gri bloklar
  const n = 15, sh = h / n, R = [[210, 181, 157], [218, 194, 168], [208, 204, 195], [156, 150, 143], [130, 125, 120], [226, 216, 200]];
  let alt = []; // bir önceki sıranın tonları: yamalar kümelensin
  for (let i = 0, son = 0, sira = []; i < n; i++, alt = sira, sira = []) for (let x = -r() * w / 8; x < w;) {
    const b = w * (0.05 + r() * 0.09), t = r(), q = r(), us = alt.find(a => a[0] <= x + b / 2 && a[1] > x + b / 2);
    son = q < 0.34 ? son : q < 0.62 && us ? us[2] : t < 0.42 ? 0 : t < 0.66 ? 1 : t < 0.83 ? 2 : t < 0.93 ? 3 : t < 0.96 ? 4 : 5; sira.push([x, x + b, son]);
    const k = R[son], v = 0.94 + r() * 0.1;
    g.fillStyle = `rgb(${k.map(a => Math.min(255, a * v) | 0)})`; g.fillRect(x, i * sh, b + 1, sh); g.fillStyle = 'rgba(84,66,52,.34)'; g.fillRect(x, i * sh, 1.4, sh); x += b;
  }
  for (let i = 0; i < n; i++) { g.fillStyle = 'rgba(84,66,52,.36)'; g.fillRect(0, i * sh, w, 1.4); }
  for (let i = 0; i < 3600; i++) { g.fillStyle = r() < 0.6 ? `rgba(70,54,44,${r() * 0.16})` : `rgba(255,248,236,${r() * 0.18})`; const b = 1 + r() * 4; g.fillRect(r() * w, r() * h, b * 1.6, b); }
}
function cizCati(g, w, h, r) { // kırma çatı: şaşırtmalı kare kurşun levhalar
  const n = 4, b = w / n;
  for (let j = 0; j < n; j++) for (let i = -1; i < n; i++) { const x = i * b + (j % 2) * b / 2, v = 214 + r() * 24 | 0; g.fillStyle = `rgb(${v},${v + 1},${v + 3})`; g.fillRect(x, j * b, b, b); g.fillStyle = 'rgba(38,42,48,.5)'; g.fillRect(x + 3, j * b, 3, b); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x, j * b, 3, b); }
  for (let j = 0; j < n; j++) { g.fillStyle = 'rgba(38,42,48,.5)'; g.fillRect(0, j * b, w, 3); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(0, j * b + 3, w, 2); }
  for (let i = 0; i < 500; i++) { g.fillStyle = r() < 0.5 ? `rgba(60,66,74,${r() * 0.12})` : `rgba(255,255,255,${r() * 0.12})`; g.fillRect(r() * w, r() * h, 2 + r() * 8, 4 + r() * 26); }
}
/** Kaburgalı kurşun kaplama (üç camide ortak doku) */
function cizKursun(g, w, h, r) {
  const n = 6, b = w / n;
  for (let i = 0; i < n; i++) for (let y0 = -r() * h / 3; y0 < h;) { const v = 222 + r() * 18, bo = h / 3 * (0.8 + r() * 0.5); g.fillStyle = `rgb(${v},${v + 1},${v + 3})`; g.fillRect(i * b, y0, b, bo); g.fillStyle = 'rgba(40,44,50,.16)'; g.fillRect(i * b, y0, b, 2); y0 += bo; }
  for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? `rgba(60,66,74,${r() * 0.1})` : `rgba(255,255,255,${r() * 0.12})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 6 + r() * 46); }
  for (let i = 0; i < n; i++) { g.fillStyle = 'rgba(34,38,44,.62)'; g.fillRect(i * b + 5, 0, 5, h); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(i * b, 0, 5, h); }
}

export function kur() {
  const y = new Yapici(23);
  const TAS = ozelMalzeme('kapu_tas', 512, 512, cizTas, { olcek: 6.4, puruz: 0.92, aydinlatma: 0.5 });
  const ATL = ozelMalzeme('kapu_atlas', 1024, 1024, cizAtlas, { puruz: 0.8, aydinlatma: 0.5, saydam: true });
  ATL.defines.CAM_ISIK = 'clamp((sampledDiffuseColor.b-max(sampledDiffuseColor.r,sampledDiffuseColor.g*1.2))*34.0,0.0,1.1)*step(sampledDiffuseColor.b,0.09)'; // yalnızca koyu lacivert cam yanar, mavi çini yanmaz
  const CATI = ozelMalzeme('kapu_cati', 256, 256, cizCati, { olcek: 3.6, puruz: 0.66, metal: 0.08, aydinlatma: 0.16 });
  const KRS = ozelMalzeme('cami_kursun', 512, 512, cizKursun, { olcek: 4, puruz: 0.68, metal: 0.08, aydinlatma: 0.24 });
  const hucreGeo = (ad, gn, bo) => { const [px, py, pw, ph] = H[ad], g = new THREE.PlaneGeometry(gn, bo), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, (px + 0.8 + u.getX(i) * (pw - 1.6)) / 1024, 1 - (py + 0.8 + (1 - u.getY(i)) * (ph - 1.6)) / 1024); return g; };
  const lev = (ad, x, yy, z, don = 0, o = {}) => { const gn = o.en || H[ad][4], bo = o.boy || H[ad][5], g = hucreGeo(ad, gn, bo); g.translate(0, bo / 2, 0); y.ekle(ATL, g, { x, y: yy, z, don, renk: o.renk }); };
  /** Atlas hücresini kesik koniye sarar */
  const sar = (ad, R0, R1, y0, y1, n, tekrar, o = {}) => {
    const [px, py, pw, ph] = H[ad], p = [], u = [], ix = [];
    for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, b = (i + 1) / n * 2 * Math.PI, t0 = (i * tekrar / n) % 1, t1 = t0 + tekrar / n, k = p.length / 3;
      for (const [c, t, R, yy, v] of [[a, t0, R0, y0, 1], [b, t1, R0, y0, 1], [b, t1, R1, y1, 0], [a, t0, R1, y1, 0]]) { p.push(Math.sin(c) * R, yy, Math.cos(c) * R); u.push((px + 1 + t * (pw - 2)) / 1024, 1 - (py + 1 + v * (ph - 2)) / 1024); } ix.push(k, k + 1, k + 2, k, k + 2, k + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); y.ekle(ATL, g, o);
  };
  /** Duvar çerçevesi: P -> Q dışarıdan bakınca soldan sağa; x boyunca, z dışa doğru, sıfır noktası ortada */
  const cephe = (P, Q, fn) => { const dx = Q[0] - P[0], dz = Q[1] - P[1], L = Math.hypot(dx, dz); y.it((P[0] + Q[0]) / 2, 0, (P[1] + Q[1]) / 2, Math.atan2(-dz, dx), () => fn(L)); };
  const duvar = (L, h0, h1, delik, kal, mal, renk) => { const s = yolYap(THREE.Shape, [[-L / 2, h0], [L / 2, h0], [L / 2, h1], [-L / 2, h1]]); for (const d of delik) s.holes.push(yolYap(THREE.Path, d)); y.ekle(mal, cik(s, kal), { renk }); };
  /** Duvardan dışa eğimli levha (sundurma, saçak) */
  const egik = (mal, x0, x1, h0, h1, z0, z1, kal, renk) => y.yuzler(mal, [[[x0, h1, z1], [x1, h1, z1], [x1, h0, z0], [x0, h0, z0]], [[x0, h0 - kal, z0], [x1, h0 - kal, z0], [x1, h1 - kal, z1], [x0, h1 - kal, z1]], [[x0, h1 - kal, z1], [x1, h1 - kal, z1], [x1, h1, z1], [x0, h1, z1]], [[x0, h0 - kal, z0], [x0, h1 - kal, z1], [x0, h1, z1], [x0, h0, z0]], [[x1, h1 - kal, z1], [x1, h0 - kal, z0], [x1, h0, z0], [x1, h1, z1]]], { renk });
  /** Alem: üst üste küreler, ucunda hilal */
  const alem = (x, yy, z, h, renk, n = 8) => y.it(x, yy, z, 0, () => { y.donel('altin', [[0.12, 0], [0.09, 0.05], [0.03, 0.1], [0.025, 0.15], [0.085, 0.2], [0.105, 0.26], [0.085, 0.32], [0.025, 0.37], [0.022, 0.42], [0.06, 0.46], [0.075, 0.51], [0.06, 0.56], [0.02, 0.6], [0.018, 0.64], [0.045, 0.67], [0.045, 0.72], [0.013, 0.76], [0.013, 0.84]].map(([a, t]) => [a * h, t * h]), n, { renk }); const t = new THREE.TorusGeometry(h * 0.06, h * 0.016, 4, 9, Math.PI * 1.55); t.rotateZ(Math.PI / 2 + Math.PI * 0.225); t.translate(0, h * 0.9, 0); y.ekle('altin', t, { renk }); });

  // ================= PLAN =================
  const oKB = [-18.67, -20.48], oGB = [-19.91, 21.34], oGD = [18.56, 20.09], oKD = [19.87, -16.92]; // OSM: saçak köşeleri
  const KB = [-18.17, -19.93], GB = [-19.41, 20.84], GD = [18.06, 19.59], KD = [19.37, -16.44]; // duvar köşeleri (0,5 m içeride)
  const R1 = ara(KB, GB, 5.4), R2 = ara(KD, GD, 4.8); // revakın arka duvarı
  const ZR = 3.9, UZ = 8.1, SC = 11.05, E1 = 11.62, TEPE = 18.45; // revak döşemesi, üzengi, duvar üstü, saçak üstü, çatı tepesi
  const LK = Math.hypot(KD[0] - KB[0], KD[1] - KB[1]), kol = i => 0.35 + i * (LK - 0.7) / 9; // kuzeyde 10 sütun, batıdan ölçü
  const M0 = kol(4) + 0.32, M1 = kol(5) - 0.32; // orta gözde merdiven boşluğu

  // ================= ANA DUVARLAR =================
  const orta = [-0.2, 3.6]; y.prizma('duz', [R1, GB, GD, R2].map(p => karis(orta, p, 0.945)), 0, SC, { renk: '#3a322c' }); // iç dolgu (açıklıklardan boşluk görünmesin)
  const altGoz = (x, h0, h1) => dort(x, h0, 1.4, h1 - h0), ustGoz = x => dort(x, 8.62, 0.7, 1.16);
  /** Pencere dolgusu ve üstündeki tuğla kör kemer */
  const pencere = (x, h0, h1) => { lev('altPen', x, h0, -0.32, 0, { en: 1.42, boy: h1 - h0 }); lev('tuglaKemer', x, h1 + 0.04, 0.05); y.ince(() => { y.kutu('duz', 1.75, 0.16, 0.12, { x, y: h0 - 0.16, z: 0.03, renk: '#a8937d' }); y.kutu('duz', 1.75, 0.2, 0.08, { x, y: h1 - 0.12, z: 0.02, renk: '#b7a18a' }); }); };
  const ust = x => lev('ustPen', x, 8.6, -0.28);
  /** Güney ve doğu duvarı: tuğla kuşağın altı griye çalan, üstü sıcak renkli taş */
  const ikiTon = (L, alt, ust) => { duvar(L, 0, 8.2, alt, 0.7, TAS, '#b7b3af'); duvar(L, 8.2, SC, ust, 0.7, TAS, '#f0dac0'); };
  const kusak = L => y.ince(() => y.kutu('tugla', L, 0.24, 0.08, { y: 8.12, renk: '#b98a72' }));
  const boru = (x, h0 = 0.1) => y.ince(() => { y.govde('metal', 0.06, 0.06, 10.9 - h0, 6, { x, y: h0, z: 0.14, renk: '#99a1a5', duz: false }); y.kutu('metal', 0.12, 0.12, 0.42, { x, y: 10.85, z: 0.28, renk: '#99a1a5' }); });

  cephe(R1, GB, L => { // batı: 3 + 4 pencere, kapı üstünde yuvarlak pencere
    const X = t => t - 5.4 - L / 2, U = [8.5, 12.15, 16.1, 26.5, 30.1, 33.7, 37.4], A = [[8.5, 3.95, 6.05], [16.1, 4.5, 6.15], [26.5, 3.95, 6.12], [30.1, 4.5, 6.15], [33.7, 4.1, 6.4], [37.4, 4.5, 6.15]];
    duvar(L, 0, SC, [...U.map(t => ustGoz(X(t))), ...A.map(([t, a, b]) => altGoz(X(t), a, b)), gozYolu(X(12.1), 4.12, 0.7, 2.15, 0.96, 5), cember(X(19.2), 9.25, 0.72)], 0.7, TAS, '#fff4ea');
    for (const t of U) ust(X(t)); for (const [t, a, b] of A) pencere(X(t), a, b); lev('batKapi', X(12.1), 4.12, -0.3); lev('yuvarlak', X(19.2), 8.2, 0.05);
    kusak(L); boru(X(17.3), 9.2); boru(X(24.9), 6.9); boru(X(35.9));
    y.ince(() => { for (const x of [X(17.65), X(20.75)]) y.kutu(TAS, 0.14, 2.6, 0.1, { x, y: 8.1, z: 0.04, renk: '#e0c4ac' }); y.kutu(TAS, 3.3, 0.16, 0.14, { x: X(19.2), y: 10.62, z: 0.04, renk: '#e0c4ac' }); });
    // yeşil çatılı küçük ek (batı kapısı önü)
    y.kutu('duz', 7.0, 2.6, 3.0, { x: X(20.9), y: 3.75, z: 1.5, renk: '#d9c69c' }); lev('ekCam', X(21.6), 4.1, 3.05, 0, { en: 4.4, boy: 1.9 }); egik('metal', X(17.2), X(26.6), 7.15, 6.45, 0.02, 3.7, 0.12, '#3f7a56');
  });
  const seritler = (x0, x1) => y.ince(() => { for (const h of [7.66, 10.4]) y.kutu('duz', x1 - x0, 0.13, 0.14, { x: (x0 + x1) / 2, y: h, z: 0.05, renk: KOYU }); });
  cephe(GB, GD, L => { // güney: 8 + 8 pencere, mihrap üstünde yuvarlak pencere
    const X = [-16, -11.6, -7.5, -3.5, 3.5, 7.5, 11.6, 16];
    ikiTon(L, X.map(x => altGoz(x, 3.45, 6.15)), [...X.map(ustGoz), cember(0, 9.25, 0.72)]);
    for (const x of X) { ust(x); pencere(x, 3.45, 6.15); } lev('yuvarlak', 0, 8.2, 0.05); kusak(L); seritler(-L / 2, L / 2); for (const x of [-12.8, -4.8, 2.0, 8.9]) boru(x);
  });
  cephe(GD, R2, L => { // doğu: güneyde 4, minarenin kuzeyinde 1 pencere, kapı, abdest sırası
    const X = t => t - L / 2, U = [3.2, 7.2, 10.9, 14.5, 21.2, 28.4], A = [3.2, 7.2, 10.9, 14.5, 28.4];
    ikiTon(L, [...A.map(t => altGoz(X(t), 3.45, 6.15)), dort(X(18.1), 2.3, 1.5, 2.6)], [...U.map(t => ustGoz(X(t))), cember(X(18.1), 9.25, 0.72)]);
    for (const t of U) ust(X(t)); for (const t of A) pencere(X(t), 3.45, 6.15); lev('dogKapi', X(18.1), 2.3, -0.3); lev('yuvarlak', X(18.1), 8.2, 0.05); kusak(L); seritler(-L / 2, X(12.6)); for (const t of [1.6, 9.1, 20.2]) boru(X(t), t > 20 ? 6.7 : 0.1);
    // kapı sahanlığı, güneye inen merdiven, beyaz korkuluk, ahşap sundurma
    y.kutu('duz', 4.6, 2.28, 1.9, { x: X(19.5), z: 0.95, renk: '#c2b49e' });
    for (let i = 0; i < 12; i++) y.kutu('mermer', 0.32, 2.28 - (i + 1) * 0.175, 1.7, { x: X(17.2) - 0.15 - i * 0.3, z: 0.85, renk: '#b3aa9b' });
    y.ince(() => { lev('korkuluk', X(19.5), 2.28, 1.86, 0, { en: 4.6 }); y.ekle('mermer', cik(yolYap(THREE.Shape, [[X(13.6), 0], [X(17.2), 2.1], [X(17.2), 3.15], [X(13.6), 1.0]]), 0.1), { z: 1.86, renk: MERMER });
      for (const x of [X(16.2), X(18.1), X(20.4)]) y.ekle('ahsap', cik(yolYap(THREE.Shape, [[0, 0], [0.12, 0], [2.4, 1.35], [2.4, 1.5]]), 0.1), { x, y: 4.55, z: 0.02, don: -90 * D, renk: '#6b4030' }); });
    egik('ahsap', X(15.6), X(21.2), 6.55, 5.85, 0.02, 3.3, 0.16, '#6b4030');
    y.kutu('mermer', 5.7, 2.6, 0.5, { x: X(28.4), z: 0.25, renk: '#b9b8b4' }); lev('cesme', X(28.4), 0.05, 0.55); egik(KRS, X(25.4), X(31.2), 3.2, 2.72, 0.02, 1.5, 0.12, KURSUN2);
  });

  // ================= REVAK =================
  for (const [a, b] of [[0, M0 / LK], [M1 / LK, 1]]) { const p = [karis(KB, KD, a), karis(KB, KD, b), karis(R1, R2, b), karis(R1, R2, a)]; y.prizma(TAS, p, 0, ZR - 0.1, { renk: '#e4d6c6' }); y.prizma('mermer', p, ZR - 0.1, ZR, { renk: '#b0a595' }); }
  cephe(R2, R1, L => { // arka duvar: sarı badana, çini çerçeveli 4 + 4 açıklık, ortada taş kapı panosu
    const X = t => L / 2 - t; duvar(L - 1.3, 0, SC, [], 0.5, 'duz', '#e8d194');
    for (const t of [3.4, 7.2, 11.3, 14.9, 22.8, 26.4, 30.4, 34.2]) { lev('cini', X(t), ZR, 0.06); lev('ustPen', X(t), 8.65, 0.06, 0, { en: 0.66, boy: 1.2 }); }
    y.kutu(TAS, 3.3, 6.7, 0.16, { x: X(18.85), y: ZR, z: 0.05, renk: '#cfae96' }); lev('nKapi', X(18.85), ZR, 0.18);
    y.ince(() => { for (const [a, b] of [[0.3, 2.2], [4.55, 6.05], [8.35, 10.15], [12.45, 13.75], [16.05, 17.1], [20.6, 21.65], [23.95, 25.25], [27.55, 29.25], [31.55, 33.05], [35.35, 37.3]]) y.kutu('duz', b - a, 1.0, 0.08, { x: X((a + b) / 2), y: ZR, z: 0.02, renk: '#8d97a8' }); });
  });
  cephe(KD, KB, L => { // kuzey: 9 sivri kemer, 10 mermer sütun
    const X = t => L / 2 - t, p = [[-L / 2, UZ]], goz = Array.from({ length: 9 }, (_, i) => X((kol(i) + kol(i + 1)) / 2)).sort((a, b) => a - b), w = (kol(1) - kol(0)) / 2 - 0.34;
    for (const x of goz) for (const [a, b] of kemer(w, 2.2, 6).reverse()) p.push([x + a, UZ + b]); p.push([L / 2, UZ], [L / 2, SC], [-L / 2, SC]);
    y.ekle(TAS, cik(yolYap(THREE.Shape, p), 0.7), { renk: '#ffeedd' });
    y.ince(() => { for (const x of goz) y.ekle('duz', cik(yolYap(THREE.Shape, [...kemer(w, 2.2, 6, 0.3), ...kemer(w, 2.2, 6).reverse()]), 0.1), { x, y: UZ, z: 0.05, renk: '#d8b591' }); });
    for (let i = 0; i < 10; i++) y.it(X(kol(i)), 0, -0.35, 0, () => { y.kutu('mermer', 0.78, 0.22, 0.78, { y: ZR, renk: '#b8b2a6' }); y.donel('mermer', [[0.36, ZR + 0.22], [0.36, ZR + 0.32], [0.29, ZR + 0.42], [0.26, UZ - 0.62], [0.3, UZ - 0.58], [0.27, UZ - 0.52], [0.4, UZ - 0.16]], 10, { renk: '#cdc6b6' }); y.kutu('mermer', 0.86, 0.17, 0.86, { y: UZ - 0.17, renk: '#c9b9a4' }); });
    for (const i of [1, 3, 6, 8]) boru(X(kol(i)), 3.6);
    y.ince(() => { for (let i = 0; i < 9; i++) if (i !== 4) lev('demir', X((kol(i) + kol(i + 1)) / 2), ZR, -0.35, 0, { en: kol(1) - kol(0) - 0.55 }); y.kutu('metal', L - 0.8, 0.07, 0.07, { y: UZ + 0.05, z: -0.35, renk: '#4c4846' }); });
  });
  const yanKemer = (P, Q, s) => cephe(P, Q, L => { // batı ve doğu uçtaki büyük kemerler; s: ayağın yanı
    const x = s * 0.08, w = L / 2 - 0.56, q = [[-L / 2, UZ], ...kemer(w, 2.15, 8).reverse().map(([a, b]) => [x + a, UZ + b]), [L / 2, UZ], [L / 2, SC], [-L / 2, SC]];
    y.ekle(TAS, cik(yolYap(THREE.Shape, q), 0.7), { renk: '#ffeedd' }); y.kutu(TAS, 0.5, UZ, 0.7, { x: s * (L / 2 - 0.25), z: -0.35, renk: '#fff0e2' }); y.kutu('duz', 0.66, 0.24, 0.84, { x: s * (L / 2 - 0.27), y: UZ - 0.24, z: -0.35, renk: '#c4a68a' });
    y.ince(() => { y.ekle('duz', cik(yolYap(THREE.Shape, [...kemer(w, 2.15, 8, 0.32), ...kemer(w, 2.15, 8).reverse()]), 0.1), { x, y: UZ, z: 0.05, renk: '#d8b591' }); y.kutu('metal', L - 0.6, 0.07, 0.07, { y: UZ + 0.1, z: -0.35, renk: '#4c4846' }); if (s < 0) lev('demir', 0, ZR, -0.35, 0, { en: L - 0.9 }); });
  });
  yanKemer(KB, R1, 1); yanKemer(R2, KD, -1);
  { const ic = (a, b) => karis(karis(KB, KD, a), karis(R1, R2, a), b); y.prizma('duz', [ic(0.015, 0.1), ic(0.985, 0.1), ic(0.985, 0.99), ic(0.015, 0.99)], 10.62, 10.75, { renk: '#a99c98' }); // tavan
    y.ince(() => { for (let i = 0; i < 9; i++) { const p = ic((kol(i) + kol(i + 1)) / 2 / LK, 0.54), g = hucreGeo('tavan', 3.7, 3.7); g.rotateX(Math.PI / 2); y.ekle(ATL, g, { x: p[0], y: 10.56, z: p[1], don: -5.3 * D }); }
      for (let i = 1; i < 9; i++) { const a = ic(kol(i) / LK, 0.06), b = ic(kol(i) / LK, 1); y.it((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(b[0] - a[0], b[1] - a[1]), () => y.kutu('metal', 0.07, 0.07, Math.hypot(b[0] - a[0], b[1] - a[1]), { y: UZ + 0.05, renk: '#4c4846' })); } }); }
  cephe(KD, KB, L => { // orta merdiven: sokaktan revak kapısına
    const x = L / 2 - (M0 + M1) / 2, en = M1 - M0; for (let i = 0; i < 20; i++) y.kutu('mermer', en, Math.min(0.42, (i + 1) * 0.195), 0.33, { x, y: Math.max(0, (i + 1) * 0.195 - 0.42), z: 2.3 - i * 0.305, renk: i % 2 ? '#b2ab9f' : '#a9a296' });
    y.kutu('mermer', en, 0.3, 1.4, { x, y: ZR - 0.3, z: -4.32, renk: '#a49a8b' }); for (const k of [x - en / 2 - 0.14, x + en / 2]) y.ekle('duz', cik(yolYap(THREE.Shape, [[0, 0], [2.4, 0], [2.4, 0.9], [0, 2.7]]), 0.14), { x: k, don: -90 * D, renk: '#8f979c' }); });

  // ================= SAÇAK VE TEK KIRMA ÇATI =================
  const ic4 = [KB, GB, GD, KD], dis = [oKB, oGB, oGD, oKD], cerceve = k => ic4.map((p, i) => karis(p, dis[i], k));
  y.prizma('duz', cerceve(0.16), SC - 0.02, 11.24, { renk: '#cdb08c' }); y.prizma('duz', cerceve(0.55), 11.24, 11.38, { renk: '#7b6552' }); y.prizma('duz', cerceve(0.98), 11.38, 11.5, { renk: '#a7a199' }); y.prizma(KRS, cerceve(1), 11.5, E1, { renk: KURSUN2 });
  const T = [0.37, TEPE, 1.36], [a, b, c, d] = dis.map(p => [p[0], E1 + 0.02, p[1]]);
  y.yuzler(CATI, [[a, b, T], [b, c, T], [c, d, T], [d, a, T]], { renk: KURSUN });
  y.donel(KRS, [[0.75, TEPE - 0.22], [0.5, TEPE + 0.02], [0.2, TEPE + 0.12]], 10, { x: T[0], z: T[2], renk: KURSUN2 }); alem(T[0], TEPE + 0.08, T[2], 2.9, BAKIR, 9);
  y.ince(() => { for (const p of [a, b, c, d]) { const dx = T[0] - p[0], dz = T[2] - p[2], L = Math.hypot(dx, dz, TEPE - E1), g = new THREE.CylinderGeometry(0.09, 0.09, L, 5, 1, true); g.rotateX(Math.PI / 2); g.rotateX(-Math.asin((TEPE - E1) / L)); y.ekle(KRS, g, { x: (p[0] + T[0]) / 2, y: (E1 + TEPE) / 2 + 0.03, z: (p[2] + T[2]) / 2, don: Math.atan2(dx, dz), renk: KURSUN2 }); } }); // mahya
  y.it(-13.3, 0, -10.9, -90 * D, () => { y.kutu('duz', 1.15, 1.25, 1.7, { y: 13.2, z: -0.5, renk: '#8f9598' }); lev('panjur', 0, 13.55, 0.37, 0, { en: 0.95, boy: 0.8 }); y.kutu(KRS, 1.4, 0.1, 2.0, { y: 14.42, z: -0.45, renk: KURSUN2 }); }); // çatı bacası

  // ================= MİNARE (tek, tek şerefeli) =================
  y.it(18.9, 0, -4.0, 2.0 * D, () => {
    y.kutu(TAS, 3.45, 11.1, 3.45, { renk: '#f6ece2' }); y.kutu('duz', 3.7, 0.16, 3.7, { y: 11.1, renk: '#a08a74' }); y.kutu('duz', 3.55, 0.14, 3.55, { y: 11.26, renk: '#8a7663' });
    const s = 1.68, u = 1.14, k = u * Math.tan(22.5 * D), Y0 = 11.4, Y1 = 13.1, yz = []; // kareden sekizgene pahlı geçiş (küp)
    for (let i = 0; i < 4; i++) { const R = (p, h) => { const c2 = Math.cos(i * 90 * D), q = Math.sin(i * 90 * D); return [p[0] * c2 + p[1] * q, h, -p[0] * q + p[1] * c2]; }; yz.push([R([-s, s], Y0), R([s, s], Y0), R([k, u], Y1), R([-k, u], Y1)], [R([s, s], Y0), R([u, k], Y1), R([k, u], Y1)]); }
    y.yuzler(TAS, yz, { renk: '#ecdfd2' }); y.ince(() => { for (const i of [0, 1, 3]) y.it(0, 0, 0, i * 90 * D, () => y.kutu('cini', 0.42, 0.42, 0.06, { y: 11.75, z: 1.55, renk: '#2f9aa6' })); });
    y.donel('duz', [[1.1, 13.05], [1.26, 13.15], [1.26, 13.32], [1.1, 13.42]], 16, { renk: '#a08a74' });
    y.donel('tugla', [[1.07, 13.4], [1.0, 24.0]], 18, { renk: '#c9b49c' }); y.donel('duz', [[1.0, 23.92], [1.13, 24.0], [1.13, 24.12], [1.0, 24.2]], 16, { renk: '#a7937c' });
    y.donel('cini', [[1.03, 24.18], [1.03, 24.6]], 18, { renk: '#3fa9b8' });
    sar('mukarnas', 1.04, 1.66, 24.6, 26.4, 16, 2); y.donel('duz', [[1.64, 26.36], [1.76, 26.42], [1.76, 26.52]], 16, { renk: '#cbb9a2' }); sar('rail', 1.7, 1.72, 26.5, 27.45, 16, 4); y.donel('duz', [[1.74, 27.44], [1.74, 27.5], [1.56, 27.5], [1.56, 26.55], [0.9, 26.55]], 16, { renk: '#cbb9a2' });
    y.donel('tugla', [[0.96, 26.5], [0.94, 30.3]], 18, { renk: '#d2c0a9' }); y.ince(() => { y.kutu('duz', 0.62, 1.75, 0.1, { y: 26.6, z: 0.94, renk: '#4a3529' }); for (const w of [45, 135, 225, 315]) y.it(0, 0, 0, w * D, () => { const g = new THREE.ConeGeometry(0.22, 0.36, 7, 1, true); g.rotateX(-Math.PI / 2); y.ekle('metal', g, { y: 28.2, z: 1.14, renk: '#6f7478' }); }); }); // hoparlörler
    y.donel(KRS, [[1.12, 30.26], [1.08, 30.36], [0.98, 30.5], [0.05, 34.4]], 14, { renk: '#6d7672' }); alem(0, 34.35, 0, 1.4, BAKIR, 7);
    y.engel(0, 0, 3.6, 3.6, 13.5); y.engel(0, 0, 3.4, 3.4, 35.5); y.lamba(0, 28.0, 0, '#ffb45c', 4); y.lamba(0, 35.8, 0, '#ff3020', 2);
  });

  // ================= DÜKKÂN TERASI VE SUNDURMALAR (kuzey ve batı) =================
  const TK = 3.72, tKB = [-24.3, -20.5], tGB = [-24.9, 0.2], sG = [-22.3, 0.2], sG2 = [-22.5, 6.6];
  y.prizma('mermer', [KB, tKB, tGB, [-18.8, 0.25]], 0, TK, { renk: '#93857a' }); y.prizma('mermer', [[-18.8, 0.2], sG, sG2, [-19.0, 6.6]], 0, TK - 0.01, { renk: '#93857a' });
  for (let i = 0; i < 14; i++) y.kutu('mermer', 2.6, TK - (i + 1) * 0.262, 0.36, { x: -20.9, z: 6.75 + i * 0.33, renk: '#a9a296' });
  const oN = ara(KB, KD, M0 - 0.15), oN2 = ara(KB, KD, M1 + 0.15), disa = (p, m) => [p[0] + 0.0926 * m, p[1] - 0.9957 * m], kKose = [-25.95, -22.55]; // kuzeye dik yön
  const sund = (p, q, P, Q) => { const f = (v, h) => [v[0], h, v[1]]; y.yuzler(KRS, [[f(P, 2.62), f(Q, 2.62), f(q, 3.66), f(p, 3.66)], [f(P, 2.44), f(Q, 2.44), f(Q, 2.62), f(P, 2.62)]], { renk: '#b4b8b9' }); y.yuzler('duz', [[f(p, 3.45), f(q, 3.45), f(Q, 2.46), f(P, 2.46)]], { renk: '#5d5148' }); };
  sund(oN, tKB, disa(oN, 1.95), kKose); sund(tKB, tGB, kKose, [-26.55, 0.2]); sund(KD, oN2, disa(KD, 1.95), disa(oN2, 1.95));
  const dizi = (P, Q) => cephe(P, Q, L => { const k = Math.round(L / 4.15); for (let i = 0; i < k; i++) lev('dukkan', -L / 2 + (i + 0.5) * L / k, 0.04, 0.06, 0, { en: L / k, boy: 2.95 }); });
  dizi(ara(KB, KD, M0), KB); dizi(KB, tKB); dizi(KD, ara(KB, KD, M1)); dizi(tKB, tGB);
  y.ince(() => { for (const [P, Q] of [[KB, tKB], [tKB, tGB], [tGB, sG], [sG, sG2]]) cephe(P, Q, L => { const k = Math.max(1, Math.round(L / 2.1)); for (let i = 0; i < k; i++) lev('demir', -L / 2 + (i + 0.5) * L / k, TK, -0.14, 0, { en: L / k }); }); });

  // ================= ŞADIRVAN: 8 mermer sütun, 16 kenarlı saçak, çan biçimi kurşun örtü =================
  y.it(-32.2, 0, -17.0, 0, () => {
    y.govde('mermer', 4.75, 4.7, 0.16, 16, { renk: '#8f8a82' }); y.govde('mermer', 4.3, 4.25, 0.16, 16, { y: 0.16, renk: '#99938a' });
    y.ince(() => { for (let i = 0; i < 16; i++) y.it(0, 0, 0, (i * 22.5 + 11.25) * D, () => y.govde('mermer', 0.2, 0.17, 0.42, 7, { y: 0.32, z: 3.2, renk: '#a59d90' })); }); // abdest tabureleri
    for (let i = 0; i < 8; i++) y.it(0, 0, 0, (i * 45 + 22.5) * D, () => { y.kutu('mermer', 0.56, 0.3, 0.56, { y: 0.32, z: 3.6, renk: '#a5a298' }); y.donel('mermer', [[0.25, 0.62], [0.19, 0.78], [0.18, 2.72], [0.22, 2.76], [0.3, 3.0]], 8, { z: 3.6, renk: '#a3a5a4' }); y.kutu('mermer', 0.6, 0.14, 0.6, { y: 2.98, z: 3.6, renk: '#aaa79f' }); });
    for (let i = 0; i < 8; i++) y.it(0, 0, 0, i * 45 * D, () => { lev('sadKemer', 0, 3.08, 3.6 * Math.cos(22.5 * D), 0, { en: 2.76, boy: 0.95 }); lev('havuz', 0, 0.32, 2.62, 0, { en: 2.18, boy: 1.3, renk: '#b3ab9e' }); y.ince(() => lev('sebeke', 0, 1.62, 2.55, 0, { en: 2.12, boy: 0.72 })); });
    y.govde('mermer', 2.8, 2.8, 0.1, 8, { y: 1.56, aci0: 22.5 * D, renk: '#cfcabf' }); y.donel('altin', [[0.5, 1.6], [0.3, 1.75], [0.12, 1.9], [0.3, 2.05], [0.08, 2.3], [0.03, 2.7]], 8, { renk: '#b9924a' });
    y.donel('duz', [[3.3, 3.98], [4.44, 3.76], [4.52, 3.76], [4.52, 4.04]], 16, { duz: true, renk: '#9c4a30' });
    y.donel(KRS, [[4.58, 4.02], [4.5, 4.1], [4.05, 4.3], [3.6, 4.62], [3.1, 5.12], [2.6, 5.68], [2.0, 6.3], [1.45, 6.75], [1.02, 7.02], [1.02, 7.3]], 32, { renk: '#9da0a1' }); y.donel(KRS, [[1.24, 7.26], [1.2, 7.34], [0.86, 7.48], [0.5, 7.76], [0.24, 8.05], [0.1, 8.25]], 16, { renk: '#9a9d9e' }); alem(0, 8.15, 0, 1.0, '#d8ab45', 7);
    y.engel(0, 0, 8.6, 8.6, 8.4); y.lamba(0, 3.0, 0, '#ffd9a0', 3);
  });

  // çarpışma ve gece ışıkları
  y.engel(0, 1.0, 37.6, 38.0, 12.0, 2 * D); y.engel(0.3, 1.3, 20, 21, 15.2); y.engel(0.37, 1.36, 8, 8, 18.4); y.engel(-21.7, -10, 6.6, 21, 4.8);
  for (let i = 0; i < 9; i += 2) { const t = (kol(i) + kol(i + 1)) / 2 / LK, p = karis(karis(KB, KD, t), karis(R1, R2, t), 0.5); y.lamba(p[0], 7.4, p[1], '#ffc878', 2.5); }
  for (const [x, z] of [[-22, 14], [21.5, 14], [21.5, 4], [-10, 23], [10, 22.5]]) y.lamba(x, 0.6, z, '#ff9d3c', 2.5);
  return y.bitir();
}
