// Ağaçlar: yaprak dokusu, tür biçimleri, ışık ve uzaklığa göre üç ayrıntı düzeyi. Sehir sınıfı yalnızca kur() ve guncelle() çağırır.
//  0 yakın: gövde, dallar ve alfa kesmeli yaprak kümesi kartları      1 orta: aynı ağacın az ve büyük kartlısı
//  2 uzak: yakın düzeyin 60 yönden çekilmiş görüntüsünü gösteren tek kart. Bütün gölgeler de bu görüntüden düşer.
// Bütün çeşitlerin köşeleri bir veri dokusunda, bütün ağaçların yeri başka bir veri dokusundadır; köşe gölgelendiricisi ikisini kendisi okur.
// Böylece şehrin bütün ağaçları iki çağrıyla (yakın + uzak), her gölge haritası da birer çağrıyla çizilir. Çizim birimi 64 dörtgenlik demettir.
import './atmosfer.js';
import * as THREE from 'three';
import { goz } from './eleme.js';

const rastgele = t => { let a = t >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let q = Math.imul(a ^ a >>> 15, 1 | a); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; }; };
const TAU = Math.PI * 2, sinir = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, kar = (a, b, t) => a + (b - a) * t, yumusak = (a, b, v) => { v = sinir((v - a) / (b - a)); return v * v * (3 - 2 * v); };

// ---------- yaprak dokusu: 1024 piksel, 4x4 hücre ----------
// Hücreler renksiz boyanır (ortalama parlaklık 0,5); asıl rengi türün boyası verir.
const HUCRE = 256, IZGARA = 4, SEVIYE = 7;
const H = { cinar: [0, 1], kestane: [2, 2], bilesik: [3, 4], kucuk: [5, 6], cam: [7, 8], sedir: [9, 10], servi: [11, 12], mavi: [13, 13], dolgu: 14, kabuk: 15 };
const renkYaz = (l, h = 0) => { const k = v => Math.round(sinir(v, 0, 1) * 255); return `rgb(${k(l * (1 + 0.12 * h))},${k(l)},${k(l * (1 - 0.24 * h))})`; };

const YAPRAK = {
  cinar(g, b, l, h) {                             // beş dilimli, ele benzeyen yaprak
    const D = [[-2.25, 0.5], [-1.75, 0.36], [-1.12, 0.86], [-0.6, 0.42], [0, 1], [0.6, 0.42], [1.12, 0.86], [1.75, 0.36], [2.25, 0.5]];
    g.fillStyle = renkYaz(l, h); g.beginPath(); g.moveTo(0, b * 0.28); for (const [a, u] of D) g.lineTo(Math.sin(a) * u * b * 0.62, -Math.cos(a) * u * b * 0.62); g.closePath(); g.fill();
    g.strokeStyle = renkYaz(l * 1.2, h); g.lineWidth = Math.max(0.7, b * 0.035); g.beginPath(); for (const a of [-1.12, 0, 1.12]) { g.moveTo(0, b * 0.16); g.lineTo(Math.sin(a) * b * 0.5, -Math.cos(a) * b * 0.5); } g.stroke();
  },
  kestane(g, b, l, h) {                           // yedi parçalı büyük yaprak
    for (let i = 0; i < 7; i++) { const a = -2 + i * 4 / 6, u = b * (0.72 - Math.abs(i - 3) * 0.075); g.save(); g.rotate(a); g.fillStyle = renkYaz(l * (0.88 + (i % 3) * 0.09), h); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-u * 0.12, -u * 0.4, -u * 0.27, -u * 0.8, 0, -u); g.bezierCurveTo(u * 0.27, -u * 0.8, u * 0.12, -u * 0.4, 0, 0); g.fill(); g.strokeStyle = renkYaz(l * 0.7, h); g.lineWidth = 0.8; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -u * 0.9); g.stroke(); g.restore(); }
  },
  bilesik(g, b, l, h) {                           // akasya, dişbudak: karşılıklı küçük yaprakçıklar
    g.strokeStyle = renkYaz(l * 0.75, 0.6); g.lineWidth = 1; g.beginPath(); g.moveTo(0, b * 0.5); g.quadraticCurveTo(b * 0.06, 0, 0, -b * 0.5); g.stroke();
    for (let i = 0; i < 7; i++) { const y = b * (0.36 - i * 0.125), u = b * 0.2 * (1 - Math.abs(i - 3) * 0.06); for (const s of i === 6 ? [0] : [-1, 1]) { g.save(); g.translate(s * b * 0.02, y); g.rotate(s * 1.12); g.fillStyle = renkYaz(l * (s < 0 ? 0.92 : 1.08), h); g.beginPath(); g.ellipse(0, -u * 0.55, u * 0.3, u * 0.56, 0, 0, TAU); g.fill(); g.restore(); } }
  },
  kucuk(g, b, l, h) {                             // kavak, erik: ucu sivri küçük yaprak
    g.fillStyle = renkYaz(l, h); g.beginPath(); g.moveTo(0, b * 0.36); g.bezierCurveTo(-b * 0.5, b * 0.2, -b * 0.3, -b * 0.2, 0, -b * 0.56); g.bezierCurveTo(b * 0.3, -b * 0.2, b * 0.5, b * 0.2, 0, b * 0.36); g.fill();
    g.strokeStyle = renkYaz(l * 1.22, h); g.lineWidth = Math.max(0.6, b * 0.05); g.beginPath(); g.moveTo(0, b * 0.3); g.lineTo(0, -b * 0.42); g.stroke();
  }
};
/** Yapraklı dal ucu: arkadaki yapraklar koyu, öndekiler açık; kenarı girintili */
function yaprakKumesi(g, r, tip, sayi, boy, R = 112) {
  const f = [r() * TAU, r() * TAU, r() * TAU], kenar = a => R * (0.76 + 0.13 * Math.sin(a * 3 + f[0]) + 0.09 * Math.sin(a * 5 + f[1]) + 0.06 * Math.sin(a * 8 + f[2]));
  g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const a = r() * TAU, u = kenar(a) * 0.85; g.strokeStyle = renkYaz(0.36, 0.9); g.lineWidth = 2.4; g.beginPath(); g.moveTo(128, 128); g.quadraticCurveTo(128 + Math.cos(a + 0.3) * u * 0.5, 128 + Math.sin(a + 0.3) * u * 0.5, 128 + Math.cos(a) * u, 128 + Math.sin(a) * u); g.stroke(); }
  for (let i = 0; i < sayi; i++) {
    const t = i / sayi, a = r() * TAU, u = Math.sqrt(r()) * kenar(a) * (1 - 0.12 * t), x = 128 + Math.cos(a) * u, y = 128 + Math.sin(a) * u, b = boy * (0.72 + r() * 0.5), don = Math.atan2(Math.sin(a) * 0.55 + 0.5, Math.cos(a)) + Math.PI / 2 + (r() - 0.5) * 1.7;
    g.save(); g.translate(x, y); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(0,0,0,.26)'; g.beginPath(); g.ellipse(b * 0.1, b * 0.22, b * 0.5, b * 0.5, 0, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over';
    g.rotate(don); g.scale(0.62 + r() * 0.38, 1); YAPRAK[tip](g, b, 0.36 + 0.42 * t + (r() - 0.5) * 0.2, (r() - 0.35) * 1.1); g.restore();
  }
}
const cizgi = (g, x, y, a, u, l, h, w) => { g.strokeStyle = renkYaz(l, h); g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * u, y + Math.sin(a) * u); g.stroke(); };
/** Karaçam: dal uçlarında uzun iğne demetleri */
function camKumesi(g, r, sayi) {
  g.lineCap = 'round'; const uc = []; for (let i = 0; i < sayi; i++) { const a = -Math.PI / 2 + (i / (sayi - 1) - 0.5) * 3.5 + (r() - 0.5) * 0.3, u = 26 + r() * 78; uc.push([128 + Math.cos(a) * u, 146 + Math.sin(a) * u * 1.05, a, r()]); }
  for (const [x, y] of uc) { g.strokeStyle = renkYaz(0.2, 1); g.lineWidth = 2.6; g.beginPath(); g.moveTo(128, 236); g.quadraticCurveTo(128, 170, x, y); g.stroke(); }
  uc.sort((p, q) => p[3] - q[3]); for (const [x, y, a, s] of uc) for (let k = 0; k < 120; k++) { const t = k / 120, b = (r() - 0.5) * 3.3, geri = r() * 16; cizgi(g, x - Math.cos(a) * geri, y - Math.sin(a) * geri, a + b, 29 * (0.7 + r() * 0.45) * (1 - Math.abs(b) * 0.1), 0.24 + 0.34 * t + 0.22 * s + (r() - 0.5) * 0.16, (r() - 0.3) * 0.9, 1.7); }
}
/** Sedir: yana açılan dal, üstünde kısa iğneli yıldızlar */
function sedirKumesi(g, r) {
  g.lineCap = 'round'; const dal = []; for (let i = 0; i < 15; i++) { const y = 238 - i * 14.5, s = i % 2 ? 1 : -1, u = (28 + 76 * Math.sin(Math.min(1, (i + 2) / 9) * Math.PI / 2) * (1 - i / 21)) * (0.8 + r() * 0.35); dal.push([128, y, -Math.PI / 2 + s * (0.95 + r() * 0.35), u]); } dal.push([128, 240, -Math.PI / 2, 214]);
  for (const [x, y, a, u] of dal) cizgi(g, x, y, a, u, 0.32, 1, 3);
  for (let kat = 0; kat < 2; kat++) for (const [x, y, a, u] of dal) for (let s = 8; s < u; s += 6.5) { const px = x + Math.cos(a) * s + (r() - 0.5) * 9, py = y + Math.sin(a) * s + (r() - 0.5) * 9, l = 0.32 + kat * 0.2 + r() * 0.2; for (let k = 0; k < 15; k++) cizgi(g, px, py, r() * TAU, 7 + r() * 4.5, l * (0.75 + r() * 0.45), (r() - 0.5) * 0.7, 1.7); }
}
/** Servi: yukarı uzayan, pul yapraklı sık sürgünler */
function serviKumesi(g, r, sayi, ac, dag = 1) {
  g.lineCap = 'round'; const surgun = (x, y, a, u, l, w, d) => { const n = Math.max(3, u / 7 | 0); let px = x, py = y, q = a; for (let i = 0; i < n; i++) { q += (r() - 0.5) * 0.24 - (q + Math.PI / 2) * 0.1; const nx = px + Math.cos(q) * u / n, ny = py + Math.sin(q) * u / n; g.strokeStyle = renkYaz(l * (0.72 + 0.42 * i / n), (r() - 0.4) * 0.7); g.lineWidth = w * (1 - 0.5 * i / n); g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke(); if (d && i) for (const s of [-1, 1]) if (r() < 0.86) surgun(nx, ny, q + s * (ac + r() * 0.3), u * 0.34 * (1.1 - i / n * 0.75), l * (0.85 + r() * 0.4), w * 0.62, d - 1); px = nx; py = ny; } };
  for (let i = 0; i < sayi; i++) { const t = i / sayi, x = 128 + (r() - 0.5) * 118 * dag, y = 244 - r() * 92; surgun(x, y, -Math.PI / 2 + (x - 128) / 128 * 0.5, 74 + r() * 62 - Math.abs(x - 128) * 0.25, 0.34 + t * 0.4 + (r() - 0.5) * 0.12, 5.2, 2); }
}
const BOYA = [
  (g, r) => yaprakKumesi(g, r, 'cinar', 330, 27), (g, r) => yaprakKumesi(g, r, 'cinar', 230, 30, 118), (g, r) => yaprakKumesi(g, r, 'kestane', 150, 40), (g, r) => yaprakKumesi(g, r, 'bilesik', 210, 39, 112),
  (g, r) => yaprakKumesi(g, r, 'bilesik', 150, 42, 116), (g, r) => yaprakKumesi(g, r, 'kucuk', 520, 17, 118), (g, r) => yaprakKumesi(g, r, 'kucuk', 330, 20, 120), (g, r) => camKumesi(g, r, 26),
  (g, r) => camKumesi(g, r, 18), (g, r) => sedirKumesi(g, r), (g, r) => sedirKumesi(g, r), (g, r) => serviKumesi(g, r, 26, 0.5),
  (g, r) => serviKumesi(g, r, 17, 0.62, 0.85), (g, r) => serviKumesi(g, r, 20, 0.85, 0.95),
  (g, r) => { g.fillStyle = renkYaz(0.3); g.fillRect(-8, -8, 272, 272); for (let i = 0; i < 700; i++) { g.save(); g.translate(r() * 256, r() * 256); g.rotate(r() * TAU); YAPRAK.kucuk(g, 24, 0.26 + 0.34 * i / 700 + r() * 0.14, r() - 0.4); g.restore(); } },
  (g, r) => { g.fillStyle = renkYaz(0.55, 0.3); g.fillRect(-8, -8, 272, 272); for (let i = 0; i < 520; i++) { const x = r() * 256, y = r() * 256, u = 14 + r() * 60; g.strokeStyle = renkYaz(0.28 + r() * 0.5, r() * 0.6); g.lineWidth = 1 + r() * 3.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 7, y + u); g.stroke(); } }
];
const DOLU = i => i === H.dolgu || i === H.kabuk, IC = 5;   // IC: kartın hücre kenarından uzaklığı (piksel)

/** Atlası boyar ve küçülmüş düzeylerini elle üretir: hücreler birbirine karışmaz, yaprak uzakta seyrelmez */
export function yaprakDokusu() {
  const N = HUCRE * IZGARA, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true });
  BOYA.forEach((ciz, i) => { g.save(); g.translate((i % IZGARA) * HUCRE, (i / IZGARA | 0) * HUCRE); g.beginPath(); g.rect(0, 0, HUCRE, HUCRE); g.clip(); ciz(g, rastgele(101 + i * 7)); g.restore(); });
  const ham = g.getImageData(0, 0, N, N).data, dogrusal = Float32Array.from({ length: 256 }, (_, i) => (i /= 255) <= 0.04045 ? i / 12.92 : ((i + 0.055) / 1.055) ** 2.4);
  let k = new Float32Array(N * N * 4); for (let i = 0; i < N * N * 4; i += 4) { const a = ham[i + 3] / 255; k[i] = dogrusal[ham[i]] * a; k[i + 1] = dogrusal[ham[i + 1]] * a; k[i + 2] = dogrusal[ham[i + 2]] * a; k[i + 3] = a; }
  const kat = [k]; for (let s = 1, n = N; s < SEVIYE; s++) { const b = n / 2, y = new Float32Array(b * b * 4); for (let j = 0; j < b; j++) for (let i = 0; i < b; i++) for (let q = 0; q < 4; q++) { const o = (j * 2 * n + i * 2) * 4 + q; y[(j * b + i) * 4 + q] = (k[o] + k[o + 4] + k[o + n * 4] + k[o + n * 4 + 4]) / 4; } kat.push(k = y); n = b; }
  const cikis = kat.map((_, s) => new Uint8Array((N >> s) ** 2 * 4)), srgb = v => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055) * 255;
  for (let h = 0; h < IZGARA * IZGARA; h++) {
    const hx = h % IZGARA, hy = h / IZGARA | 0, gez = (s, f) => { const b = HUCRE >> s, n = N >> s; for (let j = 0; j < b; j++) for (let i = 0; i < b; i++) f(((hy * b + j) * n + hx * b + i) * 4, i, j); };
    const T = [0, 0, 0, 0]; gez(0, o => { for (let q = 0; q < 4; q++) T[q] += kat[0][o + q]; }); const ort = [T[0] / T[3], T[1] / T[3], T[2] / T[3]], olcek = 0.5 / (ort[0] * 0.25 + ort[1] * 0.6 + ort[2] * 0.15);
    const oran = (s, m) => { let d = 0, t = 0; gez(s, o => { d += kat[s][o + 3] * m > 0.5; t++; }); return d / t; }, hedef = oran(0, 1);
    for (let s = 0; s < SEVIYE; s++) {
      let m = 1; if (s && !DOLU(h)) { let a = 1, b = 2.6; for (let i = 0; i < 12; i++) { m = (a + b) / 2; if (oran(s, m) < hedef) a = m; else b = m; } }
      gez(s, (o, i, j) => { let kay = kat[s], p = o, st = s, a = kay[p + 3], x = i, y = j; while (a < 0.02 && st < SEVIYE - 1) { st++; x >>= 1; y >>= 1; const n = N >> st, b = HUCRE >> st; kay = kat[st]; p = ((hy * b + y) * n + hx * b + x) * 4; a = kay[p + 3]; }
        for (let q = 0; q < 3; q++) cikis[s][o + q] = Math.round(sinir(srgb(sinir((a > 0.001 ? kay[p + q] / a : ort[q]) * olcek)), 0, 255)); cikis[s][o + 3] = Math.round(sinir(kat[s][o + 3] * m) * 255); });
    }
  }
  const t = new THREE.DataTexture(cikis[0], N, N); t.mipmaps = cikis.map((data, s) => ({ data, width: N >> s, height: N >> s })); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.generateMipmaps = false; t.needsUpdate = true; return t;
}

// ---------- ağaç biçimleri: boyu 1 birim, tabanı y = 0 ----------
const V = {
  t: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], c: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], k: (a, s) => [a[0] * s, a[1] * s, a[2] * s], n: a => Math.hypot(a[0], a[1], a[2]), nokta: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  b: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, x: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], ara: (a, b, t) => [kar(a[0], b[0], t), kar(a[1], b[1], t), kar(a[2], b[2], t)]
};
const RENKUST = 0.4;                              // köşe renginin üst sınırı; karekökle saklanır
class Orgu {
  constructor(tohum) { this.r = rastgele(tohum); this.p = []; this.n = []; this.u = []; this.c = []; this.yuz = []; this.ic = []; }
  yon() { const y = this.r() * 2 - 1, a = this.r() * TAU, s = Math.sqrt(1 - y * y); return [Math.cos(a) * s, y, Math.sin(a) * s]; }
  kose(p, n, u, v, renk, ao) { this.p.push(...p); this.n.push(...V.b(n)); this.u.push(sinir(u) * 65535, sinir(v) * 65535); this.c.push(...renk.map(q => Math.sqrt(sinir(q / RENKUST)) * 255), sinir(ao) * 255); return this.p.length / 3 - 1; }
  /** Yaprak kartı. m: orta, n: kartın baktığı yön, ust: dalın uzadığı yön, isik(p): { n, ao } */
  kart(m, n, ust, en, boy, hucre, renk, isik, anahtar = 0) {
    n = V.b(n); let sag = V.x(ust, n); if (V.n(sag) < 1e-4) sag = V.x([1, 0, 0.01], n); sag = V.b(sag); ust = V.x(n, sag); const c = [], ters = this.r() < 0.5, i0 = IC / HUCRE, i1 = 1 - i0, hx = hucre % IZGARA, hy = hucre / IZGARA | 0;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = V.t(m, V.t(V.k(sag, a * en / 2), V.k(ust, b * boy / 2))), s = isik(p), yn = V.nokta(n, s.n) < 0 ? -0.28 : 0.28, u = (a > 0) !== ters ? i1 : i0, v = b > 0 ? i0 : i1; c.push(this.kose(p, V.t(V.b(s.n), V.k(n, yn)), (hx + u) / IZGARA, (hy + v) / IZGARA, renk, s.ao)); }
    this.yuz.push([anahtar, ...c]);
  }
  /** Uçları farklı kalınlıkta dal */
  dal(a, b, ra, rb, kenar, renk, ao0 = 0.7, ao1 = 0.5) {
    const y = V.b(V.c(b, a)), s = V.b(V.x(y, Math.abs(y[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), t = V.x(y, s), k = [], x0 = (H.kabuk % IZGARA + 0.1) / IZGARA, y0 = ((H.kabuk / IZGARA | 0) + 0.06) / IZGARA;
    for (let i = 0; i <= kenar; i++) { const q = i / kenar * TAU, d = V.t(V.k(s, Math.cos(q)), V.k(t, Math.sin(q))), u = x0 + i / kenar * 0.8 / IZGARA; k.push(this.kose(V.t(a, V.k(d, ra)), d, u, y0, renk, ao0), this.kose(V.t(b, V.k(d, rb)), d, u, y0 + 0.86 / IZGARA, renk, ao1)); }
    for (let i = 0; i < kenar; i++) this.ic.push([0.5, k[i * 2], k[i * 2 + 1], k[i * 2 + 3], k[i * 2 + 2]]);
  }
  egri(a, o, b, ra, rb, parca, kenar, renk, ao0, ao1) { let p = a, q = ra; for (let i = 1; i <= parca; i++) { const t = i / parca, y = V.ara(V.ara(a, o, t), V.ara(o, b, t), t), r = kar(ra, rb, t); this.dal(p, y, q, r, kenar, renk, kar(ao0, ao1, (i - 1) / parca), kar(ao0, ao1, t)); p = y; q = r; } }
  /** Tacın içini kapatan koyu dolgu; arkadaki yaprakların boşuna çizilmesini de önler */
  cekirdek(halka, kenar, renk, ao) {
    const x0 = (H.dolgu % IZGARA + 0.04) / IZGARA, y0 = ((H.dolgu / IZGARA | 0) + 0.04) / IZGARA, w = 0.92 / IZGARA, k = halka.map(([y, r], j) => Array.from({ length: kenar + 1 }, (_, i) => { const a = i / kenar * TAU, d = [Math.cos(a), 0, Math.sin(a)], q = r * (0.9 + 0.2 * Math.sin(a * 3 + j * 2.1)); return this.kose([d[0] * q, y, d[2] * q], [d[0], 0.25 + (j / (halka.length - 1) - 0.4) * 1.2, d[2]], x0 + i / kenar * w, y0 + j / (halka.length - 1) * w, renk, ao * kar(0.75, 1.15, j / (halka.length - 1))); }));
    for (let j = 0; j < k.length - 1; j++) for (let i = 0; i < kenar; i++) this.ic.push([1e-3, k[j][i], k[j + 1][i], k[j + 1][i + 1], k[j][i + 1]]);
  }
  /**
   * Köşeleri veri dokusunun biçimine sıkıştırır. Yaprak kartları gövdenin çevresinde dilim dilim 64'lük demetlere ayrılır (demetin içinde dıştaki önce), koyu dolgu ile dallar kendi demetindedir.
   * sira: göz 16 yönden hangisindeyse demetlerin önden arkaya sırası. Göze dönük dilim önce çizilir, arkada kalan yapraklar derinlikte elenir, ışıkları hesaplanmaz; görüntü değişmez
   */
  bitir() {
    const aci = y => { let x = 0, z = 0; for (let e = 1; e < 5; e++) { x += this.p[y[e] * 3]; z += this.p[y[e] * 3 + 2]; } return Math.atan2(z, x); }, dilim = this.yuz.map(y => [aci(y), y]).sort((a, b) => a[0] - b[0]).map(q => q[1]), hep = [...this.ic.sort((a, b) => a[0] - b[0]), ...dilim], ek = this.ic.length, adet = Math.ceil(hep.length / 64), sira = new Uint16Array(16 * adet), or = [];
    for (let j = 0; j < adet; j++) { const l = hep.slice(j * 64, j * 64 + 64), g = Math.max(0, Math.min(l.length, ek - j * 64)), kart = l.splice(g).sort((a, b) => b[0] - a[0]); l.push(...kart); let x = 0, z = 0; l.forEach((y, i) => { hep[j * 64 + i] = y; for (let e = 1; e < 5; e++) { x += this.p[y[e] * 3]; z += this.p[y[e] * 3 + 2]; } }); or.push([x / l.length, z / l.length]); }
    for (let a = 0; a < 16; a++) { const x = Math.cos(a / 16 * TAU), z = Math.sin(a / 16 * TAU), pay = or.map(o => o[0] * x + o[1] * z); sira.set(or.map((_, j) => j).sort((p, q) => pay[q] - pay[p]), a * adet); }
    this.yuz = hep; const v = new Uint32Array(adet * 256 * 4), b8 = q => Math.round(sinir(q, 0, 255)), b16 = q => Math.round(sinir((q + 1.5) / 3) * 65535); let o = 0, yan = 0, ust = 0;
    for (const y of this.yuz) for (const k of y.slice(1)) {
      const [px, py, pz] = this.p.slice(k * 3, k * 3 + 3), [nx, ny, nz] = this.n.slice(k * 3, k * 3 + 3), t = Math.abs(nx) + Math.abs(ny) + Math.abs(nz); let a = nx / t, b = nz / t; if (ny < 0) [a, b] = [(1 - Math.abs(b)) * (a < 0 ? -1 : 1), (1 - Math.abs(a)) * (b < 0 ? -1 : 1)];
      v[o++] = (b16(px) | b16(py) << 16) >>> 0; v[o++] = (b16(pz) | b8((a + 1) * 127.5) << 16 | b8((b + 1) * 127.5) << 24) >>> 0; v[o++] = (Math.round(this.u[k * 2]) | Math.round(this.u[k * 2 + 1]) << 16) >>> 0; v[o++] = (b8(this.c[k * 4]) | b8(this.c[k * 4 + 1]) << 8 | b8(this.c[k * 4 + 2]) << 16 | b8(this.c[k * 4 + 3]) << 24) >>> 0;
      yan = Math.max(yan, Math.hypot(px, pz)); ust = Math.max(ust, Math.abs(py - 0.5));
    }
    return { veri: v, yan, ust, sira, ucgen: this.yuz.length * 2 };
  }
}
const tonla = (r, renk, g = 0.16, sari = 0.1) => { const t = 1 + (r() - 0.5) * 2 * g, s = (r() - 0.5) * 2 * sari; return [renk[0] * t * (1 + s), renk[1] * t, renk[2] * t * (1 - s * 0.8)]; };

/** Yuvarlak taçlı ağaç: dal uçlarında yaprak yığınları */
function yuvarlakTac(o, yakin) {
  const m = new Orgu(o.tohum), r = m.r, { alt, R } = o, Y = 1 - alt, C = [0, alt + Y * o.orta, 0], yari = t => t > o.orta ? Math.sqrt(Math.max(0, 1 - ((t - o.orta) / (1 - o.orta)) ** o.ustUs)) : Math.sqrt(Math.max(0, 1 - ((o.orta - t) / o.orta) ** 2.4)), fz = [r() * TAU, r() * TAU, r() * TAU, r() * TAU], bz = o.bozuk ?? 1, egri = (a, t) => 1 + bz * (0.12 * Math.sin(a + fz[0]) + 0.1 * Math.sin(a * 2 + t * 4 + fz[1]) + 0.09 * Math.sin(a * 3 - t * 7 + fz[2])), kume = [];
  // yığınlar: tacın yüzeyine eşit dağılır, bir bölümü içeridedir
  const nD = Math.round(o.kume * (yakin ? 1.25 : 0.85)), W = []; let top = 0; for (let i = 0; i < 64; i++) W.push(top += yari((i + 0.5) / 64) + 0.22);
  for (let i = 0; i < nD; i++) { const h = (i + 0.2 + r() * 0.6) / nD * top, t = (W.findIndex(v => v >= h) + r()) / 64, a = i * 2.39996 + (r() - 0.5) * 0.9, q = o.kr * (0.62 + r() ** 1.4 * 0.72) * (yakin ? 1 : 1.12), u = Math.max(0, yari(t) * R * egri(a, t) - q * 0.72) * (0.84 + r() * 0.26); if (t < 0.16 && u < R * 0.42) continue; kume.push({ c: [Math.cos(a) * u, sinir(alt + t * Y + (r() - 0.5) * 0.05, alt + q * o.yassi * 0.5, 1 - q * o.yassi * 0.82), Math.sin(a) * u], q, dis: 1 }); }
  for (let i = 0, ni = yakin ? 11 : 5; i < ni; i++) { const a = i * 2.39996 + r(), u = R * 0.56 * Math.sqrt((i + 0.5) / ni); kume.push({ c: [Math.cos(a) * u, alt + Y * (0.3 + r() * 0.45), Math.sin(a) * u], q: o.kr * 1.1, dis: 0 }); }
  // gövde ve dallar
  const kb = o.kabuk, g1 = [(r() - 0.5) * 0.03, alt + Y * 0.12, (r() - 0.5) * 0.03], tepe = [g1[0] + (r() - 0.5) * 0.06, alt + Y * 0.72, g1[2] + (r() - 0.5) * 0.06], gr = o.gr;
  m.dal([0, -0.01, 0], [g1[0] * 0.2, 0.05, g1[2] * 0.2], gr * 1.5, gr, yakin ? 7 : 5, kb, 0.55, 0.85); m.dal([g1[0] * 0.2, 0.05, g1[2] * 0.2], g1, gr, gr * 0.72, yakin ? 7 : 5, kb, 0.85, 0.5); m.dal(g1, tepe, gr * 0.7, gr * 0.16, yakin ? 5 : 3, kb, 0.5, 0.4);
  const ana = Array.from({ length: o.dal || 5 }, (_, i, n = o.dal || 5) => { const a = i / n * TAU + r() * 0.7, u = R * (0.5 + r() * 0.16), y0 = kar(g1[1] * 0.8, tepe[1] * 0.8, r() * 0.55), b = [Math.cos(a) * u, Math.min(0.86, y0 + Y * (0.3 + r() * 0.2)), Math.sin(a) * u], s = [g1[0] * 0.7, y0, g1[2] * 0.7]; return { a: s, o: [b[0] * 0.55, kar(y0, b[1], 0.35), b[2] * 0.55], b }; });
  for (const d of ana) m.egri(d.a, d.o, d.b, gr * 0.42, gr * 0.14, yakin ? 3 : 2, yakin ? 4 : 3, kb, 0.55, 0.5);
  if (yakin) for (const k of kume) { let en = null, eu = 9; for (const d of ana) for (const t of [0.45, 0.7, 1]) { const p = V.ara(V.ara(d.a, d.o, t), V.ara(d.o, d.b, t), t), u = V.n(V.c(k.c, p)); if (u < eu) { eu = u; en = p; } } if (eu > 0.02) m.dal(en, k.c, gr * 0.13, gr * 0.04, 3, kb, 0.5, 0.5); }
  m.cekirdek([[C[1] - Y * o.orta * 0.55, R * 0.1], [C[1] - Y * o.orta * 0.3, R * 0.32], [C[1] + Y * 0.08, R * 0.4], [C[1] + Y * (1 - o.orta) * 0.42, R * 0.32], [C[1] + Y * (1 - o.orta) * 0.66, R * 0.08]], yakin ? 8 : 6, V.k(o.renk, 0.5), 0.2);
  for (const k of kume) {
    const dis = V.b([k.c[0], (k.c[1] - C[1]) * R / Y * 1.4 + 0.05, k.c[2]]), ton = tonla(r, o.renk, o.oynak || 0.17, 0.1), acik = 1 + 0.16 * (k.c[1] - C[1]) / Y;
    const isik = p => { const a = V.k(V.c(p, k.c), 1 / k.q), b = [(p[0] - C[0]) / R, (p[1] - C[1]) / (p[1] > C[1] ? Y * (1 - o.orta) : Y * o.orta), (p[2] - C[2]) / R], u = V.n(b); return { n: V.t(V.t(V.k(a, 0.62), V.k(b, 0.6)), [0, 0.16, 0]), ao: kar(0.3, 1, yumusak(0.35, 1.02, u)) * kar(0.66, 1, yumusak(-1, 0.55, b[1])) * kar(0.42, 1, yumusak(-0.95, 0.75, V.nokta(a, V.b([dis[0] * 0.8, dis[1] * 0.8 + 0.75, dis[2] * 0.8])))) }; };
    const nk = Math.round((yakin ? o.kart : o.kart * 0.42) * (k.dis ? 1 : 0.5)), dn = r() * TAU;
    for (let i = 0; i < nk; i++) {
      const y = 1 - 2 * (i + 0.5) / nk, s = Math.sqrt(1 - y * y), a = i * 2.39996 + dn; let d = [Math.cos(a) * s, y, Math.sin(a) * s]; if (k.dis && V.nokta(d, dis) < -0.42) { if (r() < 0.75) continue; d = V.k(d, 0.3); }
      const n = V.t(d, V.k(m.yon(), 0.62)), c = [k.c[0] + d[0] * k.q * 0.6, k.c[1] + d[1] * k.q * 0.6 * o.yassi, k.c[2] + d[2] * k.q * 0.6], b = k.q * o.kb * (0.82 + r() * 0.4) * (yakin ? 1 : 1.42), ust = V.t(V.k(d, 0.6), o.sark ? [0, -o.sark, 0] : m.yon());
      m.kart(c, n, ust, b, b, o.hucre[r() < 0.5 ? 0 : 1], V.k(tonla(r, ton, 0.1, 0.06), acik), isik, V.n([c[0] / R, (c[1] - C[1]) / Y * 2, c[2] / R]));
    }
    if (k.dis) for (let i = 0; i < (yakin ? 3 : 1); i++) { const d = V.b(V.t(dis, V.k(m.yon(), 0.75))), c = V.t(k.c, V.k(d, k.q * (0.82 + r() * 0.26))), b = k.q * o.kb * (0.62 + r() * 0.3) * (yakin ? 1 : 1.3); if (d[1] < -0.25) continue; m.kart(c, V.t(V.x(d, m.yon()), V.k(d, 0.3)), d, b * 0.9, b, o.hucre[1], V.k(tonla(r, ton, 0.1, 0.06), acik * 1.06), isik, 2); }
  }
  return m.bitir();
}
/** Dalları gövdeden kat kat çıkan iğne yapraklı ağaç (karaçam, sedir) */
function katliTac(o, yakin) {
  const m = new Orgu(o.tohum), r = m.r, kb = o.kabuk, K = yakin ? o.kat : Math.round(o.kat * 0.7), gr = o.gr, egik = [(r() - 0.5) * 0.03, 0, (r() - 0.5) * 0.03], gov = y => [egik[0] * y, y, egik[2] * y];
  m.dal([0, -0.01, 0], gov(0.06), gr * 1.35, gr, yakin ? 7 : 5, kb, 0.5, 0.75); m.dal(gov(0.06), gov(0.5), gr, gr * 0.55, yakin ? 7 : 5, kb, 0.7, 0.4); m.dal(gov(0.5), gov(0.96), gr * 0.55, gr * 0.1, yakin ? 5 : 3, kb, 0.4, 0.5);
  m.cekirdek([[o.alt + 0.03, o.R * 0.1], [o.alt + 0.1, o.R * o.profil(0.08) * 0.42], [kar(o.alt, 1, 0.4), o.R * o.profil(0.4) * 0.42], [kar(o.alt, 1, 0.75), o.R * o.profil(0.75) * 0.4], [0.97, 0.004]], yakin ? 7 : 5, V.k(o.renk, 0.7), 0.3);
  for (let k = 0; k < K; k++) {
    const t = (k + 0.3 * r()) / K, y0 = kar(o.alt, 0.965, t ** 0.94), R = o.R * o.profil(t), n = Math.max(3, Math.round((yakin ? o.dal : o.dal * 0.72) * (0.55 + 0.45 * o.profil(t)))), a0 = k * 2.1 + r();
    for (let i = 0; i < n; i++) {
      const a = a0 + (i + (r() - 0.5) * 0.45) / n * TAU, L = R * (0.76 + r() * 0.36), y = y0 + (r() - 0.5) * o.dagit, kalk = kar(o.acAlt, o.acUst, t) + (r() - 0.5) * 0.16, d = [Math.cos(a), 0, Math.sin(a)], yon = V.b([d[0], kalk, d[2]]), bas = gov(y), uc = V.t(bas, V.k(yon, L)); uc[1] = Math.min(0.995, uc[1]);
      if (yakin && L > 0.06) m.dal(bas, V.ara(bas, uc, 0.8), gr * 0.24 * (1 - t * 0.6), gr * 0.05, 3, kb, 0.35, 0.5);
      const ton = tonla(r, o.renk, 0.17, 0.08), isik = p => { const u = Math.hypot(p[0], p[2]) / Math.max(R, 0.02), s = V.nokta(V.c(p, V.ara(bas, uc, 0.6)), [0, 1, 0]) / o.kalin; return { n: [p[0] / Math.max(R, 0.03) * 0.8, 0.42 + s * 0.45, p[2] / Math.max(R, 0.03) * 0.8], ao: kar(0.26, 1, yumusak(0.2, 0.98, u)) * kar(0.52, 1, yumusak(-0.9, 0.7, s)) * kar(0.8, 1, t) }; };
      const parca = yakin ? (L > 0.13 ? 3 : L > 0.06 ? 2 : 1) : L > 0.12 ? 2 : 1, sag = V.b(V.x(yon, [0, 1, 0]));
      for (let q = 0; q < parca; q++) {
        const s = parca === 1 ? 0.66 : 0.38 + 0.5 * q / (parca - 1), c = V.t(V.ara(bas, uc, s), [0, (r() - 0.5) * 0.012, 0]), b = Math.max(o.kart * (yakin ? 1 : 1.35) * (0.82 + r() * 0.35), L * (yakin ? 0.55 : 0.85)) * (parca === 1 && L < 0.05 ? 0.8 : 1), sn = s * L / o.R + 0.2;
        const yn = V.b(V.t(yon, V.k(sag, (r() - 0.5) * 1.1)));
        m.kart(c, V.t([0, 1, 0], V.k(m.yon(), 0.34)), yn, b * o.yayvan, b, o.hucre[r() * 2 | 0], ton, isik, sn);                                          // yatık kart: üstten görünüş
        m.kart(c, V.t(sag, V.k(m.yon(), 0.4)), V.t(yn, [0, 0.35, 0]), b * o.dikey, b * 0.96, o.hucre[r() * 2 | 0], V.k(ton, 0.94), isik, sn);              // dik kart: yandan görünüş
        if (yakin ? q === parca - 1 || r() < 0.45 : q === parca - 1) m.kart(V.t(c, V.k(yon, b * 0.18)), V.t(yon, V.k(m.yon(), 0.5)), [0, 1, 0], b * 0.86, b * o.dikey, o.hucre[r() * 2 | 0], tonla(r, ton, 0.08, 0.05), isik, sn);   // uca bakan kart
      }
    }
  }
  const tep = p => ({ n: [p[0] * 9, 0.7, p[2] * 9], ao: 0.95 }); for (let i = 0; i < (yakin ? 3 : 2); i++) m.kart([egik[0], 0.955, egik[2]], [Math.cos(i * 1.1), 0.1, Math.sin(i * 1.1)], [0, 1, 0], o.kart * 0.62, o.kart * 0.95, o.hucre[0], o.renk, tep, 1);
  return m.bitir();
}
/** Dik, sütun ya da koni biçimli ağaç (servi, mavi servi, kavak) */
function sutunTac(o, yakin) {
  const m = new Orgu(o.tohum), r = m.r, N = yakin ? o.kart : Math.round(o.kart * 0.38), kb = o.kabuk, by = o.kb * (yakin ? 1 : 1.42);
  m.dal([0, -0.01, 0], [0, 0.05, 0], o.gr * 1.35, o.gr, yakin ? 6 : 4, kb, 0.5, 0.75); m.dal([0, 0.05, 0], [0, o.dalli ? 0.9 : 0.3, 0], o.gr, o.gr * (o.dalli ? 0.15 : 0.8), yakin ? 6 : 4, kb, 0.75, 0.4);
  const cy = Array.from({ length: 7 }, (_, i) => { const t = i / 6; return [kar(o.alt + 0.02, 0.965, t), o.R * o.profil(t) * o.ic]; }); m.cekirdek(cy, yakin ? 8 : 6, V.k(o.renk, 0.72), 0.36);
  const top = []; let s = 0; for (let i = 0; i < 64; i++) top.push(s += o.profil((i + 0.5) / 64) + 0.16);
  const obek = Array.from({ length: 14 }, () => [r() * TAU, r(), 0.84 + r() * 0.34, tonla(r, o.renk, 0.15, 0.07)]);  // yüzeyi düz boru gibi durmasın: kabarık öbekler
  for (let i = 0; i < N; i++) {
    const h = (i + r()) / N * s, t = sinir((top.findIndex(v => v >= h) + r()) / 64), a = i * 2.39996 + (r() - 0.5) * 0.5, d = [Math.cos(a), 0, Math.sin(a)]; let ob = obek[0], ou = 9; for (const q of obek) { const u = Math.hypot(Math.sin((a - q[0]) / 2) * 1.6, (t - q[1]) * 2.6); if (u < ou) { ou = u; ob = q; } }
    const Rt = o.R * o.profil(t) * ob[2], b = by * (0.75 + r() * 0.5) * (0.42 + 0.58 * o.profil(t)), y = kar(o.alt, 1, t), c = [d[0] * Rt * 0.8, Math.min(y, 0.985 - b * 0.3), d[2] * Rt * 0.8], ao = kar(0.72, 1, yumusak(1.2, 0.2, ou)) * kar(0.74, 1, yumusak(0, 0.35, t));
    const isik = p => { const u = Math.hypot(p[0], p[2]) / Math.max(o.R * o.profil(sinir((p[1] - o.alt) / (1 - o.alt))), 0.012), q = (p[1] - c[1]) / b; return { n: [p[0] / Math.max(Rt, 0.01) * 0.85, 0.2 + q * 0.5 + 0.25 * t, p[2] / Math.max(Rt, 0.01) * 0.85], ao: ao * kar(0.42, 1, yumusak(0.45, 1.02, u)) * kar(0.68, 1, yumusak(-0.5, 0.35, q)) }; };
    m.kart(c, V.t(V.k(d, 1), V.k(m.yon(), o.dagin)), V.t([0, 1, 0], V.k(d, o.ac + (r() - 0.5) * 0.2)), b * o.en, b, o.hucre[r() * 2 | 0], tonla(r, ob[3], 0.09, 0.05), isik, 1);
  }
  const tep = () => ({ n: [0, 1, 0], ao: 1 }); for (let i = 0; i < 2; i++) m.kart([0, 0.965, 0], [Math.cos(i * 1.57), 0, Math.sin(i * 1.57)], [0, 1, 0], by * o.en * 0.3, by * 0.72, o.hucre[0], o.renk, tep, 1);
  return m.bitir();
}
const KABUK = { cinar: [0.3, 0.27, 0.2], koyu: [0.13, 0.1, 0.075], gri: [0.2, 0.17, 0.14], cam: [0.17, 0.12, 0.09], servi: [0.16, 0.12, 0.09] };
// Çeşitler; sıra, uzak görüntü atlasındaki yerdir. boy: verideki boya uygulanan çarpan.
export const CESIT = [
  { ad: 'çınar', kur: yuvarlakTac, boy: 1.12, o: { tohum: 11, alt: 0.2, orta: 0.42, ustUs: 2, R: 0.43, kume: 36, kr: 0.135, yassi: 0.82, kart: 17, kb: 1.42, gr: 0.027, hucre: H.cinar, renk: [0.1, 0.151, 0.046], kabuk: KABUK.cinar } },
  { ad: 'çınar, geniş', kur: yuvarlakTac, boy: 1, o: { tohum: 29, alt: 0.24, orta: 0.38, ustUs: 2.3, R: 0.5, kume: 38, kr: 0.145, yassi: 0.74, kart: 16, kb: 1.42, gr: 0.03, dal: 6, hucre: H.cinar, renk: [0.111, 0.151, 0.049], kabuk: KABUK.cinar } },
  { ad: 'akasya', kur: yuvarlakTac, boy: 1.02, o: { tohum: 47, alt: 0.27, orta: 0.52, ustUs: 2, R: 0.38, kume: 27, kr: 0.128, yassi: 0.72, kart: 15, kb: 1.55, gr: 0.02, hucre: H.bilesik, sark: 0.6, renk: [0.119, 0.176, 0.057], kabuk: KABUK.koyu, oynak: 0.2 } },
  { ad: 'dişbudak', kur: yuvarlakTac, boy: 1.16, o: { tohum: 53, alt: 0.19, orta: 0.45, ustUs: 1.7, R: 0.33, kume: 34, kr: 0.115, yassi: 0.95, kart: 16, kb: 1.5, gr: 0.022, hucre: H.bilesik, renk: [0.073, 0.127, 0.043], kabuk: KABUK.gri } },
  { ad: 'at kestanesi', kur: yuvarlakTac, boy: 1.05, o: { tohum: 71, alt: 0.17, orta: 0.4, ustUs: 1.85, R: 0.39, kume: 38, kr: 0.122, yassi: 0.86, kart: 17, kb: 1.45, gr: 0.027, hucre: H.kestane, renk: [0.062, 0.111, 0.036], kabuk: KABUK.koyu } },
  { ad: 'süs eriği', kur: yuvarlakTac, boy: 0.74, o: { tohum: 83, alt: 0.22, orta: 0.46, ustUs: 2, R: 0.42, kume: 26, kr: 0.14, yassi: 0.85, kart: 16, kb: 1.45, gr: 0.022, hucre: H.kucuk, renk: [0.105, 0.042, 0.046], kabuk: KABUK.koyu, gecir: 0.8 } },
  { ad: 'kavak', kur: sutunTac, boy: 1.75, o: { tohum: 97, alt: 0.07, R: 0.115, profil: t => t < 0.34 ? 0.5 + 0.5 * Math.sin(t / 0.34 * Math.PI / 2) : Math.max(0, 1 - ((t - 0.34) / 0.66) ** 1.7) ** 0.85, kart: 620, kb: 0.1, en: 0.72, ic: 0.55, dagin: 0.75, ac: 0.3, gr: 0.014, dalli: true, gecir: 0.9, ruzgar: 1, hucre: H.kucuk, renk: [0.095, 0.151, 0.057], kabuk: KABUK.gri } },
  { ad: 'karaçam', kur: katliTac, boy: 1.05, o: { tohum: 103, alt: 0.11, R: 0.25, profil: t => Math.min(1, 0.72 + t * 2.2) * (1 - t) ** 0.72, kat: 15, dal: 7.5, dagit: 0.03, acAlt: 0.02, acUst: 0.75, kalin: 0.055, kart: 0.135, yayvan: 0.95, dikey: 0.82, gr: 0.02, hucre: H.cam, renk: [0.053, 0.09, 0.039], kabuk: KABUK.cam } },
  { ad: 'karaçam, yaşlı', kur: yuvarlakTac, boy: 1.2, o: { tohum: 127, alt: 0.33, orta: 0.42, ustUs: 2.2, R: 0.3, kume: 23, kr: 0.115, yassi: 0.58, kart: 17, kb: 1.5, gr: 0.022, dal: 6, hucre: H.cam, sark: -0.8, renk: [0.057, 0.096, 0.042], kabuk: [0.17, 0.115, 0.083], gecir: 0.3 } },
  { ad: 'sedir', kur: katliTac, boy: 1.12, o: { tohum: 131, alt: 0.09, R: 0.35, profil: t => Math.min(1, 0.8 + t * 1.6) * (1 - t) ** 0.85, kat: 12, dal: 8, dagit: 0.016, acAlt: -0.04, acUst: 0.42, kalin: 0.04, kart: 0.15, yayvan: 1.05, dikey: 0.42, gr: 0.022, hucre: H.sedir, renk: [0.065, 0.105, 0.076], kabuk: KABUK.gri } },
  { ad: 'mavi servi', kur: sutunTac, boy: 1, o: { tohum: 149, alt: 0.04, R: 0.2, profil: t => Math.min(1, 0.7 + t * 2.6) * (1 - t) ** 0.8, kart: 520, kb: 0.125, en: 0.85, ic: 0.66, dagin: 0.7, ac: 0.42, gr: 0.018, gecir: 0.2, ruzgar: 0.4, hucre: H.mavi, renk: [0.095, 0.135, 0.124], kabuk: KABUK.servi } },
  { ad: 'servi', kur: sutunTac, boy: 1.12, o: { tohum: 163, alt: 0.03, R: 0.078, profil: t => Math.min(1, 0.72 + t * 2.4) * Math.max(0, 1 - t ** 2.2) ** 0.75, kart: 460, kb: 0.1, en: 0.6, ic: 0.74, dagin: 0.62, ac: 0.12, gr: 0.012, gecir: 0.15, ruzgar: 0.5, hucre: H.servi, renk: [0.048, 0.082, 0.039], kabuk: KABUK.servi } }
];
// Verideki üç türden çeşide: [çeşit, pay]. Mezarlıktaki (servi komşusu) iğne yapraklılarda mavi servi ve yaşlı çam çoktur.
const PAY = [[[0, 24], [1, 13], [2, 20], [3, 17], [4, 15], [5, 4], [6, 7]], [[7, 42], [8, 22], [9, 24], [10, 12]], [[11, 82], [10, 18]]], MEZAR = [[7, 28], [8, 26], [9, 16], [10, 30]];
const karma = (a, b, c = 0) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 1274126177); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const sec = (pay, v) => { let t = 0; for (const p of pay) t += p[1]; v *= t; for (const p of pay) if ((v -= p[1]) < 0) return p[0]; return pay[0][0]; };
/** Yan yana ağaçların çoğu aynı çeşittir (yol boyu dikimler), arada başkaları olur */
function cesitSec(tur, x, z, mezar) { const pay = tur === 1 && mezar ? MEZAR : PAY[tur], a = karma(x * 2, z * 2, 5); return sec(pay, tur !== 2 && !mezar && a < 0.62 ? karma(Math.floor(x / 95), Math.floor(z / 95), 11 + tur) : karma(x * 2, z * 2, 17)); }

// ---------- gölgelendirici parçaları ----------
const DEMET = 64, KOSE = DEMET * 4, EN = 1024, KATKAY = 4096;     // demet: tek örnekte çizilen dörtgen sayısı; EN: veri dokularının genişliği
const YONLER = 12, EGIMLER = [0, 0.28, 0.6, 1.02, Math.PI / 2], SUTUN = 4, SATIR = 3, KAREX = 48, KAREY = 64, UZAKMIP = 5, PAYI = 0.94, f1 = v => v.toFixed(1);
const U = { yaprakDoku: { value: null }, uzakRenk: { value: null }, uzakNormal: { value: null }, agKose: { value: null }, agYer: { value: null }, agKok: { value: new THREE.Vector3() }, agOran: { value: 1 }, agCoklu: { value: 1 },
  agUzak: { value: new THREE.Vector4(120, 140, 300, 340) }, agSon: { value: new THREE.Vector2(4500, 5200) }, agOlcu: { value: CESIT.map(() => new THREE.Vector2(0.4, 0.5)) } };
const BENEK_GLSL = 'float agBenek() { return fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); }';
// Ağaç kaydı: x, z (float), y + boy (16 + 16 bit), çeşit + dönüş + genişlik + ton (4 x 8 bit)
const YER_GLSL = /* glsl */`
  uniform highp usampler2D agYer; uniform vec3 agKok; uniform float agOran;
  vec3 agP, agTon; float agBo, agEn, agC, agS; int agCes; bool agVar;
  void agOku(int i) {
    uvec4 v = texelFetch(agYer, ivec2(i & ${EN - 1}, i >> ${Math.log2(EN)}), 0); vec4 t = vec4(uvec4(v.w, v.w >> 8, v.w >> 16, v.w >> 24) & 255u) / 255.0;
    agP = vec3(uintBitsToFloat(v.x), float(v.z & 65535u) / 32.0 - 500.0, uintBitsToFloat(v.y)) - agKok; agBo = float(v.z >> 16) / 2000.0; agEn = agBo * (0.86 + t.z * 0.34); agCes = int(v.w & 127u); agC = cos(t.y * 6.2831853); agS = sin(t.y * 6.2831853);
    agTon = mix(vec3(0.80, 0.86, 0.74), vec3(1.22, 1.13, 0.98), t.w) * mix(0.9, 1.1, fract(t.y * 7.0 + t.z * 5.0));
    agVar = agBo > 0.0 && ((v.w & 128u) != 0u || float(((v.w >> 8) * 157u + (v.w >> 24) * 59u) & 255u) < agOran * 256.0);
  }`;
// Biçim köşesi: konum (3 x 16 bit), normal (sekizyüzlü 2 x 8), doku (2 x 16), renk + koyulaşma (4 x 8)
const KOSE_GLSL = /* glsl */`
  uniform highp usampler2D agKose; vec3 kP, kN; vec2 kU; vec4 kR; float kYap;
  void koseOku(int k) {
    uvec4 v = texelFetch(agKose, ivec2(k & ${EN - 1}, k >> ${Math.log2(EN)}), 0); kP = vec3(uvec3(v.x & 65535u, v.x >> 16, v.y & 65535u)) / 65535.0 * 3.0 - 1.5; kU = vec2(uvec2(v.z & 65535u, v.z >> 16)) / 65535.0; kR = vec4(uvec4(v.w, v.w >> 8, v.w >> 16, v.w >> 24) & 255u) / 255.0; kR.rgb *= kR.rgb;
    vec2 n = vec2(uvec2((v.y >> 16) & 255u, v.y >> 24)) / 127.5 - 1.0; kN = vec3(n.x, 1.0 - abs(n.x) - abs(n.y), n.y); float t = max(-kN.y, 0.0); kN.x += kN.x >= 0.0 ? -t : t; kN.z += kN.z >= 0.0 ? -t : t; kN = normalize(kN); kYap = kU.x > 0.75 && kU.y > 0.75 ? 0.0 : 1.0;
  }`;
// Yaprağın ışığı: ışık kümeden dolanır, içeride kararır, güneşe karşı bakınca yaprağın içinden geçer. Güneşin gölgesi (iki yüzde de) atmosfer.js'te bir kez okunur: burada ikinci kez okunsaydı Direct3D iki okumayı da her pikselde yapardı
const ISIK_GLSL = /* glsl */`
  float agAo = 1.0, agGecir = 0.0, agYaprak = 1.0, agOz = 0.0; vec3 agSis = vec3(0.0);
  void RE_Direct_Agac( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
    vec3 L = directLight.direction, renk = directLight.color; float nl = dot( geometryNormal, L );
    float sar = 0.3 * agYaprak, d = max( 0.0, ( nl + sar ) / ( 1.0 + sar ) ) * mix( mix( 0.24, 0.55, agOz ), mix( 1.0, 1.12, agOz ), agAo );
    float ark = max( dot( - geometryViewDir, L ), 0.0 ); ark *= ark; ark *= ark;
    vec3 gecen = material.diffuseColor * vec3( 1.35, 1.5, 0.5 ) * ( 0.3 * max( 0.0, 0.35 - nl ) + 0.8 * ark ) * agAo * agGecir;
    reflectedLight.directDiffuse += renk * RECIPROCAL_PI * ( material.diffuseColor * d + gecen );
  }
  #undef RE_Direct
  #define RE_Direct RE_Direct_Agac`;
/** Hazır Lambert malzemesini ağaca uyarlar; sis, gölge, ton eşleme ve öteki ortak parçalar olduğu gibi kalır */
function isikYamasi(s, yakin) {
  const p = THREE.ShaderChunk.shadowmap_pars_fragment, golge = /float golgeHesapla\( vec3 \w+, vec3 \w+ \)/.test(p), oz = yakin && golge && p.includes('directionalShadowMatrix[ 2 ]');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${golge ? '#define AGAC_GOLGE' : ''}\n${BENEK_GLSL}\n${yakin ? 'vec2 vKay;' : 'varying vec2 vKay;'}`)
    .replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n' + ISIK_GLSL)
    // Ağaç kendi kartının gölgesinde kalmasın: gölge, tacın güneşe bakan yüzünden okunur. Komşu ağaç ve binaların gölgesi düşer.
    .replace('#include <lights_fragment_begin>', `#ifdef USE_FOG\n agSis = vSisIsin;\n #if NUM_DIR_LIGHTS > 0\n { vec3 gy = ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz; float gk = vKay.x * length( gy.xz ) + vKay.y * abs( gy.y );${oz ? '\n #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 2\n vec2 e2 = abs( ( directionalShadowMatrix[ 2 ] * vec4( vSisIsin + cameraPosition, 1.0 ) ).xy - 0.5 ) * 2.0; agOz = 1.0 - smoothstep( 0.82, 0.97, max( e2.x, e2.y ) );\n #endif\n' : ''} agSis += gy * mix( gk, 0.18, agOz ); }\n #endif\n #define vSisIsin agSis\n#endif\n#include <lights_fragment_begin>\n#ifdef USE_FOG\n #undef vSisIsin\n#endif`)
    .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.indirectDiffuse *= mix( 0.42, 1.0, agAo );');
}
// Alfa yalnızca kenar yumuşatma örneklerini seçer; hedefin alfasına yazılmaz (yazılsa sayfanın zemini görünürdü)
const YAPRAKLI = { side: THREE.DoubleSide, alphaToCoverage: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
const YOK = 'gl_Position = vec4(2.0, 2.0, 2.0, 1.0);';
// Köşeden piksele taşınan her vec4, yüz binlerce köşede milisaniyeler tutar (hesabın kendisinden pahalıdır). Bu yüzden bakış konumu sis ışınından bulunur,
// normal iki sayıya açılır (altı tam aşağı bakan yüzler dışında kesintisizdir), ağaca ya da karta özgü değerler tek tam sayı yuvasında taşınır.
export const NORMAL_GLSL = 'vec2 nAc(vec3 n) { return n.xz / (1.0 + max(n.y, -0.9)); } vec3 nTopla(vec2 p) { float d = dot(p, p); return vec3(2.0 * p.x, 1.0 - d, 2.0 * p.y) / (1.0 + d); }';
export const BAKIS_GLSL = 'bakisYer = -(viewMatrix * vec4(vSisIsin, 0.0)).xyz;';
/** Lambert malzemesinde vViewPosition ara değerini kaldırır; BAKIS_GLSL ilk kullanımdan önce çalışmalıdır (map_fragment). Sisli sahne ister. */
export function bakisYok(s) { const p = THREE.ShaderChunk.lights_lambert_pars_fragment, a = 'varying vec3 vViewPosition;'; if (!p.includes(a)) throw new Error('three.js sürümü değişmiş: vViewPosition bulunamadı'); s.fragmentShader = s.fragmentShader.replace('#include <lights_lambert_pars_fragment>', () => p.replace(a, 'vec3 bakisYer;\n#define vViewPosition bakisYer')); }

/** Yakın ve orta düzey: aDemet = (ağaç sırası, biçim demeti + düzey * ${KATKAY}) */
function yakinMalzeme() {
  const m = new THREE.MeshLambertMaterial(YAPRAKLI); m.customProgramCacheKey = () => 'agac-yakin';
  const ek = `const vec2 AGEK[${CESIT.length}] = vec2[](${CESIT.map(c => `vec2(${(c.o.gecir ?? (c.kur === katliTac ? 0.3 : 1)).toFixed(2)}, ${(c.o.ruzgar ?? (c.kur === katliTac ? 0.4 : 0.65)).toFixed(2)})`)});`;   // ışık geçirme, rüzgâra yatkınlık
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec2 aDemet; uniform vec4 agUzak; uniform float evren[8]; varying vec4 vKart; varying float vAo; flat varying uvec4 vSabit; ${NORMAL_GLSL} ${ek}\n${YER_GLSL}\n${KOSE_GLSL}`)
      .replace('#include <beginnormal_vertex>', `int agD = int(aDemet.y + 0.5); agOku(int(aDemet.x + 0.5)); koseOku((agD & ${KATKAY - 1}) * ${KOSE} + gl_VertexID); vec3 objectNormal = vec3(kN.x * agC - kN.z * agS, kN.y, kN.x * agS + kN.z * agC);`)
      .replace('#include <begin_vertex>', `
        vec3 q = kP * vec3(agEn, agBo, agEn), transformed = vec3(q.x * agC - q.z * agS, q.y, q.x * agS + q.z * agC) + agP;
        float uz = distance(cameraPosition, agP + agKok + vec3(0.0, agBo * 0.5, 0.0));
        // salınım 60-110 m'de söner: ötede bir pikselden küçüktür, köşe başına dört sinüs boşa gider
        float ry = 1.0 - smoothstep(60.0, 110.0, uz); if (ry > 0.0) { float t = evren[6], w = ry * AGEK[agCes].y * agBo * clamp(kP.y * 1.2, 0.0, 1.0) * mix(0.3, 1.0, kYap); vec2 f = (agP.xz + agKok.xz) * 0.045; transformed.xz += w * (0.011 * vec2(sin(t * 1.1 + f.x + f.y), cos(t * 0.83 + f.y - f.x * 0.6)) + 0.0035 * vec2(sin(t * 4.3 + kP.y * 19.0 + kP.x * 31.0 + f.x * 9.0), cos(t * 3.7 + kP.x * 23.0 + kP.z * 29.0))); }
        vec3 vGec = vec3(smoothstep(agUzak.x, agUzak.y, uz), smoothstep(agUzak.z, agUzak.w, uz), float(agD >> 12)); vKart = vec4(kU, nAc(objectNormal)); vAo = kR.a;
        vSabit = uvec4(packHalf2x16(kR.rg * ${RENKUST.toFixed(2)} * mix(vec2(1.0), agTon.rg, kYap)), packHalf2x16(vec2(kR.b * ${RENKUST.toFixed(2)} * mix(1.0, agTon.b, kYap), kYap * AGEK[agCes].x)), packUnorm2x16(vGec.xy), packHalf2x16(vec2(agEn * 0.42, agBo * 0.52)) & 0xfffefffeu | uint(agD >> 12) | uint(kYap) << 16);`)
      .replace('#include <fog_vertex>', `#include <fog_vertex>\n if (vGec.z < 0.5 ? vGec.x >= 1.0 : (vGec.x <= 0.0 || vGec.y >= 1.0)) ${YOK}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D yaprakDoku; uniform float agCoklu; varying vec4 vKart; varying float vAo; flat varying uvec4 vSabit; ' + NORMAL_GLSL)
      .replace('#include <map_fragment>', `
        ${BAKIS_GLSL} vec2 vYap = vec2(float(vSabit.w >> 16 & 1u), unpackHalf2x16(vSabit.y).y), vGec = unpackUnorm2x16(vSabit.z); bool orta = (vSabit.w & 1u) != 0u; vKay = unpackHalf2x16(vSabit.w & 0xfffefffeu);
        vec4 yd = texture2D(yaprakDoku, vKart.xy); { vec3 gn = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))); yd.a *= mix(1.0, smoothstep(0.06, 0.34, abs(dot(gn, normalize(vViewPosition)))), vYap.x); } float bn = agBenek(), ye = max(fwidth(yd.a), 0.001); if (orta ? bn >= vGec.x || bn < vGec.y : bn < vGec.x) discard;
        float al = agCoklu < 0.5 ? step(0.5, yd.a) : clamp((yd.a - 0.5) / ye + 0.5, 0.0, 1.0); if (al < 0.04) discard;
        diffuseColor = vec4(yd.rgb * 2.0 * vec3(unpackHalf2x16(vSabit.x), unpackHalf2x16(vSabit.y).x), al);`)
      .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize((viewMatrix * vec4(nTopla(vKart.zw), 0.0)).xyz); vec3 nonPerturbedNormal = normal; agAo = vAo; agYaprak = vYap.x; agGecir = vYap.y;');
    isikYamasi(s, true); bakisYok(s);
  };
  const d = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }); d.customProgramCacheKey = () => 'agac-ozgolge';
  d.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec2 aDemet; varying vec2 vDoku;\n${YER_GLSL}\n${KOSE_GLSL}`).replace('#include <begin_vertex>', `agOku(int(aDemet.x + 0.5)); koseOku((int(aDemet.y + 0.5) & ${KATKAY - 1}) * ${KOSE} + gl_VertexID); vDoku = kU; vec3 q = kP * vec3(agEn, agBo, agEn), transformed = vec3(q.x * agC - q.z * agS, q.y, q.x * agS + q.z * agC) + agP;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D yaprakDoku; varying vec2 vDoku;').replace('#include <map_fragment>', 'if (texture2D(yaprakDoku, vDoku).a < 0.5) discard;').replace('#include <alphatest_fragment>', '');
  };
  return { m, d };
}

// Uzak düzey: göze dönen kart, en yakın dört yönün görüntüsünü karıştırır. aDemet = 64 ağaçlık öbeğin sırası
const KART_GLSL = /* glsl */`
  attribute float aDemet; uniform vec2 agOlcu[${CESIT.length}]; varying vec2 vKonum; flat varying vec4 vKare; flat varying vec3 vPay; flat varying vec2 vDon; ${YER_GLSL}
  void agBasla() { agOku(int(aDemet + 0.5) * ${DEMET} + (gl_VertexID >> 2)); }
  vec3 agKart(vec3 bak) {                         // bak: ağaçtan göze birim yön (dünya); dönüş: kartın köşesi, ağacın tabanına göre
    int k = gl_VertexID & 3; vec2 ks = vec2(k == 1 || k == 2 ? 1.0 : -1.0, k > 1 ? 1.0 : -1.0), o = agOlcu[agCes]; float e = asin(clamp(bak.y, 0.0, 1.0)), yat = max(length(bak.xz), 1e-4);
    vec3 sag = vec3(bak.z, 0.0, -bak.x) / yat, ust = cross(bak, sag);
    float el = e < 0.28 ? e / 0.28 : e < 0.6 ? 1.0 + (e - 0.28) / 0.32 : e < 1.02 ? 2.0 + (e - 0.6) / 0.42 : 3.0 + (e - 1.02) / 0.5508; el = min(el, 3.9999);
    vec2 d = vec2(bak.x * agC + bak.z * agS, -bak.x * agS + bak.z * agC); float az = fract(atan(d.x, d.y) / 6.2831853 + 1.0) * ${f1(YONLER)}; if (az >= ${f1(YONLER)}) az = 0.0;
    vKare = vec4(floor(az), mod(floor(az) + 1.0, ${f1(YONLER)}), floor(el), min(floor(el) + 1.0, 4.0)); vPay = vec3(smoothstep(0.15, 0.85, fract(az)), smoothstep(0.1, 0.9, fract(el)), float(agCes)); vDon = vec2(agC, agS);
    vKonum = ks; return sag * ks.x * o.x * agEn + ust * ks.y * (o.y * agBo * cos(e) + o.x * agEn * sin(e)) + vec3(0.0, agBo * 0.5, 0.0);
  }`;
const ORNEK_GLSL = /* glsl */`
  varying vec2 vKonum; flat varying vec4 vKare; flat varying vec3 vPay; flat varying vec2 vDon; uniform sampler2D uzakRenk, uzakNormal;
  vec2 agKare(float i, float j) { vec2 h = vec2(mod(vPay.z, ${f1(SUTUN)}), floor(vPay.z / ${f1(SUTUN)})); return (h + (vec2(i, j) + vKonum * ${(PAYI / 2).toFixed(3)} + 0.5) / vec2(${f1(YONLER)}, ${f1(EGIMLER.length)})) / vec2(${f1(SUTUN)}, ${f1(SATIR)}); }`;

function uzakMalzeme() {
  const m = new THREE.MeshLambertMaterial(YAPRAKLI); m.customProgramCacheKey = () => 'agac-uzak';
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${KART_GLSL}\nuniform vec4 agUzak; uniform vec2 agSon; varying vec2 vKay; flat varying vec2 vGec; varying vec3 vTon;`).replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);')
      .replace('#include <begin_vertex>', `
        agBasla(); vec3 agV = cameraPosition - agP - agKok - vec3(0.0, agBo * 0.5, 0.0); float uz = length(agV);
        vGec = vec2(smoothstep(agUzak.z, agUzak.w, uz), 1.0 - smoothstep(agSon.x, agSon.y, uz)); vTon = agTon; vKay = vec2(agEn * 0.42, agBo * 0.52);
        vec3 transformed = agP + agKart(agV / max(uz, 0.01));`)
      .replace('#include <fog_vertex>', `#include <fog_vertex>\n if (!agVar || vGec.x <= 0.0 || vGec.y <= 0.0) ${YOK}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${ORNEK_GLSL}\nuniform float agCoklu; flat varying vec2 vGec; varying vec3 vTon;`)
      .replace('#include <map_fragment>', `
        vec2 k0 = agKare(vKare.x, vKare.z), k1 = agKare(vKare.y, vKare.z), k2 = agKare(vKare.x, vKare.w), k3 = agKare(vKare.y, vKare.w), gx = dFdx(k0), gy = dFdy(k0); vec4 w = vec4((1.0 - vPay.x) * (1.0 - vPay.y), vPay.x * (1.0 - vPay.y), (1.0 - vPay.x) * vPay.y, vPay.x * vPay.y), ur = vec4(0.0), un = vec4(0.0);
        if (w.x > 0.02) { ur += w.x * textureGrad(uzakRenk, k0, gx, gy); un += w.x * textureGrad(uzakNormal, k0, gx, gy); } if (w.y > 0.02) { ur += w.y * textureGrad(uzakRenk, k1, gx, gy); un += w.y * textureGrad(uzakNormal, k1, gx, gy); }
        if (w.z > 0.02) { ur += w.z * textureGrad(uzakRenk, k2, gx, gy); un += w.z * textureGrad(uzakNormal, k2, gx, gy); } if (w.w > 0.02) { ur += w.w * textureGrad(uzakRenk, k3, gx, gy); un += w.w * textureGrad(uzakNormal, k3, gx, gy); }
        float bn = agBenek(), al = ur.a; if (bn >= vGec.x || fract(bn * 7.13) >= vGec.y || al < 0.03) discard; vec3 ur0 = ur.rgb / al; un /= al;
        if (agCoklu < 0.5) { if (al < 0.28 + 0.4 * fract(bn * 3.7)) discard; al = 1.0; } else al = clamp(al * 1.25 - 0.08, 0.0, 1.0);
        diffuseColor = vec4(ur0 * ${RENKUST.toFixed(2)} * vTon, al);`)
      .replace('#include <normal_fragment_begin>', 'vec3 nt = un.xyz * 2.0 - 1.0; nt = normalize(vec3(nt.x * vDon.x - nt.z * vDon.y, nt.y, nt.x * vDon.y + nt.z * vDon.x)); float faceDirection = 1.0; vec3 normal = normalize((viewMatrix * vec4(nt, 0.0)).xyz); vec3 nonPerturbedNormal = normal; agAo = clamp(un.w, 0.0, 1.0); agGecir = 0.75;');
    isikYamasi(s, false);
  };
  // gölge: kart ışığa döner, yaprağın biçimi uzak görüntüden kesilir
  const d = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }); d.customProgramCacheKey = () => 'agac-golge';
  d.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${KART_GLSL}`).replace('#include <begin_vertex>', 'agBasla(); vec3 transformed = agP + agKart(normalize(vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2])));').replace(/}\s*$/, `if (!agVar) ${YOK} }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${BENEK_GLSL}\n${ORNEK_GLSL}`).replace('#include <map_fragment>', 'if (texture2D(uzakRenk, agKare(vPay.x < 0.5 ? vKare.x : vKare.y, vPay.y < 0.5 ? vKare.z : vKare.w)).a < 0.3 + 0.35 * agBenek()) discard;').replace('#include <alphatest_fragment>', '');
  };
  return { m, d };
}

// ---------- uzak görüntülerin çekilmesi ----------
export const birak = t => { t.onUpdate = () => { t.onUpdate = null; if (t.image) t.image.data = null; if (t.mipmaps) for (const m of t.mipmaps) m.data = null; }; return t; };   // karta yüklenince bellekteki kopya gider
const tamEkran = (uniforms, fragmentShader, konum = 'uv') => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, toneMapped: false, blending: THREE.NoBlending, uniforms, fragmentShader, vertexShader: `uniform vec2 h; out vec2 vU; void main() { vU = uv; vec2 k = ${konum}; gl_Position = vec4(k * 2.0 - 1.0, 0.5, 1.0); }` });
/** Dokuyu ekran kartında S3TC (DXT5) biçimine çevirir: piksel başına 4 yerine 1 bayt. Çizicinin hedefi çağırana aittir. */
function sikistir(cizer, doku, en, boy, kat, renkli, kare, kam) {
  const rt = new THREE.WebGLRenderTarget(en / 4, boy / 4, { format: THREE.RGBAIntegerFormat, type: THREE.UnsignedIntType, internalFormat: 'RGBA32UI', minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false }), mip = [];
  const m = tamEkran({ doku: { value: doku }, kat: { value: 0 } }, `uniform sampler2D doku; uniform int kat; in vec2 vU; layout(location = 0) out highp uvec4 o0;
    void main() {
      ivec2 b = ivec2(gl_FragCoord.xy) * 4; vec4 p[16]; vec3 ort = vec3(0.0); float a0 = 0.0, a1 = 1.0;
      for (int i = 0; i < 16; i++) { vec4 q = clamp(texelFetch(doku, b + ivec2(i & 3, i >> 2), kat), 0.0, 1.0); ${renkli ? 'q.rgb = mix(q.rgb * 12.92, 1.055 * pow(q.rgb, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, q.rgb));' : ''} p[i] = q; ort += q.rgb / 16.0; a0 = max(a0, q.a); a1 = min(a1, q.a); }
      mat3 K = mat3(0.0); for (int i = 0; i < 16; i++) { vec3 d = p[i].rgb - ort; K += outerProduct(d, d); }
      vec3 v = vec3(1.0, 1.1, 0.9); for (int i = 0; i < 6; i++) { v = K * v; v /= max(max(abs(v.x), max(abs(v.y), abs(v.z))), 1e-9); } float l = length(v); v = l > 0.5 ? v / l : vec3(0.57735);
      float t0 = -9.0, t1 = 9.0; for (int i = 0; i < 16; i++) { float t = dot(p[i].rgb - ort, v); t0 = max(t0, t); t1 = min(t1, t); } float ic = (t0 - t1) / 24.0; const vec3 S = vec3(31.0, 63.0, 31.0);
      uvec3 e0 = uvec3(clamp(ort + v * (t0 - ic), 0.0, 1.0) * S + 0.5), e1 = uvec3(clamp(ort + v * (t1 + ic), 0.0, 1.0) * S + 0.5); uint c0 = e0.x << 11 | e0.y << 5 | e0.z, c1 = e1.x << 11 | e1.y << 5 | e1.z; if (c0 < c1) { uint q = c0; c0 = c1; c1 = q; uvec3 r = e0; e0 = e1; e1 = r; }
      vec3 r1 = vec3(e1) / S, fark = vec3(e0) / S - r1; float uz = dot(fark, fark); uint A0 = uint(a0 * 255.0 + 0.5), A1 = uint(a1 * 255.0 + 0.5), ri = 0u; uvec2 A = uvec2(A0 | A1 << 8, 0u); float ab = float(A1) / 255.0, af = float(A0 - A1) / 255.0;
      for (int i = 0; i < 16; i++) {
        if (uz > 0.0) { int q = int(clamp(dot(p[i].rgb - r1, fark) / uz, 0.0, 1.0) * 3.0 + 0.5); ri |= (q == 3 ? 0u : q == 0 ? 1u : q == 2 ? 2u : 3u) << (i * 2); }
        if (A0 > A1) { int q = int(clamp((p[i].a - ab) / af, 0.0, 1.0) * 7.0 + 0.5), y = 16 + i * 3; uint n = q == 7 ? 0u : q == 0 ? 1u : uint(8 - q); if (y < 32) { A.x |= n << y; if (y > 29) A.y |= n >> (32 - y); } else A.y |= n << (y - 32); }
      }
      o0 = uvec4(A, c0 | c1 << 16, ri);
    }`), sahne = new THREE.Scene(); kare.material = m; sahne.add(kare);
  for (let i = 0; i < kat; i++) { const w = (en >> i) / 4, h = (boy >> i) / 4, v = new Uint32Array(w * h * 4); m.uniforms.kat.value = i; rt.viewport.set(0, 0, w, h); cizer.setRenderTarget(rt); cizer.render(sahne, kam); cizer.readRenderTargetPixels(rt, 0, 0, w, h, v); mip.push({ data: new Uint8Array(v.buffer), width: en >> i, height: boy >> i }); }
  rt.dispose(); m.dispose(); return dxt({ en, boy, mip: mip.map(q => q.data) }, renkli, doku.anisotropy);
}
function dxt({ en, boy, mip }, renkli, sus) { const t = new THREE.CompressedTexture(mip.map((data, i) => ({ data, width: en >> i, height: boy >> i })), en, boy, THREE.RGBA_S3TC_DXT5_Format); t.colorSpace = renkli ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = sus; t.needsUpdate = true; return birak(t); }
/** Her çeşidi 12 yön x 5 yükseklikten çizip iki atlasa koyar: renk (alfa çarpılmış) ve normal + içeri koyulaşma; atlasları ve yaprak dokusunu sıkıştırır. Çizicinin durumunu geri verir. */
function uzakPisir(cizer, bicim, indis, kaydet = null) {
  const KT = 4, ne = EGIMLER.length, EN2 = SUTUN * YONLER * KAREX, BOY2 = SATIR * ne * KAREY, SUZ = { count: 2, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }, kam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sahne = new THREE.Scene();
  const ara = new THREE.WebGLRenderTarget(YONLER * KAREX * KT, KAREY * KT, { ...SUZ, generateMipmaps: true }), hedef = new THREE.WebGLRenderTarget(EN2, BOY2, { ...SUZ, depthBuffer: false });
  const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, toneMapped: false, uniforms: { yaprakDoku: U.yaprakDoku, agKose: U.agKose, o: { value: new THREE.Vector2() }, egim: { value: 0 } },
    vertexShader: `in vec3 aYon; uniform vec2 o; uniform float egim; out vec2 vD; out vec4 vR; out vec3 vN; ${KOSE_GLSL}
      void main() { koseOku(int(aYon.z + 0.5) * ${KOSE} + gl_VertexID); float ca = cos(aYon.x), sa = sin(aYon.x), ce = cos(egim), se = sin(egim); vec3 p = kP - vec3(0.0, 0.5, 0.0), d = vec3(ce * sa, se, ce * ca), sag = vec3(ca, 0.0, -sa), ust = vec3(-se * sa, ce, -se * ca);
        vec2 k = vec2(dot(p, sag) / o.x, dot(p, ust) / (o.y * ce + o.x * se)) * ${PAYI.toFixed(3)}; k = k * 0.5 + 0.5; k.x = (aYon.y + k.x) / ${f1(YONLER)}; float z = dot(p, d) * 0.8;
        vD = kU; vR = kR; vN = kN; gl_Position = vec4(k * 2.0 - 1.0,
        #ifdef USE_REVERSED_DEPTH_BUFFER
          0.5 + z * 0.5
        #else
          - z
        #endif
        , 1.0); }`,
    fragmentShader: 'uniform sampler2D yaprakDoku; in vec2 vD; in vec4 vR; in vec3 vN; layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1; void main() { vec4 t = texture(yaprakDoku, vD); if (t.a < 0.5) discard; o0 = vec4(min(t.rgb * 2.0 * vR.rgb, vec3(1.0)), 1.0); o1 = vec4(normalize(vN) * 0.5 + 0.5, vR.a); }' });
  const indir = tamEkran({ a: { value: ara.textures[0] }, b: { value: ara.textures[1] }, h: { value: new THREE.Vector2() } }, `uniform sampler2D a, b; in vec2 vU; layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1; void main() { o0 = textureLod(a, vU, ${f1(Math.log2(KT))}); o1 = textureLod(b, vU, ${f1(Math.log2(KT))}); }`, `(h + uv) / vec2(${f1(SUTUN)}, ${f1(SATIR * ne)})`);
  const e = { rt: cizer.getRenderTarget(), yuz: cizer.getActiveCubeFace(), mip: cizer.getActiveMipmapLevel(), oto: cizer.autoClear, golge: cizer.shadowMap.autoUpdate, xr: cizer.xr.enabled, renk: cizer.getClearColor(new THREE.Color()), alfa: cizer.getClearAlpha() };
  cizer.autoClear = false; cizer.shadowMap.autoUpdate = false; cizer.xr.enabled = false; cizer.setClearColor(0x000000, 0);
  const kare = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), indir); kare.frustumCulled = false; cizer.setRenderTarget(hedef); cizer.clear();
  bicim.forEach(({ bas, adet }, c) => {
    const yon = new Float32Array(YONLER * adet * 3); for (let i = 0, k = 0; i < YONLER; i++) for (let q = 0; q < adet; q++, k += 3) yon.set([i / YONLER * TAU, i, bas + q], k);
    const g = new THREE.InstancedBufferGeometry(); g.index = indis; g.setAttribute('aYon', new THREE.InstancedBufferAttribute(yon, 3)); g.instanceCount = YONLER * adet; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e3); const ag = new THREE.Mesh(g, m); ag.frustumCulled = false; m.uniforms.o.value.copy(U.agOlcu.value[c]);
    EGIMLER.forEach((egim, j) => {
      m.uniforms.egim.value = egim; sahne.clear(); sahne.add(ag); cizer.setRenderTarget(ara); cizer.clear(); cizer.render(sahne, kam);
      if (c === bicim.length - 1 && j === ne - 1) for (const t of hedef.textures) t.generateMipmaps = true;   // mip yalnız son kare de konunca çıkarılır
      sahne.clear(); sahne.add(kare); indir.uniforms.h.value.set(c % SUTUN, (c / SUTUN | 0) * ne + j); cizer.setRenderTarget(hedef); cizer.render(sahne, kam);
    });
    g.index = null; g.dispose();
  });
  ara.dispose(); m.dispose(); indir.dispose();
  if (cizer.extensions.has('WEBGL_compressed_texture_s3tc') && cizer.extensions.has('WEBGL_compressed_texture_s3tc_srgb')) {
    U.uzakRenk.value = sikistir(cizer, hedef.textures[0], EN2, BOY2, UZAKMIP, true, kare, kam); U.uzakNormal.value = sikistir(cizer, hedef.textures[1], EN2, BOY2, UZAKMIP, false, kare, kam); hedef.dispose();
    const y = U.yaprakDoku.value, N = HUCRE * IZGARA; U.yaprakDoku.value = sikistir(cizer, y, N, N, SEVIYE, true, kare, kam); y.dispose();
    const al = t => ({ en: t.image.width, boy: t.image.height, mip: t.mipmaps.map(q => q.data) }); kaydet?.({ renk: al(U.uzakRenk.value), normal: al(U.uzakNormal.value), yaprak: al(U.yaprakDoku.value), sus: U.uzakRenk.value.anisotropy });
  } else { U.uzakRenk.value = hedef.textures[0]; U.uzakNormal.value = hedef.textures[1]; }
  kare.geometry.dispose(); cizer.setRenderTarget(e.rt, e.yuz, e.mip); cizer.setClearColor(e.renk, e.alfa); cizer.autoClear = e.oto; cizer.shadowMap.autoUpdate = e.golge; cizer.xr.enabled = e.xr;
}

// ---------- seçim ve çizim ----------
const GOLGE_AG = 4, OZEN = 60, ADAY = 12000, YAKINUST = 40000, KON = new THREE.Vector3(), M4 = new THREE.Matrix4(), FR = new THREE.Frustum(), KIMLIK = new THREE.Matrix4();
/** Çizici sahneyi gezerken update() yöntemini gerçek kamerayla çağırır (THREE.LOD davranışı): ilk düğüm seçim yapar, sonuncusu gölge aşamasını başlatır */
export class Dugum extends THREE.LOD { constructor(is) { super(); this.is = is; this.matrixAutoUpdate = false; } update(kam) { this.is(kam); } }
export const tamDoku = (veri, yuk) => { const t = new THREE.DataTexture(veri, EN, yuk, THREE.RGBAIntegerFormat, THREE.UnsignedIntType); t.internalFormat = 'RGBA32UI'; t.needsUpdate = true; return t; };
export const karis = v => { v = (v | v << 8) & 0x00ff00ff; v = (v | v << 4) & 0x0f0f0f0f; v = (v | v << 2) & 0x33333333; return (v | v << 1) & 0x55555555; };

/** Sahne dışından eklenen ağaçlar (yapıların bahçeleri): [[x, y, z, boy, tür, çeşit?], ...] dünya konumunda metre; tür 0-2, çeşit CESIT sırası. Hiç seyreltilmez. */
const bekleyen = []; export function agacEkle(liste) { for (const t of liste) bekleyen.push(t); }

export class Agaclar {
  /** sakli: önceki açılışta sıkıştırılmış yaprak ve uzak ağaç dokuları; kaydet: yeni üretilenleri saklayan işlev */
  constructor(grup, ayar, sakli = null, kaydet = null) {
    this.grup = grup; this.ayar = ayar; this.sakli = sakli; this.kaydet = kaydet; this.pisti = false; this.n = 0; this.obek = []; this.golgeAsama = false; this.sayi = { yakin: 0, orta: 0, uzak: 0 };
    this.dugum = new Dugum(kam => this._sec(kam)); this.dugum.name = 'agaclar'; grup.add(this.dugum);
  }
  _hazirla() {
    const k = this.sakli; if (k) { this.pisti = true; this.sakli = null; U.yaprakDoku.value = dxt(k.yaprak, true, 4); U.uzakRenk.value = dxt(k.renk, true, k.sus); U.uzakNormal.value = dxt(k.normal, false, k.sus); } else U.yaprakDoku.value = birak(yaprakDokusu()); this.bicim = CESIT.map(c => [c.kur(c.o, true), c.kur(c.o, false)]); let top = 0; for (const l of this.bicim) for (const b of l) { b.bas = top; b.adet = b.veri.length / (KOSE * 4); top += b.adet; }
    const kose = new Uint32Array(Math.ceil(top * KOSE / EN) * EN * 4); this.bicim.forEach((l, c) => { for (const b of l) kose.set(b.veri, b.bas * KOSE * 4); U.agOlcu.value[c].set(l[0].yan, l[0].ust); }); U.agKose.value = birak(tamDoku(kose, kose.length / 4 / EN));
    for (const l of this.bicim) for (const b of l) b.veri = null;
    const ix = new Uint16Array(DEMET * 6); for (let i = 0; i < DEMET; i++) ix.set([0, 1, 2, 0, 2, 3].map(q => q + i * 4), i * 6); this.indis = new THREE.BufferAttribute(ix, 1);
    const { m, d } = uzakMalzeme(), yap = (malz, boy, kat) => { const g = new THREE.InstancedBufferGeometry(); g.index = this.indis; const A = new THREE.InstancedBufferAttribute(new Float32Array(boy * kat), kat).setUsage(THREE.DynamicDrawUsage); g.setAttribute('aDemet', A); g.instanceCount = 0; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6); const h = new THREE.Mesh(g, malz); h.matrixAutoUpdate = h.matrixWorldAutoUpdate = false; h.frustumCulled = false; h.renderOrder = 0.5; h.receiveShadow = true; h.onBeforeRender = h.onBeforeShadow = this._once; h.A = A; this.dugum.add(h); return h; };
    const ym = yakinMalzeme(); this.yakinAg = yap(ym.m, YAKINUST, 2); this.uzakAg = yap(m, 16384, 1); this.yakinAg.renderOrder = 0.49;   // öndekiler önce: uzak ağaçların onların arkasında kalanı boyanmaz
    // her gölge haritasının kendi ağı vardır; hangi haritaya ait olduğu ilk çizimde ışık kutusunun eninden anlaşılır
    this.golgeAg = Array.from({ length: GOLGE_AG }, () => { const h = yap(m, 16384, 1); h.customDepthMaterial = d; h.castShadow = h.frustumCulled = true; h.en = 0; h.intersectsFrustum = f => this._golge(h, f); return h; }); { const h = this.ozAg = yap(ym.m, YAKINUST, 2); h.customDepthMaterial = ym.d; h.castShadow = h.frustumCulled = true; h.intersectsFrustum = f => this._ozGolge(h, f); } this.dugum.add(new Dugum(() => { this.golgeAsama = true; }));
    this.aday = { d: new Float32Array(ADAY), i: new Int32Array(ADAY), s: new Uint32Array(ADAY) }; this.uzD = new Float32Array(16384); this.uzW = new Float32Array(16384); this.kova = new Uint32Array(129);
  }
  // çizici ilk elde edildiğinde uzak görüntüler çekilir; kenar yumuşatma var mı diye her çizimde bakılır
  _once = cizer => {
    if (this.cizer !== cizer) { this.cizer = cizer; this.kenar = !!cizer.getContextAttributes()?.antialias; }
    if (!this.pisti) { this.pisti = true; uzakPisir(cizer, this.bicim.map(l => l[0]), this.indis, this.kaydet); } const rt = cizer.getRenderTarget(); U.agCoklu.value = (rt ? rt.samples > 1 : this.kenar) ? 1 : 0;
  };
  /** s: işçiden gelen parçalar; her parça { ox, oz, d: Float32Array [x, y, z, boy]*n, t: Uint8Array [tür, dönüş, genişlik, -]*n } */
  kur(s) {
    this._hazirla(); const H60 = (x, z) => Math.floor(x / 60) + ',' + Math.floor(z / 60), mezar = new Set(), top = s.reduce((a, q) => a + q.t.length / 4, 0), D = new Float32Array(top * 4), W = new Uint32Array(top); let n = 0;
    for (const q of s) for (let i = 0; i < q.t.length; i += 4) if (q.t[i] === 2) mezar.add(H60(q.ox + q.d[i], q.oz + q.d[i + 2]));
    for (const q of s) for (let i = 0; i < q.t.length; i += 4, n++) { const x = q.ox + q.d[i], z = q.oz + q.d[i + 2], tur = Math.min(2, q.t[i]), c = cesitSec(tur, x, z, tur === 1 && mezar.has(H60(x, z))); D[n * 4] = x; D[n * 4 + 1] = q.d[i + 1]; D[n * 4 + 2] = z; D[n * 4 + 3] = q.d[i + 3] * CESIT[c].boy; W[n] = c | q.t[i + 1] << 8 | q.t[i + 2] << 16 | (karma(x * 2, z * 2, 23) * 255 | 0) << 24; }
    this._yerlestir(n, D, W);
  }
  /** D: [x, y, z, boy]*n, W: çeşit (+128: seyreltilmez) | dönüş << 8 | genişlik << 16 | ton << 24. Yakın ağaçlar 64'lük öbeklerde toplanır (1024 m kare, içinde Morton sırası). */
  _yerlestir(n, D, W) {
    const sira = new Float64Array(n), yeni = [], once = this.obek.length; for (let i = 0; i < n; i++) { const x = sinir(D[i * 4] + 131072, 0, 262143), z = sinir(D[i * 4 + 2] + 131072, 0, 262143); sira[i] = ((Math.floor(x / 1024) * 256 + Math.floor(z / 1024)) * 262144 + (karis(x % 1024 >> 1) | karis(z % 1024 >> 1) << 1)) * 524288 + i; } sira.sort();
    for (let k = 0, son = -1, o = null; k < n; k++) { const yer = Math.floor(sira[k] / 524288 / 16384); if (!o || o.n === DEMET || o.n >= DEMET / 2 && yer !== son) yeni.push(o = { bas: k, n: 0 }); son = yer; o.n++; }
    const top = once + yeni.length, yuk = Math.max(1, Math.ceil(top * DEMET / EN)), v = new Uint32Array(yuk * EN * 4), F = new Float32Array(v.buffer); if (this.v) v.set(this.v.subarray(0, once * DEMET * 4));
    yeni.forEach((q, j) => {
      const b = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9, z0: 1e9, z1: -1e9, no: once + j, n: q.n }; for (let i = 0; i < q.n; i++) { const e = sira[q.bas + i] % 524288, p = ((once + j) * DEMET + i) * 4, x = D[e * 4], y = D[e * 4 + 1], z = D[e * 4 + 2], boy = D[e * 4 + 3], r = boy * 0.62; F[p] = x; F[p + 1] = z; v[p + 2] = (sinir(Math.round((y + 500) * 32), 0, 65535) | sinir(Math.round(boy * 2000), 1, 65535) << 16) >>> 0; v[p + 3] = W[e]; b.x0 = Math.min(b.x0, x - r); b.x1 = Math.max(b.x1, x + r); b.z0 = Math.min(b.z0, z - r); b.z1 = Math.max(b.z1, z + r); b.y0 = Math.min(b.y0, y - 1); b.y1 = Math.max(b.y1, y + boy * 1.1); }
      this.obek.push(b);
    });
    U.agYer.value?.dispose(); this.v = v; this.F = F; U.agYer.value = tamDoku(v, yuk); this.n += n;
  }
  /** Kutunun içindeki ağaç gövdeleri: is(x, z, boy, çizilir). Yere konacak başka şeyler (mezarlar) gövdelerden kaçınsın diye. */
  kutuda(x0, x1, z0, z1, is) { for (const o of this.obek) if (o.x1 >= x0 && o.x0 <= x1 && o.z1 >= z0 && o.z0 <= z1) for (let i = 0, p = o.no * DEMET * 4; i < o.n; i++, p += 4) { const x = this.F[p], z = this.F[p + 1]; if (x >= x0 && x <= x1 && z >= z0 && z <= z1) is(x, z, (this.v[p + 2] >>> 16) / 2000, !!(this.v[p + 3] & 128) || ((this.v[p + 3] >>> 8) * 157 + (this.v[p + 3] >>> 24) * 59 & 255) < this.ayar.agacOran * 256); } }
  _ekle() { const l = bekleyen.splice(0), W = new Uint32Array(l.length), K = (x, z, q) => karma(x * 7, z * 7, q) * 255 | 0; this._yerlestir(l.length, Float32Array.from(l.flatMap(q => q.slice(0, 4))), W.map((_, i) => { const [x, , z, , tur = 0, c] = l[i]; return (c ?? cesitSec(tur, x, z, false)) | 128 | K(x, z, 1) << 8 | K(x, z, 2) << 16 | K(x, z, 3) << 24; })); }
  /** Bir ağaç görüş (ya da ışık) kutusunun içinde mi; içindeyse çeşidi, değilse -1. Uzaklığın karesini this.uz'a yazar. */
  _bak(i, pl, oran) {
    const p = i * 4, w = this.v[p + 3]; if (!(w & 128) && ((w >>> 8) * 157 + (w >>> 24) * 59 & 255) >= oran) return -1; const h = this.v[p + 2], B = (h >>> 16) / 2000, X = this.F[p], Y = (h & 65535) / 32 - 500 + B * 0.5, Z = this.F[p + 1];
    for (const { normal: q, constant: d } of pl) if (q.x * X + q.y * Y + q.z * Z + d < -B * 0.72) return -1; this.uz = (X - KON.x) ** 2 + (Y - KON.y) ** 2 + (Z - KON.z) ** 2; return w & 127;
  }
  /** Ağaç, öndeki binaların tamamen arkasında mı (kutusu öbek kutusuyla aynı paydadır) */
  _arkada(i) { const p = i * 4, h = this.v[p + 2], B = (h >>> 16) / 2000, r = B * 0.62, x = this.F[p], y = (h & 65535) / 32 - 500, z = this.F[p + 1]; return goz.gizli(x - r, y - 1, z - r, x + r, y + B * 1.1, z + r); }
  /** p: kamera konumu, a: kalite ayarı (agacYakin, agacUzak, agacOran). Asıl seçim her karede çizim sırasında yapılır. */
  guncelle(p, a) { this.ayar = a; }
  _disarida(o, pl) { const cx = (o.x0 + o.x1) / 2, cy = (o.y0 + o.y1) / 2, cz = (o.z0 + o.z1) / 2, ex = o.x1 - cx, ey = o.y1 - cy, ez = o.z1 - cz; for (const { normal: n, constant: d } of pl) if (n.x * cx + n.y * cy + n.z * cz + d < -(Math.abs(n.x) * ex + Math.abs(n.y) * ey + Math.abs(n.z) * ez)) return true; return false; }
  /** Uzak öbekleri yakından uzağa dizer (kabaca, 128 kovada): arkada kalan ağaçlar derinlikte elenir */
  _uzakDiz(W, u, son) { const { uzD: D, uzW: T, kova: K } = this, k = i => Math.min(127, Math.sqrt(D[i] / son) * 128 | 0); K.fill(0); for (let i = 0; i < u; i++) K[k(i) + 1]++; for (let q = 0; q < 128; q++) K[q + 1] += K[q]; for (let i = 0; i < u; i++) T[K[k(i)]++] = W[i]; W.set(T.subarray(0, u)); }
  _yaz(h, n) { h.geometry.instanceCount = n; h.visible = true; if (n) { h.A.clearUpdateRanges(); h.A.addUpdateRange(0, n * h.A.itemSize); h.A.needsUpdate = true; } }
  _golge(h, f) {
    if (!this.golgeAsama) return false; const pl = f.planes, en = Math.round((pl[0].constant + pl[1].constant) / 10) || 1; if (en < OZEN) return false; if (!h.en) { if (this.golgeAg.some(q => q.en === en)) return false; h.en = en; } if (h.en !== en) return false;
    const a = h.A.array; let n = 0; for (const o of this.obek) if (n < a.length && !this._disarida(o, pl)) a[n++] = o.no; this._yaz(h, n); return n > 0;
  }
  /** En keskin gölge haritası (dar ışık kutusu): kartların kendisi çizilir, yapraklar birbirine gölge düşürür */
  _ozGolge(h, f) {
    const pl = f.planes; if (!this.golgeAsama || Math.round((pl[0].constant + pl[1].constant) / 10) >= OZEN) return false; const Q = h.A.array, oran = this.ayar.agacOran * 256, D0 = U.agUzak.value.x ** 2; let k = 0;
    for (const o of this.obek) { if (this._disarida(o, pl)) continue; for (let i = o.no * DEMET, s = i + o.n; i < s; i++) { const c = this._bak(i, pl, oran); if (c < 0) continue; const b = this.bicim[c][this.uz < D0 ? 0 : 1]; if ((k + b.adet) * 2 > Q.length) break; for (let q = 0; q < b.adet; q++, k++) { Q[k * 2] = i; Q[k * 2 + 1] = b.bas + q; } } }
    this._yaz(h, k); return k > 0;
  }
  _sec(kam) {
    this.golgeAsama = false; if (!this.bicim) return; if (bekleyen.length) this._ekle(); const a = this.ayar; if (!this.v) return; if (goz.adim) { if (this.gozSec === goz.sec) return; this.gozSec = goz.sec; } /* hafif düzeyler: seçim geniş açıyla, birkaç karede bir (goz.secim) */ KON.setFromMatrixPosition(kam.matrixWorld); const { x, y, z } = KON, yakinlik = kam.isPerspectiveCamera ? sinir(kam.projectionMatrix.elements[5] / 1.664, 0.7, 2.2) : 1;
    // 10 m'lik ağaç D0'da yaklaşık 50, D1'de 16 piksel (gerçekçi ayar): düzey değişimi seçilmez
    const D1 = Math.max(a.agacYakin * 0.21, Math.min(a.agacYakin * 0.3, 200)) * yakinlik, D0 = D1 * 0.34, b0 = D0 * 1.16, b1 = D1 * 1.14, son = a.agacUzak, oran = a.agacOran * 256; U.agUzak.value.set(D0, b0, D1, b1); U.agSon.value.set(son * 0.86, son); U.agOran.value = a.agacOran;
    U.agKok.value.set(Math.round(x / 16) * 16, 0, Math.round(z / 16) * 16); for (const h of [this.yakinAg, this.uzakAg, ...this.golgeAg, this.ozAg]) { h.matrix.makeTranslation(U.agKok.value); h.matrixWorld.copy(h.matrix); }
    M4.multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse); FR.setFromProjectionMatrix(M4, kam.coordinateSystem, kam.reversedDepth); const pl = goz.adim ? goz.genis.planes : FR.planes, A = this.aday, W = this.uzakAg.A.array; let n = 0, u = 0; const Y = this.cevre; /* hafif düzeyler: yalnız çevredeki öbekler gezilir, 100 m'de bir yeniden bakılır */ if (goz.adim && (!Y || Y.n !== this.obek.length || Y.son < son || Math.abs(x - Y.x) > 100 || Math.abs(z - Y.z) > 100)) this.cevre = { x, z, son, n: this.obek.length, l: this.obek.filter(o => Math.max(0, o.x0 - x, x - o.x1) < son + 100 && Math.max(0, o.z0 - z, z - o.z1) < son + 100) };
    for (const o of goz.adim ? this.cevre.l : this.obek) {
      const dx = Math.max(0, o.x0 - x, x - o.x1), dz = Math.max(0, o.z0 - z, z - o.z1), dy = Math.max(0, o.y0 - y, y - o.y1), d = Math.hypot(dx, dy, dz); if (d > son || this._disarida(o, pl) || goz.gizli(o.x0, o.y0, o.z0, o.x1, o.y1, o.z1)) continue;
      if (Math.hypot(Math.max(x - o.x0, o.x1 - x), Math.max(y - o.y0, o.y1 - y), Math.max(z - o.z0, o.z1 - z)) > D1 && u < W.length) { this.uzD[u] = d; W[u++] = o.no; } if (d > b1) continue;
      for (let i = o.no * DEMET, s = i + o.n; i < s && n < ADAY; i++) { if (this._bak(i, pl, oran) < 0 || this.uz > b1 * b1 || goz.dolu && this._arkada(i)) continue; A.d[n] = Math.sqrt(this.uz); A.i[n] = i; A.s[n] = n; n++; }
    }
    this._uzakDiz(W, u, son); this._yaz(this.uzakAg, u); const Q = this.yakinAg.A.array, S = this.sayi; let k = 0; S.yakin = S.orta = 0; S.uzak = u;
    for (const s of A.s.subarray(0, n).sort((p, q) => A.d[p] - A.d[q])) for (let kat = 0; kat < 2; kat++) { if (kat ? A.d[s] < D0 : A.d[s] > b0) continue; const i = A.i[s], w = this.v[i * 4 + 3], b = this.bicim[w & 127][kat], yon = (Math.round((Math.atan2(z - this.F[i * 4 + 1], x - this.F[i * 4]) / TAU - (w >>> 8 & 255) / 255) * 16) & 15) * b.adet; if ((k + b.adet) * 2 > Q.length) continue; kat ? S.orta++ : S.yakin++; for (let q = 0; q < b.adet; q++, k++) { Q[k * 2] = i; Q[k * 2 + 1] = b.bas + b.sira[yon + q] + kat * KATKAY; } }
    this._yaz(this.yakinAg, k);
  }
}
