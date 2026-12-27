// Son tramvay: oyundaki tramvayın kendisini görevin saatine bağlar. Tramvay tarifesindeki yolundan, duraklarından geçer; yalnız saat bizden gelir.
//   const S = new SonTramvay(d.trafik.tram, { x, z });  S.kal = 200;  her karede S.adim(dt, { engel });  S.kal: burnunun (x, z)'ye varmasına kalan saniye
import { tarifeden } from '../../tram-tarife.js';
const sik = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Hattın (x, z)'ye en yakın yeri (m) */
export function hatYeri(h, x, z) { let en = 1e9, s0 = 0; const c = [0, 0, 0], bak = (a, b, ad) => { for (let s = a; s <= b; s += ad) { h.nokta(s, c); const u = (c[0] - x) ** 2 + (c[2] - z) ** 2; if (u < en) { en = u; s0 = s; } } }; bak(0, h.boy, 4); bak(s0 - 6, s0 + 6, 0.1); return s0; }
/** O tramvayın burnunun s'ye vardığı ilk an (zaman ≥ z0) */
export function varisAni(t, s, z0) { const f = z => { tarifeden(t, z); return t.s; }; let a = z0, fa = f(a); for (let z = z0 + 2; z < z0 + t.h.sure + 4; z += 2) { const fb = f(z); if (fa < s && fb >= s && fb - fa < 60) { let p = a, q = z; for (let i = 0; i < 30; i++) { const m = (p + q) / 2; f(m) < s ? p = m : q = m; } return q; } a = z; fa = fb; } return null; }

export class SonTramvay {
  /** T: Tramvaylar; (x, z): engelin yeri; once: engelin kaç metre gerisinde durur; hat: hattın adı */
  constructor(T, { x, z, once = 27, hat = 'adliye' }) {
    this.T = T; this.kal = 999; this.oran = 1; this.once = once; this.t = T.t.find(t => t.h.ad === hat && t.sira === 0); this.s0 = hatYeri(this.t.h, x, z); this.zVar = varisAni({ h: this.t.h, sira: 0 }, this.s0, 1e6); this.gol = { h: this.t.h, sira: 0 }; this.guc = 1;
    // hat bu iş bitene dek boştur: öteki tramvaylar gözden kaldırılır. Saat görevindir
    const eski = Object.getPrototypeOf(T); T._yerles = dt => { eski._yerles.call(T, dt); for (const t of T.t) if (t !== this.t) { t.y = -900; for (let k = 0; k < 5; k++) t.b[k * 5 + 1] = -900; } }; T.adim = dt => { T._ileri = true; T.zaman = this.zVar - this.kal; T._yerles(dt); };
  }
  /** Burnun engele uzaklığı (m); geçtiyse eksi */
  get uzak() { tarifeden(this.gol, this.zVar - this.kal); return this.s0 - this.gol.s; }
  get duruyor() { return this.oran < 0.01; }
  /** engel: ray kapalı mı. hizli: tramvay uzaktayken zamanı hızlandırma çarpanı */
  adim(dt, { engel = false, hizli = 1 } = {}) {
    const u = this.uzak, v = Math.max(2.5, this.gol.v), m = u - this.once; let h = hizli; if (engel && m < v * v / 1.8 + 6 && m > -this.once) { const g = m <= 0.03 ? 0 : Math.min(Math.sqrt(sik(m / (v * v / 1.8))), m * 1.1 / v); this.oran = Math.min(this.oran, g); h = 0; this.fren = true; } else if (this.oran < 1) this.oran = Math.min(1, this.oran + dt * 0.11); if (!engel) this.fren = false;
    this.kal -= dt * (h ? this.oran * h : this.oran); return this;
  }
  /** Yonetmen.far için: ön ışıkları yola ve yağmura düşer */
  farYaz(D, o) { const b = this.t.b, a = b[3], s = Math.sin(a), c = Math.cos(a), e = Math.sin(b[4] || 0); D[o] = b[0] + s * 4.25; D[o + 1] = b[1] + 1.13; D[o + 2] = b[2] + c * 4.25; D[o + 3] = this.guc * 1.35; D[o + 4] = s * 0.996; D[o + 5] = -0.085 + e * 0; D[o + 6] = c * 0.996; D[o + 7] = 0.92; return D; }
  boz() { const T = this.T; delete T._yerles; delete T.adim; T.zaman = Date.now() / 1000; T._yerles(0); }
}
/** Ekranda söylenen dakika: oyun dakikası gerçek otuz üç saniyedir */
export const DAKIKA = 33, dakika = kal => Math.max(1, Math.ceil(kal / DAKIKA));
