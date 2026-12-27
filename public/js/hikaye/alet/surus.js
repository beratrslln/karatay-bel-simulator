// Görevlerde sürülen iki araç: belden kırılan asfalt silindiri ve yüküyle yalpalayan kamyonet. DOM ve three bilmez, testler doğrudan çağırır.
// Yönler: bas rad, 0 kuzey, saat yönünde. ileri −1…1 gaz / geri, yan −1…1 direksiyon (+ sağa).
const { sin, cos, min, max, abs, sign, exp, tan } = Math, sik = (v, a, b) => v < a ? a : v > b ? b : v;

/** 1,6 tonluk el silindiri: arka gövde ile ön tambur belden bağlıdır */
export class SilindirSur {
  constructor({ x, z, bas = 0, dolu = () => false }) { Object.assign(this, { x, z, bas, dolu }); this.hiz = 0; this.kir = 0; this.yolOn = this.yolArka = 0; this.carpti = 0; }
  /** Ön ve arka tamburun ortası ve yönü */
  on() { const b = this.bas + this.kir; return { x: this.x + sin(b) * 0.8, z: this.z - cos(b) * 0.8, bas: b }; }
  arka() { return { x: this.x - sin(this.bas) * 0.8, z: this.z + cos(this.bas) * 0.8, bas: this.bas }; }
  _carp() { const o = this.on(), a = this.arka(); for (const [p, uc] of [[o, 0.36], [a, -0.36]]) for (const y of [-0.42, 0, 0.42]) if (this.dolu(p.x + sin(p.bas) * uc + cos(p.bas) * y, p.z - cos(p.bas) * uc + sin(p.bas) * y, 0.06)) return true; return false; }
  adim(dt, ileri, yan) {
    const hed = ileri * (ileri < 0 ? 1.1 : 1.25), iv = abs(hed) < abs(this.hiz) || hed * this.hiz < 0 ? 2.1 : 0.95; this.hiz += sik(hed - this.hiz, -iv * dt, iv * dt); if (abs(this.hiz) < 0.012 && !ileri) this.hiz = 0; const k0 = this.kir, hk = 0.62 * (0.45 + 0.55 * min(1, abs(this.hiz) / 0.5)); this.kir = sik(this.kir + sik(yan * 0.5 - this.kir, -hk * dt, hk * dt), -0.52, 0.52); const dk = this.kir - k0, u = this.hiz * dt, x0 = this.x, z0 = this.z, b0 = this.bas;
    this.bas += (u * sin(this.kir) - 0.8 * dk * 0.5) / (0.8 + 0.8 * cos(this.kir)); const o = u; this.x += sin(this.bas) * o; this.z -= cos(this.bas) * o; if (u && this._carp()) { this.x = x0; this.z = z0; this.bas = b0; this.kir = k0; if (this._carp()) { this.x += sin(b0) * u; this.z -= cos(b0) * u; } else { this.carpti = min(1, abs(this.hiz)); this.hiz = 0; return this; } } this.carpti = 0; this.yolOn += u; this.yolArka += u; return this;
  }
}

/** Kamyonet: bisiklet modeli; kasadaki yük makasları yana ve arkaya yatırır, viraj ve fren sallar. yuk: { kutle, x, z }: kasadaki ağırlık merkezi (m) */
export class KamyonetSur {
  constructor({ x, z, bas = 0, zemin = () => 0, dolu = () => false, olcu = { dingil: 2.76, iz: 1.51, yaricap: 0.342, donus: 0.6 } }) { Object.assign(this, { x, z, bas, zemin, dolu, olcu }); this.hiz = 0; this.dir = 0; this.yol = 0; this.yat = 0; this.yatV = 0; this.bas2 = 0; this.basV = 0; this.cok = 0; this.yuk = { kutle: 0, x: 0, z: 1.44 }; this.ivme = 0; this.yer = [0, 0, 0, 0]; this.carpti = 0; }
  _nok(u, w) { const s = sin(this.bas), c = cos(this.bas); return [this.x + c * w + s * u, this.z + s * w - c * u]; }
  _carp() { for (const u of [2.5, 1.2, 0, -1.4, -2.65]) for (const w of [-0.86, 0, 0.86]) { const [x, z] = this._nok(u, w); if (this.dolu(x, z, 0.08)) return true; } return false; }
  /** ileri: gaz (+) ve fren / geri (−) */
  adim(dt, ileri, yan, { azami = 4.6 } = {}) { const n = max(1, Math.ceil(dt / 0.012)), h = dt / n; for (let i = 0; i < n; i++) this._adim(h, ileri, yan, azami); return this; }
  _adim(h, ileri, yan, azami) {
    const O = this.olcu, m = 1950 + this.yuk.kutle, v0 = this.hiz, geri = ileri < 0 && v0 < 0.3, hed = geri ? ileri * 1.9 : ileri > 0 ? ileri * azami : 0, fren = ileri < 0 && v0 > 0.3; const a = fren ? -4.2 * -ileri : hed > v0 ? (geri ? 0 : 1.75 * 1950 / m) : ileri ? -1.4 : -sign(v0) * 0.75; if (geri) this.hiz = max(hed, v0 - 1.2 * h); else if (fren) this.hiz = max(0, v0 + a * h); else if (ileri > 0) this.hiz = v0 < hed ? min(hed, v0 + a * h) : max(hed, v0 - 1.4 * h); else this.hiz = abs(v0) < 0.75 * h ? 0 : v0 + a * h;
    // yokuş çeker
    const e = 1.4, on = this._nok(e, 0), ar = this._nok(-e, 0), egim = (this.zemin(...on) - this.zemin(...ar)) / (2 * e); if (abs(this.hiz) > 0.05) this.hiz -= egim * 4.5 * h * (ileri > 0 ? 0.5 : 1); this.ivme += ((this.hiz - v0) / h - this.ivme) * min(1, h * 14);
    const dh = O.donus * yan * (1 - 0.35 * min(1, abs(this.hiz) / 6)); this.dir += sik(dh - this.dir, -1.5 * h, 1.5 * h); const w = this.hiz * tan(this.dir) / O.dingil, x0 = this.x, z0 = this.z, b0 = this.bas; this.bas += w * h; this.x += sin(this.bas) * this.hiz * h; this.z -= cos(this.bas) * this.hiz * h; this.yol += this.hiz * h; if (this.hiz && this._carp()) { this.x = x0; this.z = z0; this.bas = b0; this.carpti = min(1, abs(this.hiz) / 2.5); this.hiz *= -0.15; } else this.carpti = max(0, this.carpti - h * 4);
    // gövde: yana yatma (yükün kaydığı yana) ve öne arkaya; yay ve amortisör
    const g = 9.81, y = this.yuk, yanal = w * this.hiz, K = 46000, C = 4300 + 1.2 * m, I = 900 + y.kutle * 0.9, mom = y.kutle * g * y.x * 1.9 - (1500 * 0.32 + y.kutle * 0.62) * yanal * 0.9; this.yatV += ((mom - K * this.yat - C * this.yatV) / I) * h; this.yat = sik(this.yat + this.yatV * h, -0.17, 0.17);
    const K2 = 150000, C2 = 11500 + 2 * m, I2 = 2600 + y.kutle * 2, mom2 = y.kutle * g * (y.z - 0.55) * 1.35 + (1500 * 0.4 + y.kutle * 0.7) * this.ivme * 1.1; this.basV += ((mom2 - K2 * this.bas2 - C2 * this.basV) / I2) * h; this.bas2 = sik(this.bas2 + this.basV * h, -0.07, 0.13); this.cok += ((y.kutle / 1500) * 0.055 - this.cok) * min(1, h * 5);
  }
  /** Zemine göre duruş: dört tekerin bastığı düzlem + yayların payı. Dönüş: { x, y, z, bas, on (öne eğim), yan (sağa yatma) } rad; zemin payı ayrı: zOn, zYan */
  durus(o = {}) { const L = this.olcu.dingil / 2, T = this.olcu.iz / 2, k = [[L, -T], [L, T], [-L, -T], [-L, T]].map(([u, w]) => this.zemin(...this._nok(u, w))), on = (k[0] + k[1]) / 2, ar = (k[2] + k[3]) / 2; this.yer = k; o.x = this.x; o.z = this.z; o.y = (on + ar) / 2; o.bas = this.bas; o.zOn = Math.atan2(on - ar, 2 * L); o.zYan = Math.atan2((k[0] + k[2]) / 2 - (k[1] + k[3]) / 2, 2 * T); o.yat = this.yat; o.kalk = this.bas2; o.cok = this.cok; return o; }
}
void exp;
