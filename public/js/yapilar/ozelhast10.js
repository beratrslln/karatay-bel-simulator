// Binkonutlar'daki beş katlı özel hastane. Yerel eksen: u doğuya, v güneye. Doğuda Dosteli Caddesi, kuzeyde Zile Sokak.
// Taban: OSM w526253430. Cephe: yapının yayımlanmış dış cephe fotoğrafları (kuzeybatı, kuzey, doğu, akşam); çatı ve otoparklar uydu görüntüsünden.
// İki doğu-batı kanat, arasında cam ışıklıklı orta bölüm. Ten rengi levha cephe, krem düşey dikmeler, dörtlü mavi pencere; köşelerde petrol mavisi düz panolar, kuzey ve güney ortasında petrol mavisi düşey şerit.
// Doğuda iki krem çerçeveli çıkma; kuzey çıkmanın altı iki kat koyu cam ve gri mermer ayaklı ana giriş. Batıda saçaklı ACİL ve damı aşan ayna cam kütle. Üstte geri çekik altıncı kat.
// Gerçek binadaki marka, ad ve logo yazılmadı; yalnız "HASTANE" ve "ACİL".
// TAHMİN: güney yüzü (kuzeyin aynası sayıldı), batı yüzünün iç düzeni, kat yükseklikleri, geri çekik katın pencereleri.
import { ara, CIM, kut, LEVHA, ortu, parke, PI, TASL } from './beyhekim-ortak.js';
import { cepheYol, CIMR, dizi, Kh, pn, Q } from './kuzey-hastane-ortak.js';
export const OSM = ['w526253430'];
export const AGAC_YOK = 0.6;

const TEN = '#a88c64', KREM = '#c6bba2', PET = '#2b607c', MER = '#5f5850', F = 3.55, UST = 5 * F, PR = UST + 0.95, MV = [Q.mavi, Q.mavi, Q.maviStor], KC = [Q.camKoyu, Q.camKoyu, Q.cam];
const TABAN = [[-32.5, -14.8], [-24.9, -14.8], [-24.9, -26.4], [27.6, -26.4], [27.6, -19.5], [33, -19.5], [33, -9.8], [27.6, -9.8], [27.6, -2.1], [11.3, -2.1], [11.3, 1.2], [27.6, 1.2], [27.6, 8.9], [33, 8.9], [33, 18.6], [27.6, 18.6], [27.6, 25.5], [-24.9, 25.5], [-24.9, 13.9], [-32.5, 13.9]];

/** Dikmeli ızgara cephe: n göz, k0-k1 katları */
function izgara(B, a, b, yon, k0, k1, n, o = {}) {
  const yl = cepheYol(a, b, yon), w = yl.L / n, y0 = k0 ? k0 * F : -1, l = [], e = Math.min(1.8, (w - 0.95) / 2); for (let k = k0; k < k1; k++) for (let i = 0; i < n; i++) if (!(k === 0 && o.kapi === i)) l.push(pn(B, (i + 0.5) * w - e, (i + 0.5) * w + e, k * F + 0.95, k * F + 2.75, MV, 0.4)); else l.push(pn(B, (i + 0.5) * w - e, (i + 0.5) * w, 0.1, 2.75, Q.giris, 1), pn(B, (i + 0.5) * w, (i + 0.5) * w + e, 0.1, 2.75, Q.vitrin, 1));
  B.cephe(yl, y0, PR - 0.5, l, { renk: TEN, yanak: '#8d8069' }); for (let i = 0; i <= n; i++) B.serit(yl, Math.max(0, i * w - 0.36), Math.min(yl.L, i * w + 0.36), y0, PR - 0.5, 0.24, KREM, { alt: !!k0 }); for (let k = Math.max(1, k0); k < k1; k++) B.kusak(yl, 0, yl.L, k * F - 0.3, k * F - 0.16, '#8f7a5a', 0.03); B.serit(yl, 0, yl.L, PR - 0.55, PR, 0.36, KREM, { mal: LEVHA() }); if (k0) B.serit(yl, 0, yl.L, y0, y0 + 0.45, 0.28, KREM); return yl;
}
/** Petrol mavisi pano, krem çerçeveli */
function pano(B, a, b, yon, k0, o = {}) { const yl = cepheYol(a, b, yon), y0 = k0 ? k0 * F : -1, y1 = o.ust ?? PR; B.cephe(yl, y0, y1, [], { renk: PET }); if (o.sade) return yl; for (const [p, q] of [[0, 0.5], [yl.L - 0.5, yl.L]]) B.serit(yl, p, q, y0, y1, 0.26, KREM); B.serit(yl, 0.5, yl.L - 0.5, y1 - 0.75, y1, 0.26, KREM); if (k0) B.serit(yl, 0.5, yl.L - 0.5, y0, y0 + 0.45, 0.26, KREM); return yl; }
const camli = (B, a, b, yon, y0, y1, sut, sat, o = {}) => { const yl = cepheYol(a, b, yon); B.cephe(yl, o.dip ?? -1, y1, [...B.camYuz(yl, 0.1, yl.L - 0.1, y0, y1 - 0.1, sut, sat, o.p || KC, { yan: o.yan ?? 0.3 }), ...(o.ek || [])], { mal: 'duz', renk: '#3b4246', derin: 0.1, yanak: '#2f3538' }); return yl; };

/** Doğudaki krem çerçeveli çıkma: geniş pencereli ön yüz, dar pencereli yanlar */
function cikma(B, v0, v1, k0) {
  const u = 33, a = 27.6, on = cepheYol([u, v0], [u, v1], [1, 0]), L = on.L, y0 = k0 ? k0 * F : -1, l = []; for (let k = k0; k < 5; k++) l.push(pn(B, 1.9, L / 2, k * F + 0.95, k * F + 2.8, MV, 0.45), pn(B, L / 2, L - 1.9, k * F + 0.95, k * F + 2.8, MV, 0.45)); B.cephe(on, y0, PR, l, { renk: TEN, yanak: '#8d8069' }); for (const [p, q] of [[0, 1.3], [L - 1.3, L]]) B.serit(on, p, q, y0, PR, 0.3, KREM, { mal: LEVHA() }); B.serit(on, 1.3, L - 1.3, PR - 1.1, PR, 0.3, KREM, { mal: LEVHA() }); if (k0) B.serit(on, 1.3, L - 1.3, y0, y0 + 0.75, 0.3, KREM, { mal: LEVHA() });
  for (const [v, s] of [[v0, -1], [v1, 1]]) { const y = cepheYol([a, v], [u, v], [0, s]), m = []; for (let k = k0; k < 5; k++) m.push(pn(B, 1.6, 3.9, k * F + 0.95, k * F + 2.8, MV, 0.4)); B.cephe(y, y0, PR, m, { renk: TEN, yanak: '#8d8069' }); B.serit(y, y.L - 1.1, y.L + 0.3, y0, PR, 0.28, KREM, { mal: LEVHA() }); B.serit(y, 0, y.L - 1.1, PR - 0.8, PR, 0.28, KREM, { mal: LEVHA() }); }
}

function govde(B) {
  const { K, I } = B;
  // kuzey yüzü: solda beş, sağda yedi göz; arada petrol mavisi şerit
  izgara(B, [27.6, -26.4], [18.6, -26.4], [0, -1], 2, 5, 2); izgara(B, [18.6, -26.4], [6.5, -26.4], [0, -1], 0, 5, 3); izgara(B, [1.5, -26.4], [-24.9, -26.4], [0, -1], 0, 5, 7, { kapi: 5 });
  // güney yüzü
  izgara(B, [27.6, 25.5], [6.5, 25.5], [0, 1], 0, 5, 5); izgara(B, [1.5, 25.5], [-24.9, 25.5], [0, 1], 0, 5, 7, { kapi: 2 });
  for (const [v, s] of [[-26.4, -1], [25.5, 1]]) { const w = v + s * 1.1, T = PR + 0.5; const yl = pano(B, [1.5, w], [6.5, w], [0, s], 0, { sade: 1, ust: T }); for (const [u, y] of [[1.5, -1], [6.5, 1]]) B.cephe(cepheYol([u, v], [u, w], [y, 0]), -1, T, [], { renk: PET }); B.tabla([[1.3, Math.min(v, w) - (s < 0 ? 0.2 : 0)], [6.7, Math.min(v, w) - (s < 0 ? 0.2 : 0)], [6.7, Math.max(v, w) + (s > 0 ? 0.2 : 0)], [1.3, Math.max(v, w) + (s > 0 ? 0.2 : 0)]], T, T + 0.3, KREM); for (const [p, q] of [[0.15, 0.4], [4.6, 4.85]]) B.serit(yl, p, q, 0.4, T, 0.1, KREM); B.dikey(yl, 2.5, 15.6, 1.35, 1, 0.14);
    // damda asansör kulesi ve kırmızı yazı
    const c = v - s * 1.2, d = v - s * 6.4; B.kutu(0.6, 7.4, Math.min(c, d), Math.max(c, d), UST, PR + 3.5, LEVHA(), PET); B.levha(K.g('duz', '#8a8b87'), [[0.6, Math.min(c, d)], [7.4, Math.min(c, d)], [7.4, Math.max(c, d)], [0.6, Math.max(c, d)]], PR + 3.51, 1); B.eng(0.6, 7.4, Math.min(c, d), Math.max(c, d), PR + 3.5, 0); if (s < 0) { const y = PR + 0.9, z = v - 0.4; B.yazi(cepheYol([-0.6, z], [8.6, z], [0, s]), 0, 9.2, y, 'hastane', 0.05, { ince: false }); for (const u of [0.4, 2.8, 5.2, 7.6]) kut(I.g('metal', '#6a6f71'), [u, PR - 0.6, z + 0.12], [1, 0], 0.08, 3.4, 0.08); B.lamba(4, y + 1, z - 1.2, '#ff6a4a', 2.4); } }
  // doğu: panolar, çıkmalar, aradaki koyu girinti
  pano(B, [27.6, -26.4], [27.6, -19.5], [1, 0], 2); pano(B, [27.6, -9.8], [27.6, -2.1], [1, 0], 2); pano(B, [27.6, 1.2], [27.6, 8.9], [1, 0], 0); pano(B, [27.6, 18.6], [27.6, 25.5], [1, 0], 0); cikma(B, -19.5, -9.8, 2); cikma(B, 8.9, 18.6, 0);
  izgara(B, [27.6, 1.2], [11.3, 1.2], [0, -1], 0, 5, 4); izgara(B, [27.6, -2.1], [11.3, -2.1], [0, 1], 0, 5, 4); camli(B, [11.3, -2.1], [11.3, 1.2], [1, 0], 0.1, UST, 2, 6, { yan: 0.5 }); B.tabla([[20, -2.1], [27, -2.1], [27, 1.2], [20, 1.2]], 3.1, 3.35, '#6f9aa8', { mal: 'metal' });
  // kuzeydoğunun iki kat koyu camlı tabanı: gri mermer ayaklar
  { const n = [[18.6, -26], [27.2, -26], [27.2, -19.1], [32.6, -19.1], [32.6, -10.2], [27.2, -10.2], [27.2, -2.1]], T = 2 * F; B.levha(K.g('duz', '#9d9684'), [[18.6, -26.4], [27.6, -26.4], [27.6, -19.5], [33, -19.5], [33, -9.8], [27.6, -9.8], [27.6, -2.1], [18.6, -2.1]], T, -1); const yon = [[0, -1], [1, 0], [0, -1], [1, 0], [0, 1], [1, 0]];
    for (let i = 0; i < 6; i++) { const yl = cepheYol(n[i], n[i + 1], yon[i]), L = yl.L, kapi = i === 3, y = 0.42, l = []; if (kapi) { l.push(...B.camYuz(yl, 1.4, 3.1, y, 3.5, 1, 1, [Q.vitrin], { yan: 1 }), pn(B, 3.1, L - 3.1, y, 3.5, Q.giris, 1), ...B.camYuz(yl, L - 3.1, L - 1.4, y, 3.5, 1, 1, [Q.vitrin], { yan: 1 }), ...B.camYuz(yl, 1.4, L - 1.4, 3.5, T - 0.2, 3, 1, KC, { yan: 0.7 })); } else { const p = 0.9, m = Math.max(1, Math.round((L - 2 * p) / 2.6)); l.push(...B.camYuz(yl, p, L - p, 0.15, 3.5, m, 1, [Q.vitrin, Q.vitrin, Q.camKoyu], { yan: 0.8 }), ...B.camYuz(yl, p, L - p, 3.5, T - 0.2, m, 1, KC, { yan: 0.6 })); } B.cephe(yl, -1, T, l, { mal: TASL(), renk: MER, yanak: '#3c3832', derin: 0.35 }); }
    // döner kapı: cam silindir, beyaz başlık
    { const c = [32.9, -14.65], r = 1.35, l = [], m = 10; for (let i = 0; i <= m; i++) { const a = ara(-PI / 2, PI / 2, i / m); l.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); } B.perde([...l].reverse(), -1, [{ y0: 2.75, y1: 3.25, mal: 'duz', renk: '#c3c4c0' }]); B.levha(K.g('duz', '#c3c4c0'), l, 3.25, 1); B.levha(K.g('duz', '#a9aaa6'), l, 2.75, -1); for (const i of [0, 1, 2, 8, 9]) { const [p, q] = [l[i], l[i + 1]], M = I.g('metal', '#58707c'), N = [(p[0] + q[0]) / 2 - c[0], (p[1] + q[1]) / 2 - c[1]].map(z => z / r); for (const s of [1, -1]) M.dort([p[0], 0.42, p[1]], [q[0], 0.42, q[1]], [q[0], 2.75, q[1]], [p[0], 2.75, p[1]], [N[0] * s, 0, N[1] * s]); } }
    B.yazi(cepheYol([33, -19.5], [33, -9.8], [1, 0]), 3, 3.7, T + 0.02, 'hastane', 0.34, { ince: false }); }
  // batı: panolar, koyu girinti, ayna cam kütle
  pano(B, [-24.9, -26.4], [-24.9, -14.8], [-1, 0], 0); pano(B, [-24.9, 13.9], [-24.9, 25.5], [-1, 0], 0); camli(B, [-32.5, -14.8], [-24.9, -14.8], [0, -1], 0.1, UST, 3, 5, { ek: [] }); pano(B, [-32.5, -14.8], [-32.5, -9], [-1, 0], 0); { const yl = cepheYol([-32.5, -9], [-32.5, -3.6], [-1, 0]); B.cephe(yl, -1, UST + 0.2, [pn(B, 0.1, 1.5, 0.1, 3, Q.vitrin, 1), pn(B, 1.5, 3.9, 0.1, 3, Q.giris, 1), pn(B, 3.9, 5.3, 0.1, 3, Q.vitrin, 1), ...B.camYuz(yl, 0.1, 5.3, 3, UST, 2, 4, KC, { yan: 0.4 })], { mal: 'duz', renk: '#3b4246', yanak: '#2f3538', derin: 0.6 }); } pano(B, [-32.5, -3.6], [-32.5, 3], [-1, 0], 0);
  { const T = 23.4, n = [[-32.5, 3], [-32.5, 13.9], [-19.5, 13.9], [-19.5, 3]], G = { p: [Q.cam, Q.camKoyu, Q.cam], yan: 0.22 }; camli(B, n[0], n[1], [-1, 0], 0.1, T, 5, 7, G); camli(B, [-32.5, 13.9], [-24.9, 13.9], [0, 1], 0.1, T, 3, 7, G); camli(B, [-32.5, 3], [-19.5, 3], [0, -1], PR - 0.8, T, 5, 2, { ...G, dip: UST }); camli(B, [-24.9, 13.9], [-19.5, 13.9], [0, 1], PR - 0.8, T, 2, 2, { ...G, dip: UST }); B.cephe(cepheYol([-19.5, 3], [-19.5, 13.9], [1, 0]), UST, T, [], { renk: PET }); B.dam(n, T + 0.5, { par: 0.7, renk: KREM, dam: '#5c6a5a', icRenk: '#9b937f' }); for (const yl of B.yollar(n)) B.serit(yl, 0, yl.L, T - 0.1, T + 0.5, 0.12, KREM); B.eng(-32.5, -19.5, 3, 13.9, T + 0.5, 0); B.yazi(cepheYol([-32.4, 4], [-32.4, 13], [-1, 0]), 0.2, 8.6, T + 0.7, 'hastane', 0, { ince: false }); for (const v of [4.6, 7.2, 9.8, 12.4]) kut(I.g('metal', '#6a6f71'), [-32.3, T, v], [1, 0], 0.08, 2.4, 0.08); B.lamba(-33.6, T + 1.6, 8.5, '#ff6a4a', 2.2); }
  // dam, geri çekik kat, ışıklıklar
  B.dam(TABAN, PR, { par: 0.95, renk: KREM, icRenk: '#a2977f', dam: '#9b988f' });
  for (const [u0, u1, v0, v1] of [[-21.4, 24.4, -22.6, -5.6], [-18.8, 24.4, 5.4, 21.8]]) { const n = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], T = PR + 2.35; B.yollar(n).forEach((yl, i) => B.cephe(yl, UST, T, B.bant(0.8, yl.L - 0.8, UST + 0.95, UST + 2.6, [Q.mavi, Q.maviStor, Q.mavi], 3.6, { yan: 0.35 }).filter((q, j) => i % 2 || j % 5 !== 4), { mal: 'duz', renk: KREM, tek: 1 })); B.tabla([[u0 - 0.7, v0 - 0.7], [u1 + 0.7, v0 - 0.7], [u1 + 0.7, v1 + 0.7], [u0 - 0.7, v1 + 0.7]], T, T + 0.4, KREM, { ustMal: ortu(), ust: '#b7b5ad' }); B.eng(u0, u1, v0, v1, T + 0.4, 0); }
  B.isiklik(-14, -1, -3.6, 3.6, UST + 0.9, 1.7, 6, 2, { kasa: 0.9 }); { const c = [7.6, 0], r = 3.6, m = 8, y = UST + 0.7; for (let i = 0; i < m; i++) { const a = ara(-PI / 2, PI / 2, i / m), b = ara(-PI / 2, PI / 2, (i + 1) / m); K.g('metal', i % 2 ? '#3f6a7e' : '#4c7a8e').uc([c[0], y + 1.9, c[1]], [c[0] + Math.cos(a) * r, y, c[1] + Math.sin(a) * r], [c[0] + Math.cos(b) * r, y, c[1] + Math.sin(b) * r], [Math.cos((a + b) / 2) * 0.45, 0.9, Math.sin((a + b) / 2) * 0.45]); } B.kutu(2.6, 7.6, -3.4, 3.4, UST, y + 1.4, 'duz', KREM); }
  B.klima(-17, 24, PR - 0.9, 6, { du: 2.4 }); B.klima(8, 23.8, PR - 0.9, 5, { du: 2.6 }); B.klima(-12, -10, PR + 2.75, 4, { du: 6 }); B.klima(-10, 12, PR + 2.75, 4, { du: 6 });
  B.eng(-24.9, 27.6, -26.4, -2.1, PR); B.eng(-24.9, 27.6, 1.2, 25.5, PR); B.eng(27.6, 33, -19.5, -9.8, PR, 0); B.eng(27.6, 33, 8.9, 18.6, PR, 0); B.eng(-32.5, -24.9, -14.8, 13.9, PR); B.eng(-24.9, 11.3, -2.1, 1.2, UST, 0); B.eng(1.5, 6.5, -27.5, -26.4, PR, 0); B.eng(1.5, 6.5, 25.5, 26.6, PR, 0);
  // dikme aralarındaki aplikler
  for (const u of [18.6, 10.5, -2.3, -9.8, -17.4]) for (const [v, s] of [[-26.4, -1], [25.5, 1]]) B.lamba(u, 7.4, v + s * 0.7, '#ffc98a', 1.7); for (const v of [-19, -10.3, 9.4, 18.1]) B.lamba(33.7, 7.6, v, '#ffc98a', 1.7); for (const v of [-22, -6, 5, 22]) B.lamba(28.4, 1, v, '#ffd9a6', 1.6);
}

function giris(B) {
  const { K, I } = B;
  // ana giriş sekisi: iki basamak, güneyinde rampa
  B.seki([[32.6, -19.8], [34.7, -19.8], [34.7, -9.6], [32.6, -9.6]], 0.42, TASL(), '#6d665c', { yan: '#565047', yok: [3] }); B.merdiven(34.7, -14.7, [1, 0], 6.4, 0.42, B.h(35.4, -14.7) + 0.12, TASL(), '#6d665c'); B.rampa([33.7, -2.4], [33.7, -9.6], 1.5, B.h(33.7, -2.4) + 0.12, 0.42, '#6d665c'); for (const [a, b] of [[-19.7, -18.1], [-11.3, -9.7]]) B.korkuluk([[34.6, 0.42, a], [34.6, 0.42, b]], 0.95, '#a9aeb0'); B.korkuluk([[32.7, 0.42, -19.7], [34.6, 0.42, -19.7]], 0.95, '#a9aeb0'); for (const v of [-17, -12.3]) B.lamba(33.6, 6.6, v, '#ffe2b4', 2.4); B.leke(35.4, -14.6, 6); for (const v of [-22.4, -24.2]) B.bayrak(34.2, v, 9.5);
  // acil saçağı: batı köşesinde geniş beyaz tabla
  { const n = [[-40.5, -19.6], [-32.6, -19.6], [-25, -19.6], [-25, -14.8], [-32.5, -14.8], [-32.5, -3.2], [-40.5, -3.2]], y = 3.9; B.tabla(n, y, y + 0.75, '#c3c3bd', { ust: '#a4a5a0' }); for (const [u, v] of [[-39.8, -18.8], [-39.8, -11.4], [-39.8, -4], [-30, -18.8]]) B.kolon(u, v, 0.2, B.h(u, v) - 0.3, y, '#b9bab5'); B.yazi(cepheYol([-40.5, -19.6], [-40.5, -3.2], [-1, 0]), 6.9, 2.4, y + 0.02, 'acil', 0.05, { ince: false }); B.yazi(cepheYol([-40.5, -19.6], [-25, -19.6], [0, -1]), 4.8, 1.7, y + 0.02, 'acil', 0.05, { ince: false }); for (const [u, v] of [[-36.6, -15], [-36.6, -8], [-29, -17]]) B.lamba(u, y - 0.25, v, '#fff0d8', 2.4); B.lamba(-41.6, y + 0.5, -11.4, '#ff7a5a', 1.4); B.leke(-39, -10, 8); B.tasit(-37.4, -10.4, PI / 2, 3, '#c9cac6'); }
  // yol başındaki ACİL levhası
  { const u = 41, v = -25.4, h = B.h(u, v); kut(K.g('duz', '#7a2320'), [u, h, v], [1, 0], 1.5, 0.7, 0.7); kut(K.g('duz', '#33383b'), [u, h + 0.7, v], [1, 0], 1.3, 2.4, 0.4); for (const s of [-1, 1]) B.yazi(cepheYol([u - 0.6, v + s * 0.21], [u + 0.6, v + s * 0.21], [0, s]), 0.05, 1.1, h + 2.2, 'acilBeyaz', 0.02, { ince: false }); B.eng(u - 0.7, u + 0.7, v - 0.35, v + 0.35, h + 3.1, 0); B.lamba(u, h + 3.4, v, '#ffd9b0', 1.2); }
}

function saha(B) {
  const T = parke(), g = '#7d776e'; B.zemin(T, g, [[-48, -27.6], [52, -27.4], [49, 26], [49, 43], [-48, 43]], 0.1, { boy: 10 }); B.zemin(T, g, [[-36, -34.4], [32, -34], [32, -40.6], [-36, -41]], 0.1, { boy: 9 }); B.park([-34, -40.4], [30, -40], 5, { dolu: 0.7 });
  B.park([44.8, -24], [44.8, 20], 5, { dolu: 0.66 }); B.park([-42.6, 21], [-42.6, -1], 5, { dolu: 0.6 }); B.park([-30, 42.4], [30, 42.4], -5, { dolu: 0.6 });
  // cadde boyunca fidan sırası
  B.zemin(CIM(), CIMR, [[46.2, -24], [48.4, -24], [48.4, 24], [46.2, 24]], 0.15, { boy: 9 }); B.bordur([[46.1, -24], [46.1, 24]], 0.14); dizi([47.3, -22], [47.3, 22], 6.2, (u, v, i) => B.agac(u, v, i % 3 === 1 ? 5.2 : 4.2 + B.r(), i % 3 === 1 ? 'cinar' : 'mazi'));
  for (const [u, v, h, t] of [[30.6, -23.4, 5, 'cam'], [31, 23, 4.6, 'cinar'], [30.2, 4, 2.2, 'mazi'], [30.4, 6.6, 2, 'mazi'], [-28, 19, 5.6, 'cinar'], [-28.6, 27, 6, 'cinar'], [-44, -26, 6, 'cam'], [-36, -25, 5.4, 'cam'], [12, 33, 5, 'cinar'], [-6, 33, 5.4, 'cinar'], [-20, 33, 5, 'cinar']]) B.agac(u, v, h, t);
  // güneybatıdaki küçük büfeler
  for (const [u, v, r] of [[-37.6, 23.4, '#7e6a55'], [-36.8, 28.4, '#8f8a80']]) { const h = B.h(u, v); B.kutu(u - 2.8, u + 2.8, v - 1.9, v + 1.9, h - 0.3, h + 2.9, 'duz', r); B.cephe(cepheYol([u - 2.8, v - 1.95], [u - 2.8, v + 1.95], [-1, 0]), h, h + 2.8, [pn(B, 0.3, 2.4, h + 0.8, h + 2.3, Q.vitrin, 1), pn(B, 2.5, 3.6, h + 0.1, h + 2.3, Q.giris, 1)], { mal: 'duz', renk: r, tek: 1 }); B.tabla([[u - 3.2, v - 2.2], [u + 3.2, v - 2.2], [u + 3.2, v + 2.2], [u - 3.2, v + 2.2]], h + 2.9, h + 3.15, '#74413a'); B.eng(u - 2.8, u + 2.8, v - 1.9, v + 1.9, h + 3.1, 0); B.lamba(u - 3.4, h + 2.6, v, '#ffe0b0', 1.4); }
  for (const [u, v, d] of [[39.6, -26, 1.57], [39.4, 24, -1.57], [46.6, -6, PI], [46.6, 10, PI], [-41, -24, 1], [-41.6, 24, -1], [0, 34, 1.57], [22, 34, 1.57], [-20, 37, 1.57]]) B.fener(u, v, 7, { don: d, boy: 3 });
}

export function kur() { const B = new Kh(37.94513, 32.50212, 110); B.T = LEVHA(); govde(B); giris(B); saha(B); return B.bitir(); }
