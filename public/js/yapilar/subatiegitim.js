// Eğitim ve İlahiyat fakülteleri: beyaz duvarlı, koyu boz dikmeli dört katlı iki avlulu blok; önlerindeki büyük parke otopark, Kazım Karabekir Caddesi'nin kaldırımı, çamlık ve göbekli kavşak.
// Kaynak: Sokak Görünümü (38.02735,32.50723 · 38.02761,32.50689 · 38.02801,32.50638 · 38.02748,32.50706) ve uydu görüntüsü. Tahmin: iki blokun güneybatı ve kuzeybatı yüzü, avluların içi, arkadaki alçak salonlar.
import { ara, CU, PI, SIVA } from './su-ortak.js';
import { AGAC, Bati, BT, Z } from './subati-ortak.js';

export const OSM = ['w526513498', 'w526513499', 'w526513489', 'w526513502'], AGAC_YOK = 0.95;
export const PARK_YOK = [[...BT(4, 134), ...BT(62, 134), 14]];
const BEYAZ = '#c3c2bc', BOZ = '#5b5d61', DAM = '#8c887f', KIREMIT = '#94472e', PLAK = '#a09a8e';
const O = 0.88, kat = (G, ...l) => l.map(([k, a, b]) => [G + (a + k * 3.7) * O, G + (b + k * 3.7) * O]);
const q3 = (yl, u, d, y) => { const k = yl.k(u, d); return [k[0], y, k[1]]; };
const avlu = (s, G) => yl => { const w = yl.L; if (w < 4) return; const n = Math.max(1, Math.round(w / 4.4)); s.ritim(yl, 0.2, w - 0.2, n, kat(G, ...[0, 1, 2, 3].map(k => [k, 1.05, 2.65])), { ad: 1, en: w / n - 1, hucre: 1.5, kol: { renk: BOZ, y0: G, y1: G + 14 * O, cik: 0.2, en: 0.36 } }); };

function ilahiyat(s) {
  const F = s.eksen(15), n = s.nok(F, [[-128.6, 117.4], [-122, 125], [-88, 124.6], [-83, 121.6], [-79.4, 116.6], [-78.5, 112], [-78.5, 73.5], [-87, 73.5], [-120, 74.6], [-129.5, 85]]), av = s.nok(F, [[-103.5, 114.6], [-89.4, 114.6], [-89.4, 98]]), G = s.yer(F, -76, 95) + 0.15, y0 = s.taban(n)[0] - 1, T = G + 14.95 * O;
  s.avlulu(n, [av], y0, T, { renk: BEYAZ, dam: DAM, par: 0.7, yok: [0], avTaban: ['#7d4a3c', G + 1], avYuz: avlu(s, G + 0.4), yuz: (yl, i) => {
    const L = yl.L; if (i === 1) { s.cephe4(yl, 0.5, L - 0.5, G, 'pppppppp', { klima: 0.05 }); s.ayak4(yl, 0, G); s.ayak4(yl, L, G); }
    else if (i === 5) { // otoparka bakan ana yüz
      s.cephe4(yl, 0.4, L - 0.4, G, 'ppppppppp', { klima: 0.05 }); s.ayak4(yl, 0, G); s.ayak4(yl, L, G); const yk = { ...yl, k: (u, d = 0) => yl.k(u, d + 0.5) }; s.cita(s.K, 'duz', '#c6c4ba', yk, L / 2 - 6.4, L / 2 + 6.4, G + 10.85 * O, G + 10.85 * O + 1.15, 0, 0.14, ''); s.yaz(yk, L / 2, G + 10.85 * O + 0.2, 0.74, 'ilah', '#3a3d42', { d: 0.18, sik: 5.2 / s.yaziEn('ilah', 0.74) });
      const e0 = 1.4, e1 = 26, m = s.K.g('metal', '#a3a6a5', 'aynen'), N = 6; for (let k = 0; k < N; k++) { const a = ara(e0, e1, k / N), b = ara(e0, e1, (k + 1) / N); m.dort(q3(yl, a, 0.1, G + 3.75), q3(yl, b, 0.1, G + 3.75), q3(yl, b, 4.4, G + 3.2), q3(yl, a, 4.4, G + 3.2), [0, 1, 0]); m.dort(q3(yl, a, 0.1, G + 3.65), q3(yl, b, 0.1, G + 3.65), q3(yl, b, 4.4, G + 3.1), q3(yl, a, 4.4, G + 3.1), [0, -1, 0]); } s.cita(s.K, 'metal', '#73777a', yl, e0, e1, G + 2.95, G + 3.3, 4.35, 4.5, ''); for (let k = 0; k <= N; k++) { const p = yl.k(ara(e0 + 0.2, e1 - 0.2, k / N), 4.2); s.cubuk(s.I.g('metal', '#6a6e70', 'aynen'), [p[0], G - 0.4, p[1]], [p[0], G + 3.1, p[1]], 0.13); s.y.engel(p[0], p[1], 0.25, 0.25, G + 3); if (k % 2) s.spot(p[0], G + 3, p[1], 3.2); }
      s.perde(yl, 11, 16.6, G + 0.05, G + 2.9, { en: 1.4, boy: 2.8, renk: '#5d6163', k: CU.lobi, oran: 0.9, d: 0.09 });
    } else if (i === 7) { s.cephe4(yl, 0.4, L - 0.4, G + 0.8, 'pppppppp', { klima: 0.1 }); s.ayak4(yl, L, G + 0.8); } else if (i === 9) { s.cephe4(yl, 0.4, L - 0.4, G + 1.4, 'pppppppp', { klima: 0.1 }); s.ayak4(yl, 0, G + 1.4); }
    else if (i === 0) merdiven(s, yl, G, y0); else if (i === 2 || i === 3) { // köşe cumbası: her katta geniş pencere, altta maden alınlıklı giriş
      s.seri(yl, kat(G, [1, 1.1, 2.7], [2, 1.1, 2.7], [3, 1.1, 2.7]).map(([a, b]) => [0.9, L - 0.7, a, b]), { hucre: 1.1 }); s.perde(yl, 0.5, L - 0.5, G + 0.05, G + 2.5, { en: 1.3, boy: 2.4, renk: '#8d9290', k: CU.lobi, oran: 0.8, d: 0.06 });
    } else s.sagir4(yl, G);
  } });
  { // köşe girişinin alınlığı
    const l = s.nok(F, [[-88.6, 124.9], [-83, 122], [-79, 116.8], [-78, 111]]); s.kusak(s.K, 'metal', '#82878a', l, G + 2.75, G + 3.755, 0, 1.7, { kapali: false, yon: -1, yuzler: 'dis ust alt' }); const y = s.kaydir(l, -1.71); for (let i = 1; i < y.length; i++) { const p = y[i - 1], q = y[i], L = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.round(L / 1.1); for (let k = 1; k < m; k++) { const x = ara(p[0], q[0], k / m), z = ara(p[1], q[1], k / m); s.cubuk(s.I.g('duz', '#5f6467', 'aynen'), [x, G + 2.78, z], [x, G + 3.752, z], 0.04); } }
  }
  { // damda dönük duran kırmızı kiremitli salon çatısı, merdiven kulesi, maden kubbe
    const c = s.nok(F, [[-106, 114], [-119.5, 101], [-104.5, 84.5], [-91, 97]]), m = s.nok(F, [[-112.7, 107.5], [-97.8, 90.8]]), t = T - 0.5, q = (p, y) => [p[0], y, p[1]], K = s.K.g('kiremit', KIREMIT, 'aynen'), u = [c[1][0] - c[0][0], c[1][1] - c[0][1]], L = Math.hypot(c[2][0] - c[1][0], c[2][1] - c[1][1]) / 3; for (const [a, b, s_] of [[c[1], c[2], 1], [c[0], c[3], -1]]) K.dort(q(a, t), q(b, t), q(m[1], t + 3.2), q(m[0], t + 3.2), [u[0] * s_ * 0.05, 1, u[1] * s_ * 0.05], [[0, 0], [L, 0], [L, 3.4], [0, 3.4]]); const D = s.K.g('duz', BEYAZ, 'aynen'); D.uc(q(c[0], t), q(c[1], t), q(m[0], t + 3.2), [-1, 0, -1]); D.uc(q(c[3], t), q(c[2], t), q(m[1], t + 3.2), [1, 0, 1]); s.yapi(F.dort(-95, -84.4, 107, 115.4), T - 0.7, T + 2.4, { renk: BEYAZ, dam: DAM, par: 0.25, engel: false }); { const p = F.f(-116.5, 89.5); s.kubbe(s.K, p[0], T - 0.6, p[1], 3.8, 2.1, { renk: '#8d9293', mal: 'duz', kasnak: 0.7, kRenk: '#a7a59c', n: 18 }); }
    s.bacalar(F, [[-84, 80], [-84, 88], [-84, 96], [-100, 78], [-112, 78], [-124, 92], [-124, 100], [-124, 108], [-112, 121]], T - 0.7); s.cubuk(s.I.g('metal', '#6b6f70', 'aynen'), [...F.f(-88, 113)].flatMap((v, i) => i ? [T + 2.4, v] : [v]), [...F.f(-88, 113)].flatMap((v, i) => i ? [T + 5, v] : [v]), 0.07);
  }
  return G;
}
/** Kuzey köşesindeki açık merdiven: koyu boz ayaklar arasında kat kat dönen beyaz kollar */
function merdiven(s, yl, G, y0) {
  const L = yl.L, a = 1.9, b = L - 2.1, T = G + 14.95 * O, U = G + 13.7 * O; for (const [u, v, y, w] of [[0, a, y0, T], [b, L, y0, T], [a, b, U, T], [a, b, y0, G]]) s.yuzM(s.K, 'duz', BOZ, yl, u, v, y, w); s.cita(s.K, 'duz', BOZ, yl, a - 0.5, a + 0.5, y0, U, 0, 0.5, ''); s.cita(s.K, 'duz', BOZ, yl, b - 0.5, b + 0.5, y0, U, 0, 0.5, ''); s.cita(s.K, 'duz', BOZ, yl, -0.05, L + 0.05, T - 0.85, T + 0.02, -0.34, 0.56, '');
  s.acikMerdiven(yl, a + 0.3, b - 0.3, [G, G + 3.7 * O, G + 7.4 * O, G + 11.1 * O, U], { der: 3, ic: '#8f8d86', kor: '#c6c4bb' });
}

function egitim(s) {
  const F = s.eksen(15), n = s.nok(F, [[-87, 73], [-79.5, 73], [-79.5, 80.5], [-50, 80.5], [-49, 73], [-43, 68], [-37.5, 69], [-37.5, 42], [-47, 41.5], [-46, 30.5], [-76.5, 30.5], [-78, 42], [-87, 42.5]]), av = s.nok(F, [[-75, 66], [-72, 69], [-51, 69], [-49.5, 63], [-49.5, 46], [-52, 43], [-72, 43], [-76, 47]]), G = s.yer(F, -60, 83) + 0.35, y0 = s.taban(n)[0] - 1, T = G + 14.95 * O;
  s.avlulu(n, [av], y0, T, { renk: BEYAZ, dam: DAM, par: 0.7, avTaban: ['#7d4a3c', G + 0.8], avYuz: avlu(s, G + 0.4), yuz: (yl, i) => {
    const L = yl.L; if (i === 2) { s.cephe4(yl, 0.4, L - 0.4, G, 'ppppppp', { klima: 0.05 }); s.ayak4(yl, 0, G); s.ayak4(yl, L, G); s.perde(yl, L / 2 - 2, L / 2 + 2, G + 0.05, G + 2.8, { en: 1.35, boy: 2.7, renk: '#5d6163', k: CU.lobi, oran: 0.9, d: 0.1 }); s.cita(s.K, 'metal', '#82878a', yl, L / 2 - 3, L / 2 + 3, G + 2.95, G + 3.6, 0, 2, ''); s.yaz(yl, L / 2, G + 3.05, 0.42, 'egit', '#d6d4ca', { d: 2.05 }); for (const u of [L / 2 - 2.7, L / 2 + 2.7]) { const k = yl.k(u, 1.8); s.cubuk(s.I.g('metal', '#6a6e70', 'aynen'), [k[0], G - 0.3, k[1]], [k[0], G + 3, k[1]], 0.14); } { const k = yl.k(L / 2, 1.2); s.spot(k[0], G + 2.9, k[1], 3.4); } }
    else if (i === 6 || i === 9 || i === 12) { s.cephe4(yl, 0.4, L - 0.4, G + (i === 12 ? 1 : i === 9 ? 0.4 : 0), 'pppppp', { klima: 0.08 }); s.ayak4(yl, 0, G); s.ayak4(yl, L, G); } else { s.sagir4(yl, G); if (L > 6 && i !== 1) s.seri(yl, kat(G, ...[0, 1, 2, 3].map(k => [k, 1.05, 2.65])).map(([a, b]) => [L / 2 - 1.8, L / 2 + 1.8, a, b])); }
  } });
  s.yapi(F.dort(-83, -77, 32, 42), y0, T + 2.2, { renk: BEYAZ, dam: DAM, par: 0.3, yuz: (yl, i) => { if (i === 3 || i === 0) s.seri(yl, kat(G, ...[0, 1, 2, 3].map(k => [k, 2.4, 3.8])).map(([a, b]) => [yl.L / 2 - 1.2, yl.L / 2 + 1.2, a, b])); } }); s.bacalar(F, [[-82, 50], [-82, 60], [-82, 68], [-66, 76], [-56, 76], [-43, 48], [-43, 58], [-56, 36], [-68, 36]], T - 0.7); return G;
}

export function kur() {
  const s = new Bati(38.02723, 32.50674, 6221), F = s.eksen(0), n = l => s.nok(F, l), q = (a, b) => F.f(a, b), gk = (a0, a1, b0, b1) => F.dort(a0, a1, b0, b1), cim = (l, renk = Z.cim, o = {}) => s.cimlik(l, { ek: 0.1, renk, bordur: false, ...o }); s.B4 = { duvar: BEYAZ, dik: BOZ, dikK: '#4a4c50', tas: '#8b8983', boy: O };
  ilahiyat(s); egitim(s);
  { // arkadaki beyaz sac salonlar ve set
    const f = s.eksen(6), G = s.yer(f, -110, 54) + 0.2; s.semer(f, -121.5, -100, 46, 54, 62, G + 5, G + 6.6, G + 5, '#a9aaa4', { mal: SIVA(), duvar: '#b4b1a6', alt: G - 1, sac: 0.3 }); s.engel(f, -121.5, -100, 46, 62, G + 5); s.yapi(f.dort(-126, -121.5, 43.5, 62), G - 1, G + 3.6, { renk: '#b4b1a6', dam: '#a5a49c', par: 0.1 }); s.yapi(gk(-134, -109, 63.6, 70), G - 1, G + 0.9, { renk: '#97938a', dam: '#a09c92', par: 0.02 }); const yl = f.yuz('D', -121.5, -100, 46, 62); s.seri(yl, [[1.6, 5, G + 1.4, G + 2.8], [11, 14.4, G + 1.4, G + 2.8]]); s.goz(s.K, s.secCam(1), yl, 6.6, 9.4, G, G + 2.7, CU.kapi, 0.05); }

  // ---------- büyük otopark ----------
  s.meydan(n([[-73.6, 84], [-73.6, 121.4], [2, 121.4], [16, 124.4], [28, 120], [40, 107], [46.6, 90], [48.6, 82.6], [-73.6, 82.6]]), Z.parke, { ek: 0.17, tur: 'parke', don: PI / 4 }); s.meydan(n([[-78, 82], [-73.6, 82], [-73.6, 119], [-78.6, 119], [-81.6, 117]]), PLAK, { ek: 0.19, tur: 'plak' }); s.duba(n([[-71.6, 87], [-71.6, 118]]), 3.2, { renk: '#8d3a22' });
  for (const [b, a0, a1] of [[91.4, -66, 25], [102.6, -63, 22], [109.8, -63, -3], [119, -61, -6]]) { s.sira(q(a0, b), q(a1, b), 45, 0.88, { ek: 0.18, cizgi: false }); if (b < 110) s.serit2(n([[a0, b - 2.5], [a1, b - 2.5]]), 0.12, '#b5a06a', { ek: 0.205, P: s.I }); }
  for (const [a, b, d] of [[18, 118.4, 0], [21.4, 115.4, 0], [24.6, 112, 0], [27.4, 108.4, 0], [30, 104.8, 0], [32.4, 101, 0], [34.4, 97.2, 0], [36.2, 93.2, 0]]) s.arac(...q(a, b), PI / 4 + 0.62 + d, undefined, undefined, 0.18); for (const [a, b] of [[8, 121.6], [11.6, 120.4], [9, 112.4], [13, 106.8]]) s.arac(...q(a, b), PI / 4 + 1.4, undefined, undefined, 0.18);
  for (const [a, b] of [[-40, 96.8], [0, 96.8], [-40, 114.6], [4, 115.6], [34, 88]]) s.lamba(...q(a, b), 'tek', { don: PI / 4 });
  // ---------- Kazım Karabekir Caddesi'nin fakülte yanı ----------
  s.yolKenar([BT(-212, 128.6), BT(-120, 128.6), BT(-20, 128.4), BT(6, 127.6)], { en: 2.7, sari: false }); cim(n([[-79, 122], [-73.6, 121.4], [2, 121.4], [12, 124.8], [6, 127.4], [-79, 127.6]]), '#50552e', { ek: 0.14 }); s.calilik(n([[-79, 126.2], [-2, 126]]), 1.1, 1.25, '#3b4a22', '#8f9a6a');
  s.agacSira([BT(-70, 123.4), BT(-4, 123.2)], 4.7, 8.6, 'cam', AGAC.cam); for (const [a, h, t] of [[-72, 7, 'sedir'], [-61, 5.6, 'sedir'], [-32, 6, 'mazi'], [-8, 6.6, 'sedir'], [2, 7.4, 'cam']]) s.agaclar([[...BT(a, 125), h, 'cam', AGAC[t]]]);
  s.parmaklik(n([[-142, 126.6], [-81, 126.4]]), { alt: 0.55, boy: 1.05, renk: '#b08a2c', duvar: '#8d8778', egik: 0.16 }); cim(n([[-150, 127.2], [-81, 127.2], [-81, 123], [-122, 126], [-131, 118], [-150, 118]]), '#5b5a34', { ek: 0.11 }); for (const a of [-137, -108, -96, -86]) s.agaclar([[...BT(a, 125.7), 1.7, 'cali', { renk: '#4d6230' }]]); s.agaclar([[...BT(-83, 125.4), 5, 'cinar', AGAC.erik], [...BT(-79.6, 124.4), 7.4, 'cam', AGAC.sedir]]);
  for (let a = -200; a < 0; a += 28) s.yolLamba(...q(a, 129.6), -PI / 4, { boy: 8.6 }); s.copTas(...q(-146, 128.8)); s.copTas(...q(-60, 128.8));
  // batı yamacı ve bloklar arası
  cim(n([[-212, 127.4], [-150, 127.4], [-150, 118], [-132, 117], [-132, 84], [-122, 73], [-136, 73], [-136, 42], [-128, 42], [-128, 30], [-150, 30], [-212, 96]]), '#5f5a35'); cim(n([[-109, 70], [-98.6, 70], [-98.6, 73], [-88.4, 72.6], [-88.4, 41], [-79, 41], [-78, 29], [-45, 29], [-45, 0], [-76, -1], [-98, 6], [-98, 45], [-99, 62], [-109, 63]]), '#5a5832'); s.serit2(n([[-90, 72], [-90, 40], [-80.4, 28], [-46, 28]]), 1.8, PLAK, { ek: 0.19, tur: 'plak' });
  s.serp([BT(-208, 126), BT(-152, 126), BT(-136, 114), BT(-136, 76), BT(-140, 34), BT(-150, 34), BT(-206, 98)], 9, [[4, 'cam', 7.4, AGAC.cam], [3, 'cam', 6.8, AGAC.sedir], [2, 'cinar', 6.4, AGAC.akasya], [3, null]]); s.serp([BT(-97, 7), BT(-78, 2), BT(-48, 1), BT(-48, 26), BT(-80, 26), BT(-96, 40)], 7, [[3, 'cam', 7, AGAC.cam], [3, 'cinar', 6.6, AGAC.akasya], [2, 'cam', 6, AGAC.sedir], [2, null]]);
  s.meydan(n([[-78, 82], [-48, 82.4], [-47, 74], [-42, 70], [-36, 71], [-36, 82.6], [48.6, 82.6], [48.6, 85.6], [-73.6, 85.6]]), PLAK, { ek: 0.185, tur: 'plak' });
  { // göbekli kavşak: ortada yuvarlak ada, iki damla ada
    const c = BT(33.2, 130.8), y = (r, m) => Array.from({ length: m }, (_, i) => [c[0] + Math.cos(i / m * 2 * PI) * r, c[1] + Math.sin(i / m * 2 * PI) * r]); s.ada(y(6.2, 20), '#9a6350', Z.bordur); s.ser(s.K, 'cim', '#55652f', s.W(y(4.2, 16)), 0.38, { yolda: true }); const [x, z] = s.w(...c); for (let i = 0; i < 9; i++) { const t = i / 9 * 2 * PI, r = i % 3 ? 2.6 : 1.4; s.y.ince(() => s.y.agac(x + Math.cos(t) * r, z + Math.sin(t) * r, 1.1 + (i % 2) * 0.4, 'cali', { y: s.h(x, z) + 0.3, renk: i % 2 ? '#7f4a3a' : '#5b6e34' })); }
  }
  return s.bitir();
}
