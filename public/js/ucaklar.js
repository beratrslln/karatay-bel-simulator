// Oyuncunun seçebildiği uçaklar. Modeller kendi dosyalarındadır, yalnız seçilince iner. DOM kullanmaz.
// Sıra ağda tür numarasıdır (oda-paket.js): yeni uçak sona eklenir, sıra değişmez. En çok dört tür taşınır.
/**
 * tur: uçuş özellikleri (ucus.js UCUS_TURU), ses: motor tınısı (ses.js), kol: gösteri uçuşuna çıkabilir, art: art yakıcısı var
 * cap: gövdeyi saran yarıçap (m), kam: { geri, yuk: arkadan bakışın uzaklığı ve yüksekliği, kanat: kanattan bakışın yeri, menu: menüde uzaklık katı, sag: yerden izlerken kat }
 * ic: içeriden görüş ('kokpit': ayrı kokpit modeli, 'panel': gösterge paneli uçağın ağında, 'burun': kokpit yok, burnun üstünden bakılır)
 * yaya: yürüyeni durduran gövde kutusu ve inilen yer { a, b, h, kay, yan, ileri }, pay: binmek için yaklaşma payı (m), yer: park için gereken alanın katı
 * duman: B tuşunun renkleri
 */
const JET = { tur: 'jet', ses: 'jet', kol: true, art: true, cap: 0, ic: 'kokpit', kam: { geri: 15.6, yuk: 3.7, kanat: [5.4, 1.2, 4.2], menu: 1, sag: 1 }, yaya: { a: 0.95, b: 7.2, h: 2.4, kay: 0, yan: 3.3, ileri: 3 }, pay: 0, yer: 1, duman: ['#ffffff', '#e0262e'] };
export const UCAK = [
  { ...JET, ad: 'nf5', isim: 'Gösteri jeti', metin: 'Türk Yıldızları boyalı. Art yakıcıyla ses hızını aşar.', hiz: '1.200 km/sa' },
  { ad: 'yolcu', isim: 'Yolcu uçağı', metin: 'İki motorlu, 38 metre. Ağır ve sakin, geniş döner.', hiz: '900 km/sa', tur: 'yolcu', ses: 'fan', kol: false, art: false, cap: 21.5, ic: 'burun', kam: { geri: 43, yuk: 10, kanat: [13.5, 4.4, 15], menu: 2.3, sag: 2 }, yaya: { a: 1.98, b: 18.6, h: 5.9, kay: -1.8, yan: 4.4, ileri: 12 }, pay: 9, yer: 2.2, duman: ['#ffffff'] },
  { ad: 'egitim', isim: 'Eğitim uçağı', metin: 'Pervaneli, iki kişilik. Yavaş uçar, kısa pistten kalkar.', hiz: '550 km/sa', tur: 'egitim', ses: 'pervane', kol: false, art: false, cap: 6.9, ic: 'panel', kam: { geri: 12.4, yuk: 3, kanat: [4.2, 1.3, 3.4], menu: 0.8, sag: 0.75 }, yaya: { a: 0.6, b: 5.2, h: 2.4, kay: -0.7, yan: 2.2, ileri: 0.4 }, pay: 0, yer: 0.85, duman: ['#ffffff'] },
  { ...JET, ad: 'gece', isim: 'Gece jeti', metin: 'Koyu lacivert ve gri boya, gösteri jetinin aynı motoru.', hiz: '1.200 km/sa', duman: ['#ffffff'] }
];
export const ucakBul = ad => UCAK.find(u => u.ad === ad) || UCAK[0];
const DOSYA = { nf5: () => import('./jet.js').then(m => m.jetKur), yolcu: ara => import('./ucak-yolcu.js').then(async m => { await m.hazirla(ara); return m.yolcuKur; }), egitim: ara => import('./ucak-egitim.js').then(async m => { await m.hazirla(ara); return m.egitimKur; }), gece: () => import('./ucak-gece.js').then(m => m.geceKur) };
/** Uçağın dosyasını indirir, dokularını çizer, modeli kuran işlevi verir. Ağır işlerin arasında ekrana kare çizilsin diye beklenir */
const ARA = () => new Promise(r => setTimeout(r, 24));
export const ucakYukle = ad => DOSYA[ucakBul(ad).ad](ARA);
/** jetKur ile aynı arayüz: { grup, kokpit, goz, guncelle, izler }; yeni uçaklarda ayrıca birak() modeli bellekten atar */
export async function ucakKur(ad, { sade = false } = {}) { return (await ucakYukle(ad))({ sade }); }
