// Mezarlıklar: sıra sıra mermer lahitler, eski Osmanlı taşları, sade toprak mezarlar; aralarında yürüyüş yolları ve çevre duvarı.
// Bütün mezarlar tek veri dokusunda durur, köşe gölgelendiricisi biçimi oradan okur: üç düzey tek çizim çağrısıdır.
// Yerleşim (ada, sıra, tür) temsilîdir; çokgen, yol ve yapılar haritadandır. Taşlarda ad ya da yazı yoktur.
import './atmosfer.js';
import * as THREE from 'three';
import { Dugum, tamDoku, birak, karis, bakisYok, NORMAL_GLSL, BAKIS_GLSL } from './agac.js';
import { goz } from './eleme.js';
import earcut from './earcut.js';
import { ayrinti, veriBirak } from './ortak.js';
import { yuzeyDoku, YUZEY_GLSL } from './yuzey.js';

const TAU = Math.PI * 2, sinir = (v, a, b) => Math.min(b, Math.max(a, v)), f2 = v => v.toFixed(4);
const karma = (a, b, c = 0) => { let h = Math.imul(Math.floor(a) ^ 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(Math.floor(b) + 0x7F4A7C15, 0xC2B2AE35) ^ Math.imul(c + 11, 0x27D4EB2F); h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12; h = Math.imul(h, 0x297A2D39); h ^= h >>> 15; return (h >>> 0) / 4294967296; };

// Kıble: Konya (37,87 K 32,50 D) -> Kâbe (21,42 K 39,83 D) büyük daire yönü, yaklaşık 157°. Mezarın uzun ekseni buna diktir, baş batıya gelir.
const RAD = Math.PI / 180, KB = [37.872 * RAD, 21.4225 * RAD, (39.8262 - 32.4985) * RAD]; export const KIBLE = Math.atan2(Math.sin(KB[2]) * Math.cos(KB[1]), Math.cos(KB[0]) * Math.sin(KB[1]) - Math.sin(KB[0]) * Math.cos(KB[1]) * Math.cos(KB[2]));
const KX = Math.sin(KIBLE), KZ = -Math.cos(KIBLE), UX = KZ, UZ = -KX;   // K: kıbleye doğru; U: ayak ucuna doğru (dünya x, z)
// Ada düzeni: uzun eksende 6 sıra + yol, kıble yönünde 18 mezar + yol
const BU = 3.06, BK = 1.44, SIRA = 6, YANYANA = 18, YOLU = 1.7, YOLK = 1.6, ADAU = SIRA * BU + YOLU, ADAK = YANYANA * BK + YOLK;

const kay = au => { const v = au * 0.618034; return (v - Math.floor(v)) * ADAK; };   // komşu ada sütunlarının ara yolları aynı hizaya gelmesin; gölgelendiricide de aynısı var
const icinde = (x, z, n) => { let c = false; for (let i = 0, j = n.length - 2; i < n.length; j = i, i += 2) if ((n[i + 1] > z) !== (n[j + 1] > z) && x < (n[j] - n[i]) * (z - n[i + 1]) / (n[j + 1] - n[i + 1]) + n[i]) c = !c; return c; };
const parcaya = (x, z, a, b, c, d) => { const u = c - a, v = d - b, t = sinir(((x - a) * u + (z - b) * v) / (u * u + v * v || 1), 0, 1); return Math.hypot(x - a - u * t, z - b - v * t); };

/** Bir mezarlığın mezarları. bosluk(x, z): ağaç gövdesi gibi engel var mı. Dönüş: [x, z, tür, açı, boy, ton, eğiklik, süs] * n */
export function mezarYerleri(m, { bosluk = () => false, oran = 1 } = {}) {
  const n = m.n, son = []; let u0 = 1e9, u1 = -1e9, k0 = 1e9, k1 = -1e9; for (let i = 0; i < n.length; i += 2) { const u = n[i] * UX + n[i + 1] * UZ, k = n[i] * KX + n[i + 1] * KZ; u0 = Math.min(u0, u); u1 = Math.max(u1, u); k0 = Math.min(k0, k); k1 = Math.max(k1, k); }
  const kenarlar = []; for (let i = 0, j = n.length - 2; i < n.length; j = i, i += 2) kenarlar.push([n[j], n[j + 1], n[i], n[i + 1]]); const R = Math.hypot(ADAU, ADAK) / 2 + 3;
  for (let au = Math.floor(u0 / ADAU); au * ADAU < u1; au++) for (let ak = Math.floor(k0 / ADAK) - 1; ak * ADAK < k1; ak++) {
    // yalnız bu adaya değen kenar, yol ve yapılara bakılır
    const ou = (au + 0.5) * ADAU, ok = (ak + 0.5) * ADAK + kay(au), X = ou * UX + ok * KX, Z = ou * UZ + ok * KZ, ke = kenarlar.filter(q => parcaya(X, Z, ...q) < R); if (!ke.length && !icinde(X, Z, n)) continue; const yo = m.yol.filter(y => parcaya(X, Z, y[1], y[2], y[3], y[4]) < R + y[0]), ya = m.yapi.filter(y => { for (let i = 0; i < y.length; i += 2) if (Math.hypot(y[i] - X, y[i + 1] - Z) < R + 60) return true; return false; });
    // adanın yaşı: komşu adalar birbirine benzesin diye geniş ölçekli
    const yas = karma(au >> 1, ak >> 1, 3) * 0.7 + karma(au, ak, 4) * 0.3, eski = m.sehit ? 0 : sinir((yas - (1 - m.eski * 1.5)) * 4, 0, 1), sade = m.sehit ? 0 : karma(au, ak, 5) < 0.14 ? 0.55 : 0.07, bos = m.sehit ? 0 : 0.04 + eski * 0.16 + (karma(au, ak, 6) < 0.08 ? 0.5 : 0);
    for (let i = 0; i < SIRA; i++) for (let j = 0; j < YANYANA; j++) {
      const a = au * SIRA + i, b = ak * YANYANA + j, r = q => karma(a, b, q); if (r(10) < bos || r(11) >= oran) continue;
      const s = 0.04 + eski * 0.26, u = au * ADAU + YOLU / 2 + (i + 0.5) * BU + (r(12) - 0.5) * s * 2, k = ak * ADAK + kay(au) + YOLK / 2 + (j + 0.5) * BK + (r(13) - 0.5) * s, x = u * UX + k * KX, z = u * UZ + k * KZ;
      if (ke.length && (!icinde(x, z, n) || ke.some(q => parcaya(x, z, q[0], q[1], q[2], q[3]) < 1.7))) continue; let engel = bosluk(x, z); for (let q = 0; q < yo.length && !engel; q++) { const y = yo[q]; engel = parcaya(x, z, y[1], y[2], y[3], y[4]) < y[0] / 2 + 1.25; }
      if (engel || m.simge.some(q => Math.hypot(x - q[0], z - q[1]) < q[2] * 0.5) || ya.some(y => { for (const [du, dk] of [[0, 0], [1.3, 0], [-1.3, 0], [0, 0.9], [0, -0.9]]) if (icinde(x + du * UX + dk * KX, z + du * UZ + dk * KZ, y)) return true; return false; })) continue;
      const t = r(14), tur = m.sehit ? 5 : t < sade ? 4 : r(15) < eski * 0.8 ? (r(16) < 0.55 ? 2 : 3) : r(17) < 0.2 ? 1 : 0, kucuk = !m.sehit && r(18) < 0.05;
      son.push(x, z, tur, (r(19) - 0.5) * (0.03 + eski * 0.2), (kucuk ? 0.62 : 0.93) + r(20) * 0.12, r(21), (r(22) - 0.5) * (tur === 2 || tur === 3 ? 1 : 0.1 + eski * 0.3), r(23));
    }
  }
  return son;
}

// ---------- mezar biçimleri ----------
// Yerel eksenler: x kıbleden uzağa (en), y yukarı, z ayak ucuna; orta nokta mezarın ortası. M: malzeme sırası
const M = { mermer: 0, granit: 1, eski: 2, toprak: 3, kitabe: 4, ustu: 5, granitUstu: 6, eskiUstu: 7, tahta: 8, bayrak: 9 }, GOLGE = 3, KADEME = [256, 48, 12, 20], KAYMA = [0, 256, 304, 316], TURKOSE = 336, DEMETTE = [1, 5, 21, 12];   // düzeylerin köşe sayısı, kalıptaki yeri, bir demetteki mezar sayısı. Düzey: yakın, orta, uzak, gölge
class Kalip {
  constructor() { this.v = []; }
  /** a, b, c, d dışarıdan bakınca saat yönünün tersine; o: { ao: [alt, üst] ya da sayı, grup (1 baş taşı, 2 ayak taşı), n: köşe normalleri } */
  dort(p, mal, o = {}) {
    const [a, b, c, d] = p, u = c.map((v, i) => v - a[i]), w = d.map((v, i) => v - b[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], L = Math.hypot(...n) || 1; n.forEach((v, i) => { n[i] = v / L; });
    p.forEach((q, i) => { const m = o.n?.[i] || n, x = Math.abs(n[1]) > 0.72 ? [q[0], q[2]] : Math.abs(n[2]) > 0.6 ? [q[0], q[1]] : [q[2], q[1]], ao = o.ao ?? sinir(0.5 + q[1] * 1.5, 0.5, 1); this.v.push({ p: q, n: m, d: x, mal, ao, g: o.grup || 0 }); }); return this;
  }
  /** Alt yüzü olmayan kutu; [x0, x1], [y0, y1], [z0, z1]; daral: üstte içeri çekilme */
  kutu(x, y, z, mal, o = {}) {
    const e = o.daral || 0, K = (i, j, k) => [x[i] + (j ? (i ? -e : e) : 0), y[j], z[k] + (j ? (k ? -e : e) : 0)];
    this.dort([K(0, 0, 1), K(1, 0, 1), K(1, 1, 1), K(0, 1, 1)], o.on ?? mal, o).dort([K(1, 0, 0), K(0, 0, 0), K(0, 1, 0), K(1, 1, 0)], mal, o).dort([K(1, 0, 1), K(1, 0, 0), K(1, 1, 0), K(1, 1, 1)], mal, o).dort([K(0, 0, 0), K(0, 0, 1), K(0, 1, 1), K(0, 1, 0)], mal, o);
    if (o.ust !== null) this.dort([K(0, 1, 1), K(1, 1, 1), K(1, 1, 0), K(0, 1, 0)], o.ust ?? mal, o); return this;
  }
  /** Dört kenar taşı: dış yüz, üst, iç yüz; ortada toprak */
  cerceve(a, l, h, t, ic, mal, orta) {
    const X = [-a, a], Z = [-l, l], x = [-a + t, a - t], z = [-l + t, l - t]; this.kutu(X, [0, h], Z, mal, { ust: null });
    for (const [p, q, r, s] of [[[X[0], Z[1]], [X[1], Z[1]], [x[1], z[1]], [x[0], z[1]]], [[X[1], Z[0]], [X[0], Z[0]], [x[0], z[0]], [x[1], z[0]]], [[X[1], Z[1]], [X[1], Z[0]], [x[1], z[0]], [x[1], z[1]]], [[X[0], Z[0]], [X[0], Z[1]], [x[0], z[1]], [x[0], z[0]]]]) { const y = (q, v) => [q[0], v, q[1]]; this.dort([y(p, h), y(q, h), y(r, h), y(s, h)], mal, { ao: 1 }); this.dort([y(s, h), y(r, h), y(r, ic), y(s, ic)].reverse(), mal, { ao: 0.62 }); }
    this.dort([[x[0], ic, z[1]], [0, ic + 0.07, z[1]], [0, ic + 0.07, z[0]], [x[0], ic, z[0]]], orta, { ao: 0.8 }).dort([[0, ic + 0.07, z[1]], [x[1], ic, z[1]], [x[1], ic, z[0]], [0, ic + 0.07, z[0]]], orta, { ao: 0.8 }); return this;
  }
  /** Dik levha taş: tepe(t) t = -1..1 için yükseklik; z0 arka, z1 ön yüz */
  levha(a, y0, tepe, z0, z1, N, mal, on, grup) {
    const o = { grup }, X = i => -a + 2 * a * i / N, T = i => tepe(-1 + 2 * i / N); for (let i = 0; i < N; i++) { const p = X(i), q = X(i + 1), h = T(i), g = T(i + 1); this.dort([[p, y0, z1], [q, y0, z1], [q, g, z1], [p, h, z1]], on, o).dort([[q, y0, z0], [p, y0, z0], [p, h, z0], [q, g, z0]], mal, o).dort([[p, h, z1], [q, g, z1], [q, g, z0], [p, h, z0]], mal, { grup, ao: 1 }); }
    this.dort([[a, y0, z1], [a, y0, z0], [a, T(N), z0], [a, T(N), z1]], mal, o).dort([[-a, y0, z0], [-a, y0, z1], [-a, T(0), z1], [-a, T(0), z0]], mal, o); return this;
  }
  /** Dönel parça (kavuk): halka = [yükseklik, yarıçap]; normaller yumuşak */
  donel(cx, cz, halka, S, mal, grup) {
    for (let k = 1; k < halka.length; k++) for (let i = 0; i < S; i++) { const P = (j, h) => { const a = j / S * TAU; return [cx + Math.sin(a) * h[1], h[0], cz + Math.cos(a) * h[1]]; }, Nn = (j, d) => { const a = j / S * TAU, e = halka[Math.max(0, d - 1)], f = halka[Math.min(halka.length - 1, d + 1)], dy = f[0] - e[0], dr = f[1] - e[1], L = Math.hypot(dy, dr) || 1; return [Math.sin(a) * dy / L, -dr / L, Math.cos(a) * dy / L]; }; this.dort([P(i, halka[k - 1]), P(i + 1, halka[k - 1]), P(i + 1, halka[k]), P(i, halka[k])], mal, { grup, ao: 1, n: [Nn(i, k - 1), Nn(i + 1, k - 1), Nn(i + 1, k), Nn(i, k)] }); }
    return this;
  }
}
const kemer = (y, k, us = 2) => t => y + k * (Math.max(0, 1 - Math.abs(t) ** us)) ** (1 / us), sivri = (y, k) => t => { const a = 1 - Math.abs(t); return y + k * (a * a * (3 - 2 * a) * 0.6 + a ** 4 * 0.4); };
// Her tür: [yakın (en çok 64 dörtgen), orta (12), uzak kutu (5)]. Kutunun bütünü yalnız gölgede kullanılır; ekranda uzaktaki mezarın üstü, göze bakan yanı ve baş taşının tek yüzü çizilir
const uzakKutu = (a, h, l, yan, ust, bas) => new Kalip().dort([[-a, h, l], [a, h, l], [a, h, -l], [-a, h, -l]], ust, { ao: 1 }).dort([[a, 0, l], [a, 0, -l], [a, h, -l], [a, h, l]], yan, { ao: 0.75 }).dort([[-a, 0, -l], [-a, 0, l], [-a, h, l], [-a, h, -l]], yan, { ao: 0.75 }).dort([[-bas[0], 0, bas[2]], [bas[0], 0, bas[2]], [bas[0], bas[1], bas[2]], [-bas[0], bas[1], bas[2]]], bas[3], { grup: 1, ao: 0.9 }).dort([[bas[0], 0, bas[2]], [-bas[0], 0, bas[2]], [-bas[0], bas[1], bas[2]], [bas[0], bas[1], bas[2]]], bas[3], { grup: 1, ao: 0.9 });
const TUR = [
  () => [ // 0: mermer lahit, ortası toprak ya da çiçek
    new Kalip().kutu([-0.56, 0.56], [-0.25, 0.1], [-1.14, 1.14], M.mermer).cerceve(0.47, 1.05, 0.46, 0.085, 0.36, M.mermer, M.toprak).levha(0.37, 0.44, kemer(1.12, 0.17), -1.02, -0.93, 7, M.mermer, M.kitabe, 1).levha(0.2, 0.44, kemer(0.66, 0.1), 0.94, 1.01, 4, M.mermer, M.mermer, 2),
    new Kalip().kutu([-0.52, 0.52], [-0.25, 0.44], [-1.08, 1.08], M.mermer, { ust: M.ustu }).kutu([-0.36, 0.36], [0.44, 1.24], [-1.02, -0.93], M.mermer, { on: M.kitabe, grup: 1 }).dort([[-0.19, 0.44, 1], [0.19, 0.44, 1], [0.19, 0.74, 1], [-0.19, 0.74, 1]], M.mermer, { grup: 2 }).dort([[0.19, 0.44, 0.95], [-0.19, 0.44, 0.95], [-0.19, 0.74, 0.95], [0.19, 0.74, 0.95]], M.mermer, { grup: 2 }), uzakKutu(0.5, 0.44, 1.07, M.mermer, M.ustu, [0.36, 1.24, -0.97, M.mermer])],
  () => [ // 1: granit, üstü kapalı
    new Kalip().kutu([-0.6, 0.6], [-0.25, 0.12], [-1.18, 1.18], M.granit).kutu([-0.5, 0.5], [0.12, 0.42], [-1.08, 1.08], M.granit, { daral: 0.03 }).kutu([-0.42, 0.42], [0.42, 0.5], [-0.8, 1], M.granit, { daral: 0.05, ust: M.granitUstu }).levha(0.44, 0.42, t => 1.2 + 0.09 * Math.cos(t * 1.5) - 0.05 * t, -1.05, -0.93, 6, M.granit, M.kitabe, 1).kutu([-0.46, -0.3], [0.42, 0.66], [0.8, 0.96], M.granit, { daral: -0.02 }),
    new Kalip().kutu([-0.55, 0.55], [-0.25, 0.42], [-1.12, 1.12], M.granit, { ust: M.granitUstu }).kutu([-0.43, 0.43], [0.42, 1.26], [-1.05, -0.93], M.granit, { on: M.kitabe, grup: 1 }), uzakKutu(0.54, 0.42, 1.11, M.granit, M.granitUstu, [0.43, 1.26, -0.99, M.granit])],
  () => [ // 2: kavuklu Osmanlı taşı
    new Kalip().cerceve(0.5, 1.1, 0.16, 0.12, 0.05, M.eski, M.toprak).kutu([-0.17, 0.17], [-0.2, 1.18], [-1.03, -0.93], M.eski, { daral: -0.035, grup: 1, on: M.eski }).donel(0, -0.98, [[1.18, 0.085], [1.25, 0.1], [1.33, 0.185], [1.47, 0.19], [1.58, 0.105], [1.62, 0.002]], 6, M.eski, 1).levha(0.14, -0.2, sivri(0.86, 0.3), 0.95, 1.03, 4, M.eski, M.eski, 2),
    new Kalip().kutu([-0.5, 0.5], [-0.2, 0.16], [-1.1, 1.1], M.eski, { ust: M.eskiUstu }).kutu([-0.2, 0.2], [0, 1.58], [-1.04, -0.92], M.eski, { grup: 1 }).dort([[-0.13, 0, 1], [0.13, 0, 1], [0.13, 1.05, 1], [-0.13, 1.05, 1]], M.eski, { grup: 2 }).dort([[0.13, 0, 0.96], [-0.13, 0, 0.96], [-0.13, 1.05, 0.96], [0.13, 1.05, 0.96]], M.eski, { grup: 2 }), uzakKutu(0.5, 0.16, 1.1, M.eski, M.eskiUstu, [0.2, 1.58, -0.98, M.eski])],
  () => [ // 3: sivri tepeli Osmanlı taşı
    new Kalip().cerceve(0.48, 1.06, 0.2, 0.11, 0.08, M.eski, M.toprak).levha(0.23, -0.2, sivri(1.05, 0.4), -1.0, -0.9, 8, M.eski, M.eski, 1).levha(0.17, -0.2, sivri(0.72, 0.28), 0.92, 1.0, 5, M.eski, M.eski, 2),
    new Kalip().kutu([-0.48, 0.48], [-0.2, 0.2], [-1.06, 1.06], M.eski, { ust: M.eskiUstu }).kutu([-0.21, 0.21], [0, 1.38], [-1.0, -0.9], M.eski, { grup: 1, daral: 0.02 }).dort([[-0.15, 0, 0.98], [0.15, 0, 0.98], [0.13, 0.95, 0.98], [-0.13, 0.95, 0.98]], M.eski, { grup: 2 }).dort([[0.15, 0, 0.94], [-0.15, 0, 0.94], [-0.13, 0.95, 0.94], [0.13, 0.95, 0.94]], M.eski, { grup: 2 }), uzakKutu(0.48, 0.2, 1.06, M.eski, M.eskiUstu, [0.2, 1.36, -0.95, M.eski])],
  () => { // 4: sade toprak mezar: tümsek, çevresinde iri taşlar, tahta
    const k = new Kalip(), H = (x, z) => 0.34 * Math.max(0, 1 - (x / 0.52) ** 2) ** 0.8 * Math.max(0, 1 - Math.abs(z / 1.08) ** 3) - 0.04, X = [-0.52, -0.3, 0, 0.3, 0.52], Z = [-1.08, -0.75, -0.25, 0.3, 0.8, 1.08], P = (i, j) => [X[i], H(X[i], Z[j]), Z[j]], Nn = (i, j) => { const e = 0.05, a = H(X[i] - e, Z[j]) - H(X[i] + e, Z[j]), b = H(X[i], Z[j] - e) - H(X[i], Z[j] + e), L = Math.hypot(a, 2 * e, b); return [a / L, 2 * e / L, b / L]; };
    for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) k.dort([P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j)], M.toprak, { ao: 0.9, n: [Nn(i, j + 1), Nn(i + 1, j + 1), Nn(i + 1, j), Nn(i, j)] });
    for (const [x, z, b] of [[-0.56, -0.7, 0.13], [-0.57, 0.1, 0.1], [-0.55, 0.75, 0.12], [0.57, -0.35, 0.12], [0.55, 0.45, 0.14], [0.05, 1.12, 0.13]]) k.kutu([x - b, x + b], [-0.1, b * 1.25], [z - b * 1.3, z + b * 1.2], M.eski, { daral: b * 0.35 });
    k.kutu([-0.17, 0.17], [-0.2, 0.86], [-1.17, -1.13], M.tahta, { grup: 1 });
    return [k, new Kalip().kutu([-0.5, 0.5], [-0.1, 0.24], [-1.06, 1.06], M.toprak, { daral: 0.2 }).kutu([-0.17, 0.17], [0, 0.86], [-1.17, -1.13], M.tahta, { grup: 1 }), uzakKutu(0.42, 0.22, 1, M.toprak, M.toprak, [0.17, 0.86, -1.15, M.tahta])]; },
  () => [ // 5: şehitlik: tek örnek beyaz mermer
    new Kalip().kutu([-0.5, 0.5], [-0.25, 0.14], [-1.12, 1.12], M.mermer).cerceve(0.44, 1.04, 0.34, 0.07, 0.27, M.mermer, M.toprak).levha(0.36, 0.3, t => 1.12 - 0.05 * t * t, -1.02, -0.92, 4, M.mermer, M.kitabe, 1).dort([[-0.13, 0.9, -0.915], [0.13, 0.9, -0.915], [0.13, 1.06, -0.915], [-0.13, 1.06, -0.915]], M.bayrak, { grup: 1, ao: 1 }),
    new Kalip().kutu([-0.48, 0.48], [-0.25, 0.32], [-1.08, 1.08], M.mermer, { ust: M.ustu }).kutu([-0.36, 0.36], [0.3, 1.1], [-1.02, -0.92], M.mermer, { on: M.kitabe, grup: 1 }), uzakKutu(0.48, 0.32, 1.08, M.mermer, M.ustu, [0.36, 1.1, -0.97, M.mermer])]
];
/** Bütün türler tek dokuda: köşe başına 16 bayt = konum 3 x 16, normal 2 x 8 (sekizyüzlü), doku 2 x 16, malzeme, koyuluk, grup */
export function kalipVerisi() {
  const v = new Uint32Array(Math.ceil(TUR.length * TURKOSE / 1024) * 4096), k16 = q => sinir(Math.round((q + 2) / 4 * 65535), 0, 65535), k8 = q => sinir(Math.round((q + 1) * 127.5), 0, 255), say = [];
  TUR.forEach((kur, t) => { const q = kur(), al = (...l) => { const e = new Kalip(); for (const i of l) e.v.push(...q[2].v.slice(i * 4, i * 4 + 4)); return e; }; [q[0], q[1], al(0, 1, 3), q[2]].forEach((k, d) => {
    say.push(k.v.length / 4); if (k.v.length > KADEME[d]) throw new Error(`mezar türü ${t} düzey ${d}: ${k.v.length / 4} dörtgen, sınır ${KADEME[d] / 4}`);
    for (let i = 0; i < KADEME[d]; i++) { const o = (t * TURKOSE + KAYMA[d] + i) * 4, q = k.v[i]; if (!q) { v[o + 3] = 255; continue; } let [x, y, z] = q.n; const L = Math.abs(x) + Math.abs(y) + Math.abs(z); x /= L; z /= L; if (y < 0) [x, z] = [(1 - Math.abs(z)) * (x < 0 ? -1 : 1), (1 - Math.abs(x)) * (z < 0 ? -1 : 1)]; v[o] = (k16(q.p[0]) | k16(q.p[1]) << 16) >>> 0; v[o + 1] = (k16(q.p[2]) | k8(x) << 16 | k8(z) << 24) >>> 0; v[o + 2] = (k16(q.d[0]) | k16(q.d[1]) << 16) >>> 0; v[o + 3] = q.mal | Math.round(q.ao * 255) << 8 | (d < 2 ? q.g : 0) << 16; }
  }); }); return { v, say };
}

// ---------- gölgelendiriciler ----------
/** Gürültünün ızgara değerleri: gölgelendiricide hesaplanınca derlemesi 8 saniye sürüyordu, dokudan okununca hem o biter hem çizim ucuzlar */
function gurultuDoku() {
  const N = 256, v = new Uint8Array(N * N), k = x => x - Math.floor(x); for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) { let a = k(x * 0.1031), b = k(z * 0.1031), c = a; const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33); a += d; b += d; c += d; v[z * N + x] = k((a + b) * c) * 255; }
  const t = new THREE.DataTexture(v, N, N, THREE.RedFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
const U = { mzGur: { value: gurultuDoku() }, mzYer: { value: null }, mzKalip: { value: null }, mzKok: { value: new THREE.Vector3() }, mzUzak: { value: new THREE.Vector4() }, mzGoz: { value: new THREE.Vector3() } };
// aDemet = (ilk mezarın sırası, düzey). Mezar: x, z, yükseklik + açı + eğiklik, tür + boy + ton + süs. Düzeyler aynı sınırı kullandığı için her mezar bir kez çizilir.
const KOSE_GLSL = /* glsl */`
  attribute vec2 aDemet; uniform highp usampler2D mzYer, mzKalip; uniform vec3 mzKok, mzGoz; uniform vec4 mzUzak; vec3 mP, mN; vec2 mD; float mTon; uint mSabit; float mAo; int mMal; bool mVar;
  void mezarOku(bool hep) {
    int dz = int(aDemet.y + 0.5), kn = dz == 0 ? ${KADEME[0]} : dz == 1 ? ${KADEME[1]} : dz == 2 ? ${KADEME[2]} : ${KADEME[3]}, no = int(aDemet.x + 0.5) + gl_VertexID / kn; mVar = false; mP = mN = vec3(0.0); mD = vec2(0.0); mTon = 0.0; mSabit = 0u; mAo = 1.0; mMal = 0; if (gl_VertexID / kn >= (dz == 0 ? ${DEMETTE[0]} : dz == 1 ? ${DEMETTE[1]} : dz == 2 ? ${DEMETTE[2]} : ${DEMETTE[3]})) return;
    uvec4 v = texelFetch(mzYer, ivec2(no & 1023, no >> 10), 0); if (v.w == 0u) return; vec3 yer = vec3(uintBitsToFloat(v.x), float(v.z & 65535u) / 32.0 - 500.0, uintBitsToFloat(v.y)); float uz = distance(yer, mzGoz);
    if (!hep && (dz == 0 ? uz >= mzUzak.x : dz == 1 ? uz < mzUzak.x || uz >= mzUzak.y : uz < mzUzak.y || uz >= mzUzak.w)) return;
    int k = int(v.w & 15u) * ${TURKOSE} + (dz == 0 ? 0 : dz == 1 ? ${KAYMA[1]} : dz == 2 ? ${KAYMA[2]} : ${KAYMA[3]}) + gl_VertexID % kn; uvec4 q = texelFetch(mzKalip, ivec2(k & 1023, k >> 10), 0); mMal = int(q.w & 255u); if (mMal == 255) return; mVar = true;
    vec3 p = vec3(uvec3(q.x & 65535u, q.x >> 16, q.y & 65535u)) / 65535.0 * 4.0 - 2.0; mD = vec2(uvec2(q.z & 65535u, q.z >> 16)) / 65535.0 * 4.0 - 2.0; mAo = float((q.w >> 8) & 255u) / 255.0;
    vec2 n = vec2(uvec2((q.y >> 16) & 255u, q.y >> 24)) / 127.5 - 1.0; mN = vec3(n.x, 1.0 - abs(n.x) - abs(n.y), n.y); float t = max(-mN.y, 0.0); mN.x += mN.x >= 0.0 ? -t : t; mN.z += mN.z >= 0.0 ? -t : t; mN = normalize(mN);
    if (dz == 2) { vec2 g = mzGoz.xz - yer.xz; if (abs(mN.x) > 0.5) { float y = g.x * ${f2(-KX)} + g.y * ${f2(-KZ)} < 0.0 ? -1.0 : 1.0; p.x *= y; mN.x *= y; } else if (abs(mN.z) > 0.5) mN.z = g.x * ${f2(UX)} + g.y * ${f2(UZ)} < 0.0 ? -1.0 : 1.0; }   // göze bakan yan
    float boy = 0.5 + float((v.w >> 4) & 63u) / 63.0 * 0.7, eg = (float((v.z >> 24) & 255u) / 127.5 - 1.0) * 0.32, ac = (float((v.z >> 16) & 255u) / 127.5 - 1.0) * 0.2; mTon = float((v.w >> 10) & 255u) / 255.0; mSabit = v.w >> 10 | uint(mMal) << 22; uint g = (q.w >> 16) & 3u;
    if (g > 0u) { float z0 = g == 1u ? -0.98 : 0.98, e = g == 1u ? eg : -eg * 0.8, c = cos(e), s = sin(e), y = p.y - 0.1, z = p.z - z0; p.y = 0.1 + y * c - z * s; p.z = z0 + y * s + z * c; mN = vec3(mN.x, mN.y * c - mN.z * s, mN.y * s + mN.z * c); p.x += y * eg * 0.9 * (float((v.w >> 18) & 127u) / 127.0 - 0.5); p.y *= 0.88 + mTon * 0.24; }
    p *= boy; p.y *= 1.0 - smoothstep(mzUzak.z, mzUzak.w, uz); float c = cos(ac), s = sin(ac); p.xz = vec2(p.x * c + p.z * s, -p.x * s + p.z * c); mN.xz = vec2(mN.x * c + mN.z * s, -mN.x * s + mN.z * c);
    const vec2 X = vec2(${f2(-KX)}, ${f2(-KZ)}), Z = vec2(${f2(UX)}, ${f2(UZ)}); p.xz = X * p.x + Z * p.z; mN.xz = X * mN.x + Z * mN.z; mP = p + yer - mzKok;
  }`;
const GURULTU = /* glsl */`
  uniform highp sampler2D mzGur; float mzH(vec2 p) { return texelFetch(mzGur, ivec2(p) & 255, 0).r; }
  float mzG(vec2 p) { vec2 i = floor(p), f = p - i; f *= f * (3.0 - 2.0 * f); return textureLod(mzGur, (i + f + 0.5) / 256.0, 0.0).r; }`;
const YOK = 'gl_Position = vec4(2.0, 2.0, 2.0, 1.0);';

function tasMalzemesi() {
  const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }); m.customProgramCacheKey = () => 'mezar-tas';
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${KOSE_GLSL}\nvarying vec4 vYuz; varying float vAo; flat varying uint vSabit; ${NORMAL_GLSL}`).replace('#include <beginnormal_vertex>', 'mezarOku(false); vec3 objectNormal = mN;')
      .replace('#include <begin_vertex>', 'vec3 transformed = mP; vYuz = vec4(mD, nAc(mN)); vAo = mAo; vSabit = mSabit;').replace('#include <fog_vertex>', `#include <fog_vertex>\n if (!mVar) ${YOK}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vYuz; varying float vAo; flat varying uint vSabit; vec2 vD; vec4 vS; int vMal; ${NORMAL_GLSL}\n${GURULTU}
      float mzF(vec2 p) { return mzG(p) * 0.5 + mzG(p * 2.03 + 7.1) * 0.28 + mzG(p * 4.11 + 3.7) * 0.22; }
      vec2 mzE = vec2(0.0); float mzCila = 0.0;
      // mermer: ince, dallanan gri damar; yağmur izi ve dipte kir. Taşların bir kısmı damarsızdır
      vec3 mzMermer(vec2 p, float yk) { vec3 r = vS.x < 0.62 ? mix(vec3(0.7, 0.695, 0.68), vec3(0.6, 0.605, 0.6), vS.x * 1.6) : vS.x < 0.86 ? vec3(0.62, 0.575, 0.505) : vec3(0.47, 0.475, 0.485); mzCila = 0.25;
        if (yk > 0.0) { vec2 q = p + vS.xy * 37.0; float w = mzF(q * 2.3), d = abs(mzF(q * vec2(3.4, 1.9) + w * 2.2) - 0.5), v = smoothstep(0.035, 0.0, d) * (0.35 + 0.65 * w) * smoothstep(0.2, 0.5, vS.y); r *= 1.0 - yk * (0.12 * v + 0.13 * (mzG(q * 1.6 + 9.0) - 0.4) + 0.1 * smoothstep(0.5, 0.85, mzG(vec2(q.x * 16.0, q.y * 1.4)))); r = mix(r, r * vec3(0.8, 0.77, 0.68), yk * 0.7 * smoothstep(0.45, 0.8, mzF(q * 3.0 + 20.0))); } return r; }
      vec3 mzGranit(vec2 p, float yk) { vec3 r = vS.x < 0.45 ? vec3(0.03, 0.031, 0.034) : vS.x < 0.75 ? vec3(0.17, 0.165, 0.165) : vec3(0.15, 0.07, 0.055); mzCila = 1.0; if (yk > 0.0) { float a = mzH(floor(p * 160.0)), b = mzG(p * 95.0); r *= 1.0 + yk * (0.5 * (b - 0.5) + 0.7 * step(0.93, a) - 0.25 * step(a, 0.1)); } return r; }
      vec3 mzEski(vec2 p, float yk) { vec3 r = mix(vec3(0.6, 0.565, 0.495), vec3(0.45, 0.44, 0.41), vS.x); if (yk > 0.0) { vec2 q = p + vS.xy * 53.0; float a = mzF(q * 2.6), b = mzF(q * 9.0); r *= 1.0 + yk * ((a - 0.5) * 1.1 + (b - 0.5) * 0.6); r = mix(r, vec3(0.34, 0.29, 0.1), yk * 0.6 * smoothstep(0.6, 0.72, mzF(q * 7.0 + 4.0))); r = mix(r, vec3(0.13, 0.135, 0.12), yk * 0.5 * smoothstep(0.6, 0.8, mzF(q * vec2(5.0, 1.6) + 31.0))); mzE = vec2(mzG(q * 14.0 + vec2(0.4, 0.0)) - mzG(q * 14.0 - vec2(0.4, 0.0)), mzG(q * 14.0 + vec2(0.0, 0.4)) - mzG(q * 14.0 - vec2(0.0, 0.4))) * 0.16 * yk; } return r; }
      // toprak: kuru toprak, seyrek ya da sık ot; bir kısmında çiçek
      vec3 mzToprak(vec2 p, float yk) { vec2 q = p + vS.xy * 61.0; float ot = smoothstep(0.25, 0.85, vS.y), n = yk > 0.0 ? mzF(q * 5.0) : 0.5, y = smoothstep(0.4, 0.62, n + ot * 0.5 - 0.25), i = yk > 0.0 ? mzG(q * vec2(46.0, 30.0)) * 0.6 + mzG(q * 90.0) * 0.4 : 0.5; vec3 r = mix(vec3(0.17, 0.125, 0.082) * (0.55 + 0.9 * i), mix(vec3(0.05, 0.085, 0.022), vec3(0.13, 0.165, 0.05), i), y);
        if (yk > 0.0) mzE = vec2(mzG(q * 24.0 + vec2(0.3, 0.0)) - mzG(q * 24.0 - vec2(0.3, 0.0)), mzG(q * 24.0 + vec2(0.0, 0.3)) - mzG(q * 24.0 - vec2(0.0, 0.3))) * 0.9 * yk;
        if (vS.z > 0.68) { vec3 cc = vS.z < 0.78 ? vec3(0.42, 0.02, 0.028) : vS.z < 0.86 ? vec3(0.55, 0.2, 0.27) : vS.z < 0.92 ? vec3(0.6, 0.4, 0.04) : vS.z < 0.96 ? vec3(0.26, 0.12, 0.36) : vec3(0.6, 0.58, 0.54); float c = 0.0, g = 0.0; if (yk > 0.0) for (int k = 0; k < 2; k++) { vec2 t = q * (k == 0 ? 13.0 : 17.0) + float(k) * 5.3, h = floor(t); float a = mzH(h), b = mzH(h + 71.0); float d = length(fract(t) - 0.5 - (vec2(a, b) - 0.5) * 0.55); float w = step(0.45, mzH(h + 13.0) * 0.6 + n * 0.6) * smoothstep(0.24 + 0.14 * b, 0.12, d); c = max(c, w); g = mix(g, a, w); } r = mix(r, vec3(0.045, 0.09, 0.024) * (0.6 + 0.9 * i), 0.7); r = mix(r, cc * (0.65 + 0.7 * g), yk > 0.0 ? mix(0.35, c, yk) : 0.35); } return r; }`)
      .replace('#include <map_fragment>', `
        ${BAKIS_GLSL} float uz = length(vSisIsin); vD = vYuz.xy; vS = vec4(float(vSabit & 255u) / 255.0, float(vSabit >> 8 & 127u) / 127.0, float(vSabit >> 15 & 127u) / 127.0, uz); vMal = int(vSabit >> 22);
        float yk = 1.0 - smoothstep(50.0, 130.0, uz); vec3 r;
        // her taş türü bir kez çağrılır: işlevler yerine gömüldüğünden her çağrı derlemeyi uzatır
        bool ustu = vMal == ${M.ustu}, eskiUstu = vMal == ${M.eskiUstu}, ic = ustu ? max(abs(vD.x) - 0.38, abs(vD.y) - 0.95) <= 0.0 : eskiUstu && max(abs(vD.x) - 0.37, abs(vD.y) - 0.96) <= 0.0;
        if (vMal == ${M.toprak} || ic) r = mzToprak(vD, yk) * (ic ? 0.85 : 1.0); else if (vMal == ${M.eski} || eskiUstu) r = mzEski(vD, yk); else if (vMal == ${M.granit} || vMal == ${M.granitUstu}) r = mzGranit(vD, yk) * (vMal == ${M.granit} ? 1.0 : 1.25);
        else if (ustu || vMal == ${M.mermer} || vMal == ${M.kitabe}) { r = mzMermer(vD, yk); if (vMal == ${M.kitabe}) { vec2 k = vec2(abs(vD.x), vD.y); float ic = step(k.x, 0.27) * step(0.58, k.y) * step(k.y, 1.1); r *= 1.0 - 0.1 * ic; float cz = max(step(abs(k.x - 0.285), 0.007) * step(0.565, k.y) * step(k.y, 1.115), step(min(abs(k.y - 0.57), abs(k.y - 1.11)), 0.007) * step(k.x, 0.29)); r *= 1.0 - 0.42 * cz * yk; } }
        else if (vMal == ${M.tahta}) r = vec3(0.2, 0.135, 0.075) * (0.8 + 0.4 * (yk > 0.0 ? mzG(vD * vec2(22.0, 2.5)) : 0.5)); else r = vec3(0.45, 0.012, 0.018);
        r *= mix(0.62, 1.0, smoothstep(0.0, 0.42, vD.y + 0.02 + (vMal == ${M.ustu} || vMal == ${M.granitUstu} || vMal == ${M.eskiUstu} || vMal == ${M.toprak} ? 1.0 : 0.0))); diffuseColor.rgb = r;`)
      .replace('#include <normal_fragment_begin>', `float faceDirection = 1.0; vec3 dN = normalize(nTopla(vYuz.zw)); if (dot(mzE, mzE) > 0.0) { vec3 a = abs(dN.y) > 0.72 ? vec3(-mzE.x, 0.0, -mzE.y) : vec3(-mzE.x * dN.z, -mzE.y, mzE.x * dN.x); dN = normalize(dN + a); } vec3 normal = (viewMatrix * vec4(dN, 0.0)).xyz, nonPerturbedNormal = normal;`)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.indirectDiffuse *= vAo; reflectedLight.directDiffuse *= mix(0.7, 1.0, vAo);\n #ifdef USE_FOG\n if (mzCila > 0.0 && vS.w < 400.0) { vec3 g = normalize(vSisIsin), y = reflect(g, dN); float f = (0.04 + 0.7 * pow(1.0 - max(-dot(g, dN), 0.0), 5.0)) * mzCila * vAo; vec3 gk = mix(vec3(sisRenk[0], sisRenk[1], sisRenk[2]), vec3(sisRenk[0], sisRenk[1], sisRenk[2]) * vec3(0.42, 0.6, 0.9), clamp(y.y * 1.6, 0.0, 1.0)) * mix(0.35, 1.0, smoothstep(-0.15, 0.1, y.y)); float gs = pow(max(dot(y, vec3(evren[0], evren[1], evren[2])), 0.0), mix(24.0, 220.0, mzCila)); reflectedLight.indirectSpecular += gk * f; reflectedLight.directSpecular += reflectedLight.directDiffuse / max(diffuseColor.rgb, vec3(0.02)) * gs * mix(0.12, 1.6, mzCila) * step(0.0, dot(dN, vec3(evren[0], evren[1], evren[2]))); }\n #endif').replace('#include <opaque_fragment>', 'outgoingLight += reflectedLight.indirectSpecular + reflectedLight.directSpecular;\n#include <opaque_fragment>'); bakisYok(s);
  };
  const d = new THREE.MeshDepthMaterial(); d.customProgramCacheKey = () => 'mezar-golge';
  d.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${KOSE_GLSL}`).replace('#include <begin_vertex>', 'mezarOku(true); vec3 transformed = mP;').replace(/}\s*$/, `if (!mVar) ${YOK} }`); };
  return { m, d };
}

/** Yer: mezar aralarında toprak, ot ve döşeli yürüyüş yolları; uzakta mezarların ortalama rengi. aTur: 0 yer, 1 duvar */
function yerMalzemesi() {
  const Z = ayrinti.yuksek, m = new THREE.MeshLambertMaterial({ polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -4 }); m.customProgramCacheKey = () => 'mezar-yer' + (Z ? 1 : 0);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); if (Z) s.uniforms.yuzeyD = { value: yuzeyDoku() };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aTur; varying vec4 vTur; varying vec2 vYr;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vTur = aTur; vYr = (modelMatrix * vec4(position, 1.0)).xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vTur; varying vec2 vYr; uniform vec4 mzUzak; ${GURULTU} ${Z ? YUZEY_GLSL + ' vec2 yEgim = vec2(0.0);' : ''}
      float serit(float x, float a, float f) { return clamp((a - abs(x)) / f + 0.5, 0.0, 1.0); }`)
      .replace('#include <map_fragment>', `
        float uz = length(vViewPosition), yk = 1.0 - smoothstep(120.0, 420.0, uz); vec3 r;
        if (vTur.x < 0.5) {
          vec2 l = vec2(dot(vYr, vec2(${f2(UX)}, ${f2(UZ)})), dot(vYr, vec2(${f2(KX)}, ${f2(KZ)}))), f = max(fwidth(l), vec2(0.02)); float au = floor(l.x / ${f2(ADAU)}); l.y -= fract(au * 0.618034) * ${f2(ADAK)}; vec2 a = vec2(mod(l.x, ${f2(ADAU)}), mod(l.y, ${f2(ADAK)})); float ak = floor(l.y / ${f2(ADAK)}), h1 = mzH(vec2(floor(l.x / ${f2(ADAU)} + 0.5), 3.0)), h2 = mzH(vec2(au, floor(l.y / ${f2(ADAK)} + 0.5))); vec2 yo = vec2(min(a.x, ${f2(ADAU)} - a.x), min(a.y, ${f2(ADAK)} - a.y));
          float n = mzG(vYr * 0.11), k = mzG(vYr * 0.9), ky = (k - 0.5) * 0.3, yol = max(serit(yo.x + ky, 0.62, f.x + 0.12) * (h1 < 0.62 ? 1.0 : 0.3), serit(yo.y + ky, 0.55, f.y + 0.12) * (h2 < 0.35 ? 0.9 : 0.28)); if (max(f.x, f.y) > 8.0) yol = 0.12;
          r = mix(vec3(0.2, 0.17, 0.12), vec3(0.125, 0.145, 0.066), smoothstep(0.3, 0.68, n * 0.7 + k * 0.3)) * (0.88 + 0.24 * k); vec3 ds = vec3(0.3, 0.285, 0.26) * (0.9 + 0.2 * n); if (yk > 0.0) { vec2 t = fract(l * vec2(2.5, 2.5)); ds *= 1.0 - 0.2 * yk * step(min(t.x, t.y), 0.07); }
          ${Z ? 'if (yk > 0.0) { vec4 y = yuzeyOku(yol > 0.5 ? 2.0 : n > 0.5 ? 0.0 : 1.0, vYr, uz); r *= 1.0 + (y.r - 0.5) * 1.4 * yk; ds *= 1.0 + (y.r - 0.5) * 0.8 * yk; yEgim = y.gb * yk * 0.5 * (1.0 - yol); }' : ''} r = mix(r, ds, yol * 0.85);
          float m = smoothstep(mzUzak.z * 0.92, mzUzak.w, uz); if (m > 0.0) { vec2 h = vec2(mod(a.x - ${f2(YOLU / 2)}, ${f2(BU)}) - ${f2(BU / 2)}, mod(a.y - ${f2(YOLK / 2)}, ${f2(BK)}) - ${f2(BK / 2)}); float dl = serit(h.x, 1.05, f.x) * serit(h.y, 0.48, f.y) * (1.0 - yol), ort = clamp(max(f.x / 2.0, f.y), 0.0, 1.0); dl = mix(dl, 0.4, ort); r = mix(r, vec3(0.3, 0.285, 0.255), m * dl * 0.8 * (0.35 + 1.3 * n)); }
        } else { vec2 t = vTur.yz * vec2(1.6, 3.2); t.x += 0.5 * mod(floor(t.y), 2.0); float h = mzH(floor(t)); vec2 e = fract(t); r = vec3(0.34, 0.31, 0.26) * mix(1.0, (0.8 + 0.36 * h) * (1.0 - 0.35 * step(min(e.x, e.y), 0.06)), yk); r = mix(r, vec3(0.42, 0.4, 0.37), step(0.98, vTur.z / vTur.w)); r *= 0.7 + 0.3 * smoothstep(0.0, 0.5, vTur.z); }
        diffuseColor.rgb = r;`);
    if (Z) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n if (vTur.x < 0.5) normal = normalize(normal + (viewMatrix * vec4(yEgim.x, 0.0, yEgim.y, 0.0)).xyz);');
  };
  return m;
}

const DUVAR = 1.15, KALIN = 0.17, KARE = 40, IZX = -8000, IZZ = -15000;     // KARE: arazi ağının 120 m'lik aralığını tam böler, köşegen yönü de aynıdır; yer her noktada araziye birebir oturur
/** Çokgenin üçgenle kesişimi (üçgen saat yönünde ya da tersinde olabilir) */
function kes(n, u) {
  let p = n; const yon = Math.sign((u[1][0] - u[0][0]) * (u[2][1] - u[0][1]) - (u[1][1] - u[0][1]) * (u[2][0] - u[0][0])); for (let i = 0; i < 3 && p.length; i++) { const [a, b] = [u[i], u[(i + 1) % 3]], K = q => yon * ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])), y = []; for (let j = 0; j < p.length; j++) { const c = p[j], d = p[(j + 1) % p.length], e = K(c), g = K(d); if (e >= 0) y.push(c); if (e >= 0 !== g >= 0) { const t = e / (e - g); y.push([c[0] + (d[0] - c[0]) * t, c[1] + (d[1] - c[1]) * t]); } } p = y; } return p;
}
/** Bir mezarlığın yer ağı ve çevre duvarı; yollar duvarı keser */
function yerAgi(m, Y) {
  const n = m.n, N = n.length / 2, P = [], T = [], ix = [], nor = [], cok = Array.from({ length: N }, (_, i) => [n[i * 2], n[i * 2 + 1]]), xs = cok.map(p => p[0]), zs = cok.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), mx = Math.round((x0 + x1) / 2), mz = Math.round((z0 + z1) / 2), my = Math.round(Y(mx, mz));
  const nokta = (x, y, z, t, nn) => { P.push(x - mx, y - my, z - mz); T.push(...t); nor.push(...nn); return P.length / 3 - 1; }, var2 = new Map();
  const yer = (x, z) => { const k = Math.round(x * 100) * 4194304 + Math.round(z * 100); let i = var2.get(k); if (i === undefined) { const e = 2, a = Y(x - e, z) - Y(x + e, z), b = Y(x, z - e) - Y(x, z + e), L = Math.hypot(a, 2 * e, b); var2.set(k, i = nokta(x, Y(x, z) + 0.09, z, [0, 0, 9, 0], [a / L, 2 * e / L, b / L])); } return i; };
  for (let gx = Math.floor((x0 - IZX) / KARE); IZX + gx * KARE < x1; gx++) for (let gz = Math.floor((z0 - IZZ) / KARE); IZZ + gz * KARE < z1; gz++) {
    const X = IZX + gx * KARE, Z = IZZ + gz * KARE, A = [X, Z], C = [X + KARE, Z], D = [X, Z + KARE], E = [X + KARE, Z + KARE], ox = X + KARE / 2, oz = Z + KARE / 2, kenar = cok.some((p, i) => { const q = cok[(i + 1) % N]; return parcaya(ox, oz, p[0], p[1], q[0], q[1]) < KARE * 0.7072; }); if (!kenar && !icinde(ox, oz, n)) continue;
    for (const u of [[A, D, C], [E, C, D]]) { if (!kenar) { ix.push(...u.map(p => yer(p[0], p[1]))); continue; } const p = kes(cok, u); if (p.length < 3) continue; const e = earcut(p.flat()); for (let i = 0; i < e.length; i += 3) { const [a, b, c] = [p[e[i]], p[e[i + 1]], p[e[i + 2]]], al = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(al) < 1e-3) continue; const q = [a, b, c].map(v => yer(v[0], v[1])); ix.push(...(al < 0 ? q : [q[0], q[2], q[1]])); } }
  }
  let alan = 0; for (let i = 0, j = N - 1; i < N; j = i++) alan += n[j * 2] * n[i * 2 + 1] - n[i * 2] * n[j * 2 + 1]; const yon = alan > 0 ? 1 : -1;
  for (let i = 0; i < N; i++) {
    const x0 = n[i * 2], z0 = n[i * 2 + 1], j = (i + 1) % N, dx = n[j * 2] - x0, dz = n[j * 2 + 1] - z0, L = Math.hypot(dx, dz); if (L < 0.5) continue; const tx = dx / L, tz = dz / L, ox = tz * yon, oz = -tx * yon, S = Math.ceil(L / 3), h = L / S, acik = s => { const x = x0 + tx * s, z = z0 + tz * s; return !m.yol.some(y => parcaya(x, z, y[1], y[2], y[3], y[4]) < y[0] / 2 + 0.7) && !m.yapi.some(y => icinde(x, z, y)) && !m.simge.some(q => Math.hypot(x - q[0], z - q[1]) < q[2] * 0.5); };
    const bos = Array.from({ length: S }, (_, k) => acik(k * h) && acik((k + 0.5) * h) && acik((k + 1) * h));
    for (let k = 0; k < S; k++) { if (!bos[k]) continue; let e = k; while (e + 1 < S && bos[e + 1] && e + 1 - k < 4) e++; const a = k * h, b = (e + 1) * h; k = e; const K = (s, o) => [x0 + tx * s + ox * o * KALIN, z0 + tz * s + oz * o * KALIN], ya = Y(x0 + tx * a, z0 + tz * a), yb = Y(x0 + tx * b, z0 + tz * b);
      const yuz = (p, q, y0, y1, nn, v0, v1) => { const i0 = nokta(p[0], ya + y0, p[1], [1, a, v0, DUVAR], nn); nokta(q[0], yb + y0, q[1], [1, b, v0, DUVAR], nn); nokta(q[0], yb + y1, q[1], [1, b, v1, DUVAR], nn); nokta(p[0], ya + y1, p[1], [1, a, v1, DUVAR], nn); ix.push(...((nn[0] * tz - nn[2] * tx > 0) ? [i0, i0 + 2, i0 + 1, i0, i0 + 3, i0 + 2] : [i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3])); };
      yuz(K(a, 1), K(b, 1), -0.4, DUVAR, [ox, 0, oz], 0, DUVAR); yuz(K(a, -1), K(b, -1), -0.4, DUVAR, [-ox, 0, -oz], 0, DUVAR);
      const u = [K(a, 1.35), K(b, 1.35), K(b, -1.35), K(a, -1.35)], i0 = P.length / 3; u.forEach((p, q) => nokta(p[0], (q === 1 || q === 2 ? yb : ya) + DUVAR + 0.02, p[1], [1, a, DUVAR, DUVAR], [0, 1, 0])); yon > 0 ? ix.push(i0, i0 + 2, i0 + 1, i0, i0 + 3, i0 + 2) : ix.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3);
    }
  }
  return { P: new Float32Array(P), T: new Float32Array(T), nor: Int8Array.from(nor.flatMap((v, i) => i % 3 === 2 ? [Math.round(v * 127), 0] : [Math.round(v * 127)])), ix, mx, my, mz };
}

const DEMET = 64, YUVA = 12288, OZEN = 60, KON = new THREE.Vector3(), M4 = new THREE.Matrix4(), FR = new THREE.Frustum();
/** Kalite ayarından mezar payı: hızlı düzeyde (gölgesiz) mezar çizilmez, dengeli ve yüksekte seyrektir */
const payi = a => a.mezarOran ?? (!a.golge ? 0 : a.efekt ? 1 : a.golge >= 2048 ? 0.62 : 0.4);

export class Mezarlik {
  constructor(ayar) { this.ayar = ayar; this.oran = payi(ayar); this.grup = new THREE.Group(); this.grup.name = 'mezarlik'; this.obek = []; this.yerAg = null; this.golgeAsama = false; this.sayi = { mezar: 0, yer: 0, yakin: 0, orta: 0, uzak: 0 }; }
  /** alanlar: mezar.json'daki liste; yollar: isteğe bağlı ek [genişlik, x0, z0, x1, z1]; agaclar: Agaclar (gövdelerin yeri için, yoksa boş); yukseklik(x, z) */
  kur({ alanlar, yollar = [], agaclar = null, yukseklik }) {
    if (!this.oran || !alanlar?.length) return this; const ham = [], yerler = [];
    for (const m0 of alanlar) {
      const m = yollar.length ? { ...m0, yol: [...m0.yol, ...yollar] } : m0, G = new Set(); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < m.n.length; i += 2) { x0 = Math.min(x0, m.n[i]); x1 = Math.max(x1, m.n[i]); z0 = Math.min(z0, m.n[i + 1]); z1 = Math.max(z1, m.n[i + 1]); }
      agaclar?.kutuda?.(x0, x1, z0, z1, (x, z) => { for (let u = -1.2; u <= 1.2; u += 0.6) for (const k of [-0.6, 0, 0.6]) G.add(Math.floor((x + u * UX + k * KX) / 0.8) * 65536 + Math.floor((z + u * UZ + k * KZ) / 0.8)); });
      for (const v of mezarYerleri(m, { oran: this.oran, bosluk: (x, z) => G.has(Math.floor(x / 0.8) * 65536 + Math.floor(z / 0.8)) })) ham.push(v);
      yerler.push(yerAgi(m, yukseklik));
    }
    // bütün mezarlıkların yeri tek ağ, tek çağrı
    const kose = yerler.reduce((t, a) => t + a.P.length / 3, 0), P = new Float32Array(kose * 3), nr = new Int8Array(kose * 4), T = new Float32Array(kose * 4), ix = []; let v = 0; for (const a of yerler) { for (let k = 0; k < a.P.length; k += 3) { P[v * 3 + k] = a.P[k] + a.mx; P[v * 3 + k + 1] = a.P[k + 1] + a.my; P[v * 3 + k + 2] = a.P[k + 2] + a.mz; } nr.set(a.nor, v * 4); T.set(a.T, v * 4); for (const q of a.ix) ix.push(q + v); v += a.P.length / 3; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nr, 4, true)); g.setAttribute('aTur', new THREE.BufferAttribute(T, 4)); g.setIndex(ix); g.computeBoundingSphere(); veriBirak(g);
    const o = this.yerAg = new THREE.Mesh(g, yerMalzemesi()); o.name = 'mezar-yer'; o.matrixAutoUpdate = o.matrixWorldAutoUpdate = false; o.receiveShadow = true; o.renderOrder = 2; this.grup.add(o); this.sayi.yer = ix.length / 3;
    this._mezar(ham, yukseklik); return this;
  }
  _mezar(ham, Y) {
    const n = ham.length / 8; this.sayi.mezar = n; if (!n) return; const sira = new Float64Array(n); for (let i = 0; i < n; i++) { const x = ham[i * 8] + 131072, z = ham[i * 8 + 1] + 131072; sira[i] = ((Math.floor(x / 1024) * 256 + Math.floor(z / 1024)) * 262144 + (karis(x % 1024 >> 1) | karis(z % 1024 >> 1) << 1)) * 524288 + i; } sira.sort();
    // 64'lük öbekler; mezarlık değişince ya da 64 m'lik kare atlayınca yeni öbek başlar
    const gr = []; for (let k = 0, o = null, son = -1; k < n; k++) { const yer = Math.floor(sira[k] / 524288 / 1024); if (!o || o.n === DEMET || o.n >= 24 && yer !== son) gr.push(o = { bas: k, n: 0 }); son = yer; o.n++; }
    const v = new Uint32Array(Math.ceil(gr.length * DEMET / 1024) * 4096), F = new Float32Array(v.buffer), b8 = q => sinir(Math.round((q + 1) * 127.5), 0, 255);
    gr.forEach((q, no) => { const b = { no, n: q.n, x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9, z0: 1e9, z1: -1e9 }; for (let i = 0; i < q.n; i++) { const e = sira[q.bas + i] % 524288 * 8, p = (no * DEMET + i) * 4, [x, z, tur, ac, boy, ton, eg, sus] = ham.slice(e, e + 8), y = Y(x, z); F[p] = x; F[p + 1] = z; v[p + 2] = (sinir(Math.round((y + 500) * 32), 0, 65535) | b8(ac / 0.2) << 16 | b8(eg) << 24) >>> 0; v[p + 3] = (tur | sinir(Math.round((boy - 0.5) / 0.7 * 63), 1, 63) << 4 | (ton * 255 | 0) << 10 | (karma(x * 9, z * 9, 7) * 127 | 0) << 18 | (sus * 127 | 0) << 25) >>> 0; b.x0 = Math.min(b.x0, x - 1.6); b.x1 = Math.max(b.x1, x + 1.6); b.z0 = Math.min(b.z0, z - 1.6); b.z1 = Math.max(b.z1, z + 1.6); b.y0 = Math.min(b.y0, y - 0.3); b.y1 = Math.max(b.y1, y + 2); } this.obek.push(b); });
    this.F = F; this.v = v; U.mzYer.value = birak(tamDoku(v, v.length / 4096)); const k = kalipVerisi().v; U.mzKalip.value = birak(tamDoku(k, k.length / 4096));
    const ix = new Uint16Array(DEMET * 6); for (let i = 0; i < DEMET; i++) ix.set([0, 1, 2, 0, 2, 3].map(q => q + i * 4), i * 6); const indis = new THREE.BufferAttribute(ix, 1), { m, d } = tasMalzemesi(), kok = new Dugum(kam => this._sec(kam)); this.grup.add(kok);
    const yap = kap => { const g = new THREE.InstancedBufferGeometry(); g.index = indis; const A = new THREE.InstancedBufferAttribute(new Float32Array(kap * 2), 2).setUsage(THREE.DynamicDrawUsage); g.setAttribute('aDemet', A); g.instanceCount = 0; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6); const h = new THREE.Mesh(g, m); h.matrixAutoUpdate = h.matrixWorldAutoUpdate = false; h.frustumCulled = false; h.renderOrder = 0.6; h.receiveShadow = true; h.A = A; kok.add(h); return h; };
    this.ag = yap(YUVA); this.ag.name = 'mezar'; const s = this.golgeAg = yap(4096); s.name = 'mezar-golge'; s.customDepthMaterial = d; s.castShadow = s.frustumCulled = true; s.intersectsFrustum = f => this._golge(f); kok.add(new Dugum(() => { this.golgeAsama = true; }));
  }
  /** Mezar seçimi çizim sırasında yapılır; çok yüksekten bakışta uydu görüntüsü yeter, hepsi kapanır */
  guncelle(kamera) { const p = kamera.position; this.grup.visible = !!this.oran && p.y < 6000; }
  _disarida(o, pl) { const cx = (o.x0 + o.x1) / 2, cy = (o.y0 + o.y1) / 2, cz = (o.z0 + o.z1) / 2, ex = o.x1 - cx, ey = o.y1 - cy, ez = o.z1 - cz; for (const { normal: n, constant: d } of pl) if (n.x * cx + n.y * cy + n.z * cz + d < -(Math.abs(n.x) * ex + Math.abs(n.y) * ey + Math.abs(n.z) * ez)) return true; return false; }
  /** Demetteki mezarlardan biri a-b uzaklığı arasında mı (yakın düzeyde ayrıca görüş kutusunda mı) */
  _arada(no, n, a, b, pl) {
    const { F, v } = this; for (let i = no; i < no + n; i++) { const p = i * 4; if (!v[p + 3]) break; const x = F[p], y = (v[p + 2] & 65535) / 32 - 500, z = F[p + 1], u = Math.hypot(x - KON.x, y - KON.y, z - KON.z); if (u < a - 0.5 || u > b + 0.5) continue; if (pl) { let dis = false; for (const { normal: q, constant: d } of pl) if (q.x * x + q.y * (y + 0.6) + q.z * z + d < -1.9) { dis = true; break; } if (dis) continue; } return true; } return false;
  }
  _yaz(h, n) { h.geometry.instanceCount = n; h.visible = true; if (n) { h.A.clearUpdateRanges(); h.A.addUpdateRange(0, n * 2); h.A.needsUpdate = true; } }
  _sec(kam) {
    this.golgeAsama = false; KON.setFromMatrixPosition(kam.matrixWorld); const { x, y, z } = KON, yk = kam.isPerspectiveCamera ? sinir(kam.projectionMatrix.elements[5] / 1.664, 0.7, 2.2) : 1, D0 = 36 * yk, D1 = 95 * yk, SON = 1200, B = [0, D0, D1, SON]; U.mzUzak.value.set(D0, D1, SON * 0.6, SON); U.mzGoz.value.copy(KON);
    U.mzKok.value.set(Math.round(x / 16) * 16, 0, Math.round(z / 16) * 16); for (const h of [this.ag, this.golgeAg]) { h.matrix.makeTranslation(U.mzKok.value); h.matrixWorld.copy(h.matrix); }
    M4.multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse); FR.setFromProjectionMatrix(M4, kam.coordinateSystem, kam.reversedDepth); const pl = FR.planes, Q = this.ag.A.array, L = [[], [], []], say = [0, 0, 0];
    for (const o of this.obek) { const d = Math.hypot(Math.max(0, o.x0 - x, x - o.x1), Math.max(0, o.y0 - y, y - o.y1), Math.max(0, o.z0 - z, z - o.z1)); if (d > SON || this._disarida(o, pl) || goz.gizli(o.x0, o.y0, o.z0, o.x1, o.y1, o.z1)) continue; const u = Math.hypot(Math.max(x - o.x0, o.x1 - x), Math.max(y - o.y0, o.y1 - y), Math.max(z - o.z0, o.z1 - z)); for (let q = 0; q < 3; q++) if (d < B[q + 1] && u > B[q]) { L[q].push(o, q > 0 && d >= B[q] && u <= B[q + 1]); } }
    // düzey sınırına düşen öbeklerde demetler tek tek elenir; boşa köşe işlenmez
    let k = 0; for (let dz = 0; dz < 3; dz++) { const l = L[dz], a = DEMETTE[dz]; for (let e = 0; e < l.length; e += 2) { const o = l[e]; for (let i = 0; i < o.n && k < YUVA; i += a) { const no = o.no * DEMET + i; if (!l[e + 1] && !this._arada(no, Math.min(a, o.n - i), B[dz], B[dz + 1], dz ? null : pl)) continue; Q[k * 2] = no; Q[k * 2 + 1] = dz; k++; say[dz] += a; } } }
    [this.sayi.yakin, this.sayi.orta, this.sayi.uzak] = say; this._yaz(this.ag, k);
  }
  /** Mezar gölgesi yalnız en keskin (dar) gölge haritasına düşer; orada uzak kutunun bütünü yeter */
  _golge(f) {
    const pl = f.planes; if (!this.golgeAsama || Math.round((pl[0].constant + pl[1].constant) / 10) >= OZEN) return false; const Q = this.golgeAg.A.array; let k = 0; for (const o of this.obek) if (!this._disarida(o, pl)) for (let i = 0; i < o.n && k * 2 < Q.length; i += DEMETTE[GOLGE]) { Q[k * 2] = o.no * DEMET + i; Q[k * 2 + 1] = GOLGE; k++; } this._yaz(this.golgeAg, k); return k > 0;
  }
}
