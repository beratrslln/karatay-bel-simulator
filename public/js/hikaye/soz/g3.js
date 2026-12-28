// 3. görev, "Çay molası": Cemal Usta istifin başında, Tuncay gölgede, Müdür Saffet sonradan gelir. Ağız: tasarim/agiz.md. İpler: Zehra Teyze'nin aramaması, bip, defter, Müdür'ün susması, haritaya sığmayan mahalleler. Yer: Piri Esat ile Topraklık caddelerinin arasındaki boş arsa (karatay.md).
const C = 'Cemal Usta', T = 'Tuncay', N = 'Nermin', M = 'Müdür Saffet', A = 'Acemi';
export default {
  kim: C,
  olay: {
    // ---- yükleme ----
    /* sağ yana yığdı, araba o yana çöktü */
    'yan-sag': { bek: 9, kademe: [
      ['Sağa yattı araba. Sol yana da koy.', 'Bak makasa, sağı yere değecek. Öbür yandan yükle.'],
      ['Hep aynı yana koyuyon! Solu öksüz mü bunun?', 'Rampada sağa bi eğilir, hepsini dökersin! Sola koy!'],
      ['Yan yattı, uyuyacak şimdi! Dolaş şu arabayı!', 'Vay vay vay! Araba değil terazi, terazi! Dengele!'],
      ['Koy koy. Devrilince ters yanından düzelir.'] ], duzel: ['Doğruldu. Gördün mü, araba teşekkür etti.'] },
    /* sol yana yığdı */
    'yan-sol': { bek: 9, kademe: [
      ['Sola çöktü. Sağ yana da koyuver.', 'Araba sana yaslandı Acemi. Öbür yana geç.'],
      ['Kolayına geleni koyuyon! Dolaş da sağa koy!', 'Bu yan karın, o yan sırt! Dengele şunu!'],
      ['Yeter sola! Şoför yanı yere oturacak!', 'Allah Allah! Tek teker üstünde mi gideceksin?!'],
      ['İyi. Sen de öbür yana otur, denge olur.'] ], duzel: ['Hah, omuzları düzeldi.'] },
    /* arkaya yığdı, burnu kalktı */
    arka: { bek: 9, kademe: [
      ['Arkası çöktü. Öne doğru koy azıcık.', 'Burnu kalktı, yolu göremeceksin. Öne yükle.'],
      ['Arkaya yığma dedim! Rampada kapaktan akar gider!', 'Şaha mı kaldıracaksın arabayı? Öne koy!'],
      ['Aman! Farlar gökyüzünü gösteriyor!', 'Bi taş daha koy, ön teker elini sallayacak!'] ], duzel: ['Burnu indi. Böyle gider bu.'] },
    /* yüklerken yere düşürdü */
    'dus-yukle': { bek: 6, kademe: [
      ['Düşürdün. Ayağına gelmedi ya?', 'Yerde kalmasın o, topla.'],
      ['Sen koyuyon, taş iniyor! Kenara koyma!', 'Kapağın mandalı kırık dedim. Ortaya koy, ortaya!'],
      ['Biri düştü, biri düşecek… Say bakayım kaçı kaldı!', 'Kasa mı dolduruyon, yol mu döşüyon?!'] ], duzel: ['Topladı. Aferin, yerde bırakmadı.'] },
    /* üç taşla yola çıktı */
    'az-kucak': { bek: 14, ofke: 0.1, kademe: [
      ['Üç taşla mı gidiyon? Kolun boş kalmasın.', 'Kucağın sekiz alır. Dolu git, dolu.'],
      ['Böyle taşırsan bayrama biter bu iş!', 'Taşı tek tek mi tanıştıracaksın arabayla?'],
      [[[C, 'Yarısını da cebine koy bari!'], [T, 'Gezdiriyor usta, hava alsın taşlar.']]] ], duzel: ['Hah. Dolu kucak, boş yol yok.'] },
    /* dolu kucakla dikiliyor */
    'bekle-kucak': { bek: 12, ofke: 0.12, kademe: [
      ['Kucağında tartma onu. Koy da rahatla.', 'Otuz kilo var elinde. Dikilme öyle.'],
      ['Kolun uzayacak Acemi! Kasa şurda!', 'Taşı avutma, uyumaz o! Koy!'],
      ['Belin gidecek, ben de sana bakacağım ha! Bırak şunu!'] ], duzel: ['Koydu da rahatladı. Beli de, ben de.'] },
    /* dolu kucakla koşuyor */
    'kos-kucak': { bek: 12, ofke: 0.1, kademe: [
      ['Koşma. Taş o, haber değil.', 'Yavaş. Ayağın takılırsa taş seni taşır.'],
      ['Yarış mı var? Tuncay, sen de bak şuna!', 'Diz diye bi şey var Acemi, lazım olur!'],
      ['Koş koş. Kırkında baston, ellisinde sandalye.'] ] },
    /* koyduğunu geri alıyor */
    'geri-al': { bek: 16, ofke: 0.06, kademe: [
      ['Geri al, düzelt. Ayıp değil. Ben de öyle öğrendim.', 'Yanlışı yolda değil burda düzelt. Doğru.'],
      ['Yükle boşalt, yükle boşalt. Karar ver artık.', 'Taşların başı döndü Acemi.'],
      [[[T, 'Usta bu taşlar aynı taş mı?'], [C, 'Aynı. Biz de aynıyız, üç saat oldu.']]] ] },
    makas: { bek: 0, kademe: [['Makasa bak Acemi. Araba nereye çöktüğünü söyler.', 'Arabayı dinle. Ağırlık nerdeyse orası gıcırdar.']] },
    'yuk-iyi': { bek: 0, kademe: [['Dört köşe durur. Kim öğretti sana bunu?', 'Yükü oturmuş. Rampadan korkma artık.']] },
    'yuk-orta': { bek: 0, kademe: [['Olur bu. Rampada nefesini tut yalnız.', 'Gittiği yere kadar gider. Yavaş sür.']] },
    'yuk-egri': { bek: 0, kademe: [['Yamuk bu, yamuk! Neyse. Yolda anlatır o sana.', 'Böyle mi gideceksin? İyi. Süpürge kimde?']] },
    // ---- rampa ----
    /* rampaya hızlı girdi */
    hizli: { bek: 8, kademe: [
      ['Yavaş! Rampanın altı boru, üstü kabarık.', 'Gazdan çek ayağını. Arkanda taş var.'],
      ['Uçacak mısın? Altında kanat yok onun!', 'Yavaş dedim, sen “yarış” duydun!'],
      ['Taşlar rampada, sen istifte! Bravo artık!', 'Ayağı gazdan kalkmıyor bunun! Yavaş!'],
      ['Bas. Bas da kürek seni beklesin.'] ], duzel: ['Bak yavaş yavaş da varılıyormuş.'] },
    /* taş döküyor */
    dus: { bek: 5, kademe: [
      ['Döküyon! Dur, dur, dur…', 'Taş gitti! Aynaya bak, aynaya!'],
      ['Yine düştü! Arkandan yol döşeniyor Acemi!', 'Aman! Yolu kaybetmeyelim diye mi taş bırakıyon?!'],
      ['Yeter! Boş gideceksin istife! Yavaş artık!', 'Rampayı parkeledin! Onun ekibi ayrı!'],
      ['Dökül dökül… Toprak da memnun olur.'] ], duzel: ['Hepsini topladı. Yolda taş bırakmadı.'] },
    /* düşen taş varken durdu: iner, toplar */
    topla: { bek: 0, kademe: [['Taşı yolda bırakma. İn de topla.']] },
    /* bir yere vurdu */
    carp: { bek: 5, kademe: [
      ['Vurdun! Direksiyon süs değil orda.', 'O ses tamponun sesiydi. Geri al.'],
      ['Kırk yıllık kamyonete bi çizik de sen attın!', 'Yol şurda, sen nerdesin? Topla direksiyonu!'],
      ['Allah Allah! Koca arsada gidip direği buluyor!', 'Yeter! İn de ben süreyim, sen itiver!'] ], duzel: ['Yola girdi. Hele şükür.'] },
    /* rampada durdu */
    'dur-rampa': { bek: 10, ofke: 0.1, kademe: [
      ['Rampada durma. Yük arkaya yaslanır.', 'Orda eğlenme. Yavaş yavaş in.'],
      ['Manzara mı seyrediyon? Boru dayanmaz çok!', 'Durma dedim! Durdukça çöküyor toprak!'],
      ['Çayı da oraya mı getirelim? Yürü artık!'] ], duzel: ['Hah, geçti. Boru da sağ.'] },
    // ---- geri yanaşma ----
    /* bip seyrekken durdu */
    'yanas-az': { bek: 6, ofke: 0.12, kademe: [
      ['Gel gel gel… Daha gel. Bip sıklaşsın.', 'Ordan döksen rampaya yetişmez. Geri gel.'],
      ['Korkma, gel! Arkanı ben değil, bip sayıyor!', 'Üç metre var daha! Kulağın nerde senin?'],
      ['Yeter, ben gelip iteyim bari! Geri vites bu yanda!'] ], duzel: ['Hah! Dur. Tam orda.'] },
    /* dibine kadar girdi */
    'yanas-cok': { bek: 5, kademe: [
      ['Dur dur! Dayandın artık. Azıcık öne al.', 'O bip bağırdı sana, duymadın mı?'],
      ['Cır cır öttü, sen hâlâ geldin! Öne al!', 'Rampaya geri geri tırmanacaksın! Dur!'],
      ['Allah Allah! Sensörü kör, şoförü sağır!'] ], duzel: ['Orası iyi. Dinlemeyi öğrendi.'] },
    /* geri yerine ileri gidiyor */
    'yanas-kac': { bek: 7, ofke: 0.12, kademe: [
      ['Geri geri, Acemi. Nereye kaçıyon?', 'Öbür yana gidiyon. Vitese bak.'],
      ['Geri dedim, ileri gidiyor! Ters mi anlatıyom ben?', 'Rampa arkanda arkanda!'],
      ['Git bari, duvara da bi hatıra bırak.'] ] },
    /* geri giderken bip: ölçerin ikinci tohumu */
    'bip-1': { bek: 0, kademe: [[[['', 'Bunda da varmış. Yaklaştıkça sıklaşıyor.'], [A, 'Usta, bu bip arkayı görmeden nasıl biliyor?'], [C, 'Arkası boş mu dolu mu, onu sayar. Başka marifeti yok.']]]] },
    'bip-2': { bek: 0, kademe: [[[['', 'Seyrekse boş, sıksa dolu. Görmeden biliyor.']]]] },
    // ---- boşaltma ----
    /* kolu yarıda bıraktı */
    'kol-birak': { bek: 6, kademe: [
      ['Yarıda bırakma kasayı. Taş ortada kaldı.', 'Kolu tut da çıksın. Daha akmadı.'],
      ['Ne iner ne çıkar! Karar ver, karar!', 'Yarım kasadan yarım taş akar! Bas şuna!'],
      ['Ben mi kaldırayım kasayı, elimle?!'] ], duzel: ['Aktı gitti. Sesi de güzelmiş.'] },
    'bosaldi-0': { bek: 0, kademe: [['Bi tane bile düşmedi. Benim ilk gün yarısı gitmişti.', 'Otuz iki koydun, otuz iki indi. Oldu bu iş.']] },
    'bosaldi-1': { bek: 0, kademe: [['Bi iki taş yolda kaldı. Benimki daha çoktu, kimseye deme.', 'Düşenler rampaya hayır olsun.']] },
    'bosaldi-2': { bek: 0, kademe: [['Yarısı rampada. Olsun, rampa da parke gördü.', 'Az kaldı elde. Çay içelim de toplarız.']] },
    'bosaldi-3': { bek: 0, kademe: [['Kasada taş kalmamış ki. Rampayı sen döşedin sayılır.', 'Boş kasayı nasıl kaldırdın, onu da merak ettim.']] },
    /* döktü ama hepsini topladı */
    'bosaldi-4': { bek: 0, kademe: [['Düşenleri de getirdin. Otuz iki, tamam.']] },
    // ---- çaya yürüyüş ----
    /* çayı bekletiyor */
    'cay-beklet': { bek: 9, ofke: 0.12, kademe: [
      ['Çay soğuyor Acemi. Çay beklemez.', 'Bardağın dolu, yerin boş. Gel hele.'],
      [[[C, 'Müdür geldi, sen gelmedin!'], [T, 'Taş mı sayıyor hâlâ?']], 'Demi kaçtı çayın! Boyalı su içeceksin!'],
      [[[M, 'Cemal, bu arkadaş gelecek mi, yoksa…'], [C, 'Gelecek müdürüm. Acemi! Yürü artık!']], 'Bardağını Tuncay’a vereceğim bak, son!'],
      ['İçtim ben. İkinciyi de içtim. Üçüncü seninkiydi.'] ], duzel: ['Hah geldi. Otur.'] },
    // ---- çaydan sonra masada kalanlar ----
    'kurek-al': { bek: 0, kademe: [[[[C, 'Küreğin kumun yanında kaldı.'], [C, '…Defterini de al.']]]] },
    'dolu-bardak': { bek: 0, kademe: [[[['', 'Bu dolu. Bir yudum bile içmemiş.'], ['', 'En çok da o gülüyordu.']]]] },
    'anahtar-gor': { bek: 0, kademe: [[[['', 'Künyesinde “hurdalık” yazıyor.'], ['', 'Düşmemiş bu. Konmuş.']]]] },
    // ---- duvardaki Karatay haritası ----
    harita: { bek: 0, kademe: [[[[A, 'Usta, Karatay’ın hepsi bu mu?'], [C, 'Seksen mahalle var len, sen beş konteyner sayıyon.']]]] },
    'harita-2': { bek: 0, kademe: [[[[A, 'Yavşankuyu nerde? Listede var, haritada yok.'], [C, 'Çerçeveye sığmamış. İsmil de sığmaz, Kızören de. Ova büyük.'], ['', 'Sığmayanı kenara yazmışlar. Küçücük.']]]] },
    'cay-ses': { bek: 0, kademe: [[[['', 'Kaşık sesi buradan duyuluyor. Bir de Müdür’ün sesi.']]]] },
    // ---- her yerde ----
    bos: { bek: 22, ofke: 0.08, kademe: [
      ['Ne dikiliyon orda Acemi? Taş yürümez.', 'Uyudun mu len? Müdür gelecek bugün.'],
      ['Sana dedim, gördün mü hâlâ dikiliyor!', 'Sen duruyon, taş duruyor. Bi ben mi çalışacağım?'],
      [[[T, 'Usta, heykel dikmişiz şantiyeye.'], [C, 'Gölgesi var bari. Acemi, hadi!']], 'Bak söylenirim şimdi. Kıpırda!'],
      ['…İyi. Dur orda. Çayı ben içerim.'] ], duzel: ['Canlandı. Çok şükür.'] },
    uzak: { bek: 24, ofke: 0.12, kademe: [
      ['Nereye gidiyon Acemi? Şantiye bu yanda.', 'Topraklık’a mı çıktın? Orda taş yok, dön hele.'],
      ['Arsayı satın mı alacaksın, ne geziyon?', 'Ben palet diyom, o duvara bakıyor!'],
      ['Koş gel buraya! Bi daha demeyeceğim!', 'Tüh! Gitti yine. Acemi! ACEMİ!'],
      ['Git git. Müdür sorarsa hiç gelmedi derim.'] ], duzel: ['Buldun yolu. Aferin.'] }
  },
  sohbet: [
    [[C, 'Zehra Teyze bu hafta hiç aramadı.'], [A, 'Kötü mü?'], [C, 'Yirmi yıldır ilk. Santralde bozuk sanmışlar.']],
    [[T, 'Hâlâ yazıyor musun o deftere?'], [A, 'Yazıyorum.'], [T, 'Şiir mi?'], [A, 'Çukur.']],
    [[C, 'Müdür çaya geliyormuş bugün. Kendi gelecekmiş.'], [T, 'Müdür mü? Son çayını üç kış önce içmişti.']],
    [[C, 'Bu parkeler Mengene’ye gidecek. Üçüncü kere.'], [A, 'Taş mı bozuluyor?'], [C, 'Yok. Altındaki boruyu her seferinde unutuyorlar.']],
    [[N, 'Üç Yedi, istif bitince haber verin. Listede “parke” yazıyor, tek kelime.'], [C, 'Tek kelime de otuz iki taş Nermin.']],
    [[N, 'Üç Yedi, Türbe Caddesi’nde bir bank kırılmış. Sırası gelince bakarsınız.'], [C, 'Sırası ne zaman?'], [N, 'Listede yok usta. Ben söylüyorum.']],
    [[T, 'Usta, kamyon Hayıroğlu’ndan mı geldi, bu kadar çamur?'], [C, 'Hal yolundan. Hayıroğlu’na liste uğramıyor ki.']],
    [[T, 'Usta, dizin nasıl?'], [C, 'Yağmur var dedi sabah.'], [T, 'Hava durumu?'], [C, 'Diz durumu.']],
    [[C, 'Arkadaki hurdalık var ya, benim ilk kamyon orda yatıyor.'], [A, 'Niye atmadılar?'], [C, 'İnsan ilk kamyonunu atmaz Acemi.']]
  ]
};
