// İşçinin hazır duruşlarının üstüne binen gövde ekleri: öne eğilme, çömelme, kucakta yük. Ayaklar yerde, eller elHedef'te kalır.
//   const B = bedenEk(isci); B.iste('egil', 1, { a: 0.7, m: 0.12 }); her karede kendiliğinden yumuşar; B.birak() hepsini söndürür
import * as THREE from 'three'; import { Durus, P, Q, S, sikis, yum } from '../isci/isci-durus.js';
const EU = new THREE.Euler(0, 0, 0, 'YXZ'), T = new THREE.Quaternion(), ARA = new Durus(), ESK = new Durus(), eg = (D, i, x, y = 0, z = 0) => D.q[i].multiply(T.setFromEuler(EU.set(x, y, z)));
const EK = {
  /** a: öne toplam eğim (rad), m: leğenin indiği yol (m), don: sağa dönüş */
  egil(D, w, { a = 0.5, m = 0.06, don = 0 }) { a *= w; const k = D.p[P.kok]; k.y -= m * w; k.z += Math.sin(a) * 0.17; eg(D, Q.kok, -a * 0.42, -don * w * 0.3); eg(D, Q.bel, -a * 0.25, -don * w * 0.2); eg(D, Q.sirt, -a * 0.2, -don * w * 0.25); eg(D, Q.gogus, -a * 0.13, -don * w * 0.25); eg(D, Q.boyun, a * 0.10); eg(D, Q.bas, a * 0.14); D.sigdir(k.y, [true, true], 0.03); D.govde(); },
  /** Tek diz yerde, öbür ayak önde: ızgaranın, yamanın başında */
  comel(D, w, { a = 0.35, don = 0 }) {
    const A = ARA.kopya(D); A.ayak(0, -0.15, 0.36, -0.14, 0, 0, 0.12); A.ayak(1, 0.15, -0.17, 0.28, -1.0, 0, 0.1); A.p[P.kok].set(0.0, 0.43, 0.10); A.don(Q.kok, -0.16 - a * 0.2, -don * 0.3, 0.03); A.don(Q.bel, -0.14 - a * 0.22, -don * 0.2); A.don(Q.sirt, -0.12 - a * 0.22, -don * 0.2); A.don(Q.gogus, -0.08 - a * 0.16, -don * 0.2); A.don(Q.boyun, -0.02 + a * 0.05); A.don(Q.bas, -0.08); A.govde(); A.kol(0, 0.62, 0.12, 0.25, 0.75, 0.2, 0.05); A.kol(1, 0.5, 0.12, 0.25, 0.9, 0.2, 0.05); for (let i = 0; i < 2; i++) A.parmak(i, 0.3, 0.36, 0.42, 0.46, 0.3); ESK.kopya(D); D.karis(ESK, A, w); D.govde();
  },
  /** İki diz yerde, gövde öne yatık: omuzlar çukurun üstüne gelir, eller yerin altına yetişir. a: eğim (1 yere yakın, 1,5 baş aşağı) */
  dizustu(D, w, { a = 1, don = 0 }) {
    const A = ARA.kopya(D); A.ayak(0, -0.13, -0.33, -0.1, -1.05, 0, 0.05); A.ayak(1, 0.13, -0.35, 0.12, -1.05, 0, 0.05); A.p[P.kok].set(0.0, 0.455, 0.05); A.don(Q.kok, -0.26 - a * 0.36, -don * 0.3); A.don(Q.bel, -0.10 - a * 0.20, -don * 0.2); A.don(Q.sirt, -0.08 - a * 0.18, -don * 0.2); A.don(Q.gogus, -0.05 - a * 0.12, -don * 0.2); A.don(Q.boyun, a * 0.16); A.don(Q.bas, a * 0.12); A.govde(); A.kol(0, 0.62, 0.12, 0.25, 0.75, 0.2, 0.05); A.kol(1, 0.5, 0.12, 0.25, 0.9, 0.2, 0.05); for (let i = 0; i < 2; i++) A.parmak(i, 0.3, 0.36, 0.42, 0.46, 0.3); ESK.kopya(D); D.karis(ESK, A, w); D.govde();
  },
  /** Kucakta ağır yük: bel geride, dizler hafif kırık. y: 0…1 yükün ağırlığı */
  kucak(D, w, { y = 0.5 }) { const k = D.p[P.kok]; w *= 0.4 + 0.6 * y; k.y -= 0.035 * w; k.z -= 0.03 * w; eg(D, Q.kok, 0.05 * w); eg(D, Q.bel, 0.10 * w); eg(D, Q.sirt, 0.06 * w); eg(D, Q.boyun, -0.08 * w); D.sigdir(k.y, [true, true], 0.03); D.govde(); },
  /** Oturanın sırtı dik, direksiyona uzanır. bacak: ayakların öne uzaklığı, y: dizden ayağa iniş */
  surucu(D, w, { on = 0.52, ayak = 0.30, yuk = 0.40, ac = 0.13 }) { const k = D.p[P.kok]; for (let i = 0; i < 2; i++) { const s = i ? 1 : -1; D.ayak(i, s * ac, on + 0.13, s * 0.08, 0.12, 0, 0.05); D.p[P.ayak[i]].y += ayak * 0; } k.set(0, yuk + 0.12, 0.06); D.don(Q.kok, 0.02); D.don(Q.bel, -0.08); D.don(Q.sirt, -0.10); D.don(Q.gogus, -0.08); D.don(Q.boyun, -0.06); D.don(Q.bas, -0.10); D.govde(); }
};
export class BedenEk {
  constructor(isci) { this.isci = isci; this.l = new Map(); this.parmak = [null, null]; const ana = isci._eller /* govde.js de takılıysa onun üstüne eklenir, onu ezmez */, bu = this; isci._eller = function (dt) { bu._uygula(this.D, dt); ana.call(this, dt); for (let i = 0; i < 2; i++) { const p = bu.parmak[i], h = p && this.hedef[i]; if (h && h.w > 0) for (let j = 0; j < 5; j++) { const n = S.parmak[i] + j; this.D.s[n] += (p[j] - this.D.s[n]) * yum(0, 1, h.w); } } }; }
  /** ad: 'egil' | 'comel' | 'dizustu' | 'kucak' | 'surucu', v: 0…1, sure: geçiş (sn) */
  iste(ad, v = 1, o = {}, sure = 0.45) { let e = this.l.get(ad); if (!e) { if (!v) return this; this.l.set(ad, e = { w: 0, v: 0, o: { ...o }, sure }); } e.v = v; e.sure = sure; Object.assign(e.o, o); return this; }
  /** elHedef'teki elin parmakları tek tek: [işaret, orta, yüzük, serçe, baş] 0 düz … 1 yumruk; null: elHedef'in kavraması */
  parmaklar(yan, l) { this.parmak[yan === 'sag' ? 1 : 0] = l; return this; }
  birak(sure = 0.35) { for (const e of this.l.values()) { e.v = 0; e.sure = sure; } return this; }
  sil() { this.l.clear(); this.parmak[0] = this.parmak[1] = null; return this; }
  _uygula(D, dt) { for (const [ad, e] of this.l) { const f = e.v - e.w; e.w = sikis(e.w + Math.sign(f) * Math.min(Math.abs(f), dt / Math.max(0.01, e.sure))); if (e.w <= 0 && !e.v) { this.l.delete(ad); continue; } EK[ad](D, yum(0, 1, e.w), e.o); } }
}
export const bedenEk = isci => isci.bedenEki ||= new BedenEk(isci);
