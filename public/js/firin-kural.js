// Etliekmek lokantalarının yeri ve iç düzeni: yedi lokanta, üç düzen, üç görünüş. Dış yapıyı yapilar/firin-*.js, içini firin-ic.js çizer, akışı firin-oyun.js yürütür. Hem sunucu hem tarayıcı kullanır; DOM ve three bilmez.
// Yerel eksen: (0, 0) ön duvarın iç yüzünün ortası; u içeri bakınca sağa, v içeriye doğru (m). ayna: -1 ise düzen sağdan sola çevrilir.
// YERLER GERÇEK (OpenStreetMap taban çizimi ve Google Sokak Görünümü, 2025-2026): altı dükkân olan, caddeye bakan binalar. Bosna'daki bina ve Hacıveyiszade'deki köşe gerçekte de lokantadır, Karatay'daki fırındır. İÇ DÜZEN TAHMİNDİR: Konya'daki etliekmekçilerin ortak düzeninden kurulmuştur.
const { abs, atan2, cos, floor, hypot, max, min, sin, PI } = Math, D2R = PI / 180;
export const DUVAR = 0.28, TAVAN = 3.4, KAT = 0.34;   // m: ön duvarın kalınlığı, iç yükseklik, tabanın kapı önündeki araziden yüksekliği
export const MASA_BOY = 1.3, MASA_EN = 0.76, SANDALYE = 0.8;   // sandalye: masanın ortasından uzaklık

/** x, z: ön cephenin lokantaya düşen parçasının ortası (duvarın dış yüzü); a: cephenin baktığı yön (derece, kuzeyden saat yönünde); camY: vitrin camının altı ve üstü (döşemeden, m) */
export const LOKANTA = [
  { ad: 'Mevlana', x: 417.95, z: 201.3, a: 84.7, duzen: 'genis', ayna: 1, stil: 'cini', camY: [0.42, 2.7], vurgu: '#7a1f1c' },
  { ad: 'Kapu', x: 113.25, z: 301.7, a: 200.6, duzen: 'genis', ayna: -1, stil: 'esnaf', camY: [0.5, 2.6], vurgu: '#1f5e4a' },
  { ad: 'Alaeddin', x: -323.8, z: -73.8, a: 182.9, duzen: 'uzun', ayna: 1, stil: 'tugla', camY: [0.3, 2.85], vurgu: '#a8641e' },
  { ad: 'Karatay', x: 516.6, z: 572.48, a: 219.7, duzen: 'uzun', ayna: -1, stil: 'cini', camY: [0.36, 2.85], vurgu: '#b9861f' },
  { ad: 'Hacıveyiszade', x: -796.85, z: -545.85, a: 179.6, duzen: 'salon', ayna: 1, stil: 'cini', camY: [0.36, 2.85], vurgu: '#20506e' },
  { ad: 'Kültür Merkezi', x: 1451.98, z: 32.4, a: 270.9, duzen: 'salon', ayna: -1, stil: 'esnaf', camY: [0.36, 2.85], vurgu: '#8c2f24' },
  { ad: 'Bosna', x: 2200.45, z: -15269.95, a: 356.7, duzen: 'salon', ayna: 1, stil: 'tugla', camY: [0.3, 2.85], vurgu: '#b4481a' }
];

/** yon 'u': masanın uzun kenarı u boyunca, sandalyeler v yönünde; 'v': tersi */
const M = (u, v, yon = 'u') => ({ u, v, yon });
/** Düzenler. kutu: yürünmeyen yerler [u0, u1, v0, v1, yükseklik]; bolme: ahşap kafes [u0, v0, u1, v1]; hamur: açma tezgâhı; agiz: fırının ağzı (caddeye bakar); usta, kasiyer, musteri, al (garsonun tahtayı aldığı yer): durulan yerler; pay: servis tahtasının tezgâhtaki yeri */
export const DUZEN = {
  // çarşı dükkânı: önü geniş, içi sığ; usta vitrinin ardında çalışır
  genis: {
    W: 15, D: 8.4, kapi: { u: -0.9, en: 1.7 }, cam: [[-7.2, -2.05], [0.25, 7.2]], hamur: { u0: 3.1, u1: 6.7, v0: 0.4, v1: 1.24 }, sayac: { u0: 2.2, u1: 2.78, v0: 0.4, v1: 2.1 }, usta: { u: 4.7, v: 1.68 }, agiz: { u: 5, v: 3.6, en: 1.1 }, firin: { u0: 3.6, u1: 6.4, v0: 3.6, v1: 6.05 }, raf: { u0: 3.95, u1: 6.05, v0: 3.2, v1: 3.6 },
    odun: { u0: 6.5, u1: 7.4, v0: 3.9, v1: 5.6, on: [6.5, 2.9] }, kasa: { u: 2.49, v: 1.75, yon: -1 }, kasiyer: { u: 3.2, v: 2.0, bu: -1, bv: 0 }, musteri: { u: 1.5, v: 1.75 }, pay: { u: 2.49, v: 0.95 }, al: { u: 1.72, v: 0.95, bu: 1, bv: 0 }, depo: { u0: 5.3, u1: 7.3, v0: 7.35, v1: 8.3, on: [6.3, 6.85] }, lavabo: { u0: 2.5, u1: 4.5, v: 8.4 }, wc: { u: 1.75 },
    kes: { u: 3.02, v: 1.42, bu: -1, bv: 0 }, masa: [M(-6.5, 7.6, 'v'), M(-4.35, 7.6, 'v'), M(-2.2, 7.6, 'v'), M(-0.05, 7.6, 'v'), M(-6.5, 0.82, 'v'), M(-4.35, 0.82, 'v'), M(-5.45, 4.2), M(-2.75, 4.2), M(0, 4.2)], bolme: [[-3.28, 6.95, -3.28, 8.4], [-3.28, 0.05, -3.28, 1.5]], aile: { u: -5.4, v: 5.75 }, ek: []
  },
  // dar ve uzun dükkân: usta ve fırın girişte, masalar arkada
  uzun: {
    W: 7.2, D: 14.6, kapi: { u: -2.3, en: 1.6 }, cam: [[-1.2, 3.4]], hamur: { u0: 0.72, u1: 3.4, v0: 0.4, v1: 1.22 }, sayac: { u0: -0.12, u1: 0.42, v0: 0.4, v1: 2.1 }, usta: { u: 2.0, v: 1.66 }, agiz: { u: 2.2, v: 3.7, en: 1.05 }, firin: { u0: 1.0, u1: 3.6, v0: 3.7, v1: 6.1 }, raf: { u0: 1.25, u1: 3.15, v0: 3.3, v1: 3.7 },
    odun: { u0: 0.3, u1: 0.98, v0: 4.3, v1: 6.0, on: [-0.15, 4.0] }, kasa: { u: 0.15, v: 1.75, yon: -1 }, kasiyer: { u: 0.86, v: 2.0, bu: -1, bv: 0 }, musteri: { u: -0.85, v: 1.75 }, pay: { u: 0.15, v: 0.95 }, al: { u: -0.62, v: 0.95, bu: 1, bv: 0 }, depo: { u0: 1.6, u1: 3.5, v0: 13.55, v1: 14.5, on: [2.4, 13.05] }, lavabo: { u0: -3.4, u1: -1.6, v: 14.6 }, wc: { u: 0.1 },
    kes: { u: 0.64, v: 1.4, bu: -1, bv: 0 }, masa: [M(-2.9, 3.5), M(-2.9, 5.65), M(-2.9, 7.8), M(-2.9, 10.3), M(-2.9, 12.45), M(2.75, 7.6), M(2.75, 10.2)], bolme: [[-3.6, 9.05, -2.25, 9.05], [1.95, 8.9, 3.6, 8.9]], aile: { u: -0.65, v: 9.05 }, ek: []
  },
  // salon: açık mutfak ve fırın karşıda, dip duvarda
  salon: {
    W: 11, D: 14, kapi: { u: -1.4, en: 1.8 }, cam: [[-5.2, -2.6], [-0.2, 5.2]], hamur: { u0: -2.9, u1: 0.95, v0: 9.35, v1: 10.15 }, sayac: { u0: 1.0, u1: 2.2, v0: 9.35, v1: 10.05 }, usta: { u: -1.5, v: 10.6 }, agiz: { u: -0.8, v: 12.1, en: 1.2 }, firin: { u0: -2.5, u1: 0.9, v0: 12.1, v1: 14 }, raf: { u0: -2.1, u1: 0.5, v0: 11.7, v1: 12.1 },
    odun: { u0: 1.1, u1: 2.7, v0: 13.1, v1: 13.95, on: [1.9, 12.6] }, kasa: { u: 3.1, v: 1.6, yon: 1 }, kasiyer: { u: 3.1, v: 0.85, bu: 0, bv: 1 }, musteri: { u: 3.1, v: 2.55 }, pay: { u: 1.6, v: 9.68 }, al: { u: 1.6, v: 8.9, bu: 0, bv: 1 }, depo: { u0: 3.5, u1: 5.4, v0: 12.9, v1: 13.9, on: [4.4, 12.4] }, lavabo: { u0: -5.4, u1: -3.6, v: 14 }, wc: { v: 11.2 },
    kes: { u: 1.6, v: 10.33, bu: 0, bv: -1 }, masa: [M(-4.8, 1.55), M(-4.8, 3.7), M(-4.8, 5.85), M(-4.8, 8.0), M(-1.9, 4.6), M(-1.9, 7.0), M(1.25, 4.6), M(1.25, 7.0), M(4.8, 4.2), M(4.8, 6.35), M(4.8, 8.5)], bolme: [[-5.5, 4.78, -4.15, 4.78], [-5.5, 6.93, -4.15, 6.93], [-3.1, 9.35, -3.1, 14]], aile: { u: -4.8, v: 4.78 } , ek: [[-3.2, -3.0, 9.35, 14, 3.4]]
  }
};
for (const d of Object.values(DUZEN)) {
  const h = d.hamur, s = d.sayac, r = d.raf, f = d.firin, o = d.odun, p = d.depo; d.kutu = [[h.u0, h.u1, h.v0, h.v1, 0.95], [s.u0, s.u1, s.v0, s.v1, 1.1], [f.u0, f.u1, f.v0, f.v1, TAVAN], [r.u0, r.u1, r.v0, r.v1, 1], [o.u0, o.u1, o.v0, o.v1, 1.3], [p.u0, p.u1, p.v0, p.v1, 0.8], [d.lavabo.u0, d.lavabo.u1, d.lavabo.v - 0.5, d.lavabo.v, 0.9], ...d.ek];
  if (d.kasa.yon > 0) d.kutu.push([d.kasa.u - 0.75, d.kasa.u + 0.75, d.kasa.v - 0.3, d.kasa.v + 0.3, 1.1]); for (const [a, b, c, e] of d.bolme) if (!d.ek.some(q => a >= q[0] && a <= q[1] && b >= q[2])) d.kutu.push([min(a, c) - 0.04, max(a, c) + 0.04, min(b, e), max(b, e) + 0.04, 1.5]);
}
/** Dolu masalar: [masa, [sandalyeler]]. Bütün oyuncularda aynıdır; fırında yardım eden siparişi bunlara götürür */
export const DOLU = { genis: [[1, [0, 2]], [4, [1]], [7, [0, 3]]], uzun: [[1, [0, 2]], [5, [2, 3]], [4, [3]]], salon: [[1, [0, 2]], [6, [1, 3]], [9, [0]]] };
/** Masanın kapladığı yer [u0, u1, v0, v1, h] */
export const masaKutu = m => { const a = (m.yon === 'u' ? MASA_BOY : MASA_EN) / 2, b = (m.yon === 'u' ? MASA_EN : MASA_BOY) / 2; return [m.u - a, m.u + a, m.v - b, m.v + b, 0.76]; };
/** k: 0-3. Sandalyenin yeri ve oturanın baktığı yön (birim) */
export const sandalyeYer = (m, k) => { const y = k < 2 ? 1 : -1, s = k % 2 ? 0.33 : -0.33; return m.yon === 'u' ? { u: m.u + s, v: m.v + y * SANDALYE, bu: 0, bv: -y } : { u: m.u + y * SANDALYE, v: m.v + s, bu: -y, bv: 0 }; };

// ---------------------------------------------------------------- yerel ↔ dünya
/** Lokantanın çerçevesi: ox, oz iç yüzün ortası; s: sağ, d: içeri yönü */
export const cerceve = L => L.c_ ||= (() => { const a = L.a * D2R, d = [-sin(a), cos(a)], s = [-cos(a), -sin(a)]; return { s, d, ox: L.x + d[0] * DUVAR, oz: L.z + d[1] * DUVAR }; })();
export const dunya = (L, u, v) => { const c = cerceve(L), U = u * L.ayna; return { x: c.ox + c.s[0] * U + c.d[0] * v, z: c.oz + c.s[1] * U + c.d[1] * v }; };
export const yerel = (L, x, z) => { const c = cerceve(L), X = x - c.ox, Z = z - c.oz; return { u: (X * c.s[0] + Z * c.s[1]) * L.ayna, v: X * c.d[0] + Z * c.d[1] }; };
/** Yerel yönün dünyadaki karşılığı (kuzeyden saat yönünde, radyan) */
export const yonu = (L, bu, bv) => { const c = cerceve(L), U = bu * L.ayna, x = c.s[0] * U + c.d[0] * bv, z = c.s[1] * U + c.d[1] * bv; return atan2(x, -z); };
/** Durulan yer: { u, v, bu, bv } → { x, z, bas } */
export const durak = (L, q) => ({ ...dunya(L, q.u, q.v), bas: yonu(L, q.bu || 0, q.bv ?? 1) });
/** Nokta lokantanın içinde mi (pay: dışarı taşma) */
export const icinde = (L, x, z, pay = 0) => { const d = DUZEN[L.duzen], q = yerel(L, x, z); return abs(q.u) < d.W / 2 + pay && q.v > -DUVAR - pay && q.v < d.D + pay; };
/** En yakın lokanta: { L, i, u } */
export const enYakin = (x, z) => { let en = null, u = 1e9; LOKANTA.forEach((L, i) => { const t = hypot(L.x - x, L.z - z); if (t < u) { u = t; en = i; } }); return { i: en, L: LOKANTA[en], u }; };

// ---------------------------------------------------------------- içeride yol: garson ve denemeler
const G = 0.2;
/** Yürünen yerlerin ızgarası: duvar, tezgâh, masa ve sandalyelerden r kadar uzak */
function izgara(d, r = 0.27) {
  if (d.iz_) return d.iz_; const nx = Math.ceil(d.W / G), nz = Math.ceil(d.D / G), a = new Uint8Array(nx * nz), K = [...d.kutu, ...d.masa.map(masaKutu), ...d.masa.flatMap(m => [0, 1, 2, 3].map(k => { const s = sandalyeYer(m, k); return [s.u - 0.2, s.u + 0.2, s.v - 0.2, s.v + 0.2]; }))];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const u = -d.W / 2 + (i + 0.5) * G, v = (j + 0.5) * G; if (abs(u) > d.W / 2 - r || v < r || v > d.D - r || K.some(k => u > k[0] - r && u < k[1] + r && v > k[2] - r && v < k[3] + r)) a[j * nx + i] = 1; } return d.iz_ = { nx, nz, a, K, r };
}
/** Yerel iki nokta arası en kısa yol: [[u, v], …]; yol yoksa null. Uçlar dolu göze düşerse en yakın boş gözden başlanır */
export function yolBul(d, A, B) {
  const { nx, nz, a } = izgara(d), goz = (u, v) => { let en = -1, t = 1e9; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) if (!a[j * nx + i]) { const q = hypot(-d.W / 2 + (i + 0.5) * G - u, (j + 0.5) * G - v); if (q < t) { t = q; en = j * nx + i; } } return en; }, s = goz(...A), h = goz(...B), yer = k => [-d.W / 2 + (k % nx + 0.5) * G, (floor(k / nx) + 0.5) * G];
  const M = new Float64Array(nx * nz).fill(1e9), O = new Int32Array(nx * nz).fill(-1), S = [[0, s]]; M[s] = 0; while (S.length) { S.sort((p, q) => q[0] - p[0]); const [m, k] = S.pop(); if (k === h) break; if (m > M[k]) continue; const i = k % nx, j = floor(k / nx); for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { const x = i + p, z = j + q; if (!p && !q || x < 0 || z < 0 || x >= nx || z >= nz || a[z * nx + x] || p && q && (a[j * nx + x] || a[z * nx + i])) continue; const n = z * nx + x, y = m + hypot(p, q); if (y < M[n] - 1e-6) { M[n] = y; O[n] = k; S.push([y, n]); } } }
  if (O[h] < 0 && h !== s) return null; const l = []; for (let k = h; k >= 0; k = O[k]) l.push(yer(k)); l.reverse(); const acik = (p, q) => { const n = Math.ceil(hypot(q[0] - p[0], q[1] - p[1]) / 0.08); for (let i = 0; i <= n; i++) { const u = p[0] + (q[0] - p[0]) * i / n, v = p[1] + (q[1] - p[1]) * i / n; if (a[min(nz - 1, max(0, floor(v / G))) * nx + min(nx - 1, max(0, floor((u + d.W / 2) / G)))]) return false; } return true; };
  const y = [l[0]]; for (let i = 0; i < l.length - 1;) { let j = l.length - 1; while (j > i + 1 && !acik(l[i], l[j])) j--; y.push(l[j]); i = j; } return y;
}
/** Garsonun masaya yaklaştığı yer: masanın koridora bakan kısa kenarı */
export const servisYeri = (d, m) => m.s_ ||= (() => { const t = MASA_BOY / 2 + 0.42, L = m.yon === 'u' ? [[m.u - t, m.v, 1, 0], [m.u + t, m.v, -1, 0]] : [[m.u, m.v - t, 0, 1], [m.u, m.v + t, 0, -1]], { K, r } = izgara(d), bos = q => abs(q[0]) < d.W / 2 - r && q[1] > r && q[1] < d.D - r && !K.some(k => q[0] > k[0] - 0.2 && q[0] < k[1] + 0.2 && q[1] > k[2] - 0.2 && q[1] < k[3] + 0.2), y = L.find(bos) || (() => { const h = MASA_EN / 2 + 0.75; const S = m.yon === 'u' ? [[m.u, m.v - h, 0, 1], [m.u, m.v + h, 0, -1]] : [[m.u - h, m.v, 1, 0], [m.u + h, m.v, -1, 0]]; return S[0]; })(); return { u: y[0], v: y[1], bu: y[2], bv: y[3] }; })();

// ---------------------------------------------------------------- sipariş ve iş
/** Siparişin süresi (sn): usta açar, harcı sürer, fırına verir, çıkarır; garson getirir. Garsonun yolu uzunluğa göre ayrıca eklenir */
export const SIPARIS = { hamur: 2.6, harc: 2.5, sur: 2.2, pisir: 1.9, cikar: 2, koy: 2 };
export const PISME = Object.values(SIPARIS).reduce((a, b) => a + b, 0);
export const DILIM = 8, DILIM_SN = 1.7;   // tahtadaki dilim sayısı, bir dilimin yenme süresi
export const IS_YAKIN = 4.5;   // m: fırın işinde her adım kendi yerinde yapılır
/** "Fırında yardım" işinin adımları; sec(n): 0…n-1 arası rastgele sayı. Dünya konumlarıyla döner */
export function isAdimlari(i, sec) {
  const L = LOKANTA[i], d = DUZEN[L.duzen], n = q => { const y = dunya(L, q[0], q[1]); return { x: Math.round(y.x * 100) / 100, z: Math.round(y.z * 100) / 100 }; }, bos = DOLU[L.duzen].map(q => q[0]), m1 = bos.splice(sec(bos.length), 1)[0], m2 = bos.splice(sec(bos.length), 1)[0], masa = k => { const s = servisYeri(d, d.masa[k]); return { tur: 'siparis', masa: k, ...n([s.u, s.v]) }; };
  const un = { tur: 'un', ...n(d.depo.on) }, birak = { tur: 'unBirak', ...n([d.usta.u + 0.95, d.usta.v + 0.12]) }, al = { tur: 'odunAl', ...n(d.odun.on) }, at = { tur: 'odun', ...n([d.agiz.u, d.agiz.v - 0.95]) }, tahta = { tur: 'tahta', ...n([d.al.u, d.al.v]) }; return [un, birak, al, at, tahta, masa(m1), { ...tahta }, masa(m2)];
}
