// Işık noktaları: sokak lambası, pist ışığı, yapı lambası. Hepsi tek çizim çağrısında, uzaklığa göre küçülen parlak noktalardır.
import * as THREE from 'three';
import { evren, sisRenk, SIS_GLSL } from './atmosfer.js';
/** liste: Float32Array, nokta başına 8 sayı: x y z  r g b  boy(m)  gündüz parlaklığı(0-1) */
export function isikNoktalari(liste, { tazelenir = false } = {}) {
  const q = new THREE.BufferGeometry(), b = new THREE.InterleavedBuffer(liste, 8); if (tazelenir) b.setUsage(THREE.DynamicDrawUsage);
  q.setAttribute('position', new THREE.InterleavedBufferAttribute(b, 3, 0)); q.setAttribute('renk', new THREE.InterleavedBufferAttribute(b, 3, 3)); q.setAttribute('boy', new THREE.InterleavedBufferAttribute(b, 2, 6));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { evren: { value: evren }, sisRenk: { value: sisRenk }, olcek: { value: 700 }, enk: { value: 1.6 } },
    vertexShader: `attribute vec3 renk; attribute vec2 boy; uniform float evren[8]; uniform float olcek, enk; varying vec3 vR; ${''}
      void main() { vec4 m = modelViewMatrix * vec4(position, 1.0); float uz = max(-m.z, 0.1), g = mix(boy.y, 1.0, evren[3]); gl_Position = projectionMatrix * m; float s = boy.x * olcek / uz, k = max(s, enk);
        vR = renk * g * min(1.0, (s * s) / (k * k) * 2.2 + 0.10) * exp(-uz * evren[4] * 0.8) * (1.0 - smoothstep(9000.0, 15000.0, uz)); gl_PointSize = min(k, 90.0); if (g < 0.01 || vR.r + vR.g + vR.b < 0.012) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: 'varying vec3 vR; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; if (d > 1.0) discard; float a = 1.0 - d; gl_FragColor = vec4(vR * (a * a * 0.9 + smoothstep(0.35, 0.0, d) * 1.4), 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }' });
  const o = new THREE.Points(q, m); o.frustumCulled = false; o.renderOrder = 15; o.name = 'isiklar'; o.userData.tampon = b; return o;
}
const R = new THREE.Color();
export function isikEkle(d, x, y, z, renk, boy = 3, gun = 0, guc = 1) { R.set(renk); d.push(x, y, z, R.r * guc, R.g * guc, R.b * guc, boy, gun); }

/** Ana yollara 42 m arayla, iki yana sırayla sokak lambası */
export function sokakLambalari(cizgiler, yukseklik, d, yok = []) { const bos = (x, z) => yok.some(([a, b, c, e, r]) => { const X = c - a, Z = e - b, t = Math.max(0, Math.min(1, ((x - a) * X + (z - b) * Z) / (X * X + Z * Z || 1))); return Math.hypot(a + X * t - x, b + Z * t - z) < r; });
  for (const c of cizgiler) { if (c.s > 3 || c.uzak && !c.kol) continue; const n = c.n, ara = c.s <= 1 ? 40 : 46; let kal = ara * 0.5, yan = 1; const b = c.gen / 2 + 0.6;
    for (let i = 3; i < n.length; i += 3) { const ax = n[i - 3], az = n[i - 1], dx = n[i] - ax, dz = n[i + 2] - az, L = Math.hypot(dx, dz); if (L < 0.5) continue; while (kal < L) { const t = kal / L, x = ax + dx * t - dz / L * b * yan, z = az + dz * t + dx / L * b * yan; if (!bos(x, z)) isikEkle(d, x, yukseklik(x, z) + 8.5, z, c.s <= 1 ? '#ffd7a0' : '#ffc98a', 5.2, 0, c.s <= 1 ? 1.15 : 0.9); yan = -yan; kal += ara; } kal -= L; }
  }
}
