// Hikâyede oynanan kişi: işçiyi arkadan izleyen kamera, yürüyüş ve iş duruşları. Yer ve çarpışma yaya.js'ten gelir; three yalnız kamera açısı için kullanılır.
//
// Yürürken: yön kameraya göredir, gövde gittiği yöne döner. Yüz hiç görünmez: kamera gövdenin önüne geçerse gövde kameradan öteye döner.
// İşte (is(…)): yürüyüş durur, duruşu ve kamerayı görev belirler; görev bitince birak().
import * as THREE from 'three';
const sin = (v, a, b) => Math.min(b, Math.max(a, v)), fark = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), V = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler();
export const YURU = 1.55, KOS = 4.3;

export class Oyuncu {
  /** yaya: yaya.js Yaya; isci: isci.js Isci; kutular(): çevredeki hareketli kutular (kamyon, konteyner) */
  constructor({ yaya, isci, zemin }) { Object.assign(this, { yaya, isci, zemin }); this.ky = 0; this.ke = 0.1; this.uz = 3.3; this.uzS = 3.3; this.don = 0; this.durgun = 9; this.mod = null; this.k = { fov: 50, yakin: 0.1, kes: true }; this.p = new THREE.Vector3(); this.h = new THREE.Vector3(); this.gecis = 0; this.kp = new THREE.Vector3(); this.kh = new THREE.Vector3(); this.yavas = 1; this.omuz = 0.42; }
  get x() { return this.yaya.x; } get y() { return this.yaya.y; } get z() { return this.yaya.z; }
  /** Kişiyi koyar; bak: kameranın baktığı yön (rad) */
  koy(x, z, bas, bak = bas) { this.yaya.koy(x, z, bas); this.don = bas; this.ky = bak; this.ke = 0.1; this.mod = null; this.isci.git(this.x, this.y, this.z, bas); this.isci.durus('dur', { gecis: 0 }); this.k.kes = true; this.uzS = this.uz; this.gecis = 0; return this; }

  /** Kamerayı kesmeden verilen yönün arkasına koyar */
  bakYon(bas) { this.ky = bas; this.ke = 0.1; this.uzS = this.uz; this.durgun = 0; this.k.kes = true; this.gecis = 0; }
  /** Oyuncu bakışı bırakınca kamera yavaşça bu yöne döner (kamyon köşeyi dönerken) */
  donYavas(bas, hiz = 0.022) { this.ky += sin(fark(bas, this.ky), -0.6, 0.6) * hiz; this.ke += (0.1 - this.ke) * 0.01; }
  /** Yüz görünmesin: kamera gövdenin önüne geçemez. sinir: gövdenin yönünden en çok sapma (rad) */
  arkada(bas, sinir = 1.75) { const f = fark(this.ky, bas); if (Math.abs(f) > sinir) this.ky = bas + Math.sign(f) * sinir; }

  /** Basamaktan atlayış gibi kısa yer değiştirme: kamera kesmeden izler */
  koyYumusak(x, z, bas) { this.yaya.koy(x, z, bas); this.don = bas; this.isci.git(this.x, this.y, this.z, bas); this.gecis = 1; this.kp.copy(this.p); this.kh.copy(this.h); return this; }

  /** İş duruşu. m: { durus, secenek, omuz? (kameranın yana kayması, + sağ), yer?(): {x, y, z, bas}, kamera?(kam, dt) → { p, h, fov }, gecis } */
  is(m) { this.mod = m; this.isci.durus(m.durus, { gecis: m.gecis ?? 0.45, ...m.secenek }); this.gecis = 1; this.kp.copy(this.p); this.kh.copy(this.h); }
  birak(gecis = 0.45) { if (!this.mod) return; const m = this.mod; this.mod = null; if (m.yer) { const y = m.yer(); this.yaya.koy(y.x, y.z, y.bas); this.don = y.bas; } this.isci.elHedef('sag', null).elHedef('sol', null); this.isci.durus('dur', { gecis }); this.gecis = 1; this.kp.copy(this.p); this.kh.copy(this.h); }

  /** g: { ileri, yan (−1…1), kos, bakX, bakY } */
  adim(dt, g) {
    this.omuz += ((this.mod?.omuz ?? 0.42) - this.omuz) * (1 - Math.exp(-dt * 2.6)); /* iş kamerayı öbür omza alabilir */ this.ky += g.bakX; this.ke = sin(this.ke + g.bakY, -0.55, 1.15); this.durgun = Math.abs(g.bakX) + Math.abs(g.bakY) > 1e-4 ? 0 : this.durgun + dt; const Y = this.yaya, i = this.isci;
    if (this.mod) { const y = this.mod.yer?.(dt); if (y) { Y.x = y.x; Y.z = y.z; Y.y = Y.gozY = y.y; Y.bas = y.bas; this.don = y.bas; Y.vx = Y.vz = 0; i.git(y.x, y.y, y.z, y.bas); } else i.git(this.x, this.y, this.z, this.don); this.mod.her?.(dt, g); i.adim(dt); return; }
    const L = Math.min(1, Math.hypot(g.ileri, g.yan)), kos = g.kos && L > 0.4, hiz = (kos ? KOS : YURU) * L * this.yavas; if (L > 0.05) { const yon = this.ky + Math.atan2(g.yan, g.ileri), d = fark(yon, this.don), tur = (kos ? 7 : 5.4) * dt; this.don += sin(d, -tur * (0.35 + Math.abs(d)), tur * (0.35 + Math.abs(d))); }
    // yaya.js hızı ileri ile ölçekler (2,7 yürü, 7,2 koş); gövde dönerken yavaşlar
    Y.bas = this.don; const oran = hiz / (kos ? 7.2 : 2.7); Y.adim(dt, { ileri: oran, yan: 0, kos, zipla: false }); const s = Math.hypot(Y.vx, Y.vz); if (s > 0.12) i.durus(s > 2.7 ? 'kos' : 'yuru', { gecis: 0.28 }); else i.durus('dur', { gecis: 0.35 }); i.git(Y.x, Y.gozY, Y.z, this.don); i.adim(dt);
    if (L > 0.3 && this.durgun > 1.6) this.ky += sin(fark(this.don, this.ky), -1, 1) * dt * 0.7;
  }
  /** Kameranın kişiye doğru ne kadar yaklaşması gerektiği: duvar, kamyon ve yer */
  _bosluk(x0, y0, z0, dx, dy, dz, uz) { const n = Math.ceil(uz / 0.16); for (let k = 2; k <= n; k++) { const t = k / n * uz, x = x0 + dx * t, y = y0 + dy * t, z = z0 + dz * t; if (y < this.zemin(x, z) + 0.22) return Math.max(0.5, t - 0.16); if (this.dolu(x, y, z)) return Math.max(0.42, t - 0.24); } return uz; }
  dolu(x, y, z) { const Y = this.yaya; if (Y.tabanlar?.it(x, z, 0.22)) return true; for (const l of [Y.kutular(x, z), Y.ucaklar]) for (const k of l) { if (y > k.h + 0.1 || y < k.y0 - 0.1) continue; const dx = x - k.x, dz = z - k.z; if (Math.abs(dx * k.cs - dz * k.sn) < k.a + 0.2 && Math.abs(dx * k.sn + dz * k.cs) < k.b + 0.2) return true; } return false; }

  kamera(dt, kam) {
    const o = this.k; let fov = 50; const m = this.mod?.kamera?.(kam, dt, this); if (m) { this.p.copy(m.p); this.h.copy(m.h); fov = m.fov || 46; }
    else {
      const c = Math.cos(this.ke), s = Math.sin(this.ke), X = Math.sin(this.ky), Z = -Math.cos(this.ky), Y = this.yaya, ox = Y.x + Math.cos(this.ky) * this.omuz, oz = Y.z + Math.sin(this.ky) * this.omuz, oy = Y.gozY + 1.52, dx = -X * c, dy = s, dz = -Z * c, uz = this.uz * (1 - Math.max(0, -this.ke) * 0.7), b = this._bosluk(ox, oy, oz, dx, dy, dz, uz); this.uzS = b < this.uzS ? b + (this.uzS - b) * Math.exp(-dt * 22) : this.uzS + (b - this.uzS) * (1 - Math.exp(-dt * 3.2));
      this.p.set(ox + dx * this.uzS, oy + dy * this.uzS, oz + dz * this.uzS); this.h.set(ox + X * c * 6, oy - s * 6, oz + Z * c * 6);
    }
    if (this.gecis > 0) { this.gecis = Math.max(0, this.gecis - dt / 0.7); const w = this.gecis * this.gecis * (3 - 2 * this.gecis); kam.position.copy(this.p).lerp(this.kp, w); V.copy(this.h).lerp(this.kh, w); } else { kam.position.copy(this.p); V.copy(this.h); }
    kam.up.set(0, 1, 0); kam.lookAt(V); o.fov = kam.aspect < 1.2 ? fov + 8 : fov; o.yakin = this.mod?.yakin || 0.1; const kes = o.kes; o.kes = false; return { fov: o.fov, yakin: o.yakin, kes };
  }
}
void Q; void E;
