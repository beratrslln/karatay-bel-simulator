// Kahramanın kareli defteri: gerçek yollar ve binalar kurşun kalemle çizilir, üstüne sahada görülenler nokta nokta işlenir.
// Aynı sayfa üç yerde kullanılır: köşedeki küçük harita, filmdeki defter (3B sayfanın dokusu) ve "Canlı Karatay" ekranı.
// Sayfa şehirle aynı izdüşümdedir: kamera kâğıda dik inince kâğıt gerçek Konya'ya kesmesiz dönüşebilir.
import { paketAc } from '../paket.js';

const KARO = 500, SINIF = [0, 0, 1, 2, 3, 4, 1, 3, -1, -1, -1];           // yol.bin sınıfı → 0 ana yol … 4 servis (harita.js ile aynı)
const sin = (v, a, b) => Math.min(b, Math.max(a, v));
const kar = n => { n = Math.imul(n ^ n >>> 15, 0x2c1b3c6d); n = Math.imul(n ^ n >>> 12, 0x297a2d39); return ((n ^ n >>> 15) >>> 0) / 4294967296; };
/** Elin titremesi: komşu noktalarda birbirine yakın, −1…1 */
const el = (s, t) => { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return (kar(s * 7919 + i) * (1 - u) + kar(s * 7919 + i + 1) * u) * 2 - 1; };

export const KAGIT = '#e9e4d6', KURSUN = '#2b2c30', MAVI = 'rgba(96,128,164,.30)';
/** Deftere işlenenler: renk yalnız harita ışığa dönünce görünür, kâğıtta hepsi kurşun kalemdir */
export const TUR = { dolu: { ad: 'Dolu konteyner', isik: '#ffb347' }, bos: { ad: 'Boş konteyner', isik: '#6f7a86', bicim: 'carpi' }, cukur: { ad: 'Çukur', isik: '#ff7a4a' }, mazgal: { ad: 'Tıkalı mazgal', isik: '#58b7e0' }, olcer: { ad: 'Ölçer', isik: '#8fe3a8', bicim: 'halka' }, buz: { ad: 'Buzlanma', isik: '#bfe6ff', bicim: 'yildiz' }, agac: { ad: 'Devrilebilir ağaç', isik: '#e0c15a', bicim: 'ucgen' }, ses: { ad: 'Sahadan gelen', isik: '#fff1c9' } };

/** Yol ve bina verisi, 500 m'lik karolarda. Kurulum dilimlidir: oyun donmaz */
export class DefterVeri {
  constructor() { this.yol = new Map(); this.bina = new Map(); }
  static async oku(al, dilim = 6) { const v = new DefterVeri(), [y, b] = await Promise.all([al('yol.bin'), al('bina.bin')]); let t = performance.now(); for (const _ of v._kur(paketAc(y), paketAc(b))) if (performance.now() - t > dilim) { await new Promise(r => setTimeout(r)); t = performance.now(); } return v; }
  _karo(m, x, z) { const k = Math.floor(x / KARO) * 4096 + Math.floor(z / KARO); let l = m.get(k); if (!l) m.set(k, l = []); return l; }
  *_kur(Y, B) {
    // yollar karo kenarında bölünür: hem yalnız görünen çizilir hem gezilen sokak parça parça açılır
    for (let i = 0; i < Y.sinif.length; i++) { const s = SINIF[Y.sinif[i]] ?? -1; if (s < 0) continue; let x = Y.ilk[i * 2], z = Y.ilk[i * 2 + 1], p = [], n = 0; const gen = Math.max(3.2, Y.gen[i] / 4), son = () => { if (p.length > 3) { const o = p.length >> 2 << 1; this._karo(this.yol, p[o], p[o + 1]).push({ s, gen, p: Float32Array.from(p), no: i * 64 + n++ }); } };
      for (let k = Y.bas[i], u = 0; k < Y.bas[i + 1]; k++) { x += Y.fark[k * 2]; z += Y.fark[k * 2 + 1]; const X = x / 10, Z = z / 10, L = p.length; if (L) u += Math.hypot(X - p[L - 2], Z - p[L - 1]); p.push(X, Z); if (u > 140 && k < Y.bas[i + 1] - 1) { son(); p = [X, Z]; u = 0; } } son(); if (!(i & 63)) yield; }
    for (let i = 0; i < B.tur.length; i++) { const x = B.mer[i * 2] / 10, z = B.mer[i * 2 + 1] / 10, a = B.bas[i], n = B.bas[i + 1] - a, p = new Float32Array(n * 2); for (let k = 0; k < n; k++) { p[k * 2] = x + B.kos[(a + k) * 2] / 10; p[k * 2 + 1] = z + B.kos[(a + k) * 2 + 1] / 10; } this._karo(this.bina, x, z).push({ x, z, p, no: i }); if (!(i & 255)) yield; }
  }
  /** Kutunun değdiği karolar */
  al(m, x0, z0, x1, z1) { const o = []; for (let a = Math.floor(x0 / KARO); a <= Math.floor(x1 / KARO); a++) for (let b = Math.floor(z0 / KARO); b <= Math.floor(z1 / KARO); b++) { const l = m.get(a * 4096 + b); if (l) for (const q of l) o.push(q); } return o; }
}

const tuvalYap = (w, h) => { const t = document.createElement('canvas'); t.width = w; t.height = h; return t; };
let dokular = null;
/** Kâğıt lifi ve kurşun kalemin kâğıtta tutmadığı yerler: ikisi de bir kez üretilir */
function dokuYap() {
  if (dokular) return dokular; const N = 256, kagit = tuvalYap(N, N), tane = tuvalYap(N, N), kg = kagit.getContext('2d'), tg = tane.getContext('2d'), a = kg.createImageData(N, N), b = tg.createImageData(N, N);
  const g = (x, y, s, n) => { const X = x / s, Y = y / s, i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j, m = N / s, h = (p, q) => kar(((p % m + m) % m) * 131 + ((q % m + m) % m) * 7177 + n * 977); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4, l = g(x, y, 2, 1) * 0.5 + g(x, y, 8, 2) * 0.3 + g(x, y, 64, 3) * 0.2, t = g(x, y, 1, 4) * 0.55 + g(x, y, 2, 5) * 0.45; a.data[i] = 96; a.data[i + 1] = 84; a.data[i + 2] = 60; a.data[i + 3] = sin((l - 0.42) * 74, 0, 34); b.data[i + 3] = sin((t - 0.46) * 620, 0, 178); }
  kg.putImageData(a, 0, 0); tg.putImageData(b, 0, 0); return dokular = { kagit, tane };
}

/** Defterin bir sayfası. Tuval pikseli = kâğıt; (x, z) sayfanın ortasına gelen yer, olcek: piksel / metre */
export class DefterSayfa {
  constructor(veri, w, h, { x = 0, z = 0, olcek = 1, kare = 0, tohum = 1, bina = true } = {}) {
    Object.assign(this, { veri, w, h, x, z, olcek, tohum, bina }); this.kare = kare || Math.round(w / 34); this.t = tuvalYap(w, h); this.g = this.t.getContext('2d'); this.dis = tuvalYap(w, h); this.ic = tuvalYap(w, h); this.kat = tuvalYap(w, h);
    this.noktalar = []; this.acik = 0; this._sira(); this._kagitCiz();
  }
  px(x, z) { return [(x - this.x) * this.olcek + this.w / 2, (z - this.z) * this.olcek + this.h / 2]; }
  /** Çizilecek parçalar ortadan dışarı sıralanır: kalem noktadan başlayıp şehre yayılır. gezilen(parça) verilirse yalnız onlar */
  _sira(gezilen = null) {
    const X = this.w / 2 / this.olcek + 90, Z = this.h / 2 / this.olcek + 90, k = [this.x - X, this.z - Z, this.x + X, this.z + Z], en = Math.hypot(X, Z), l = [], uz = (x, z) => Math.hypot(x - this.x, z - this.z) / en;
    for (const y of this.veri.al(this.veri.yol, k[0] - 200, k[1] - 200, k[2] + 200, k[3] + 200)) if (!gezilen || gezilen(y)) { const n = y.p.length, a = uz(y.p[0], y.p[1]), b = uz(y.p[n - 2], y.p[n - 1]); if (Math.min(a, b) < 1.1) l.push({ y, ters: b < a, a: Math.min(a, b) * 0.86, son: -1 }); }
    if (this.bina) for (const b of this.veri.al(this.veri.bina, ...k)) if (b.x > k[0] && b.x < k[2] && b.z > k[1] && b.z < k[3]) l.push({ b, a: uz(b.x, b.z) * 0.86 + 0.05, son: -1 });
    this.is = l.sort((p, q) => p.a - q.a); this.bas = 0;
  }
  _kagitCiz() {
    const { w, h } = this, t = this.kagit ||= tuvalYap(w, h), g = t.getContext('2d'), k = this.kare; g.fillStyle = KAGIT; g.fillRect(0, 0, w, h); g.fillStyle = g.createPattern(dokuYap().kagit, 'repeat'); g.fillRect(0, 0, w, h);
    g.strokeStyle = MAVI; g.lineWidth = Math.max(0.6, w / 1500); g.beginPath(); const ox = (w / 2) % k, oy = (h / 2) % k; for (let x = ox; x < w; x += k) { g.moveTo(x, 0); g.lineTo(x + w * 0.0012, h); } for (let y = oy; y < h; y += k) { g.moveTo(0, y); g.lineTo(w, y + h * 0.0008); } g.stroke();
    // sayfa düz değildir: katlanma izi, köşelerde el kiri
    const kir = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.32, w / 2, h / 2, Math.hypot(w, h) * 0.56); kir.addColorStop(0, 'rgba(120,96,58,0)'); kir.addColorStop(1, 'rgba(104,80,46,.24)'); g.fillStyle = kir; g.fillRect(0, 0, w, h);
    const kv = g.createLinearGradient(w * 0.488, 0, w * 0.512, 0); kv.addColorStop(0, 'rgba(70,58,40,0)'); kv.addColorStop(0.48, 'rgba(70,58,40,.13)'); kv.addColorStop(0.55, 'rgba(255,252,240,.30)'); kv.addColorStop(1, 'rgba(255,252,240,0)'); g.fillStyle = kv; g.fillRect(w * 0.488, 0, w * 0.024, h);
  }
  /** Titrek el çizgisi: genişliği basınçla değişen şerit. u0…u1: bu karede eklenen kısım (0…1) */
  _cizgi(g, p, en, s, u0, u1, kay = 0) {
    const n = p.length / 2; let top = 0; const uz = [0]; for (let i = 1; i < n; i++) uz.push(top += Math.hypot(p[i * 2] - p[i * 2 - 2], p[i * 2 + 1] - p[i * 2 - 1])); if (top < 0.5) return; const a = u0 * top, b = u1 * top, ad = Math.max(2, Math.ceil((b - a) / 7)), T = Math.max(0.35, en * 0.22), sol = [], sag = []; let i = 1;
    for (let j = 0; j <= ad; j++) { const d = a + (b - a) * j / ad; while (i < n - 1 && uz[i] < d) i++; const q = (d - uz[i - 1]) / (uz[i] - uz[i - 1] || 1), x = p[i * 2 - 2] + (p[i * 2] - p[i * 2 - 2]) * q, y = p[i * 2 - 1] + (p[i * 2 + 1] - p[i * 2 - 1]) * q, L = uz[i] - uz[i - 1] || 1, nx = -(p[i * 2 + 1] - p[i * 2 - 1]) / L, ny = (p[i * 2] - p[i * 2 - 2]) / L, k = kay + el(s, d / 34) * T + el(s + 3, d / 11) * T * 0.35, e = en / 2 * (0.78 + 0.34 * el(s + 9, d / 23)) * (0.55 + 0.45 * Math.min(1, d / 6, (top - d) / 6 + 0.2)); sol.push(x + nx * (k + e), y + ny * (k + e)); sag.push(x + nx * (k - e), y + ny * (k - e)); }
    g.beginPath(); g.moveTo(sol[0], sol[1]); for (let j = 2; j < sol.length; j += 2) g.lineTo(sol[j], sol[j + 1]); for (let j = sag.length - 2; j >= 0; j -= 2) g.lineTo(sag[j], sag[j + 1]); g.closePath(); g.fill();
  }
  _kaydir(p, ters) { const o = new Float32Array(p.length), n = p.length / 2; for (let i = 0; i < n; i++) { const j = ters ? n - 1 - i : i; o[i * 2] = (p[j * 2] - this.x) * this.olcek + this.w / 2; o[i * 2 + 1] = (p[j * 2 + 1] - this.z) * this.olcek + this.h / 2; } return o; }
  /** Çizimi u'ya (0…1) kadar ilerletir. Yalnız yeni çizgiler eklenir; geri gidilirse baştan çizer. Dönüş: bir şey değişti mi */
  ilerlet(u) {
    if (u < this.acik) { for (const t of [this.dis, this.ic]) t.getContext('2d').clearRect(0, 0, this.w, this.h); for (const q of this.is) q.son = -1; this.bas = 0; } if (u === this.acik && this.bas) return false; this.acik = u;
    const D = this.dis.getContext('2d'), I = this.ic.getContext('2d'), kal = Math.max(1.1, this.w / 760); D.fillStyle = D.strokeStyle = KURSUN; I.fillStyle = I.strokeStyle = '#000'; I.lineCap = I.lineJoin = 'round'; let degisti = false;
    for (let i = this.bas; i < this.is.length; i++) {
      const q = this.is[i], v = sin((u * 1.02 - q.a) / 0.11, 0, 1); if (v <= 0) break; if (v === q.son) { if (i === this.bas) this.bas++; continue; } degisti = true; const u0 = Math.max(0, q.son);
      if (q.y) {
        const { gen, s, no } = q.y, p = q.p ||= this._kaydir(q.y.p, q.ters), w = gen * this.olcek * 0.92, iki = w > kal * 2.4;
        if (iki) { D.globalAlpha = 0.86; this._cizgi(D, p, kal * (s < 2 ? 1.5 : 1.15), no, Math.max(0, u0 - 0.02), v, w / 2); this._cizgi(D, p, kal * (s < 2 ? 1.5 : 1.15), no + 31, Math.max(0, u0 - 0.02), v, -w / 2); I.lineWidth = Math.max(0.5, w - kal * 1.1); this._parca(I, p, u0, v); }
        else { D.globalAlpha = s > 3 ? 0.5 : 0.8; this._cizgi(D, p, kal * [2, 1.6, 1.25, 1, 0.8][s], no, Math.max(0, u0 - 0.02), v); }
      } else if (this.olcek > 0.28) {
        let p = q.p; if (!p) { const r = this._kaydir(q.b.p), n = r.length; p = q.p = new Float32Array(n + 2); p.set(r); p[n] = r[0]; p[n + 1] = r[1]; } D.globalAlpha = 0.72; this._cizgi(D, p, kal * 0.85, q.b.no, u0, v); if (v === 1 && this.olcek > 0.55 && kar(q.b.no) < 0.34) this._tara(D, p, q.b.no, kal);
      }
      q.son = v; if (v === 1 && i === this.bas) this.bas++;
    }
    return degisti;
  }
  _parca(g, p, u0, u1) { const n = p.length / 2; let top = 0; for (let i = 1; i < n; i++) top += Math.hypot(p[i * 2] - p[i * 2 - 2], p[i * 2 + 1] - p[i * 2 - 1]); const b = u1 * top, a = u0 * top; let d = 0; g.beginPath(); let ilk = true; for (let i = 1; i < n; i++) { const L = Math.hypot(p[i * 2] - p[i * 2 - 2], p[i * 2 + 1] - p[i * 2 - 1]) || 1e-6, s = Math.max(0, (a - d) / L), t = Math.min(1, (b - d) / L); if (t > 0 && s < 1) { const y = q => [p[i * 2 - 2] + (p[i * 2] - p[i * 2 - 2]) * q, p[i * 2 - 1] + (p[i * 2 + 1] - p[i * 2 - 1]) * q]; if (ilk) { g.moveTo(...y(s)); ilk = false; } g.lineTo(...y(t)); } d += L; if (d > b) break; } g.stroke(); }
  /** Bazı binalar yan yatırılmış kalemle taranır */
  _tara(g, p, s, kal) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; g.save(); g.beginPath(); for (let i = 0; i < p.length; i += 2) { const x = p[i], y = p[i + 1]; g[i ? 'lineTo' : 'moveTo'](x, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } g.clip(); g.globalAlpha = 0.34; const ara = kal * 3.1, b = y1 - y0; for (let x = x0 - b, i = 0; x < x1; x += ara, i++) { const k = el(s, i * 1.7) * ara * 0.3; this._cizgi(g, new Float32Array([x + k, y1 + 2, x + b * 0.9 + k, y0 - 2]), kal * 0.9, s + i, 0, 1); } g.restore(); }

  /** n: { x, z, tur, v: 0…1 basış (film), isik: 0…1 } */
  noktaKoy(n) { this.noktalar.push({ v: 1, isik: 0, ...n }); return this.noktalar.at(-1); }
  _nokta(g, n) {
    const [x, y] = this.px(n.x, n.z), b = TUR[n.tur]?.bicim, r = this.w / 96 * (n.boy || 1), s = Math.round(n.x * 13 + n.z * 7) | 0; if (x < -r * 9 || x > this.w + r * 9 || y < -r * 9 || y > this.h + r * 9) return; g.fillStyle = KURSUN; g.globalAlpha = 0.94 * Math.min(1, n.v * 3);
    const C = (l, w) => this._cizgi(g, new Float32Array(l.flatMap(([a, c]) => [x + a * r, y + c * r])), r * w, s + l.length, 0, n.v);
    if (b === 'carpi') { C([[-1, -1], [1, 1]], 0.34); C([[1, -1], [-1, 1.05]], 0.34); } else if (b === 'ucgen') C([[-1, 0.8], [0, -1], [1, 0.8], [-1.1, 0.85]], 0.3); else if (b === 'yildiz') for (let i = 0; i < 3; i++) { const a = i * 1.047 + 0.2; C([[Math.cos(a), Math.sin(a)], [-Math.cos(a), -Math.sin(a)]], 0.26); }
    else { const l = []; for (let i = 0; i <= 46; i++) { const a = i * 0.62, q = b === 'halka' ? 0.86 + 0.1 * el(s, i / 3) : 0.12 + i / 46 * 0.62; l.push([Math.cos(a) * q, Math.sin(a) * q]); } C(l, b === 'halka' ? 0.24 : 0.36); }
    g.globalAlpha = 1;
  }
  /** Çay bardağının bıraktığı iz: 3. görevden sonra defterden hiç silinmez */
  _cay(g, [cx, cz, r]) { const [x, y] = this.px(cx, cz), R = r * this.w; g.save(); g.globalCompositeOperation = 'multiply'; for (let k = 0; k < 3; k++) { const n = 96; g.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * 6.2832, q = R * (1 + 0.012 * el(k + 5, Math.cos(a) * 3 + 9) + [0, 0.045, -0.05][k]); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.strokeStyle = ['rgba(150,92,38,.42)', 'rgba(140,84,36,.24)', 'rgba(150,96,44,.12)'][k]; g.lineWidth = R * [0.055, 0.02, 0.09][k]; g.setLineDash(k === 1 ? [R * 1.9, R * 0.35, R * 0.8, R * 0.2] : []); g.stroke(); } g.setLineDash([]); const d = g.createRadialGradient(x, y, R * 0.2, x, y, R); d.addColorStop(0, 'rgba(160,110,60,0)'); d.addColorStop(1, 'rgba(160,110,60,.09)'); g.fillStyle = d; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.restore(); }

  /** Kâğıt, çizim ve işaretler tek tuvale: this.t */
  birlestir({ cay = null } = {}) {
    const K = this.kat.getContext('2d'), { w, h, g } = this; K.globalCompositeOperation = 'source-over'; K.clearRect(0, 0, w, h); K.drawImage(this.dis, 0, 0); K.globalCompositeOperation = 'destination-out'; K.drawImage(this.ic, 0, 0); K.globalCompositeOperation = 'source-over'; for (const n of this.noktalar) if (n.v > 0) this._nokta(K, n);
    K.globalCompositeOperation = 'destination-out'; K.fillStyle = K.createPattern(dokuYap().tane, 'repeat'); K.fillRect(0, 0, w, h);   // kalem kâğıdın çukuruna girmez
    g.globalAlpha = 1; g.drawImage(this.kagit, 0, 0); g.drawImage(this.kat, 0, 0); if (cay) this._cay(g, cay); return this.t;
  }
  /** Yalnız ışık: koyu zemine ışıyan sokaklar ve noktalar. Şehrin üstüne eklenerek (toplamayla) çizilir; kâğıttan şehre geçişte ve Canlı Karatay'da kullanılır */
  isik(g, { yol = 1, nokta = 1, renk = '#ffd9a0' } = {}) {
    const { w, h } = this, K = this.kat.getContext('2d'); if (yol > 0) { K.globalCompositeOperation = 'source-over'; K.clearRect(0, 0, w, h); K.drawImage(this.dis, 0, 0); K.globalCompositeOperation = 'destination-out'; K.drawImage(this.ic, 0, 0); K.globalCompositeOperation = 'source-in'; K.fillStyle = renk; K.fillRect(0, 0, w, h); g.globalAlpha = yol; g.drawImage(this.kat, 0, 0); g.globalAlpha = 1; }
    g.save(); g.globalCompositeOperation = 'lighter'; for (const n of this.noktalar) { const v = nokta * (n.isik || 0); if (v <= 0) continue; const [x, y] = this.px(n.x, n.z), c = TUR[n.tur]?.isik || renk; for (const [r, a] of [[w / 22, 0.16], [w / 60, 0.42], [w / 190, 1]]) { const q = g.createRadialGradient(x, y, 0, x, y, r * (n.boy || 1)); q.addColorStop(0, c); q.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a * v; g.fillStyle = q; g.fillRect(x - r * 2, y - r * 2, r * 4, r * 4); } } g.restore();
  }
  boz() { for (const t of [this.t, this.dis, this.ic, this.kat, this.kagit]) t.width = t.height = 0; }
}

/** Kamera kâğıda dik bakarken görülen şehir yüksekliği: kâğıt (en metre) kaç metrelik şehri gösteriyorsa mesafe o oranda büyür */
export const esYukseklik = (mesafe, kagitEn, sayfa) => mesafe * (sayfa.w / sayfa.olcek) / kagitEn;
