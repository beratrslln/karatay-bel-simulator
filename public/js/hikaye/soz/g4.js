// 4. görev, "Mesai sonrası": çarşı uyur, herkes fısıldar. Cemal Usta'nın telsizi açık kalmıştır: her sesi duyar, ölçerleri duymaz. Ağız: tasarim/agiz.md
// İpler: anahtar (3), liste (Nermin söyler), Cemal'in görmezden gelişi, soğuk (son sahnedeki sekizinci ölçer).
const C = 'Cemal Usta', A = 'Acemi', B = 'Bekçi', N = 'Nermin';
export default {
  kim: C,
  olay: {
    /* tetiğe basıp basıp bırakıyor: uç vidanın dişini yalıyor */
    dis: { bek: 6, kademe: [
      ['Zırt pırt basma. Vidanın dişini bozuyon.', 'Uç kaydı. Başına iyice oturt, sonra bas.', 'Tetik o, zil değil. Bastın mı tut.'],
      ['Yine dişi sıyırdın! Boşta dönüyor, duymuyor musun?', 'O vidayı bozmak bana yirmi yılda nasip olmadı.'],
      ['Yeter artık! Vidayı gıdıklayıp durma!', 'Tüh! Dişi kalmadı zavallının!'],
      ['Boz boz. Sabaha bankı iple bağlarız.'] ], duzel: ['Bi basışta bitti. Gördün mü, tutunca oluyor.', 'Bu sefer dişi tuttu. İyi.'] },
    /* fazla sıktı: lata çatladı, yedek gerekir */
    catlak: { bek: 3, kademe: [
      ['Çat dedi, burdan duydum. Kasada yedek var, al onu.', 'Latayı çatlattın. Yedeği kasada, al gel.'],
      ['Yine çatladı! Matkabı değil elini dinle. Yedeği al.', 'Sık dedim, öldür demedim! Kasadan yenisini al.'],
      ['Allah Allah! Ormanı bitirdin! Al bi tane daha.', 'Şşt! Bağırtma beni gece gece! Yedeği al, usul sık.'],
      ['Çatlat. Bitince dükkânın kapısını söker takarız.'] ], duzel: ['Çıt çıkmadı. Demek oturdu.', 'Bu lata sağ kaldı. Çok şükür.'] },
    /* son anda bıraktı: tuttu ama tahta inledi */
    siki: { bek: 8, ofke: 0.12, kademe: [
      ['Tahta inledi. Azıcık daha erken bırak.', 'Duydun mu gıcırtıyı? Bi diş fazlası o.'],
      ['Yine inlettin! Ses kalınlaştı mı bırak artık.', 'Çam o, demir değil. Canı var.'],
      ['Yeter! O bank oturanı ısırır bu gidişle!'] ], duzel: ['Gıcırtısız oturdu. Kulağın açılmış.'] },
    /* erken bıraktı: vida oynuyor */
    gevsek: { bek: 6, ofke: 0.12, kademe: [
      ['Daha oynuyor o. Basmaya devam.', 'Erken bıraktın. Başı dışarda kalmış.'],
      ['Yine yarım! Üstüne oturan yere oturur!', 'Sesi kalınlaşana kadar bas diyom!'],
      ['Azar azar olmaz o! Bas da bitsin!'],
      ['İyi. Gevşek kalsın. Salıncak yaptın derler.'] ], duzel: ['Hah. Sağlam oturdu, kıpırdamaz.'] },
    /* vida yarıdayken kalktı */
    yarim: { bek: 6, kademe: [
      ['Vidanın yarısı dışarda. Nereye kalktın?', 'Yarım vida, yarım bank. Geri çök.'],
      ['Yine kalktı! Dizin mi ağrıdı? Benimki de ağrıyor.', 'Başladığını bitir de öyle kalk.'],
      ['Ya sık ya sök! Ortası yok bunun!'] ], duzel: ['Bitirdin. İş dediğin böyle biter.'] },
    /* bankı bırakıp gitti */
    bank: { bek: 14, kademe: [
      ['Bank tek başına kaldı. Nereye gidiyon?', 'Ayak sesin uzaklaşıyor. Bankın başına dön.'],
      ['Kırık bank orda dururken gezmeye mi çıktın?', 'Sen gidince bank kendi mi düzelecek? Dön hele.'],
      ['Acemi! Şşt… Acemi! Geri gel, bağırtma beni!'],
      ['Git git. Bank da senden umudu kesti.'] ], duzel: ['Geldin mi? Bank da seni soruyordu.'] },
    uzak: { bek: 26, ofke: 0.12, kademe: [
      ['İş o yanda değil Acemi. Geri dön.', 'Nereye gidiyon gece gece? İşi unuttun.'],
      ['Yine yanlış sokağa girdin. Dön hele.', 'O yanda uyuyandan başka kimse yok.'],
      ['Seni aramaya çıkarsam çay senden, haberin olsun!'],
      ['Gez. Gez de sabah olsun.'] ] },
    bos: { bek: 22, ofke: 0.08, kademe: [
      ['Ses kesildi. Uyudun mu Acemi?', 'Nefesini duyuyom, işini duymuyom.', 'Ne dikiliyon? Gece uzun sanıyon ama değil.'],
      ['Hâlâ dikiliyor! Sabah oluyor, kıpırda.', 'Ayakta uyuyan bi at var, bi de sen.'],
      ['Ben burda donuyorum, sen orda dikiliyon! Hadi gari!'],
      ['…İyi. Dikil orda. Ben de azıcık kestireyim.'] ] },
    /* kapağı elinden bıraktı: çarşı çınladı */
    gurultu: { bek: 3, kademe: [
      ['Şşt! O ne gümbürtüydü? …Yok, deme. Bilmeyeceğim.', 'Şşt! Bütün çarşı duydu. Kapağı elinle indir.'],
      [[[B, 'Kim var orda?'], [A, 'Kedi.'], [B, 'Kedi konuşmaz.']]],
      [[[B, 'Yine mi sen?'], [A, 'Miyav.'], [B, '…İyi. Yavaş miyavla.']], 'Kapak o, davul değil! Bırakma elinden!'],
      ['Şşt! Bando mu kurdun orda? Kapağı usul indir!', [[B, 'Kediye söyle, kapağı eliyle indirsin!'], [C, 'Söylerim.']]],
      ['Çal. Çal da mahalle kalkıp oynasın.'] ], duzel: ['Hiç duymadım. Demek ki iyi indirdin.', [[B, 'Kedi öğrenmiş.']]] },
    /* kapağı kaldırırken bıraktı: kendine kızar, çünkü Cemal ne yaptığını "bilmez" */
    kapak: { bek: 7, kim: '', kademe: [
      ['Elimden kaydı. Sonuna kadar kaldır, sonra tak.', 'Bırakma kapağı. Mıknatıs daha tutmadı.'],
      ['Yine bıraktım. Kol mu bu, ip mi?', 'Basılı tut. Basılı. Bu kadar zor değil.'],
      ['Bravo bana. Bir de alkış isterim.'] ], duzel: ['Hah. Tuttu mıknatıs.'] },
    /* telsize geç cevap verdi */
    cevap: { bek: 3, kademe: [
      ['Acemi? Ses ver.', 'Orda mısın? Cevap ver hele.'],
      ['Acemi! Uyudun mu taşların başında?', 'Bu sessizliği hiç sevmedim. Cevap ver!'],
      ['Bak geliyom ha. Yürüyerek değil, koşarak!'] ], duzel: ['Dilin varmış. İyi.'] },
    /* çağrıldı ama dönmüyor */
    oyalan: { bek: 8, kademe: [
      ['Sesin niye uzaktan geliyor? Bankın başına geç.', 'Farım köşeyi yalıyor, dönüyom ha.'],
      ['Köşedeyim. Taşları tek tek sayacağım.', 'Bankta kimse yok gibi. Gözüm mü bozuk?'],
      ['Geldim Acemi. Koş hadi, koş!'] ] },
    /* taş yuvaya ters */
    ters: { bek: 5, kademe: [
      ['Girmez öyle. Taşı çevir, yuvasına bak.', 'Taş ters. Zorlama, çevir.'],
      ['Yine ters! Yuva orda, taş elinde, gözün nerde?', 'Bi çevir dedik, hiç çevirmedi.'],
      ['Çevir diyom! Taş inat etmez, sen ediyon!'] ], duzel: ['Oturdu. Taşın da huyu var, öğrendin.'] },
    /* çökük köşeye vurdu: taş daha da eğrildi */
    kose: { bek: 6, kademe: [
      ['Yanlış köşe. Yüksek olana vur, çökük olana değil.', 'Eğri koydun. Kabarcık nerdeyse yüksek orası.'],
      ['Yine eğrildi! Ayağını vuran bana söylenir!', 'Alçağa niye vuruyon? Yükseğe vur, yükseğe.'],
      ['Yol mu döşüyon, dalga mı? Düzelt şunu!', 'Yeter! O köşe yerin dibine girdi!'],
      ['Koy eğri. Düşen “Cemal döşemiş” der, adım batar.'] ], duzel: ['Düz oldu. Üstünde bilye durur.', 'Eğriyi doğruttun. Eli yatıyor bunun.'] },
    /* bakmadan vuruyor */
    cokvur: { bek: 9, ofke: 0.1, kademe: [
      ['Dövme taşı. Bi vur, bi bak.', 'Kabarcığa bak da vur, ezbere sallama.'],
      ['Tak tak tak! Demirci çarşısı öbür yanda.'],
      ['Taş yoruldu Acemi. Ben de yoruldum.'] ] },
    /* kaçan konteyneri duvara vurdu */
    carpma: { bek: 5, kademe: [
      ['Ne yaptığını sormuyom. Ama duvara vurma.', 'Şşt! Dokundurma. Uyuyan var.'],
      ['Yine vurdun! Duvar yerinde duruyor, sen gezginsin!', 'Usul it. Tekeri kırık onun, sürüklenir.'],
      ['Yüz elli yıllık çarşı, bi gecede yıkacaksın!'],
      ['Vur. Belki arkasından bi dükkân daha çıkar.'] ], duzel: ['Dokunmadan koydun. Karanlıkta şapka çıkardım.'] },
    /* konteyneri yarı yolda bıraktı */
    kacti: { bek: 8, kim: '', kademe: [
      ['Burda bırakırsam yine kaçar. Duvarına kadar it.', 'Yeri burası değil. Bir gayret daha.'],
      ['Sokağın ortasında konteyner. Usta görse…', 'Kilidi kırık bunun. Bıraktın mı yürür.'],
      ['Ya sen götüreceksin Acemi, ya o seni.'] ] },

    /* an: hata değil */
    temiz: { bek: 40, kademe: [['Çıt dedi, durdu. Kulağın iyi.', 'Bu vidayı ben sıktım sandım.'], ['İyi gidiyon. Şımarma.']] },
    /* sayfa kadraja sığmadan çekti; kendine kızar */
    kadraj: { bek: 2, kim: '', kademe: [
      ['Kenarı kesildi. Sayfanın hepsi girecek.', 'Yarısı dışarda kaldı. Dört köşesi de sığsın.'],
      ['Yine kaydı. Elim donmuş, titriyor.', 'Çarşının yarısını kestim. Azıcık oynat.'],
      ['Bir sayfayı çekemedik! Nefes al, öyle bas.', 'Titreme artık. Köşeleri say: dört.'],
      ['Bank bile benden sabırlı.'] ], duzel: ['Hah. Bütün çarşı sığdı.'] },
    /* telsizi çok hızlı çeviriyor */
    hizli: { bek: 7, kim: N, kademe: [
      ['Yavaş çevir. Sesin üstünden geçiyorsun.', 'Bir an öttü, kaçırdın. Usul usul.'],
      ['Yine kaçtı! Radyo mu arıyorsun Acemi?', 'Fırıldak gibi dönme. Başım döndü burda.'],
      ['Dur! Bir yerde dur, dinle!'] ], duzel: ['Bak, yavaş olunca geldi.'] },
    /* uzun süredir bir şey bulamadı */
    dinle: { bek: 9, kim: N, kademe: [
      ['Cızırtıdan başka ses yok. Çarşıya doğru tut.', 'Bir şey duymuyorum. Telsizi azıcık yana gezdir.'],
      ['Hâlâ cızırtı. Ses incelince dur, bekle.', 'O yanda yok herhalde. Öbür yana dön.'],
      ['Acemi, çayım soğudu. Bul şunu.'],
      ['İyi. Ben de cızırtı dinlerim sabaha kadar.'] ], duzel: ['Hah, geldi. Çok şükür.'] },
    bekci: { bek: 0, kademe: [[[[B, 'Lay lay lom… Kim o? Türküyü mü dinliyon?'], [A, 'Kanalı şaşırdım. Sesin güzelmiş.'], [B, 'Sağ ol. İstek alırım.']]]] },
    curuk: { bek: 0, kademe: [[[['', 'Çürümüş. Kaç kış geçirmiş bu bank.'], [C, 'Benim kadar. O oturanı taşıdı, ben taşı.']]]] },
    pil: { bek: 0, kademe: [[[['', 'Pil bitiyor. Azıcık daha dayan.']]]] },
    kum: { bek: 0, kademe: [[[['', 'Altı boşalmış. Önce kum.'], [C, 'Taşı tutan taş değil, altındaki kumdur Acemi.']]]] },
    kos: { bek: 0, kademe: [[[[C, 'Ne koşuyon gece gece? Botların çarşıyı inletiyor.'], [A, 'Isınıyorum usta.']]]] },
    'bos-1': { bek: 0, kademe: [[[['', 'Seyrek ötüyor. Boş bu. Listede “dolu” yazıyor.']]]] },
    'bos-2': { bek: 0, kademe: [[[['', 'Bu da boş. Sabaha kamyon buna gelecek.'], [C, 'Ne mırıldanıyon orda?'], [A, 'Hiç usta.'], [C, 'Hiç iyidir.']]]] },
    'bos-3': { bek: 0, kademe: [[[['', 'Üçüncü boş. Sabah yine boşuna çekecekler.']]]] },
    'bos-4': { bek: 0, kademe: [[[['', 'Dördü de boş. Dördü de listede.']]]] },
    'dolu-1': { bek: 0, kademe: [[[['', 'Sık öttü. Ağzına kadar dolu. Listede yok.']]]] },
    'dolu-2': { bek: 0, kademe: [[[['', 'Bu da dolu. Listede bu da yok.']]]] },
    'yarim-1': { bek: 0, kademe: [[[['', 'Yarım. İki gün daha bekler bu.']]]] }
  },
  sohbet: [
    [[C, 'Burnuma kar kokusu geliyor.'], [A, 'Karın kokusu mu olur?'], [C, 'Dizimde başlar, burnuma çıkar.']],
    [[A, 'Usta, anahtarı masada unutmuşsun.'], [C, 'Unuturum ben. Yaşlandım.'], [C, '…Yeri gelince daha da unuturum.']],
    [[C, 'Bu bankta babam otururdu. Çay taşırdım ona.'], [C, 'Yedi yaşındaydım. Bank daha gençti.']],
    [[C, 'Müdür’e kızdın mı bugün?'], [A, 'Yok usta.'], [C, 'Yalanı da öğretemedik sana.']],
    [[A, 'Usta, soğukta pil çabuk mu biter?'], [C, 'İnsan da biter. Eldivenlerini çıkarma.']],
    [[A, 'Bu çarşı hiç uyumaz mı?'], [C, 'Uyur. Ama bi gözü açık uyur.']],
    [[C, 'Zehra Teyze börek yollamış. Depoda duruyor.'], [A, 'Kaç dilim?'], [C, 'Üçtü. …İki diyelim.']],
    [[C, 'Şu telsizi kapat desem?'], [A, 'Mandalı takılı ya usta.'], [C, 'Ha. Doğru. Kalsın.']]
  ]
};
