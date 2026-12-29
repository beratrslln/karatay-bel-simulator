// Sait Paşa Caddesi ile Kemha Sokak'ın köşesindeki dört katlı özel hastane. Yerel eksen: 20 derece dönük; u caddeye koşut, v güneye; cadde v'nin eksi yanındadır.
// Taban: OSM w290659798. Doğusundaki mozaik kaplı apartman (w290659796) bitişik komşudur, haritadan çizilir.
// Zemin kat siyah granit ve geniş vitrin; üstünde dışa taşan beyaz levhalı üç kat, turuncu çerçeve, küçük kare pencereler. Sokak yüzünde boydan boya bombeli cam şerit, altında yuvarlak ayaklı beyaz giriş saçağı; damda beyaz ızgara perde. Kaynak: 2014 sokak panoraması, uydu ve arka yüzün Mart 2026 görüntüsü (önün yeni görüntüsü yok).
// Gerçek binadaki marka, ad ve logo yazılmadı; yalnız "HASTANE" ve "ACİL".
// TAHMİN: kat yükseklikleri, acil kapısının yeri, güney yüzünün küçük pencereleri, damdaki makineler. Boyanın rengi 2014 görüntüsündendir.
import { ara, cepheYol, kut, LEVHA, P, parke, PI, SAC } from './beyhekim-ortak.js';
import { asma, direkcik, dizi, engYol, klimaDis, pano, pilon, rampa, sacak, saksi, serit, yay, Is } from './merkez-hastane-ortak.js';
export const OSM = ['w290659798'];
export const AGAC_YOK = 0.6;

const ZK = 0.36, K1 = 4.3, KY = 3.25, K2 = K1 + 0.8, UST = K2 + 3 * KY, TEPE = UST + 0.85, BYZ = '#c3c4c0', TRN = '#cf6a14', SYH = '#303234', KRM = '#8a3a30';
const N0 = [-4.3, -12.7], N1 = [8.3, -12.7], D1 = [7.7, 6.6], D2 = [2.3, 7.8], G1 = [1.6, 13.2], G0 = [-9.4, 12], PAH = [-5.6, -11.3], Z0 = [-4.3, -11.8], Z1 = [8.3, -11.8], Z2 = [-8.6, 12.1];
const ust = (B, yl, l) => B.cephe(yl, K1, TEPE, l, { mal: LEVHA(), renk: BYZ, yanak: '#8f9496', soveRenk: '#8b9193', sove: [0.16, 0.06], derin: 0.2 }), cer = (B, yl, a, b) => { serit(B, yl, a, b, K1 - 0.02, K2, 0.16, TRN, { mal: LEVHA() }); serit(B, yl, a, b, UST + 0.05, TEPE + 0.12, 0.16, TRN, { mal: LEVHA() }); };

function govde(B) {
  const { K, I } = B, kare = l => [0, 1, 2].flatMap(k => l.map(u => ({ a: u - 0.62, b: u + 0.62, c: K2 + k * KY + 0.95, d: K2 + k * KY + 2.2, p: B.sec([P.mavi, P.dar, P.dar]), y: B.r() < 0.4 })));
  // dışa taşan üst katlar
  const on = cepheYol(N0, N1, [0, -1]); ust(B, on, kare([2.1, 6.1, 10.1])); cer(B, on, 0, on.L); serit(B, on, 0, 0.55, K2, UST + 0.05, 0.16, TRN, { mal: LEVHA() });
  const ph = cepheYol(PAH, N0, [-1, -1]); ust(B, ph, []); cer(B, ph, 0, ph.L);
  const bt = cepheYol(PAH, G0, [-1, 0]); ust(B, bt, kare([2.4, 5.1, 12.7, 15.4, 18.1, 20.8])); cer(B, bt, 0, 7); cer(B, bt, 10.7, bt.L); for (const [a, b] of [[0, 0.5], [bt.L - 0.55, bt.L]]) serit(B, bt, a, b, K2, UST + 0.05, 0.16, TRN, { mal: LEVHA() });
  { const l = yay(bt, 7, 10.7, 0.75, 4), M = 2.3; for (let i = 0; i < 4; i++) { const yl = cepheYol(l[i], l[i + 1], [-1, 0]); B.cephe(yl, K1 + 0.4, TEPE + 0.35, Array.from({ length: 5 }, (_, k) => ({ a: 0.03, b: yl.L - 0.03, c: K1 + 0.5 + k * M, d: K1 + 0.5 + (k + 1) * M - 0.06, p: B.sec([P.mavi, P.maviKoyu]), y: B.r() < 0.35 })), { mal: 'metal', renk: '#7e8d92', tek: 1 }); } B.levha(K.g('metal', '#8b9698'), l, TEPE + 0.35, 1); B.levha(K.g('metal', '#6d7678'), l, K1 + 0.4, -1); }
  // güney: sağır oluklu sac, altı kırmızı sıva; arka girinti kırmızı sıva
  const gn = cepheYol(G0, G1, [0, 1]); B.cephe(gn, K1, TEPE, [], { mal: SAC(), renk: '#b9bcba' }); B.cephe(gn, -1, K1, [{ a: 7.6, b: 8.6, c: ZK, d: 2.4, dolgu: '#5d6062' }, { a: 3, b: 4.2, c: 1.6, d: 2.8, p: P.ferforje }], { mal: 'duz', renk: KRM });
  for (const [a, b, y] of [[G1, D2, [1, 0]], [D2, D1, [0, 1]]]) { const yl = cepheYol(a, b, y); B.cephe(yl, -1, TEPE, [0, 1, 2, 3].map(k => ({ a: yl.L / 2 - 0.75, b: yl.L / 2 + 0.75, c: (k ? K2 + (k - 1) * KY : 0.6) + 0.95, d: (k ? K2 + (k - 1) * KY : 0.6) + 2.3, p: B.sec([P.ikili, P.ikiliStor]), y: B.r() < 0.4 })), { mal: 'duz', renk: KRM, yanak: '#6e3028' }); for (const k of [1, 2]) klimaDis(B, yl, 0.8, K2 + (k - 1) * KY + 0.4); }
  B.cephe(cepheYol(N1, D1, [1, 0]), 8, TEPE, [], { mal: 'duz', renk: '#8c8781' }); B.levha(K.g(LEVHA(), '#a9abab'), [PAH, N0, N1, D1, G1, G0], K1, -1, [], 4.8);
  // zemin kat: siyah granit, geniş vitrin
  const g = { mal: LEVHA(), renk: SYH, yanak: '#b7b9b6', derin: 0.16, sove: [0.09, 0.05], soveRenk: '#c0c2bf' }; B.cephe(cepheYol(Z0, Z1, [0, -1]), -1, K1, [[0.5, 4.1], [4.4, 8], [8.3, 11.9]].flatMap(([a, b]) => [0, 1].map(i => ({ a: ara(a, b, i / 2), b: ara(a, b, (i + 1) / 2), c: 1.25, d: 3.5, p: P.lobi, y: true }))), g);
  const zb = cepheYol(Z0, Z2, [-1, 0]); B.cephe(zb, -1, K1, [...[1.1, 2.7, 4.3].map(a => ({ a, b: a + 1.6, c: 1.25, d: 3.4, p: P.lobi, y: true })), ...[[7.4, P.lobi], [9.05, P.giris], [10.7, P.giris], [12.35, P.lobi]].map(([a, p]) => ({ a, b: a + 1.65, c: ZK + 0.02, d: 3.3, p, y: true })), ...[15.4, 17].map(a => ({ a, b: a + 1.6, c: 1.25, d: 3.2, p: P.bantStor, y: B.r() < 0.6 })), { a: 20, b: 22.4, c: ZK + 0.02, d: 2.9, p: P.giris, y: true }], g); B.yazi(zb, 20.1, 2.2, 3.15, 'acilBeyaz', 0.08, { ince: false });
  // dam: ızgara perde, sokak yanında güneye doğru yükselen levha
  const n = [PAH, N0, N1, D1, D2, G1, G0]; B.dam(n, TEPE, { par: 0.5, renk: '#8d8f8c', dam: '#9a9994' }); { const y = TEPE - 0.05; pano(B, on, 0.2, on.L - 0.1, y, 2.5, 'panjur', -0.35); pano(B, ph, 0, ph.L, y, 2.5, 'panjur', -0.35); pano(B, bt, 0.1, bt.L - 0.1, y, 2.5, 'panjur', -0.35); const a = bt.k(12, -0.3), b = bt.k(bt.L - 0.1, -0.3), c = bt.k(bt.L - 0.1, -0.7), q = bt.k(12, -0.7), G = K.g(SAC(), '#a3a7a8'), z = y + 2.5; G.uc([a[0], z, a[1]], [b[0], z, b[1]], [b[0], z + 2.1, b[1]], bt.n(0)); G.uc([q[0], z, q[1]], [c[0], z, c[1]], [c[0], z + 2.1, c[1]], bt.n(0).map(v => -v)); G.dort([a[0], z, a[1]], [q[0], z, q[1]], [c[0], z + 2.1, c[1]], [b[0], z + 2.1, b[1]], [0, 1, 0]); G.dort([b[0], z, b[1]], [c[0], z, c[1]], [c[0], z + 2.1, c[1]], [b[0], z + 2.1, b[1]], [0, 0, 1]); }
  B.kutu(-3.6, 1, -11.4, -6.6, TEPE - 0.5, TEPE - 0.3, SAC(), '#7c3426'); B.kirma(1.8, 7.4, -11.6, 5.8, TEPE - 0.45, 1.2, 0, '#7c3426', { mal: SAC(), sacRenk: '#74706a' }); B.kutu(-7, -3, 6.2, 11, TEPE - 0.5, TEPE + 2.1, 'duz', '#8c4a3e'); B.klima(-4.4, -3.4, TEPE - 0.45, 4, { du: 0.4, dv: 2.5 });
  engYol(B, zb, 0, zb.L, -7.4, 0, TEPE, 1); asma(B, bt, 0, bt.L, -1.4, 0, K1, TEPE); asma(B, on, 0, on.L, -1, 0, K1, TEPE); B.eng(-1, 8.2, -11.8, 6.8, TEPE); B.eng(-4, 1.6, 6, 12.6, TEPE, 0); void I;
}

function giris(B) {
  const { K } = B, zb = cepheYol(Z0, Z2, [-1, 0]), N = zb.n(0), y0 = B.h(...zb.k(11, 3.4)) + 0.1; serit(B, zb, 7, 14.6, -0.8, ZK, 2, '#8f8c86', { mal: parke() }); { const p = zb.k(11.2, 2); B.merdiven(p[0], p[1], [N[0], N[2]], 4.6, ZK, y0, 'duz', '#9a978f'); } { const a = zb.k(3.6, 1), b = zb.k(7, 1); rampa(B, a, b, 1.3, B.h(...a) + 0.1, ZK); }
  sacak(B, zb, 6.9, 14.8, 3.45, 0.85, 2.3, '#c5c6c2', { mal: LEVHA(), ayak: [7.3, 9.2, 13, 14.4], ayakRenk: '#bfc0bc', yazi: ['hastane', 4] }); { const k = u => { const p = zb.k(u, 1.95); return [p[0], ZK, p[1]]; }; B.korkuluk([k(7.1), k(8.8)], 0.95); B.korkuluk([k(13.6), k(14.6)], 0.95); }
  { const p = zb.k(21.2, 0); B.merdiven(p[0], p[1], [N[0], N[2]], 2.8, ZK, B.h(...zb.k(21.2, 1)) + 0.1, 'duz', '#9a978f'); } void K;
}

function saha(B) {
  B.zemin(parke(), '#87806f', [[-6.6, -18.8], [9.6, -18.8], [9.6, -12.4], [8.3, -11.7], [-4.3, -11.7], [-8.5, 12.2], [-11.2, 12], [-7.7, -13]], 0.12); const D = -PI / 2; B.tasit(6.6, -15.6, D, 1, '#8f8c80'); B.tasit(3.6, -15.8, D, 0); B.tasit(0.6, -15.7, D, 2, '#6a6d70'); B.tasit(-3.2, -15.7, D, 3, '#c6c7c3');
  for (const [u, v] of [[-6.9, -13], [-5.6, -15.2]]) B.bayrak(u, v, 9); pilon(B, -5.9, -17.7, 0.5, 5.4, '#a3221c', { en: 1.3 }); B.agac(8.8, -17.9, 6, 'cinar'); dizi([-6.4, -18.6], [9.2, -18.6], 2.4, (u, v) => direkcik(B, u, v)); for (const v of [-9.6, -7.2]) B.bank(-6.9 - (v + 9) * 0.16, v, PI / 2 + 0.16); saksi(B, -8.8, 3.6, { h: 1.5 }); saksi(B, -9.4, 7, { h: 1.6 }); B.fener(-7, -15.4, 6.2, { don: PI / 2, boy: 2.4 });
}

export function kur() { const B = new Is(37.86655, 32.48728, 85, 20 * PI / 180); B.T = LEVHA(); govde(B); giris(B); saha(B); return B.bitir(); }
