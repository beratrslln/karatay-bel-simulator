// Vinçteki yük: sapanın yeri, gövdenin dengesi, halattaki sarkaç. DOM ve sahne bilmez; testler doğrudan çağırır.
const G = 9.81, sik = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), don = a => Math.atan2(Math.sin(a), Math.cos(a));
/** Gövdenin ağırlık merkezi (m, gövde boyunca; + kalın uç). dal: üstünde kalan dalların [yer, kütle] listesi */
export const agirlik = (govde, merkez, dal = []) => { let m = govde, t = govde * merkez; for (const [z, k] of dal) { m += k; t += z * k; } return t / m; };
/** Sapan ağırlık merkezinden kaçıkken gövdenin alacağı eğim (rad). kol: sapanın bağ noktası ile merkez arasındaki düşey pay (m) */
export const egim = (sapan, merkez, kol = 0.62) => sik(Math.atan2(merkez - sapan, kol), -0.62, 0.62);
/** Dengeli sayılan kaçıklık (m) */
export const DENGE = 0.17;

/** Kancanın ucunda sallanan gövde. Yer: kancaya göre x z sapma; yön: gövdenin yatay yönü; yatma: uçlarının iniş kalkışı */
export class Yuk {
  constructor({ boy = 2, yon = 0, kutle = 310 } = {}) { this.boy = boy; this.kutle = kutle; this.dx = this.dz = this.vx = this.vz = 0; this.yon = yon; this.w = 0; this.yatma = 0; this.vy = 0; this.hx = this.hz = null; this.hvx = this.hvz = 0; this.havada = false; }
  /** Kanca (hx, hz) yeni yerinde; ipBoy: halat boyu; ruz: {x, z} rüzgâr hızı; hedefYatma: dengesizliğin eğimi; donme: kulenin dönüş hızı (rad/sn) */
  adim(dt, hx, hz, ipBoy, { ruz = { x: 0, z: 0 }, hedefYatma = 0, donme = 0 } = {}) {
    this.boy = Math.max(0.6, ipBoy); if (this.hx === null) { this.hx = hx; this.hz = hz; } const n = Math.max(1, Math.ceil(dt / 0.012)), h = dt / n, wx = (hx - this.hx) / dt, wz = (hz - this.hz) / dt;
    for (let i = 0; i < n; i++) {
      const ax = sik(wx - this.hvx, -1.5, 1.5) / dt, az = sik(wz - this.hvz, -1.5, 1.5) / dt, k = G / (this.boy + 0.5), c = 0.16; if (!this.havada) { this.vx = this.vz = this.dx = this.dz = 0; this.w = 0; break; }
      this.vx += (-k * this.dx - c * this.vx - ax + (ruz.x || 0) * 0.021) * h; this.vz += (-k * this.dz - c * this.vz - az + (ruz.z || 0) * 0.021) * h; this.dx += this.vx * h; this.dz += this.vz * h;
      // gövde rüzgârda döner; kule dönünce geri kalır
      const kes = Math.sin(this.yon) * (ruz.x || 0) - Math.cos(this.yon) * (ruz.z || 0), en = Math.cos(this.yon) * (ruz.x || 0) + Math.sin(this.yon) * (ruz.z || 0); this.w += (-0.35 * this.w - 0.0016 * en * Math.sign(kes || 1) * Math.abs(kes) + (this.istek || 0) * 0.55 - donme * 0.0) * h; this.yon = don(this.yon + (this.w + donme * 0.8) * h);
      this.vy += (-(this.yatma - hedefYatma) * 11 - 1.5 * this.vy) * h; this.yatma += this.vy * h;
    }
    this.hx = hx; this.hz = hz; this.hvx = wx; this.hvz = wz; return this;
  }
  get salinim() { return Math.hypot(this.dx, this.dz); }
  get enerji() { return 0.5 * (this.vx ** 2 + this.vz ** 2) + 0.5 * G / (this.boy + 0.5) * (this.dx ** 2 + this.dz ** 2); }
}
