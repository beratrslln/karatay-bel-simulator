// "Ben": açılış filminin hemen ardından. Cemal Usta "Uyudun mu len?" diye sorar; dünya durur, kahraman içinden cevap verir.
// Film nerede bittiyse orada başlar, 1. görev nerede başlıyorsa orada biter: kamyon kıpırdamaz, arada yalnız anılar geçer.
// Yüz, ad ve cinsiyet gösterilmez; bunun nedeni de burada söylenir: kimse sormamıştır.
import * as THREE from 'three'; import { araciKoy, sik } from '../yonetmen.js'; import { GOREV1 } from '../yer.js'; import { omuz, MERCEK, tutun } from './acilis.js'; import { rota } from '../gorev/g1.js';

const yum = (a, b, v) => { const t = sik((v - a) / (b - a)); return t * t * (3 - 2 * t); }, kar = (a, b, t) => a + (b - a) * t;
const Y0 = rota.yol(GOREV1.basla), CS = Math.cos(Y0.bas), SN = Math.sin(Y0.bas), O = omuz(GOREV1.basla), OMUZ = [...O.p, ...O.h, MERCEK];
/** Duran kamyona göre yer: sağa, arkaya, yukarı */
const kam = (sag, arka, y) => [Y0.x + CS * sag - SN * arka, y, Y0.z + SN * sag + CS * arka], EL = [1.275, 4.633, 2.2];

// ---- gece yürüyüşü: Mevlana Caddesi'nin kaldırımı, uçta Yeşil Kubbe ----
const YURU = 1.18, YURU0 = 512, YAN = 6.1, yolda = (s, yan = YAN) => { const y = rota.yol(s); return { x: y.x + Math.cos(y.bas) * yan, z: y.z + Math.sin(y.bas) * yan, bas: y.bas }; }, yoldan = (s, yan, y) => { const p = yolda(s, yan); return [p.x, y, p.z]; };

// ---- Karatay Belediyesi'nin önü: bina arkada, yüz şehre dönük ----
const BEL = { x: 329.1, z: 569.4 }, YON = 338 * Math.PI / 180, DX = Math.sin(YON), DZ = -Math.cos(YON);
/** Belediyenin önünden: uzaklık (m), binaya bakınca sola */
const on = (u, sol = 0) => ({ x: BEL.x + DX * u - DZ * sol, z: BEL.z + DZ * u + DX * sol }), nok = (u, sol, y) => { const p = on(u, sol); return [p.x, y, p.z]; };
// İki yer de belediyenin sol önündeki boşluktadır; karşıdaki (u 47'den sonra) alçak yapıların ve ağaçların dışında kalır
const DUR = on(39.6, -35.2), OTUR = on(42, -28), BINAYA = Math.atan2(on(25).x - DUR.x, DUR.z - on(25).z);
const goz = (ileri, sag, y) => [OTUR.x + DX * ileri - DZ * sag, y, OTUR.z + DZ * ileri + DX * sag];

const S = { yol: 11.5, bina: 25.5, defter: 41, sehir: 55.5, don: 69.5, son: 84 };
const kam5 = (() => { const l = []; for (let t = 0; t <= 14.001; t += 0.5) { const w = yum(0, 14, t), g = kar(-2.3, -3.6, w), h = goz(kar(1.1, 420, yum(0.4, 5.2, t) ** 1.8), 0, kar(0.45, 9, yum(0.4, 4, t)) * (1 - w)); l.push([t, ...goz(g, 0.5, 2.0 + 150 * w ** 1.7), ...h, kar(34, 28, w)]); } return l; })();

const gizle = d => { for (const a of ['kamyon', 'isci']) if (d.v[a]) d.v[a].grup.visible = false; d.farBirak(); };
const birak = i => i.elHedef('sag', null).elHedef('sol', null);
/** Duran an: tepe lambası neredeyse durur, nefes yavaşlar. hiz 1: dünya yürür */
function an(d, dt, hiz) { const k = d.v.kamyon; araciKoy(d, k, rota, GOREV1.basla, {}); k.adim(dt * hiz); d.far(k); d.tepe(k); d.calisma(k); tutun(d, dt * Math.max(0.12, hiz)); }
const anGir = d => { const { kamyon: k, isci: i } = d.v; k.grup.visible = i.grup.visible = true; k.isik({ far: 1, tepe: 1, park: 1, calisma: 1 }); i.durus('tutun', { gecis: 0 }); };
const kisi = (d, ad, p, bas, o = {}) => { const i = d.v.isci; i.grup.visible = true; birak(i); i.durus(ad, { gecis: 0, ...o }); i.git(p.x, d.zemin(p.x, p.z), p.z, bas); };

export default {
  ad: 'ben', baslik: '', muzik: 'ben',
  async kur(d) { const v = d.v, h = d.hik; await h.hazirla(1); v.kamyon = h.arac('cop'); v.kamyon.kir(0.5); v.kamyon.hareket('catal', 0); v.kamyon.hareket('dolu', 0.3); v.isci = h.isci; gizle(d); d.sokak(0); },
  topla(d) { if (d.v.kamyon) d.v.kamyon.sus = false; if (d.v.isci) birak(d.v.isci); gizle(d); },
  cekim: [
    // 1. Dünya durur: omuzdan tutunan ele
    { sure: S.yol, zemin: true, bag: true, yakin: 0.05, uc: 'dur', kam: [[0, ...OMUZ], [1.2, ...OMUZ], [S.yol, ...kam(1.6, 6.25, 2.24), ...kam(EL[0], EL[1], 2.08), 60]],
      gir: anGir, her(d, t, dt) { d.v.kamyon.sus = t > 0.6; an(d, dt, 1 - 0.97 * yum(0, 1.4, t)); }, cik: gizle },
    // 2. Dört buçuk: lambanın altından yürür, gölgesi bize uzar
    { sure: S.bina - S.yol, zemin: true, el: 0.2, kam: [[0, ...yoldan(YURU0 - 3.3, YAN + 0.55, 0.45), ...yoldan(YURU0 + 14, YAN - 0.6, 1.5), 28], [14, ...yoldan(YURU0 - 3.3 + YURU * 14 * 0.86, YAN + 0.4, 0.5), ...yoldan(YURU0 + 34, YAN - 1.4, 2.3), 28]],
      gir(d) { const p = yolda(YURU0); kisi(d, 'yuru', p, p.bas, { hiz: YURU }); const l = yolda(YURU0 + 8.5, YAN - 1.3); d.lambaKoy(l.x, d.zemin(l.x, l.z) + 4.4, l.z, 5); },
      her(d, t, dt) { const i = d.v.isci, p = yolda(YURU0 + YURU * t); i.git(p.x, d.zemin(p.x, p.z), p.z, p.bas); i.adim(dt); d.isciGor(i); }, cik: gizle },
    // 3. Belediyenin karşısında: bina büyür, o küçük kalır
    { sure: S.defter - S.bina, zemin: true, el: 0.12, kam: [[0, ...nok(43, -43, 1.0), ...nok(25, 0, 8), 24], [15.5, ...nok(42, -40.6, 0.6), ...nok(25, 0, 14), 22]],
      gir(d) { kisi(d, 'dur', DUR, BINAYA); const l = on(43.4, -37.4); d.lambaKoy(l.x, d.zemin(l.x, l.z) + 3.4, l.z, 2.2); }, her(d, t, dt) { d.v.isci.adim(dt); d.isciGor(d.v.isci); }, cik: gizle },
    // 4. O akşam: defter dizinde
    { sure: S.sehir - S.defter, zemin: true, yakin: 0.04, el: 0.25, kam: [[0, ...goz(-0.95, -1.0, 1.22), ...goz(0.35, 0.05, 0.62), 32], [14.5, ...goz(0.3, -0.76, 1.14), ...goz(0.26, 0.0, 0.56), 50]],
      gir(d) { kisi(d, 'defter', OTUR, YON); const l = goz(1.7, 1.5, 0); d.lambaKoy(l[0], d.zemin(l[0], l[2]) + 2.1, l[2], 1.3); }, her(d, t, dt) { d.v.isci.adim(dt); d.isciGor(d.v.isci); } },
    // 5. Omzundan şehre: ışıklar mahalle mahalle yanar
    { sure: S.don - S.sehir, zemin: true, kam: kam5, her(d, t, dt) { d.v.isci.adim(dt); d.isciGor(d.v.isci); }, cik: gizle },
    // 6. Duran an: el, sonra omuz. Usta bağırınca dünya yeniden yürür
    { sure: S.son - S.don, zemin: true, yakin: 0.05, uc: 'dur', kam: [[0, ...kam(1.52, 6.1, 2.32), ...kam(EL[0], EL[1], 2.14), 64], [6.5, ...kam(1.62, 6.8, 2.26), ...kam(1.2, 4.4, 1.95), 40], [12.4, ...OMUZ], [14.5, ...OMUZ]],
      gir: anGir, her(d, t, dt) { d.v.kamyon.sus = t < 9.6; an(d, dt, 0.03 + 0.97 * yum(9.4, 10.4, t)); } }
  ],
  yazi: [
    [1.6, 4.2, 'Uyumadım usta.'], [5.4, 9.4, 'Ben bu saatte hiç uyumam ki.'],
    [12.6, 16.8, 'Dört buçukta kalkarım. Botumu kapının önünde giyerim.'], [17.6, 20.2, 'Evdekiler uyanmasın.'], [21.2, 24.8, 'Yolda kimse selam vermez. Görmez ki.'],
    [26.6, 29.8, 'Burası bizim belediye. Karatay.'], [30.8, 34.8, 'Adımı sorsan bilmezler. “Sahadaki” derler.'], [35.8, 40.4, 'Bir kere yukarı çıktım. Botum çamurdu. Utandım, indim.'],
    [42.4, 44.6, 'Kimse bir şey demedi.'], [46.2, 48.8, 'Kendime azıcık kırıldım.'], [50.2, 54.4, 'O akşam şu defteri aldım.'],
    [56.4, 60.8, 'Nerde çukur var, hangi konteyner boş… yazıyorum.'], [61.8, 65.0, 'Seksen mahalle. Çoğunu süpürdüm.'], [65.8, 69.0, 'Bir yeri süpürdün mü, tanıyorsun.'],
    [70.6, 73.8, 'Ne yazdığımı kimse sormadı daha.'], [74.8, 77.6, 'Sorarlar belki. Bir gün.'], [79.4, 83.6, 'Acemi! Sana diyom! Tut şu konteyneri!', 'Cemal Usta']
  ],
  iz: {
    perde: [[0, 0], [11.0, 0], [11.45, 1], [11.55, 1], [12.3, 0], [68.9, 0], [69.45, 1], [69.55, 1], [70.2, 0]], serit: [[0, 0], [1.6, 1], [81.6, 1], [83.8, 0]],
    saat: [[0, 5.5], [11.49, 5.5], [11.5, 4.75], [25.49, 4.8], [25.5, 5.9], [40.99, 5.98], [41, 18.2], [55.49, 18.35], [55.5, 18.6], [69.49, 19.6], [69.5, 5.5], [84, 5.5]],
    ses: [[0, 1], [1.3, 0.05], [11.5, 0.05], [12.5, 0.35], [68.5, 0.5], [69.5, 0.04], [78.8, 0.04], [79.8, 1], [84, 1]], poz: [[0, 1], [25.49, 1], [25.5, 1.15], [40.99, 1.15], [41, 1.7], [55.49, 1.7], [55.5, 1.6], [66, 1], [84, 1]], akis: [[0, 0.2], [0.8, 0.02], [11.49, 0.02], [11.5, 1], [69.49, 1], [69.5, 0.02], [78.9, 0.02], [80, 1]],
    lamba: [[0, 0], [54, 0], [54.01, 13.5], [57.5, 13.5], [67, 0], [84, 0]], sokak: [[0, 0], [40.99, 0], [41, 0.5], [69.49, 0.5], [69.5, 0]]
  }
};
