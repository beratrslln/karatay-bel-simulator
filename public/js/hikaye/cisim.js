// Elle itilen tekerlekli konteyner: ağırlığı, savrulması ve çarpması olan düz (iki boyutlu) katı cisim. DOM ve three bilmez; testler doğrudan çağırır.
// Yönler: bas rad, 0 kuzey, saat yönünde. Konteynerin ileri yönü itenin baktığı yöndür; iten, arka kenarın ortasındadır.
const sin = (v, a, b) => Math.min(b, Math.max(a, v)), G = 9.81;
export const KON = { en: 1.37, boy: 1.07, bos: 58, dolu: 330 };        // 770 litrelik kap: eni, derinliği (m), boş ve dolu ağırlığı (kg)

export class Itilen {
  /** dolu(x, z, r): orada duvar ya da araç var mı; zemin(x, z); doluluk 0…1,3 */
  constructor({ x, z, bas = 0, doluluk = 0, dolu = () => false, zemin = () => 0 }) { Object.assign(this, { x, z, bas, dolu, zemin }); this.vx = this.vz = this.w = 0; this.yuk(doluluk); this.gurultu = 0; this.carpti = 0; }
  yuk(d) { this.doluluk = d; this.m = KON.bos + (KON.dolu - KON.bos) * Math.min(1.15, d); this.I = this.m * (KON.en ** 2 + KON.boy ** 2) / 12 * 1.35; }
  get hiz() { return Math.hypot(this.vx, this.vz); }
  /** İtenin durduğu yer: arka kenarın uz m gerisi */
  iten(uz = 0.56) { const s = Math.sin(this.bas), c = Math.cos(this.bas), L = KON.boy / 2 + uz; return { x: this.x - s * L, z: this.z + c * L, bas: this.bas }; }
  koseler() { const s = Math.sin(this.bas), c = Math.cos(this.bas), o = []; for (const a of [-1, 1]) for (const b of [-1, 1]) { const u = a * KON.en / 2, v = b * KON.boy / 2; o.push([this.x + c * u + s * v, this.z + s * u - c * v]); } return o; }

  /** ileri −1…1 (itme / çekme), yan −1…1 (döndürme). guc: itenin gücü (N) */
  adim(dt, ileri = 0, yan = 0, guc = 260) {
    const n = Math.max(1, Math.ceil(dt / 0.012)), h = dt / n; this.carpti = Math.max(0, this.carpti - dt * 4); for (let i = 0; i < n; i++) this._adim(h, ileri, yan, guc); this.gurultu = Math.min(1, this.hiz / 1.5); return this;
  }
  _adim(h, ileri, yan, guc) {
    const s = Math.sin(this.bas), c = Math.cos(this.bas); let u = this.vx * s - this.vz * c, v = this.vx * c + this.vz * s;                       // ileri ve yana hız
    // iten kişi hızlandıkça gücü düşer: dolu kap ağır kalkar ama durdurması da zordur
    const F = ileri * guc * Math.max(0, 1 - Math.max(0, u * Math.sign(ileri || 1)) / (ileri < 0 ? 0.9 : 1.55)), donme = 0.035 * this.m * G * 0.5;   // teker direnci
    u += F / this.m * h; const sur = ((0.012 + 0.012 * (1 - Math.min(1, Math.abs(ileri)))) * G + 16 / this.m) * h;   // yuvarlanma ağırlıkla artar, yatak sürtünmesi sabittir: boş kap çabuk durur
    u = Math.abs(u) < sur && !ileri ? 0 : u - Math.sign(u) * Math.min(Math.abs(u), sur); const yanSur = 0.055 * G * h * (1 + 2 * Math.abs(v)); v = Math.abs(v) < yanSur ? 0 : v - Math.sign(v) * yanSur;   // dönen tekerler yana da kayar ama daha zor
    // döndürme: tutamaktan yana itiş; hızlıyken savurur
    this.w += yan * guc * 0.62 * (KON.boy / 2 + 0.25) / this.I * h; const ws = donme * 0.22 / this.I * h * (Math.abs(yan) > 0.05 ? 0.35 : 1.6); this.w = Math.abs(this.w) < ws && !yan ? 0 : this.w - Math.sign(this.w) * Math.min(Math.abs(this.w), ws); this.w *= Math.exp(-h * 1.5); this.w = sin(this.w, -1.5, 1.5);
    // eğim: yokuşta kendi kendine yürür (bordür yokuş sayılmaz)
    const Y = this.zemin.ham || this.zemin, e = 0.8, gx = (Y(this.x + e, this.z) - Y(this.x - e, this.z)) / (2 * e), gz = (Y(this.x, this.z + e) - Y(this.x, this.z - e)) / (2 * e), dik = Math.hypot(gx, gz); this.vx = u * s + v * c; this.vz = -u * c + v * s; if (dik > 0.012) { this.vx -= gx * G * h * 0.6; this.vz -= gz * G * h * 0.6; }
    const x0 = this.x, z0 = this.z, b0 = this.bas; this.x += this.vx * h; this.z += this.vz * h; this.bas += this.w * h; if (!this._carp()) return;
    // çarpınca: önce yalnız dönmeden, sonra tek eksende dene; olmuyorsa durur
    const hiz = this.hiz; this.x = x0 + this.vx * h; this.z = z0; this.bas = b0; if (!this._carp()) this.vz *= -0.12; else { this.x = x0; this.z = z0 + this.vz * h; if (!this._carp()) this.vx *= -0.12; else { this.z = z0; this.vx *= -0.18; this.vz *= -0.18; } } this.w *= -0.3; if (hiz > 0.25) this.carpti = Math.max(this.carpti, Math.min(1, hiz / 1.4));
  }
  _carp() { for (const [x, z] of this.koseler()) if (this.dolu(x, z, 0.04)) return true; return false; }
}
/** Çatala oturma: konteyner hedefin yanında ve yönü tutuyorsa 0…1 yakınlık, 1: oturur. h: { x, z, bas } */
export function oturmaPayi(k, h, { yer = 0.34, aci = 0.3 } = {}) { const u = Math.hypot(k.x - h.x, k.z - h.z), a = Math.abs(Math.atan2(Math.sin(k.bas - h.bas), Math.cos(k.bas - h.bas))); return u < yer && a < aci ? 1 : Math.max(0, 1 - Math.max((u - yer) / 2.2, (a - aci) / 1.2)); }
