// Dalış alt geçitleri: çevre yolu ve ana caddelerin kavşak altından geçen parçaları.
// Arazi delinmez: önce çukurun içi, sonra yalnız derinlik yazan bir kapak çizilir; arkadan gelen arazi kapağa takılır ve çukur açık kalır.
import * as THREE from 'three'; import { dalisBol, dalisIci } from './yolyuzey.js';
const DERIN = 6.2, TAVAN = 0.95, KORKULUK = 0.85, KALIN = 0.34, ADIM = 5;
const yumusak = t => t * t * (3 - 2 * t);

/** Çizgiyi eşit aralıklı kesitlere böler: [x, z, sağa dik x, sağa dik z, baştan uzaklık] */
function kesitler(d, ici, o) {
  const n = []; for (let i = 0; i < d.length; i += 2) n.push([d[i], d[i + 1]]);
  const L = [0]; for (let i = 1; i < n.length; i++) L.push(L[i - 1] + Math.hypot(n[i][0] - n[i - 1][0], n[i][1] - n[i - 1][1]));
  const top = L.at(-1), m = Math.max(2, Math.ceil(top / ADIM)), al = s => { s = Math.min(top, Math.max(0, s)); let i = 1; while (i < n.length - 1 && L[i] < s) i++; const t = (s - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); return [n[i - 1][0] + (n[i][0] - n[i - 1][0]) * t, n[i - 1][1] + (n[i][1] - n[i - 1][1]) * t]; };
  const s = [], U = []; for (let k = 0; k <= m; k++) U.push(top * k / m); for (const u of dalisBol(U, al, ici, o, o.g / 2)) { const a = al(u - 2.5), b = al(u + 2.5), p = al(u), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; s.push([p[0], p[1], -(b[1] - a[1]) / l, (b[0] - a[0]) / l, u]); }
  return { s, boy: top };
}

function malzeme() {
  const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }); m.name = 'altgecit'; m.customProgramCacheKey = () => 'altgecit';
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 bilgi; attribute vec2 ek; varying vec4 vB; varying vec2 vE;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vB = bilgi; vE = ek;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vB; varying vec2 vE;   // vB: enine, boyuna, tür (0 yol, 1 duvar, 2 tavan, 3 alınlık, 4 korkuluk), yarı en; vE: çukur derinliği, tünel içi karanlık
      float aH(vec2 p) { return fract(sin(dot(p, vec2(12.98, 78.23))) * 43758.5); }
      float aG(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3.0 - 2.0 * f); return mix(mix(aH(i), aH(i + vec2(1.0, 0.0)), f.x), mix(aH(i + vec2(0.0, 1.0)), aH(i + 1.0), f.x), f.y); }
      float aC(float d, float k, float f) { return 1.0 - smoothstep(k, k + f, abs(d)); }`)
      .replace('#include <map_fragment>', `
      float u = vB.x, v = vB.y, tur = floor(vB.z + 0.5), w = vB.w, fu = max(fwidth(u), 0.02), son = 1.0 - smoothstep(0.25, 0.9, fu); vec3 r;
      if (tur < 0.5) { r = vec3(1.03, 1.0, 0.965) * 0.064 * (0.8 + 0.4 * aG(vec2(u, v) * 0.7) * son + 0.12 * aH(floor(vec2(u, v) * 9.0)) * son); float sg = (w * 2.0 - 1.0) / max(1.0, floor((w * 2.0 - 1.0) / 3.2 + 0.45)), a = mod(u + w - 0.5, sg); float or = aC(min(a, sg - a), 0.07, fu) * step(fract(v / 9.0), 0.4) * step(abs(u), w - 1.6), kn = aC(abs(u) - (w - 0.45), 0.07, fu); r = mix(r, vec3(0.55), max(or, kn) * son * 0.85); r *= mix(0.72, 1.0, smoothstep(0.0, 0.8, w - abs(u))); }
      else if (tur < 1.5 || tur > 3.5) { float yk = u, iz = aG(vec2(v * 1.7, yk * 0.16)), leke = aG(vec2(v, yk) * 0.35); r = vec3(0.255, 0.245, 0.225) * (0.66 + 0.34 * leke + 0.3 * iz); float dz = min(mod(v, 2.5), 2.5 - mod(v, 2.5)); r *= 1.0 - 0.45 * aC(dz, 0.025, max(fwidth(v), 0.02)) * (1.0 - smoothstep(0.3, 1.0, fwidth(v))); if (tur > 3.5) r *= 1.16; else r *= mix(0.62, 1.0, smoothstep(0.0, 2.2, yk)); }
      else if (tur < 2.5) r = vec3(0.16, 0.155, 0.145);
      else { r = vec3(0.27, 0.26, 0.24) * (0.75 + 0.4 * aG(vec2(u * 1.3, v * 0.3))); if (v < 0.42) r = mix(vec3(0.03), vec3(0.62, 0.42, 0.03), smoothstep(0.45, 0.55, abs(fract((u + v) * 0.9) * 2.0 - 1.0))); }
      r *= 1.0 - 0.34 * smoothstep(0.5, 6.0, vE.x) * step(tur, 1.5); diffuseColor.rgb = r;`)
      .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal), nonPerturbedNormal = normal;')
      .replace('#include <emissivemap_fragment>', `{ float ic = vE.y, serit = tur > 1.5 && tur < 2.5 ? aC(abs(u) - w * 0.45, 0.14, 0.05) * step(0.3, fract(vB.y / 4.0)) : 0.0;
        totalEmissiveRadiance += vec3(1.0, 0.74, 0.42) * serit * mix(1.6, 2.4, evren[3]) + diffuseColor.rgb * vec3(1.0, 0.72, 0.4) * (ic * mix(0.55, 1.5, evren[3]) + evren[3] * (1.0 - ic) * step(tur, 0.5) * 1.2); }`)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.indirectDiffuse *= 1.0 - 0.8 * vE.y; reflectedLight.directDiffuse *= 1.0 - vE.y;');
  };
  return m;
}

/** @param liste altgecit.json @param Y zemin yüksekliği */
export function altgecitKur(liste, Y) {
  const P = [], N = [], B = [], E = [], I = [], KP = [], KI = []; let n = 0, kn = 0;
  const dort = (a, b, c, d, nr, ba, bb, bc, bd, ea, eb, ec, ed) => { P.push(...a, ...b, ...c, ...d); for (let i = 0; i < 4; i++) N.push(...nr); B.push(...ba, ...bb, ...bc, ...bd); E.push(...ea, ...eb, ...ec, ...ed); I.push(n, n + 1, n + 2, n + 2, n + 1, n + 3); n += 4; };
  const ici = dalisIci(liste); for (const o of liste) {
    const { s, boy } = kesitler(o.n, ici, o), w = o.g / 2;
    const K = s.map(([x, z, nx, nz, u]) => { const t = u / boy, d = o.t === 1 ? DERIN * (1 - yumusak(t)) : DERIN, sol = [x - nx * w, z - nz * w], sag = [x + nx * w, z + nz * w], ic = o.t === 0 ? 0.25 + 0.75 * Math.min(1, Math.min(u, boy - u) / 14) : 0; return { x, z, nx, nz, u, d, sol, sag, ys: Y(...sol), yg: Y(...sag), ic: o.t === 0 ? ic : 0, kr: KORKULUK * Math.min(1, d / 1.3) }; });
    for (let i = 1; i < K.length; i++) {
      const a = K[i - 1], b = K[i], ea = [a.d, a.ic], eb = [b.d, b.ic], ta = 0.3 - a.d, tb = 0.3 - b.d;
      dort([a.sol[0], a.ys + ta, a.sol[1]], [a.sag[0], a.yg + ta, a.sag[1]], [b.sol[0], b.ys + tb, b.sol[1]], [b.sag[0], b.yg + tb, b.sag[1]], [0, 1, 0], [-w, a.u, 0, w], [w, a.u, 0, w], [-w, b.u, 0, w], [w, b.u, 0, w], ea, ea, eb, eb);
      for (const [yn, p, q, ya, yb] of [[-1, a.sol, b.sol, a.ys, b.ys], [1, a.sag, b.sag, a.yg, b.yg]]) {
        if (ici((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, o)) continue; const nr = [-yn * a.nx, 0, -yn * a.nz], ua = o.t === 0 ? -TAVAN : a.kr, ub = o.t === 0 ? -TAVAN : b.kr;
        if (ua - ta > 0.05 || ub - tb > 0.05) dort([p[0], ya + ta, p[1]], [p[0], ya + ua, p[1]], [q[0], yb + tb, q[1]], [q[0], yb + ub, q[1]], nr, [0, a.u, 1, w], [ua - ta, a.u, 1, w], [0, b.u, 1, w], [ub - tb, b.u, 1, w], ea, [0, a.ic], eb, [0, b.ic]);
        if (o.t !== 0 && (a.kr > 0.12 || b.kr > 0.12)) { // korkuluğun üstü ve dış yüzü
          const pd = [p[0] + yn * a.nx * KALIN, p[1] + yn * a.nz * KALIN], qd = [q[0] + yn * b.nx * KALIN, q[1] + yn * b.nz * KALIN], sf = [0, 0];
          dort([p[0], ya + a.kr, p[1]], [pd[0], ya + a.kr, pd[1]], [q[0], yb + b.kr, q[1]], [qd[0], yb + b.kr, qd[1]], [0, 1, 0], [0, a.u, 4, w], [KALIN, a.u, 4, w], [0, b.u, 4, w], [KALIN, b.u, 4, w], sf, sf, sf, sf);
          dort([pd[0], ya + a.kr, pd[1]], [pd[0], ya - 0.4, pd[1]], [qd[0], yb + b.kr, qd[1]], [qd[0], yb - 0.4, qd[1]], [yn * a.nx, 0, yn * a.nz], [1, a.u, 4, w], [0, a.u, 4, w], [1, b.u, 4, w], [0, b.u, 4, w], sf, sf, sf, sf);
        }
      }
      if (o.t === 0) dort([a.sol[0], a.ys - TAVAN, a.sol[1]], [a.sag[0], a.yg - TAVAN, a.sag[1]], [b.sol[0], b.ys - TAVAN, b.sol[1]], [b.sag[0], b.yg - TAVAN, b.sag[1]], [0, -1, 0], [-w, a.u, 2, w], [w, a.u, 2, w], [-w, b.u, 2, w], [w, b.u, 2, w], ea, ea, eb, eb);
      else { const kp = q => { KP.push(q.sol[0], q.ys + 0.09, q.sol[1], q.sag[0], q.yg + 0.09, q.sag[1]); }; kp(a); kp(b); KI.push(kn, kn + 2, kn + 1, kn + 1, kn + 2, kn + 3); kn += 4; }
    }
    if (o.t === 0) for (const [k, yn] of [[K[0], -1], [K.at(-1), 1]]) { // tünel ağzının alınlığı ve üstündeki korkuluk
      const fx = k.nz * yn, fz = -k.nx * yn, ust = KORKULUK + 0.15, sf = [0, 0], q = 0.12;
      dort([k.sol[0] + fx * q, k.ys - TAVAN - 0.35, k.sol[1] + fz * q], [k.sag[0] + fx * q, k.yg - TAVAN - 0.35, k.sag[1] + fz * q], [k.sol[0] + fx * q, k.ys + ust, k.sol[1] + fz * q], [k.sag[0] + fx * q, k.yg + ust, k.sag[1] + fz * q], [fx, 0, fz], [-w, 0, 3, w], [w, 0, 3, w], [-w, TAVAN + 0.35 + ust, 3, w], [w, TAVAN + 0.35 + ust, 3, w], sf, sf, sf, sf);
      dort([k.sol[0] + fx * q, k.ys + ust, k.sol[1] + fz * q], [k.sag[0] + fx * q, k.yg + ust, k.sag[1] + fz * q], [k.sol[0] - fx * 0.25, k.ys + ust, k.sol[1] - fz * 0.25], [k.sag[0] - fx * 0.25, k.yg + ust, k.sag[1] - fz * 0.25], [0, 1, 0], [-w, 0, 4, w], [w, 0, 4, w], [-w, 1, 4, w], [w, 1, 4, w], sf, sf, sf, sf);
      dort([k.sol[0] - fx * 0.25, k.ys + ust, k.sol[1] - fz * 0.25], [k.sag[0] - fx * 0.25, k.yg + ust, k.sag[1] - fz * 0.25], [k.sol[0] - fx * 0.25, k.ys - 0.3, k.sol[1] - fz * 0.25], [k.sag[0] - fx * 0.25, k.yg - 0.3, k.sag[1] - fz * 0.25], [-fx, 0, -fz], [1, 0, 4, w], [1, w * 2, 4, w], [0, 0, 4, w], [0, w * 2, 4, w], sf, sf, sf, sf);
    }
  }
  const grup = new THREE.Group(); grup.name = 'altgecitler'; if (!n) return grup;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('bilgi', new THREE.Float32BufferAttribute(B, 4)); g.setAttribute('ek', new THREE.Float32BufferAttribute(E, 2)); g.setIndex(I);
  const ag = new THREE.Mesh(g, malzeme()); ag.name = 'altgecit'; ag.renderOrder = 1; ag.castShadow = ag.receiveShadow = true;
  const kg = new THREE.BufferGeometry(); kg.setAttribute('position', new THREE.Float32BufferAttribute(KP, 3)); kg.setIndex(KI);
  const kapak = new THREE.Mesh(kg, new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide })); kapak.name = 'altgecit-kapak'; kapak.renderOrder = 2;
  for (const o of [ag, kapak]) { o.matrixAutoUpdate = false; grup.add(o); } return grup;
}
