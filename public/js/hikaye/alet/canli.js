// Canlı Karatay'ın noktaları (tasarim/canli-karatay.md): çarşıdaki yedi ölçer, rampadaki sekizinci ve devrilen ağaç. 4. ve 6. görev ile ara sahneleri aynı listeyi kullanır.
import { KON, RAMPA } from '../gece-tamiri.js';
export const YESIL = '#7fe39a', KEHRIBAR = '#ffb347', BUZ = '#bfe6ff', AGAC_RENK = '#e8c85e', RENK = dolu => dolu < 0.2 ? YESIL : KEHRIBAR;
/** Konteynerlerin durduğu sokaklar (veri/adlar.json, OpenStreetMap). Nermin böyle sayar, telefonda böyle yazar */
export const SOKAK = ['Türbe', 'Tevfikpaşa', 'Kebapcılar', 'Yorgancılar', 'Ziyapaşa’nın dibi', 'Ziyapaşa’nın ortası', 'Ziyapaşa’nın başı'];
/** Doğduğu gece kendiliğinden dolan konteyner: uzakta biri çöp atar */
export const KIPIR = 4, KIPIR_DOLU = 0.62;
/** Yedi ölçer ve rampa, telefonun istediği biçimde: [iş, yer, x, z, renk]. dolu(no) → 0…1 */
export const carsi = (dolu = no => KON[no].dolu) => [...KON.map(k => ['Ölçer', SOKAK[k.no], k.x, k.z, RENK(dolu(k.no))]), ['Ölçer', 'Karaman Caddesi', RAMPA.x, RAMPA.z, BUZ]];
/** İki hafta sonra, fırtına akşamı: hangileri dolu */
export const FIRTINA_DOLU = [0.1, 0.35, 0.9, 0.05, 0.12, 0.86, 0.08];
