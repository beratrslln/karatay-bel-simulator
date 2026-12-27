// Sıçrayan küçük şeyler: testerenin talaşı ve tramvayın yolu yararken kaldırdığı su. Yer ve ışık gölgelendiricide hesaplanır, işlemci yalnız doğuş yazar.
import * as THREE from 'three'; import { evren, sisRenk, farD, tepeD } from '../../atmosfer.js';
const D = value => ({ value }), DORT = () => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
const ISIK = `uniform float evren[8], farD[24], tepeD[12], sisRenk[3]; uniform vec3 yerel; uniform float yerelG;
  vec3 isigi(vec3 p, vec3 b, float ileri) { vec3 c = vec3(sisRenk[0], sisRenk[1], sisRenk[2]) * 1.1; if (evren[3] > 0.02) { vec3 e = vec3(0.0);
    for (int i = 0; i < 24; i += 8) if (farD[i + 3] > 0.0) { vec3 v = p - vec3(farD[i], farD[i + 1], farD[i + 2]), y = vec3(farD[i + 4], farD[i + 5], farD[i + 6]); float u2 = dot(v, v); v *= inversesqrt(max(u2, 0.01)); float k = max(dot(v, y), 0.0); k = pow(k, 14.0) + 0.08 * k; e += vec3(1.0, 0.94, 0.82) * k * (0.5 + ileri * pow(max(dot(v, b), 0.0), 5.0)) * 150.0 * farD[i + 3] / (u2 + 14.0); }
    if (tepeD[3] > 0.0) { vec3 v = p - vec3(tepeD[0], tepeD[1], tepeD[2]); float u2 = dot(v, v); e += vec3(1.0, 0.43, 0.06) * exp((abs(dot(normalize(v.xz), vec2(tepeD[4], tepeD[5]))) - 1.0) * 30.0) * 60.0 * tepeD[3] / (u2 + 8.0); }
    if (tepeD[11] > 0.0) { vec3 v = p - vec3(tepeD[8], tepeD[9], tepeD[10]); e += vec3(1.0, 0.8, 0.56) * 14.0 * tepeD[11] / (dot(v, v) + 3.0); } c += e * evren[3]; } vec3 v = p - yerel; return c + vec3(1.0, 0.82, 0.6) * yerelG / (dot(v, v) + 0.6); }`;

/** Talaş: testerenin ağzından çıkan ıslak kıymık. at(yer, yön, sayı) */
export class Talas {
  constructor({ zemin, sayi = 220 }) {
    const g = DORT(), a = this.a = new THREE.InstancedBufferAttribute(new Float32Array(sayi * 4).fill(-99), 4), b = this.b = new THREE.InstancedBufferAttribute(new Float32Array(sayi * 4), 4); a.setUsage(THREE.DynamicDrawUsage); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute('yer', a); g.setAttribute('hiz', b); g.instanceCount = sayi; this.n = sayi; this.i = 0; this.zemin = zemin; this.t = 0;
    this.u = { evren: D(evren), farD: D(farD), tepeD: D(tepeD), sisRenk: D(sisRenk), yerel: D(new THREE.Vector3()), yerelG: D(0), zaman: D(0), yel: D(new THREE.Vector2()), taban: D(0) };
    const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: this.u, vertexShader: `attribute vec4 yer, hiz; uniform float zaman, taban; uniform vec2 yel; varying vec3 vR; ${ISIK}
      void main() { float t = zaman - yer.w; vec3 p = yer.xyz + hiz.xyz * t + vec3(yel.x * t * t * 0.7, -4.9 * t * t, yel.y * t * t * 0.7); float yerde = step(p.y, taban + 0.012); p.y = max(p.y, taban + 0.012); float a = hiz.w * 40.0 + t * (14.0 + hiz.w * 9.0) * (1.0 - yerde), c = cos(a), s = sin(a), k = 0.0035 + 0.006 * hiz.w; vec3 q = vec3(position.x * k * c, position.x * k * s, position.y * k * 0.42); if (yerde > 0.5) q = vec3(position.x * k, 0.002, position.y * k * 0.42); vec3 w = p + q, e = cameraPosition - w; vR = vec3(0.52, 0.36, 0.19) * (0.7 + 0.5 * hiz.w) * isigi(w, normalize(e), 0.6) * 0.8; gl_Position = t < 0.0 || t > 5.0 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(w, 1.0); }`, fragmentShader: 'varying vec3 vR; void main() { gl_FragColor = vec4(vR, 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
    this.ag = new THREE.Mesh(g, m); this.ag.frustumCulled = false; this.ag.name = 'talas';
  }
  at(p, y, n = 3, r = Math.random) { for (let k = 0; k < n; k++) { const i = this.i = (this.i + 1) % this.n; this.a.setXYZW(i, p.x + (r() - 0.5) * 0.03, p.y + (r() - 0.5) * 0.03, p.z + (r() - 0.5) * 0.03, this.t - r() * 0.03); const v = 1.6 + r() * 2.6; this.b.setXYZW(i, y.x * v + (r() - 0.5) * 1.1, y.y * v + r() * 1.3, y.z * v + (r() - 0.5) * 1.1, r()); } this.a.needsUpdate = this.b.needsUpdate = true; this.u.taban.value = this.zemin(p.x, p.z); }
  adim(dt, yel) { this.t += dt; this.u.zaman.value = this.t; if (yel) this.u.yel.value.set(yel.x * 0.3, yel.z * 0.3); }
  boz() { this.ag.removeFromParent(); this.ag.geometry.dispose(); this.ag.material.dispose(); }
}

/** Tekerin yardığı su: rayın iki yanına yelpaze gibi açılan perde. calis(true) iken burnun yerinden doğar */
export class SuPerdesi {
  constructor({ sayi = 1400 }) {
    const g = DORT(), y = this.a = new THREE.InstancedBufferAttribute(new Float32Array(sayi * 4).fill(-99), 4), h = this.b = new THREE.InstancedBufferAttribute(new Float32Array(sayi * 4), 4); y.setUsage(THREE.DynamicDrawUsage); h.setUsage(THREE.DynamicDrawUsage); g.setAttribute('yer', y); g.setAttribute('hiz', h); g.instanceCount = sayi; this.n = sayi; this.i = 0; this.t = 0; this.kal = 0;
    this.u = { evren: D(evren), farD: D(farD), tepeD: D(tepeD), sisRenk: D(sisRenk), yerel: D(new THREE.Vector3()), yerelG: D(0), zaman: D(0), pay: D(1) };
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: this.u, vertexShader: `attribute vec4 yer, hiz; uniform float zaman, pay; varying vec4 vR; varying vec2 vU; varying float vS; ${ISIK}
      void main() { float t = zaman - yer.w, sis = step(0.82, hiz.w); vec3 v = hiz.xyz * exp(-t * (0.5 + 2.2 * sis)), p = yer.xyz + hiz.xyz * (1.0 - exp(-t * (0.5 + 2.2 * sis))) / (0.5 + 2.2 * sis) + vec3(0.0, -4.4 * t * t * (1.0 - 0.72 * sis), 0.0); v.y -= 8.8 * t * (1.0 - 0.72 * sis); vec3 e = cameraPosition - p; float uz = length(e); e /= uz; vec3 yo = normalize(v + 1e-4), sg = normalize(cross(yo, e)), up = mix(yo, normalize(cross(e, sg)), sis); float en = mix(0.0035 + 0.0055 * fract(hiz.w * 17.0), 0.16 + 0.5 * t, sis), boy = mix(en + 0.013 * length(v), en, sis);
        vec3 w = p + sg * position.x * en + up * position.y * boy; float om = mix(1.0, 0.62, sis), a = smoothstep(0.0, 0.04, t) * smoothstep(om, om * 0.45, t); vec3 is = isigi(p, e, mix(2.4, 3.6, sis)); is /= 1.0 + (1.6 - 1.3 * pay) * sis * max(is.r, max(is.g, is.b)); /* sis farın önünde bembeyaz topa dönmez */ vR = vec4(is * mix(2.1, 1.15, sis) * pay, a * mix(0.95, 0.26, sis) * pay); vU = position.xy; vS = sis; gl_Position = t < 0.0 || t > om || p.y < yer.y - 0.25 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
      fragmentShader: 'varying vec4 vR; varying vec2 vU; varying float vS; void main() { float k = max(0.0, 1.0 - dot(vU, vU)); k = mix(smoothstep(0.0, 0.5, k), k * k, vS) * vR.a; if (k < 0.004) discard; gl_FragColor = vec4(vR.rgb * k * mix(2.2, 1.2, vS), k * 0.7);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
    this.ag = new THREE.Mesh(g, m); this.ag.frustumCulled = false; this.ag.renderOrder = 19; this.ag.name = 'su-perdesi';
  }
  /** (x, y, z): tekerin bastığı yer; (sx, sz): yana dönük birim yön; hiz: m/sn */
  dog(x, y, z, sx, sz, hiz, dt, r = Math.random) { this.kal += dt * 640 * Math.min(1, hiz / 6); while (this.kal >= 1) { this.kal--; const i = this.i = (this.i + 1) % this.n, u = r() * dt, s = r() < 0.72 ? 1 : -1, k = Math.pow(r(), 0.6), y0 = 0.9 + 2.7 * r() * k; this.a.setXYZW(i, x + sz * s * 0 + (r() - 0.5) * 0.12 + sx * s * 0.78, y, z + (r() - 0.5) * 0.12 + sz * s * 0.78, this.t - u); this.b.setXYZW(i, sx * s * (1.4 + 3.4 * k) + sz * hiz * 0.28 * r(), y0, sz * s * (1.4 + 3.4 * k) - sx * hiz * 0.28 * r(), r()); } this.a.needsUpdate = this.b.needsUpdate = true; }
  adim(dt) { this.t += dt; this.u.zaman.value = this.t; }
  boz() { this.ag.removeFromParent(); this.ag.geometry.dispose(); this.ag.material.dispose(); }
}
