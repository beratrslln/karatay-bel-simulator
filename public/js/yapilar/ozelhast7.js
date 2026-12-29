// Hastane Caddesi ile İktap Sokak'ın köşesindeki altı katlı özel hastane bloğu. Yerel eksen: -36 derece dönük; ön yüz (Hastane Caddesi) v'nin artı, İktap Sokak u'nun eksi yanındadır. Kuzeybatısındaki alçak bloklar ozelhast6.js'tedir; ikisi bugün aynı sıranın parçalarıdır.
// OSM'de yalnız yer noktası var, bina çizilmemiş; ölçü uydu görüntüsünden alındı. Haritada boş arsaya konan dolgu evler (d11645) kaldırıldı.
// Açık gri cephe, aksların arasında kırmızı ince dikmeler, üç katta dışa taşan delikli beyaz metal kuşak, en üstte kalın kırmızı alın. Zeminde mavi alın ve mavi giriş saçağı. Doğu yüzü sağıra yakın; kalın kırmızı düşey bant, çelik yangın merdiveni, damda tabela, önünde oksijen tankı. Kaynak: Sokak Görünümü ve uydu, Mart 2026 (batı yüzü 2014).
// Gerçek binadaki marka, ad ve logo yazılmadı; yalnız "HASTANE" ve "ACİL".
// TAHMİN: kat yükseklikleri, İktap Sokak yüzünün bugünkü rengi ve pencere sayısı, damdaki makineler.
import { ara, cepheYol, kut, LEVHA, P, parke, PI, SAC } from './beyhekim-ortak.js';
import { celikMerdiven, direkcik, dizi, engYol, klimaDis, kusak, oksijen, sacak, saksi, serit, Is } from './merkez-hastane-ortak.js';
export const OSM = ['d11645'];
export const AGAC_YOK = 0.7;

const ZK = 0.3, K1 = 3.9, KY = 3, UST = 18.2, TEPE = 19.8, GRI = '#a9adae', KRM = '#8e2a22', MAV = '#1d4a90', OB = [-12, 13], OD = [12.3, 13], AB = [-11, -15.35], AD = [10.6, -15.35], KUS = [3.72, 9.5, 15.5];

/** Akslı cephe: l [genişlik, pencere sayısı, niş mi]; aralarında kırmızı dikme, üstte kırmızı alın */
function akslar(B, yl, l, o = {}) {
  const top = l.reduce((t, q) => t + q[0], 0), pay = (yl.L - top) / 2, p = [], dik = [pay]; let a = pay, orta = null; for (const [w, n, nis] of l) { for (let k = 0; k < 5; k++) for (let i = 0; i < n; i++) { const e = 0.78, s = (w - 0.5 - n * e) / n, u = a + 0.25 + s / 2 + i * (e + s); p.push({ a: u, b: u + e, c: K1 + k * KY + 0.95, d: K1 + k * KY + 2.45, p: P.dar, y: B.r() < 0.36 }); } if (nis) orta = [a, a + w]; a += w; dik.push(a); }
  const N = yl.n(0); for (const [s, e, renk] of orta ? [[0, orta[0], GRI], [...orta, '#767d81'], [orta[1], yl.L, GRI]] : [[0, yl.L, GRI]]) B.cephe(cepheYol(yl.k(s), yl.k(e), [N[0], N[2]]), K1, UST, p.filter(q => q.a > s && q.a < e).map(q => ({ ...q, a: q.a - s, b: q.b - s })), { mal: 'duz', renk, yanak: '#c4c6c4', sove: [0.05, 0.04], soveRenk: '#c8cac8', derin: 0.16 }); for (const u of dik) serit(B, yl, u - 0.16, u + 0.16, K1, UST, 0.34, KRM, { ince: u !== dik[0] && u !== dik.at(-1) }); B.cephe(yl, UST, TEPE, [], { mal: LEVHA(), renk: KRM }); serit(B, yl, -0.35, yl.L + 0.35, UST, UST + 0.3, 0.42, KRM, { ince: true }); if (o.kus !== false) for (const y of KUS) kusak(B, yl, 0.05, yl.L - 0.05, y); return dik;
}

function govde(B) {
  const { K, I } = B, on = cepheYol(OB, OD, [0, 1]), bt = cepheYol(OB, AB, [-1, 0]), dg = cepheYol(OD, AD, [1, 0]), ark = cepheYol(AB, AD, [0, -1]);
  akslar(B, on, [[2.7, 2], [3.6, 3], [3.6, 3], [3.2, 2, 1], [3.6, 3], [3.6, 3], [2.7, 2]]); akslar(B, bt, [[2.7, 2], [3.6, 3], [3.6, 3], [3.6, 3], [3.6, 3], [3.6, 3], [3.6, 3], [2.7, 2]]);
  // doğu yüzü: kalkan, kırmızı bant, merdiven aralığı, dar arka bölüm
  const du = v => (13 - v) / 28.35 * dg.L, w = { mal: 'duz', renk: '#adb0b1', yanak: '#c4c6c4', sove: [0.05, 0.04], soveRenk: '#c8cac8', derin: 0.16 }, l = []; for (let k = 0; k < 5; k++) { for (const u of [4.6, 11.4]) l.push({ a: u - 0.75, b: u + 0.75, c: K1 + k * KY + 0.9, d: K1 + k * KY + 2.4, p: B.sec([P.ikili, P.ikiliStor, P.ikiliPerde]), y: B.r() < 0.35 }); l.push({ a: du(-7.2) - 0.5, b: du(-7.2) + 0.5, c: K1 + k * KY + 0.1, d: K1 + k * KY + 2.2, dolgu: '#7c8285' }); for (const v of [-10.9, -13.6]) l.push({ a: du(v) - 0.7, b: du(v) + 0.7, c: K1 + k * KY + 0.95, d: K1 + k * KY + 2.45, p: P.ikili, y: B.r() < 0.4 }); }
  B.cephe(dg, K1, UST, l, w); B.cephe(dg, UST, TEPE, [], { mal: LEVHA(), renk: KRM }); serit(B, dg, -0.35, dg.L, UST, UST + 0.3, 0.42, KRM, { ince: true }); serit(B, dg, du(-3.3), du(-5.9), 0.2, TEPE + 0.5, 0.75, KRM, { mal: LEVHA() }); for (const [a, b] of [[0, 0.5], [7.4, 8.1], [du(-9.1), du(-9.4)], [du(-12.1), du(-12.35)], [du(-14.9), du(-15.3)]]) serit(B, dg, a, b, K1, UST, 0.3, KRM, { ince: a > 0 }); for (const y of KUS) { kusak(B, dg, 0.05, du(-3.2), y); kusak(B, dg, du(-9.3), dg.L - 0.1, y); } for (const [u, k] of [[2, 1], [9.4, 2], [du(-12.2), 1], [2, 3]]) klimaDis(B, dg, u, K1 + k * KY + 0.3);
  { const a = dg.k(du(-5.95), 0), b = dg.k(du(-9.05), 0), u = Math.max(a[0], b[0]) + 0.12; celikMerdiven(B, [u, u + 2.1, -9.05, -5.95], B.h(u, -7) + 0.1, 12, 1.62, '#9fa4a5', { kafes: 1 }); }
  // zemin kat
  const z = { mal: LEVHA(), renk: '#a9adad', yanak: '#c0c2c0', derin: 0.16 }; B.cephe(on, -1, K1, [[0.7, 3.2, P.lobi], [3.9, 6.8, P.lobi], [7.5, 10.2, P.lobi], [10.6, 12.2, P.giris], [12.2, 13.8, P.giris], [14.2, 17, P.lobi], [17.8, 20.4, P.lobi], [21.2, 23.6, P.lobi]].map(([a, b, p]) => ({ a, b, c: p === P.giris ? ZK : 0.85, d: 2.75, p, y: true })), z); B.cephe(bt, -1, K1, [2, 5.6, 9.2, 16.4, 20, 23.6].map(a => ({ a, b: a + 2.6, c: 0.9, d: 2.7, p: B.sec([P.lobi, P.bant]), y: B.r() < 0.7 })).concat([{ a: 12.9, b: 15.1, c: 0.15, d: 2.6, p: P.giris, y: true }]), z); B.cephe(dg, -1, K1, [{ a: 3, b: 4.4, c: 0.1, d: 2.5, dolgu: '#8b9193' }, { a: 6.4, b: 8.6, c: 1.5, d: 2.7, p: P.bantStor }, { a: 11.6, b: 13.6, c: 1.5, d: 2.7, p: P.bant }], z);
  serit(B, on, 0, on.L, 2.95, 3.68, 0.2, MAV); serit(B, bt, 0, bt.L, 2.95, 3.68, 0.2, MAV); B.cephe(ark, 9, TEPE, [], { mal: 'duz', renk: '#a4a7a7' });
  // dam: bir yanı kahverengi oluklu sac, önde gölgelikli teras, kırmızı bandın üstünde tabela
  B.dam([OB, OD, AD, AB], TEPE, { par: 0.7, renk: '#7e2a23', dam: '#a3a29d' }); B.kirma(-10.6, 1.4, -14.4, 6.4, TEPE - 0.6, 1.5, 0, '#5b4334', { mal: SAC(), sacRenk: '#5a534c' }); B.kutu(2, 9.4, -14.4, -10, TEPE - 0.7, TEPE + 2.4, 'duz', '#a9aba9'); { const y = TEPE + 2.1; B.kutu(3.2, 11.6, 3, 12.2, y, y + 0.14, SAC(), '#8d8f8c', { alt: true }); for (const u of [3.4, 7.4, 11.4]) for (const v of [3.2, 12]) kut(I.g('metal', '#6a6f71'), [u, TEPE - 0.6, v], [1, 0], 0.1, 2.75, 0.1); B.korkuluk([[2.4, TEPE, 12.7], [11.9, TEPE, 12.7], [11.6, TEPE, 2.6]], 0.9, '#a9adad', { adim: 2, engel: false }); } B.klima(-9, 9.6, TEPE - 0.65, 4, { du: 2.6 });
  { const u = 10.9, y = TEPE + 0.5; for (const v of [-2.6, -4.4, -6.4]) kut(K.g('metal', '#5f6568'), [u, TEPE - 0.6, v], [1, 0], 0.14, 4.4, 0.14); B.kutu(u - 0.12, u + 0.22, -7.4, -1.8, y + 0.7, y + 2.9, 'duz', MAV, { alt: true }); const yl = cepheYol([u + 0.22, -1.8], [u + 0.22, -7.4], [1, 0]); B.yazi(yl, 0.5, 4.6, y + 1.5, 'hastaneBeyaz', 0.03, { ince: false }); B.yazi(cepheYol([u - 0.12, -1.8], [u - 0.12, -7.4], [-1, 0]), 0.5, 4.6, y + 1.5, 'hastaneBeyaz', 0.03); B.lamba(u + 1, y + 0.6, -4.6, '#dfe8ff', 1.4); }
  B.eng(-12, 12.2, 5, 13, TEPE); B.eng(-11.7, 11.8, -6, 5, TEPE); B.eng(-11.3, 10.9, -15.35, -6, TEPE);
}

function giris(B) {
  const on = cepheYol(OB, OD, [0, 1]), y0 = B.h(0.2, 16) + 0.1; serit(B, on, 9.8, 14.6, -0.8, ZK, 1.7, '#8d8983', { mal: parke() }); B.merdiven(0.2, 14.7, [0, 1], 4.6, ZK, y0, 'duz', '#98948c'); sacak(B, on, 9.9, 14.5, 2.95, 1.15, 1.9, MAV, { ayak: [10.2, 14.2], ayakRenk: '#a9adad', yazi: ['hastaneBeyaz', 3.6] });
  { const bt = cepheYol(OB, AB, [-1, 0]); sacak(B, bt, 12.4, 15.6, 2.95, 0.7, 1.3, MAV, { yazi: ['acilBeyaz', 2] }); } serit(B, on, 1, 1.5, ZK, ZK + 1.2, 0.2, '#8f9698', { ince: true });
}

function saha(B) {
  B.zemin(parke(), '#87817a', [[-15.1, 17.2], [13.8, 17.2], [16.6, 12], [18.6, -15], [10.7, -15.3], [12.4, 13], [-12, 13], [-11, -15.3], [-13.8, -15.3], [-15, 10]], 0.12, { boy: 9 }); for (const [u, h] of [[-11.9, 3.2], [-4, 3.6], [4.4, 3.4], [8.2, 3.8], [11.8, 3]]) saksi(B, u, 16.1, { tip: 'cam', h, en: 1.25, renk: '#5b4a3c' }); dizi([-14.6, 17.4], [13.4, 17.2], 2.3, (u, v) => direkcik(B, u, v)); for (const v of [9, 6.4, -6, -9]) saksi(B, -13.2 + (9 - v) * 0.035, v, { h: 1.4, en: 0.8 });
  oksijen(B, 15.2, 5.4); B.tasit(-7.9, 15.6, PI, 3, '#c6c7c3'); B.tasit(16.2, -3.6, PI / 2, 0); B.tasit(16.4, -9.4, PI / 2, 2, '#c4c4bf'); for (const u of [-3, -2.0]) void u; for (const v of [0.6, 1.6, 2.6]) B.bayrak(14 + v * 0.02, v * 1.7 - 1.4, 7); B.fener(13.4, 15.6, 6.6, { don: PI / 2, boy: 2.6 }); B.fener(-14.2, 1, 5.6, { don: PI, boy: 2.2, kol: 0.5 });
}

export function kur() { const B = new Is(37.877864, 32.489117, 91, -36 * PI / 180); B.T = LEVHA(); govde(B); giris(B); saha(B); return B.bitir(); }
