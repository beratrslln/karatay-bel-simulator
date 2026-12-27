// Aziziye Camii, Konya (1874, geç Osmanlı barok/ampir) + doğusundaki şadırvan.
// Taban: OSM w264414101 (22,7 x 26,7 m; birebir), şadırvan w1525691180.
// Yükseklikler kaynaklı değil: taban genişliği bilinen kuzey cephe hava fotoğrafından (visitkaratay.com) oranla hesaplandı.
// Sayılar fotoğraftan: 1 kubbe, sekizgen kasnakta 8 pencere + 8 külahlı ayak, 4 köşe kulesi, 3 kubbeli revak (6 sütun, 5 kemer), 2 minare (köşk şerefeli).
import { Yapici, ozelMalzeme, THREE } from '../ortak.js';

export const OSM = ['w264414101', 'w1525691180'];

const D = Math.PI / 180;
const KURSUN = '#a4a6a6', KURSUN2 = '#8b8e8f', BAKIR = '#c47a4c', MERMER = '#e0d9c9';
const TASR = '#f1e9d8', KASNAK = '#c9b08c', KOYU = '#b3a68f', SOVE = '#cfc4ae';

// ---------- yardımcılar ----------
/** Kemer noktaları, sağ üzengiden sola. w: yarı en, h: yükselti (h<w: basık, h>w: hafif sivri) */
function kemer(w, h, n = 8, k = 0) {
  const p = [];
  if (h <= w * 1.001) { for (let i = 0; i <= 2 * n; i++) { const a = i / (2 * n) * Math.PI; p.push([(w + k) * Math.cos(a), (h + k) * Math.sin(a)]); } return p; }
  const c = (h * h - w * w) / (2 * w), r = w + c + k, a = Math.acos(c / r);
  for (let i = 0; i <= n; i++) { const t = i / n * a; p.push([-c + r * Math.cos(t), r * Math.sin(t)]); }
  for (let i = n - 1; i >= 0; i--) p.push([-p[i][0], p[i][1]]);
  return p;
}
/** Küre parçası kesiti: R saçak yarıçapı, h yükselti */
function kesit(R, h, k = 8) {
  const q = (R * R + h * h) / (2 * h), a = Math.acos((q - h) / q), p = [];
  for (let i = 0; i <= k; i++) { const t = a * (1 - i / k); p.push([q * Math.sin(t), q * Math.cos(t) - (q - h)]); }
  return p;
}
/** Ayaklı kemer yolu: açıklık yarı eni w, ayak boyu a, kemer yükseltisi h; tabanı y0 */
function gozYolu(x, y0, w, a, h, n = 8, k = 0) { const p = [[x + w + k, y0]]; for (const [u, v] of kemer(w, h, n, k)) p.push([x + u, y0 + a + v]); p.push([x - w - k, y0]); return p; }
const yolYap = (T, p) => { const s = new T(); p.forEach(([a, b], i) => i ? s.lineTo(a, b) : s.moveTo(a, b)); s.closePath(); return s; };
const cik = (s, der) => { const g = new THREE.ExtrudeGeometry(s, { depth: der, bevelEnabled: false }); g.translate(0, 0, -der); return g; };

// ---------- cephe atlası ----------
const H = {
  pencere: [0, 0, 250, 660, 3.0, 7.9], yanKapi: [254, 0, 280, 700, 3.4, 8.4], tacKapi: [538, 0, 420, 680, 5.2, 8.4],
  kasnak: [0, 664, 120, 190, 1.2, 1.9], sebeke: [124, 704, 128, 100, 1.2, 0.95], akantus: [256, 704, 256, 110, 3.2, 1.35], akantus2: [516, 704, 256, 80, 3.2, 1.0],
  dilimKemer: [776, 684, 128, 128, 1.2, 1.2], kulePano: [908, 684, 110, 200, 1.4, 2.6], cesme: [0, 858, 200, 110, 2.8, 1.5], kitabe: [204, 818, 160, 100, 1.6, 1.0], nis: [370, 818, 100, 190, 1.2, 2.3], demirKapi: [474, 818, 110, 200, 1.1, 2.0]
};
const CAM = '#0e1c38', AHSAP = '#653024', DEMIR = '#2a2826';
function cizAtlas(g, W, HH, r) {
  g.clearRect(0, 0, W, HH);
  const hucre = (ad, fn) => { const [x, y, w, h, en, boy] = H[ad]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x + w / 2, y + h); g.scale(w / en, -h / boy); fn(en, boy); g.restore(); };
  const dik = (renk, x, y, w, h) => { g.fillStyle = renk; g.fillRect(x, y, w, h); };
  const goz = (renk, w, a, h, x = 0, y0 = 0) => { g.beginPath(); gozYolu(x, y0, w, a, h, 12).forEach(([p, q], i) => i ? g.lineTo(p, q) : g.moveTo(p, q)); g.closePath(); if (renk) { g.fillStyle = renk; g.fill(); } };
  const cizgi = (renk, kal, ...p) => { g.strokeStyle = renk; g.lineWidth = kal; g.beginPath(); p.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.stroke(); };
  const daire = (renk, x, y, q, kal = 0) => { g.beginPath(); g.arc(x, y, q, 0, 7); if (kal) { g.strokeStyle = renk; g.lineWidth = kal; g.stroke(); } else { g.fillStyle = renk; g.fill(); } };

  hucre('pencere', () => { // yüksek kemerli pencere: üstte ışınlı ahşap doğrama, altta demir şebeke
    g.save(); goz(null, 1.5, 6.4, 1.5); g.clip(); dik(CAM, -1.5, 0, 3, 7.9);
    for (const x of [-1.42, -0.5, 0.5, 1.42]) dik(AHSAP, x - 0.09, 0, 0.18, 6.4); for (const x of [-0.96, 0, 0.96]) dik('#74392b', x - 0.035, 2.9, 0.07, 3.5);
    for (let i = 0; i < 7; i++) dik(i % 2 ? '#74392b' : AHSAP, -1.5, 2.9 + i * 0.58, 3, i % 2 ? 0.07 : 0.15); dik(AHSAP, -1.5, 6.3, 3, 0.22);
    for (let i = 1; i < 6; i++) { const a = i / 6 * Math.PI; cizgi(AHSAP, 0.1, [0, 6.4], [Math.cos(a) * 1.5, 6.4 + Math.sin(a) * 1.5]); } daire(AHSAP, 0, 6.4, 0.5, 0.12); daire(AHSAP, 0, 6.4, 1.42, 0.16);
    dik('rgba(20,20,22,.45)', -1.5, 0, 3, 2.9); dik(DEMIR, -1.5, 2.8, 3, 0.1); dik(DEMIR, -1.5, 0.05, 3, 0.1);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) { daire('#4a4845', -1.25 + i * 0.5, 0.42 + j * 0.53, 0.21, 0.055); daire('#4a4845', -1.25 + i * 0.5, 0.42 + j * 0.53, 0.07); } for (let i = 0; i < 7; i++) dik(DEMIR, -1.5 + i * 0.5 - 0.03, 0, 0.06, 2.9);
    dik('rgba(0,0,0,.35)', -1.5, 0, 0.3, 7.9); g.restore(); });
  hucre('yanKapi', () => { // kör kemer içinde beyzî madalyon, altta kemerli kapı
    goz('#b9ac96', 1.7, 6.7, 1.7); goz('#a99c86', 1.42, 6.68, 1.42); goz('#8f8371', 1.2, 6.62, 1.2);
    dik('#d9cfbb', -0.45, 7.3, 0.9, 0.5); daire('#d9cfbb', 0, 6.55, 0.36); daire('#efe8d8', 0, 6.55, 0.25); dik('#d9cfbb', -0.14, 5.95, 0.28, 0.35);
    goz('#cbbfa8', 1.35, 4.55, 1.35); goz('#b0a38c', 1.12, 4.5, 1.12); g.save(); goz(null, 0.98, 4.45, 0.98); g.clip(); dik('#4e2417', -1, 0, 2, 5.6); g.fillStyle = '#653022'; for (const x of [-0.92, 0.06]) for (const [a, b] of [[0.15, 1.0], [1.35, 1.35], [2.9, 1.2]]) g.fillRect(x, a, 0.86, b); dik('#3a170f', -0.03, 0, 0.06, 4.3); dik('#6e3323', -1, 4.25, 2, 0.16); dik(CAM, -0.85, 4.45, 1.7, 0.9); for (let i = 1; i < 5; i++) cizgi('#6e3323', 0.08, [0, 4.4], [Math.cos(i / 5 * Math.PI), 4.4 + Math.sin(i / 5 * Math.PI)]); g.restore(); });
  hucre('tacKapi', () => { // sarı-yaldızlı kabartmalı taç kapı
    dik('#b49a68', -2.6, 0, 5.2, 8.4); goz('#c4a869', 2.35, 6.0, 2.2); goz('#a78b56', 2.0, 5.95, 1.95);
    for (const s of [-1, 1]) { dik('#d3b978', s * 1.85 - 0.17, 0, 0.34, 6.1); dik('#e0c98d', s * 1.85 - 0.1, 0.6, 0.1, 5.2); dik('#e6cf93', s * 1.85 - 0.26, 5.9, 0.52, 0.3); dik('#c9ae72', s * 1.85 - 0.26, 0, 0.52, 0.6); for (let i = 0; i < 5; i++) daire('#8f7443', s * 1.85, 1.3 + i, 0.09); }
    dik('#8a6f3e', -1.15, 6.15, 2.3, 1.45); for (let i = 0; i < 120; i++) { const x = (r() - 0.5) * 2.1, y0 = 6.25 + r() * 1.25; daire(r() < 0.6 ? '#e8c65e' : '#b8903a', x, y0, 0.05 + r() * 0.06); } daire('#f0d274', 0, 6.4, 0.3, 0.08); daire('#e8c65e', 0, 6.4, 0.12);
    goz('#d8bf82', 1.32, 4.1, 1.32); goz('#9c804b', 1.12, 4.05, 1.12); g.save(); goz(null, 0.98, 4.0, 0.98); g.clip(); dik('#4e2015', -1, 0, 2, 5); g.fillStyle = '#6c2f1e'; for (const x of [-0.92, 0.06]) for (const [a, b] of [[0.15, 0.7], [1.0, 1.3], [2.45, 0.8]]) g.fillRect(x, a, 0.86, b); g.fillStyle = '#d9b14e'; for (const x of [-0.49, 0.49]) for (const y0 of [0.5, 1.65, 2.85, 3.62]) { g.beginPath(); g.ellipse(x, y0, 0.24, 0.1, 0, 0, 7); g.fill(); } dik('#7f3a26', -1, 3.35, 2, 0.12); dik('#7f3a26', -1, 3.9, 2, 0.14); daire('#d9b14e', -0.42, 4.35, 0.17); daire('#d9b14e', 0.42, 4.35, 0.17); dik('#2a0f09', -0.03, 0, 0.06, 3.3); g.restore(); });
  hucre('kasnak', () => { goz('#cdb78f', 0.6, 1.3, 0.6); goz('#b7a17b', 0.5, 1.28, 0.5); g.save(); goz(null, 0.4, 1.25, 0.4); g.clip(); dik(CAM, -0.5, 0, 1, 2); dik(AHSAP, -0.4, 0, 0.09, 1.9); dik(AHSAP, 0.31, 0, 0.09, 1.9); dik(AHSAP, -0.035, 0, 0.07, 1.9); for (let i = 0; i < 5; i++) dik(AHSAP, -0.4, i * 0.42, 0.8, 0.06); dik('rgba(0,0,0,.3)', -0.4, 0, 0.12, 1.9); g.restore(); });
  hucre('sebeke', () => { dik('#dedbd3', -0.6, 0, 1.2, 0.95); dik('#565552', -0.42, 0.14, 0.84, 0.67); daire('#dedbd3', 0, 0.475, 0.3, 0.08); cizgi('#dedbd3', 0.08, [-0.42, 0.14], [0.42, 0.81]); cizgi('#dedbd3', 0.08, [0.42, 0.14], [-0.42, 0.81]); daire('#dedbd3', 0, 0.475, 0.1); dik('#eceae4', -0.6, 0.85, 1.2, 0.1); });
  hucre('akantus', () => { dik('#4f4639', -1.6, 0, 3.2, 1.35); for (let i = 0; i < 9; i++) { const x = -1.6 + i * 0.4; g.fillStyle = '#b0a38b'; g.beginPath(); g.ellipse(x, 0.72, 0.17, 0.58, 0, 0, 7); g.fill(); cizgi('#564b3c', 0.03, [x, 0.12], [x, 1.2]); daire('#c9bda5', x, 1.14, 0.13); daire('#5a5042', x, 1.14, 0.05); g.fillStyle = '#958871'; g.beginPath(); g.ellipse(x + 0.2, 0.42, 0.1, 0.36, 0, 0, 7); g.fill(); } dik('#a5987f', -1.6, 1.24, 3.2, 0.11); dik('rgba(30,24,16,.4)', -1.6, 0, 3.2, 0.1); });
  hucre('akantus2', () => { dik('#4a4236', -1.6, 0, 3.2, 1.0); for (let i = 0; i < 13; i++) { const x = -1.6 + i * 0.2667; g.fillStyle = '#8c806b'; g.beginPath(); g.ellipse(x, 0.46, 0.1, 0.42, 0, 0, 7); g.fill(); cizgi('#574c3d', 0.025, [x, 0.08], [x, 0.84]); } dik('#a5987f', -1.6, 0.88, 3.2, 0.12); });
  hucre('dilimKemer', () => { // şerefenin dilimli (yedi yaylı) kemeri
    g.beginPath(); g.rect(-0.6, 0, 1.2, 1.2); g.fillStyle = '#b8a27c'; g.fill(); cizgi('#8f7b58', 0.04, [-0.6, 0.98], [0.6, 0.98]); cizgi('#8f7b58', 0.03, [-0.48, 0.1], [-0.46, 0.5], [0, 0.92], [0.46, 0.5], [0.48, 0.1]);
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(-0.44, -0.01); g.lineTo(-0.44, 0.2); g.lineTo(0, 0.62); g.lineTo(0.44, 0.2); g.lineTo(0.44, -0.01); g.fill(); for (const [x, y0, q] of [[-0.34, 0.22, 0.12], [0.34, 0.22, 0.12], [-0.22, 0.42, 0.12], [0.22, 0.42, 0.12], [0, 0.6, 0.14]]) { g.beginPath(); g.arc(x, y0, q, 0, 7); g.fill(); } g.globalCompositeOperation = 'source-over'; });
  hucre('kulePano', () => { dik('#cdb48b', -0.7, 0, 1.4, 2.6); goz('#a8926b', 0.52, 1.75, 0.52, 0, 0.1); goz('#c9ab7f', 0.42, 1.72, 0.42, 0, 0.12); dik('#dcc8a2', -0.62, 1.78, 0.24, 0.1); dik('#dcc8a2', 0.38, 1.78, 0.24, 0.1); });
  hucre('cesme', () => { dik('#dad7cf', -1.4, 0, 2.8, 1.5); dik('#c2beb4', -1.3, 0.1, 2.6, 1.15); for (let i = 0; i < 4; i++) { const x = -0.98 + i * 0.65; dik('#dedbd3', x - 0.27, 0.18, 0.54, 1.0); daire('#b08a3e', x, 0.86, 0.06); dik('#b08a3e', x - 0.02, 0.76, 0.04, 0.1); } });
  hucre('kitabe', () => { dik('#c99a3c', -0.8, 0, 1.6, 1.0); dik('#7a5418', -0.72, 0.08, 1.44, 0.84); g.fillStyle = '#e4c069'; for (let j = 0; j < 4; j++) g.fillRect(-0.6, 0.2 + j * 0.18, 1.2 - r() * 0.3, 0.07); });
  hucre('nis', () => { goz('#c8b896', 0.58, 1.6, 0.58); goz('#8e836f', 0.42, 1.55, 0.42); goz('#7a705e', 0.34, 1.4, 0.34); });
  hucre('demirKapi', () => { dik('#3b3a37', -0.55, 0, 1.1, 2.0); g.fillStyle = '#55534e'; g.fillRect(-0.46, 0.1, 0.42, 1.8); g.fillRect(0.04, 0.1, 0.42, 1.8); });
}
function cizTas(g, w, h, r) { // krem-gri yamalı kesme taş (Gödene/Sille karışımı)
  const n = 16, sh = h / n, R = [[232, 224, 206], [222, 214, 198], [240, 232, 214], [226, 208, 172], [206, 198, 184], [214, 190, 150]];
  for (let i = 0; i < n; i++) for (let x = -r() * w / 7; x < w;) {
    const b = w * (0.075 + r() * 0.08), t = r(), k = R[t < 0.34 ? 0 : t < 0.58 ? 1 : t < 0.76 ? 2 : t < 0.87 ? 3 : t < 0.95 ? 4 : 5], v = 0.96 + r() * 0.06;
    g.fillStyle = `rgb(${k.map(a => Math.min(255, a * v) | 0)})`; g.fillRect(x, i * sh, b + 1, sh); g.fillStyle = 'rgba(86,74,56,.26)'; g.fillRect(x, i * sh, 1.3, sh); x += b;
  }
  for (let i = 0; i < n; i++) { g.fillStyle = 'rgba(86,74,56,.3)'; g.fillRect(0, i * sh, w, 1.3); }
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() < 0.6 ? `rgba(90,72,48,${r() * 0.12})` : `rgba(255,252,240,${r() * 0.16})`; const b = 1 + r() * 4; g.fillRect(r() * w, r() * h, b * 1.8, b); }
}
/** Kaburgalı kurşun kaplama (üç camide ortak doku) */
function cizKursun(g, w, h, r) {
  const n = 6, b = w / n;
  for (let i = 0; i < n; i++) for (let y0 = -r() * h / 3; y0 < h;) { const v = 222 + r() * 18, bo = h / 3 * (0.8 + r() * 0.5); g.fillStyle = `rgb(${v},${v + 1},${v + 3})`; g.fillRect(i * b, y0, b, bo); g.fillStyle = 'rgba(40,44,50,.16)'; g.fillRect(i * b, y0, b, 2); y0 += bo; }
  for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? `rgba(60,66,74,${r() * 0.1})` : `rgba(255,255,255,${r() * 0.12})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 6 + r() * 46); }
  for (let i = 0; i < n; i++) { g.fillStyle = 'rgba(34,38,44,.62)'; g.fillRect(i * b + 5, 0, 5, h); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(i * b, 0, 5, h); }
}

export function kur() {
  const y = new Yapici(17);
  const TAS = ozelMalzeme('aziziye_tas', 512, 512, cizTas, { olcek: 6.4, puruz: 0.9, aydinlatma: 0.58 });
  const ATL = ozelMalzeme('aziziye_atlas', 1024, 1024, cizAtlas, { puruz: 0.8, aydinlatma: 0.55, saydam: true });
  ATL.defines.CAM_ISIK = 'clamp((sampledDiffuseColor.b-max(sampledDiffuseColor.r,sampledDiffuseColor.g*1.2))*34.0,0.0,1.1)'; // yalnızca lacivert cam noktaları yanar
  const KRS = ozelMalzeme('cami_kursun', 512, 512, cizKursun, { olcek: 4, puruz: 0.68, metal: 0.08, aydinlatma: 0.24 });
  const lev = (ad, x, yy, z, don = 0, o = {}) => {
    const [px, py, pw, ph, en, boy] = H[ad], gn = o.en || en, bo = o.boy || boy, g = new THREE.PlaneGeometry(gn, bo), u = g.attributes.uv;
    for (let i = 0; i < 4; i++) u.setXY(i, (px + 0.8 + u.getX(i) * (pw - 1.6)) / 1024, 1 - (py + 0.8 + (1 - u.getY(i)) * (ph - 1.6)) / 1024);
    g.translate(0, bo / 2, 0); y.ekle(ATL, g, { x, y: yy, z, don, renk: o.renk });
  };
  /** Atlas hücresini kesik koniye sarar */
  const sar = (ad, R0, R1, y0, y1, n, tekrar, o = {}) => {
    const [px, py, pw, ph] = H[ad], p = [], u = [], ix = [];
    for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, b = (i + 1) / n * 2 * Math.PI, t0 = (i * tekrar / n) % 1, t1 = t0 + tekrar / n, k = p.length / 3;
      for (const [c, t, R, yy, v] of [[a, t0, R0, y0, 1], [b, t1, R0, y0, 1], [b, t1, R1, y1, 0], [a, t0, R1, y1, 0]]) { p.push(Math.sin(c) * R, yy, Math.cos(c) * R); u.push((px + 1 + t * (pw - 2)) / 1024, 1 - (py + 1 + v * (ph - 2)) / 1024); } ix.push(k, k + 1, k + 2, k, k + 2, k + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); y.ekle(ATL, g, o);
  };
  /** Bakır alem: üst üste küreler ve hilal */
  const alem = (x, yy, z, h, n = 8) => y[h < 1.5 ? 'ince' : 'it'](...(h < 1.5 ? [() => alemCiz(x, yy, z, h, n)] : [0, 0, 0, 0, () => alemCiz(x, yy, z, h, n)]));
  const alemCiz = (x, yy, z, h, n) => y.it(x, yy, z, 0, () => { y.donel('altin', [[0.12, 0], [0.1, 0.05], [0.045, 0.1], [0.04, 0.16], [0.09, 0.2], [0.115, 0.265], [0.09, 0.33], [0.04, 0.37], [0.03, 0.43], [0.06, 0.46], [0.072, 0.505], [0.06, 0.55], [0.025, 0.58], [0.02, 0.64], [0.042, 0.67], [0.042, 0.71], [0.015, 0.75], [0.015, 0.82]].map(([r, t]) => [r * h, t * h]), n, { renk: BAKIR }); const t = new THREE.TorusGeometry(h * 0.075, h * 0.018, 4, 10, Math.PI * 1.55); t.rotateZ(Math.PI / 2 + Math.PI * 0.225); t.translate(0, h * 0.9, 0); y.ekle('altin', t, { renk: BAKIR }); });
  /** Son eklenen parçanın köşe renklerini koyulaştırır (yiv dibi gölgesi) */
  const golgele = (mal, fn, f) => { const al = () => y.kap[y.hedef].get(mal), b = al() ? al().c.length : 0; fn(); const c = al().c; for (let i = b; i < c.length; i++) c[i] *= f((i - b) / 3 | 0); };
  /** Karma başlıklı yuvarlak sütun: y0 kaide altı, y1 başlık üstü */
  const sutun = (x, z, y0, y1, r, renk, mal, n = 12, kaide = 0) => y.it(x, 0, z, 0, () => {
    if (kaide) y.kutu(mal, r * 2.9, kaide, r * 2.9, { y: y0, renk }); const a = y0 + kaide, b = r * 2.2;
    y.donel(mal, [[r * 1.36, a], [r * 1.36, a + r * 0.3], [r * 1.12, a + r * 0.55], [r, a + r * 0.8], [r * 0.9, y1 - b], [r * 1.05, y1 - b + 0.04], [r * 0.95, y1 - b * 0.9], [r * 1.12, y1 - b * 0.5], [r * 1.42, y1 - r * 0.32]], n, { renk });
    y.kutu(mal, r * 3.0, r * 0.34, r * 3.0, { y: y1 - r * 0.34, renk });
  });

  // yerel eksen: x doğu, z güney (kıble); revak ve minareler kuzeyde (-z)
  y.it(-0.21, 0, -0.12, 22.1 * D, () => {
    const gz = 2.35, aU = 10.62, aV = 10.28, S0 = 11.78, S1 = 12.38; // gövde ortası, duvar yarı enleri, saçak altı-üstü
    // ================= GÖVDE: gömme pencereli dört duvar =================
    y.kutu(TAS, (aU - 0.9) * 2, S1 - 0.1, (aV - 0.9) * 2, { z: gz, renk: '#8f8674' });
    const duvar = (en, delik) => { const s = yolYap(THREE.Shape, [[-en, 0], [en, 0], [en, S0 + 0.1], [-en, S0 + 0.1]]); for (const d of delik) s.holes.push(yolYap(THREE.Path, d)); return cik(s, 0.92); };
    const pen = x => gozYolu(x, 1.0, 1.5, 6.35, 1.5, 7); // 3 m en, 1,0 - 8,85 m
    const cerceve = (x, y0, w, a, h, z = 0.12, renk = SOVE) => { const s = yolYap(THREE.Shape, gozYolu(x, y0, w, a, h, 7, 0.3)); s.holes.push(yolYap(THREE.Path, gozYolu(x, y0 + 0.001, w, a, h, 7))); const g = cik(s, 0.14); y.ekle('duz', g, { z, renk }); };
    const yuzler = [[0, aU, gz + aV, 'guney'], [90, aV, aU, 'yan'], [180, aU, aV - gz, 'kuzey'], [270, aV, aU, 'yan']];
    for (const [aci, en, uzak, ad] of yuzler) y.it(0, 0, aci % 180 ? gz : 0, aci * D, () => {
      const px = 6.75, z = uzak;
      y.it(0, 0, z, 0, () => {
        const dl = [pen(-px), pen(px)]; if (ad === 'yan') dl.push(gozYolu(0, 0.45, 1.62, 6.75, 1.62, 7));
        y.ekle(TAS, duvar(en, dl), { renk: ad === 'kuzey' ? '#dccba6' : TASR }); if (ad === 'kuzey') y.kutu(TAS, en * 2 + 0.1, 1.5, 0.2, { y: 10.3, z: -0.04, renk: '#a59a88' });
        for (const s of [-px, px]) { lev('pencere', s, 0.98, -0.72); y.ince(() => cerceve(s, 1.0, 1.5, 6.35, 1.5)); y.kutu('duz', 3.7, 0.26, 0.5, { x: s, y: 0.78, z: 0.05, renk: SOVE }); }
        if (ad === 'yan') { lev('yanKapi', 0, 0.45, -0.62, 0, { en: 3.3, boy: 8.45 }); y.ince(() => cerceve(0, 0.45, 1.62, 6.75, 1.62, 0.16));
          for (const [q, h] of [[2.3, 0.15], [1.9, 0.3], [1.5, 0.45]]) y.govde('mermer', q, q, h, 16, { z: 0, renk: '#bdb6a8', aci0: -Math.PI / 2, aci: Math.PI, duz: false }); }
        y.kutu(TAS, en * 2 + 0.3, 0.75, 0.24, { z: 0.06, renk: '#d8cfbc' });
        if (ad === 'kuzey') return;
        // gömme yuvarlak sütunlar ve üstlerindeki saçak çıkmaları
        for (const x of [-en + 0.78, -3.74, 3.74, en - 0.78]) sutun(x, 0.2, 0, S0, 0.46, '#e9e0cd', TAS, 12, 1.75);
        y.kutu('duz', en * 2 + 0.24, 0.16, 0.14, { y: 10.95, z: 0.05, renk: SOVE });
      });
      // kat kat saçak silmesi
      for (const [a, b, c, renk] of [[S0, 0.26, 0.16, KOYU], [S0 + 0.26, 0.16, 0.36, SOVE], [S0 + 0.42, 0.18, 0.6, KOYU]]) { y.kutu('duz', en * 2 + c * 2, b, 1.2 + c, { y: a, z: z - 0.6 + c / 2, renk });
        for (const x of ad === 'kuzey' ? [-9.4, -3.74, 3.74, 9.4] : [-en + 0.78, -3.74, 3.74, en - 0.78]) y.kutu('duz', 1.45 + c, b, 0.9, { x, y: a, z: z + c + 0.02, renk }); }
    });
    // güney: mihrap çıkıntısı
    y.it(0, 0, gz + aV, 0, () => { const yarim = { aci0: -Math.PI / 2, aci: Math.PI, duz: false }; y.govde(TAS, 1.75, 1.75, 0.8, 16, { ...yarim, renk: '#d8cfbc' }); y.govde(TAS, 1.55, 1.55, 6.1, 16, { ...yarim, y: 0.8, renk: TASR }); y.donel('duz', [[1.55, 6.55], [1.72, 6.7], [1.78, 6.95]], 16, { ...yarim, renk: SOVE }); y.donel(KRS, [[1.9, 6.92], [1.86, 7.02], [1.1, 7.6], [0.1, 8.05]], 16, { aci0: -Math.PI / 2, aci: Math.PI, renk: KURSUN }); });
    // gövde örtüsü
    y.kutu(KRS, aU * 2 + 1.35, 0.12, aV * 2 + 1.35, { y: S1, z: gz, renk: KURSUN2 });
    y.kirmaCati(KRS, aU * 2 + 1.3, aV * 2 + 1.3, 2.3, { y: S1 + 0.11, z: gz, renk: KURSUN });

    // ================= SEKİZGEN KASNAK, KUBBE =================
    y.it(0, 0, gz, 0, () => {
      const R = 9.95, Rk = R / Math.cos(22.5 * D), K0 = 12.3, K1 = 15.65;
      y.govde('duz', Rk, Rk, K1 - K0, 8, { y: K0, aci0: 22.5 * D, renk: KASNAK }); y.govde(KRS, Rk + 0.14, Rk + 0.12, 0.3, 8, { y: 12.62, aci0: 22.5 * D, renk: KURSUN2 });
      y.govde('duz', Rk + 0.12, Rk + 0.3, 0.24, 8, { y: K1 - 0.24, aci0: 22.5 * D, renk: SOVE });
      for (let k = 0; k < 8; k++) {
        y.it(0, 0, 0, k * 45 * D, () => { lev('kasnak', 0, 13.05, R + 0.12, 0, { en: 1.5, boy: 2.3 }); y.ince(() => { for (const s of [-1, 1]) { y.kutu(TAS, 1.35, 2.75, 0.1, { x: s * 2.75, y: 12.7, z: R + 0.02, renk: '#dcc49c' }); y.kutu(TAS, 0.6, 1.9, 0.1, { x: s * 1.0, y: 13.1, z: R + 0.02, renk: '#dcc49c' }); } }); });
        y.it(0, 0, 0, (k * 45 + 22.5) * D, () => y.it(0, 0, Rk - 0.02, 0, () => { // külahlı ayak
          y.kutu(TAS, 1.35, 3.95, 1.3, { y: 12.25, renk: '#e3cea6' }); y.kutu(KRS, 1.5, 0.3, 1.45, { y: 12.55, renk: KURSUN2 }); y.kutu(KRS, 1.62, 0.1, 1.56, { y: 15.62, renk: KURSUN2 });
          y.govde(TAS, 0.62, 0.62, 0.45, 8, { y: 16.1, aci0: 22.5 * D, renk: '#d9c7a2' });
          y.donel(KRS, [[0.86, 16.5], [0.82, 16.6], [0.62, 16.78], [0.5, 17.05], [0.38, 17.2], [0.24, 17.6], [0.1, 18.0]], 8, { duz: true, aci0: 22.5 * D, renk: KURSUN2 }); alem(0, 17.95, 0, 0.9, 6);
        }));
      }
      // sekizgen saçaktan yuvarlak kubbeye açılan etek
      const n = 64, yz = []; const sek = a => { const b = ((a + 22.5) % 45 + 45) % 45 - 22.5; return (R + 0.42) / Math.cos(b * D); };
      for (let i = 0; i < n; i++) { const a = i / n * 360, b = (i + 1) / n * 360, N = (t, r, h) => [Math.sin(t * D) * r, h, Math.cos(t * D) * r], m = t => (sek(t) + 8.75 * 1.6) / 2.6;
        yz.push([N(a, sek(a), K1 + 0.05), N(b, sek(b), K1 + 0.05), N(b, m(b), K1 + 0.3), N(a, m(a), K1 + 0.3)], [N(a, m(a), K1 + 0.3), N(b, m(b), K1 + 0.3), N(b, 8.62, K1 + 0.72), N(a, 8.62, K1 + 0.72)]); }
      y.yuzler(KRS, yz, { renk: KURSUN }); y.govde(KRS, sek(22.5), sek(22.5), 0.12, 8, { y: K1 - 0.06, aci0: 22.5 * D, renk: KURSUN2 });
      y.donel(KRS, kesit(8.64, 5.35, 13), 64, { y: K1 + 0.66, renk: KURSUN });
      y.donel('altin', [[0.5, 21.55], [0.42, 21.8], [0.2, 22.1], [0.12, 22.3]], 12, { renk: BAKIR }); alem(0, 22.2, 0, 2.6, 10);
      // köşe kuleleri: dört yüzü kemerli panolu, köşeleri pahlı
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) y.it(sx * 9.25, S1, sz * 9.0, 0, () => {
        y.kutu(TAS, 2.5, 0.55, 2.5, { y: 0.1, renk: '#dcc9a6' }); const a = 1.05, p = 0.32;
        y.prizma(TAS, [[-a + p, a], [a - p, a], [a, a - p], [a, -a + p], [a - p, -a], [-a + p, -a], [-a, -a + p], [-a, a - p]], 0.6, 3.55, { renk: '#e6d3ad' });
        y.prizma('duz', [[-a + p - 0.05, a + 0.14], [a - p + 0.05, a + 0.14], [a + 0.14, a - p + 0.05], [a + 0.14, -a + p - 0.05], [a - p + 0.05, -a - 0.14], [-a + p - 0.05, -a - 0.14], [-a - 0.14, -a + p - 0.05], [-a - 0.14, a - p + 0.05]], 3.42, 3.66, { renk: '#c9b78f' });
        for (let k = 0; k < 4; k++) y.it(0, 0, 0, k * 90 * D, () => lev('kulePano', 0, 0.75, a + 0.05, 0, { en: 1.42, boy: 2.62 }));
        y.donel(KRS, [[1.42, 3.62], [1.4, 3.76], [1.12, 3.98], [0.86, 4.4], [0.66, 4.62], [0.42, 5.1], [0.12, 5.75]], 8, { duz: true, aci0: 22.5 * D, renk: KURSUN2 }); alem(0, 5.7, 0, 1.05, 6);
        y.ince(() => { for (let k = 0; k < 4; k++) y.it(0, 0, 0, (k * 90 + 45) * D, () => { for (const s of [-0.17, 0.17]) y.donel(TAS, [[0.14, 0.62], [0.1, 0.8], [0.09, 2.45], [0.16, 2.62]], 6, { x: s, z: 1.24, renk: '#d9c7a2' }); }); });
      });
    });

    // ================= REVAK: 6 sütun, 5 kemer, 3 kubbe =================
    const RZ = -13.35, UZ = 7.5, RA = gz - aV; // ön yüz, üzengi, arka duvar
    y.kutu('mermer', 18.0, 0.8, RA - RZ + 0.1, { z: (RZ + RA) / 2, renk: '#b7ad9a' });
    y.it(0, 0, RZ, Math.PI, () => { for (const [q, h] of [[2.5, 0.27], [2.05, 0.54], [1.6, 0.8]]) y.govde('mermer', q, q, h, 20, { renk: '#aaa496', aci0: -Math.PI / 2, aci: Math.PI, duz: false }); });
    { // ön duvar: ortası omuzlu yükselir
      const goz = [[-6.8, 1.68, 1.62], [-3.7, 0.84, 0.78], [0, 2.3, 2.12], [3.7, 0.84, 0.78], [6.8, 1.68, 1.62]], p = [[-9.05, UZ]];
      for (const [x, w, h] of goz) for (const [a, b] of kemer(w, h, w > 1 ? 8 : 5).reverse()) p.push([x + a, UZ + b]);
      p.push([9.05, UZ], [9.05, 9.95], [4.3, 9.95]); for (let i = 1; i <= 4; i++) p.push([4.3 - i * 0.22 - (i > 2 ? 0.1 : 0), 9.95 + 0.52 * Math.sin(i / 4 * Math.PI / 2)]); for (let i = 4; i >= 1; i--) p.push([-4.3 + i * 0.22 + (i > 2 ? 0.1 : 0), 9.95 + 0.52 * Math.sin(i / 4 * Math.PI / 2)]); p.push([-4.3, 9.95], [-9.05, 9.95]);
      const g = cik(yolYap(THREE.Shape, p), 0.72); y.ekle(TAS, g, { z: RZ + 0.82, renk: '#b9af9d' });
      y.it(0, UZ, RZ + 0.1, Math.PI, () => { for (const [x, w, h] of goz) { const n = w > 1 ? 8 : 5, ic = kemer(w, h, n), ds = kemer(w, h, n, 0.3), s = yolYap(THREE.Shape, [...ds, ...ic.slice().reverse()]); y.ekle('duz', cik(s, 0.14), { x: -x, z: 0.12, renk: '#c2b69c' }); } });
      for (const s of [-1, 1]) y.it(s * 9.05, 0, (RZ + RA) / 2, s * 90 * D, () => { // yan kemer
        const L = (RA - RZ) / 2, q = [[-L, UZ], ...kemer(1.6, 1.55, 7).reverse().map(([a, b]) => [a, UZ + b]), [L, UZ], [L, 9.95], [-L, 9.95]]; y.ekle(TAS, cik(yolYap(THREE.Shape, q), 0.7), { renk: '#b9af9d' }); });
      for (const [x0, x1, yy] of [[-9.3, -4.1, 9.92], [4.1, 9.3, 9.92], [-3.45, 3.45, 10.44]]) { const e = x1 - x0, o = (x0 + x1) / 2; y.kutu('duz', e, 0.16, RA - RZ + 0.2, { x: o, y: yy, z: (RZ + RA) / 2 - 0.06, renk: SOVE }); y.kutu('duz', e + (yy > 10 ? 0 : 0.1), 0.14, RA - RZ + 0.36, { x: o, y: yy + 0.16, z: (RZ + RA) / 2 - 0.14, renk: KOYU }); y.kutu(KRS, e + 0.12, 0.1, RA - RZ + 0.4, { x: o, y: yy + 0.3, z: (RZ + RA) / 2 - 0.14, renk: KURSUN2 }); }
      for (const s of [-1, 1]) y.yuzler(KRS, [s > 0 ? [[3.4, 10.82, RZ - 0.3], [4.2, 10.3, RZ - 0.3], [4.2, 10.3, RA], [3.4, 10.82, RA]] : [[-4.2, 10.3, RZ - 0.3], [-3.4, 10.82, RZ - 0.3], [-3.4, 10.82, RA], [-4.2, 10.3, RA]]].map(f => f.slice().reverse()), { renk: KURSUN2 });
      for (const [x, r, h, b] of [[-6.6, 1.85, 1.2, 10.3], [0, 2.25, 1.4, 10.84], [6.6, 1.85, 1.2, 10.3]]) y.it(x, b, (RZ + RA) / 2 - 0.05, 0, () => { y.donel(KRS, [[r + 0.5, 0], [r + 0.1, 0.14], [r, 0.26], ...kesit(r, h, 6).slice(1).map(([a, c]) => [a, c + 0.26])], 24, { renk: KURSUN }); alem(0, h + 0.22, 0, 0.95, 6); });
      y.kutu('duz', 17.4, 0.08, RA - RZ - 0.9, { y: 9.8, z: (RZ + RA) / 2 + 0.3, renk: '#b7a98d' });
    }
    for (const s of [-1, 1]) for (const x of [2.6, 4.8, 8.78]) sutun(s * x, RZ + 0.47, 0.8, UZ, 0.29, MERMER, 'mermer', 12, 0.22);
    for (const s of [-1, 1]) y.kutu(TAS, 0.7, UZ - 0.8, 0.6, { x: s * 8.75, y: 0.8, z: RA - 0.25, renk: '#c9bfac' });
    y.it(0, 0, RA - 0.02, Math.PI, () => { lev('tacKapi', 0, 0.8, 0.1); y.ince(() => { for (const x of [-3.72, 3.72]) lev('nis', x, 1.2, 0.08, 0, { en: 1.2, boy: 2.5 }); y.kutu('duz', 5.5, 0.3, 0.3, { y: 9.2, z: 0.1, renk: '#c9ae72' }); }); });
    y.ince(() => { y.kutu('metal', 17.6, 0.1, 0.1, { y: UZ + 0.02, z: RZ + 0.47, renk: '#e4e2dc' }); for (const s of [-1, 1]) for (const x of [2.6, 4.8]) y.kutu('metal', 0.08, 0.08, RA - RZ - 0.5, { x: s * x, y: UZ + 0.02, z: (RZ + RA) / 2 + 0.2, renk: '#e4e2dc' }); });

    // ================= MİNARELER: yivli gövde, köşk biçimi sütunlu ve örtülü şerefe =================
    for (const s of [-1, 1]) y.it(s * 10.0, 0, RZ + 1.75, 0, () => {
      y.kutu(TAS, 3.5, 0.75, 3.5, { renk: '#cfc6b3' }); y.kutu(TAS, 3.2, 3.7, 3.2, { y: 0.75, renk: '#dcd3c0' }); y.kutu('duz', 3.4, 0.18, 3.4, { y: 4.3, renk: SOVE }); y.kutu('duz', 3.55, 0.14, 3.55, { y: 4.48, renk: '#d9d0bd' });
      y.govde(TAS, 1.62, 1.5, 0.45, 8, { y: 4.6, aci0: 22.5 * D, renk: '#ded5c1' }); y.donel(TAS, [[1.42, 5.0], [1.56, 5.15], [1.56, 5.3], [1.4, 5.45], [1.22, 5.65], [1.14, 5.95], [1.2, 6.05], [1.24, 6.18], [1.2, 6.3], [1.08, 6.38]], 24, { renk: '#ded5c1' });
      golgele(TAS, () => y.dilimli(TAS, [[1.08, 6.35], [1.05, 13], [1.02, 20.25]], 16, 0.13, { tip: 'icbukey', alt: 4, renk: TASR }), i => [1.02, 0.8, 0.62, 0.8][i % 65 % 4]);
      y.donel('duz', [[1.0, 20.15], [1.18, 20.26], [1.2, 20.4], [1.12, 20.5], [1.04, 20.52]], 20, { renk: SOVE }); y.donel(TAS, [[1.04, 20.5], [1.04, 21.22]], 20, { renk: '#e6ddca' });
      y.ince(() => { for (let k = 0; k < 8; k++) y.it(0, 0, 0, k * 45 * D, () => { const g = new THREE.OctahedronGeometry(0.12); g.scale(1, 1, 0.6); y.ekle('duz', g, { y: 20.86, z: 1.05, renk: '#7d725f' }); }); });
      sar('akantus2', 1.06, 1.2, 21.2, 22.0, 24, 2); y.donel('duz', [[1.2, 21.98], [1.3, 22.04], [1.3, 22.14], [1.16, 22.18]], 24, { renk: '#a89b83' });
      sar('akantus', 1.18, 1.68, 22.15, 23.25, 16, 2); y.govde('duz', 1.7, 1.78, 0.14, 8, { y: 23.22, aci0: 22.5 * D, renk: '#cfc6b5' });
      // köşk: 8 mermer dikme arası şebekeli korkuluk, 8 ince sütun, dilimli kemerler, iki kademeli kurşun külah
      const Rk = 1.62, Rf = Rk * Math.cos(22.5 * D), en = 2 * Rk * Math.sin(22.5 * D);
      y.donel(TAS, [[0.88, 23.3], [0.86, 27.4]], 16, { renk: '#e2d8c3' });
      for (let k = 0; k < 8; k++) { y.it(0, 0, 0, k * 45 * D, () => { lev('sebeke', 0, 23.34, Rf, 0, { en: en + 0.02, boy: 0.95 }); lev('dilimKemer', 0, 26.28, Rf - 0.02, 0, { en: en + 0.02, boy: 1.2 }); });
        y.it(0, 0, 0, (k * 45 + 22.5) * D, () => { y.kutu('mermer', 0.24, 1.0, 0.24, { y: 23.34, z: Rk, renk: MERMER }); y.donel('mermer', [[0.13, 24.32], [0.095, 24.45], [0.085, 26.0], [0.1, 26.05], [0.09, 26.1], [0.17, 26.32]], 7, { z: Rk - 0.04, renk: MERMER }); y.ince(() => y.kutu(TAS, 0.2, 1.16, 0.16, { y: 26.3, z: Rk - 0.06, renk: '#cdb78f' })); }); }
      y.govde('duz', Rk + 0.06, Rk + 0.2, 0.16, 8, { y: 27.42, aci0: 22.5 * D, renk: '#8f8169' });
      y.donel(KRS, [[1.95, 27.54], [1.93, 27.62], [1.5, 27.84], [1.24, 28.2], [1.12, 28.58], [0.98, 28.64], [0.9, 28.92], [0.66, 29.2], [0.3, 29.38], [0.1, 29.42]], 8, { duz: true, aci0: 22.5 * D, renk: KURSUN2 }); y.govde('duz', 1.86, 1.86, 0.04, 8, { y: 27.5, aci0: 22.5 * D, renk: '#5e574b' });
      alem(0, 29.36, 0, 2.0, 8);
      // kaide önünde mermer abdest çeşmesi, revakla arasında alçak duvar ve küçük kapı
      y.kutu('mermer', 2.8, 1.35, 1.1, { x: s * 0.9, z: -2.0, renk: '#d5d2ca' }); y.kutu('mermer', 1.1, 1.35, 2.7, { x: s * 2.0, z: -0.4, renk: '#d5d2ca' });
      y.ince(() => { y.it(s * 0.9, 0, -2.6, Math.PI, () => lev('cesme', 0, 0, 0, 0, { boy: 1.35 })); y.it(s * 2.6, 0, -0.4, s * 90 * D, () => lev('cesme', 0, 0, 0, 0, { en: 2.7, boy: 1.35 })); if (s < 0) y.it(0, 0, -1.64, Math.PI, () => lev('kitabe', 0, 2.2, 0.03, 0, { en: 1.3, boy: 1.0 })); });
      y.kutu(TAS, 0.5, 3.0, RA - RZ - 3.2, { x: s * 1.0, z: 1.6 + (RA - RZ - 3.2) / 2, renk: '#cfc6b3' }); y.ince(() => y.it(s * 1.27, 0, 2.6, s * 90 * D, () => lev('demirKapi', 0, 0.1, 0.02)));
      y.engel(0, 0, 3.4, 3.4, 31); y.lamba(0, 25.6, 0, '#ffb45c', 4); y.lamba(0, 31.4, 0, '#ff3020', 2);
    });

    // çarpışma ve gece ışıkları
    y.engel(0, gz, 22.7, 22, 12.6); y.engel(0, gz, 20.6, 20.6, 16.6); y.engel(0, gz, 15, 15, 21.5); y.engel(0, RZ + 2.4, 18.2, 5, 12);
    for (const x of [-6.8, 0, 6.8]) y.lamba(x, 6.6, RZ + 2.4, '#ffb45c', 2.5);
    for (const [x, z] of [[-13, gz - 6], [-13, gz + 6], [13, gz - 6], [13, gz + 6], [-6, 15.6], [6, 15.6]]) y.lamba(x, 0.6, z, '#ff9d3c', 2.5);
  });

  // ================= ŞADIRVAN (doğudaki meydan) =================
  y.it(44.8, 0, 3.4, 0, () => {
    y.govde('mermer', 3.5, 3.4, 0.16, 16, { renk: '#b9b3a6' }); y.govde('mermer', 1.35, 1.35, 1.15, 12, { y: 0.16, renk: MERMER });
    y.donel(KRS, [[3.66, 3.0], [3.64, 3.14], [3.3, 3.32], [2.95, 3.75], [2.3, 4.45], [1.4, 4.98], [0.55, 5.25], [0.4, 5.55], [0.1, 6.0]], 24, { renk: '#7d8180' }); alem(0, 5.95, 0, 0.8, 6);
    y.govde('duz', 3.45, 3.58, 0.28, 24, { y: 2.78, renk: '#6a5038', acik: true });
    for (let k = 0; k < 8; k++) y.it(0, 0, 0, k * 45 * D, () => y.donel('metal', [[0.16, 0.16], [0.09, 0.5], [0.08, 2.4], [0.2, 2.8]], 6, { z: 3.1, renk: '#4a4038' }));
    y.engel(0, 0, 7, 7, 6); y.lamba(0, 2.6, 0, '#ffd9a0', 2.5);
  });
  return y.bitir();
}
