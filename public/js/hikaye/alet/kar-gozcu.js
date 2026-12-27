// Kar gecesinin gözcüsü: sürüşe bakar, hangi hatanın ne zaman hata sayılacağına karar verir. Söz soz/g5.js'te, kademe tepki.js'tedir; burada yalnız sayı vardır (Node'da sınanır).
// Bir durum bir süre sürerse hata olur; düzelip biraz öyle kalınca barışılır. Tek karelik bir sürtme azar getirmez.
import { ACI } from './kar-araci.js';
/** Yığıntı bölgeleri (yol metresi): gerilip geçilen yerler */
export const YIGIN = { sol: [[244, 266], [930, 960]], sag: [[244, 266], [622, 668], [904, 934]] };
export class KarGozcu {
  /** s: { tepki(ad, o), duzeldi(ad), an(ad, o) } ; hikaye.js'in kendisi */
  constructor(s) { this.s = s; this.z = {}; this.temizS = null; this.ort = 3; this.gec = new Set(); this.ilk = false; this.gecis = 0; }
  _kiz(ad, o) { this.temizS = null; return this.s.tepki(ad, o); }
  /** var_: hata şu an sürüyor mu; sure: kaç saniye sürerse hata; iyi: kaç saniye düzgün gidince barışır */
  _bak(ad, var_, dt, sure, { iyi = 2.5, ...o } = {}) { const q = this.z[ad] ||= { t: 0, b: 0, kiz: false }; if (var_) { q.b = 0; if ((q.t += dt) >= sure) { q.t = sure - 5; q.kiz = true; this._kiz(ad, o); } return; } q.t = Math.max(0, q.t - dt * 2); if (q.kiz && (q.b += dt) > iyi) { q.kiz = false; q.b = 0; this.s.duzeldi(ad); } }
  /** Birden olan hata: tek seferde söylenir, sonra düzgün gidilirse barışılır */
  _vur(ad, var_, dt, { iyi = 6, ...o } = {}) { const q = this.z[ad] ||= { t: 0, b: 0, kiz: false, var_: false }; if (var_) { if (!q.var_) { q.kiz = true; this._kiz(ad, o); } q.var_ = true; q.b = 0; return; } if ((q.b += dt) > 0.8) q.var_ = false; if (q.kiz && q.b > iyi) { q.kiz = false; this.s.duzeldi(ad); } }
  /** S: KarSurus, T: Takip, r: sıradaki rögara uzaklık, yol: 'sol' | 'sag', takip: ambulans arkada mı (rampada kalmadıysa) */
  adim(dt, S, T, { r = 99, yol = 'sol', takip = true } = {}) {
    const v = S.v, u = T.bosluk, indi = S.kesim < 0.16, dir = S.r?.direnc || 0, yuk = S.r?.yuk || 0; this.gecis = r < 5 ? 3 : Math.max(0, this.gecis - dt);
    if (!this.ilk && indi && S.kesim < 0.05 && v > 2.2) { this.ilk = true; this.s.an('ilk'); }
    this._vur('kaldirim', S.kenar > 0.1 && indi && v > 2, dt); this._bak('yoldan', S.kenar > 0.06 && Math.abs(v) > 0.8, dt, 2.4);
    this._bak('aci', indi && v > 0.8 && Math.abs(S.aci) < ACI * 0.3 && yuk > 0.55, dt, 3.2); this._bak('yuksek', S.kesimH > 0.055 && v > 1.5 && !this.gecis, dt, 3.4, { iyi: 1.5 }); this._bak('alcak', S.surt > 0, dt, 2.2);
    const sik_ = S.gaz > 0.5 && v < 0.5 && dir > 13000; this._bak('yigin', sik_, dt, 1.8, { iyi: 1e9 }); if (this.z.yigin.kiz && v > 2.6 && dir < 13000) { this.z.yigin.kiz = false; this.s.duzeldi('yigin'); for (const [a, b] of YIGIN[yol] || []) if (S.s > a - 8 && S.s < b + 30) this.gec.add(yol + a); }
    for (const [a, b] of YIGIN[yol] || []) if (S.s > b + 4 && S.s < b + 14 && v > 2 && !this.gec.has(yol + a)) { this.gec.add(yol + a); this.s.an('yigin-gecdi'); }
    this._bak('patinaj', S.kay > 0.12, dt, 1.6); if (!takip) { this.temizS = null; return; }
    this._bak('geride', u > 42, dt, 3, { iyi: 0.6 }); this._bak('geri', v < -0.3 && u < 6.5, dt, 0.35, { acil: true, iyi: 3 }); const bos = Math.abs(v) < 0.25 && u < 30 && !sik_ && Math.abs(S.gaz) < 0.35; this._bak('dur', bos, dt, 6, { iyi: 1.2 });
    this.ort += (Math.max(0, v) - this.ort) * Math.min(1, dt / 9); this._bak('yavas', this.ort < 2.3 && v > 0.3 && u < 32 && dir < 13000, dt, 12, { iyi: 4 });
    if (this.temizS === null || v < 1) this.temizS = S.s; else if (S.s - this.temizS > 165) { this.temizS = S.s; this.s.an('iyi'); }
  }
}
/** Nermin'in saati: oyundaki bir saniye gecede yedi saniyedir. Dönüş '02.41' */
export const saatYaz = sn => { const d = Math.floor(156 + sn * 0.115); return `0${Math.floor(d / 60)}.${String(d % 60).padStart(2, '0')}`; };
