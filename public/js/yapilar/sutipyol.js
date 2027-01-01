// Tıp Fakültesi'nin önündeki parke cadde: iki yanı eğik park yerli yol, alçak duvarlı bahçe şeridi, yaya yolunun kuzey yarısı, çalı çitli ağaç şeridi ve tramvay geçidi.
// Kaynak: uydu görüntüsü ve Sokak Görünümü (38.02235,32.51216 üç yön · 38.02205,32.51253 · 38.02263,32.51181 · 38.02141,32.51336 · 38.02187,32.51277). Tahmin: kamelyaların tam yeri, güneydoğu ucundaki çimenlik.
import { ara, Cer, LEDM, ledNokta, PI } from './su-ortak.js';
import { AGAC, DON as g, DONK as gk, Saglik } from './sutip-ortak.js';

export const OSM = [], AGAC_YOK = 0;
const c = (a, b, u, v, uz) => [...g(a, b), ...g(u, v), uz];
export const PARK_YOK = [c(-14, 241, 312, 241, 13), c(-8, 201.5, 128, 201.5, 7)];
export const LAMBA_YOK = [c(-8, 241, 300, 240, 9)];
const YOL = '#8c7b72', YAYA = '#8e776b', KALDIRIM = '#8d8079', PEMBE = '#957064', CIM = '#4d5f2c', KURU = '#5e612f', DUVAR = '#a5937c', ACIK = '#9d9185', D45 = PI / 4;
/** Caddenin açıldığı yerler: bahçe patikaları ve tramvay geçidi (a) */
const GEC = [[43.6, 47.4], [128.4, 132]], TRAMVAY = [161.8, 168.4], SON = 300;

export function kur() {
  const s = new Saglik(38.0217, 32.51312, 9177), W = l => s.W(l), w = (a, b) => s.w(...g(a, b)), agac = l => s.agaclar(l.map(([a, b, ...k]) => [...g(a, b), ...k])), r = () => s.r();

  // ---------- yaya yolunun kuzey yarısı ----------
  s.yolKapla([g(-12, 201.5), g(128, 201.5)], 7.2, YAYA, 4); s.meydan(W(gk(-15.1, 128, 196.6, 208.6)), YAYA, { ek: 0.155, tur: 'parke', don: -D45 });
  for (const b of [196.5, 208.7]) s.duvar(s.I, 'duz', '#9b9285', [w(-4, b), w(128, b)], 0.2, 0, 0.3);
  for (let a = 4; a < 124; a += 26) { s.lamba(...w(a, 207.6), 'cift', { don: D45 + PI / 2, boy: 7.4 }); s.yolBank(...w(a + 9, 207.4), PI / 4 * 3 + PI); s.copTas(...w(a + 11, 207.5)); }
  s.turuncu([w(-9.4, 197.4), w(-9.4, 207.8)], 2.1); s.calilik([w(4, 195.4), w(48, 195.4)], 1, 0.8); s.calilik([w(100, 195.2), w(128, 195.2)], 1, 0.8);

  // ---------- bahçe şeridi ----------
  s.cimlik(W(gk(-4, 150, 209, 230.4)), { ek: 0.1, renk: CIM });
  { // alçak taş duvar: Celal Bayar Caddesi'nden döner, patikalarda açılır
    const parca = (p, q) => { s.duvar(s.K, 'duz', DUVAR, [p, q], 0.42, 0, 0.78, { engel: 1, adim: 14 }); s.duvar(s.I, 'duz', '#b3a28b', [p, q], 0.5, 0.78, 0.85); };
    parca(w(-4.2, 209.4), w(-4.2, 231)); let a = -4.2; for (const [x, y] of [...GEC, [150, 150]]) { parca(w(a, 231), w(x, 231)); a = y; } }
  // patikalar, kamelyalı küçük meydanlar
  const KAM = [[8.4, 213.4, 4.2], [30, 217.4, 5], [52.6, 220.4, 4.6], [100, 215.4, 4.8], [136.4, 217, 4.6]];
  for (const [x, y] of GEC) { s.serit2([w((x + y) / 2, 208.8), w((x + y) / 2, 231.2)], y - x - 0.4, '#a08f7f', { ek: 0.165 }); for (const e of [x - 0.1, y + 0.1]) s.duvar(s.I, 'duz', '#8f8779', [w(e, 209), w(e, 230.7)], 0.14, 0, 0.3); }
  { const l = [[8.4, 213.4], [19, 213], [30, 217.4], [41, 219.6], [52.6, 220.4], [66, 217], [82, 214.6], [100, 215.4], [118, 217.6], [136.4, 217], [150, 215]].map(([a, b]) => w(a, b)); s.serit2(l, 1.9, '#a08f7f', { ek: 0.135 }); }
  for (const [a, b, R] of KAM) { const p = w(a, b); s.meydan(s.yay(...p, R, 0, 360, 14), '#a89a86', { ek: 0.2, tur: 'parke', don: D45 }); s.duvar(s.I, 'duz', '#8f8779', s.yay(...p, R + 0.05, 0, 360, 14), 0.16, 0, 0.32, { kapali: true }); s.kamelya(...p); }
  for (const [a, b, d] of [[15, 214.8, 1], [24, 212.6, 3], [37.4, 220.8, 1], [60, 221.4, 1], [70, 214.4, 3], [80, 217, 1], [90, 212.8, 3], [109, 218.8, 1], [120, 215.4, 3], [142, 220.4, 1]]) s.yolBank(...w(a, b), d * PI / 4);
  for (const [a, b] of [[22, 215.6], [49, 214.6], [74, 218], [94, 219], [112, 214.6], [126.6, 221]]) s.copCelik(...w(a, b), 0);
  for (const [a, b] of [[0, 219], [17.6, 219], [41.8, 213], [63, 222.4], [87, 218.6], [106, 211.6], [126.4, 213.4], [146, 222]]) s.kureLamba(...w(a, b), D45);
  agac([[1.6, 224.4, 5.8, 'cinar', AGAC.erik], [-1, 213.6, 5, 'cinar', AGAC.erik], [17.4, 221.4, 4.4, 'cam', AGAC.cam], [19.6, 220.4, 4.8, 'cam', AGAC.cam], [12.4, 218.6, 4.4, 'cinar', AGAC.akasya], [22, 211, 7.8, 'cam', AGAC.sedir], [35.6, 226.6, 10.8, 'cinar', AGAC.kavak], [39.4, 225.4, 11.4, 'cinar', AGAC.kavak], [13, 210.6, 4.2, 'cinar', AGAC.erik], [36, 211.6, 7.8, 'cam', AGAC.sedir], [46.6 + 4, 212.6, 5.2, 'cinar', AGAC.akasya],
    [58.6, 226, 6.6, 'cinar', AGAC.disbudak], [61, 212.4, 8, 'cam', AGAC.sedir], [69.4, 224.6, 8.6, 'cam', AGAC.sedir], [75.6, 210.6, 7, 'cam', AGAC.sedir], [83.4, 210.6, 7.6, 'cam', AGAC.sedir], [94, 210.4, 7.8, 'cam', AGAC.sedir], [105.8, 210.6, 7.2, 'cam', AGAC.sedir], [96.4, 225.6, 5, 'cinar', AGAC.erik], [107.6, 224.6, 7.6, 'cam', AGAC.sedir], [113.6, 211.4, 5.4, 'cinar', AGAC.akasya],
    [117.4, 225, 8.4, 'cam', AGAC.sedir], [124, 226.6, 6, 'cinar', AGAC.disbudak], [122, 211, 7.4, 'cam', AGAC.sedir], [139, 226.4, 7.8, 'cam', AGAC.sedir], [144.4, 212.4, 5.4, 'cinar', AGAC.erik], [147.6, 227, 6.2, 'cinar', AGAC.akasya]]);
  for (const [a, b, u, v] of [[-2.6, 229.4, 12, 229.4], [55, 229.4, 72, 229.4], [102, 229.4, 116, 229.4]]) s.calilik([w(a, b), w(u, v)], 0.8, 0.6, 'yaprak', '#6d7040');
  { const p = w(4.6, 218.6), k = s.h(...p); s.sil(s.I.g('duz', '#7c6b57', 'aynen'), p[0], k + 0.1, p[1], 0.72, 0.4, 0.62, 7, true); s.y.engel(...p, 1.2, 1.2, k + 0.8); }

  // ---------- duvar önü kaldırımı ----------
  s.meydan(W(gk(-8.4, 150, 231.2, 234.9)), KALDIRIM, { ek: 0.17, tur: 'parke', don: -D45 }); s.meydan(W(gk(-15.1, -4.5, 205.4, 231.2)), PEMBE, { ek: 0.17, tur: 'parke', don: D45 }); s.meydan(W([g(-15.1, 231.2), g(-8.4, 231.2), g(-8.4, 234.9), g(-12.6, 234.9), g(-15.1, 232.6)]), PEMBE, { ek: 0.17, tur: 'parke', don: D45 });
  s.serit2([w(-10.4, 209.4), w(-10.4, 231.6)], 0.36, '#b08f35', { ek: 0.2, P: s.I }); s.duvar(s.I, 'duz', '#8c8478', [w(-15.1, 205.4), w(-15.1, 232.6), w(-12.6, 234.9), w(SON, 234.9)], 0.22, 0, 0.27);
  for (let a = 1; a < 150; a += 9) { if (GEC.some(([x, y]) => a > x - 2.4 && a < y + 2.4)) continue; const p = w(a, 232.2); s.disk(s.I.g('duz', '#4a3b28', 'aynen'), p[0], s.h(...p) + 0.25, p[1], 0.6, 8); agac([[a, 232.2, 8 + r() * 1.8, 'cinar', a % 3 < 1 ? AGAC.disbudak : AGAC.akasya]]); }
  // çift kollu beton direkler (yalnız bahçe yanında), afiş panoları, köşedeki ışıklar
  for (let a = 3; a < SON - 6; a += 30) { const p = w(a, 234.2); s.sil(s.I.g('duz', '#9b978c', 'aynen'), p[0], s.h(...p) + 0.1, p[1], 0.17, 0.13, 3.2, 8); s.direk(...p, 9, { kol: 2, don: -D45, renk: '#8f9390', isik: '#ffdca8' }); s.y.engel(...p, 0.34, 0.34, s.h(...p) + 6); }
  const afis = (a, b, don) => { const F = s.cer(don, ...g(a, b)), k = s.h(...w(a, b)) + 0.2; for (const e of [-0.68, 0.68]) s.kutu(s.I, 'duz', '#26292b', F, e - 0.05, e + 0.05, -0.05, 0.05, k - 0.1, k + 2.6); s.kutu(s.K, 'duz', '#2b2f31', F, -0.72, 0.72, -0.09, 0.09, k + 0.62, k + 2.62, { alt: true }); for (const t of 'KG') { const y = F.yuz(t, -0.72, 0.72, -0.09, 0.09); s.yuz(s.I, 'duz', '#a9aca4', y, 0.08, 1.36, k + 0.72, k + 2.52, 0.012); } s.y.engel(...w(a, b), 1.5, 0.3, k + 2.6, -don * PI / 180); };
  afis(-6.6, 229.6, 45); afis(-1.4, 233.6, 135); afis(38.6, 228.8, 135); afis(110, 233.4, 135);
  { const p = w(-7.2, 231.8), k = s.h(...p) + 0.2; s.sil(s.K.g('duz', '#b3a68c', 'aynen'), p[0], k, p[1], 0.42, 0.42, 2.1, 10); s.sil(s.K.g('duz', '#8f826b', 'aynen'), p[0], k + 2.1, p[1], 0.56, 0.2, 0.28, 10, true); s.y.engel(...p, 0.9, 0.9, k + 2.3); }
  /** Trafik ışığı: koyu direk, üç gözlü kafa; don: baktığı yön (oyun derecesi, doğudan saat yönünde) */
  const isikli = (a, b, don, yanan) => { const p = w(a, b), k = s.h(...p) + 0.2, F = new Cer(don * PI / 180, ...p); s.sil(s.K.g('duz', '#23302a', 'aynen'), p[0], k, p[1], 0.085, 0.07, 3.3, 8); s.kutu(s.K, 'duz', '#1b1e1d', F, 0.06, 0.28, -0.17, 0.17, k + 2.35, k + 3.35, { alt: true }); ['#5a1712', '#5b4313', '#123d22'].forEach((renk, i) => { const y = k + 3.18 - i * 0.32, q = F.f(0.285, 0); s.kutu(s.I, 'duz', renk, F, 0.28, 0.3, -0.105, 0.105, y - 0.105, y + 0.105); if (i === yanan) ledNokta(s.L.g(LEDM(), ['#ff4a32', '#ffb43a', '#3cd07a'][i], 'aynen'), [q[0], y, q[1]], [Math.cos(don * PI / 180), 0, Math.sin(don * PI / 180)], 0.4); }); s.y.engel(...p, 0.24, 0.24, k + 3.3); };
  isikli(-10.6, 230.4, 225, 0); isikli(-7.4, 234.1, 225, 0); isikli(-7.4, 253, 225, 0); isikli(-11.4, 208.2, 225, 2);

  // ---------- parke cadde ve eğik park sıraları ----------
  s.yolKapla([g(-11.4, 243.3), g(SON, 243.3)], 16.4, YOL, 3); s.yolAlan([g(SON, 235.1), g(310.9, 235.1), g(321.2, 225.2), g(329.4, 226.6), g(316.4, 243.4), g(312, 251.5), g(SON, 251.5)], YOL, 3, -D45);
  { const cz = (a, b, u, v, en, renk = ACIK) => { const n = Math.max(1, Math.round(Math.hypot(u - a, v - b) / 14)); for (let i = 0; i < n; i++) s.yolSerit(w(ara(a, u, i / n), ara(b, v, i / n)), w(ara(a, u, (i + 1) / n), ara(b, v, (i + 1) / n)), en, renk); };
    for (const b of [240.7, 245.9]) cz(-8, b, SON - 2, b, 0.42);
    for (let a = 4; a < SON - 10; a += 9) { cz(a, 246.4, a + 3, 247.5, 0.2); cz(a + 3, 247.5, a + 6, 247.5, 0.2); cz(a + 6, 247.5, a + 9, 246.4, 0.2); }
    const bos = [...GEC, [TRAMVAY[0] - 1, TRAMVAY[1] + 1], [-20, 2], [SON - 9, SON + 5]], parcala = f => { let a = 2; for (const [x, y] of bos.filter(q => q[0] > 0).sort((p, q) => p[0] - q[0])) { if (x - a > 6) f(a + 1.4, x - 1.6); a = y; } };
    parcala((a0, a1) => { s.sira(w(a0, 238.1), w(a1, 238.1), 0, 0.88, { en: 3.55, ek: 0.225, cizgi: false }); s.sira(w(a0, 248.7), w(a1, 248.7), 0, 0.84, { en: 3.55, ek: 0.225, cizgi: false }); }); }

  // ---------- çalı çit, karışık ağaç şeridi, tramvay geçidi ----------
  const IKI = [[-6, TRAMVAY[0]], [TRAMVAY[1], SON]];
  for (const [a0, a1] of IKI) {
    s.duvar(s.I, 'duz', '#aba598', [w(a0, 251.8), w(a1, 251.8)], 0.26, 0, 0.36); s.cimlik(W(gk(a0, a1, 251.9, 262.6)), { ek: 0.09, renk: KURU, bordur: false });
    s.calilik([w(a0 + 1.5, 252.8), w(a1 - 1.5, 252.8)], 1.25, 0.72); for (let a = a0 + 14; a < a1 - 6; a += 21 + r() * 6) s.calilik([w(a, 252.9), w(a + 2.1, 252.9)], 1.7, 1.25);
    // önde ladin ve sedir, aralarında çınar yapraklı ağaçlar; arkada çam
    for (let a = a0 + 3, i = 0; a < a1 - 1.5; a += 5.2 + r() * 1.4, i++) { const k = Math.min(Math.abs(a - TRAMVAY[0]), Math.abs(a - TRAMVAY[1])) < 17 ? r() * 0.4 : r(); /* geçidin iki yanı ladin kümesi */ agac([[a, 255.6 + r() * 1.2, k < 0.52 ? 9 + r() * 3 : 7.4 + r() * 2, k < 0.74 ? 'cam' : 'cinar', k < 0.4 ? AGAC.sedir : k < 0.52 ? AGAC.yasli : k < 0.74 ? AGAC.cam : k < 0.88 ? AGAC.disbudak : AGAC.akasya]]); if (i % 3) agac([[a + 2.4 + r(), 259.8 + r() * 1.4, 6.6 + r() * 2.6, k < 0.62 ? 'cam' : 'cinar', k < 0.62 ? AGAC.cam : k < 0.82 ? AGAC.genis : AGAC.kestane]]); }
  }
  { const [a0, a1] = TRAMVAY; s.meydan(W([g(a0 - 1.8, 251.3), g(a1 + 1.8, 251.3), g(a1, 254), g(a1, 262.6), g(a0, 262.6), g(a0, 254)]), YOL, { ek: 0.2, tur: 'parke', don: -D45 }); for (const [a, e] of [[a0, -1], [a1, 1]]) { s.duvar(s.I, 'duz', '#aba598', [w(a + e * 1.8, 251.6), w(a, 254), w(a, 262.4)], 0.24, 0, 0.38); s.calilik([w(a + e * 1.2, 253.6), w(a + e * 1.2, 261.6)], 1.3, 0.95); } s.turuncu([w(a0 + 0.6, 261.8), w(a1 - 0.6, 261.8)], 1.7); }
  // rayın öte yanı ile çarşı arasındaki çim; güneydoğuda ağaçlı boşluk
  s.ser(s.K, 'cim', KURU, W(gk(-4, 312, 272.9, 276.2)), 0.03); s.ser(s.K, 'cim', KURU, W(gk(-4, 300, 268.6, 269.4)), 0.03);
  { const n = [g(184.8, 276.3), g(304, 276.3), [1427, -16500], [1427.4, -16595.4]]; s.ser(s.K, 'cim', CIM, W(n), 0.05); s.serp([g(192, 279), g(300, 279), [1422.6, -16502], [1423, -16592], [1362, -16592]], 7.4, [[3, 'cam', 7.4, AGAC.sedir], [2, 'cam', 6.8, AGAC.cam], [2, 'cinar', 6.2, AGAC.disbudak], [1, 'cinar', 5, AGAC.erik], [2.4, null, 0]]); }
  return s.bitir();
}
