// Sultan Selim (Selimiye) Camii, Konya + batısındaki Yusuf Ağa Yazma Eser Kütüphanesi + kuzey meydandaki şadırvan.
// Taban: OSM w128082058 / w1028480479 / w1028480488 (birebir). Ana kubbe iç çapı ~12 m (KÜRE Ansiklopedi).
// Yükseklikler ve öteki ölçüler kaynaklı değil: taban genişliği bilinen üç fotoğraftan (güney cephe, GD hava, tepeden) kamera çözümüyle hesaplandı.
import { Yapici, ozelMalzeme, THREE } from '../ortak.js';

export const OSM = ['w128082058', 'w1272156871', 'w1028480479', 'w1028480488'];

const D = Math.PI / 180;
const KURSUN = '#a4a6a6', KURSUN2 = '#8b8e8f', KIZIL = '#8f6252', KREM = '#d9cbb0', MERMER = '#e6e3dc';

// ---------- yardımcılar ----------
/** İki merkezli (hafif sivri) kemer noktaları, sağ üzengiden sola. w: yarı en, h: yükselti, k: dışa kaydırma */
function kemer(w, h, n = 8, k = 0) {
  const p = [];
  if (h < w) { for (let i = 0; i <= 2 * n; i++) { const a = i / (2 * n) * Math.PI; p.push([(w + k) * Math.cos(a), (h + k) * Math.sin(a)]); } return p; }
  const c = (h * h - w * w) / (2 * w), r = w + c + k, a = Math.acos(c / r);
  for (let i = 0; i <= n; i++) { const t = i / n * a; p.push([-c + r * Math.cos(t), r * Math.sin(t)]); }
  for (let i = n - 1; i >= 0; i--) p.push([-p[i][0], p[i][1]]);
  return p;
}
/** Küre parçası (basık kubbe) kesiti: saçak yarıçapı R, yükselti h */
function kesit(R, h, k = 8) {
  const q = (R * R + h * h) / (2 * h), a = Math.acos((q - h) / q), p = [];
  for (let i = 0; i <= k; i++) { const t = a * (1 - i / k); p.push([q * Math.sin(t), q * Math.cos(t) - (q - h)]); }
  return p;
}
/** Kemer gözleri alttan oyulmuş duvar: üzengi y0'da, üstü y1'de; ortası z=0 */
function kemerliDuvar(y, mal, x0, x1, y0, y1, kalin, gozler, o = {}) {
  const s = new THREE.Shape(); s.moveTo(x0, y0);
  for (const g of gozler) for (const [a, b] of kemer(g.w, g.h, o.n || 7).reverse()) s.lineTo(g.x + a, y0 + b);
  s.lineTo(x1, y0); s.lineTo(x1, y1); s.lineTo(x0, y1); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: kalin, bevelEnabled: false }); g.translate(0, 0, -kalin / 2);
  y.ekle(mal, g, o);
}
/** İki renkli kemer taşları; +z'ye bakar */
function kemerTaslari(y, mal, w, h, en, n, r1, r2, o = {}) {
  const ic = kemer(w, h, n), dis = kemer(w, h, n, en), A = [], B = [];
  for (let i = 0; i < ic.length - 1; i++) (i % 2 ? B : A).push([[...ic[i], 0], [...dis[i], 0], [...dis[i + 1], 0], [...ic[i + 1], 0]]);
  y.yuzler(mal, A, { ...o, renk: r1 }); y.yuzler(mal, B, { ...o, renk: r2 });
}

// ---------- cephe atlası (1024 x 1024). Hücre: [x, y, en, boy] piksel + metre ölçüsü ----------
const H = {
  alt: [0, 0, 288, 499, 3.0, 5.2], ust: [290, 0, 200, 360, 2.0, 3.6], yuvarlak: [290, 364, 200, 200, 2.0, 2.0],
  kAlt: [494, 0, 228, 400, 2.4, 4.2], kUst: [494, 404, 180, 280, 1.8, 2.8], kasnak: [0, 504, 130, 220, 1.3, 2.2],
  kapi: [724, 0, 300, 430, 4.6, 6.6], mukarnas: [724, 434, 200, 185, 2.6, 2.4], korkuluk: [0, 728, 256, 86, 3.0, 1.0],
  cini: [0, 818, 256, 100, 2.4, 0.95], ahsapKapi: [134, 504, 150, 220, 1.9, 2.8], demir: [260, 728, 220, 110, 2.0, 1.0],
  nis: [494, 690, 140, 240, 1.4, 2.4], yanKapi: [640, 690, 200, 330, 2.7, 4.4]
};
const CAM = '#0e1c38', DEMIR = '#46301f';
function cizAtlas(g, W, HH, r) {
  g.clearRect(0, 0, W, HH);
  const hucre = (ad, fn) => { const [x, y, w, h, en, boy] = H[ad]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x + w / 2, y + h); g.scale(w / en, -h / boy); fn(en, boy); g.restore(); };
  const dikd = (renk, x, y, w, h) => { g.fillStyle = renk; g.fillRect(x, y, w, h); };
  const kem = (w, h, x = 0, y0 = 0, ayak = 0) => { g.beginPath(); g.moveTo(x + w, y0 - ayak); for (const [a, b] of kemer(w, h, 10)) g.lineTo(x + a, y0 + b); g.lineTo(x - w, y0 - ayak); g.closePath(); };
  const tas = (w, h, en, n, x, y0, r1, r2) => { const i = kemer(w, h, n), d = kemer(w, h, n, en); for (let k = 0; k < i.length - 1; k++) { g.fillStyle = k % 2 ? r2 : r1; g.beginPath(); g.moveTo(x + i[k][0], y0 + i[k][1]); g.lineTo(x + d[k][0], y0 + d[k][1]); g.lineTo(x + d[k + 1][0], y0 + d[k + 1][1]); g.lineTo(x + i[k + 1][0], y0 + i[k + 1][1]); g.closePath(); g.fill(); } };
  const petek = (x0, x1, y0, y1, s, rr) => { dikd('#e9e6de', x0, y0, x1 - x0, y1 - y0); g.fillStyle = CAM; let j = 0; for (let yy = y0; yy < y1 + s; yy += s * 0.87, j++) for (let xx = x0 - (j % 2) * s / 2; xx < x1 + s; xx += s) { g.beginPath(); g.arc(xx, yy, rr, 0, 7); g.fill(); } };
  const izgara = (x0, x1, y0, y1, ax, ay, kal, renk) => { dikd(CAM, x0, y0, x1 - x0, y1 - y0); g.fillStyle = renk; const nx = Math.round((x1 - x0) / ax), ny = Math.round((y1 - y0) / ay); for (let i = 0; i <= nx; i++) g.fillRect(x0 + i * (x1 - x0) / nx - kal / 2, y0, kal, y1 - y0); for (let i = 0; i <= ny; i++) g.fillRect(x0, y0 + i * (y1 - y0) / ny - kal / 2, x1 - x0, kal); };
  const golge = (x0, x1, y1, d) => { dikd('rgba(0,0,0,.38)', x0, y1 - d, x1 - x0, d); dikd('rgba(0,0,0,.25)', x0, 0, d * 0.7, y1); };

  hucre('alt', () => { // alt sıra: mermer söveli dikdörtgen, üstünde kızıl-krem taşlı hafifletme kemeri
    dikd('#cfc0a3', -1.42, 0, 2.84, 3.5); kem(1.42, 1.62, 0, 3.4); g.fillStyle = '#cfc0a3'; g.fill();
    kem(0.86, 1.0, 0, 3.52); g.fillStyle = '#9b7a68'; g.fill();
    tas(0.9, 1.05, 0.48, 6, 0, 3.52, '#80594a', '#dccfb6');
    dikd('#e4dccb', -1.06, 0.12, 2.12, 3.2); dikd('#b5a78c', -0.86, 0.3, 1.72, 2.84);
    izgara(-0.78, 0.78, 0.38, 3.06, 0.31, 0.31, 0.07, DEMIR); g.save(); g.translate(0, 0.38); golge(-0.78, 0.78, 2.68, 0.14); g.restore(); });
  hucre('ust', () => { // üst sıra: alçı petekli kemerli pencere
    tas(0.66, 0.74, 0.27, 7, 0, 2.42, '#80594a', '#e0d4bc');
    g.save(); kem(0.66, 0.74, 0, 2.42, 2.3); g.clip(); dikd('#cbbd9f', -1, 0, 2, 3.6); g.restore();
    g.save(); kem(0.55, 0.63, 0, 2.42, 2.2); g.clip(); petek(-0.6, 0.6, 0.15, 3.2, 0.2, 0.072); g.restore(); });
  hucre('yuvarlak', () => { const n = 16; for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#e0d4bc' : '#80594a'; g.beginPath(); g.arc(0, 1, 0.97, i / n * 6.2832, (i + 1) / n * 6.2832); g.arc(0, 1, 0.66, (i + 1) / n * 6.2832, i / n * 6.2832, true); g.fill(); }
    g.save(); g.beginPath(); g.arc(0, 1, 0.66, 0, 7); g.clip(); petek(-0.7, 0.7, 0.3, 1.7, 0.2, 0.072); g.restore(); });
  hucre('kAlt', () => { // kütüphane alt pencere
    dikd('#ddd5c6', -0.92, 0, 1.84, 2.9); kem(0.98, 1.02, 0, 2.86); g.fillStyle = '#cdbfa6'; g.fill(); kem(0.62, 0.66, 0, 2.95); g.fillStyle = '#ad8c7d'; g.fill();
    tas(0.66, 0.7, 0.34, 6, 0, 2.95, '#8f7467', '#ddd0ba'); dikd('#b0a48f', -0.72, 0.2, 1.44, 2.5);
    izgara(-0.65, 0.65, 0.26, 2.64, 0.26, 0.3, 0.075, '#5a2c20'); g.save(); g.translate(0, 0.26); golge(-0.65, 0.65, 2.38, 0.12); g.restore(); });
  hucre('kUst', () => { tas(0.6, 0.64, 0.26, 6, 0, 1.84, '#8f7467', '#ddd0ba'); dikd('#d5c8b0', -0.68, 0, 1.36, 1.86);
    g.save(); kem(0.58, 0.62, 0, 1.84, 1.7); g.clip(); izgara(-0.6, 0.6, 0.12, 2.6, 0.24, 0.27, 0.07, '#5a2c20'); golge(-0.6, 0.6, 2.46, 0.12); g.restore(); });
  hucre('kasnak', () => { kem(0.52, 0.58, 0, 1.5, 1.42); g.fillStyle = '#6f7880'; g.fill(); g.save(); kem(0.44, 0.5, 0, 1.5, 1.34); g.clip(); petek(-0.5, 0.5, 0.1, 2.1, 0.2, 0.072); g.restore(); });
  hucre('kapi', () => { // taç kapı: mermer çerçeve, mukarnaslı niş, koyu perde
    dikd('#e2dccf', -2.3, 0, 4.6, 6.6); g.strokeStyle = '#b3a78f'; g.lineWidth = 0.06; g.strokeRect(-2.15, 0, 4.3, 6.42); g.strokeRect(-1.8, 0, 3.6, 6.1);
    kem(1.5, 1.9, 0, 3.9, 3.9); g.fillStyle = '#a99a80'; g.fill();
    for (let s = 0; s < 6; s++) { const yy = 3.75 + s * 0.31, w = 1.42 * Math.sqrt(Math.max(0, 1 - ((s + 0.4) / 6.2) ** 2)); for (let i = -Math.ceil(w / 0.24); i <= w / 0.24; i++) { const x = i * 0.24 + (s % 2) * 0.12; if (Math.abs(x) > w) continue; g.fillStyle = '#ddd2bd'; g.beginPath(); g.arc(x, yy, 0.12, 0, Math.PI); g.fill(); g.fillStyle = 'rgba(50,38,26,.6)'; g.beginPath(); g.arc(x, yy, 0.075, 0, Math.PI); g.fill(); } }
    dikd('#efeadf', -1.2, 0, 2.4, 3.5); tas(0.92, 0.42, 0.3, 5, 0, 2.6, '#80594a', '#e6dcc8'); dikd('#23352c', -0.9, 0, 1.8, 2.72); dikd('#2f463a', -0.86, 0, 0.8, 2.6); dikd('#c9a24a', -1.0, 3.22, 2.0, 0.2); });
  hucre('mukarnas', () => { // payanda içindeki mukarnaslı köşe nişi
    for (let s = 0; s < 7; s++) { const w = 1.22 * (1 - s / 7.4), yy = 0.05 + s * 0.31; dikd('#b9a98b', -w, yy, w * 2, 0.32); for (let x = -w + 0.13; x < w; x += 0.26) { g.fillStyle = 'rgba(58,44,30,.72)'; g.beginPath(); g.arc(x, yy + 0.04, 0.095, 0, Math.PI); g.fill(); } } });
  hucre('korkuluk', () => { dikd('#ece9e2', -1.5, 0, 3, 1); g.fillStyle = 'rgba(70,72,78,.85)'; for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) { g.beginPath(); g.arc(-1.375 + i * 0.25 + (j % 2) * 0.125, 0.27 + j * 0.2, 0.075, 0, 7); g.fill(); } dikd('#f4f2ec', -1.5, 0.88, 3, 0.12); dikd('#f4f2ec', -1.5, 0, 3, 0.12); });
  hucre('cini', () => { dikd('#cfc4ac', -1.2, 0, 2.4, 0.95); for (let i = 0; i < 8; i++) { const x = -1.05 + i * 0.3; kem(0.105, 0.12, x, 0.68, 0.56); g.fillStyle = '#158f9c'; g.fill(); } });
  hucre('ahsapKapi', () => { dikd('#5b3a26', -0.95, 0, 1.9, 2.8); g.fillStyle = '#734b31'; for (const s of [-0.88, 0.05]) for (let j = 0; j < 4; j++) g.fillRect(s, 0.12 + j * 0.67, 0.83, 0.56); });
  hucre('demir', () => { g.fillStyle = '#23262b'; g.fillRect(-1, 0.9, 2, 0.1); g.fillRect(-1, 0.05, 2, 0.08); for (let i = 0; i < 14; i++) g.fillRect(-0.98 + i * 0.147, 0, 0.055, 1); });
  hucre('nis', () => { kem(0.6, 0.8, 0, 1.4, 1.3); g.fillStyle = '#e2dac8'; g.fill(); kem(0.44, 0.62, 0, 1.4, 1.2); g.fillStyle = '#9d8d72'; g.fill(); kem(0.3, 0.42, 0, 1.36, 1.0); g.fillStyle = '#7d6c53'; g.fill(); });
  hucre('yanKapi', () => { dikd('#e2dccf', -1.35, 0, 2.7, 3.3); kem(1.3, 1.02, 0, 3.24); g.fillStyle = '#d6c8ad'; g.fill(); tas(0.9, 0.66, 0.34, 6, 0, 3.24, '#80594a', '#e0d4bc'); dikd('#4a2f20', -0.95, 0, 1.9, 2.9); g.fillStyle = '#67432c'; for (const s of [-0.88, 0.05]) for (let j = 0; j < 4; j++) g.fillRect(s, 0.12 + j * 0.69, 0.83, 0.58); });
}
function cizTas(g, w, h, r) { // yatay damarlı, krem-bej kesme taş (traverten görünüşü): blok farkı az, damar belirgin
  const n = 14, sh = h / n;
  for (let i = 0; i < n; i++) for (let x = -r() * w / 5; x < w;) {
    const b = w * (0.15 + r() * 0.15), t = r(), v = 0.96 + r() * 0.07, k = t < 0.72 ? [216, 203, 177] : t < 0.88 ? [221, 210, 188] : [207, 191, 162];
    g.fillStyle = `rgb(${k.map(a => Math.min(255, a * v) | 0)})`; g.fillRect(x, i * sh, b + 1, sh);
    for (let j = 0; j < 9; j++) { g.fillStyle = r() < 0.6 ? `rgba(134,104,70,${0.06 + r() * 0.16})` : `rgba(255,250,236,${0.05 + r() * 0.22})`; g.fillRect(x + r() * b * 0.3, i * sh + r() * sh, b * (0.5 + r() * 0.5), 0.8 + r() * 2.8); }
    g.fillStyle = 'rgba(92,74,50,.2)'; g.fillRect(x, i * sh, 1.2, sh); x += b;
  }
  for (let i = 0; i < n; i++) { g.fillStyle = 'rgba(92,74,50,.24)'; g.fillRect(0, i * sh, w, 1.3); }
}

/** Kaburgalı kurşun kaplama: dikey dikişler belirgin, levhalar hafif ton farklı (üç camide ortak doku) */
function cizKursun(g, w, h, r) {
  const n = 6, b = w / n;
  for (let i = 0; i < n; i++) for (let y0 = -r() * h / 3; y0 < h;) { const v = 222 + r() * 18, bo = h / 3 * (0.8 + r() * 0.5); g.fillStyle = `rgb(${v},${v + 1},${v + 3})`; g.fillRect(i * b, y0, b, bo); g.fillStyle = 'rgba(40,44,50,.16)'; g.fillRect(i * b, y0, b, 2); y0 += bo; }
  for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? `rgba(60,66,74,${r() * 0.1})` : `rgba(255,255,255,${r() * 0.12})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 6 + r() * 46); }
  for (let i = 0; i < n; i++) { g.fillStyle = 'rgba(34,38,44,.62)'; g.fillRect(i * b + 5, 0, 5, h); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(i * b, 0, 5, h); }
}

export function kur() {
  const y = new Yapici(11);
  const KRS = ozelMalzeme('cami_kursun', 512, 512, cizKursun, { olcek: 4, puruz: 0.68, metal: 0.08, aydinlatma: 0.24 });
  const TAS = ozelMalzeme('selimiye_tas', 512, 512, cizTas, { olcek: 6, puruz: 0.9, aydinlatma: 0.55 });
  const ATL = ozelMalzeme('selimiye_atlas', 1024, 1024, cizAtlas, { puruz: 0.8, aydinlatma: 0.6, saydam: true });
  // koyu lacivert boyanan cam noktaları gece içeriden yanar; taş, çini ve demir yanmaz
  ATL.defines.CAM_ISIK = 'clamp((sampledDiffuseColor.b-max(sampledDiffuseColor.r,sampledDiffuseColor.g*1.2))*34.0,0.0,1.1)';
  /** Atlastan bir hücreyi +z'ye bakan levha olarak koyar; y: alt kenar */
  const lev = (ad, x, yy, z, don = 0, o = {}) => {
    const [px, py, pw, ph, en, boy] = H[ad], gn = o.en || en, bo = o.boy || boy, g = new THREE.PlaneGeometry(gn, bo), u = g.attributes.uv;
    for (let i = 0; i < 4; i++) u.setXY(i, (px + 0.8 + u.getX(i) * (pw - 1.6)) / 1024, 1 - (py + 0.8 + (1 - u.getY(i)) * (ph - 1.6)) / 1024);
    g.translate(0, bo / 2, 0); y.ekle(ATL, g, { x, y: yy, z, don, renk: o.renk });
  };
  /** Atlas hücresini silindire sarar (korkuluk, çini kuşağı) */
  const sar = (ad, R, y0, y1, n, tekrar, o = {}) => {
    const [px, py, pw, ph] = H[ad]; const p = [], u = [], ix = [];
    for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, b = (i + 1) / n * 2 * Math.PI, t0 = (i * tekrar / n) % 1, t1 = t0 + tekrar / n, k = p.length / 3;
      for (const [c, t, yy, v] of [[a, t0, y0, 1], [b, t1, y0, 1], [b, t1, y1, 0], [a, t0, y1, 0]]) { p.push(Math.sin(c) * R, yy, Math.cos(c) * R); u.push((px + 1 + t * (pw - 2)) / 1024, 1 - (py + 1 + v * (ph - 2)) / 1024); } ix.push(k, k + 1, k + 2, k, k + 2, k + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); y.ekle(ATL, g, o);
  };
  const kapak = (R, h, n, k, o) => y.donel(KRS, kesit(R, h, k), n, { renk: KURSUN, ...o });
  /** İnce uzun alem: çubuk üzerinde küçülen küreler ve hilal */
  const alem = (x, yy, z, h) => y.it(x, yy, z, 0, () => { y.donel('altin', [[0.05, 0], [0.045, 0.12], [0.1, 0.2], [0.045, 0.28], [0.035, 0.36], [0.075, 0.43], [0.035, 0.5], [0.025, 0.58], [0.055, 0.63], [0.02, 0.69], [0.02, 0.8]].map(([r, t]) => [r * h * 0.85 + 0.015, t * h]), 8); const t = new THREE.TorusGeometry(h * 0.075, h * 0.018, 4, 12, Math.PI * 1.55); t.rotateZ(Math.PI / 2 + Math.PI * 0.225); t.translate(0, h * 0.88, 0); y.ekle('altin', t); });
  const beyazAlem = (x, yy, z, h) => y.ince(() => y.donel('mermer', [[0.16, 0], [0.09, h * 0.14], [0.19, h * 0.32], [0.08, h * 0.5], [0.12, h * 0.66], [0.03, h * 0.8], [0.01, h]], 8, { x, y: yy, z, renk: MERMER }));

  // ================= CAMİ =================
  // yerel eksen: x doğu cephesine, z kıbleye (güney); taban ortası OSM çiziminin ortası
  y.it(60.76, 0, 16.33, 9.75 * D, () => {
    const SK = 10.8, KP = 18.9, KZ = -4.1; // gövde saçağı, küp üstü, ana kubbe ekseni
    // --- ana gövde ---
    y.kutu(TAS, 33.8, SK, 26.8);
    y.kutu(TAS, 29.2, SK, 3.4, { z: -14.9 });
    y.kutu('mermer', 34.1, 0.45, 27.1, { renk: '#cfc3ab' });
    y.kutu('duz', 34.2, 0.22, 27.2, { y: SK - 0.3, renk: '#cdbf9f' });
    y.kutu(KRS, 34.5, 0.14, 27.5, { y: SK - 0.05, renk: KURSUN2 });
    for (const s of [-1, 1]) { // yan kubbelerin oturduğu ikinci kademe
      y.kutu(TAS, 7.9, 1.25, 25.2, { x: s * 11.95, y: SK, z: 0, renk: '#f0ebe0' });
      y.kutu(KRS, 8.2, 0.12, 25.5, { x: s * 11.95, y: SK + 1.25, z: 0, renk: KURSUN2 });
      for (const kz of [-8.5, 0.3, 9.1]) y.it(s * 12.0, SK + 1.35, kz, 0, () => {
        y.govde(KRS, 4.0, 3.75, 0.42, 8, { renk: KURSUN2, aci0: Math.PI / 8 });
        y.donel('duz', [[3.62, 0.4], [3.62, 0.58], [3.45, 0.62]], 24, { renk: '#cfc3a8' });
        kapak(3.46, 2.5, 26, 6, { y: 0.58 }); beyazAlem(0, 3.02, 0, 0.95);
      });
      // minare ile yan kubbe arasındaki beşik kurşun örtü
      y.it(s * 12.1, SK, -14.7, 0, () => { y.kutu(TAS, 4.6, 0.7, 3.2); const e = new THREE.Shape(); e.moveTo(1.75, 0); for (let i = 1; i <= 10; i++) e.lineTo(1.75 * Math.cos(i / 10 * Math.PI), 1.05 * Math.sin(i / 10 * Math.PI)); e.closePath(); const g = new THREE.ExtrudeGeometry(e, { depth: 4.8, bevelEnabled: false }); g.translate(0, 0, -2.4); g.rotateY(Math.PI / 2); y.ekle(KRS, g, { y: 0.7, renk: KURSUN }); });
    }
    // --- orta küp ---
    const kU = 9.45, kG = 6.3, kK = -17.0, kO = (kG + kK) / 2, kB = kG - kK;
    y.kutu(TAS, kU * 2 - 1.2, KP - SK + 1, kB, { y: SK - 1, z: kO });
    for (const s of [-1, 1]) y.it(s * (kU - 0.3), SK - 1, kO, s * 90 * D, () => { // doğu ve batı yüzü: tuğla kemerli derin alınlık
      const ek = s * (kO - KZ), dv = new THREE.Shape(); // ek: kemer ekseninin levha ortasına uzaklığı
      dv.moveTo(-kB / 2, 0); dv.lineTo(kB / 2, 0); dv.lineTo(kB / 2, KP - SK + 1); dv.lineTo(-kB / 2, KP - SK + 1); dv.closePath();
      const dl = new THREE.Path(); kemer(6.05, 6.1, 12).forEach(([a, b], i) => i ? dl.lineTo(ek + a, 0.9 + b) : dl.moveTo(ek + a, 0.9 + b)); dl.closePath(); dv.holes.push(dl);
      const g = new THREE.ExtrudeGeometry(dv, { depth: 0.6, bevelEnabled: false }); g.translate(0, 0, -0.3); y.ekle(TAS, g);
      kemerTaslari(y, 'tugla', 6.05, 6.1, 1.0, 14, '#a5745c', '#97644f', { x: ek, y: 0.9, z: 0.35 });
      lev('ust', ek - 1.75, 1.75, -0.26); lev('ust', ek + 1.75, 1.75, -0.26); lev('ust', ek - 4.1, 1.35, -0.26, 0, { boy: 2.7, en: 1.6 }); lev('ust', ek + 4.1, 1.35, -0.26, 0, { boy: 2.7, en: 1.6 });
      lev('yuvarlak', ek, 4.6, -0.26, 0, { en: 1.7, boy: 1.7 });
    });
    y.kutu('duz', kU * 2 + 0.25, 0.22, kB + 0.25, { y: KP - 0.26, z: kO, renk: '#cdbf9f' });
    y.kutu(KRS, kU * 2 + 0.6, 0.14, kB + 0.6, { y: KP - 0.04, z: kO, renk: KURSUN2 });
    y.kirmaCati(KRS, kU * 2 + 0.5, kB + 0.5, 1.7, { y: KP + 0.1, z: kO, renk: KURSUN });
    // kuzey yüzü: silik kemer izi, 3 kemerli + 2 yuvarlak pencere
    y.it(0, 0, kK - 0.06, Math.PI, () => {
      for (const x of [-2.95, 0, 2.95]) lev('ust', x, 13.05, 0.02, 0, { en: 2.0, boy: 3.7 });
      for (const x of [-1.48, 1.48]) lev('yuvarlak', x, 16.05, 0.03, 0, { en: 1.6, boy: 1.6 });
      y.ince(() => kemerTaslari(y, 'duz', 6.6, 6.7, 0.28, 12, '#c9bb9d', '#d3c6aa', { y: 11.4, z: 0.02 }));
    });
    // --- kasnak: 16 köşeli, 16 pencere, köşelerde ikişerden 8 uçan payanda ---
    y.it(0, KP, KZ, 0, () => {
      y.govde(KRS, 6.95, 6.6, 3.3, 16, { renk: '#8f9394', aci0: Math.PI / 16 });
      for (let i = 0; i < 16; i++) { const a = i * 22.5 * D;
        y.it(0, 0, 0, a, () => lev('kasnak', 0, 0.75, 6.66, 0, { en: 1.5, boy: 2.45 }));
        y.it(0, 0, 0, a + 11.25 * D, () => { y.kutu(KRS, 0.95, 3.3, 0.7, { z: 6.72, renk: '#9a9e9f' }); });
      }
      for (const kose of [45, 135, 225, 315]) for (const s of [-11.25, 11.25]) y.it(0, 0, 0, (kose + s) * D, () => {
        const p = new THREE.Shape(); p.moveTo(8.15, 0); p.lineTo(9.2, 0); p.lineTo(9.2, 2.85); p.lineTo(6.7, 3.32); p.lineTo(6.7, 1.75); // ayak + sırt
        for (let i = 0; i <= 6; i++) { const t = i / 6 * Math.PI / 2; p.lineTo(6.75 + 1.4 * Math.sin(t), 1.05 + 1.35 * Math.cos(t)); } p.closePath();
        const g = new THREE.ExtrudeGeometry(p, { depth: 1.1, bevelEnabled: false }); g.translate(0, 0, -0.55); g.rotateY(-Math.PI / 2); y.ekle(KRS, g, { renk: '#a0a4a5' });
      });
      y.donel(KRS, [[6.9, 3.18], [7.12, 3.3], [7.12, 3.42], [6.95, 3.5]], 48, { renk: '#b9bdba' });
      kapak(6.98, 4.15, 56, 11, { y: 3.44 });
      y.donel('altin', [[0.8, 7.5], [0.78, 7.72], [0.56, 8.05], [0.22, 8.25], [0.08, 8.35]], 16); alem(0, 8.2, 0, 2.3);
    });
    // --- kıble yarım kubbesi ---
    y.it(0, 0, kG, 0, () => {
      const yari = { aci0: -Math.PI / 2, aci: Math.PI };
      y.donel(KRS, [[6.75, 11.4], [6.75, 14.35], [6.95, 14.5], [6.95, 14.62], [6.72, 14.68]], 30, { ...yari, renk: '#9a9e9f' });
      kapak(6.72, 3.45, 30, 9, { ...yari, y: 14.64 });
    });
    // --- güney (kıble) duvarı: yüksek orta bölüm ve iç yanı pahlı iki payanda ---
    y.kutu(TAS, 13.6, 13.1, 2.1, { z: 12.35 });
    y.prizma(KRS, [[-9.4, 10.9], [9.4, 10.9], [9.4, 15.2], [6.6, 15.2], [4.65, 13.7], [-4.65, 13.7], [-6.6, 15.2], [-9.4, 15.2]], 13.1, 13.25, { renk: KURSUN2 });
    for (const s of [-1, 1]) {
      y.prizma(TAS, [[s * 4.75, 13.4], [s * 6.7, 14.9], [s * 9.1, 14.9], [s * 9.1, 11.1], [s * 4.75, 11.1]], 0, 13.1);
      y.it(s * 7.9, 13.23, 13.05, 0, () => y.kirmaCati(KRS, 3.0, 4.2, 0.75, { renk: KURSUN }));
      y.it(s * 5.7, 0, 14.15, s * -37.6 * D, () => lev('mukarnas', 0, 10.1, 0.06, 0, { en: 1.9, boy: 2.1 }));
    }
    y.besikCati(KRS, 12, 1.9, 0.5, { y: 13.23, z: 12.35, renk: KURSUN });
    for (const x of [-12.1, -4.0, 4.0, 12.1]) { const orta = Math.abs(x) < 5; lev('alt', orta ? x * 0.98 : x, 1.25, 13.46, 0, { en: orta ? 2.6 : 3, boy: 5.2 }); lev('ust', orta ? x * 0.98 : x, 6.85, 13.46); }
    lev('ust', 0, 7.55, 13.46, 0, { en: 2.05, boy: 3.6 }); lev('yuvarlak', 0, 11.0, 13.46, 0, { en: 1.9, boy: 1.9 });
    // --- doğu ve batı duvarları ---
    for (const s of [-1, 1]) y.it(s * 16.9, 0, 0, s * 90 * D, () => { // bu çerçevede x: doğuda kuzeye (-z), batıda güneye bakar
      const X = v => -s * v;
      if (s > 0) lev('alt', X(9.4), 1.25, 0.06); lev('ust', X(9.4), 6.85, 0.06); if (s > 0) lev('alt', X(0.6), 1.25, 0.06); lev('ust', X(0.6), 6.85, 0.06);
      // payanda
      y.kutu(TAS, 2.5, 11.0, 1.25, { x: X(4.8), z: 0.55 }); y.it(X(4.8), 11.0, 0.5, 0, () => { y.kutu(KRS, 2.8, 0.14, 1.6, { renk: KURSUN2 }); y.kirmaCati(KRS, 2.8, 1.6, 0.6, { y: 0.14, renk: KURSUN }); });
      // yan kapı ve ahşap sundurması
      lev('yanKapi', X(-7.8), 0.75, 0.06); lev('ust', X(-7.8), 6.85, 0.06);
      y.kutu('mermer', 4.8, 0.72, 2.0, { x: X(-7.8), z: 1.0, renk: '#cfc6b4' });
      y.yuzler(KRS, [[[-2.6, 5.0, 2.3], [2.6, 5.0, 2.3], [2.6, 5.75, 0], [-2.6, 5.75, 0]], [[2.6, 5.0, 2.3], [2.6, 5.0, 0], [2.6, 5.75, 0]], [[-2.6, 5.0, 0], [-2.6, 5.0, 2.3], [-2.6, 5.75, 0]]], { x: X(-7.8), renk: KURSUN2 });
      y.kutu('ahsap', 5.1, 0.22, 2.25, { x: X(-7.8), y: 4.8, z: 1.12, renk: '#4a3324' });
      y.ince(() => {
        for (const a of [-2.2, 2.2]) { y.kutu('ahsap', 0.16, 1.5, 0.16, { x: X(-7.8) + a, y: 3.3, z: 0.1, renk: '#4a3324' }); y.yuzler('ahsap', [[[a - 0.07, 3.35, 0.1], [a + 0.07, 3.35, 0.1], [a + 0.07, 4.8, 1.8], [a - 0.07, 4.8, 1.8]], [[a + 0.07, 3.2, 0.1], [a - 0.07, 3.2, 0.1], [a - 0.07, 4.65, 1.8], [a + 0.07, 4.65, 1.8]]], { x: X(-7.8), renk: '#4a3324' }); }
        for (let i = 0; i < 3; i++) y.kutu('mermer', 4.8, 0.54 - i * 0.18, 0.36, { x: X(-7.8), z: 2.18 + i * 0.36, renk: '#cfc6b4' });
      });
    });
    // su çörtenleri
    y.ince(() => { for (const [a, b, d] of [[7.9, 14.9, 0], [-7.9, 14.9, 0], [16.9, 4.8, 90], [-16.9, 4.8, -90]]) y.it(a, 12.0 - (d ? 2.2 : 0), b, d * D, () => y.kutu('mermer', 0.22, 0.24, d ? 2.1 : 1.0, { z: d ? 1.0 : 0.45, renk: '#cfc3a8' })); });

    // ================= SON CEMAAT REVAKI: 6 sütun, 7 kemer, 7 kubbe =================
    const RZ = -22.6, UZ = 6.75, RS = 10.3, sut = [2.82, 7.95, 13.05];
    y.kutu('mermer', 37.7, 1.0, 6.2, { z: RZ + 3.1, renk: '#d8cfbf' });
    y.ince(() => { for (let i = 0; i < 4; i++) y.kutu('mermer', 37.7, 0.8 - i * 0.2, 0.34, { z: RZ - 0.17 - i * 0.34, renk: i % 2 ? '#d5cbb9' : '#cbc0ab' }); });
    for (const s of [-1, 1]) { // kapalı yan duvarlar
      y.kutu(TAS, 1.5, RS, 6.4, { x: s * 18.1, z: RZ + 3.2 });
      y.it(s * 18.85, 0, 0, s * 90 * D, () => { lev('alt', -s * -19.6, 1.35, 0.06, 0, { en: 2.6, boy: 4.6 }); lev('ust', -s * -19.6, 6.4, 0.06, 0, { en: 1.7, boy: 3.0 }); });
    }
    const gozler = [[-15.33, 1.95, 2.2], [-10.5, 2.22, 2.36], [-5.385, 2.22, 2.36], [0, 2.46, 2.76], [5.385, 2.22, 2.36], [10.5, 2.22, 2.36], [15.33, 1.95, 2.2]].map(([x, w, h]) => ({ x, w, h }));
    y.it(0, 0, RZ + 0.5, 0, () => kemerliDuvar(y, TAS, -18.85, 18.85, UZ, RS, 0.9, gozler, { n: 8 }));
    y.it(0, UZ, RZ + 0.5, Math.PI, () => { for (const g of gozler) kemerTaslari(y, 'duz', g.w, g.h, 0.42, 13, '#a08170', '#e3d8c2', { x: -g.x, z: 0.49 }); });
    y.kutu(TAS, 6.3, 0.62, 1.0, { y: RS, z: RZ + 0.5 }); y.kutu(KRS, 6.7, 0.13, 6.2, { y: RS + 0.62, z: RZ + 2.95, renk: KURSUN2 }); y.kutu(TAS, 6.3, 0.62, 5.0, { y: RS, z: RZ + 3.4 });
    y.kutu('duz', 38.0, 0.2, 6.3, { y: RS - 0.24, z: RZ + 3.05, renk: '#cdbf9f' }); y.kutu(KRS, 38.3, 0.14, 6.6, { y: RS - 0.02, z: RZ + 3.05, renk: KURSUN2 });
    for (const x of [-15.5, -10.5, -5.3, 0, 5.3, 10.5, 15.5]) { const b = x ? 0 : 0.62, r = x ? 1.95 : 2.3, h = x ? 1.75 : 2.05; y.it(x, RS + 0.1 + b, RZ + 3.1, 0, () => { y.govde(KRS, 2.6, 2.45, 0.3, 8, { renk: KURSUN2, aci0: Math.PI / 8 }); y.donel(KRS, [[r + 0.42, 0.28], [r + 0.12, 0.42], [r, 0.62], [r * 0.93, 0.62 + h * 0.24], [r * 0.79, 0.62 + h * 0.47], [r * 0.58, 0.62 + h * 0.7], [r * 0.32, 0.62 + h * 0.88], [0.1, 0.62 + h]], 22, { renk: KURSUN }); beyazAlem(0, 0.6 + h, 0, 0.75); }); }
    // sütunlar: gri-beyaz mermer gövde, koyu bilezikler, mukarnaslı başlık
    for (const s of [-1, 1]) for (const x of sut) y.it(s * x, 1.0, RZ + 0.5, 0, () => {
      y.kutu('mermer', 1.0, 0.3, 1.0, { renk: '#d9d4c8' });
      y.donel('mermer', [[0.5, 0.3], [0.5, 0.42], [0.42, 0.55], [0.4, 0.75], [0.36, 4.55]], 12, { renk: MERMER });
      y.donel('duz', [[0.43, 0.62], [0.44, 0.7], [0.43, 0.82]], 12, { renk: '#3b3833' }); y.donel('duz', [[0.385, 4.5], [0.41, 4.6], [0.385, 4.7]], 12, { renk: '#3b3833' });
      y.dilimli('mermer', [[0.37, 4.66], [0.42, 4.9], [0.52, 5.15], [0.62, 5.4]], 8, 0.14, { tip: 'ucgen', alt: 2, renk: MERMER });
      y.kutu('mermer', 1.12, 0.26, 1.12, { y: 5.4, renk: '#e2ddd1' });
    });
    // yan ayaklar, iç tavan, gergi demirleri, arka duvar
    y.kutu('duz', 35.2, 0.08, 5.4, { y: 9.72, z: RZ + 3.3, renk: '#a89a82' });
    y.it(0, 0, -16.62, Math.PI, () => {
      y.kutu(TAS, 29.4, 9.5, 0.2, { z: -0.1, renk: '#c2b299' });
      lev('kapi', 0, 1.01, 0.08, 0, { en: 4.4, boy: 6.6 }); for (const x of [-10.5, -5.4, 5.4, 10.5]) lev('alt', x, 1.2, 0.08, 0, { en: 2.7, boy: 4.9 });
      y.ince(() => { for (const x of [-7.95, 7.95, 13.1, -13.1]) lev('nis', x, 1.5, 0.08); });
    });
    y.ince(() => { for (const g of gozler) y.kutu('duz', g.w * 2, 0.07, 0.07, { x: g.x, y: UZ + 0.05, z: RZ + 0.5, renk: '#6b655a' }); for (const x of sut) for (const s of [-1, 1]) y.kutu('duz', 0.07, 0.07, 5.4, { x: s * x, y: UZ + 0.05, z: RZ + 3.3, renk: '#6b655a' });
      y.it(0, 0, RZ + 0.02, Math.PI, () => { for (const s of [-1, 1]) y.yuzler('duz', [s > 0 ? [[2.1, 9.4, 0.1], [2.1, 10.0, 0.1], [1.27, 10.0, 0.1]] : [[-2.1, 9.4, 0.1], [-1.27, 10.0, 0.1], [-2.1, 10.0, 0.1]]], { renk: '#a39a8b' }); /* orta kemerin iki yanındaki gri taş üçgenler */ }); });

    // ================= MİNARELER: tek şerefe =================
    for (const s of [-1, 1]) y.it(s * 16.75, 0, -15.2, 0, () => {
      y.kutu(TAS, 4.2, 7.5, 3.95); y.kutu('duz', 4.35, 0.25, 4.1, { y: 7.35, renk: '#cdbf9f' });
      const t = 1.62, q = [[-2.1, 0, 1.975], [2.1, 0, 1.975], [2.1, 0, -1.975], [-2.1, 0, -1.975]]; // kareden 16 köşeye daralan pabuç
      const pb = []; for (let i = 0; i < 16; i++) { const a0 = (i * 22.5 - 45) * D, a1 = ((i + 1) * 22.5 - 45) * D, kr = a => { const m = Math.max(Math.abs(Math.sin(a)) / 2.1, Math.abs(Math.cos(a)) / 1.975); return [Math.sin(a) / m, 7.6, Math.cos(a) / m]; }, us = a => [Math.sin(a) * 1.3, 11.9, Math.cos(a) * 1.3]; pb.push([kr(a0), kr(a1), us(a1), us(a0)]); }
      y.yuzler(TAS, pb);
      y.donel('duz', [[1.3, 11.85], [1.42, 11.98], [1.42, 12.12], [1.24, 12.28]], 16, { renk: '#d3c6aa' });
      y.govde(TAS, 1.22, 1.13, 12.85, 16, { y: 12.2 });
      y.it(0, 0.35, 0, 0, () => {
      y.donel('duz', [[1.14, 24.55], [1.24, 24.65], [1.24, 24.8], [1.14, 24.9]], 16, { renk: '#d3c6aa' });
      y.dilimli('duz', [[1.14, 24.9], [1.2, 25.15], [1.34, 25.2], [1.36, 25.6], [1.52, 25.66], [1.54, 26.1], [1.7, 26.16], [1.74, 26.6], [1.8, 26.66]], 16, 0.12, { tip: 'icbukey', alt: 2, renk: '#a89c86' });
      y.govde('mermer', 1.84, 1.84, 0.24, 16, { y: 26.62, renk: MERMER });
      sar('korkuluk', 1.8, 26.84, 27.85, 16, 4); sar('korkuluk', 1.68, 26.84, 27.85, 16, 4, { ton: 0.8 }); y.donel('mermer', [[1.66, 27.82], [1.66, 27.92], [1.84, 27.92], [1.84, 27.82]], 16, { renk: MERMER, duz: true });
      y.govde(TAS, 1.0, 0.97, 5.3, 16, { y: 26.8 }); sar('cini', 1.02, 31.2, 31.98, 16, 2);
      y.donel(KRS, [[1.0, 31.98], [1.2, 32.04], [1.2, 32.16], [0.62, 33.95], [0.1, 35.5], [0.02, 35.6]], 16, { renk: '#8d9295' });
      alem(0, 35.45, 0, 1.5); });
      y.ince(() => { lev('ahsapKapi', 0, 27.2, 1.02, 0, { en: 0.7, boy: 1.8 }); for (let k = 0; k < 4; k++) y.it(0, 0, 0, k * 90 * D, () => { if (k !== (s > 0 ? 3 : 1)) kemerTaslari(y, 'duz', 1.2, 1.35, 0.22, 6, '#bfb193', '#d8ccb2', { y: 4.6, z: (k % 2 ? 2.1 : 1.975) + 0.05 }); for (const a of [40, 60, 120, 300]) if (k === 0) y.it(0, 28.3, 0, a * D, () => y.kutu('metal', 0.3, 0.3, 0.45, { z: 1.75, renk: '#b9bcc0' })); }); });
      y.lamba(0, 28.7, 0, '#ffdca0', 4); y.lamba(0, 37.2, 0, '#ff3020', 2);
    });

    // çarpışma ve gece ışıkları
    y.engel(0, 0, 33.8, 26.8, 13.6); y.engel(0, -19, 37.7, 7.2, 12.6); y.engel(0, kO, 18.9, kB, 19); y.engel(0, KZ, 14, 14, 26.5); y.engel(0, 9.5, 12, 7, 18);
    for (const s of [-1, 1]) { y.engel(s * 12, 0, 7, 25, 14.6); y.engel(s * 16.75, -15.2, 3.6, 3.6, 36); y.lamba(s * 16.9 + s * 2.5, 4.6, -7.8, '#ffd9a0', 3); }
    for (const x of [-10.5, -5.3, 0, 5.3, 10.5]) y.lamba(x, 7.4, RZ + 3, '#ffd9a0', 2.5);
  });

  // ================= YUSUF AĞA KÜTÜPHANESİ =================
  y.it(60.76, 0, 16.33, 9.75 * D, () => y.it(-24.41, 0, 7.5, 0, () => {
    const a = 7.48, p = 1.65, TS = '#efe0bf', kose = (k, t = 0) => { const m = a + t, n = p + t * 0.41; return [[-m + n, m], [m - n, m], [m, m - n], [m, -m + n], [m - n, -m], [-m + n, -m], [-m, -m + n], [-m, m - n]].slice(k ? 0 : 0); };
    y.prizma('tas', kose(0), 0, 8.0, { renk: TS });
    y.prizma('mermer', kose(0, 0.42), 0, 0.55, { renk: '#cbbfa6' }); y.prizma('mermer', kose(0, 0.2), 0.5, 1.0, { renk: '#d3c7ae' }); y.prizma('duz', kose(0, 0.08), 1.0, 1.28, { renk: '#8c8378' });
    y.prizma('duz', kose(0, 0.16), 7.75, 8.0, { renk: '#cdbf9f' }); y.prizma(KRS, kose(0, 0.42), 8.0, 8.14, { renk: '#5b5550' });
    y.govde(KRS, 8.5, 6.6, 0.62, 8, { y: 8.14, aci0: Math.PI / 8, renk: KURSUN2 });
    y.govde('tas', 6.25, 6.25, 2.2, 8, { y: 8.1, aci0: Math.PI / 8, renk: '#dcc7a6' }); y.govde(KRS, 6.5, 6.5, 0.16, 8, { y: 10.25, aci0: Math.PI / 8, renk: '#5b5550' });
    y.govde('duz', 5.85, 5.85, 0.2, 40, { y: 10.36, renk: '#8f979e' });
    kapak(5.75, 3.95, 44, 10, { y: 10.5 }); alem(0, 14.4, 0, 1.4);
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) y.it(sx * 6.35, 8.1, sz * 6.35, 0, () => { y.govde('tas', 0.82, 0.82, 1.75, 14, { renk: TS, duz: false }); y.donel(KRS, [[1.0, 1.72], [1.02, 1.84], [0.7, 2.2], [0.3, 2.5], [0.16, 2.62]], 14, { renk: KURSUN2 }); beyazAlem(0, 2.6, 0, 0.55); });
    for (let k = 0; k < 4; k++) y.it(0, 0, 0, k * 90 * D, () => { // k: 0 güney, 1 doğu, 2 kuzey, 3 batı
      if (k !== 1) for (const x of [-3.45, 0, 3.45]) { if (k === 3 && !x) lev('yanKapi', 0, 1.25, a + 0.06, 0, { en: 2.2, boy: 3.7 }); else lev('kAlt', x, 1.35, a + 0.06, 0, { en: 1.95, boy: 3.5 }); lev('kUst', x, 5.05, a + 0.06, 0, { en: 1.65, boy: 2.55 }); }
      y.it(0, 0, 0, 45 * D, () => { const z = (2 * a - p) / Math.SQRT2 + 0.06; if (k !== 0 && k !== 1 || k === 0) { lev('kAlt', 0, 1.35, z, 0, { en: 1.8, boy: 3.5 }); lev('kUst', 0, 5.05, z, 0, { en: 1.6, boy: 2.55 }); } });
    });
    y.it(-a, 0, 0, -90 * D, () => { for (let i = 0; i < 6; i++) y.kutu('mermer', 3.4, 1.25 - i * 0.21, 0.36, { z: 0.6 + i * 0.36, renk: i % 2 ? '#cfc6b4' : '#d8d0c0' }); y.ince(() => { for (const x of [-1.75, 1.75]) y.it(x, 0, 1.6, 90 * D, () => lev('demir', 0, 0.75, 0, 0, { en: 2.4, boy: 1.0 })); }); });
    y.ince(() => { for (const [x, z] of [[-5.9, 7.62], [5.9, 7.62], [-7.62, -5.9]]) y.govde('duz', 0.09, 0.09, 7.9, 6, { x, z, renk: '#5a3a30' }); });
    y.engel(0, 0, 15, 15, 8.4); y.engel(0, 0, 11, 11, 14.4); y.lamba(-9.4, 4.6, 0, '#ffd9a0', 3); y.lamba(0, 5, 9.5, '#ffd9a0', 2.5);
  }));

  // ================= KUZEY ŞADIRVANI =================
  y.it(48.0, 0, -44.9, 22.5 * D, () => {
    y.govde('mermer', 4.1, 4.0, 0.18, 8, { renk: '#cfc6b4', aci0: Math.PI / 8 });
    y.govde('mermer', 1.55, 1.5, 1.15, 8, { y: 0.18, renk: MERMER, aci0: Math.PI / 8 }); y.govde('mermer', 1.72, 1.72, 0.12, 8, { y: 1.3, renk: '#d9d4c8', aci0: Math.PI / 8 });
    for (let k = 0; k < 8; k++) { y.it(0, 0, 0, (k * 45 + 22.5) * D, () => { y.donel('mermer', [[0.2, 0.18], [0.2, 0.4], [0.14, 0.5], [0.13, 2.5], [0.24, 2.75]], 8, { z: 2.9, renk: '#cfc3ad' }); });
      y.it(0, 0, 0, k * 45 * D, () => { const z = 2.9 * Math.cos(22.5 * D); y.it(0, 0, z, 0, () => { kemerliDuvar(y, 'duz', -1.11, 1.11, 2.75, 3.75, 0.16, [{ x: 0, w: 0.92, h: 0.72 }], { n: 4, renk: '#e9e2d3' }); y.ince(() => kemerTaslari(y, 'duz', 0.92, 0.72, 0.16, 4, '#8f3b2c', '#efe7d8', { y: 2.75, z: 0.12 })); }); y.kutu('ahsap', 3.05, 0.3, 0.12, { y: 3.62, z: 3.62 * Math.cos(22.5 * D) + 0.02, renk: '#6d3527' }); }); }
    y.govde(KRS, 3.75, 1.35, 1.15, 8, { y: 3.85, renk: KURSUN, aci0: Math.PI / 8 }); y.govde(KRS, 3.78, 3.75, 0.1, 8, { y: 3.76, renk: KURSUN2, aci0: Math.PI / 8 });
    y.govde('duz', 1.2, 1.2, 0.45, 8, { y: 4.95, renk: '#7a4a38', aci0: Math.PI / 8 }); y.donel(KRS, [[1.55, 5.36], [1.2, 5.62], [0.6, 6.05], [0.12, 6.45]], 8, { renk: KURSUN, duz: true, aci0: Math.PI / 8 }); alem(0, 6.4, 0, 0.9);
    y.engel(0, 0, 7.4, 7.4, 6.6); y.lamba(0, 3.2, 0, '#ffd9a0', 2.5);
  });
  return y.bitir();
}
