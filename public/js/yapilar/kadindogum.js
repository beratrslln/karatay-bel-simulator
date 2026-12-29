// Dr. Ali Kemal Belviranlı Kadın Doğum ve Çocuk Hastalıkları Hastanesi: kavisli iki yatak kulesi (10 ve 15 kat), aralarında camlı asansör kulesi, uçlarında damdan yüksek beyaz levha duvarlar;
// önünde balkon gibi üç kuşaklı, kuzeye doğru basamak basamak geri çekilen poliklinik, yuvarlak cam saçak, kuzeyde acil; güneyde otopark, batıda Yeni İstanbul Caddesi'nin yaya köprüsü.
// Taban: OpenStreetMap ile Google uydusu (0,2 m/piksel, bina eğik göründüğü için dam noktaları yüksekliğe göre geri kaydırıldı, ±2 m). Yükseklik: konumu bilinen sekiz Sokak Görünümü karesindeki bakış açıları (Şubat-Mart 2026, ±1,5 m).
// Ağaç, otopark ve kaldırım: uydu. Doğudaki beyaz barakalar uyduda vardır, Mart 2026 sokak görüntüsünde yoktur; çizilmedi. Bakanlık amblemleri çizilmez. Dosya indirilmedi.
// Tahmin: çatı cihazları, doğu cephesinin pencere düzeni, güneydeki alçak ek bina, ışıklığın içi, araçlar.
// Eksen: x doğu, z güney, metre; (0, 0) kulelerin güney eteğine yakın.
import { Yapici, rastgele } from '../ortak.js';
import { xz } from '../cografya.js';
import { asfalt, ortu } from '../yerleske.js';
import { ara, arasi, bank, boyu, cubuk, dikeyYaz, dizi, duvar, egri, fener, G, geceCam, goz, GOZ, gUv, hacim, isiksiz, Kap, kaydir, KCAM, KCAM_X, kusak, kut, LEDM, ledNokta, levha, nokta, otopark, PANEL, PI, sil, SONUK, TASM, yay, yay3, yayYaz, yaz, YAZI, yer, yonu, cizgiEngel } from './hastane-a-doku.js';

export const OSM = ['w650745199', 'w528091197'];
const [OX, OZ] = xz(37.91041, 32.50084), Y = yer(OX, OZ), h = Y.h, zk = (x, z) => h(x, z) + 0.2;
export const AGAC_YOK = 0.2;
/** Üç sayılı: kendiliğinden ağaçların kalktığı daireler; ilki haritadaki düz yaya köprüsünü de kaldırır. Beş sayılı: köprünün haritadaki merdiven yolları; yerine buradaki merdivenler gelir */
export const YOL_YOK = [[-67.9, -40.6, 23], [-30, -40, 30], [10, -60, 34], [44, -58, 26], [0, 0, 44], [34, 4, 26], [-34, 30, 30], [-6, 40, 34], [-50, 40, 22], [-14, 68, 26], [18, 62, 22], [38, -108, 22], [66, -96, 24], [64, -130, 26], [92, -128, 26], [98, -164, 22]].map(([x, z, r]) => [OX + x, OZ + z, r]).concat([[-41.2, -37, -64.1, -14], [-69.1, -71.8, -100.1, -39.9]].map(([a, b, c, d]) => [OX + a, OZ + b, 3, OX + c, OZ + d]));
export const DOSEME_R = 215;

const R = { beyaz: '#c3c0b6', bant: '#cac7be', gri: '#74787b', dam: '#a39c90', damBej: '#aea694', kahve: '#7d7264', cam: '#8fc9b0', camSonuk: '#93bda8', camYanik: '#b4ffd8', camKopru: '#c2b9a8', kirmizi: '#a3191d', mavi: '#1f5f96', kolon: '#9a1f1c', demir: '#1d2022', celik: '#98a09b', yesil: '#2d5f40', bordur: '#8d8b85' };
const KM = [KCAM_X, 7.4], POD = 17.2, ALT = 20.6, DU = 46.3, YU = 64.3, HC = 69.7, HE = 69.4, HW = 50.7;

// ---------- taban çizgileri (hepsinde gidişin sağı dıştır) ----------
const ETEK = [[0.6, -24.9], [-6, -24.6], [-12.8, -23.8], [-19.6, -22.3], [-26.1, -20], [-31, -17.4], [-35.4, -14.4]];
/** Polikliniğin batı kenarı üç katta ayrı yerden geçer: her kat bir öncekinden geride */
const L1 = [...egri([[27, -75.1], [23.3, -72.1], [20.2, -68], [17.8, -60.5], [16.6, -52], [16.2, -44.3], [13.8, -35.8], [10.2, -31.2], [6, -27.6], [0.6, -24.9]], 2), ...ETEK.slice(1)], L2 = [...egri([[34.9, -70.6], [30.6, -66.3], [27, -60.5], [24.4, -53.5], [22.8, -47.5], [21.2, -41.5], [18.6, -35.5], [14, -30.4], [8, -26.8], [0.6, -24.9]], 2), ...ETEK.slice(1)], L3 = [...egri([[41.5, -66.8], [34.5, -60.6], [30.7, -54.1], [28.2, -47.6], [26.2, -41], [22.8, -34.2], [17.4, -29], [10, -26], [0.6, -24.9]], 2), ...ETEK.slice(1)];
const KUZEY = [[41.5, -66.8], [27, -75.1]].reverse(), GUNEY = egri([[-27.6, 4.7], [-18.5, 6.4], [-9.5, 6.5], [1.5, 8.7], [9.5, 12.7], [17.4, 18], [24.6, 22.8]], 2), DOGU = [[40.6, 11.4], [44.2, 0.6], [51, -19.6]];
const AN = yay3([2.8, -22.7], [-15.5, -21.6], [-33.4, -15.2], 12), AG = yay3([-25.6, 1.2], [-13, -3.2], [-1.4, -5], 10), UN = yay3([42.4, 4.6], [28, -12.4], [13.2, -21], 14), UG = yay3([8, -3], [19.6, 3.2], [28.4, 13], 11);
const CK = [[13.4, -22.6], [3, -23.4], [-1.4, -5], [8, -3]], EB = [[31.2, 19], [40.4, 11.8], [37.8, 8.4], [28.6, 15.6]], WB = [[-35.4, -13.8], [-32.8, -4.6], [-27, -6.2], [-29.6, -15.4]], WB2 = [[-31.6, -5], [-26.8, 1.6], [-22.4, -0.4], [-27, -7]], DB = [[62.8, -54.4], [50, -61.7], [42.4, -22.8], [51, -19.6]];

/** Yay boyunca u0-u1 arasını düz camlarla kaplar; her cam en çok 4,4 m */
function serit(g, l, u0, u1, y0, boy, k, d = 0.12) { const n = Math.max(1, Math.ceil((u1 - u0) / 4.4)), e = (u1 - u0) / n; for (let i = 0; i < n; i++) { const a = nokta(l, u0 + i * e), b = nokta(l, u0 + (i + 1) * e); goz(g, a, b, 0, y0, Math.hypot(b[0] - a[0], b[1] - a[1]), boy, k, d); } }
/** Çizginin u0-u1 parçası */
const dilim = (l, u0, u1, n = 5) => Array.from({ length: n + 1 }, (_, i) => nokta(l, ara(u0, u1, i / n)).slice(0, 2));
/** Pencere: geceleyin kimi yanar */
const cam = (K, r, oran = 0.42) => K.g(GOZ(), r() < oran ? R.camYanik : R.camSonuk);
/** Kule yüzü: beyaz kat kuşakları, aralarında gri levha ve yeşil camlı şerit pencereler. grup: [u0, u1] pencere takımları */
function yuz(K, l, kat, kh, ust, grup, o = {}) {
  const r = rastgele(o.t || 5), GRI = K.g(PANEL(), o.zemin || R.gri), BANT = K.g(PANEL(), R.bant), L0 = boyu(l), tepe = ALT + kat * kh; duvar(GRI, l, ALT, tepe, 1); duvar(K.g(PANEL(), R.beyaz), l, POD - 0.8, ALT, 1); duvar(BANT, kaydir(l, 0.24), tepe - 0.1, ust, 1); kusak(BANT, l, tepe - 0.12, tepe, 0, 0.24, 1, { dis: false, ust: false });
  for (let k = 0; k < kat; k++) kusak(BANT, l, ALT + k * kh - 0.36, ALT + k * kh + 0.5, 0, 0.24, 1);
  if (o.gri) for (const [a, b] of o.gri) duvar(K.g(PANEL(), R.gri), kaydir(dilim(l, a, Math.min(b, L0)), 0.03), ALT, tepe, 1);
  for (let k = 0; k < kat; k++) for (const [a, b] of grup) serit(cam(K, r), l, a, Math.min(b, L0 - 0.2), ALT + k * kh + 0.86, kh - 1.72, G.serit);
  for (const [a, b] of grup) if (o.alt !== false) serit(cam(K, r), l, a + 0.6, Math.min(b, L0) - 0.6, POD + 0.55, 1.9, G.serit);
}
/** Damda beyaz geniş çerçeve, ortası çukur: cihazlar çukurda durur */
function dam(K, A, B, ust) {
  const BEY = K.g('duz', '#b9b6ac'), a = kaydir(A, -3), b = kaydir(B, -3), q = ust - 2.1; levha(BEY, [...A, ...a.slice().reverse()], ust, 1); levha(BEY, [...B, ...b.slice().reverse()], ust, 1); levha(K.g(ortu(), R.kahve), [...a, ...b], q, 1, 16); for (const l of [a, b]) duvar(BEY, l, q, ust, -1); for (const [c, d] of [[a[a.length - 1], b[0]], [b[b.length - 1], a[0]]]) duvar(BEY, [c, d], q, ust, -1, { ic: true }); return q;
}
const cihaz = (g, x, y, z, t, a, b, c) => kut(g, [x, y + 0.15, z], t, a, c, b, { uv: gUv(G.klima, [0.04, 0.96, 0.02, 0.98]), ustUv: gUv(G.pervane, [0.1, 0.9, 0.1, 0.9]) });

// ---------- kuleler ----------
function kuleler(y, K, I) {
  const BEY = K.g(PANEL(), R.beyaz), T = K.g(KCAM(), R.cam), W = K.g(GOZ(), SONUK), cg = I.g(GOZ(), SONUK), CIT = K.g('metal', '#c6c8c3');
  yuz(K, AN, 6, 3.75, DU, [[0.7, 8.2], [10, 18.8], [20.6, 29.4], [31, 36.6]], { t: 11 }); yuz(K, UN, 11, 3.7, YU, [[1.6, 9.6], [11.4, 20], [21.8, 30.4], [32.2, 40]], { t: 12 });
  yuz(K, AG, 6, 3.75, DU, [[7, 11.6], [13.4, 18], [19.6, 24.2]], { t: 13, alt: false }); yuz(K, UG, 11, 3.7, YU, [[2.8, 7], [8.8, 13], [14.8, 19]], { t: 14, alt: false, zemin: R.beyaz, gri: [[0, 8.4]] });
  // güney yüzlerindeki boydan boya yeşil cam şeritler ve beyaz dikmeler
  for (const [l, u0, u1, d, ust] of [[AG, 0.6, 4.9, 5.4, DU - 2.6], [UG, 21.6, 25.6, 20.6, YU - 2.6]]) { const s = kaydir(dilim(l, u0, u1), 0.3), m = nokta(l, d); duvar(T, s, POD + 1.4, ust, 1, { M: KM, v0: 1.6 }); for (const e of [s[0], s[s.length - 1]]) kut(CIT, [e[0], POD + 1.4, e[1]], [m[2], m[3]], 0.12, ust - POD - 1.4, 0.3); kut(BEY, [m[0] - m[3] * 0.2, POD - 0.6, m[1] + m[2] * 0.2], [m[2], m[3]], 0.9, ust - POD + 3.2, 1.5); }
  // uçlardaki yüksek duvarlar, aradaki asansör kulesi
  // asansör kulesinin kuzey ve güney yüzünde camın arkasında duvar yoktur: yandan bakınca duvar camın önüne geçmesin
  for (const [a, b] of [[CK[1], CK[2]], [CK[3], CK[0]]]) duvar(BEY, [a, b], 0, HC, 1); levha(K.g(ortu(), R.dam), CK, HC - 1, 1, 16); kusak(K.g('duz', '#b9b6ac'), CK, HC - 1, HC, -0.35, 0, 1, { kapali: true, ic: true, alt: false });
  for (const [a, b, u0, u1, v0, v1] of [[CK[0], CK[1], 0.5, 9.2, POD + 0.4, HC - 4], [CK[2], CK[3], 1.5, 6.5, POD + 1.4, HC - 6]]) { const l = [a, b], L0 = boyu(l); duvar(BEY, l, 0, v0, 1); duvar(BEY, l, v1, HC, 1); duvar(BEY, dilim(l, 0, u0, 1), v0, v1, 1); duvar(BEY, dilim(l, u1, L0, 1), v0, v1, 1, { u0: u1 }); }
  hacim(K, PANEL(), R.beyaz, EB, -2, HE, 1); hacim(K, PANEL(), R.beyaz, WB, -1.5, HW, 1); hacim(K, PANEL(), R.beyaz, WB2, -1.5, DU + 0.6, 1); duvar(BEY, [[40, 12], [42.4, 4.6]], POD - 1, YU, 1); duvar(BEY, [[13.3, -21], [13.4, -22.4]], POD - 1, YU, 1); duvar(BEY, [AN[AN.length - 1], [-29.6, -13.4]], POD - 1, DU, 1);
  { const g = dilim([CK[0], CK[1]], 0.5, 9.2, 1), s = dilim([CK[2], CK[3]], 1.5, 6.5, 1); duvar(T, g, POD + 0.4, HC - 4, 1, { M: KM }); duvar(T, s, POD + 1.4, HC - 6, 1, { M: KM, v0: 1.6 }); for (const [p, a, b] of [[g[0], POD, HC - 4], [g[1], POD, HC - 4], [s[0], POD + 1.4, HC - 6], [s[1], POD + 1.4, HC - 6]]) kut(CIT, [p[0], a, p[1]], [1, 0], 0.14, b - a, 0.22); kusak(CIT, [g[0], g[1]], HC - 4, HC - 3.8, 0, 0.12, 1); }
  // levha derzleri: yüksek duvarların kat çizgileri
  for (const [a, b, ust] of [[EB[0], EB[1], HE], [WB[0], WB[1], HW], [WB2[0], WB2[1], DU]]) for (let q = 6; q < ust - 1; q += 5.2) kusak(I.g('duz', '#8d8a82'), [a, b], q, q + 0.05, 0, 0.02, 1, { ust: false, alt: false });
  // yazılar: damda, batı duvarında alt alta
  yayYaz(K, YAZI.kadin, dizi(kaydir(UN, 0.32), 1).slice(10, 39).map(v => [v[0], v[1]]), YU - 2.75, 2.45, R.kirmizi);
  { const f = kaydir([WB[0], WB[1]], 0.06), L = boyu(f), m = nokta(f, L * 0.5), t = [m[2], m[3]]; dikeyYaz(K, m, t, 34.4, 1.035, R.kirmizi); const q = (a, b) => [nokta(f, L * a).slice(0, 2), nokta(f, L * b).slice(0, 2)]; yayYaz(K, YAZI.hast, q(-0.08, 1.08), 12, 1.95, R.kirmizi); yayYaz(K, YAZI.belvi, q(0.12, 0.88), 35.2, 0.72, '#5d5f60'); goz(W, WB[0], WB[1], 1.6, zk(...WB[0]) + 1.4, 6.4, 1.1, G.serit, 0.06); }
  // damlar
  const qa = dam(K, AN, AG, DU), qu = dam(K, UN, UG, YU), r = rastgele(71); hacim(K, PANEL(), R.beyaz, [[-26, -13.4], [-20.6, -14.6], [-19.6, -9.4], [-25, -8]], DU - 0.4, DU + 2.6);
  for (const [u, d] of [[8, -7], [11, -7.4], [14, -7], [17, -7.6], [9, -10.6], [12.4, -10.6], [16, -10.8], [19.6, -10.4]]) { const p = nokta(kaydir(AN, d), u); cihaz(cg, p[0], qa, p[1], [p[2], p[3]], 2 + r() * 0.8, 1.5, 1.4 + r() * 0.8); }
  for (const d of [-5.2, -8.6]) for (const [x, z, tx, tz] of dizi(kaydir(UN, d), 2.3, 7).slice(0, 11)) { const n = [-tz, tx], f = (u, v, e) => [x + tx * u + n[0] * e, qu + v, z + tz * u + n[1] * e]; W.dort(f(-1.05, 0.9, 1.1), f(1.05, 0.9, 1.1), f(1.05, 1.9, -1), f(-1.05, 1.9, -1), [n[0] * 0.43, 0.9, n[1] * 0.43], gUv(G.gunes)); }
  for (const u of [5, 24, 28]) { const p = nokta(kaydir(UN, -10.8), u); cihaz(cg, p[0], qu, p[1], [p[2], p[3]], 2.4, 1.7, 1.8); } cubuk(I.g('metal', '#c2c4c2'), [35.6, HE - 1, 13.6], [35.6, HE + 6, 13.6], 0.05, 4);
  isiksiz(y, () => { arasi(y, AN, AG, DU, 5); arasi(y, UN, UG, YU, 5); }); y.engel(5.8, -13.4, 10.6, 19, HC, -0.17); y.engel(34.5, 13.7, 11.8, 4.4, HE, 0.66); y.engel(-31.2, -10, 9.6, 6, HW, -1.3); y.engel(-27, -2.7, 8, 5, DU, -0.94);
}

// ---------- poliklinik ----------
/** Bir katın dışı: beyaz duvar, yeşil camlı pencereler, üstünde balkon korkuluğu gibi çıkan kuşak */
function kat(K, l, y0, yb, yt, son, o = {}) {
  const r = rastgele(o.t || 3), D = K.g(PANEL(), R.beyaz), B = K.g(PANEL(), R.bant), L0 = Math.min(son ?? 1e9, boyu(l)); duvar(D, l, y0, yb, 1); kusak(B, l, yb, yt, -0.35, 0.62, 1, { ic: true }); const T = [[6.6, 1.9], [3, 2.2], [8.6, 2.4], [4.4, 1.7]]; let u = o.bas ?? 1.2, k = 0;
  while (u + 2.6 < L0) { const [e, a] = T[k++ % T.length], b = Math.min(e, L0 - u - 0.6); if (b > 2) serit(cam(K, r, o.oran), l, u, u + b, o.py, o.ph, G.serit, 0.07); u += b + a; } return L0;
}
function poliklinik(y, K, I) {
  const BEY = K.g(PANEL(), R.beyaz), W = K.g(GOZ()), bej = K.g(ortu(), R.damBej), dm = K.g(ortu(), R.dam), r = rastgele(33), n1 = L1.length - ETEK.length + 1, n2 = L2.length - ETEK.length + 1, n3 = L3.length - ETEK.length + 1;
  kat(K, L1, -1.6, 5.1, 7, null, { py: 0.9, ph: 3.3, t: 21, oran: 0.7 }); kat(K, L2, 6, 10.1, 12, null, { py: 7.5, ph: 2.1, t: 22, bas: 0.8 }); kat(K, L3, 11, 15.2, POD, null, { py: 12.5, ph: 2.1, t: 23, bas: 1.6 });
  // teras damları: ince uçta kuleye doğru birleşir
  levha(bej, [...L1.slice(0, n1), ...L2.slice(0, n2 - 1).reverse()], 6.2, 1, 16); levha(bej, [...L2.slice(0, n2), ...L3.slice(0, n3 - 1).reverse()], 11.2, 1, 16);
  // ana dam, ışıklık
  const DIS = [...L3, [-32.8, -4.6], ...GUNEY, [27.6, 16], ...DOGU, [62.8, -54.4], [50, -61.7]], KUYU = [[37.5, -44.6], [44, -42.6], [41.5, -32.6], [34.4, -34.4]]; levha(dm, DIS, 16.4, 1, 16, [KUYU]); duvar(K.g(PANEL(), '#8e8b83'), KUYU, 4, 16.6, -yonu(KUYU), { kapali: true }); levha(K.g('duz', '#4c4a45'), KUYU, 4, 1); kusak(K.g('duz', '#b9b6ac'), KUYU, 16.4, 17, 0, 0.5, yonu(KUYU), { kapali: true, ic: true }); for (let i = 0; i < 4; i++) { const p = KUYU[(i + 1) % 4], q = KUYU[i]; for (const v of [5.4, 9.4, 13.2]) goz(K.g(GOZ(), r() < 0.5 ? R.camYanik : R.camSonuk), ...(yonu(KUYU) > 0 ? [q, p] : [p, q]), 1, v, Math.hypot(p[0] - q[0], p[1] - q[1]) - 2, 2, G.serit, 0.07); }
  // güney yüzü: kuşaksız beyaz duvar, üç sıra kare pencere
  duvar(BEY, GUNEY, -2, POD, 1); duvar(BEY, [[-32.8, -4.6], [-27.6, 4.7]], -2, POD, 1); duvar(BEY, [[24.6, 22.8], [27.8, 15.8]], -2, POD, 1); kusak(K.g('duz', '#b9b6ac'), [...GUNEY, [27.6, 16]], 16.4, POD, -0.4, 0.02, 1, { ic: true, alt: false });
  for (const [i, [x, z, tx, tz]] of dizi(GUNEY, 4.55, 2.4).entries()) for (const [v, b] of [[0.8, 3], [6.9, 2.7], [11.9, 2.7]]) { if (i % 4 === 3) { if (v > 1) goz(K.g(GOZ(), SONUK), [x - tx * 0.4, z - tz * 0.4], [x + tx * 0.4, z + tz * 0.4], 0, v + 1.6, 0.8, 0.8, G.panjur, 0.05); continue; } goz(cam(K, r, 0.5), [x - tx * 1.65, z - tz * 1.65], [x + tx * 1.65, z + tz * 1.65], 0, v, 3.3, b, G.serit, 0.07); kusak(I.g('duz', '#a7a49b'), [[x - tx * 1.75, z - tz * 1.75], [x + tx * 1.75, z + tz * 1.75]], v - 0.12, v, 0, 0.14, 1); }
  // doğu yüzü ve arka blok: sokağa bakan üç sıra pencere, üstü sağır
  duvar(BEY, DOGU, -2.4, POD, 1); hacim(K, PANEL(), R.beyaz, DB, -2.4, 26, 1); hacim(K, PANEL(), R.beyaz, [[42.7, -63.6], [49.2, -60.4], [46.6, -50.2], [39.8, -51.8]].reverse(), 15, 22.4, 0.8);
  for (const [a, b, us] of [[DOGU[0], DOGU[1], 0], [DOGU[1], DOGU[2], 0], [DB[3], DB[0], 1]]) { const L0 = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor((L0 - 1) / 4.4); for (let i = 0; i < n; i++) for (const v of us && i % 5 === 4 ? [] : [0.4, 6.8, 11.8]) goz(cam(K, r, 0.4), a, b, (L0 - n * 4.4) / 2 + i * 4.4 + 0.6, v, 3.2, 2.3, G.serit, 0.07); }
  goz(K.g(GOZ(), SONUK), DB[0], DB[1], 6.4, 17.4, 1.1, 1.1, G.koyu, 0.06); for (const q of [6.4, 12.6, 19]) kusak(I.g('duz', '#8d8a82'), [DB[0], DB[1]], q, q + 0.05, 0, 0.02, 1, { ust: false, alt: false });
  // kuzey yüzü: teras uçları ve acil saçağının arkasındaki gri kaplama
  { const nk = [[50, -61.7], [41.5, -66.8], [34.9, -70.6], [27, -75.1]], duz = (a, b, t) => { duvar(BEY, [a, b], -1.6, t, 1); kusak(K.g(PANEL(), R.bant), [a, b], t - 1.9, t, -0.35, 0.3, 1, { ic: true }); }; duz(nk[0], nk[1], POD); duz(nk[1], nk[2], 12); duz(nk[2], nk[3], 7); duvar(K.g(PANEL(), R.gri), kaydir([[56, -58.3], nk[3]], 0.12), -1.6, 5.2, 1); for (const [u, w, k] of [[2, 4, G.kapi], [7, 4.4, G.lobi], [12.2, 4.4, G.lobi], [17.4, 4, G.kapi], [22.4, 3.4, G.serit]]) goz(W, nk[0], nk[3], u, zk(40, -68), w, 3.1, k, 0.2); goz(cam(K, r), nk[0], nk[1], 1.4, 12.6, 7, 2, G.serit, 0.07); goz(cam(K, r), nk[0], nk[1], 1.4, 7.4, 7, 2.2, G.serit, 0.07); goz(cam(K, r), nk[1], nk[2], 1, 7.4, 5.4, 2.2, G.serit, 0.07); }
  // yazılar
  yayYaz(K, YAZI.acil, dizi(kaydir(L1, 0.7), 0.8).slice(1, 13).map(v => [v[0], v[1]]), 5.28, 1.62, R.mavi); { const l = kaydir(L3, 0.7), a = dizi(l, 0.8).map(v => [v[0], v[1]]).filter(p => p[1] > -48.6 && p[1] < -37); yayYaz(K, YAZI.poliler, a, 15.35, 1.75, R.kirmizi); }
  // dam cihazları
  const cg = I.g(GOZ(), SONUK); for (const [x, z] of [[36, -56], [39, -30], [44, -26], [32, -30], [47, -12], [44, -8], [20, -24.6], [-10, 1.6], [-4, 2.2], [3, 3.4], [16, 11.4], [21, 16]]) cihaz(cg, x, 16.4, z, [0.87, 0.5], 1.8 + r(), 1.4, 1.2 + r() * 0.6); for (const [x, z] of [[54, -52], [52, -42], [49, -32], [57, -48]]) cihaz(cg, x, 25, z, [0.32, -0.95], 2.6, 1.8, 1.7);
  // çarpışma
  arasi(y, [[27, -75.1], [17.8, -60.5], [16.2, -44.3], [10.2, -31.2], [0.6, -24.9]], [[50, -61.7], [46, -48], [43, -34], [34, -8], [14, -18]], POD, 5); y.engel(53, -39.6, 38, 10.4, 26, 1.24); arasi(y, [[43, -34], [34, -8], [36, 6]], [[42.6, -22.8], [51, -19.6], [40.6, 11.4]], POD, 3); arasi(y, ETEK, [[4, -20], [-14, -17], [-30, -12]], POD, 4); arasi(y, GUNEY, [[-26, -3], [-10, -6], [6, -6], [27.6, 16]], POD, 6);
  // güneydeki alçak ek, soğutma grupları, oksijen tankı, bağış kutuları
  { const n = [[9, 15.2], [23.4, 24.6], [28.4, 22.2], [23, 28.8], [9, 22.8]]; hacim(K, PANEL(), R.beyaz, n, -2, 3.7, 0.4, '#4a4c4c'); y.engel(16, 21.6, 15.4, 7.6, 3.8, -0.45); goz(W, n[4], n[3], 4, zk(16, 26), 2.4, 2.4, G.panjur, 0.05); for (const x of [1.6, 6]) { cihaz(K.g(GOZ(), SONUK), x, zk(x, 16), 15.6, [0.14, 0.99], 8.2, 3.2, 2.5); y.engel(x, 15.6, 3.6, 8.2, 2.7); } kut(K.g('metal', '#bfc0bb'), [4, zk(4, 23) - 0.3, 23], [0.94, 0.34], 8, 2.9, 3.6); y.engel(4, 23, 8, 3.6, 2.8, -0.35); }
  { const x = 28.9, z = 27, t = zk(x, z); sil(K.g('metal', '#c4c6c2'), x, t - 0.2, z, 1.45, 1.45, 9.6, 18); sil(K.g('metal', '#b9bbb8'), x, t + 9.4, z, 1.45, 0.4, 0.7, 18, true); y.engel(x, z, 3, 3, 3.9); y.engel(x, z, 2.2, 2.2, 10.4); sil(K.g('metal', '#9ea3a2'), 34, zk(34, 24.6) - 0.1, 24.6, 1.3, 1.3, 2.3, 14, true); y.engel(34, 24.6, 2.6, 2.6, 2.4); for (const [a, b] of [[25.4, 41.2], [27.4, 40.4], [29.2, 39.7]]) { kut(K.g('duz', '#1f5587'), [a, zk(a, b), b], [0.33, -0.94], 1.3, 1.6, 1.7); y.engel(a, b, 1.7, 1.3, 1.7, -0.35); } }
}
/** Girişin önündeki yuvarlak cam saçak, altındaki kapılar */
function sacak(y, K, I, L) {
  const X = -0.6, Z = -41.1, n = 40, r0 = 6.4, r1 = 14.2, C = K.g(GOZ(), '#94997a'), A = K.g(GOZ(), '#dfe6c8'), M = K.g('metal', '#2f6a55'), W = K.g(GOZ()), p = (a, r, v) => [X + Math.cos(a) * r, v, Z + Math.sin(a) * r], y0 = 5, y1 = 5.5;
  for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI, u = gUv(G.camcati, [(i % 4) / 4, (i % 4 + 1) / 4, 0, 1]); C.dort(p(a, r1, y0), p(b, r1, y0), p(b, r0, y1), p(a, r0, y1), [0, 1, 0], u); A.dort(p(a, r1, y0 - 0.06), p(b, r1, y0 - 0.06), p(b, r0, y1 - 0.06), p(a, r0, y1 - 0.06), [0, -1, 0], u); if (i % 2 === 0) cubuk(M, p(a, r1, y0 - 0.12), p(a, r0, y1 - 0.12), 0.07, 4); }
  for (const [r, v, e] of [[r1, y0, 0.16], [r0, y1, 0.14]]) { const l = yay(X, Z, r, r, 0, 2 * PI, n); kusak(M, l, v - 0.22, v + 0.1, -0.06, e, -1, { ic: true }); }
  for (let i = 0; i < 10; i++) { const a = (i + 0.5) / 10 * 2 * PI, t = zk(...[X + Math.cos(a) * 9.4, Z + Math.sin(a) * 9.4]); cubuk(M, p(a, 9.2, t - 0.1), p(a, 11.4, y0 + 0.05), 0.09, 8); cubuk(M, p(a, 9.2, t - 0.1), p(a, 7.4, y1 - 0.15), 0.09, 8); const q = p(a, 9.2, 0); y.engel(q[0], q[2], 0.4, 0.4, 3.6); if (i % 2) { const m = p(a, 10.4, y0 - 0.05); ledNokta(L.g(LEDM(), '#ffe9c4'), m, [0, -1, 0], 0.6); y.lamba(m[0], 4.6, m[2], '#ffe2b4', 1.8); Y.isikLeke(L.g(LEDM(), '#6b5a40'), m[0], m[2], 0.36, 5); } }
  const l = L1.slice(12, 22), q = dilim(l, 0.6, Math.min(16.6, boyu(l) - 0.4), 4); for (let i = 1; i < q.length; i++) goz(W, q[i - 1], q[i], 0, zk(...q[i]), Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]), 3.6, i === 2 || i === 3 ? G.kapi : G.lobi, 0.16);
}
/** Kuzeydeki acil saçağı: kırmızı kolonlu gri düz çatı */
function acil(y, K, I, L) {
  const A = [27, -75.1], B = [62.8, -54.4], l0 = Math.hypot(B[0] - A[0], B[1] - A[1]), t = [(B[0] - A[0]) / l0, (B[1] - A[1]) / l0], n = [t[1], -t[0]], p = (u, d) => [A[0] + t[0] * u + n[0] * d, A[1] + t[1] * u + n[1] * d], q = [p(1.6, 0.2), p(28, 0.2), p(28, 7.6), p(1.6, 7.6)], s = yonu(q); levha(K.g(ortu(), '#8c8e8d'), q, 6, 1, 16); levha(K.g('duz', '#a4a6a4'), q, 5.2, -1); kusak(K.g(PANEL(), '#8b8f91'), q, 5.2, 6.15, -0.2, 0.05, s, { kapali: true });
  for (const u of [3, 9.4, 15.8, 22.2, 27]) { const c = p(u, 6.8), k = zk(...c); kut(K.g('metal', R.kolon), [c[0], k - 0.2, c[1]], t, 0.55, 5.4 - k, 0.55); y.engel(c[0], c[1], 0.6, 0.6, 3.8, -Math.atan2(t[1], t[0])); } for (const u of [6, 12.6, 19, 25]) { const c = p(u, 3.9); ledNokta(L.g(LEDM(), '#ffe9c4'), [c[0], 5.14, c[1]], [0, -1, 0], 0.9); y.lamba(c[0], 4.8, c[1], '#ffe8c4', 1.8); Y.isikLeke(L.g(LEDM(), '#7a6646'), c[0], c[1], 0.36, 5.4); }
  // yol kenarındaki yönlendirme levhası
  { const x = 13.5, z = -84, k = zk(x, z), a = [x - 0.75, z + 0.7], b = [x + 0.75, z - 0.7], v = [-0.73, -0.68]; kut(K.g(PANEL(), '#c9c8c2'), [x, k - 0.1, z], [0.73, -0.68], 2.1, 4.2, 0.35); y.engel(x, z, 2.1, 0.4, 3.9, 0.75); for (const s of [1, -1]) { const [c, d] = s > 0 ? [b, a] : [a, b]; yayYaz(K, YAZI.acilK, [[c[0] + v[0] * 0.2 * s, c[1] + v[1] * 0.2 * s], [d[0] + v[0] * 0.2 * s, d[1] + v[1] * 0.2 * s]], k + 2.1, 0.62, R.mavi); } }
}

// ---------- yaya köprüsü ----------
/** Yeni İstanbul Caddesi'nin üstündeki çelik kafes köprü: iki başta cam asansör, ikişer merdiven. Merdivenler görünür, üstüne çıkılmaz */
function kopru(y, K, I) {
  const A = [-52.8, -24.6], B = [-82.9, -56.7], l0 = Math.hypot(B[0] - A[0], B[1] - A[1]), t = [(B[0] - A[0]) / l0, (B[1] - A[1]) / l0], n = [-t[1], t[0]], M = K.g('metal', R.celik), MI = I.g('metal', '#8d9391'), H = 6.9, w = 1.9, p = (u, d, v) => [A[0] + t[0] * u + n[0] * d, v, A[1] + t[1] * u + n[1] * d];
  kut(K.g('duz', '#8a8d8a'), p(l0 / 2, 0, H - 0.35), t, l0, 0.35, 2 * w, { alt: true }); for (const s of [-1, 1]) { for (const v of [H - 0.25, H + 2.5]) cubuk(M, p(0, s * w, v), p(l0, s * w, v), 0.16, 8); for (let i = 0; i < 16; i++) { const a = l0 * i / 16, b = l0 * (i + 1) / 16; cubuk(MI, p(a, s * w, i % 2 ? H + 2.5 : H - 0.2), p(b, s * w, i % 2 ? H - 0.2 : H + 2.5), 0.08, 4); cubuk(MI, p(a, s * w, H - 0.2), p(a, s * w, H + 2.5), 0.06, 4); } cubuk(MI, p(0, s * (w - 0.1), H + 1.1), p(l0, s * (w - 0.1), H + 1.1), 0.04, 4); } for (let i = 0; i <= 16; i += 1) { cubuk(MI, p(l0 * i / 16, -w, H - 0.5), p(l0 * i / 16, w, H - 0.5), 0.09, 4); if (i % 2 === 0) cubuk(MI, p(l0 * i / 16, -w, H + 2.5), p(l0 * i / 16, w, H + 2.5), 0.07, 4); }
  y.engel((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, l0, 2 * w + 0.3, H + 2.7, -Math.atan2(t[1], t[0]), H - 0.7);
  for (const [bas, yon, uc] of [[A, -1, [[-41.2, -37], [-64.1, -14]]], [B, 1, [[-69.1, -71.8], [-100.1, -39.9]]]]) {
    const k = zk(...bas), c = [bas[0] + t[0] * yon * 1.6, bas[1] + t[1] * yon * 1.6], a = [bas[0] + t[0] * yon * 4.2, bas[1] + t[1] * yon * 4.2]; kut(K.g('duz', '#8a8d8a'), [c[0], H - 0.35, c[1]], t, 3.4, 0.35, 5.2, { alt: true }); for (const s of [-1, 1]) for (const e of [0.4, 2.8]) { const q = [bas[0] + t[0] * yon * e + n[0] * s * 2.2, bas[1] + t[1] * yon * e + n[1] * s * 2.2]; kut(M, [q[0], k - 0.3, q[1]], t, 0.4, H - k, 0.4); y.engel(q[0], q[1], 0.5, 0.5, 3.8); }
    kut(K.g(GOZ(), R.camKopru), [a[0], k - 0.2, a[1]], t, 2.3, H + 3 - k, 2.3, { uv: gUv(G.camcati, [0, 0.5, 0, 1]) }); kut(K.g('metal', '#6f7674'), [a[0], H + 2.8, a[1]], t, 2.6, 0.3, 2.6); for (const i of [-1, 1]) for (const j of [-1, 1]) kut(M, [a[0] + t[0] * 1.15 * i + n[0] * 1.15 * j, k - 0.2, a[1] + t[1] * 1.15 * i + n[1] * 1.15 * j], t, 0.18, H + 3 - k, 0.18); y.engel(a[0], a[1], 2.5, 2.5, 3.9, -Math.atan2(t[1], t[0]));
    for (const u of uc) { const d = [u[0] - bas[0], u[1] - bas[1]], L0 = Math.hypot(...d), e = [d[0] / L0, d[1] / L0], m = [-e[1], e[0]], k1 = zk(...u), N = 20, bs = 2.6, f = (q, j, v) => [bas[0] + t[0] * yon * 1.6 + e[0] * q + m[0] * j, v, bas[1] + t[1] * yon * 1.6 + e[1] * q + m[1] * j]; for (let i = 0; i < N; i++) { const q0 = bs + (L0 - bs) * i / N, q1 = bs + (L0 - bs) * (i + 1) / N, v = H - (H - k1) * (i + 1) / (N + 1); I.g('duz', '#96948d').dort(f(q0, -1.1, v), f(q1, -1.1, v), f(q1, 1.1, v), f(q0, 1.1, v), [0, 1, 0]); I.g('duz', '#807e78').dort(f(q1, -1.1, v), f(q1, 1.1, v), f(q1, 1.1, v - (H - k1) / (N + 1)), f(q1, -1.1, v - (H - k1) / (N + 1)), [e[0], 0, e[1]]); }
      const G1 = K.g('duz', '#8a8d8a'); for (const [j, z] of [[-1.1, -1], [1.1, 1]]) { const o = [f(bs, j, H - 0.7), f(L0, j, k1 - 0.5), f(L0, j, k1 + 0.35), f(bs, j, H + 0.15)]; G1.dort(...o, [m[0] * z, 0, m[1] * z]); G1.dort(...o, [-m[0] * z, 0, -m[1] * z]); K.g(GOZ(), R.camKopru).dort(f(bs, j, H + 0.15), f(L0, j, k1 + 0.35), f(L0, j, k1 + 1.25), f(bs, j, H + 1.05), [m[0] * z, 0, m[1] * z], gUv(G.camcati, [0, 1, 0, 0.25])); K.g(GOZ(), R.camKopru).dort(f(bs, j, H + 0.15), f(L0, j, k1 + 0.35), f(L0, j, k1 + 1.25), f(bs, j, H + 1.05), [-m[0] * z, 0, -m[1] * z], gUv(G.camcati, [0, 1, 0, 0.25])); cubuk(M, f(bs, j, H + 1.1), f(L0, j, k1 + 1.3), 0.05, 4); }
      G1.dort(f(bs, -1.1, H - 0.7), f(L0, -1.1, k1 - 0.5), f(L0, 1.1, k1 - 0.5), f(bs, 1.1, H - 0.7), [0, -1, 0]); const o = f((bs + L0) / 2, 0, 0); isiksiz(y, () => y.engel(o[0], o[2], L0 - bs, 2.4, 3.8, -Math.atan2(e[1], e[0]))); const c2 = f(bs + (L0 - bs) * 0.42, 0, 0); kut(M, [c2[0], zk(c2[0], c2[2]) - 0.3, c2[2]], e, 0.4, H * 0.56, 1.4); }
  }
}

// ---------- avlu ----------
const TUR = { asfalt: { mal: asfalt, renk: '#807d78', ek: 0.2 }, tas: { mal: TASM, renk: '#9c9a94', ek: 0.3 }, tugla: { mal: TASM, renk: '#8a7362', ek: 0.3 }, cim: { mal: () => 'cim', renk: '#47602d', ek: 0.36 } };
const q = (t, n, ...c) => ({ t, n, c });
/** Otopark satırının ekseni: a başı, L boyu; hepsi aynı yöndedir */
const SD = [0.933, 0.361], SN = [-0.361, 0.933], ada = (x, z, L) => { const f = (u, v) => [x + SD[0] * u + SN[0] * v, z + SD[1] * u + SN[1] * v]; return [f(-3.4, -2), f(-2.2, -4.2), f(-0.4, -4.6), f(-0.2, -0.55), f(L + 0.2, -0.55), f(L + 0.4, -4.6), f(L + 2.2, -4.2), f(L + 3.4, -2), f(L + 3.4, 2), f(L + 2.2, 4.2), f(L + 0.4, 4.6), f(L + 0.2, 0.55), f(-0.2, 0.55), f(-0.4, 4.6), f(-2.2, 4.2), f(-3.4, 2)]; };
const ADA = [[-32.6, 28.3, 50], [-37.6, 45.4, 56], [-21, 71.6, 33]];
export const ALAN = q('asfalt', [[11.1, -96.3], [55, -144.4], [77.2, -163.4], [101.2, -187.4], [120, -177.8], [93.2, -92.8], [81.6, -102.6], [69.6, -62.4], [51.8, -13], [43.4, 9.8], [36.4, 32], [28.6, 55], [21.4, 78], [15.4, 96], [-29.8, 82], [-27.3, 73], [-68.8, 51.6], [-46.2, -0.2], [-65.6, -9.2], [-66, -18.3]],
  // cadde boyunca banklı taş şerit
  q('tas', [[9.9, -94.9], [15.8, -88.6], [-1, -71.6], [-18, -54.4], [-38.4, -33.6], [-44.6, -38.8]]),
  // yuvarlak saçağın çevresi: girişin önündeki taş meydan
  q('tas', [[23.6, -80.4], [26.6, -75.7], [19.6, -68], [17.1, -60.4], [15.8, -52], [15.4, -44.4], [13.1, -36.2], [9.7, -31.9], [5.6, -28.4], [0.5, -25.7], [-6, -25.4], [-12.9, -24.6], [-19.8, -23.1], [-26.4, -20.8], [-31.4, -18.1], [-36.4, -14.8], [-40.6, -18], [-28.4, -30.8], [-12, -47.6], [6, -66]]),
  // güney yüzünün önündeki kaldırım
  q('tugla', [[-32.6, 6.4], [-27.8, 5.6], [-18.6, 7.4], [-9.6, 7.5], [-1.2, 8.6], [-1.2, 25.6], [8.4, 28.2], [23.4, 30.4], [25, 34], [-31, 12.6]]), q('tugla', [[-49.2, 8], [-44.8, 9.7], [-61.6, 49], [-66.2, 47.4]]),
  ...ADA.map(([x, z, L]) => q('tugla', ada(x, z, L))), q('cim', [[33.4, 32.4], [35, 33], [27.4, 55], [25.8, 54.4]]), q('cim', [[24.4, 60.4], [26.2, 61], [20.4, 77.6], [18.6, 77]]));
function yerSer(K, I, p) { const t = TUR[p.t]; Y.serme(K.g(t.mal(), t.renk), p.n, t.ek, { boy: 60, delik: p.c.map(c => c.n), M: p.t === 'cim' ? 5 : p.t === 'asfalt' ? 11 : 6, don: p.t === 'asfalt' ? 0.42 : p.t === 'tas' ? 0.77 : p.t === 'tugla' ? -0.37 : 0 }); if (p.t !== 'asfalt') Y.bordur(I.g('duz', R.bordur), p.n, { kapali: true, en: 0.18, ust: t.ek + 0.04, alt: 0.22, boy: 24 }); p.c.forEach(c => yerSer(K, I, c)); }
function avlu(y, K, I, L) {
  yerSer(K, I, ALAN); const r = rastgele(43), { arac, sira } = otopark(y, I, Y, r), don = -Math.atan2(SN[1], SN[0]), f = ([x, z], u, v) => [x + SD[0] * u + SN[0] * v, z + SD[1] * u + SN[1] * v];
  sira(f([-31.4, 13.6], 0, 3), f([-31.4, 13.6], 57, 3), don, 0.62); for (const [i, [x, z, L0]] of ADA.entries()) for (const s of [-1, 1]) sira(f([x, z], 0.4, 2.9 * s), f([x, z], L0 - 0.4, 2.9 * s), don, [0.52, 0.34, 0.2][i]);
  { const a = [-30.4, -32.6], b = [15.8, -80.4], d = -Math.atan2(0.695, 0.719); sira([a[0] + 0.4, a[1] - 0.4], [-20.6, -42.8], d, 0.9); sira([-12, -51.7], b, d, 0.88); } arac(-37.6, -21.6, 0.8, { no: 3 }); arac(38.4, -76.6, -0.52, { no: 3, renk: '#c6c8c4', ambulans: 1 }); arac(47.6, -71, -0.52, { no: 3, renk: '#c6c8c4', ambulans: 1 }); arac(-41, 4.4, -1.2, { no: 2 });
  // kuzeydeki otopark: acil saçağının önünde sıralar
  { const p = (u, d) => [27 + 0.866 * u + 0.5 * d, -75.1 + 0.5 * u - 0.866 * d], dk = -Math.atan2(-0.866, 0.5); sira(p(1, 18), p(33, 18), dk, 0.5); for (const [d, u0, u1, o] of [[34, -11, 33, 0.36], [55, -9, 42, 0.18]]) { for (const s of [-2.5, 2.5]) sira(p(u0, d + s), p(u1, d + s), dk, o); for (const u of [u0 + 9, u1 - 10]) fener(y, I, L, Y, ...p(u, d), 0.5, { h: 7.4, renk: '#83898a', baslik: '#83898a', lamba: false, tepe: false }); } }
  // yol çizgileri ve giriş meydanındaki iç içe taş halkalar
  const cz = I.g('duz', '#b7b4aa'), hl = I.g('duz', '#7f7c75'); for (const [x, z, rr] of [[14.6, -62, [1.4, 2.6, 3.8]], [8.6, -58.4, [1.2, 2.2, 3.2]], [-0.6, -41.1, [2, 4, 6]]]) for (const v of rr) { const l = yay(x, z, v, v, 0, 2 * PI, 20); for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], e = (p, k) => [x + (p[0] - x) * k, h(x + (p[0] - x) * k, z + (p[1] - z) * k) + 0.33, z + (p[1] - z) * k], k = 1 - 0.28 / v; hl.dort(e(a, k), e(b, k), e(b, 1), e(a, 1), [0, 1, 0]); } }
  for (const v of [9.2]) for (let u = 2; u < 52; u += 6) Y.serit(cz, [f([-32.6, 28.3], u, v), f([-32.6, 28.3], u + 2.6, v)], 0.12, 0.225);
  // banklar, babalar, çöp kutuları
  for (let i = 0; i < 9; i++) { const u = i / 8, x = ara(-32, 9, u), z = ara(-42.6, -84.6, u); if (i !== 6) bank(I, Y, x, z, 2.34, 0.3); } const bb = I.g('metal', '#23282a'); for (let i = 0; i < 26; i++) { const u = i / 25, x = ara(-37, 14.6, u), z = ara(-34.4, -87.4, u); if (i === 12 || i === 13) continue; sil(bb, x, zk(x, z), z, 0.07, 0.07, 0.95, 6, true); if (i % 2) y.engel(x, z, 0.2, 0.2, 1.1); }
  // siyah demir parmaklık: köprünün ayağından yola
  { const l = [[-65, -17.4], [-56.6, -26]], l2 = [[-49.6, -33], [-46, -36.4]], D = I.g('metal', R.demir); for (const p of [l, l2]) { for (const [x, z] of dizi(p, 0.32, 0.1)) cubuk(D, [x, zk(x, z), z], [x, zk(x, z) + 1.1, z], 0.02, 3); for (const v of [0.2, 1.05]) cubuk(D, [p[0][0], zk(...p[0]) + v, p[0][1]], [p[1][0], zk(...p[1]) + v, p[1][1]], 0.03, 4); cizgiEngel(y, p, 1, 0.12, 1.4); } }
  // Bülbüllü Sokak tarafı: briket duvar, üstünde yeşil tel çit
  for (const l of [[[42.4, 13.4], [36.8, 30.6], [29.4, 53]], [[26.4, 62], [16, 94]]]) { Y.bordur(K.g('tas', '#96958f'), l, { en: 0.22, ust: 1.1, alt: 1.3, boy: 16 }); const D = I.g('metal', R.yesil); for (const [x, z] of dizi(l, 2.6, 0.2)) cubuk(D, [x, h(x, z) + 1, z], [x, h(x, z) + 2.3, z], 0.045, 4); for (const v of [1.25, 1.6, 1.95, 2.25]) for (let i = 1; i < l.length; i++) cubuk(D, [l[i - 1][0], h(...l[i - 1]) + v, l[i - 1][1]], [l[i][0], h(...l[i]) + v, l[i][1]], 0.018, 3); cizgiEngel(y, l, 1, 0.3, 2.3); }
  // ağaçlar
  const ag = (x, z, b, t, renk) => y.agac(x, z, b * (0.85 + r() * 0.3), t, { y: h(x, z) + 0.3, renk }); for (const [x, z, b] of [[-41.4, -38, 7.6], [-31.8, -48, 7], [-21.8, -58.4, 8.4], [-12.4, -68, 8], [-2.6, -78, 7.6], [6.8, -87.6, 7]]) ag(x, z, b, 'cinar'); for (const [x, z, b, t] of [[32.6, 38.8, 5, 'cinar'], [30.2, 46, 4.6, 'cinar'], [27.4, 53.4, 5.6, 'cinar'], [23.6, 65.4, 6, 'cinar'], [20.4, 74.6, 5.6, 'cinar'], [-56, 29, 4, 'mazi'], [-60.6, 41, 4, 'mazi'], [-53, 20, 4, 'mazi']]) ag(x, z, b, t); for (const [x, z, L0] of ADA) for (const u of [-1.8, L0 + 1.8]) ag(...f([x, z], u, 0), 3.4, 'cinar');
  // direkler
  for (const [x, z, a] of [[-26.6, -45.2, 0.8], [-8, -64.4, 0.8], [10, -83, 0.8], [-41, -14, 0.8], [-24, -28, 0.8], [18, -78, 0.5], [54, -66.4, 0.5], [-34, 9.4, 0.4], [-6, 20.4, 0.4], [21.4, 37.4, 0.4], [-52, 14, 1.2], [-62, 38, 1.2], [28.6, 51, 1.3], [40, 21, 1.3]]) fener(y, I, L, Y, x, z, a, { h: 7.4, renk: '#83898a', baslik: '#83898a', boy: 2.6, tepe: false }); for (const [x, z, L0] of ADA) for (const u of [L0 * 0.28, L0 * 0.72]) fener(y, I, L, Y, ...f([x, z], u, 0), 1.2, { h: 7.4, renk: '#83898a', baslik: '#83898a', boy: 2.6, tepe: false });
  // girişteki bayraklar
  [[-13.6, -30.2], [-16.4, -29.4], [-19.2, -28.6]].forEach(([x, z], i) => { const t = zk(x, z) + 0.1; if (i === 1) y.bayrak(x, z, 9, { y: t, don: -0.4 }); else { sil(K.g('metal', '#b3b7b6'), x, t, z, 0.07, 0.05, 8.4, 6); const g = K.g('duz', '#c2c0b8'); for (let k = 0; k < 4; k++) { const p = u => [x + u * 1.9, z + u * 0.8 + Math.sin(u * 5) * 0.12], a = p(k / 4), b = p((k + 1) / 4); g.dort([a[0], t + 6.6, a[1]], [b[0], t + 6.6, b[1]], [b[0], t + 8.1, b[1]], [a[0], t + 8.1, a[1]], [-0.4, 0, 0.92]); } } });
}

export function kur() {
  const y = new Yapici(53), K = new Kap(y, false), I = new Kap(y, true), L = new Kap(y, true); K.yazi = I;
  kuleler(y, K, I); poliklinik(y, K, I); sacak(y, K, I, L); acil(y, K, I, L); kopru(y, K, I); avlu(y, K, I, L);
  geceCam(L, K, I); K.bas(); I.bas(); L.bas(); const kok = y.bitir(); kok.traverse(o => { const m = o.material; if (!m) return; if (m.name === LEDM().name) { o.castShadow = false; o.renderOrder = 6; } else if ([asfalt().name, TASM().name].includes(m.name)) o.castShadow = false; }); return kok;
}
