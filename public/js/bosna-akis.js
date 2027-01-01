// Bosna'daki üç dükkânda siparişin akışı: T, siparişin kaçıncı saniyesi. Çalışan ocağın, makinenin başında hazırlar; garson tepsiyle masaya götürür; masadaki yudum yudum içer ya da ısıra ısıra yer.
// Her tarayıcı aynı T'den aynı sahneyi hesaplar: yalnız siparişin başladığı an paylaşılır. Yerler yapilar/bosna-yer.js'tedir. DOM ve three bilmez.
import { DUKKAN } from './yapilar/bosna-yer.js'; import { LOKMA_SN, YUDUM_SN } from './bosna-durus.js';
const { hypot, max, min } = Math, kir = u => max(0, min(1, u)), yum = u => { u = kir(u); return u * u * (3 - 2 * u); }, HIZ = 1.6, USTA_HIZ = 1.2;   // m/sn
export const AL = 0.55, KOY = 0.5, SERVIS = 1.1;   // sn: tepsiyi alma, masaya bırakma anı, bırakma duruşunun süresi
/** Hazırlanışı: çalışanın durakları [u, v, yön u, yön v, duruş, süre] */
const D = -60.27, DT = -59.57, K = 35.07, KT = 33.17, C = -50.77, IS = {
  durum: { tavuk: [[D, -53.15, -1, 0, 'kes', 4.4], [DT, -53.6, 1, 0, 'harcYay', 4.2], [DT, -55.9, 1, 0, 'hamurAc', 2]], et: [[D, -52.05, -1, 0, 'kes', 4.8], [DT, -53, 1, 0, 'harcYay', 4.2], [DT, -55.9, 1, 0, 'hamurAc', 2]], corba: [[D, -55.45, -1, 0, 'harcYay', 3.4], [DT, -56, 1, 0, 'servis', 1.1]], ayran: [[DT, -54.6, 1, 0, 'harcYay', 1.4], [DT, -56, 1, 0, 'servis', 1.1]] },
  kahve: { turk: [[K, -75.4, 1, 0, 'harcYay', 5.6], [KT, -78.3, -1, 0, 'servis', 1.1]], sutlu: [[KT, -76.6, -1, 0, 'harcYay', 5.6], [KT, -78.3, -1, 0, 'servis', 1.1]], salep: [[K, -76.4, 1, 0, 'harcYay', 4.2], [KT, -78.3, -1, 0, 'servis', 1.1]], waffle: [[K, -77.6, 1, 0, 'kes', 4], [KT, -78.2, -1, 0, 'harcYay', 4.2], [KT, -78.3, -1, 0, 'servis', 1.1]] },
  cay: { cay: [[C, -54, 1, 0, 'harcYay', 2.8], [C, -55.6, 1, 0, 'servis', 1.1]], oralet: [[C, -54, 1, 0, 'harcYay', 2.8], [C, -55.6, 1, 0, 'servis', 1.1]], tost: [[C, -54.95, 1, 0, 'kes', 2], [C, -54.95, 1, 0, 'onde', 3], [C, -55.6, 1, 0, 'servis', 1.1]] }
};
/** Sipariş yokken çalışanın oyalandığı işler; döner */
const BOS = { durum: [[D, -52.05, -1, 0, 'kes', 6], [DT, -51.4, 1, 0, 'harcYay', 5.6], [DT, -50.2, 1, 0, 'onde', 9]], kahve: [[KT, -76.6, -1, 0, 'harcYay', 7], [KT, -73, -1, 0, 'onde', 9], [K, -74, 1, 0, 'harcYay', 5.6]], cay: [[C, -54, 1, 0, 'harcYay', 4.2], [C, -52, 1, 0, 'onde', 10], [C, -53.4, 1, 0, 'harcYay', 2.8]] };
/** Durak listesinin t anı: aralarda yürür (ad null) */
function durakta(l, t, once) {
  let p = once; for (const q of l) { const L = p ? hypot(q[0] - p[0], q[1] - p[1]) : 0, g = L / USTA_HIZ; if (t < g) { const k = t / g, n = k < 0.7 ? [(q[0] - p[0]) / L, (q[1] - p[1]) / L] : [q[2], q[3]]; return { u: p[0] + (q[0] - p[0]) * k, v: p[1] + (q[1] - p[1]) * k, bu: n[0], bv: n[1], ad: null, faz: 0 }; } t -= g; if (t < q[5]) return { u: q[0], v: q[1], bu: q[2], bv: q[3], ad: q[4], faz: t }; t -= q[5]; p = q; }
  return { u: p[0], v: p[1], bu: p[2], bv: p[3], ad: 'onde', faz: t, son: true };
}
const suresi = (l, once) => { let t = 0, p = once; for (const q of l) { t += (p ? hypot(q[0] - p[0], q[1] - p[1]) / USTA_HIZ : 0) + q[5]; p = q; } return t; };
const evi = ad => BOS[ad][ad === 'kahve' ? 1 : 2];
/** Hazırlanma süresi (sn) */
export const hazir = (ad, tur) => suresi(IS[ad][tur], evi(ad));
export const ustaAni = (ad, tur, T) => durakta(IS[ad][tur], T, evi(ad));
export function bostaAni(ad, t) { const l = BOS[ad], S = suresi(l, l.at(-1)); return durakta(l, (t % S + S) % S, l.at(-1)); }
export const asamaAdi = (ad, tur, m, T) => T < hazir(ad, tur) ? { durum: 'Usta hazırlıyor', kahve: 'Hazırlanıyor', cay: 'Hazırlanıyor' }[ad] : m === null ? 'Hazır, bir masaya otur' : 'Garson getiriyor';

/** Garsonun masaya yolu: { l: noktalar, s: durduğu yer ve yön, L: uzunluk } */
export function garsonYol(i, m) {
  const d = DUKKAN[i], q = d.masa[m], a = [d.ver.u, d.ver.v], S = (d.yol_ ||= []); if (S[m]) return S[m]; let l, s; const kose = (su, sv) => ({ u: q.u + 0.64 * su, v: q.v + 0.64 * sv, bu: -su * Math.SQRT1_2, bv: -sv * Math.SQRT1_2 });
  if (d.ad === 'durum') { s = { u: q.u - 1.04, v: q.v, bu: 1, bv: 0 }; const x = -57.1; l = q.u < -54 ? [a, [x, a[1]], [x, q.v], [s.u, s.v]] : [a, [x, a[1]], [x, -50.75], [-53.75, -50.75], [-53.75, q.v], [s.u, s.v]]; }
  else if (d.ad === 'cay') { if (q.yon === 'k') { s = kose(1, 1); l = [a, [-48.6, -55.4], [s.u, s.v]]; } else { s = { u: q.u - 0.8, v: q.v, bu: 1, bv: 0 }; l = [a, [-48.6, a[1]], [-48.6, q.v], [s.u, s.v]]; } }
  else if (m < d.teras) { const o = q.v < -75 ? 1 : -1; s = kose(1, o); const x = q.u > 27 ? 30.65 : 27.5; l = [a, [x, a[1] + (x < 30 ? 1 : 0)], [x, s.v], [s.u, s.v]]; }
  else { const o = q.v < -75 ? 1 : -1, ic = q.u > 21; s = kose(ic ? 1 : -1, o); const x = ic ? 23.55 : 17.95; l = [a, [28.4, -75.4], [24.6, -74.5], [x, -74.5], [x, s.v], [s.u, s.v]]; }
  let L = 0; for (let k = 1; k < l.length; k++) L += hypot(l[k][0] - l[k - 1][0], l[k][1] - l[k - 1][1]); return S[m] = { l, s, L };
}
const yolda = (Y, s) => { const { l } = Y; for (let k = 1; k < l.length; k++) { const [a, b] = [l[k - 1], l[k]], e = hypot(b[0] - a[0], b[1] - a[1]); if (s <= e || k === l.length - 1) { const f = e ? min(1, s / e) : 1; return { u: a[0] + (b[0] - a[0]) * f, v: a[1] + (b[1] - a[1]) * f, bu: e ? (b[0] - a[0]) / e : Y.s.bu, bv: e ? (b[1] - a[1]) / e : Y.s.bv }; } s -= e; } };
/** Tepsinin masaya konduğu an (siparişin saniyesi) */
export const varis = (i, tur, m) => hazir(DUKKAN[i].ad, tur) + AL + garsonYol(i, m).L / HIZ + KOY;
/** Garson: t, hazır olduktan sonra geçen süre → { u, v, bu, bv, ad, faz, elde } ; işi bitince bitti */
export function garsonAni(i, m, t) {
  const d = DUKKAN[i], Y = garsonYol(i, m), g = Y.L / HIZ; if (t < AL) return { ...d.ver, ad: 'servis', faz: t, elde: t > 0.3 }; t -= AL; if (t < g) return { ...yolda(Y, t * HIZ), ad: 'tasiYuru', faz: t * HIZ / 1.24 + 0.001, elde: true }; t -= g; if (t < SERVIS) return { ...Y.s, ad: 'servis', faz: t, elde: t < KOY }; t -= SERVIS;
  if (t < g) { const q = yolda(Y, Y.L - t * HIZ); return { ...q, bu: -q.bu, bv: -q.bv, ad: null, faz: 0, elde: false }; } return { ...garsonBos(i), bitti: true };
}
export const garsonBos = i => { const d = DUKKAN[i], y = { durum: [-57.6, -57.7, 0.8, 0.6], kahve: [31.2, -80.7, -0.75, 0.66], cay: [-49.15, -53.6, 1, 0] }[d.ad]; return { u: y[0], v: y[1], bu: y[2], bv: y[3], ad: 'onde', faz: 0, elde: false }; };
/** Masadaki: s, siparişin saniyesi. kalan: tabakta ya da bardakta kalan pay (0–1); kac: kaçıncı yudum, adet: toplam */
const YE = { icecek: ['yudum', YUDUM_SN, 7], el: ['lokma', LOKMA_SN, 9], kasik: ['yeDilim', 1.7, 12], catal: ['yeDilim', 1.7, 10] };
export function yemeAni(i, tur, cesit, m, T) { const [ad, S, n] = YE[cesit], s = T - varis(i, tur, m) - 0.9; if (s < 0) return { bekle: true, kalan: 1, kac: 0, adet: n }; const k = Math.floor(s / S); if (k >= n) return { bitti: true, kalan: 0, kac: n, adet: n }; return { ad, faz: s % S + 0.001, kac: k, adet: n, kalan: 1 - (k + kir((s % S) / S * 1.6 - 0.4)) / n }; }
