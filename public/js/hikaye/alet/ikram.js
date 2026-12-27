// Cemal Usta'nın getirdiği çay: tabağın kenarında iki kesme şeker. Şekerin sayısı hikâyenin ipucudur (tasarim/entrika.md): suçlu olan fazla iyi davranır.
//   const C = new Ikram(d); C.koy(x, y, z); C.adim(dt); C.boz();   tut(o): elin tabağı kavradığı yer
import * as THREE from 'three'; import { cayBardagi } from '../arac/esya.js'; import { Buhar } from '../buhar.js';
const kars = m => { m.defines = { ...m.defines, KARSIZ: 1 }; return m; };
export class Ikram {
  constructor(d) {
    const G = this.grup = new THREE.Group(); G.name = 'ikram'; this.b = cayBardagi({ seviye: 0.7 }); this.b.position.y = 0.0045; this.b.traverse(o => o.material && kars(o.material));
    // kar ışığında çay toprak testi gibi parlıyordu: koyulaşır, üstünde boş cam ve ağzının ince parıltısı görünür
    this.b.getObjectByName('cay')?.material.color.set('#8a8a8a'); const a = this.a = new THREE.Mesh(new THREE.TorusGeometry(0.0267, 0.0007, 6, 48).rotateX(Math.PI / 2).translate(0, 0.0897, 0), kars(new THREE.MeshStandardMaterial({ color: '#dfeae8', roughness: 0.12, transparent: true, opacity: 0.5, depthWrite: false }))); a.renderOrder = 5;
    // boş kalan cam: karın önünde görünmüyor, ağız halkası havada duruyordu; kenarı ışığı tutar, önü boştur
    const c = this.c = new THREE.Mesh(new THREE.LatheGeometry([[0.0188, 0.048], [0.0203, 0.056], [0.0232, 0.068], [0.0262, 0.079], [0.0274, 0.0852]].map(p => new THREE.Vector2(p[0], p[1] + 0.0045)), 48), kars(new THREE.MeshStandardMaterial({ color: '#dfeae8', roughness: 0.25, transparent: true, depthWrite: false }))); c.renderOrder = 5; c.name = 'cam-kenar';
    c.material.onBeforeCompile = q => { q.fragmentShader = q.fragmentShader.replace('#include <opaque_fragment>', 'float kc = 1.0 - abs( dot( normalize( vNormal ), normalize( vViewPosition ) ) ); diffuseColor.a = 0.05 + 0.5 * kc * kc * kc;\n#include <opaque_fragment>'); };
    const t = this.t = new THREE.Mesh(new THREE.LatheGeometry([[0.0001, 0.001], [0.03, 0.001], [0.034, 0.003], [0.047, 0.008], [0.0555, 0.0138], [0.0562, 0.0152], [0.055, 0.0156], [0.046, 0.0107], [0.03, 0.0052], [0.0001, 0.0036]].map(p => new THREE.Vector2(...p)), 48), kars(new THREE.MeshStandardMaterial({ color: '#cfc9bd', roughness: 0.18 }))), h = new THREE.Mesh(new THREE.TorusGeometry(0.0535, 0.0011, 6, 48).rotateX(Math.PI / 2).translate(0, 0.0156, 0), kars(new THREE.MeshStandardMaterial({ color: '#7a1514', roughness: 0.3 })));
    const s = kars(new THREE.MeshStandardMaterial({ color: '#e9e6df', roughness: 0.75 })), q = new THREE.BoxGeometry(0.0145, 0.0105, 0.0145); this.sek = [[0.0385, -0.012, 0.3], [0.0375, 0.0085, -0.25]].map(([x, z, a]) => { const o = new THREE.Mesh(q, s); o.position.set(x, 0.0135, z); o.rotation.set(0, a, 0.24); return o; });
    for (const o of [t, h, ...this.sek]) { o.castShadow = o.receiveShadow = true; } this.bu = new Buhar({ en: 0.07, boy: 0.2, guc: 1.5 }); this.bu.ag.position.set(0, 0.086, 0); this.buTut = new THREE.Vector3(); G.add(t, h, ...this.sek, this.b, c, a); d.isle?.(G); (d.grup || d.sahne).add(G); G.parent.add(this.bu.ag);
  }
  koy(x, y, z, don = 0) { this.grup.position.set(x, y, z); this.grup.rotation.y = don; return this; }
  adim(dt) { this.grup.updateMatrixWorld(true); this.bu.koy(this.buTut.set(0, 0.088, 0).applyMatrix4(this.grup.matrixWorld), dt); this.bu.ag.visible = this.grup.visible; }
  boz() { this.b.boz(); this.bu.boz(); this.grup.removeFromParent(); for (const o of [this.t, this.grup.children[1], this.sek[0], this.a, this.c]) if (o) { o.geometry?.dispose(); o.material?.dispose(); } }
}
