// Kapu Camii yanındaki etliekmek lokantası: Bulgur Tekke Sokağı'nın kuzey sırası, bedesten çarşısının iki katlı beyaz sıvalı dükkânları.
// Taban: OSM d100125, d100126, d100127 (16 x 9 m; üç dükkân tek lokanta olarak çizildi). Zeminde boydan boya ahşap payandalı kiremit sundurma, taş kaplı ayaklar, ahşap oyma tabela, asma fenerler; üst kat geri çekik ve mavi doğramalı. Kaynak: Sokak Görünümü, Ekim 2025 (37.86926, 32.49982, yön 60 ve 180).
// TAHMİN: kat yükseklikleri, çatı, arka cephe. Gerçekte bu üç dükkân lokanta değildir.
import { cepheYol, Dukkan, G3, kut, levhaKoy, P, PI, SIVA, tabela, ZK } from './firin-ortak.js';
export const OSM = ['d100125', 'd100126', 'd100127'];
export const AGAC_YOK = 0.4;
const U = 7.98, D = -9.05, G = -1.7, K2 = ZK + 0.1, SAC = 7.35, AHS = '#4f2f1a', BYZ = '#a9a596', MAVI = '#1f5470';

export function kur() {
  const B = new Dukkan(1, 402), { K, I } = B, on = cepheYol([-U, 0], [U, 0], [0, 1]), L = U * 2; B.zeminKat({ mal: SIVA(), renk: BYZ, yan: U - 7.5, cerceve: '#5a3820', cercMal: 'ahsap', tepe: K2, kaide: [0.5, '#77705f'], isik: { yan: 5, on: 7, ek: 0.27 } });
  // taş kaplı ayaklar
  for (const u of [-U + 0.24, U - 0.24]) B.kutu(u - 0.24, u + 0.24, -0.1, 0.12, -0.6, 3.3, 'tas', '#8b7c62');
  // sundurma: kiremit örtü, ahşap alın, payandalar
  const y0 = 3.62, y1 = 3.02, C = 1.55, M = K.g('kiremit', '#8a4527'), A = K.g('ahsap', AHS), e = Math.hypot(C, y0 - y1); M.dort([-U, y0, 0], [U, y0, 0], [U, y1, C], [-U, y1, C], [0, C / e, (y0 - y1) / e], [[0, 0], [L / 3, 0], [L / 3, e / 3], [0, e / 3]]); A.dort([-U, y0 - 0.1, 0], [U, y0 - 0.1, 0], [U, y1 - 0.1, C], [-U, y1 - 0.1, C], [0, -1, 0], [[0, 0], [L, 0], [L, 1.6], [0, 1.6]]); kut(A, [0, y1 - 0.14, C], [1, 0], L, 0.18, 0.06, true, 2); for (const u of [-U, U]) A.uc([u, y0, 0], [u, y1, C], [u, y1 - 0.12, 0], [Math.sign(u), 0, 0]);
  for (let i = 0; i <= 6; i++) { const u = -U + 0.24 + (L - 0.48) * i / 6; kut(I.g('ahsap', AHS), [u, 2.05, 0.07], [1, 0], 0.14, 1.5, 0.1, true, 2); G3(I.g('ahsap', AHS), [u, 2.15, 0.1], [u, y1 - 0.12, C - 0.2], 0.05); G3(I.g('ahsap', AHS), [u, y1 - 0.1, 0.05], [u, y1 - 0.1, C - 0.08], 0.045); } for (let i = 0; i < 26; i++) { const u = -U + 0.3 + (L - 0.6) * i / 25; G3(I.g('ahsap', '#5f3b22'), [u, y0 - 0.13, 0.05], [u, y1 - 0.13, C - 0.03], 0.03); }
  B.asili(-U, U, 0, C, y1 - 0.15, y0);
  // tabela sundurmanın alnında; asma fenerler
  tabela(B, cepheYol([-60, C], [60, C], [0, 1]), 60 - 2.9, 60 + 2.9, y1 - 0.2, 0.56, 'ahsap', 0.1, '#2c190d'); for (const u of [-6.6, -3.9, 3.9, 6.6]) { kut(I.g('metal', '#231b15'), [u, y1 - 0.5, 0.95], [1, 0], 0.02, 0.35, 0.02); kut(I.g('duz', '#dcbb7c'), [u, y1 - 0.72, 0.95], [1, 0], 0.17, 0.24, 0.17, true); kut(I.g('metal', '#231b15'), [u, y1 - 0.5, 0.95], [1, 0], 0.23, 0.05, 0.23, true); B.lamba(u, y1 - 0.6, 0.95, '#ffc878', 1.5); }
  levhaKoy(B, on, 0.55, 1.05, 1.35, 0.62, 'menu', 0.1, { ince: true });
  // üst kat geri çekik; önü teras
  B.levha(K.g('zemin', '#8d8272'), [[-U, 0], [U, 0], [U, G], [-U, G]], K2, 1); B.kutu(-U, U, -0.16, 0, ZK - 0.05, K2 + 0.35, SIVA(), BYZ); B.korkuluk([[-U + 0.1, K2 + 0.35, -0.08], [U - 0.1, K2 + 0.35, -0.08]], 0.65, '#3b2a1c', { engel: false, sira: [0.3, 0.65], adim: 1.33 }); const ust = cepheYol([-U, G], [U, G], [0, 1]), pen = [];
  for (let i = 0; i < 6; i++) { const u = L * (i + 0.5) / 6; if (i === 2) pen.push({ a: u - 0.45, b: u + 0.45, c: K2 + 0.05, d: K2 + 2.2, p: P.dar, y: false }); else pen.push({ a: u - 0.62, b: u + 0.62, c: K2 + 0.8, d: K2 + 2.25, p: B.sec([P.dortlu, P.ikiliPerde, P.dar]), y: B.r() < 0.5 }); } B.cephe(ust, K2 - 0.2, SAC, pen, { mal: SIVA(), renk: BYZ, yanak: '#7f7a6c', sove: [0.09, 0.05], soveRenk: MAVI, derin: 0.18 });
  for (const s of [-1, 1]) { const yl = cepheYol([s * U, 0], [s * U, D], [s, 0]); B.cephe(yl, -0.6, ZK, [], { mal: SIVA(), renk: '#9d9889' }); B.cephe(cepheYol([s * U, G], [s * U, D], [s, 0]), ZK, SAC, [], { mal: SIVA(), renk: '#9d9889' }); } B.cephe(cepheYol([-U, D], [U, D], [0, -1]), -0.6, SAC, [...B.dizi(1, L - 1, 1.1, 2.2, K2 + 0.9, K2 + 2.2, [P.ikili, P.ikiliStor]), ...B.dizi(1, L - 1, 1.2, 3.4, 0.4, 2.5, P.panjur, { yan: 0 })], { mal: SIVA(), renk: '#9d9889' });
  B.kirma(-U, U, D, G, SAC, 1.75, 0.5, '#8a4527', { mal: 'kiremit', sacRenk: '#6d4a31', olukRenk: '#4f3524' }); for (let i = 0; i < 22; i++) { const u = -U + 0.2 + (L - 0.4) * i / 21; kut(I.g('ahsap', AHS), [u, SAC - 0.14, G + 0.27], [0, 1], 0.5, 0.09, 0.08, true, 2); }
  // tuğla baca
  B.kutu(-5.4, -4.6, -5.6, -4.8, SAC, SAC + 2.6, 'tugla', '#7d4a36'); B.kutu(-5.5, -4.5, -5.7, -4.7, SAC + 2.6, SAC + 2.75, 'duz', '#8a8272', { alt: true }); B.asili(-U, U, D, G, ZK, SAC + 1);
  B.disMasa(-5.3, 0.86, PI / 2, { yer: 0.24, san: [-1] }); B.disMasa(5.6, 0.86, PI / 2, { yer: 0.24, san: [-1] }); return B.bitir();
}
