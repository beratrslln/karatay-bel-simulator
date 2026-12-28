// Kamyonetin kasasındaki parke taşları: gerçek katı cisimlerdir (Rapier). Kasa kamyonetle birlikte yatar, taş sürtünmesi yetmezse kayar ve düşer.
// DOM bilmez; testler doğrudan çağırır. Yerler kok'a göredir (uzak koordinatta titremesin).
import { rapierYukle } from '../../araba-dunya.js'; import * as THREE from 'three';
const { sin, cos, min, max, abs, ceil } = Math, V = new THREE.Vector3(), V2 = new THREE.Vector3(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), BIR = new THREE.Vector3(1, 1, 1), E = new THREE.Euler(0, 0, 0, 'YXZ');
export const TAS = [0.099, 0.04, 0.049], KY = 0.92, KASA = { x: 0.93, z0: 0.13, z1: 2.77 }, AGIR = 34;      // AGIR: bir taşın makasa bindirdiği (kg); kasadaki her taş gerçekte bir sıra taştır
export const rapier = rapierYukle;

/** Kamyonetin duruşu → dünya matrisi. d: KamyonetSur.durus() */
export function kasaMat(d, m = new THREE.Matrix4()) { E.set(d.zOn + d.kalk, -d.bas, -(d.zYan + d.yat), 'YXZ'); return m.compose(V.set(d.x, d.y - d.cok, d.z), Q.setFromEuler(E), BIR); }
/** Aracı duruşa koyar; tekerler yerde kalır, gövde makasın üstünde yatar */
export function kamyonetYaz(a, sur, d = sur.durus(sur._d ||= {})) { const g = a.grup; kasaMat(d, M); g.position.setFromMatrixPosition(M); g.quaternion.setFromRotationMatrix(M); g.updateMatrixWorld(true); const r = sur.yol / (a.olcu.yaricap || 0.342), L = a.olcu.dingil / 2, T = a.olcu.iz / 2, y = sur.yer, k = [y[1], y[0], y[3], y[2]], yay = [[T, -L], [-T, -L], [T, L], [-T, L]].map(([x, z], i) => max(-0.10, min(0.12, k[i] - V.set(x, 0, z).applyMatrix4(M).y))); a.teker([r, r, r, r], sur.dir, yay); return d; }

export class TasKasa {
  /** R: rapier(), kok: [x, y, z], zemin(x, z), alan: [x0, z0, x1, z1] taşların düşebileceği yer */
  constructor(R, { kok, zemin, alan, engel = [] }) {
    this.R = R; this.kok = kok; const w = this.w = new R.World({ x: 0, y: -9.81, z: 0 }); this.tas = []; this.onceki = null; this.ses = 0;
    const [x0, z0, x1, z1] = alan, d = 0.5, nx = ceil((x1 - x0) / d), nz = ceil((z1 - z0) / d), P = new Float32Array((nx + 1) * (nz + 1) * 3), I = new Uint32Array(nx * nz * 6); for (let j = 0, c = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + i * d, z = z0 + j * d; P[c++] = x - kok[0]; P[c++] = zemin(x, z) - kok[1]; P[c++] = z - kok[2]; } for (let j = 0, c = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; I.set([a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2], c); c += 6; }
    w.createCollider(R.ColliderDesc.trimesh(P, I).setFriction(0.75)); for (const k of engel) { const c = R.ColliderDesc.cuboid(k.a, 0.6, k.b).setTranslation(k.x - kok[0], zemin(k.x, k.z) + 0.6 - kok[1], k.z - kok[2]); w.createCollider(c); }
    const b = this.kasa = w.createRigidBody(R.RigidBodyDesc.kinematicPositionBased()), kut = (a, h, c, x, y, z, s = 0.34) => { const q = w.createCollider(R.ColliderDesc.cuboid(a, h, c).setTranslation(x, y, z).setFriction(s).setFrictionCombineRule(R.CoefficientCombineRule.Min), b); return q; }; this.zem = kut(KASA.x, 0.05, (KASA.z1 - KASA.z0) / 2, 0, KY - 0.05, (KASA.z0 + KASA.z1) / 2); kut(KASA.x, 0.42, 0.03, 0, KY + 0.40, KASA.z0 - 0.02); kut(0.86, 0.75, 1.2, 0, 1.3, -1.25); kut(0.80, 0.3, 2.5, 0, 0.62, 0.1);   // döşeme, ön kapak, kabin, şasi
    this.damper = 0;
  }
  boz() { this.w.free(); this.w = null; }
  /** m: kasanın dünya matrisi (kamyonet grubu); damper: 0…1 (45°), menteşe [y, z] */
  yer(m, damper = 0, mentese = [0.86, 2.55]) { M2.copy(m); if (damper) { const a = damper * damper * (3 - 2 * damper) * Math.PI / 4; M2.multiply(M.makeTranslation(0, mentese[0], mentese[1])).multiply(M.makeRotationX(a)).multiply(M.makeTranslation(0, -mentese[0], -mentese[1])); } M2.decompose(V, Q, V2); this.sim ||= { p: V.clone(), q: Q.clone() }; this.hed = { p: V.clone(), q: Q.clone() }; if (!this.onceki) { this.onceki = 1; this.sim.p.copy(V); this.sim.q.copy(Q); const k = this.kok; this.kasa.setTranslation({ x: V.x - k[0], y: V.y - k[1], z: V.z - k[2] }, true); this.kasa.setRotation(Q, true); } this.mat = (this.mat || new THREE.Matrix4()).copy(M2); this.ters = (this.ters || new THREE.Matrix4()).copy(M2).invert(); return this; }
  /** Kasa döşemesinde (x, z)'deki en yüksek yer (m, döşemeden) */
  ust(x, z) { let h = 0; for (const t of this.tas) { if (!t.kasada) continue; const p = t.y0 ||= new THREE.Vector3(); this._yerel(t, p); if (abs(p.x - x) < 0.185 && abs(p.z - z) < 0.12) h = max(h, p.y - KY + TAS[1]); } return h; }
  _yerel(t, o) { const p = t.g.translation(); return o.set(p.x + this.kok[0], p.y + this.kok[1], p.z + this.kok[2]).applyMatrix4(this.ters); }
  /** Kucaktaki n taşı (x, z) çevresine dizer: 2 × 2'lik katlar. Dönüş: konan taşlar (yer: kasaya göre) */
  koy(x, z, n) { const o = []; x = max(-KASA.x + 0.22, min(KASA.x - 0.22, x)); z = max(KASA.z0 + 0.14, min(KASA.z1 - 0.14, z)); const Y = []; for (let i = 0; i < n; i++) { const c = i % 4, k = i >> 2, a = (c & 1 ? 1 : -1) * 0.103, b = (c >> 1 ? 1 : -1) * 0.053; if (Y[c] === undefined) Y[c] = this.ust(x + a, z + b); o.push([x + a + (i * 7 % 5 - 2) * 0.0015, KY + Y[c] + TAS[1] + 0.004 + k * 0.083, z + b + (i * 5 % 3 - 1) * 0.001, (i * 11 % 7 - 3) * 0.012]); } for (const [a, y, b, don] of o) this.ekle(V.set(a, y, b).applyMatrix4(this.mat), Q.setFromRotationMatrix(this.mat).multiply(new THREE.Quaternion().setFromAxisAngle(V2.set(0, 1, 0), don)), true); return o; }
  ekle(p, q, kasada = false) { const { R, w, kok } = this, g = w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(p.x - kok[0], p.y - kok[1], p.z - kok[2]).setRotation(q).setCanSleep(true).setLinearDamping(0.05).setAngularDamping(0.3)); w.createCollider(R.ColliderDesc.cuboid(...TAS).setMass(3.6).setFriction(0.55).setRestitution(0.08), g); const t = { g, kasada, v: 0 }; this.tas.push(t); return t; }
  sil(t) { this.w.removeRigidBody(t.g); this.tas.splice(this.tas.indexOf(t), 1); }
  /** Taşı düz ve durgun olarak (x, y, z)'ye koyar (dünya) */
  tasi(t, x, y, z) { const s = { x: 0, y: 0, z: 0 }; t.g.setTranslation({ x: x - this.kok[0], y: y - this.kok[1], z: z - this.kok[2] }, true); t.g.setRotation({ ...s, w: 1 }, true); t.g.setLinvel(s, true); t.g.setAngvel(s, true); t.uyku = false; t.v = t.hz = 0; }
  adim(dt) {
    const w = this.w, n = max(1, Math.round(min(0.1, dt) * 60)); w.timestep = min(0.1, dt) / n; this.vur = 0;   // adım kareye bölünür: kasa her adımda eşit yol alır, taşlar sarsılmaz
    for (let i = 0; i < n; i++) { const u = 1 / (n - i), s = this.sim, k = this.kok; s.p.lerp(this.hed.p, u); s.q.slerp(this.hed.q, u); this.kasa.setNextKinematicTranslation({ x: s.p.x - k[0], y: s.p.y - k[1], z: s.p.z - k[2] }); this.kasa.setNextKinematicRotation(s.q); w.step(); }
    let dus = 0; for (const t of this.tas) { const p = this._yerel(t, V), v = t.g.linvel(), hz = Math.hypot(v.x, v.y, v.z), ic = abs(p.x) < KASA.x + 0.05 && p.z > KASA.z0 - 0.1 && p.z < KASA.z1 + 0.05 && p.y > KY - 0.03 && p.y < KY + 1.2; if (t.kasada && !ic) { t.kasada = false; dus++; } else if (!t.kasada && ic) t.kasada = true; const dv = t.v - v.y; if (!t.kasada && abs(dv) > 1.2 && t.v < -0.8) this.vur = max(this.vur, min(1, abs(t.v) / 4)); t.v = v.y; t.hz = hz; } this.dusen = dus; return this;
  }
  /** Kasadaki yük: { kutle, x, z, n } (makasın gördüğü) */
  yuk() { let n = 0, x = 0, z = 0; for (const t of this.tas) if (t.kasada) { this._yerel(t, V); n++; x += V.x; z += V.z; } return { n, kutle: n * AGIR, x: n ? x / n : 0, z: n ? z / n : 1.44 }; }
  get dokulen() { return this.tas.filter(t => !t.kasada); }
  /** Taşın dünya matrisi (alttan ortalı ağ için) */
  matris(t, m) { const p = t.g.translation(), q = t.g.rotation(); Q.set(q.x, q.y, q.z, q.w); V.set(0, -TAS[1], 0).applyQuaternion(Q); return m.compose(V2.set(p.x + this.kok[0] + V.x, p.y + this.kok[1] + V.y, p.z + this.kok[2] + V.z), Q, BIR); }
  /** Kayıt: kasadaki taşların kasaya göre yeri, dökülenlerin dünyadaki yeri */
  yaz() { const r = v => Math.round(v * 1000) / 1000, o = { k: [], d: [] }; for (const t of this.tas) { const q = t.g.rotation(); if (t.kasada) { this._yerel(t, V); Q.set(q.x, q.y, q.z, q.w).premultiply(new THREE.Quaternion().setFromRotationMatrix(this.ters)); o.k.push([r(V.x), r(V.y), r(V.z), r(Q.x), r(Q.y), r(Q.z), r(Q.w)]); } else { const p = t.g.translation(); o.d.push([r(p.x + this.kok[0]), r(p.y + this.kok[1]), r(p.z + this.kok[2]), r(q.x), r(q.y), r(q.z), r(q.w)]); } } return o; }
  oku(o) { for (const a of o?.k || []) this.ekle(V.set(a[0], a[1] + 0.002, a[2]).clone().applyMatrix4(this.mat), new THREE.Quaternion(a[3], a[4], a[5], a[6]).premultiply(Q.setFromRotationMatrix(this.mat)).normalize(), true); for (const a of o?.d || []) this.ekle(V.set(a[0], a[1] + 0.002, a[2]).clone(), new THREE.Quaternion(a[3], a[4], a[5], a[6]).normalize(), false); return this; }
}
void sin; void cos;
