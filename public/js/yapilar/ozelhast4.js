// Beyşehir Caddesi'ndeki altı katlı özel hastane. Yerel eksen: u doğuya, v güneye (1,6 derece dönük); cadde v'nin eksi yanındadır.
// Taban: OSM w287831101 (doğu yüzü eğik), alan w287831116. Batıdaki dört katlı bina komşudur, haritadan çizilir.
// Yatay şeritli bej-mavi karo cephe; ortada üç kat yüksek açık giriş boşluğu, iki beyaz ayak ve cam saçak; üstte sağır kuşak, altında sürekli pencere olan gri metal son kat; batı kanadının üstü iki metre dışarı taşar. Batı yanında acil saçağı ve ambulans yolu, önünde açık mavi alçak duvarlı otopark. Kaynak: Sokak Görünümü ve uydu, Mart 2026 (arka yüz Ağustos 2014 ve Temmuz 2023).
// Gerçek binadaki marka, ad ve logo yazılmadı; yalnız "HASTANE" ve "ACİL".
// TAHMİN: kat yükseklikleri, doğu ve güney yüzünün pencere düzeni, damdaki makineler, giriş boşluğunun arka camı.
import { ara, asfalt, cepheYol, kut, LEVHA, P, parke, PI, sil } from './beyhekim-ortak.js';
import { asma, CIZGI, direkcik, dizi, kanat, klimaDis, pano, SERAMIK, serit, Is } from './merkez-hastane-ortak.js';
export const OSM = ['w287831101'];
export const AGAC_YOK = 0.8;

const KY = 3.9, U4 = 4 * KY, SAG = 19.9, SER = 21.9, UST = 24.1, BYZ = '#bcbeba', GM = '#8b9398', BEJ = '#b8b0a0', MV = [P.mavi, P.maviKoyu, P.mavi, P.maviKoyu], KB = [-28.8, -12], KD = [32.3, -12.1], GD = [21.2, 14.7], GB = [-28.1, 14.1];

/** Cephe: dört sıra büyük pencere, sağır kuşak, sürekli pencere, metal alın. l: pencere aralıkları [a, b] */
function yuzey(B, yl, y0, l, o = {}) {
  const T = CIZGI(), g = { mal: T, renk: '#e2e2de', yanak: '#6f7d92', derin: 0.22 }, p = []; for (let k = 0; k < 4; k++) if (k * KY + 1 > y0) for (const [a, b, m] of l) if (!m || m.includes(k)) { const n = Math.max(1, Math.round((b - a) / 1.5)); for (let i = 0; i < n; i++) p.push({ a: ara(a, b, i / n) + 0.04, b: ara(a, b, (i + 1) / n) - 0.04, c: k * KY + 1, d: k * KY + 3.35, p: B.sec(MV), y: B.r() < 0.3 }); }
  B.cephe(yl, y0, SAG, p, g); for (const q of p) if (B.r() < 0.09) kanat(B, yl, (q.a + q.b) / 2, q.c + 0.05, (q.b - q.a) * 0.92, 1.05); B.cephe(yl, SAG, SER, B.bant(0, yl.L, SAG + 0.05, SER - 0.05, [P.bant, P.bantStor, P.mavi], 2.2, { yan: 0.32 }), { mal: 'duz', renk: GM, tek: 1 }); B.cephe(yl, SER, UST, [], { mal: LEVHA(), renk: GM }); serit(B, yl, -0.05, yl.L + 0.05, SER - 0.02, SER + 0.24, 0.35, '#767e83', { ince: true }); void o;
}

function govde(B) {
  const { K, I } = B, V = -12, V2 = -14.3, W0 = -27.4, W1 = -12.4, G0 = -8, G1 = 15.4, GT = 3 * KY + 0.7;
  // kuzey yüzü: batı kanadının altı, giriş boşluğunun üstü, doğu kanadı
  const T = CIZGI(), g = { mal: T, renk: '#e2e2de', yanak: '#6f7d92', derin: 0.22 };
  { const yl = cepheYol(KB, [G0, V], [0, -1]), p = []; for (const k of [0, 1]) for (const [a, b] of [[3.4, 6.4], [8.6, 11.6], [18, 19.6]]) for (let i = 0; i < Math.round((b - a) / 1.5); i++) p.push({ a: a + i * 1.5 + 0.04, b: a + i * 1.5 + 1.46, c: k * KY + 1, d: k * KY + 3.35, p: B.sec(MV), y: B.r() < 0.3 }); B.cephe(yl, -1.4, 2 * KY, p, g); }
  yuzey(B, cepheYol([W1, V], [G0, V], [0, -1]), 2 * KY, [[1.4, 3]]);
  // dışarı taşan kanat
  yuzey(B, cepheYol([W0, V2], [W1, V2], [0, -1]), 2 * KY, [[1.9, 4.9], [6.1, 9.1], [11.6, 13.2]]); yuzey(B, cepheYol([W1, V2], [W1, V], [1, 0]), 2 * KY, []); yuzey(B, cepheYol([W0, V2], [W0, V], [-1, 0]), 2 * KY, []); B.levha(K.g(LEVHA(), '#979c9d'), [[W0, V2], [W1, V2], [W1, V], [W0, V]], 2 * KY, -1, [], 4.8); yuzey(B, cepheYol(KB, [W0, V], [0, -1]), 2 * KY, []);
  { const yl = cepheYol([G0, V], [G1, V], [0, -1]), p = []; for (const c of [4.1, 11.3, 18.2]) for (let i = 0; i < 3; i++) p.push({ a: c - 2.25 + i * 1.5 + 0.04, b: c - 0.75 + i * 1.5 - 0.04, c: 3 * KY + 1, d: 3 * KY + 3.35, p: B.sec(MV), y: B.r() < 0.3 }); B.cephe(yl, GT, SAG, p, g); B.cephe(yl, SAG, SER, B.bant(0, yl.L, SAG + 0.05, SER - 0.05, [P.bant, P.bantStor], 2.3), { mal: 'duz', renk: GM, tek: 1 }); B.cephe(yl, SER, UST, [], { mal: LEVHA(), renk: GM }); serit(B, yl, 0, yl.L, SER - 0.02, SER + 0.24, 0.35, '#767e83', { ince: true }); B.yazi(yl, 6.6, 10.4, 16.75, 'hastane', 0.16, { ince: false }); }
  yuzey(B, cepheYol([G1, V], KD, [0, -1]), -1.6, [[2, 3.6], [5.2, 6.8], [10.4, 13.4]]);
  // giriş boşluğu: içe doğru daralan duvarlar, geride camlı hol
  const H0 = [-2.8, -2.2], H1 = [8.6, -2.2]; for (const [a, b, y] of [[[G0, V], H0, [1, -0.4]], [H1, [G1, V], [-1, -0.4]]]) { const yl = cepheYol(a, b, y), p = []; for (const k of [0, 1, 2]) p.push({ a: yl.L / 2 - 1.5, b: yl.L / 2 + 1.5, c: k * KY + 1, d: k * KY + 3.2, p: B.sec(MV), y: B.r() < 0.5 }); B.cephe(yl, -1.2, GT, p, g); }
  B.cephe(cepheYol(H0, H1, [0, -1]), -1, GT, [...B.bant(0.3, 11.1, 0.06, 3.1, [P.giris, P.lobi, P.giris, P.lobi], 2.16, { yan: 1 }), ...[1, 2].flatMap(k => B.bant(0.3, 11.1, k * KY - 0.2, k * KY + 3.3, MV, 2.16, { yan: 0.55 }))], { mal: 'metal', renk: '#7f888d', tek: 1 }); B.levha(K.g('duz', '#9fa3a3'), [[G0, V], [G1, V], H1, H0], GT, -1); for (let i = 1; i < 8; i++) { const v = ara(V + 0.8, -3.2, i / 8), s = (v - V) / 9.8; kut(I.g('metal', '#8b9296'), [ara(3.7, 2.9, s), GT - 0.45, v], [1, 0], ara(22.4, 11.6, s), 0.35, 0.12, true); }
  for (const u of [-0.9, 6.6]) { B.kutu(u - 0.55, u + 0.55, V - 0.5, V + 0.6, -1, GT, LEVHA(), BYZ); B.eng(u - 0.55, u + 0.55, V - 0.5, V + 0.6, GT, 0); }
  // cam saçak ve askı çubukları
  { const y = 4.7; K.g('metal', '#8fa7b0').dort([-3.6, y, V - 4.2], [9.4, y, V - 4.2], [9.4, y + 0.5, -3], [-3.6, y + 0.5, -3], [0, 1, 0.05]); for (let i = 0; i <= 6; i++) { const u = ara(-3.6, 9.4, i / 6); kut(I.g('metal', '#a9afb1'), [u, y - 0.16, (V - 4.2 - 3) / 2], [0, 1], 13.2, 0.2, 0.1, true); } B.kutu(-3.8, 9.6, V - 4.4, V - 4.15, y - 0.3, y + 0.3, 'metal', '#a4aaac', { alt: true }); for (const u of [-1, 3, 7]) { B.lamba(u, y - 0.3, V - 2.4, '#ffe9c8', 2.2); B.lamba(u, y - 0.2, -5, '#ffe9c8', 2.2); } B.leke(2.9, V - 4, 9); B.lamba(2.9, GT - 1, -4, '#fff0d8', 3); }
  // doğu, güney ve batı yüzleri
  const dg = cepheYol(KD, GD, [1, 0.3]); yuzey(B, dg, -1.8, [[2.4, 5.4], [8, 11], [14, 17], [20, 23], [25.2, 26.7]]); { const N = dg.n(0), k = (a, d) => { const p = dg.k(a, d); return p; }, n = [k(6.4, 0), k(7.6, 1.7), k(12.4, 1.7), k(13.6, 0)]; for (let i = 0; i < 3; i++) { const yl = cepheYol(n[i], n[i + 1], [N[0], N[2] + (i - 1) * 0.6 * -1]); B.cephe(yl, 2.4, 7.4, B.bant(0.15, yl.L - 0.15, 3, 6.9, MV, 1.6), { mal: LEVHA(), renk: BYZ, tek: 1 }); } B.levha(K.g('duz', BYZ), n, 7.4, 1); B.levha(K.g('duz', '#8f9595'), n, 2.4, -1); }
  const gn = cepheYol(GB, GD, [0, 1]); yuzey(B, gn, -1.8, [[2.4, 6.9], [8.6, 13.1], [14.8, 19.3], [30, 34.5], [36.4, 40.9], [42.6, 45.6]]); for (let k = 0; k < 4; k++) for (const [a, b] of [[2.4, 6.9], [8.6, 13.1], [14.8, 19.3], [30, 34.5], [36.4, 40.9], [42.6, 45.6]]) serit(B, gn, a - 0.1, b + 0.1, k * KY + 3.38, k * KY + 3.5, 0.6, '#9da5a8', { ince: true }); for (const u of [7.8, 13.9, 35.5]) for (const k of [0, 1, 2]) klimaDis(B, gn, u, k * KY + 0.7);
  yuzey(B, cepheYol(KB, GB, [-1, 0]), -1.2, [[3, 6, [1, 2, 3]], [8.6, 11.6, [1, 2, 3]]]);
  // iki merdiven kulesi: batı ucu ve güney ortası
  for (const [u0, u1, v0, v1, h] of [[-31.2, -26.6, 4.2, 10.8, 26.8], [-4.4, 1.8, 13.4, 16, 26.4]]) { const n = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]; for (const yl of B.yollar(n)) { const N = yl.n(0), dis = N[0] < -0.5 && u0 < -30 || N[2] > 0.5 && v1 > 15; B.cephe(yl, -1.6, h, dis ? [0, 1, 2, 3, 4, 5].map(k => ({ a: yl.L / 2 - 0.45, b: yl.L / 2 + 0.45, c: k * KY + 2.2, d: k * KY + 3.6, p: P.dar, y: B.r() < 0.5 })) : [], { mal: SERAMIK(), renk: BEJ, yanak: '#7d776b' }); } B.dam(n, h, { par: 0.3, renk: '#8f8a7e', dam: '#8b8b87' }); B.eng(u0, u1, v0, v1, h, 0); }
  // dam: ızgara perde, camlı tonoz ışıklık, içeride kiremit rengi teras
  const n = [KB, [W0, V], [W0, V2], [W1, V2], [W1, V], KD, GD, GB]; B.dam(n, UST, { par: 1, renk: '#7c8489', dam: '#a1a29f' }); B.kutu(-22, 12, 4.6, 10.6, UST - 1, UST - 0.9, 'duz', '#74452f'); { const c = -9.5, r = 2.4, m = 8, q = (i, v) => { const a = PI * i / m; return [c - Math.cos(a) * r, UST - 0.9 + Math.sin(a) * r * 0.8, v]; }; for (let i = 0; i < m; i++) { const a = PI * (i + 0.5) / m; K.g('metal', i % 2 ? '#5f8293' : '#6d919f').dort(q(i, -8), q(i + 1, -8), q(i + 1, 3), q(i, 3), [-Math.cos(a), Math.sin(a), 0]); } for (const v of [-8, 3]) for (let i = 1; i < m - 1; i++) K.g('metal', '#6d919f').uc(q(0, v), q(i, v), q(i + 1, v), [0, 0, v > 0 ? 1 : -1]); for (let j = 0; j <= 5; j++) for (let i = 0; i < m; i++) { const v = -8 + j * 2.2, a = q(i, v), b = q(i + 1, v); I.g('metal', '#a5acae').dort([a[0], a[1], v - 0.06], [b[0], b[1] + 0.02, v - 0.06], [b[0], b[1] + 0.02, v + 0.06], [a[0], a[1], v + 0.06], [0, 1, 0]); } }
  { const y = UST - 1; for (const [a, b, yo] of [[[-26, 11.6], [20, 12.2], [0, 1]], [[-26, 11.6], [-26, 5], [-1, 0]], [[20, 12.2], [22.6, 5], [1, 0]]]) { const yl = cepheYol(a, b, yo); pano(B, yl, 0, yl.L, y, 2.9, 'panjur', 0); } B.klima(-19, 8.4, y, 6, { du: 3.4, w: 2.2, h: 1.7 }); B.klima(5, 0, y, 4, { du: 3.2, w: 2, h: 1.5 }); }
  B.eng(-28.6, -8, V, 14.2, UST); asma(B, cepheYol([W0, V2], [W1, V2], [0, -1]), 0, 15, V2 - V, 0, 2 * KY, UST); B.eng(-8, -4, -6.4, 14.2, UST, 0); B.eng(-4, 9.4, -2.2, 14.4, UST, 0); B.eng(9.4, 13.4, -6.6, 14.4, UST, 0); B.eng(13.4, 21.4, V, 14.5, UST); B.eng(21.4, 26.4, V, 2.2, UST, 0); B.eng(26.4, 30.4, V, -7.6, UST, 0);
}

function acil(B) {
  const { K, I } = B, y = 3.7, u0 = -36.2, u1 = -28.6, v0 = -7.4, v1 = 3.4; B.kutu(u0, u1, v0, v1, y, y + 0.55, 'metal', '#878f94', { alt: true }); for (let i = 0; i < 6; i++) kut(I.g('metal', '#6c7479'), [(u0 + u1) / 2, y - 0.18, ara(v0 + 0.6, v1 - 0.6, i / 5)], [1, 0], 7.4, 0.2, 0.12, true); for (const v of [v0 + 0.6, v1 - 0.6]) { const h = B.h(u0 + 0.5, v); sil(K.g('metal', '#8d9599'), u0 + 0.5, h - 0.3, v, 0.13, 0.13, y - h + 0.3, 10); B.eng(u0 + 0.35, u0 + 0.65, v - 0.15, v + 0.15, y, 0); }
  const kz = cepheYol([u0, v0], [u1, v0], [0, -1]); B.yazi(kz, 2.6, 2.4, y - 0.03, 'acil', 0.05, { ince: false }); B.yazi(cepheYol(KB, [-20, -12], [0, -1]), 0.5, 2.2, 3.3, 'acil', 0.1, { ince: false }); for (const v of [-5, -1.6, 1.6]) B.lamba(-32.4, y - 0.25, v, '#fff0d8', 2.2); B.leke(-32.6, -2, 7);
  B.cephe(cepheYol([-28.74, -6], [-28.5, 2.6], [-1, 0]), 0.02, 3.4, [{ a: 1.4, b: 3.4, c: 0.05, d: 2.7, p: P.giris, y: true }, { a: 3.4, b: 5.4, c: 0.05, d: 2.7, p: P.giris, y: true }, { a: 5.9, b: 8, c: 0.9, d: 2.7, p: P.lobi, y: true }], { mal: 'duz', renk: '#a9acaa', tek: 1 }); B.tasit(-32.8, -1.6, PI / 2, 3, '#c6c7c3');
}

function saha(B) {
  const { I } = B, g = '#646560';
  // ön otopark ve giriş yolu
  B.zemin(asfalt(), g, [[-33.6, -28], [34, -28.4], [33.6, -12.6], [15.4, -12.2], [12, -7], [8.6, -2.2], [-2.8, -2.2], [-8, -12.2], [-28.8, -12.2], [-28.8, 3.6], [-33.6, 3.6]], 0.13, { boy: 9 }); B.zemin(parke(), '#87837b', [[-3.6, -28.2], [9.4, -28.2], [8.8, -2.4], [-3, -2.4]], 0.17, { boy: 6 }); B.zemin(parke(), '#857f76', [[-33.8, -31.6], [36, -31.8], [36, -28.3], [-33.8, -28]], 0.12, { boy: 9 });
  B.park([-6, -27.6], [-27, -27.4], -5, { dolu: 0.62, d: 0.13 }); B.park([31.6, -27.9], [11, -27.8], -5, { dolu: 0.62, d: 0.13 }); B.park([16.6, -13], [31.6, -13.1], -4.8, { dolu: 0.55, d: 0.13 }); B.park([-26, -15.2], [-10.8, -15.2], -4.8, { dolu: 0.45, d: 0.13 });
  const D = { mal: 'duz', renk: '#8fa9b5', capRenk: '#9fb3bb', h: 0.95, parm: 0, ayak: 0, en: 0.28 }; B.duvar([[-28, -28.2], [-4.4, -28.3]], D); B.duvar([[10.2, -28.4], [34.2, -28.6], [33.8, -14]], D); for (const u of [-3, -1, 1, 7, 9]) direkcik(B, u, -30.4); dizi([-32, -30.6], [34, -30.8], 3.4, (u, v) => { if (u < -4 || u > 10) direkcik(B, u, v); });
  dizi([-27, -30], [-8, -30], 6.4, (u, v) => B.agac(u, v, 6 + B.r() * 1.6, 'cinar')); dizi([13, -30.2], [32, -30.3], 6.4, (u, v) => B.agac(u, v, 6 + B.r() * 1.6, 'cinar')); for (const u of [0.6, 5]) B.bank(u, -26.6, 0); for (const u of [-8.8, -5.6]) B.bayrak(u, -27.4, 9); for (const u of [-17, 21]) B.fener(u, -21.6, 7, { boy: 3, don: PI / 2 });
  // arka servis yolu ve açık mavi tel çit
  B.zemin(asfalt(), g, [[-33.2, 3.6], [-28.2, 3.6], [-28.2, 14.4], [21, 15], [24.8, 24.6], [-11.6, 19.4], [-23.5, 21.4], [-32.4, 17.8]], 0.12, { boy: 9 }); B.park([-20, 20.2], [-6, 19.6], -4.6, { dolu: 0.5, d: 0.12 }); B.park([4, 21], [20, 22.8], -4.6, { dolu: 0.5, d: 0.12 }); for (const [a, b] of [[[-32.7, 9], [-32.4, 17.4]], [[-11, 20.4], [24, 25]]]) B.korkuluk([[a[0], B.h(...a), a[1]], [b[0], B.h(...b), b[1]]], 1.5, '#7f97a5', { sira: [0.1, 0.55, 1, 1.5], adim: 2 }); for (const [u, v, h] of [[23.5, 18, 5], [27, 8, 5.4], [30.6, -2, 5]]) B.agac(u, v, h, 'cam'); void I;
}

export function kur() { const B = new Is(37.87949, 32.44871, 83, 1.6 * PI / 180); B.T = CIZGI(); govde(B); acil(B); saha(B); return B.bitir(); }
