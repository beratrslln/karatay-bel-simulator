// 7. görev, "Boş pazar": boş pazar yeri, tek başına. Burada kızan ses yoktur; Acemi kendine çıkışır. Sonra telefon titrer, telsiz açılır, her biri kendi ağzıyla başkaları gelir; aynı hataya artık onlar laf atar (adı -b ile biten olaylar).
// Ağız: tasarim/agiz.md. İtirafın sebebi: Cemal'in elektrikçi kardeşi (itiraf.js). İpler: kaybolan dilekçe (Müdür'e hiç varmadı; Acemi bunu bilmez, 8'de öğrenir), haritanın sahibi, Cemal'in itirafı, Şeb-i Arus.
const N = 'Nermin', C = 'Cemal Usta', A = 'Acemi', T = 'Telsiz', ZT = 'Zehra Teyze', AM = 'Ambulans';
export default {
  kim: '',
  olay: {
    // ---- yalnızken: kendi kendine ----
    israf: { bek: 14, ofke: 0.06, kademe: [
      ['Temizi yıkıyorum. Su da bana bakıyor.', 'Burası pırıl pırıl zaten. Kir şu yanda.'],
      ['Bir tanker su. Yarısını temiz taşa döktüm.', 'Taşı parlatmaya gelmedim ben. Çamur nerde?'],
      ['Bravo. Biraz daha yıkarsam altından Selçuklu çıkar.', 'Tankerin dibi görünecek, ben hâlâ burdayım.'],
      ['Dalmışım yine. Kim görecek sanki.'] ], duzel: ['Hah. Su çamuru buldu.'] },
    ters: { bek: 9, ofke: 0.08, kademe: [
      ['Çöpü mazgaldan kaçırıyorum. Öbür yana geçeyim.', 'Ters yandan vuruyorum. Mazgal arkamda.'],
      ['Kendi çöpümü kendim gezdiriyorum. Mazgal o yanda!', 'Süpürüp süpürüp başa döndüm. Arkasına geç Acemi.'],
      ['Bravo. Marula pazar yerini dolaştırdım.', 'Bu gidişle çöp Meram’a, ben Karatay’a.'],
      ['Çöp bile nereye gideceğini bilmiyor. İkimiz de.'] ], duzel: ['Şimdi mazgala gidiyor. Eğim de yardım ediyor.'] },
    tikadim: { bek: 6, ofke: 0.1, kademe: [
      ['Hepsini birden yığdım, mazgal boğuldu.', 'Kapattım mazgalı. Elle açacağım artık.'],
      ['Yine tıkadım. Lokma lokma veremedim.', 'Mazgalın ağzı dolu, ben hâlâ basıyorum.'],
      ['Mazgalla inatlaşıyorum. O kazanıyor.', 'Bravo Acemi. Bir göl yaptın, bir de ördek lazım.'],
      ['Aç, tıka, aç, tıka. Uzun gece.'] ], duzel: ['Çöpü önce elimle ayırdım, su kendi yolunu buldu.'] },
    kirlet: { bek: 12, ofke: 0.12, kademe: [
      ['Yıkadığım yere çamur gönderdim. Eline sağlık Acemi.', 'Orası bitmişti. Bitmişti…'],
      ['Kendi temizlediğimi kendim batırdım. Kimse de yok, suçu atayım.', 'Önce o yan, sonra bu yan. Sonra yine o yan.'],
      ['Bravo. Bir de alkış isterler.', 'Baştan başlamak için iyi gece. Uzun da.'],
      ['Çamur beni dinlemiyor. Kim dinliyor ki.'] ], duzel: ['Topladım yine. Kimse görmedi, ben gördüm.'] },
    hortum: { bek: 12, ofke: 0.06, kademe: [
      ['Hortum gerildi. Tanker peşimden gelmez ki.', 'Buraya kadar. Hortum bitti, yol bitmedi.'],
      ['Çekme Acemi. Çekince uzasa, herkes çekerdi.', 'Gelmiyor. O bile yalnız gitme diyor.'],
      ['Tankeri devirip mi alacaksın suyu? Dön.', 'Hortumla güreş tutuyorum. Gören yok, iyi ki.'],
      ['Dönüyorum. Tamam.'] ], duzel: ['Bollandı. Nefes aldı hortum da.'] },
    tezgah: { bek: 10, ofke: 0.05, kademe: [
      ['Tezgâhı yıkıyorum. Yer aşağıda Acemi.', 'Demire vuruyor su, bana geri geliyor.'],
      ['Sırılsıklam oldum. Tezgâhta bir leke yok ama.', 'Tenteye yağmur yağdırdım. Alkış yok.'],
      ['Bravo. Tezgâh parlıyor, yer duruyor.'],
      ['Yere bak. Yere.'] ], duzel: ['Suyu yere indirdim. Üstüm kuruyor.'] },
    dizime: { bek: 16, ofke: 0.04, kademe: [
      ['Ayağımın ucuna sıkıyorum. Çizmemi yıkadım.', 'Dibime vuruyorum. Çamur üstüme geliyor.'],
      ['Uzaktan tut da adam gibi süpürsün.', 'Çizme temiz, pantolon çamur. Denk geldi.'],
      ['Bravo. Kendimi yıkıyorum, pazar duruyor.'] ], duzel: ['Uzaktan tutunca sürüyor. Akıl geç geldi.'] },
    bos: { bek: 22, ofke: 0.05, kademe: [
      ['Durunca daha çok üşüyorum.', 'Kimse “hadi” demeyince insan duruyormuş.'],
      ['Usta olsa ne derdi? “Direk misin Acemi?”', 'Hadi. Bunu da kendime ben diyorum artık.'],
      ['Sabaha kadar dursam kim bilecek? …Ben.', 'Lamba bile benden çok çalışıyor.'],
      ['Bir taş, bir taş daha. Hadi.'] ], duzel: ['Yürüyünce ısınıyor insan.'] },
    uzak: { bek: 26, ofke: 0.05, kademe: [
      ['Pazar o yanda. Ben nereye gidiyorum?', 'Eve bu yandan gidilmez zaten.'],
      ['Gidersem “kaçtı” derler. Dönüyorum.', 'Yolu biliyorum. O yüzden dönüyorum.'],
      ['İş yarım bırakılır mı? Olmaz.', 'Bir adım daha atarsam geri dönmem. Dön.'],
      ['Harita bende. Kaybolmaya bahanem yok.'] ], duzel: ['Döndüm. Kaçmadım.'] },
    // ---- arkadaşlar gelince aynı hatalara onlar laf atar ----
    'israf-b': { kim: C, bek: 14, ofke: 0.06, kademe: [
      ['Orası temiz Acemi. Gözün mü alıştı karanlığa?', 'Taşı soydun len, yetti. Öbür yana.'],
      [[T, 'Taşı parlattı bu! Ayna mı lazım usta?'], [C, 'Su bedava değil, yürü çamura!']],
      ['Yıka yıka! Sabah üstünde saçını tararsın!', [T, 'Şoför ben. Benim camı da yıkayıver öyleyse!']],
      ['Bak hiç karışmıyom. Ama karışasım var.'] ], duzel: ['Hah. Çamuru buldu bizimki.'] },
    'ters-b': { kim: C, bek: 9, ofke: 0.08, kademe: [
      ['Ters vuruyon. Arkasına geç de sür.', [T, 'Süpürgeciyim ben: çöpün arkasından gidilir, önünden değil!']],
      ['Çöpü kovalama, güt! Mazgal o yanda!', [T, 'Allah Allah! Marulu tarlasına geri gönderiyor!']],
      ['Vay vay vay! Çoban oldu bu, marul güdüyor!', 'Mazgala diyom, MAZGALA!'],
      ['İyi. Gezdir. Hava alsın marul.'] ], duzel: ['Oldu işte. Süpürgeciler bunu bilir.'] },
    'tikadim-b': { kim: C, bek: 6, ofke: 0.1, kademe: [
      ['Boğdun mazgalı. Elini sok, aç.', [T, 'Kanaldanım ben. Mazgal lokmayla yer, tencereyle değil!']],
      ['Yine tıkadın! Azar azar ver dedik ya!', [T, 'Göl oldu orası. Balık da getireyim mi Acemi?']],
      ['Yeter artık! Mazgal değil o, çöp kuyusu sanıyor!'],
      ['Ben açmam. Sen tıkadın, sen aç.'] ], duzel: ['Açıldı. Bak nasıl yutuyor.'] },
    'kirlet-b': { kim: C, bek: 12, ofke: 0.12, kademe: [
      ['Bitirdiğin yeri batırdın Acemi. Dön, al onu.', [T, 'Bahçeciyim. Suladığın yere basmayacaksın kuzum.']],
      ['Bi yanı yapıp bi yanı yıkma! Sırayla!', [T, 'Süpürgeciyim ben: kapıya doğru yıkanır, kapıdan değil!']],
      ['Tüh! İki adım ileri, bi göl geri!'],
      ['Sen batır, biz ışık tutuyoruz. Rahat ol.'] ], duzel: ['Topladı. Hiç olmamış gibi.'] },
    'tezgah-b': { kim: C, bek: 10, ofke: 0.05, kademe: [
      ['Tezgâhı bırak, yeri yıka.', [T, 'Asfalttan ben. Tenteyi de ütüle bari!']],
      ['Yer aşağıda len! Gökten mi inecek çamur?', 'Demiri çatlatacaksın! İndir suyu!'],
      ['Yıka hepsini. Belki yenisini alırlar.'] ], duzel: ['İndirdi. Çok şükür.'] },
    islatdin: { kim: C, bek: 7, ofke: 0.12, kademe: [
      ['Beni değil yeri yıka Acemi!', [T, 'Aman! Camım açıktı benim! Sırılsıklam oldum!']],
      ['Yine mi! Kamyonun içinde ördek mi var?!', [T, 'Allah Allah! Bizi de çamur sanıyor!']],
      ['Yeter artık! Ben zaten dün yıkandım!', [T, 'Farı yıka farı, beni bırak!']],
      ['Sık sık. Sabaha kadar kururum ben.'] ], duzel: ['Yere vuruyor artık. Kuruyoruz.'] },
    'bos-b': { kim: C, bek: 22, ofke: 0.06, kademe: [
      ['Ne dikiliyon Acemi? Işığı boşuna mı tutuyoruz?', [T, 'Bekliyoruz bak. Çay soğuyor.']],
      ['Aküm bitiyor! Yıka da gidelim!', [T, 'Ustam bırak, bir nefeslensin garibim.']],
      ['Sen durunca biz de direk oluyoruz burda!'],
      ['İyi. Üç far, bi Acemi. Heykel gibi.'] ] },
    // ---- an ----
    // sıra harita-telefon.js NOKTA'nındır (1'den sayılır): ilki Nermin'dir ve kuralı söyler: kapanan ölçerlerdir, insan yazabilir. Herkesi tek tek arayan Cemal'dir; bunu son köşede Nermin söyler
    'nokta-1': { bek: 0, kademe: [[[['', 'Telefon titredi. Harita sönmüştü ama.'], ['', '“Kapanan ölçerler. Telefonlar açık. Nermin.”']]]] },
    'nokta-2': { bek: 0, kademe: [[[['', '“Aziziye, süpürge. Burası temiz.” Kim bu?'], ['', 'Ölçer yok, insan var. O yazınca da yanıyormuş harita.']]]] },
    'nokta-3': { bek: 0, kademe: [[[['', '“Sedirler, çöp kamyonu. İkisi boş çıktı.”'], ['', 'Ölçeri susturdular. İnsanı susturamadılar.']]]] },
    'nokta-4': { bek: 0, kademe: [[[[T, 'Kanaldan ben, Fetih’teyim. Mazgal tıkalı, yazdım.'], [T, 'Adımı da yazıver.']]]] },
    'nokta-5': { bek: 0, kademe: [[[[T, 'Samanpazarı, bahçe. Bu harita açık mı kapalı mı kuzum?'], [A, 'Kapalı.'], [T, 'O harita bana yol kazandırıyordu. Ben yine yazdım.']]]] },
    'nokta-7': { bek: 0, kademe: [[[[AM, 'Karaman Caddesi, ambulans. Kar gecesi yolu bu açtı bana.'], [AM, 'Rampayı ben yazdım. Herkes görsün.']]]] },
    'nokta-9': { bek: 0, kademe: [[[[N, 'Üç Yedi. Herkes yerini sana yazıyor bu akşam.'], [N, 'Kim başlattı, sorma. Kendi söylesin.']]]] },
    'nokta-10': { bek: 0, kademe: [[[[T, 'Hayıroğlu burası. Ovanın ucuyuz ama telefon çekiyor.'], [A, 'Haritanın kenarına sığdın.']]]] },
    'nokta-12': { bek: 0, kademe: [[[[ZT, 'Kuzum, telefonu torun açtı bana. Ben de yazacağım.'], [ZT, 'Bizim sokakta çukur yok. Onu da yazsınlar.']]]] },
    'mazgal-1': { bek: 0, kademe: [['Elimle açtım, su yuttu. Kimse alkışlamadı, ses güzeldi.', 'Açıldı. Şu lıkırtıyı duyan duymuştur.']] },
    'mazgal-2': { bek: 0, kademe: [['Bunu da açtım. Deftere yazacağım, neresi tıkanıyor.']] },
    yarim: { bek: 0, kademe: [[[['', 'Yarısı bitti. Taş aydınlanıyor.'], ['', 'Çamurun altında yol varmış meğer.']]]] },
    ayna: { bek: 0, kademe: [['Su göllendi, lambalar içine düştü. Pazar iki kat oldu.', 'Yerde bir gök var. Üstüne basmaya kıyamıyorum.']] }
  },
  /** Cemal gelince açılan sohbet: hortumun iki ucunda iki kişi (g7.js, dostlar) */
  sohbetB: [
    [[C, 'Defterinde Mengene var mı?'], [A, 'Var. İki çukur.'], [C, 'Üç. Birini ben biliyom.']],
    [[T, 'Usta, çay var burda. İki şeker mi?'], [C, 'Şekersiz. Yetti artık.']],
    [[C, 'Bu taşlar benden eski. Yıkanınca yine yeni.']],
    [[T, 'Kumköprü’den gelirken gördüm: her yan karanlık, bir burası ışık.'], [C, 'Gördün mü? Gören var işte.']]
  ],
  sohbet: [
    [['', '“Bana öyle bir kâğıt gelmedi” dedi Müdür.'], ['', 'Gözüme baka baka dedi. Yalan söyleyen bakmaz ki.']],
    [['', 'Pazarcı gider, sesi kalır. “Gel gel gel” diyor hâlâ.']],
    [['', 'Burayı her hafta biri yıkıyor. Adını kimse bilmez.'], ['', 'Bu hafta benim.']],
    [['', 'Cemal Usta aramadı. Telefonu da hep meşgul.']],
    [['', 'Zehra Teyze’nin çiçekleri aklıma geldi. Su orda da çamuru sürüyordu.']],
    [['', 'Harita kapalı dediler. Işığı kapatsan şehir gider mi?']]
  ]
};
