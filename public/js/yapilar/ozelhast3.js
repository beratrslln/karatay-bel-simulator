// Furgan Dede Caddesi ile Bodur Sokak'ın köşesindeki altı katlı özel hastane. Yerel eksen: u doğuya, v güneye; cadde v'nin eksi yanındadır.
// Taban: OSM w290667094. Doğusundaki pembe apartman (w365311586) bitişik komşudur, haritadan çizilir.
// Cilalı siyah taş kaplama, içinde yukarıdan aşağı altı mavi cam şerit; üstte beyaz geniş saçak ve geri çekik cam kuşaklı kat. Arka yüz beyaz sıva, gri dikmeli, klimalı; önünde açık çelik yangın merdiveni ve sokak boyunca sac makine bölmeleri. Kaynak: Sokak Görünümü ve uydu, Mart 2026.
// Gerçek binadaki marka, ad ve logo yazılmadı; yalnız "HASTANE" ve "ACİL".
// TAHMİN: kat yükseklikleri, dam üstü makineler, arka bölmelerin iç düzeni.
import { ara, cepheYol, kut, LEVHA, P, parke, PI, sil } from './beyhekim-ortak.js';
import { camSerit, celikMerdiven, dikey, direkcik, dizi, kanat, klimaDis, pano, sacak, serit, yuvarlak, Is } from './merkez-hastane-ortak.js';
export const OSM = ['w290667094'];
export const AGAC_YOK = 0.62;

const SYH = '#33363a', GRI = '#8d9294', BYZ = '#bdbeb9', BYZ2 = '#a3a49f', ZK = 0.42, K1 = 3.7, KY = 3.3, UST = K1 + 5 * KY, KOR = UST + 0.85, CATI = KOR + 3.3, KT = [0, 1, 2, 3, 4].map(k => K1 + k * KY), A = -13, D = 13.05, KZ = -7.3, G = 7.3;

function govde(B) {
  const { K, I } = B, T = LEVHA(), g = { mal: T, renk: SYH, yanak: '#26292c', derin: 0.12 };
  // ön yüz: altı cam şerit; zemin katta beyaz doğramalı vitrin
  const on = cepheYol([A, KZ], [D, KZ], [0, -1]), S = [23.9, 19.65, 15.45, 11.1, 7, 3];
  B.cephe(on, K1, UST, S.flatMap(s => camSerit(B, s - 0.98, s + 0.98, KT, KY)), g);
  const zemin = (yl, l) => B.cephe(yl, -0.9, K1, l, { mal: T, renk: GRI, yanak: '#c3c5c2', derin: 0.18 });
  zemin(on, [[0.5, 3.4, P.lobi], [4.4, 6.2, P.giris], [6.2, 8, P.giris], [9.1, 12, P.lobi], [12.6, 15.8, P.lobi], [17.6, 20, P.giris], [20, 22.4, P.giris], [23.6, 25.6, P.lobi]].map(([a, b, p]) => ({ a, b, c: p === P.giris ? ZK + 0.02 : ZK + 0.75, d: 3.05, p, y: true })));
  // batı yüzü: üç cam şerit, sokağın köşesinde camlı kafeterya; güney ucu beyaz sıva
  const bati = cepheYol([A, KZ], [A, G], [-1, 0]); B.cephe(bati, K1, UST, [3.3, 7.2, 11.1].flatMap(s => camSerit(B, s - 0.98, s + 0.98, KT, KY)), g); serit(B, bati, 12.6, 14.6, K1, KOR + 0.4, 0.14, BYZ);
  for (const [yl, s] of [[on, S], [bati, [3.3, 7.2, 11.1]]]) for (const u of s) for (const y of KT) if (B.r() < 0.24) kanat(B, yl, u + (B.r() < 0.5 ? -0.47 : 0.47), y + 1.75, 0.86, 1.2); for (const [a, y] of [[11.9, KT[4] + 0.2], [11.9, KT[3] + 1.4]]) serit(B, bati, a, a + 2.2, y, y + 1.7, 0.95, BYZ, { ince: false });
  zemin(bati, B.bant(0.5, 11.3, ZK + 0.35, 2.75, [P.lobi, P.lobi, P.bant], 2.15, { yan: 0.9 })); serit(B, bati, 0.1, 11.6, 2.85, 3.65, 0.16, '#a9a69c'); serit(B, on, 0.05, 3.7, 2.95, 3.65, 0.16, '#8c2622');
  dikey(B, bati, 1.05, UST - 0.9, 1.42, 0, 0.16);
  // güney yüzü: gri dikmeler arasında pencereler
  const gun = cepheYol([A, G], [D, G], [0, 1]), PG = [P.ikili, P.ikiliStor, P.ikiliPerde, P.ikiliKapali], l = []; for (const y of KT) { l.push(...[1.1, 3.1].map(a => ({ a, b: a + 0.9, c: y + 1, d: y + 2.5, p: P.dar, y: B.r() < 0.3 }))); for (let i = 0; i < 6; i++) l.push({ a: 9.6 + i * 2.75, b: 11.15 + i * 2.75, c: y + 0.95, d: y + 2.55, p: B.sec(PG), y: B.r() < 0.4 }); l.push({ a: 5.6, b: 6.6, c: y + 0.05, d: y + 2.15, dolgu: '#8f918f' }); }
  B.cephe(gun, -0.9, KOR, l, { mal: 'duz', renk: BYZ, yanak: '#969793', soveRenk: '#8b9092', sove: [0.07, 0.05] }); for (let i = 0; i <= 6; i++) serit(B, gun, 8.95 + i * 2.75 - 0.24, 8.95 + i * 2.75 + 0.24, 3, KOR, 0.22, '#8b9193', { ince: i > 0 && i < 6 });
  for (const y of KT) { klimaDis(B, gun, 2.35, y + 0.3); klimaDis(B, gun, 2.35, y + 1.3); for (let i = 0; i < 6; i++) if (B.r() < 0.55) klimaDis(B, gun, 9.95 + i * 2.75, y + 0.12); } klimaDis(B, bati, 13.6, KT[4] + 1.2); klimaDis(B, bati, 13.6, KT[3] + 1.2); klimaDis(B, bati, 13.6, KT[2] + 1.2);
  // beyaz saçak: ön yüz boyunca, batıda birkaç metre döner
  const SG = 1.25, n = [[A - SG, KZ - SG], [D, KZ - SG], [D, KZ + 1], [A + 1, KZ + 1], [A + 1, KZ + 4.4], [A - SG, KZ + 4.4]]; for (const [y, yon] of [[UST, -1], [KOR, 1]]) B.levha(K.g('duz', yon > 0 ? BYZ2 : '#9c9e9b'), n, y, yon); for (const yl of [cepheYol(n[0], n[1], [0, -1]), cepheYol(n[0], n[5], [-1, 0]), cepheYol(n[5], n[4], [0, 1])]) B.cephe(yl, UST, KOR, [], { mal: T, renk: BYZ });
  // geri çekik üst kat: kesintisiz cam kuşak, koyu mavi alın
  const c = [[A + 0.55, KZ + 0.6], [D, KZ + 0.6], [D, G - 0.7], [A + 0.55, G - 0.7]]; for (const [i, yl] of B.yollar(c).entries()) B.cephe(yl, KOR - 0.6, CATI, i === 1 ? [] : B.bant(0.15, yl.L - 0.15, KOR + 0.5, KOR + 2.35, [P.bant, P.mavi, P.bantStor], 1.9, { yan: 0.3 }), { mal: 'duz', renk: i === 2 ? BYZ : '#4b6078', yanak: '#5b6a78', derin: 0.12 });
  B.dam(c, CATI, { par: 0.5, renk: '#54697f', dam: '#8b8882' }); B.kirma(A + 1.6, D - 0.6, KZ + 1.6, G - 2.4, CATI - 0.42, 1.15, 0, '#7f4430', { mal: 'duz', sacRenk: '#6e6a63' }); B.klima(A + 3, G - 1.7, CATI - 0.5, 5, { du: 3.4 });
  for (let i = 0; i < 6; i++) kut(I.g('duz', '#8d9092'), [ara(A + 1, D - 1, i / 5), CATI, KZ + 0.75], [1, 0], 0.08, 0.5, 0.08);
  B.eng(A, D, KZ, G, CATI);
}

function giris(B) {
  const { K, I } = B, on = cepheYol([A, KZ], [D, KZ], [0, -1]);
  // kapı önü sahanlığı, demir parmaklık, basamak ve rampa
  const V = KZ - 1.75, y1 = ZK; B.kutu(A, D - 0.05, V, KZ, -0.7, y1, parke(), '#8b8780'); const kor = (a, b) => { const yl = cepheYol([a, V + 0.08], [b, V + 0.08], [0, -1]); pano(B, yl, 0, yl.L, y1, 0.85, 'demir', 0, { ince: true }); B.ic(() => B.y.engel((a + b) / 2, V + 0.08, b - a, 0.1, y1 + 0.9)); }; kor(A, -8.7); kor(-4.9, 3.9); kor(10.3, D - 0.1);
  { const yl = cepheYol([A + 0.06, V], [A + 0.06, KZ], [-1, 0]); pano(B, yl, 0, yl.L, y1, 0.85, 'demir', 0, { ince: true }); B.ic(() => B.y.engel(A + 0.06, (V + KZ) / 2, 0.1, 1.75, y1 + 0.9)); }
  B.merdiven(7.1, V, [0, -1], 6.2, y1, B.h(7.1, V - 1) + 0.1, 'duz', '#8f8c85'); { const R = K.g('duz', '#85837d'), a = -8.6, b = -5, y0 = B.h(-6.8, V - 2.4) + 0.1; R.dort([a, y0, V - 2.4], [b, y0, V - 2.4], [b, y1, V], [a, y1, V], [0, 1, 0]); for (const [u, s] of [[a, -1], [b, 1]]) R.uc([u, y0 - 0.2, V], [u, y0, V - 2.4], [u, y1, V], [s, 0, 0]); }
  // ana kapı: beyaz çerçeveli çıkma
  for (const u of [4.15, 10.05]) B.kutu(u - 0.4, u + 0.4, KZ - 1.15, KZ, y1, 3.05, LEVHA(), GRI); sacak(B, on, 16.75, 23.45, 3.05, 0.95, 1.2, '#c2c3bf', { yazi: ['hastaneMavi', 4.4] });
  // acil: koyu metal saçak ve beyaz ışıklı alın
  sacak(B, on, 1.4, 10.2, 3.75, 0.22, 2.3, '#5d6367', { mal: 'metal' }); for (let i = 0; i <= 6; i++) { const p = on.k(ara(1.5, 10.1, i / 6), 1.15); kut(I.g('metal', '#454a4e'), [p[0], 3.65, p[1]], [0, 1], 2.3, 0.1, 0.07, true); } serit(B, on, 4.1, 8.3, 2.92, 3.56, 0.42, '#c9c9c4'); B.yazi(on, 5.2, 2, 2.98, 'acil', 0.45, { ince: false });
  B.eng(3.75, 4.55, KZ - 1.15, KZ, 3, 0); B.eng(9.65, 10.45, KZ - 1.15, KZ, 3, 0);
}

function arka(B) {
  const { K } = B, T = LEVHA(); celikMerdiven(B, [-8.6, -4.6, G + 0.25, G + 2.75], B.h(-6, G + 2) + 0.1, 12, 1.66);
  // köşedeki gri levhalı bölme
  const kb = (u0, u1, v0, v1, h, mal, renk, l) => { const n = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]; for (const yl of B.yollar(n)) { const N = yl.n(0); B.cephe(yl, -1, h, N[2] > 0.5 ? l : [], { mal, renk, yanak: '#5f6365' }); } B.levha(K.g('duz', '#a5a6a2'), n, h, 1); B.eng(u0, u1, v0, v1, h); };
  kb(-14.2, -9, 8.8, 12.2, 2.9, T, '#a5a9ab', [{ a: 0.5, b: 1.5, c: 0, d: 2.1, dolgu: '#b9bab5' }, { a: 3.9, b: 4.8, c: 0, d: 2.1, dolgu: '#b9bab5' }]); kb(-8.6, -4.4, 10.2, 12.2, 2.3, 'duz', '#8a8c8a', [{ a: 0.3, b: 2, c: 0, d: 2, dolgu: '#a09d92' }, { a: 2.1, b: 3.8, c: 0, d: 2, dolgu: '#a09d92' }]);
  kb(-4.2, 13, 9.4, 12.3, 3, 'duz', '#949390', [{ a: 1, b: 3.4, c: 0.1, d: 2.3, p: P.panjur }, { a: 5, b: 6.6, c: 0.9, d: 2, p: P.panjur }, { a: 8, b: 10.6, c: 0, d: 2.3, dolgu: '#7b7c79' }, { a: 12.2, b: 13.6, c: 1, d: 2, p: P.panjur }, { a: 14.4, b: 16.4, c: 0, d: 2.2, dolgu: '#a8a59b' }]);
  { const yl = cepheYol([-4.2, 12.3], [13, 12.3], [0, 1]); for (const u of [8.68, 9.92]) for (const y of [0.62, 1.7]) yuvarlak(B, yl, u, y, 0.46, { renk: '#6d7170', halka: 0.05, yan: 0, n: 12, cam: '#34352f' }); for (const u of [8, 9.27, 10.54]) serit(B, yl, u - 0.03, u + 0.06, 0, 2.3, 0.16, '#6b4a36', { ince: true }); serit(B, yl, 7.97, 10.6, 2.24, 2.32, 0.16, '#6b4a36', { ince: true }); }
  B.kutu(-4.4, 13.05, 9.2, 12.6, 3, 3.12, 'duz', '#7a5b43', { ince: true, alt: true }); for (const [u, w] of [[-2, 1.6], [3.6, 2], [9, 1.8]]) { B.kutu(u - w / 2, u + w / 2, 9.7, 11.2, 3.1, 4.2, 'metal', '#878c8d', { ince: true }); B.kutu(u - w / 2 + 0.2, u + w / 2 - 0.2, 11.2, 11.3, 3.25, 4.05, 'duz', '#3d4143', { ince: true }); } B.klima(-12, 10.4, 2.8, 2, { du: 1.9 });
}

function saha(B) {
  // cadde kaldırımı: bina ile yol arasında kalan şerit
  B.zemin(parke(), '#8a857c', [[A - 1.2, -11.6], [D, -11.9], [D, KZ - 1.7], [A - 0.1, KZ - 1.7], [A - 0.1, 8.6], [A - 1.4, 8.6]], 0.1); for (const u of [-10, 11.8]) B.agac(u, -11.2, 5.2 + B.r() * 1.2, 'cinar'); dizi([A - 1.1, -6], [A - 1.1, 7], 2.6, (u, v) => direkcik(B, u, v));
  for (const u of [-1.4, 1.6]) B.bayrak(u, -10.4, 7.5); B.fener(12, -10.8, 6, { don: PI / 2, boy: 2.4 });
  // köşedeki direkte iki yüzlü ACİL kutusu ve kırmızı seyyar büfe
  { const u = -13.7, v = -11.1, y = B.h(u, v); sil(B.I.g('metal', '#8f9495'), u, y, v, 0.06, 0.05, 4.4, 8); B.eng(u - 0.1, u + 0.1, v - 0.1, v + 0.1, y + 4.4, 0); B.kutu(u + 0.02, u + 1.42, v - 0.11, v + 0.11, y + 3.55, y + 4.1, 'duz', '#c6bfa6', { ince: true, alt: true }); for (const s of [1, -1]) B.yazi(cepheYol([u + 0.02, v + 0.11 * s], [u + 1.42, v + 0.11 * s], [0, s]), 0.05, 1.3, y + 3.64, 'acil', 0.02); }
  { const u = -13.35, v = -9.3, y = B.h(u, v) + 0.12, K = '#9c1f1b'; B.kutu(u - 0.6, u + 0.6, v - 0.42, v + 0.42, y + 0.32, y + 1.12, 'duz', K, { ince: true, alt: true }); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.kutu(u + a * 0.56 - 0.03, u + a * 0.56 + 0.03, v + b * 0.38 - 0.03, v + b * 0.38 + 0.03, y, y + 2, 'duz', K, { ince: true }); B.kutu(u - 0.54, u + 0.54, v - 0.36, v + 0.36, y + 1.12, y + 1.75, 'metal', '#5f7079', { ince: true }); B.kutu(u - 0.85, u + 0.85, v - 0.68, v + 0.62, y + 2, y + 2.12, 'duz', '#c0ae86', { ince: true, alt: true }); B.eng(u - 0.6, u + 0.6, v - 0.42, v + 0.42, y + 2.1, 0); }
}

export function kur() { const B = new Is(37.865746, 32.491132, 81, 0); B.T = LEVHA(); govde(B); giris(B); arka(B); saha(B); return B.bitir(); }
