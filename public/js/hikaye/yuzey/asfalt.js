// Çukurun, sıcak asfaltın ve bitmiş yamanın görüntüsü. Biçim ve ısı asfalt-alan.js'ten gelir; burada yalnız çizilir.
// Çukur gerçekten çukurdur: içi yoldan önce çizilir (renderOrder −50), sonra üstüne renksiz bir kapak derinlik yazar (−49) ve yolun orayı örtmesini engeller.
// Aynı yolla mazgalın kuyusu da açılır (Kuyu). 9. görev bitmiş yamayı yamaKur() ile yeniden kurar.
import { yolluZemin } from './yol-kot.js'; import * as THREE from 'three'; import { evren } from '../../atmosfer.js'; import { AsfaltAlan, DERIN } from './asfalt-alan.js';
export { AsfaltAlan, DERIN };
export const IC = -50, KAPAK = -49, D = value => ({ value });

export const GURULTU = /* glsl */`
  float y1(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  vec2 y2(vec2 p) { float n = y1(p); return vec2(n, y1(p + n + 7.1)); }
  float yg(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(y1(i), y1(i + vec2(1, 0)), f.x), mix(y1(i + vec2(0, 1)), y1(i + vec2(1, 1)), f.x), f.y); }
  // taş taş yüzey: x en yakın taşa, y ikinciye uzaklık, z taşın kimliği
  vec3 tas(vec2 p) { vec2 i = floor(p), f = fract(p); vec3 r = vec3(9.0, 9.0, 0.0); for (int b = -1; b <= 1; b++) for (int a = -1; a <= 1; a++) { vec2 g = vec2(a, b), o = y2(i + g); float d = length(g + o - f); if (d < r.x) r = vec3(d, r.x, o.x); else if (d < r.y) r.y = d; } return r; }`;
/** Yola oturan yerel düzlem: u eksen yönü (yon), v sağı. Yolun eğimi hesaba katılır */
export function duzlem(o, zemin, x, z, yon, kac = 1.2) {
  const s = Math.sin(yon), c = Math.cos(yon), y = zemin(x, z), eu = (zemin(x + s * kac, z - c * kac) - zemin(x - s * kac, z + c * kac)) / (2 * kac), ev = (zemin(x + c * kac, z + s * kac) - zemin(x - c * kac, z - s * kac)) / (2 * kac), U = new THREE.Vector3(s, eu, -c).normalize(), W = new THREE.Vector3(c, ev, s).normalize(), N = new THREE.Vector3().crossVectors(W, U).normalize(); W.crossVectors(U, N);
  o.matrixAutoUpdate = false; o.matrix.makeBasis(U, N, W).setPosition(x, y, z); o.matrixWorldNeedsUpdate = true; return o;
}
const YUK = /* glsl */`
  uniform sampler2D alanT; uniform float alanB;
  vec4 alan(vec2 p) { vec2 q = (p / alanB + 0.5) * 64.0 - 0.5, i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f); return texture2D(alanT, (i + f + 0.5) / 64.0); }
  float yuk(vec2 p) { vec2 k = smoothstep(vec2(alanB * 0.5), vec2(alanB * 0.5 - 0.05), abs(p)); return alan(p).r * k.x * k.y; }
  // yığının gölgesi: güneşe doğru yürü
  float golge(vec2 p, float h, vec3 g) { float L = length(g.xz); if (g.y < 0.05) return 1.0; vec2 d = g.xz / max(L, 0.01); float e = g.y / max(L, 0.01), s = 1.0; for (int i = 1; i <= 9; i++) { float u = float(i) * 0.034 * (1.0 + float(i) * 0.12); s = min(s, 1.0 - smoothstep(-0.004, 0.02, yuk(p + d * u) - h - e * u)); } return s; }`;

/** Çukur + asfalt: 64×64 köşe yükseklik dokusundan kalkar */
export class YamaYuzey {
  /** alan: AsfaltAlan, yer [x, z], yon: yolun yönü (rad), eski: çevresindeki eski yamalar ve çatlaklar çizilsin mi */
  constructor({ alan, yer, yon, zemin, eski = true }) {
    this.alan = alan; this.yon = yon; this.yer = yer; this.s = Math.sin(yon); this.c = Math.cos(yon); this.zemin = zemin; const g = this.grup = new THREE.Group(); g.name = 'yama'; duzlem(g, zemin, yer[0], yer[1], yon); this.y0 = g.matrix.elements[13];
    const n = alan.n; this.veri = new Uint16Array(n * n * 4); this.doku = new THREE.DataTexture(this.veri, n, n, THREE.RGBAFormat, THREE.HalfFloatType); this.doku.minFilter = this.doku.magFilter = THREE.LinearFilter; this.surum = -1; const U = this.U = { alanT: D(this.doku), alanB: D(alan.boy), isiE: D(0), yeniE: D(1), gunesY: D(new THREE.Vector3(0, 1, 0)) };
    const G = this._ag(n), M = this._malzeme(U), ic = this.ic = new THREE.Mesh(G, M); ic.renderOrder = IC; ic.frustumCulled = false; ic.receiveShadow = true; ic.name = 'yama-ic'; g.add(ic);
    const kap = this.kapak = new THREE.Mesh(G, new THREE.ShaderMaterial({ colorWrite: false, uniforms: U, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, vertexShader: 'varying vec2 vY; void main() { vY = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position.x, 0.004, position.z, 1.0); }', fragmentShader: `varying vec2 vY; ${YUK} void main() { vec4 a = alan(vY); if (a.r > 0.0035) discard; if (a.r > -0.0008 && a.a < 0.0012) discard; gl_FragColor = vec4(0.0); }` })); kap.renderOrder = KAPAK; kap.frustumCulled = false; kap.name = 'yama-kapak'; g.add(kap);
    if (eski) { const o = this.cevre = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 4.4, 1, 1).rotateX(-Math.PI / 2), this._cevreMalzeme(U)); o.position.y = 0.006; o.renderOrder = 1; o.receiveShadow = true; o.name = 'eski-yama'; g.add(o); }
    this.yaz(); g.updateMatrixWorld(true);
  }
  /** Dünya → yerel (u, v) */
  yerel(x, z) { const a = x - this.yer[0], b = z - this.yer[1]; return [a * this.s - b * this.c, a * this.c + b * this.s]; }
  /** Yerel → dünya [x, z] */
  dunya(u, v) { return [this.yer[0] + this.s * u + this.c * v, this.yer[1] - this.c * u + this.s * v]; }
  /** (x, z)'de asfaltın dünya yüksekliği */
  kot(x, z) { const [u, v] = this.yerel(x, z); return this.zemin(x, z) + (Math.abs(u) < this.alan.boy / 2 && Math.abs(v) < this.alan.boy / 2 ? this.alan.yuk(u, v) : 0); }
  _ag(n) { const b = this.alan.boy, d = b / n, P = new Float32Array(n * n * 3), I = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) P.set([(i + 0.5) * d - b / 2, 0, (j + 0.5) * d - b / 2], (j * n + i) * 3); for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; (i + j) & 1 ? I.push(a, a + n, a + 1, a + 1, a + n, a + n + 1) : I.push(a, a + n, a + n + 1, a, a + n + 1, a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); const N = new Float32Array(n * n * 3); for (let i = 1; i < N.length; i += 3) N[i] = 1; g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setIndex(I); return g; }
  /** Alan değiştiyse dokuyu yeniler (kare başına en çok bir kez) */
  yaz() { const a = this.alan; if (a.surum === this.surum) return; this.surum = a.surum; const h = THREE.DataUtils.toHalfFloat, q = this.veri; for (let c = 0, i = 0; c < a.H.length; c++) { const k = a.k[c]; q[i++] = h(a.H[c]); q[i++] = h(k > 1e-5 ? a.s[c] : -a.toz[c]); q[i++] = h(k > 1e-5 ? a.T[c] / 160 : 0); q[i++] = h(k); } this.doku.needsUpdate = true; }
  adim(dt) { this.yaz(); this.U.gunesY.value.set(evren[0], evren[1], evren[2]); const y = this.U.gunesY.value, e = this.grup.matrixWorld.elements, x = y.x, w = y.y, z = y.z; y.set(x * e[0] + w * e[1] + z * e[2], x * e[4] + w * e[5] + z * e[6], x * e[8] + w * e[9] + z * e[10]); void dt; }

  _malzeme(U) {
    const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, metalness: 0, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }); m.name = 'asfalt-sicak'; m.customProgramCacheKey = () => 'asfalt-sicak-2';
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec2 vY; ${YUK}`).replace('#include <begin_vertex>', 'vY = position.xz; vec4 a0 = texture2D(alanT, position.xz / alanB + 0.5); vec3 transformed = vec3(position.x, a0.r + 0.0015, position.z);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vY; uniform vec3 gunesY; uniform mat3 normalMatrix; ${GURULTU} ${YUK} float yamaR, yamaG; vec3 yamaN;`).replace('#include <map_fragment>', /* glsl */`
        vec4 A = alan(vY); float H = A.r, k = A.a, s = max(A.g, 0.0), toz = max(-A.g, 0.0), T = A.b * 160.0 / max(smoothstep(0.0, 0.002, k), 0.15); T = min(T, 160.0); float uz = length(vViewPosition), yak = 1.0 - smoothstep(6.0, 16.0, uz);
        vec3 t1 = tas(vY * 74.0), t2 = tas(vY * 31.0 + 3.7); float iri = yg(vY * 13.0), kn = yg(vY * 47.0);
        if (k < 0.0011 + 0.0022 * t1.z && H > -0.0015) discard;                                        // yolun üstünde: yalnız asfalt olan yer
        float e = 0.012; vec2 egim = vec2(yuk(vY + vec2(e, 0.0)) - yuk(vY - vec2(e, 0.0)), yuk(vY + vec2(0.0, e)) - yuk(vY - vec2(0.0, e))) / (2.0 * e); float gevsek = 1.0 - s, asf = smoothstep(0.0, 0.004, k - 0.002 * t2.z);
        // çukurun dibi: kırık kenarın kesiti, altında çakıl ve ıslak toprak
        float dr = clamp(-H / ${DERIN.toFixed(3)}, 0.0, 1.0); vec3 kesit = vec3(0.040, 0.038, 0.036) * (0.7 + 0.8 * t1.z), dip = mix(vec3(0.082, 0.062, 0.043), vec3(0.060, 0.045, 0.032), iri) * (0.75 + 0.5 * kn); dip = mix(dip, vec3(0.135, 0.128, 0.118) * (0.55 + 0.7 * t2.z), smoothstep(0.52, 0.30, t2.x) * step(0.42, t2.z)); vec3 cuk = mix(kesit, dip, smoothstep(0.30, 0.62, dr + (iri - 0.5) * 0.25)); cuk = mix(cuk, vec3(0.155, 0.128, 0.094) * (0.8 + 0.4 * kn), toz * 0.62); cuk *= mix(1.0, 0.55, smoothstep(0.25, 1.0, dr) * (1.0 - smoothstep(0.0, 1.0, toz)) * 0.6);
        // asfalt: sıcakken simsiyah ve yağlı, soğudukça grileşir; sıkışınca taşların başı düzleşir
        float sic = smoothstep(55.0, 140.0, T); vec3 ziftli = mix(vec3(0.0345, 0.0335, 0.0325), vec3(0.0125, 0.0118, 0.0115), sic), bas1 = vec3(0.062, 0.060, 0.057); vec3 as = ziftli * (0.65 + 0.75 * t1.z); as = mix(as, bas1 * (0.6 + 0.8 * t2.z), smoothstep(0.42, 0.16, t1.x) * step(0.55, t1.z) * mix(0.30, 0.75, s) * (1.0 - 0.55 * sic)); as *= mix(0.62 + 0.55 * smoothstep(0.55, 0.12, t2.x), 1.0, s * 0.85);
        vec3 renk = mix(cuk, as, asf); yamaN = vec3(-egim.x, 1.0, -egim.y); vec2 p1 = vec2(yg(vY * 74.0 + 5.0) - 0.5, yg(vY * 74.0 + 17.0) - 0.5), p2 = vec2(yg(vY * 31.0 + 8.0) - 0.5, yg(vY * 31.0 + 21.0) - 0.5), p3 = vec2(yg(vY * 15.0) - 0.5, yg(vY * 15.0 + 9.0) - 0.5); yamaN.xz += yak * mix(p1 * 0.9 + p2 * 0.8 + p3 * 0.35, p1 * mix(1.5, 0.42, s) + p2 * mix(2.1, 0.16, s) + p3 * mix(1.2, 0.03, s), asf); yamaN = normalize(yamaN);
        yamaR = mix(0.93, mix(0.88, mix(0.72, 0.46, sic), 0.35 + 0.65 * s), asf); yamaG = golge(vY, H, gunesY) * mix(1.0, 0.80, dr); diffuseColor.rgb = renk * mix(1.0, 0.72, dr * (1.0 - asf));`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = yamaR;').replace('#include <normal_fragment_maps>', 'normal = normalize(normalMatrix * yamaN);').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.directDiffuse *= yamaG; reflectedLight.directSpecular *= yamaG; reflectedLight.indirectDiffuse *= vec3(1.08, 0.97, 0.78); reflectedLight.indirectSpecular = mix(vec3(dot(reflectedLight.indirectSpecular, vec3(0.3, 0.5, 0.2))), reflectedLight.indirectSpecular, 0.35) * 0.8;');
    }; return m;
  }
  /** Çevresi: iki eski yama, timsah sırtı çatlak, kenara kaçmış çakıl. Üçüncü kez geliniyor */
  _cevreMalzeme(U) {
    const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.94, transparent: true, depthWrite: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }); m.name = 'eski-yama'; m.customProgramCacheKey = () => 'eski-yama-8';
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vY;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vY = position.xz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vY; uniform vec3 gunesY; uniform mat3 normalMatrix; ${GURULTU} ${YUK} vec3 cevN; float cevR, cevC;
        vec2 kut(vec2 p, vec2 o, vec2 b, float a) { p -= o; float c = cos(a), s = sin(a); p = vec2(p.x * c + p.y * s, -p.x * s + p.y * c); vec2 d = abs(p) - b; return vec2(max(d.x, d.y), p.x); }
        float kenarU(vec2 p) { float a = atan(p.y / 0.48, p.x / 0.66), r = length(p / vec2(0.66, 0.48)); return (r - 1.0 - 0.10 * sin(a * 3.0 + 0.7) - 0.06 * sin(a * 5.0 + 2.1)) * 0.54; }`).replace('#include <map_fragment>', /* glsl */`
        float uz = length(vViewPosition), yak = 1.0 - smoothstep(7.0, 22.0, uz), f = max(fwidth(vY.x), 0.002); vec3 t1 = tas(vY * 74.0); float n1 = yg(vY * 3.1), n2 = yg(vY * 11.0 + 4.0), n3 = yg(vY * 42.0), al = 0.0; vec3 r = vec3(0.0); cevN = vec3((n3 - 0.5) * 0.35, 1.0, (yg(vY * 42.0 + 9.0) - 0.5) * 0.35); cevR = 0.94;
        float kz = kenarU(vY), dal = (n2 - 0.5) * 0.05;
        vec2 A = kut(vY, vec2(-0.72, 0.16), vec2(1.22, 0.86), 0.07), B = kut(vY, vec2(0.66, -0.20), vec2(1.02, 0.74), -0.105); float a = A.x + dal, b = B.x + dal * 0.6;
        // birinci gelişin yaması: solmuş, iri taşlı. İkincinin ki daha koyu, köşesi oturmuş
        vec3 t0 = tas(vY * 128.0 + 1.3); float tn = mix(1.0, (0.86 + 0.22 * t0.z) * (0.74 + 0.30 * smoothstep(0.0, 0.34, t0.y - t0.x)) * (0.90 + 0.22 * n3) + 0.16 * step(0.86, t1.z) * smoothstep(0.46, 0.20, t1.x), 1.0 - smoothstep(0.004, 0.016, f)); float ia = smoothstep(0.012, -0.012, a), ib = smoothstep(0.01, -0.01, b); r = mix(r, vec3(0.108, 0.103, 0.096) * tn * (0.86 + 0.28 * n1), ia); al = max(al, ia * 0.93); r = mix(r, vec3(0.046, 0.0445, 0.043) * tn * (0.85 + 0.35 * n1), ib); al = max(al, ib * 0.95);
        float d1 = 1.0 - smoothstep(0.012, 0.030 + 0.02 * n2, abs(a)), d2 = 1.0 - smoothstep(0.014, 0.034 + 0.02 * n2, abs(b)); d1 *= step(0.0, b) * smoothstep(0.18, 0.4, n1 + 0.25); float dk = max(d1, d2); r = mix(r, vec3(0.017, 0.016, 0.0155), dk); al = max(al, dk * 0.96); cevR = mix(cevR, 0.90, dk); cevC = dk * 0.85;
        // timsah sırtı: çukura yaklaştıkça sıklaşan çatlak ağı
        vec3 v1 = tas(vY * vec2(6.4, 7.3) + n2 * 0.55 + 2.0), v2 = tas(vY * 15.0 + n2 * 0.9); float cy = 1.0 - smoothstep(0.02, 0.62 + 0.35 * n1, kz), c1 = (1.0 - smoothstep(0.0, 0.055 + f * 5.0, v1.y - v1.x)) * smoothstep(0.02, 0.32, cy), c2 = (1.0 - smoothstep(0.0, 0.07 + f * 12.0, v2.y - v2.x)) * smoothstep(0.50, 0.85, cy) * yak, ct = max(c1, c2 * 0.8) * max(ia, ib); r = mix(r, vec3(0.012, 0.0105, 0.009), ct); al = max(al, ct * 0.9); cevC = max(cevC, ct); cevN.xz += (v1.z - 0.5) * 0.16 * cy;
        // kenarda biriken toz ve ince çakıl
        float tz = (1.0 - smoothstep(0.0, 0.34, kz + (n1 - 0.5) * 0.3)) * smoothstep(-0.05, 0.02, kz) * (0.35 + 0.65 * n3); r = mix(r, vec3(0.152, 0.125, 0.093) * (0.75 + 0.5 * t1.z), tz * 0.55 * (1.0 - ct)); al = max(al, tz * 0.5);
        // çukurdaki yığının yola düşen gölgesi
        float gl = 1.0 - golge(vY, 0.0, gunesY); r = mix(r, vec3(0.012, 0.012, 0.014), gl * 0.62 * (1.0 - al * 0.35)); al = max(al, gl * 0.62); al *= smoothstep(3.2, 2.9, abs(vY.x)) * smoothstep(2.2, 2.0, abs(vY.y)); vec4 S = alan(vY); if (max(abs(vY.x), abs(vY.y)) < alanB * 0.5 && (S.r < -0.0008 || S.a > 0.0012)) discard; if (al < 0.01) discard; cevN = normalize(cevN); diffuseColor = vec4(r, al);`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = cevR;').replace('#include <normal_fragment_maps>', 'normal = normalize(normalMatrix * cevN);').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.indirectDiffuse *= vec3(1.08, 0.98, 0.82); float cevK = 1.0 - 0.92 * cevC; reflectedLight.indirectSpecular *= 0.7 * cevK; reflectedLight.directSpecular *= cevK;');
    }; return m;
  }
  boz() { this.grup.removeFromParent(); this.ic.geometry.dispose(); this.ic.material.dispose(); this.kapak.material.dispose(); this.cevre?.geometry.dispose(); this.cevre?.material.dispose(); this.doku.dispose(); }
}

/** Isınan asfaltın ve kamyonetteki yükün buharı: sıcak yerlerden kalkar, soğudukça seyrelir */
export class Tutme {
  constructor({ sayi = 18, en = 0.34, boy = 0.75 } = {}) {
    this.n = sayi; const g = new THREE.InstancedBufferGeometry(), p = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0); g.index = p.index; g.setAttribute('position', p.attributes.position); g.setAttribute('uv', p.attributes.uv); this.yerA = new THREE.InstancedBufferAttribute(new Float32Array(sayi * 4), 4); this.yerA.setUsage(THREE.DynamicDrawUsage); g.setAttribute('yerA', this.yerA); this.anA = new THREE.InstancedBufferAttribute(new Float32Array(sayi * 2).map((_, i) => i % 2 ? (i * 0.618) % 1 : -((i * 0.381) % 1) * 3), 2); g.setAttribute('anA', this.anA); g.instanceCount = sayi;
    this.U = { t: D(0), boyut: D(new THREE.Vector2(en, boy)), evren: D(evren) }; const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.U, vertexShader: `attribute vec4 yerA; attribute vec2 anA; uniform float t; uniform vec2 boyut; varying vec2 vU; varying vec3 vK; void main() { float a = (t - anA.x) / 3.2; vU = uv; vK = vec3(a, yerA.w * step(0.0, a) * step(a, 1.0), anA.y); vec3 s = normalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0])), p = yerA.xyz + s * position.x * boyut.x * (0.6 + 1.1 * a) + vec3(0.10 * a * a, position.y * boyut.y * (0.45 + 0.75 * a) + 0.32 * a, 0.04 * a); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
      fragmentShader: `varying vec2 vU; varying vec3 vK; uniform float t; uniform float evren[8]; ${GURULTU} void main() { float y = vU.y, x = (vU.x - 0.5) * 2.0 + (yg(vec2(y * 2.6 - t * 0.7, vK.z * 40.0)) - 0.5) * 1.1 * y; float g = exp(-x * x / (0.05 + 0.28 * y)) * smoothstep(0.0, 0.16, y) * pow(1.0 - y, 1.2); g *= 0.35 + 1.1 * yg(vec2(vU.x * 3.4 + vK.z * 9.0, y * 3.6 - t * 0.9)) * yg(vec2(vU.x * 8.0, y * 7.0 - t * 1.4 + vK.z * 5.0)) * 1.6; g *= smoothstep(0.0, 0.18, vK.x) * smoothstep(1.0, 0.45, vK.x) * smoothstep(1.0, 0.7, abs(vU.x - 0.5) * 2.0); float is = mix(0.035, 0.42, 1.0 - evren[3]); gl_FragColor = vec4(vec3(1.0, 0.985, 0.96) * is, clamp(g * vK.y, 0.0, 0.6));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }); const o = this.ag = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 8; o.name = 'tutme'; this.i = 0; this.s = 0;
  }
  /** kaynak(o) → true: o.x, o.y, o.z, o.g (0…1) doldurulur; yoksa o an kalkmaz */
  adim(dt, kaynak) { const u = this.U; u.t.value += dt; this.s -= dt; if (this.s > 0) return; this.s = 3.2 / this.n; const o = this._o ||= {}, i = this.i++ % this.n; this.yerA.array[i * 4 + 3] = 0; if (kaynak(o)) { this.yerA.array.set([o.x, o.y, o.z, o.g], i * 4); this.anA.array[i * 2] = u.t.value; this.anA.needsUpdate = true; } this.yerA.needsUpdate = true; }
  boz() { this.ag.removeFromParent(); this.ag.geometry.dispose(); this.ag.material.dispose(); }
}

/** Yolun içine açılan dört köşe kuyu (mazgal). ic(): kuyunun içine konan nesneleri yoldan önce çizdirir */
export class Kuyu {
  constructor({ yer, yon, zemin, en = 0.46, boy = 0.46, derin = 0.62 }) {
    const g = this.grup = new THREE.Group(); g.name = 'kuyu'; duzlem(g, zemin, yer[0], yer[1], yon, 0.2); this.derin = derin; const b = new THREE.BoxGeometry(en, derin, boy).translate(0, -derin / 2 + 0.002, 0), U = this.U = { su: D(-0.05), camur: D(1), islak: D(1) }; { const I = [...b.index.array], G = b.groups; b.setIndex(I.filter((_, i) => !(i >= G[2].start && i < G[2].start + G[2].count))); b.clearGroups(); }   // üstü açık
    const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, side: THREE.BackSide }); m.name = 'kuyu'; m.customProgramCacheKey = () => 'kuyu-1'; m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vY;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vY = position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vY; uniform float su, camur, islak; ${GURULTU}`).replace('#include <map_fragment>', `vec2 q = vec2(vY.x + vY.z, vY.y); float n = yg(q * 9.0), n2 = yg(q * 37.0), d = -vY.y; vec3 r = vec3(0.105, 0.098, 0.088) * (0.6 + 0.6 * n) * (0.8 + 0.4 * n2); r = mix(r, vec3(0.034, 0.030, 0.021), smoothstep(0.10, 0.26, d + (n - 0.5) * 0.14) * 0.8); r *= mix(1.0, 0.6, islak); r *= mix(1.0, 0.16, smoothstep(0.0, ${derin.toFixed(2)}, d)); diffuseColor.rgb = r;`); };
    const o = this.ic = new THREE.Mesh(b, m); o.renderOrder = IC; o.receiveShadow = true; g.add(o); const k = this.kapak = new THREE.Mesh(new THREE.PlaneGeometry(en, boy).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 })); k.position.y = 0.004; k.renderOrder = KAPAK; g.add(k); g.updateMatrixWorld(true);
  }
  /** Kuyunun içindeki nesne: yoldan önce çizilir */
  koy(o) { o.traverse(q => { q.renderOrder = IC + 0.5; }); this.grup.add(o); return o; }
  boz() { this.grup.removeFromParent(); this.ic.geometry.dispose(); this.ic.material.dispose(); this.kapak.geometry.dispose(); this.kapak.material.dispose(); }
}

/** Bitmiş yamayı kurar: 9. görev ve oyunun geri kalanı bunu çağırır. d: { zemin(x, z), isle?(nesne) }, veri: d.kayit.k.secim.yama. Dönüş: { grup, boz() } */
export function yamaKur(d, veri = null, { yer = YAMA.yer, yon = YAMA.yon } = {}) { const y = new YamaYuzey({ alan: new AsfaltAlan().oku(veri), yer, yon, zemin: yolluZemin(d.zemin) }); y.adim(0); d.isle?.(y.grup); y.grup.name = 'yama-bitmis'; return y; }
/** Yamanın yeri: Karatay'da, meydanın 590 m kuzeyinde bir mahalle sokağı */
export const YAMA = { yer: [452, -436.15], yon: Math.PI / 2 };
