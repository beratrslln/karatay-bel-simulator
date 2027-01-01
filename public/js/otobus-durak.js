// Otobüs durakları ve seferleri: hangi durakta hangi hatlar durur, otobüs kaç saniyeye gelir, hat baştan sona nasıl sürülür. Sahne ve DOM bilmez.
// ÖLÇÜLÜ: durakların adı ve yeri belediyenin GTFS verisidir (araclar/otobus-hazirla.mjs); her üç duraktan biri alınır. TAHMİN: otobüslerin o anki yeri (otobus.js konum).
import { Rota } from './yol-bul.js';
const { hypot, atan2, round, max, min, floor } = Math, mod = (a, b) => ((a % b) + b) % b;
export const KALDIRIM = 1.1;   // bekleyenin yol kenarından içeride durduğu yer (m)

/** Bütün duraklar: [{ ad, x, z (otobüsün durduğu yer), dx, dz (gidiş yönü), kx, kz (kaldırımda beklenen yer), b (yön, rad), kenar, hat: [{ h, i, m }] }]. Aynı yerde duran hatlar tek durakta toplanır */
export function duraklar(B) {
  if (B.duraklar) return B.duraklar; const L = [], c = {}; for (const h of B.hat) h.yerler = Array.from(h.durak, (m, i) => {
    const [a] = B.parca(h, m, c), { o, yon } = h.P[a], k = o.w - B.serit(o, yon), q = { ad: h.durakAd[i] || 'Durak', x: c.x, z: c.z, dx: c.dx, dz: c.dz, b: atan2(c.dx, -c.dz), kenar: k, kx: c.x - c.dz * (k + KALDIRIM), kz: c.z + c.dx * (k + KALDIRIM) }; let g = L.find(p => p.ad === q.ad && hypot(p.x - q.x, p.z - q.z) < 24 && p.dx * q.dx + p.dz * q.dz > 0.5); if (!g) L.push(g = { ...q, hat: [] }); if (!g.hat.some(p => p.h === h)) g.hat.push({ h, i, m }); return g;
  }); return B.duraklar = L;
}
/** Durağın önü: buraya araba park etmez */
export function durakOnu(B, x, z) { const I = B.durakIz ||= duraklar(B).reduce((m, d) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const k = floor(d.x / 30) + i + ',' + (floor(d.z / 30) + j); m.has(k) ? m.get(k).push(d) : m.set(k, [d]); } return m; }, new Map()), l = I.get(floor(x / 30) + ',' + floor(z / 30)); return !!l && l.some(d => { const a = x - d.x, b = z - d.z, u = a * d.dx + b * d.dz, v = b * d.dx - a * d.dz; return u > -16 && u < 10 && v > -1.5 && v < 7; }); }
/** Hattın m'nci metresine seferin kaçıncı saniyesinde varılır */
export function saniye(h, m) { const M = h.m; m = mod(m, h.boy); let a = 0, b = M.length - 1; while (b - a > 1) { const k = (a + b) >> 1; M[k] < m ? a = k : b = k; } const l = M[b] - M[a]; return h.t[a] + (l > 0 ? (h.t[b] - h.t[a]) * (m - M[a]) / l : 0); }
/** Otobüsün şimdi bulunduğu metre: yoldaysa gerçek yeri, değilse saatindeki */
export const metre = (B, a) => a.o && a.x < 1e8 ? B.metre(a) : mod(B.konum(a.hat, a.sira, B.T.tram?.odaSaat?.() ?? B.zaman) + a.fark, a.hat.boy);
/** Hattın m'nci metresindeki durağa ilk gelecek otobüs: { a, sn } (0: durakta) */
export function varis(B, h, m) { let en = null; for (const a of B.a) { if (a.hat !== h) continue; const mb = metre(B, a), f = mod(m - mb + h.boy / 2, h.boy) - h.boy / 2; let sn = a.bek > 0 && Math.abs(f) < 9 ? 0 : mod(saniye(h, m) - saniye(h, mb), h.sure); if (!en || sn < en.sn) en = { a, sn }; } return en; }
/** Otobüsün sıradaki durağı: { i, ad, sn, yer } */
export function sonraki(B, a) { const h = a.hat, m = metre(B, a); let i = a.o && a.bek > 0 ? a.di : h.durak.findIndex(d => d > m + 1); if (i < 0) i = 0; duraklar(B); return { i, yer: h.yerler[i], ad: h.yerler[i].ad, sn: a.bek > 0 ? 0 : mod(saniye(h, h.durak[i]) - saniye(h, m), h.sure) }; }
/** 'Rumi durağı'; adında durak geçen yinelenmez */
export const durakAdi = d => /dura(k|ğı)$/i.test(d.ad) ? d.ad : d.ad + ' durağı';
/** Kalan süre: '40 sn', '3 dk', 'Durakta' */
export const sureYaz = s => s < 4 ? 'Durakta' : s < 58 ? `${max(5, round(s / 5) * 5)} sn` : `${max(1, round(s / 60))} dk`;
/** Durakta beklerken okunan satırlar: en yakın üç otobüs */
export const gelenler = (B, d, n = 3) => d.hat.map(q => ({ h: q.h, ...varis(B, q.h, q.m) })).sort((a, b) => a.sn - b.sn).slice(0, n);

/** Hattın sürülecek seferi (is-oyun.js görevi biçiminde): i'nci duraktan yönün sonuna dek bütün duraklar sırayla. rast(n): 0…n-1 */
export function seferKur(B, h, i, no, rast = n => floor(Math.random() * n)) {
  duraklar(B); const n = h.durak.length, uc = h.bas.length ? h.bas : [0]; let kac = n; for (const u of uc) { const k = mod(u - i, n) || n; if (k >= 3 && k < kac) kac = k; }
  const S = Array.from({ length: kac + 1 }, (_, k) => mod(i + k, n)), D = S.map(k => h.yerler[k]); let m = 0, t = 20; const adim = S.map((k, j) => { const d = D[j], son = j === kac; if (j) { const a = mod(h.durak[k] - h.durak[S[j - 1]], h.boy) || h.boy; m += a; t += a / 7.5 + 17; } return { tur: son ? 'son' : 'durak', ad: d.ad, x: d.x, z: d.z, b: d.b, kx: d.kx, kz: d.kz, m: h.durak[k], t: round(t), n: son ? 0 : 1 + rast(4), i: j ? rast(4) : 0 }; });
  return { no, meslek: 'otobus', yerel: true, asama: 0, arac: { tur: 'otobus', x: D[0].x, z: D[0].z, b: D[0].b }, adim: [{ tur: 'bin', x: D[0].x, z: D[0].z }, ...adim], m, sure: t * 1.2, hat: h.no, hatAd: h.ad, bas: D[0].ad, son: D.at(-1).ad };
}
/** Hattın iki metresi arasındaki yol, gidiş sırasıyla [x, z, …]; konum verilirse ona en yakın yerden başlar. Konum güzergâhtan uzaksa null */
export function hatYolu(B, h, m0, m1, konum = null) {
  const L = mod(m1 - m0, h.boy) || h.boy, N = [], c = {}; let en = 55, k = 0; for (let u = 0; ; u = min(u + 9, L)) { B.parca(h, m0 + u, c); if (konum) { const d = hypot(c.x - konum.x, c.z - konum.z); if (d < en) { en = d; k = N.length; } } N.push(c.x, c.z); if (u >= L) break; } if (konum && en >= 55) return null; const n = N.slice(k); return n.length >= 4 ? n : null;
}
/** Haritadaki ve yoldaki yol çizgisi: otobüste en kısa yol değil hattın güzergâhı gösterilir; güzergâhtan çıkılırsa en kısa yoldan durağa götürür */
export class HatRota extends Rota { hat(n) { this.n = n; this.x = n.at(-2); this.z = n.at(-1); this.bek = 2.5; } }
