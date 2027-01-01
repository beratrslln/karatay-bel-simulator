// Meslek eşyalarının geometri tezgâhı: kutu, boru, tornalı gövde, çokgen; hepsi köşe renkli tek ağda birleşir. Aletler, kapı, saksı ve otobüs bununla örülür (is-esya.js, is-otobus.js).
import * as THREE from 'three'; import { meydanIsik } from './insan.js';
const C = new THREE.Color(), M = new THREE.Matrix4(), N3 = new THREE.Matrix3(), V = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), { PI, sin, cos, hypot, max } = Math;

export class Yapi {
  constructor() { this.P = []; this.N = []; this.K = []; this.I = []; this.yigin = []; this.m = new THREE.Matrix4(); this.c = [1, 1, 1]; }
  get n() { return this.P.length / 3; }
  renk(r) { C.set(r); this.c = [C.r, C.g, C.b]; return this; }
  /** İçinde eklenenler taşınır ve döner: aci y ekseninde (rad) ya da [x, y, z] */
  yer(x, y, z, aci, f) { this.yigin.push(this.m.clone()); E.set(...(Array.isArray(aci) ? aci : [0, aci || 0, 0]), 'YXZ'); this.m.multiply(M.compose(V.set(x, y, z), Q.setFromEuler(E), S.set(1, 1, 1))); f(this); this.m = this.yigin.pop(); return this; }
  _kose(x, y, z, a, b, c, r = this.c) { V.set(x, y, z).applyMatrix4(this.m); this.P.push(V.x, V.y, V.z); V.set(a, b, c).applyMatrix3(N3.setFromMatrix4(this.m)).normalize(); this.N.push(V.x, V.y, V.z); this.K.push(r[0], r[1], r[2]); return this.n - 1; }
  /** Hazır three geometrisi */
  ekle(g, x = 0, y = 0, z = 0, aci = 0) { this.yer(x, y, z, aci, () => { const p = g.attributes.position, n = g.attributes.normal, b = this.n; for (let i = 0; i < p.count; i++) this._kose(p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i)); const ix = g.index; if (ix) for (let i = 0; i < ix.count; i++) this.I.push(b + ix.getX(i)); else for (let i = 0; i < p.count; i++) this.I.push(b + i); }); g.dispose(); return this; }
  /** Dört köşe, saat yönünün tersine; n verilmezse yüzden bulunur */
  dort(a, b, c, d, n = null) { if (!n) { const e = b.map((v, i) => v - a[i]), f = d.map((v, i) => v - a[i]); n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; const l = hypot(...n) || 1; n = n.map(v => v / l); } const i = [a, b, c, d].map(p => this._kose(...p, ...n)); this.I.push(i[0], i[1], i[2], i[0], i[2], i[3]); return this; }
  /** Kutu: ortası (x, y, z), pah: kırılmış kenar (m) */
  kutu(w, h, d, x = 0, y = 0, z = 0, { aci = 0, pah = 0, yok = '' } = {}) {
    const a = w / 2, b = h / 2, c = d / 2, p = Math.min(pah, a * 0.9, b * 0.9, c * 0.9); return this.yer(x, y, z, aci, () => {
      const yuz = (o, u, v, n, ad) => { if (yok.includes(ad)) return; const k = (s, t) => o.map((q, i) => q + u[i] * s + v[i] * t); this.dort(k(-1, -1), k(1, -1), k(1, 1), k(-1, 1), n); };
      yuz([a, 0, 0], [0, 0, -(c - p)], [0, b - p, 0], [1, 0, 0], 'r'); yuz([-a, 0, 0], [0, 0, c - p], [0, b - p, 0], [-1, 0, 0], 'l'); yuz([0, b, 0], [a - p, 0, 0], [0, 0, -(c - p)], [0, 1, 0], 'u'); yuz([0, -b, 0], [a - p, 0, 0], [0, 0, c - p], [0, -1, 0], 'a'); yuz([0, 0, c], [a - p, 0, 0], [0, b - p, 0], [0, 0, 1], 'o'); yuz([0, 0, -c], [-(a - p), 0, 0], [0, b - p, 0], [0, 0, -1], 'g'); if (!p) return;
      const r = Math.SQRT1_2; for (const s of [1, -1]) for (const t of [1, -1]) { const ke = (A, B, D, F, n) => { const e = B.map((v, i) => v - A[i]), f = F.map((v, i) => v - A[i]), q = (e[1] * f[2] - e[2] * f[1]) * n[0] + (e[2] * f[0] - e[0] * f[2]) * n[1] + (e[0] * f[1] - e[1] * f[0]) * n[2]; if (q > 0) this.dort(A, B, D, F, n); else this.dort(F, D, B, A, n); };
        ke([s * a, t * (b - p), -(c - p)], [s * a, t * (b - p), c - p], [s * (a - p), t * b, c - p], [s * (a - p), t * b, -(c - p)], [s * r, t * r, 0]); ke([s * a, -(b - p), t * (c - p)], [s * a, b - p, t * (c - p)], [s * (a - p), b - p, t * c], [s * (a - p), -(b - p), t * c], [s * r, 0, t * r]); ke([-(a - p), s * b, t * (c - p)], [a - p, s * b, t * (c - p)], [a - p, s * (b - p), t * c], [-(a - p), s * (b - p), t * c], [0, s * r, t * r]); }
      for (const s of [1, -1]) for (const t of [1, -1]) for (const q of [1, -1]) { const k = 1 / Math.sqrt(3), i = [[s * a, t * (b - p), q * (c - p)], [s * (a - p), t * b, q * (c - p)], [s * (a - p), t * (b - p), q * c]].map(v => this._kose(...v, s * k, t * k, q * k)); if (s * t * q > 0) this.I.push(...i); else this.I.push(i[0], i[2], i[1]); }
    });
  }
  /** Tornalı gövde: profil [[r, y], …] aşağıdan yukarı; egri(aci, y) → yarıçap çarpanı */
  donel(L, n = 12, { x = 0, y = 0, z = 0, aci = 0, egri = null, renkler = null } = {}) {
    return this.yer(x, y, z, aci, () => { const b = this.n; L.forEach(([r, h], j) => { const p = L[max(0, j - 1)], q = L[Math.min(L.length - 1, j + 1)], dr = q[0] - p[0], dh = q[1] - p[1], l = hypot(dr, dh) || 1; if (renkler) this.renk(renkler[j]); for (let i = 0; i <= n; i++) { const a = i / n * 2 * PI, k = egri ? egri(a, h) : 1; this._kose(sin(a) * r * k, h, cos(a) * r * k, sin(a) * dh / l, -dr / l, cos(a) * dh / l); } }); for (let j = 0; j < L.length - 1; j++) for (let i = 0; i < n; i++) { const k = b + j * (n + 1) + i; this.I.push(k, k + 1, k + n + 2, k, k + n + 2, k + n + 1); } });
  }
  /** Silindir: y ekseninde, iki ucu kapalı */
  silindir(r0, r1, h, n = 10, x = 0, y = 0, z = 0, aci = 0) { return this.donel([[0.0001, 0], [r0, 0], [r0, 0], [r1, h], [r1, h], [0.0001, h]], n, { x, y, z, aci }); }
  /** İki nokta arasında boru */
  boru(a, b, r, n = 8, r2 = r) { const d = V.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); if (L < 1e-5) return this; const q = new THREE.Quaternion().setFromUnitVectors(UP, d.divideScalar(L)); this.yigin.push(this.m.clone()); this.m.multiply(M.compose(V.set(...a), q, S.set(1, 1, 1))); this.donel([[0.0001, 0], [r, 0], [r, 0], [r2, L], [r2, L], [0.0001, L]], n); this.m = this.yigin.pop(); return this; }
  /** Noktalar boyunca boru */
  yol(L, r, n = 7) { for (let i = 1; i < L.length; i++) this.boru(L[i - 1], L[i], r, n); return this; }
  /** Düzlemdeki çokgen (x, y), z'de d kalınlığında */
  levha(L, d, x = 0, y = 0, z = 0, aci = 0) { const s = new THREE.Shape(L.map(p => new THREE.Vector2(...p))); return this.ekle(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), x, y, z, aci); }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(Int8Array.from(this.N, v => Math.round(v * 127)), 3, true)); g.setAttribute('color', new THREE.BufferAttribute(Uint16Array.from(this.K, v => Math.round(Math.min(1, v) * 65535)), 3, true)); g.setIndex(new THREE.BufferAttribute(this.n < 65536 ? new Uint16Array(this.I) : new Uint32Array(this.I), 1)); g.computeBoundingSphere(); return g; }
}
/** Gece sokak lambası: iş sürerken kişileri aydınlatan ışık (insan.js meydanIsik) eşyaya, çöpe ve araca da vurur. guc: iş sürmese de geceleri kalan ışık (otobüsün içindeki lambalar gibi) */
export function geceIsi(m, guc = 0) { const once = m.onBeforeCompile, ad = m.customProgramCacheKey; m.customProgramCacheKey = () => ad.call(m) + 'is-gece' + guc; m.onBeforeCompile = (s, c) => { once.call(m, s, c); s.uniforms.sMeydan = meydanIsik; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float sMeydan;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * (vec3(1.0, 0.76, 0.5) * min(sMeydan, 1.0) * 0.42' + (guc ? ` + vec3(1.0, 0.88, 0.72) * evren[3] * ${guc.toFixed(3)}` : '') + ');'); }; return m; }
const mallar = {}; /** Ortak malzemeler: mat, parlak (boyalı sac, plastik), metal, isikli (gece de görünen levha) */
export const mal = ad => mallar[ad] ||= (() => { const m = ad === 'isikli' ? new THREE.MeshBasicMaterial({ vertexColors: true }) : geceIsi(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: { mat: 0.88, parlak: 0.42, metal: 0.36 }[ad], metalness: ad === 'metal' ? 0.7 : 0 })); m.name = 'is-' + ad; return m; })();
/** f(Yapi) → ağ */
export function agYap(f, m = 'mat', golge = true) { const y = new Yapi(); f(y); const n = new THREE.Mesh(y.geo(), typeof m === 'string' ? mal(m) : m); n.castShadow = golge; n.receiveShadow = true; return n; }
/** Birden çok malzemeli nesne: [[f, 'mat'], [f2, 'metal']] */
export function grupYap(l) { const g = new THREE.Group(); for (const [f, m, golge = true] of l) g.add(agYap(f, m, golge)); return g; }
