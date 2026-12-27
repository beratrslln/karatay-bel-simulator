// Yolun ve kaldırımın gerçek yüzü. Şehrin yolu arazinin 20–32 cm üstüne örülmüştür; araziye konan ayak, teker ve eşya yola gömülür. Burada iş yerinin çevresindeki üçgenler bir kez toplanır, sonra kot anında okunur.
//   const y = new Yuzey(d, x, z, yaricap);  y.kot(x, z);   y.bagla(d)  işin zeminini (d.zemin, yürüyüş) bu yüze çevirir;  y.birak()
// Oyunun zemini çizilen yüzü zaten veriyorsa (d.zemin.yol) hiçbir şey toplanmaz, zemin değişmez.
import * as THREE from 'three';
const G = 0.5, A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), O = new THREE.Vector3();
export class Yuzey {
  constructor(d, x, z, r = 40) {
    this.zemin = d.zemin; this.x = x; this.z = z; this.r = r; this.n = Math.ceil(2 * r / G); this.goz = new Map(); this.say = 0; this.hazir = !!d.zemin.yol; const kok = d.sehir?.grup; if (this.hazir || !kok?.traverse) return; kok.updateMatrixWorld?.(true);
    kok.traverse(o => { if (!o.isMesh || o.isInstancedMesh || o.isBatchedMesh || o.isSkinnedMesh || !o.geometry?.attributes?.position) return; const g = o.geometry, s = g.boundingSphere || (g.computeBoundingSphere(), g.boundingSphere), k = o.matrixWorld.getMaxScaleOnAxis(); O.copy(s.center).applyMatrix4(o.matrixWorld); if (Math.hypot(O.x - x, O.z - z) > s.radius * k + r) return; this._topla(o, g); });
  }
  _topla(o, g) {
    const p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count, m = o.matrixWorld, { x, z, r } = this, ara = g.drawRange, son = Math.min(n, ara.start + (ara.count === Infinity ? n : ara.count)); for (let i = ara.start; i + 2 < son; i += 3) {
      const a = ix ? ix.getX(i) : i, b = ix ? ix.getX(i + 1) : i + 1, c = ix ? ix.getX(i + 2) : i + 2; A.fromBufferAttribute(p, a).applyMatrix4(m); if (Math.abs(A.x - x) > r + 30 || Math.abs(A.z - z) > r + 30) continue; B.fromBufferAttribute(p, b).applyMatrix4(m); C.fromBufferAttribute(p, c).applyMatrix4(m);
      const D = (B.x - A.x) * (C.z - A.z) - (B.z - A.z) * (C.x - A.x); if (Math.abs(D) < 0.004) continue; const ux = B.x - A.x, uy = B.y - A.y, uz = B.z - A.z, vx = C.x - A.x, vy = C.y - A.y, vz = C.z - A.z, ny = uz * vx - ux * vz, nx = uy * vz - uz * vy, nz = ux * vy - uy * vx; if (Math.abs(ny) < 0.94 * Math.hypot(nx, ny, nz)) continue; const y0 = this.zemin(A.x, A.z), h = A.y - y0; if (h < -0.25 || h > 0.75) continue;
      const t = [A.x, A.y, A.z, B.x, B.y, B.z, C.x, C.y, C.z, 1 / D], i0 = Math.floor((Math.min(A.x, B.x, C.x) - x + r) / G), i1 = Math.floor((Math.max(A.x, B.x, C.x) - x + r) / G), j0 = Math.floor((Math.min(A.z, B.z, C.z) - z + r) / G), j1 = Math.floor((Math.max(A.z, B.z, C.z) - z + r) / G); this.say++; for (let j = Math.max(0, j0); j <= Math.min(this.n - 1, j1); j++) for (let i2 = Math.max(0, i0); i2 <= Math.min(this.n - 1, i1); i2++) { const k = j * this.n + i2; let l = this.goz.get(k); if (!l) this.goz.set(k, l = []); l.push(t); }
    }
  }
  /** Görünen en üst yatay yüz; yoksa arazi */
  kot(x, z) {
    const y0 = this.zemin(x, z), i = Math.floor((x - this.x + this.r) / G), j = Math.floor((z - this.z + this.r) / G); if (i < 0 || j < 0 || i >= this.n || j >= this.n) return y0; let y = y0; const l = this.goz.get(j * this.n + i); if (l) for (const t of l) { const px = x - t[0], pz = z - t[2], ux = t[3] - t[0], uz = t[5] - t[2], vx = t[6] - t[0], vz = t[8] - t[2], a = (px * vz - pz * vx) * t[9], b = (ux * pz - uz * px) * t[9]; if (a < -0.001 || b < -0.001 || a + b > 1.001) continue; const h = t[1] + a * (t[4] - t[1]) + b * (t[7] - t[1]); if (h > y && h < y0 + 0.6) y = h; } return y;
  }
  /** İşin zemini bu yüz olur: işçi, alet, araç, eşya aynı kota basar */
  bagla(d) { if (this.hazir) return this; this.d = d; this.esk = [d.zemin, d.yaya?.zemin, d.oyuncu?.zemin]; const k = (x, z) => this.kot(x, z); k.yuzey = true; d.zemin = k; if (d.yaya) d.yaya.zemin = k; if (d.oyuncu) d.oyuncu.zemin = k; if (d.yonet) { this.esk[3] = d.yonet.zemin; d.yonet.zemin = k; this.esk[4] = d.yonet.sin?.zemin; if (d.yonet.sin) d.yonet.sin.zemin = k; } return this; }
  birak() { const d = this.d; if (!d) return; this.d = null; const [a, b, c, e, f] = this.esk; d.zemin = a; if (d.yaya) d.yaya.zemin = b; if (d.oyuncu) d.oyuncu.zemin = c; if (d.yonet) { d.yonet.zemin = e; if (d.yonet.sin) d.yonet.sin.zemin = f; } }
}
