// Işıktan Konya: bütün sokaklar gerçek yerinde ince ışık çizgisidir, üstlerinde araçların ışığı yürür. Finalde perdede görünür, sonra gerçek şehrin üstüne oturur;
// çizgiler noktalara, noktalar tek noktaya çekilir. Ana menünün arkasındaki ışıklı şehir de budur:  const I = await IsikSehir.hazirla(d); I.havada(sahne); I.dalga(9e3)
// Bir tek örneklenmiş çizim: her yol parçası bir kapsüldür (nokta da boyu sıfır kapsüldür). DOM bilmez.
import * as THREE from 'three'; import { paketAc } from '../../paket.js';
const { hypot, min, max, floor } = Math, D = v => ({ value: v }), SINIF = [0, 0, 1, 2, 3, 4, 1, 3, -1, -1, -1], sik = (v, a = 0, b = 1) => min(b, max(a, v));
/** Işığın kalbi: Mevlana Meydanı, çay izinin ortası */
export const KALP = [488, 146], YARICAP = 7200;
const YERLER = [[452, -437], [329, 569], [-452, -331], [606, -9], [297, -20], [492, 66], [416, -208], [520, 288], [815, 152], [385, 469], [543, -230], [776, 479], [653, 565], [798, -76], [224, 512], [201, 347]];

/** Yol paketinden parçalar. Dönüş: { a: [ax, az, bx, bz]…, o: [sınıf, yolun başından metre, boy, tohum]…, n }. sade: bundan kısa kırıklar birleşir (m) */
export function* parcala(Y, { orta = KALP, yaricap = YARICAP, sade = 16 } = {}) {
  const a = [], o = []; let n = 0; for (let i = 0; i < Y.sinif.length; i++) { const s = SINIF[Y.sinif[i]] ?? -1; if (s < 0 || s > 3) continue; let x = Y.ilk[i * 2], z = Y.ilk[i * 2 + 1], ax = 0, az = 0, u = 0, yv = false; const t = ((i * 2654435761) >>> 0) / 4294967296, S = sade * (s < 2 ? 1 : 1.5); for (let k = Y.bas[i], son = Y.bas[i + 1] - 1; k <= son; k++) { x += Y.fark[k * 2]; z += Y.fark[k * 2 + 1]; const X = x / 10 - orta[0], Z = z / 10 - orta[1]; if (!yv) { ax = X; az = Z; yv = true; continue; } const L = hypot(X - ax, Z - az); if (L < S && k < son) continue; if (L > 0.5 && min(hypot(ax, az), hypot(X, Z)) < yaricap) { a.push(ax, az, X, Z); o.push(s, u, L, t); n++; } u += L; ax = X; az = Z; } if (!(i & 127)) yield; } return { a, o, n };
}
/** Çizgilerin çekildiği noktalar: hikâyenin yerleri ve şehre dağılmış kavşaklar */
export function isikNoktalari(P, defter = [], { orta = KALP, n = 64 } = {}) { const l = [[0, 0]], koy = (x, z, u) => { if (l.length < n && l.every(q => hypot(q[0] - x, q[1] - z) > u)) l.push([x, z]); }; for (const q of defter) koy(q.x - orta[0], q.z - orta[1], 130); for (const [x, z] of YERLER) koy(x - orta[0], z - orta[1], 130); let k = 91; for (let i = 0; i < 4000 && l.length < n; i++) { k = k * 16807 % 2147483647; const j = k % P.n, x = P.a[j * 4], z = P.a[j * 4 + 1], u = hypot(x, z); if (u < 5400 && P.o[j * 4] < 3) koy(x, z, 260 + u * 0.13); } return l; }

const TEPE = /* glsl */`attribute vec4 iA, iO, iN; attribute vec2 iH; uniform float dalga, topla, tek, kalin, kat, uzakKis; uniform vec2 ekran; varying vec2 vP; varying float vL, vW, vS, vM; varying vec3 vR; flat varying vec3 vT;
  float ys(float a, float b, float v) { v = clamp((v - a) / (b - a), 0.0, 1.0); return v * v * (3.0 - 2.0 * v); }
  void main() {
    float s = iO.x, nk = step(8.5, s), e1 = ys(iO.w * 0.42, iO.w * 0.42 + 0.58, topla), e2 = ys(iN.w * 0.35, iN.w * 0.35 + 0.65, tek); vec2 m = (iA.xy + iA.zw) * 0.5; float r = length(m), dg = smoothstep(0.0, 520.0, dalga - r + 260.0 * (iO.w - 0.5)), uc = exp(-pow((dalga - r) / 240.0, 2.0)) * step(r, dalga + 200.0);
    vec2 A = mix(iA.xy, iN.xy, e1) * (1.0 - e2), B = mix(iA.zw, iN.xy, e1) * (1.0 - e2); vec4 p = projectionMatrix * viewMatrix * modelMatrix * vec4(A.x, iH.x + kat, A.y, 1.0), q = projectionMatrix * viewMatrix * modelMatrix * vec4(B.x, iH.y + kat, B.y, 1.0);
    if (p.w < 0.1 || q.w < 0.1 || (nk < 0.5 && dg <= 0.002)) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; } vec2 a = p.xy / p.w * ekran * 0.5, b = q.xy / q.w * ekran * 0.5, y = b - a; float L = length(y); y = L > 0.01 ? y / L : vec2(1.0, 0.0);
    float gen = nk > 0.5 ? kalin * (2.4 + 1.8 * iO.z) * (1.0 + 1.5 * e2) : kalin * (s < 0.5 ? 1.5 : s < 1.5 ? 1.2 : s < 2.5 ? 0.95 : 0.72); float w = gen * 2.6 + 1.5, u = uv.x < 0.5 ? -w : L + w, v = (uv.y - 0.5) * 2.0 * w; vec2 c = (u < 0.0 ? a : b) + y * (u < 0.0 ? u : u - L) + vec2(-y.y, y.x) * v; vec4 K = u < 0.0 ? p : q; gl_Position = vec4(c / (ekran * 0.5) * K.w, K.z, K.w);
    vP = vec2(u, v); vL = L; vW = gen; vS = iO.y; vM = iO.z / max(L, 0.01); vT = vec3(s, iO.w, nk);
    vec3 ana = vec3(1.0, 0.60, 0.26), ara = vec3(0.86, 0.60, 0.36), dar = vec3(0.52, 0.42, 0.32); vec3 R = s < 0.5 ? ana * 0.95 : s < 1.5 ? ana * 0.66 : s < 2.5 ? ara * 0.44 : dar * 0.30; R *= mix(1.0, 0.62, smoothstep(1800.0, 5600.0, r) * uzakKis); R += vec3(1.0, 0.75, 0.45) * uc * 0.55;
    if (nk > 0.5) { R = (iO.y > 0.5 ? vec3(0.30, 0.86, 0.78) : vec3(1.0, 0.68, 0.30)) * mix(0.55, 1.7, e1) * mix(1.0, 0.075, e2) * dg; } else R *= dg * (1.0 - 0.985 * e1) * (1.0 - e2); vR = R;
  }`;
const PIKSEL = /* glsl */`uniform float guc, zaman, akis; varying vec2 vP; varying float vL, vW, vS, vM; varying vec3 vR; flat varying vec3 vT;
  void main() {
    float d = length(vec2(vP.x < 0.0 ? vP.x : max(0.0, vP.x - vL), vP.y)), a = exp(-pow(d / (vW * 0.62), 2.0)) + 0.16 * exp(-pow(d / (vW * 1.55), 2.0)); vec3 r = vR * a;
    // araçlar: ana yollarda daha sık, gidiş ve geliş ayrı şeritte
    if (vT.z < 0.5 && vT.x < 2.5 && akis > 0.0) { float yon = vP.y > 0.0 ? 1.0 : -1.0, ara = vT.x < 0.5 ? 170.0 : vT.x < 1.5 ? 260.0 : 520.0, m = vS + clamp(vP.x, 0.0, vL) * vM, g = fract(m / ara - yon * zaman * (vT.x < 0.5 ? 26.0 : 17.0) / ara + vT.y * 7.0 + yon * 0.23), k = abs(g - 0.5) * ara / max(vM, 0.001); r += vec3(1.0, 0.90, 0.74) * exp(-pow(k / (vW * 0.95), 2.0)) * exp(-pow(d / (vW * 0.85), 2.0)) * akis * length(vR) * 2.6; }
    gl_FragColor = vec4(r * guc, 1.0); if (max(r.r, r.g) < 0.0015) discard;
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

export class IsikSehir {
  /** d: hikâye ya da yönetmen (al, zemin, cizer, isle) */
  static async hazirla(d, { defter = [], n = 64, yaricap = YARICAP, sade } = {}) { const Y = paketAc(await d.al('yol.bin')), i = parcala(Y, { yaricap, sade }); let t = performance.now(), k; while (!(k = i.next()).done) if (performance.now() - t > 6) { await new Promise(r => setTimeout(r)); t = performance.now(); } return new IsikSehir(d, k.value, isikNoktalari(k.value, defter, { n })); }
  constructor(d, P, nk) {
    this.d = d; this.P = P; this.nk = nk; const N = P.n + nk.length, A = new Float32Array(N * 4), O = new Float32Array(N * 4), C = new Float32Array(N * 4), H = new Float32Array(N * 2); A.set(P.a); O.set(P.o); const y0 = this.y0 = d.zemin(...KALP); let t = 77; const r = () => (t = t * 16807 % 2147483647) / 2147483647, tn = nk.map((q, i) => i ? 0.15 + 0.85 * hypot(...q) / 5400 : 0);
    for (let i = 0; i < P.n; i++) { const x = (P.a[i * 4] + P.a[i * 4 + 2]) / 2, z = (P.a[i * 4 + 1] + P.a[i * 4 + 3]) / 2; let e = 0, u = 1e12; for (let j = 0; j < nk.length; j++) { const q = (nk[j][0] - x) ** 2 + (nk[j][1] - z) ** 2; if (q < u) { u = q; e = j; } } C[i * 4] = nk[e][0]; C[i * 4 + 1] = nk[e][1]; C[i * 4 + 2] = e; C[i * 4 + 3] = tn[e]; H[i * 2] = d.zemin(P.a[i * 4] + KALP[0], P.a[i * 4 + 1] + KALP[1]) - y0; H[i * 2 + 1] = d.zemin(P.a[i * 4 + 2] + KALP[0], P.a[i * 4 + 3] + KALP[1]) - y0; }
    nk.forEach(([x, z], j) => { const i = P.n + j, y = d.zemin(x + KALP[0], z + KALP[1]) - y0; A.set([x, z, x, z], i * 4); O.set([9, j % 9 === 4 ? 1 : 0, j ? r() : 1, 0], i * 4); C.set([x, z, j, tn[j]], i * 4); H.set([y, y], i * 2); });
    const g = this.g = new THREE.InstancedBufferGeometry(), p = new THREE.PlaneGeometry(1, 1); g.index = p.index; g.setAttribute('position', p.attributes.position); g.setAttribute('uv', p.attributes.uv); for (const [ad, q, k] of [['iA', A, 4], ['iO', O, 4], ['iN', C, 4], ['iH', H, 2]]) g.setAttribute(ad, new THREE.InstancedBufferAttribute(q, k)); g.instanceCount = N;
    this.u = { dalga: D(1e5), topla: D(0), tek: D(0), kalin: D(1.5), kat: D(0), uzakKis: D(1), ekran: D(new THREE.Vector2(1280, 720)), guc: D(1), zaman: D(0), akis: D(1) }; const mal = (o = {}) => new THREE.ShaderMaterial({ vertexShader: TEPE, fragmentShader: PIKSEL, uniforms: this.u, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: true, ...o });
    const m = this.ag = new THREE.Mesh(g, this.mal = mal()); m.name = 'isik-sehir'; m.frustumCulled = false; m.renderOrder = 60; m.position.set(KALP[0], y0, KALP[1]); m.matrixAutoUpdate = true; this.adet = N;
    // gerçek şehri örten karanlık: çizgiler kalır, şehir söner
    this.kara = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { v: D(0) }, vertexShader: 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'uniform float v; void main() { gl_FragColor = vec4(0.0, 0.0, 0.0, v); }' })); this.kara.frustumCulled = false; this.kara.renderOrder = 59; this.kara.visible = false;
  }
  /** Şehrin üstüne koyar: sahnede gerçek sokakların üstünde durur */
  havada(ust = this.d.grup) { this.ust = new THREE.Group(); this.ust.name = 'isikli-sehir'; this.ust.add(this.kara, this.ag); ust.add(this.ust); this.d.isle?.(this.ust); this.ag.updateMatrixWorld(true); this.u.kat.value = 3; const V = this.u.ekran.value; this.ag.onBeforeRender = (c, s, k) => { c.getRenderTarget() ? V.set(c.getRenderTarget().width, c.getRenderTarget().height) : c.getDrawingBufferSize(V); void k; }; return this; }
  dalga(v) { this.u.dalga.value = v; return this; } karart(v) { this.kara.visible = v > 0.001; this.kara.material.uniforms.v.value = sik(v); return this; }
  /** Perde ve masa ekranı için: tepeden, kuzey yukarıda. en: karenin eni (m) */
  resim(w = 1280, h = 720, en = 5200) {
    this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, anisotropy: 4 }); this.rt.texture.userData.canli = true; /* sikistir.js canlı resme dokunmasın: masadaki ekran kararıyordu */ const k = this.kr = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 4000); this.kes(en, h / w); this.rs = new THREE.Scene(); this.zem = D(new THREE.Vector4(0, 0, en, h / w));
    const z = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { z: this.zem, dalga: this.u.dalga, sonuk: this.sonuk = D(0) }, vertexShader: 'varying vec2 vU; void main() { vU = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: `uniform vec4 z; uniform float dalga, sonuk; varying vec2 vU; float h1(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); } float n1(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
      void main() { vec2 m = z.xy + vU * vec2(0.5, -0.5 * z.w) * z.z; float acik = smoothstep(0.0, 500.0, dalga - length(m)); vec3 r = vec3(0.0052, 0.0058, 0.0078) * (0.85 + 0.3 * n1(vU * vec2(420.0, 240.0))); vec2 k = abs(fract(m / 155.0 + 0.5) - 0.5) * 155.0; float c = z.z / 1280.0; r += vec3(0.0085, 0.0100, 0.0125) * smoothstep(c * 1.1, 0.0, min(k.x, k.y)); float d = length(m), w = 7.0 + 5.0 * n1(normalize(m + 0.01) * 3.0 + 4.0); r += vec3(0.34, 0.17, 0.062) * acik * (0.55 * exp(-pow((d - 118.0) / w, 2.0)) + 0.22 * exp(-pow((d - 128.0) / 3.5, 2.0)) + 0.05 * smoothstep(118.0, 60.0, d)); gl_FragColor = vec4(r * (1.0 - sonuk), 1.0); }` })); z.frustumCulled = false; z.renderOrder = -1; this.zemMal = z.material; this.rs.add(z); const m = this.agR = new THREE.Mesh(this.g, this.mal); m.frustumCulled = false; m.renderOrder = 1; this.rs.add(m); void k; return this.rt.texture;
  }
  /** Resmin gördüğü yer: en (m) ve kayma */
  kes(en, oran = this.oran, x = 0, z = 0) { this.oran = oran; const k = this.kr; k.left = -en / 2; k.right = en / 2; k.top = en * oran / 2; k.bottom = -k.top; k.position.set(x, 2000, z); k.up.set(0, 0, -1); k.lookAt(x, 0, z); k.updateProjectionMatrix(); k.updateMatrixWorld(true); this.zem?.value.set(x, z, en, oran); return this; }
  resimCiz(c = this.d.cizer) { if (!this.rt || !c?.setRenderTarget) return; const o = c.getRenderTarget?.() || null, k = this.u.kalin.value, e = this.u.ekran.value.clone(), t = this.u.kat.value, ac = c.autoClear, sg = c.shadowMap?.autoUpdate; this.u.kalin.value = this.resimKalin ?? 1.35; this.u.ekran.value.set(this.rt.width, this.rt.height); this.u.kat.value = 0; c.autoClear = true; if (c.shadowMap) c.shadowMap.autoUpdate = false; c.setRenderTarget(this.rt); c.render(this.rs, this.kr); c.setRenderTarget(o); c.autoClear = ac; if (c.shadowMap) c.shadowMap.autoUpdate = sg; this.u.kalin.value = k; this.u.ekran.value.copy(e); this.u.kat.value = t; }
  adim(dt) { this.u.zaman.value += dt; return this; }
  birak() { this.ust?.removeFromParent(); this.g.dispose(); this.mal.dispose(); this.zemMal?.dispose(); this.kara.geometry.dispose(); this.kara.material.dispose(); this.rt?.dispose(); }
}
void floor;
