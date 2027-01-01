// Selçuk Üniversitesi yürüyüş yolu: Rektörlük önündeki geniş cadde, karşısında budanmış çalıyla yazılmış SELÇUK ÜNİVERSİTESİ, ak çakıl şerit ve çit, Yeni İstanbul Caddesi'ne kadar uzanan sedir ve karaçam korusu, içindeki kırmızı yürüyüş yolu.
// Kaynak: Sokak Görünümü, Mart 2026 (38.0256874,32.5148296 yön 90/175/270/340 · 38.0265892,32.5148418 yön 200 · 38.0245229,32.5147747 yön 80) ve Google uydusu. Cadde kaldırımdan kaldırıma 13-15 m'dir; oyunun çizdiği yol 8,5 m, iki yanı burada tamamlanır.
// Tahmin: ağaçların tek tek yeri, korunun doğu kıyısındaki toprak patika, yürüyüş yolunun güney ucu.
import { ara, YOLASF, Kampus, PI, SIVA } from './su-ortak.js';

const E0 = 38.0248036, B0 = 32.5155538, KUZEY = -17245, GUNEY = -16668, CIT = -16944;
/** Kırmızı kauçuk zeminli yol (uydudan) */
const TUR = [[1469.8, -17098.9], [1466, -17094.4], [1465.2, -17068.7], [1464.8, -17042.3], [1464, -17019.6], [1464, -16997], [1463.2, -16983.8], [1467.8, -16978.9], [1473.6, -16974.4], [1485.2, -16969.5], [1502.5, -16967.6], [1521.7, -16961.2], [1540.9, -16952.5], [1547.1, -16957.4], [1550.5, -16966.8], [1553.6, -16985.7], [1554, -17000.8], [1551.7, -17010.2], [1549.4, -17019.6], [1552.5, -17031], [1555.5, -17042.3], [1556.7, -17053.6], [1555.5, -17068.7], [1553.2, -17078.1], [1549.4, -17088.3], [1542.8, -17094.4], [1533.2, -17096.6], [1521.7, -17098.1], [1502.5, -17096.2], [1483.2, -17098.9], [1469.8, -17098.9]];
const KOL = [[[1463.2, -16983.8], [1462.5, -16966.8], [1462.1, -16958.5], [1460.2, -16936.6], [1458.2, -16922.3]], [[1462.1, -16958.5], [1465.9, -16962.3], [1473.6, -16965.7], [1485.2, -16969.5]], [[1458.2, -16922.3], [1450.5, -16919.6], [1443, -16919.3]], [[1540.9, -16952.5], [1547.8, -16944.1], [1551.2, -16932.8], [1551.5, -16917]]];
/** Koruyu güneye geçen eski, solgun yol */
const ESKI = [[1458.2, -16922.3], [1464, -16908.5], [1467.9, -16889.5], [1471.3, -16865.7], [1468.8, -16841.9], [1467.9, -16818.1], [1471.3, -16784.8], [1481, -16751.4], [1488.2, -16722.9], [1495.5, -16699], [1498.9, -16667]];
const PATIKA = [[[1447, -16772.9], [1473, -16772.9]], [[1551.5, -16917], [1550.8, -16870], [1548, -16838]]];

/** Çalıyla yazılan harflerin çizgileri (0-1 kutusunda) */
const HARF = { S: [[[1, 0.84], [0.78, 1], [0.22, 1], [0, 0.8], [0.12, 0.6], [0.88, 0.42], [1, 0.2], [0.78, 0], [0.22, 0], [0, 0.16]]], E: [[[1, 1], [0, 1], [0, 0], [1, 0]], [[0.12, 0.52], [0.8, 0.52]]], L: [[[0, 1], [0, 0], [1, 0]]], Ç: [[[1, 0.84], [0.78, 1], [0.22, 1], [0, 0.8], [0, 0.3], [0.22, 0.12], [0.78, 0.12], [1, 0.27]], [[0.5, 0.02], [0.44, -0.1]]], U: [[[0, 1], [0, 0.2], [0.22, 0], [0.78, 0], [1, 0.2], [1, 1]]], K: [[[0, 1], [0, 0]], [[1, 1], [0.16, 0.52], [1, 0]]], Ü: [[[0, 0.8], [0, 0.2], [0.22, 0], [0.78, 0], [1, 0.2], [1, 0.8]], [[0.26, 0.98], [0.3, 1.06]], [[0.72, 0.98], [0.76, 1.06]]], N: [[[0, 0], [0, 1], [1, 0], [1, 1]]], İ: [[[0.5, 0], [0.5, 0.78]], [[0.5, 0.97], [0.5, 1.06]]], V: [[[0, 1], [0.5, 0], [1, 1]]], R: [[[0, 0], [0, 1], [0.78, 1], [1, 0.84], [1, 0.62], [0.78, 0.48], [0.12, 0.48]], [[0.5, 0.42], [1, 0]]], T: [[[0, 1], [1, 1]], [[0.5, 0.88], [0.5, 0]]] };

/** Köşeleri yuvarlatır, uçlar yerinde kalır */
const yumusat = l => l.flatMap((p, i) => { if (!i || i === l.length - 1) return [p]; const a = l[i - 1], b = l[i + 1], k = q => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), t = Math.min(0.32, 5 / L); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; }; return [k(a), k(b)]; });
const uzak = (p, l) => { let e = 1e9; for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], u = b[0] - a[0], v = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * u + (p[1] - a[1]) * v) / (u * u + v * v))); e = Math.min(e, Math.hypot(p[0] - a[0] - u * t, p[1] - a[1] - v * t)); } return e; };

function cadde(s) {
  const K = s.K, I = s.I, W = l => s.W(l), PEM = '#a27a62', bx = z => 1434 + (z + 17159) / 502.9 * 0.2, hat = (z0, z1, d) => [[bx(z0) + d, z0], [bx(z1) + d, z1]];
  // caddenin iki yanda oyunun yolundan taşan asfaltı
  for (const y of [-1, 1]) for (let z = KUZEY; z < GUNEY; z += 72.125) { const a = hat(z, z + 72.125, y * 3.9), b = hat(z, z + 72.125, y * 6.72); s.ser(K, YOLASF(), '#5b5449', W([a[0], a[1], b[1], b[0]]), 0.155, { yolda: 1 }); }
  // doğu kaldırımı; ak çakıl şerit, arkasında kırpılmış mazı çit
  s.serit2(W(hat(KUZEY, GUNEY, 7.95)), 2.6, PEM, { ek: 0.22 }); s.duvar(I, 'duz', '#8b624e', W(hat(KUZEY, GUNEY, 6.75)), 0.18, 0, 0.27);
  s.ser(K, SIVA(), '#aba79b', W([[1443.4, KUZEY], [1443.6, CIT], [1447.6, CIT], [1447.4, KUZEY]]), 0.13); s.calilik(W([[1448, KUZEY], [1448.1, CIT]]), 1.05, 1.45, '#46552a', '#b9c49a');
  s.ser(K, 'cim', '#56662c', W([[1443.7, CIT], [1443.7, GUNEY], [1451, GUNEY], [1451, CIT]]), 0.06);
  // SELÇUK ÜNİVERSİTESİ: çakılın üstünde, caddeden okunur
  { const en = 1.32, boy = 2.35, adim = 1.77, z0 = -17067.4, x0 = 1444.35; [...'SELÇUK ÜNİVERSİTESİ'].forEach((c, i) => { for (const l of HARF[c] || []) s.calilik(W(l.map(([u, v]) => [x0 + v * boy, z0 + i * adim + u * en])), 0.36, 0.42, '#5a5a28', '#c7bd8a'); }); }
  // çakıl şeritte bulut budamalı ardıçlar, avize çiçekleri, genç ağaçlar; yazının iki ucunda koyu konik mazı
  const yuka = (x, z) => { const [a, b] = s.w(x, z), h = s.h(a, b) + 0.14, G = I.g('duz', '#66703a', 'aynen'), r = 0.42 + s.r() * 0.16, d = s.r() * 6; for (let i = 0; i < 15; i++) { const t = d + i * 2.4, e = 0.25 + (i % 4) * 0.2, c = Math.cos(t), q = Math.sin(t), u = [a + c * r * Math.cos(e), h + 0.1 + r * 1.35 * Math.sin(e), b + q * r * Math.cos(e)], p = [a - q * 0.05, h, b + c * 0.05], v = [a + q * 0.05, h, b - c * 0.05]; G.uc(p, v, u, [0, 1, 0]); G.uc(p, v, u, [-c, 0.2, -q]); } };
  for (let z = KUZEY + 6, i = 0; z < CIT - 3; z += 6.6, i++) { if (z > -17071 && z < -17030) continue; const x = 1445.5 + (s.r() - 0.5) * 0.9; if (i % 3 === 1) s.bulutArdic(...s.w(x, z), 1.7 + s.r() * 0.5); else if (i % 6 === 3) s.agaclar([[x, z, 5, 'cinar', { cesit: i % 4 ? 3 : 1 }]]); else yuka(x, z); }
  for (const z of [-17070.6, -17031.4]) s.koniMazi(...s.w(1445.4, z), 4.1, 0.6, '#566234');
  for (let z = -17216; z < GUNEY; z += 36) s.lamba(...s.w(bx(z) + 9.1, z), 'tek', { don: PI, boy: 9.4 });
  // çitin bittiği yerde yaşlı akasya ve çınarlar
  s.agaclar([[1446, -16940.5, 6, 'cam', { cesit: 8 }], [1446.4, -16935, 10, 'cinar', { cesit: 1 }], [1447, -16928, 8, 'cinar', { cesit: 0 }], [1446.6, -16913.5, 7.4, 'cinar', { cesit: 1 }]]); s.agacSira([[1446.6, -16902], [1446.8, -16676]], 11.5, 7.6, 'cinar');
}

function koru(s) {
  const W = l => s.W(l), K = s.K; const yol = (l, en, renk, ek) => { s.serit2(W(l), en, renk, { ek, tur: 'duz' }); };
  // kırmızı yürüyüş yolu ve iki yanında ak beton kenar
  for (const l of [TUR, ...KOL].map(yumusat)) { yol(l, 3.3, '#b3aea2', 0.05); yol(l, 2.8, '#9a5034', 0.09); }
  yol(yumusat(ESKI), 3, '#94826a', 0.05); for (const l of PATIKA) yol(l, 1.6, '#83735a', 0.04);
  // sıra dikimli koru: kuzeyde sık, halkanın güneyinde seyrek; caddeden bulvara 20 sıra
  const YOL = [TUR, ...KOL, ESKI, ...PATIKA]; let r = 0; for (let x = 1451.5; x < 1566; x += 6, r++) for (let z = KUZEY + 2 + (r % 2) * 2.6; z < GUNEY - 2; z += 5.8) {
    const orta = x > 1470 && x < 1540, pay = z < -17104 ? (x > 1526 ? 0.5 : 0.82) : z < -16985 ? (x < 1505 ? 0.74 : x < 1545 ? 0.42 : 0.68) : z < -16874 ? (orta ? 0.2 : 0.6) : 0.7, k = s.r(), p = [x + (s.r() - 0.5) * 0.9, z + (s.r() - 0.5) * 1.3]; if (k > pay || YOL.some(l => uzak(p, l) < 2.7)) continue;
    const c = s.r(); s.agaclar([[...p, 4.2 + s.r() * 3.4, 'cam', { cesit: c < 0.72 ? 9 : 7 }]]);
  }
}

export const OSM = [];
export const AGAC_YOK = 0;
/** Rektörlük caddesinin kenarına araba konmaz: iki yanı kaldırım ve bahçedir */
export const PARK_YOK = [[1434, -17240, 1434, -16668, 9]];
export function kur() { const s = new Kampus(E0, B0, 109, { zemin: 0.1 }); s.yolIsigi([900, 1600, -17300, -16500]); cadde(s); koru(s); return s.bitir(); }
