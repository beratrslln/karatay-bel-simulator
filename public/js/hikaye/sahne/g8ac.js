// 8. görevin açılışı, 29 saniye: kar altında Kubbe ve yolu bekleyen kuyruk; bomboş caddede, kalabalığa sırtını dönmüş kar aracı; elinde kâğıt planla karın başında duran kahraman. Son kare oyunun ilk karesidir.
// Plan ile sahanın ayrı düştüğü burada görülür; birazdan büronun planı çöker, kahramanın haritası istenir. Elindeki, büronun "KIŞ PLANI" dosyasıdır (is/dosya.js): üstündeki halka dikkatli göze burada bile görünür.
import { Rota, araciKoy } from '../yonetmen.js'; import { KUYRUK, orada } from '../meydan/gece.js'; import { azKar } from '../canli-sokak.js'; import { geceKur, geceTopla } from './sema.js'; import { Dosya } from '../is/dosya.js'; import { bedenEk } from '../alet/beden.js';
const { sin, cos, tan, PI } = Math, yum = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, kar = (a, b, t) => a + (b - a) * t;
/** Oyunun başladığı yer (g8.js → kar adımı) */
export const BASLA = [KUYRUK[0] + 3.4, KUYRUK[1] - 0.4, PI * 1.02];
/** Kubbeye giden cadde; kar aracı ters yöne, şehrin boş yanına gider */
const CADDE = new Rota([[402, 141], [392, 125], [384, 113], [378, 105], [371, 100], [365, 97], [358, 94], [330, 86.4], [300, 78.2], [281, 73]]), HIZ = 7.4, GOZ = [319.5, 1.15, 88.2];
/** Oyundaki omuz kamerası: geçişte kesme olmaz */
const omuz = (x, y, z, b) => { const c = cos(b), n = sin(b), ce = cos(0.1), se = sin(0.1), ox = x + c * 0.42, oz = z + n * 0.42, oy = y + 1.52; return [ox - n * ce * 3.3, oy + se * 3.3, oz + c * ce * 3.3, ox + n * ce * 6, oy - se * 6, oz - c * ce * 6, 18 / (tan(25 * PI / 180) * 16 / 9)]; };
const [X, Z, B] = BASLA, on = (o, s, y) => [X + sin(B) * o + cos(B) * s, y, Z - cos(B) * o + sin(B) * s], SON3 = 10;
const kam3 = (() => { const l = [], G = omuz(X, 0.064, Z, B); for (let t = 0; t <= SON3 + 1e-6; t += 0.5) { const w = yum(3.4, 9.2, t), a = [...on(-0.27 - 0.03 * t, 0.31, 2.00), ...on(0.44 + 3 * yum(2.6, 5.5, t), -0.01, 1.06 + 0.35 * yum(2.6, 5.5, t)), 36]; l.push([t, ...a.map((q, i) => kar(q, G[i], w))]); } return l; })();
const yurut = (d, dt) => { d.v.m.adim(dt, d.hik.oyuncu); d.hik.isci.adim(dt); d.isciGor(d.hik.isci); };
export default {
  ad: 'g8ac', muzik: false,
  async kur(d) { const h = d.hik; await geceKur(d, 8, { temiz: false, dizi: 'bekler', yagis: 1, yol: 0 }); d.saatAk?.(20.42); const i = h.isci; i.durus('dur', { gecis: 0 }); i.git(X, d.v.m.kotu(X, Z), Z, B); const D = d.v.dosya = new Dosya(h); D.gor(false); await D.hazir; orada(h, X, Z); const k = d.v.kar = h.arac('kar'); azKar(k.grup); k.kir?.(0.4); k.grup.visible = false; h.muzik?.cal?.('gece', { gecis: 2, guc: 0.5 }); h.parkBosalt && (d.v.bosPark = h.parkBosalt([[330, 86], [345, 90], [360, 95], [374, 102]], 4.6)); },
  topla(d) { if (d.v.dosya) { d.v.dosya.boz(); d.v.dosya = null; bedenEk(d.hik.isci).sil(); d.hik.isci.elHedef('sag', null).elHedef('sol', null); } if (d.v.kar) d.v.kar.grup.visible = false; d.farBirak(); d.hik.isci?.durus('dur', { gecis: 0 }); geceTopla(d); },
  cekim: [
    // Kubbe'den kuyruğa: herkes gelmiş, yol kapalı
    { sure: 10, zemin: true, yakin: 0.1, el: 0.12, kam: [[0, 449.5, 11.5, 88.5, 571, 33, 144, 27], [3.2, 451.0, 10.0, 86.5, 565, 25, 142, 28], [10, 462.8, 2.7, 80.6, 477, 1.15, 101.5, 36]], her: (d, t, dt) => yurut(d, dt) },
    // boş cadde: kar aracı Kubbe'yi arkasında bırakıp gelir, geçer, gider
    { sure: 9, zemin: true, yakin: 0.1, el: 0.16, kam: [[0, ...GOZ, 571, 21, 144, 25], [6, GOZ[0] - 0.5, 1.2, GOZ[2], 571, 20, 143, 26], [9, GOZ[0] - 0.8, 1.22, GOZ[2] + 0.1, 571, 22, 144, 27]], gir(d) { const k = d.v.kar; k.grup.visible = true; k.hareket('bicak', 0.02); k.isik({ far: 1, park: 1, tepe: 1, calisma: 0, fren: 0 }); }, her(d, t, dt) { const k = d.v.kar; araciKoy(d, k, CADDE, 22 + HIZ * t, {}); k.adim(dt); d.far(k); d.tepe(k); d.v.bosPark?.(); yurut(d, dt); }, cik(d) { d.v.kar.grup.visible = false; d.farBirak(); } },
    // elinde plan, önünde kar
    { sure: SON3, zemin: true, yakin: 0.04, el: 0.14, kam: kam3, gir(d) { const i = d.hik.isci; i.durus('dur', { gecis: 0 }); d.v.dosya.gor(true); bedenEk(i).iste('egil', 1, { a: 0.24, m: 0.01 }, 0.01); },
      her(d, t, dt) { const i = d.hik.isci, D = d.v.dosya, k = yum(4.6, 6.4, t); i.git(X, d.v.m.kotu(X, Z), Z, B); if (D.grup.visible) { D.kapakAci(1 - yum(4.2, 5.4, t)); D.tut(i, { yuk: kar(1.13, 0.98, k), on: kar(0.37, 0.30, k), eg: kar(0.66, 0.35, k), sal: t }); if (t > 4.4) bedenEk(i).iste('egil', 0, {}, 1.4); if (t > 7.6) { D.gor(false); i.elHedef('sag', null).elHedef('sol', null); } } yurut(d, dt); } }
  ],
  yazi: [[1.6, 4.8, 'Bu gece Şeb-i Arus. Bütün şehir meydana geliyor.', 'Nermin'], [6.0, 8.2, 'Kar da bu gece geldi.', 'Cemal Usta'], [11.0, 14.2, 'Program kar aracını buraya yolladı.', 'Tuncay'], [15.0, 17.2, 'Burda kimse yok.'], [20.2, 22.4, 'Kâğıtta plan var.'], [23.2, 25.2, 'Meydanda kar.']],
  iz: { perde: [[0, 1], [2.2, 0], [29, 0]], serit: [[0, 1], [27.4, 1], [29, 0]], akis: [[0, 1], [29, 1]], saat: [[0, 20.42], [29, 20.42]], ses: [[0, 0.3], [10, 0.4], [10.01, 0.15], [19, 0.2], [29, 1]] }
};
