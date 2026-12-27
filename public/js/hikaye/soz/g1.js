// 1. görev, "İlk sabah": Cemal Usta direksiyonda, Acemi kamyonun arkasında. Ağız: tasarim/agiz.md. İpler: bip (geri sensörü), liste, "biz listeye bakarız".
const C = 'Cemal Usta', N = 'Nermin', A = 'Acemi';
export default {
  kim: C,
  olay: {
    /* konteyneri bir yere çarptı */
    carpma: { bek: 5, kademe: [
      ['Yavaş! Konteyner o, alışveriş arabası değil.', 'Tüh! Çınlattın caddeyi. Yavaş it.', 'O ses neydi? Herhalde bi şeye çarptın.'],
      ['Yine mi? Gözünü konteynere değil yola dik!', 'Sana yavaş dedim, sen gaza bastın!', 'Bak uyuyan var Acemi. Daha doğrusu vardı.'],
      ['Yeter artık! Berbat ettin konteyneri!', 'Vay vay vay! Yıkıp geçiyor valla!', 'Koca caddeye sığamadın mı Acemi?!'],
      ['Çarp. Çarp da belediye yenisini alsın.', 'Demiyom artık. Kır dök, öyle it.'] ], duzel: ['Hah. Bak yavaş olunca oluyormuş.', 'İşte böyle. Takırtı yok.'] },
    /* koşarak itiyor */
    hizli: { bek: 16, ofke: 0.1, kademe: [
      ['Nereye yetişiyon Acemi? Devrilir o.', 'Yarış mı var? Yavaş hele.'],
      ['Koşma diyom! Doluyken durduramazsın onu.', 'Freni yok onun len, seni sürükler!'],
      ['Ben karışmam! Altında kalınca da bağırma!'] ] },
    /* çatalın önünde ama açısı tutmuyor */
    hiza: { bek: 11, ofke: 0.12, kademe: [
      ['Eğri girdin. Geri al, düz gel.', 'Çatal burda, sen nereye giriyon? Düzelt.'],
      ['Düz dedim düz! Konteynerin burnu bana baksın.', 'Elini değil, ayağını oynat. Arkasına geç de it.'],
      ['Allah Allah! İki karış yere giremedi!', 'Sabah oluyor, hâlâ yanaşamadı!'],
      ['Ben ineyim mi? İneyim de sen sür bari.'] ], duzel: ['Girdi. Tak dedi, duydun mu? O sesi ara.', 'Oturdu. Hiç zor değilmiş demek.'] },
    /* kolu yarıda bıraktı */
    kol: { bek: 7, kademe: [
      ['Kolu bırakma! Havada kaldı bak.', 'Sıkı tut kolu. Yarı yolda bırakma adamı.'],
      ['Bırakma diyom! O kadar çöp tepene iner.', 'İnce iş değil bu Acemi, tut da bırakma!'],
      ['Ya tut ya çekil! Ortası yok bunun!', 'Kol elini yakmaz! Tut şunu artık!'] ], duzel: ['Bu sefer tuttun. Kol dostun senin.'] },
    /* konteyneri yolun ortasına bıraktı */
    orta: { bek: 9, kademe: [
      ['Orda kalmaz o. Otobüs geçecek ordan.', 'Yolun ortasına koydun Acemi. Al ordan.'],
      ['Durakta mı dikeceksin onu? Yerine götür!', 'Bırakıp gitme! İşin yarısı iş değildir.'],
      ['Yeter artık! Aldığın yere koy, bitti!', 'Anan evde böyle mi bırakırdın?!'] ], duzel: ['Yerine koydun. Dünya düzeldi.'] },
    /* işler */
    bos: { bek: 22, ofke: 0.08, kademe: [
      ['Ne dikiliyon orda Acemi? Konteyner yürümez.', 'Uyudun mu len? Ses ver.'],
      ['Sana dedim, gördün mü hâlâ dikiliyor!', 'Hadi gari! Altı buçukta otobüs çıkacak.'],
      ['Direk misin Acemi? Direksen lamba takayım.', 'Bak söylenirim şimdi. Kıpırda!'],
      ['…İyi. Dikil orda. Ben de çay koyayım.'] ] },
    /* an: hata değil */
    'bos-1': { bek: 0, kademe: [[[['', 'Boş. Boşuna çektik.'], [C, 'Boşsa boş. Çek, geç.']]]] },
    'bos-2': { bek: 0, kademe: [[[['', 'Bu da teneke gibi öttü.'], [C, 'Listede yazıyorsa çekeceksin. Listede yazıyor.']]]] },
    'bos-3': { bek: 0, kademe: [[[['', 'Üç. Üç boş konteyner için iki kilometre geldik.'], [A, 'Usta, listeyi kim yazıyor?'], [C, 'Ne bileyim. Yazan yazıyor, çeken çekiyor.']]]] },
    'tasan-1': { bek: 0, kademe: [[[['', 'Taşmış. Kapağı kapanmıyor.'], [C, 'Üç gündür böyle bu. Dağ gibi.']]]] },
    'tasan-2': { bek: 0, kademe: [[[['', 'Yine taşmış. Hem de kapının önünde.'], [A, 'Usta, buna her gün gelsek, boşlara gelmesek?'], [C, 'Biz listeye bakarız Acemi. Bırak, gidelim.']]]] },
    dolu: { bek: 0, kademe: [['Dolu bu. Sesi tok geliyor, duydun mu?', 'Aziziye’nin bütün esnafı buna atmış. Belini koru.']] },
    /* kamyon geri gelirken öter: ölçerin tohumu (tasarim/hikaye-bag.md, Bip) */
    'bip-1': { bek: 0, kademe: [[[['', 'Yaklaştıkça sık ötüyor. Gözü de yok hâlbuki.'], [A, 'Usta, arkayı nerden biliyor bu?'], [C, 'Sensör o. Sesi yollar, çarpıp dönünce sayar.'], [C, 'Yarasa gibi. Benden de çok söylenir.']]]] },
    'bip-2': { bek: 0, kademe: [[[['', 'Bip… bip bip. Boşluğu sayıyor demek.']]]] },
    ilk: { bek: 0, kademe: [['Hah. Eli yatkın bunun. Ama şımarma.', 'Oldu işte. Altı tane daha böyle.']] },
    /* entrika (tasarim/entrika.md): 1998'in ilk izi */
    'eski-acemi': { bek: 0, kademe: [[[[C, 'Senden önce de bi Acemi vardı. O da çok sorardı.'], [A, 'Ne oldu ona?'], [C, '…Sormaz oldu.'], ['', 'Bunu dedikten sonra hiç bağırmadı. Garip.']]]] },
    seri: { bek: 40, kademe: [['Ses yok, iş var. Böylesini severim.', 'İyi gidiyon Acemi. Nazar değmesin.'], ['Bu hızla çaya erken varırız.']] }
  },
  sohbet: [
    [[C, 'Bu caddeyi ben otuz yıldır süpürürüm.'], [C, 'Bi kere “eline sağlık” dediler. Onu da başkasına demişler.']],
    [[C, 'Acemi, eldivenleri çıkarma. Demir ısırır bu soğukta.'], [A, 'Isırdı bile.']],
    [[C, 'Karatay’da seksen mahalle var, biliyon mu?'], [A, 'Hepsinde konteyner var mı?'], [C, 'Hepsinde çöp var. Konteyner… orasına liste bakıyor.']],
    [[C, 'Çay var termosta. Son duraktan sonra.'], [A, 'Son durak hangisi?'], [C, 'Çayın olduğu yer.']],
    [[N, 'Üç Yedi, Kadınlar Pazarı tarafı da aradı. Sizden sonra kim gidiyor?'], [C, 'Beş Dokuz gider. Bedesten’in arkasını da alsın, Cuma’ya taşar orası.']],
    [[C, 'Obruk tarafı karardı bak. Akşama yağar bu.'], [A, 'Hava temiz ama usta.'], [C, 'Ova söyler, şehir sonra duyar.']],
    [[N, 'Üç Yedi, tramvay ilk seferine çıktı. Rayda oyalanmayın.'], [C, 'Oyalanmayız. Bizim oyalanacak yerimiz mi var?']]
  ]
};
