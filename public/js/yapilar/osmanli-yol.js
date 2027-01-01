// Osmanlı Caddesi'nin yüzeyi: bölünmüş yolun asfaltı ve çizgileri, kırmızı parke refüjler, dönüş adaları, kaldırımlar, solmuş mavi bisiklet yolu, cadde eşyası.
// Oyunun yolu altta kalır (en çok 0,27 m), buradaki asfalt onun 4 cm üstündedir; dikişler yolun kendi eksenindedir. osmanli.js batı yarısını (x < 2255), osmanlidogu.js doğu yarısını çağırır.
import { alan, ara, boru, cepheYol, D, dilim, genis, kay, kut, LEVHA, LEVHALAR, lUv, MAVI, P, parke, PI, RENK, serit, sil, w, W, YOLAS } from './osmanli-ortak.js';
import { ADALAR, AGA, AGD, AGIZ, AGK, BANTG, BANTK, BANTM, BANTMG, BATI, BDD, BGB, BGD, BURUN, DIK, DIRD, DIRG, DIRN, GDB, GDD, GGB, GGD, KDB, KDD, KDO, KNB, KND, KNO, OX, REFB, REFD, REFG, REFK, ZEBRA } from './osmanli-plan.js';

export const KES = 2255;
const UC = KES - OX, tr = l => [...l].reverse();
/** Çizgiyi u = UC'de ikiye böler: [önceki bölüm, sonraki bölüm] */
const bol = l => { for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i]; if ((a[0] - UC) * (b[0] - UC) < 0) { const t = (UC - a[0]) / (b[0] - a[0]), m = [UC, ara(a[1], b[1], t)]; return [[...l.slice(0, i), m], [m, ...l.slice(i)]]; } } return [l, []]; };
const [KNDb, KNDd] = bol(W(KND)), [GGDd, GGDb] = bol(W(GGD)), RD = W(REFD), rk = RD.slice(0, 18), rg = tr(RD.slice(19, -1)), [RKb, RKd] = bol(rk), [RGb, RGd] = bol(rg), DB = RD[18], BB = RD.at(-1);
const [KDDb, KDDd] = bol(W(KDD)), [BDDb, BDDd] = bol(W(BDD)), [GDDd, GDDb] = bol(W(GDD)), [BGDd, BGDb] = bol(W(BGD));
const DON = 0.27, DOND = 0.045, MAV = '#ffffff';
/** Taşıt girişleri: kaldırımın yola ve otoparka indiği yerler */
const AGK_ = [{ a: w(2247.5, 336.8), b: w(2247.5, 343.6), en: 10 }], AGD_ = [{ a: w(2375, 344), b: w(2375, 352.6), en: 15 }], AGGB = [{ a: w(2166, 303), b: w(2171.6, 297.6), en: 5 }], AGGD = [{ a: w(2262, 314.2), b: w(2262, 308.4), en: 7 }, { a: w(2381, 322), b: w(2381, 316), en: 8 }];

const seritler = (B, l, y, ...k) => { B.boya(l, 0.16, { kay: 0.36 * y }); k.forEach((d, i) => B.boya(l, 0.14, { kay: d * y, kesik: [3.6, 6.4], s0: 4 + i * 2 })); };
/** Yol boyunca verilen x'te, a ile b çizgileri arasında beş enine bant */
function bantlar(B, x, a, b) { const at = (l, u) => { for (let i = 1; i < l.length; i++) { const [p, q] = [l[i - 1], l[i]]; if ((p[0] - u) * (q[0] - u) <= 0 && p[0] !== q[0]) return ara(p[1], q[1], (u - p[0]) / (q[0] - p[0])); } return l[0][1]; }; for (let i = -2; i <= 2; i++) { const u = x - OX + i * 1.5; B.boya([[u, at(a, u) + (at(b, u) > at(a, u) ? 0.5 : -0.5)], [u, at(b, u) + (at(b, u) > at(a, u) ? -0.5 : 0.5)]], 0.5); } }

// ---------- batı yarısı ----------
export function yolBati(B) {
  const asf = YOLAS(), pk = parke(), dis = [...W(KNB), ...W(AGIZ), ...W(KNO), ...KNDb, ...tr(RKb), BB, ...RGb, ...GGDb, ...W(GGB), ...W(BATI)];
  B.yer(asf, RENK.asfalt, dis, D.yol, { delik: [REFB, REFK, REFG, ...ADALAR, ...BURUN].map(W), boy: 12 });
  // Mesaj Caddesi'nin kuzey ucu: buradaki asfalt oyunun yolundan 2,8 m geniş biter, doğu kenarı 30 m'de daralarak onunkine oturur
  B.yer(asf, RENK.asfalt, W('2114.8,404.9 2117.7,404.9 2113.4,415 2109.2,425 2105.4,435 2105.1,435 2109.3,421'), D.yol, { boy: 8 }); B.tas_(W('2117.7,405 2113.4,415 2109.2,425 2105.4,435'), D.yol, { renk: RENK.beton });
  // refüjler: batıda kenarları kırmızı, ortası gri parke; doğuda bütünü kırmızı ve iki basamaklı
  { const n = W(REFB), ic = genis(n, -1.5); B.yer(pk, RENK.refuj, n, D.kaldirim, { delik: [ic], boy: 12, don: DON }); B.yer(pk, '#7a756b', ic, D.kaldirim, { don: DON, boy: 12 }); B.tas_(n, D.kaldirim, { kapali: 1, renk: '#6d463b' }); B.tas_(ic, D.kaldirim, { kapali: 1, renk: '#6d463b', en: 0.12, ust: 0.012, alt: 0.05 }); }
  refujD(B, [...RKb, ...tr(RGb), BB]);
  for (const r of [REFK, REFG]) B.ada(W(r), RENK.refuj, { don: PI / 2 }); for (const a of [...ADALAR, ...BURUN]) B.ada(W(a), '#85503f', { boy: 6 });
  // kaldırımlar
  const kno = W(KNO), kdo = W(KDO), i0 = 14, j0 = 13; B.kaldirim(W(KNB), W(KDB), RENK.kaldirim, { don: DON }); B.kaldirim(kno.slice(0, i0 + 1), [...kdo.slice(0, j0 + 1), [kno[i0][0] - 1.6, kno[i0][1] - 0.4]], RENK.kaldirim, { don: DON }); B.kaldirim(kno.slice(i0), kdo.slice(j0), MAV, { mal: MAVI(), don: PI / 2 });
  B.kaldirim(KNDb, KDDb, RENK.kaldirim, { don: DOND, agiz: AGK_ }); B.kaldirim(KDDb.slice(7), BDDb, MAV, { mal: MAVI(), don: DOND, agiz: AGK_, bic: 0 });
  B.kaldirim(GGDb, GDDb, RENK.kaldirim, { don: DOND, agiz: AGGB }); B.kaldirim(GDDb, BGDb, MAV, { mal: MAVI(), don: DOND, agiz: AGGB, bic: 0 });
  B.kaldirim(W(GGB), W(GDB), RENK.kaldirim, { don: DON }); B.kaldirim(W(GDB), W(BGB), MAV, { mal: MAVI(), don: DON, bic: 0 });
  cizgiler(B); kavsakEsyasi(B); refujBati(B);
  for (const p of AGD.split(' ')) { const [x, k] = p.split(',').map(Number); if (x < KES) agacD(B, x, k); } direkD(B, x => x < KES);
  // kaldırım direkleri: tek kollu, yola bakar
  for (const [s, a] of [[DIRG, -PI / 2 - DON], [DIRN, PI / 2 - DON]]) for (const p of W(s)) B.direk(...p, a, { h: 9.2, kol: 1.7, ek: s === DIRN && p[0] + OX > 2010 && p[0] + OX < 2025 ? D.yer : D.kaldirim });
  for (const [x, k, a] of [[2087.4, 346, 0], [2089.8, 380, 0], [2131.4, 372, PI], [2151.4, 346, 2.4], [2160.6, 283, PI], [2164.4, 252, PI], [2128.8, 250.6, -0.6]]) B.direk(...w(x, k), a, { h: 9.2, kol: 1.8 });
  kaldirimEsyasi(B);
}
function refujD(B, n) { const ic = genis(n, -0.5); B.yer(parke(), '#6f473b', n, D.kenar, { delik: [ic], boy: 12, don: DOND }); B.tas_(n, D.kenar, { kapali: 1, renk: '#6b4a40' }); B.yer(parke(), RENK.refuj, ic, D.kaldirim, { don: DOND, boy: 12 }); B.tas_(ic, D.kaldirim, { kapali: 1, renk: '#6b4a40', alt: 0.22, en: 0.2 }); }
/** Doğu refüjünün ağacı: 5–6 m boyunda, tacı 4–5 m eninde, dibinde taş halka */
const agacD = (B, x, k) => { const p = w(x, k); B.agacli(...p, 5.5 + B.r() * 0.9, 'cinar', { r: 0.62, cesit: 2, malc: '#5d5a50', renk: B.r() < 0.5 ? '#52632f' : '#5b6a36' }); };
const direkD = (B, f) => { for (const s of DIRD.split(' ')) { const [x, k] = s.split(',').map(Number); if (f(x)) B.direk(...w(x, k), -PI / 2 - DOND, { cift: 1, h: 10.4, kol: 2.1 }); } };

function cizgiler(B) {
  // batı: kuzey yolda üç şerit, güney yolda iki şerit ve park cebi
  const n = W(REFB), k = n.slice(2, 13), g = tr(n.slice(16, 23)); seritler(B, k, 1, 3.7, 7.1); seritler(B, g, -1, 3.5); B.boya(W(KNO).slice(1, 10), 0.14, { kay: -0.4 });
  // doğu
  seritler(B, RKb, 1, 3.3, 6.4); seritler(B, RGb, -1, 3.5, 6.9); B.boya(dilim(KNDb, 62, 145), 0.14, { kay: -0.36 }); B.boya(tr(GGDb).slice(0, 9), 0.14, { kay: 0.36 });
  // Mesaj Caddesi kolları
  const mk = W(REFK), mg = W(REFG); seritler(B, tr(mk.slice(0, 7)), 1, 3.4, 6.7); seritler(B, mk.slice(8), -1, 3.5, 7); seritler(B, tr(mg.slice(1, 7)), -1, 3.4, 6.9); seritler(B, mg.slice(7).concat([mg[0]]), 1, 3.5);
  // dönüş şeritlerinin kenar çizgileri ve adaların boyalı uçları
  B.boya(W('2072,318 2080,322.2 2085.6,328.4 2090,335.4'), 0.14, { kay: -0.5 }); B.boya(W('2084.4,321 2091.2,330.4'), 0.14); B.boya(W('2094,335.4 2099.4,350.6 2100.2,362'), 0.14); B.boya(W('2133,352 2130.6,364'), 0.14); B.boya(W('2157.4,332.6 2166,331.6'), 0.16); B.boya(W('2157.4,333.4 2166,331.8'), 0.16); B.boya(W('2097.6,293.4 2086,293.8'), 0.16);
  B.tarama(W('2122.6,277.6 2125.2,278.4 2131.6,264 2129.8,263.6'), 1.7, 0.3); B.tarama(W('2154.8,304.2 2156,304.6 2166.4,307.2 2157.4,302.4'), 1.7, 1.2); B.tarama(W('2094.6,357 2096.4,357 2098.6,351 2094.4,346'), 1.8, 0.5);
  for (const [a, b, e] of ZEBRA) B.gecit(...W(a + ' ' + b), e); for (const x of BANTK) bantlar(B, x, KNDb, RKb); for (const [a, b, c] of BANTM) for (let i = -2; i <= 2; i++) B.boya(W(`${a},${c + i * 1.4} ${b},${c + i * 1.4}`), 0.5); for (const [a, b, c] of BANTMG) for (let i = -2; i <= 2; i++) B.boya(W(`${a},${c + i * 1.4} ${b},${c + 0.6 + i * 1.4}`), 0.5); for (let i = 0; i < 5; i++) { B.boya(W(`${2158 - i * 0.3},${219 + i * 1.4} ${2165 - i * 0.3},${219.6 + i * 1.4}`), 0.5); }
  // dur çizgileri ve oklar
  for (const s of ['2096.6,305.2 2098.8,295', '2155,331.4 2154.8,322.4', '2103,337 2113,339.4', '2139,290.6 2151.4,293.8']) B.boya(W(s), 0.4);
  for (const [x, y, a, t] of [[2086, 302.4, -DON, 'l'], [2087, 299, -DON, 'd'], [2088, 295.6, -DON, 'ds'], [2050, 291, -DON, 'dl'], [2051, 287.4, -DON, 'd'], [2166, 324, PI, 'l'], [2166, 327.2, PI, 'd'], [2166, 330.4, PI, 'd'], [2109, 349, PI / 2 - 0.1, 'l'], [2105.8, 349, PI / 2 - 0.1, 'd'], [2102.8, 349, PI / 2 - 0.1, 'd'], [2144.6, 281, -PI / 2 - 0.24, 'l'], [2148, 281, -PI / 2 - 0.24, 'd'], [2151.6, 281, -PI / 2 - 0.16, 'ds'], [1950, 279.4, PI - DON, 'd'], [1951, 283, PI - DON, 'd'], [2210, 331, PI - 0.05, 'd'], [2235, 317.4, -0.05, 'd']]) B.ok(...w(x, y), a, t);
  // kavşak: geçitlerin yanında solmuş mavi bisiklet izi, ortada koyu yama
  const mv = (s, e) => B.boya(W(s), e, { renk: '#5d7d9a', d: D.boya - 0.008 }); mv('2101.4,326 2104.9,306', 1.6); mv('2145.4,331.4 2151.8,304.6', 1.6); mv('2103,330.4 2114.4,332.4', 1.3); mv('2126,334.6 2143,335.4', 1.3); mv('2110.4,288.4 2106.2,283', 1.8); mv('2141.6,341.4 2147.6,346.4', 1.6); mv('2156,302.6 2160.2,297.4', 1.6); mv('2089,333.6 2091.6,330.8', 1.6);
  for (const s of ['2120.2,317.4 2126,317.4', '2133,318.8 2135.6,318.8']) B.boya(W(s), 1.8, { renk: '#3f3f42', d: D.boya - 0.006 });
}

function refujBati(B) {
  // budanmış iri koniler ile yuvarlak taçlı ağaçlar dönüşümlü; diplerinde kırmızı-kahve malç
  for (const [u, v] of W(AGK)) B.agacli(u, v, 4.5 + B.r() * 1.9, 'mazi', { r: 0.95, cesit: 7, renk: ['#33472c', '#2f4129', '#3a4d30'][(B.r() * 3) | 0] });
  W(AGA).forEach(([u, v], i) => B.agacli(u, v, 4.4 + B.r() * 1.2, 'cinar', { r: 0.6, cesit: i % 4 ? 2 : 3, renk: i % 3 ? '#55652f' : '#5f6d38' }));
  // Mesaj Caddesi refüjleri: iki sıra koyu kırmızı bodur çalı
  const kr = ['#54262a', '#4a2224', '#5e2f2c'], C = (s, a = 2.1) => B.calilar(W(s), a, 0.8, kr); C('2110.6,378 2111.2,366 2112.4,352'); C('2115.4,378 2118.6,364 2122.4,350'); C('2108.6,394 2106,402'); C('2113,372 2115.6,358 2117.4,345', 2.6); C('2131,287.6 2134,277 2138,267 2141.6,261'); C('2136.4,288.8 2139.6,279 2143,268 2145,261.6');
  for (const [x, k, h] of [[2114.4, 347, 5.2], [2112.2, 384, 4.6], [2108.4, 397, 4.4]]) B.agacli(...w(x, k), h, 'cinar', { r: 0.55, cesit: 2 }); { const [u, v] = w(2113.8, 347.4), y = B.h(u, v) + D.kaldirim; void y; B.dolap(u + 2.4, v + 2, 0.2, { en: 1.1, h: 1.4 }); }
}

function kavsakEsyasi(B) {
  const I = (x, k, d, o) => B.isikli(...w(x, k), d, o); // [yer, ışığın baktığı yön, kol]
  I(2099.6, 310.6, PI - DON, { kol: 4.2, yan: PI / 2 - DON }); I(2099.4, 293.2, PI - DON); I(2091.6, 325, PI / 2 + 2.6); I(2154.4, 319.6, 0, { kol: 4.4, yan: -PI / 2 }); I(2150.4, 334, 0); I(2115.2, 340.4, -PI / 2, { kol: 4.4, yan: PI }); I(2101.2, 334.6, -PI / 2); I(2137, 290.4, PI / 2, { kol: 4.2, yan: 0 }); I(2151.8, 300.6, PI / 2); I(2140, 340.4, -PI / 2 + 0.5); I(2107.4, 292.6, -0.6);
  // üstünde kameralar olan gri direk, dolaplar, levhalar
  { const [u, v] = w(2096.4, 308.6), y = B.h(u, v) + D.kaldirim, G = B.K.g('metal', '#777d7f'); sil(G, u, y - 0.05, v, 0.17, 0.13, 7.6, 8, true); for (const [h, a] of [[7.3, 0], [6.6, 2.2], [6, 4.1], [5.2, 1]]) { const c = Math.cos(a), s = Math.sin(a); kut(B.I.g('metal', '#c2c4c1'), [u + c * 0.42, y + h, v + s * 0.42], [c, s], 0.44, 0.16, 0.15, true); kut(B.I.g('metal', '#5c6163'), [u + c * 0.18, y + h - 0.05, v + s * 0.18], [c, s], 0.36, 0.05, 0.05, true); } B.eng(u - 0.2, u + 0.2, v - 0.2, v + 0.2, y + 7.6, 0); }
  for (const [x, k, a, o] of [[2094.2, 309.4, 0.3], [2100.6, 336.6, 1.2, { en: 0.7, h: 1.1 }], [2148.8, 335.6, 0.2], [2135.4, 348.6, 0.8, { en: 1.2 }]]) B.dolap(...w(x, k), a, o);
  const L = (x, k, a, ad, o) => B.im(...w(x, k), a, ad, o); L(2088.6, 324.8, PI + 0.4, 'gecit', { en: 0.7, h: 2.2 }); L(2097.8, 345, -PI / 2 + 0.4, 'gecit', { en: 0.7, h: 2.2 }); L(2141, 342.4, -1, 'gecit', { en: 0.7, h: 2.2 }); L(2114, 286, 1, 'gecit', { en: 0.7, h: 2.2 }); L(2106, 293, PI, 'uyari', { en: 0.72 }); L(2132, 282, PI / 2, 'mesaj', { en: 1.7, h: 2.6 }); L(2153.6, 316.4, PI, 'cadde', { en: 1.7, h: 2.6 }); L(2097.6, 312.4, 0, 'cadde', { en: 1.7, h: 2.6 }); L(2112.6, 350, -PI / 2, 'mesaj', { en: 1.7, h: 2.6 });
  // sağa dönüş şeridini ayıran turuncu dikmeler; köşedeki kaldırım dubaları
  B.dikme(W('2095.2,384 2095.2,360 2094.2,350 2092.6,343.4'), 2.3); B.babalar(W('2062,317.2 2070,318.6 2079.2,322.6 2084.8,328.6 2088.4,334.4'), 1.75); B.babalar(W('2146.2,347.6 2151,344 2156,341.2'), 1.75); B.babalar(W('2104.8,282 2097,286'), 1.75);
  for (const [x, k, a] of [[2093.4, 325.8, 0.4], [2095, 326.6, 0.7], [2140.6, 339.4, 2], [2142, 340.2, 1.6], [2155.4, 344.2, 0.2]]) B.scooter(...w(x, k), a, x > 2141 ? '#8a7a24' : '#1f7f7a');
}

function kaldirimEsyasi(B) {
  // parkın önündeki durak, arkasında gri pano; karşıda tek levha
  { const p = w(1911, 275.9); B.durak(...p, [Math.sin(DON) * 1, Math.cos(DON)], { en: 4.6 }); } { const p = w(2126.4, 250.4), n = [-0.55, 0.835]; void n; B.im(...p, 0.2, 'durak', { h: 2, en: 0.5 }); }
  for (const [x, k] of [[1903, 271.8], [2005, 266.6], [2168, 338.6], [2205, 338.2], [2216, 308], [2090, 287.4], [2087.6, 343]]) B.cop(...w(x, k));
  for (const [x, k, a, ad, o] of [[1866.6, 270.8, 0.6, 'gecit', { en: 0.7, h: 2.2 }], [1955, 288.6, 0, 'uyari', {}], [1873, 230.4, PI - 0.6, 'gecit', { en: 0.7, h: 2.2 }], [2182, 336.6, 0, 'hiz', {}], [2232, 311, PI, 'hiz', {}], [2050, 283.2, PI, 'park', { en: 0.55 }], [1964, 291.6, 0, 'park', { en: 0.55 }], [2020, 273, PI / 2, 'bisiklet', { en: 0.5 }]]) B.im(...w(x, k), a, ad, o);
  // refüjün batı burnundaki reklam panosu
  { const [u, v] = w(1870.6, 250.8), y = B.h(u, v) + D.kaldirim, G = B.K.g('metal', '#5a5f61'); for (const e of [-1.3, 1.3]) kut(G, [u, y, v + e], [0, 1], 0.14, 1.1, 0.14); kut(G, [u, y + 1, v], [0, 1], 3.3, 1.9, 0.22, true); for (const s of [-1, 1]) { const yl = cepheYol([u + s * 0.12, v - 1.58], [u + s * 0.12, v + 1.58], [s, 0]); B.levhaci(yl, 0.05, yl.L - 0.05, y + 1.1, y + 2.8, 'afis', 0.02); B.lamba(u + s * 0.6, y + 2.6, v, '#fff0d2', 1.6); } B.eng(u - 0.2, u + 0.2, v - 1.6, v + 1.6, y + 2.9, 0); }
  // yolun üstünden geçen telleri taşıyan beton direkler
  const T = W('1948.4,289 1990,298.6 2045.6,315.2').map(([u, v]) => [u, B.h(u, v) + D.yer + 9.4, v]); for (const [u, y, v] of T) { sil(B.K.g('duz', '#8f8a80'), u, y - 9.6, v, 0.17, 0.1, 9.6, 6); kut(B.I.g('metal', '#5b5f60'), [u, y - 0.5, v], [0.27, 0.96], 1.5, 0.09, 0.09); B.eng(u - 0.18, u + 0.18, v - 0.18, v + 0.18, y, 0); } for (let i = 1; i < T.length; i++) for (const e of [-0.65, 0, 0.65]) { const a = T[i - 1], b = T[i], l = Array.from({ length: 7 }, (_, j) => { const t = j / 6; return [ara(a[0], b[0], t) + e * 0.27, ara(a[1], b[1], t) - 0.45 - Math.sin(t * PI) * 0.9, ara(a[2], b[2], t) + e * 0.96]; }); boru(B.I.g('duz', '#1f2122'), l, 0.018, 3); }
}

// ---------- doğu yarısı ----------
export function yolDogu(B) {
  B.yer(YOLAS(), RENK.asfalt, [...KNDd, ...W(DIK), ...GGDd, ...RGd, DB, ...tr(RKd)], D.yol, { boy: 12 });
  refujD(B, [...RKd, DB, ...tr(RGd)]);
  B.kaldirim(KNDd, KDDd, RENK.kaldirim, { don: DOND, agiz: AGD_ }); B.kaldirim(KDDd, BDDd, MAV, { mal: MAVI(), don: DOND, agiz: AGD_, bic: 0 }); B.kaldirim(GGDd, GDDd, RENK.kaldirim, { don: DOND, agiz: AGGD }); B.kaldirim(GDDd, BGDd, MAV, { mal: MAVI(), don: DOND, agiz: AGGD, bic: 0 });
  seritler(B, RKd, 1, 3.4, 6.6); seritler(B, RGd, -1, 3.5, 6.8); B.boya(KNDd.slice(0, 11), 0.14, { kay: -0.36 }); B.boya(tr(GGDd).slice(0, 9), 0.14, { kay: 0.36 }); for (const x of BANTG) bantlar(B, x, RGd, tr(GGDd));
  B.gecit(...W('2482.6,348.4 2483.6,329'), 2.6); B.boya(W('2486,349.4 2487,329'), 1.6, { renk: '#5d7d9a', d: D.boya - 0.008 }); B.gecit(...W('2470.4,362.6 2475.6,357.6'), 3); B.boya(W('2479.4,337 2479.8,328.8'), 0.4);
  for (const [x, k, a, t] of [[2466, 334.4, -0.02, 'dl'], [2466, 331, -0.02, 'd'], [2300, 335, PI - 0.05, 'd'], [2300, 325, -0.05, 'd'], [2420, 341, PI - 0.03, 'd'], [2446, 330.6, -0.03, 'ds'], [2380, 330, -0.05, 'd']]) B.ok(...w(x, k), a, t); B.tarama(W('2467,328.1 2458,329.2 2458,328.6 2466,327.4'), 1.6, 1);
  for (const p of AGD.split(' ')) { const [x, k] = p.split(',').map(Number); if (x >= KES) agacD(B, x, k); } direkD(B, x => x >= KES);
  B.isikli(...w(2478.4, 339.6), PI, { kol: 4.2, yan: PI / 2 }); B.im(...w(2476, 339.8), PI, 'uyari', {}); B.im(...w(2258, 339.6), 0, 'gecit', { en: 0.7, h: 2.2 }); B.im(...w(2330, 317.6), PI, 'gecit', { en: 0.7, h: 2.2 }); B.im(...w(2448, 349.6), 0, 'cadde', { en: 1.7, h: 2.6 }); B.im(...w(2362, 345.6), 0, 'park', { en: 0.55 });
  for (const [x, k] of [[2290, 341.6], [2345, 344], [2412, 347], [2325, 316.4], [2405, 321], [2450, 320.8]]) B.cop(...w(x, k)); for (const [x, k, d] of [[2310, 343.2, 0], [2322, 343.8, 0], [2350, 345.2, 0], [2275, 313.4, PI], [2350, 317.4, PI]]) B.bank(...w(x, k), d - DOND);
  kulube(B); { const p = w(2392, 319.8); B.durak(...p, [0.04, -1], { en: 4.4 }); } { const p = w(2396, 347.4); B.durak(...p, [-0.04, 1], { en: 4.4 }); }
}
/** Geri dönüşüm kulübesi: beyaz-yeşil prefabrik, önünde mavi kutular */
function kulube(B) {
  const [u, v] = w(2270.2, 305.7), a = -0.05, y = B.h(u, v) + D.yer, W2 = 4.1, d = 1.9, N = [[u - W2, v - d], [u + W2, v - d], [u + W2, v + d], [u - W2, v + d]]; void a; B.kutu(u - W2 - 0.3, u + W2 + 0.3, v - d - 0.3, v + d + 0.3, y - 0.5, y + 0.12, 'duz', '#8c887e');
  for (const yl of B.yollar(N)) { const uzun = yl.L > 5, l = uzun ? [{ a: 0.8, b: 2.2, c: y + 1.1, d: y + 2.1, p: P.bant }, { a: 3.3, b: 4.2, c: y + 0.14, d: y + 2.2, p: P.giris }, { a: 5.6, b: 7.2, c: y + 1.1, d: y + 2.1, p: P.bantStor }] : []; B.cephe(yl, y, y + 2.7, l, { mal: LEVHA(), renk: '#c4c3bb', derin: 0.08 }); serit(B, yl, 0, yl.L, y + 0.12, y + 0.62, 0.03, '#3e6b41'); serit(B, yl, 0, yl.L, y + 2.4, y + 2.7, 0.04, '#3e6b41'); if (uzun) B.levhaci(yl, 7.3, 8, y + 1.2, y + 1.9, 'geri', 0.05); }
  B.kutu(u - W2 - 0.25, u + W2 + 0.25, v - d - 0.25, v + d + 0.25, y + 2.7, y + 2.86, 'duz', '#a6a39a', { alt: true }); B.eng(u - W2, u + W2, v - d, v + d, y + 2.86, 0); B.lamba(u, y + 2.3, v - d - 0.6, '#ffe6bc', 1.6);
  for (const [x, r] of [[-5.6, '#1f4f8a'], [-7, '#2c6a3c'], [5.7, '#1f4f8a']]) { kut(B.K.g('duz', r), [u + x, y, v - 0.6], [1, 0], 1.15, 1.35, 1); B.eng(u + x - 0.6, u + x + 0.6, v - 1.1, v - 0.1, y + 1.35, 0); kut(B.I.g('duz', '#1b1d1f'), [u + x, y + 1.35, v - 0.6], [1, 0], 1.2, 0.08, 1.05); }
}
void alan; void kay; void LEVHALAR; void lUv;
