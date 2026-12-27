// Alet takımını yükler ve sahneye verir. Ağlar atölyenin örme işçisinde bir kez üretilir; sonra her alet tek ağdır.
//   await takimHazirla();  const T = new Takim(d);  const m = T.al('testere');  T.boz()
import * as THREE from 'three'; import { ordur } from '../arac/isarac.js'; import { yuzeyDegerleri, yuzeyMalzemesi, geometri } from '../arac/boya.js';
let G = null, SOZ = null;
export function takimHazirla() { return SOZ ||= ordur('../alet/aletler.js', 6).then(S => { G = {}; for (const [ad, l] of Object.entries(S.esya)) { const q = l[0]; q.kemikli = false; const g = geometri(q); g.computeBoundingSphere(); G[ad] = g; } return Object.keys(G); }).catch(h => { SOZ = null; throw h; }); }
export class Takim {
  /** d: Hikaye. Malzeme ortaktır: hepsi ilk aletle birlikte derlenir */
  constructor(d) { this.d = d; this.u = yuzeyDegerleri({}); this.mal = yuzeyMalzemesi(this.u, { ad: 'is-tekil' }); this.l = []; this.u.uKir.value = 0.7; }
  /** Yeni ağ. sira: çizim sırası (yolun altında kalan yuva için) */
  al(ad, { sira = 0, golge = true, ust = this.d.grup } = {}) { if (!G) throw new Error('önce takimHazirla'); const m = new THREE.Mesh(G[ad], this.mal); m.name = 'alet-' + ad; m.castShadow = golge; m.receiveShadow = true; m.renderOrder = sira; m.frustumCulled = ad !== 'halka'; this.d.isle?.(m); ust.add(m); this.l.push(m); return m; }
  boz() { for (const m of this.l) m.removeFromParent(); this.l = []; this.mal.dispose(); }
}
export const TESTERE = { on: [-0.02, 0.185, -0.3], uc: [0.03, 0.012, -0.6], boy: 0.43 }, MATKAP = { uc: [0, 0.062, -0.215], isik: [0, 0.028, -0.09] }, TOKMAK = { bas: [0, -0.255, -0.062] };
