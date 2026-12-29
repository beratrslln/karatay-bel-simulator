// Sancak Mahallesi'ndeki özel hastane: aynı bahçede, birbirinin aynası iki blok. Yerel eksen: u doğuya, v güneye. Doğu blok Ünlüer Sokak'a, batı blok ve bahçenin güneyi Sevenler Sokak'a bakar.
// Taban: OSM alanı w777002033 (doğu blok) ve w777002034 (batı blok). Cephe: Sokak Görünümü Mart 2026; çatı ve bahçe uydu görüntüsünden.
// 2026'da ilk kiracı taşınmış, doğu blok başka bir özel hastanenin şubesi olmuştur; batı blok ayrı bir sağlık kuruluşudur. İkisinde de ad, marka ve logo yazılmadı; yalnız "HASTANE".
// Sokak yüzü: koyu arduvaz kuşaklar ve lamelli bant pencereler, iki uçta ve giriş takında açık taş. Yan yüzler açık taş. Kenetli gri sac çatı sokakta yüksektir, iç avluya doğru kavisle iner.
// TAHMİN: iç avlu yüzünün düzeni, batı bloğun sokak girişi (doğunun aynası sayıldı), kat yükseklikleri.
import { ara, CIM, kis, kut, parke, PI, pUv, SAC, sil, TASL } from './beyhekim-ortak.js';
import { cepheYol, CIMR, dizi, DOKME, Kh, KPEN, KPENY, pn, Q } from './kuzey-hastane-ortak.js';
export const OSM = ['w777002034'];
export const AGAC_YOK = 0.7;

const TAS = '#a9a496', ARD = '#515257', SACK = '#34383b', CATI = '#9b9fa1', G0 = 1.05, H = 3.45, BANT = [Q.bant, Q.bant, Q.bantStor], VIT = [Q.vitrin, Q.camKoyu, Q.vitrin];
const EGRI = [[-0.085, 20.5], [0.12, 20.4], [0.36, 19.8], [0.6, 18.8], [0.8, 17.4], [0.93, 16.1], [1.03, 14.9]];

/** Blok: A, B sokak yüzünün kuzey ve güney köşesi; C, D iç yüzün kuzey ve güney köşesi; s: sokağın yönü (+1 doğu, -1 batı); m: girişin A'dan uzaklığı */
function blok(B, A, Bk, C, D, s, m, o = {}) {
  const { K, I } = B, T = TASL(), yer = (x, w, d = 0) => { const p = [ara(A[0], Bk[0], w), ara(A[1], Bk[1], w)], q = [ara(C[0], D[0], w), ara(C[1], D[1], w)]; return [ara(p[0], q[0], x) + d * s, ara(p[1], q[1], x)]; }, kat = k => G0 + 4 + (k - 1) * H, yk = x => { let i = 1; while (i < EGRI.length - 1 && EGRI[i][0] < x) i++; const [p, q] = [EGRI[i - 1], EGRI[i]]; return ara(p[1], q[1], kis((x - p[0]) / (q[0] - p[0]), 0, 1)); }, UST = 19.2;
  // sokak yüzü
  { const yl = cepheYol(A, Bk, [s, 0]), L = yl.L, uc = 1.5, p0 = m - 4.2, p1 = m + 4.2, l = [], yan = [[uc, p0], [p1, L - uc]]; for (const [a, b] of yan) { const n = Math.max(2, Math.round((b - a) / 1.7)); l.push(...B.camYuz(yl, a, b, G0 + 0.05, G0 + 3.3, n, 1, VIT, { yan: 0.55 })); for (let k = 1; k < 5; k++) l.push(...B.camYuz(yl, a, b, kat(k) + 1.35, kat(k) + 3.05, n, 1, BANT, { yan: 0.36 })); }
    // giriş takının içi: yeşilimsi cam, kat araları
    l.push(pn(B, m - 2.6, m - 1.2, G0 + 0.05, G0 + 2.8, Q.vitrin, 1), pn(B, m - 1.2, m + 1.2, G0 + 0.05, G0 + 2.8, Q.giris, 1), pn(B, m + 1.2, m + 2.6, G0 + 0.05, G0 + 2.8, Q.vitrin, 1)); for (let k = 1; k < 5; k++) l.push(...B.camYuz(yl, m - 2.6, m + 2.6, kat(k), kat(k) + H - 0.35, 2, 2, [Q.yesilKoyu, Q.camKoyu, Q.cam], { yan: 0.45 }));
    B.cephe(yl, -0.8, UST, l, { mal: T, renk: ARD, yanak: '#2b2e31', derin: 0.35 }); for (const [a, b] of yan) for (let k = 1; k < 5; k++) { B.serit(yl, a, b, kat(k) - 0.28, kat(k) + 1.32, 0.34, ARD, { mal: T, d0: 0.18, uc: false }); B.lamel(yl, a, b, kat(k) + 2.5, 0.58, 0.16); } for (const [a, b] of yan) B.lamel(yl, a, b, G0 + 2.95, 0.7, 0.12);
    for (const [a, b] of [[0, uc], [L - uc, L]]) B.serit(yl, a, b, -0.6, UST, 0.55, TAS, { mal: T }); for (const [a, b] of [[p0, p0 + 1.6], [p1 - 1.6, p1]]) B.serit(yl, a, b, -0.6, UST, 1, TAS, { mal: T }); for (const k of [2, 3, 4]) B.serit(yl, p0 + 1.6, p1 - 1.6, kat(k) - 0.36, kat(k) + 0.02, 0.35, TAS, { mal: T, ince: true, uc: false });
    // koyu eğik saçak
    { const N = yl.n(0), k = (u, d, y) => { const p = yl.k(u, d); return [p[0], y, p[1]]; }, a = m - 5.6, b = m + 5.6, G = K.g('duz', SACK), y = G0 + 3.35; G.dort(k(a, 0.2, y + 0.75), k(b, 0.2, y + 0.75), k(b, 4, y + 1.15), k(a, 4, y + 1.15), [-N[0] * 0.1, 1, 0]); G.dort(k(a, 0.2, y + 0.3), k(b, 0.2, y + 0.3), k(b, 4, y + 0.72), k(a, 4, y + 0.72), [0, -1, 0]); G.dort(k(a, 4, y + 0.72), k(b, 4, y + 0.72), k(b, 4, y + 1.15), k(a, 4, y + 1.15), N); for (const [u, e] of [[a, -1], [b, 1]]) G.dort(k(u, 0.2, y + 0.3), k(u, 4, y + 0.72), k(u, 4, y + 1.15), k(u, 0.2, y + 0.75), [0, 0, e]); for (const u of [m - 3.4, m + 3.4]) { const p = yl.k(u, 2.2); B.lamba(p[0], y + 0.2, p[1], '#ffe6bf', 2.3); } const q = yl.k(m, 4.6); B.leke(q[0], q[1], 6); }
    if (o.yazi) B.yazi(yl, m - 1.7, 3.4, G0 + 2.86, 'hastane', 0.12, { ince: false });
    // seki, basamak, korkuluk, rampa
    { const P = (u, d) => yl.k(u, d), n = [P(0.2, -0.1), P(L - 0.2, -0.1), P(L - 0.2, 3.3), P(0.2, 3.3)]; B.seki(n, G0, parke(), '#807a72', { yan: '#77736c' }); const q = P(m, 3.3), h = B.h(...P(m, 5.6)) + 0.12; B.merdiven(q[0], q[1], [s, 0], 5.4, G0, h, 'duz', '#8b867c'); const kr = (a, b) => { const x = P(a, 3.2), y = P(b, 3.2); B.korkuluk([[x[0], G0, x[1]], [y[0], G0, y[1]]], 0.95, '#a6abad', { adim: 2.4 }); }; kr(o.rampa > 0 ? 0.3 : 2.2, m - 2.8); kr(m + 2.8, o.rampa > 0 ? L - 2.2 : L - 0.3); for (const e of [m - 2.75, m + 2.75]) { const x = P(e, 3.3), y = P(e, 5.5); B.korkuluk([[x[0], G0, x[1]], [y[0], h, y[1]]], 0.95, '#a6abad'); }
      const r0 = o.rampa > 0 ? L - 1.2 : 1.2, r1 = o.rampa > 0 ? L - 1.2 - 9 : 10.2, a = P(r0, 3.3), b = P(r0, 4.1), c = P(r1, 4.1), y1 = B.h(...c) + 0.12; B.seki([P(r0 - 1, 3.2), P(r0 + 1, 3.2), P(r0 + 1, 4.9), P(r0 - 1, 4.9)], G0, 'duz', '#8b867c'); B.rampa(c, [ara(b[0], c[0], 1 / 9), ara(b[1], c[1], 1 / 9)], 1.5, y1, G0, '#8b867c', { yan: [s * (o.rampa > 0 ? -1 : 1)] }); } }
  // yan yüzler: açık taş, kesintisiz bant pencereler, çatının altında koyu alınlık
  for (const [w, yon] of [[0, -1], [1, 1]]) {
    const p = yer(0, w), q = yer(1, w), yl = cepheYol(p, q, [0, yon]), L = yl.L, l = [], a = 2.6, b = L - 1.4; l.push(...B.camYuz(yl, a, b - 1.2, G0 + 0.05, G0 + 3.2, Math.round((b - a) / 1.9), 1, VIT, { yan: 0.4 })); for (let k = 1; k < 4; k++) l.push(...B.camYuz(yl, a, b, kat(k) + 0.95, kat(k) + 2.7, Math.round((b - a) / 1.9), 1, BANT, { yan: 0.36 })); B.cephe(yl, -0.8, 14.6, l, { mal: T, renk: TAS, yanak: '#6e6a60', derin: 0.25 });
    for (let k = 1; k < 4; k++) B.lamel(yl, a, b, kat(k) + 2.35, 0.5, 0.14); B.lamel(yl, a, b - 1.2, G0 + 2.8, 0.6, 0.14);
    // en üst katın öne yakın yarısı
    const f = 0.62, u2 = L * f, N = yl.n(0), G = K.g(T, TAS), k = (u, y, d = 0) => { const z = yl.k(u, d); return [z[0], y, z[1]]; }, x = u => u / L; { const kis2 = { L: u2, k: (u, d) => yl.k(u, d), n: () => N }; B.cephe(kis2, 14.6, 17.6, B.camYuz(yl, a, u2 - 0.6, 15.1, 16.8, Math.round((u2 - a) / 1.9), 1, BANT, { yan: 0.36 }), { mal: T, renk: TAS, yanak: '#6e6a60', derin: 0.25 }); }
    const us = [0, 0.12, 0.36, f, 0.8, 0.93, 1]; for (let i = 1; i < us.length; i++) { const [c, d] = [us[i - 1] * L, us[i] * L], y0 = us[i] <= f + 0.01 ? 17.6 : 14.6, yc = Math.max(y0, yk(x(c)) - 0.7), yd = Math.max(y0, yk(x(d)) - 0.7); G.dort(k(c, y0), k(d, y0), k(d, yd), k(c, yc), N, [[c / 4.8, y0 / 4.8], [d / 4.8, y0 / 4.8], [d / 4.8, yd / 4.8], [c / 4.8, yc / 4.8]]); }
    // ince koyu kanat
    B.serit(yl, 0, u2 + 1.5, 17.35, 17.6, 1.1, SACK);
  }
  // iç avlu yüzü: koyu kuşaklar, bant pencere, klimalar
  { const yl = cepheYol(C, D, [-s, 0]), L = yl.L, l = []; for (let k = 0; k < 4; k++) l.push(...B.camYuz(yl, 1.4, L - 1.4, k ? kat(k) + 1 : G0 + 0.4, k ? kat(k) + 2.7 : G0 + 3, Math.round((L - 2.8) / 2.6), 1, BANT, { yan: 0.36 })); B.cephe(yl, -0.8, 14.6, l, { mal: T, renk: ARD, yanak: '#2b2e31' }); for (let k = 1; k < 4; k++) for (let i = 0; i < 5; i++) { if (B.r() < 0.35) continue; const p = yl.k(3 + i * (L - 6) / 4.4 + B.r() * 1.4, 0.32); B.kutu(p[0] - 0.24, p[0] + 0.24, p[1] - 0.45, p[1] + 0.45, kat(k) + 0.05, kat(k) + 0.72, 'duz', '#b3b3ae', { ince: true, alt: true }); } for (const u of [L * 0.25, L * 0.75]) { const p = yl.k(u, 0.7); B.lamba(p[0], 3.4, p[1], '#ffd9a6', 1.7); } }
  // çatı kabuğu
  { const Ç = K.g(SAC(), CATI), S = K.g('duz', SACK), w0 = -0.035, w1 = 1.035, nk = (i, w, e = 0) => { const p = yer(EGRI[i][0], w); return [p[0], EGRI[i][1] - e, p[1]]; }, Lw = Math.hypot(Bk[0] - A[0], Bk[1] - A[1]), Lu = Math.hypot(C[0] - A[0], C[1] - A[1]), N = i => { const a = EGRI[Math.max(0, i - 1)], b = EGRI[Math.min(EGRI.length - 1, i + 1)], dx = (b[0] - a[0]) * Lu, dy = b[1] - a[1], q = Math.hypot(dx, dy); return [dy / q * s, dx / q, 0]; }; for (let i = 1; i < EGRI.length; i++) { const U = (j, w) => [w * Lw / 4, EGRI[j][0] * Lu / 4]; Ç.dortN([nk(i - 1, w0), nk(i - 1, w1), nk(i, w1), nk(i, w0)], [N(i - 1), N(i - 1), N(i), N(i)], [U(i - 1, w0), U(i - 1, w1), U(i, w1), U(i, w0)]); S.dort(nk(i - 1, w0, 1.15), nk(i - 1, w1, 1.15), nk(i, w1, 1.15), nk(i, w0, 1.15), [0, -1, 0]); for (const [w, e] of [[w0, -1], [w1, 1]]) S.dort(nk(i - 1, w, 1.15), nk(i, w, 1.15), nk(i, w, -0.06), nk(i - 1, w, -0.06), [0, 0, e]); } const e = EGRI.length - 1; S.dort(nk(0, w0, 1.25), nk(0, w1, 1.25), nk(0, w1, -0.06), nk(0, w0, -0.06), [s, 0, 0]); S.dort(nk(e, w0, 1.15), nk(e, w1, 1.15), nk(e, w1, -0.06), nk(e, w0, -0.06), [-s, 0, 0]);
    // çatıdaki cam ışıklık
    const [x0, x1, v0, v1] = o.isik, n = 3, y = x => yk(x) + 0.12; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = ara(x0, x1, i / n), b = ara(x0, x1, (i + 1) / n), c = ara(v0, v1, j / n), d = ara(v0, v1, (j + 1) / n), z = (x, w) => { const p = yer(x, w); return [p[0], y(x), p[1]]; }; K.g(B.r() < 0.3 ? KPENY() : KPEN(), '#ffffff').dort(z(a, c), z(b, c), z(b, d), z(a, d), [0, 1, 0], pUv(j % 2 ? Q.camKoyu : Q.cam)); }
    if (o.yazi) { const x = 0.66, p = yer(x, 0.26), q = yer(x, 0.72), y = yk(x) + 0.5, yl = cepheYol(p, q, [-s, 0]); B.yazi(yl, 0.4, yl.L - 0.8, y, 'hastane', 0.05, { ince: false }); for (let i = 0; i <= 5; i++) { const r = yl.k(0.6 + i * (yl.L - 1.2) / 5, -0.05); kut(I.g('metal', '#565b5e'), [r[0], y - 0.6, r[1]], [1, 0], 0.08, 3.2, 0.08); } const r = yl.k(yl.L / 2, 2); B.lamba(r[0], y + 1.4, r[1], '#ff6a4a', 2.6); } sil(I.g('metal', '#6a6f71'), ...(p => [p[0], yk(0.5), p[1]])(yer(0.5, 0.4)), 0.35, 0.35, 0.9, 8); }
  // çarpışma: dört dilim (yapı hafif yamuk)
  { const n = [A, Bk, D, C]; const vs = n.map(p => p[1]), v0 = Math.min(...vs), v1 = Math.max(...vs), us = n.map(p => p[0]), u0 = Math.max(Math.min(A[0], C[0]), Math.min(Bk[0], D[0])), u1 = Math.min(Math.max(A[0], C[0]), Math.max(Bk[0], D[0])); const f = 6; for (let i = 0; i < f; i++) { const a = ara(u0, u1, i / f), b = ara(u0, u1, (i + 1) / f), t = u => { const x = (u - A[0]) / (C[0] - A[0]); return [ara(A[1], C[1], kis(x, 0, 1)), ara(Bk[1], D[1], kis(x, 0, 1))]; }, [p0, p1] = t(a), [q0, q1] = t(b), x = ((a + b) / 2 - A[0]) / (C[0] - A[0]); B.eng(a, b, Math.max(p0, q0), Math.min(p1, q1), Math.min(20, yk(x)), i === (s > 0 ? f - 1 : 0) || i === (s > 0 ? 0 : f - 1) ? 1 : 0); } }
  // duvar dibi ışıkları
  { const yl = cepheYol(A, Bk, [s, 0]); for (const u of [0.8, m - 3.4, m + 3.4, yl.L - 0.8]) { const p = yl.k(u, 1.7); B.lamba(p[0], G0 + 0.4, p[1], '#ffd7a4', 1.6); } }
}

function saha(B) {
  const { K, I } = B, T = parke(), KZ = '#80574a', GR = '#7c776f';
  // doğu kaldırımı ve ön avlu; iki yuvarlak çakıl ada, bayraklar
  B.zemin(T, KZ, [[13, -22], [21.6, -22], [20.8, 24], [19.4, 33.4], [12, 31.4], [13.2, 19]], 0.1, { boy: 8 }); for (const [v, d] of [[-6.4, 1], [12.4, 1]]) { B.ada(18.9, v, 1.35, { pay: 0.16 }); sil(I.g('metal', '#33373a'), 18.9, B.h(18.9, v), v, 0.07, 0.05, 3.4, 6); sil(I.g('duz', '#cfc9b8'), 18.9, B.h(18.9, v) + 3.4, v, 0.42, 0.34, 0.16, 10); B.lamba(18.9, B.h(18.9, v) + 3.3, v, '#ffe2b4', 2.2); B.leke(18.9, v, 5); } for (const v of [-9.4, -2.6, 9.2, 15.6]) B.bayrak(19.6, v, 7.5); for (let i = 0; i < 7; i++) B.duba(21.2 - i * 0.1, -18 + i * 7);
  // iki blok arası ve güney bahçesi: parke, otopark
  B.zemin(T, GR, [[-24.9, -20], [13.6, -20.6], [13.6, -17.7], [-14.4, -16.4], [-13.1, 12.4], [13.3, 18.7], [12.4, 30.4], [-59, 8.6], [-55.8, 9.2], [-24.7, 10], [-25, -16.2]], 0.1, { boy: 8 }); B.zemin(T, GR, [[-61.5, -21], [-24.9, -20], [-25, -16.2], [-57, -17.8]], 0.1, { boy: 8 }); B.zemin(T, KZ, [[-63.6, -21], [-57, -20.6], [-55.6, 9.2], [-62.8, 7]], 0.1, { boy: 8 }); B.park([-23.6, -12], [-23.6, 9], -4.7, { dolu: 0.7 }); B.park([-50, 10.4], [-29, 10.8], 4.4, { dolu: 0.6 });
  B.park([-11, 14.2], [9, 19], 4.4, { dolu: 0.5 }); for (const [u, v, d] of [[-19.6, -14, PI / 2], [-19.6, 12, -PI / 2], [-54, 12, 0], [-2, 17.6, PI], [-60, -19, 0.6]]) B.fener(u, v, 6, { don: d, boy: 2.6 });
  // güney duvarı: dökme taş görünümlü, yeşil tel çitli; arkasında servi sırası
  const w = u => 9.3 + (u + 66.7) * 25.7 / 81.9 - 4.9, l = [[-61.4, w(-61.4)], [-30, w(-30)], [-22, w(-22)]], l2 = [[-15, w(-15)], [0, w(0)], [12, w(12)], [12.6, 21.4]], D = { mal: DOKME(), renk: '#b3ad9f', capRenk: '#8f897b', h: 1.05, parm: 0, ayak: 0, en: 0.26 }; for (const q of [l, l2]) { B.duvar(q, D); B.cit(q, 1.07, 1.15); } for (const [u, v] of [[-22, w(-22)], [-15, w(-15)], [12.6, 21.4], [12, w(12)], [-61.4, w(-61.4)]]) { const h = B.h(u, v); kut(K.g('duz', '#9d937f'), [u, h - 0.3, v], [1, 0], 0.5, 2, 0.5); kut(K.g('duz', '#857c6a'), [u, h + 1.7, v], [1, 0], 0.66, 0.14, 0.66); }
  B.zemin(CIM(), CIMR, [[-13.6, w(-13.6) - 3.6], [11, w(11) - 3.6], [11.6, w(11.6) - 0.4], [-13.6, w(-13.6) - 0.4]], 0.16, { boy: 7 }); B.zemin(CIM(), CIMR, [[-60.4, w(-60.4) - 3.2], [-33, w(-33) - 3.2], [-33, w(-33) - 0.4], [-60.4, w(-60.4) - 0.4]], 0.16, { boy: 7 }); dizi([-12.6, w(-12.6) - 1.7], [10.4, w(10.4) - 1.7], 2.9, (u, v, i) => B.agac(u, v, 5.4 + B.r() * 1.2, i % 4 === 3 ? 'mazi' : 'cam')); dizi([-59, w(-59) - 1.6], [-34, w(-34) - 1.6], 3.6, (u, v, i) => B.agac(u, v, i % 2 ? 2.2 : 4.6 + B.r(), i % 2 ? 'mazi' : 'cam'));
  // trafo ve jeneratör kulübeleri
  for (const [u, v, a] of [[-29, w(-29) - 2.4, 5.4], [-11, 15.6, 0]]) if (a) { const h = B.h(u, v); B.kutu(u - 3, u + 3, v - 1.4, v + 1.4, h - 0.3, h + 2.3, 'duz', '#b0aa9a'); for (const e of [-1.6, 0, 1.6]) B.kutu(u + e - 0.6, u + e + 0.6, v - 1.46, v - 1.38, h + 0.5, h + 1.9, 'duz', '#6d7376', { ince: true }); B.kutu(u - 3.2, u + 3.2, v - 1.6, v + 1.6, h + 2.3, h + 2.45, 'duz', '#3e5a48'); B.eng(u - 3, u + 3, v - 1.4, v + 1.4, h + 2.4, 0); }
  // kuzeydeki çit ve çam öbekleri
  B.cit([[-60, -20.8], [12.6, -20.9]], 0.05, 1.5); for (const [u, v, h] of [[-16.6, -19, 6], [-20, -19.2, 5.4], [2, -19.2, 5.8], [6, -19, 6.4], [-59, -19.2, 5]]) B.agac(u, v, h, 'cam');
}

export function kur() {
  const B = new Kh(37.96546, 32.51707, 111); B.T = TASL();
  blok(B, [13.6, -17.7], [13.3, 18.7], [-14.4, -16.4], [-13.1, 12.4], 1, 21, { yazi: 1, rampa: 1, isik: [0.14, 0.37, 0.36, 0.56] });
  blok(B, [-57, -17.8], [-55.7, 9.1], [-25, -16.2], [-24.7, 10], -1, 12.2, { rampa: -1, isik: [0.12, 0.31, 0.3, 0.42] });
  saha(B); return B.bitir();
}
