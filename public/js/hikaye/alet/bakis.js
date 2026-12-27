// Bir şeye yakından bakmak: kamera kahramanın gözünden o şeye süzülür, oyuncu yürümek isteyince ya da süre dolunca geri döner. Bakmak hiçbir görevde zorunlu değildir.
//   bak(d, { yer: [x, z], p: [x, y, z], h: [x, y, z], fov, sure, her(t, dt), bitti() })   yer: bakarken durulan nokta (yoksa olduğu yer)
import * as THREE from 'three';
export function bak(d, { yer = null, p, h, fov = 30, sure = 6, her = null, bitti = null }) {
  const o = d.oyuncu, P = new THREE.Vector3(...p), H = new THREE.Vector3(...h), x0 = o.x, z0 = o.z, [x1, z1] = yer || [x0, z0], b0 = o.don, b1 = Math.atan2(h[0] - x1, -(h[2] - z1)), db = Math.atan2(Math.sin(b1 - b0), Math.cos(b1 - b0)), s = { t: 0, son: false }, yum = v => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
  o.is({ durus: 'dur', gecis: 0.35, yer: () => { const u = yum(s.t / 0.7), x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u; return { x, y: d.zemin(x, z), z, bas: b0 + db * u }; },
    kamera: () => ({ p: V.copy(P).addScaledVector(Y, 0.0025 * Math.sin(s.t * 1.7)), h: H, fov }),      // soluk
    her: (dt, g) => { if (s.son) return; s.t += dt; her?.(s.t, dt); if (s.t > sure || s.t > 1.1 && g && (g.ileri || g.yan)) { s.son = true; o.birak(0.4); bitti?.(s.t); } } }); return s;
}
const V = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
