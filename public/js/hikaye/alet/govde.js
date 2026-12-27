// İşçinin iş duruşları: hazır duruşun üstüne binen gövde ekleri. Bankta diz çöker, testereyi iki eliyle tutar, vinç kolunun başında durur. Eller elHedef'le alete gider.
//   const B = govdeEk(isci);  B.iste('diz', 1, { a: 0.4 });  B.birak();   Her karede kendiliğinden yumuşar
import * as THREE from 'three'; import { Durus, P, Q, S, sikis, yum } from '../isci/isci-durus.js';
const EU = new THREE.Euler(0, 0, 0, 'YXZ'), T = new THREE.Quaternion(), ARA = new Durus(), ESK = new Durus(), ek = (D, i, x, y = 0, z = 0) => D.q[i].multiply(T.setFromEuler(EU.set(x, y, z)));
const EK = {
  /** Sağ diz yerde, sol ayak önde. a: öne eğim, don: gövdenin sağa dönüşü, bak: başın aşağı bakışı */
  diz(D, w, { a = 0.35, don = 0, bak = 0.25 }) { const A = ARA.kopya(D); A.ayak(0, -0.16, 0.34, -0.16, 0, 0, 0.14); A.ayak(1, 0.14, -0.2, 0.24, -1.02, 0, 0.12); A.p[P.kok].set(0.0, 0.445, 0.11); A.don(Q.kok, -0.14 - a * 0.24, -don * 0.25, 0.03); A.don(Q.bel, -0.12 - a * 0.24, -don * 0.2); A.don(Q.sirt, -0.1 - a * 0.22, -don * 0.2); A.don(Q.gogus, -0.08 - a * 0.16, -don * 0.2); A.don(Q.boyun, -bak * 0.4, -don * 0.1); A.don(Q.bas, -bak * 0.6, -don * 0.1); A.govde(); A.kol(0, 0.62, 0.12, 0.25, 0.75, 0.2, 0.05); A.kol(1, 0.5, 0.12, 0.25, 0.9, 0.2, 0.05); for (let i = 0; i < 2; i++) A.parmak(i, 0.3, 0.36, 0.42, 0.46, 0.3); ESK.kopya(D); D.karis(ESK, A, w); D.govde(); },
  /** Testere: ayaklar açık, sol önde, bel bükük; bas: bastırma 0…1, tit: motor titreşimi */
  bicki(D, w, { bas = 0, tit = 0, yan = 0, inis = 0 }) { const A = ARA.kopya(D), t = tit * 0.004; A.ayak(0, -0.22, 0.3, -0.2, 0, 0, 0.1); A.ayak(1, 0.23, -0.16, 0.42, 0, 0, 0.1); A.p[P.kok].set(yan * 0.05, 0, 0.06 - bas * 0.05); const e = 0.5 + bas * 0.13 + inis * 0.24; A.don(Q.kok, -e * 0.42 + t, 0.1, yan * 0.05); A.sigdir(0.865 - inis * 0.07 - bas * 0.012 + t, [true, true], 0.03); A.don(Q.bel, -e * 0.32, 0.05, yan * 0.05); A.don(Q.sirt, -e * 0.3, 0.05, yan * 0.05); A.don(Q.gogus, -e * 0.2 - t * 3, 0.06); A.don(Q.boyun, -0.06); A.don(Q.bas, -0.12 + t * 2); A.s[S.omuzO[0]] = 0.34; A.s[S.omuzO[1]] = 0.12; A.govde(); A.kol(0, 0.9, 0.2, 0.3, 0.5, 0.2, 0.05); A.kol(1, 0.5, 0.2, 0.3, 0.9, 0.2, 0.05); for (let i = 0; i < 2; i++) A.parmak(i, 0.8, 0.85, 0.9, 0.92, 0.8); ESK.kopya(D); D.karis(ESK, A, w); D.govde(); },
  /** Öne uzanma: kapağı kaldırırken, dalı çekerken. a: eğim, m: çöküş (m), don: dönüş */
  uzan(D, w, { a = 0.3, m = 0.03, don = 0 }) { a *= w; const k = D.p[P.kok]; k.y -= m * w; k.z += Math.sin(a) * 0.16; ek(D, Q.kok, -a * 0.42, -don * w * 0.3); ek(D, Q.bel, -a * 0.25, -don * w * 0.2); ek(D, Q.sirt, -a * 0.2, -don * w * 0.25); ek(D, Q.gogus, -a * 0.13, -don * w * 0.25); ek(D, Q.boyun, a * 0.1); ek(D, Q.bas, a * 0.12); D.sigdir(k.y, [true, true], 0.03); D.govde(); },
  /** Fırtınada yürüyen: başı öne eğik, omuzlar kalkık */
  ruzgar(D, w, { a = 0.12, don = 0 }) { ek(D, Q.kok, -a * 0.3 * w, -don * 0.1 * w); ek(D, Q.sirt, -a * 0.5 * w); ek(D, Q.boyun, -a * 0.9 * w); ek(D, Q.bas, -a * 0.7 * w); for (let i = 0; i < 2; i++) { D.s[S.omuzY[i]] += 0.14 * w; D.s[S.omuzO[i]] += 0.12 * w; } D.sigdir(D.p[P.kok].y, [true, true], 0.03); D.govde(); }
};
class GovdeEk {
  constructor(isci) { this.isci = isci; this.l = new Map(); const ana = isci._eller, bu = this; isci._eller = function (dt) { bu._uygula(this.D, dt); ana.call(this, dt); }; }
  iste(ad, v = 1, o = {}, sure = 0.45) { let e = this.l.get(ad); if (!e) { if (!v) return this; this.l.set(ad, e = { w: 0, v: 0, o: {}, sure }); } e.v = v; e.sure = sure; Object.assign(e.o, o); return this; }
  birak(sure = 0.4) { for (const e of this.l.values()) { e.v = 0; e.sure = sure; } return this; }
  sil() { this.l.clear(); return this; }
  /** Film kesmesinde: beklemeden tam duruş */
  hemen() { for (const e of this.l.values()) e.w = e.v; return this; }
  _uygula(D, dt) { for (const [ad, e] of this.l) { const f = e.v - e.w; e.w = sikis(e.w + Math.sign(f) * Math.min(Math.abs(f), dt / Math.max(0.01, e.sure))); if (e.w <= 0 && !e.v) { this.l.delete(ad); continue; } EK[ad](D, yum(0, 1, e.w), e.o); } }
}
export const govdeEk = isci => isci.govdeEki ||= new GovdeEk(isci);
