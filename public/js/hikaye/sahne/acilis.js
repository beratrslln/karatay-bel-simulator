// Açılış filmi "05.30": on çekim, 140 saniye. Kesme anları müziğin vuruşlarıdır (beste.js → FILM).
// Son çekim birinci görevin ilk karesine bağlanır: kamyon aynı yerde, kamera aynı omuzda; oyun kesmesiz başlar.
import * as THREE from 'three'; import { Rota, araciKoy, sik } from '../yonetmen.js'; import { CADDE, GOREV1 } from '../yer.js'; import { FilmKagit } from './kagit.js'; import { Buhar } from '../buhar.js';

const K = { sehir: 11, meydan: 27, cadde: 39, defter: 52, sabah: 66, sessizlik: 94, nokta: 102, baslik: 118, dalis: 130, son: 140 }, VURUS = [11, 12.75, 14.5, 16.25, 18, 19.75, 21.5, 23.25, 25];
const V = new THREE.Vector3(), yum = (a, b, v) => { const t = sik((v - a) / (b - a)); return t * t * (3 - 2 * t); }, kar = (a, b, t) => a + (b - a) * t;

// ---- yerler ----
const rota = new Rota(CADDE), OTUR = { x: 398.6, z: 141.2 };                 // kaldırımın kenarı: önünden tramvay geçer, karşısında Yeşil Kubbe
const SU = { x: 452.6, z: 143.0 }, KUBBE = [571, 144];                       // meydandaki su birikintisi
/** Yolun s. metresi, sağa yan metre */
const yolda = (s, yan = 0) => { const y = rota.yol(s); return { x: y.x + Math.cos(y.bas) * yan, z: y.z + Math.sin(y.bas) * yan, bas: y.bas }; };
/** Zamana bağlı kameradan anahtar üretir: f(t) → [x, y, z, hx, hy, hz, mercek?] */
const anahtar = (sure, adim, f) => { const l = []; for (let t = 0; t < sure + 1e-6; t += adim) l.push([t, ...f(t)]); return l; };

// 4. çekim: kamera kaldırımda durur, kamyon yanından geçer
const GECIS = 545, HIZ4 = 8.2, s4 = t => GECIS + HIZ4 * (t - 6.9), GOZ4 = yolda(GECIS + 1.5, 5.1);
const kam4 = anahtar(K.defter - K.cadde, 0.65, t => { const s = s4(t), q = yum(5.2, 7.4, t), h = yolda(s + kar(3.5, -4.6, q), kar(0, 0.9, q)); return [GOZ4.x, 1.28, GOZ4.z, h.x, kar(1.75, 1.7, q), h.z, kar(34, 52, yum(7, 12.5, t))]; });
export const MERCEK = 18 / (Math.tan(25 * Math.PI / 180) * 16 / 9);   // oyundaki kameranın 50° görüş açısı
// 10. çekim: tepeden kahramanın omzuna. Kamyon görevin başladığı yere doğru gider
export const HIZ10 = 5.2; const SURE10 = K.son - K.dalis, s10 = t => GOREV1.basla - HIZ10 * (SURE10 - t), ORTA = yolda(s10(0));
export const omuz = s => { const y = rota.yol(s), c = Math.cos(y.bas), n = Math.sin(y.bas), x = y.x + c * 1.0 - n * 4.83, z = y.z + n * 1.0 + c * 4.83, ce = Math.cos(0.1), se = Math.sin(0.1), ox = x + c * 0.42, oz = z + n * 0.42, oy = 0.5 + 1.52; return { p: [ox - n * ce * 3.3, oy + se * 3.3, oz + c * ce * 3.3], h: [ox + n * ce * 6, oy - se * 6, oz - c * ce * 6] }; };
const kam10 = anahtar(SURE10, 0.25, t => {
  const w = yum(0, 8.0, t) ** 1.1, o = omuz(s10(t)), y = yolda(s10(t)), u = 1 - w, yuk = 1020 * Math.pow(u, 2.6), a = kar(Math.PI, y.bas + Math.PI, yum(1.2, 6.8, t)), yat = yuk * 0.6 * yum(0.4, 4, t) + 60 * u * w; const q = yum(4.4, 8.1, t);
  const px = y.x + Math.sin(a) * yat, pz = y.z - Math.cos(a) * yat + 0.02 * u, e = q; return [kar(px, o.p[0], e), kar(yuk + 2.6, o.p[1], e), kar(pz, o.p[2], e), kar(y.x, o.h[0], e), kar(0.5, o.h[1], e), kar(y.z, o.h[2], e), kar(40, MERCEK, yum(3.5, 8.0, t))];
});

/** Kürek vuruşuyla sönen mahalleler: her vuruşta bir basamak, vuruştan hemen sonra hızla. Başlıkta şehir bütünüyle söner, dalışta geri yanar */
const YURU3 = 1.271;   // sağ bot suya tam 33. saniyede basar (müzikteki vuruş)
const lambaIzi = () => { const l = [[0, 0]]; VURUS.forEach((v, i) => { l.push([v + 0.02, i * 1.5], [v + 0.34, (i + 1) * 1.5]); }); l.push([K.meydan, 13.5], [K.meydan + 0.01, 0], [116.2, 0], [120.6, 13.6], [130.4, 13.6], [135, 0]); return l; };

async function kur(d) {
  const v = d.v, h = d.hik; await h.hazirla(1); v.kamyon = h.arac('cop'); v.kamyon.kir(0.5); v.kamyon.hareket('catal', 0); v.kamyon.hareket('dolu', 0.3); v.isci = h.isci; gizle(d);
  v.kagit = await FilmKagit.hazirla(d.al, d.e.kagit, { x: ORTA.x, z: ORTA.z }); v.kagit.kap.hidden = true; d.e.baslik.replaceChildren(Object.assign(document.createElement('h2'), { textContent: 'Yeni Adet' }), Object.assign(document.createElement('span'), { className: 'sIsik' })); d.sokak(0);
}
const gizle = d => { for (const a of ['kamyon', 'isci']) if (d.v[a]) d.v[a].grup.visible = false; d.farBirak(); };
const topla = d => { gizle(d); d.v.kagit?.boz(); d.v.kagit = null; };

/** İşçi kamyonun arkasında: ayaklar basamakta, eller tutamaklarda */
export function tutun(d, dt) { const k = d.v.kamyon, i = d.v.isci; k.nokta('basamakSag').getWorldPosition(V); const m = k.grup.matrixWorld.elements; i.git(V.x, V.y, V.z, Math.atan2(-m[8], m[10])); i.elHedef('sag', k.nokta('tutunSagUst').getWorldPosition(V)); i.adim(dt); d.isciGor(i); }
const birak = i => i.elHedef('sag', null).elHedef('sol', null);
function kamyonGider(d, s, dt) { const k = d.v.kamyon; araciKoy(d, k, rota, s, {}); k.adim(dt); d.far(k); d.tepe(k); d.calisma(k); tutun(d, dt); }

export default {
  ad: 'acilis', baslik: '05.30', kur, topla,
  cekim: [
    // 1. Siyah: yalnız kürek
    { sure: K.sehir, kam: [[0, -760, 430, 560, 420, 20, 40, 34]], gir: gizle },
    // 2. Gece şehir: her kürek vuruşunda bir mahallenin ışığı söner, ufuk ağarır
    { sure: K.meydan - K.sehir, bag: true, gir: gizle, kam: [[0, -760, 430, 560, 420, 20, 40, 34], [16, -560, 300, 430, 470, 14, 60, 36]] },
    // 3. Mevlana'nın önü: su birikintisinde ters duran Yeşil Kubbe, bot basar, görüntü dağılır
    { sure: K.cadde - K.meydan, zemin: true, yakin: 0.03, kam: [[0, SU.x - 3.2, 0.21, SU.z - 0.1, KUBBE[0], 0.5, KUBBE[1], 23], [12, SU.x - 2.55, 0.25, SU.z + 0.05, KUBBE[0], 2.2, KUBBE[1], 24.5]],
      gir(d) { const i = d.v.isci, m = ad => d.simgeler.liste.find(y => y.ad === ad)?.g; d.v.su = d.su({ yer: [SU.x, SU.z], kot: (d.zemin.ham || d.zemin)(SU.x, SU.z) + 0.075, r: 1.5, yayvan: 1.75, yon: 0.1, tohum: 3 }, [m('mevlana'), m('selimiye'), i.grup].filter(Boolean)); i.grup.visible = true; i.gorunum(0); birak(i); i.durus('yuru', { gecis: 0, hiz: YURU3 }); d.v.basti = [0, 0]; },
      her(d, t, dt) {
        const i = d.v.isci, s = (t - 6) * YURU3, x = SU.x - 0.95 + s * 0.05, z = SU.z - 0.75 + s, y = (d.zemin.ham || d.zemin)(SU.x, SU.z) + 0.055; i.git(x, y, z, Math.PI * 0.985); i.adim(dt); d.isciGor(i); const b = d.v.su; b.zaman(t);
        for (const [n, ad] of ['ayak-sag', 'ayak-sol'].entries()) { const p = i.kemik(ad).getWorldPosition(V), alt = p.y - y; if (d.v.basti[n] && alt < 0.125) { d.v.basti[n] = 0; if (Math.hypot(p.x - SU.x, (p.z - SU.z)) < 2.4) { b.bas(p.x + 0.02, p.z + 0.06, 1); (d.v.anlar ||= []).push([t, n]); } } else if (alt > 0.138) d.v.basti[n] = 1; }
      }, cik(d) { gizle(d); d.su(null); d.v.su = null; } },
    // 4. Boş cadde: tepe lambası cepheleri yalar, arkada tutunan biri
    { sure: K.defter - K.cadde, zemin: true, el: 0.25, kam: kam4,
      gir(d) { const { kamyon: k, isci: i } = d.v; k.grup.visible = i.grup.visible = true; k.isik({ far: 1, tepe: 1, park: 1, calisma: 1 }); i.durus('tutun', { gecis: 0 }); }, her(d, t, dt) { kamyonGider(d, s4(t), dt); }, cik: gizle },
    // 5. Eldiven, çay, defter
    { sure: K.sabah - K.defter, zemin: true, yakin: 0.03, el: 0.3, kam: [[0, 399.70, 0.74, 140.62, 399.03, 0.655, 141.25, 45], [14, 399.58, 0.79, 140.71, 399.0, 0.645, 141.24, 50]],
      gir(d) { const i = d.v.isci; i.grup.visible = true; birak(i); i.durus('cay', { gecis: 0 }); i.git(OTUR.x, d.zemin(OTUR.x, OTUR.z), OTUR.z, Math.PI / 2); d.lambaKoy(400.15, i.y + 2.05, 140.1, 1.9); d.v.buhar = new Buhar({ en: 0.11, boy: 0.26, guc: 0.3 }); d.ekle(d.v.buhar.ag); }, her(d, t, dt) { const i = d.v.isci; i.adim(dt); d.isciGor(i); d.v.buhar.koy(i.kemik('bardak').getWorldPosition(V).setY(V.y + 0.05), dt); }, cik(d) { d.farBirak(); d.v.buhar.boz(); } },
    // 6. Şehir uyanır, o oturur
    { sure: K.sessizlik - K.sabah, zemin: true, kam: [[0, 394.2, 0.98, 142.2, 470, 5.9, 143.6, 31], [28, 395.1, 0.95, 142.05, 470, 5.6, 143.4, 33]],
      gir(d) { const i = d.v.isci; i.grup.visible = true; i.durus('otur', { gecis: 0 }); i.git(OTUR.x, d.zemin(OTUR.x, OTUR.z), OTUR.z, Math.PI / 2); }, her(d, t, dt) { d.v.isci.adim(dt); d.isciGor(d.v.isci); } },
    // 7. Sessizlik: omzuna yaklaşma
    { sure: K.nokta - K.sessizlik, zemin: true, bag: true, uc: 'dur', /* ilk bakış önceki çekimle aynı doğrultuda ama yakında: uzak hedeften yakına giden eğri kameranın arkasına sarkar */ kam: [[0, 395.1, 0.95, 142.05, 399.594, 1.229, 142.131, 33], [2.8, 396.3, 1.0, 142.6, 400.1, 0.86, 141.55, 34], [5.6, 398.0, 0.98, 142.5, 398.9, 0.58, 141.14, 40], [8, 398.75, 0.92, 142.32, 398.72, 0.5, 141.08, 50]], gir(d) { d.hik.trafik.bos = [470, 143, 95 * 95]; }, her(d, t, dt) { const i = d.v.isci; if (t > 2 && i.simdi.ad !== 'defter') i.durus('defter', { gecis: 1.2 }); i.adim(dt); d.isciGor(i); }, cik(d) { gizle(d); d.hik.trafik.bos = null; } },
    // 8. Nokta: kâğıt şehre dönüşür
    { sure: K.baslik - K.nokta, kam: [[0, ORTA.x, 1500, ORTA.z, ORTA.x, 0, ORTA.z, 40], [16, ORTA.x, 1240, ORTA.z, ORTA.x, 0, ORTA.z, 40]],
      her(d, t) { d.v.kagit.kare(t, 40 / 36 * innerWidth / Math.max(1, kar(1500, 1240, t / 16) - d.zemin(ORTA.x, ORTA.z))); }, cik(d) { d.v.kagit.kap.hidden = true; } },
    // 9. Tek ışık ve başlık
    { sure: K.dalis - K.baslik, bag: true, kam: [[0, ORTA.x, 1240, ORTA.z, ORTA.x, 0, ORTA.z, 40], [12, ORTA.x, 1020, ORTA.z, ORTA.x, 0, ORTA.z, 40]] },
    // 10. Dalış: tek ışık kamyondur; kamera arkasındaki omza oturur, oyun başlar
    { sure: SURE10, bag: true, zemin: true, kam: kam10,
      gir(d) { const { kamyon: k, isci: i } = d.v; k.grup.visible = i.grup.visible = true; k.isik({ far: 1, tepe: 1, park: 1, calisma: 1 }); i.durus('tutun', { gecis: 0 }); }, her(d, t, dt) { kamyonGider(d, s10(t), dt); d.e.baslik.lastChild.style.opacity = 1 - yum(0.5, 3.2, t); } }
  ],
  yazi: [[2.0, 5.4, 'Bir şehir her gece kirlenir.'], [6.4, 10.4, 'Her sabah temiz uyanır.'], [17.5, 22, 'Kimse bunun nasıl olduğunu sormaz.'], [41, 46.2, 'Günaydın Karatay. Saat beş buçuk.', 'Nermin'], [58, 61.4, 'Bana “görünmez” derler.'], [87.5, 90, 'Olsun.'], [97, 101, 'Görünmeyen, her şeyi görür.'], [135, 139.6, 'Acemi! Uyudun mu len? Tut şu konteyneri!', 'Cemal Usta']],
  iz: {
    perde: [[0, 1], [11, 1], [11.6, 0], [26.6, 0], [27, 0]], serit: [[0, 1], [137.4, 1], [139.6, 0]],
    saat: [[0, 5.62], [11, 5.62], [27, 5.93], [27.01, 6.02], [39, 6.06], [39.01, 5.88], [52, 5.93], [52.01, 6.08], [66, 6.16], [94, 8.6], [102, 8.65], [102.01, 5.45], [139.99, 5.45], [140, 5.5]],
    ses: [[0, 0.2], [10.9, 0.2], [11.6, 0.8], [92.5, 0.8], [94.2, 0], [102.5, 0], [118, 0.25], [130, 0.6], [140, 1]], poz: [[0, 1], [51.99, 1], [52, 2.1], [65.99, 2.1], [66, 1.25], [80, 1]], lamba: lambaIzi(), akis: [[0, 1], [66, 1], [68, 14], [90, 14], [93.5, 0.05], [102, 0.05], [102.01, 1]], sokak: [[0, 0], [66, 0], [66.01, 0.02], [70, 0.12], [82, 1], [102, 1], [102.01, 0], [140, 0]], baslik: [[0, 0], [119.6, 0], [120.2, 0.001], [121, 1], [129.6, 1], [132.4, 0]]
  }
};
