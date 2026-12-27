// Görevlerin hata defteri: süren hatayı süresiyle sayar, bir kez söyletir, iş düzelince barıştırır. Sözün kendisi soz/gN.js'te, kararı tepki.js'tedir. DOM ve three bilmez.
//   O.hata(ad)                      hata oldu
//   O.sureli(ad, kosul, dt, sn)     koşul sn saniye sürerse hata olur (kısa aralar sayacı iki kat hızla geri alır)
//   O.duzel(ad, …)                  iş yoluna girdi: önce hata olduysa kızan kişi barışır (biri konuşur, hepsi silinir)
//   O.bir(ad)                       görevde bir kez: haber, övgü, şaşma. Biri konuşuyorsa sözünü kesmez, bitmesini bekler (en çok 7 sn)
//   O.adim(dt)                      her karede: bekleyen haber söylenir
export class Olay {
  constructor(d) { this.d = d; this.t = {}; this.h = new Set(); this.b = new Set(); this.l = []; }
  hata(ad, o) { this.h.add(ad); return this.d.tepki?.(ad, o) || false; }
  /** Koşul sn sürdü mü (bir kez doğru döner, sonra baştan sayar) */
  sure(ad, kosul, dt, sn) { const v = this.t[ad] = Math.max(0, (this.t[ad] || 0) + (kosul ? dt : -2 * dt)); if (v < sn) return false; this.t[ad] = 0; return true; }
  sureli(ad, kosul, dt, sn, o) { return this.sure(ad, kosul, dt, sn) && this.hata(ad, o); }
  duzel(...l) { let s = false; for (const ad of l) if (this.h.delete(ad) && !s) s = this.d.duzeldi?.(ad) || false; return s; }
  bir(ad, o) { if (this.b.has(ad)) return false; this.b.add(ad); if (this.l.length || this.mesgul) { this.l.push({ ad, o, t: 0 }); return false; } return this.d.an?.(ad, { acil: true, ...o }) || false; }
  get mesgul() { return this.d.T?.mesgul?.() === 'tepki'; }
  adim(dt) { const l = this.l; if (!l.length) return; for (const q of l) q.t += dt; if (l[0].t > 7) l.shift(); else if (!this.mesgul) { const q = l.shift(); this.d.an?.(q.ad, { acil: true, ...q.o }); } }
}
