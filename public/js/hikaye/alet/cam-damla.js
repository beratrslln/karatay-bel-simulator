// Ön camdaki yağmur: duran damlalar yavaş yavaş çoğalır, bazıları birleşip iz bırakarak akar. Kabinin içinden bakılan çekim için; cama yapışık tek dörtgendir.
//   const c = new CamDamla(d, { en, boy });  c.grup kamyonun camına oturtulur (yerel +Z içeriye bakar);  c.yog 0…1;  c.adim(dt);  c.boz()
import * as THREE from 'three'; import { evren } from '../../atmosfer.js'; import { islakU } from '../hava/islak.js';
export class CamDamla {
  constructor(d, { en = 2.2, boy = 0.8 } = {}) {
    const u = this.u = { t: { value: 0 }, yog: { value: 0 }, olcu: { value: new THREE.Vector2(en, boy) }, evren: { value: evren }, simsek: islakU.simsek, tepe: { value: 0 } };
    this.ag = this.grup = new THREE.Mesh(new THREE.PlaneGeometry(en, boy), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec2 vU; uniform float t, yog, simsek, tepe; uniform vec2 olcu; uniform float evren[8];
        float ha(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        // duran damla: yer, boy ve doğduğu an hücreden gelir. Dönen: xy merceğin eğimi, z örtü
        vec3 dam(vec2 p, float h, float pay) { vec2 i = floor(p / h), f = p / h - i; float a = ha(i), b = ha(i + 17.3), c = ha(i + 41.7); if (c > pay) return vec3(0.0); float r = 0.10 + 0.22 * b * b; vec2 q = (f - vec2(0.3 + 0.4 * a, 0.3 + 0.4 * b)) / (r * vec2(1.0, 1.12 + 0.2 * a)); q.x += 0.12 * sin(q.y * 3.0 + a * 9.0); float d = dot(q, q); return d > 1.0 ? vec3(0.0) : vec3(q, smoothstep(1.0, 0.72, d)); }
        // akan damla: sütununda duraklaya duraklaya iner, ardında ince iz kalır
        vec3 ak(vec2 p, float h, float pay) { float i = floor(p.x / h), a = ha(vec2(i, 3.1)), b = ha(vec2(i, 8.7)); if (b > pay) return vec3(0.0); float z = t * (0.05 + 0.10 * a) + a * 7.0, y = olcu.y * (1.15 - 1.4 * fract(z + 0.05 * sin(z * 21.0))), x = (p.x / h - i - 0.5 - 0.18 * sin(p.y * 31.0 + a * 40.0)) * h; vec2 q = vec2(x, p.y - y) / vec2(0.0036, 0.0052); float d = dot(q, q); if (d < 1.0) return vec3(q, smoothstep(1.0, 0.7, d)); float iz = step(y, p.y) * smoothstep(0.30, 0.0, p.y - y) * smoothstep(0.0022, 0.0008, abs(x)); return vec3(x / 0.0022, 0.0, iz * 0.35); }
        void main() { vec2 p = vU * olcu; vec3 a = dam(p, 0.021, yog * 0.75), b = dam(p + 0.37, 0.011, yog * 0.6), c = ak(p, 0.052, yog * 0.6); vec3 m = c.z > 0.4 ? c : a.z > b.z ? a : b; if (c.z > m.z) m = c; if (m.z < 0.01) discard;
          // damla dünyayı baş aşağı gösterir: altı göğü, üstü karanlık yolu taşır; yanında farın ve tepe lambasının parıltısı
          float gun = mix(0.10, 0.6, clamp(1.0 - evren[3], 0.0, 1.0)), al = smoothstep(0.7, -0.9, m.y); vec3 k = vec3(0.55, 0.66, 0.80) * gun * (0.12 + 1.0 * al * al) + vec3(0.85, 0.92, 1.0) * simsek * 0.5 * al; k += vec3(1.0, 0.55, 0.16) * tepe * 0.35 * smoothstep(0.45, 0.0, length(m.xy - vec2(-0.35, 0.42))); k += vec3(1.0, 0.95, 0.85) * 0.22 * smoothstep(0.30, 0.0, length(m.xy - vec2(0.38, 0.45)));
          float kenar = smoothstep(0.55, 1.0, length(m.xy)); gl_FragColor = vec4(k * (1.0 - 0.55 * kenar), m.z * (0.42 + 0.4 * kenar));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` })); this.ag.name = 'cam-damla'; this.ag.renderOrder = 21; this.ag.frustumCulled = false; this.ag.matrixAutoUpdate = false; (d.ekle ? d.ekle(this.ag) : d.grup.add(this.ag));
  }
  adim(dt) { this.u.t.value += dt; }
  boz() { this.ag.removeFromParent(); this.ag.geometry.dispose(); this.ag.material.dispose(); }
}
