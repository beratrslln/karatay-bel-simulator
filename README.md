# Konya Simülasyonu

Tarayıcıda oynanan 3B Konya oyunu. Üç kipi vardır: **Canlı Karatay** (hikâye: belediyede sahada çalışan bir işçinin projesi), **Online** (arkadaşlarla aynı şehirde) ve **Serbest** (Konya'nın üzerinde jet uçuşu). Şehir gerçek ölçüsündedir (1 birim = 1 metre): arazi, yollar, binalar ve pistler gerçek harita verisinden kurulur; Mevlana Müzesi, Alaeddin Tepesi, Karatay Belediyesi gibi yapılar fotoğraflara bakılarak tek tek modellendi.

## Çalıştırma

```powershell
npm start
```

Sonra tarayıcıda http://localhost:5190 açılır. Kurulum ve internet gerekmez, yalnızca Node.js 22 yeter. Aynı ağdaki telefondan `http://<bilgisayarın adresi>:5190` ile girilebilir; oyun telefonda yan (yatay) oynanır.

Testler: `npm test`. Ağ denemeleri (`test/oda-dayanik.test.js`) zaman ölçer; bilgisayar meşgulken kalırsa tek başına yeniden çalıştırılır.

**Dosya eklenince, silinince ya da değişince `npm run liste` çalıştırılır.** Bu komut `public/dosyalar.js` içindeki dosya listesini ve sürümü yeniler. Oyuncunun tarayıcısı yeni sürümü buna bakarak anlar.

## Tam ekran, yükleme, internetsiz oynama

- Telefonda "Tam ekran" düğmesi oyunu yan ve tam ekran açar. iPhone'da Safari sayfaya tam ekran izni vermez; orada "Ana Ekrana Ekle" ile açılınca tam ekran olur.
- "Telefona yükle" düğmesi oyunu uygulama gibi kurar. Android bunun için **https** adres ister: bilgisayarda `localhost` ile olur, telefondan `http://192.168…` ile olmaz.
- Oyun bir kez açıldıktan sonra internet ve sunucu olmadan da açılır (`public/cevrimdisi.js`). Birlikte oynamak için sunucu gerekir.

## Yenileyince

- İlk açılışta kurulan şehir (yapılar, dokular, binalar, yollar, ağaçlar) tarayıcıda saklanır (`js/hazir.js`, IndexedDB). Sonraki açılışlar bunu okur: deneme bilgisayarında "En gerçekçi" kalitede ilk açılış yaklaşık 47 sn, sonrakiler 25 sn sürer. Kayıt şehrin damgasına (`DUNYA`) bağlıdır: şehrin dosyaları değişince bir kez yeniden kurulur, hikâye, ses ya da menü değişince kalır. İlk kuruluşta bir yapının dokuları ekran kartında sıkışırken sıradaki yapı kurulur (`js/sikistir.js`).
- Oyuncu menüye değil kaldığı yere döner: uçuş, tur, yarış, yapı gezme, yürüyüş ve oda (`js/devam.js`). Kayıt o sekmede durur, 45 dakika geçerlidir.
- F5 oyunda sayfayı hemen yenilemez; yeni sürüm yoksa sorar, 3 sn içinde ikinci basış yeniler.

## Birlikte oynama

Menüdeki **Online → Şehre gir** ortak şehre koyar: yeri olan en kalabalık şehre (8 kişi), yoksa yenisine. Herkes yürüyerek, semtinde ya da son kaldığı yerde başlar; haritadan yer değiştirilmez, araba ehliyet ister, uçak havaalanında durur. Saat herkes için kendi akar: bir oyun günü 72 gerçek dakikadır (`js/gun-akis.js`). Yeni oyuncu 100 TL ile başlar, dört kısa ilk gün görevi vardır (`js/kariyer-kural.js` ILK).

On bir caminin içine girilir; namaz içeride, safta kılınır (kapı önleri `node araclar/mekan-yer.mjs` ile denetlenir). Kapı yaklaşınca açılır, içeride koşulmaz ve zıplanmaz, müzik susar; ezan okununca cemaat kapıdan tek tek gelip safa durur, kadın karakter kadınlar mahfilinde kılar, şadırvanda abdest alınabilir. Vakit dışında da, serbest gezide de gezilir. Yedi etliekmek lokantasının içine girilir: boş masaya oturulur ya da kasadan söylenir, usta hamuru açar, fırına verir, garson tahtayla getirir, dilim dilim yenir. Yerleri ve üç iç düzen `js/firin-kural.js`, zaman akışı `js/firin-akis.js`, içi `js/firin-ic.js`, oyundaki hâli `js/firin-oyun.js`, dış yapıları `js/yapilar/firin*.js` dosyalarındadır (kapı önü döşemesi de oradadır; değişince `npm run doseme`). İçerideyken duvarın ardındaki yer adları ve uçak işareti yazılmaz. Parası olmayan içeride yardım eder: un, odun ve iki masaya servis. Ezan beş vakit, oyunun saatine göre okunur.

**Bosna Hersek Mahallesi** (`js/bosna.js`) kuzeydedir, Selçuk Üniversitesi kampüsü onun üstündedir. Meydanda üç dükkâna girilir (`js/bosna-oyun.js`): Site Bosna'nın altındaki dürümcü ve çay evi, Kıvılcım'ın teraslı kafesi. Masaya oturulup sipariş verilir, çalışan hazırlar, garson tepsiyle getirir, yudum yudum içilir. Saat 20.00-01.00 arasında kırmızı parkeli meydanda davul zurnayla halay kurulur (yatsı ezanında ara verilir): **E** ile sona eklenilir, adımlar ve müzik herkeste aynı saatten yürür, 45 saniye oynayana saatte bir 10 deneyim verilir (`js/halay-durus.js`). Beş tramvay durağı arasında 20 TL'lik biletle geçilir. Zayıf telefonda aynı duruşları sade kişiler yapar (`js/sade-durus.js`), dükkânda daha az müşteri oturur.

**Arkadaşınla oyna** ile özel oda kurulur (burada uçmak da serbesttir), 4 harfli kod ya da bağlantı gönderilir. Bir odada en çok 8 kişi olur. Aynı ağda herkes `http://<bilgisayarın adresi>:5190` adresinden girer; farklı yerlerden oynamak için sunucunun internette yayında olması gerekir.

Arkadaşın arabasına ya da uçağına yolcu olarak binilir: yanına yürünüp **Enter** (telefonda düğme) ya da oda listesindeki **Aracına bin**; liste düğmesi araç giderken ve havadayken de çalışır. Arabada 3, spor arabada 1, jette ve eğitim uçağında 1, yolcu uçağında 7 yolcu yeri vardır. **C** koltuk, arkadan ve kanattan bakışı değiştirir. Araç durunca inilir; havada **Kendi uçağına geç** arkadaşın yanında uçmaya başlatır.

- **Düzen:** oyuncu kendi uçağını beklemeden sürer, durumunu saniyede en çok 30 kez yollar; ötekiler kısa bir payla geçmişten, aradaki noktalar doldurularak çizilir. Pay hattın titremesine göre kendini ayarlar.
- **Uçak türü:** paket büyümez, tür dönüş dördeyinin boyunda taşınır (`oda-paket.js`). Ötekiler o uçağın sade modelini görür; eski sürümdeki oyuncu NF-5 görür.
- **Yol:** oyuncular önce doğrudan bağlanmayı dener (WebRTC), olmazsa sunucu üzerinden oynanır. Doğrudan yolda oyuncuların internet adresi birbirine görünür. `sunucu.mjs` bunun için aynı kapıda UDP üzerinden STUN yanıtı da verir; TURN yoktur.
- **Çarpışma:** jet jete, jet yayaya, yaya yayaya. İki taraf da kendi ekranında hesaplar, sonuç bildirimle eşlenir. Odada düşen uçak düştüğü yerin üstünde yeniden doğar.
- **Kopma:** yer 90 sn saklanır, oyuncu aynı numarayla döner. Yavaş hatta eski durumlar atlanır, görüntü geride kalmaz.
- **Deneme:** `node araclar/oda-bot.mjs oda=KOD hareket=yanyana` odaya bot sokar (`daire | oyna | takip | carpis | yuru | kos | in-yuru | araba | tram`; `araba` için `b=0|1 renk=#c9222a`, `tram` için `no=3`), `node araclar/ag-bozucu.mjs hedef=localhost:5190 kapi=5191 ag=mobil kopma=20` kötü hat kurar.
- **Yarış ve saklambaç:** duraklat menüsündeki **Yarış ve saklambaç** ya da `J`. Odada açılınca herkese 20 saniyelik çağrı gider, `J` ya da Katıl ile girilir. Bot: `node araclar/oyun-bot.mjs oda=KOD`.

Yayınlarken: sunucu WebSocket (`/oda`) desteklemelidir, yalnız dosya sunan barındırma yetmez. Doğrudan yol için aynı numaralı UDP kapısı da açılmalıdır; kapalıysa oyun sunucu yoluyla sürer.

## Kariyer ve cep telefonu

Odaya ilk girişte takma ad, karakter ve semtle bir kart çıkarılır; gerçek ad, e-posta, yaş istenmez. Küfürlü takma ad kabul edilmez (`js/ad-suz.js`). Başlangıç işleri (yaya kurye, temizlik, park bahçe) herkese açıktır, 3. seviyede ehliyetle taksicilik ve arabalı kurye; iş makinesi belgesiyle çöp kamyonu, yol tamiri ve kış bakımı; uzmanlık belgesiyle otobüs şoförlüğü ve ambulans açılır. İki belge de kısa bir sürüş sınavıyla alınır. Pilot ve ekip şefi "yakında" görünür. Telefon **F**, işaretli yerde iş **E**. Hikâyede kariyer yoktur.

- **Kurallar:** `js/kariyer-kural.js` (ücret, seviye, meslek, kıyafet); sunucu ile oyun aynı dosyayı okur. Parayı, süreyi ve yeri sunucu denetler (`kariyer.mjs`).
- **Kayıt:** SQLite, `kayit/kariyer.db` (yeri `KARIYER` ortam değişkeniyle değişir). Yayındaki kapsayıcının diski geçici olduğu için kopyası Azure Blob deposunda durur (`kariyer-depo.mjs`, `KARIYER_DEPO`): açılışta indirilir, değişiklik oldukça 15 saniyede bir ve kapanışta yüklenir. Sunucu aniden çökerse en çok son 15 saniye kaybolur. Aynı anda tek sunucu yazar (blob kirası); depoya ulaşılamazsa kariyer kapalı kalır, boş kayıtla başlanmaz. Haftanın her günü için bir eski kopya (`.yedek0`-`.yedek6`) durur; silinen profil bunlardan en geç o günün kopyası yenilenince çıkar. Depo bir kez kurulur: `node araclar/yayinla.mjs --kayit`.
- **Görev yerleri:** `kariyer-yer.bin`, cadde kaldırımlarından `node araclar/kariyer-yer.mjs` ile çıkarılır; harita verisi değişince yeniden çalıştırılır.
- **Canlandırılan işler:** adımları, süreleri ve araçları `js/is-kural.js` (sunucu da okur), yönetimi `js/is-oyun.js`, yaya işleri `js/is-sahne.js`, araçlı işler `js/is-yol.js`, otobüs `js/is-otobus.js`, ambulans ve sedye `js/is-ambulans.js`, iş araçları `js/is-arac.js`, elde taşınanlar `js/is-esya.js`, duruşlar `js/is-durus.js`, alet sesleri `js/is-sesi.js` (hikâyenin iş seslerini çalar). Yerleri `is-yer.json` (`node araclar/is-yer.mjs`), vardiyayı `is-gorev.mjs` kurar. Araçlar ve aletler hikâyedekilerdir; araç işle gelir, iş bitince kalkar.
- **Tramvay bileti:** durakta **E** ile gidilecek yer seçilir, peronda kapının açılacağı yer işaretlenir, tramvaya o kapıdan binilir, kart okutulur, inilecek durak söylenir (`js/is-tram.js`). Bilet penceresindeki "Durağa kadar hızlı git" beklemek istemeyen içindir.
- **Örnek alınan düzen:** [QBCore](https://github.com/qbcore-framework/qb-core), [qb-phone](https://github.com/qbcore-framework/qb-phone), [NPWD](https://github.com/project-error/npwd), [ox_core](https://github.com/overextended/ox_core). Yalnız fikirleri alındı, kodları kopyalanmadı.

## Oyun

Ana menüde altta üç kart vardır: **Hikâye**, **Online**, **Serbest**. Arkadaki büyük resim seçili karta göre değişir: Hikâye’de sıradaki görevin sahnesi, Online’da üstünden iki uçak geçen on yer sırayla, Serbest’te seçilen uçak. Resimler geceden gündüze döner; Ayarlar’daki "Menüde gün doğuşu" bunu kapatır, bilgisayar yetişemezse kendiliğinden kapanır. Fare, dokunma, klavye okları ya da oyun koluyla gezilir. Hikâye, bırakılan görevden sürer; biten görevin sahneleri yeniden izlenebilir. Hikâye dokuz görevdir; sonunda bütün şehri Canlı Karatay haritasından yönettiğin serbest oyun açılır. Arabada **T** radyo kanalını değiştirir. **Serbest** kipte uçağını menüden seçersin:

- **Şehir turu:** otomatik pilotla ya da elle simge yapıların üstünden geçilir, her yapının bilgi kartı açılır.
- **Yapıları gez:** kamera her yapının çevresinde döner. "Konuma git" oyuncuyu yaya olarak o yapının önüne koyar (`yaya.js` `onu`).
- **Uçaklar:** gösteri jeti (NF-5), yolcu uçağı, pervaneli eğitim uçağı ve gece jeti. Seçim saklanır (`ayar.ucak`). Her birinin sürati, dönüşü, kalkış hızı, motor sesi ve kamera uzaklığı ayrıdır. Yolcu uçağında **C** burundan bakar, eğitim uçağında gösterge paneli çalışır. Kol uçuşu jetlerledir: yolcu ya da eğitim uçağı seçiliyken gösteri NF-5 ile uçulur. Hikâyede uçak değişmez. Çizim yükü hiçbirinde NF-5'i geçmez.
- **Serbest uçuş, gösteri uçuşu, zaman yarışı, Konya'ya iniş.**
- Günün saati güneş sürüklenerek, hava düğmelerle seçilir.

Önemli yerler `js/yapi-liste.js` içindedir. Şehrin doğu ucundaki sınır Konya Bilim Merkezi'dir; daha uzağa yeni yapı eklenmez. Batıda Akyokuş ve Necmettin Erbakan Üniversitesi Köyceğiz Yerleşkesi vardır.

Tuşlar menüdeki "Tuşlar" penceresindedir. Klavye, fare, dokunma ve oyun kolu desteklenir.

- **Kolay** kumandada (varsayılan) sağa / sola basınca uçak döner, bırakınca düzelir; sürat yalnız gaza bağlıdır (115–470 km/sa, art yakıcıyla 720). **Gerçekçi** kumanda jetin kendi uçuşudur. Gösteri uçuşunda takla ve tono için iki kipte de serbest kumanda kalır.
- **H** havada asılı bırakır: yerinde döner, yükselir, alçalır, yana kayar. Yerdeyken dikine kaldırır.
- **Enter** yere inince uçaktan indirir, uçağın yanındayken geri bindirir. Yürürken W A S D yürütür, fare baktırır, Shift koşturur, Boşluk zıplatır. Kamera kişiyi arkadan izler; **C** ya da kamera düğmesi gözden bakışa geçirir. Telefonda soldaki çubuk yürütür, ekranı sürüklemek baktırır; **Koş** basılı tutulduğu sürece koşturur, çubuk tutulurken sağdaki tuşlar da çalışır. Tuşa basan parmağı kaydırmak da baktırır.
- **Araba:** yürürken kenarda park etmiş ya da trafikte duran bir arabanın yanında **Enter** ile binilir. W gaz, S fren ve geri, A D ya da oklar direksiyon, Boşluk el freni, C kamera (arkadan, kaputtan, sürücü gözü), K korna, T radyo kanalı; durunca Enter ile inilir. Telefonda solda yatık direksiyon, sağda Fren ve Gaz pedalı, Korna ve El freni vardır; parmak kaldırılmadan gazdan frene kayılır. Oyun kolunda sağ tetik gaz, sol tetik fren, B el freni. Önemli yerlerin yanında park etmiş spor arabalar da vardır.
- **Tramvay:** durakta kapısı açık tramvayın yanında **Enter** (telefonda "Tramvaya bin") ile binilir, kapı açıkken aynı tuşla inilir. İçeride W A S D ile yürünür, körükten öteki bölüme geçilir, koltuk yanında Boşluk oturtur ve kaldırır. Üstte sıradaki durak yazar. Tramvaylar tarifeyle yürür, odadaki herkes aynı tramvayı aynı yerde görür.
- **M** ayrı harita ekranını açar: caddeler, sokak adları, tramvay, önemli yerler, otobüsler ve uçağın yeri. Üstteki hat numaraları (52, 53, 86, 30, 29, 65, 87) hattı seçer: güzergâhı ve durakları çıkar. Otobüse dokununca sıradaki durağı, durağa dokununca oradan geçen hatlar ve geliş süreleri yazar; yeniden dokununca kalkar. "Durağa git" oyuncuyu kaldırıma koyar (oda dışında saat ileri alınır, otobüs 25 sn sonra gelir), "Bu hattı sür" otobüsü durağa getirir: o duraktan yönün sonuna kadar bütün duraklara uğranır. Ortak şehirde ışınlanma yoktur; durak hedef yapılır, otobüs İşler'den sürülür. **Haritada bir yere tıklayınca** iğne dikilir: "Burada yürü" oyuncuyu tam o noktaya koyar (bina içiyse yanındaki boş yere, uçak da en yakın boşluğa), "Buradan uç" uçağı o noktanın üstünde havada asılı başlatır. Çift tıklamak beklemeden orada başlatır: uçarken uçakla, yürürken ve menüden yaya olarak. Yarışta ve öteki görevlerde yer değiştirilmez.

## Görüntü kalitesi

Oyun duraklayınca görüntü ekranda kalır ama yeniden çizilmez; menünün arkası saniyede en çok 30 kare çizilir, böylece ekran kartı boşa ısınmaz. Ayarlarda beş düzey vardır: Çok hafif, Hızlı, Dengeli, Yüksek, En gerçekçi. "Kendiliğinden" seçiliyse telefonda ekran kartının adına ve açılışta ölçülen hıza göre karar verilir (`js/duzey.js`); sonuç saklanır, bir sonraki açılışta geçerli olur. Çok hafif düzeyde şehir birkaç büyük ağda çizilir (`js/hafif-dunya.js`) ve görüntü 30 karede sabitlenir; Hızlı ve Çok hafifte uzaklıklar da kademe kademe iner. Adresin sonuna `?hiz` eklenince kare hızı, işlemci ve ekran kartı süresi ekranda yazar. Avlu, bahçe ve otopark ayrıntısı Dengeli ve üstünde çizilir. En gerçekçi düzeyde ortam gölgesi, hacimli bulut, ışık taşması ve zamansal kenar yumuşatma çalışır. Kare hızı düşerse iç çözünürlük kademe kademe iner, rahatlayınca geri çıkar (`oyun.js` içindeki `KADEME`). Yüksek ve Dengeli düzeyde yalnız çözünürlük iner, ayrıntı ve uzaklık değişmez. Dengeli ile Yüksek arasında ve En gerçekçi açılmışken aşağı ve geri geçişte (bilgisayarda Yüksek seçiliyken de şehir En gerçekçi'ye hazır kurulur: `duzey.js` `kurulus`) düzey seçildiği an değişir: şehir yerinde kalır, yalnız çözünürlük, gölge haritası, görüş uzaklığı, ağaç ve trafik değişir (`duzey.js` `canliMi`, `oyun.js` `kaliteCanli`). Öteki geçişler Ayarlar kapanırken uygulanır: son kare ekranda kalır, şehir yeni düzeyle kurulur ve kaldığın yerden sürer (`kaliteUygula`). En gerçekçi düzeyde kare hızı düşerse uçarken, yürürken ve arabada yalnız iç çözünürlük iner (`kademeSec`). Sonradan görünen her nesnenin gölgelendiricisi önceden derlenir (`arac.js` `ondenDerle`), ilk görünüşte ekran donmaz.

## Dosyalar

| Yer | Görev |
| --- | --- |
| `public/index.html`, `oyun.css`, `arayuz.css`, `js/oyun.js` | Sayfa, görünüm, oyun döngüsü, kameralar |
| `js/acilis.js`, `menu.js`, `menu-sahne.js`, `menu-resim.js`, `resimler.js`, `akis.js`, `gun.js` | Açılıştaki resim geçişleri; üç kartlı ana menü ve arkasındaki geceden gündüze dönen resimler (`public/medya/saat/`, telefon için `k/`), görev ve uçuş listeleri; menü resimleri (`public/medya/`, hepsi oyundan çekildi); yazıların oturuşu; saat seçimi |
| `js/mini-harita.js`, `yer-adi.js` | Oyun içi küçük harita; bulunulan sokağın adı |
| `js/ucus.js`, `otopilot.js`, `kumanda.js`, `parmak.js` | Uçuş fiziği (gerçekçi ve kolay), asılı kalma, otomatik pilot, tuş / dokunma (aynı anda birden çok parmak) / oyun kolu |
| `js/yaya.js` | Yürüyüş: adım, zıplama, bina ve yapılara çarpma, haritada seçilen noktaya en yakın boş yer |
| `js/harita.js` | Ayrı harita ekranı. Sokak adları `veri/adlar.json` içindedir, `araclar/ad-hazirla.mjs` üretir |
| `js/gorev.js`, `bilgi.js` | Görevler ve bilgi kartları |
| `js/ekran.js` | Uçuş göstergesi, yön haritası, öteki oyuncuların adları |
| `oda.mjs`, `stun.mjs`, `sunucu.mjs` | Oda sunucusu, doğrudan bağlantı yardımı, dosya sunucusu |
| `js/oda-ag.js`, `oda-dogrudan.js`, `oda-paket.js` | Bağlantı, saat eşleme, ara doldurma; WebRTC; paket biçimi |
| `js/oda-oyun.js`, `oda-ekran.js`, `oyuncular.js`, `carpisma.js` | Odanın oyuna bağlanması, oda penceresi, öteki uçak ve pilotlar, çarpışma |
| `js/hazir.js`, `devam.js`, `cevrimdisi.js`, `dosyalar.js` | Hazır şehir kaydı, kaldığın yer, internetsiz açılış, dosya listesi ve sürüm |
| `js/zemin.js`, `yuzey.js`, `yuzey-isci.js` | Arazi; kaldırım, avlu, otopark, çim ve toprak yüzeyler |
| `js/sehir.js`, `sehir-isci.js`, `uzakyol.js`, `altgecit.js` | Binalar, yollar, köprüler, alt geçitler, çevre yolları |
| `js/kume.js`, `eleme.js`, `kalabalik.js` | Görünmeyeni çizmeme: üçgenler yerine ve yönüne göre kümelenir; görüş dışında, arkası dönük ya da bina arkasında kalan küme çizilmez. Meydandaki kişiler tek tek elenir |
| `js/sivil.js`, `sivil-isci.js`, `sivil-davranis.js`, `sivil-golge.js`, `veri/sivil.bin` | Şehrin insanları: kışlık ve ılık giyimli 16 kişi, duruşları, yürüyüşleri ve yerdeki gölgeleri. Hepsi oyunun kendi üretimidir. Dosya işçide açılır, ekran kartına parça parça gider; gelene dek `insan.js` içindeki sade kişiler görünür |
| `js/gezinti.js`, `veri/kaldirim.bin` | Meydanda ve çarşının kaldırımlarında yürüme: yalnız, ikili ve üçlü gezerler; birbirine, duvara ve arabaya girmezler. Yol verisi (`veri/yol.bin`) değişince `npm run kaldirim`, ardından `npm run liste` çalıştırılır |
| `js/cephe.js`, `cephe-katman.js`, `cephe-isci.js` | Bina cepheleri (pencere, balkon, dükkân, çatı) |
| `js/agac.js`, `mezar.js` | Ağaçlar, mezarlıklar |
| `js/gok.js`, `bulut.js`, `atmosfer.js`, `goruntu.js` | Gökyüzü, bulut, ışık, sis, gölge ve görüntü işleme |
| `js/araba-oyun.js`, `araba.js`, `araba-dunya.js`, `yolyuzey.js` | Araba: biniş, kamera, inme; sürüş (Rapier araç denetleyicisi); çarpışma dünyası; yol, köprü ve alt geçit yüksekliği. Fizik ilk kez bir arabaya yaklaşınca yüklenir. `yolyuzey.js` içindeki yol yüzeyini yürüyen kişi, görev araçları ve ara sahneler de kullanır: yürüyüş açılınca arka planda kurulur |
| `js/doseme.js`, `veri/doseme.bin` | Yapıların önündeki taş, basamak ve sahaların araziden yüksekliği: yürüyen kişi ve hikâye buna basar, arabalar basmaz. Yapı modeli, meydan ya da arazi değişince `npm run doseme` (yaklaşık 1 dakika), ardından `npm run liste` çalıştırılır; değişikliği `test/doseme.test.js` yakalar |
| `js/araba-model.js`, `araba-oteki.js`, `public/model/` | Binilen Prius ve spor araba; odadaki ötekilerin arabaları. Dosyaları `araclar/araba-hazirla.mjs` hazırlar |
| `js/oda-yolcu.js` | Odadaki arkadaşın aracında yolculuk: koltuk, kamera, inme. Ağda yalnız kimin aracında olunduğu yollanır, yer sürücünün çizilen yerinden bulunur |
| `js/arkadan.js` | Serbest ve online yürüyüşte arkadan bakış: omuz kamerası, duvara girmeyen uzaklık, gittiği yöne dönen kişi |
| `js/ic-mekan.js`, `ic-plan.js`, `ic-orgu.js`, `ic-malzeme.js` | Girilebilen yapıların iç mekân motoru: yaklaşınca oyunu dondurmadan parça parça kurulur (yetişmediyse kapı o ana dek kapalı bekler), içerideyken şehir çizilmez, yürüyüş ve arkadan bakış iç duvarlara uyar. Kullanımı `ic-mekan.js` başındadır |
| `js/cami-ic-plan.js`, `cami-ic.js`, `cami-ic-esya.js`, `cami-ic-doku.js`, `cami-ic-resim.js`, `cami-ic-kapi.js`, `cami-ic-kur.js`, `cami-isci.js`, `cami-akis.js` | On bir caminin içi: plan ve saf yerleri, yapı, mihrap-minber-mahfil ve avizeler, dokular ve desenler, dış kapı ve basamaklar; yapıyı ve desenleri arka planda hazırlayan işçi; cemaat, namaz ve abdest akışı |
| `js/sade-durus.js` | Ayrıntılı insan modeli açılmayan zayıf telefonda bütün hesaplanan hareketler (namaz, abdest, halay, lokanta, meslekler): sade kişiyi aynı iskelet hesabıyla büker, eldeki eşyanın yerini de verir |
| `js/duraklar.js` | Tramvay durakları: peron, camlı duraklar, turnike, gece ışığı ve sıradaki tramvayların süresini tarifeden yazan ekran. Yakına gelince adım adım kurulur |
| `js/taksi.js`, `js/taksi-sahne.js` | Yolcu taşıma: Serbest gezide arabayla geçerken el eden yolcuyu alıp gideceği yere ya da kalkacak tramvaya yetiştirme; ücret, yıldız, toplam kazanç. İlki kurallar, ikincisi görünen yanı |
| `js/yol-bul.js` | Trafiğin yol ağında en kısa araba yolu (A*, tek yönlere uyar); haritadaki yol çizgisi |
| `js/oyunlar.js`, `js/oyunlar-sahne.js` | Araba yarışı (odada ya da tek başına süreye karşı, 5 parkur) ve saklambaç (odada). Hakem yoktur: herkes aynı iletileri alır, süre oda saatindendir. Sunucu yalnız `olay` iletisini (`oyun`) aktarır |
| `js/tram-tarife.js`, `tram-plan.js`, `tram-ic.js`, `tram-oyun.js` | Tramvaya binme: tarife ve duraklar; koltuk, kapı ve yürüyüş düzeni; iç mekân ve yolcular; biniş, iniş ve kamera |
| `js/arac.js`, `trafik.js`, `tramvay.js`, `insan.js` | Araçlar, trafik, Konya tramvayı, insanlar. Akan trafik yalnız çarşıdadır (Alaeddin–Mevlana çevresi); alanı `trafik.js` başındaki `CARSI`, yoğunluğu `yogun` belirler. Park etmiş arabalar, tramvaylar ve hat otobüsleri her yerdedir |
| `js/otobus.js` | Belediye otobüsleri: 52, 53, 86 ve Karatay Belediyesi'nin önünden geçen 29, 30, 65, 87. Uzaktaki saate göre ilerler, yakındaki trafiğin bir aracı olur. Otobüsün yeri tek işlevden gelir (`konum`). Güzergâhı ve durakları `veri/otobus.bin` içindedir, `araclar/otobus-hazirla.mjs` üretir |
| `js/otobus-durak.js` | Duraklar, geliş süreleri, hattın sürülecek seferi ve yol çizgisi (sahne bilmez) |
| `js/otobus-oyun.js` | Hat otobüsüne yolcu olarak binme: durakta biniş ve iniş, içeride yürüme, oturma, dışarıdan bakış. İçin planı `js/otobus-plan.js`, gövde ve yolcular `js/is-otobus.js` |
| `js/otobus-durak-sahne.js` | Yakındaki durakların direği ve bekleme yeri |
| `js/hareket.js` | Kamerayla birlikte giden ya da kımıldayan yakın nesnelerin (işçi, iş araçları) piksel piksel hareketi: birikimli kenar yumuşatma onlarda iz bırakmaz |
| `js/hikaye/` | Hikâye kipi (aşağıda) |
| `js/jet.js`, `jet-kokpit.js`, `jetgolge.js` | Gösteri jeti, kokpiti, uçağın gölgesi |
| `js/ucaklar.js` | Seçilebilen uçakların listesi ve `ucakKur(ad, { sade })`. Dosya yalnız uçak seçilince iner. Sıra ağdaki tür numarasıdır: yeni uçak sona eklenir, en çok dört tür taşınır |
| `js/ucak-yolcu.js`, `ucak-egitim.js`, `ucak-gece.js`, `ucak-parca.js` | Öteki uçaklar ve ortak model parçaları. Hepsi `jetKur` ile aynı arayüzü verir. Uçuş özellikleri `ucus.js` içindeki `UCUS_TURU`, tınıları `ses.js` içindeki `TINI` tablosundadır |
| `js/havaalani.js`, `isiklar.js`, `meydan.js`, `izler.js`, `ses.js`, `yatay.js` | Pistler, gece ışıkları, Mevlana Meydanı, duman, sesler, telefonda yan ekran |
| `js/oyun-muzik.js` | Hikâye dışındaki müzik (menü, uçuş, yürüyüş, tramvay) ve araç radyosu; kanallar `hikaye/muzik/parca-serbest.js` içindeki `KANAL` |
| `js/sehir-ses.js`, `ses-kayit.js`, `public/ses/` | Şehrin, binilen arabanın ve tramvayın sesi: gerçek kayıtlar, three.js ses sınıflarıyla yerinden çalınır. Hangi dosyanın hangi bölümü çalınacak `ses-kayit.js` içindedir. Motorun iki kaydı (rölanti ve yüksek devir) hep aynı devri söyleyecek hızda çalınır |
| `js/simgeler.js`, `yapi-liste.js`, `yapilar/*.js` | Simge yapılar; her yapı kendi dosyasında |
| `js/yapi-isik.js` | Simge yapıların gece ışığı: duvar dibindeki projektörler ve lambalar açılışta küçük bir üç boyutlu ışık haritasına yazılır (yapının hazır kaydında saklanır), yüzey geceleyin onu okur |
| `js/yapi-ag.js` | Simge yapıların ortak ağları: aynı malzemeyi kullanan parçalar bütün yapılarda tek ağda toplanır, çizim çağrısı azalır. Köşeler yapının kendi ekseninde kalır; yapının yeri renk verisinin dördüncü değeriyle bir çizelgeden okunur. Hafif düzeylerde kullanılmaz |
| `js/ortak.js`, `inceleme.html` | Modelleme takımı ve tek yapıyı inceleme sayfası (`inceleme.html?yapi=mevlana`); eğimli yerdeki yapı gerçek arazisiyle gösterilir. Çarpışma kutusu `engel(x, z, gen, der, yuk, don)` yere kadar iner; yedinci değer (taban yüksekliği) verilirse havada asılı kalır: altından yürünür, uçak çarpar |
| `js/yerleske.js`, `yerleske-plan.js` | NEÜ Köyceğiz ve Akyokuş'un ortak parçaları (cephe, blok, saha, otopark) ile teras, meydan ve yol kotları |
| `public/veri/` | Hazır harita verisi |
| `araclar/` | Ham veriyi indiren ve işleyen araçlar |
| `MODELLEME.md` | Yapı modelleme kuralları |

### Hikâye: `js/hikaye/`

| Yer | Görev |
| --- | --- |
| `hikaye.js`, `is.js`, `oyuncu.js`, `defter.js`, `defter-ekran.js` | Görev listesi, kayıt ve kaldığın yer; adım adım iş düzeni; omuz arkası yürüyüş; işçinin defteri |
| `gorev/g*.js`, `sahne/*.js`, `yer.js` | Görevler, açılış filmi (`acilis.js`), hemen ardından kesmesiz gelen tanışma sahnesi (`ben.js`) ve ara sahneler, ortak yerler |
| `yonetmen.js`, `sinema.js` | Sahne oynatıcı: çekimler, kamera, altyazı, siyah şerit, saat ve ışık izleri. Sayfa film sırasında yenilenirse film o çekimin başından sürer |
| `gecis.js`, `hazirlik.js`, `../yavas-sikistir.js` | Sahneler arası geçiş: perde (kısa kararma) inikken sıradaki sahnenin gölgelendiricileri ve dokuları küçük dilimlerle hazırlanır, ilk kareler perdenin arkasında çizilir, sonra açılır. Bir ara sahneye kesmesiz bağlanan sahnede ekran ancak hazırlık uzarsa kararır. Oynanacak bölüm menü okunurken önden hazırlanır; oyun sürerken eklenen model, programı derlenene dek görünmez. Hazırlık bir çizim hedefi değiştirirse beklemeden önce geri verir: o sırada kareler çizilmeye devam eder |
| `isci/`, `arac/` | İşçinin modeli ve duruşları; belediyenin iş araçları ve eşyaları |
| `yer-isareti.js`, `../karatay-logo.js` | Görevde gidilecek yer: yerden çıkan ışıklı yuvarlak, içinde parlayan Karatay amblemi |
| `cisim.js`, `birikinti.js`, `buhar.js` | İtilen konteyner, su birikintisi, buhar |
| `kar-dunya.js`, `agac-dunya.js`, `pazar-dunya.js`, `itiraf.js` | 5. görevin karlı yolu ve dönüşteki eğik ağaç (6. görev bu ağacı biçer); 7. görevin pazar yeri ve Cemal Usta'nın itirafı |
| `gece-tamiri.js`, `firtina.js`, `meydan/`, `yer-kar.js`, `yer-pazar.js` | Görev yerleri: 4'ün çarşısı, 6'nın fırtınası, 8 ve 9'un meydanı (kürenen yol, su gölü, perde, ışıklı şehir). Görev ile ara sahnesi aynı yeri paylaşır |
| `gorev/hurda.js`, `alet/hurdalik.js`, `alet/kanirt.js`, `alet/olcer-*.js` | 4. görevin başı: şantiyenin arkasındaki hurdalıkta eski kamyondan parça sökülür, sekiz ölçer elle yapılır; ölçerin her yerdeki görünüşü ve bağlandığı direk. Hurdalığın tek ışığı elde taşınan lambadır, gölgesi `alet/lamba-golge.js` |
| `canli*.js` | Canlı Karatay: yol ağı ve iş araçları (`canli.js`, DOM'suz), harita ekranı, sokaktaki araçlar, ölçerler ve mahalleler. 8. ve 10. görev kullanır |
| `serbest.js`, `ekip.js`, `tuncay.js`, `kalabalik.js`, `ad-sor.js`, `is/` | Terfiden sonraki son bölüm: günde üç iş, sonra biter; yeniden açılınca yeni gün başlar, puan ve rütbe birikir; telsizdeki altı ekip; Tuncay sahada; Şeb-i Arus kalabalığı; adını yazma; elle yapılan kısa işler (konteyner, mazgal, plan okuma) |
| `tepki.js`, `soz/` | Olaya göre konuşma: aynı hatada kademe kademe kızan, düzelince barışan, boş durana seslenen, uzun işte sohbet açan ses. Sözler görev görev `soz/gN.js`, ortak olanlar `soz/ortak.js` içindedir |
| `seslendir.js`, `public/ses/soz/` | Konuşmaların sesi. Her bölümün sözleri tek paketteki ogg kayıtlarıdır, yerleri `liste.json` içindedir; söz, metninin özetiyle bulunur. Metin değişirse o sözün sesi susar, yazısı kalır. Santral ve ekip telsiz süzgecinden duyulur. Tepkinin her kademesinde tek söz kullanılır (`tepki.js` `kisalt`). |
| `iz.js`, `izler.js` | Entrika: bulunan ipuçları deftere yazılır, "Kim söyledi?" sayfası ve defterde verilen kararlar |
| `kopru.js` | Görevler arasında açılan defter yaprağı: dün ne oldu, bugün neden geldi. Görev bitince ekranda kalan merak satırı da (`KANCA`) buradadır |
| `yuzey/`, `hava/`, `alet/` | Asfalt, kar, su yüzeyleri; yağmur, rüzgâr, ıslaklık; eldeki aletler ve sesleri |
| `muzik/` | Kodla bestelenip çalınan özgün müzik ve iş sesleri; dışarıdan kayıt yoktur. Her ara sahnenin parçası sahnenin kesmelerini ve sözlerini okur (`cizelge.js`, `parca-sahne*.js`); sahne `an: { ad: sn }` ile müziğe an söyleyebilir. Hangi görevde ne çalar: `gorev-muzik.js`. Ezgiler `ezgi.js`, çalgılar `calgi*.js`, düzeyler `repertuvar.js` |

Yeni görev ve sahne yazma kuralları `tasarim/gorev-kilavuzu.md`, bölümlerin birbirine nasıl bağlandığı `tasarim/hikaye-bag.md`, konuşmaların sade dili `tasarim/agiz.md`, kişiler arasındaki entrika `tasarim/entrika.md`, haritanın doğuşu ve kullanımı `tasarim/canli-karatay.md`, görevlerde geçen gerçek mahalle ve yer adları `tasarim/karatay.md` içindedir.

## Harita verisini yenileme

Ham veri `ham/` klasöründedir, oyunu oynamak için gerekmez. `node araclar/osm-indir.mjs` şehri, `node araclar/osm-indir.mjs kuzey` Bosna Hersek Mahallesi ile Selçuk Üniversitesi'ni indirir. Sıra:

1. `node araclar/veri-hazirla.mjs --dolgusuz`
2. `node araclar/raster-uret.mjs dolgu` (merkezdeki boş mahalleler)
3. `node araclar/carsi-dolgu.mjs`
4. `node araclar/veri-hazirla.mjs`
5. `node araclar/raster-uret.mjs dismahalle` (kuzey ve dış mahalleler)
6. `node araclar/veri-hazirla.mjs`
7. `node araclar/raster-uret.mjs zemin` (arazi ve zemin resimleri), sonra `node araclar/raster-uret.mjs agac`
8. `node araclar/arazi-duzle.mjs --yeni`
9. `node araclar/arazi-yama.mjs` (Köyceğiz ve Akyokuş için 4 m aralıklı sık arazi; `yerleske-plan.js` değişince de çalıştırılır)
10. `node araclar/raster-uret.mjs kent` (kaldırım, avlu ve otopark parselleri; bina ya da yol verisi her değiştiğinde yeniden çalıştırılır)

Sesler ayrıdır: `node araclar/ses-kirp.mjs`, `ham/ses/` içindeki kayıtlardan gereken bölümü kesip `public/ses/` altına yazar (yeniden sıkıştırmaz). Ezan kaydı `public/ses/ezan.ogg` dosyasıdır (Wikimedia Commons, "Beautiful adhan", CC0); vakti gelince camilerden okunur. Vakit vakit ayrı kayıt için `ezan-ogle.mp3` gibi dosyalar konup `npm run liste` çalıştırılır.

Otobüs hatları da ayrıdır: `node araclar/otobus-hazirla.mjs`, `ham/otobus/` içindeki belediye güzergâhlarını ve `ham/gtfs/ic/` içindeki durakları (üçte biri) yol ağına oturtup `public/veri/otobus.bin` yazar; hat hat uyumu ve haritada bulunmayan geçişleri bildirir. Yol verisi (`yol.bin`, `altgecit.json`) değişince yeniden çalıştırılır. Hangi hatların kaç otobüsle dolaşacağı dosyanın başındaki `HAT` listesindedir.

2. adım yalnız `--dolgusuz` veriyle çalıştırılır; yoksa önceki temsilî binalar gerçek sanılır.

## Gerçek olan, tahmin olan

- Yolların, binaların ve pistlerin yeri ve tabanı OpenStreetMap'tendir. Haritadan gelen 41.646 binanın 40.333 tanesinde kat sayısı yazmaz, onların yüksekliği tahmindir; sıradan binaların cephesi, rengi ve çatısı temsilîdir.
- Haritada bina kaydı olmayan mahallelerde uydu görüntüsünde yerleşim görünüyorsa sokak boyuna ev ve apartman dizildi, Tarihi Bedesten çevresine dükkân kondu. Bu yaklaşık 22.000 bina temsilîdir, gerçek bina kaydı değildir.
- Modellenen simge yapılar dışındaki camiler, haritadaki tabanlarına göre genel bir kalıpla çizilir.
- Camilerin içi: Selimiye, Kapu, Alaeddin, İplikçi ve Hacıveyiszade yayımlanmış planlardan; Aziziye, Şerafettin, Şems-i Tebrizi ve Nakipoğlu iç fotoğraflardan ve dış ölçüden kuruldu. Tolluoğlu ile İbrahim Hakkı Konyalı camilerinin içi tahmindir (iç fotoğrafı bulunamadı). Kalem işi ve levhalar temsilîdir; ayet yazılmadı.
- Avlu, bahçe ve otoparkların yeri binalarla sokaklardan hesaplanır, gerçek kadastro değildir. Mezarlıkların sınırı haritadandır, iç düzeni tahmindir.
- Demircan Caddesi No 8 (`yapilar/demircan.js`) Google Sokak Görünümü'nün 2014, 2023 ve 2026 çekimlerinden ölçüldü. Kuzey cephesinin doğu yarısı ve çatının içi tahmindir; caddedeki öteki evlerin yan ve arka cepheleri de tahmindir.
- Karatay Belediyesi'nin çevresi (`yapilar/karatay-cevre.js`: meydan, park, Garaj Caddesi, Tolluoğlu Camii, çarşılar, dönel kavşak) haritadan, 2024 ve 2026 uydu görüntülerinden ve Google Sokak Görünümü'nün Ekim 2025 ile Mart 2026 çekimlerinden çıkarıldı. Ağaçların tek tek boyu, bankların yeri, çarşıların arka cepheleri ve park etmiş araçlar tahmindir; dükkân levhalarında yalnız iş kolu yazar. Haritada otoparkın ve meydanın altından geçen servis yolu çizilmez (`YOL_YOK`).
- Selçuker Çarşısı (`yapilar/selcuker.js`, dokuları `yapilar/selcuker-doku.js`) haritadaki tabandan, Google ve Esri uydu görüntülerinden, Sokak Görünümü'nün Mart 2026 çekimlerinden ve 2019-2026 arası ziyaretçi fotoğraflarından ölçüldü. Öndeki süs havuzu ve bahçe 2020'deki hâlidir; 2021'den beri yerinde düz meydan vardır. İş kollarının sırası, teras düzeni, arka duvarın ayrıntısı, tentelerin yeri, bahçe bitkileri ve LED ışığın beyaz oluşu tahmindir; dükkân levhalarında yalnız iş kolu yazar. Haritada otoparkın ve meydanın altından geçen servis yolu çizilmez (`YOL_YOK`).
- Konya Tropikal Kelebek Bahçesi (`yapilar/kelebek.js`, dokuları ve küçük geometri araçları `yapilar/kelebek-doku.js`) haritadaki tabandan, 2026 uydu ve Sokak Görünümü çekimlerinden, 2015-2026 arası ziyaretçi fotoğraflarından ve proje yayınlarından ölçüldü. Yükseklik yayınlarda yoktur, yeri bilinen üç Sokak Görünümü karesindeki bakış açılarından hesaplandı (yaklaşık ±1 m). Meydandaki yumurta heykelleri 2015-2020 fotoğraflarındaki hâlidir, 2026'da yerlerinde yoktur. Seranın iç düzeni, arka avlunun ayrıntısı ve gece ışığının sırası tahmindir; gerçekte ışık renk değiştirir, burada turkuaz, yeşil ve sıcak beyazdır. İçine girilip yürünür: giriş, askılı yol, köprü ve gölet terası. `Kabuk` camı ve krem kubbeleri tabandan üretir; `UZAKCAM` hiç çizilmez, telefon düzeyinin uzak ağına camın ve kafesin rengini, döşeme üreticisine de seranın tavanını verir. Uçak kubbenin içinden geçemez (`kubbeKutulari`, güvencesi `test/kubbe.test.js`): yolun, köprünün ve terasın üstündeki kutular asılıdır. `Perde` korkuluk ve küçük bitkileri camdan 13 m (Hızlı ve Çok hafifte 8 m) ötede kapatır. `onDerin` yüksek düzeyde yaprakların önce yalnız derinliğini çizer; üst üste binen yapraklar iki kez boyanmaz. Geceleyin ışık direklerden, kafesten sarkan lambalardan, gölet kıyısından ve kayanın eteğinden yayılır.
- Kelebekler Vadisi Parkı (`yapilar/kelebekpark.js`) uydu görüntüsünden yerleştirildi: havuzlu tören meydanı, Macera Kompleksi, Çiçek Bahçesi, ağaçlı yürüyüş yolu, çimdeki taş desenler. Kulelerin biçimi fotoğraflardan, yükseklikleri (15 ve 13 m) belediye haberindendir. Çiçek renklerinin sırası, fıskiyeler ve kelebekli direk heykelin yeri tahmindir. İki yapı da `egimli` kayıtlıdır: arazi düzlenmez, taş ve çim yamacı izler.
- Beyhekim hastaneleri (`yapilar/beyhekim.js` Devlet, `beyhekim2.js` Psikiyatri, `beyhekim3.js` Yazır Ek Binası, `beyhekim4.js` Fizik Tedavi; ortak takımları `yapilar/beyhekim-ortak.js`) haritadaki tabandan ve Google Sokak Görünümü'nün Şubat-Mart 2026 çekimlerinden modellendi. Kat yükseklikleri, avlu ve arka cepheler, dam makineleri, bahçe yollarının bir bölümü ve araçlar tahmindir; Bakanlık amblemi konmadı. Devlet hastanesinde bloğun altından geçen acil yolu haritada tünel yazılıdır; çukur açılmasın diye üç parçası `veri/altgecit.json` içinden çıkarıldı, `npm run veri` yeniden çalışırsa geri gelir.
- Çevre Yolu ve Musalla Bağları'ndaki iki özel hastane (`yapilar/ozelhast1.js`, `ozelhast2.js`) aynı çekimlerden ölçüldü. Marka, ad ve logoları yazılmadı, yalnız "HASTANE" ve "ACİL" yazar. Yeraltına inen acil rampası düz çizildi, kat yükseklikleri bakış açısından hesaplandı.
- Kuzeydeki dört özel hastane (`yapilar/ozelhast9.js`-`ozelhast12.js`; ortak karo, sıva, duvar ve harf takımı `yapilar/kuzey-hastane-ortak.js`) haritadaki tabandan, uydudan ve Sokak Görünümü'nden modellendi. Ad ve logoları yazılmadı. Sancak Mahallesi'ndeki aynı bahçede iki eş bloktur, ikisi de çizildi. Tebliğ Sokak'takinin binası haritada yoktur; tabanı uydudan ölçüldü. Kat yükseklikleri, görünmeyen arka cepheler, dam makineleri ve araçlar tahmindir.
- Konya Ağız ve Diş Sağlığı Hastanesi (`yapilar/agizdis1.js`) ile Beyhekim Ağız ve Diş Sağlığı Merkezi (`yapilar/agizdis2.js`) haritadaki tabandan ve Mart 2026 Sokak Görünümü'nden modellendi. Bakanlık amblemi konmadı. Görünmeyen yüzlerin pencere düzeni, kat yükseklikleri ve çatı eğimi tahmindir.
- Şehir merkezindeki yedi küçük özel hastane (`yapilar/ozelhast3.js`-`ozelhast8.js`, `ozelhast13.js`) ile Karatay Semt Polikliniği (`karataypol.js`; ortak karo, harf ve bahçe takımı `yapilar/merkez-hastane-ortak.js`) haritadaki tabandan, uydudan ve Sokak Görünümü'nün 2023-2026 çekimlerinden modellendi. Sait Paşa Caddesi'ndekinin önü ile Hastane Caddesi'ndekinin sokak yüzü için yeni görüntü yoktur, 2014 panoraması kullanıldı. İktap Sokak'ta bitişik duran iki yapı (`ozelhast6.js`, `ozelhast7.js`) bugün tek sıradır, haritada geçici olarak kapalı görünür. Özel hastanelerin adı ve logosu yazılmadı. Kat yükseklikleri, görünmeyen arka cepheler ve damların üstü tahmindir.
- Konya Şehir Hastanesi (`yapilar/sehirhast.js`; üç hastanenin ortak dokuları ve küçük geometri araçları `yapilar/hastane-a-doku.js`) haritadaki tabandan, 2026 Google uydusundan, Sokak Görünümü'nün Temmuz 2023 ve Şubat 2026 çekimlerinden ve haber fotoğraflarından çıkarıldı. Haritadaki kanatlar gerçek yerinden yaklaşık 10 m güneydedir, uyduya uyuldu (±2-4 m). Kat yüksekliği 4,5 m sayıldı. Çatı cihazları, kanatların arasında kalan arka cepheler, enerji merkezinin batı ve güney yüzü, ağaç boyları tahmindir.
- Konya Numune Hastanesi (`yapilar/numune.js`) haritadaki tabandan, 2017 açılış fotoğraflarından, uydudan ve Mart 2026 Sokak Görünümü'nden çıkarıldı; kotlar bakış açılarından hesaplandı (±1 m). Camlı kulenin çevresindeki havuz 2017'dedir, bugün yerinde bahçe vardır; bugünkü hâli çizildi. Kuzey avlusunun aşağıdaki kotu düz çizildi. Çatı cihazları, iç avlu cepheleri, eski binaların arka yüzleri tahmindir.
- Dr. Ali Kemal Belviranlı Kadın Doğum ve Çocuk Hastalıkları Hastanesi (`yapilar/kadindogum.js`) haritadaki tabandan, uydudan ve yeri bilinen sekiz Sokak Görünümü karesinden (Şubat-Mart 2026) ölçüldü: taban ±2 m, yükseklik ±1,5 m. Uyduda doğuda duran beyaz barakalar sokak görüntüsünde yoktur, çizilmedi. Yeni İstanbul Caddesi'nin çelik yaya köprüsü burada çizilir, haritadaki düz köprü gizlenir (`YOL_YOK`); köprüye çıkılmaz. Çatı cihazları, doğu cephesinin pencere düzeni ve güneydeki alçak ek bina tahmindir.
- Bu üç hastanenin yazıları düz harftir; bakanlık amblemi çizilmez.
- Meram'daki üç sağlık yerleşkesi (`yapilar/meramtip.js` Meram Tıp Fakültesi Hastanesi, `meramdevlet.js` Meram Devlet Hastanesi, `meramtipeski.js` Meram Tıp'ın eski yerleşkesi; ortak takımları `yapilar/meram-ortak.js`) haritadaki tabandan, uydudan ve Sokak Görünümü'nün Şubat-Mart 2026 çekimlerinden modellendi; yükseklikler bakış açılarından hesaplandı (±1-3 m), Meram Devlet'in kuzey kanatlarında ve batıdaki alçak birimlerinde kat sayısından çıkarıldı. Meram Tıp'ın haritadaki izi yatık görünen çatıdan çizilmiştir, sokak görüntüsündeki tabana uyuldu. Eski yerleşkede haritada olmayan üç bina uydudan eklendi, bugün otopark olan bina izi çizilmedi, yeni binanın altında kalan otopark yolu gizlendi (`YOL_YOK`); K Blok için yıkım kararı haberi vardır, yıkıldığı doğrulanamadığından ayakta bırakıldı. Arka cepheler, çatı cihazları, bahçe düzeni ve park etmiş araçlar tahmindir. `Is` sınıfı döşemeyi arazinin 120 m'lik karelerine göre keser, zemin yamaca az üçgenle oturur.
- Köyceğiz Yerleşkesi'nin çoğu binası haritada yoktur; tabanları uydu görüntüsünden, cepheleri fotoğraflardan çıkarıldı. Üç eş yay binadan doğudaki Uygulamalı Bilimler sayıldı (haritalar bu konuda ayrışıyor). Kat yükseklikleri, Sağlık Bilimleri'nin cephesi ve laboratuvarlar tahmindir.
- Selçuk Üniversitesi Alâeddin Keykubat Yerleşkesi'nin merkezi yedi dosyadır, ortak takımları `yapilar/su-ortak.js`: `sumerkez.js` (kütüphane ve girilen holü, müze, Eczacılık, çarşı), `surektor.js` (Rektörlük, Kampüs Camii, Bilgisayar Merkezi), `sukultur.js` (Kültür Merkezi, Enstitüler, Türk Kağanları), `suyemek.js` (Merkez Yemekhane, Üniversite Evi, KTÜN binası ve holleri), `sugiris.js` (Gazi Bulvarı'ndaki ana giriş takı ve Keykubat Anıtı), `sukapi.js` (doğu kapısı), `sukoru.js` (Rektörlük caddesinin doğu yanı, çalıyla yazılmış ad, sedir korusu ve kırmızı yürüyüş yolu). Tabanlar harita ve uydudan, cepheler Sokak Görünümü'nden (2015 ve Şubat-Mart 2026); yemekhane 2026'daki beyaz hâliyle yapıldı. Yükseklikler bakış açılarından hesaplandı (±1-2 m). Görüntüde olmayan yüzler (Rektörlük'ün ve yemekhanenin arka cepheleri, kültür merkezinin güneyi, eski rektörlük) ve kütüphanenin iç düzeni tahmindir. Üniversite amblemi ve marka çizilmez.
- Yerleşkenin hastane, sağlık, yurt ve spor bölgesi on dört dosyadır, ortak sınıfları `yapilar/sutip-ortak.js` (`Saglik`; su-ortak.js'teki `Kampus`'u genişletir): `sutip.js` (hastane kuleleri), `sutippol.js` (poliklinikler), `sutipbahce.js` (bahçe, acil, giriş yolları), `sutipyol.js` (parke cadde, bahçe şeridi, tramvay geçidi), `sutipdurak.js` (tramvay son durağı, hareket merkezi), `sutipotopark.js`, `sudis.js` (Diş Hekimliği, İletişim), `susaglik.js` (Sağlık Bilimleri, Hemşirelik), `suyurt.js` ve `suyurt2.js` (Atatürk, Cumhuriyet, Şems-i Tebrizi yurtları), `suotel.js` (Konuk Evi, kuzey yurdu), `sustad.js` (stadyum, 19 Mayıs Spor Salonu, BESYO), `suhavuz.js` (havuz, Spor Bilimleri, sahalar), `susanat.js` (Güzel Sanatlar, Konservatuvar).
- Yerleşkenin batı fakülteleri on dört dosyadır, ortak sınıfları `yapilar/subati-ortak.js` (`Bati`; `Saglik`'ı genişletir): `subatifen.js` (Fen), `subatiedebiyat.js` (Edebiyat), `subatiegitim.js` (İlahiyat, Eğitim), `subatihukuk.js` (Hukuk, Adalet MYO), `subatimimar.js` (Mimarlık, Turizm, Sosyal Bilimler MYO), `subatikosk.js` (Keykubad Köşkü, yıldız taşlı meydan), `subatimuh.js` (KTÜN Mühendislik), `subatipark.js` (tramvay şeridi, büyük otopark), `subatidil.js` (Yabancı Diller, Eczacılık), `subatitekno.js` (Teknoloji, İleri Teknoloji, Selçuk İltek), `subatiziraat.js` (Ziraat), `subatikoru.js` (çamlık, halı saha, tramvay geçidinin otoparkı), `subatisera.js` (Ziraat seraları, çam dikimi), `subatiiibf.js` (İktisadi ve İdari Bilimler). Tabanlar uydu görüntüsünden, cepheler Sokak Görünümü'nden (2015 ve Mart-Eylül 2026) ölçüldü; yükseklikler bakış açılarından hesaplandı (±1 m). OSM'deki fakülte adları yer yer yanlıştı, Sokak Görünümü'ndeki tabelalarla düzeltildi. İç avlular, arka cepheler ve seraların içi tahmindir.
- Akyokuş Kasrı'nın tabanı haritadandır; kotlar, kuzey cephe ve yaya köprüsünün yüksekliği tahmindir.
- Arazi yüksekliği uydu verisidir; havaalanı ve simge yapıların altı düzlenmiştir.
- Uçak NF-5'e benzer davranır, ancak oynanış için itkisi ve kaldırması artırılmıştır.
- Bosna Hersek Mahallesi ve Selçuk Üniversitesi kampüsünde yollar, binalar, camiler, tramvay hattı ve duraklar OpenStreetMap'tendir. Bosna Hersek Meydanı'nın binaları, döşemesi ve eşyası (`js/yapilar/bosna*.js`) Sokak Görünümü ile uydu görüntüsünden ölçülerek modellendi (2018-2026); binaların arkası, dükkânların içi ve halayın yeri tahmindir. Tabelalarda marka yerine iş kolu yazar, üç dükkânın adı uydurmadır.
- Bosna Hersek'teki yüksek otel (`js/yapilar/bosnaotel.js`) uydu görüntüsünden ve 2026 Sokak Görünümü'nden ölçüldü: 101 m'lik cam kule, alçak podyum, havuz, kortlar ve kuzeyindeki kongre salonu. Haritada yalnız podyumun sınırı çizilidir, bu yüzden otel şehir çiziminden çıkarılıp ayrı yapı olarak kurulur. Podyumun yükseklikleri ve arka yüzleri ile damdaki cihazların boyu tahmindir; tabelada marka yerine OTEL yazar.
- Osmanlı Caddesi (`js/yapilar/osmanli*.js`) 2026 uydu görüntüsü ve Şubat-Mart 2026 Sokak Görünümü'nden ölçülerek modellendi: caddenin yüzeyi, refüjü ve batısındaki park `osmanli.js`, doğu yarısı `osmanlidogu.js`, İbrahim Hakkı Konyalı Camii'nin dışı `osmanlicami.js`, Kıvılcım Bulvar Park `osmanliavm.js`, Konya Forum ve Atmosfer `osmanliforum.js`, süpermarket, Bosna İş Merkezi ve Osmanlı Apartmanı `osmanlicarsi.js`, pazar yeri ve arkasındaki apartmanlar `osmanlikuzey.js`. Cadde çizgileri `osmanli-plan.js` içindedir. Binaların arka yüzleri, çatı ayrıntıları ve gece ışıkları tahmindir; tabelalarda marka değil iş kolu yazar.
- Tramvayın sefer aralığı (350 sn), duruş süresi, koltuk düzeni ve sürücü bölmesinin yeri tahmindir. Durak adları OpenStreetMap'tendir; Otogar'ın kuzeyindeki iki adsız durakta durulmaz, durakta peron modeli yoktur.
- Otobüs hatlarının numarası, adı ve güzergâhı (Mayıs 2024), duraklarının adı ve yeri (Kasım 2026) gerçektir; her üç duraktan biri alındı. Durak direğinin ve bekleme yerinin biçimi, sefer saatleri ve otobüs sayısı da tahmindir. 87 numara şehir sınırının dışına çıkmadan güney çevre yolunda döner.
- Sesler Konya'da kaydedilmedi. Çimde mi taşta mı yüründüğü ağaç sıklığından ve açıklıktan tahmin edilir. Tramvay çanı, anons ve kapı kanadı sesi için kayıt yoktur, bunlar sessizdir.

## Kaynaklar

- © OpenStreetMap katkıcıları, ODbL (https://www.openstreetmap.org/copyright)
- Otobüs güzergâhları: Konya Büyükşehir Belediyesi Açık Veri Portalı, Mayıs 2024; otobüs durakları: aynı portalın toplu taşıma GTFS verisi, Kasım 2026, CC BY 4.0 (https://acikveri.konya.bel.tr, https://creativecommons.org/licenses/by/4.0/); oyunun yol ağına uyduruldu
- EOxCloudless 2016 (Sentinel-2 cloudless), EOX IT Services GmbH, CC BY 4.0 (https://cloudless.eox.at); değiştirilmiş Copernicus Sentinel verisi (2016 ve 2017) içerir. Yalnız 2016 katmanı ticari kullanıma açıktır, 2018 ve sonrası değildir
- Terrain Tiles, Mapzen ve diğer sağlayıcılar, AWS açık veri (https://registry.opendata.aws/terrain-tiles/); SRTM ve GMTED2010 (USGS), EU-DEM (Avrupa Birliği destekli Copernicus verisi)
- three.js (MIT), earcut (ISC)
- Ekran: Motion 15.0.3 (MIT, https://motion.dev), Open Props 1.7.23 (MIT, https://open-props.style). Yazı tipi: Sofia Sans Semi Condensed (SIL OFL 1.1, https://github.com/lettersoup/Sofia-Sans); defter yapraklarında Playpen Sans (SIL OFL 1.1, https://github.com/TypeTogether/Playpen-Sans). Lisans metinleri `public/vendor/` içindeki kendi klasörlerindedir
- İşçinin yürüyüşü ve koşusu: "The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217." (araştırma ve ticari kullanım serbest; 35_01 ve 35_17 kayıtları)
- Araba fiziği: Rapier (Apache-2.0). Vites ve direksiyon mantığı: Sketchbook © 2020 swift502 (MIT)
- Prius modeli ve ölçüleri: Ian Chen, Open Robotics (CC0). Spor araba: Car Concept, Darmstadt Graphics Group (CC BY 4.0), `public/model/spor/LICENSE.md`
- Şehir sesleri: "Additional sounds: Joseph SARDIN - BigSoundBank.com" (CC0)
- Araba motoru, gaz, fren, korna ve çarpma sesi: pmndrs/racing-game (MIT). Dosya dosya liste ve lisans metni: `public/ses/KAYNAK.txt`
- Hikâyedeki konuşma sesleri: Google Gemini ile yapay zekâyla üretildi; gerçek bir kişinin sesi değildir
- Bilgi kartları: kulturportali.gov.tr, konya.bel.tr, konyapedia.com, turkishmuseums.com, visitkonya.com, tubitak.gov.tr, komyapi.com.tr, passion-gratte-ciel.net ve Vikipedi. Kaynaklar bazı yıllarda çelişir; kartlarda ortak olan bilgi yazılıdır.

## Yayın

```powershell
node araclar/yayinla.mjs "ne değişti"
```

Tek komut: gizli bilgi taraması yapar, commit ve push eder, GitHub Actions'ın kurduğu imajı (`ghcr.io`) bekler, Azure Container Apps'i ona geçirir, canlıdaki `SURUM` damgasını gönderilenle karşılaştırır. `--yalniz-gonder` Azure'a dokunmadan depoya gönderir.

Azure ilk kez şöyle kurulur: `az provider register --namespace Microsoft.App --wait`, ilk imaj paketi GitHub'da herkese açık yapılır (geri alınamaz), sonra `node araclar/yayinla.mjs --kur`. Bu, `konya-simulasyon` kaynak grubunu açar: en çok 1 kopya (odalar bellektedir), boşta 0 kopya, günlük kaydı yok. `YAYIN=deneme` iken arama motorlarına `noindex` denir.

Ücretsiz hak ayda yaklaşık 200 saat açık kalma ve 100 GB çıkıştır (çıkış hakkı abonelikteki öbür uygulamayla ortak); aşılırsa krediden düşer. `node araclar/yayinla.mjs --kota` bu ayki kullanımı yazar, 165 saatte ya da 50 GB'ta canlı oyunu durdurur; `--ac` yeniden açar. Her güncelleme de önce buna bakar. Azure bu sınırda kendiliğinden durmaz. Odada 15 dakika yerinden kıpırdamayan oyuncu çıkarılır, unutulan sekme süreyi tüketmez.

## Yayın öncesi (Play Store)

Yalnız ticari kullanıma ve değiştirmeye izin veren lisanslı dosya eklenir (CC0, CC BY, MIT, ISC, Apache-2.0, ODbL). Model, ses, harita ve kod bu kurala uyar; adları oyundaki "Kaynaklar" penceresindedir. Haritadan türetilen veri (`public/veri`) isteyene ODbL ile verilmek zorundadır.

Lisansla çözülmeyen, izin ya da değişiklik isteyenler:

- M1 AVM tabelaları (`yapilar/m1avm.js`) ve Demircan Caddesi dükkân adları (`yapilar/demircan.js`): gerçek marka ve işletme adları
- Türk Yıldızları boyası, adı ve arması (`jet.js`, `jet-kokpit.js`)
- Kurum amblemleri: Karatay Belediyesi (`yapilar/karatay.js`), Büyükşehir Belediyesi (`bilim.js`, `irfan.js`, `otogar.js`), TCDD (`gar.js`)
- Prius: dosya CC0, araç tasarımı Toyota'nındır
