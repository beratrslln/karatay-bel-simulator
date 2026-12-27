// Terfiden sonra, "Canlı Karatay": gündüz sesi. Ekipler artık adıyla konuşur; mahalle arar, kızar, barışır. Ağız: tasarim/agiz.md.
// Görev uzun sürdüğü için sözler çoktur; bir oturumda aynı söz iki kez duyulmaz, bitince susarlar.
import { EKIP } from '../ekip.js';
const C = 'Cemal Usta', N = 'Nermin', A = 'Acemi', T = 'Tuncay', Z = 'Zehra Teyze', { cop: R, kar: D, tanker: I, kamyonet: S, sepet: E, vinc: K } = EKIP;
export default {
  kim: C,
  olay: {
    // ---- mahalle: kim yerine semtin adı yazılır ----
    'mahalle-bitti': { kim: 'Mahalleli', bek: 16, ofke: 0, kademe: [
      ['Eline sağlık. Çabuk geldiniz bu sefer.', 'Haritaya yazdık, geldiler. Oluyormuş.', 'Sağ olun. Çocuklar geçiyor burdan.', 'Aramadan hallolmuş. Şaşırdım kaldım.'],
      ['Komşu da görmüş, “bizim sokağa da” diyor.', 'Pırıl pırıl olmuş. Allah razı olsun.', 'Yarın çay var, buyurun gelin.', 'Bizim torun haritadan izledi, bayıldı.'],
      ['Alıştık artık. Gelmezseniz ayıp olur.', 'Sizin haritada adımız var, ne güzel.'] ] },
    'mahalle-dolu': { kim: 'Mahalleli', bek: 14, ofke: 0.1, kademe: [['Konteyner taştı. Kapağı kapanmıyor.', 'Kokudan pencere açamıyoruz.'], ['Yine mi taşacak bu? Üç gün oldu.', 'Kediler masa kurdu başına.'], ['Bir kamyon yolu bu kadar mı uzak?!']] },
    'mahalle-cukur': { kim: 'Mahalleli', bek: 14, ofke: 0.1, kademe: [['Bir araba daha düştü çukura.', 'Çukur büyüyor, haberiniz olsun.'], ['Lastikçi zengin oldu sayenizde.', 'İçine kova koydum, görsünler diye.'], ['Çukura isim vereceğiz yakında!']] },
    'mahalle-lamba': { kim: 'Mahalleli', bek: 14, ofke: 0.1, kademe: [['Sokak karanlık hâlâ.', 'Anahtar deliğini bulamıyoruz.'], ['Mum dikeceğiz direğe.', 'Dün komşuya “buyur” dedim, direkmiş.'], ['Bir ampul için kaç gece bekledik!']] },
    'mahalle-mazgal': { kim: 'Mahalleli', bek: 14, ofke: 0.1, kademe: [['Su kapıya dayandı.', 'Mazgal çekmiyor. Göl oldu bura.'], ['Çocuk gemi yüzdürüyor sokakta.', 'Ayakkabılar ıslak, biz ıslak.'], ['Balık mı besleyelim burda?!']] },
    'mahalle-agac': { kim: 'Mahalleli', bek: 14, ofke: 0.1, kademe: [['Ağaç yolda hâlâ. Geçemiyoruz.', 'Servis dönmüş, girememiş.'], ['Üstünden atlaya atlaya işe gidiyoruz.'], ['Odun mu yapalım şunu, geliyor musunuz?!']] },
    'mahalle-kar': { kim: 'Mahalleli', bek: 14, ofke: 0.1, kademe: [['Yol kapalı. Servis gelmedi.', 'Kapıyı açamadım, kar dayanmış.'], ['Küreği ben mi alayım elime?'], ['Yaza mı geleceğiz böyle?!']] },

    // ---- harita ----
    bekletme: { kim: N, bek: 20, ofke: 0.12, kademe: [
      ['Bir nokta kızardı. Bakıver hadi.', 'Bekleyen var. Araç da var. Eksik olan sensin.'],
      ['Yine arıyorlar. Ne diyeyim?', 'Öğlen oldu, nokta hâlâ kırmızı.'],
      ['Ben söz verdim, sen tutmadın!', 'Bu telefonu sana bağlayayım mı?'],
      ['Şef olunca böyle oluyor demek.'] ], duzel: ['Hah, çıktı yola. İçim rahat.', 'Bak ne güzel, telefon sustu.'] },
    'haritada-bos': { kim: N, bek: 26, ofke: 0.05, kademe: [['Haritayı seyre mi açtın?', 'Güzel duruyor, biliyorum. Ama bekleyen var.'], ['Dokun hadi, ısırmaz.', 'Araçlar gölgeye çekildi, uyuyacaklar.'], ['Şşt. Şehir burda, sen nerdesin?']] },
    'haritaya-bak': { kim: N, bek: 40, ofke: 0.08, kademe: [['Haritana iş düştü.', 'Şef, bir göz at haritaya.'], ['Cebindeki şehir seni çağırıyor.', 'Aç da bak, küçükken bitsin.'], ['Aç şu haritayı artık! Dizildi işler!']], duzel: ['Hah, gördün.'] },
    kapali: { bek: 6, ofke: 0.08, kademe: [['Yol kesik. Ağaç kalkmadan giremem.', 'Önüm kapalı, bekliyom.'], ['Dolandım, orası da kapalı.', 'Kapalı yola yollama beni.'], ['Uçan araç alınca ararsın!']] },
    vazgec: { bek: 5, ofke: 0.1, kademe: [['Dönüyom. Gününüz böyle geçsin.', 'Tamam, gitmiyom.'], ['Bi daha döndürdün. Lastiğe yazık.', 'Yolun yarısındaydım ya!'], ['Karar ver de öyle ara!'], ['Çay ocağındayım. Karar verince gel.']] },
    tasti: { kim: C, bek: 24, ofke: 0.1, kademe: [['Birini kaçırdın. Olur. Bi daha olmasın.'], ['Ben olsam o yandan geçerdim. Neyse.', 'Şehir unutmaz Acemi. Zehra Teyze hiç unutmaz.'], ['Yelek mi astın, aklını mı?!']], duzel: ['Bak yetiştin. Eskisi gibi.'] },

    // ---- ekipler ----
    'yola-cop': { bek: 9, ofke: 0, kademe: [['Rıza yolda.', 'Sabah sabah iyi iş. Geliyom.', 'Hava da güzel, iş de. Çıktım.'], ['Dolu mu? Doluysa gözüm üstüne.', 'Radyoyu açtım, geliyom.'], ['Bugün kaçıncı, biliyon mu? Ben bilmiyom.', 'Geliyom, basamak hâlâ boş.'], ['Haritadan gördüm, sen demeden çıktım.']] },
    'yola-kar': { bek: 9, ofke: 0, kademe: [['Duran gidiyor. Tuhaf ama öyle.', 'Bıçak yerde, ben yolda.'], ['Kar varsa ben varım.', 'Tuz da atarım, kaymasınlar.'], ['Bi Duran var, o da durmuyor.']] },
    'yola-tanker': { bek: 9, ofke: 0, kademe: [['Geliyom. Su tamam.', 'Çıktım. Yavaş yavaş.'], ['Yolda gedi gördüm, durdum, yine çıktım.', 'Mazgalın canı sıkılmış herhalde. Geliyom.'], ['Hortum yeni, neşem yerinde. Geliyom.']] },
    'yola-kamyonet': { bek: 9, ofke: 0, kademe: [['Çıktım. Tokmak yanımda.', 'Malzeme sıcak, ben sıcak. Geliyom.'], ['Ölçüsünü sen aldın mı? Alma, ben alırım.', 'Yamacı geliyor deyin, sevinsinler.'], ['Bu şehirde çukur bitince ne yapacağım ben?']] },
    'yola-sepet': { bek: 9, ofke: 0, kademe: [['Çıktım! Şarkı da açtım.', 'Direk nerdeyse ben orda.'], ['Bugün gökyüzü açık, tam sepet havası.', 'Ampul cebimde, gözüm yukarda.'], ['Geliyom. Aşağı bakmayın, yukarı bakın.']] },
    'yola-vinc': { bek: 9, ofke: 0, kademe: [['Vinç çıktı.', 'Kamil gelir. Acele etmez.'], ['Ağacı görsün, bi düşünür, kaldırır.', 'Yolu açın, enli geliyoruz.'], ['Kamil bu işi seviyor.']] },
    'mesgul-cop': { bek: 6, ofke: 0.08, kademe: [['Birini bitireyim, öbürüne geçerim.', 'Yazdım sıraya.'], ['Bi kamyon, iki el. O kadar.', 'Üst üste bindi, sıra yapıyom.'], ['Yemek yedirmedin bana bugün!'], ['İyi. Akşama da mı var?']] },
    'mesgul-kar': { bek: 6, ofke: 0.08, kademe: [['Burası bitsin. Sonra orası.'], ['Karı da bölüşelim mi seninle?', 'Sırada. Kar da sırada.'], ['Bıçak ısındı! Kar üstünde bıçak ısındı!']] },
    'mesgul-tanker': { bek: 6, ofke: 0.08, kademe: [['Hortum burda serili. Toplayayım, gelirim.'], ['Suyu yarıda kesersem geri dolar.', 'Sıraya yazdım kurban olayım.'], ['İki yerde birden ıslanamam ya!']] },
    'mesgul-kamyonet': { bek: 6, ofke: 0.08, kademe: [['Yamanın başındayım. Soğusun, gelirim.'], ['Acele eden iki kere yamar.', 'Sıraya yaz, unutma. Ben unutmam.'], ['Tokmağı sana vereyim mi?!']] },
    'mesgul-sepet': { bek: 6, ofke: 0.08, kademe: [['Yukardayım, el bile sallayamam.'], ['Bi direkten öbürüne zıplanmıyor.', 'İnince bakarım. Manzara güzel.'], ['İki elim de kabloda! Sonra!']] },
    'mesgul-vinc': { bek: 6, ofke: 0.08, kademe: [['Asılı yük var. Sonra.'], ['Kamil bir işi iki yapmaz.', 'Bekler. Ağaç da bekler, sen de.'], ['Yük havada, laf havada. Sonra!']] },
    'yanlis-cop': { bek: 6, ofke: 0.08, kademe: [['Bu benlik değil. Resmi başka bunun.'], ['Çöp göster, geleyim.'], ['Unuttun mu bizi? Çöpcüyüz biz!']], duzel: ['Bak bu olur.'] },
    'yanlis-kar': { bek: 6, ofke: 0.08, kademe: [['Bu havada bıçakla ne yapayım?'], ['Kar yok orda. Kar yoksa ben yokum.'], ['Beni kışa sakla!']], duzel: ['Hah, kar.'] },
    'yanlis-tanker': { bek: 6, ofke: 0.08, kademe: [['Su dökülecek iş değil o.'], ['Sulayayım mı? Büyür valla.'], ['Resmine bak kurban olayım, resmine!']], duzel: ['Su işi. Benim işim.'] },
    'yanlis-kamyonet': { bek: 6, ofke: 0.08, kademe: [['Yamanacak bi şey yok orda.'], ['Tokmak her derde deva değil.'], ['Çukur isterim! Şöyle güzel bi çukur!']], duzel: ['Çukur bu. Geldim.'] },
    'yanlis-sepet': { bek: 6, ofke: 0.08, kademe: [['Bu yerde. Ben gökteyim.'], ['Sepete koyup mu götüreyim?'], ['Lamba dedim, lamba! Yukarı bak!']], duzel: ['Direk işi! Tamam.'] },
    'yanlis-vinc': { bek: 6, ofke: 0.08, kademe: [['Vinç buna eğilmez.'], ['Kamil ağaç bekliyor.'], ['Bunu elinle al, yazık vince!']], duzel: ['Olur. Ağaç bu.'] },
    'bitti-cop': { bek: 40, ofke: 0, kademe: [['Boşaldı, yerine koydum.', 'Çektim. Kapağı da örttüm.'], ['Bitti. Bi de “sağ ol” dediler!'], ['Rıza tamam.']] },
    'bitti-kar': { bek: 40, ofke: 0, kademe: [['Yol açıldı, tuzladım da.'], ['Geçtiler arkamdan. Korna çaldılar.'], ['Duran durdu. Bi dakika.']] },
    'bitti-tanker': { bek: 40, ofke: 0, kademe: [['Su gitti. Bi de poşet çıktı içinden.'], ['Mazgal nefes aldı.'], ['Hortumu sardım, hazırım.']] },
    'bitti-kamyonet': { bek: 40, ofke: 0, kademe: [['Dövdüm, düzledim. Bilye koy, durur.'], ['Oldu. Üç yıl açmaz o.'], ['Yamanın kenarı ip gibi. Gel de bak.']] },
    'bitti-sepet': { bek: 40, ofke: 0, kademe: [['Yandı! Kediler bile baktı.'], ['Bi sokak daha aydınlık.'], ['Direğin tepesinden kubbeyi gördüm.']] },
    'bitti-vinc': { bek: 40, ofke: 0, kademe: [['Kalktı. Yerine fidan ister.'], ['Yol açık. Kamil memnun.'], ['Oldu.']] },

    // ---- kürek elde ----
    masadan: { bek: 0, kademe: [['Masadan kalktın ha. Tut bakalım.']] },
    'elle-bitti': { bek: 10, ofke: 0, kademe: [['Elin unutmamış. Olmuş.', 'Haritadan yollasan olurdu. Ama böyle daha güzel.'], ['Yine kendin gittin. Belin senin, karışmam.', 'Rıza “işimi elimden alıyor” diyor.'], ['Şef dediğin böyle olur. Demedim say.']] },
    'arac-mesgul': { kim: R.ad, bek: 6, ofke: 0, kademe: [['Elimdekini bitireyim, sana geleyim.'], ['Geleyim de önce şunu boşaltayım.'], ['İki dakika bekle kurbanım, iki dakika.']] },
    'yer-yok': { kim: N, bek: 6, ofke: 0, kademe: [['Orada kamyona yer yok. Ekip halleder.'], ['Sokak dar. Rıza elle çekecek onu.'], ['Oraya sen de sığmazsın, kamyon da.']] },
    carpma: { kim: R.ad, bek: 5, kademe: [['Yavaş şef. Boya yeni.', 'Dingg. Mahalle uyandı.'], ['Aynayı mı istiyorsun, çatalı mı?', 'Masada yumuşamış elin.'], ['Yeter artık! Bu konteynerin de canı var!'], ['Rıza bir şey demiyor. Rıza yazıyor.']], duzel: ['Usul geldi. Şefliğin belli oldu.'] },
    hizli: { kim: R.ad, bek: 16, ofke: 0.08, kademe: [['Koşma. Mesai uzun.'], ['Doluyken durmaz o, biliyorsun.'], ['Şef! Yokuş aşağı gider o, tutamayız!']] },
    hiza: { kim: R.ad, bek: 11, ofke: 0.1, kademe: [['Azıcık çevir. Aynadan bakıyorum.'], ['Geri al bir, düz gel.', 'Unuttun mu? Burnu bana baksın.'], ['Harita çizmeye benzemiyor ha?'], ['Çay koyayım, sen uğraş.']], duzel: ['Tak! Özlemişim bu sesi.'] },
    kol: { kim: R.ad, bek: 7, kademe: [['Bırakma kolu, havada kalıyor.'], ['Sonuna kadar. İmza atmıyorsun, kol çekiyorsun.'], ['Tut şunu artık! Tepemde çöp var!']], duzel: ['Boşaldı. Ses tok geldi.'] },
    orta: { kim: R.ad, bek: 9, kademe: [['Yolun ortası şef. Al ordan.'], ['Komşu kornaya bastı bile. Yerine koy.'], ['Bunu acemiler yapar, ayıp!']], duzel: ['Yerine oturdu.'] },

    // ---- her yerde ----
    bos: { bek: 120, ofke: 0, kademe: [['Şehir sakin. Sen de otur, bi çay iç.', 'Duruyon. İyi. Durmayı da bileceksin.'], ['Bi bank bul, otur. Şefler oturur.', 'Dur dur, hava güzel.'], ['Kök salacaksın orda.']] },
    uzak: { bek: 60, ofke: 0.05, kademe: [['Konteyner arkanda kaldı şef.', 'Nereye? İş bu yanda.'], ['Rıza bekliyor orda, sen geziyon.'], ['Dön hele. Yarım iş bırakılmaz.']] }
  },
  /** Törenden önceki karara göre (secim.tuncay) */
  secime: {
    soylesin: [[[T, 'Adımı o dosyadan ben çizdim ya. Rahat uyudum.'], [N, 'Düzgün çizmişsin. Cetvelle mi?'], [T, 'Cetvelle.']]],
    sus: [[[T, 'Dosyayı yırttım ya. Bir parçasını saklıyorum.'], [C, 'Sakla. Lazım olur adama.']]]
  },
  sohbet: [
    [[Z, 'Kuzum, bugün de arayacak bi şey bulamadım.'], [Z, 'Ben de hâlini sorayım dedim. Nasılsın?']],
    [[T, 'Ölçerlerin pilini değiştirdim. Elimle. Şaşırdın mı?'], [C, 'Tuncay iş yapmış. Tarihe yazın.']],
    [[N, 'Bu sabah listeyi harita yazdı. Ben çay içtim.'], [C, 'Yirmi yılda ilk. Çay nasıldı?'], [N, 'Sıcak.']],
    [[E.ad, 'Yukardan bakınca şehir defterdeki gibi.'], [K.ad, 'Kamil hep yukardan bakar. Aynı.']],
    [[C, 'Emekliliğimi isteyecektim. Unuttum.'], [N, 'Dilekçe masamda usta.'], [C, 'Kalsın. Orda dursun.']],
    [[S.ad, 'Senin ilk yama hâlâ duruyor. Üstünden geçtim.'], [A, 'Ses yaptı mı?'], [S.ad, 'Yapmadı. Yavaşladım, selam verdim.']],
    [[T, 'Müdür emekli olunca bahçe yapacakmış.'], [C, 'Domatesin de haritasını çizer o.']],
    [[Z, 'Çiçek açtı kuzum. Kovadaki. Kırmızı.'], [A, 'Geçerken bakarım.'], [Z, 'Bak. Su da ver geçerken.']],
    [[D.ad, 'Kar yok. Duran duruyor.'], [I.ad, 'Tadını çıkar kurban olayım.']],
    [[C, 'Dün biri bana “eline sağlık” dedi.'], [N, 'Sen ne dedin?'], [C, 'Arkama baktım, bana mı diyor diye.']],
    [[N, 'Karşı yakadan aradılar. Haritayı soruyorlar.'], [C, 'Önce defter alsınlar. Kareli.']],
    [['Yavşankuyu', 'Bizim lambayı da yazdık haritaya.'], [N, 'Gördüm. Oraya yarın gelir.'], ['Yavşankuyu', 'Olsun. Göründük ya.']],
    [[N, 'İsmil’den mesaj var. Yol temizmiş, teşekkür etmişler.'], [C, 'Otuz kilometreden teşekkür geliyor. Yaz bi yere.']],
    [[T, 'Kürek elimi nasır etti. Alışamadım gitti.'], [C, 'Yirmi yıl masa tutan el, bi ayda kürek tutmaz.'], [T, 'Tutar ama?'], [C, 'Tutar.']],
    [[C, 'Müdür’le çay içtik dün. Aynı masada.'], [N, 'Ne konuştunuz?'], [C, 'Hiç. Çay içtik.']],
    [[R.ad, 'Bedesten’in arkası Cuma’ya taşardı, taşmadı.'], [N, 'Ölçer perşembeden söyledi.']],
    [[S.ad, 'Sedirler’de bi çukur kapattım, çocuk alkışladı.'], [E.ad, 'Bana alkış yok mu?'], [S.ad, 'Sen yukardasın, duymazsın.']],
    [[C, 'Yeni bi Acemi verdiler yanıma.'], [N, 'Nasıl?'], [C, 'Soru soruyor. Çok.'], [N, 'İyi. Cevap ver bu sefer.']],
    [[A, 'Usta, listeyi kim yazıyor artık?'], [C, 'Ne bileyim. Şehir yazıyor.']]
  ]
};
void Z;
