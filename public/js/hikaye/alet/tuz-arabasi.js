// Gece yoldan geçen tuzlama aracı: Türbe Caddesi'nden iner, kamyonet yolu kapattığı için bankın yanında durur, geri geri ve öterek gider (4. görev, sekizinci ölçer).
//   const T = new TuzArabasi(d);  T.adim(dt)  her karede;  T.geri(): geri geri gider;  T.pencere(v): sürücünün camı
import * as THREE from 'three'; import { gorusle } from './hafif.js';
const { sin, cos, min, max, abs, hypot, atan2, exp } = Math, kir = (v, a = 0, b = 1) => min(b, max(a, v));
/** Yolun ortası (x, z): çarşının kuzeyinden bankın yanına. Son nokta aracın durduğu yerdir */
export const YOL = [[190, 48], [184, 119], [181, 156], [179.1, 178], [178.7, 190.6]];
const U = [0]; for (let i = 1; i < YOL.length; i++) U.push(U[i - 1] + hypot(YOL[i][0] - YOL[i - 1][0], YOL[i][1] - YOL[i - 1][1]));
export const BOY = U.at(-1);
export const yolda = s => { s = kir(s, 0, BOY); let i = 1; while (i < U.length - 1 && s > U[i]) i++; const t = (s - U[i - 1]) / (U[i] - U[i - 1]), a = YOL[i - 1], b = YOL[i]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
/** Yön iki dingilin yerinden çıkar: dönüşte sıçramaz */
export const yonu = s => { const a = yolda(max(0, s - 3)), b = yolda(max(6, s + 3)); return atan2(b[0] - a[0], -(b[1] - a[1])); };
/** Sürücünün camı aracın takımında (sürücü solda, araç −z'ye bakar) */
export const CAM = [-1.24, 2.12, -2.62];
export class TuzArabasi {
  constructor(d, { s = 0, hal = 'gel' } = {}) { this.d = d; const k = this.k = d.arac('kar'); this.s = s; this.v = hal === 'gel' ? 8.5 : 0; this.hal = hal; this.t = 0; this.yol = 0; this.isik = 0; this.bip = 0; this.sal = 0; k.kir(0.5); k.hareket('bicak', 1); k.hareket('aci', 0.5); k.sus = false; gorusle(k); this._koy(0); }
  get durdu() { return this.hal === 'dur'; } get gitti() { return this.hal === 'yok'; }
  /** Sürücünün camı, dünyada */
  pencere(v = new THREE.Vector3()) { return v.set(...CAM).applyMatrix4(this.k.grup.matrixWorld); }
  geri() { if (this.hal === 'dur') { this.hal = 'geri'; this.bip = 0.35; } }
  _koy(fren) {
    const k = this.k, g = k.grup, [x, z] = yolda(this.s), b = this.bas = yonu(this.s), sn = sin(b), c = cos(b), zem = this.d.zemin, o = zem(x + sn * 2, z - c * 2), a = zem(x - sn * 2, z + c * 2); g.position.set(x, (o + a) / 2, z); g.rotation.set(0, 0, 0); g.rotateY(-b); g.rotateX(atan2(o - a, 4) + this.sal); g.updateMatrixWorld(true); const r = k.olcu.yaricap || 0.5; k.teker(k.tekerler.map(() => this.yol / r), 0); k.isik({ far: this.isik * (this.hal === 'dur' ? 0.55 : 1), park: this.isik, tepe: this.isik, calisma: 0, fren, geri: this.hal === 'geri' ? 1 : 0 });
  }
  /** kisi: yolun üstündeki oyuncu; önüne çıkana çarpmaz */
  adim(dt) {
    if (this.hal === 'yok') return; const d = this.d, o = d.oyuncu; this.t += dt; const once = this.v; let kal = BOY - this.s; const [x, z] = yolda(this.s), sn = sin(this.bas), c = cos(this.bas);
    if (this.hal === 'gel') { const ox = o.x - x, oz = o.z - z, on = ox * sn - oz * c, yan = ox * c + oz * sn; if (on > 0 && abs(yan) < 2) kal = min(kal, on - 6.6); const h = kal <= 0.02 ? 0 : min(8.5, Math.sqrt(2 * 1.5 * kal) + 0.05); this.v += kir(h - this.v, -4.2 * dt, 1.6 * dt); if (BOY - this.s < 0.03) { this.v = 0; this.hal = 'dur'; this.s = BOY; } } else if (this.hal === 'geri') { this.v += kir(-3.4 - this.v, -1.1 * dt, 1.1 * dt); this.bip -= dt; if (this.bip <= 0) { this.bip = 1.02; const u = hypot(o.x - x, o.z - z); d.ses1('bip', { g: 0.85 * exp(-u / 34), hiz: 0.94 }); } if (this.s < 24) { this.hal = 'yok'; this.k.grup.visible = false; this.k.isik({ far: 0, park: 0, tepe: 0 }); d.yonet.farBirak?.(); if (d.f?.k) d.yonet.far(d.f.k); return; } } else this.v = 0;
    this.s += this.v * dt; this.yol += this.v * dt; const iv = (this.v - once) / max(dt, 1e-3); this.sal += (kir(iv * 0.006, -0.02, 0.02) - this.sal) * (1 - exp(-dt * 7)); const isT = this.hal === 'geri' ? kir((this.s - 24) / 26) : 1; this.isik += (isT - this.isik) * (1 - exp(-dt * 1.6)); this._koy(this.v > 0.05 && iv < -0.3 || this.hal === 'dur' ? 1 : 0); d.yonet.far(this.k);
  }
  boz() { this.hal = 'yok'; this.k.grup.visible = false; }
}

