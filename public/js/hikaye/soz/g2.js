// 2. görev, "Aynı çukur": Cemal Usta kamyonetin direksiyonunda, telsizden ve camdan seslenir; Zehra Teyze kapının önündedir. Ağız: tasarim/agiz.md. İpler: yama, "onun ekibi ayrı", bip, liste, Müdür, defter tutan öbür kişi (entrika.md). Yer: Anafartalar Sokak'ın başı, Köprübaşı Caddesi'nin arkası (karatay.md).
const C = 'Cemal Usta', Z = 'Zehra Teyze', N = 'Nermin', A = 'Acemi';
export default {
  kim: C,
  olay: {
    // ---- dubalar ----
    /* çukurun dibine koyuyor */
    'duba-yakin': { bek: 2.5, kademe: [
      ['Çukurun dibine koyma. Bize çalışacak yer kalsın.', 'Azıcık geri. Süpürgeyi nerden sokacaksın oraya?'],
      ['İki adım geri dedim, iki! Saymayı biliyon mu?', 'Çukuru dubayla mı dolduracaksın Acemi?'],
      ['Vay vay vay! Koy içine de üstüne asfalt dökelim bari!', 'Duba çukura düşerse, onu da ben mi çıkaracağım?!'],
      ['Koy. Nereye istersen koy. Ben karışmıyom.'] ], duzel: ['Hah. Orası iyi.', 'Ölçüsü bu işte. Aklında tut.'] },
    /* çukurdan uzağa koyuyor */
    'duba-uzak': { bek: 2.5, kademe: [
      ['Çukur nerde, duba nerde? Yanaş azıcık.', 'Orayı yamayan yok. Bu yana gel.'],
      ['Meram’a mı dizeceksin onları? Çukurun başına gel!', 'Duba çukuru beklesin diye var, seni değil!'],
      ['Allah Allah! Öbür mahallenin çukurunu koruyor bu!', 'Yeter! Üç adım. Çukura üç adım!'],
      ['Valla çukur bile sana güler şimdi.'] ], duzel: ['Şimdi oldu. Gören çukuru görür.', 'Tamam, orda dursun.'] },
    /* iki duba yan yana */
    'duba-sik': { bek: 2.5, kademe: [
      ['İkisi yan yana durmaz. Sohbet mi edecekler?', 'Orda duba var zaten. Başka yana git.'],
      ['Aynı yere iki duba! Öbür yan açık, görmüyor musun?', 'Dört duba, dört yan. Hesabı bu, zor değil!'],
      ['Yanına yanına dizer! Çukur ordan mı kaçacak?!', 'Tüh! Bi yan sur gibi, bi yan bomboş!'] ], duzel: ['Hah, aralık bıraktın. Güzel.', 'Dört yanı tutuyor artık.'] },
    /* karşı şeridi de kapattı */
    'duba-yol': { bek: 2.5, kademe: [
      ['Yolu hepten kapattın. Millet nerden geçecek?', 'Öbür yanı açık bırak. Ekmek arabası geçer ordan.'],
      ['Yarım yol bizim, yarım yol milletin! Geri al!', 'Mahalleyi mi kesiyon Acemi? Çukuru kes, yolu değil!'],
      ['Kimse geçemiyor burdan! Aç şu yolu!', 'Bi korna çalsınlar, seni göstereceğim valla!'] ], duzel: ['Yol açık, çukur kapalı. İş budur.'] },
    /* defteri görünce: ipucu 'zehra-defter' bu sözle yazılır (gorev/g2.js) */
    'zehra-defter': { bek: 0, kim: Z, kademe: [[[[Z, 'O elindeki defter mi kuzum?'], [A, 'Neresi çöküyor, onu yazıyorum teyze.'], [Z, 'Senin gibi biri daha vardı. O da defter tutardı.'], [A, 'Kimdi?'], [Z, '…Çayım taştı kuzum. Hadi kolay gelsin.']]]] },
    'duba-tamam': { bek: 0, kademe: [['Dört duba, dört köşe. Hadi süpürgeye.', 'Gören yavaşlar artık. Al süpürgeyi eline.']] },
    // ---- süpürme ----
    /* süpürgeyi yere koydu, kıpırdatmıyor */
    'supur-dur': { bek: 9, ofke: 0.12, kademe: [
      ['Süpürgeyi dik tutmakla kum gitmez. Oynat.', 'Yere bastın kaldın. Ayağını değil, kolunu oynat.'],
      ['Süpürge mi tutuyon, bayrak mı? Salla şunu!', 'Kendi kendine süpürmez o! Elektrikli değil!'],
      ['Aman! Kum kurudu, ben kurudum, sen hâlâ duruyon!'] ], duzel: ['Bak gidiyor işte. Zor muymuş?'] },
    /* kum olmayan yeri süpürüyor */
    'supur-bos': { bek: 9, ofke: 0.12, kademe: [
      ['Orası temiz. Kum çukurun içinde, içinde.', 'Yolu niye süpürüyon? Onu dün süpürdüler.'],
      ['Boşuna sallıyon! Çukura sok şu süpürgeyi!', 'Temiz yerin tozunu alıyor! Çukur burda!'],
      ['Mahalleyi süpüreceksen maaşını da onlar versin!'] ], duzel: ['Hah. Kumun olduğu yer orası.'] },
    /* kumu çukura geri itiyor */
    'supur-geri': { bek: 8, kademe: [
      ['İçeri itiyon! Dışarı süpüreceksin, dışarı.', 'Çıkardığını geri koyuyon. Çevir süpürgeyi.'],
      ['Bi avuç çıkarıyor, iki avuç sokuyor! Hesap bu mu?', 'Misafir mi bu kum, buyur ediyon içeri?!'],
      ['Allah Allah! Çukur süpürdükçe doluyor!', 'Böyle süpürürsen asfalta lüzum kalmaz!'] ], duzel: ['Dışarı… dışarı… Öğrendin bak.'] },
    'supur-bitti': { bek: 0, kademe: [['Dibi göründü. Bak kaç katmış.', 'Pırıl pırıl oldu. Amma kum varmış ha.']] },
    // ---- asfalt ----
    /* küreği çukurun dışına savuruyor */
    'asfalt-dis': { bek: 3, kademe: [
      ['Yola mı atacaksın onu? Çukur bu yanda.', 'Dur, savurma! Çukurun ağzına gel.'],
      ['Onu yola dökersen ben değil, sen kazırsın!', 'Çukura demedim mi? Gözünle nişan al.'],
      ['Atma! Yüz elli derece o, atma ordan!', 'Vay vay vay! Mahalleye asfalt dağıtacak bu!'] ], duzel: ['Tam ağzına düştü. Şöyle işte.'] },
    /* hepsini aynı yere yığıyor */
    'asfalt-tepe': { bek: 6, kademe: [
      ['Hep aynı yere atıyon. Köşeler boş kaldı.', 'Ortası dağ, kıyısı dere oldu. Yay azıcık.'],
      ['Takkeli Dağ mı yapıyon oraya? Dağıt şunu!', 'Tırmığa acı! Hepsini o mu çekecek?!'],
      ['Aman! Çıkıp tepesinden Konya’yı seyredelim bari!'] ], duzel: ['Hah, köşeye de ver. O da çukur.'] },
    /* dolu kürekle dolaşıyor */
    'asfalt-bekle': { bek: 10, kademe: [
      ['Kürekte soğuyor o. Gezdirme, at.', 'Ne bekliyon? Ekmek değil o, bayatlamadan dök.'],
      ['Asfaltı hava almaya mı çıkardın? At şunu!', 'Kürekte donarsa küreği de gömeceksin oraya!'],
      ['Ziyan oldu gitti! Atacak mısın, besleyecek misin?!'] ], duzel: ['Sıcak sıcak gitti. İyi.'] },
    /* az koyup küreği bırakmak istiyor */
    'asfalt-az': { bek: 2.5, kademe: [
      ['Az o. Silindir geçince çöker, dönüp geliriz.', 'Doldurmadın daha. Karnı aç çukurun.'],
      ['Az dedim! Geçen kış da böyle bıraktılar işte!', 'Çukurun yarısını Zehra Teyze mi dolduracak?'],
      ['Yarım iş yapacaksan yarım maaş alırsın, haberin olsun!'] ], duzel: ['Doydu artık. Bırak küreği.'] },
    /* fazla koydu */
    'asfalt-cok': { bek: 5, kademe: [
      ['Yeter, yeter! Tümsek mi yapıyon oraya?', 'Taştı Acemi. Fazlası da eksiği kadar kötü.'],
      ['Dur artık! Çukuru doldur dedim, dağ dik demedim!', 'Hem çok koyuyor hem “niye kabarık” diyor!'],
      ['Bi kürek daha atarsan rakım değişecek!'] ], duzel: ['Hah, orda dur. Fazla mal göz çıkarır bazen.'] },
    /* sıcak asfalta bastı */
    bas: { bek: 6, kademe: [
      ['Basma üstüne! Botun erir, elinde kalır.', 'Çek ayağını! Yüz elli derece o.'],
      ['Yine bastı! Ayağının nakışını mı bırakıyon oraya?', 'Çiğne çiğne! Hamur mu bu Acemi?!'],
      ['Allah Allah! Yamadan çok ayak izi var!', 'Yandı mı tabanın? Yanar. Dedim sana.'],
      ['Bas. Otuz yıl sonra “burdan Acemi geçmiş” derler.'] ] },
    'asfalt-ilk': { bek: 0, kademe: [[[['', 'Dumanı tütüyor. Ekmek gibi.'], [C, 'Ama yeme.']]]] },
    'asfalt-uc': { bek: 0, kademe: [['Bi tane daha. Az koyarsan çöker.', 'Üç oldu. Dördüncüyü esirgeme.']] },
    'asfalt-yeter': { bek: 0, kademe: [['Yeter bu. Küreği yerine as, tırmığı al.', 'Tamamdır. Fazlasına elin gitmesin.']] },
    // ---- tırmık ----
    'tirmik-dur': { bek: 9, ofke: 0.12, kademe: [
      ['Tırmığı yaslayıp durma. Çek ki yayılsın.', 'Dişleri batırdın, dişini de sık, çek.'],
      ['Sen duruyon, asfalt soğuyor! Çek dedim!', 'Tırmığa mı dayandın, emekliliğe mi?'],
      ['Donacak donacak! Elini oynat artık!'] ], duzel: ['Çek çek. Eli alıştı bunun.'] },
    /* çukurun dışını tarıyor */
    'tirmik-bos': { bek: 9, ofke: 0.12, kademe: [
      ['Orda asfalt yok. Yolu mu tarıyon?', 'Boşa çekme. Yığın öbür yanda.'],
      ['Yolun saçı mı var, neyini tarıyon?!', 'Hemen ayağının dibinde dağ gibi duruyor, bak!'],
      ['Tüh! Dişleri ezdin gitti, taş tarıyor bu!'] ], duzel: ['Orası. Ordan çek.'] },
    /* düzlediğini bozdu */
    'tirmik-boz': { bek: 9, kademe: [
      ['Düzelmişti orası. Dokunma artık, öbür yanı çek.', 'Çok kurcalama. Yemeğin de tuzu kaçar öyle.'],
      ['Düzlüyon bozuyon, düzlüyon bozuyon! Bi karar ver!', 'Elin durmuyor Acemi. Olanı elleme!'],
      ['Berbat ettin! Gelin sofrası gibiydi demin!'] ], duzel: ['Toparladın. Aferin.'] },
    /* dumanı kesiliyor */
    soguyor: { bek: 12, kademe: [
      ['Dumanı kesildi. Elini çabuk tut.', 'Soğuyor Acemi. Güzelliği bırak, hızına bak.'],
      ['Buz kesti, buz! Hadi gari hadi!', 'Buna mastar değil, battaniye lazım. Hadi!'],
      ['Taş oldu elinde, taş!'] ] },
    /* düzleme uzadı */
    'tirmik-uzun': { bek: 18, ofke: 0.12, kademe: [
      ['Yeter artık. Nakış değil bu, yol.', 'Güzel oldu, olduğu kadar. Kalanını silindir ezer.'],
      ['Kış geldi Acemi! Bitir şunu!', 'Halı mı dokuyon? Bırak tırmığı!'],
      ['Sen nakışa devam et, ben emekli olayım.'] ], duzel: ['Bitirdi. Şükür görene.'] },
    'tirmik-bitti': { bek: 0, kademe: [['Bi parmak yüksek. Tam kararı.', 'Güzel yaydın. Silindire biner misin?']] },
    // ---- silindir ----
    /* duba devirdi */
    'duba-devir': { bek: 4, kademe: [
      ['Duba o, bovling değil. Devirme.', 'Dubanın üstüne gittin. Önüne bak.'],
      ['Yine devirdi! Kendi dizdiğini kendi yıkar!', 'Onlar seni koruyor, sen onları eziyon!'],
      ['Aman aman! Bi tane ayakta duba kalmayacak!', 'Çukurdan çok duba yamalayacağız valla!'],
      ['Hepsini yatır. Uykuları gelmiştir.'] ], duzel: ['Dubalar ayakta. Bu da bi şeydir.'] },
    /* silindiri kaldırıma çıkardı */
    kaldirim: { bek: 6, kademe: [
      ['Kaldırıma çıkma! Parkeyi ezer o.', 'Orası yaya yolu. Direksiyonu kır, in.'],
      [[[Z, 'Kuzum, eşiğimi düzleyecek misin bi de?'], [C, 'İn ordan Acemi, in!']], 'Kaldırımın taşını ben döşedim! İn üstünden!'],
      ['Zehra Teyze’nin kapısını mı yamayacaksın?! Geri al!', 'Bir buçuk ton o! Kaldırım dayanmaz buna!'],
      ['Gir içeri de çay iç bari, o kadar yanaştın.'] ], duzel: ['İndi. Kaldırım da rahatladı.'] },
    /* yamadan uzaklaştı */
    'silindir-gez': { bek: 10, ofke: 0.14, kademe: [
      ['Nereye gidiyon onunla? Yama burda.', 'Silindirle gezmeye çıkılmaz. Dön.'],
      ['Saatte üç gidiyor o, eve akşama varırsın! Dön geri!', 'Çukur soğuyor, bu tur atıyor!'],
      ['Aloo! Silindiri kaçırıyorlar!', 'Git git. Bu hızla Ereğli’ye bayramda varırsın.'] ], duzel: ['Döndü kaçak. Hadi bas.'] },
    /* titreşimsiz geçiyor */
    'silindir-titret': { bek: 11, ofke: 0.1, kademe: [
      ['Titretmeden geçersen yalnız ütüler. Düğmeye bas.', 'Basılı tut düğmeyi. Titresin ki otursun.'],
      ['Gidip geliyon ama titretmiyon! Sıkışmaz öyle!', 'Üstünü okşuyon Acemi. Ezeceksin, ezeceksin!'],
      ['Çocuk mu avutuyon? Titret artık şunu!'] ], duzel: ['Zangır zangır. Otururken ses verir işte.'] },
    /* çukurun dışında titretiyor */
    'titret-yol': { bek: 12, ofke: 0.12, kim: Z, kademe: [
      ['Camlarım zangırdıyor kuzum. Çukur öte yanda.', [[Z, 'Yavrum, vitrinde fincan kalmadı ha.'], [C, 'Titretmeyi yamaya sakla Acemi.']]],
      ['Avizem sallandı kuzum, zelzele sandım.', [[C, 'Sağlam yolu niye dövüyon?!'], [Z, 'Dövme kuzum, yazık.']]],
      ['İçerde bi çerçeve düştü. Hiç bi şey demiyom.'] ], duzel: ['Hah kuzum. Çukurla uğraş sen.'] },
    /* kamyonete ya da duvara dayandı */
    'silindir-carp': { bek: 5, kademe: [
      ['Dayandın bi yere. Geri al, zorlama.', 'Tak dedi. O yama sesi değildi.'],
      ['Yıkacaksın orayı! Geri vites diye bi şey var!', 'Gözün yolda olsun, elinde değil!'],
      ['Allah Allah! Yol yapacağız diye mahalleyi yıkıyor!'] ], duzel: ['Sıyırdı geçti. İyi.'] },
    /* soğudu, sıkışmaz */
    soguk: { bek: 0, kademe: [['Soğudu artık, sıkışmaz. Kabarığı kalacak.', 'Geç kaldık Acemi. Olduğu kadar.']] },
    'silindir-yari': { bek: 0, kademe: [['Oturuyor. Bi git gel daha.', 'Ezildi ezildi. Kenarını da unutma.']] },
    'silindir-tamam': { bek: 0, kademe: [['Yeter bu. Çekil yamadan, in.', 'Oldu. Fazlası taşı ezer.']] },
    // ---- mastar ----
    'puan-iyi': { bek: 0, kademe: [['Eline sağlık. Yolun kendisi bile böyle değil.', 'Olmuş. Şımarma.']] },
    'puan-orta': { bek: 0, kademe: [['Olur. Kış görsün, konuşuruz.', 'İdare eder. Ben neler gördüm.']] },
    'puan-kotu': { bek: 0, kademe: [['Doldur gitsin dediler, doldu. Gitsin.', 'Tekerin haberi olacak bundan. Neyse, tutar.']] },
    // ---- fotoğraf ----
    kadraj: { kim: '', bek: 3, ofke: 0, kademe: [
      ['Üçü de sığmadı. Azıcık geri.', 'Birinin kıyısı kesildi. Üçü de görünmeli.'],
      ['Yine olmadı. Çukur yürümez, ben yürüyeceğim.', 'Yarım yama. Kimse inanmaz buna.'],
      ['Bravo. Ayakkabımı çektim.', 'Geri, geri… duvara kadar yolum var.'] ], duzel: ['Hah. Üçü bir arada.'] },
    // ---- mazgal ----
    /* ızgarayı yarıda bıraktı */
    izgara: { bek: 5, kim: Z, kademe: [
      ['Elini ezme kuzum! Ağırdır o.', 'Yavrum bırakma, yarı yolda düşer o.'],
      [[[C, 'Ne kurcalıyon orda? Tak tak ses geliyor.'], [A, 'Mazgal, usta.'], [C, 'Bırakmadan kaldır bari!']], 'Rahmetli de öyle bırakmıştı, ayağına düşmüştü.'],
      [[[C, 'Levyeyi sonuna kadar bas! Yarım basma!']], 'Kuzum hiç ellemesen daha iyiydi.'] ], duzel: ['Açıldı! Yirmi yıldır açılmamıştı o.'] },
    'camur-1': { bek: 0, kademe: [[[['', 'Yaprak, poşet, üç kışın çamuru.'], [Z, 'Aa! Benim mandallar da ordaymış.']]]] },
    'camur-2': { bek: 0, kademe: [[[['', 'Bir ayakkabı teki. Öbürü kimin acaba?'], [Z, 'Karşı komşunun o. Yedi yıldır arıyor.']]]] },
    'camur-3': { bek: 0, kademe: [[[['', 'Gitti. Bir yudumda içti suyu.'], [Z, 'Duydun mu? Kuyu gibi yuttu!']]]] },
    // ---- kova ----
    /* koşarken suyu yola döküyor */
    'kova-sal': { bek: 5, kim: Z, kademe: [
      ['Koşma kuzum, kovanın yarısı yola gidiyor.', 'Yavaş yavrum. Çeşme uzak ha.'],
      ['Botunu suladın, mazgalı değil. Yavaş.', [[C, 'Suyu yola mı dökeceksin Acemi? Daha kurumadı!']]],
      ['Bak iki kova daha doldururum, üçüncüyü sen.'] ], duzel: ['Hah şöyle. Dolu kova yavaş yürür.'] },
    /* dökerken bıraktı */
    'kova-yarim': { bek: 4, kim: Z, kademe: [
      ['Hepsini dök kuzum. Azıcıktan anlaşılmaz.', 'Çekinme, dök. Parası bende.'],
      ['Damla damla olmaz yavrum. Yağmur öyle yağmaz.', [[A, 'Taşar diye korktum.'], [Z, 'Taşarsa taşsın. Zaten hep taştı.']]],
      ['Ver ben dökeyim kuzum. Sen tut, ben iteyim.'] ], duzel: ['Dök dök dök… Şükür!'] },
    'kova-gitti': { bek: 0, kademe: [[[[Z, 'Nereye gitti o kadar su?'], [A, 'Gitmesi gereken yere.'], [C, 'Mazgal bizim iş değil Acemi. Onun ekibi ayrı.']]]] },
    // ---- her yerde ----
    bos: { bek: 22, ofke: 0.08, kademe: [
      ['Ne dikiliyon orda Acemi? Çukur kendi dolmuyor.', 'Uyudun mu len? Asfalt soğuyor.', 'Sigortaya mı saydın bu dakikaları?'],
      ['Sana dedim, gördün mü hâlâ dikiliyor!', 'Zehra Teyze pencereden sana bakıyor. Rezil etme bizi.'],
      ['Duba da duruyor, sen de duruyon. Hanginiz Acemi?', 'Bak söylenirim şimdi. Kıpırda!'],
      ['…İyi. Dur orda. Yağmur yağınca yüzersin.'] ], duzel: ['Hah. Canlandı.'] },
    uzak: { bek: 24, ofke: 0.12, kademe: [
      ['Nereye gidiyon Acemi? Çukur bu yanda.', 'Köprübaşı’na mı çıktın? Orda da çukur var, sırası değil.'],
      ['Ben çukur diyom, o çeşmeye gidiyor!', 'Mahalleyi mi geziyon? Dön hele, asfalt bekliyor.'],
      ['Koş gel buraya! Bi daha demeyeceğim!', 'Tüh! Gitti yine. Acemi! ACEMİ!'],
      ['Git git. Dönerken ekmek al bari.'] ], duzel: ['Buldun yolu. Aferin.'] }
  },
  sohbet: [
    [[Z, 'Çay koyayım mı kuzum?'], [C, 'İş var teyze.'], [Z, 'İş geçen kış da vardı. Çukur da.']],
    [[C, 'Bu çukura üç kere geldim ben. Üçünde de “geçici” dediler.'], [A, 'Geçen ne usta?'], [C, 'Biz.']],
    [[N, 'Üç Yedi, yarın yağmur var. Akşama kadar bitirin.'], [C, 'Bulut da listede mi Nermin?'], [N, 'Bulutu ben yazmıyorum usta.']],
    [[Z, 'Belediyeye her ay telefon açarım. Adımı ezberlediler.'], [N, 'Duyuyorum teyze. Zehra Hanım, Anafartalar Sokak, çukur.']],
    [[C, 'Obruk tarafı karardı, gördün mü?'], [A, 'Yağar mı usta?'], [C, 'Ovadan gelen yağar. Boşa kararmaz orası.']],
    [[Z, 'Sizin kamyonet Araplar’a gidiyor, buraya gelmiyor kuzum.'], [C, 'Araplar’ın da çukuru var teyze.'], [Z, 'Onlarınki benimki kadar büyümedi.']],
    [[C, 'Asfaltın kokusu üstünden iki gün çıkmaz.'], [A, 'Ben sevdim.'], [C, 'Bi hafta sonra konuşalım.']],
    [[Z, 'Benim sardunya da bu kapıda çürüdü, sudan.'], [C, 'Çiçek sudan çürür mü teyze?'], [Z, 'Yol çürüyor ya kuzum.']],
    [[A, 'Usta, bu su nereye gidiyor ki?'], [C, 'Mazgala gider. Gitmesi lazım.'], [A, 'Gitmiyor.'], [C, 'Onun ekibi ayrı.']]
  ]
};
