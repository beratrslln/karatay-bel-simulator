// Mevlana Meydanı'ndaki etliekmek lokantası: Mevlana Çarşısı'nın müzeye bakan köşesi, tek katlı kesme taş dükkân sırası.
// Taban: OSM w1202530296. Beyaz tenteler, tentelerin üstünde yuvarlak kemerli küçük pencereler, mavi alınlı kırmızı kiremit saçak, üstte beyaz korkuluklu teras ve ahşap direkli geniş saçaklı köşkler; saçak altında fenerler. Kaynak: Sokak Görünümü, Mart 2026 (37.87006, 32.50360, yön 300).
// TAHMİN: arka kanadın içi ve cepheleri, köşklerin sayısı ve yeri, kat yükseklikleri.
import { ara, cepheYol, Dukkan, G3, KAT, kut, levhaKoy, P, PI, serit, tabela, TASL, tente, teget, YOLTAS, ZK } from './firin-ortak.js';
export const OSM = ['w1202530296'];
export const AGAC_YOK = 0.75;
const U = 9.2, D = -11.45, UST = 5.55, TER = 6.15, TAS = '#9c8662', T = [[-9.2, 0], [9.2, 0], [9.2, -11.4], [6.9, -11.5], [6.9, -23.7], [9.2, -23.7], [9.3, -41.7], [-17, -41.6], [-17.1, -23.6], [-6.6, -23.7], [-6.7, -11.9], [-9.2, -12]];

/** Terastaki köşk: ahşap direk, alçak bölme, geniş saçaklı kiremit çatı */
function kosk(B, u0, u1, v0, v1) {
  const { K, I } = B, A = K.g('ahsap', '#5a3820'), h = 2.7; for (const u of [u0, (u0 + u1) / 2, u1]) for (const v of [v0, v1]) { kut(A, [u, TER, v], [1, 0], 0.17, h, 0.17, false, 2); for (const s of [-1, 1]) if (Math.abs(u + s * 0.7 - (u0 + u1) / 2) <= (u1 - u0) / 2) G3(I.g('ahsap', '#5a3820'), [u, TER + h - 0.75, v], [u + s * 0.7, TER + h - 0.06, v], 0.045); }
  for (const v of [v0, v1]) kut(A, [(u0 + u1) / 2, TER + h - 0.12, v], [1, 0], u1 - u0 + 0.2, 0.2, 0.2, true, 2); for (const u of [u0, u1]) kut(A, [u, TER + h - 0.12, (v0 + v1) / 2], [0, 1], v1 - v0, 0.2, 0.2, true, 2);
  for (const [a, b] of [[[u0, v1], [u1, v1]], [[u0, v0], [u0, v1]], [[u1, v0], [u1, v1]]]) { const t = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(...t); kut(I.g('ahsap', '#6b4427'), [(a[0] + b[0]) / 2, TER, (a[1] + b[1]) / 2], t, L, 0.55, 0.07, false, 2); kut(I.g('ahsap', '#6b4427'), [(a[0] + b[0]) / 2, TER + 0.9, (a[1] + b[1]) / 2], t, L, 0.07, 0.09, true, 2); }
  B.kirma(u0, u1, v0, v1, TER + h, 1.25, 0.95, '#8e4326', { mal: 'kiremit', sacRenk: '#6a4429', olukRenk: '#1d5673' }); for (const u of [u0 + 0.8, u1 - 0.8]) { kut(I.g('duz', '#d9b678'), [u, TER + h - 0.5, v1 + 0.4], [1, 0], 0.2, 0.28, 0.2, true); B.lamba(u, TER + h - 0.4, v1 + 0.4, '#ffc878', 1.6); } B.lamba((u0 + u1) / 2, TER + 2.2, (v0 + v1) / 2, '#ffd08a', 2.6);
}

export function kur() {
  const B = new Dukkan(0, 403), { K, I } = B, on = cepheYol([-U, 0], [U, 0], [0, 1]), Y = B.yollar(T), kem = (L, a = 1.1, b = 1.1) => { const n = Math.max(1, Math.round((L - a - b) / 1.72)), l = []; for (let i = 0; i < n; i++) l.push(ara(a, L - b, (i + 0.5) / n)); return l; };
  B.zeminKat({ mal: 'tas', renk: TAS, yan: 0, cerceve: '#4a2c18', cercMal: 'ahsap', tepe: TER, kaide: [0.42, '#6f6553'] }); for (const s of [-1, 1]) { const a = s < 0 ? -U : 7.5, b = s < 0 ? -7.5 : U; B.kutu(a, b, -DV, 0, -0.6, ZK, 'tas', TAS); B.eng(a, b, -11.4, 0, TER, 0); levhaKoy(B, on, a + U + 0.55, b + U - 0.55, 1.35, 0.78, 'menu', 0.05, { ince: true }); }
  // üst kuşak: yuvarlak kemerli küçük pencereler, her dış cephede
  Y.forEach((yl, i) => { const l = kem(yl.L), dis = [0, 1, 11].includes(i), arka = !dis && yl.L > 6; if (i) B.cephe(yl, -0.6, ZK, arka ? B.dizi(1.2, yl.L - 1.2, 1.9, 1.1, KAT + 0.2, 3.05, [P.giris, P.lobi, P.panjur]) : [], { mal: 'tas', renk: TAS, derin: 0.2 }); B.cephe(yl, ZK, TER + 0.05, [], { mal: 'tas', renk: TAS }); if (yl.L < 3) return;
    for (const u of l) kemer(B, yl, u, ZK + 0.2, 0.42, 1.05, dis ? 8 : 4); serit(B, yl, 0, yl.L, ZK - 0.06, ZK + 0.06, 0.07, '#7d6b4d', { ince: true });
    // mavi alınlı kiremit saçak
    const N = yl.n(0), k = (u, d, y) => { const q = yl.k(u, d); return [q[0], y, q[1]]; }, e = Math.hypot(0.95, 0.42), G = K.g('kiremit', '#8e4326'); G.dort(k(-0.75, 0, UST + 0.42), k(yl.L + 0.75, 0, UST + 0.42), k(yl.L + 0.75, 0.95, UST), k(-0.75, 0.95, UST), [N[0] * 0.42 / e, 0.95 / e, N[2] * 0.42 / e], [[0, 0], [yl.L / 3, 0], [yl.L / 3, e / 3], [0, e / 3]]); serit(B, yl, -0.75, yl.L + 0.75, UST - 0.2, UST + 0.01, 0.95, '#1d5673', { alt: true, ic: -0.89 }); K.g('ahsap', '#6a4429').dort(k(-0.7, 0, UST - 0.02), k(yl.L + 0.7, 0, UST - 0.02), k(yl.L + 0.7, 0.93, UST - 0.06), k(-0.7, 0.93, UST - 0.06), [0, -1, 0], [[0, 0], [yl.L / 2, 0], [yl.L / 2, 0.5], [0, 0.5]]); if (i < 2) for (const u of l) { const q = yl.k(u, 0.72); kut(I.g('duz', '#d9b678'), [q[0], UST - 0.46, q[1]], teget(yl), 0.15, 0.22, 0.15, true); if (Math.round(u) % 2) B.lamba(q[0], UST - 0.36, q[1], '#ffc878', 1.4); } });
  // tente ve tabela
  tente(B, on, U - 7.4, U + 7.4, 3.32, 1.75, 0.5, ['#a9a596', '#a9a596', '#a9a596', '#8d2a20']); tabela(B, on, U - 3.6, U + 3.6, 3.42, 0.62, 'cini', 0.12, '#3a0f0d'); for (const u of [-5.6, -1.9, 1.9, 5.6]) B.lamba(u, 2.85, 0.9, '#ffd7a0', 1.7);
  // teras: döşeme, beyaz korkuluk, köşkler
  B.levha(K.g('zemin', '#8b7a62'), T, TER, 1, [], 3); for (const i of [0, 1, 2, 4, 5, 6, 7, 8, 10, 11]) { const yl = Y[i], a = yl.k(0.15, -0.2), b = yl.k(yl.L - 0.15, -0.2); B.korkuluk([[a[0], TER, a[1]], [b[0], TER, b[1]]], 0.95, '#a8a59b', { engel: false, sira: [0.15, 0.55, 0.95], adim: 1.2 }); }
  kosk(B, -7.6, -1.4, -5.2, -1.6); kosk(B, 1.6, 7.6, -5.2, -1.6); kosk(B, -12.5, -4.5, -34, -28); B.kutu(-3, 3.4, -20.5, -14, TER, TER + 2.7, 'tas', TAS); B.kirma(-3, 3.4, -20.5, -14, TER + 2.7, 1.1, 0.6, '#8e4326', { mal: 'kiremit', sacRenk: '#6a4429', olukRenk: '#1d5673' });
  // terastaki masalar
  for (const [u, v] of [[-6, -3.4], [-3.4, -3.4], [3.2, -3.4], [5.9, -3.4]]) { kut(I.g('ahsap', '#5f3b22'), [u, TER + 0.7, v], [1, 0], 1.1, 0.05, 0.7, true, 2); kut(I.g('metal', '#2a2c2d'), [u, TER, v], [1, 0], 0.08, 0.7, 0.08); }
  // fırının bacası, ağırlık ve kaldırımdaki masalar
  B.kutu(4.6, 5.4, -5.7, -5.25, TER, TER + 4.6, 'tas', '#8b7758'); B.kutu(4.5, 5.5, -5.8, -5.15, TER + 4.6, TER + 4.8, 'duz', '#7d6b4d', { alt: true }); B.dolu([[-9.2, 9.2, -11.5, -9.05, TER], [-6.65, 6.9, -23.7, -11.5, TER], [-17, 9.2, -41.6, -23.7, TER]]);
  B.disMasa(-6.2, 1.45, PI / 2); B.disMasa(-3.9, 1.45, PI / 2); B.disMasa(2, 1.45, PI / 2); for (const [a, b] of [[-7.4, -4.9], [3.2, 6.8]]) B.ciceklik(a, b, 2.6); B.odun(7.6, 9, 0.06, B.h(8.3, 0.4) + 0.05, 1.05);
  // çarşının önü ve yanları caddeye kadar taş döşeli; cadde boyunda kızıl parke şerit, fenerler ve ağaçlar
  B.dose(TASL(), '#7c7768', [[-14.9, -12.5], [-9.2, -12.5], [-9.2, 0], [9.2, 0], [9.2, -11.4], [6.9, -11.4], [6.9, -19], [16.6, -19], [16.6, 4.6], [-16.4, 18], [-15.3, 8.6], [-14.9, 0]], { don: 0.38 }); B.dose(YOLTAS(), '#7d4a3a', [[16.6, 4.6], [16.6, 5.8], [-18.4, 20], [-16.4, 18]], { don: 0.38, boy: 40 });
  for (const [u, v] of [[-8.6, 11.6], [6.4, 6.2]]) B.sokakLambasi(u, v); for (const [u, v, h] of [[-13.4, 14.6, 6.5], [13.6, 2.6, 6.5]]) B.agac(u, v, h, 'cinar', { cesit: 0 }); return B.bitir();
}
const DV = 0.28;
/** Yuvarlak kemerli küçük pencere: taş söve, koyu cam */
function kemer(B, yl, u, y, r, h, n = 8) { const { K, I } = B, N = yl.n(0), k = (a, b, d) => { const q = yl.k(u + a, d); return [q[0], y + b, q[1]]; }, C = K.g('metal', '#2c3a42'), S = I.g('duz', '#b09b76'), P2 = R => [[-R, 0], [R, 0], [R, h - r], ...Array.from({ length: n }, (_, i) => { const a = PI * (i + 1) / n; return [Math.cos(a) * R, h - r + Math.sin(a) * R]; })], ic = P2(r), dis = P2(r + 0.13); for (let i = 1; i < ic.length - 1; i++) C.uc(k(...ic[0], 0.03), k(...ic[i], 0.03), k(...ic[i + 1], 0.03), N); for (let i = 1; i < ic.length; i++) { const j = (i + 1) % ic.length; S.dort(k(...ic[i], 0.08), k(...ic[j], 0.08), k(...dis[j], 0.08), k(...dis[i], 0.08), N); } kut(I.g('duz', '#8f7d5d'), [k(0, 0, 0.06)[0], y - 0.1, k(0, 0, 0.06)[2]], teget(yl), r * 2 + 0.3, 0.1, 0.14, true); kut(I.g('ahsap', '#4a2c18'), [k(0, 0, 0.05)[0], y, k(0, 0, 0.05)[2]], teget(yl), 0.05, h, 0.03); }
