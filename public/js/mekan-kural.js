// Online şehrin mekânları: namaz kılınan camiler, etliekmek fırınları, Bosna Hersek meydanının dükkânları ve halayı, hızlı gidilen tramvay durakları. Hem sunucu (kariyer.mjs) hem tarayıcı kullanır; DOM ve three bilmez.
// Camilerin yeri kapılarının önüdür; içleri, safları ve kıbleleri cami-ic-plan.js'tedir. Lokantaların yeri ve iç düzeni firin-kural.js'tedir.
import { DUZEN, LOKANTA, dunya } from './firin-kural.js'; import { CAMI_PLAN, camiKapi } from './cami-ic-plan.js'; import { DUKKAN, OX, OZ } from './yapilar/bosna-yer.js';
/** Caminin kapısının önü. Sıra keşif görevinde sunucuya da gider, değişmez */
export const CAMI = CAMI_PLAN.map(t => ({ tur: 'namaz', ad: t.ad, ...camiKapi(t.ad) }));
/** Lokantanın kasasının önü; a: cephenin baktığı yön (derece). Sıra sunucuya gider, değişmez */
export const FIRIN = LOKANTA.map(L => { const q = DUZEN[L.duzen].musteri, y = dunya(L, q.u, q.v); return { tur: 'firin', ad: L.ad + ' Etliekmek Fırını', x: Math.round(y.x * 10) / 10, z: Math.round(y.z * 10) / 10, a: L.a }; });
/** Bosna Hersek meydanında içine girilen dükkânlar; yer kapının önüdür (içi yapilar/bosna-yer.js). menu: MENU'deki adı. Adlar uydurmadır, gerçek işletme değildir. Sıra sunucuya gider, değişmez */
export const BUFE = [['Meydan Dürüm', 'durum', -55.6, -46.2, 180], ['Köşe Kahve', 'kahve', 21, -74.8, 270], ['Bosna Çay Evi', 'cay', -48.3, -46.2, 180]].map(([ad, menu, u, v, a], i) => { if (DUKKAN[i].ad !== menu) throw new Error('dükkân sırası'); return { tur: 'bufe', ad, x: Math.round((OX + u) * 10) / 10, z: Math.round((OZ + v) * 10) / 10, a, menu }; });
/** Yemek satılan yerler: sunucuya sıra numarası gider, önce fırınlar */
export const YIYECEK = [...FIRIN, ...BUFE];
/** Akşam halay kurulan yer; r: halkanın yarıçapı */
export const HALAY = { tur: 'halay', ad: 'Bosna meydanında halay', x: 2384, z: -15385, r: 4.6 };
/** Tramvayla hızlı gidilen duraklar: peronun arkasında inilen yer */
export const DURAK_YER = [['Mevlana', 719, 173], ['Alaaddin', -424.2, 43.5], ['Otogar', 1214.4, -8425], ['Bosna Hersek', 1759.7, -15297], ['Kampüs', 1350.5, -16382.5]].map(([ad, x, z]) => ({ tur: 'durak', ad: ad + ' tramvay durağı', kisa: ad, x, z })), BILET = 20;
export const MEKAN = [...CAMI, ...FIRIN, ...BUFE, HALAY, ...DURAK_YER];

// ---------------------------------------------------------------- yemek
export const YEMEK = { etli: { ad: 'Etliekmek', not: 'İnce hamur, kıyma, taş fırın', fiyat: 60 }, peynirli: { ad: 'Peynirli', not: 'Küflü Konya peyniriyle', fiyat: 55 }, bicak: { ad: 'Bıçakarası', not: 'Eti bıçakla kıyılır', fiyat: 75 }, mevlana: { ad: 'Mevlana', not: 'Kıymalı ve peynirli karışık', fiyat: 70 } };
/** Dükkânların yiyip içecekleri; tok: kaç dakika tok tutar */
export const MENU = { etli: YEMEK, durum: { tavuk: { ad: 'Tavuk dürüm', not: 'Yanında turşu', fiyat: 50, tok: 8 }, et: { ad: 'Et dürüm', not: 'Yanında turşu', fiyat: 75, tok: 10 }, corba: { ad: 'Mercimek çorbası', not: 'Limonlu', fiyat: 30, tok: 5 }, ayran: { ad: 'Ayran', not: 'Köpüklü', fiyat: 12, tok: 1 } }, kahve: { turk: { ad: 'Türk kahvesi', not: 'Yanında lokum', fiyat: 35, tok: 2 }, sutlu: { ad: 'Sütlü kahve', not: 'Büyük bardak', fiyat: 45, tok: 3 }, salep: { ad: 'Salep', not: 'Tarçınlı', fiyat: 40, tok: 3 }, waffle: { ad: 'Waffle', not: 'Çikolatalı, meyveli', fiyat: 60, tok: 6 } }, cay: { cay: { ad: 'Çay', not: 'İnce belli bardakta', fiyat: 10, tok: 1 }, oralet: { ad: 'Oralet', not: 'Portakallı', fiyat: 12, tok: 1 }, tost: { ad: 'Kaşarlı tost', not: 'Çayla gider', fiyat: 35, tok: 6 } } };
export const TOK_MS = 10 * 60000, TOK_PAY = 0.1;   // karnı tokken işlerden bu kadar fazla kazanılır; aç kalmanın cezası yoktur

// ---------------------------------------------------------------- Bosna meydanında akşam
/** Halay akşam 20'den gece 1'e dek; ezan okunurken ve cemaat namazdayken susar. V: ezanVakitleri() */
export const halayVar = (saat, V) => (saat >= 20 || saat < 1) && !(saat > V.yatsi - 0.05 && saat < V.yatsi + CEMAAT + 0.35);
export const HALAY_XP = 10, HALAY_SN = 45, HALAY_ARA = 60 * 60000, HALAY_KISI = 9;   // sn: deneyim için oynanacak süre; ms: yeniden kazanmak için geçecek süre; oyuncular bu kadar kişinin ardına eklenir
/** Halkadaki yer. i: sıra, yol: halayYol(t) */
export const halayYeri = (i, yol) => { const a = 2.6 - (i * 0.86 + yol) / HALAY.r; return { x: HALAY.x + Math.sin(a) * HALAY.r, z: HALAY.z - Math.cos(a) * HALAY.r, bas: a + Math.PI }; };

// ---------------------------------------------------------------- namaz
export const VAKIT_AD = { sabah: 'Sabah', ogle: 'Öğle', ikindi: 'İkindi', aksam: 'Akşam', yatsi: 'Yatsı' };
export const CEMAAT = 0.88;   // oyun saati: ezandan bu kadar sonra (ezan bitince) cemaat namaza durur
/** saat hangi vaktin içinde → { ad, gecen (ezandan beri oyun saati), kalan } ya da null (gün doğumundan öğleye kadar). V: ezanVakitleri() */
export function namazVakti(saat, V) {
  const dogus = 25.2 - V.aksam, S = [['sabah', V.sabah, dogus], ['ogle', V.ogle, V.ikindi], ['ikindi', V.ikindi, V.aksam], ['aksam', V.aksam, V.yatsi], ['yatsi', V.yatsi, V.sabah + 24]];
  for (const [ad, a, b] of S) for (const s of [saat, saat + 24]) if (s >= a && s < b) return { ad, gecen: s - a, kalan: b - s }; return null;
}
