// Online şehrin mekânları: namaz kılınan camiler, etliekmek fırınları, Bosna Hersek meydanının büfeleri ve halayı, hızlı gidilen tramvay durakları. Hem sunucu (kariyer.mjs) hem tarayıcı kullanır; DOM ve three bilmez.
// Yerler araclar/mekan-yer.mjs ile bulunur: camiye en yakın, duvara ve yola değmeyen düzlük; fırında kaldırımda, yüzü caddeye.
export const KIBLE = 157 * Math.PI / 180;   // Konya'dan kıble, kuzeyden saat yönünde
export const CAMI = [['Selimiye Camii', 499.5, 200], ['Aziziye Camii', 217.5, 217], ['Kapu Camii', 43, 241], ['Şerafettin Camii', -10.5, -41.5], ['İplikçi Camii', -163, 25], ['Alaeddin Camii', -504.5, -118], ['Hacıveyiszade Camii', -885, -496.5], ['Şems-i Tebrizi Camii', -90, -176.5], ['Tolluoğlu Camii', 327.5, 645.5], ['Nakipoğlu Camii', 511.5, -403], ['İsmail Hakkı Konyalı Camii', 2102.5, -15210.5]].map(([ad, x, z]) => ({ tur: 'namaz', ad, x, z }));
/** a: tezgâhın baktığı yön (kuzeyden saat yönünde) */
export const FIRIN = [['Mevlana', 455, 130, 0], ['Kapu', 118, 290, 0], ['Alaeddin', -330, -62, 0], ['Karatay', 345, 627, 0], ['Hacıveyiszade', -800, -454, 0], ['Kültür Merkezi', 1400, 289, 0], ['Bosna', 2392, -15297, 0]].map(([ad, x, z, a]) => ({ tur: 'firin', ad: ad + ' Etliekmek Fırını', x, z, a }));
/** Bosna Hersek meydanının büfeleri; menu: MENU'deki adı. Adlar uydurmadır, gerçek işletme değildir */
export const BUFE = [['Meydan Dürüm', 2400, 'durum', 'Dürüm ye'], ['Köşe Kahve', 2408, 'kahve', 'Kahve al'], ['Bosna Çay Bahçesi', 2416, 'cay', 'Çay iç']].map(([ad, x, menu, dugme]) => ({ tur: 'bufe', ad, x, z: -15297, a: 0, menu, dugme }));
/** Yemek satılan yerler: sunucuya sıra numarası gider, önce fırınlar */
export const YIYECEK = [...FIRIN, ...BUFE];
/** Akşam halay kurulan yer; r: halkanın yarıçapı */
export const HALAY = { tur: 'halay', ad: 'Bosna meydanında halay', x: 2460, z: -15310, r: 4.6 };
/** Tramvayla hızlı gidilen duraklar: peronun arkasında inilen yer */
export const DURAK_YER = [['Mevlana', 719, 173], ['Alaaddin', -424.2, 43.5], ['Otogar', 1214.4, -8425], ['Bosna Hersek', 1759.7, -15297], ['Kampüs', 1350.5, -16382.5]].map(([ad, x, z]) => ({ tur: 'durak', ad: ad + ' tramvay durağı', kisa: ad, x, z })), BILET = 20;
export const MEKAN = [...CAMI, ...FIRIN, ...BUFE, HALAY, ...DURAK_YER];

// ---------------------------------------------------------------- yemek
export const YEMEK = { etli: { ad: 'Etliekmek', not: 'İnce hamur, kıyma, taş fırın', fiyat: 60 }, peynirli: { ad: 'Peynirli', not: 'Küflü Konya peyniriyle', fiyat: 55 }, bicak: { ad: 'Bıçakarası', not: 'Eti bıçakla kıyılır', fiyat: 75 }, mevlana: { ad: 'Mevlana', not: 'Kıymalı ve peynirli karışık', fiyat: 70 } };
/** Büfelerin yiyip içecekleri; tok: kaç dakika tok tutar */
export const MENU = { etli: YEMEK, durum: { tavuk: { ad: 'Tavuk dürüm', not: 'Yanında turşu', fiyat: 50, tok: 8 }, et: { ad: 'Et dürüm', not: 'Yanında turşu', fiyat: 75, tok: 10 }, corba: { ad: 'Mercimek çorbası', not: 'Limonlu', fiyat: 30, tok: 5 }, ayran: { ad: 'Ayran', not: 'Köpüklü', fiyat: 12, tok: 1 } }, kahve: { turk: { ad: 'Türk kahvesi', not: 'Yanında lokum', fiyat: 35, tok: 2 }, sutlu: { ad: 'Sütlü kahve', not: 'Büyük bardak', fiyat: 45, tok: 3 }, salep: { ad: 'Salep', not: 'Tarçınlı', fiyat: 40, tok: 3 }, waffle: { ad: 'Waffle', not: 'Çikolatalı, meyveli', fiyat: 60, tok: 6 } }, cay: { cay: { ad: 'Çay', not: 'İnce belli bardakta', fiyat: 10, tok: 1 }, oralet: { ad: 'Oralet', not: 'Portakallı', fiyat: 12, tok: 1 }, tost: { ad: 'Kaşarlı tost', not: 'Çayla gider', fiyat: 35, tok: 6 } } };
export const TOK_MS = 10 * 60000, TOK_PAY = 0.1;   // karnı tokken işlerden bu kadar fazla kazanılır; aç kalmanın cezası yoktur

// ---------------------------------------------------------------- Bosna meydanında akşam
/** Halay akşam 20'den gece 1'e dek; ezan okunurken ve cemaat namazdayken susar. V: ezanVakitleri() */
export const halayVar = (saat, V) => (saat >= 20 || saat < 1) && !(saat > V.yatsi - 0.05 && saat < V.yatsi + CEMAAT + 0.35);
export const HALAY_XP = 10, HALAY_SN = 45, HALAY_ARA = 60 * 60000, HALAY_KISI = 9;   // sn: deneyim için oynanacak süre; ms: yeniden kazanmak için geçecek süre; oyuncular bu kadar kişinin ardına eklenir
/** Halkadaki yer. i: sıra, yol: halayYol(t) */
export const halayYeri = (i, yol) => { const a = 2.6 - (i * 0.86 + yol) / HALAY.r; return { x: HALAY.x + Math.sin(a) * HALAY.r, z: HALAY.z - Math.cos(a) * HALAY.r, bas: a + Math.PI }; };
/** Masalar: her birinde dört sandalye. İlk sekiz masanın ilk sandalyesi oyunculara boş bırakılır */
export const MASA = [-15306, -15311, -15316].flatMap(z => [2391, 2398, 2405, 2412, 2419].map(x => ({ x, z })));
export const sandalye = (m, k) => { const a = k * Math.PI / 2 + Math.PI / 4; return { x: m.x + Math.sin(a) * 0.82, z: m.z - Math.cos(a) * 0.82, bas: a + Math.PI }; };

// ---------------------------------------------------------------- namaz
export const VAKIT_AD = { sabah: 'Sabah', ogle: 'Öğle', ikindi: 'İkindi', aksam: 'Akşam', yatsi: 'Yatsı' };
export const CEMAAT = 0.88;   // oyun saati: ezandan bu kadar sonra (ezan bitince) cemaat namaza durur
/** saat hangi vaktin içinde → { ad, gecen (ezandan beri oyun saati), kalan } ya da null (gün doğumundan öğleye kadar). V: ezanVakitleri() */
export function namazVakti(saat, V) {
  const dogus = 25.2 - V.aksam, S = [['sabah', V.sabah, dogus], ['ogle', V.ogle, V.ikindi], ['ikindi', V.ikindi, V.aksam], ['aksam', V.aksam, V.yatsi], ['yatsi', V.yatsi, V.sabah + 24]];
  for (const [ad, a, b] of S) for (const s of [saat, saat + 24]) if (s >= a && s < b) return { ad, gecen: s - a, kalan: b - s }; return null;
}
/** Safların yerleri, seccadenin ortasından: [sağa, öne] m. İlki imam, sonraki 5'i ön saf, kalan 6'sı oyuncuların safı */
export const SAF = [[0, 1.5], ...[-2, -1, 0, 1, 2].map(i => [i * 1.1, 0.1]), ...[0, 1, -1, 2, -2, 3].map(i => [i * 1.05, -1.35])];
export const safYeri = (c, i) => { const [s, o] = SAF[i], X = Math.sin(KIBLE), Z = -Math.cos(KIBLE); return { x: c.x - Z * s + X * o, z: c.z + X * s + Z * o }; };
