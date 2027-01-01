// Serbest ve online yürüyüşte arkadan bakış: kamera omzun arkasından izler, kişi gittiği yöne döner. Yer ve çarpışma yaya.js'ten gelir; kişi, odadakilerin gördüğü pilotun aynısıdır.
// yaya.bas kameranın baktığı yöndür (tuşlar ona göredir); gövdenin yönü yaya.govde olur ve odaya o yollanır. Hikâyenin kendi kamerası vardır (hikaye/oyuncu.js).
import * as THREE from 'three'; import { Pilot, pilotHazirla } from './insan.js'; import { lekeKur } from './oyuncular.js'; import { ondenDerle } from './arac.js';
const kir = (v, a, b) => Math.min(b, Math.max(a, v)), sar = a => Math.atan2(Math.sin(a), Math.cos(a)), H = new THREE.Vector3();
const OMUZ = 0.44, GOZ = 1.5, UZAK = 3.1, KOSU = 0.75, YAKIN = 0.8;   // m: omuz payı, bakış yüksekliği, kamera uzaklığı, koşarken eklenen; bundan yakında kişi gizlenir

/** Bakıştan noktaya giden yolda duvar, araç ya da yer var mı: kameranın sığdığı uzaklık */
export function bosluk(yaya, x0, y0, z0, dx, dy, dz, uz) {
  const n = Math.ceil(uz / 0.15); for (let k = 1; k <= n; k++) { const t = k / n * uz, x = x0 + dx * t, y = y0 + dy * t, z = z0 + dz * t; if (y < yaya.zemin(x, z) + 0.2) return Math.max(0.35, t - 0.15); if (dolu(yaya, x, y, z)) return Math.max(0.3, t - 0.24); } return uz;
}
function dolu(Y, x, y, z) {
  if (Y.tabanlar?.it(x, z, 0.2)) return true; const kutu = k => { if (y > k.h + 0.1 || y < k.y0 - 0.1) return false; const dx = x - k.x, dz = z - k.z; return Math.abs(dx * k.cs - dz * k.sn) < k.a + 0.18 && Math.abs(dx * k.sn + dz * k.cs) < k.b + 0.18; }; for (const k of Y.kutular(x, z)) if (kutu(k)) return true; for (const k of Y.ucaklar) if (kutu(k)) return true; for (const k of Y.perdeler || []) /* yürüyeni durdurmaz, kamerayı durdurur: açık cami kapısının kanadı (ic-mekan.js) */ if (kutu(k)) return true; return !!Y.ucak && kutu(Y.ucak);
}

export class Arkadan {
  constructor({ sahne, isle = () => {} }) { this.pilot = new Pilot(); this.pilot.yeniAg = a => isle(a); this.pilot.grup.visible = false; this.leke = lekeKur(); this.leke.visible = false; isle(this.leke); sahne.add(this.pilot.grup, this.leke); this.uz = UZAK; this.ilk = true; this.kos = 0; this.o = { x: 0, y: 0, z: 0, bas: 0, egim: 0, surat: 0, yerde: true }; this.k = { fov: 58, yakin: 0.1, kes: true }; this.hazir = true; pilotHazirla(); }
  /** Gövdenin ağları ve gölgelendiricisi menü açıkken hazırlanır: ilk adımda ekran 1–3 sn donmasın. Bitmeden yürünürse kişi hazır olunca görünür */
  async hazirla(o) { this.hazir = false; try { await pilotHazirla(); const P = this.pilot, d = P.duzey; for (const i of [2, 1, 0]) P.gorunum(i); if (d >= 0) P.gorunum(d); o.golge?.(P.grup); await ondenDerle(P.grup, o); await ondenDerle(this.leke, o); } catch (h) { console.warn('gövde hazırlanamadı:', h); } this.hazir = true; }
  renk(a, b) { this.pilot.renk(a, b); }
  gizle(yaya) { if (this.ilk) return; this.ilk = true; this.pilot.grup.visible = this.leke.visible = false; if (yaya) yaya.govde = undefined; }
  /** Kamerayı ve kişiyi bu kareye koyar */
  kamera(dt, kam, yaya) {
    const Y = yaya, P = this.pilot, o = this.o, F = this.k, hz = Math.hypot(Y.vx, Y.vz); F.kes = this.ilk; if (this.ilk) { this.ilk = false; Y.govde = Y.bas; this.uz = UZAK; P.sifirla(); }
    if (hz > 0.35) { const d = sar(Math.atan2(Y.vx, -Y.vz) - Y.govde); Y.govde += d * (1 - Math.exp(-dt * (hz > 4 ? 9 : 7))); }
    this.kos += ((hz > 4 ? 1 : 0) - this.kos) * (1 - Math.exp(-dt * 2.4)); const e = kir(0.13 - Y.egim, -0.5, 1.2), c = Math.cos(e), s = Math.sin(e), X = Math.sin(Y.bas), Z = -Math.cos(Y.bas), oy = Y.gozY + GOZ, yan = this._omuz(Y, oy), ox = Y.x - Z * yan, oz = Y.z + X * yan, ist = (UZAK + this.kos * KOSU) * (1 - Math.max(0, -e) * 0.7), b = bosluk(Y, ox, oy, oz, -X * c, s, -Z * c, ist);
    this.uz = b < this.uz ? b + (this.uz - b) * Math.exp(-dt * 24) : this.uz + (b - this.uz) * (1 - Math.exp(-dt * 3.4)); if (F.kes) this.uz = b; kam.position.set(ox - X * c * this.uz, oy + s * this.uz, oz - Z * c * this.uz); kam.up.set(0, 1, 0); kam.lookAt(H.set(ox + X * c * 6, oy - s * 6, oz + Z * c * 6)); F.fov = (kam.aspect < 1.2 ? 66 : 58) + this.kos * 5;
    o.x = Y.x; o.y = Y.gozY; o.z = Y.z; o.bas = Y.govde; o.egim = Y.egim * 0.5; o.surat = Y.surat || 0; o.yerde = Y.yerde; P.gorunum(0); P.grup.visible = this.hazir && P.duzey >= 0 && P.duzey < 3 && this.uz > YAKIN; P.guncelle(o, dt); this._leke(P, o); return F;
  }
  /** Omzun yanında duvar varsa kamera kişinin arkasına çekilir */
  _omuz(Y, oy) { const X = Math.cos(Y.bas), Z = Math.sin(Y.bas); let y = OMUZ; while (y > 0.04 && dolu(Y, Y.x + X * y, oy, Y.z + Z * y)) y -= 0.1; this.yan = this.yan === undefined ? y : this.yan + (Math.max(0, y) - this.yan) * 0.25; return this.yan; }
  _leke(P, o) { const L = this.leke; L.visible = P.grup.visible && P.hava < 0.97; if (!L.visible) return; L.position.set(o.x, o.y + 0.035, o.z); const c = Math.cos(P.yon), n = Math.sin(P.yon); for (let i = 0; i < 2; i++) { const f = P.ayak[i], m = L.children[i]; m.position.set(f.bx * c + (f.bf + 0.05) * n, 0, f.bx * n - (f.bf + 0.05) * c); m.scale.setScalar(Math.max(0.01, 0.5 * (1 - kir((f.by - 0.1) * 2.6, 0, 1)))); } L.children[2].scale.setScalar(0.95 + P.hava * 0.35); }
}
