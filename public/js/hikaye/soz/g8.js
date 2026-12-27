// 8. görev, "En kalabalık gece": haritada altı ekip, meydanda Acemi. Ağız: tasarim/agiz.md. İpler: liste, bip, üçgen, soğuk, "biz listeye bakarız", yama.
// Şeb-i Arus başlayınca (sonu, sema) buradan hiçbir söz çıkmaz: g8.js sessizlik() tepkiyi de sohbeti de durdurur.
import { EKIP } from '../ekip.js';
const C = 'Cemal Usta', N = 'Nermin', A = 'Acemi', T = 'Tuncay', Z = 'Zehra Teyze', { cop, kar, tanker, kamyonet, sepet, vinc } = EKIP; void Z;
export default {
  kim: C,
  /** İlk çağrıda söylenir; o âna dek telsizde aracın adı yazar */
  tanis: { cop: 'Rıza ben. Yola çıktım. Kokum benden önce gelir.', kar: 'Adım Duran. Bakma adıma, durduğum yok.', tanker: 'İsmail ben. On iki ton su çekiyom, yavaş gelirim.', kamyonet: 'Yamacı Sadık. Senin yama hâlâ duruyor, geçerken baktım.', sepet: 'Elif ben, sepetteyim. Yukardan her yer görünüyor.', vinc: 'Kamil. Vinç. Ağır gelir ama gelir.' },
  olay: {
    // ---- kar küreği ----
    'kar-birak': { bek: 8, kademe: [
      ['Kürek orda kaldı, kar burda. Buluştur şunları.', 'Ne bıraktın? Yolun yarısı yol değildir.'],
      ['Tut şu küreği dedim! İnsan bekliyor orda.', 'Yine bıraktı! Sapı elini mi yakıyor?'],
      ['Acemi! Bin kişi bekliyor, sen kürekle küsüyon!', 'Bırakma artık! Kar hâlâ yağıyor üstüne!'],
      ['…Ben geleyim de süpürgeyle açayım.'] ], duzel: ['Hah. Taş göründü. Durma.', 'Sapı tutunca oluyormuş.'] },
    'kar-disi': { bek: 12, ofke: 0.12, kademe: [
      ['O yanda yol yok Acemi. İnsan bu yandan gelecek.', 'Meydanın hepsini açma. İki adım yol yeter.'],
      ['Eğri gidiyon! Çeşmeye mi çıkacaksın ordan?', 'Düz dedim! Dikiş değil bu, yol açıyon!'],
      ['Vay vay vay! Açtığı yolu kendi kapattı!', 'Yeter artık! Karı kar olmayan yere döktün!'],
      ['İyi. Herkes senin çizdiğin gibi yürür herhalde.'] ], duzel: ['Şimdi buldun yolu. Bıçağı orda tut.'] },
    'kar-geri': { bek: 14, ofke: 0.1, kademe: [
      ['Geri geri nereye? Kar önünde, arkanda değil.'],
      ['İt dedim, çekme! Kar gülüyor sana.'],
      ['Aman! Geri viteste kaldı bizimki!'] ] },
    'kar-dolu': { bek: 16, ofke: 0.05, kademe: [
      ['Bıçak doldu. Azıcık yana dön, dökülsün.', 'Belini koru. Yarım yarım al.'],
      ['Dolu kürekle inat etme. Dök de gel.'],
      ['Kamyon musun sen? Yana dök artık!'] ] },

    // ---- harita ----
    bekletme: { kim: N, bek: 13, ofke: 0.15, kademe: [
      ['Bir nokta kızardı. Yanına giden yok.', 'Haritada bekleyen var. Telefonda da var.'],
      ['Yine arıyorlar. “Yolda” diyemiyorum, kimse yolda değil.', 'Saat işliyor. Kızaran noktaya bak hadi.'],
      ['Üçüncü arayışları! Yolla birini artık!', 'Telefonu açmaya utanıyorum artık!'],
      ['Çalıyor. Açmıyorum.', '…Çalıyor.'] ], duzel: ['Yola çıktı, söyledim. Teşekkür etti.', '“Geliyorlar” demek ne güzelmiş.'] },
    tasti: { bek: 12, kademe: [
      ['Geç kaldık oraya. Öbürüne kalmayalım.', 'Gitti işte. Ben de haritadan gördüm.'],
      ['Tüh! Gözümün önünde bi tane daha gitti.', 'Sırayı şaşırdın Acemi. Kızaran önce.'],
      ['Herkese yetişemezsin. Ama birine yetiş artık!', 'Hepsine birden bakma! Birini tut, bitir!'],
      ['Demiyom bi şey. Sen de görüyon.'] ], duzel: ['Bak bu vaktinde oldu. Böyle işte.'] },
    'haritada-bos': { kim: N, bek: 12, ofke: 0.08, kademe: [
      ['Işıklara mı daldın? Güzel, ama bekliyorlar.', 'Bakmakla gitmiyorlar. Dokunacaksın.'],
      ['Boşta araç var, bekleyen iş var. Tanıştır bunları.', 'Üç Yedi. Saat işliyor.'],
      ['Ben mi basayım noktaya? Telsizden basılmıyor!', 'Hadi ama! Işık onlar, yıldız değil!'],
      ['…Burdayım. Bekliyorum.'] ] },
    'haritaya-bak': { kim: N, bek: 18, ofke: 0.1, kademe: [
      ['Haritan kızardı. Bir göz at hadi.', 'Elin işte olsun, gözün haritada.'],
      ['Defteri aç Üç Yedi. Seni bekleyen var.', 'Harita kapalıyken kimse gitmiyor.'],
      ['Aç şu defteri! Ben görüyorum, sen görmüyorsun!'],
      ['Haritayı sen yaptın. Bir de sen baksan.'] ], duzel: ['Gördün şimdi. Dağıldı ortalık.'] },
    kapali: { bek: 6, ofke: 0.1, kademe: [
      ['Yol kapalı. Bi açan olursa giderim.', 'Önüm kesik. Ağaca vinç lazım.'],
      ['Kapalı diyom. Uçamam ya.', 'Yine kapalı. Önce yolu aç, sonra beni.'],
      ['Haritada görünüyor ya! Kesik yol, kesik!'] ] },
    vazgec: { bek: 5, ofke: 0.12, kademe: [
      ['Döneyim mi? İyi, dönüyom.', 'Dur dedin, durdum.'],
      ['Yine mi vazgeçtin? Mazot yakıyoruz burda.', 'Git, gel. Kapı mıyım ben?'],
      ['Karar ver artık! Direksiyonun başı döndü!', 'Ya gideyim ya yatayım. Ortası yok!'],
      ['Sen seç. Ben beklerim.'] ] },

    // ---- yola çıkarken ----
    'yola-cop': { bek: 4, ofke: 0, kademe: [['Geliyom. Yolu yarıladım bile.', 'Kırdım direksiyonu, geliyom.'], ['Haritayı görüyom. Dolu olana giderim ben.', 'Arka basamak boş kaldı. Senin yerin.'], ['Gidiyom. Şükür, listede boş konteyner yok.', 'Bu gece kaçıncı, saymıyom artık.']] },
    'yola-kar': { bek: 4, ofke: 0, kademe: [['Bıçağı indirdim.', 'Buz tutan yeri harita söylüyor. Ölçerler yazmış.'], ['Kar yağıyor, ben süpürüyom. İnat kimde, göreceğiz.', 'Bi sokak daha. Sabaha çok.'], ['Gidiyom. Arkamda kapanmadan geçin.']] },
    'yola-tanker': { bek: 4, ofke: 0, kademe: [['Su tamam, hortum tamam. Çıktım.', 'Geliyom. Virajda sürat bekleme benden.'], ['Yavaş geliyom. Su çalkalanınca devirir.', 'Kapakları yokladım, yoldayım.'], ['Geliyom kurban olayım, geliyom.']] },
    'yola-kamyonet': { bek: 4, ofke: 0, kademe: [['Malzeme sıcak, soğutmadan geleyim.', 'Geliyom. Çukur kaçmaz, ben yetişirim.'], ['Kenarını kesmeden dökmem. Sen de kesmiştin.', 'Tokmağı aldım, çıktım.'], ['Bi yama daha. Herkes senin gibi baksa…']] },
    'yola-sepet': { bek: 4, ofke: 0, kademe: [['Geldim say! Karanlık bekletilmez.', 'Ampulü yokladım, sağlam. Çıktım!'], ['Yakınca sana göz kırptıracağım, bak haritaya.', 'Uçuyom. Yani, hız sınırında uçuyom.'], ['Hadi bakalım, bi direk daha!']] },
    'yola-vinc': { bek: 4, ofke: 0, kademe: [['Üçgenli ağaçları bağlamıştık. Bu yenisi.', 'Kamil yolda. Önünde durulmaz.'], ['Vinç geliyor. Ağaç yatsın, acelesi yok.', 'Halat sağlam. Kamil de.'], ['Gelir.']] },

    // ---- aynı aracı üst üste çağırma ----
    'mesgul-cop': { bek: 4, ofke: 0.1, kademe: [['Elimdekini bitireyim, ona da giderim.', 'Sıraya yazdım. Kamyon bi tane.'], ['İki oldu. Ben bi kişiyim, kamyon da bi tane.', 'Çağır çağır. Konteyner kaçmaz.'], ['Yavaş! Bu hızla ben de taşacağım!', 'Sıra uzadı! Bana da bi kamyon yollayın!'], ['Yaz. Sabaha biter herhalde.']] },
    'mesgul-kar': { bek: 4, ofke: 0.1, kademe: [['Bıçak burda hâlâ. Sonra orası.', 'Sıraya koydum.'], ['Kar her yerde, Duran bi yerde.', 'Ben durmuyom da siz de durmuyorsunuz.'], ['Adım Duran dedik ya! İnadına mı bu?', 'Bırak bunu bitireyim! Arkam yine doluyor!'], ['Tamam. Uyku da neymiş.']] },
    'mesgul-tanker': { bek: 4, ofke: 0.1, kademe: [['Burda su çekiyom. Bitsin, oraya.', 'Sıraya aldım. Tanker bi tane.'], ['Suyu bölemem, beni de bölemezsin.', 'İki baskın, bi İsmail. Sen sırala.'], ['Kurban olayım sırayla! Hortum boynuma dolandı!', 'Hangisi önce? Bi söyle de gideyim!'], ['Sen ne dersen o. Sustum.']] },
    'mesgul-kamyonet': { bek: 4, ofke: 0.1, kademe: [['Bu yama otursun, oraya geçerim.', 'Sıraya yazdım. Acele yama tutmaz.'], ['Acele yamayı sen de biliyon. Sabaha açılır.', 'Tokmak bi tane, kol iki. Sırayla.'], ['Koşturma beni! Malzeme soğuyor!', 'Yarım yama yamadan sayılmaz! Bekle!'], ['Yazdım işte. Altını da çizdim.']] },
    'mesgul-sepet': { bek: 4, ofke: 0.1, kademe: [['Havadayım şimdi. İneyim, gelirim.', 'Elimde kablo var. Bitince oraya.'], ['İn çık, in çık. Asansör oldum burda.', 'Bi lambayı yakmadan öbürüne gitmem.'], ['Yukardayken çağırma beni! Elim titriyor!', 'Yavaş ya! Karanlık kaçmıyor!'], ['Tamam. Burda yaşarım artık.']] },
    'mesgul-vinc': { bek: 4, ofke: 0.1, kademe: [['Ağaç asılı duruyor. İndirsin, gelir.', 'Sırası gelir.'], ['Kamil acele etmez. Ederse devrilir.', 'İki ağaç, bi vinç. Hesap bu.'], ['Üstümde üç ton ağaç var! Bekle!', 'Halat gergin, Kamil gergin. Çağırma!'], ['…Gelir.']] },

    // ---- yanlış ekip ----
    'yanlis-cop': { bek: 4, ofke: 0.12, kademe: [['Ben çöpe giderim. Buna başkası lazım.', 'Yanlış kapı. Bende çatal var, o kadar.'], ['Yine mi ben? Konteyner göremiyom orda.', 'Her işe kamyon mu gider? Resmine bak.'], ['Yeter artık! Onu çatala takarsam kırılır!']], duzel: ['Hah, bu benim işim.'] },
    'yanlis-kar': { bek: 4, ofke: 0.12, kademe: [['Bıçakla olmaz o. Kar göster bana.', 'Orda kürünecek bi şey yok.'], ['Kürüyeyim mi onu? Kırarım, sonra ağlarsınız.'], ['Duran kar kürür! Bi tek kar!']], duzel: ['Kar bu. Tamam.'] },
    'yanlis-tanker': { bek: 4, ofke: 0.12, kademe: [['Bende su var. O işe su gitmez.', 'Ben mazgala giderim. Yanlış çağırdın.'], ['Islatayım mı onu? Daha kötü olur.'], ['Kurban olayım resmine bak! Su işi değil o!']], duzel: ['Bak bu tam bana göre.'] },
    'yanlis-kamyonet': { bek: 4, ofke: 0.12, kademe: [['Ben çukur doldururum. O çukur değil.', 'Tokmakla mı yapacağım onu?'], ['Üstüne asfalt döksem hoşuna gider mi?'], ['Sadık yama yapar! Yama! Başka ne yapar?']], duzel: ['Çukur demek. Oldu.'] },
    'yanlis-sepet': { bek: 4, ofke: 0.12, kademe: [['Ben lambaya çıkarım. O iş yerde.', 'Sepetle mi? Ordan ancak el sallarım.'], ['Yukardan baktım, yine benim işim değil.'], ['Lamba göster çıkayım! Lamba yoksa ben yokum!']], duzel: ['Lamba! Sonunda.'] },
    'yanlis-vinc': { bek: 4, ofke: 0.12, kademe: [['Vinç ağaç kaldırır. Onu elle kaldırın.', 'Kamil’lik iş değil o.'], ['Onu kaldırırsam yerine koyamam.'], ['Halatı neresine bağlayacağım? Göster!']], duzel: ['Ağaç. Ha şöyle.'] },

    // ---- bitince ----
    'bitti-cop': { bek: 24, ofke: 0, kademe: [['Boşaldı. Yerine koydum, tam yerine.', 'Bitti. Sıradaki?'], ['Pırıl pırıl oldu.', 'Çektim. Sokak nefes aldı.']] },
    'bitti-kar': { bek: 24, ofke: 0, kademe: [['Açıldı. Geçsinler.', 'Taş göründü. Bitti.'], ['Yol açık.']] },
    'bitti-tanker': { bek: 24, ofke: 0, kademe: [['Su gitti. Mazgal guruldadı, duydun mu?', 'Açıldı. Ayaklar kuru.']] },
    'bitti-kamyonet': { bek: 24, ofke: 0, kademe: [['Döktüm, dövdüm, oturdu.', 'Yama tuttu. Üstünde zıpladım.']] },
    'bitti-sepet': { bek: 24, ofke: 0, kademe: [['Yandı! Sokak yüzünü gördü.', 'Işık geldi! Balkondan alkışladılar.']] },
    'bitti-vinc': { bek: 24, ofke: 0, kademe: [['Ağaç kalktı. Yol sizin.', 'Kaldırdı. Dalını incitmeden.']] },

    // ---- konteyner, meydanın girişinde ----
    carpma: { bek: 5, kademe: [
      ['Yavaş! Meydan dolu, konteyner o.', 'O ses buraya kadar geldi Acemi. Usul.'],
      ['Yine mi? İnsan var orda, duba değil!', 'Elini hafif tut. Burası caddeye benzemez.'],
      ['Yeter artık! Bu gece çınlatma bari!', 'Tüh! Herkes döndü baktı!'],
      ['Demiyom. Zaten duydular.'] ], duzel: ['Usul geçtin. Duyan olmadı.'] },
    hizli: { bek: 14, ofke: 0.1, kademe: [['Koşma. Altında buz var.', 'Nereye yetişiyon? Kamyon kaçmaz.'], ['Koşma diyom! Kayarsan ikiniz de gidersiniz.'], ['Acemi! Önünde çocuk var, koşma!']] },
    hiza: { kim: cop.ad, bek: 10, ofke: 0.12, kademe: [
      ['Aynadan görüyom, eğri geldin. Düzelt.', 'Burnunu bana çevir. Çatal dar.'],
      ['Eğri, eğri. Geri al, düz gel.', 'Çatala değil basamağa vuracaksın.'],
      ['Koca çatalı göremedin mi? İki tane kolu var!'],
      ['İneyim de ben iteyim mi?'] ], duzel: ['Oturdu. Aynadan belliydi.'] },
    kol: { kim: cop.ad, bek: 7, kademe: [['Kolu bıraktın, havada kaldı. Tut.'], ['Sonuna kadar tut. Yarısı yere iner bunun.'], ['Bırakma artık! Çöp yağacak üstüne!']], duzel: ['Hah. Boşaldı.'] },
    orta: { bek: 8, kademe: [
      ['Orda kalmaz o. İnsan geçecek ordan.', 'Yarı yolda bıraktın. Kenara çek.'],
      ['Bebek arabası nasıl geçsin? Al ordan.', 'İki adım daha it, bitsin.'],
      ['Yeter artık! Karı açtın, konteynerle kapattın!'],
      ['Koy. Süs diye dursun.'] ], duzel: ['Kenara gitti. Geçit açık.'] },
    'kamyon-beklet': { kim: cop.ad, bek: 18, ofke: 0.1, kademe: [['Arkam açık, seni bekliyom.'], ['Köprübaşı da bekliyor. Getir hadi.'], ['Motor çalışıyor, Rıza üşüyor!']] },

    // ---- su ----
    'mazgal-gec': { bek: 13, kademe: [
      ['Su durmuyor Acemi. Tankeri çağır.', 'Göl oldu orası. Haritayı aç, tankeri yolla.'],
      ['Ana mazgal o! Öbürlerine sonra bakılır.', 'Topuğa geldi su. Neyi bekliyon?'],
      ['Buz tutarsa kimse çıkamaz ordan! Tankeri yolla!', 'Meydan gidiyor Acemi! Çağır artık!'],
      ['Üç kere dedim. Dördüncüyü su der.'] ], duzel: ['Çağırdın. İyi. Yetişir.'] },
    'once-aslanli': { bek: 0, kademe: [[[[N, 'Tanker önce Aslanlı Kışla’ya gidiyor.'], [C, 'Meydanı sona bıraktın ha. Sen bilirsin.']]]] },
    'once-meydan': { bek: 0, kademe: [[[[N, 'Aslanlı Kışla bekleyecek.'], [C, 'Bekler. Buranın altı ana boru.']]]] },
    'koni-gec': { kim: N, bek: 14, ofke: 0.1, kademe: [['Çocuklar suya basıyor. Etrafını çevir.'], ['Konileri koy hadi. Bir kişi kaydı.'], ['Bir kişi daha kaydı! Çevir şunu!']], duzel: ['Çevirdin. Rahatladım.'] },

    // ---- tankerin önünde ----
    'onden-hizli': { kim: tanker.ad, bek: 9, ofke: 0.08, kademe: [['Yavaş. Ben senin kadar ince değilim.', 'Azıcık bekle. Aramız açıldı.'], ['Seni kaybettim. Işığı kaldır, dur.', 'Koşma kurban olayım. Önüm insan doldu.'], ['Dur! Arana girdiler, göremiyom!']], duzel: ['Gördüm ışığını. Böyle.'] },
    'onden-dur': { kim: tanker.ad, bek: 11, ofke: 0.08, kademe: [['Sen durunca ben de duruyom.', 'Yürü ki ben de yürüyeyim.'], ['Su büyüyor ilerde. Adım at hadi.'], ['Motor ısındı! Yürü artık kurban olayım!']] },
    'onden-yan': { kim: tanker.ad, bek: 9, ofke: 0.08, kademe: [['O yana sığmam ben.'], ['Nereye gidiyon? Işığın yana gitti.'], ['Su taşıyom ben, yolcu değil! Bu yana!']], duzel: ['Hah, geldin önüme.'] },

    // ---- ana mazgal ----
    levye: { bek: 7, kademe: [
      ['O sesi bilirim. Levyeyi bıraktın.', 'Bi nefeste kaldır. Yarıda bırakırsan iner.'],
      ['Yine indi ızgara. Ağırdır, inat et.', 'Belinle değil, bacağınla yüklen.'],
      ['Bırakma artık! Su doluyor üstüne!'],
      ['Ben de bırakırdım. Otuz yıl oldu, geçti.'] ], duzel: ['Kalktı! Sesinden belli.'] },
    'cek-birak': { bek: 8, kademe: [['Elini çekme. Soğuk, biliyom.', 'Tut da çek. Yarıda bırakırsan geri oturur.'], ['Elin dondu herhalde. Bi daha gir.'], ['Çek şunu artık! Dibini bırakma!']], duzel: ['Çıktı mı? Çıkar. Elini sil.'] },
    'sik-birak': { kim: tanker.ad, bek: 7, kademe: [['Kesme suyu. Basınç gidiyor.'], ['Bırakma tetiği. Boru yarı açık daha.'], ['Sık artık! Depo bitmeden aç şunu!']], duzel: ['Guruldadı! Gidiyor su!'] },

    // ---- her yerde ----
    bos: { bek: 24, ofke: 0.08, kademe: [
      ['Ne dikiliyon Acemi? Durma gecesi değil bu.', 'Ses ver. Donmadın ya?'],
      ['Soğuk durana gelir. Kıpırda.', 'Haritan var, elin var. Birine sarıl.'],
      ['Hadi gari! Herkes meydana geliyor!'],
      ['…Donmuş bu. Çay koyayım.'] ] },
    uzak: { bek: 24, ofke: 0.1, kademe: [
      ['Nereye gidiyon? Meydan arkanda kaldı.', 'İş burda Acemi. Dön hele.'],
      ['Herkes meydana geliyor, sen gidiyon!'],
      ['Dön artık! Kubbenin ışığını gör de gel.'],
      ['Git. Ben haritadan bakarım sana.'] ] }
  },
  sohbet: [
    /* 9'da karşılığı var: 1998'in altındaki "S." */
    [[N, 'Usta, arşivde elle çizilmiş noktalar buldum. Altında “S.” var.'], [C, '…Kar yağıyor Nermin. İşimize bakalım.']],
    [[T, 'Program hâlâ donuk. Ekranda bir tane kum saati var.'], [C, 'Kum saatiyle kar kürünmez Tuncay.']],
    [[N, 'Listeyi yırttım Üç Yedi. Haritadan okuyorum artık.'], [C, '“Biz listeye bakarız” demiştim ben ona. Yazık bana.']],
    [[A, 'Bip. Meydandaki ölçer. Dolunca kendi söylüyor.'], [C, 'Geri vitesten buraya geldi o ses, ha.']],
    [[C, 'Bu meydanı yirmi yıl süpürdüm. Bi kere oturmadım.'], [A, 'Bu gece otururuz usta.'], [C, 'İş bitsin de.']],
    [[C, 'Dizim sızlıyor. Sabaha buz yapacak.'], [N, 'Harita da öyle diyor. Eksi yedi.'], [C, 'Ölçerle dizim aynı yerden haber alıyor.']],
    [[T, 'Üçgenli ağaçların hiçbiri devrilmedi. Yazayım şunu.'], [C, 'Yaz. “Dilekçeyi okumuşlar” diye yaz.']],
    [[N, 'Zehra Teyze aradı.'], [A, 'Yine mi çukur?'], [N, 'Yok. “Üşütmesin” dedi. Sana.']]
  ]
};
void kar; void kamyonet; void sepet; void vinc;
