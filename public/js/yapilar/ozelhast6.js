// İktap Sokak boyunca uzanan beş katlı özel hastane blokları. Yerel eksen: -36 derece dönük; u'nun eksi yanı İktap Sokak, artı yanı otopark; güneydoğu ucu (v artı) köşedeki yüksek bloğa (ozelhast7.js) bitişiktir. İkisi bugün aynı sıranın parçalarıdır; haritada "geçici olarak kapalı" görünür, bina yerindedir.
// OSM'de yalnız yer noktası var, bina çizilmemiş; ölçü uydu görüntüsünden alındı. Haritada boş arsaya konan dolgu evler (d6380, d6381) kaldırıldı.
// Dar pencereleri kırmızı ince dikmelerle ayrılan iki blok, aralarında kırmızı baca kulesi, üstlerinde geri çekik cam kuşaklı kat; otopark yanında boydan boya tek katlı alçak bölüm ve mavi-beyaz alın. Kaynak: Sokak Görünümü ve uydu, Mart 2026.
// Gerçek binadaki marka, ad ve logo yazılmadı; yalnız "HASTANE" ve "ACİL".
// TAHMİN: İktap Sokak yüzünün pencere düzeni ve giriş yeri, kuzeybatı ucu, damdaki makineler.
import { ara, asfalt, cepheYol, kut, LEVHA, P, parke, PI, SAC } from './beyhekim-ortak.js';
import { direkcik, dizi, klimaDis, sacak, saksi, serit, tente, Is } from './merkez-hastane-ortak.js';
export const OSM = ['d6380', 'd6381'];
export const AGAC_YOK = 0.7;

const ZK = 0.25, K1 = 3.7, KY = 3, UST = K1 + 4 * KY, KRM = '#8e2a22', MAV = '#1d4a90', GRI = '#aeb2b3', KOY = '#4a5156';
const D1 = [8.6, 18.65], D2 = [8.55, 11], D3 = [8.5, 8], D4 = [8.5, -16.3], B1 = [-13, 18.65], B2 = [-12, 8], B3 = [-7, -17];

/** Dikmeli cephe: her aksta dar pencere, arada kırmızı dikme; her üçüncü dikme koyu gri */
function dikmeli(B, yl, y0, y1, kat, adim, o = {}) {
  const n = Math.round(yl.L / adim), w = yl.L / n, p = []; for (let k = 0; k < kat; k++) for (let i = 0; i < n; i++) if (!o.bos || B.r() > o.bos) p.push({ a: i * w + 0.24, b: (i + 1) * w - 0.24, c: K1 + k * KY + 0.85, d: K1 + k * KY + 2.5, p: B.sec([P.dar, P.dar, P.ikiliStor, P.ikiliPerde]), y: B.r() < 0.36 });
  B.cephe(yl, y0, y1, p, { mal: 'duz', renk: GRI, yanak: '#c2c4c2', sove: [0.04, 0.04], soveRenk: '#c4c6c4', derin: 0.15 }); for (let i = 0; i <= n; i++) serit(B, yl, Math.max(0, i * w - 0.13), Math.min(yl.L, i * w + 0.13), K1, y1, 0.32, o.koyu && i % 3 === 1 ? KOY : KRM, { ince: i % 3 !== 0 }); serit(B, yl, 0, yl.L, y1 - 0.05, y1 + 0.95, 0.42, KRM, { mal: LEVHA() });
}

function govde(B) {
  const { I } = B, z = { mal: LEVHA(), renk: '#a2a6a6', yanak: '#bfc1bf', derin: 0.16 };
  // otopark yüzü
  dikmeli(B, cepheYol(D1, D2, [1, 0]), 3.4, UST - 0.3, 4, 0.95); dikmeli(B, cepheYol(D3, D4, [1, 0]), 3.4, UST, 4, 1.35); { const yl = cepheYol(D2, D3, [1, 0]); B.cephe(yl, 0, UST + 3, [], { mal: 'duz', renk: GRI }); serit(B, yl, 0.1, yl.L - 0.1, 3.4, UST + 4.2, 1.1, KRM, { mal: LEVHA() }); B.kutu(8.2, 9.8, 8.4, 10.6, UST + 4.2, UST + 4.6, 'duz', '#5a5f61', { ince: true }); }
  // sokak yüzü
  const b1 = cepheYol(B1, B2, [-1, 0]), b2 = cepheYol(B2, B3, [-1, 0]); dikmeli(B, b1, K1, UST, 4, 1.5, { koyu: 1 }); dikmeli(B, b2, K1, UST, 4, 1.5, { koyu: 1 }); B.cephe(b1, -1, K1, [1, 4, 7].map(a => ({ a, b: a + 2.4, c: 0.9, d: 2.8, p: B.sec([P.lobi, P.bant]), y: B.r() < 0.7 })), z); B.cephe(b2, -1, K1, [{ a: 4.2, b: 6, c: ZK, d: 2.9, p: P.giris, y: true }, { a: 6, b: 7.8, c: ZK, d: 2.9, p: P.giris, y: true }, { a: 1, b: 3.6, c: 0.8, d: 2.8, p: P.lobi, y: true }, { a: 8.4, b: 11, c: 0.8, d: 2.8, p: P.lobi, y: true }, ...[13, 16.2, 19.4, 22.4].map(a => ({ a, b: a + 2.2, c: 1, d: 2.8, p: B.sec([P.bantStor, P.bant]), y: B.r() < 0.6 }))], z); for (const [u, k] of [[2.3, 1], [8.3, 2], [14.3, 1], [17.3, 3], [21.8, 2]]) klimaDis(B, b2, u, K1 + k * KY - 0.05);
  // kuzeybatı ucu
  { const yl = cepheYol(B3, D4, [0, -1]), p = []; for (let k = 0; k < 4; k++) for (const u of [4, 11]) p.push({ a: u - 0.7, b: u + 0.7, c: K1 + k * KY + 0.95, d: K1 + k * KY + 2.4, p: P.ikili, y: B.r() < 0.4 }); B.cephe(yl, -1, UST, p, { mal: 'duz', renk: '#a7aaaa', yanak: '#bfc1bf', sove: [0.05, 0.04], soveRenk: '#c4c6c4' }); serit(B, yl, 0, yl.L, UST - 0.05, UST + 0.95, 0.42, KRM, { mal: LEVHA() }); }
  // dam ve geri çekik cam kuşaklı katlar
  const n = [B1, D1, D4, B3, B2]; B.dam(n, UST + 0.9, { par: 0.8, renk: '#7e2a23', dam: '#a5a4a0' }); for (const m of [[[-11, 18.5], [7, 18.5], [7, 11.4], [-10.6, 11.4]], [[-9.6, 6.6], [6.9, 6.6], [6.9, -8], [-7.4, -8]]]) { for (const yl of B.yollar(m)) { const N = yl.n(0); B.cephe(yl, UST, UST + 3.3, Math.abs(N[0]) > 0.5 ? B.bant(0.2, yl.L - 0.2, UST + 1.1, UST + 2.6, [P.bant, P.bantStor, P.mavi], 1.9, { yan: 0.35 }) : [], { mal: 'duz', renk: '#a3a8aa' }); } B.dam(m, UST + 3.3, { par: 0.3, renk: '#8b8f90', dam: '#a9a8a3' }); }
  B.kirma(-9.4, 6.4, -7.6, 6, UST + 3.1, 1.2, 0, '#5b4334', { mal: SAC(), sacRenk: '#5a534c' }); B.kutu(-9, 6.6, 6.9, 11.1, UST + 0.2, UST + 2.2, 'duz', '#a4a6a4'); B.klima(-4.8, -10.6, UST + 0.15, 4, { du: 2.8 }); B.klima(-3.4, -13.8, UST + 0.15, 3, { du: 3, w: 2, h: 1.6 }); for (const [u, v] of [[2, 14], [4, 13]]) kut(I.g('metal', '#8d9294'), [u, UST + 3, v], [1, 0], 0.5, 1.6, 0.5);
  B.eng(-12.7, 8.6, 13, 18.65, UST + 1); B.eng(-12.2, 8.6, 7.6, 13, UST + 1); B.eng(-11.2, 8.5, 2, 7.6, UST + 1); B.eng(-10, 8.5, -4, 2, UST + 1); B.eng(-8.8, 8.5, -10, -4, UST + 1); B.eng(-7.6, 8.5, -16.6, -10, UST + 1);
}

function alcak(B) {
  // otopark yanında tek katlı bölüm: mavi-beyaz alın, acil kapısı
  const n = [[8.5, 17.2], [12.2, 17], [12.1, -16], [8.5, -16.2]], dg = cepheYol(n[1], n[2], [1, 0]), z = { mal: LEVHA(), renk: '#adb1b1', yanak: '#c0c2c0', derin: 0.15 }, p = [{ a: 1, b: 2.4, c: ZK, d: 2.5, dolgu: '#a8521c' }]; for (const a of [4, 7, 18.4, 21.4, 24.4, 27.6]) p.push({ a, b: a + 2.3, c: 1, d: 2.6, p: B.sec([P.bant, P.bantStor, P.lobi]), y: B.r() < 0.6 }); for (const a of [11.6, 13.4]) p.push({ a, b: a + 1.8, c: ZK, d: 2.75, p: P.giris, y: true }); B.cephe(dg, -1, 3, p, z);
  for (const [a, b, y] of [[n[0], n[1], [0, 1]], [n[2], n[3], [0, -1]]]) B.cephe(cepheYol(a, b, y), -1, 3, [], z); serit(B, dg, 0, dg.L, 2.95, 4.25, 0.24, '#c3c6c5', { mal: LEVHA() }); serit(B, dg, 0, 6.4, 3, 4.2, 0.28, MAV); serit(B, dg, 16.6, 24.8, 3, 4.2, 0.28, MAV); B.yazi(dg, 17.4, 6.4, 3.25, 'hastaneBeyaz', 0.31, { ince: false }); B.dam(n, 3.95, { par: 0.3, renk: '#a9acab', dam: '#a09f9a' }); B.klima(10.2, -11, 3.65, 5, { du: 0, dv: 4.6 });
  sacak(B, dg, 10.8, 16, 2.95, 0.9, 2.6, '#c0c3c2', { mal: LEVHA(), ayak: [11.1, 15.7], ayakRenk: '#a5a9aa', yazi: ['acil', 2.6] }); { const q = dg.k(13.4, 0); B.merdiven(q[0], q[1], [1, 0], 4, ZK, B.h(13.4, q[1]) + 0.1, 'duz', '#98948c'); } B.eng(8.5, 12.2, -16.1, 17.1, 4);
}

function saha(B) {
  const b2 = cepheYol(B2, B3, [-1, 0]), N = b2.n(0), t = [N[2], -N[0]]; void t; sacak(B, b2, 3.6, 8.4, 3, 0.8, 1.7, MAV, { yazi: ['hastaneBeyaz', 3.2] }); { const q = b2.k(6, 0); B.merdiven(q[0], q[1], [N[0], N[2]], 3.8, ZK, B.h(...b2.k(6, 1.2)) + 0.1, 'duz', '#98948c'); } tente(B, b2, 8.7, 11.6, 3.1, 1.4, '#7c2a22'); tente(B, b2, 0.8, 3.4, 3.1, 1.3, '#7c2a22');
  B.zemin(parke(), '#87817a', [[-15.8, 18.6], [-13, 18.6], [-12, 8], [-7, -17], [-9.9, -17], [-14.9, 8]], 0.12); B.zemin(asfalt(), '#62635f', [[12.2, 18.6], [16.9, 18.6], [16.6, -13.6], [16.6, -16.6], [12.1, -16.6]], 0.12, { boy: 9 }); for (const a of [2, 12.4, 15.4, 18.4, 21.6]) { const q = b2.k(a, 1.7); saksi(B, q[0], q[1], { h: 1.4, en: 0.8 }); } dizi(b2.k(1, 2.7), b2.k(24, 2.7), 2.8, (u, v) => direkcik(B, u, v));
  B.tasit(14.6, 13.6, PI / 2, 0, '#c4c4bf'); B.tasit(15.2, -2.6, PI / 2, 3, '#c6c7c3'); B.tasit(14.6, 8.4, PI / 2, 1); B.tasit(14.6, -11.4, PI / 2, 2); { const q = b2.k(13.9, 2.2); B.fener(q[0], q[1], 5.6, { don: PI, boy: 2.2, kol: 0.5 }); } B.fener(16.4, -14.6, 6.4, { don: PI, boy: 2.6 }); void ara;
}

export function kur() { const B = new Is(37.878122, 32.488908, 93, -36 * PI / 180); B.T = LEVHA(); govde(B); alcak(B); saha(B); return B.bitir(); }
