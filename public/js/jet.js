// Türk Yıldızları NF-5A (Canadair / Northrop F-5A ailesi): dış model, hareketli yüzeyler, iniş takımı, alev.
// Ölçü kaynakları: F-5A/C yan-ön çizimi (HK92, 3 m ölçek çubuklu), Skytamer F-5A üç görünüşü, uzunluk 14,38 m, açıklık 7,87 m, yükseklik ~4,0 m.
// Boya: 2024-2026 fotoğrafları (Konya 2025, Ostrava 2025, ağustos 2026): üst beyaz-gümüş gri, alt kırmızı üstüne beyaz yaylar.
// Çizim koordinatı: s = burun iğnesinin ucundan geriye metre, h = yerden yükseklik (takım açıkken), x = sağ.
// Model koordinatı: ileri -Z, sağ +X, yukarı +Y; başlangıç ağırlık merkezi (s = 8,6, h = 1,42).
import { rastgele, tuval } from './ortak.js';
import { evren } from './atmosfer.js';
import * as THREE from 'three';
import { kokpitKur, GOZ } from './jet-kokpit.js';

const S0 = 8.6, H0 = 1.42, PI = Math.PI;
const V3 = (x, h, s) => new THREE.Vector3(x, h - H0, s - S0);
const sikis = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const kar = (a, b, t) => a + (b - a) * t;

/** Noktalardan taşma yapmayan yumuşak eğri (tekdüze kübik) */
export function egri(T) {
  const n = T.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((T[i + 1][1] - T[i][1]) / (T[i + 1][0] - T[i][0]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
  return x => {
    if (x <= T[0][0]) return T[0][1]; if (x >= T[n - 1][0]) return T[n - 1][1];
    let i = 0; while (x > T[i + 1][0]) i++;
    const h = T[i + 1][0] - T[i][0], t = (x - T[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return T[i][1] * (2 * t3 - 3 * t2 + 1) + h * m[i] * (t3 - 2 * t2 + t) + T[i + 1][1] * (3 * t2 - 2 * t3) + h * m[i + 1] * (t3 - t2);
  };
}

// ================= BİÇİM =================
// --- ana gövde: burun, kokpit yanları, orta gövde (omurganın altı) ---
const A = {
  T: egri([[0.65, 1.132], [0.8, 1.168], [1.1, 1.245], [1.8, 1.4], [2.4, 1.528], [3, 1.645], [3.6, 1.765], [4.15, 1.868], [4.6, 1.92], [5.1, 1.955], [5.6, 1.965], [6.1, 1.96], [6.7, 1.94], [7.3, 1.9], [8, 1.855], [9, 1.8], [10, 1.76], [11.2, 1.7]]),
  B: egri([[0.65, 1.086], [0.8, 1.066], [1.1, 1.024], [1.8, 0.96], [2.4, 0.915], [3, 0.89], [3.6, 0.88], [4.2, 0.878], [5, 0.9], [5.6, 0.925], [6.2, 0.95], [7, 0.965], [8, 0.99], [9, 1.05], [11.2, 1.2]]),
  w: egri([[0.65, 0.023], [0.8, 0.065], [1.1, 0.145], [1.8, 0.318], [2.4, 0.405], [3, 0.462], [3.6, 0.5], [4.2, 0.517], [5, 0.522], [7, 0.52], [7.8, 0.5], [8.5, 0.465], [9.2, 0.4], [10, 0.31], [11.2, 0.18]]),
  M: egri([[0.65, 1.109], [1.1, 1.13], [1.8, 1.165], [2.4, 1.2], [3, 1.24], [3.6, 1.29], [4.2, 1.35], [5, 1.43], [6, 1.47], [7, 1.5], [9, 1.5], [11.2, 1.45]]),
  nu: egri([[0.65, 2], [1.8, 2], [3, 2.15], [4.2, 2.6], [5, 3.5], [5.6, 3.9], [7, 3.6], [9, 3], [11.2, 2.4]]),
  nl: egri([[0.65, 2], [1.8, 2.05], [3, 2.35], [4.2, 2.8], [5.5, 3.2], [7, 3.6], [11.2, 3]]),
  kesit(s) { return { n: 24, xi: 0, w: this.w(s), T: this.T(s), M: this.M(s), B: this.B(s), nu: this.nu(s), nl: this.nl(s) }; },
  ust(s, x) { const k = this.kesit(s); return k.M + (k.T - k.M) * Math.pow(Math.max(0, 1 - Math.pow(sikis(x / k.w), k.nu)), 1 / k.nu); }
};
// --- hava alığı + motor gövdesi (yarım; alan kuralı beli s = 8,8'de) ---
const B = {
  W: egri([[6.1, 0.873], [6.46, 0.886], [7.2, 0.872], [7.8, 0.77], [8.3, 0.692], [8.84, 0.655], [9.3, 0.672], [9.76, 0.714], [10.3, 0.742], [11, 0.732], [11.73, 0.694], [12.6, 0.625], [13.28, 0.562], [14.05, 0.468]]),
  xi: egri([[6.1, 0.578], [7, 0.572], [7.5, 0.42], [8.2, 0.12], [8.8, 0], [14.05, 0]]),
  T: egri([[6.1, 1.6], [6.6, 1.622], [7, 1.634], [7.7, 1.662], [8.5, 1.71], [9.5, 1.772], [10.2, 1.815], [11, 1.846], [12, 1.855], [13, 1.842], [13.6, 1.815], [14.05, 1.785]]),
  B: egri([[6.1, 1.095], [6.6, 1.065], [7, 1.03], [7.5, 0.995], [8.5, 0.972], [9.5, 0.972], [10.4, 0.99], [11.2, 1.05], [11.9, 1.12], [12.7, 1.19], [13.6, 1.265], [14.05, 1.31]]),
  M: egri([[6.1, 1.36], [7, 1.36], [8.5, 1.36], [10.4, 1.42], [12, 1.47], [14.05, 1.55]]),
  nu: egri([[6.1, 2.5], [7.2, 2.5], [9, 2.6], [11, 2.7], [14.05, 2.7]]),
  nl: egri([[6.1, 2.7], [7.2, 3], [9, 4], [11.2, 3.6], [14.05, 2.7]]),
  kesit(s) { const xi = this.xi(s); return { n: 26, xi, w: this.W(s) - xi, T: this.T(s), M: this.M(s), B: this.B(s), nu: this.nu(s), nl: this.nl(s) }; }
};
// --- kanopi + arkasındaki kambur + sırt (tek çeyrek; gövdenin üstüne oturur) ---
const C = {
  T: egri([[4.13, 1.872], [4.28, 1.915], [4.48, 2.0], [4.68, 2.093], [4.885, 2.19], [5.1, 2.288], [5.3, 2.352], [5.5, 2.398], [5.78, 2.43], [6.08, 2.437], [6.38, 2.432], [6.68, 2.414], [6.98, 2.39], [7.28, 2.366], [7.58, 2.342], [7.98, 2.308], [8.28, 2.282], [8.58, 2.256], [8.88, 2.226], [9.18, 2.202], [9.48, 2.18], [9.78, 2.158], [10.08, 2.134], [10.38, 2.115], [10.9, 2.1]]),
  w: egri([[4.13, 0.03], [4.28, 0.165], [4.48, 0.262], [4.75, 0.342], [5.1, 0.402], [5.6, 0.432], [6.1, 0.436], [6.6, 0.43], [7.2, 0.42], [7.6, 0.41], [8.2, 0.375], [8.7, 0.34], [9.3, 0.28], [9.82, 0.232], [10.2, 0.165], [10.6, 0.105], [10.9, 0.07]]),
  nu: egri([[4.13, 2], [5.1, 2.15], [6, 2.25], [7.5, 2.2], [9, 2], [10.9, 1.8]]),
  kesit(s) { const w = this.w(s); return { n: 12, xi: 0, w, T: this.T(s), M: A.ust(s, w) - 0.025, B: null, nu: this.nu(s) }; }
};
/** Kesit üstünde t (0 = üst orta, 1 = alt orta ya da etek) → [x, h] */
function nokta(k, t) {
  if (k.B === null) { const a = t * PI / 2; return [k.w * Math.pow(Math.sin(a), 2 / k.nu), k.M + (k.T - k.M) * Math.pow(Math.max(0, Math.cos(a)), 2 / k.nu)]; }
  if (t <= 0.5) { const a = t * PI; return [k.xi + k.w * Math.pow(Math.sin(a), 2 / k.nu), k.M + (k.T - k.M) * Math.pow(Math.max(0, Math.cos(a)), 2 / k.nu)]; }
  const a = (t - 0.5) * PI; return [k.xi + k.w * Math.pow(Math.max(0, Math.cos(a)), 2 / k.nl), k.M - (k.M - k.B) * Math.pow(Math.sin(a), 2 / k.nl)];
}
/** Kesitin ağdaki köşeleri: boya bu düz parçalara göre yerleşir ki yazı ve çizgi kaymasın */
const tablo = k => k.tab ||= Array.from({ length: k.n + 1 }, (_, j) => nokta(k, j / k.n));
/** Yandan bakışta yükseklikten t */
function tYuk(k, h) { const T = tablo(k), n = k.n; if (h >= T[0][1]) return 0; for (let j = 0; j < n; j++) if (h >= T[j + 1][1]) return (j + (T[j][1] - h) / Math.max(1e-6, T[j][1] - T[j + 1][1])) / n; return 1; }
/** Alttan bakışta x'ten t */
function tAlt(k, x) { const T = tablo(k), n = k.n; for (let j = n; j > n / 2; j--) if (x <= T[j - 1][0]) return (j - Math.max(0, x - T[j][0]) / Math.max(1e-6, T[j - 1][0] - T[j][0])) / n; return 0.5; }

// --- kanat, yatay kuyruk, dikey kuyruk ---
const HK = 1.225;                                    // kanat düzleminin yüksekliği
const kanatOn = y => y < 0.887 ? 7.04 + (0.887 - y) * 1.1 : y < 1.154 ? kar(7.04, 7.81, (y - 0.887) / 0.267) : kar(7.81, 9.24, (y - 1.154) / 2.296);
const kanatArka = y => 10.39 - 0.0956 * y, mentese = y => 9.575 + 0.0627 * y;
const DEPO = { x: 3.72, h: 1.215, s0: 7.72, s1: 10.98 };
const kuyrukOn = y => kar(11.72, 12.66, (y - 0.69) / 1.43), kuyrukArka = y => kar(13.285, 13.19, (y - 0.565) / 1.555), kuyrukH = y => 1.255 - (y - 0.6) * 0.07;
const finOn = egri([[1.8, 10.35], [2.05, 10.38], [2.112, 10.58], [2.126, 10.685], [2.153, 10.78], [2.18, 10.885], [2.22, 10.985], [2.277, 11.08], [2.35, 11.175], [2.42, 11.235], [2.7, 11.434], [3.35, 11.898], [4.05, 12.396]]);
const finArka = h => 13.69 - (h - 1.976) * 0.2665, dumenOn = h => 12.97 - (h - 1.97) * 0.0407;
const kanatKalin = c => c <= 0 ? 0 : c >= 1 ? 0.03 : KALIN(c);
const KALIN = egri([[0, 0], [0.012, 0.22], [0.05, 0.46], [0.13, 0.74], [0.25, 0.93], [0.4, 1], [0.6, 0.84], [0.8, 0.48], [1, 0.03]]);

// ================= BOYA DOKUSU =================
const D = 2048;
const RENK = { kirmizi: '#c8101f', koyuKirmizi: '#8f0c18', beyaz: '#f1eee6', gumus: '#94979a', gri: '#7d8084', koyuGri: '#54575b', siyah: '#141517', lastik: '#1b1b1c', jant: '#c9ccd0', lule: '#7b7266', luleOn: '#4b4843', luleIc: '#1d1a17', krom: '#b9bcc0', icgri: '#5d6468', yesil: '#4c5540', vizor: '#10131c', turuncu: '#d9722a', sari: '#e0b020', mavi: '#2a4a8a', ten: '#b98a6a', cam: '#27323c', kanal: '#d9d5cc', karanlik: '#070707' };
const KARE = Object.keys(RENK);

/** Doku üstünde bir parçanın yeri; ters: sağ yan (burun sağda, yazı düz okunsun diye) */
class Ada {
  constructor(x, y, g, y2, sa, sb, ters = false, ba = 0, bb = 1) { Object.assign(this, { x, y, g, y2, sa, sb, ters, ba, bb }); }
  px(s, t) { const u = (s - this.sa) / (this.sb - this.sa), v = (t - this.ba) / (this.bb - this.ba); return [this.x + (this.ters ? 1 - u : u) * this.g, this.y + v * this.y2]; }
  uv(s, t) { const p = this.px(s, t); return [p[0] / D, 1 - p[1] / D]; }
}
const ADA = {
  A: [new Ada(4, 4, 2040, 268, 0.6, 11.25), new Ada(4, 280, 2040, 268, 0.6, 11.25, true)],
  B: [new Ada(4, 556, 1530, 236, 6.05, 14.1), new Ada(4, 800, 1530, 236, 6.05, 14.1, true)],
  C: [new Ada(4, 1044, 1330, 172, 4.1, 10.95), new Ada(4, 1224, 1330, 172, 4.1, 10.95, true)],
  fin: new Ada(1548, 556, 492, 352, 10.3, 13.8, false, 4.1, 1.78),
  kanatUst: new Ada(4, 1404, 536, 460, 6.0, 10.5, false, 0.4, 3.6),
  kanatAlt: [new Ada(548, 1404, 536, 460, 6.0, 10.5, false, 0.4, 3.6), new Ada(1092, 1404, 536, 460, 6.0, 10.5, false, 0.4, 3.6)],
  kuyruk: new Ada(1346, 1044, 300, 270, 11.55, 13.4, false, 0.45, 2.2),
  depo: [new Ada(1548, 916, 492, 54, DEPO.s0, DEPO.s1, false), new Ada(1548, 976, 492, 54, DEPO.s0, DEPO.s1, true)],
  yaziA: [new Ada(1650, 1046, 392, 100, 5.1, 5.85, false, 12 / 24, 15 / 24), new Ada(1650, 1154, 392, 100, 5.1, 5.85, true, 12 / 24, 15 / 24)],
  yaziB: [new Ada(1084, 1874, 640, 80, 10.6, 12.1, false, 11 / 26, 14 / 26), new Ada(1084, 1962, 640, 80, 10.6, 12.1, true, 11 / 26, 14 / 26)],
  hane: no => new Ada(4 + (no - 1) * 134, 1872, 128, 80, 0, 1), haneSag: no => new Ada(4 + (no - 1) * 134, 1872, 128, 80, 0, 1, true),
  seri: no => new Ada(4 + (no - 1) * 104, 1960, 98, 32, 0, 1), seriSag: no => new Ada(4 + (no - 1) * 104, 1960, 98, 32, 0, 1, true)
};
const NUMARA = { s0: 6.5, s1: 7.2, t0: 0.25, t1: 0.75 };        // kamburdaki rakam yaması
const SERI = { s0: 10.18, s1: 10.72 };                         // depo ucundaki seri numarası yaması
const SERILER = ['21', '48', '23', '20', '72', '32', '49', '46'];
const renkUv = ad => { const i = KARE.indexOf(ad); if (i < 0) throw new Error('renk yok: ' + ad); return [(1680 + (i % 8) * 44 + 20) / D, 1 - (1420 + (i / 8 | 0) * 44 + 20) / D]; };

let dokuDepo = null;
function boyaDoku() {
  if (dokuDepo) return dokuDepo;
  const t = new THREE.CanvasTexture(tuval(D, D, boya));
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
  return dokuDepo = t;
}
function yildizCiz(g, x, y, r, aci, renk) { g.fillStyle = renk; g.beginPath(); for (let i = 0; i < 10; i++) { const a = aci + i * PI / 5, q = i % 2 ? r * 0.382 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); }
/** Timin rüzgârlı ay-yıldızı. aci: ağzın baktığı yön; zemin: arkadaki renk; el: +1/-1 izlerin olduğu uç */
function hilalCiz(g, x, y, R, aci, zemin, { renk = '#fff', yildiz = true, iz = true, el = -1, yr = 0.35, yd = 1.2 } = {}) {
  g.save(); g.translate(x, y); g.rotate(aci);
  g.fillStyle = renk; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill();
  g.fillStyle = zemin; g.beginPath(); g.arc(R * 0.24, 0, R * 0.84, 0, 7); g.fill();
  if (iz) { g.strokeStyle = zemin; g.lineCap = 'butt'; for (const [q, u] of [[0.955, 1.5], [0.885, 1.25]]) for (let i = 0; i < 14; i++) { const a0 = el * (0.55 + i / 14 * u), a1 = el * (0.55 + (i + 1.15) / 14 * u); g.lineWidth = R * 0.05 * (1 - i / 14) + 0.3; g.beginPath(); g.arc(R * 0.03, 0, R * q, a0, a1, el < 0); g.stroke(); } }
  if (yildiz) yildizCiz(g, R * yd, 0, R * yr, PI, renk);
  g.restore();
}
/** (s, h) düzleminde çizilen resmi parçanın kıvrımına oturtur: yandan bakınca oranı bozulmaz */
function yapistir(g, a, P, s0, s1, hu, ha, ciz, K = 640) {
  const w = Math.ceil((s1 - s0) * K), h = Math.ceil((hu - ha) * K), ks = tuval(w, h, c => ciz(c, w, h, K)), xa = a.px(a.ters ? s1 : s0, 0)[0], xb = a.px(a.ters ? s0 : s1, 0)[0], N = 28;
  for (let X = Math.floor(xa); X < xb; X++) { const u = (X + 0.5 - xa) / (xb - xa); if (u < 0 || u > 1) continue; const s = a.ters ? s1 - u * (s1 - s0) : s0 + u * (s1 - s0), k = P.kesit(s), sw = Math.max(1, w / (xb - xa)); let y0 = a.px(s, tYuk(k, hu))[1];
    for (let i = 1; i <= N; i++) { const y1 = a.px(s, tYuk(k, kar(hu, ha, i / N)))[1]; if (y1 > y0) g.drawImage(ks, sikis(u * w - sw / 2, 0, w - sw), (i - 1) / N * h, sw, h / N, X, y0, 1.05, y1 - y0 + 0.25); y0 = y1; } }
}
function boya(g) {
  const r = rastgele(41), R = RENK;
  g.fillStyle = R.beyaz; g.fillRect(0, 0, D, D); g.lineJoin = 'round';
  // düz renk kareleri
  KARE.forEach((ad, i) => { g.fillStyle = R[ad]; g.fillRect(1680 + (i % 8) * 44, 1420 + (i / 8 | 0) * 44, 41, 41); });
  const yol = (pk) => { g.beginPath(); pk.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); };
  const sik = (l, n = 6) => { const o = []; for (let i = 0; i < l.length - 1; i++) for (let k = 0; k < n; k++) o.push([kar(l[i][0], l[i + 1][0], k / n), kar(l[i][1], l[i + 1][1], k / n)]); o.push(l[l.length - 1]); return o; };
  const yumusak = (l, n = 24) => { const xs = egri(l.map((p, i) => [i, p[0]])), ys = egri(l.map((p, i) => [i, p[1]])), o = []; for (let i = 0; i <= n; i++) { const q = i / n * (l.length - 1); o.push([xs(q), ys(q)]); } return o; };
  const kirp = (a, fn) => { g.save(); g.beginPath(); g.rect(a.x - 3, a.y - 3, a.g + 6, a.y2 + 6); g.clip(); fn(); g.restore(); };

  // ----- gövde yanları (A, B, C) ; yan = 0 sol, 1 sağ -----
  for (const yan of [0, 1]) for (const [ad, P] of [['A', A], ['B', B], ['C', C]]) {
    const a = ADA[ad][yan], sh = (s, h) => a.px(s, tYuk(P.kesit(s), h)), st = (s, t) => a.px(s, t);
    const alan = (l, renk, n = 6) => { yol(sik(l, n).map(p => sh(p[0], p[1]))); g.closePath(); g.fillStyle = renk; g.fill(); };
    const cizgi = (l, renk, kal, n = 6) => { yol(sik(l, n).map(p => sh(p[0], p[1]))); g.strokeStyle = renk; g.lineWidth = kal; g.stroke(); };
    kirp(a, () => {
      g.fillStyle = R.beyaz; g.fillRect(a.x - 3, a.y - 3, a.g + 6, a.y2 + 6);
      if (ad === 'A') {
        // karın: kırmızı üstüne beyaz yaylar
        const eteK = s => s < 6.2 ? A.B(s) + 0.055 : 1.16;
        karin(a, A, 2.7, 11.2, eteK, 0);
        // kırmızı yan şerit (burun altından kuyruğa)
        const ust = yumusak([[2.75, 1.115], [3.5, 1.215], [4.2, 1.305], [5.1, 1.415], [6.1, 1.53], [7.2, 1.68], [8, 1.795], [9, 1.93], [11.2, 2.2]], 40);
        const alt = [[11.2, 1.1], [6.25, 1.1], [6.1, 1.088], [4.3, 1.055], [3.4, 1.07]];
        alan([...ust, ...alt, [2.75, 1.115]], R.kirmizi, 1);
        // gri bant: burnun üstünden dolanıp ince çizgiyle geriye gider
        const on = yumusak([[3.27, 1.8], [3.33, 1.68], [3.45, 1.55], [3.68, 1.42], [3.95, 1.372], [4.25, 1.378]], 20), arka = yumusak([[3.63, 1.85], [3.66, 1.72], [3.74, 1.58], [3.9, 1.47], [4.08, 1.42], [4.25, 1.405]], 20);
        const gr = g.createLinearGradient(...st(3.3, 0), ...st(4.2, 0.3)); gr.addColorStop(0, '#a6a8a9'); gr.addColorStop(1, '#85888b');
        yol([st(3.27, -0.02), ...on.map(p => sh(...p)), ...arka.reverse().map(p => sh(...p)), st(3.63, -0.02)]); g.fillStyle = gr; g.fill();
        cizgi(yumusak([[4.2, 1.392], [5.4, 1.55], [6.4, 1.685], [7.4, 1.825], [8.2, 1.93]], 24), '#85888b', 4.5, 1);
        // kırmızı burun konisi
        yol([st(0.4, -0.05), st(1.74, -0.05), ...Array.from({ length: 21 }, (_, i) => st(1.74 + 0.32 * Math.pow(i / 20, 1.2), i / 20)), st(2.06, 1.05), st(0.4, 1.05)]); g.fillStyle = R.kirmizi; g.fill();
        // siperlik altı siyah tabla
        yol([st(4.16, -0.05), st(4.6, -0.05), st(4.6, 0.19), st(4.34, 0.14), st(4.16, 0.02)]); g.fillStyle = '#1a1b1d'; g.fill();
        // küçük uyarı yazıları ve paneller
        cizgi([[4.13, 1.84], [4.13, 1.0]], 'rgba(70,72,78,.38)', 1); cizgi([[3.02, 1.6], [3.02, 0.95]], 'rgba(70,72,78,.35)', 1); cizgi([[1.95, 1.4], [1.98, 1]], 'rgba(70,40,40,.2)', 1);
        cizgi([[3.02, 1.02], [6.1, 1.04]], 'rgba(70,72,78,.25)', 1); cizgi([[2.1, 1.3], [3.02, 1.42]], 'rgba(70,72,78,.28)', 1); cizgi([[4.13, 1.62], [6.6, 1.72]], 'rgba(70,72,78,.2)', 1);
        cizgi([[5.35, 1.9], [5.35, 1.62], [6.3, 1.74], [6.3, 1.92]], 'rgba(70,72,78,.25)', 1);
        for (const [s, h, q] of [[4.9, 1.7, 3], [4.45, 1.25, 2.4], [4.45, 1.21, 2.4], [3.3, 1.2, 2]]) { const p = sh(s, h); g.fillStyle = 'rgba(60,60,64,.6)'; g.beginPath(); g.arc(p[0], p[1], q * 0.7, 0, 7); g.fill(); }
        // kurtarma oku ve fırlatma koltuğu üçgeni
        { const p = sh(5.02, 1.76); g.fillStyle = R.kirmizi; g.beginPath(); g.moveTo(p[0] - 8, p[1] - 5); g.lineTo(p[0] + 8, p[1] - 5); g.lineTo(p[0], p[1] + 8); g.fill(); g.fillStyle = '#fff'; g.font = '700 3.6px Arial'; g.textAlign = 'center'; g.fillText('DANGER', p[0], p[1]); }
      }
      if (ad === 'B') {
        const eteK = egri([[6.1, 1.115], [6.6, 1.09], [7, 1.13], [7.6, 1.19], [10.25, 1.19], [10.6, 1.1], [11.2, 1.125], [12, 1.2], [13.3, 1.3], [14.1, 1.36]]);
        karin(a, B, 6.05, 14.2, eteK, 1);
        // sırtta kuyruğa giden kırmızı
        yol([st(9.4, -0.1), st(14.2, -0.1), st(14.2, 0.022), st(10.4, 0.022), st(9.4, 0)]); g.fillStyle = R.kirmizi; g.fill();
        // arma (kalkan)
        yapistir(g, a, B, 6.63, 6.95, 1.47, 1.11, (c, w, h) => { const kalkan = k => { c.beginPath(); c.moveTo(k, k); c.lineTo(w - k, k); c.lineTo(w - k, h * 0.6); c.quadraticCurveTo(w - k, h - k * 2.2, w / 2, h - k); c.quadraticCurveTo(k, h - k * 2.2, k, h * 0.6); c.closePath(); };
          kalkan(2); c.fillStyle = '#6d0b14'; c.fill(); kalkan(12); c.fillStyle = R.kirmizi; c.fill(); c.save(); kalkan(12); c.clip(); c.fillStyle = '#5d0a12'; c.fillRect(0, 0, w, h * 0.23); c.restore(); for (let i = 0; i < 8; i++) yildizCiz(c, w * (0.14 + i * 0.103), h * 0.14, 9, -PI / 2, '#fff'); hilalCiz(c, w * 0.45, h * 0.55, w * 0.22, 0.3, R.kirmizi, { iz: false }); });
        yapistir(g, a, B, 12.26, 12.58, 1.64, 1.34, (c, w, h) => { c.fillStyle = '#5b5f64'; c.translate(w / 2, h * 0.52); c.scale(w / 24, h / 21); c.beginPath(); c.ellipse(0, 1, 2.4, 5.4, 0, 0, 7); c.fill(); for (const y of [-1, 1]) { for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(y * (3.6 + i * 1.15), -1.4 + i * 0.75, 0.72, 6.2 - i * 0.55, y * 0.14, 0, 7); c.fill(); } c.beginPath(); c.ellipse(y * 1.9, -6.6, 1.5, 1.6, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(y * 3, -7.4); c.lineTo(y * 5, -6.2); c.lineTo(y * 2.6, -5.8); c.fill(); c.beginPath(); c.ellipse(y * 1.7, 7.6, 0.9, 2.2, y * 0.6, 0, 7); c.fill(); } c.beginPath(); c.moveTo(-1.6, 5); c.lineTo(1.6, 5); c.lineTo(2.6, 9); c.lineTo(-2.6, 9); c.fill(); });
        // servis kapakları, panel çizgileri
        g.fillStyle = 'rgba(40,42,46,.85)'; for (const [s, h, w, y] of [[11.55, 1.335, 10, 3], [10.92, 1.64, 5, 5]]) { const k = sh(s, h); g.fillRect(k[0] - w / 2, k[1] - y / 2, w, y); }
        for (const s of [6.62, 7.55, 9.0, 10.55, 11.05, 11.95, 13.45]) cizgi([[s, B.T(s) - 0.002], [s, eteK(s)]], 'rgba(70,72,78,.3)', 1, 10);
        cizgi([[7.55, 1.5], [10.55, 1.62], [13.4, 1.68]], 'rgba(70,72,78,.2)', 1); cizgi([[12.0, 1.84], [13.0, 1.36]], 'rgba(70,72,78,.35)', 1);
        cizgi([[10.62, 1.66], [10.9, 1.66], [10.9, 1.4], [10.62, 1.4], [10.62, 1.66]], 'rgba(70,72,78,.28)', 1); cizgi([[11.2, 1.38], [11.42, 1.38], [11.42, 1.27], [11.2, 1.27], [11.2, 1.38]], 'rgba(70,72,78,.28)', 1);
        // motor çevresinde ısıdan kararma
        const gr = g.createLinearGradient(...st(13.5, 0), ...st(14.05, 0)); gr.addColorStop(0, 'rgba(90,80,70,0)'); gr.addColorStop(1, 'rgba(90,80,70,.28)'); g.fillStyle = gr; const x0 = Math.min(st(13.5, 0)[0], st(14.1, 0)[0]); g.fillRect(x0, a.y, a.g * 0.6 / 8.05, a.y2);
      }
      if (ad === 'C') {
        // sırtın koyu grisi, altında beyaz ince şerit ve kırmızı
        const kirUst = yumusak([[8.0, 1.8], [9.0, 1.93], [9.7, 2.035], [10.3, 2.13], [10.4, 2.2]], 20);
        const griAlt = yumusak([[7.92, 1.86], [8.3, 1.925], [9.1, 2.025], [9.7, 2.1], [10.15, 2.17]], 16);
        const gr = g.createLinearGradient(0, a.y, 0, a.y + a.y2); gr.addColorStop(0, '#8e9194'); gr.addColorStop(1, '#707478');
        yol([st(8.14, -0.05), st(8.13, 0.3), st(8.06, 0.62), ...griAlt.map(p => sh(...p)), st(10.12, -0.05)]); g.fillStyle = gr; g.fill();
        yol([...kirUst.map(p => sh(...p)), st(10.33, -0.05), st(11, -0.05), st(11, 1.05), st(7.9, 1.05)]); g.fillStyle = R.kirmizi; g.fill();
        // panel çizgileri
        for (const s of [6.42, 7.42, 8.55, 9.05, 9.6]) { yol(Array.from({ length: 13 }, (_, i) => st(s, i / 12))); g.strokeStyle = s > 8 ? 'rgba(30,32,36,.4)' : 'rgba(70,72,78,.35)'; g.lineWidth = 1; g.stroke(); }
        // K. Atatürk imzası ve pilot adının yeri
        yapistir(g, a, C, 7.38, 8.0, 2.26, 2.04, (c, w, h) => { c.translate(w * 0.5, h * 0.52); c.rotate(-0.09 * (yan ? -1 : 1)); c.scale(w / 66, w / 66); c.strokeStyle = '#1b1c20'; c.lineWidth = 1.15; c.lineCap = c.lineJoin = 'round'; c.beginPath();
          c.moveTo(-24, -7); c.lineTo(-27, 7); c.moveTo(-15, -7); c.lineTo(-26, 0.5); c.lineTo(-17, 7); c.moveTo(-13.2, 6.6); c.lineTo(-12.8, 7); c.moveTo(-3, -5); c.bezierCurveTo(-12, -6, -12, 8, -4, 4); c.lineTo(-2, -5); c.lineTo(-2, 5); c.bezierCurveTo(1, 4, 3, -4, 4, -8); c.lineTo(2, 5); c.moveTo(0, -2.5); c.lineTo(8, -3.6); c.moveTo(9, 0); c.bezierCurveTo(4, -1, 4, 6, 8, 4); c.lineTo(10, 0); c.lineTo(10, 5); c.lineTo(14, -8); c.lineTo(12.5, 5); c.moveTo(10, -2.5); c.lineTo(19, -4.6); c.moveTo(15, 0.5); c.lineTo(15, 5); c.lineTo(18, 0.5); c.lineTo(18, 5); c.lineTo(21.5, 0); c.moveTo(24, -8); c.lineTo(21.5, 5); c.moveTo(28, -2.5); c.lineTo(22.6, 1.4); c.lineTo(31, 7); c.stroke(); });
        yapistir(g, a, C, 6.72, 7.32, 1.985, 1.915, (c, w, h) => { c.fillStyle = 'rgba(82,86,92,.85)'; c.font = `700 ${h * 0.8}px "Bahnschrift", Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TÜRK YILDIZLARI', w / 2, h / 2, w); });
        // kanopi çerçevesi beyaz, pervaz çizgisi
        yol(Array.from({ length: 13 }, (_, i) => st(kar(4.2, 6.2, i / 12), 0.9))); g.strokeStyle = 'rgba(60,62,68,.5)'; g.lineWidth = 1.2; g.stroke();
      }
      // hafif kir / ton farkı
      for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.5 ? 'rgba(80,76,66,.025)' : 'rgba(255,255,255,.03)'; g.fillRect(a.x + r() * a.g, a.y + r() * a.y2, 8 + r() * 60, 2 + r() * 10); }
    });
  }
  /** Karın deseni: P parçasında s0-s1 arası, etek(s) yüksekliğinin altı kırmızı; beyaz yaylar öne doğru bombeli */
  function karin(a, P, s0, s1, etek) {
    const px = (s, x) => { const k = P.kesit(s); return a.px(s, tAlt(k, x)); }, f = x => x < 0.42 ? 1.55 * x * x : 0.273 + (x - 0.42) * 1.302 + (x - 0.42) ** 2 * 3.2;
    g.save(); g.beginPath(); const L = 60; for (let i = 0; i <= L; i++) { const s = kar(s0, s1, i / L), p = a.px(s, tYuk(P.kesit(s), etek(s))); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }
    const u = a.px(s1, 1.05), v = a.px(s0, 1.05); g.lineTo(...u); g.lineTo(...v); g.closePath(); g.clip();
    // önce hepsi kırmızı, burun bölümü beyaz, sonra beyaz yaylar
    g.fillStyle = RENK.kirmizi; g.fillRect(a.x - 3, a.y - 3, a.g + 6, a.y2 + 6);
    const yay = (e0, e1) => { g.beginPath(); const N = 26, X = 0.95; for (let i = 0; i <= N; i++) { const x = X * i / N; g[i ? 'lineTo' : 'moveTo'](...px(e0 + f(x), x)); } for (let i = N; i >= 0; i--) { const x = X * i / N; g.lineTo(...px(e1 + f(x), x)); } g.closePath(); g.fillStyle = RENK.beyaz; g.fill(); };
    yay(0.2, 3.02);
    for (let k = 0; k < 9; k++) { const m = 3.52 + k * 0.665, w = kar(0.4, 0.1, k / 8); yay(m - w / 2, m + w / 2); }
    // kapak çizgileri
    g.strokeStyle = 'rgba(50,10,14,.45)'; g.lineWidth = 1; for (const s of [3.3, 4.5, 7.7, 8.4, 9.5, 10.4, 11.5, 12.6, 13.4]) { g.beginPath(); g.moveTo(...px(s, 0.02)); g.lineTo(...px(s, 0.6)); g.stroke(); }
    for (const x of [0.1, 0.36]) { g.beginPath(); for (let i = 0; i <= 20; i++) { const s = kar(7.7, 13.4, i / 20); g[i ? 'lineTo' : 'moveTo'](...px(s, x)); } g.stroke(); }
    g.restore();
  }

  // ----- yan yazılar: ince çözünürlüklü yamalar, altına gövdenin kendi boyası kopyalanır -----
  for (const yan of [0, 1]) for (const [ad, P, adi] of [['A', A, 'yaziA'], ['B', B, 'yaziB']]) {
    const t = ADA[adi][yan], k = ADA[ad][yan], p = k.px(t.ters ? t.sb : t.sa, t.ba), q = k.px(t.ters ? t.sa : t.sb, t.bb); const kx = (q[0] - p[0]) / t.g, ky = (q[1] - p[1]) / t.y2; g.drawImage(g.canvas, p[0] - 4 * kx, p[1] - 4 * ky, q[0] - p[0] + 8 * kx, q[1] - p[1] + 8 * ky, t.x - 4, t.y - 4, t.g + 8, t.y2 + 8);
    if (ad === 'A') yapistir(g, t, P, 5.11, 5.84, 1.39, 1.165, (c, w, h) => { const b = h * 0.46, y = h * 0.52; c.translate(w / 2, y); c.rotate(yan ? -0.05 : 0.05); c.translate(-w / 2, -y); c.fillStyle = '#fff'; c.textBaseline = 'middle'; c.font = `italic 700 ${b}px "Bahnschrift", "Arial Narrow", Arial, sans-serif`; const [m1, m2, x] = yan ? ['TÜRK', 'YILDIZLARI', 0.36] : ['TURKISH', 'STARS', 0.55]; c.textAlign = 'right'; c.fillText(m1, w * (x - 0.095), y - h * 0.03, w * (x - 0.1)); hilalCiz(c, w * x, y, h * 0.36, 0.42, R.kirmizi, { el: -1, yr: 0.3 }); c.textAlign = 'left'; c.fillText(m2, w * (x + 0.075), y - h * 0.03, w * (0.92 - x)); }, 900);
    else yapistir(g, t, P, 10.68, 12.06, 1.585, 1.4, (c, w, h) => { c.fillStyle = '#26282c'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${h * 0.86}px "Bahnschrift", "Arial Narrow", Arial, sans-serif`; const m = yan ? 'TÜRK HAVA KUVVETLERİ' : 'TURKISH AIR FORCE', en = c.measureText(m).width; c.translate(w / 2, h * 0.56); c.scale(w * 0.97 / en, 1); c.fillText(m, 0, 0); }, 700);
    g.drawImage(g.canvas, t.x, t.y, t.g, t.y2, p[0], p[1], q[0] - p[0], q[1] - p[1]);
  }

  // ----- kamburdaki numaralar (1-8) -----
  for (let no = 1; no <= 8; no++) {
    const h = ADA.hane(no), a = new Ada(h.x, h.y, h.g, h.y2, NUMARA.s0, NUMARA.s1, false, NUMARA.t0, NUMARA.t1); g.fillStyle = R.beyaz; g.fillRect(a.x - 3, a.y - 3, a.g + 6, a.y2 + 6);
    yapistir(g, a, C, NUMARA.s0, NUMARA.s1, 2.375, 2.03, (c, w, hh) => { c.save(); c.translate(w * 0.5, hh * 0.54); c.transform(1, 0, -0.17, 1, 0, 0); c.scale(1.25, 1); const gr = c.createLinearGradient(-w * 0.2, -hh * 0.3, w * 0.2, hh * 0.3); gr.addColorStop(0, '#6c7177'); gr.addColorStop(0.6, '#8b9095'); gr.addColorStop(1, '#b0b3b6'); c.fillStyle = gr; c.font = `900 ${hh * 1.18}px "Arial Black", Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(no), 0, 0); c.fillStyle = R.beyaz; for (let i = 0; i < 3; i++) c.fillRect(-w * 0.4, hh * (0.08 + i * 0.12), w * (0.36 - i * 0.05), hh * 0.034); c.restore(); });
    const b = ADA.seri(no); g.fillStyle = R.kirmizi; g.fillRect(b.x - 3, b.y - 3, b.g + 6, b.y2 + 6); g.fillStyle = '#fff'; g.font = '900 30px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(SERILER[no - 1], b.x + 34, b.y + 18, 58); hilalCiz(g, b.x + 77, b.y + 17, 12, 0.35, R.kirmizi, { iz: false, yr: 0.4 });
  }

  // ----- dikey kuyruk (iki yüz aynı) -----
  { const a = ADA.fin; g.fillStyle = R.kirmizi; g.fillRect(a.x - 3, a.y - 3, a.g + 6, a.y2 + 6);
    const olc = a.g / 3.5, p = a.px(12.47, 2.86); g.save(); g.translate(...p); hilalCiz(g, 0, 0, 0.42 * olc, 0.27, R.kirmizi, { yd: 1.32, yr: 0.36 });
    g.restore(); for (const [s, h] of [[12.5, 3.34], [12.57, 3.3], [12.64, 3.26]]) { const q = a.px(s, h); jetCiz(g, q[0], q[1], 6, 2.55 + PI, '#fff'); }
    const c = (l, k = 'rgba(60,6,12,.6)', w = 1.2) => { yol(l.map(q => a.px(...q))); g.strokeStyle = k; g.lineWidth = w; g.stroke(); };
    c([[12.98, 1.9], [12.905, 3.69], [13.24, 3.69]]); c([[11.9, 3.35], [13.3, 3.4]], 'rgba(60,6,12,.25)'); c([[12.95, 2.95], [13.45, 2.95]], 'rgba(60,6,12,.4)'); c([[11.45, 2.05], [12.62, 3.95]], 'rgba(60,6,12,.25)'); c([[10.4, 1.98], [13.6, 1.98]], 'rgba(60,6,12,.4)');
    for (const h of [3.1, 3.2, 3.3, 3.4, 3.5]) c([[finArka(h) - 0.06, h], [finArka(h), h]], 'rgba(255,220,150,.6)', 1);
    { const q = a.px(12.98, 3.62); g.fillStyle = '#e9e6da'; g.fillRect(q[0] - 3, q[1] - 3, 6, 6); } { const q = a.px(12.48, 3.52); g.fillStyle = '#ff5a48'; g.fillRect(q[0] - 5, q[1] - 3, 10, 6); } }

  // ----- kanat üstü: gümüş gri + beyaz/kırmızı/beyaz kavis -----
  const serit = (a, on, kon, kar2, ark) => { const c = l => yumusak(l, 24).map(p => a.px(...p)); const d = (x, y, renk) => { yol([...c(x), ...c(y).reverse()]); g.closePath(); g.fillStyle = renk; g.fill(); }; d(on, ark, R.beyaz); d(kon, kar2, R.kirmizi); };
  { const a = ADA.kanatUst; kirp(a, () => {
    g.fillStyle = R.gumus; g.fillRect(a.x - 3, a.y - 3, a.g + 6, a.y2 + 6);
    // hücum kenarı tarafı biraz açık, kavisin arkasında camgöbeğine çalan gri gölge
    yol([a.px(7.7, 1.1), ...yumusak([[7.81, 1.154], [8.36, 1.65], [8.81, 2.17], [9.14, 2.78], [9.42, 3.6]], 20).map(p => a.px(...p)), a.px(8.9, 3.6)]); g.fillStyle = '#a4a7a9'; g.fill();
    yol([...yumusak([[7.9, 1.15], [8.53, 1.49], [9.09, 1.93], [9.53, 2.46], [9.81, 2.95], [10.07, 3.6]], 20).map(p => a.px(...p)), ...yumusak([[10.3, 3.6], [10.0, 2.8], [9.68, 2.36], [9.24, 1.86], [8.62, 1.42], [7.9, 1.15]], 20).map(p => a.px(...p))]); g.fillStyle = '#87969b'; g.fill();
    serit(a, [[7.8, 1.14], [8.36, 1.65], [8.81, 2.17], [9.14, 2.78], [9.42, 3.6]], [[7.84, 1.155], [8.42, 1.62], [8.9, 2.13], [9.27, 2.73], [9.57, 3.6]], [[7.88, 1.15], [8.5, 1.55], [9.03, 2.02], [9.44, 2.56], [9.7, 3.05], [9.88, 3.6]], [[7.92, 1.14], [8.53, 1.47], [9.09, 1.92], [9.53, 2.46], [9.81, 2.95], [10.06, 3.6]]);
    kanatCizgi(a, 'rgba(45,48,52,.55)'); { const p = a.px(9.72, 3.3); g.fillStyle = '#1c1d20'; g.beginPath(); g.arc(p[0], p[1], 3, 0, 7); g.fill(); } }); }
  // ----- kanat altı: kırmızı; ay-yıldız yalnızca sol kanatta -----
  ADA.kanatAlt.forEach((a, i) => kirp(a, () => { g.fillStyle = R.kirmizi; g.fillRect(a.x - 3, a.y - 3, a.g + 6, a.y2 + 6);
    if (!i) { const p = a.px(8.98, 2.1), q = a.px(9.44, 2.46), olc = a.g / 4.5, sy = a.y2 / 3.2 / olc; g.save(); g.translate(...p); g.scale(1, sy); hilalCiz(g, 0, 0, 0.45 * olc, Math.atan2((q[1] - p[1]) / sy, q[0] - p[0]), R.kirmizi, { el: 1, yr: 0.32, yd: 1.3 }); g.restore(); }
    kanatCizgi(a, 'rgba(60,6,12,.5)'); }));
  function kanatCizgi(a, k) {
    const c = (l, w = 1.2) => { yol(l.map(q => a.px(...q))); g.strokeStyle = k; g.lineWidth = w; g.stroke(); };
    c([[mentese(0.6), 0.6], [mentese(2.71), 2.71], [kanatArka(2.71), 2.71]], 1.8); c([[mentese(1.93), 1.93], [kanatArka(1.93), 1.93]], 1.8); c([[7.82, 1.17], [8.07, 1.17], [9.34, 3.42]], 1.4);
    c([[8.35, 0.6], [8.75, 1.5], [9.75, 3.4]], 0.7); c([[9.15, 0.6], [9.35, 2.2]], 0.7); c([[8.2, 1.5], [9.6, 1.62]], 0.7); c([[8.75, 2.3], [9.68, 2.35]], 0.7); c([[7.35, 0.95], [7.95, 0.95], [8.2, 1.15]], 0.9);
  }
  // ----- yatay kuyruk üstü -----
  { const a = ADA.kuyruk; kirp(a, () => { g.fillStyle = R.gumus; g.fillRect(a.x - 3, a.y - 3, a.g + 6, a.y2 + 6);
    serit(a, [[11.7, 0.66], [12.2, 1.1], [12.52, 1.6], [12.72, 2.25]], [[11.76, 0.66], [12.27, 1.06], [12.63, 1.55], [12.86, 2.25]], [[11.82, 0.66], [12.38, 1.0], [12.8, 1.5], [13.06, 2.25]], [[11.88, 0.64], [12.42, 0.94], [12.9, 1.45], [13.17, 2.25]]);
    yol([[12.0, 0.5], [13.1, 2.1]].map(q => a.px(...q))); g.strokeStyle = 'rgba(45,48,52,.35)'; g.lineWidth = 1; g.stroke(); }); }
  // ----- kanat ucu depoları -----
  ADA.depo.forEach(a => { g.fillStyle = R.kirmizi; g.fillRect(a.x - 3, a.y - 3, a.g + 6, a.y2 + 6); const p = a.px(9.0, 0.5); for (const [x, y] of [[0, 0], [-6, -5], [6, -5], [-12, 0], [12, 0], [-5, 6], [6, 6], [0, -11]]) yildizCiz(g, p[0] + x, p[1] + y, 3, 0, '#fff');
    for (const s of [8.15, 9.35, 10.1]) { yol([a.px(s, 0), a.px(s, 1)]); g.strokeStyle = 'rgba(60,6,12,.45)'; g.lineWidth = 1; g.stroke(); }
    const c0 = a.px(DEPO.s0 - 0.02, 0)[0], c1 = a.px(DEPO.s0 + 0.09, 0)[0]; g.fillStyle = '#d7d8d8'; g.fillRect(Math.min(c0, c1), a.y - 3, Math.abs(c1 - c0), a.y2 + 6); });
}
function jetCiz(g, x, y, b, aci, renk) { g.save(); g.translate(x, y); g.rotate(aci); g.scale(b / 6, b / 6); g.fillStyle = renk; g.beginPath(); for (const p of [[7, 0], [2, -1], [-1, -5], [-2.5, -5], [-1.6, -1], [-4, -1], [-5.4, -2.8], [-6, -2.8], [-5.6, 0], [-6, 2.8], [-5.4, 2.8], [-4, 1], [-1.6, 1], [-2.5, 5], [-1, 5], [2, 1]]) g.lineTo(...p); g.fill(); g.restore(); }

// ================= ÖRGÜ =================
/** Köşe biriktirici: bütün dış model tek ağ, hareketli parçalar kemik numarasıyla ayrılır */
export class Orgu {
  constructor() { this.p = []; this.n = []; this.u = []; this.k = []; this.i = []; this.kemik = 0; this.M = null; }
  get ucgen() { return this.i.length / 3; }
  kose(p, n, u) { const v = p.clone(), q = n.clone(); if (this.M) { v.applyMatrix4(this.M); q.transformDirection(this.M); } this.p.push(v.x, v.y, v.z); this.n.push(q.x, q.y, q.z); this.u.push(u[0], u[1]); this.k.push(this.kemik); return this.p.length / 3 - 1; }
  /**
   * P[i][j] ızgarası; (i artı, j artı) yönlerinin çarpımı dışa bakar, ters: aynalı parça.
   * uv: (i, j, bölge) → [u, v]; bolge: (i, j) hücrenin adı, null = delik; kapali: j başı ile sonu aynı
   */
  izgara(P, { uv, bolge = null, ters = false, kapali = false, simetrik = false } = {}) {
    const ni = P.length, nj = P[0].length, N = P.map(r => r.map(() => new THREE.Vector3())), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    const kat = (x, y, z, ...yer) => { a.subVectors(y, x); b.subVectors(z, x); c.crossVectors(a, b); if (ters) c.negate(); for (const q of yer) q.add(c); };
    for (let i = 0; i < ni - 1; i++) for (let j = 0; j < nj - 1; j++) { const A0 = P[i][j], B0 = P[i + 1][j], C0 = P[i][j + 1], D0 = P[i + 1][j + 1]; kat(A0, B0, C0, N[i][j], N[i + 1][j], N[i][j + 1]); kat(B0, D0, C0, N[i + 1][j], N[i + 1][j + 1], N[i][j + 1]); }
    if (kapali) for (let i = 0; i < ni; i++) { N[i][0].add(N[i][nj - 1]); N[i][nj - 1].copy(N[i][0]); }
    // bir uçta tek noktada toplanan halkalar: ortak normal
    for (const i of [0, ni - 1]) if (P[i][0].distanceToSquared(P[i][nj >> 1]) < 1e-9) { const t = new THREE.Vector3(); N[i].forEach(q => t.add(q)); N[i].forEach(q => q.copy(t)); }
    for (let i = 0; i < ni; i++) for (let j = 0; j < nj; j++) { if (simetrik && Math.abs(P[i][j].x) < 1e-4) N[i][j].x = 0; if (N[i][j].lengthSq() < 1e-16) N[i][j].set(0, 1, 0); N[i][j].normalize(); }
    const D1 = new Map(), al = (i, j, bl) => { const an = bl + '|' + i + '|' + j; let v = D1.get(an); if (v === undefined) D1.set(an, v = this.kose(P[i][j], N[i][j], uv(i, j, bl))); return v; };
    for (let i = 0; i < ni - 1; i++) for (let j = 0; j < nj - 1; j++) {
      const bl = bolge ? bolge(i, j) : ''; if (bl === null) continue;
      const q = [al(i, j, bl), al(i + 1, j, bl), al(i, j + 1, bl), al(i + 1, j + 1, bl)], ek = (x, y, z, X, Y, Z) => { if (X.distanceToSquared(Y) < 1e-10 || Y.distanceToSquared(Z) < 1e-10 || X.distanceToSquared(Z) < 1e-10) return; ters ? this.i.push(x, z, y) : this.i.push(x, y, z); };
      ek(q[0], q[1], q[2], P[i][j], P[i + 1][j], P[i][j + 1]); ek(q[1], q[3], q[2], P[i + 1][j], P[i + 1][j + 1], P[i][j + 1]);
    }
    return this;
  }
  /** Düz yüzlü çokgen (dışarıdan bakınca saat yönünün tersi) */
  yuz(l, uv) { const a = new THREE.Vector3().subVectors(l[1], l[0]), b = new THREE.Vector3().subVectors(l[2], l[0]), n = a.cross(b).normalize(), k = l.map((q, i) => this.kose(q, n, typeof uv === 'function' ? uv(q, i) : uv)); for (let i = 1; i < l.length - 1; i++) this.i.push(k[0], k[i], k[i + 1]); return this; }
  /** Kutu: merkez, boyut (x, y, z) */
  kutu(m, gx, gy, gz, uv) { const q = (a, b, c) => new THREE.Vector3(m.x + a * gx / 2, m.y + b * gy / 2, m.z + c * gz / 2); for (const f of [[[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]], [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]], [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]]]) this.yuz(f.map(t => q(...t)), uv); return this; }
  /** a'dan b'ye boru (kapaklı) */
  boru(a, b, ra, rb, n, uv, kapak = true) {
    const y = new THREE.Vector3().subVectors(b, a), e = y.clone().normalize(), s = Math.abs(e.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), u = new THREE.Vector3().crossVectors(e, s).normalize(), w = new THREE.Vector3().crossVectors(e, u);
    const h = (m, r) => Array.from({ length: n + 1 }, (_, j) => { const t = j / n * 2 * PI; return m.clone().addScaledVector(u, Math.cos(t) * r).addScaledVector(w, Math.sin(t) * r); });
    this.izgara([h(a, ra), h(b, rb)], { uv: () => uv, kapali: true, ters: true });
    if (kapak) { this.yuz(h(b, rb).slice(0, n), uv); this.yuz(h(a, ra).slice(0, n).reverse(), uv); } return this;
  }
  /** z ekseni çevresinde dönel yüzey. profil: [[z, r]...] z artarak dışa bakar; m: eksen noktası */
  donel(m, profil, n, uv, { ters = false, ex = 1, ey = 1, a0 = 0, bolge = null } = {}) {
    const P = profil.map(([z, r]) => Array.from({ length: n + 1 }, (_, j) => { const t = a0 + j / n * 2 * PI; return new THREE.Vector3(m.x + Math.sin(t) * r * ex, m.y + Math.cos(t) * r * ey, m.z + z); }));
    return this.izgara(P, { uv: typeof uv === 'function' ? uv : () => uv, kapali: true, ters, bolge });
  }
  geometri(iskeletli) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    if (iskeletli) { const n = this.k.length, k = new Uint8Array(n * 4), w = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { k[i * 4] = this.k[i]; w[i * 4] = 255; } g.setAttribute('skinIndex', new THREE.BufferAttribute(k, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4, true)); }
    g.setIndex(this.i); return g;
  }
}

// ================= PARÇALAR =================
const TAM = {
  a: [0.65, 0.72, 0.85, 1.05, 1.3, 1.6, 1.9, 2.2, 2.55, 2.9, 3.3, 3.7, 4.0, 4.15, 4.3, 4.45, 4.6, 4.85, 5.1, 5.35, 5.6, 5.85, 6.1, 6.4, 6.7, 7.0, 7.4, 7.8, 8.2, 8.7, 9.2, 9.8, 10.5, 11.2], at: 24,
  b: [6.14, 6.18, 6.26, 6.4, 6.6, 6.8, 7.0, 7.2, 7.4, 7.6, 7.8, 8.05, 8.3, 8.6, 8.9, 9.2, 9.5, 9.8, 10.15, 10.6, 11.1, 11.6, 12.1, 12.6, 13.1, 13.6, 14.05], bt: 26,
  c: [4.13, 4.2, 4.28, 4.38, 4.5, 4.65, 4.8, 4.95, 5.08, 5.19, 5.35, 5.5, 5.7, 5.9, 6.08, 6.3, 6.5, 6.65, 6.85, 7.05, 7.2, 7.5, 7.85, 8.25, 8.65, 9.1, 9.5, 9.9, 10.2, 10.55, 10.9], ct: 12
};
const AZ = {
  a: [0.65, 0.9, 1.3, 1.9, 2.6, 3.4, 4.15, 5.1, 6.4, 7.6, 9.2], at: 8,
  b: [6.14, 6.6, 7.2, 7.8, 8.4, 9.0, 9.8, 11.2, 12.6, 14.05], bt: 8,
  c: [4.13, 4.35, 4.7, 5.1, 5.6, 6.1, 6.5, 7.2, 8.2, 9.4, 10.3, 10.9], ct: 4
};
const yanUv = (a, s, t) => a.uv(s, t), yama = (l, i, j, a, n) => l[i] >= a.sa - 0.01 && l[i + 1] <= a.sb + 0.01 && j / n >= a.ba - 0.001 && (j + 1) / n <= a.bb + 0.001;

function govdeKur(o, q, cam, no, tam) {
  for (const yan of [0, 1]) {
    const x = yan ? 1 : -1, ters = !yan;
    // --- burun ve orta gövde ---
    { const n = q.at, P = q.a.map(s => { const k = A.kesit(s); return Array.from({ length: n + 1 }, (_, j) => { const p = nokta(k, j / n); return V3(x * p[0], p[1], s); }); });
      o.izgara(P, { uv: (i, j, bl) => yanUv(bl === 'yazi' ? ADA.yaziA[yan] : ADA.A[yan], q.a[i], j / n), ters, simetrik: true, bolge: tam ? (i, j) => q.a[i] >= 4.59 && q.a[i + 1] <= 6.11 && j < 4 ? null : yama(q.a, i, j, ADA.yaziA[yan], n) ? 'yazi' : '' : null }); }
    // --- hava alığı ve motor gövdesi ---
    { const n = q.bt, P = q.b.map((s, i) => { const k = B.kesit(s), e = sikis((7.25 - s) / 1.1); return Array.from({ length: n + 1 }, (_, j) => { const p = nokta(k, j / n), g = (p[0] - k.xi) / k.w; return V3(x * p[0], p[1], s + g * 0.32 * e); }); });
      const gercekS = (i, j) => P[i][j].z + S0;
      o.izgara(P, { uv: (i, j, bl) => yanUv(bl === 'yazi' ? ADA.yaziB[yan] : ADA.B[yan], gercekS(i, j), j / n), ters, simetrik: true, bolge: tam ? (i, j) => yama(q.b, i, j, ADA.yaziB[yan], n) ? 'yazi' : '' : null });
      if (tam) {
        // ağzın yuvarlak kenarı ve karanlık kanal
        const ic = (d, ds) => { const k = B.kesit(6.14); return Array.from({ length: n + 1 }, (_, j) => { const p = nokta(k, j / n), my = 1.35, mx = k.xi + k.w * 0.42, g = (p[0] - k.xi) / k.w; return V3(x * Math.max(k.xi + 0.004, mx + (p[0] - mx) * d), my + (p[1] - my) * d, 6.14 + g * 0.32 + ds); }); };
        const K = [ic(1, 0), ic(0.985, -0.012), ic(0.955, 0.004), ic(0.93, 0.05), ic(0.9, 0.24), ic(0.84, 0.55)], renk = ['beyaz', 'beyaz', 'beyaz', 'icgri', 'karanlik'];
        o.izgara(K, { uv: (i, j, bl) => renkUv(renk[+bl]), ters: !ters, bolge: i => String(i) });
        o.yuz(yan ? K[5].slice() : K[5].slice().reverse(), renkUv('karanlik'));
        // ayırma levhasının kanala bakan yüzü: önü kırmızı, içi karanlık
        const duvar = ds => { const k = B.kesit(6.14 + ds); return [V3(x * (k.xi + 0.002), k.T - 0.012, 6.14 + ds), V3(x * (k.xi + 0.002), k.B + 0.012, 6.14 + ds)]; };
        o.izgara([duvar(0), duvar(0.3), duvar(0.86)], { uv: (i, j, bl) => renkUv(['kirmizi', 'karanlik'][+bl]), ters, bolge: i => String(i) });
        const plaka = s => { const k = B.kesit(s); return [V3(x * k.xi, k.T, s), V3(x * k.xi, k.B, s)]; };
        o.izgara([6.14, 6.6, 7.0, 7.3].map(plaka), { uv: () => renkUv('kirmizi'), ters: !ters });
      } else { const k = B.kesit(6.14), l = []; for (let j = 0; j <= n; j++) { const p = nokta(k, j / n); l.push(V3(x * p[0], p[1], 6.14 + (p[0] - k.xi) / k.w * 0.32)); } o.yuz(yan ? l : l.reverse(), renkUv('karanlik')); }
      // arka kapak
      const son = P[P.length - 1], l = son.map(p => p.clone()); o.yuz(yan ? l : l.reverse(), renkUv('luleIc')); }
    // --- kanopi, kambur, sırt ---
    { const n = q.ct, P = q.c.map(s => { const k = C.kesit(s); return Array.from({ length: n + 1 }, (_, j) => { const p = nokta(k, j / n); return V3(x * p[0], p[1], s); }); });
      const camMi = (i, j) => { const s0 = q.c[i], s1 = q.c[i + 1]; return (s0 >= (tam ? 4.19 : 4.1) && s1 <= 5.11 || s0 >= (tam ? 5.18 : 5.09) && s1 <= 6.11) && (j + 1) / n <= 0.93; };
      const hane = (i, j) => q.c[i] >= NUMARA.s0 - 0.01 && q.c[i + 1] <= NUMARA.s1 + 0.01 && j / n >= NUMARA.t0 - 0.01 && (j + 1) / n <= NUMARA.t1 + 0.01;
      const H = yan ? ADA.haneSag(no) : ADA.hane(no);
      o.izgara(P, { ters, simetrik: true, bolge: (i, j) => camMi(i, j) ? (tam ? null : 'cam') : hane(i, j) ? 'no' : '', uv: (i, j, bl) => bl === 'cam' ? renkUv('cam') : bl === 'no' ? H.uv((q.c[i] - NUMARA.s0) / (NUMARA.s1 - NUMARA.s0), (j / n - NUMARA.t0) / (NUMARA.t1 - NUMARA.t0)) : yanUv(ADA.C[yan], q.c[i], j / n) });
      if (cam) cam.izgara(P, { ters, simetrik: true, bolge: (i, j) => camMi(i, j) ? '' : null, uv: (i, j) => [q.c[i], j / n] });
    }
  }
}

/** Kanat benzeri yüzeyin bir parçası. on/arka: gerçek hücum/firar kenarı; a, b: parçanın önü/arkası; ys: açıklık durakları */
function yuzey(o, { x, ys, on, arka, a = on, b = arka, h, kalin, cs, ustUv, altUv, on_kapak, dikey = false, uc = null, arkaKapak = false }) {
  const N = cs.length, yer = (y, c, e) => { const s = kar(a(y), b(y), c), k = (s - on(y)) / (arka(y) - on(y)), z = kalin(y) * kanatKalin(k) * 0.5; return dikey ? V3(e * z, y, s) : V3(x * y, h(y) + e * z, s); };
  const G = e => cs.map(c => ys.map(y => yer(y, c, e))), S = (i, j) => kar(a(ys[j]), b(ys[j]), cs[i]);
  // üst: (s artı, y artı) çarpımı sağ kanatta yukarı bakar mı? z × x = +y → evet
  if (dikey) { o.izgara(G(1), { uv: (i, j) => ustUv(S(i, j), ys[j]), ters: true }); o.izgara(G(-1), { uv: (i, j) => altUv(S(i, j), ys[j]) }); }
  else { o.izgara(G(1), { uv: (i, j) => ustUv(S(i, j), ys[j]), ters: x < 0 }); o.izgara(G(-1), { uv: (i, j) => altUv(S(i, j), ys[j]), ters: x > 0 }); }
  const kapak = (c, tersi) => { const P = [ys.map(y => yer(y, c, 1)), ys.map(y => yer(y, c, -1))]; o.izgara(P, { uv: () => on_kapak, ters: tersi }); };
  if (on_kapak) { kapak(0, dikey ? true : x < 0); } if (arkaKapak) kapak(1, dikey ? false : x > 0);
  // uç yüzleri
  if (uc) for (const [j, e] of [[0, -1], [ys.length - 1, 1]]) { const P = [cs.map(c => yer(ys[j], c, 1)), cs.map(c => yer(ys[j], c, -1))]; o.izgara(P, { uv: () => uc, ters: dikey ? e < 0 : (x > 0) === (e < 0) }); }
}

function kanatlarKur(o, tam, K, no) {
  const kUst = (s, y) => ADA.kanatUst.uv(s, y), kir = renkUv('kirmizi'), gum = renkUv('gumus');
  const kalin = y => Math.min(0.135, 0.05 * (kanatArka(y) - Math.max(kanatOn(y), 7.4)) + 0.004);
  for (const x of [-1, 1]) {
    const alt = ADA.kanatAlt[x < 0 ? 0 : 1], kAlt = (s, y) => alt.uv(s, y), ortak = { x, on: kanatOn, arka: kanatArka, h: () => HK, kalin, ustUv: kUst, altUv: kAlt };
    if (tam) {
      const cs = [0, 0.012, 0.04, 0.1, 0.22, 0.42, 0.68, 1];
      o.kemik = 0; yuzey(o, { ...ortak, ys: [0.5, 0.72, 0.887, 1.0, 1.154, 1.5, 1.93, 2.32, 2.71], cs, b: mentese, arkaKapak: true, on_kapak: gum });
      yuzey(o, { ...ortak, ys: [2.71, 3.1, 3.6], cs: [0, 0.012, 0.04, 0.1, 0.22, 0.42, 0.7, 0.88, 1], uc: gum });
      const m = y => mentese(y) + 0.004, c2 = [0, 0.3, 0.65, 1];
      o.kemik = K.flap[x < 0 ? 0 : 1]; yuzey(o, { ...ortak, ys: [0.7, 1.3, 1.927], cs: c2, a: m, on_kapak: gum, uc: gum });
      o.kemik = K.kanatcik[x < 0 ? 0 : 1]; yuzey(o, { ...ortak, ys: [1.933, 2.32, 2.707], cs: c2, a: m, on_kapak: gum, uc: gum });
    } else { o.kemik = 0; yuzey(o, { ...ortak, ys: [0.6, 0.887, 1.154, 3.6], cs: [0, 0.08, 0.4, 1] }); }
    // yatay kuyruk (bütün yüzey döner)
    o.kemik = tam ? K.kuyruk[x < 0 ? 0 : 1] : 0;
    yuzey(o, { x, on: kuyrukOn, arka: kuyrukArka, h: kuyrukH, kalin: y => 0.045 * (kuyrukArka(y) - kuyrukOn(y)), ys: tam ? [0.5, 0.75, 1.2, 1.65, 2.14] : [0.5, 2.14], cs: tam ? [0, 0.02, 0.08, 0.25, 0.45, 0.72, 1] : [0, 0.3, 1], ustUv: (s, y) => ADA.kuyruk.uv(s, y), altUv: () => kir, uc: tam ? gum : null });
    o.kemik = 0;
    // kanat ucu deposu: beli dar (kola şişesi) biçim, burun ucu metal
    const L = DEPO.s1 - DEPO.s0, r = egri([[0, 0.012], [0.03, 0.045], [0.1, 0.11], [0.2, 0.172], [0.3, 0.206], [0.38, 0.214], [0.48, 0.196], [0.58, 0.172], [0.66, 0.168], [0.76, 0.184], [0.84, 0.18], [0.92, 0.142], [1, 0.075]]), n = tam ? 16 : 8;
    const zs = tam ? [0, 0.028, 0.07, 0.13, 0.2, 0.28, 0.36, 0.44, 0.52, 0.6, 0.68, (SERI.s0 - DEPO.s0) / L, (SERI.s1 - DEPO.s0) / L, 0.96, 1] : [0, 0.1, 0.3, 0.6, (SERI.s0 - DEPO.s0) / L, (SERI.s1 - DEPO.s0) / L, 1];
    const a = ADA.depo[x < 0 ? 0 : 1], se = x < 0 ? ADA.seri(no) : ADA.seriSag(no), m = V3(x * DEPO.x, DEPO.h, DEPO.s0);
    // j: 0 üst, sağa doğru döner; dış yarı: sağ depoda 0..n/2, sol depoda n/2..n
    const dis = j => x > 0 ? j < n / 2 : j >= n / 2, tj = j => x > 0 ? j / (n / 2) : (n - j) / (n / 2), ort = j => { const t = tj(j + 0.5); return t > 0.25 && t < 0.75; };
    const rd = egri([[0, 0.012], [0.03, 0.045], [0.1, 0.108], [0.2, 0.166], [0.32, 0.196], [0.45, 0.2], [0.6, 0.194], [0.76, 0.186], [0.86, 0.17], [0.93, 0.138], [1, 0.075]]);
    o.izgara(zs.map(z => Array.from({ length: n + 1 }, (_, j) => { const t = j / n * 2 * PI; return new THREE.Vector3(m.x + Math.sin(t) * r(z), m.y + Math.cos(t) * rd(z), m.z + z * L); })), { kapali: true, uv: (i, j, bl) => bl === 'seri' ? se.uv((DEPO.s0 + zs[i] * L - SERI.s0) / (SERI.s1 - SERI.s0), (tj(j) - 0.25) / 0.5) : bl === 'dis' ? a.uv(DEPO.s0 + zs[i] * L, tj(j)) : zs[i] < 0.02 ? renkUv('krom') : kir,
      bolge: (i, j) => dis(j) ? (zs[i] * L + DEPO.s0 > SERI.s0 - 0.01 && zs[i + 1] * L + DEPO.s0 < SERI.s1 + 0.01 && ort(j) ? 'seri' : 'dis') : 'ic' });
    o.yuz(Array.from({ length: n }, (_, j) => { const t = -j / n * 2 * PI; return new THREE.Vector3(m.x + Math.sin(t) * 0.075, m.y + Math.cos(t) * 0.075, m.z + L); }), renkUv('koyuKirmizi'));
  }
}

function kuyrukKur(o, tam, K) {
  const f = (s, h) => ADA.fin.uv(s, h), kir = renkUv('kirmizi'), kalin = h => kar(0.105, 0.03, sikis((h - 1.9) / 2.15)), ortak = { dikey: true, on: finOn, arka: finArka, kalin, ustUv: f, altUv: f };
  if (tam) {
    const cs = [0, 0.012, 0.04, 0.12, 0.28, 0.5, 0.75, 1];
    yuzey(o, { ...ortak, ys: [1.8, 2.05, 2.11, 2.14, 2.18, 2.23, 2.29, 2.36, 2.45, 2.7, 3.05, 3.4, 3.69], cs, b: dumenOn, arkaKapak: true, on_kapak: kir });
    yuzey(o, { ...ortak, ys: [3.69, 3.88, 4.03], cs: [0, 0.012, 0.04, 0.12, 0.28, 0.5, 0.8, 1], uc: kir });
    o.kemik = K.dumen; yuzey(o, { ...ortak, ys: [1.985, 2.6, 3.2, 3.686], cs: [0, 0.35, 1], a: h => dumenOn(h) + 0.004, on_kapak: kir, uc: kir }); o.kemik = 0;
    // uç kapağı (anten): biraz kalın, koyu çizgi
    const P = [0, 0.04, 0.2, 0.6, 1].map((c, i) => { const s = kar(finOn(4.05) - 0.03, finArka(4.05) + 0.035, c), w = [0.004, 0.018, 0.024, 0.02, 0.008][i]; return Array.from({ length: 9 }, (_, j) => { const t = j / 8 * 2 * PI; return V3(Math.sin(t) * w, 4.036 + Math.cos(t) * 0.02, s); }); }); o.izgara(P, { uv: () => renkUv('kirmizi'), kapali: true });
    // fren paraşütü yuvası (dümenin altındaki kutu) ve ucundaki lambalar
    const Q = [[12.7, 0.06, 1.9], [13.0, 0.13, 1.945], [13.6, 0.15, 1.955], [13.98, 0.145, 1.95], [14.06, 0.12, 1.935]].map(([s, w, h]) => Array.from({ length: 9 }, (_, j) => { const t = (j / 8 - 0.5) * PI; return V3(Math.sin(t) * w, kar(B.T(s) - 0.05, h, Math.pow(Math.max(0, Math.cos(t)), 0.5)), s); }));
    o.izgara(Q, { uv: () => kir }); o.yuz(Q[4].slice().reverse(), renkUv('koyuKirmizi'));
  } else yuzey(o, { ...ortak, ys: [1.8, 2.12, 2.24, 2.45, 4.05], cs: [0, 0.1, 0.45, 1] });
}

function lulelerKur(o, tam, K) {
  for (const x of [-1, 1]) {
    const m = V3(x * 0.226, 1.555, 13.85), n = tam ? 20 : 8, L = renkUv('lule'), I = renkUv('luleIc'), Q = renkUv('karanlik');
    o.kemik = 0;
    o.donel(m, tam ? [[0.17, 0.21], [0.2, 0.23], [0.3, 0.236], [0.31, 0.24], [0.335, 0.24], [0.345, 0.232], [0.53, 0.212]] : [[0.12, 0.228], [0.53, 0.212]], n, (i, j, bl) => bl === 'o' ? renkUv('luleOn') : L, { bolge: i => tam && i < 4 ? 'o' : 'a' });
    if (!tam) { o.yuz(Array.from({ length: n }, (_, j) => { const t = -j / n * 2 * PI; return new THREE.Vector3(m.x + Math.sin(t) * 0.212, m.y + Math.cos(t) * 0.212, m.z + 0.5); }), Q); continue; }
    o.donel(m, [[0.53, 0.212], [0.532, 0.203], [0.3, 0.206], [0.05, 0.2]], n, (i, j, bl) => [L, I, I, I][bl], { bolge: i => String(i) });
    // değişken lüle yaprakları (iki kemik arası)
    const no = K.lule[x < 0 ? 0 : 1], bas = o.k.length;
    o.donel(m, [[0.12, 0.2], [0.42, 0.166], [0.425, 0.158], [0.13, 0.188]], n, (i, j, bl) => [I, L, L, I][bl], { bolge: i => String(i) });
    for (let i = bas; i < o.k.length; i++) if (o.p[i * 3 + 2] > m.z + 0.3) o.k[i] = no;
    // türbin arkası: karanlık disk ve alev tutucu halkalar
    o.kemik = 0; const disk = (z, r, u) => o.yuz(Array.from({ length: n }, (_, j) => { const t = -j / n * 2 * PI; return new THREE.Vector3(m.x + Math.sin(t) * r, m.y + Math.cos(t) * r, m.z + z); }), u); disk(-0.1, 0.2, Q); o.donel(m, [[0.05, 0.2], [-0.1, 0.2]], n, Q);
    // duman borusu
    const b = V3(x * 0.3, 1.79, 14.1), c = V3(x * 0.3, 1.775, 14.5), d = V3(x * 0.27, 1.69, 14.78); o.boru(b, c, 0.012, 0.012, 5, renkUv('siyah'), false); o.boru(c, d, 0.012, 0.014, 5, renkUv('siyah'));
  }
}

function takimKur(o, K) {
  const lst = renkUv('lastik'), jnt = renkUv('jant'), krm = renkUv('krom'), kir = renkUv('kirmizi'), byz = renkUv('beyaz'), siy = renkUv('siyah');
  /** Teker: x ekseninde döner */
  const teker = (m, R, w) => { const eski = o.M; o.M = new THREE.Matrix4().makeRotationY(PI / 2).setPosition(m); const z = new THREE.Vector3();
    o.donel(z, [[-w / 2, R * 0.62], [-w / 2, R * 0.86], [-w * 0.36, R * 0.96], [-w * 0.14, R], [w * 0.14, R], [w * 0.36, R * 0.96], [w / 2, R * 0.86], [w / 2, R * 0.62]], 20, lst);
    for (const e of [-1, 1]) o.donel(z, e < 0 ? [[-w * 0.24, 0.004], [-w * 0.3, R * 0.2], [-w * 0.2, R * 0.3], [-w * 0.26, R * 0.5], [-w * 0.5, R * 0.63]] : [[w * 0.5, R * 0.63], [w * 0.26, R * 0.5], [w * 0.2, R * 0.3], [w * 0.3, R * 0.2], [w * 0.24, 0.004]], 16, (i, j, bl) => bl === 'd' ? siy : jnt, { bolge: (i, j) => i === (e < 0 ? 2 : 1) && j % 2 ? 'd' : 'j' });
    o.M = eski; };
  for (const x of [-1, 1]) {
    const i = x < 0 ? 0 : 1; o.kemik = K.ana[i];
    const ust = V3(x * 1.6, 1.19, 9.0), diz = V3(x * 1.585, 0.62, 9.05), aks = V3(x * 1.585, 0.28, 9.09);
    o.boru(ust, diz, 0.055, 0.05, 10, byz); o.boru(diz, aks, 0.034, 0.034, 10, krm); o.boru(V3(x * 1.56, 0.28, 9.09), V3(x * 1.7, 0.28, 9.09), 0.035, 0.035, 8, krm);
    o.boru(V3(x * 1.585, 0.7, 9.1), V3(x * 1.585, 0.5, 9.24), 0.018, 0.018, 5, byz); o.boru(V3(x * 1.585, 0.5, 9.24), V3(x * 1.585, 0.31, 9.13), 0.018, 0.018, 5, byz);
    o.boru(V3(x * 1.57, 0.8, 9.02), V3(x * 1.1, 1.14, 9.02), 0.028, 0.028, 7, byz);
    // bacak kapağı (kırmızı, dışa açık durur)
    const p = (u, s, d) => V3(x * (1.68 + u * 0.2 + d), 1.17 - u * 0.86, s), gen = [[0, 8.78, 9.3], [0.35, 8.82, 9.29], [0.7, 8.88, 9.27], [1, 8.92, 9.24]];
    for (const d of [0, 0.022]) o.izgara(gen.map(([u, a, b]) => [p(u, a, d), p(u, b, d)]), { uv: () => kir, ters: (x > 0) === (d === 0) });
    o.izgara([gen.map(([u, a]) => p(u, a, 0)), gen.map(([u, a]) => p(u, a, 0.022))], { uv: () => kir, ters: x < 0 }); o.izgara([gen.map(([u, , b]) => p(u, b, 0)), gen.map(([u, , b]) => p(u, b, 0.022))], { uv: () => kir, ters: x > 0 }); o.izgara([[p(1, 8.92, 0), p(1, 9.24, 0)], [p(1, 8.92, 0.022), p(1, 9.24, 0.022)]], { uv: () => kir, ters: x < 0 });
    o.kemik = K.anaTeker[i]; teker(V3(x * 1.69, 0.28, 9.09), 0.28, 0.2);
    // kuyunun karanlığı (kanat altında, takım açıkken)
    o.kemik = K.kuyu; o.yuz([[1.08, 8.82], [1.7, 8.86], [1.7, 9.26], [1.08, 9.4]].map(([a, s]) => V3(x * a, HK - 0.075, s))[x > 0 ? 'slice' : 'reverse'](), siy);
  }
  // burun takımı
  o.kemik = K.burun; const u = V3(0, 0.98, 4.55), d = V3(0, 0.52, 4.44), a = V3(0, 0.23, 4.38);
  o.boru(u, d, 0.05, 0.045, 10, byz); o.boru(d, V3(0, 0.46, 4.43), 0.06, 0.06, 10, krm); for (const x of [-1, 1]) { o.boru(V3(x * 0.03, 0.47, 4.43), V3(x * 0.115, 0.42, 4.42), 0.022, 0.022, 6, byz); o.boru(V3(x * 0.115, 0.43, 4.42), V3(x * 0.115, 0.22, 4.375), 0.024, 0.02, 6, byz); }
  o.boru(V3(-0.12, 0.23, 4.38), V3(0.12, 0.23, 4.38), 0.022, 0.022, 7, krm); o.boru(V3(0, 0.66, 4.49), V3(0, 0.98, 4.05), 0.022, 0.022, 6, byz); o.boru(V3(0, 0.52, 4.52), V3(0, 0.4, 4.6), 0.014, 0.014, 5, byz); o.boru(V3(0, 0.76, 4.44), V3(0, 0.76, 4.38), 0.05, 0.062, 10, krm);
  o.kemik = K.burunTeker; teker(a, 0.23, 0.15);
  o.kemik = K.kuyu; o.yuz([[-0.16, 3.42], [0.16, 3.42], [0.16, 4.62], [-0.16, 4.62]].map(([x, s]) => V3(x, A.B(s) - 0.006, s)), siy);
  // burun kapağı: sağ kenardan menteşeli, kendi deseniyle (kırmızı-beyaz)
  o.kemik = K.burunKapak; { const s = [3.42, 3.62, 3.85, 4.1, 4.35, 4.62]; for (let i = 0; i < 5; i++) { const q = [V3(0.16, A.B(s[i]) - 0.012, s[i]), V3(0.16, A.B(s[i + 1]) - 0.012, s[i + 1]), V3(-0.16, A.B(s[i + 1]) - 0.012, s[i + 1]), V3(-0.16, A.B(s[i]) - 0.012, s[i])], uv = p => { const S = p.z + S0; return ADA.A[p.x > 0 ? 1 : 0].uv(S, tAlt(A.kesit(S), Math.abs(p.x))); };
    o.yuz([q[0], q[1], V3(0, q[1].y + H0, s[i + 1]), V3(0, q[0].y + H0, s[i])], p => p.x === 0 ? ADA.A[1].uv(p.z + S0, 1) : uv(p)); o.yuz([V3(0, q[0].y + H0, s[i]), V3(0, q[1].y + H0, s[i + 1]), q[2], q[3]], p => p.x === 0 ? ADA.A[0].uv(p.z + S0, 1) : uv(p)); o.yuz(q.map(p => p.clone().setY(p.y + 0.008)).reverse(), byz); } }
  // hava frenleri: karında yan yana iki levha, öne menteşeli
  o.kemik = K.fren; for (const x of [-1, 1]) { const s = [7.72, 8.02, 8.34], xs = [0.07, 0.3, 0.56], y = q => B.B(q) - 0.014, al = xx => s.map(q => V3(x * xx, y(q), q)), G = xs.map(al), a2 = ADA.B[x < 0 ? 0 : 1];
    o.izgara(G, { uv: (i, j) => { const k = B.kesit(s[j]); return a2.uv(s[j], tAlt(k, Math.max(xs[i], k.xi))); }, ters: x < 0 }); o.izgara(G.map(r => r.map(p => p.clone().setY(p.y + 0.03))), { uv: () => renkUv('kirmizi'), ters: x > 0 });
    for (const xx of [0.07, 0.56]) o.izgara([al(xx), al(xx).map(p => p.clone().setY(p.y + 0.03))], { uv: () => kir, ters: (x > 0) === (xx < 0.3) }); o.izgara([G.map(r => r[2]), G.map(r => r[2].clone().setY(r[2].y + 0.03))], { uv: () => kir, ters: x < 0 }); }
  o.kemik = 0;
}

function pilotKur(o, K) {
  o.kemik = K.pilot;
  const siy = renkUv('siyah'), kg = renkUv('koyuGri'), kir = renkUv('kirmizi'), byz = renkUv('beyaz'), viz = renkUv('vizor'), yes = renkUv('yesil'), ig = renkUv('icgri');
  // kokpit teknesi: açıklığın kenarından tabana duvarlar
  const J = 4 / 24, st = [4.6, 4.85, 5.1, 5.35, 5.6, 5.85, 6.1], kenar = s => nokta(A.kesit(s), J);
  for (const x of [-1, 1]) o.izgara(st.map(s => { const k = kenar(s); return [V3(x * k[0], k[1], s), V3(x * k[0], 1.6, s), V3(x * k[0] * 0.95, 1.18, s)]; }), { uv: (i, j, bl) => [ig, siy][+bl], ters: x > 0, bolge: (i, j) => String(j) });
  o.izgara(st.map(s => [V3(-0.36, 1.18, s), V3(0.36, 1.18, s)]), { uv: () => siy });
  o.yuz([V3(-0.37, 1.18, 6.09), V3(0.37, 1.18, 6.09), V3(0.36, 1.98, 6.09), V3(-0.36, 1.98, 6.09)], kg);
  // siperlik + gösterge paneli
  o.izgara([[4.45, 0.1], [4.72, 0.29], [4.98, 0.345]].map(([s, w], i) => Array.from({ length: 9 }, (_, j) => { const t = (j / 8 - 0.5) * 2; return V3(t * w, [1.93, 1.975, 2.0][i] - 0.09 * Math.abs(t) ** 2.6, s); })), { uv: () => siy });
  o.yuz([V3(-0.345, 1.45, 4.97), V3(0.345, 1.45, 4.97), V3(0.345, 1.92, 4.97), V3(0.2, 1.99, 4.97), V3(-0.2, 1.99, 4.97), V3(-0.345, 1.92, 4.97)], kg);
  o.kutu(V3(0, 2.02, 4.92), 0.13, 0.05, 0.14, siy); for (const x of [-1, 1]) { o.boru(V3(x * 0.075, 2.03, 4.93), V3(x * 0.075, 2.2, 4.98), 0.006, 0.006, 4, siy); }
  // koltuk
  o.kutu(V3(0, 1.36, 5.62), 0.44, 0.14, 0.42, yes); o.kutu(V3(0, 1.72, 5.9), 0.42, 0.72, 0.13, kg); o.kutu(V3(0, 2.14, 5.94), 0.3, 0.26, 0.14, siy); for (const x of [-1, 1]) { o.boru(V3(x * 0.19, 1.4, 5.97), V3(x * 0.17, 2.28, 6.02), 0.028, 0.024, 6, ig); }
  o.kutu(V3(0, 2.2, 6.04), 0.34, 0.1, 0.05, kg);
  // gövde, kollar
  const kap = (a, b, ra, rb, n, u) => { const y = new THREE.Vector3().subVectors(b, a), e = y.clone().normalize(), s = Math.abs(e.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), p = new THREE.Vector3().crossVectors(e, s).normalize(), w = new THREE.Vector3().crossVectors(e, p), P = []; for (const [t, r] of [[-1, 0.02], [-0.7, 0.72], [0, 1]]) P.push([a.clone().addScaledVector(e, t * ra), ra * r]); for (const [t, r] of [[0, 1], [0.7, 0.72], [1, 0.02]]) P.push([b.clone().addScaledVector(e, t * rb), rb * r]); o.izgara(P.map(([m, r]) => Array.from({ length: n + 1 }, (_, j) => { const t = j / n * 2 * PI; return m.clone().addScaledVector(p, Math.cos(t) * r).addScaledVector(w, Math.sin(t) * r); })), { uv: () => u, kapali: true, ters: true }); };
  kap(V3(0, 1.5, 5.68), V3(0, 1.86, 5.73), 0.165, 0.15, 10, kir); kap(V3(-0.13, 1.88, 5.73), V3(0.13, 1.88, 5.73), 0.075, 0.075, 8, kir);
  o.kutu(V3(0, 1.72, 5.56), 0.22, 0.26, 0.05, yes);
  for (const x of [-1, 1]) { kap(V3(x * 0.2, 1.86, 5.72), V3(x * 0.27, 1.6, 5.6), 0.062, 0.052, 8, kir); kap(V3(x * 0.27, 1.6, 5.6), V3(x * (x > 0 ? 0.04 : 0.27), 1.56, 5.33), 0.05, 0.04, 8, kir); kap(V3(x * 0.11, 1.46, 5.55), V3(x * 0.15, 1.52, 5.16), 0.085, 0.07, 8, yes); o.kutu(V3(x * 0.1, 1.8, 5.57), 0.035, 0.18, 0.02, siy); }
  // kask: kırmızı, tepede ve yanda beyaz ay-yıldız izlenimi, koyu vizör, maske
  const m = V3(0, 2.115, 5.66); o.donel(m, Array.from({ length: 11 }, (_, i) => { const t = i / 10 * PI; return [-Math.cos(t) * 0.142, Math.max(0.001, Math.sin(t) * 0.125)]; }), 16, (i, j, bl) => bl === 'v' ? viz : bl === 'b' ? byz : kir, { ey: 1.1, bolge: (i, j) => { const y = Math.cos((j + 0.5) / 16 * 2 * PI); return i < 4 && y > -0.35 && i > 0 && y < 0.8 ? 'v' : i < 3 && y >= 0.8 ? 'b' : (i === 4 && y > -0.2) || (i > 5 && i < 8 && Math.abs(y) < 0.4) ? 'b' : 'k'; } });
  kap(V3(0, 2.05, 5.53), V3(0, 2.02, 5.48), 0.052, 0.035, 8, siy); kap(V3(0, 1.98, 5.5), V3(-0.08, 1.75, 5.52), 0.018, 0.018, 6, kg);
  o.kemik = 0;
}

function ayrintiKur(o, K) {
  const siy = renkUv('siyah'), byz = renkUv('beyaz'), kir = renkUv('kirmizi'), krm = renkUv('krom'), kg = renkUv('koyuGri'), bej = renkUv('kanal');
  // burun iğnesi (statik boru): kırmızı kök, koyu uç
  o.boru(V3(0, 1.109, 0.68), V3(0, 1.108, 0.36), 0.027, 0.016, 8, kir, false); o.boru(V3(0, 1.108, 0.36), V3(0, 1.107, 0.02), 0.014, 0.01, 7, siy);
  // burun altı kılıç anteni, sırttaki T anten ve küçük kabartmalar
  const bicak = (x, s, h0, h1, k0, k1, kay, u, w = 0.012) => { const a = [V3(x - w, h0, s), V3(x + w, h0, s), V3(x + w * 0.6, h1, s + kay), V3(x - w * 0.6, h1, s + kay)], b = [V3(x - w, h0, s + k0), V3(x + w, h0, s + k0), V3(x + w * 0.6, h1, s + kay + k1), V3(x - w * 0.6, h1, s + kay + k1)], y = h1 > h0; const f = l => o.yuz(y ? l : l.reverse(), u); f([a[1], b[1], b[2], a[2]]); f([b[0], a[0], a[3], b[3]]); f([a[0], a[1], a[2], a[3]].reverse()); f([b[0], b[1], b[2], b[3]]); f([a[3], a[2], b[2], b[3]].reverse()); };
  bicak(0, 2.86, 0.9, 0.66, 0.2, 0.12, 0.06, bej); o.boru(V3(0, 0.665, 2.82), V3(0, 0.655, 3.12), 0.008, 0.008, 5, bej);
  bicak(0, 8.42, 2.24, 2.47, 0.13, 0.1, 0.17, bej); o.boru(V3(0, 2.47, 8.5), V3(0, 2.465, 8.86), 0.009, 0.009, 5, bej); bicak(0, 9.55, 2.16, 2.22, 0.1, 0.05, 0.04, bej, 0.01);
  bicak(0, 6.86, 2.38, 2.45, 0.07, 0.04, 0.03, bej, 0.008); bicak(0, 3.18, 0.892, 0.85, 0.07, 0.05, 0.01, siy, 0.02);
  // çarpma açısı algılayıcısı (sağ yan) ve gövde altı küçük anten
  o.boru(V3(0.49, 1.42, 3.95), V3(0.56, 1.43, 3.95), 0.014, 0.01, 6, siy); bicak(0.12, 5.6, 0.93, 0.8, 0.12, 0.07, 0.05, siy, 0.006);
  // motor üstü soğutma kepçeleri
  for (const x of [-1, 1]) { const P = [[11.0, 0.0], [11.08, 0.035], [11.3, 0.045], [11.62, 0.03], [11.95, 0]].map(([s, y]) => [-1, -0.5, 0.5, 1].map((t, j) => V3(x * 0.33 + t * 0.075, B.T(s) - 0.055 + (Math.abs(t) < 0.9 ? y + 0.03 : -0.02), s))); o.izgara(P, { uv: () => byz }); o.yuz([P[1][0], P[1][1], P[1][2], P[1][3]].reverse(), siy); }
  // yakalama kancası
  o.boru(V3(0, 1.0, 10.35), V3(0, 1.045, 11.35), 0.022, 0.016, 6, kir); o.boru(V3(0, 1.045, 11.35), V3(0, 1.0, 11.42), 0.02, 0.028, 6, kg);
  // yatay kuyruk mil kaportası
  for (const x of [-1, 1]) o.donel(V3(x * (B.W(12.75) - 0.012), 1.262, 12.36), [[0, 0.002], [0.15, 0.03], [0.4, 0.042], [0.62, 0.028], [0.78, 0.002]], 8, byz, { ex: 0.8 });
  // kanat ucu lambaları (camı)
  for (const x of [-1, 1]) o.donel(V3(x * (DEPO.x + 0.0), DEPO.h + 0.19, 8.72), [[0, 0.002], [0.05, 0.03], [0.14, 0.03], [0.2, 0.002]], 6, renkUv(x < 0 ? 'kirmizi' : 'yesil'));
  // kanopi yayı (içten de kalınlığı olsun) ve ortadaki ön cam çerçevesi
  o.kemik = K.pilot; for (const [s, w, d] of [[5.08, 0.11, 0.008]]) for (const x of [-1, 1]) { const n = 12, R = e => [s, s + w].map(q => { const k = C.kesit(q); return Array.from({ length: n + 1 }, (_, j) => { const p = nokta(k, j / n); return V3(x * p[0] * (1 + e / 0.42), p[1] + e * Math.cos(j / n * PI / 2), q); }); }); const a = R(d), b = R(0); o.izgara(a, { uv: () => byz, ters: x < 0, simetrik: true }); o.izgara([b[0], a[0]], { uv: () => byz, ters: x < 0 }); o.izgara([a[1], b[1]], { uv: () => byz, ters: x < 0 }); }
  o.kemik = 0;
}

// ================= MALZEMELER =================
let mzBoya = null, mzCam = null, mzAlev = null;
function boyaMalzeme() {
  if (mzBoya) return mzBoya;
  const m = mzBoya = new THREE.MeshStandardMaterial({ map: boyaDoku(), roughness: 0.3, metalness: 0, envMapIntensity: 1.25 }); m.name = 'jet-boya';
  // Griler metalik (gümüş kanat, koyu sırt), siyahlar mat, kırmızı-beyaz parlak boya
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
    { vec3 q = diffuseColor.rgb; float en = max(q.r, max(q.g, q.b)), ek = min(q.r, min(q.g, q.b)), doy = (en - ek) / max(en, 0.02), gri = (1.0 - smoothstep(0.1, 0.24, doy)) * smoothstep(0.035, 0.09, en) * (1.0 - smoothstep(0.52, 0.7, en));
      metalnessFactor = gri * 0.22; roughnessFactor = mix(roughnessFactor, 0.42, gri); roughnessFactor = mix(0.8, roughnessFactor, smoothstep(0.012, 0.04, en)); }`)
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * vec3(0.5, 0.62, 1.0) * evren[3] * 0.075;'); };
  return m;
}
function camMalzeme() {
  if (mzCam) return mzCam;
  const m = mzCam = new THREE.MeshStandardMaterial({ color: '#1c2832', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.26, depthWrite: false, envMapIntensity: 2.2 }); m.name = 'jet-cam';
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float fr = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.5); float pr = max(max(reflectedLight.directSpecular.r, reflectedLight.indirectSpecular.g), 0.0); diffuseColor.a = clamp(diffuseColor.a + fr * 0.5 + pr * 0.8, 0.0, 0.94);\n#include <opaque_fragment>`); };
  return m;
}
/** Alev: iç içe kabuklar, şok elmasları; toplamalı karışım */
function alevMalzeme() {
  return new THREE.ShaderMaterial({ name: 'jet-alev', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { art: { value: 0 }, gaz: { value: 0 }, zaman: { value: 0 }, evren: { value: evren } },
    vertexShader: /* glsl */`attribute vec4 bilgi; varying vec4 vB; varying vec3 vN, vG, vA; uniform float art, zaman;
      void main() { vB = bilgi; vec3 p = position; float t = bilgi.x;
        if (bilgi.y < 2.5) { vec2 m = vec2(bilgi.w * 0.226, ${(1.555 - H0).toFixed(4)}); float z0 = ${(14.22 - S0).toFixed(3)}; float uz = (0.45 + 0.55 * art) * (1.0 + 0.05 * sin(zaman * 61.0 + bilgi.w) + 0.04 * sin(zaman * 97.0)); p.z = z0 + (p.z - z0) * uz; p.xy = m + (p.xy - m) * (1.0 + t * 0.05 * sin(zaman * 73.0 + t * 9.0)); }
        vec4 mv = modelViewMatrix * vec4(p, 1.0); vN = normalize(normalMatrix * normal); vA = normalize(normalMatrix * vec3(0.0, 0.0, 1.0)); vG = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */`varying vec4 vB; varying vec3 vN, vG, vA; uniform float art, gaz, zaman; uniform float evren[8];
      void main() { float t = vB.x, tur = vB.y, gece = evren[3]; vec3 r = vec3(0.0);
        if (tur > 2.5) { float q = vB.z; float s = smoothstep(1.0, 0.0, q); r = mix(vec3(1.0, 0.22, 0.05) * (0.05 + 0.4 * gaz * gaz) * (0.35 + 0.65 * s) * (0.35 + gece), vec3(1.9, 1.05, 0.5) * (0.25 + 1.1 * s), art); }
        else { float yuz = abs(dot(normalize(vN), normalize(vG))), arka = pow(abs(dot(normalize(vA), normalize(vG))), 6.0); yuz = mix(yuz, 0.55, arka);   // tam arkadan bakınca kabuk halkaları belirmesin
          float dalga = t * 3.25; float faz = dalga / 0.46, k = abs(fract(faz) - 0.5) * 2.0;           // elmaslar arası 0,46 m
          float elmas = pow(k, 3.0) * exp(-t * 1.9) ; float tit = 0.9 + 0.1 * sin(zaman * 83.0 + t * 25.0 + vB.w * 2.0);
          if (tur < 0.5) { float a = pow(yuz, 2.2) * pow(1.0 - t, 1.6); r = mix(vec3(0.62, 0.3, 0.85), vec3(1.0, 0.36, 0.1), smoothstep(0.0, 0.6, t)) * a * 0.34; }           // dış kabuk
          else if (tur < 1.5) { float a = pow(yuz, 1.6) * pow(1.0 - t, 1.3); r = vec3(1.0, 0.55, 0.22) * a * (0.2 + 0.62 * elmas); }                                              // orta
          else { float a = pow(yuz, 1.2) * exp(-t * 1.5) * (1.0 - t); r = vec3(1.25, 1.02, 0.82) * a * (0.08 + 1.7 * elmas); }                                              // çekirdek
          r *= tit * art * (0.62 + 0.3 * gece) * (0.55 + 0.45 * smoothstep(0.0, 0.3, t)); }
        gl_FragColor = vec4(r, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
}
function alevGeometri(sade) {
  const p = [], n = [], b = [], ix = [], N = sade ? 8 : 18, M = sade ? 6 : 16, z0 = 14.22 - S0, L = 3.25;
  const kabuk = (x, tur, r) => { const bas = p.length / 3; for (let i = 0; i <= M; i++) { const t = i / M, R = r(t), R2 = (r(Math.min(1, t + 0.02)) - r(Math.max(0, t - 0.02))) / (0.04 * L); for (let j = 0; j <= N; j++) { const a = j / N * 2 * PI; p.push(x * 0.226 + Math.sin(a) * R, 1.555 - H0 + Math.cos(a) * R, z0 + t * L); const v = new THREE.Vector3(Math.sin(a), Math.cos(a), -R2).normalize(); n.push(v.x, v.y, v.z); b.push(t, tur, 0, x); } } const s = N + 1; for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) { const q = bas + i * s + j; ix.push(q, q + s, q + 1, q + 1, q + s, q + s + 1); } };
  for (const x of [-1, 1]) {
    kabuk(x, 0, t => 0.185 * (1 + 0.22 * Math.sin(t * PI * 0.8)) * Math.pow(1 - t, 0.55) + 0.004);
    kabuk(x, 1, t => 0.15 * (1 + 0.1 * Math.cos(t * L / 0.46 * 2 * PI) * Math.exp(-t * 2)) * Math.pow(1 - t * 0.98, 0.7) + 0.003);
    if (!sade) kabuk(x, 2, t => 0.082 * (0.72 + 0.4 * Math.abs(((t * L / 0.46) % 1) - 0.5) * 2) * Math.pow(1 - t * 0.98, 0.8) + 0.002);
    // lüle içindeki ışıma
    const bas = p.length / 3, zi = 13.78 - S0; p.push(x * 0.226, 1.555 - H0, zi); n.push(0, 0, 1); b.push(0, 3, 0, x); for (let j = 0; j <= N; j++) { const a = j / N * 2 * PI; p.push(x * 0.226 + Math.sin(a) * 0.19, 1.555 - H0 + Math.cos(a) * 0.19, zi); n.push(0, 0, 1); b.push(0, 3, 1, x); } for (let j = 0; j < N; j++) ix.push(bas, bas + j + 1, bas + j + 2);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('bilgi', new THREE.Float32BufferAttribute(b, 4)); g.setIndex(ix); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.1, z0 + 1.6), 2.6); return g;
}
/** Seyir ışıkları: tek nokta kümesi. Sol kırmızı, sağ yeşil, kuyruk beyaz, çakar kırmızı, iniş ışığı */
function isikKur() {
  const L = [[-DEPO.x, 1.42, 8.8, 1, 0.12, 0.08, 0.5], [DEPO.x, 1.42, 8.8, 0.15, 1, 0.35, 0.5], [0, 1.88, 14.09, 1, 0.95, 0.85, 0.4], [0.06, 3.52, 12.48, 1, 0.1, 0.06, -0.9], [-0.06, 3.52, 12.48, 1, 0.1, 0.06, -0.9], [0, 0.93, 6.6, 1, 0.1, 0.06, -0.8], [0, 0.76, 4.36, 1, 0.97, 0.9, 9]];
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(L.flatMap(a => V3(a[0], a[1], a[2]).toArray()), 3)); g.setAttribute('renk', new THREE.Float32BufferAttribute(L.flatMap(a => a.slice(3)), 4)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 9);
  const m = new THREE.ShaderMaterial({ name: 'jet-isik', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { evren: { value: evren }, zaman: { value: 0 }, takim: { value: 0 }, ekran: { value: 900 } },
    vertexShader: `attribute vec4 renk; varying vec3 vR; uniform float evren[8]; uniform float zaman, takim, ekran; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); float g = evren[3], b = abs(renk.a); float c = renk.a < 0.0 ? smoothstep(0.86, 0.97, sin(zaman * 5.6)) : 1.0; if (b > 5.0) { c = takim; b = 0.75; } vR = renk.rgb * c * mix(0.3, 1.0, g); b *= mix(0.3, 1.0, g); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(b * ekran * projectionMatrix[1][1] * 0.5 / -mv.z, 2.0, 90.0) * (c < 0.01 ? 0.0 : 1.0); }`,
    fragmentShader: `varying vec3 vR; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; float a = pow(max(0.0, 1.0 - d), 3.0) + smoothstep(0.22, 0.08, d) * 0.9; gl_FragColor = vec4(vR * a, 1.0);\n#include <colorspace_fragment>\n}` });
  const n = new THREE.Points(g, m); n.name = 'isiklar'; n.renderOrder = 31; return n;
}

// ================= DIŞ ARAYÜZ =================
/** Uçuş kodunun kısa adlarını da (devir, surat m/sn, irtifa, bas, dikey) kabul eder */
const DR = {}, sayi = (...l) => { for (const v of l) if (Number.isFinite(v)) return v; return 0; };
function sozluk(d) { DR.gaz = sayi(d.gaz, d.devir, 0.5); DR.artYakici = sayi(d.artYakici); DR.yatis = sayi(d.yatis); DR.burun = sayi(d.burun); DR.sapma = sayi(d.sapma); DR.takim = sayi(d.takim); DR.fren = sayi(d.fren); DR.flap = sayi(d.flap); DR.hizKmh = sayi(d.hizKmh, d.surat * 3.6); DR.irtifaM = sayi(d.irtifaM, d.irtifa); DR.basCevre = sayi(d.basCevre, d.bas); DR.yunus = sayi(d.yunus); DR.yatisAci = sayi(d.yatisAci); DR.tirmanisMs = sayi(d.tirmanisMs, d.dikey); DR.g = sayi(d.g, 1); DR.yerde = d.yerde; return DR; }
/**
 * sade: kol uçağı (tek ağ, hareketsiz). no: 1-8, kamburdaki numara.
 * durum: { gaz, artYakici, yatis (+ sağa), burun (+ yukarı), sapma (+ sağa), takim, fren, flap, hizKmh, irtifaM, basCevre, yunus, yatisAci, tirmanisMs, g, yerde? }
 */
export function jetKur({ sade = false, no = 1 } = {}) {
  no = ((Math.round(no) - 1) % 8 + 8) % 8 + 1;
  const grup = new THREE.Group(); grup.name = 'jet-' + no;
  const izler = { kanatUcu: [V3(-DEPO.x, DEPO.h, DEPO.s1), V3(DEPO.x, DEPO.h, DEPO.s1)], lule: [V3(-0.226, 1.555, 14.4), V3(0.226, 1.555, 14.4)], duman: V3(0.27, 1.69, 14.85), tekerY: -H0 };
  const o = new Orgu(), alevM = alevMalzeme(), alev = new THREE.Mesh(alevGeometri(sade), alevM); alev.name = 'alev'; alev.renderOrder = 30; alev.matrixAutoUpdate = false;
  const alevGuncelle = (d, dt) => { const u = alevM.uniforms; u.art.value += (sikis(d.artYakici || 0) - u.art.value) * Math.min(1, dt * 7); u.gaz.value += (sikis(d.gaz ?? 0.5) - u.gaz.value) * Math.min(1, dt * 3); u.zaman.value = (u.zaman.value + dt) % 1000; };

  if (sade) {
    govdeKur(o, AZ, null, no, false); kanatlarKur(o, false, null, no); kuyrukKur(o, false); lulelerKur(o, false);
    o.boru(V3(0, 1.109, 0.68), V3(0, 1.107, 0.02), 0.024, 0.01, 4, renkUv('koyuKirmizi'), false);
    const m = new THREE.Mesh(o.geometri(false), boyaMalzeme()); m.castShadow = true; m.receiveShadow = true; m.name = 'govde'; m.matrixAutoUpdate = false; const isiklar = isikKur(); isiklar.matrixAutoUpdate = false; grup.add(m, alev, isiklar);
    grup.userData.ucgen = o.ucgen + alev.geometry.index.count / 3; grup.userData.ag = 3;
    return { grup, kokpit: null, goz: GOZ.clone(), izler, guncelle(d = {}, dt = 0.016) { alevGuncelle(sozluk(d), dt); alev.visible = alevM.uniforms.art.value > 0.01; const u = isiklar.material.uniforms; u.zaman.value = alevM.uniforms.zaman.value + no * 0.31; if (typeof innerHeight !== 'undefined') u.ekran.value = innerHeight; } };
  }

  // --- kemikler: her hareketli parça bir kemik; iskelet uçağın yerel uzayında durur (uzakta titreme olmaz) ---
  const kemikler = [], kok = new THREE.Bone(); kemikler.push(kok);
  const ekle = (yer, ust = kok) => { const b = new THREE.Bone(); b.userData.yer = yer.clone(); b.position.copy(yer); if (ust !== kok) b.position.sub(ust.userData.yer); ust.add(b); kemikler.push(b); return kemikler.length - 1; };
  const K = {
    flap: [-1, 1].map(x => ekle(V3(x * 1.31, HK, mentese(1.31)))), kanatcik: [-1, 1].map(x => ekle(V3(x * 2.32, HK, mentese(2.32)))), kuyruk: [-1, 1].map(x => ekle(V3(x * 0.6, 1.255, 12.72))),
    dumen: ekle(V3(0, 1.98, dumenOn(1.98))), fren: ekle(V3(0, B.B(7.72), 7.72)), ana: [-1, 1].map(x => ekle(V3(x * 1.6, 1.19, 9.0))), burun: ekle(V3(0, 0.98, 4.55)), burunKapak: ekle(V3(0.16, A.B(4) - 0.012, 4)), kuyu: ekle(V3(0, 1, 6)), pilot: ekle(V3(0, 1.5, 5.6)), lule: [-1, 1].map(x => ekle(V3(x * 0.226, 1.555, 14.27)))
  };
  K.anaTeker = [-1, 1].map((x, i) => ekle(V3(x * 1.69, 0.28, 9.09), kemikler[K.ana[i]])); K.burunTeker = ekle(V3(0, 0.23, 4.38), kemikler[K.burun]);
  const cam = new Orgu();
  govdeKur(o, TAM, cam, no, true); kanatlarKur(o, true, K, no); kuyrukKur(o, true, K); lulelerKur(o, true, K); takimKur(o, K); pilotKur(o, K); ayrintiKur(o, K);
  kok.updateMatrixWorld(true);
  const ag = new THREE.SkinnedMesh(o.geometri(true), boyaMalzeme()); ag.name = 'govde'; ag.bindMode = THREE.DetachedBindMode; ag.bind(new THREE.Skeleton(kemikler), new THREE.Matrix4());
  ag.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.6, -1.2), 8.2); ag.castShadow = true; ag.receiveShadow = true; ag.matrixAutoUpdate = false;
  const camAg = new THREE.Mesh(cam.geometri(false), camMalzeme()); camAg.name = 'cam'; camAg.renderOrder = 25; camAg.matrixAutoUpdate = false;
  const isiklar = isikKur(); isiklar.matrixAutoUpdate = false;
  grup.add(ag, camAg, alev, isiklar);
  grup.userData.ucgen = o.ucgen + cam.ucgen + alev.geometry.index.count / 3; grup.userData.ag = 4;

  const kk = kokpitKur({ Orgu, KANOPI: C, GOVDE: A, nokta }), kokpit = kk.grup; kokpit.visible = false;
  // --- hareket ---
  const y = { yatis: 0, burun: 0, sapma: 0, takim: 1, fren: 0, flap: 0, lule: 0, teker: 0, hiz: 0 }, eks = { flap: [], kanatcik: [], kuyruk: [] }, q = new THREE.Quaternion();
  for (const [i, x] of [[0, -1], [1, 1]]) { const e = new THREE.Vector3(1, 0, 0.0627 * x).normalize(); eks.flap[i] = eks.kanatcik[i] = e; eks.kuyruk[i] = new THREE.Vector3(1, -0.07 * x, 0.12 * x).normalize(); }
  const dumenEks = new THREE.Vector3(0, 1, -0.0407).normalize(), Zx = new THREE.Vector3(0, 0, 1), Xx = new THREE.Vector3(1, 0, 0);
  const don = (n, e, a) => kemikler[n].quaternion.copy(q.setFromAxisAngle(e, a));
  let ilk = true;
  function guncelle(d = {}, dt = 0.016) {
    d = sozluk(d);
    dt = Math.min(dt, 0.1); const yak = (ad, h, hz) => { h = Number.isFinite(h) ? h : 0; y[ad] = ilk ? h : y[ad] + (h - y[ad]) * (1 - Math.exp(-dt * hz)); return y[ad]; };
    const ya = yak('yatis', sikis(d.yatis || 0, -1, 1), 11), bu = yak('burun', sikis(d.burun || 0, -1, 1), 9), sa = yak('sapma', sikis(d.sapma || 0, -1, 1), 9), tk = yak('takim', sikis(d.takim ?? 0), 6), fr = yak('fren', sikis(d.fren || 0), 4), fl = yak('flap', sikis(d.flap || 0), 2.5);
    const ay = sikis(d.artYakici || 0), lu = yak('lule', Math.max(ay, 0.42 * (1 - sikis(d.gaz ?? 0.5))), 5);
    // sağa yatış: sağ kanatçık yukarı, sol aşağı; flap indiğinde ikisi de biraz iner
    for (const i of [0, 1]) { const x = i ? 1 : -1; don(K.kanatcik[i], eks.kanatcik[i], -x * ya * 0.52 + fl * 0.12); don(K.flap[i], eks.flap[i], fl * 0.44); don(K.kuyruk[i], eks.kuyruk[i], -bu * 0.24 - x * ya * 0.03); const s = 0.93 + lu * 0.32; kemikler[K.lule[i]].scale.set(s, s, 1); }
    don(K.dumen, dumenEks, sa * 0.44); don(K.fren, Xx, fr * 0.78);
    // iniş takımı: ana takım içe, burun öne katlanır; burun kapağı geçişte açılır, bitince kapanır
    const kat = 1 - tk, gor = tk > 0.03 ? 1 : 1e-4;
    don(K.ana[0], Zx, kat * PI / 2); don(K.ana[1], Zx, -kat * PI / 2); don(K.burun, Xx, kat * PI / 2); for (const n of [...K.ana, K.burun]) kemikler[n].scale.setScalar(gor);
    kemikler[K.kuyu].position.y = tk > 0.03 ? kemikler[K.kuyu].userData.yer.y : 9; kemikler[K.kuyu].scale.setScalar(gor);
    const gec = Math.min(1, Math.min(tk, 1 - tk) * 6); don(K.burunKapak, Zx, gec * 1.5);
    // teker dönmesi: yalnızca yerdeyken hızla döner, havada yavaşlar
    const yerde = d.yerde ?? (tk > 0.9 && (d.hizKmh || 0) < 330 && Math.abs(d.tirmanisMs || 0) < 0.6); y.hiz += ((yerde ? (d.hizKmh || 0) / 3.6 : 0) - y.hiz) * Math.min(1, dt * (yerde ? 8 : 0.5)); y.teker = (y.teker + y.hiz * dt) % 1000;
    for (const n of K.anaTeker) don(n, Xx, -y.teker / 0.28 % (2 * PI)); don(K.burunTeker, Xx, -y.teker / 0.23 % (2 * PI));
    // kokpit görüşünde dıştaki pilot ve cam gizlenir (gövde ve burun görünür kalır)
    const ic = kokpit.visible; kemikler[K.pilot].scale.setScalar(ic ? 1e-4 : 1); camAg.visible = !ic;
    kok.updateMatrixWorld(true);
    alevGuncelle(d, dt); isiklar.material.uniforms.zaman.value = alevM.uniforms.zaman.value; isiklar.material.uniforms.takim.value = tk > 0.9 ? 1 : 0; if (typeof innerHeight !== 'undefined') isiklar.material.uniforms.ekran.value = innerHeight;
    if (ic) kk.guncelle(d, dt, { yatis: ya, burun: bu });
    ilk = false;
  }
  guncelle({ takim: 1, gaz: 0.3 }, 0.016); ilk = true;
  return { grup, kokpit, goz: GOZ.clone(), guncelle, izler };
}
