// Hava: yağmur, rüzgâr, ıslak zemin, şimşek ve sesleri tek elden yürür. Görevde de ara sahnede de aynı nesne kullanılır, arada kesilmez.
//   const h = new Hava(d, { yer: [x, z], yagis: 1, ruzgar: 1 });  her karede h.adim(dt);  sonunda h.boz()
import * as THREE from 'three'; import { IslakZemin, islakD, islakU } from './islak.js'; import { Yagmur } from './yagmur.js'; import { Ruzgar, agacaRuzgar } from './ruzgar.js'; import { EkSes } from './ek-ses.js';

const yak = (a, b, k) => a + (b - a) * k;
export class Hava {
  /** d: Hikaye (görev dünyası). yer: işin ortası. nem: yağmur olmasa da zeminin ıslaklığı */
  constructor(d, { yer, yagis = 0, ruzgar = 0, nem = yagis, su = nem, yon = 1.9, r = 130, bina = 70, isikli = [] }) {
    this.d = d; const y = d.yonet; this.hedef = { yagis, nem, su, ruzgar }; this.simdi = { ...this.hedef }; this.ses = new EkSes(d.ses); if (yagis) this.ses.hazirla(['yagmur', 'ruzgar', ['gok-gurle', { uzak: 0.7 }], ['gok-gurle', { uzak: 0.25 }]]);
    this.zemin = new IslakZemin({ sahne: d.sahne, cizer: y.cizer, kam: d.kam, zemin: d.zemin, sehir: d.sehir, gok: d.gok, yolIsik: y.yolIsik, isikli, kapali: yagis > 0 }, { yer, r, bina }); if (yagis || ruzgar) { agacaRuzgar(d.sehir); this.yel = new Ruzgar({ yon, guc: ruzgar }); this.yagmur = new Yagmur({ zemin: (x, z) => this.yuz(x, z), ...(d.sehir.ayar?.hafif ? { sayi: d.sehir.ayar.hafif > 1 ? 4000 : 6000, sicrama: 260, yaprak: 40 } : null) }); y.isle?.(this.yagmur.grup); d.sahne.add(this.yagmur.grup); }
    this.zemin.kareOnce = k => { this.yagmur?.kareBasi(k); if (!this.yurudu) { this.zemin.adim(1 / 60); this.yagmur?.adim(1 / 60, d.kam.position, this.simdi.yagis, this.yel); } this.yurudu = false; };   // kare çizilir ama görev yürümezse (sahne açılırken) damlalar havada asılı kalmaz
    this.parla = 0; this.gur = []; this.t = 0;
  }
  /** Yağan suyun çarptığı kot: yol arazinin 0,3 m üstündedir */
  yuz(x, z) { return this.d.zemin(x, z) + (this.d.zemin.yol || this.d.zemin.yuzey ? 0.01 : 0.31); }
  /** Yavaşça değiştirir: { yagis, nem, su, ruzgar } */
  ayar(o) { Object.assign(this.hedef, o); return this; }
  ekle(o, v) { this.zemin.ekle(o, v); return o; }
  /** Şimşek: guc 0…1, uzak: gürültünün gecikmesi (km) */
  cak(guc = 1, km = 1) { this.parla = guc; this.cakT = 0; this.gur.push({ t: km * 2.9, uzak: km < 0.7 ? 0.25 : 0.7, g: Math.min(1, 0.9 / km) }); }
  /** Görüntünün birikimi sıfırlanacak (sahne başlıyor ya da bitiyor): yağmur birikmeden parlamasın */
  kesme() { this.yagmur?.kesme(); }
  adim(dt) {
    this.yurudu = true;
    const s = this.simdi, h = this.hedef, k = 1 - Math.exp(-dt * 0.9); for (const a in h) s[a] = yak(s[a], h[a], k); this.t += dt; const P = this.d.kam.position; this.zemin.duzey(s.nem, s.su, s.yagis); this.zemin.adim(dt);
    if (this.yagmur) { this.yel.guc = s.ruzgar; this.yel.adim(dt); this.yagmur.adim(dt, P, s.yagis, this.yel); this.ses.suren('yagmur').guc(s.yagis * 0.85); this.ses.suren('ruzgar').guc(s.ruzgar * (0.35 + 0.65 * this.yel.h)); }
    // şimşek iki kez titrer; gök gürültüsü uzaklığına göre gecikir
    if (this.parla > 0) { this.cakT += dt; const t = this.cakT, z = t < 0.05 ? 1 : t < 0.11 ? 0.25 : t < 0.19 ? 0.8 : Math.exp(-(t - 0.19) * 9) * 0.8; islakU.simsek.value = z * this.parla; if (t > 0.9) { this.parla = 0; islakU.simsek.value = 0; } this._gokParla(islakU.simsek.value); }
    for (const g of [...this.gur]) if ((g.t -= dt) <= 0) { this.gur.splice(this.gur.indexOf(g), 1); this.ses.cal('gok-gurle', { ayar: { uzak: g.uzak }, g: g.g }); }
  }
  /** Şimşek bütün sahneyi bir an soğuk ışıkla doldurur: ortam ışığı kabarır, bulutların içi ve yağmurun pusu ağarır */
  _gokParla(v) {
    const k = this.d.gok, g = k.gokIsik, u = k.u, b = k.bulutlar?.material.uniforms; let T = this.gokT; if (v > 0 && !T) T = this.gokT = { i: g.intensity, c: g.color.clone(), l: [[u?.ust, 0.10], [b?.isik, 0.55], [b?.golge, 0.22]].filter(q => q[0]).map(([o, p]) => ({ o, p, c: o.value.clone() })), sis: u?.sisRenk ? [...u.sisRenk.value] : null }; if (!T) return;
    g.intensity = T.i * (1 + 5 * v); g.color.copy(T.c).lerp(MAVI, Math.min(1, v * 0.8)); for (const { o, p, c } of T.l) o.value.setRGB(c.r + MAVI.r * p * v, c.g + MAVI.g * p * v, c.b + MAVI.b * p * v); if (T.sis) for (let i = 0; i < 3; i++) u.sisRenk.value[i] = T.sis[i] + [MAVI.r, MAVI.g, MAVI.b][i] * 0.06 * v; if (v <= 0) this.gokT = null;
  }
  boz() { this._gokParla(0); this.zemin.boz(); this.yagmur?.boz(); this.yel?.boz(); this.ses.sus(); islakD.fill(0); }
}
const MAVI = new THREE.Color('#c9dcff');
