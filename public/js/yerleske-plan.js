// NEÜ Köyceğiz Yerleşkesi ve Akyokuş arazi planı: düz sahalar, teraslar ve yol kotları. Arazi verisi 120 m aralıklıdır;
// bu iki yerde araya 4 m aralıklı sık ağ (yama) konur. Hem araclar/arazi-yama.mjs hem yapı modelleri buradan okur.
// Konumlar uydu görüntüsünden, kotlar arazi verisi ile fotoğraftaki kat farkından çıkarıldı (tahmin payı 1-2 m).
export const EKSEN = 1.7296; // üç yay binanın önü doğu-kuzeydoğuya bakar (y ekseninde radyan)
export const KAT0 = 4, KAT = 3.6, ARKA = KAT0 + KAT; // arka bahçe ön meydandan iki kat yüksektir
/** Üç eş bina. c: yayın merkezi (oyun koordinatı), kot: ön kapı eşiği */
export const YAYLAR = [
  { ad: 'uygulamali', yazi: 'UYGULAMALI BİLİMLER', c: [-6950.36, 678.35], kot: 114.2 },
  { ad: 'hukuk', yazi: 'HUKUK', c: [-7024.2, 641], kot: 121 },
  { ad: 'turizm', yazi: 'TURİZM', c: [-7005.4, 739.2], kot: 126.2 } ];
/** Yay binanın yerel kutupsal noktası: th derece (+ kuzey yarısı), r merkezden uzaklık */
export const yayNok = (b, th, r) => { const a = EKSEN + th * Math.PI / 180; return [b.c[0] + Math.sin(a) * r, b.c[1] + Math.cos(a) * r]; };
const dilim = (b, t0, t1, r0, r1) => { const n = [], k = 14; for (let i = 0; i <= k; i++) n.push(yayNok(b, t0 + (t1 - t0) * i / k, r1)); for (let i = k; i >= 0; i--) n.push(yayNok(b, t0 + (t1 - t0) * i / k, r0)); return n; };
const daire = (x, z, r, n = 20) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 6.2832) * r, z + Math.sin(i / n * 6.2832) * r]);
const [U, H, T] = YAYLAR;
/** Düzlem kot: (x0,z0) noktasında y0, (x1,z1) yönünde ilerledikçe y1'e varır */
export const duzlem = (x0, z0, y0, x1, z1, y1) => { const dx = x1 - x0, dz = z1 - z0, L = dx * dx + dz * dz; return (x, z) => y0 + (y1 - y0) * ((x - x0) * dx + (z - z0) * dz) / L; };
export const SERGI = { n: [[-6964, 574.5], [-6949, 563.5], [-6938, 579], [-6953, 590]], y: 115 }; // savaş uçağının durduğu beton saha
export const MEYDAN = { x: -6945, z: 683, r: 12.4 }; // üç binanın ortasındaki yuvarlak meydan
// mühendislik ve güzel sanatlar: ön (güneybatı) yüz gezinti yolunda, arka (kuzeydoğu) yüz iki kat aşağıdadır
export const GEZINTI = duzlem(-7690, 650, 187, -7513, 827, 179), ALTYOL = duzlem(-7590, 580, 178.6, -7440, 730, 173.4);
export const MUH = { on: 183.8, arka: 176.6 }, GUZ = { on: 179.6, arka: 173.8 }, KUT = 172.4, SOS = 177.5;
export const AKY = { on: 147.2, alt: 139.6 }; // kasrın giriş meydanı ve aşağıdaki bahçe
export const BATIOTO = duzlem(-7010, 650, H.kot + ARKA, -7010, 745, T.kot + ARKA), AKYOTO = duzlem(-6465, -845, 149.4, -6540, -960, 156);

/** sahalar: n çokgen, y kot ya da düzlem, egim kenardaki şev (m/m), pay kenardan dışa düz kalan genişlik */
export const PLAN = {
  adim: 4,
  yamalar: [[-7800, 480, -7200, 1320], [-7200, 480, -6720, 960], [-6720, -1080, -6240, -720]],
  sahalar: [
    // --- üç yay bina ---
    { ad: 'ubf-on', n: [...dilim(U, -41, 41, 53, 66), ].concat(), y: U.kot }, { ad: 'ubf-otopark', n: [[-6886, 640], [-6863, 645], [-6862, 694], [-6869, 703], [-6892, 702], [-6885, 672]], y: U.kot },
    { ad: 'ubf-arka', n: dilim(U, -40, 40, 6, 45), y: U.kot + ARKA }, { ad: 'meydan', n: daire(MEYDAN.x, MEYDAN.z, MEYDAN.r), y: U.kot + ARKA },
    { ad: 'huk-on', n: dilim(H, -41, 41, 53, 73.6), y: H.kot, pay: 0.4, egim: 1.1 }, { ad: 'huk-etek', n: dilim(H, -41, 41, 74.4, 77.4), y: H.kot - 1.7, pay: 0.2, egim: 1.1 }, { ad: 'sergi', n: SERGI.n, y: SERGI.y }, { ad: 'huk-arka', n: dilim(H, -40, 40, 22, 45), y: H.kot + ARKA },
    { ad: 'tur-etek', n: dilim(T, -41, 25, 74.4, 77.4), y: T.kot - 1.7, pay: 0.2, egim: 1.1 }, { ad: 'tur-teras', n: dilim(T, -40, 14, 78, 87.6), y: T.kot - 2.6, pay: 0.4, egim: 1.1 }, { ad: 'tur-on', n: dilim(T, -41, 25, 53, 73.6), y: T.kot, pay: 0.4, egim: 1.1 }, { ad: 'tur-arka', n: dilim(T, -40, 40, 24, 45), y: T.kot + ARKA },
    { ad: 'batı otopark', n: [[-7031, 645], [-7001, 642], [-6993, 690], [-6980, 745], [-7003, 748]], y: BATIOTO },
    // --- mühendislik, güzel sanatlar, laboratuvarlar ---
    { ad: 'gezinti', n: [[-7727, 682], [-7694, 634], [-7657, 633], [-7634, 656], [-7555, 736], [-7522, 770], [-7437, 849], [-7415, 870], [-7432, 948], [-7450, 942], [-7517, 850], [-7583, 902], [-7730, 762]], y: GEZINTI },
    { ad: 'muh-avlu', n: [[-7614, 652], [-7584, 626], [-7536, 682], [-7554, 704], [-7562, 712]], y: 180 }, { ad: 'muh-arka', n: [[-7611, 582], [-7584, 566], [-7462, 694], [-7484, 717]], y: ALTYOL },
    { ad: 'guz-avlu', n: [[-7514, 766], [-7522, 746], [-7496, 726], [-7444, 773], [-7470, 800]], y: 176.8 }, { ad: 'guz-arka', n: [[-7490, 718], [-7472, 698], [-7450, 716], [-7398, 757], [-7378, 800], [-7382, 846], [-7402, 862], [-7424, 846], [-7452, 812], [-7424, 780]], y: 173.8 },
    { ad: 'muh-bahce', n: [[-7560, 544], [-7480, 556], [-7432, 636], [-7418, 690], [-7436, 700], [-7568, 562]], y: duzlem(-7566, 560, 177.4, -7430, 705, 172.8), egim: 0.35 },
    // --- kütüphane ---
    { ad: 'kutuphane', n: [[-7345, 921], [-7325, 921], [-7262, 853], [-7220, 848], [-7163, 906], [-7203, 948], [-7230, 940], [-7262, 950], [-7345, 950]], y: KUT },
    // --- sosyal, siyasal, sağlık ---
    { ad: 'sosyal', n: [[-7455, 1052], [-7415, 1016], [-7265, 1024], [-7262, 1160], [-7290, 1186], [-7352, 1190], [-7376, 1146], [-7436, 1136]], y: SOS }, { ad: 'dogu otopark', n: [[-7254, 1090], [-7218, 1090], [-7218, 1188], [-7254, 1188]], y: SOS - 1.2 },
    // --- Akyokuş ---
    { ad: 'kasir-on', n: [[-6448, -932], [-6432, -957], [-6398, -950], [-6385.6, -933.1], [-6409.5, -900.9], [-6430.2, -883.2], [-6438.4, -889.0], [-6446, -900]], y: AKY.on, egim: 1.2 }, { ad: 'kasir-bahce', n: [[-6420.5, -865.4], [-6409.6, -882.5], [-6382.1, -914.2], [-6366.8, -927.3], [-6344.9, -908.4], [-6362.0, -879.5], [-6381.6, -856.9], [-6402.4, -849.7]], y: AKY.alt, egim: 1.2 },
    { ad: 'aky-otopark', n: [[-6562, -968], [-6500, -948], [-6464, -918], [-6460, -850], [-6467, -835], [-6480, -860], [-6500, -904], [-6540, -942]], y: AKYOTO, pay: 1, egim: 1 }, { ad: 'aky-kuzey', n: [[-6462, -968], [-6388, -985], [-6372, -958], [-6395, -953], [-6455, -957]], y: AKY.on + 1.4 } ],
  /** Elle verilen yol kotları: [x, z, y]; en: yarı genişlik */
  yollar: [
    { n: [[-7440, 868, 176.6], [-7430, 905, 176.9], [-7414, 952, 177.2], [-7397, 1012, SOS]], en: 27 },   // gezinti yolundan sosyal bilimlere
    { n: [[-7420, 935, 177.3], [-7380, 935, 175], [-7342, 935, KUT]], en: 9 } ]      // kütüphane yolu
};
