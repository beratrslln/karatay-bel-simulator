// İnce buhar: çay bardağının, sıcak çorbanın, soğukta nefesin üstünde kıvrılan duman. Tek dörtgen, gölgelendiricide akar.
import * as THREE from 'three'; import { tepeD, evren } from '../atmosfer.js';
export class Buhar {
  /** en, boy: metre */
  constructor({ en = 0.09, boy = 0.24, guc = 1 } = {}) {
    const g = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, guc: { value: guc }, boyut: { value: new THREE.Vector2(en, boy) }, tepeD: { value: tepeD }, evren: { value: evren } },
      vertexShader: `uniform vec2 boyut; varying vec2 vU; varying float vI; uniform float tepeD[12]; uniform float evren[8]; void main() { vU = uv; vec3 o = modelMatrix[3].xyz, s = normalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0])); vec3 p = o + s * position.x * boyut.x * (0.55 + 0.9 * position.y) + vec3(0.0, position.y * boyut.y, 0.0);
        vec3 l = vec3(tepeD[8], tepeD[9], tepeD[10]) - p; vI = 0.05 + 0.5 * (1.0 - evren[3]) + tepeD[11] * evren[3] * 2.6 / (dot(l, l) + 1.6); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
      fragmentShader: `uniform float t, guc; varying vec2 vU; varying float vI;
        float h(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
        void main() { float y = vU.y, a = n(vec2(y * 2.2 - t * 0.55, 3.0)) - 0.5, b = n(vec2(y * 5.0 - t * 0.9, 9.0)) - 0.5, x = (vU.x - 0.5) * 2.0 + a * 1.1 * y + b * 0.35 * y; float g = exp(-pow((x + 0.18 * sin(y * 7.0 - t * 1.7)) / (0.14 + 0.30 * y), 2.0)) * 0.7 + exp(-pow((x - 0.28 * sin(y * 5.2 - t * 1.3 + 2.0)) / (0.10 + 0.34 * y), 2.0)) * 0.55;
          g *= 0.45 + 0.9 * n(vec2(vU.x * 3.0, y * 3.4 - t * 0.8)); g *= smoothstep(0.0, 0.10, y) * pow(1.0 - y, 1.5) * smoothstep(1.0, 0.7, abs(vU.x - 0.5) * 2.0); gl_FragColor = vec4(vec3(1.0, 0.95, 0.88) * vI * g * guc * 0.42, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` });
    this.ag = new THREE.Mesh(g, m); this.ag.frustumCulled = false; this.ag.renderOrder = 9; this.ag.name = 'buhar'; this.mal = m;
  }
  koy(v, dt) { this.ag.position.copy(v); this.mal.uniforms.t.value += dt; }
  boz() { this.ag.removeFromParent(); this.ag.geometry.dispose(); this.mal.dispose(); }
}
