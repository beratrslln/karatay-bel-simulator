// Duman, kanat ucu buharı ve patlama. Yaşlanma ekran kartında hesaplanır; işlemci yalnızca yeni parça ekler.
import * as THREE from 'three';
import { evren, sisRenk, SIS_GLSL, isik } from './atmosfer.js';
export class Duman {
  constructor(gurultu, kap = 2400) {
    this.kap = kap; this.i = 0; this.son = -99; const q = new THREE.InstancedBufferGeometry(), d = new THREE.PlaneGeometry(2, 2); q.index = d.index; q.setAttribute('position', d.attributes.position);
    this.a = new THREE.InstancedBufferAttribute(new Float32Array(kap * 4).fill(-1e4), 4); this.b = new THREE.InstancedBufferAttribute(new Float32Array(kap * 4), 4); this.c = new THREE.InstancedBufferAttribute(new Float32Array(kap * 4), 4); for (const x of [this.a, this.b, this.c]) x.setUsage(THREE.DynamicDrawUsage); q.setAttribute('yer', this.a); q.setAttribute('ren', this.b); q.setAttribute('oz', this.c); q.instanceCount = kap;
    this.u = { evren: { value: evren }, sisRenk: { value: sisRenk }, gur: { value: gurultu }, t: { value: 0 }, gunRenk: isik.renk, gok: isik.gok };
    this.ag = new THREE.Mesh(q, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.u,
      vertexShader: `attribute vec4 yer, ren, oz; uniform float t; varying vec2 vU; varying vec4 vR; varying vec3 vI; varying float vA;
        void main() { float y = t - yer.w, o = oz.y, k = y / o; if (k < 0.0 || k > 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; } vU = position.xy; vA = k; vec3 p = yer.xyz; p.y += oz.z * y; p.x += y * 1.6; float s = ren.w * (1.0 + oz.x * sqrt(y * 1.6)); vec4 m = viewMatrix * vec4(p, 1.0); float d = fract(yer.w * 37.7 + yer.x) * 6.28, c = cos(d), n = sin(d); m.xy += mat2(c, n, -n, c) * position.xy * s; vI = (vec4(m.xyz, 0.0) * viewMatrix).xyz; float uz = -m.z; vR = vec4(ren.rgb, (1.0 - k) * (1.0 - k * 0.4) * smoothstep(s * 0.5 + 1.0, s * 1.6 + 13.0, uz) * smoothstep(0.0, 0.06, y)); vA = oz.w > 0.5 ? k : -1.0; gl_Position = projectionMatrix * m; }`,
      fragmentShader: `varying vec2 vU; varying vec4 vR; varying vec3 vI; varying float vA; uniform float evren[8]; uniform float sisRenk[6]; uniform sampler2D gur; uniform vec3 gunRenk, gok; ${SIS_GLSL}
        void main() { float r = length(vU), n = texture2D(gur, vU * 0.23 + vR.r * 0.7 + fract(vI.x * 0.00001)).r; float a = smoothstep(1.0, 0.1, r + (0.6 - n) * 0.9) * vR.a; if (a < 0.012) discard; vec3 c = vR.rgb * (gunRenk * 0.62 * (0.75 + vU.y * 0.25) + gok * 0.75 + 0.03);
          if (vA >= 0.0) { float ates = 1.0 - smoothstep(0.0, 0.34, vA + (0.55 - n) * 0.3); c = mix(c, mix(vec3(2.6, 0.55, 0.08), vec3(5.0, 3.0, 1.2), ates), ates); }
          gl_FragColor = vec4(sisUygula(c, vI, cameraPosition.y), a * 0.82);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` })); this.ag.frustumCulled = false; this.ag.renderOrder = 22; this.ag.visible = false; this.renk = new THREE.Color();
  }
  ekle(p, renk, boy, omur, { yay = 0.9, yuk = 0.15, ates = 0 } = {}) { const i = this.i, t = this.u.t.value, r = this.renk.set(renk); this.i = (i + 1) % this.kap; this.a.setXYZW(i, p.x, p.y, p.z, t); this.b.setXYZW(i, r.r, r.g, r.b, boy); this.c.setXYZW(i, yay, omur, yuk, ates); this.kirli = true; this.son = Math.max(this.son, t + omur); }
  patlat(p) { const v = new THREE.Vector3(); for (let i = 0; i < 46; i++) { v.set((Math.random() - 0.5) * 26, Math.random() * 16, (Math.random() - 0.5) * 26).add(p); this.ekle(v, i % 3 ? '#3a3632' : '#6b625a', 5 + Math.random() * 8, 2.6 + Math.random() * 4.5, { yay: 1.1, yuk: 5 + Math.random() * 9, ates: 1 }); } }
  guncelle(t) { this.u.t.value = t; if (this.kirli) { this.a.needsUpdate = this.b.needsUpdate = this.c.needsUpdate = true; this.kirli = false; } this.ag.visible = t < this.son; }
  temizle() { this.a.array.fill(-1e4); this.a.needsUpdate = true; this.son = -99; }
}
/** Kanat ucundan uzayan ince buhar şeridi */
export class Serit {
  constructor(n = 70, en = 0.11) {
    this.n = n; this.en = en; this.p = new Float32Array(n * 2 * 4); this.y = new Float32Array(n * 2 * 4); const q = new THREE.BufferGeometry(), ix = []; for (let i = 0; i < n - 1; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } q.setIndex(ix); this.pa = new THREE.BufferAttribute(this.p, 4); this.ya = new THREE.BufferAttribute(this.y, 4); this.pa.setUsage(THREE.DynamicDrawUsage); this.ya.setUsage(THREE.DynamicDrawUsage); q.setAttribute('yer', this.pa); q.setAttribute('yon', this.ya); q.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3));
    this.ag = new THREE.Mesh(q, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { evren: { value: evren }, gunRenk: isik.renk, gok: isik.gok },
      vertexShader: 'attribute vec4 yer, yon; varying float vA; varying float vY; void main() { vec3 b = normalize(cross(yon.xyz, yer.xyz - cameraPosition) + 1e-6); float uz = distance(yer.xyz, cameraPosition), s = max(abs(yon.w), uz * 0.0008); vY = sign(yon.w); vA = yer.w * smoothstep(3.0, 12.0, uz); gl_Position = projectionMatrix * viewMatrix * vec4(yer.xyz + b * s * vY, 1.0); }',
      fragmentShader: 'varying float vA; varying float vY; uniform vec3 gunRenk, gok; void main() { float a = vA * (1.0 - vY * vY); if (a < 0.01) discard; gl_FragColor = vec4(gunRenk * 0.5 + gok * 0.8, a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }' })); this.ag.frustumCulled = false; this.ag.renderOrder = 23; this.g = 0; this.ag.visible = false;
  }
  guncelle(yer, hiz, guc, dt) {
    this.g += (guc - this.g) * Math.min(1, dt * 7); const p = this.p, y = this.y; this.ag.visible = this.g > 0.01 || this.dolu > 0; if (!this.ag.visible && guc <= 0) return; this.bi = (this.bi || 0) + dt; const kay = this.bi > 0.016; if (kay) { p.copyWithin(8, 0, p.length - 8); y.copyWithin(8, 0, y.length - 8); this.bi = 0; }
    const L = hiz.length() || 1; for (const k of [0, 1]) { p.set([yer.x, yer.y, yer.z, this.g], k * 4); y.set([hiz.x / L, hiz.y / L, hiz.z / L, k ? this.en : -this.en], k * 4); } let t = 0; if (kay) for (let i = 2; i < this.n * 2; i++) { p[i * 4 + 3] *= 0.945; y[i * 4 + 3] *= 1.02; t += p[i * 4 + 3]; } this.dolu = kay ? (t > 0.05 ? 1 : 0) : this.dolu; this.pa.needsUpdate = this.ya.needsUpdate = true;
  }
  temizle(v) { for (let i = 0; i < this.n * 2; i++) this.p.set([v.x, v.y, v.z, 0], i * 4); this.g = 0; this.dolu = 0; this.pa.needsUpdate = true; }
}
