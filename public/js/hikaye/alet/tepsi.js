// Taburenin üstünde tepsi, tepside iki çay: Zehra Teyze'nin kapısının önü. Bardaklar çay masasınınkilerdir (alet/masa.js), ışıkları da: masanın tablası çizilmez, yerinde tepsi vardır.
//   const t = await Tepsi.yap(); grup.add(t.grup); for (const a of t.buhar) sahne.add(a); t.koy(x, y, z, yon); her karede t.adim(dt)
import * as THREE from 'three'; import { CayMasasi, TABLA } from './masa.js'; import { isikla } from './masa-isik.js'; import { tabureYap } from './santiye.js';
const YUZ = 0.4335, IKI = [['cemal', 0.052, 0.028, 0.86], ['mudur', -0.058, -0.030, 0.88]], { sin, cos, PI } = Math;
/** Bakır alaşımı eski tepsi: kenarı kıvrık, dibi çizik; ortasında dövme halkaları */
function tepsiAg() { const P = [[0, 0.0], [0.10, 0.0002], [0.150, 0.0004], [0.158, 0.0016], [0.166, 0.0085], [0.172, 0.0130], [0.176, 0.0136], [0.1765, 0.0124], [0.170, 0.0066], [0.161, -0.0006], [0.150, -0.0016], [0, -0.0016]].map(q => new THREE.Vector2(...q)); return new THREE.LatheGeometry(P, 72); }
export class Tepsi {
  static async yap() { return new Tepsi(await tabureYap()); }
  constructor(tabure) {
    const g = this.grup = new THREE.Group(), m = this.m = new CayMasasi(); g.name = 'tepsi'; this.tabure = tabure; g.add(tabure, m.grup); m.tabla.visible = false; m.grup.position.y = YUZ + 0.0022 - TABLA.y; for (const b of Object.values(m.b)) b.grup.visible = false; this.b = IKI.map(([ad, x, z, sv]) => { const b = m.b[ad]; b.grup.visible = true; b.grup.position.set(x, TABLA.y, z); b.seviyeKoy(sv); return b; });
    const mal = this.mal = new THREE.MeshStandardMaterial({ color: '#8f8a80', roughness: 0.36, metalness: 0.92, side: THREE.DoubleSide }); mal.customProgramCacheKey = () => 'tepsi-1'; mal.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTp;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vTp = position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTp; float tH(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }').replace('#include <roughnessmap_fragment>', `float r0 = length(vTp.xz), a0 = atan(vTp.z, vTp.x), cz = tH(vec2(floor(a0 * 90.0 + r0 * 700.0), floor(r0 * 260.0))); float roughnessFactor = roughness * (0.85 + 0.35 * cz) + 0.20 * smoothstep(0.12, 0.02, abs(r0 - 0.07));
      diffuseColor.rgb *= 0.86 + 0.18 * cz; diffuseColor.rgb *= 1.0 - 0.30 * smoothstep(0.0016, 0.0, abs(abs(r0 - 0.112) - 0.004)) - 0.25 * smoothstep(0.0012, 0.0, abs(r0 - 0.052)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.12, 0.08), 0.35 * smoothstep(0.146, 0.158, r0) * smoothstep(0.170, 0.160, r0));`); isikla(s, m.I); };
    const t = this.tepsi = new THREE.Mesh(tepsiAg(), mal); t.position.y = YUZ + 0.0020; t.castShadow = t.receiveShadow = true; g.add(t); this.buhar = m.buharKur().map(q => q.ag); g.traverse(o => { if (o.isMesh && o !== t) o.receiveShadow = true; });
  }
  koy(x, y, z, yon = 0) { this.grup.position.set(x, y, z); this.grup.rotation.y = yon; return this; }
  goster(v) { this.grup.visible = v; for (const q of this.m.buhar) q.ag.visible = v && this.b.includes(q.b); return this; }
  /** i. bardağın dibi (dünya) */
  bardak(i, o = new THREE.Vector3()) { this.grup.updateWorldMatrix(true, true); return this.b[i].grup.getWorldPosition(o); }
  adim(dt) { if (this.grup.visible) this.m.adim(dt, 0); }
  boz() { this.grup.removeFromParent(); for (const q of this.m.buhar) q.ag.removeFromParent(); this.m.boz(); this.tepsi.geometry.dispose(); this.mal.dispose(); this.tabure.geometry.dispose(); this.tabure.material.dispose(); }
}
void sin; void cos; void PI;
