// Mesleklerin vardiyaları: adımlar, süreler, iş araçları, sınavlar. Hem sunucu (kariyer.mjs, is-gorev.mjs) hem tarayıcı (is-oyun.js) kullanır; DOM ve three bilmez.
// Bir iş, sırayla bitirilen adımlardır. Adımı oyuncu yapar, bittiğini sunucu denetler: doğru yerde mi, yürüyor mu yoksa doğru araçta mı, iş ve yol için yeterli süre geçti mi.

/** İş araçları. b: odaya giden biçim numarası (oda-paket.js, 0 ve 1 binek arabalardır), en: uzaktan görünen adı */
/** ard: arkasında çalışılan araçta, arkadan gelen trafiğin fazladan bırakacağı boşluk (m) */
export const ARAC = {
  cop: { b: 2, ard: 4, ad: 'çöp kamyonu', bin: 'Kamyona bin', in: 'Kamyondan in' }, kar: { b: 3, ad: 'tuz aracı', bin: 'Tuz aracına bin', in: 'Araçtan in' }, kamyonet: { b: 4, ard: 3, ad: 'kamyonet', bin: 'Kamyonete bin', in: 'Kamyonetten in' },
  silindir: { b: 5, ad: 'silindir', bin: 'Silindire bin', in: 'Silindirden in' }, otobus: { b: 6, ad: 'otobüs', bin: 'Otobüse bin', in: 'Otobüsten in' }, ambulans: { b: 7, ard: 5, ad: 'ambulans', bin: 'Ambulansa bin', in: 'Ambulanstan in' }
};
export const aracB = b => Object.keys(ARAC).find(k => ARAC[k].b === b) || '';

/** Adım türleri. ad: işaretin adı, ust: üstteki yazı, dugme: işi başlatan düğme (yoksa yerine varınca kendiliğinden biter), sn: işin süresi, bas: düğme basılı tutulur, arac: bu araçta olunmalı, yaya: yürürken yapılır,
 *  yakin: istemcide işin başladığı uzaklık (m), pay: sunucunun kabul ettiği uzaklık (m), hiz: en çok hız (m/sn), poz: kişinin duruşu */
export const ADIM = {
  // kurye
  al: { ad: 'Paket', ust: 'Paketi görevliden al', dugme: 'Paketi al', sn: 1.5, yaya: true, yakin: 2.6, poz: 'uzat' }, birak: { ad: 'Teslim', ust: 'Paketi adrese götür', dugme: 'Kapıyı çal', sn: 3.6, yaya: true, yakin: 2.2, poz: 'isKapiCal' },
  // temizlik
  cop: { ad: 'Çöp', ust: 'Çöpü maşayla topla', dugme: 'Çöpü al', sn: 1.7, yaya: true, yakin: 2.2, poz: 'isMasa' }, supur: { ad: 'Süpür', ust: 'Kaldırımı süpür', dugme: 'Basılı tut, süpür', sn: 5, bas: true, yaya: true, yakin: 2.4, poz: 'isSupur' }, konteyner: { ad: 'Konteyner', ust: 'Torbayı konteynere at', dugme: 'Torbayı at', sn: 1.6, yaya: true, yakin: 2.6, poz: 'isTorbaAt' },
  // park bahçe
  doldur: { ad: 'Musluk', ust: 'Sulama kabını doldur', dugme: 'Basılı tut, doldur', sn: 3.2, bas: true, yaya: true, yakin: 2.2, poz: 'isDoldur' }, sula: { ad: 'Çiçek', ust: 'Solan çiçekleri sula', dugme: 'Basılı tut, sula', sn: 4, bas: true, yaya: true, yakin: 2.4, poz: 'isSula' },
  // araçla yapılan bütün işler
  bin: { ad: 'Aracın', ust: 'Aracına bin', sn: 0, yakin: 6, arac: true, pay: 40 }, garaj: { ad: 'Bitiş', ust: 'Aracı işaretli yere bırak', sn: 0.8, arac: true, yakin: 3.4, pay: 26, hiz: 2 },
  // çöp kamyonu
  yanas: { ad: 'Yanaş', ust: 'Kamyonu işarete yanaştır', sn: 0.8, arac: true, yakin: 3.2, pay: 26, hiz: 2 }, cek: { ad: 'Konteyner', ust: 'İn, konteyneri tut', dugme: 'Konteyneri tut', sn: 0.7, yaya: true, yakin: 2.4, poz: 'uzat' }, kaldir: { ad: 'Kamyonun arkası', ust: 'Konteyneri kamyonun arkasına it', dugme: 'Kolu çek', sn: 9, yaya: true, yakin: 2.6, poz: 'isKol' }, yerine: { ad: 'Konteyner yeri', ust: 'Boş konteyneri yerine koy', dugme: 'Yerine bırak', sn: 0.6, yaya: true, yakin: 1.9, poz: 'uzat' },
  // yol tamiri
  dur: { ad: 'Çukur', ust: 'Çukurun gerisinde dur', sn: 0.8, arac: true, yakin: 3.2, pay: 26, hiz: 2 }, duba: { ad: 'Dubalar', ust: 'İn, çukurun çevresine duba koy', dugme: 'Basılı tut, duba diz', sn: 3.4, bas: true, yaya: true, yakin: 3, poz: 'egil' }, temizle: { ad: 'Çukur', ust: 'Çukurun içini süpür', dugme: 'Basılı tut, süpür', sn: 4, bas: true, yaya: true, yakin: 2.8, poz: 'isSupur' }, asfalt: { ad: 'Çukur', ust: 'Kürekle sıcak asfalt dök', dugme: 'Basılı tut, asfalt dök', sn: 6.4, bas: true, yaya: true, yakin: 2.8, poz: 'isKurek' }, tokmak: { ad: 'Yama', ust: 'Asfaltı tokmakla sıkıştır', dugme: 'Basılı tut, sıkıştır', sn: 5, bas: true, yaya: true, yakin: 2.8, poz: 'isTokmak' }, topla: { ad: 'Dubalar', ust: 'Dubaları topla, yolu aç', dugme: 'Basılı tut, duba topla', sn: 2.6, bas: true, yaya: true, yakin: 3, poz: 'egil' },
  silindir: { ad: 'Yama', ust: 'Silindire bin, yamanın üstünden ileri geri geç', sn: 9, arac: 'silindir', yakin: 6, pay: 26, hiz: 9 },
  // kış bakımı
  buz: { ad: 'Buz', ust: 'Buzlu yere yavaş girip tuz at', sn: 1.4, arac: true, yakin: 5, pay: 30, hiz: 14 },
  // otobüs
  durak: { ad: 'Durak', ust: 'Durağa yanaş, kapıyı aç', dugme: 'Kapıyı aç', sn: 7, arac: true, yakin: 4.2, pay: 26, hiz: 2 }, son: { ad: 'Son durak', ust: 'Son durağa yanaş, kapıyı aç', dugme: 'Kapıyı aç', sn: 6, arac: true, yakin: 4.2, pay: 26, hiz: 2 },
  // ambulans
  cagri: { ad: 'Hasta', ust: 'Hastanın yanına yetiş', sn: 0.6, arac: true, yakin: 4, pay: 26, hiz: 2 }, sedye: { ad: 'Hasta', ust: 'İn, hastayı sedyeye al', dugme: 'Basılı tut, sedyeye al', sn: 4.5, bas: true, yaya: true, yakin: 2.6, poz: 'egil' }, yukle: { ad: 'Ambulansın arkası', ust: 'Sedyeyi ambulansın arkasına götür', dugme: 'Sedyeyi bindir', sn: 2.6, yaya: true, yakin: 2.8, poz: 'uzat' }, hastane: { ad: 'Acil', ust: 'Hastaneye yetiştir', sn: 0.8, arac: true, yakin: 4.4, pay: 30, hiz: 2 }, teslim: { ad: 'Acil kapısı', ust: 'Sedyeyi indir, acile teslim et', dugme: 'Basılı tut, teslim et', sn: 3.6, bas: true, yaya: true, yakin: 3, poz: 'uzat' },
  // sınav
  gecit: { ad: 'Geçit', ust: 'Dubaların arasından geç', sn: 0, arac: true, yakin: 2.6, pay: 26, hiz: 14 }, geri: { ad: 'Geri', ust: 'Geri geri işaretli yere gir', sn: 0.8, arac: true, yakin: 1.8, pay: 26, hiz: 2 }, park: { ad: 'Park', ust: 'Çizgilerin içinde dur', sn: 0.8, arac: true, yakin: 1.8, pay: 26, hiz: 2 }
};
export const PAY = 14;   // m: yürürken yapılan işte sunucunun kabul ettiği uzaklık

/** Yönetimi is-oyun.js'te olan işler ve araçları */
export const VARDIYA = { kurye: {}, temizlik: {}, park: {}, copcu: { arac: 'cop' }, yol: { arac: 'kamyonet' }, kar: { arac: 'kar' }, otobus: { arac: 'otobus' }, ambulans: { arac: 'ambulans' }, sinavIs: { arac: 'cop', sinav: 'isMakinesi' }, sinavUzman: { arac: 'otobus', sinav: 'uzman' } };
/** Uygulamalı sınavı olan belgeler: ücret bir kez alınır, kalan oyuncu parasız yeniden girer */
export const SINAV = { isMakinesi: { gorev: 'sinavIs', ad: 'İş makinesi sınavı', not: 'Çöp kamyonuyla dubaların arasından geç, geri geri park et' }, uzman: { gorev: 'sinavUzman', ad: 'Uzmanlık sınavı', not: 'Otobüsle dubaların arasından geç, iki durağa düzgün yanaş' } };
export const SINAV_HATA = 3;   // bundan çok duba devrilirse sınav baştan alınır

/** Adımın yapıldığı araç adı; yürürken yapılıyorsa boş */
export const adimAraci = (meslek, tur) => { const a = ADIM[tur]?.arac; return a === true ? VARDIYA[meslek]?.arac || '' : a || ''; };
/** Bu adımda sunucunun beklediği en az iş süresi (ms) */
/** Araçlı işte aracın yanaşacağı, kenarına araba park etmeyen yerler: [x, z, yarıçap] */
export const bosYerler = g => VARDIYA[g.meslek]?.arac ? g.adim.map(a => [a.x, a.z, ADIM[a.tur]?.arac ? 13 : 6]) : [];
export const enAzMs = tur => (ADIM[tur]?.sn || 0) * 750;

const { sin, cos, hypot, atan2, abs, PI } = Math;
export const aciFarki = (a, b) => abs(atan2(sin(a - b), cos(a - b)));
/** Noktadan yön boyunca ileri ve sağa kayma */
export const kay = (x, z, bas, ileri, sag = 0) => ({ x: x + sin(bas) * ileri + cos(bas) * sag, z: z - cos(bas) * ileri + sin(bas) * sag });
/** Aracın yanaştığı yer doğru mu: ortası işarete yakın, burnu yolun yönünde ve duruyor */
export const yanasti = (a, hiz, bas, h, yakin) => hypot(a.x - h.x, a.z - h.z) < yakin && hiz < 0.7 && (h.b === undefined || aciFarki(bas, h.b) < PI / 5);

/** Bilet satılan durakların peronları (DURAK_YER sırasıyla): [x, z, yön x, yön z]; tramvayın durduğu yerin kapı tarafı. Raylarla uyuştuğuna test/is-tram.test.js bakar */
export const PERON = [[[713, 155.4, -0.978, 0.209], [716.3, 163.9, 0.978, -0.21]], [[-432, 40.3, 0.563, -0.826]], [[1223.7, -8425, -0.106, 0.994], [1256.3, -8670.3, 0.093, -0.996]], [[1761.8, -15299.5, 0.269, 0.963], [1769.9, -15301.7, -0.266, -0.964]], [[1352.3, -16380.6, -0.708, 0.707]]];
/** Durağın en yakın peronuna uzaklık (m): peron boyunca 0 */
export const peronUzak = (i, x, z) => PERON[i].reduce((en, [a, b, dx, dz]) => { const X = x - a, Z = z - b; return Math.min(en, hypot(Math.max(0, Math.abs(X * dx + Z * dz) - 24), dx * Z - dz * X)); }, Infinity);

/** Konteynerin kaldırılması: 0…1 işin payı → çatal ve kapak (0…1), kabın içindeki çöp */
export function kaldirma(u) { const y = (a, b) => { const t = Math.min(1, Math.max(0, (u - a) / (b - a))); return t * t * (3 - 2 * t); }; return { catal: y(0.08, 0.42) - y(0.62, 0.95), sars: u > 0.42 && u < 0.6 ? 1 : 0, bos: y(0.36, 0.56), sikistir: y(0.55, 0.8) - y(0.85, 1) }; }
