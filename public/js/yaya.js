// Yürüyüş: birinci kişi yürüme, koşma, zıplama ve binalara çarpma. DOM ve sahne bilmez; testler doğrudan çağırır.
import { xz } from './cografya.js';
const KARE = 40, YARICAP = 0.36, BOY = 1.78, GOZ = 1.66, BASAMAK = 0.5, KENAR = 0.55, YURU = 2.7, KOS = 7.2, ZIPLA = 5.4, CEKIM = 17;
const sin = (v, a, b) => Math.min(b, Math.max(a, v));

/** Bina tabanları: bina.bin içindeki gerçek köşeler. haric: yerinde ayrıntılı model duran binaların kimlikleri */
export class Tabanlar {
  constructor(D, haric = []) {
    this.D = D; this.kare = new Map(); const H = new Set(haric), K = D.meta?.kimlik || [];
    for (let i = 0; i < D.tur.length; i++) { if (H.has(K[i])) continue; const X = D.mer[i * 2] / 10, Z = D.mer[i * 2 + 1] / 10; let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (let k = D.bas[i]; k < D.bas[i + 1]; k++) { const x = X + D.kos[k * 2] / 10, z = Z + D.kos[k * 2 + 1] / 10; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
      for (let a = Math.floor((x0 - 1) / KARE); a <= Math.floor((x1 + 1) / KARE); a++) for (let b = Math.floor((z0 - 1) / KARE); b <= Math.floor((z1 + 1) / KARE); b++) { const s = a * 100003 + b, l = this.kare.get(s); l ? l.push(i) : this.kare.set(s, [i]); } }
  }
  /** Noktayı binanın dışına iter. Dönüş: [x, z] ya da değmiyorsa null */
  it(x, z, r) {
    const D = this.D; let oldu = false; for (const i of this.kare.get(Math.floor(x / KARE) * 100003 + Math.floor(z / KARE)) || []) {
      const X = D.mer[i * 2] / 10, Z = D.mer[i * 2 + 1] / 10, b0 = D.bas[i], b1 = D.bas[i + 1]; let ic = false, en = 1e9, ex = 0, ez = 0; for (let k = b0, j = b1 - 1; k < b1; j = k++) {
        const ax = X + D.kos[j * 2] / 10, az = Z + D.kos[j * 2 + 1] / 10, bx = X + D.kos[k * 2] / 10, bz = Z + D.kos[k * 2 + 1] / 10; if (az > z !== bz > z && x < (bx - ax) * (z - az) / (bz - az) + ax) ic = !ic; const dx = bx - ax, dz = bz - az, t = sin(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1), qx = ax + dx * t, qz = az + dz * t, u = (x - qx) ** 2 + (z - qz) ** 2; if (u < en) { en = u; ex = qx; ez = qz; } }
      const u = Math.sqrt(en); if (!ic && u >= r) continue; let nx = x - ex, nz = z - ez; if (u < 1e-4) continue; nx /= u; nz /= u; if (ic) { nx = -nx; nz = -nz; } x = ex + nx * (r + 0.002); z = ez + nz * (r + 0.002); oldu = true;
    } return oldu ? [x, z] : null;
  }
  /** Çevresi r metre boş mu */
  bos(x, z, r) { for (let a = -r; a <= r; a += Math.max(1.5, r / 4)) for (let b = -r; b <= r; b += Math.max(1.5, r / 4)) if (this.it(x + a, z + b, 0.8)) return false; return true; }
}

export class Yaya {
  /** zemin(x, z): yürünen kot; tabanlar: Tabanlar; kutular(x, z): önemli yapıların çarpışma kutuları; sinir: [batı, kuzey, doğu, güney]; yaricap: gövdenin yarıçapı (tramvayın dar koridoru için küçültülür) */
  constructor({ zemin, tabanlar = null, kutular = () => [], sinir = [-1e6, -1e6, 1e6, 1e6], yaricap = YARICAP }) { Object.assign(this, { zemin, tabanlar, kutular, sinir, yaricap }); this.x = this.y = this.z = 0; this.bas = 0; this.egim = 0; this.vx = this.vz = this.vy = 0; this.yerde = true; this.gozY = 0; this.adimYol = 0; this.salla = 0; this.ucak = null; this.ucaklar = []; this.sersem = 0; this.adimAt = null; }
  koy(x, z, bas) { this.x = x; this.z = z; this.bas = bas; this.egim = 0; this.vx = this.vz = this.vy = 0; this.sersem = 0; this.y = this.kat(x, z); this._it(); this.y = this.kat(this.x, this.z); this.y = this._yer(); this._it(); this.y = this._yer(); this.gozY = this.y; this.yerde = true; return this; }
  /** Ayağın basacağı kot: arazi ya da çıkılabilen alçak kutu üstü */
  /** Ayakta durulan kot: zemin ya da durağın peronu (peron yoldan 65 cm yüksektir, basamak sayılmaz; üstüne konan kişi aşağı itilmesin) */
  kat(x, z) { const h = this.zemin(x, z); let e = h; for (const k of this.kutular(x, z)) { if (k.ad !== 'durak' || k.y0 > h || k.h <= e || k.h > h + 1) continue; const dx = x - k.x, dz = z - k.z; if (Math.abs(dx * k.cs - dz * k.sn) < k.a && Math.abs(dx * k.sn + dz * k.cs) < k.b) e = k.h; } return e; }
  _yer() { let h = this.zemin(this.x, this.z); for (const k of this.kutular(this.x, this.z)) { if (k.h > this.y + BASAMAK || k.h < h) continue; const dx = this.x - k.x, dz = this.z - k.z; if (Math.abs(dx * k.cs - dz * k.sn) < k.a && Math.abs(dx * k.sn + dz * k.cs) < k.b) h = k.h; } return h; }
  /** Döşeme bir adımda basamaktan çok yükseliyorsa orası duvardır: kenar boyunca kayılır, olmazsa durulur. Dönüş: basılan kot */
  _kenar(x0, y0, z0) { const X = this.x, Z = this.z, u = y0 + KENAR; let h = this._yer(); if (h <= u) return h; this.z = z0; if ((h = this._yer()) <= u) return h; this.x = x0; this.z = Z; if ((h = this._yer()) <= u) return h; this.z = z0; return this._yer(); }
  _it() {
    let oldu = false; for (let n = 0; n < 4; n++) {
      let d = false; const p = this.tabanlar?.it(this.x, this.z, this.yaricap); if (p) { [this.x, this.z] = p; d = true; }
      for (const k of this.kutular(this.x, this.z)) d = this._kutu(k) || d; if (this.ucak) d = this._kutu(this.ucak) || d; for (const k of this.ucaklar) d = this._kutu(k) || d; if (!d) break; oldu = true;
    } return oldu;
  }
  _kutu(k) { const y = this.y > 1e8 ? this.zemin(this.x, this.z) : this.y; if (y + BASAMAK >= k.h || y + BOY < k.y0) return false; const dx = this.x - k.x, dz = this.z - k.z; let u = dx * k.cs - dz * k.sn, v = dx * k.sn + dz * k.cs; const A = k.a + this.yaricap, B = k.b + this.yaricap; if (Math.abs(u) >= A || Math.abs(v) >= B) return false; if (A - Math.abs(u) < B - Math.abs(v)) u = A * (Math.sign(u) || 1); else v = B * (Math.sign(v) || 1); this.x = k.x + u * k.cs + v * k.sn; this.z = k.z - u * k.sn + v * k.cs; return true; }
  /** Burada bina ya da önemli yapı var mı (r: çevresinde istenen boşluk) */
  _dolu(x, z, r = 0.6) { if (this.tabanlar && (this.tabanlar.it(x, z, r) || this.tabanlar.it(x + 0.013, z + 0.017, r))) return true; /* tam duvar çizgisine denk gelen nokta ikincide yakalanır */ const h = this.kat(x, z); for (const k of this.kutular(x, z)) { if (k.h < h + BASAMAK || k.y0 > h + BOY) continue; const dx = x - k.x, dz = z - k.z; if (Math.abs(dx * k.cs - dz * k.sn) < k.a + r && Math.abs(dx * k.sn + dz * k.cs) < k.b + r) return true; } return false; }
  /** Verilen noktaya en yakın boş yer: tıklanan yer binanın içindeyse dışına çıkar */
  bosNokta(x, z, uzak = 120) { const [a, b, d, e] = this.sinir; x = sin(x, a + 6, d - 6); z = sin(z, b + 6, e - 6); if (!this._dolu(x, z)) return [x, z]; for (let r = 1; r < uzak; r += 1) { const n = Math.max(8, Math.round(r * 3)); for (let i = 0; i < n; i++) { const c = i / n * 6.2832, X = x + Math.cos(c) * r, Z = z + Math.sin(c) * r; if (X > a + 5 && X < d - 5 && Z > b + 5 && Z < e - 5 && !this._dolu(X, Z)) return [X, Z]; } } return [x, z]; }
  /** Yapının önünde durulacak yer: ön yüzünden (aci, derece) içeri yürünür, duvara varmadan durulur, yapı karşıda kalır. y: { x, z, r }; dönüş [x, z, bas] */
  onu(y, aci = 180) { if (y.dur) { const [en, boy, yon] = y.dur, [x, z] = xz(en, boy), d = [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2], [4, 0], [-4, 0], [0, 4], [0, -4]].find(([p, q]) => !this._dolu(x + p, z + q)); if (d) return [x + d[0], z + d[1], yon * Math.PI / 180]; } const [a, b, d, e] = this.sinir, R = y.r + 12; let en = null, puan = -1e9; for (let i = 0; i < 13; i++) { const sap = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 10, c = (aci + sap) * Math.PI / 180, X = Math.sin(c), Z = Math.cos(c); let t = R; while (t > y.r * 0.3 && !this._dolu(y.x + X * t, y.z + Z * t)) t -= 0.8; const ac = R - t, dur = Math.min(R, t + Math.min(30, Math.max(10, y.r * 0.35))), x = y.x + X * dur, z = y.z + Z * dur; if (this._dolu(x, z) || x < a + 6 || x > d - 6 || z < b + 6 || z > e - 6) continue; const p = Math.min(ac, 24) - Math.abs(sap) * 0.35; if (p > puan) { puan = p; en = [x, z]; } } en ||= this.bosNokta(y.x + Math.sin(aci * Math.PI / 180) * R, y.z + Math.cos(aci * Math.PI / 180) * R); return [...en, Math.atan2(y.x - en[0], -(y.z - en[1]))]; }
  /** Önü en açık yön (radyan): doğunca duvara bakılmasın. istek: eşit açıklıkta yeğlenen yön */
  acikYon(x, z, istek = 0) { let en = -1, yon = istek; for (let i = 0; i < 16; i++) { const a = istek + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 8; let u = 0; while (u < 36 && !this._dolu(x + Math.sin(a) * (u + 2), z - Math.cos(a) * (u + 2), 0.3)) u += 2; if (u > en + 3) { en = u; yon = a; } } return yon; }
  /** Savrulma: başka oyuncu ya da geçen uçak itti. Hız değişimi m/s; bir süre ayağını toparlayamaz */
  savrul(x, y, z) { this.vx += x; this.vz += z; const g = Math.hypot(x, y, z); if (y > 0.8) { this.vy = Math.max(this.vy, 0) + y; this.yerde = false; } this.sersem = Math.min(1, this.sersem + g / 7); }
  /** k: { ileri, yan (−1..1), kos, zipla } */
  adim(dt, k) {
    const L = Math.hypot(k.ileri, k.yan), c = Math.sin(this.bas), s = Math.cos(this.bas), hiz = (k.kos ? KOS : YURU) * Math.min(1, L), ix = L ? (c * k.ileri + s * k.yan) / L * hiz : 0, iz = L ? (-s * k.ileri + c * k.yan) / L * hiz : 0, ku = 1 - Math.exp(-dt * (this.yerde ? 11 : 2.2) * (1 - this.sersem * 0.8)); this.sersem = Math.max(0, this.sersem - dt * 1.1); this.vx += (ix - this.vx) * ku; this.vz += (iz - this.vz) * ku;
    if (k.zipla && this.yerde) { this.vy = ZIPLA; this.yerde = false; }
    const yol = Math.hypot(this.vx, this.vz) * dt, n = Math.max(1, Math.ceil(yol / 0.15)), [a, b, d, e] = this.sinir; for (let i = 0; i < n; i++) {
      const x0 = this.x, z0 = this.z, y0 = this.y; this.x = sin(x0 + this.vx * dt / n, a + 5, d - 5); this.z = sin(z0 + this.vz * dt / n, b + 5, e - 5); if (this._it() && (this.tabanlar?.it(this.x, this.z, this.yaricap * 0.6) || Math.hypot(this.x - x0, this.z - z0) > 0.6)) { this.x = x0; this.z = z0; }
      const yer = this.zemin.dose ? this._kenar(x0, y0, z0) : this._yer(); if (this.yerde) { if (yer < y0 - 0.9) this.yerde = false; else this.y = yer; }   // yüksek bir kenardan inince düşer
    }
    if (!this.yerde) { this.vy -= CEKIM * dt; this.y += this.vy * dt; const yer = this._yer(); if (this.y <= yer) { this.indi = -this.vy; this.y = yer; this.vy = 0; this.yerde = true; } }
    this.surat = Math.hypot(this.vx, this.vz); this.gozY += (this.y - this.gozY) * Math.min(1, dt * (this.yerde ? 14 : 60));
    // adım: yürürken baş hafifçe iner kalkar, her adımda ses
    if (this.yerde && this.surat > 0.4) { const B = k.kos ? 1.15 : 0.74, once = Math.floor(this.adimYol / B); this.adimYol += this.surat * dt; if (Math.floor(this.adimYol / B) !== once) this.adimAt?.(!!k.kos); this.evre = this.adimYol / B * Math.PI; }
    this.salla += ((this.yerde ? Math.min(1, this.surat / 3) : 0) - this.salla) * Math.min(1, dt * 7);
  }
  bak(dx, dy) { this.bas += dx; this.egim = sin(this.egim - dy, -1.45, 1.45); }
  get goz() { const e = this.evre || 0; return { x: this.x + Math.cos(this.bas) * Math.sin(e) * 0.018 * this.salla, y: this.gozY + GOZ - Math.abs(Math.sin(e)) * 0.035 * this.salla, z: this.z + Math.sin(this.bas) * Math.sin(e) * 0.018 * this.salla }; }
  get derece() { return ((this.bas * 180 / Math.PI) % 360 + 360) % 360; }
}
