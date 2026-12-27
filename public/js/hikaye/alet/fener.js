// Alın feneri: berenin üstüne geçen kayış, önde lamba, arkada pil kutusu ve küçük kırmızı ışık. Aydınlatmayı kendisi yapmaz; ışığı yönetmenin hazır lamba yuvası verir (pazar-dunya.js).
import * as THREE from 'three'; import { mergeGeometries } from '../../../vendor/three/addons/utils/BufferGeometryUtils.js';
const Y = 0.137, Z = -0.008, RX = 0.0885, RZ = 0.1095;   // başın kemiğine göre: berenin alın hizası, yarı eni, yarı derinliği (m)
const renkli = (g, renk) => { const q = g.index ? g.toNonIndexed() : g, c = new THREE.Color(renk), n = q.attributes.position.count, a = new Float32Array(n * 3); q.deleteAttribute('uv'); for (let i = 0; i < n; i++) c.toArray(a, i * 3); q.setAttribute('color', new THREE.BufferAttribute(a, 3)); return q; };
export class Fener {
  constructor(d) {
    const kayis = (y, r) => new THREE.CylinderGeometry(1, 1, r, 32, 1, true).scale(RX, 1, RZ).translate(0, Y + y, Z), kutu = (x, y, z, X, U, W, e = 0) => new THREE.BoxGeometry(x, y, z).rotateX(e).translate(X, U, W);
    this.govde = new THREE.Mesh(mergeGeometries([renkli(kayis(0, 0.024), '#17191b'), renkli(kayis(0, 0.007).scale(1.004, 1, 1.004), '#a8481c'), renkli(kutu(0.054, 0.034, 0.02, 0, Y, Z - RZ - 0.008), '#1c1e20'), renkli(kutu(0.044, 0.032, 0.02, 0, Y - 0.003, Z - RZ - 0.024, 0.3), '#2b2e31'), renkli(new THREE.CylinderGeometry(0.0155, 0.0155, 0.008, 18).rotateX(Math.PI / 2 + 0.3).translate(0, Y - 0.006, Z - RZ - 0.036), '#7d8184'), renkli(kutu(0.056, 0.036, 0.022, 0, Y, Z + RZ + 0.008), '#1c1e20')]), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.05, side: THREE.DoubleSide }));
    this.cam = new THREE.Mesh(new THREE.CircleGeometry(0.0128, 18).rotateY(Math.PI).rotateX(-0.3).translate(0, Y - 0.0075, Z - RZ - 0.0405), new THREE.MeshBasicMaterial({ color: '#000' })); this.arka = new THREE.Mesh(new THREE.CircleGeometry(0.0042, 10).translate(0.015, Y + 0.006, Z + RZ + 0.0197), new THREE.MeshBasicMaterial({ color: '#000' }));
    this.grup = new THREE.Group(); this.grup.name = 'fener'; this.grup.add(this.govde, this.cam, this.arka); this.govde.castShadow = true; d.isle?.(this.grup); d.isci.kemik('bas')?.add?.(this.grup); this.yak(0);
  }
  /** v: 0 kapalı … 1 yanıyor */
  yak(v) { this.cam.material.color.setRGB(0.03 + 9 * v, 0.03 + 8 * v, 0.03 + 6 * v); this.arka.material.color.setRGB(0.04 + 2.6 * v, 0.005 + 0.06 * v, 0.004 + 0.04 * v); }
  birak() { this.grup.removeFromParent(); this.grup.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); }
}
