// Kar küreme aracının sürüşü ve bıçağı; arkasından gelen ambulans; çekme halatı. Yalnız sayıdır, çizimi görev yapar (sınamada Node'da çalışır).
// Kuvvetler gerçektir: 12 ton, karın direnci (kar-alani.js), yokuş, kaygan yer, bıçağın ağzı. Bıçak çok alçaksa asfaltı ve rögarı yakalar, yüksekse arkada kar kalır.
import { HEN, EN } from '../yuzey/kar-alani.js';
const kir = (v, a, b) => Math.min(b, Math.max(a, v)), fark = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
export const KUT = 12000, DINGIL = 3.95, BICAK = 4.43, ARKA = 3.9, ACI = 0.52, KALK = 0.32, IDEAL = [0.014, 0.036];
export class KarSurus {
  /** alan: KarAlani; kot(s, y); rogar: [{ s, y }]; buz(s) → 0…1; sinir(s) → [sol, sağ] gidilebilen en (m) */
  constructor({ alan, kot, rogar = [], buz = () => 0, sinir = () => [-3.3, 3.3], ding = DINGIL }) { Object.assign(this, { alan, kot, rogar, buz, sinir, ding }); this.o = {}; this.b0 = { x: 0, z: 0, bas: 0, hiz: 0 }; this.b1 = { x: 0, z: 0, bas: 0, hiz: 0 }; this.v = 0; this.dir = 0; this.aci = 0.44; this.aciH = 0.44; this.kesim = KALK; this.kesimH = KALK; this.yol = 0; this.olay = []; this.gaz = 0; this.r = null; this.surt = 0; this.kay = 0; this.enAz = 0; this.iz = new Float32Array(alan.n).fill(NaN); this.vur = new Map(); this.tavan = 7.4; }
  koy(s, y = 0) { const p = this.alan.serit.yer(s, y); this.x = p.x; this.z = p.z; this.bas = p.bas; this.s = s; this.y = y; this.v = this.dir = 0; this._bicak(this.b0); for (let i = 0; i <= Math.round(s / this.alan.serit.ds); i++) if (Number.isNaN(this.iz[i])) this.iz[i] = y; return this; }
  _bicak(o) { o.x = this.x + Math.sin(this.bas) * BICAK; o.z = this.z - Math.cos(this.bas) * BICAK; o.bas = this.bas; o.hiz = this.v; return o; }
  /** Bıçağı oynatır: yukarı (m), sağa (rad) */
  bicakOyna(dh, da) { this.kesimH = kir(this.kesimH + dh, 0, KALK); this.aciH = kir(this.aciH + da, -ACI, ACI); }
  get indi() { return this.kesim < 0.16; }
  /** g: { ileri, yan }; cekme: halatın aracı geri çeken kuvveti (N) */
  adim(dt, g, cekme = 0) {
    const S = this.alan.serit, geri = this.v < -0.15; this.surt = 0; this.gaz += (g.ileri - this.gaz) * Math.min(1, dt * 3.2); const kh = geri ? Math.max(this.kesimH, 0.28) : this.kesimH, dk = kir(kh - this.kesim, -0.24 * dt, 0.34 * dt); this.hid = Math.abs(dk) > 1e-5 || Math.abs(this.aciH - this.aci) > 1e-3; this.kesim += dk; this.aci += kir(this.aciH - this.aci, -0.75 * dt, 0.75 * dt);
    // yer: eğim ve tutunma
    const s = this.s, eg = (this.kot(s + 2.5, this.y) - this.kot(s - 2.5, this.y)) / 5 * Math.cos(fark(this.bas, S.bas(s))), bz = this.buz(s - 1.5), mu = 0.31 * (1 - bz) + 0.185 * bz, tut = mu * KUT * 9.81; let F = 0; const v = this.v, gz = this.gaz;
    if (gz > 0.03) F = v < -0.2 ? 46000 * gz : Math.min(31000, 165000 / Math.max(1.5, v)) * gz * kir((this.tavan - v) * 1.4, 0, 1); else if (gz < -0.03) F = v > 0.25 ? 40000 * gz : 24000 * gz * kir((2.4 + v) * 1.6, 0, 1); this.kay = Math.max(0, Math.abs(F) - tut) / tut; F = kir(F, -tut, tut); this.fren = gz < -0.03 && v > 0.25 || Math.abs(gz) < 0.03 && Math.abs(v) < 0.2 ? 1 : 0;
    let D = 3200 + 160 * v * v + (Math.abs(gz) < 0.03 ? 8500 : 0) + (this.r?.direnc || 0); if (this.kesim < 0.007 && v > 0.1) { D += 6500; this.surt = kir(v / 4, 0.2, 1); } const net = F - eg * KUT * 9.81 - cekme, once = v; let a; if (Math.abs(v) < 0.05 && Math.abs(net) < D) { a = 0; this.v = 0; } else { a = (net - Math.sign(v || net) * D) / KUT; this.v += a * dt; if (once * this.v < 0 && Math.abs(F) < D) this.v = 0; } this.ivme = (this.v - once) / dt;
    // direksiyon: el bırakınca yola doğrulur
    const yb = S.bas(s + kir(this.v, 0, 7) * 0.55 + 1.5), ustu = 0.6 - 0.36 * kir(Math.abs(this.v) / 7, 0, 1), oto = Math.abs(g.yan) < 0.08 && this.v > 0.4 ? kir(fark(yb, this.bas) * 1.15, -0.3, 0.3) : 0, h = g.yan * ustu + oto; this.dir += kir(h - this.dir, -1.25 * dt, 1.25 * dt); const yol = this.v * dt, L = this.ding; let rx = this.x - Math.sin(this.bas) * L / 2, rz = this.z + Math.cos(this.bas) * L / 2; this.bas += yol * Math.tan(this.dir) / L; rx += Math.sin(this.bas) * yol; rz -= Math.cos(this.bas) * yol; this.x = rx + Math.sin(this.bas) * L / 2; this.z = rz - Math.cos(this.bas) * L / 2; this.yol += yol;
    // yolun kenarı: yığın ve kaldırım aracı geri iter
    const o = S.bul(this.x, this.z, s, this.o), [a0, a1] = this.sinir(o.s), t = o.y < a0 ? o.y - a0 : o.y > a1 ? o.y - a1 : 0; this.kenar = 0; if (t) { const p = S.yer(o.s, 0), k = Math.min(1, dt * 7); this.x -= Math.cos(p.bas) * t * k; this.z -= Math.sin(p.bas) * t * k; this.bas -= kir(fark(this.bas, p.bas), -0.6, 0.6) * Math.min(1, dt * 2.4) * (Math.sign(t) === Math.sign(fark(this.bas, p.bas) * (this.v < 0 ? -1 : 1)) ? 1 : 0); this.v *= Math.exp(-Math.abs(t) * dt * 2.2); this.kenar = Math.min(1, Math.abs(t)); } S.bul(this.x, this.z, s, o); this.s = o.s; this.y = o.y;
    // bıçak ve kar
    const b = this._bicak(this.b1), A = this.alan; if (this.kesim < 0.2 && this.v > 0.02) { this.r = A.kure(this.b0, b, { aci: this.aci, kesim: this.kesim, yakin: this.s + BICAK }); this.dok = this.r.dokulen / dt; } else { if (A.yukVar ??= 0, A._topla() > 0.02 && this.kesim > 0.12) A.birak(b.x, b.z, b.bas, this.s + BICAK); this.r = null; this.dok = 0; A.kesit = 0; } this.b0 = { ...b };
    const cs = Math.cos(this.bas), sn = Math.sin(this.bas); for (const [i, q] of [[-1.02, 1.98], [1.02, 1.98], [-1.02, -1.98], [1.02, -1.98]]) A.ez(this.x + cs * i + sn * q, this.z + sn * i - cs * q, this.s, 0.3); const r = Math.round((this.s - L / 2) / S.ds); if (r > 0 && r < A.n && this.v > 0) { for (let i = r; i > r - 40 && i >= 0 && (i > r - 2 || Number.isNaN(this.iz[i])); i--) this.iz[i] = this.y; }
    // rögar: ağız kapağın kotunun altındaysa takılır
    const sb = this.s + BICAK; for (const [i, q] of this.rogar.entries()) { const d = q.tam ? 0 : Math.abs(q.y - this.y); if (this.v > 0.4 && this.indi && Math.abs(sb - q.s) < 0.6 && d < 1.5 && !(this.vur.get(i) > 0)) { this.vur.set(i, 2.5); if (this.kesim < 0.034) { this.olay.push({ ad: 'rogar', i, guc: kir(this.v / 5, 0.3, 1), s: q.s, y: q.y }); this.v *= 0.22; } else this.olay.push({ ad: 'rogar-gecti', i }); } else if (this.vur.get(i) > 0) this.vur.set(i, this.vur.get(i) - dt); } return this;
  }
  /** Arkada kalan karın ortası (m) */
  geride() { return this.alan.kalan(this.s - 1, this.iz[Math.max(0, Math.round((this.s - 1) / this.alan.serit.ds))] || this.y); }
}
/** Aracın açtığı izden gelen ambulans. Kar kaldıkça yavaşlar; buzda kayar */
export class Takip {
  constructor(sur, { ara = 15, buz = () => 0 } = {}) { this.sur = sur; this.ara = ara; this.buz = buz; this.s = 0; this.y = 0; this.v = 0; this.yol = 0; this.durum = 'gel'; this.kar = 0; this.kayma = 0; /** kaygan yerde güvenli hız (m/s) */ this.tavan = 9; }
  koy(s) { this.s = s; this.y = this._y(s); this.v = 0; return this; }
  _y(s) { const I = this.sur.iz, n = I.length, ds = this.sur.alan.serit.ds; let t = 0, a = 0; for (let k = -10; k <= 10; k += 2) { const v = I[kir(Math.round(s / ds) + k, 0, n - 1)]; if (!Number.isNaN(v)) { t += v; a++; } } return a ? t / a : this.y; }
  /** Araçla arasındaki boşluk (m) */
  get bosluk() { return this.sur.s - ARKA - (this.s + 2.95); }
  adim(dt) {
    const A = this.sur.alan, b = this.bosluk; this.kar = A.kalan(this.s + 2.6, this.y); const k = this.kar, ust = k < 0.028 ? 9 : k < 0.055 ? 9 - (k - 0.028) / 0.027 * 5.4 : k < 0.1 ? 3.6 - (k - 0.055) / 0.045 * 2.1 : 1.5; let h = this.durum === 'dur' ? 0 : kir((b - this.ara) * 0.7 + Math.max(0, this.sur.v), 0, Math.min(ust, this.tavan)); if (this.durum === 'gel' && b < 5) h = Math.min(h, this.sur.v < -0.1 ? -1.7 : 0);
    if (this.durum === 'kayiyor') { this.kayma += dt; this.v += ((this.kayma < 1.1 ? 0.5 : this.s > this.dip ? -1.9 : 0) - this.v) * Math.min(1, dt * 1.6); if (this.kayma > 1.6 && this.s <= this.dip) { this.durum = 'kaldi'; this.v = 0; } } else if (this.durum === 'kaldi' || this.durum === 'halat') { if (this.durum === 'kaldi') this.v = 0; } else this.v += kir(h - this.v, -4.5 * dt, 1.9 * dt);
    this.s += this.v * dt; this.yol += this.v * dt; const y = this._y(this.s); this.dir = kir((y - this.y) * 0.5, -0.3, 0.3); this.y += (y - this.y) * Math.min(1, Math.abs(this.v) * dt * 0.8 + 0.002); return this;
  }
}
/** Çekme halatı: yay gibi gerilir, ani çekişte kopar. s ekseninde çözülür */
export class Halat {
  constructor(sur, amb, { boy = 6, kut = 3300, buz = () => 1, kot }) { Object.assign(this, { sur, amb, boy, kut, buz, kot }); this.T = 0; this.kopuk = false; this.yuzde = 0; }
  get ara() { return this.sur.s - ARKA - (this.amb.s + 2.95); }
  /** Bir adım: ambulansın hızını ve halatın çektiği kuvveti verir. KOP: kopma sınırı (N) */
  adim(dt) { const n = 6, h = dt / n, m = this.amb; for (let i = 0; i < n; i++) { const u = this.ara - this.boy, dv = this.sur.v - m.v; this.T = this.kopuk || u <= 0 ? 0 : Math.max(0, 16000 * u + 5200 * dv); const eg = (this.kot(m.s + 2, m.y) - this.kot(m.s - 2, m.y)) / 4, tut = 0.11 * this.kut * 9.81, D = 420 + (this.T <= 0 && Math.abs(m.v) < 0.05 ? tut : 0), net = this.T - eg * this.kut * 9.81; if (Math.abs(m.v) < 0.03 && Math.abs(net) < tut * 0.55) m.v = 0; else m.v += (net - Math.sign(m.v || net) * D) / this.kut * h; if (this.ara < 1.5 && m.v > this.sur.v) m.v = this.sur.v; m.s += 0; if (this.T > KOP) { this.kopuk = true; this.T = 0; } } m.v = kir(m.v, -2, 6); this.yuzde += (this.T / KOP - this.yuzde) * Math.min(1, dt * 14); return this.T; }
}
export const KOP = 15500; void HEN; void EN;
