// 6. görev, "Fırtına": yağmur ve rüzgâr, herkes bağırır. Ağız: tasarim/agiz.md
// İpler: beşinci görevde çizilen üçgen, yerine varmayan kâğıt, telefonda susan Müdür, Cemal'in iki şekerli çayı. Nermin 5. görevden kırgındır: kısa, resmî (tasarim/entrika.md).
const C = 'Cemal Usta', N = 'Nermin', A = 'Acemi';
export default {
  kim: C,
  olay: {
    /* zincir kesikte tutuldu */
    sikis: { bek: 4, kademe: [
      ['Sıkıştı! Asılma, bırak! Devir toplasın!', 'Zincir tutuldu! Elini çek, boşta dönsün!'],
      ['Yine sıkıştı! Bas, bırak, bas! Boğma motoru!', 'Dal zinciri ısırdı! Zorlama diyom, bırak!'],
      ['Vay vay vay! Testereyi ağaca yedirdin!', 'Yeter artık! Bırak da nefes alsın!'],
      ['Boğ. Motor da bıktı senden, ben de.'] ], duzel: ['Hah! Nefes aldırınca kesiyor bak!', 'Boğmadan kestin! Böyle işte!'] },
    /* levha kesiğin yönünde değil */
    egri: { bek: 7, ofke: 0.12, kademe: [
      ['Levha eğri! Kesiğin yönüne yatır!', 'Yan kesiyon! Kesiğe uydur testereyi!'],
      ['Yine eğri! Dal bi yana, sen bi yana!', 'Düz tut diyom! Dal kapanır, ısırır seni!'],
      ['Allah Allah! Yağmur mu kapattı gözünü? Düzelt!'],
      ['Eğri kes. Odunun da şaşısı olsun.'] ], duzel: ['Düz gitti! Gözün alıştı!'] },
    /* dalı değil gövdeyi, köksüz yeri zorluyor */
    yer: { bek: 6, kademe: [
      ['Ordan değil! Gövde o! Dalın dibine geç!', 'Gövdeye dokunma! Onu vinç alacak, dalı kes!'],
      ['Yine gövde! Dal dedim, dal! Dibinden!', 'Havayı kesiyon Acemi! Dala yanaş!'],
      ['Koca gövdeyi dişinle mi kemireceksin?! Dala geç!'],
      ['Kes gövdeyi. Baharda ancak biter.'] ], duzel: ['Hah! Yeri orası işte!'] },
    /* asılı dalın altında duruyor */
    alt: { bek: 5, kademe: [
      ['Dalın altına girme! Gerili o, üstüne iner!', 'Çık dalın altından! O dal nereye düşer sanıyon?'],
      ['Yine altına girdi! Başına mı insin istiyon?!', 'Çekil diyom! Dal düşerken sormaz!'],
      ['ACEMİ! Çık altından! Yüreğim ağzıma geldi!'],
      ['İyi. Şemsiye sandı bunu.'] ], duzel: ['Çıktın. Şimdi ben de nefes alayım.'] },
    /* kesiği yarıda bıraktı */
    yarim: { bek: 6, kademe: [
      ['Yarım bırakma dalı! Rüzgâr indirir üstüne!', 'Nereye çekildin? Dalın yarısı duruyor!'],
      ['Yine bıraktı! Başladığın dalı bitir!'],
      ['Ağacı dilim dilim mi götüreceğiz?! Bitir!'] ], duzel: ['Bitti! Yarım iş, iş değil!'] },
    /* yük sallanıyor */
    salla: { bek: 6, kademe: [
      ['Sallanıyor! Kolu bırak, dursun!', 'Dur dur! Yükü beklet, kendi yavaşlar!'],
      ['Yine salladın! Ağaç o, salıncak değil!', 'Usul dedik! Kolu bırak, bekle!'],
      ['Aman! Camları indireceksin! Bırak kolu!', 'Yeter! Bırak kolu, benim midem bulandı!'],
      ['Salla. Ninni de söyle bari.'] ], duzel: ['Durdu! Yük de sakinleşti, ben de!', 'Hah! Usul usul, böyle!'] },
    /* gövdeyi kamyona vurdu */
    kamyon: { bek: 5, kademe: [
      ['Kamyona vurdun! Kenara, kenara!', 'Kamyon o, tampon değil! Öbür yana!'],
      ['Yine kamyon! Onunla bi derdin mi var?!', 'O kamyona ben gözüm gibi bakıyom! Uzak tut!'],
      ['Tüh! Kapı içeri geçti! Dur bi, dur!'],
      ['Vur. Hurdalıkta yer var daha.'] ], duzel: ['Kamyona değmedi! Kurtardık!'] },
    /* sapan merkezden uzak: üç ayrı düzeltme, üçü de yönü söyler */
    'sapan-kok': { bek: 1, kademe: [
      ['Sıyrıldı! Kök ağır! Köke doğru bi adım!', 'Sapan sıyrıldı! Ucundan sarmışsın, köke bi adım!'],
      ['Yine sıyrıldı! Köke doğru yürü, bi adım!'],
      ['Kök diyom kök! Ağır yanı orası! Bi adım daha!'],
      ['…Köke. Bi adım. Başka lafım yok.'] ], duzel: ['Ağırını buldun! Bak nasıl kalkıyor!'] },
    'sapan-az': { bek: 1, kademe: [
      ['Az kaldı! Köke doğru yarım adım!', 'Ucu kalktı, kökü kaldı! Köke yarım adım!'],
      ['Yine kaçtı! Yarım adım daha, köke!'],
      ['Yarım adım diyom, yarım! Köke doğru!'],
      ['Köke. Yarım. Adımını sen biliyon.'] ], duzel: ['Hah! Yarım adım neler eder gördün mü!'] },
    'sapan-uc': { bek: 1, kademe: [
      ['Fazla gittin! Uca doğru yarım adım!'],
      ['Yine fazla! Geri gel, uca yarım adım!'],
      ['Kökün dibine girmişsin! Uca doğru, yarım adım!'],
      ['Uca. Yarım. Kırk yıl geçti, hâlâ yarım adım.'] ], duzel: ['Denk geldi! Dümdüz kalktı!'] },
    /* gövdeyi hızlı indirdi */
    sert: { bek: 6, kademe: [
      ['Yavaş indir! Caddeyi de deldin!', 'Güm diye bırakılmaz o! Usul indir!'],
      ['Yine çaktın yere! Yumurta say onu!'],
      ['Yeter! Altımda yol kalmadı!'] ], duzel: ['Yumurta gibi koydun! Olmuş.'] },
    /* gövde yolda kaldı */
    orta: { bek: 6, kademe: [
      ['Orası değil! Yol kenarına, ışıklı yere koy!', 'Yolda kaldı! Kaldır, kenara çevir!'],
      ['Yine ortada! Otobüs üstünden mi atlasın?!'],
      ['Kenara dedim kenara! Kaç kenarı var bu yolun?!'] ], duzel: ['Hah! Kenar dediğin orası işte!'] },
    /* rayda oyalanıyor */
    ray: { bek: 8, kademe: [
      ['Rayda durma! Islakta fren tutmaz o!', 'Raydan in! Tramvay sana yol vermez!'],
      ['Yine rayda! Durak mı sandın orayı?!', 'İn diyom! Demir yol o, kaldırım değil!'],
      ['ACEMİ! İn şu raydan! İN!'],
      ['Bilet al bari. Rayda bekleyen yolcudur.'] ], duzel: ['İndin. Şükür.'] },
    /* geride kalındı */
    sure: { bek: 10, kim: N, kademe: [
      ['Üç Yedi. Saat işliyor.', 'Üç Yedi, geride kaldınız. Tramvay yolda.'],
      ['Üç Yedi. Elinizi çabuk tutun.', 'Üç Yedi. On bir kişi size geliyor.'],
      ['Üç Yedi. Başka bir şey demiyorum.'] ] },
    /* raydaki dalı bıraktı */
    birak: { bek: 5, kademe: [
      ['Bırakma dalı! Daha rayın üstünde!', 'Nereye bıraktın? Tramvayın önüne!'],
      ['Yine bıraktı! Tut, geri geri yürü!'],
      ['Dalla kavga etme Acemi! Tut da çek!'] ], duzel: ['Hah! Bırakma, geliyor bak!'] },
    /* dalı çekmek yerine itiyor */
    it: { bek: 5, kademe: [
      ['İtme, çek! Geri geri gel!', 'Dal raya kaçıyor! Çek, kendine çek!'],
      ['Yine itiyor! Geri, geri! Arkana doğru!'],
      ['Tersine Acemi, tersine! Hiç mi halat çekmedin?!'] ] },
    bos: { bek: 20, ofke: 0.08, kademe: [
      ['Ne dikiliyon?! Tramvay geliyor tramvay!', 'Dondun mu Acemi?! Kıpırda!', 'Yağmuru mı sayıyon?! İş var iş!'],
      ['Hâlâ dikiliyor! Ağaç kendi kendine mi kalkacak?!', 'Köklendin mi oraya?! Bi ağaç yeter bize!'],
      ['Yeter artık! Seni de vinçle mi kaldırayım?!'],
      ['Dur orda. Sırılsıklam olduk zaten, acelemiz yok.'] ] },
    uzak: { bek: 24, ofke: 0.12, kademe: [
      ['Nereye gidiyon?! Ağaç bu yanda!', 'Fırtınada gezmeye mi çıktın?! Dön!'],
      ['Yine gidiyor! Acemi! Ağaç burda, burda!'],
      ['Koş gel! Bu havada seni de mi arayacağım?!'],
      ['Git. Yavşankuyu’da hava iyiymiş.'] ], duzel: ['Geldin mi? Ağaç yerinde duruyor.'] },

    /* an: hata değil */
    'dal-2': { bek: 0, kademe: [['İkisi yerde! Öbürü gergin, yanından kes!']] },
    patlak: { bek: 0, kademe: [[[['', 'Gerilmiş. İyi ki yanında durmuşum.'], [C, 'Gördün mü?! Gergin dal haber vermez!']]]] },
    ustaca: { bek: 30, kademe: [['Tereyağı gibi kestin! Şımarma!', 'Eline sağlık! Bunu bi kere derim!'], ['Bu hızla tramvaydan önce biz varırız!']] },
    kondu: { bek: 0, kademe: [['Koydun! Eline sağlık. …Duymadın bunu.']] }
  },
  sohbet: [
    [[C, 'Sırılsıklam oldum Acemi! İliğime işledi!'], [A, 'Benim çizmede balık var usta!']],
    [[C, 'Müdür aradı demin! “Hangi ağaç?” dedi.'], [C, 'Söyledim. Uzun uzun sustu.']],
    [[C, 'Bu ağacı Karaaslan’dan söktüler, buraya diktiler!'], [A, 'Tutmuş usta!'], [C, 'Tuttu! Kökünü soran olmadı!']],
    [[C, 'Sabahtan Obruk tarafı kararmıştı! Bu ordan geldi!'], [A, 'Yetmiş kilometre yol usta!'], [C, 'Yağmur yol mu sorar?!']],
    [[N, 'Üç Yedi. Sedirler’de iki çatı uçtu. Sıradaki sizsiniz.'], [C, 'Bi ağacımız var Nermin! Bi de ikimiz!']],
    [[N, 'Üç Yedi. Hayıroğlu’ndan aradılar. Dolu geçiyor.'], [C, 'Bize gelmeden şunu bitir Acemi!']],
    [[N, 'Üç Yedi, tramvayda on bir yolcu. Biri çocuk.'], [C, 'Başka Nermin?!'], [N, 'Başka bir şey yok.']],
    [[C, 'Termosta çay var! İki şekerli koydum sana!'], [A, 'Sen şekere kızardın usta!'], [C, '…Hava soğuk! Ondan!']],
    [[C, 'Yirmi yıl önce benim üstüme de ağaç devrildi!'], [A, 'Ne oldu?!'], [C, 'Ağaca bi şey olmadı!']],
    [[N, 'Üç Yedi, hattı boş tutun.'], ['', 'Eskiden “kendinize iyi bakın” derdi.']]
  ]
};
