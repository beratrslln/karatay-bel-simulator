// Alaeddin'deki etliekmek lokantası: Mevlana Caddesi'nin kuzey kaldırımında, banka binalarının arasında 7,8 metrelik iki katlı dar dükkân.
// Taban: OSM w1472470901. Zeminde boydan boya siyah tabela kuşağı ve açık dükkân; üstte solda siyah cam giydirme, sağda açık renk panel ve geniş pencere. Kaynak: Sokak Görünümü, Mart 2026 (37.87254, 32.49471, yön 350).
// TAHMİN: kat yükseklikleri, arka cephe, damdaki baca ve klimalar. Gerçekte lokanta değildir.
import { aplikSira, cepheYol, Dukkan, KAT, P, serit, SIVA, tabela, TASL, YOLTAS, ZK } from './firin-ortak.js';
export const OSM = ['w1472470901'];
export const AGAC_YOK = 0.35;
const U = 3.88, D = -15.3, K2 = ZK, UST = 8.1, TEPE = 8.75;

export function kur() {
  const B = new Dukkan(2, 401), { K, I } = B, on = cepheYol([-U, 0], [U, 0], [0, 1]); B.zeminKat({ mal: 'tugla', renk: '#7c4a36', yan: U - 3.6, cerceve: '#17181a', tepe: TEPE, kaide: [0.3, '#2a2b2d'] });
  serit(B, on, 0, U * 2, 3.28, K2 + 0.06, 0.2, '#17181a', { mal: 'metal', alt: true }); tabela(B, on, 0.3, U * 2 - 0.3, 3.38, 0.62, 'siyah', 0.22, '#0f1012');
  for (const u of [0.12, U * 2 - 0.12]) serit(B, on, u - 0.12, u + 0.12, -0.3, 3.3, 0.1, '#1b1c1e', { mal: 'metal' });
  // üst kat: solda giydirme cam, sağda panel ve geniş pencere
  const yan = 2.9; B.cephe(on, K2, TEPE, [...B.bant(0.16, yan, K2 + 0.2, UST - 0.1, [P.maviKoyu, P.lobi], 0.92, { yan: 0.5 }), ...B.bant(yan + 0.5, U * 2 - 0.55, K2 + 1.05, K2 + 2.95, [P.bant, P.bantStor], 1.3, { yan: 0.6 })], { mal: 'duz', renk: '#a7a298', yanak: '#2a2c2e', derin: 0.16 });
  serit(B, on, 0, 0.16, K2, TEPE, 0.09, '#17181a', { mal: 'metal' }); serit(B, on, yan, yan + 0.2, K2, TEPE, 0.12, '#17181a', { mal: 'metal' }); serit(B, on, 0, U * 2, TEPE - 0.3, TEPE, 0.14, '#17181a', { mal: 'metal' }); for (const y of [K2 + 1.95, K2 + 2.05]) serit(B, on, 0.16, yan, y, y + 0.05, 0.05, '#2b2d30', { mal: 'metal', ince: true });
  const n = [[-U, 0], [U, 0], [U, D], [-U, D]]; for (const [a, b, y] of [[[U, 0], [U, D], [1, 0]], [[-U, 0], [-U, D], [-1, 0]]]) B.cephe(cepheYol(a, b, y), -0.6, TEPE, [], { mal: SIVA(), renk: '#8f8a80' });
  B.cephe(cepheYol([-U, D], [U, D], [0, -1]), -0.6, TEPE, [{ a: 1, b: 2.3, c: 0.3, d: 2.4, p: P.panjur }, ...B.dizi(3, U * 2 - 0.4, 1.3, 0.8, K2 + 1, K2 + 2.3, [P.ikili, P.ikiliStor])], { mal: SIVA(), renk: '#8f8a80' }); B.dam(n, TEPE); B.klima(-1.6, -9, UST, 2); B.klima(2.4, -12.4, UST, 1);
  // fırının bacası: paslanmaz boru
  B.kutu(1.9, 2.5, -5.2, -4.6, UST - 0.3, TEPE + 1.5, 'metal', '#8b8f90'); B.kutu(1.8, 2.6, -5.3, -4.5, TEPE + 1.5, TEPE + 1.62, 'metal', '#5e6263', { alt: true });
  aplikSira(B, on, [0.62, U * 2 - 0.45], 2.5); B.disMasa(1.35, 1.75, Math.PI / 2); B.disMasa(2.95, 1.75, Math.PI / 2); B.odun(-U + 0.05, -U + 0.6, 0.12, B.h(-3.5, 0.3) + 0.1, 0.9); for (const u of [-3.4, 3.4]) B.lamba(u * 0.6, KAT + 2.86, 0.4, '#ffd9a0', 0.9);
  // dükkânların önü bordüre kadar iri gri taş; bordür boyunda kızıl şerit, babalar, çınarlar ve pano
  B.dose(TASL(), '#7a766e', [[-35.6, -1.2], [-31.9, -5.1], [-26.7, 0.4], [-3.85, 0.25], [-3.85, 0], [3.88, 0], [3.88, -8], [6.2, -8], [6.55, 3.05], [21.85, 3.75], [21.95, -0.6], [26.1, -0.7], [23.55, 12.3], [-20.3, 7.05], [-29.8, 2.8]], { don: -0.12 }); B.dose(YOLTAS(), '#83503f', [[-35.6, -1.2], [-29.8, 2.8], [-20.3, 7.05], [23.55, 12.3], [23.4, 13.15], [-20.6, 7.95], [-30.2, 3.65], [-36.2, -0.7]], { don: -0.12, boy: 60 });
  for (let i = 0; i < 9; i++) B.duba(-15 + i * 3.6, 8.15 + i * 0.43); for (const [u, v, h] of [[-10.6, 7, 8.5], [10.6, 8.9, 8.5], [-22.5, 4.6, 9.5]]) B.agac(u, v, h, 'cinar', { cesit: 0 }); { const y = B.h(-6.4, 7.6); B.kutu(-7, -5.8, 7.35, 7.8, y, y + 1.35, 'metal', '#6d7172', { ince: true, alt: true }); B.eng(-7, -5.8, 7.35, 7.8, y + 1.35, 0); } B.sokakLambasi(-0.6, 9.2, 7.5); B.sokakLambasi(16.5, 10.6, 7.5); return B.bitir();
}
