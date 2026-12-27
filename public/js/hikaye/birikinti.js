// Su birikintisi: ıslak taş, düz ayna yansıması ve basınca yayılan halkalar. Filmde Yeşil Kubbe'yi, pazar yerinde mahalle ışıklarını yansıtır.
// Yansımaya yalnız verilen nesneler ve gök çizilir (katman 5): bütün şehir ikinci kez çizilmez.
import * as THREE from 'three'; import { evren } from '../atmosfer.js';

const B2 = new THREE.Vector2(), KATMAN = 5, D = value => ({ value }), V = new THREE.Vector3(), N = new THREE.Vector3(0, 1, 0), R = new THREE.Vector3(), H = new THREE.Vector3();
/** Nesneyi yansımaya katar */
export const yansiyanYap = (o, v = true) => o.traverse(q => { if (q.isMesh || q.isPoints || q.isLight || q.isLine) q.layers[v ? 'enable' : 'disable'](KATMAN); });

export class Birikinti {
  /** yer [x, z], kot: su yüzü (m), r: yarıçap (m), en: yansıma dokusunun eni (piksel), yayvan: uzunlamasına oranı, yon: uzun kenarın açısı */
  constructor({ yer, kot, r = 1.6, en = 960, yayvan = 1.5, yon = 0, tohum = 1 }) {
    this.kot = kot; this.kam = new THREE.PerspectiveCamera(); this.kam.layers.set(KATMAN); this.hedef = new THREE.WebGLRenderTarget(en, Math.round(en * 0.5625), { type: THREE.HalfFloatType, samples: 0 }); this.en = en; this.halka = Array.from({ length: 5 }, () => new THREE.Vector4(0, 0, -99, 0)); this.hi = 0; this.t = 0;
    const g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), m = this.mal = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { ayna: D(this.hedef.texture), aynaM: D(new THREE.Matrix4()), orta: D(new THREE.Vector4(yer[0], yer[1], r, yayvan)), yonu: D(new THREE.Vector2(Math.cos(yon), Math.sin(yon))), tohum: D(tohum * 17.31), zaman: D(0), halka: D(this.halka), evren: D(evren), ruzgar: D(0.35), renk: D(new THREE.Color('#0b0d10')) },
      vertexShader: 'varying vec3 vP; void main() { vec4 p = modelMatrix * vec4(position, 1.0); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
      fragmentShader: `varying vec3 vP; uniform sampler2D ayna; uniform mat4 aynaM; uniform vec4 orta; uniform vec2 yonu; uniform float tohum, zaman, ruzgar; uniform vec4 halka[5]; uniform float evren[8]; uniform vec3 renk;
        float ha(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float gu(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(ha(i), ha(i + vec2(1, 0)), f.x), mix(ha(i + vec2(0, 1)), ha(i + vec2(1, 1)), f.x), f.y); }
        void main() {
          vec2 q = vP.xz - orta.xy, k = vec2(dot(q, yonu), dot(q, vec2(-yonu.y, yonu.x))) / vec2(orta.w, 1.0); float u = length(k) / orta.z, n = gu(vP.xz * 1.7 + tohum) * 0.55 + gu(vP.xz * 4.3 + tohum) * 0.28 + gu(vP.xz * 11.0 + tohum) * 0.17;
          float su = 1.0 - u + (n - 0.5) * 1.05, sig = smoothstep(0.0, 0.07, su), nem = smoothstep(-0.42, 0.05, su) * (0.75 + 0.25 * n); if (nem < 0.004) discard;
          vec2 e = vec2(0.0); float kir = 0.0;                                                   // yüzeyin eğimi
          for (int i = 0; i < 5; i++) { float t = zaman - halka[i].z; if (t < 0.0 || t > 6.0 || halka[i].w <= 0.0) continue; vec2 d = vP.xz - halka[i].xy; float L = max(length(d), 0.001), on = 0.62 * t, a = halka[i].w * exp(-t * 0.85) / (1.0 + L * 1.4); float z = L - on, w = exp(-z * z * 26.0) + 0.55 * exp(-(z + 0.24) * (z + 0.24) * 34.0) + 0.3 * exp(-(z + 0.46) * (z + 0.46) * 40.0); e += d / L * cos(z * 34.0) * w * a * 0.34; kir += halka[i].w * exp(-t * 2.6) * exp(-L * L * 5.0); }
          float az = zaman * 0.9; e += ruzgar * 0.012 * vec2(gu(vP.xz * 9.0 + az) + 0.6 * gu(vP.xz * 23.0 - az * 1.3) - 0.8, gu(vP.xz * 9.0 + 31.0 - az) + 0.6 * gu(vP.xz * 23.0 + 11.0 + az) - 0.8); e += kir * 0.5 * (vec2(gu(vP.xz * 30.0 + zaman * 7.0), gu(vP.xz * 30.0 + 9.0 - zaman * 7.0)) - 0.5);
          e *= smoothstep(0.0, 0.25, su); vec3 b = normalize(cameraPosition - vP); float uz = length(cameraPosition - vP); vec4 s = aynaM * vec4(vP + vec3(e.x, 0.0, e.y) * min(uz, 6.0) * 0.9, 1.0); vec2 uv = s.xy / s.w; vec3 y = texture2D(ayna, clamp(uv, 0.002, 0.998)).rgb;
          float c = clamp(dot(b, normalize(vec3(-e.x * 2.0, 1.0, -e.y * 2.0))), 0.0, 1.0), F = 0.02 + 0.98 * pow(1.0 - c, 5.0); F = mix(F * 0.22 * (0.4 + n), F, sig);   // ıslak taş donuk yansıtır, su ayna gibi
          float koyu = mix(0.46 * nem, 0.72, sig); gl_FragColor = vec4(y * F + renk * sig * 0.4 * (1.0 - evren[3]), koyu + F * (1.0 - koyu));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` });
    const o = this.ag = new THREE.Mesh(g, m), b = r * Math.max(yayvan, 1) * 3.2; o.scale.set(b, 1, b); o.position.set(yer[0], kot, yer[1]); o.renderOrder = 4; o.name = 'birikinti'; o.frustumCulled = false; o.updateMatrixWorld(); this._damlaKur();
  }
  /** Basınca havaya kalkan damlalar: yer, hız ve an köşede durur, yörünge gölgelendiricide hesaplanır */
  _damlaKur() {
    const N = 90, g = new THREE.BufferGeometry(), a = new Float32Array(N * 4), h = Array.from({ length: N }, (_, i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); }); for (let i = 0; i < N; i++) { const y = h[i] * 6.2832, q = h[(i * 7 + 13) % N], w = h[(i * 11 + 5) % N]; a.set([Math.cos(y) * (0.35 + 1.25 * q), 0.55 + 1.5 * w * (1 - 0.45 * q), Math.sin(y) * (0.35 + 1.25 * q), 0.35 + 0.65 * h[(i * 5 + 2) % N]], i * 4); }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('v0', new THREE.BufferAttribute(a, 4)); this.vur = D(new THREE.Vector4(0, 0, -99, 0)); const m = this.damlaM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { vur: this.vur, zaman: this.mal.uniforms.zaman, kot: D(this.kot), boy: D(540), ayna: this.mal.uniforms.ayna, evren: D(evren) },
      vertexShader: 'attribute vec4 v0; uniform vec4 vur; uniform float zaman, kot, boy; varying float vA; varying vec2 vE; void main() { float t = zaman - vur.z; vec3 p = vec3(vur.x, kot + 0.02, vur.y) + v0.xyz * vur.w * t * (1.0 - 0.22 * t) + vec3(v0.x * 0.06, -4.9 * t * t, v0.z * 0.06); vA = (t < 0.0 || t > 0.9 || p.y < kot) ? 0.0 : smoothstep(0.9, 0.25, t); vec4 g = viewMatrix * vec4(p, 1.0); gl_Position = vA > 0.0 ? projectionMatrix * g : vec4(2.0, 2.0, 2.0, 1.0); vE = gl_Position.xy / gl_Position.w * 0.5 + 0.5; gl_PointSize = clamp(v0.w * 0.013 * projectionMatrix[1][1] * boy / -g.z, 1.0, 22.0); }',
      fragmentShader: 'uniform sampler2D ayna; varying float vA; varying vec2 vE; void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float r = dot(q, q); if (r > 1.0) discard; vec3 c = texture2D(ayna, clamp(vec2(vE.x + q.x * 0.10, 0.62 + q.y * 0.22), 0.0, 1.0)).rgb; float k = smoothstep(0.35, 1.0, r); c = c * (0.55 + 1.1 * k) + vec3(1.0, 0.82, 0.58) * pow(max(0.0, 1.0 - length(q - vec2(-0.35, -0.45)) * 2.2), 2.0) * 0.9; gl_FragColor = vec4(c, vA * (0.30 + 0.6 * k));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
    const o = this.damla = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 6; o.name = 'damla'; this.ag.add(o); }
  /** Basınca: (x, z), guc 0…1 */
  bas(x, z, guc = 1) { this.halka[this.hi++ % 5].set(x, z, this.t, guc); this.vur.value.set(x, z, this.t, guc); }
  zaman(t) { this.t = this.mal.uniforms.zaman.value = t; }
  /** Yansımayı çizer: ana çizimden önce, kamera yerleştikten sonra */
  yansit(cizer, sahne, kam) {
    this.damlaM.uniforms.boy.value = cizer.getDrawingBufferSize(B2).y; const k = this.kam; V.setFromMatrixPosition(kam.matrixWorld); if (V.y < this.kot + 0.01) return; H.set(0, 0, -1).applyQuaternion(kam.quaternion); k.position.set(V.x, 2 * this.kot - V.y, V.z); R.set(0, 1, 0).applyQuaternion(kam.quaternion); k.up.set(R.x, -R.y, R.z); H.y = -H.y; k.lookAt(H.add(k.position)); k.projectionMatrix.copy(kam.projectionMatrix); k.projectionMatrixInverse.copy(kam.projectionMatrixInverse); k.near = kam.near; k.far = kam.far; k._reversedDepth = kam._reversedDepth; k.updateMatrixWorld(true);
    const o = k.aspect = kam.aspect, y = Math.round(this.en / o); if (this.hedef.height !== y) this.hedef.setSize(this.en, y);
    this.mal.uniforms.aynaM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 1, 0, 0, 0, 0, 1).multiply(k.projectionMatrix).multiply(k.matrixWorldInverse); const e = cizer.getRenderTarget(), g = cizer.shadowMap.autoUpdate; cizer.shadowMap.autoUpdate = false; this.ag.visible = false; cizer.setRenderTarget(this.hedef); cizer.clear(); cizer.render(sahne, k); cizer.setRenderTarget(e); cizer.shadowMap.autoUpdate = g; this.ag.visible = true;
  }
  boz() { this.damla.geometry.dispose(); this.damlaM.dispose(); this.ag.removeFromParent(); this.ag.geometry.dispose(); this.mal.dispose(); this.hedef.dispose(); }
}
void N;
