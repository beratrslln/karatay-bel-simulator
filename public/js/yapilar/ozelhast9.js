// Kosova Mahallesi'ndeki kiremit kaplı özel hastane. Yerel eksen: u doğuya, v güneye. Ebru Sokak kuzeybatıda, Seher Sokak güneyde.
// Taban: OSM w259917999. Kuleyle alçak kütlenin payı uydu görüntüsünden ve yapının kendi dış cephe fotoğraflarından; Sokak Görünümü Mart 2026.
// Yedi katlı kule (kiremit karo, her katta krem ve beyaz ince kuşak, beyaz kalın çerçeveli kare pencere), ortada dışa taşan camlı çekirdek, üstte geri çekik camlı kat ve gri tonozlar;
// batıda üç katlı kütle: ortasında tonoza kadar çıkan cam, terası, beyaz kavisli giriş saçağı; yanında camlı kafeterya. Kuzeyde ACİL, doğuda otopark.
// Gerçek binadaki marka, ad ve logo yazılmadı; yalnız "HASTANE" ve "ACİL".
// TAHMİN: doğu ve güney yüzünün pencere düzeni, kuzey omuzunun derinliği (3 m), kat yükseklikleri, tek katlı doğu ekinin cephesi.
import { ara, asfalt, CIM, kut, ortu, parke, PI, sil } from './beyhekim-ortak.js';
import { cepheYol, CIMR, dizi, KARO, Kh, pn, Q } from './kuzey-hastane-ortak.js';
export const OSM = ['w259917999'];
export const AGAC_YOK = 0.62;

const KR = '#b0674c', KREM = '#c4a077', BYZ = '#c4c4be', GRI = '#8f9596', F = 3.5, UST = 7 * F + 0.4, AL = 3 * F + 0.4, KARE = [Q.kare, Q.kare, Q.kareStor], CAM = [Q.cam, Q.camKoyu, Q.camKoyu];

/** Karo duvar: k0-k1 katları, sut: pencere ortaları, ek: hazır boşluklar, bos: kuşağın kesildiği yerler */
function duvar(B, a, b, yon, k0, k1, sut, o = {}) {
  const yl = cepheYol(a, b, yon), y0 = k0 ? k0 * F + (o.alt || 0) : -1.3, y1 = o.ust ?? k1 * F + 0.4, l = [...(o.ek || [])]; for (let k = k0; k < k1; k++) for (const c of sut) if (!(o.yok || []).some(([q, m, n]) => q === k && c > m && c < n)) l.push(pn(B, c - 0.6, c + 0.6, k * F + 1.05, k * F + 2.5, KARE, 0.4));
  B.cephe(yl, y0, y1, l, { renk: KR, sove: [0.17, 0.07], soveRenk: BYZ, yanak: '#a9a69e' });
  const D = [[0, yl.L]]; for (const [p, q] of o.bos || []) { const i = D.findIndex(z => z[0] <= p && z[1] >= q), z = D.splice(i, 1)[0]; if (p - z[0] > 0.1) D.push([z[0], p]); if (z[1] - q > 0.1) D.push([q, z[1]]); }
  for (let k = Math.max(k0, 1); k < k1 + (o.tepe ? 1 : 0); k++) for (const [p, q] of D) { B.kusak(yl, p, q, k * F - 0.44, k * F - 0.12, KREM); B.kusak(yl, p, q, k * F + 0.2, k * F + 0.38, BYZ); } return yl;
}
/** Düşey cam şerit: a-b arası, y0-y1; göz boyu yaklaşık 1,75 m */
const seritCam = (B, a, b, y0, y1, o = {}) => { const n = Math.max(1, Math.round((b - a) / 2.2)), m = Math.max(1, Math.round((y1 - y0) / (o.boy || 3.5))), l = []; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) l.push(pn(B, ara(a, b, i / n), ara(a, b, (i + 1) / n), ara(y0, y1, j / m), ara(y0, y1, (j + 1) / m), o.p || CAM, o.yan ?? 0.3, { sove: 0 })); return l; };

function kule(B) {
  const { K, I } = B, w = 7, e = 22.5, n = -7.5, s = 29.5, c0 = 6, c1 = 12.4;
  // batı yüzü: kuzey bölümü, çekirdek, güney bölümü
  duvar(B, [w, n], [w, c0], [-1, 0], 0, 7, [2.7, 7.4, 9.7]); duvar(B, [w, c1], [w, s], [-1, 0], 3, 7, [2.6, 7, 11.2, 14.4]);
  duvar(B, [e, n], [e, c0], [1, 0], 0, 7, [2.7, 7.4, 9.7]); duvar(B, [e, c1], [e, s], [1, 0], 0, 7, [2.6, 7, 11.2, 14.4], { yok: [[0, 9, 20]] });
  // kuzey ve güney uçları: ortada düşey cam şerit
  duvar(B, [w, n], [e, n], [0, -1], 3, 7, [], { ek: seritCam(B, 6.2, 9.4, AL + 0.6, UST - 0.2), bos: [[6.2, 9.4]] }); duvar(B, [w, s], [e, s], [0, 1], 0, 7, [2.6, 13], { ek: seritCam(B, 6.4, 8.8, 4, UST - 0.2), bos: [[6.4, 8.8]] });
  // çekirdek: 1,9 m batıya, 1,3 m doğuya taşar; damdan 4 m yükselir
  const CU = 29.4; for (const [u, y, b] of [[5.1, -1, w], [23.8, 1, e]]) { const ek = [...seritCam(B, 2.3, 4.7, y < 0 ? 0.6 : 3.7, 27.2), ...Array.from({ length: 8 }, (_, k) => pn(B, 0.75, 1.6, k * F + 1.1, k * F + 2.4, KARE, 0.5))]; duvar(B, [u, c0], [u, c1], [y, 0], 0, 8, [], { ek, bos: [[2.3, 4.7]], ust: CU - 0.4, tepe: 0 }); for (const [z, q] of [[c0, -1], [c1, 1]]) duvar(B, [u, z], [b, z], [0, q], 0, 7, [], { ust: CU - 0.4 }); }
  B.tabla([[4.7, c0 - 0.4], [24.2, c0 - 0.4], [24.2, c1 + 0.4], [4.7, c1 + 0.4]], CU - 0.4, CU, BYZ, { ustMal: ortu(), ust: '#8f8f8a' });
  for (const [z, q] of [[c0, -1], [c1, 1]]) B.cephe(cepheYol([w, z], [e, z], [0, q]), UST, CU - 0.4, [], { renk: KR, mal: KARO() });
  // makine dairesi kutusu ve yazı
  B.kutu(8.4, 18.6, c0 + 0.6, c1 - 0.6, CU, CU + 2.7, KARO(), KR); B.levha(K.g(ortu(), '#8f8f8a'), [[8.4, c0 + 0.6], [18.6, c0 + 0.6], [18.6, c1 - 0.6], [8.4, c1 - 0.6]], CU + 2.71, 1, [], 16);
  for (const z of [6.6, 9.2, 11.8]) { kut(I.g('metal', '#5c6163'), [5.5, CU, z], [1, 0], 0.09, 2.2, 0.09); kut(I.g('metal', '#5c6163'), [6.3, CU + 0.9, z], [1, 0], 1.7, 0.07, 0.07, true); } kut(I.g('metal', '#5c6163'), [5.5, CU + 0.35, 9.2], [0, 1], 6.4, 0.08, 0.08, true); B.yazi(cepheYol([5.4, 5.6], [5.4, 12.8], [-1, 0]), 0, 7.2, CU + 0.75, 'hastane', 0.05, { ince: false }); B.yazi(cepheYol([8.6, 6.55], [18.4, 6.55], [0, -1]), 1, 7.8, CU + 0.7, 'hastaneBeyaz', 0.06, { ince: false }); B.yazi(cepheYol([18.65, 5.6], [18.65, 12.8], [1, 0]), 1.1, 5, CU + 1, 'hastaneBeyaz', 0.06, { ince: false });
  B.lamba(4.4, CU + 1, 9.2, '#ff6a4a', 2.2); sil(I.g('metal', '#9da2a4'), 14, CU + 2.7, 9.2, 0.09, 0.04, 6, 6); B.lamba(14, CU + 8.8, 9.2, '#ff3b2a', 0.9);
  // beyaz saçaklar, geri çekik camlı kat, tonozlar
  for (const [z0, z1, y] of [[n, c0, -1], [c1, s, 1]]) {
    const q = [[w - 1.1, y < 0 ? z0 - 1.1 : z0], [e + 1.1, y < 0 ? z0 - 1.1 : z0], [e + 1.1, y < 0 ? z1 : z1 + 1.1], [w - 1.1, y < 0 ? z1 : z1 + 1.1]]; B.tabla(q, UST, UST + 0.5, BYZ, { ustMal: ortu(), ust: '#9a9a95' });
    const g = y < 0 ? [8.8, 20.7, z0 + 1.4, z1] : [8.4, 21.1, z0, z1 - 1.2], [a, b, c, d] = g, Y0 = UST + 0.5, Y1 = Y0 + 1.7, h = y < 0 ? 2 : 2.3; for (const [u, yon] of [[a, -1], [b, 1]]) { const L = d - c; B.cephe(cepheYol([u, c], [u, d], [yon, 0]), Y0, Y1, B.bant(0.2, L - 0.2, Y0 + 0.25, Y1 - 0.15, [Q.bant, Q.bantStor, Q.cam], 2.2, { yan: 0.45 }), { mal: 'duz', renk: BYZ, tek: 1 }); }
    const uc = y < 0 ? c : d; B.camKemer(cepheYol([a, uc], [b, uc], [0, y]), 0.1, b - a - 0.1, Y0, Y1, h, 6, 1.7, CAM); B.tonoz('v', c - (y < 0 ? 0.8 : 0), d + (y < 0 ? 0 : 0.8), a - 0.7, b + 0.7, Y1 - 0.05, h + 0.2, { renk: GRI, kal: 0.22, alt: BYZ, n: 12 }); B.eng(a, b, c, d, Y1 + h, 0);
    B.korkuluk([[w - 0.9, UST + 0.5, y < 0 ? z1 : z0], [w - 0.9, UST + 0.5, y < 0 ? z0 - 0.9 : z1 + 0.9], [e + 0.9, UST + 0.5, y < 0 ? z0 - 0.9 : z1 + 0.9], [e + 0.9, UST + 0.5, y < 0 ? z1 : z0]], 0.8, '#b7babb', { adim: 3.4, sira: [0.4, 0.8], engel: false });
  }
  B.eng(w, e, n, s, UST + 0.5); B.eng(5.1, w, c0, c1, CU, 0); B.eng(e, 23.8, c0, c1, CU, 0); B.eng(8.4, 18.6, c0, c1, CU + 2.7, 0);
  // kuzey omuzu: üç kat, 3 m öne, biraz daha geniş; önünde acil girişi
  { const a = 6.2, b = 23.3, z = -10.6; duvar(B, [a, z], [b, z], [0, -1], 0, 3, [2.4, 14.7], { ek: [...seritCam(B, 7, 10.2, 4.2, AL - 0.3), pn(B, 6.6, 8.6, 0.16, 3.1, Q.giris, 1, { sove: 0 }), pn(B, 8.6, 10.6, 0.16, 3.1, Q.vitrin, 1, { sove: 0 })], bos: [[6.6, 10.6]] }); for (const [u, y] of [[a, -1], [b, 1]]) duvar(B, [u, z], [u, n], [y, 0], 0, 3, [1.7]); for (const u of [[a, w], [e, b]]) duvar(B, [u[0], n], [u[1], n], [0, 1], 0, 3, []); B.tabla([[a - 1, z - 1.1], [b + 1, z - 1.1], [b + 1, n + 0.02], [a - 1, n + 0.02]], AL, AL + 0.5, BYZ, { ust: '#a2a39f' }); B.eng(a, b, z, n, AL + 0.5, 0);
    const c = 14.8, z0 = -15.6; B.tonoz('v', z0, z, c - 3.2, c + 3.2, 3.3, 0.95, { mal: 'duz', renk: BYZ, kal: 0.35, alt: '#b4b4ae', n: 10 }); for (const u of [c - 2.9, c + 2.9]) for (const v of [z0 + 0.5, -11.4]) { const h = B.h(u, v); B.kolon(u, v, 0.14, h - 0.3, 3.5, BYZ); } B.yazi(cepheYol([c - 3, z0], [c + 3, z0], [0, -1]), 2.1, 1.8, 3.42, 'acil', 0.06, { ince: false });
    // yan camlar
    for (const [u, y] of [[c - 2.9, -1], [c + 2.9, 1]]) { const yl = cepheYol([u, -14.6], [u, -11.6], [y, 0]), h = B.h(u, -13); for (const f of [y, -y]) B.cephe(cepheYol([u, -14.6], [u, -11.6], [f, 0]), h - 0.1, 2.7, [pn(B, 0, 1.5, h + 0.1, 2.6, Q.vitrin, 0.6), pn(B, 1.5, 3, h + 0.1, 2.6, Q.vitrin, 0.6)], { mal: 'duz', renk: BYZ, tek: 1 }); B.eng(u - 0.06, u + 0.06, -14.6, -11.6, 2.7, 0); }
    B.lamba(c, 3.6, -13, '#ffe9c9', 2.6); B.lamba(c, 4.7, z0 - 0.7, '#ff7a5a', 1.2); B.leke(c, -17, 6); B.tasit(c + 7.6, -19.6, PI, 3, '#c9cac6');
    // para çekme kutuları ve kırmızı büfe
    for (const u of [9.4, 10.6]) { const h = B.h(u, -11.4); B.kutu(u - 0.45, u + 0.45, -11.5, -10.65, h, h + 2.1, 'duz', u < 10 ? '#8c1f1c' : '#25456e', { ince: true }); B.kutu(u - 0.28, u + 0.28, -11.53, -11.4, h + 1.05, h + 1.6, 'duz', '#2b3136', { ince: true }); B.eng(u - 0.45, u + 0.45, -11.5, -10.65, h + 2.1, 0); } }
  // duvar dibindeki sıcak ışıklar
  for (const [u, v] of [[6.2, -4.9], [6.2, 0.9], [4.4, 7], [4.4, 11.6], [23.4, -4.9], [23.4, 0.9], [23.4, 19], [10, 30.3], [19, 30.3], [8, -11.5], [21.5, -11.5]]) B.lamba(u, B.h(u, v) + 0.5, v, '#ffb978', 1.5);
}

function taban(B) {
  const { K } = B, a = -21.3, b = 7, n = 9.2, s = 30, g0 = 16.7, g1 = 23.3, V0 = 14.2, V1 = 25.8;
  // kuzey yüzü: zeminde üç geniş açıklık, üstte beş sütun iki sıra
  duvar(B, [a, n], [5.1, n], [0, -1], 0, 3, [2.6, 7.2, 11.8, 16.4, 21], { yok: [[0, 0, 19]], ek: [0, 1, 2].flatMap(i => [pn(B, 1.6 + i * 4.6, 3.3 + i * 4.6, 0.05, 3, Q.vitrin, 0.8, { sove: 0 }), pn(B, 3.3 + i * 4.6, 5 + i * 4.6, 0.05, 3, i === 1 ? Q.giris : Q.vitrin, 0.8, { sove: 0 })]) });
  // batı yüzü: iki yanı sağır, ortada tepeye kadar cam
  { const yl = duvar(B, [a, n], [a, s], [-1, 0], 0, 3, [], { ek: [...seritCam(B, g0 - n, g1 - n, 3.5, AL + 0.35, { boy: 2.4, yan: 0.34 }), pn(B, g0 - n, 9.7, 0.14, 3.4, Q.vitrin, 1, { sove: 0 }), pn(B, 9.7, 11.9, 0.14, 3.4, Q.giris, 1, { sove: 0 }), pn(B, 11.9, g1 - n, 0.14, 3.4, Q.vitrin, 1, { sove: 0 })], bos: [[g0 - n, g1 - n]] }); B.yazi(yl, 1.5, 4.4, 5, 'hastaneBeyaz', 0.1, { ince: false }); }
  duvar(B, [a, s], [b, s], [0, 1], 0, 3, [2.6, 6.6, 10.6, 14.6, 18.6, 22.6, 26]);
  // dam, saçak ve teras
  const D = [[a, n], [b, n], [b, s], [a, s]]; B.levha(K.g(ortu(), '#8c8a84'), D, AL + 0.12, 1, [], 16); const P = 1.15, cat = q => B.tabla(q, AL, AL + 0.5, BYZ, { ust: '#a9aaa6' });
  cat([[a - P, n - P], [5.1, n - P], [5.1, n + 0.7], [a + 0.7, n + 0.7], [a + 0.7, V0 - 0.1], [a - P, V0 - 0.1]]); cat([[a - P, V1 + 0.1], [a + 0.7, V1 + 0.1], [a + 0.7, s - 0.7], [b, s - 0.7], [b, s + P], [a - P, s + P]]);
  B.korkuluk([[4.8, AL + 0.5, n - 0.2], [a + 0.1, AL + 0.5, n - 0.2], [a + 0.1, AL + 0.5, V0 - 0.4]], 0.7, '#b7babb', { adim: 3, sira: [0.35, 0.7], engel: false }); B.korkuluk([[a + 0.1, AL + 0.5, V1 + 0.4], [a + 0.1, AL + 0.5, s - 0.2], [b - 0.2, AL + 0.5, s - 0.2]], 0.7, '#b7babb', { adim: 3, sira: [0.35, 0.7], engel: false });
  // tonozlu cam teras: doğu-batı uzanır, batı ucu kavisle dışarı taşar
  const y = AL + 0.12, y1 = y + 1.5, h = 2.9; for (const [z, q] of [[V0 + 0.5, -1], [V1 - 0.5, 1]]) B.cephe(cepheYol([a + 0.6, z], [b, z], [0, q]), y, y1 + 0.2, B.bant(0.2, b - a - 0.8, y + 0.3, y1, [Q.bant, Q.cam, Q.vitrin], 2.4, { yan: 0.6 }), { mal: 'duz', renk: BYZ, tek: 1 }); B.camKemer(cepheYol([a - 0.05, V0 + 0.3], [a - 0.05, V1 - 0.3], [-1, 0]), 0, V1 - V0 - 0.6, y - 0.1, y1, h - 0.2, 6, 1.7, [Q.cam, Q.camKoyu], { yan: 0.45 });
  B.tonoz('u', a - 0.5, b - 0.2, V0, V1, y1, h, { renk: GRI, kal: 0.34, alt: BYZ, n: 14, bombe: 1 }); B.eng(a, b, V0, V1, y1 + h, 0); B.eng(a, 5.1, n, s, AL + 0.5); B.eng(5.1, b, 12.4, s, AL + 0.5, 0);
  // damdaki kırmızı şemsiyeler ve klimalar
  for (const [u, v] of [[-15, 11.6], [-9, 11.8], [-3, 11.6]]) { const G = B.I.g('duz', '#8e3a34'); sil(B.I.g('metal', '#a8acad'), u, AL, v, 0.04, 0.04, 2.3, 6); for (let i = 0; i < 8; i++) { const p = i * PI / 4, q = p + PI / 4; G.uc([u, AL + 2.8, v], [u + Math.cos(p) * 1.3, AL + 2.25, v + Math.sin(p) * 1.3], [u + Math.cos(q) * 1.3, AL + 2.25, v + Math.sin(q) * 1.3], [Math.cos(p + 0.4) * 0.4, 0.9, Math.sin(p + 0.4) * 0.4]); } } B.klima(-14, 27.8, AL + 0.12, 5, { du: 3 });
  for (const [u, v] of [[a - 0.8, 11.2], [a - 0.8, 14], [a - 0.8, 26.4], [-17, n - 0.8], [-8, n - 0.8], [1, n - 0.8], [-14, s + 0.8], [-2, s + 0.8]]) B.lamba(u, B.h(u, v) + 0.5, v, '#ffb978', 1.6); for (const v of [11, 28]) B.lamba(a - 0.9, AL - 0.3, v, '#ffcf9a', 1.6);
}

/** Batı girişi: seki, basamak, rampa, beyaz kavisli saçak; güneyinde camlı kafeterya */
function giris(B) {
  const { K } = B, a = -21.3, y = 0.1, w = -28; B.seki([[w, 16], [a, 16], [a, 24.4], [w, 24.4]], y, parke(), '#8d8377', { yan: '#a39c8d', yok: [1] });
  const L = B.merdiven(w, 20, [-1, 0], 5.6, y, B.h(w - 1, 20) + 0.1, 'duz', '#a39c8d'); B.rampa([w + 0.9, 9.4], [w + 0.9, 16], 1.6, B.h(w + 1, 9.4) + 0.12, y, '#a39c8d', { yan: [1, -1] }); B.korkuluk([[w + 0.05, y, 17.2], [w + 0.05, y, 16.1]], 0.95); B.korkuluk([[w + 1.8, y, 16.1], [a, y, 16.1]], 0.95); B.korkuluk([[w + 0.05, y, 22.8], [w + 0.05, y, 24.3]], 0.95);
  B.tonoz('u', -27.4, a, 16.5, 23.5, 3.7, 1.25, { mal: 'duz', renk: BYZ, kal: 0.4, alt: '#b4b4ae', n: 12 }); for (const v of [17, 23]) { B.kolon(-25.6, v, 0.17, y - 0.1, 4, BYZ); const G = K.g('duz', BYZ); kut(G, [-24.3, 3.5, v - (v < 20 ? 0.3 : -0.3)], [1, 0], 6, 0.3, 0.3, true); }
  // rüzgârlık: iki yanda cam, önü açık kapı
  for (const v of [17.6, 22.4]) { for (const f of [-1, 1]) B.cephe(cepheYol([-24.6, v], [a, v], [0, f]), y, 3.5, [pn(B, 0.05, 1.65, y + 0.1, 3.3, Q.vitrin, 0.8), pn(B, 1.65, 3.25, y + 0.1, 3.3, Q.vitrin, 0.8)], { mal: 'duz', renk: BYZ, tek: 1 }); B.eng(-24.6, a, v - 0.06, v + 0.06, 3.5, 0); }
  B.lamba(-24, 3.9, 20, '#ffe9c9', 3); B.lamba(-28, 3.9, 18, '#ffe2b4', 1.4); B.lamba(-28, 3.9, 22, '#ffe2b4', 1.4); B.leke(-30, 20, 6);
  // kafeterya: krem duvar üstünde beyaz çerçeveli cam, düz dam
  { const n = [[-43, 24.6], [-21.3, 24.6], [-21.3, 29.6], [-43, 29.6]], u = 3.7; for (const [i, yl] of B.yollar(n).entries()) { if (i === 1) continue; const l = B.bant(0.3, yl.L - 0.3, y + 0.55, u - 0.5, [Q.vitrin, Q.vitrin, Q.bant], 2.3, { yan: 0.8 }); if (i === 0) for (const q of l) if (Math.abs(q.a - (yl.L / 2)) < 1.3) Object.assign(q, { c: y, p: Q.giris }); B.cephe(yl, -1.2, u, l, { mal: 'duz', renk: BYZ, derin: 0.12, yanak: BYZ }); } B.tabla([[-43.4, 24.2], [-21.3, 24.2], [-21.3, 30], [-43.4, 30]], u, u + 0.45, BYZ, { ust: '#7b4a3c' }); B.eng(-43, -21.3, 24.6, 29.6, u + 0.45, 0); for (const x of [-39, -32, -26]) B.lamba(x, u - 0.3, 24.2, '#ffe0b0', 1.6); }
  // doğudaki tek katlı ek
  { const n = [[22.5, 23], [41, 23], [41.3, 31.2], [22.5, 30.6]], u = 4; for (const [i, yl] of B.yollar(n).entries()) { if (i === 3) continue; B.cephe(yl, -1.3, u, [...B.dizi(1, yl.L - 1, 1.2, 2.2, 1.05, 2.5, KARE), ...(i === 1 ? [] : [])].filter(q => !(i === 0 && q.a > 7 && q.a < 11)).concat(i === 0 ? [pn(B, 7.4, 9.4, -0.3, 2.4, Q.giris, 1, { sove: 0 })] : []), { renk: KR, sove: [0.17, 0.07], soveRenk: BYZ }); B.kusak(yl, 0, yl.L, 3.1, 3.4, KREM); } B.tabla([[22.5, 22.2], [41.8, 22.2], [42.1, 32], [22.5, 31.4]], u, u + 0.45, BYZ, { ustMal: ortu(), ust: '#6f4a3d' }); B.eng(22.5, 41.1, 23, 30.9, u + 0.45, 0); B.klima(27, 27, u + 0.45, 4, { du: 3.2 }); B.lamba(30.9, 3.3, 22.4, '#ffe0b0', 1.8); }
}

function saha(B) {
  const T = parke(), AS = asfalt();
  // kuzeybatıdaki taş avlu ve acilin önü
  B.zemin(T, '#968c7e', [[-21.3, 9.2], [-21, 7.4], [-3.4, -6.4], [11, -18.6], [27.4, -24], [27.4, -10], [6, -10], [6.5, 6], [5.1, 6], [5.1, 9.2]], 0.1, { boy: 7 }); B.zemin(AS, '#5f5e5a', [[11, -18.6], [27.4, -24], [27.4, -15.6], [11, -15.6]], 0.13, { boy: 7 });
  // batı bahçesi: çim, giriş yolu, bodur çalılar
  B.zemin(CIM(), CIMR, [[-21.5, 7], [-21.5, 24.4], [-43.4, 24.4], [-43.4, 31], [-60, 24.5], [-59, 19.5], [-31, -0.4], [-26, 3.4]], 0.09, { boy: 8 }); B.yolcuk([[-59, 21], [-48, 20.6], [-38, 20], [-29, 20]], 3.4, { d: 0.14, renk: '#968c7e' }); B.yolcuk([[-39, 7.8], [-33, 8.6], [-27.1, 9.4]], 2.2, { d: 0.14, renk: '#968c7e' }); B.yolcuk([[-27.1, 9.6], [-24, 7.2], [-20, 7.4]], 2.2, { d: 0.14, renk: '#968c7e' });
  for (let i = 0; i < 16; i++) { const f = i / 15; B.agac(ara(-56, -31.4, f), ara(17.4, 0.6, f) + (i % 2) * 0.9 + 1.2, 1.65 + B.r() * 0.45, 'mazi'); } for (const [u, v] of [[-32, 14], [-36, 15.4], [-41, 16], [-46, 17.4], [-34, 23], [-40, 23]]) B.agac(u, v, 1.65 + B.r() * 0.5, 'mazi');
  // sokak boyu ağaç kuşağı
  B.zemin(CIM(), CIMR, [[-24, -2.6], [-1.6, -18.8], [6, -24.4], [10, -19.6], [-3.6, -8], [-21, 5.6]], 0.09, { boy: 8 }); for (const [u, v, h] of [[-19, -1.5, 8], [-13, -5, 7], [-14, 0, 7.4], [-8, -9.4, 8.4], [-3, -13, 7.6], [2.4, -16.4, 8], [5.6, -20.4, 7], [-6, -5, 6.6]]) B.agac(u, v, h, 'cinar'); dizi([-20, 3.2], [7, -17.6], 9, (u, v) => B.bank(u, v, -0.68));
  // güneyde krem istinat duvarı ve yeşil tel çit
  { const D = { mal: 'duz', renk: '#b3a78f', capRenk: '#a3977f', h: 1.3, parm: 0, ayak: 0, en: 0.3 }, l = [[-58.6, 25.4], [-44, 32.6], [24, 33], [43.4, 33.4]]; B.duvar(l, D); B.cit(l, 1.32, 1.1); B.zemin(T, '#8d8478', [[-43.4, 30], [-21.3, 30], [7, 30.2], [22.5, 30.2], [41.5, 31.5], [43, 33.2], [-44, 32.4]], 0.09, { boy: 8 }); }
  // doğu otoparkı: kırmızımsı parke
  B.zemin(T, '#84614f', [[27.4, -27], [60, -31], [61, 31], [43.2, 33], [42.2, 22], [24.2, 22], [24.2, -10], [27.4, -10]], 0.1, { boy: 9 }); B.bordur([[24.6, -9.6], [24.6, 21.6], [41.8, 21.6]]); B.park([39.4, -24], [39.4, 20], -5, { dolu: 0.62 }); B.park([57.6, 30], [57.6, -28], -5, { dolu: 0.6 }); B.park([28.4, -9], [28.4, 21], -4.6 * -1, { dolu: 0 }); for (const [u, v, h] of [[26.6, -7, 7], [26.6, 1.6, 7.4], [26.6, 10, 6.6], [26.8, 18, 7]]) B.agac(u, v, h, 'cinar');
  for (const [u, v, d] of [[36.4, -18, 0], [36.4, 4, 0], [-24, 4, 2.4], [-46, 22.6, -1.57], [-34, 17.6, 1.57], [6, -15, 2.4], [59.4, -12, PI], [59.4, 14, PI]]) B.fener(u, v, 6, { don: d, boy: 2.8 }); for (const v of [26.2, 27.6, 29]) B.bayrak(-33, 24, 9); B.bayrak(-35, 24, 9);
}

export function kur() { const B = new Kh(37.97928, 32.52287, 109); B.T = KARO(); kule(B); taban(B); giris(B); saha(B); return B.bitir(); }
