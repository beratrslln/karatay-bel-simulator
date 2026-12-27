// 5. görev, "Kar gecesi": Acemi direksiyonda ve yalnız. Arkasında telaşlı ambulans, kulağında saat sayan Nermin. Hatayı gören konuşur: çarpmayı arkadaki, kapatılan kapıyı telefona bakan, ezdiği arabayı kendisi.
// Ağız: tasarim/agiz.md. İpler: soğuk (sekizinci ölçer), liste ile harita, dönüşte üçgen. Ölçerlerin sayısı telsizde hiç söylenmez: büro "yedi" deyince soğukluk ondan doğar (tasarim/entrika.md).
const N = 'Nermin', AM = 'Ambulans', A = 'Acemi';
export default {
  kim: N,
  olay: {
    // ---- bıçak ----
    rogar: { kim: AM, bek: 5, kademe: [
      ['Aman! O ses neydi? Bıçak mı gitti?', 'Önünüzden kıvılcım çıktı. Rögara mı takıldınız?'],
      ['Yine mi rögar? Halkayı görünce kaldırsan ya!', 'Sarsıldık burda! Bıçağı azıcık kaldır, kurban olayım!'],
      ['Vay vay vay! Kapağı söküp götüreceksin şimdi!', 'Dişim kırılacak yahu! Kaldır şunu kapakta!'],
      ['Çal çal. Sokak da uyansın, beraber gidelim.', 'Demiyorum artık. Her kapağa bir selam ver.'] ], duzel: ['Hah, bunu duymadık. Hep böyle geç.', 'Ses yok. Elin alıştı.'] },
    kaldirim: { kim: AM, bek: 8, kademe: [
      ['Kaldırımı sıyırdın! Azıcık ortaya gel.', 'Taş sesi geldi. Bıçak kaldırıma değiyor.'],
      ['Yine kaldırım! Yolu mu genişleteceksin? Ortaya gel!', 'Yol iki metre solunda ya da sağında, taşın üstünde değil!'],
      ['Allah Allah! Bordür taşını da küredi götürdü!', 'Bırak kaldırımı! O yaya yolu, sen yaya mısın?!'],
      ['Belediyenin taşı, belediyenin bıçağı. Vur dur.'] ], duzel: ['Ortadan gidince ses de yok, bak.'] },
    yoldan: { bek: 9, kademe: [
      ['Üç Yedi, ekranda bahçeye girmiş görünüyorsun.', 'Nereye gidiyorsun Üç Yedi? Direklerin arasında kal.'],
      ['Bahçe kürenmez Üç Yedi! Yola dön!', 'Direkler yolun kenarı dedim ya. Çık ordan!'],
      ['Ambulans senin izini izliyor! İkiniz de çukura!', 'Yola dön artık! Bostan mı süreceksin sabaha kadar?'],
      ['Haritayı ters mi tutuyorsun? …Neyse. Yola.'] ], duzel: ['Hah, çizgiye girdin.', 'Yola döndün. Devam Üç Yedi.'] },
    aci: { kim: AM, bek: 10, ofke: 0.12, kademe: [
      ['Kar önünde birikiyor. Bıçağı yana çevir, döksün.', 'Bıçak düz durunca kar gitmiyor, bizle geliyor.'],
      ['Önüne dağ yaptın! Çevir şunu yana!', 'Düz tutma diyorum! Açı ver, aksın!'],
      ['Tüh! Kardan adamın gözü burnu eksik kaldı!', 'O bıçağın dönmesi süs değil, çevir artık!'],
      ['İt bakalım. Karaman’a kadar it.'] ], duzel: ['Bak nasıl dökülüyor. İşte bu.'] },
    yuksek: { kim: AM, bek: 9, ofke: 0.14, kademe: [
      ['Bıçak havada kalmış. Kar bize kalıyor.', 'Sen geçiyorsun, biz batıyoruz. İndir bıçağı.'],
      ['İndir şunu! Tekerin altı kar doldu!', 'Yukarda ne iş görür o? Rüzgâr mı kürüyorsun?'],
      ['Vay vay vay! Boş boş gidiyor! İndir diyorum!', 'Bıçağı indirmezsen inip elimle küreyeceğim!'],
      ['Gez sen. Biz arkada kar topu oynarız.'] ], duzel: ['İndirdi. Asfalt göründü.'] },
    alcak: { kim: '', bek: 9, ofke: 0.1, kademe: [
      ['Kıvılcım var. Yol kürenir, yontulmaz.', 'Ses asfalttan geliyor. Bir parmak yukarı.'],
      ['Yine kazıyorum. Sabaha bu yamayı da ben yaparım.', 'Bıçak eriyor. Müdür bunu maaştan keser.'],
      ['Bravo. Karı bıraktım, asfaltı kürüyorum.', 'Zehra Teyze’nin çukurunu ben mi açtım yoksa?'],
      ['Sorarlarsa: kar çok sertti.'] ], duzel: ['Bir parmak yetti. Ses kesildi.'] },
    yigin: { kim: AM, bek: 9, ofke: 0.1, kademe: [
      ['Kar duvarı bu. Geri al, hızlan, öyle gir.', 'İtmeyle gitmez. Gerilip vuracaksın.'],
      ['Yaslandın duvara, durdun! Geri al dedim!', 'Boşuna yakıyorsun mazotu. Geri çekil, gerin, vur!'],
      ['Tüh! Karla güreş tutuyor!', 'Omuz atma şuna! Geri al! Geri! Sonra bas!'],
      ['Bahara erir o. Bekleyelim bari.'] ], duzel: ['Yardın! Valla ortadan yardın duvarı!'] },
    patinaj: { kim: '', bek: 9, ofke: 0.1, kademe: [
      ['Teker boşa dönüyor. Buz bu, bağırınca tutmaz.', 'Gazı kökledikçe kaçıyor altımdan. Az bas.'],
      ['On iki ton. Bisiklet sürer gibi basıyorum.', 'Teker gidiyor, ben duruyorum. Güzel hesap.'],
      ['Bravo. Durduğum yerde Meram’a vardım.', 'Buzu parlatmaya mı geldim ben?'],
      ['Tamam. İnadım bitti. Yavaş.'] ], duzel: ['Az gaz, çok yol. Öğrendim artık.'] },
    // ---- insanlar ----
    kapi: { bek: 4, ofke: 0.14, kademe: [
      ['Şimdi biri aradı. Kapısının önünü karla kapatmışsın.', 'Telefon geldi Üç Yedi. “Kapımı kim gömdü?” diyor.'],
      ['Yine aradılar! Akşamdan kürümüşler orayı!', 'Açılmış kapının önüne kar dökme! Öbür yana çevir!'],
      ['Telefon susmuyor! Herkesi evine mi gömeceksin?', 'Yeter artık! Sabah bu insanlar nerden çıkacak?!'],
      ['Telefonun fişini çektim. Döke döke git.', 'Hiçbir şey demiyorum. Bahara kapı açılır.'] ], duzel: ['Bu kapı açık kaldı. Aramadılar, ordan biliyorum.', 'Hah. O evden ses yok. İyi bir şey bu.'] },
    araba: { kim: '', bek: 6, ofke: 0.1, kademe: [
      ['Arabaydı o. Şimdi tepe oldu.', 'Arabanın üstünü örttüm. Üşümez artık.'],
      ['Bir araba daha gitti. Adam sabah arar da bulamaz.', 'Karı arabalara değil, boş yana dökeceksin Acemi.'],
      ['Sokakta araba kalmadı. Hepsi kar altında.', 'Bravo. Otopark değil, börek yaptım.'],
      ['Baharda bulurlar. Plakayı da okurlar.'] ], duzel: ['Bu arabayı kurtardım. Bir tane bir tanedir.'] },
    // ---- ambulans ----
    geride: { kim: AM, bek: 12, ofke: 0.16, kademe: [
      ['Bizi geride bıraktın! Azıcık bekle.', 'Işığını kaybettim. Yavaşla hele.'],
      ['Kaçma diyorum! İzin kapanıyor arkanda, gömüldük!', 'Yarışmıyoruz! Beraber gidiyoruz, beraber!'],
      ['Dur kurban olayım dur! Sensiz bir karış gidemem!', 'Vay vay vay! Arkana bir bak yahu, arkana!'],
      ['Git sen. Bebeği de sen doğurtursun.', 'Kara gömüldük. Şimdi bir çay iyi giderdi.'] ], duzel: ['Yetiştik. Böyle, göz göze gidelim.', 'Işığın göründü. Oh.'] },
    dur: { kim: AM, bek: 9, ofke: 0.16, kademe: [
      ['Niye durduk? Yol mu bitti?', 'Durma, motor soğuyor. Ben de.'],
      ['Önümde dikildin kaldın! Yürü hele!', 'Sen durunca ben de duruyorum! Geçemem ki!'],
      ['Kurban olayım yürü! İçim içimi yedi burda!', 'Bak korna çalarım! Gecenin üçünde çalarım!'],
      ['İyi. Buraya doğumhane kuralım.', 'Siren var, ışık var, yol yok.'] ], duzel: ['Yürüdü! Dayanın, geliyoruz.'] },
    geri: { kim: AM, bek: 6, kademe: [
      ['Dur! Geri gelme, burdayım!', 'Burnumun dibindesin! İleri, ileri!'],
      ['Geri gelme diyorum! Ambulans bu, minder değil!', 'Aman! Az kaldı bizi de kürüyecektin!'],
      ['Yol önünde Üç Yedi, ben arkandayım! Karıştırma!'],
      ['Sigortası var. İçindekinin yok.'] ], duzel: ['İleri gitti. Dizimin bağı çözüldü.'] },
    yavas: { bek: 24, ofke: 0.08, kademe: [
      ['Üç Yedi, bu hızla bebek okula başlar.', 'Azıcık hızlan Üç Yedi. Evden yine aradılar.'],
      ['Üç Yedi. Saat işliyor.', 'Sancı sıklaşıyor diyorum, sen yol süslüyorsun!'],
      ['Üç Yedi! Ben burda saat sayıyorum, sen kar!', 'Hadi artık! Sayacak dakikam kalmadı!'],
      ['Hiçbir şey demiyorum. Saate bakıyorum.'] ], duzel: ['İşte bu hız. Böyle git.', 'Tamam Üç Yedi, dakika kazandın.'] },
    // ---- buz: tuz ve halat ----
    tuzsuz: { kim: AM, bek: 0, kademe: [
      ['Kayıyoruz! Tuz atmadın, rampa cam gibi!', 'Tutmuyor! Tuz yok bunun altında, kayıyoruz!'],
      ['Yine kayıyoruz! Tuzsuz çıkılmaz buraya!'], ['Buz pateni mi bu?! Kaydık yine!'] ] },
    'tuz-az': { kim: AM, bek: 0, kademe: [
      ['Tuz yarıda bitti! Gerisi ayna, kayıyoruz!', 'Boş yer bırakmışsın! Tam ordan kaydık!'], ['Yine boş yer! Kayıyoruz!'], ['Serptin mi, elinden mi düştü?! Kaydık!'] ] },
    'tuz-bos': { kim: '', bek: 8, ofke: 0.06, kademe: [
      ['Burda buz yok. Tuzu boşuna döküyorum.', 'Rampa ilerde. Tuz da az.'],
      ['Turşu mu kuruyorum ben bu yola?', 'Kasa boşalıyor, buz daha gelmedi.'],
      ['Bravo. Rampaya selam kalacak.'] ], duzel: ['Tuz yerini buldu. Çıtırdıyor.'] },
    halat: { kim: AM, bek: 4, kademe: [
      ['Yavaş! Halat ötüyor, kurban olayım!', 'Asılma! Ağır ağır, usul usul!'],
      ['Yavaş dedim ya! Halat bu, sakız değil!', 'Gaza basma diyorum! Biz burda zıplıyoruz!'],
      ['Kopacak! Kopacak şimdi! Bırak gazı!', 'Vay vay vay! At mı kişnetiyorsun? Yavaş!'],
      ['Kopar bu. Ben gözümü yumuyorum.'] ], duzel: ['Hah böyle. Su gibi geliyoruz.'] },
    'halat-kopdu': { kim: AM, bek: 0, kademe: [
      ['Halat koptu! Kayıyoruz, kayıyoruz!'], ['Yine koptu! Rampanın dibindeyiz yine!'],
      ['Üç halat yedin! Gaza değil, sabra bas!'], ['Halat da bitti, laf da. Yavaş çek yahu.'] ] },
    // ---- yerde ----
    bos: { bek: 22, ofke: 0.08, kademe: [
      ['Üç Yedi, ses ver. Uyudun mu orda?', 'Üç Yedi, hat açık mı? Kıpırdamıyorsun ekranda.'],
      ['Durma Üç Yedi. Kar üstüne yağıyor.', 'Hadi artık. Soğuk seni bekler, iş beklemez.'],
      ['Üç Yedi! Kardan adam mı oldun?!', 'Bak söylenirim! Benimki Cemal Usta’nınkine benzemez!'],
      ['İyi. Dikil orda. Ben de çay koyayım.'] ], duzel: ['Hah, ekranda kıpırdadın.'] },
    uzak: { bek: 26, ofke: 0.1, kademe: [
      ['Üç Yedi, yanlış yana yürüyorsun. İş arkanda kaldı.', 'Dön hele. O yanda kardan başka bir şey yok.'],
      ['Gece gece gezinti mi bu? Dön artık!', 'Kar derin o yanda. Kaybolursan kim arayacak?'],
      ['Üç Yedi! Ayak izin bile geri dönmek istiyor!'],
      ['Git git. İzinden bulurum sabah.'] ], duzel: ['Döndün. İyi.'] },
    // ---- an: hata değil ----
    ilk: { kim: AM, bek: 0, kademe: [['Asfaltı gördüm! Üç saattir ilk kez!']] },
    'yigin-gecdi': { kim: AM, bek: 6, kademe: [['Vay! Kar ikiye ayrıldı, ortasından geçtik.', 'Böyle yarılır işte. Eline sağlık.']] },
    iyi: { bek: 55, kademe: [
      [[AM, 'İzin tertemiz. Şeritten gider gibiyim.'], [N, 'Üç Yedi, iyi gidiyorsun. Şımarma, saat işliyor.']],
      [[[AM, 'Bu yolu böyle hiç görmedim. Halı gibi.'], [A, 'Kara basmadan gidersin.']], [N, 'İki dakika kazandın Üç Yedi. Ben saydım.']] ] },
    'tuz-iyi': { kim: AM, bek: 0, kademe: [[[[AM, 'Tuttu! Teker çıtır çıtır! Tuz mu attın sen?'], [A, 'Kasada yarım çuval kalmış.'], [AM, 'O yarım çuvala kurban olayım!']]]] },
    'tuz-bitdi': { kim: '', bek: 0, kademe: [['Tuz bitti. Kasa tın tın.']] },
    // ---- dönüş: raylara eğilen ağaç ----
    silk: { kim: '', bek: 5, ofke: 0.08, kademe: [
      ['Yarıda bıraktım. Bir avuç daha indi ensemden içeri.', 'Bırakınca dal geri geldi. Suratıma.'],
      ['Ensemden girdi, çizmemden çıktı. Bırakmayacaksın.', 'Dal silkeleniyor, ben de silkeleniyorum.'],
      ['Bravo. Ağaç kurtuldu, ben gömüldüm.'] ], duzel: ['Hafifledi. Bir nefes aldı sanki.'] },
    cizgi: { kim: '', bek: 5, ofke: 0.06, kademe: [
      ['Yarım çizgi. Üçgen dediğin yarım olmaz.', 'Elim dondu, tebeşir kaydı. Baştan.'],
      ['Gören de solucan çizmiş der. Bırakmadan çek.', 'Üç kenar. İlkokulda da burda takılırdım.'],
      ['Tebeşir dayandı, ben dayanamadım. Hadi.'] ], duzel: ['Üç kenar, bir nokta. Oldu.'] }
  },
  sohbet: [
    [[AM, 'Ben bu yolu her gün giderim.'], [AM, 'Kar yağınca Karatay başka şehir oluyor.']],
    [[N, 'Seninkiler çalışıyor Üç Yedi. Listeyi onlardan yazıyorum.'], [A, 'Hepsi mi?'], [N, 'Hepsi. Biri çok üşüyor, onu da yazıyor.']],
    [[N, 'Uyku tutmazsa bu kanalı dinliyorum ben.'], [N, 'Bip, bip. Şehir nefes alıyor sanki.']],
    [[AM, 'Sen hep böyle az mı konuşursun?'], [A, 'Yola bakıyorum.'], [AM, 'İyi. Bak. Konuşma.']],
    [['', 'Kar her şeyi örtüyor. Çukuru da, çizgiyi de.'], ['', 'Defteri örtemiyor.']],
    [[N, 'Bu bebek benim nöbetimde üçüncü.'], [N, 'Biri Yarma’dan geldi, traktörün römorkunda.']],
    [[AM, 'Adını ne koyacaklar acaba?'], [A, 'Kar.'], [AM, 'Olmaz öyle ad.'], [A, 'Olur.']]
  ]
};
