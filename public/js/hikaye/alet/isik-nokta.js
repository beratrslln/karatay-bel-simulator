// Karanlıkta görünen küçük ışıklar: ölçerin gözü, çarşının üstünden yedi nokta, telsizin göstergesi. Tek çizim, toplamalı parıltı.
//   const p = new IsikNokta(d, [{ x, y, z, renk, guc }], { olcek, enAz, enCok });  p.guc(i, v);  p.renk(i, '#…');  p.boz()
import * as THREE from 'three';
export class IsikNokta {
  /** one: parıltı bu kadar (m) öne çekilerek sınanır; yoksa ışığın kendi camı alt yarısını örter. olcek: bir metre uzaktaki parıltının çapı (px, 1080 satırda); enAz, enCok: çapın sınırı (px) */
  constructor(d, l, { olcek = 5200, enAz = 26, enCok = 120, cekirdek = 34, one = 0.04 } = {}) {
    const n = l.length, g = this.geo = new THREE.BufferGeometry(), O = this.o = [l[0].x, l[0].y, l[0].z], p = new Float32Array(n * 3), c = this.c = new Float32Array(n * 3), v = this.v = new Float32Array(n), K = new THREE.Color(); l.forEach((q, i) => { p.set([q.x - O[0], q.y - O[1], q.z - O[2]], i * 3); K.set(q.renk || '#7fe39a').toArray(c, i * 3); v[i] = q.guc ?? 1; });
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('renk', this.ac = new THREE.BufferAttribute(c, 3)); g.setAttribute('guc', this.av = new THREE.BufferAttribute(v, 1).setUsage(THREE.DynamicDrawUsage)); const u = this.u = { boy: { value: 1 }, B: { value: new THREE.Vector4(olcek, enAz, enCok, cekirdek) }, one: { value: one } };
    this.ag = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: u, vertexShader: 'uniform float boy, one; uniform vec4 B; attribute vec3 renk; attribute float guc; varying vec3 vR; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); float uz = length(p.xyz); gl_Position = projectionMatrix * vec4(p.xyz * (1.0 - min(one, uz * 0.3) / uz), 1.0); gl_PointSize = boy * clamp(B.x / max(-p.z, 0.02), B.y, B.z); vR = renk * guc; if (guc < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }',
      fragmentShader: 'uniform vec4 B; varying vec3 vR; void main() { float r = length(gl_PointCoord - 0.5) * 2.0, k = exp(-r * r * B.w), h = exp(-r * r * 5.0); gl_FragColor = vec4((vR * (k * 4.2 + h * 0.55) + vec3(k * k * 1.4) * max(vR.r, max(vR.g, vR.b))) * (1.0 - smoothstep(0.8, 1.0, r)), 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }' })); this.ag.position.set(...O); this.ag.frustumCulled = false; this.ag.renderOrder = 18; this.ag.name = 'isik-nokta'; this.d = d; (d.ekle ? d.ekle(this.ag) : d.grup.add(this.ag)); this.adim();
  }
  guc(i, v) { if (this.v[i] !== v) { this.v[i] = v; this.av.needsUpdate = true; } return this; }
  renk(i, r) { new THREE.Color(r).toArray(this.c, i * 3); this.ac.needsUpdate = true; return this; }
  /** Çizim boyu değişirse parıltı aynı kalır */
  adim() { this.u.boy.value = this.d.boy ? this.d.boy() / 1080 : 1; }
  boz() { this.ag.removeFromParent(); this.geo.dispose(); this.ag.material.dispose(); }
}
