// Aynı öznitelikleri taşıyan sıralamasız (index'siz) geometrileri tek geometride toplar.
import * as THREE from 'three';
export function geometriBirlestir(l) {
  const g = new THREE.BufferGeometry(); for (const ad of Object.keys(l[0].attributes)) { const n = l[0].attributes[ad].itemSize, t = new Float32Array(l.reduce((a, q) => a + q.attributes[ad].array.length, 0)); let o = 0; for (const q of l) { t.set(q.attributes[ad].array, o); o += q.attributes[ad].array.length; } g.setAttribute(ad, new THREE.BufferAttribute(t, n)); } return g;
}
