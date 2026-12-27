// 8. görevin sonu, 112 saniye: hiçbir şey yapılmaz. Çay, kar, uzaktan ney, perdeden taşan ışık, susan telsiz. Semazen gösterilmez; meydan ve bekleyenler görünür.
import * as THREE from 'three'; import { GeceMeydan, CAY, DUGUM, PERDE, orada } from '../meydan/gece.js'; import { CayYeri } from '../meydan/cay-yeri.js'; import { Buhar } from '../buhar.js';
const V = new THREE.Vector3(), W = new THREE.Vector3(), sik = v => Math.min(1, Math.max(0, v)), yum = (a, b, v) => { const t = sik((v - a) / (b - a)); return t * t * (3 - 2 * t); }, S = Math.sin(CAY.bas), C = Math.cos(CAY.bas);
/** Oturana göre yer: ön (perdeye), sağ, yukarı */
const goz = (on, sag, y) => [CAY.x + S * on + C * sag, y + 0.064, CAY.z - C * on + S * sag];
/** Meydanı ve oturanı kurar; görevden gelindiyse onunkini kullanır. Final de bunu çağırır */
export async function geceKur(d, no, o = {}) { const h = d.hik; await h.hazirla(no); if (h.G?.m) d.v.m = h.G.m; else { d.v.kendi = true; h.esyalar?.(...DUGUM); d.v.m = new GeceMeydan(h, { temiz: true, dizi: 'oturmus', yagis: 0.8, yol: 1, ...o }); } d.saatAk?.(22, o.hava); const i = h.isci; i.grup.visible = true; i.elHedef('sag', null).elHedef('sol', null); h.oyuncu.mod = null; if (h.trafik) h.trafik.bos = [500, 140, 120 * 120]; return d.v.m; }
export function geceTopla(d) { const h = d.hik; if (d.v.kendi) { d.v.m?.birak(); if (!h.acik) { h.temizlik?.(); h.temizlik = null; h.isci.grup.visible = false; } } d.v.m = null; }
export const yurut = (d, dt) => { const m = d.v.m; m.adim(dt, d.hik.oyuncu); d.v.cay?.adim(dt, d.v.erime ?? 0.018); d.hik.isci.adim(dt); d.isciGor(d.hik.isci); };
const oturt = (d, durus = 'otur', o = {}) => { const i = d.hik.isci, c = d.v.cay.otur; i.durus(durus, { gecis: 0, yukseklik: c.yukseklik, ...o }); i.git(c.x, c.y, c.z, c.bas); orada(d.hik, c.x, c.z); };
// son çekim: oturanın arkasından yükselir, meydan bir ışık halkasına döner
const SON = 38, kamSon = (() => { const l = []; for (let t = 0; t <= SON + 1e-6; t += 0.5) { const w = yum(0, 34, t), g = Math.pow(w, 1.6), on = -2.6 - 74 * g, y = 1.5 + 88 * g, h = goz(13 + 6 * w, -1.5 * w, 1.7 * (1 - w)); l.push([t, ...goz(on, 0.75 - 9 * g, y), ...h, 40 + 6 * w]); } return l; })();

export default {
  ad: 'sema', muzik: 'sema',
  async kur(d) { await geceKur(d, 8); const m = d.v.m, h = d.hik; if (h.G?.cay) d.v.cay = h.G.cayYeri; if (!d.v.cay) { d.v.cayKendi = true; d.v.cay = new CayYeri(h, { ...CAY, kot: (x, z) => m.kotu(x, z) }); } m.kisi?.engel([{ x: DUGUM[0] - 0.4, z: DUGUM[1], r: 3.7 }, { x: CAY.x, z: CAY.z, r: 1.7 }, { x: goz(0, 0.66)[0], z: goz(0, 0.66)[2], r: 1 }]); d.v.erime = 0.018; m.perde.isik({ guc: 1.15, sema: 1, huzme: 1 }); h.suren('cizirti')?.guc(0); },
  topla(d) { d.v.buhar?.boz(); d.v.buhar = null; if (d.v.cayKendi) d.v.cay.birak(); d.v.cay = null; geceTopla(d); },
  cekim: [
    { sure: 17, zemin: true, yakin: 0.06, el: 0.14, kam: [[0, ...goz(-3.9, 1.05, 1.12), ...goz(16, -1.6, 2.35), 40], [17, ...goz(-3.1, 0.9, 1.06), ...goz(16, -1.3, 2.5), 37]], gir(d) { oturt(d); }, her: (d, t, dt) => yurut(d, dt) },
    { sure: 13, zemin: true, yakin: 0.02, el: 0.12, kam: [[0, ...goz(-0.44, 0.50, 0.505), ...goz(0.1, 0.64, 0.40), 27], [13, ...goz(-0.36, 0.58, 0.47), ...goz(0.1, 0.66, 0.395), 25]], her: (d, t, dt) => yurut(d, dt) },
    { sure: 16, zemin: true, yakin: 0.1, el: 0.16, kam: [[0, 468.6, 1.75, 137.5, 505, 5.0, 147.4, 31], [16, 470.6, 1.95, 141.0, 505, 4.6, 146.2, 31]], her: (d, t, dt) => yurut(d, dt) },
    { sure: 14, zemin: true, yakin: 0.05, el: 0.12, kam: [[0, DUGUM[0] - 3.1, 0.34, DUGUM[1] + 1.5, DUGUM[0] + 4, 0.55, DUGUM[1] - 0.6, 36], [14, DUGUM[0] - 2.5, 0.40, DUGUM[1] + 0.9, DUGUM[0] + 4, 0.62, DUGUM[1] - 0.3, 34]], her: (d, t, dt) => yurut(d, dt) },
    { sure: 14, zemin: true, yakin: 0.02, el: 0.1, kam: [[0, ...goz(-0.24, 0.62, 0.80), ...goz(0.02, 0.63, 0.35), 32], [14, ...goz(-0.17, 0.62, 0.70), ...goz(0.03, 0.62, 0.35), 30]], gir(d) { oturt(d, 'cay'); d.v.cay.bardak.visible = false; d.v.cay.u.halka.value = Math.max(0.8, d.v.cay.u.halka.value); d.v.buhar = new Buhar({ en: 0.06, boy: 0.17 }); d.ekle(d.v.buhar.ag); }, her(d, t, dt) { yurut(d, dt); d.v.buhar.koy(d.hik.isci.kemik('bardak-agiz').getWorldPosition(V), dt); }, cik(d) { d.v.buhar?.boz(); d.v.buhar = null; } },
    { sure: SON, zemin: true, yakin: 0.1, el: 0.08, kam: kamSon, her: (d, t, dt) => { yurut(d, dt); if (t > 23.4 && !d.v.ses) { d.v.ses = 1; d.hik.ses1?.('telsiz-ac', { g: 0.6 }); } } }
  ],
  yazi: [[6.5, 9, 'Telsizde kimse yok.'], [10.4, 12.2, 'İlk defa.'], [99.4, 102.6, 'Sabah belediyenin önüne gel.', 'Müdür'], [103.8, 105.6, 'İyi geceler.', 'Müdür']],
  iz: { perde: [[0, 1], [2.5, 0], [107, 0], [112, 1]], serit: [[0, 1], [112, 1]], akis: [[0, 1], [112, 1]], ses: [[0, 0.4], [6, 0.12], [14, 0], [112, 0]], poz: [[0, 1.12], [17, 1.12], [17.001, 1.35], [30, 1.35], [30.001, 1.1], [112, 1.1]] }
};
void V; void W; void PERDE; export { goz as cayGoz, oturt };
