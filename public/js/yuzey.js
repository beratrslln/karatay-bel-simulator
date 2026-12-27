// Yerin yakından görünen dokusu: çimen, bozkır toprağı, sıkışmış zemin ve asfalt. Uydu görüntüsü 10 m ayrıntılıdır; aradaki boşluğu bu doldurur.
import * as THREE from 'three';

const N = 1024; let doku = null;
/** Doku dizisi hemen döner, içi işçi bitince dolar. Katman: 0 çimen, 1 bozkır, 2 sıkışmış zemin / beton, 3 asfalt */
export function yuzeyDoku() {
  if (doku) return doku; doku = new THREE.DataArrayTexture(new Uint8Array(N * N * 16).fill(127), N, N, 4); doku.wrapS = doku.wrapT = THREE.RepeatWrapping; doku.minFilter = THREE.LinearMipmapLinearFilter; doku.magFilter = THREE.LinearFilter; doku.generateMipmaps = true; doku.anisotropy = 8; doku.needsUpdate = true;
  const w = new Worker(new URL('./yuzey-isci.js', import.meta.url), { type: 'module' }); w.onmessage = e => { doku.image.data = e.data; doku.needsUpdate = true; w.terminate(); }; return doku;
}
/** GLSL: yüzey(katman, yer) -> açıklık, eğim x, eğim z, renk kayması; üç ölçekte örneklenir, uzakta kendiliğinden söner */
export const YUZEY_GLSL = /* glsl */`
  precision highp sampler2DArray; uniform sampler2DArray yuzeyD;
  vec4 yuzeyOku(float k, vec2 p, float uz) {
    vec4 a = texture(yuzeyD, vec3(p / 23.0, k)), b = texture(yuzeyD, vec3(vec2(p.x * 0.8 - p.y * 0.6, p.x * 0.6 + p.y * 0.8) / 131.0, k)), c = texture(yuzeyD, vec3(vec2(p.x * 0.28 + p.y * 0.96, p.y * 0.28 - p.x * 0.96) / 5.3, k)); float yak = 1.0 - smoothstep(60.0, 260.0, uz);
    return vec4(0.5 + (a.r - 0.5) * 0.9 + (b.r - 0.5) * 0.9 + (c.r - 0.5) * 0.7 * yak, (a.gb - 0.5) * 2.0 + (c.gb - 0.5) * 1.6 * yak, mix(a.a, b.a, 0.6));
  }`;
/** GLSL: çizgi, derz, karo döşeme ve yumuşak gürültü; yol, kaldırım ve avlu ortak kullanır */
export const DOSEME_GLSL = /* glsl */`
  float cz(float d, float k, float f) { return 1.0 - smoothstep(k, k + f, abs(d)); }
  float yh(vec2 p) { return fract(sin(dot(p, vec2(12.98, 78.23))) * 43758.5); }
  float yn(vec2 p) { vec2 i = floor(p), q = fract(p); q *= q * (3.0 - 2.0 * q); return mix(mix(yh(i), yh(i + vec2(1.0, 0.0)), q.x), mix(yh(i + vec2(0.0, 1.0)), yh(i + 1.0), q.x), q.y); }
  // tekrarlanan ince çizgi (derz): p yer, a aralık, k yarı kalınlık, f piksel boyu; pikselden küçükse ortalamasına iner
  float derz(float p, float a, float k, float f) { float d = abs(fract(p / a + 0.5) - 0.5) * a; return mix(1.0 - smoothstep(k, k + f, d), 2.0 * k / a, smoothstep(0.3, 0.9, f / a)); }
  // karo döşeme: açıklık çarpanı
  float karo(vec2 q, float a, float f) { vec2 i = floor(q / a + 0.5); return (1.0 - 0.38 * max(derz(q.x + a * 0.5, a, 0.012, f), derz(q.y + a * 0.5, a, 0.012, f))) * (0.92 + 0.16 * mix(yh(i), 0.5, smoothstep(0.3, 1.0, f / a))); }
`;
