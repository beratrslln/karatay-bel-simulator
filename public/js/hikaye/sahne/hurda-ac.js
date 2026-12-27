// Hurda'nın açılışı, 29 saniye: boş çay masası, kuruyan bardak izleri, "unutulan" anahtar. Güneş gider, gölge masayı geçer; uzakta bir kamyon geri gider, sesi duvara yaklaştıkça sıklaşır.
// Fikir burada doğar ve görülür: kamyonun arkasındaki göz. Lamba yanınca anahtarın gölgesi uzar; el uzanır, telsiz konuşur, el havada kalır. "Bulursan ses etme." Anahtar masada kalır, oyun onu almakla başlar.
import * as THREE from 'three'; import { sik } from '../yonetmen.js'; import { bedenEk } from '../alet/beden.js'; import { TABLA } from '../alet/masa.js'; import { YERLER } from '../alet/santiye.js'; import { SENSOR } from '../alet/hurdalik.js'; import { MASA_ONU } from '../gorev/g3.js'; import { sahneHazir, sahneAdim, sahneTopla, ARAC } from '../gorev/hurda.js'; import { kareyeBitir } from '../alet/kare.js';
import { BIP_HIZ } from '../muzik/ezgi.js'; // kamyonun ötüşü udun beşlisidir
const { sin, PI, max } = Math, V = new THREE.Vector3(), yum = (a, b, v) => { const t = sik((v - a) / (b - a)); return t * t * (3 - 2 * t); }, kar = (a, b, t) => a + (b - a) * t, S = [7.2, 7.4, 8.4, 6.4], B = S.reduce((l, s) => [...l, l.at(-1) + s], [0]), Y = TABLA.y;
/** Uzakta geri giden kamyonun ötüşü, ikinci çekimin kamerasıyla aynı uzaklığı ölçer: kamera göze yaklaştıkça sıklaşır, dibinde susar. Kesmenin üstünden sürer */
const YAK = [[0, 2.55], [5.2, 0.075]], uzak = t => kar(YAK[0][1], YAK[1][1], yum(0, YAK[1][0], t - S[0])), OTUS = []; for (let t = 3.0; t < S[0] + YAK[1][0]; t += t < S[0] ? 1.0 : 0.09 + 0.36 * uzak(t)) OTUS.push(t);
/** Çekimlerin kamerası kendi yerelindedir; kur içinde dünyaya çevrilir. yer: masa | kamyon | kapi */
const cevir = (d, L) => { const k = d.v.k, m = k.masa.grup, C = { masa: p => ARAC.yer(m, ...p), kamyon: p => k.h.kamyonDan(...p), kapi: p => k.h.dunya(...p) }; m.updateWorldMatrix(true, true); for (const c of L) if (c.yer) { c.yerel ||= c.kam; c.kam = c.yerel.map(([t, x, y, z, hx, hy, hz, ...o]) => [t, ...C[c.yer]([x, y, z]).toArray(), ...C[c.yer]([hx, hy, hz]).toArray(), ...o]); } };
const dur = (d, dt, x, z, eg = 0) => { const i = d.hik.isci, [a, b] = ARAC.masaYeri(x, z), bas = ARAC.bakis(ARAC.yon(d.v.k.masa.grup, 0, 0, -1)); i.git(a, d.zemin(a, b), b, bas); bedenEk(i).iste('egil', eg > 0 ? 1 : 0, { a: max(0.02, eg), m: 0.05 }, 0.02); i.adim(dt); d.isciGor(i); return i; };
export default {
  ad: 'hurda-ac', baslik: 'Hurda', muzik: false, an: { otus: OTUS[0], lamba: B[2] + 0.7, telsiz: B[2] + 2.9 },
  async kur(d) {
    const k = await sahneHazir(d, 'anahtar'), h = k.h; ARAC.lambaYeri(d.hik, 0); h.yak(0, true); h.salin = 0.02; k.anahtar.grup.visible = true; cevir(d, d.simdi.cekim); const [x, z] = ARAC.masaYeri(...MASA_ONU), bas = ARAC.bakis(ARAC.yon(k.masa.grup, 0, 0, -1)); d.v.on = { x, z, bas, ky: bas }; kareyeBitir(d, d.v.on);
  },
  topla(d) { const k = d.v.k; if (k) { const i = d.hik.isci; k.h.yak(1, true); k.uc = {}; bedenEk(i).sil(); i.elHedef('sag', null).elHedef('sol', null); if (!d.v.kendi) d.hik.oyuncu.koy(d.v.on.x, d.v.on.z, d.v.on.bas, d.v.on.ky); } sahneTopla(d); },
  her(d, t, dt) { sahneAdim(d, dt); const n = d.v.otus ||= [0]; while (OTUS[n[0]] < t) d.hik.ses1('bip', { g: 0.10 + 0.10 * yum(3, 12, OTUS[n[0]++]), hiz: BIP_HIZ[1] }); },
  cekim: [
    // 1. Masa: çay izleri, anahtar. Beş saatlik ışık yedi saniyede geçer; anahtarın gölgesi tahtanın üstünde döner
    { sure: S[0], yer: 'masa', yakin: 0.02, el: 0.05, kam: [[0, -0.14, Y + 0.120, 0.43, 0.06, Y + 0.006, 0.17, 36], [7.2, -0.02, Y + 0.088, 0.385, 0.115, Y + 0.004, 0.20, 44]], her(d, t, dt) { d.hik.isci.grup.visible = false; void t; void dt; }, cik(d) { d.hik.isci.grup.visible = true; } },
    // 2. Kamera Boncuk'un ölü gözüne geri giden bir kamyon gibi yanaşır; uzaktaki öteki kamyonun sesi onun yerine öter. Göz ne işe yarar, söylenmeden görülür
    { sure: S[1], yer: 'kamyon', yakin: 0.012, el: 0.06, kam: [[0, -2.05, 1.52, 7.05, -0.55, 1.14, 4.87, 30], [5.2, -0.945, 1.209, 4.950, -0.911, 1.2, 4.872, 34], [7.4, -0.940, 1.208, 4.946, -0.911, 1.2, 4.872, 36]], her(d, t, dt) { dur(d, dt, MASA_ONU[0], MASA_ONU[1]); } },
    // 3. Masanın kenarından: lamba yanar, sallanır; el anahtara iner, telsiz konuşunca havada kalır
    { sure: S[2], yer: 'masa', yakin: 0.02, el: 0.06, kam: [[0, -0.16, Y + 0.330, 0.52, 0.15, Y + 0.012, 0.225, 36], [8.4, -0.11, Y + 0.300, 0.48, 0.155, Y + 0.018, 0.222, 41]], gir(d) { d.v.l = 0; }, her(d, t, dt) {
      const k = d.v.k, h = d.hik, i = dur(d, dt, MASA_ONU[0] + 0.10, MASA_ONU[1], 0.30); if (t > 0.7 && !d.v.l) { d.v.l = 1; k.ses.cal('tik', { g: 0.8, hiz: 0.55 }); k.h.yak(1); k.h.salin = 0.34; } if (t > 2.9 && d.v.l === 1) { d.v.l = 2; h.ses1('telsiz-ac', { g: 0.7 }); }
      const in_ = yum(1.4, 2.75, t), don = yum(5.9, 7.4, t), tit = t > 2.9 && t < 6 ? 0.0016 * sin(t * 2.3) : 0, p = ARAC.yer(k.masa.grup, kar(0.30, 0.150, in_) + 0.16 * don, Y + kar(0.24, 0.062, in_) + 0.10 * don + tit, kar(0.46, 0.232, in_) + 0.24 * don), m = k.masa.grup; ARAC.kavra(h, 'sag', p, { avuc: ARAC.yon(m, -0.20, -0.95, -0.15), boru: ARAC.yon(m, -0.80, 0.1, 0.55), sik: 0.28, r: 0.02, parmak: [0.24, 0.30, 0.38, 0.46, 0.22].map(v => v + 0.10 * yum(2.9, 3.1, t) * (1 - don)) }); if (t > 6.6 && d.v.l === 2) { d.v.l = 3; h.ses1('telsiz-kapa', { g: 0.5 }); } void i; } },
    // 4. Yukarıdan: tentenin ışığı, karanlık çit, ardındaki kamyon. Kamera kahramanın omzuna iner, oyun oradan sürer
    { sure: S[3], yakin: 0.08, uc: 'dur', yer: 'kapi', kam: [[0, -8.6, 4.3, 9.8, 0.6, 0.6, -2.4, 26], [3.0, -6.8, 3.2, 9.6, -0.4, 0.9, 0.2, 24], [6.4, -3.5, 1.8, 9.0, -3.5, 1.2, 0, 22]], gir(d) { d.hik.isci.elHedef('sag', null); }, her(d, t, dt) { dur(d, dt, MASA_ONU[0], MASA_ONU[1]); } }
  ],
  yazi: [[7.7, 10.2, 'Geri giden kamyon. Duvara yaklaştıkça sık ötüyor.'], [10.7, 12.9, 'Konteynere de böyle bir göz takayım…'], [13.1, 14.4, '…doldukça o ötsün.'], [18.2, 19.9, 'Anahtarı düşürmüşüm Acemi.', 'Cemal Usta'], [20.3, 21.7, 'Bulursan ses etme.', 'Cemal Usta'], [24.0, 25.2, 'Bulmadım usta.', 'Acemi'], [25.9, 26.8, 'İyi.', 'Cemal Usta']],
  iz: { serit: [[0, 0], [0.9, 1], [28.0, 1], [29.4, 0]], perde: [[0, 1], [1.2, 0], [29.4, 0]], saat: [[0, 14.9], [6.9, 19.15], [29.4, 19.25]], poz: [[0, 1.2], [7.15, 1.25], [7.2, 2.1], [14.55, 2.0], [14.6, 1.35], [23.0, 1.3], [26.0, 1.5], [29.4, 1]], akis: [[0, 1], [29.4, 1]] }
};
void B; void V; void PI; void YERLER; void SENSOR;
