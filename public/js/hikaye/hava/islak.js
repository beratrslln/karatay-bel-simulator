// Islak zemin: yağan ya da az önce yıkanmış yol ve kaldırım. Oyunun kendi yol ve zemin malzemesine sonradan eklenir, ikinci bir yüzey çizilmez.
//   koyulaşan taş, çukurda biriken su, düşen damlanın halkası, suda uzayan lamba ve far ışığı, sokağın düzleminde gerçek ayna görüntüsü
// Aynada yalnız seçilen nesneler vardır (katman 5): gök, lambalar, yakın binalar, tramvay, iş araçları, kişi. Bütün şehir ikinci kez çizilmez.
// Oyunun döngüsüne dokunmaz: ayna, sahnenin kendi `onBeforeRender` kancasından, ana kamera kesinleştikten sonra çizilir.
import * as THREE from 'three'; import { goz } from '../../eleme.js'; import { HAR } from '../../hareket.js'; import { gurultu } from './hava-ac.js';

const D = value => ({ value }), KATMAN = 5, LAMBA = 10;
/** Paylaşılan sayılar: 0 ıslaklık, 1 birikinti çokluğu, 2 yağmur (halka), 3 zaman, 4 ayna gücü, 5-6 ayna yeri x z, 7 ayna yarıçapı */
export const islakD = new Float32Array(8);
const U = { islakD: D(islakD), lambaD: D(Array.from({ length: LAMBA }, () => new THREE.Vector4(0, 0, 0, 0))), lambaR: D(Array.from({ length: LAMBA }, () => new THREE.Vector3())), tAyna: D(null), aynaM: D(new THREE.Matrix4()), simsek: D(0), gurD: D(null) };
export const islakU = U;

const TANIM = /* glsl */`
  uniform float islakD[8]; uniform vec4 lambaD[${LAMBA}]; uniform vec3 lambaR[${LAMBA}]; uniform sampler2D tAyna; uniform mat4 aynaM; uniform sampler2D gurD; uniform float simsek; float iSu = 0.0, iNem = 0.0, iTop = 0.0;
  float iHa(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  // Damla halkaları: her gözde sırayla bir damla, her düşüşte başka yere
  vec2 iHalka(vec2 p, float t) { vec2 e = vec2(0.0); for (int k = 0; k < 3; k++) { float o = k == 0 ? 2.3 : k == 1 ? 3.7 : 6.1; vec2 q = p * o + float(k) * 17.31, h = floor(q), f = fract(q) - 0.5; float r = iHa(h + float(k) * 3.7), z = t * (1.25 + 0.5 * r) + r * 9.0, n = floor(z), y = fract(z); vec2 d = f - (vec2(iHa(h + n * 1.37 + 0.3), iHa(h + n * 2.11 + 5.0)) - 0.5) * 0.3; float L = length(d), a = L - y * 0.36; e += d / max(L, 1e-3) * cos(a * 62.0) * exp(-a * a * 420.0) * (1.0 - y) * (1.0 - y); } return e; }
  // Ne kadar ıslak, ne kadar su dolu: duvarda ve dik yerde su durmaz
  void iOlc(vec3 wp, vec3 nw) { float uz = distance(cameraPosition, wp), ra = 0.0425 + 0.13 * smoothstep(9.0, 55.0, uz), n = texture(gurD, wp.xz * 0.0097, -1.0).g * 0.52 + texture(gurD, wp.xz * 0.0291 + 0.219, -1.0).g * 0.28 + mix(texture(gurD, wp.xz * 0.0969 + 0.094).r * 0.2, 0.1, smoothstep(14.0, 45.0, uz)), duz = smoothstep(0.86, 0.985, nw.y); iNem = islakD[0] * smoothstep(-0.1, 0.4, nw.y); iSu = islakD[0] * duz * smoothstep(0.0425 - ra, 0.0425 + ra, n - 0.74 + 0.42 * islakD[1]); }
  // Parlamanın dağılımı; yansıtma payı ve bakış açısının payı bütün ışıklarda aynıdır (yarı yön yüzey normaline yakınken), bir kez hesaplanır
  float iVur(vec3 b, vec3 n, vec3 l, float a2) { float nh = dot(n, normalize(b + l)), q = nh * nh * (a2 - 1.0) + 1.0; return a2 / (3.1416 * q * q) * step(0.0, l.y); }
  vec3 iYap(vec3 renk, vec3 wp, vec3 nw) {
    vec3 b = cameraPosition - wp; float uz = length(b); b /= uz; float yakin = 1.0 - smoothstep(8.0, 22.0, uz); vec2 e = vec2(0.0); if (islakD[2] > 0.0 && yakin > 0.0) e = iHalka(wp.xz, islakD[3]) * islakD[2] * yakin * mix(0.10, 0.34, iSu);
    if (islakD[2] > 0.0 && iSu > 0.01) { float t = islakD[3]; e += islakD[2] * 0.013 * iSu * (texture(gurD, wp.xz * 0.22 + fract(t * vec2(0.05, -0.044))).ba + texture(gurD, wp.zx * 0.31 + fract(t * vec2(-0.066, 0.058))).ba - 1.0); }
    vec3 n = normalize(mix(nw, vec3(0.0, 1.0, 0.0), 0.35 + 0.65 * iSu) + vec3(e.x, 0.0, e.y)); float nv = clamp(dot(b, n), 0.0, 1.0), F = 0.02 + 0.98 * pow(1.0 - nv, 5.0), a = mix(0.13, 0.03, iSu) + 0.03 * islakD[2]; vec3 y = reflect(-b, n); y.y = abs(y.y);
    vec3 ufuk = vec3(sisRenk[0], sisRenk[1], sisRenk[2]), g = ufuk * mix(0.55, 0.85, smoothstep(0.0, 0.5, y.y)), kapali = mix(ufuk, vec3(sisRenk[3], sisRenk[4], sisRenk[5]), pow(max(dot(y, vec3(evren[0], evren[1], evren[2])), 0.0), 6.0) * 0.6 * evren[7]) * mix(0.95, 0.5, smoothstep(0.0, 0.7, y.y));   // kapali: bulutla örtülü gök, sisin rengindedir
    if (islakD[4] > 0.0) { vec4 s = aynaM * vec4(wp + vec3(e.x, 0.0, e.y) * min(uz, 9.0) * 1.1, 1.0); vec2 q = s.xy / s.w; float ku = smoothstep(0.0, 0.03, q.x) * smoothstep(1.0, 0.97, q.x) * smoothstep(0.0, 0.03, q.y) * smoothstep(1.0, 0.97, q.y) * step(0.0, s.w) * islakD[4] * (1.0 - smoothstep(islakD[7] * 0.7, islakD[7], distance(wp.xz, islakD_yer())));
      float lod = max(0.0, mix(4.2, 0.0, iSu) + log2(float(textureSize(tAyna, 0).x) / 960.0)), boy = mix(0.045, 0.006, iSu); vec4 c = vec4(0.0); for (int i = -1; i <= 1; i++) c += textureLod(tAyna, clamp(q + vec2(0.0, float(i) * boy * 1.6), 0.002, 0.998), lod) * (i == 0 ? 0.4 : 0.3); float pr = dot(c.rgb, vec3(0.3, 0.55, 0.15)); c.rgb = mix(c.rgb, vec3(pr), 0.75 * pr / (pr + 0.35));   // soğuk beyaz vitrin gözde beyazdır; soluk yansıması maviye, mora kaçmasın
      g = mix(g, c.rgb + kapali * (1.0 - min(c.a, 1.0)), ku); }
    float kal = 1.0 - 0.85 * iTop * (1.0 - iSu), ay = F * mix(mix(0.34, 0.86, smoothstep(0.72, 0.965, 1.0 - nv)) * iNem * kal, 1.0, iSu); vec3 c = renk * mix(1.0, mix(0.9, 0.72, iSu), iNem) * (1.0 - ay) + g * ay;
    vec3 v = vec3(0.0); if (evren[3] > 0.02) { float a2 = a * a;
      for (int i = 0; i < ${LAMBA}; i++) if (lambaD[i].w > 0.0) { vec3 l = lambaD[i].xyz - wp; float u2 = dot(l, l), yk = dot(l, y); if (u2 > 4900.0 || yk < 0.0 || yk * yk < 0.55 * u2) continue; v += lambaR[i] * iVur(b, n, l * inversesqrt(u2), a2) * lambaD[i].w / (u2 + 6.0) * smoothstep(4900.0, 1600.0, u2) * smoothstep(0.55, 0.72, yk * yk / u2); }   // yansıma yönünden uzak lambanın payı yoktur, hesaplanmaz
      for (int i = 0; i < 24; i += 8) if (farD[i + 3] > 0.0) { vec3 fy = vec3(farD[i + 4], farD[i + 5], farD[i + 6]); if (dot(wp - vec3(farD[i], farD[i + 1], farD[i + 2]), fy) < 0.0) continue; vec3 sg = normalize(cross(fy, vec3(0.0, 1.0, 0.0))); for (float s = -1.0; s < 2.0; s += 2.0) { vec3 l = vec3(farD[i], farD[i + 1], farD[i + 2]) + sg * farD[i + 7] * s - wp; float u2 = dot(l, l); vec3 lb = l * inversesqrt(u2); float ko = pow(max(-dot(lb, fy), 0.0), 9.0); if (ko > 0.01) v += vec3(1.0, 0.93, 0.8) * iVur(b, n, lb, a2) * 90.0 * farD[i + 3] * ko / (u2 + 4.0) * smoothstep(14400.0, 3600.0, u2); } }
      if (tepeD[11] > 0.0) { vec3 l = vec3(tepeD[8], tepeD[9], tepeD[10]) - wp; float u2 = dot(l, l); v += vec3(1.0, 0.8, 0.55) * iVur(b, n, l * inversesqrt(u2), a2) * 26.0 * tepeD[11] / (u2 + 1.0) * smoothstep(400.0, 100.0, u2); }
      if (tepeD[3] > 0.0) { vec3 l = vec3(tepeD[0], tepeD[1], tepeD[2]) - wp; float u2 = dot(l, l); v += vec3(1.0, 0.43, 0.06) * iVur(b, n, l * inversesqrt(u2), a2) * 60.0 * tepeD[3] / (u2 + 4.0) * smoothstep(3600.0, 900.0, u2); }
    }
    v *= kal * iNem * evren[3] * F / (4.0 * (nv * (1.0 - a) + a)); v /= 1.0 + 0.34 * max(v.r, max(v.g, v.b));   // uzayan ışık parlaktır ama şekli kalır
    return c + v + vec3(0.62, 0.72, 0.9) * simsek * (0.03 + F * 0.8 * mix(0.2, 1.0, iSu)) * iNem;
  }`.replace('islakD_yer()', 'vec2(islakD[5], islakD[6])');

/** Malzemeye ıslaklığı ekler; bir kez derlenir, islakD[0] sıfırken hiçbir şeyi değiştirmez */
export function islakMalzeme(m, arazi = false) {
  if (m.nemli) { m.uniforms.islakD.value = islakD; return m; } /* hafif düzeylerin yolu (hafif-dunya.js) */ if (m.userData.islak) return m; m.userData.islak = true; const eski = m.onBeforeCompile, anahtar = m.customProgramCacheKey?.bind(m);
  m.onBeforeCompile = function (s, r) {
    eski?.call(this, s, r); Object.assign(s.uniforms, U);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n#define ISLAK\n').replace('void main() {', TANIM + '\nvoid main() {')
      .replace('#include <lights_lambert_fragment>', '{ if (islakD[0] > 0.0) { iOlc(vSisIsin + cameraPosition, inverseTransformDirection(normal, viewMatrix)); ' + (arazi ? 'float iEn = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)); iTop = smoothstep(0.28, 0.46, (iEn - min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b))) / max(iEn, 1e-3)); iSu *= 1.0 - 0.6 * iTop; ' : '') + 'diffuseColor.rgb *= mix(vec3(1.0), diffuseColor.rgb * 0.9 + 0.40, iNem * 0.9); } }\n#include <lights_lambert_fragment>')
      .replace('#include <opaque_fragment>', 'if (islakD[0] > 0.0) outgoingLight = iYap(outgoingLight, vSisIsin + cameraPosition, inverseTransformDirection(normal, viewMatrix));\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => (anahtar ? anahtar() : '') + '|islak' + (arazi ? 'A' : ''); m.needsUpdate = true; return m;
}

/** Hafif düzeylerin ıslak toprağı: yalnız koyulaşır */
function hafifNem(m) {
  if (m.userData.nemli) return m; m.userData.nemli = true; const eski = m.onBeforeCompile, anahtar = m.customProgramCacheKey?.bind(m);
  m.onBeforeCompile = function (s, r) { eski?.call(this, s, r); s.uniforms.islakD = U.islakD; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float islakD[8];').replace('#include <lights_lambert_fragment>', 'diffuseColor.rgb *= mix(vec3(1.0), diffuseColor.rgb * 0.9 + 0.40, islakD[0] * 0.9);\n#include <lights_lambert_fragment>'); };
  m.customProgramCacheKey = () => (anahtar ? anahtar() : '') + '|nem'; m.needsUpdate = true; return m;
}

const P = new THREE.Vector3(), Q = new THREE.Vector3(), H = new THREE.Vector3(), A = new THREE.Matrix4(), RENK = new THREE.Color();
export class IslakZemin {
  /** o: { sahne, cizer, kam, zemin(x, z), sehir, gok, yolIsik }; yer [x, z]: işin ortası; r: aynanın geçerli olduğu yarıçap (m) */
  constructor(o, { yer, r = 130, en = 720, bina = 70 }) {
    Object.assign(this, o); this.yer = yer; this.nesne = new Set(); this.t = 0; this.en = en; this.kare = -1;
    // sokağın düzlemi: işin çevresindeki kotlardan en küçük kareler
    let sx = 0, sz = 0, sxx = 0, szz = 0, sxz = 0, sy = 0, sxy = 0, szy = 0, n = 0; for (let a = -40; a <= 40; a += 8) for (let b = -16; b <= 16; b += 8) { const y = o.zemin(yer[0] + a, yer[1] + b); if (!Number.isFinite(y)) continue; sx += a; sz += b; sxx += a * a; szz += b * b; sxz += a * b; sy += y; sxy += a * y; szy += b * y; n++; }
    const ex = sxy / sxx, ez = szy / szz; this.n = new THREE.Vector3(-ex, 1, -ez).normalize(); this.p = new THREE.Vector3(yer[0], sy / n + (o.zemin.yol || o.zemin.yuzey ? 0.02 : 0.33), yer[1]);   // yol yüzü araziden 0,3 m yukarıdadır
    this.hedef = new THREE.WebGLRenderTarget(en, Math.round(en * 0.5), { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); this.ayna = new THREE.PerspectiveCamera(); this.ayna.matrixAutoUpdate = false; this.ayna.layers.set(KATMAN); U.tAyna.value = this.hedef.texture; U.gurD.value = gurultu();
    for (const m of this._malzemeler()) if (this.sehir.ayar?.hafif && m !== this.sehir.yolMalz) hafifNem(m); else islakMalzeme(m, m !== this.sehir.yolMalz);   // arazide toprak suyu emer: taş kadar parlamaz
    this.binaR = bina; this.sayac = 0; this.sonY = new THREE.Vector3(1e9, 0, 0); this.sonB = new THREE.Vector3();
    const g = o.gok; this.sabitler = [...(o.kapali ? [] : [g.kubbe, g.gunes]), g.gokIsik, o.yolIsik, o.papiN, ...(o.isikli || [])].filter(Boolean); for (const q of this.sabitler) this.ekle(q); this.isiklar = []; o.sahne.traverse(q => { if (q.isLight) { q.layers.enable(KATMAN); this.isiklar.push(q); } });   // ışık sayısı iki çizimde aynı kalsın: malzeme yeniden derlenmesin. Kapalı havada kubbe aynaya girmez: görünen göğü bulut katı çizer, kubbenin kendisi açık mavidir
    this.kanca = o.sahne.onBeforeRender; const ben = this; o.sahne.onBeforeRender = function (c, s, k, h) { ben.kanca?.call(this, c, s, k, h); if (k === ben.kam && !ben.icinde) { if (k.layers.mask !== 2) ben.kareOnce?.(k); ben._yansit(c, s, k); } };
    this._lambalar(); this._binalar(); islakD[4] = this.sehir.ayar?.hafif ? 0 : 1; /* hafif düzeyde ayna yok: sahne ikinci kez çizilmez */ islakD[5] = yer[0]; islakD[6] = yer[1]; islakD[7] = r;
  }
  _malzemeler() { const L = new Set([this.sehir.yolMalz]); this.sahne.traverse(q => { if (q.isMesh && q.material?.isMeshLambertMaterial && q.parent?.name === 'zemin') L.add(q.material); }); return [...L].filter(Boolean); }
  /** Nesneyi aynaya katar */
  ekle(o, v = true) { if (!o) return o; o.traverse(q => { if (q.isMesh || q.isPoints || q.isLight || q.isLine) q.layers[v ? 'enable' : 'disable'](KATMAN); }); v ? this.nesne.add(o) : this.nesne.delete(o); this.kokler = null; return o; }
  /** İşin çevresindeki en yakın sokak lambaları suda uzar */
  _lambalar() { const g = this.yolIsik?.geometry, p = g?.attributes.position, c = g?.attributes.renk, L = []; if (p) for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), u = Math.hypot(x - this.yer[0], z - this.yer[1]); if (u < 95) L.push([u, x, p.getY(i), z, c.getX(i), c.getY(i), c.getZ(i)]); } L.sort((a, b) => a[0] - b[0]); this.lambalar = L; this.lambaSec(this.yer[0], this.yer[1]); }
  lambaSec(x, z) { const L = this.lambalar.map(l => [Math.hypot(l[1] - x, l[3] - z), l]).sort((a, b) => a[0] - b[0]); const ek = this.ekLamba || []; for (let i = 0; i < LAMBA; i++) { const e = ek[i], l = L[i - ek.length]?.[1], v = U.lambaD.value[i], r = U.lambaR.value[i]; if (e) { v.set(e.x, e.y, e.z, e.guc); r.set(...e.renk); } else if (l) { v.set(l[1], l[2], l[3], 22); r.set(l[4], l[5], l[6]); } else v.w = 0; } }
  /** Aynada görünecek yakın binalar: ayrıntılı parçalar geldikçe yeniden bakılır */
  _binalar() { const S = this.sehir; if (!S.karolar || S.ayar?.hafif) return; for (const k of S.karolar) for (const o of [k.o, k.uzak]) if (o) { const s = o.geometry.boundingSphere, u = Math.hypot(o.position.x - this.yer[0], o.position.z - this.yer[1]) - s.radius * 0.04; if (u < this.binaR) this.ekle(o); } for (const o of [...this.nesne]) if (o.H && !o.parent) this.nesne.delete(o), this.kokler = null; for (const k of S.ince.values()) if (k.o && !this.nesne.has(k.o) && this._kutuUzak(k.o) < this.binaR) this.ekle(k.o); }
  /** Parçanın kutusunun işe yatay uzaklığı: 500 m'lik parçanın ortası uzakta, cephesi yanı başında olabilir */
  _kutuUzak(o) { const b = o.geometry.boundingBox, s = o.scale.x, p = o.position, X = this.yer[0], Z = this.yer[1]; return Math.hypot(Math.max(b.min.x * s + p.x - X, 0, X - b.max.x * s - p.x), Math.max(b.min.z * s + p.z - Z, 0, Z - b.max.z * s - p.z)); }
  /** Aynada çizilecek kökler: başkasının içinde olan ayrıca sayılmaz. Şehrin göz düğümü aynaya girmez: ayna kamerası bakanın tam altındadır, aynı cepheleri görür; göz ona göre yeniden kurulsaydı ufuk her karede iki kez çıkarılırdı (5 ms) */
  _kokler() { const k = new Set([...this.nesne, ...this.isiklar]); return this.kokler = [...k].filter(o => { for (let p = o.parent; p; p = p.parent) if (k.has(p)) return false; return true; }); }
  /** nem 0…1, su 0…1, yagis 0…1 */
  duzey(nem, su = nem, yagis = 0) { islakD[0] = nem; islakD[1] = su; islakD[2] = yagis; }
  adim(dt) { this.t += dt; islakD[3] = this.t % 4096; if ((this.bek = (this.bek || 0) - dt) < 0) { this.bek = 1.5; this._binalar(); this.lambaSec(this.kam.position.x, this.kam.position.z); } }
  _yansit(c, sahne, kam) {
    if (islakD[0] <= 0 || islakD[4] <= 0 || kam.layers.mask === 2) return;   // saydam katmanın çiziminde yeniden yansıtmaz
    const en = Math.min(this.en, Math.max(480, Math.round(c.domElement.width / 32) * 16)), y = Math.round(en / kam.aspect); if (this.hedef.width !== en || this.hedef.height !== y) this.hedef.setSize(en, y); /* ayna ekranın yarı eninde */ P.setFromMatrixPosition(kam.matrixWorld); const u = Q.copy(P).sub(this.p).dot(this.n); if (u < 0.05) return; H.set(0, 0, -1).transformDirection(kam.matrixWorld);
    if ((this.sayac++ & 1) && P.distanceToSquared(this.sonY) < 1 && H.dot(this.sonB) > 0.97) return; this.sonY.copy(P); this.sonB.copy(H); this.icinde = true;   // ayna iki karede bir tazelenir, kamera kesilince hemen; resim kendi matrisiyle okunduğu için kaymaz
    const n = this.n, d = -this.p.dot(n), k = this.ayna; A.set(1 - 2 * n.x * n.x, -2 * n.x * n.y, -2 * n.x * n.z, -2 * d * n.x, -2 * n.x * n.y, 1 - 2 * n.y * n.y, -2 * n.y * n.z, -2 * d * n.y, -2 * n.x * n.z, -2 * n.y * n.z, 1 - 2 * n.z * n.z, -2 * d * n.z, 0, 0, 0, 1);
    // yansıyan kamera: düzlemin altından, ters el düzelsin diye x ekseni çevrilmiş (görüntü yatay ayna çıkar, okurken geri çevrilir)
    k.matrixWorld.multiplyMatrices(A, kam.matrixWorld); const e = k.matrixWorld.elements; e[0] = -e[0]; e[1] = -e[1]; e[2] = -e[2]; k.matrixWorldInverse.copy(k.matrixWorld).invert(); k.matrixWorldAutoUpdate = false; k.projectionMatrix.copy(kam.projectionMatrix); k.projectionMatrixInverse.copy(kam.projectionMatrixInverse); k.near = kam.near; k.far = kam.far; k.aspect = kam.aspect; k._reversedDepth = kam._reversedDepth;
    U.aynaM.value.set(-0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 1, 0, 0, 0, 0, 1).multiply(kam.projectionMatrix).multiply(kam.matrixWorldInverse);   // su yüzündeki nokta ekranda nereye düşüyorsa aynada da oraya düşer
    const h = c.getRenderTarget(), g = c.shadowMap.autoUpdate, ot = c.autoClear, mu = sahne.matrixWorldAutoUpdate; c.shadowMap.autoUpdate = false; c.autoClear = true; sahne.matrixWorldAutoUpdate = false; const kapa = this.gizle?.filter(q => q.visible) || []; if (H.y < -0.3) for (const q of this.nesne) if (q.name === 'isci' && q.visible && q.position.distanceToSquared(P) < 16) kapa.push(q); /* yakına, aşağıya bakarken kişi aynayı doldurur ama dik bakışta suya düşen görüntüsü seçilmez */ for (const q of kapa) q.visible = false;
    // sahne ağacının tamamı gezilmez: yalnız yansıyanlar ve ışıkların hepsi (sayıları değişseydi bütün malzemeler yeniden derlenirdi)
    const cocuk = sahne.children; sahne.children = (this.kokler || this._kokler()).filter(o => { for (let p = o.parent; p; p = p.parent) if (!p.visible) return false; return true; });
    const sr = c.getClearColor(RENK).getHex(), sa = c.getClearAlpha(); c.setClearColor(0, 0); goz.basla(kam); const ha = HAR.ac.value; HAR.ac.value = 0; /* hareket kaydı saydamlık kanalına eksi sayı yazar; aynada o kanal yalnız 'örtülü mü' demektir */ try { c.setRenderTarget(this.hedef); c.render(sahne, k); } finally { HAR.ac.value = ha; sahne.children = cocuk; c.setClearColor(sr, sa); } c.setRenderTarget(h); c.shadowMap.autoUpdate = g; c.autoClear = ot; sahne.matrixWorldAutoUpdate = mu; for (const q of kapa) q.visible = true; this.icinde = false;
  }
  boz() { islakD.fill(0); U.simsek.value = 0; for (const v of U.lambaD.value) v.w = 0; for (const o of [...this.nesne]) this.ekle(o, false); this.sahne.onBeforeRender = this.kanca; U.tAyna.value = null; this.hedef.dispose(); }
}
