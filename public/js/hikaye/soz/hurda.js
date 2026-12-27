// Hurda (4. görevin başı): akşam, hurdalık. Acemi'nin telsizinde mandal takılı kalır; Cemal Usta her sesi duyar, ne yapıldığını anlar, bilmezlikten gelir: gürültüyü çıkaran "fare"dir, öğüdü de fareye verir.
// İpler: hurda kamyon Cemal'in ilk kamyonudur (Boncuk), geri sensörünün sesi onun sesidir. "Bulursan ses etme" iki anlamlı kalır. Rampayı soğuk için ilk o anlatır ama sekizinci ölçerin yapıldığını hiç duymaz: ona hep "yedi" denir (7. görevde "Yedi dene saydım" der). Yer adları: tasarim/karatay.md. Ağız: tasarim/agiz.md
// Hurda sürerken 4. görevin sözlerinin üstüne konur, bitince kalkar (gorev/hurda.js, sozKoy).
const C = 'Cemal Usta', A = 'Acemi', N = 'Nermin';
export default {
  kim: C,
  olay: {
    // ---- sökerken ----
    /* tornavidanın ucu tırnağın altında değil, boşa basıyor */
    'h-kay': { bek: 7, kademe: [
      ['O gıcırtı ne? Fare mi girdi hurdalığa?', 'Bi ses geldi. Fare kaydı herhalde.'],
      ['Söyle o fareye, uç dişin altına girmeden basmasın.', 'Yine kaydı. Önce oturtsun, sonra yüklensin.'],
      ['Aman! Fare demiri yalayıp duruyor! Dişi bulsun, dişi!', 'Vay vay vay! Boşa basıyor! Ucu çevirsin, altına girsin!'],
      ['Kaysın. Sabaha kadar kayar o.'] ], duzel: ['Hah. Fare işi kavradı.', 'Bu sefer dişi buldu. Akıllı hayvan.'] },
    /* gerilim sınırı aştı, parça kırılmak üzere */
    'h-zorla': { bek: 6, kademe: [
      ['Paslı demir inatçıdır. Zorlanmaz, kandırılır.', 'Gıcırtı inceldi. Azıcık gevşetsin, yine bassın.'],
      ['Fare yine asılıyor! Bas, bırak, bas! Böyle!', 'O demir çığlık atıyor! Gevşetsin!'],
      ['Yeter! Kırdı kıracak! Bıraksın azıcık!', 'Allah Allah! Ha koptu ha kopacak!'],
      ['Asılsın. Kırılınca ikisi de dinlenir.'] ], duzel: ['İyi. Pas dediğin sabırla çözülür.', 'Duydum, yağ gibi geldi.'] },
    /* zorladı, sensör kırıldı */
    'h-kir': { bek: 3, kademe: [
      ['Çat dedi. Kırıldı o. Yanındakini kandırsın.', 'Bi gözü gitti kamyonun. Öbürüne geçsin.'],
      ['Yine kırdı! O gözler dükkânda satılmıyor!', 'Tüh! İki oldu! Bu gidişle bize göz kalmaz!'],
      ['Aman aman! Hurda bile hurda oldu!', 'Fare değil bu, balyoz! Usul, usul!'],
      ['…Bi şey demiyom. O kamyonu yirmi yıl sürdüm ben.'] ], duzel: ['Sağlam çıktı. Bravo fareye.', 'Çat demedi. Demek oluyormuş.'] },
    /* çamurlu sensörü kazımadan kanırtıyor */
    'h-camur': { bek: 8, kademe: [
      ['O ses çamur sesi. Önce sıyırsın fare, dişi görsün.', 'Çamurun üstünden iş mi görülür? Kazısın onu.'],
      ['Hâlâ çamuru dürtüyor! Sıyırsın dedim!', 'Çamurun altında ne var, görmeden mi asılacak?'],
      ['Vay vay vay! Çömlek mi yapıyor orda?'],
      ['İyi. Çamuruyla birlikte söksün.'] ], duzel: ['Hah. Temiz demir, temiz iş.'] },
    /* yarıda bıraktı */
    'h-yari': { bek: 9, kim: '', kademe: [
      ['Yarım bırakırsam pas yine yapışır.', 'Bir tırnağı kalkmış, öbürü duruyor. Bitireyim şunu.'],
      ['Yine yarım. Elim üşüyünce kaçıyorum.', 'Bu göz bana bakıp duruyor. Dön, bitir.'],
      ['Üç yarım bir bütün etmez Acemi.'] ], duzel: ['Bitirdim. Elim de ısındı.'] },

    // ---- toplarken ----
    /* sıkıyor, sökmüyor */
    'h-ters': { bek: 5, kim: '', kademe: [
      ['Ters çeviriyorum. Sıkışıyor bu.', 'Yok, bu yana sıkıyor. Öbür yana.'],
      ['Yine sıktım. Sola açılır, sola.', 'Sağa sıkılır, sola açılır. Kaç kere duydun bunu.'],
      ['Bravo. Sabaha kaynak gibi olur bu.'] ], duzel: ['Solaymış. Ağzım öğrendi, elim öğrenemedi.'] },
    /* işe yaramayan parçaya uzandı */
    'h-yanlis': { bek: 4, kim: '', kademe: [
      ['Bu değil. Aradığım üç şey: göz, pil, kapak.', 'Güzel ama işe yaramaz. Koy yerine.'],
      ['Yine başka şey aldım. Karanlıkta seçemiyorum.', 'Hurdalıkta her şey “beni al” diyor.'],
      ['Böyle giderse kamyonu da cebime koyarım.'] ], duzel: ['Hah. İşte bu.'] },
    'h-far': { bek: 0, kademe: [[[['', 'Far bu. Işık saçar, ışık yemez. Bana yiyen lazım.']]]] },
    'h-aku': { bek: 0, kademe: [[[['', 'Akü. On beş kilo. Konteynerin kapağı bunu taşımaz.']]]] },
    'h-demlik': { bek: 0, kademe: [[[[A, 'Usta, demliğin kapağı burda.'], [C, 'Üç aydır arıyom onu! …Yani. Fareye söyle, saklasın.']]]] },

    // ---- yaparken ----
    /* pili ters taktı */
    'h-pil-ters': { bek: 4, kademe: [
      ['Fıs dedi bi şey. Fare elektrik mi yedi?', 'O fıs sesi iyi ses değil. Artı artıya gelecek.'],
      ['Yine fıs! Artıya artı dedim, oyuncak mı bu!', 'Ters koyuyor! Pili çevirsin, pili!'],
      ['Yeter! Yanık kokusu telsizden geliyor!'],
      ['Yaksın. Isınır hiç değilse.'] ], duzel: ['Fıs yok. Demek artı artıyı buldu.'] },
    /* fişi ters bastırdı */
    'h-fis-ters': { bek: 5, kim: '', kademe: [
      ['Girmiyor. Dili öbür yanda bunun.', 'Zorlama. Ağzını denk getir.'],
      ['Yine denk değil. Azıcık daha çevir.', 'Üç kablo var, kırılırsa üçü de küser.'],
      ['Fiş değil, inat. İkimiz de öyleyiz.'] ], duzel: ['Tık. Yerini buldu.'] },
    /* kapağı gevşek bıraktı */
    'h-gevsek': { bek: 5, kademe: [
      ['Bi tıkırtı var. Farenin kapağı gevşek kalmış.', 'Kapak oynuyor, sesinden belli. Yağmurda su alır o.'],
      ['Yine gevşek! Bi yağmur yesin, içinde balık tutarsın!', 'Erken bırakıyor! Dönmez olana kadar çevirsin!'],
      ['Allah Allah! Kapak mı o, sallanan diş mi?'],
      ['İyi, gevşek kalsın. Yüzmeyi öğrenir.'] ], duzel: ['Tıkırtı kesildi. Oldu o.', 'Ses kapandı. Su da giremez artık.'] },
    /* fazla sıktı, tapa çatladı */
    'h-catlak': { bek: 3, kademe: [
      ['Çıt! Tapa çatladı. Yenisini alsın, usul sıksın.', 'Plastik o, demir değil. Çatladı. Bi tane daha var mı?'],
      ['Yine çıt! O tapalar da bitecek bu gidişle!', 'Sık dedik, boğ demedik! Yenisini alsın.'],
      ['Tüh! Fareye bak, sandal gibi yardı tapayı!'],
      ['Yarsın. Yarığından bakar artık.'] ], duzel: ['Çıt yok. Eli ayarını buldu.'] },
    /* elini hiç yaklaştırmıyor */
    'h-uzak-el': { bek: 9, kim: '', kademe: [
      ['Elimi yaklaştırayım. Bakalım görecek mi beni.', 'Uzaktan olmaz. Gözün önüne gireyim.'],
      ['Isırmaz bu. Yaklaş.', 'Azıcık daha yakın. Sesi değişene kadar.'],
      ['Kendi yaptığından korkan ilk usta benim.'] ] },

    // ---- denerken ----
    /* çuval konteynerin dışına düştü */
    'h-iska': { bek: 5, kademe: [
      ['Pat dedi, tok ses değil. Yere düştü o.', 'Dışarı attın. Karanlıkta daha yakından at.'],
      ['Yine yere! Ağzı bu kadar açık, nasıl kaçıyor?', 'Yanına git de at! Uzaktan artistlik olmaz!'],
      ['Allah Allah! Çöpçüye bak, çöpü yere atıyor!'],
      ['Yere at. Sabah yine biz toplarız.'] ], duzel: ['Tok ses. İçine girdi bu sefer.'] },
    /* kapağı bıraktı, çarptı */
    'h-gumle': { bek: 6, kademe: [
      ['O gümbürtü fare olamaz. Kapağı elinle indir.', 'Şşt! Topraklık’ta uyuyan var.'],
      ['Yine çarptı! Bütün mahalle fareyi duydu!', 'Elinle indir dedim! Davul mu o?'],
      ['Aman! Gece gece bayram topu!'],
      ['Çarp. Ben de uyanayım iyice.'] ], duzel: ['Sessiz indi. Hah, fare dediğin böyle olur.'] },

    // ---- her yerde ----
    bos: { bek: 22, ofke: 0.06, kademe: [
      ['Fare sustu. Uyudu mu?', 'Ses gelmiyor. Üşüdüysen git evine Acemi.'],
      ['Hâlâ ses yok. Durmak adamı dondurur, kıpırda.', 'Fare grevde herhalde.'],
      ['Ben burda sessizliği dinliyom. Çayım da bitti.'] ] },
    uzak: { bek: 26, ofke: 0.06, kademe: [
      ['Ayak sesin uzaklaştı. Eve mi gidiyon?', 'Hurdalık öbür yanda kaldı Acemi.'],
      ['Hâlâ yürüyor. Fare göç mü ediyor?'],
      ['Nereye gidiyon sen? Işığını söndür bari.'] ] },

    // ---- an: hata değil ----
    'h-mandal': { bek: 0, kademe: [[[[C, 'Telsizinin mandalı takılmış Acemi. Her ses geliyor.'], [A, 'Kapatayım mı usta?'], [C, '…Kalsın. Gece uzun.']]]] },
    'h-kamyon': { bek: 0, kademe: [[[[A, 'Usta, bu kamyon kimindi?'], [C, 'Benim ilk kamyonum. Boncuk derdik.'], [C, 'Geri giderken seslenirdi bana. Kaç yıldır susar.']]]] },
    'h-ilk': { bek: 0, kademe: [[[['', 'Kamyonun arka gözü. Yirmi yıl bizim için bakmış.']]]] },
    'h-iki': { bek: 0, kademe: [[[[C, 'Fare kaç göz yiyecek?'], [A, 'Yedi.'], [C, '…Aç hayvanmış.']]]] },
    'h-uc': { bek: 0, kademe: [[[['', 'Üç oldu. Önce birini çalıştırayım, gerisi kolay.']]]] },
    'h-tabela': { bek: 0, kademe: [[[['', 'Topraklık Caddesi. Tabelası burda, caddesi iki sokak ötede.'], ['', 'Demek yerini soran olmamış.']]]] },
    'h-goz': { bek: 0, kademe: [[[['', 'Güneşin gözü. Gündüz yer, gece çalışır.']]]] },
    'h-pil': { bek: 0, kademe: [[[['', 'Telefon öleli yıllar olmuş, pili duruyor.']]]] },
    'h-tapa': { bek: 0, kademe: [[[['', 'Boru tapası. Yağmur girmez. Bakan da çöp sanır.']]]] },
    'h-tamam': { bek: 0, kademe: [[[['', 'Göz, pil, kapak. Bir de masa lazım.']]]] },
    'h-uyandi': { bek: 0, kademe: [[[['', 'Işığı yandı. Uyandı bu.']]]] },
    'h-seyrek': { bek: 0, kademe: [[[['', 'Seyrek ötüyor. Önü boş, ondan.']]]] },
    'h-sik': { bek: 0, kademe: [[[['', 'Elim yaklaştı, sıklaştı. Gördü beni.']]]] },
    'h-boncuk': { bek: 0, kademe: [[[[C, '…Bu Boncuk’un sesi.'], [A, 'Fare usta.'], [C, 'Ha. Fare. …İyi ötüyor.']]]] },
    'h-saat': { bek: 0, kademe: [[[['', 'Kimse dokunmadı. Kendi öttü.'], ['', 'Saat başı bir kere. “Ben burdayım” diyor.']]]] },
    'h-kon-bos': { bek: 0, kademe: [[[['', 'Boş konteyner. Seyrek. Şimdi çuval atayım.']]]] },
    'h-kon-dolu': { bek: 0, kademe: [[[['', 'Doldukça sıklaştı. Duvarı gören, çöpü de görür.'], ['', 'Kapağını açmadan bildim Müdür Bey.']]]] },
    'h-nokta': { bek: 0, kademe: [[[['', 'Defterde ilk nokta. Geriye yedi tane kaldı.']]]] }
  },
  sohbet: [
    [[C, 'Hava ayaza kesti. Eldivenin var mı?'], [A, 'Var usta.'], [C, 'Fareye de ver bi tane.']],
    [[A, 'Usta, en çok neresi buz tutar?'], [C, 'Karaman Caddesi. Köprünün rampası.'], [A, 'Kim haber verir?'], [C, 'Düşen.']],
    [[C, 'Sedirler’de arabaşı var bu akşam. Gelecek misin?'], [A, 'İşim var usta.'], [C, 'Fareyle mi?'], [A, 'Fareyle.']],
    [[N, 'Usta, kanalda bir gıcırtı var.'], [C, 'Fare Nermin.'], [N, '…Fareye söyle, eve geç kalmasın.']],
    [[A, 'Hurdalığa niye kimse girmez usta?'], [C, 'Girerler. Kendi eskisini görünce çıkarlar.']],
    [[C, 'Mengene’de bi tamirci vardı, Körüklü Emin.'], [C, '“Her alet bi söz söyler” derdi. Dinleyen yok, derdi.']],
    [[C, 'Zehra Teyze bu akşam da aramadı.'], [A, 'Alışırsın usta.'], [C, 'Alışamadım. Telefona bakıp duruyom.']]
  ]
};
