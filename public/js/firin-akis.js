// Siparişin akışı: T, siparişin kaçıncı saniyesi. Usta hamuru açar, harcı yayar, kürekle fırına verir, çıkarır, dilimler; garson tahtayla masaya götürür; masadaki dilim dilim yer.
// Her tarayıcı aynı T'den aynı sahneyi hesaplar: yalnız siparişin başladığı an paylaşılır. DOM ve three bilmez.
import { DILIM, DILIM_SN, DOLU, DUZEN, PISME, SIPARIS, servisYeri, yolBul } from './firin-kural.js'; import { ADIM_YOL, KUREK_SN, SERVIS_SN, kurekYol } from './firin-durus.js';
const { abs, hypot, max, min } = Math, kir = u => max(0, min(1, u)), yum = u => { u = kir(u); return u * u * (3 - 2 * u); }, HIZ = 1.8;   // m/sn: garsonun yürüyüşü
const A = SIPARIS, HARC = A.hamur, SUR = HARC + A.harc, PIS = SUR + A.sur, CIK = PIS + A.pisir, KOY = CIK + A.cikar, KES = KOY + 0.8, KESB = KOY + 1.8;
/** Ustanın durakları (yerel): tezgâh, fırının önünde kürek geride ve ileride, dilimleme */
export const ustaYer = L => L.uy_ ||= (() => { const d = DUZEN[L.duzen], y = L.ayna * 0.18; return { tez: { u: d.usta.u, v: d.hamur.v1 + 0.25, bu: 0, bv: -1 }, geri: { u: d.agiz.u + y, v: d.agiz.v - 1.72, bu: 0, bv: 1 }, ileri: { u: d.agiz.u + y, v: d.agiz.v - 0.75, bu: 0, bv: 1 }, kes: d.kes, hamurU: d.usta.u + L.ayna * 0.2, hamurV: d.hamur.v1 - 0.2 }; })();
const git = (a, b, k) => { const u = a.u + (b.u - a.u) * k, v = a.v + (b.v - a.v) * k, h = hypot(b.u - a.u, b.v - a.v) || 1, d = k < 0.12 ? k / 0.12 : k > 0.85 ? (1 - k) / 0.15 : 1, y = [(b.u - a.u) / h, (b.v - a.v) / h], s = k < 0.5 ? a : b, x = s.bu + (y[0] - s.bu) * yum(d), z = s.bv + (y[1] - s.bv) * yum(d); return { u, v, bu: x, bv: z, yol: h * k }; };
/** Ustanın o anı → { u, v, bu, bv, ad, faz, hamur (0–1 açılış), harc (0–1), yer: ekmeğin yeri, pismis, kurek (0–1 ya da -1) } */
export function ustaAni(L, T) {
  const Y = ustaYer(L), o = { ...Y.tez, ad: 'hamurAc', faz: T, hamur: 0, harc: 0, yer: 'tezgah', pismis: false, kurek: 0 }; if (T < HARC) { o.hamur = yum(T / HARC); return o; } o.hamur = o.harc = 1; if (T < SUR) { const t = T - HARC; o.ad = 'harcYay'; o.faz = t; o.harc = kir(t / (A.harc - 0.35)); return o; }
  if (T < PIS) { const t = T - SUR; if (t < 0.8) { Object.assign(o, git(Y.tez, Y.geri, yum(t / 0.8)), { ad: 'tasiYuru', yer: 'el' }); o.faz = o.yol / ADIM_YOL; return o; } const f = min(KUREK_SN - 0.01, max(0, t - 0.8)), k = kurekYol(f); return Object.assign(o, git(Y.geri, Y.ileri, k), { bu: 0, bv: 1, ad: 'kurek', faz: f, kurek: k, yer: f < 0.68 ? 'kurek' : 'firin' }); }
  if (T < CIK) return Object.assign(o, Y.geri, { ad: 'kurek', faz: 0, yer: 'firin', pismis: T > CIK - 0.7 }); o.pismis = true;
  if (T < KOY) { const t = T - CIK; if (t < 1.25) { const f = min(KUREK_SN - 0.01, t / 1.25 * KUREK_SN), k = kurekYol(f); return Object.assign(o, git(Y.geri, Y.ileri, k), { bu: 0, bv: 1, ad: 'kurek', faz: f, kurek: k, yer: f < 0.68 ? 'firin' : 'kurek' }); } }
  if (T < KES) { const s = CIK + 1.25; Object.assign(o, git(Y.geri, Y.kes, yum((T - s) / (KES - s))), { ad: 'tasiYuru', yer: 'el' }); o.faz = o.yol / ADIM_YOL; return o; } return Object.assign(o, Y.kes, T < KESB ? { ad: 'kes', faz: T - KES } : { ad: 'onde', faz: 0 }, { yer: 'tahta' });
}
/** Boştaki usta başka masalara pişirir: aynı akış, sonunda kısa bir ara */
export const BOSTA = PISME + 5; export const bostaAni = (L, t) => { const u = t % BOSTA; if (u < PISME) return ustaAni(L, u); const Y = ustaYer(L), k = kir((u - PISME) / 1.6); return { ...git(Y.kes, Y.tez, yum(k)), ad: k < 1 ? null : 'bekle', faz: 0, hamur: 0, harc: 0, yer: 'yok', pismis: true, kurek: 0 }; };

/** Oyuncu fırında çalışırken boştaki usta tezgâhtan ayrılmaz, hamur açmayı sürdürür: sıradaki t */
export const tezgahta = t => { const u = t % BOSTA; return u > HARC - 0.05 && u < SUR ? t - u + 0.05 : t; };
/** Ayaktaki kişi çalışanın içine girmişse kenara itilir: yer değişimi (m) ya da null */
export function itme(y, P, dt, R = 0.52) { let x = y.x - P.x, z = y.z - P.z, u = hypot(x, z); if (u >= R) return null; if (u < 0.02) { x = Math.cos(P.bas); z = Math.sin(P.bas); u = 1; } const k = min(R - hypot(y.x - P.x, y.z - P.z), dt * 2.2) / u; return { x: x * k, z: z * k }; }
/** Garsonun yolu: alınan yerden masaya; { L (m), n: [[u, v, yol]…] } */
export function garsonYol(L, m) { const d = DUZEN[L.duzen], K = L.gy_ ||= {}; if (K[m]) return K[m]; const s = servisYeri(d, d.masa[m]), l = yolBul(d, [d.al.u, d.al.v], [s.u, s.v]) || [[d.al.u, d.al.v], [s.u, s.v]]; l[0] = [d.al.u, d.al.v]; l[l.length - 1] = [s.u, s.v]; let t = 0; const n = l.map((p, i) => { if (i) t += hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]); return [p[0], p[1], t]; }); return K[m] = { L: t, n, s }; }
const AL = 0.75, KOYUS = SERVIS_SN * 0.5;
/** Tahtanın masaya konduğu an */
export const varis = (L, m) => PISME + AL + garsonYol(L, m).L / HIZ + KOYUS;
export const YEME = DILIM * DILIM_SN, bitis = (L, m) => varis(L, m) + 0.4 + YEME;
const yolda = (Y, s) => { s = max(0, min(Y.L, s)); let i = 1; while (i < Y.n.length - 1 && Y.n[i][2] < s) i++; const a = Y.n[i - 1], b = Y.n[i], h = b[2] - a[2] || 1, k = (s - a[2]) / h; return { u: a[0] + (b[0] - a[0]) * k, v: a[1] + (b[1] - a[1]) * k, bu: (b[0] - a[0]) / h, bv: (b[1] - a[1]) / h }; };
/** Yürüyen kişi yolunda duranın yanından geçer: q'ya eklenecek yana kayma (u, v). p: duranın yeri, yan: son seçilen taraf */
export function kacis(q, p, yan = 1, R = 0.62) { const h = hypot(q.bu, q.bv) || 1, bu = q.bu / h, bv = q.bv / h, du = q.u - p.u, dv = q.v - p.v, a = du * bu + dv * bv, l = -du * bv + dv * bu; if (abs(a) >= R || abs(l) >= R) return null; const y = abs(l) > 0.05 ? Math.sign(l) : yan, k = max(0, Math.sqrt(R * R - a * a) - y * l) * y; return { u: -bv * k, v: bu * k, yan: y }; }
/** Garsonun o anı; t: PISME'den beri geçen süre. elde: tahta elinde mi; bitti: yerine döndü */
export function garsonAni(L, m, t) {
  const d = DUZEN[L.duzen], Y = garsonYol(L, m), al = { u: d.al.u, v: d.al.v, bu: d.al.bu, bv: d.al.bv }, g = Y.L / HIZ; if (t < 0) return { ...al, ad: 'onde', faz: 0, elde: false }; if (t < AL) return { ...al, ad: 'servis', faz: min(SERVIS_SN - 0.01, t / AL * SERVIS_SN), elde: t > AL * 0.45 }; t -= AL; if (t < g) { const q = yolda(Y, t * HIZ); return { ...q, ad: 'tasiYuru', faz: t * HIZ / ADIM_YOL, elde: true }; } t -= g;
  const s = { u: Y.s.u, v: Y.s.v, bu: Y.s.bu, bv: Y.s.bv }; if (t < SERVIS_SN) return { ...s, ad: 'servis', faz: t, elde: t < KOYUS }; t -= SERVIS_SN + 0.3; if (t < 0) return { ...s, ad: 'onde', faz: 0, elde: false }; if (t < g) { const q = yolda(Y, Y.L - t * HIZ); return { ...q, bu: -q.bu, bv: -q.bv, ad: null, faz: 0, elde: false }; } return { ...al, ad: 'onde', faz: 0, elde: false, bitti: true };
}
/** Yeme: { yenen: biten dilim sayısı (0–8), faz, bitti } */
export const yemeAni = (L, m, T) => { const t = T - varis(L, m) - 0.4; return t < 0 ? { yenen: 0, faz: 0, bekle: true, bitti: false } : { yenen: min(DILIM, Math.floor((t + DILIM_SN - 0.4) / DILIM_SN)), faz: t, bekle: false, bitti: t >= YEME }; };

/** Siparişi olmayan garson: arada bir dolu masalara uğrar */
export function garsonBos(L, t) { const D = DOLU[L.duzen], S = 26, n = Math.floor(t / S), m = D[n % D.length][0], Y = garsonYol(L, m), g = Y.L / HIZ, d = DUZEN[L.duzen], al = { u: d.al.u + (d.al.bv ? 0.95 : -0.5 * d.al.bu), v: d.al.v + (d.al.bv ? -0.1 : 0), bu: d.al.bu, bv: d.al.bv }; /* tahtanın alındığı yer boş kalır: orada çalışan oyuncu durur */ t = t % S - 6; if (t < 0) return { ...al, ad: 'onde', faz: 0, elde: false }; if (t < g) return { ...yolda(Y, t * HIZ), ad: null, faz: 0, elde: false }; t -= g; if (t < 4) return { u: Y.s.u, v: Y.s.v, bu: Y.s.bu, bv: Y.s.bv, ad: 'konus', faz: 0, elde: false }; t -= 4; if (t < g) { const q = yolda(Y, Y.L - t * HIZ); return { ...q, bu: -q.bu, bv: -q.bv, ad: null, faz: 0, elde: false }; } return { ...al, ad: 'onde', faz: 0, elde: false }; }
/** Siparişin o anda ne durumda olduğu */
export const asamaAdi = (L, m, T) => T < HARC ? 'Usta hamuru açıyor' : T < SUR ? 'Usta harcı yayıyor' : T < PIS ? 'Etliekmek fırına veriliyor' : T < CIK ? 'Fırında pişiyor' : T < KES ? 'Fırından çıktı' : T < PISME ? 'Usta dilimliyor' : m === null ? 'Hazır, bir masaya otur' : 'Garson getiriyor';
