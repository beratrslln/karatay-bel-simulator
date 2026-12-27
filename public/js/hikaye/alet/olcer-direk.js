// Rampanın başındaki direk ve üstündeki sekizinci ölçer: tuzlama aracının şoförü asar (4. görev). Yeri, yönü, boyu yalnız burada yazılıdır; 4. görevin son sahnesi (ilk kar tanesi), 5. görevin yolu ve açılışı, telefondaki harita hep bunu kullanır.
//   const D = olcerDirek(E, y, { kar: true }); grup.add(D.grup); D.isik(0…1); D.goz: ışığın dünya yeri; D.uc: ölçerin üst kenarı; D.boz()
import * as THREE from 'three'; import { mergeVertices } from '../../../vendor/three/addons/utils/BufferGeometryUtils.js';
const BAK = 2.61 + 0.45, N = new THREE.Vector3(-Math.sin(BAK), 0, Math.cos(BAK));
/** x, z: köprü rampasının başı, Karaman Caddesi. boy: ölçerin yerden yüksekliği (m). yon: ölçerin baktığı yan (kuzey); ona bakınca arkada, solda, yükselen boş köprü yolu durur */
export const DIREK = { x: 753, z: 2364, boy: 1.9, yon: N };
/** E: Esyalar, y: direğin dibinin kotu. kar: üstüne kar oturmuş hâli (kar örtüsü ağların kendisine ayrıca binmez) */
export function olcerDirek(E, y, { kar = false } = {}) {
  const { x, z, boy } = DIREK, g = new THREE.Group(), mal = o => { const m = new THREE.MeshStandardMaterial(o); if (kar) m.defines = { ...m.defines, KARSIZ: 1 }; return m; }, boya = mal({ color: '#4d5457', roughness: 0.5, metalness: 0.65 }), celik = mal({ color: '#8b9296', roughness: 0.35, metalness: 0.9 }), al = (q, m, a, b, c) => { const o = new THREE.Mesh(q, m); o.position.set(a, b, c); o.castShadow = o.receiveShadow = true; g.add(o); return o; }; g.name = 'rampa-direk'; g.position.set(x, y, z);
  al(new THREE.CylinderGeometry(0.052, 0.062, 5.2, 28, 1), boya, 0, 2.6, 0); for (const h of [-0.024, 0.024]) al(new THREE.CylinderGeometry(0.0575, 0.0575, 0.012, 28, 1, true), celik, 0, boy + h, 0);
  if (kar) { // kar yastığı: ölçerin üstünde, direğin tepesinde; tipinin geldiği yüzde ince bir şerit
    const top = mergeVertices(new THREE.IcosahedronGeometry(1, 5).deleteAttribute('uv').deleteAttribute('normal')), p = top.attributes.position, beyaz = mal({ color: '#dfe6ee', roughness: 0.9 }); for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = 1 + 0.07 * Math.sin(a * 4.1 + c * 3.3) + 0.05 * Math.sin(c * 7.3 - a * 2.2); p.setXYZ(i, a * k, b < 0 ? b * 0.35 : b * k, c * k); } top.computeVertexNormals();
    const yas = (h, on, en, yk, de) => { const o = al(top, beyaz, N.x * on, h, N.z * on); o.scale.set(en, yk, de); o.rotation.y = Math.atan2(N.x, N.z); }; yas(boy + 0.041, 0.071, 0.064, 0.034, 0.031); yas(5.2, 0, 0.07, 0.06, 0.07); yas(boy + 0.6, 0.043, 0.03, 0.52, 0.018); }
  // ölçer dik durur: kapağı (yerel +y) kuzeye, ışıklı ucu (yerel -z) yukarı bakar
  const e = E.ekle('olcer8'), m = new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(N, new THREE.Vector3(0, 1, 0)).negate(), N, new THREE.Vector3(0, -1, 0)).setPosition(x + N.x * 0.055, y + boy, z + N.z * 0.055); e?.koy?.(m); e?.deger?.({ isik: 0, renk: 0 });
  return { grup: g, goz: new THREE.Vector3(0, 0.04, -0.024).applyMatrix4(m), uc: new THREE.Vector3(0.012, 0.02, -0.0415).applyMatrix4(m), isik(v) { e?.deger?.({ isik: v, renk: 0 }); }, boz() { e?.sil?.(); g.removeFromParent(); for (const o of g.children) { o.geometry.dispose(); o.material.dispose(); } } };
}
