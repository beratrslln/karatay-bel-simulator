// Edebiyat Fakültesi: turuncu sıvalı, taş ayaklı üç katlı orta blok ve iki yanında dört katlı kanatlar; önündeki otopark, çit, çamlık.
// Kaynak: Sokak Görünümü (38.02600,32.50696 · 38.02617,32.50716 · 38.02633,32.50671 · 38.02570,32.50660 · 38.02634,32.50735) ve uydu görüntüsü. Tahmin: kanatların arka yüzleri, avluların içi.
import { CU, PI, SIVA } from './su-ortak.js';
import { AGAC, Bati, BT, Z } from './subati-ortak.js';

export const OSM = [], AGAC_YOK = 0.95;
export const PARK_YOK = [[...BT(48, -50), ...BT(50, 84), 8]];
const TUR = '#b5895f', SOM = '#b18561', KREM = '#b5a27a', BANT = '#b9ac8a', BEYAZ = '#c0bba9', TAS = '#8f8a82', DAM = '#8c877c', SIYAH = '#1b1e20';

/** Orta bloğun önü: beş taş ayak arasında üçlü pencereler, üçüncü gözde siyah doğramalı giriş */
function on(s, yl, G, T) {
  const R = [2.4, 7.7, 12.9, 18.1, 23.4], L = yl.L, K = [[G + 0.95, G + 2.45], [G + 4.25, G + 5.85], [G + 7.45, G + 9.05]], l = [];
  s.cita(s.K, SIVA(), KREM, yl, 0, 2.3, G - 0.4, T, 0, 0.3, ''); s.cita(s.K, 'duz', BANT, yl, -0.2, L + 0.2, T - 1.05, T + 0.03, -0.34, 0.55, ''); s.yuzM(s.K, 'duz', TAS, yl, 0, L, G - 1.4, G + 0.72, 0.05);
  for (let i = 0; i < 4; i++) { const a = R[i] + 0.42, b = R[i + 1] - 0.42, w = (b - a) / 3; for (let k = 0; k < 3; k++) for (const [r, [c, d]] of K.entries()) { if (!r && (i === 1 || (i === 0 && k === 2) || (i === 2 && k === 0))) continue; l.push([a + k * w + 0.16, a + (k + 1) * w - 0.16, c, d]); } s.dikme(yl, [a + w, b - w], KREM, G + 3, T - 1, { en: 0.26, cik: 0.24 }); s.dikme(yl, [a + w, b - w], KREM, G + 2.5, G + 3, { en: 0.26, cik: 0.24, dip: 0.02 }); }
  s.pencere(yl, l, { sove: '#bdb9ad', en: 0.07, cik: 0.08, oran: 0.36 }); for (const [a, b] of [[R[0] + 3.6, R[1] - 0.45], [R[2] + 0.45, R[3] - 3.6]]) { s.yuz(s.K, 'duz', '#2a2520', yl, a, b, G + 0.05, G + 2.85, 0.055); }
  s.dikme(yl, R, KREM, G + 4.3, T - 1, { en: 0.62, cik: 0.42 }); s.dikme(yl, R, KREM, G + 3.3, G + 4.3, { en: 0.72, cik: 0.42, dip: 1.05 }); s.dikme(yl, R, KREM, G + 1.1, G + 3.3, { en: 0.72, cik: 1.05 }); s.dikme(yl, R, TAS, G - 0.6, G + 1.1, { en: 0.82, cik: 1.12 });
  const a = R[1] + 0.36, b = R[2] - 0.36, yo = { ...yl, k: (u, d = 0) => yl.k(u, d + 0.4) }; s.cita(s.K, SIVA(), TUR, yl, a, b, G + 2.95, G + 3.9, 0, 0.4, ''); s.perde(yo, a, b, G + 0.04, G + 2.95, { en: 0.78, boy: 2.4, renk: SIYAH, k: CU.lobi, oran: 0.9, d: 0.02, kal: 0.1 }); s.cita(s.K, 'duz', SIYAH, yo, a, b, G + 3, G + 3.72, 0, 0.12, ''); s.yaz(yo, (a + b) / 2, G + 3.12, 0.48, 'edeb', '#d9d6ca', { d: 0.15, sik: 1.75 / s.yaziEn('edeb', 0.48) }); for (const u of [a + 1, b - 1]) { const k = yl.k(u, 1.2); s.spot(k[0], G + 3, k[1], 3); }
  s.cubuk(s.I.g('duz', '#b9b5a9', 'aynen'), q3(yl, 2.6, 0.12, G), q3(yl, 2.6, 0.12, T - 1), 0.12);
}
const q3 = (yl, u, d, y) => { const k = yl.k(u, d); return [k[0], y, k[1]]; };
/** Yan kanat yüzü: iki krem dikme arasında ikili küçük pencere, aralarda sağır turuncu yüzey, kalın krem çatı bandı */
function yan(s, yl, G, T, kat, { p0 = 0.3, p1 = 0.3, pay = 5.2 } = {}) {
  const L = yl.L, n = Math.max(1, Math.round((L - p0 - p1) / pay)), h = (T - 0.95 - G) / kat, w = (L - p0 - p1) / n, l = [], kalin = [], ince = []; for (let i = 0; i < n; i++) { const m = p0 + (i + 0.5) * w; for (let k = 0; k < kat; k++) for (const e of [-0.86, 0.86]) l.push([m + e - 0.52, m + e + 0.52, G + k * h + 0.95, G + k * h + 2.25]); kalin.push(m - 1.7, m + 1.7); ince.push(m); s.yuzM(s.K, SIVA(), KREM, yl, i ? m - w / 2 - 0.28 : 0, m - w / 2 + 0.28, G + 0.4, T - 0.9, 0.05); }
  s.pencere(yl, l, { sove: '#bdb9ad', en: 0.07, cik: 0.07, oran: 0.36 }); s.dikme(yl, kalin, KREM, G - 0.6, T - 0.9, { en: 0.46, cik: 0.4 }); s.dikme(yl, ince, KREM, G + 0.4, T - 0.9, { en: 0.26, cik: 0.18 }); s.yuzM(s.K, 'duz', TAS, yl, 0, L, G - 1.6, G + 0.5, 0.06); return s;
}
const bant = (s, n, T) => s.kusak(s.K, 'duz', BANT, n, T - 0.95, T + 0.04, -0.34, 0.5);
const icPen = (s, G, kat, h) => yl => { if (yl.L > 3.4) s.avluPen(yl, Array.from({ length: kat }, (_, k) => [G + k * h + 0.95, G + k * h + 2.35]), 1.5, 1.2); };

function orta(s) {
  const F = s.eksen(10.5), n = s.nok(F, [[-43.5, 0], [-43.5, 42], [-33, 42], [-33, 49], [-7, 49], [-7, 40], [0, 34], [6, 32], [11, 31.5], [11, 27.5], [15, 27.5], [15, 3], [11, 3], [11, -2], [-4.5, -2], [-4.5, 0]]), av = s.nok(F, [[-33, 37], [-16, 37], [1, 20], [1, 3.4], [-30, 3.4], [-33, 6]]), G = s.yer(F, 18, 15) + 0.5, y0 = s.taban(n)[0] - 0.8, T = G + 10.5;
  s.avlulu(n, [av], y0, T, { renk: TUR, dam: DAM, par: 0.6, avTaban: ['#5a5a3a', G + 1.4, 'cim'], avRenk: BEYAZ, avYuz: icPen(s, G + 0.9, 3, 3.25), yuz: (yl, i) => {
    const L = yl.L; if (i === 10) return on(s, yl, G, T); s.cita(s.K, 'duz', BANT, yl, -0.1, L + 0.1, T - 0.95, T + 0.03, -0.34, 0.3, ''); if (i === 0) s.ritim(yl, 0.4, L - 0.4, 12, [0, 1, 2].map(k => [G + 2 + k * 3.05, G + 3.5 + k * 3.05]), { ad: 2, en: 1.2, ar: 0.3, kol: { renk: KREM, y0, y1: T - 0.9, cik: 0.3 }, klima: 0.08 });
    else if (i === 3) s.ritim(yl, 0.4, L - 0.4, 6, [0, 1, 2].map(k => [G + 1 + k * 3.25, G + 2.5 + k * 3.25]), { ad: 2, en: 1.3, ar: 0.4, kol: { renk: KREM, y0, y1: T - 0.9, cik: 0.3 } }); else if (i === 8 || i === 12 || i === 7 || i === 5) s.ritim(yl, 0.3, L - 0.3, 1, [0, 1, 2].map(k => [G + 0.5 + k * 3.25, G + 2.9 + k * 3.25]), { ad: 1, en: L - 1, hucre: 0.9, sove: '#a9a596' });
  } });
  { const H = s.nok(F, [[-21.5, 35.6], [-14.5, 35.6], [-9, 28], [-12, 19], [-20.5, 16.5], [-28.6, 25]]), t = G + 6; s.yapi(H, G + 0.8, t, { renk: BEYAZ, dam: '#8f8a7e', par: 0.4, engel: false, yuz: yl => s.seri(yl, [[0.8, yl.L - 0.8, G + 2.4, G + 4.6]]) }); const c = F.f(-19.5, 14); s.sil(s.K.g('duz', BEYAZ, 'aynen'), c[0], G + 1, c[1], 2.8, 2.8, 4.6, 14); s.kubbe(s.K, c[0], G + 5.6, c[1], 2.9, 1.6, { renk: '#8d8a80', mal: 'duz', n: 14, m: 4 }); s.yapi(F.dort(-10, 1, 3.4, 14), G + 1, G + 9.6, { renk: BEYAZ, dam: '#7a4436', par: 0.3, engel: false }); }
  s.bacalar(F, [[-38, 8], [-38, 16], [-38, 24], [-38, 34], [-22, 43], [-14, 43], [8, 8], [8, 14], [8, 22]], T - 0.6); { const [x, z] = F.f(12, 16.6); s.cubuk(s.I.g('metal', '#a9aba6', 'aynen'), [x, T, z], [x, T + 1.1, z], 0.08); s.kubbe(s.I, x, T + 1, z, 0.75, 0.3, { renk: '#b9bab2', mal: 'duz', n: 10, m: 3 }); }
  // güneybatıdaki alçak geçit
  const g = s.nok(F, [[-43.5, 0], [-4.5, 0], [-4.5, -8], [-38, -8], [-43.5, -6]]); s.yapi(g, y0, G + 7, { renk: TUR, dam: DAM, par: 0.5, parRenk: BANT, yuz: (yl, i) => { if (i === 2) s.ritim(yl, 0.4, yl.L - 0.4, 7, [[G + 1.6, G + 3], [G + 4.6, G + 6]], { ad: 2, en: 1.2, kol: { renk: KREM, y0, y1: G + 6.6 } }); } }); return G;
}

/** Güney kanadı: dört kat; kuzey köşesinde açık merdivenli beyaz kule */
function guney(s) {
  const F = s.eksen(12.4), n = s.nok(F, [[-4.5, -2.2], [-4.5, -39], [0, -39], [0, -43], [3, -43], [3, -47], [32, -47], [32, -39.5], [36, -39.5], [36, -36], [41, -36], [41, -9], [37, -9], [37, -6], [33, -6], [33, -2.2]]), av = s.nok(F, [[6.5, -14.5], [28, -14.5], [28, -36], [6.5, -36]]), G = s.yer(F, 42, -22) + 0.35, y0 = s.taban(n)[0] - 0.8, T = G + 12.7;
  s.avlulu(n, [av], y0, T, { renk: SOM, dam: DAM, par: 0.6, avTaban: ['#5a5a3a', G + 0.5, 'cim'], avRenk: BEYAZ, avYuz: icPen(s, G, 4, 2.95), yuz: (yl, i) => {
    const L = yl.L; if (L > 12) return yan(s, yl, i === 0 ? G + 0.9 : G, T, 4); s.yuzM(s.K, SIVA(), BEYAZ, yl, 0, L, y0, T - 0.9, 0.03); if (i === 11) { for (let k = 0; k < 4; k++) { if (k) s.cita(s.K, 'duz', BEYAZ, yl, 0.1, L - 0.1, G + k * 2.95 - 0.45, G + k * 2.95 + 0.75, 0, 0.9, ''); s.seri(yl, [[0.3, L - 0.3, G + k * 2.95 + 1.05, G + k * 2.95 + (k === 3 ? 1.9 : 2.3)]], { hucre: 0.9 }); } } else if (i > 11) return; else if (L > 3.4) s.seri(yl, [0, 1, 2, 3].map(k => [L / 2 - 0.8, L / 2 + 0.8, G + k * 2.95 + 1, G + k * 2.95 + 2.2]));
  } }); bant(s, n, T); s.yapi(F.dort(6.5, 13, -36, -29), G + 1, T + 0.8, { renk: BEYAZ, dam: '#7a4436', par: 0.2, engel: false }); s.bacalar(F, [[2, -12], [2, -20], [2, -28], [12, -42], [20, -42], [28, -42], [34, -14], [34, -22], [34, -30], [12, -8], [20, -8], [28, -8]], T - 0.6); return G;
}
/** Kuzey kanadı: dört kat, koyu boz kiremitli halka çatı */
function kuzey(s) {
  const F = s.eksen(13.4), n = s.nok(F, [[-4, 63], [-2, 63], [-2, 65.5], [2, 65.5], [2, 68.5], [27, 68.5], [27, 65.5], [30, 65.5], [30, 62], [33, 62], [33, 38], [31.5, 38], [31.5, 35], [28, 35], [28, 32], [0, 33], [-4.5, 40]]), G = s.yer(F, 34, 50) + 0.4, y0 = s.taban(n)[0] - 0.8, T = G + 13.2, av = s.nok(F, [[9.5, 45], [19, 45], [19, 55], [9.5, 55]]);
  s.avlulu(n, [av], y0, T, { renk: TUR, dam: DAM, par: 0.5, avTaban: ['#5a5a3a', G + 0.6, 'cim'], avRenk: BEYAZ, avYuz: icPen(s, G, 4, 3.05), yuz: (yl, i) => { const L = yl.L; if (L > 12) return yan(s, yl, i === 16 ? G + 1 : G, T, 4); s.yuzM(s.K, SIVA(), BEYAZ, yl, 0, L, y0, T - 0.9, 0.03); if (L > 3) s.seri(yl, [0, 1, 2, 3].map(k => [L / 2 - 0.7, L / 2 + 0.7, G + k * 3.05 + 1, G + k * 3.05 + 2.3])); } }); bant(s, n, T);
  s.halkaCati(F, [-1.4, 31, 39.4, 65.4], [9.5, 19, 45, 55], T - 0.4, 2.6, { sacak: -0.4, renk: '#4b4e52', alin: '#7d7a72' }); s.yapi(F.dort(-4, 8.5, 38, 45), T - 0.6, T + 1.9, { renk: BEYAZ, dam: '#8f8a7e', par: 0.3, engel: false }); return G;
}

export function kur() {
  const s = new Bati(38.02644, 32.50646, 6211), F = s.eksen(0), n = l => s.nok(F, l), q = (a, b) => F.f(a, b), cim = (l, renk = Z.cim, o = {}) => s.cimlik(l, { ek: 0.1, renk, bordur: false, ...o });
  const G = orta(s); guney(s); kuzey(s);

  // ---------- ön meydan: beton döşeli otopark, taş setler, basamak ----------
  s.meydan(n([[20.5, 3], [20.5, 30.6], [49, 30.6], [49, 1.4], [24, 1.4]]), '#a39f95', { ek: 0.17, tur: 'plak' }); { const f = s.eksen(10.5), yl = f.yuz('D', 0, 15, 3, 27.5); s.merdiven(yl, 0.4, 24.1, G + 0.02, { on: 6.4, renk: '#97928a', ay: 0.15, der: 0.4 }); s.engel(f, 15, 21.4, 3.4, 27.1, G); for (const b of [2.6, 28.2]) { const p = f.dort(15, 23.6, b - 0.3, b + 0.3); s.yapi(p, G - 1.6, G + 0.75, { renk: TAS, dam: '#a39f95', par: 0.02 }); } for (const b of [6, 25]) s.saksi(...f.f(21, b), 0.55, { renk: '#8f5a44' }); }
  for (const [b, k] of [[5, 0.9], [27.4, 0.8]]) s.sira(q(25.6, b), q(43, b), 45 + 90, k, { ek: 0.18, cizgi: false }); s.sira(q(35, 11), q(35, 22), 45, 0.8, { ek: 0.18, cizgi: false }); s.turuncu(n([[33.4, 30], [45.4, 26.4]]), 2.5);
  { const [x, z] = q(23.4, 20.6); s.bayrakDirek(x, z, 7.5, PI / 4); s.kutuY(...q(24, 14.4), 0.7, 0.5, 1.1, '#2d4a78', { don: -PI / 4, y: 0.17 }); }
  { // beyaz gölgelik, uzun bank, taş kapaklı çiçeklik
    const f = s.cer(45, ...BT(45, 31.6)), k = s.h(...f.f(0, 0)) + 0.18, r = 1.7, c = (a, b, y) => { const p = f.f(a, b); return [p[0], y, p[1]]; }, T = s.K.g('duz', '#b8b3a4', 'aynen'); for (const [a, b] of [[-r, -r], [r, -r], [r, r], [-r, r]]) s.cubuk(s.I.g('metal', '#6d6f6d', 'aynen'), c(a, b, k), c(a, b, k + 2.2), 0.05); const C = [[-r, -r], [r, -r], [r, r], [-r, r]].map(([a, b]) => [a * 1.12, b * 1.12]); C.forEach((p, i) => { const e = C[(i + 1) % 4], m = [(p[0] + e[0]) / 2, (p[1] + e[1]) / 2]; T.uc(c(...p, k + 2.2), c(...e, k + 2.2), c(0, 0, k + 3.1), [m[0], 2, m[1]]); T.dort(c(...p, k + 1.96), c(...e, k + 1.96), c(...e, k + 2.2), c(...p, k + 2.2), [m[0], 0, m[1]]); }); s.meydan(n([[42, 30.4], [49, 30.4], [49, 41], [42, 41]]), '#a39f95', { ek: 0.17, tur: 'plak' }); for (const b of [35.4, 38.2]) s.yolBank(...q(44.8, b), -PI / 4); s.yolBank(...q(43.4, 32.8), PI / 4);
  }
  // ---------- caddeye bakan bahçeler: budanmış çit, çamlar, çınarlar ----------
  for (const [b0, b1] of [[-50, 1.4], [41, 84]]) { cim(n([[36.4, b0], [49, b0], [49, b1], [36.4, b1]]), '#50552e', { ek: 0.12 }); s.calilik(n([[44.6, b0 + 1], [44.6, b1 - 1.4]]), 1.3, 1.5, '#3b4f22', '#a9bd84'); s.bordur(n([[45.6, b0 + 0.4], [45.6, b1 - 0.6]]), false, '#97938a', 0.32); s.serit2(n([[47.2, b0], [47.2, b1]]), 2.6, '#a39c90', { ek: 0.2, tur: 'plak' }); }
  cim(n([[43, -9], [37, -4], [35.4, 1.4], [38, 1.4], [44, -9]]), '#50552e'); s.yolBordur([BT(47, -52), BT(48, -10), BT(48, 2)]); s.yolBordur([BT(48, 30), BT(49, 50), BT(50, 84)]); s.agaclar([[36.6, -1, 9.6], [39.4, -3.6, 10.4], [42, -1.4, 9], [38, -6.6, 9.8], [42.4, -7, 8.6], [35.6, 1, 6.6]].map(([a, b, h]) => [...BT(a, b), h, 'cam', AGAC.cam])); s.calilik(n([[34.8, 1.8], [21.4, 1.8]]), 0.9, 1.1, '#3b4f22', '#a9bd84');
  s.serp([BT(38.4, -48), BT(44, -48), BT(44, 0.6), BT(38.4, 0.6)], 4.6, [[5, 'cam', 8.4, AGAC.cam], [2, 'cinar', 9, AGAC.disbudak], [2, 'cam', 7.4, AGAC.sedir]], { uzak: [[BT(36, -38.6), BT(45, -38.6), BT(45, -7.8), BT(36, -7.8)]] }); s.serp([BT(36.6, 42), BT(44, 42), BT(44, 83), BT(36.6, 83)], 4.8, [[4, 'cam', 8.6, AGAC.cam], [2, 'cinar', 9.4, AGAC.disbudak], [2, 'cam', 7.2, AGAC.mazi], [1, 'cam', 8, AGAC.sedir]]);
  cim(n([[-2, 70.6], [36, 70.6], [49, 70.6], [49, 86], [-36, 86], [-36, 66], [-7, 66]]), '#50552e'); s.serp([BT(-34, 71), BT(34, 72.4), BT(42, 84), BT(-34, 84)], 5.4, [[5, 'cam', 8.6, AGAC.cam], [2, 'cinar', 8, AGAC.akasya], [2, 'cam', 7, AGAC.sedir]]); cim(n([[-35, 50.6], [-5, 50.6], [-5, 66], [-35, 66]]), '#5b5b34'); s.serp([BT(-34, 52), BT(-7, 52), BT(-7, 65), BT(-34, 65)], 6, [[3, 'cinar', 6, AGAC.akasya], [2, 'cam', 6, AGAC.sedir], [1, null]]);
  // güneybatı bahçesi: kanat ile otopark arası
  cim(n([[-36, -10], [-6, -10], [-6, -48.6], [2, -48.6], [38, -48.6], [38, -53], [-36, -53]]), '#50552e'); s.serp([BT(-34, -12), BT(-8, -12), BT(-8, -50), BT(-34, -50)], 5.6, [[4, 'cam', 7.6, AGAC.cam], [3, 'cinar', 7, AGAC.akasya], [2, 'cam', 6.6, AGAC.sedir]]); s.agacSira([BT(4, -51), BT(37, -51)], 5.2, 7, 'cam', AGAC.cam); s.serit2(n([[-37.6, -9], [-37.6, -52]]), 1.8, Z.gri, { ek: 0.2, tur: 'plak' });
  for (const [a, b] of [[22.6, 4.4], [22.6, 26.2]]) s.lamba(...q(a, b), 'park'); s.lamba(...q(44, 29.4), 'tek', { don: 3 * PI / 4 }); for (const b of [-38, -12, 52, 74]) s.yolLamba(...q(46.4, b), PI / 4, { boy: 8.6 }); return s.bitir();
}
