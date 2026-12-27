// Hacimli bulutlar: ışın yürütme, güneş ışığı ızgarası, zamansal biriktirme ve yere düşen gölge.
// Bulutlar kendi uzayında durur, rüzgâr bütün alanı kaydırır. Alan ALAN metrede bir döner; bütün gürültüler bu boyun tam bölenidir.
// Aşamalar: ört (hangi bölge bütünüyle kapalı) -> yürüt (alçak çözünürlük, kareden kareye kayan örnek) -> biriktir (önceki kareyle). Sahneyle birleştirmeyi goruntu.js yapar (bulutOku).
// Işın yürütme sahneyi yalnız kaba bilir: 16 piksel çevresinde gökyüzü hiç görünmeyen yer yürütülmez. Gerçek örtme tam çözünürlüktedir; böylece jet ve bina kenarları keskin kalır, arkalarında iz oluşmaz.
import * as THREE from 'three';
import { evren, sisRenk, SIS_GLSL } from './atmosfer.js';

export const BULUT_TABAN = 1330;
const ALAN = 40960, TABAN = 1330, ALT = 1230, UST = 2830, HAVA_N = 768, IZGARA_N = 384, IZGARA_K = 40, YARICAP = 6371000, UZAK = 90000;
const ANA_N = 160, INCE_N = 96, SIRUS_N = 1536, SIRUS_Y = 8200, SIRUS_ALAN = 61440;

/* ---------- işlemcide üretilenler ---------- */
function rast(t) { return () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }

/** Boşluk-küme yöntemiyle mavi gürültü (döşenebilir) */
function maviGurultu(N = 64) {
  const n = N * N, r = rast(91), enerji = new Float32Array(n), dolu = new Uint8Array(n), sira = new Float32Array(n), R = 7, cek = [];
  for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) cek.push([x, y, Math.exp(-(x * x + y * y) / (2 * 1.7 * 1.7))]);
  const yaz = (i, s) => { const x = i % N, y = (i / N) | 0; for (const [a, b, g] of cek) enerji[((y + b + N) % N) * N + (x + a + N) % N] += g * s; };
  const enSik = () => { let e = -1e9, k = 0; for (let i = 0; i < n; i++) if (dolu[i] && enerji[i] > e) { e = enerji[i]; k = i; } return k; };
  const enBos = () => { let e = 1e9, k = 0; for (let i = 0; i < n; i++) if (!dolu[i] && enerji[i] < e) { e = enerji[i]; k = i; } return k; };
  const ilk = (n / 10) | 0; for (let i = 0; i < ilk;) { const k = (r() * n) | 0; if (!dolu[k]) { dolu[k] = 1; yaz(k, 1); i++; } }
  for (let t = 0; t < 600; t++) { const a = enSik(); dolu[a] = 0; yaz(a, -1); const b = enBos(); dolu[b] = 1; yaz(b, 1); if (a === b) break; }
  const d0 = dolu.slice(), e0 = enerji.slice();
  for (let k = ilk - 1; k >= 0; k--) { const a = enSik(); dolu[a] = 0; yaz(a, -1); sira[a] = k; }
  dolu.set(d0); enerji.set(e0);
  for (let k = ilk; k < n; k++) { const b = enBos(); dolu[b] = 1; yaz(b, 1); sira[b] = k; }
  const v = new Uint8Array(n); for (let i = 0; i < n; i++) v[i] = Math.min(255, (sira[i] + 0.5) / n * 256);
  const t = new THREE.DataTexture(v, N, N, THREE.RedFormat, THREE.UnsignedByteType); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.NearestFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}

function degerGurultu(r, f) {                    // döşenebilir yumuşak gürültü; x, y: 0..1
  const g = new Float32Array(f * f); for (let i = 0; i < g.length; i++) g[i] = r();
  return (x, y) => { x *= f; y *= f; const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, s = u * u * u * (u * (u * 6 - 15) + 10), t = v * v * v * (v * (v * 6 - 15) + 10), a = ((i % f) + f) % f, b = (a + 1) % f, c = (((j % f) + f) % f) * f, d = (((j + 1) % f + f) % f) * f; return (g[c + a] * (1 - s) + g[c + b] * s) * (1 - t) + (g[d + a] * (1 - s) + g[d + b] * s) * t; };
}

/** Hava haritası. R: kütle (1 merkez, 0 kenar), G: tepe yüksekliği (km), B: yaş (0 genç ve keskin, 1 dağılan), A: en yakın buluta uzaklık (km) */
function havaHaritasi(hava, tohum, us) {
  const N = HAVA_N, h = ALAN / N, r = rast(tohum + 13), m = new Float32Array(N * N).fill(-0.4), T = new Float32Array(N * N).fill(0.3), yas = new Float32Array(N * N);
  const f1 = degerGurultu(r, 4), f2 = degerGurultu(r, 9), f3 = degerGurultu(r, 22), genis = (x, y) => f1(x, y) * 0.5 + f2(x, y) * 0.33 + f3(x, y) * 0.17;
  const lob = (x, z, R, tepe, ya) => { R = Math.max(R, 145);           // yayvan kubbe: kütle 1-(d/R)^2, tepe yüzeyi kubbelerin en yükseği
    const n = Math.ceil(R * 1.18 / h), ox = Math.floor(x / h), oz = Math.floor(z / h);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const dx = (ox + i + 0.5) * h - x, dz = (oz + j + 0.5) * h - z, k = 1 - (dx * dx + dz * dz) / (R * R); if (k < -0.4) continue;
      const o = (((oz + j) % N + N) % N) * N + ((ox + i) % N + N) % N, e = m[o], b = Math.max(0, 0.12 - Math.abs(e - k)) / 0.12, yeni = Math.max(e, k) + b * b * 0.12 * 0.25;
      if (k > 0) { const us = Math.max(tepe * Math.sqrt(1 - Math.pow(1 - k, 1.45)), e > 0 ? T[o] * Math.sqrt(e) : 0); yas[o] = e > 0 ? yas[o] + (ya - yas[o]) * k / (k + e) : ya; T[o] = us / Math.sqrt(Math.max(yeni, 0.02)); } else if (e <= 0) T[o] = Math.max(T[o], tepe * 0.3);
      m[o] = yeni;
    }
  };
  const kume = (x, z, R, oran, ya) => {          // bir kümülüs: geniş alçak taban ve üstünde birkaç kabarık kule
    const yon = r() * 6.28, uzun = 1 + r() * 0.7, c = Math.cos(yon), s = Math.sin(yon), n = 2 + Math.floor(R / 170 + r() * 2), km = R / 1000;
    for (let i = 0; i < 3; i++) { const u = (i - 1) * R * 0.55 * (uzun - 0.6), v = (r() - 0.5) * R * 0.4; lob(x + c * u - s * v, z + s * u + c * v, R * (0.72 + r() * 0.2), km * (0.32 + r() * 0.16), ya); }
    for (let i = 0; i < n; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * R * 0.68, u = Math.cos(a) * q * uzun, v = Math.sin(a) * q / Math.sqrt(uzun), ic = 1 - q / R, b = R * (0.26 + r() * 0.3) * (0.7 + ic * 0.55); lob(x + c * u - s * v, z + s * u + c * v, b, Math.min(1.32, b * 0.0018, km * oran * (0.45 + ic * 0.75) * (0.75 + r() * 0.5)), ya); }
  };
  if (hava === 'bulutlu') {
    const hucre = 17, P = []; for (let j = 0; j < hucre; j++) for (let i = 0; i < hucre; i++) P.push([i + r(), j + r(), r()]);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const u = (i + 0.5) / N, v = (j + 0.5) / N, w = f3(u, v) - 0.5, x = u * hucre + w * 0.9, z = v * hucre + (f2(u, v) - 0.5) * 0.9, a = Math.floor(x), b = Math.floor(z); let e1 = 9, e2 = 9, ya = 0;
      for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { const ii = a + p, jj = b + q, k = P[((jj % hucre + hucre) % hucre) * hucre + (ii % hucre + hucre) % hucre], ox = k[0] - Math.floor(k[0]) + ii - x, oz = k[1] - Math.floor(k[1]) + jj - z, d = Math.sqrt(ox * ox + oz * oz); if (d < e1) { e2 = e1; e1 = d; ya = k[2]; } else if (d < e2) e2 = d; }
      const g = genis(u, v), o = j * N + i; m[o] = Math.max(-0.4, Math.min(1, 0.3 + (e2 - e1) * 1.15 + (g - 0.42) * 2.1)); T[o] = 0.36 + g * 0.42 + Math.max(0, 0.6 - e1) * 0.3; yas[o] = Math.min(1, Math.max(0, 0.75 - g)) * 0.6;
    }
    for (let i = 0; i < 90; i++) { const x = r() * ALAN, z = r() * ALAN; if (genis(x / ALAN, z / ALAN) > 0.45) { const R = 420 + r() * 620; for (let k = 0; k < 4; k++) lob(x + (r() - 0.5) * R, z + (r() - 0.5) * R, R * (0.45 + r() * 0.35), 0.75 + r() * 0.42, 0.15); } }
  } else {
    const puslu = hava === 'puslu', hedef = puslu ? 330 : 520, yer = [], enIri = puslu ? 520 : 1150;
    for (let d = 0; d < 9000 && yer.length < hedef; d++) {
      const x = r() * ALAN, z = r() * ALAN, g = genis(x / ALAN, z / ALAN); if (g < 0.36 + r() * 0.24) continue;
      const R = 210 + enIri * Math.pow(r(), 2.4) * (0.55 + Math.min(1, Math.max(0, (g - 0.4) * 4)) * 0.6);
      if (yer.some(k => { let a = Math.abs(k[0] - x), b = Math.abs(k[1] - z); a = Math.min(a, ALAN - a); b = Math.min(b, ALAN - b); return Math.hypot(a, b) < (k[2] + R) * 1.02; })) continue;
      yer.push([x, z, R]); kume(x, z, R, puslu ? 0.7 + r() * 0.3 : 0.95 + r() * 0.65, r() < 0.3 ? 0.5 + r() * 0.5 : r() * 0.3);
    }
  }
  // en yakın buluta uzaklık: döşemeli iki geçişli yaklaşık dönüşüm
  const d = new Float32Array(N * N); for (let i = 0; i < d.length; i++) d[i] = m[i] > 0 ? 0 : 1e6;
  const K = Math.SQRT2; for (let t = 0; t < 2; t++) {
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const o = j * N + i, y = ((j + N - 1) % N) * N, a = (i + N - 1) % N, b = (i + 1) % N; d[o] = Math.min(d[o], d[j * N + a] + 1, d[y + i] + 1, d[y + a] + K, d[y + b] + K); }
    for (let j = N - 1; j >= 0; j--) for (let i = N - 1; i >= 0; i--) { const o = j * N + i, y = ((j + 1) % N) * N, a = (i + 1) % N, b = (i + N - 1) % N; d[o] = Math.min(d[o], d[j * N + a] + 1, d[y + i] + 1, d[y + a] + K, d[y + b] + K); }
  }
  const yarim = new Uint16Array(N * N * 4), hf = THREE.DataUtils.toHalfFloat; for (let i = 0; i < N * N; i++) { yarim[i * 4] = hf(m[i]); yarim[i * 4 + 1] = hf(Math.max(0.12, T[i])); yarim[i * 4 + 2] = hf(yas[i]); yarim[i * 4 + 3] = hf(Math.max(0, d[i] * 0.92 - 1.7) * h / 1000); }
  const t = new THREE.DataTexture(yarim, N, N, THREE.RGBAFormat, THREE.HalfFloatType); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  // 640 metrelik gözlerde en yüksek tepe (komşularla genişletilmiş): boşlukta uzun adım atmak için
  const G = 64, b = N / G, e = new Float32Array(G * G), y = new Uint16Array(G * G); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const o = j * N + i, k = ((j / b) | 0) * G + ((i / b) | 0); if (m[o] > 0) e[k] = Math.max(e[k], Math.max(0.12, T[o]) * 1000 * Math.pow(m[o], 1 / us)); }
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { let v = 0; for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) v = Math.max(v, e[((j + q + G) % G) * G + (i + p + G) % G]); y[j * G + i] = THREE.DataUtils.toHalfFloat(v * 1.02 + 6); }
  const tp = new THREE.DataTexture(y, G, G, THREE.RedFormat, THREE.HalfFloatType); tp.wrapS = tp.wrapT = THREE.RepeatWrapping; tp.minFilter = tp.magFilter = THREE.NearestFilter; tp.unpackAlignment = 2; tp.needsUpdate = true; t.userData = { tepe: tp }; return t;
}

/* ---------- gölgelendiriciler ---------- */
const KOSE = 'in vec3 position; void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }';
const BAS = 'precision highp float; precision highp int; precision highp sampler2D; precision highp sampler3D;\n';

const GURULTU_GLSL = /* glsl */`
  uvec3 karma(uvec3 v) { v = v * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> 16u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; return v; }
  vec3 karma3(ivec3 c, ivec3 f, uint t) { c = ((c % f) + f) % f; return vec3(karma(uvec3(c) + uvec3(t, t * 7u, t * 13u))) / 4294967295.0; }
  float hucre(vec3 p, int f, uint t) {           // ters Worley: 1 hücre ortası, 0 kenar; uzaklığın karesi yuvarlak kabarcık verir
    p *= float(f); ivec3 c = ivec3(floor(p)); vec3 u = fract(p); float e = 9.0;
    for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { ivec3 o = ivec3(x, y, z); vec3 d = vec3(o) + karma3(c + o, ivec3(f), t) - u; e = min(e, dot(d, d)); }
    return 1.0 - min(e * 1.15, 1.0);
  }
  float egim(ivec3 c, ivec3 f, uint t, vec3 d) { return dot(normalize(karma3(c, f, t) * 2.0 - 1.0 + 1e-4), d); }
  float perlin(vec3 p, ivec3 f, uint t) {
    p *= vec3(f); ivec3 c = ivec3(floor(p)); vec3 u = fract(p), s = u * u * u * (u * (u * 6.0 - 15.0) + 10.0); ivec2 e = ivec2(0, 1);
    return mix(mix(mix(egim(c, f, t, u), egim(c + e.yxx, f, t, u - vec3(1, 0, 0)), s.x), mix(egim(c + e.xyx, f, t, u - vec3(0, 1, 0)), egim(c + e.yyx, f, t, u - vec3(1, 1, 0)), s.x), s.y),
               mix(mix(egim(c + e.xxy, f, t, u - vec3(0, 0, 1)), egim(c + e.yxy, f, t, u - vec3(1, 0, 1)), s.x), mix(egim(c + e.xyy, f, t, u - vec3(0, 1, 1)), egim(c + e.yyy, f, t, u - vec3(1, 1, 1)), s.x), s.y), s.z);
  }`;

// Döngü sınırları değişkenden gelir (uc): derleyici döngüleri açmaz, açılış kısa sürer.
const ANA_GLSL = BAS + GURULTU_GLSL + /* glsl */`
  uniform float katman, boy; uniform int uc; out vec4 cik;
  void main() {
    vec3 p = vec3(gl_FragCoord.xy, katman + 0.5) / boy; float a = 0.0, g = 0.5; int f = 4; for (int i = 0; i < uc; i++) { a += perlin(p, ivec3(f), uint(i + 3)) * g; g *= 0.5; f *= 2; }
    a = clamp(a * 0.95 + 0.5, 0.0, 1.0); vec4 w; for (int i = 0; i < uc; i++) w[i] = hucre(p, i == 0 ? 5 : i == 1 ? 9 : i == 2 ? 16 : 27, uint(11 + i * 13));
    float buyuk = w.x * 0.62 + w.y * 0.38, pw = mix(buyuk, 1.0, a * 0.55);   // Perlin-Worley: kopuk kabarıklığı bağlayan gövde
    float kabar = w.y * 0.45 + w.z * 0.35 + w.w * 0.2, v = pw - (1.0 - kabar) * 0.6;
    cik = vec4(clamp((v - 0.2) / 0.68, 0.0, 1.0), 0.0, 0.0, 1.0);
  }`;
const INCE_GLSL = BAS + GURULTU_GLSL + /* glsl */`
  uniform float katman, boy; uniform int uc; out vec4 cik;
  void main() {
    vec3 p = vec3(gl_FragCoord.xy, katman + 0.5) / boy, q = p, b = vec3(0.0); float k = 0.0, g = 0.5; int f = 4; for (int i = 0; i < uc - 1; i++) { k += hucre(p, f, uint(5 + i * 6)) * g; g *= 0.62; f *= 2; }
    float t = 0.0; g = 0.55; f = 5; for (int i = 0; i < uc + 2; i++) {   // tel tel: önce bükme (0-2), sonra sırtlı Perlin (3-5)
      bool bukme = i < 3; float n = perlin(q, ivec3(bukme ? 4 : f), uint(61 + i)); if (bukme) { b[i] = n; if (i == 2) q = p + 0.045 * b; } else { t += (1.0 - abs(n) * 2.1) * g; g *= 0.5; f *= 2; } }
    cik = vec4(clamp((k - 0.28) / 0.6, 0.0, 1.0), clamp((t - 0.25) / 0.62, 0.0, 1.0), 0.0, 1.0);
  }`;
const SIRUS_GLSL = BAS + GURULTU_GLSL + /* glsl */`
  uniform float boy; uniform int uc; out vec4 cik;
  void main() {
    vec2 u = gl_FragCoord.xy / boy, q = u; float b[3], t = 0.0, g = 0.5, ort = 0.0, ince = 0.0; ivec2 f = ivec2(4, 26);
    for (int i = 0; i < uc * 3; i++) {           // 0-2 kıvrılma, 3-7 teller, 8-10 örtü, 11 ince tel
      ivec2 r = i < 3 ? ivec2(i == 0 ? 3 : i == 1 ? 7 : 15) : i < 8 ? f : i == 8 ? ivec2(4, 5) : i == 9 ? ivec2(9, 12) : i == 10 ? ivec2(10, 34) : ivec2(20, 150);
      float n = perlin(vec3(i == 8 || i == 9 ? u : q, 0.37), ivec3(r, 1), uint(5 + i * 3));
      if (i < 3) { b[i] = n; if (i == 2) q = u + vec2(b[1] * 0.05 + b[2] * 0.012, b[0] * 0.075 + b[1] * 0.028); }
      else if (i < 8) { t += (1.0 - abs(n) * 1.9) * g; g *= 0.56; f *= 2; } else if (i < 11) ort += n * (i == 8 ? 1.0 : i == 9 ? 0.55 : 0.4); else ince = n * 0.5 + 0.5;
    }
    float maske = smoothstep(-0.02, 0.62, ort);
    cik = vec4(clamp(maske * pow(clamp(t * 1.02 - 0.12, 0.0, 1.0), 2.2) * (0.72 + 0.56 * ince) + maske * maske * 0.12, 0.0, 1.0), 0.0, 0.0, 1.0);
  }`;

// Bulut uzayındaki yoğunluk; bütün aşamalar aynı işlevi kullanır.
const YOGUNLUK_GLSL = /* glsl */`
  const float ALAN = ${ALAN}.0, TABAN = ${TABAN}.0, ALT = ${ALT}.0, UST = ${UST}.0, ANA = ${ALAN}.0 / 13.0, INCE = ${ALAN}.0 / 97.0, YAKIN = ${ALAN}.0 / 431.0;
  uniform sampler2D havaD; uniform sampler3D anaG, inceG;
  uniform vec4 bicim;                            // x: ana aşındırma, y: ayrıntı aşındırma, z: kenar yumuşaklığı, w: tepe üssü
  uniform float sigma; uniform vec3 kabarma;     // kabarma: ayrıntının ağır ağır yükselmesi
  vec4 havaOku(vec2 xz) { return textureLod(havaD, xz / ALAN, 0.0); }
  float govde(vec4 w, float h) { return w.r - pow(max(h, 0.0) / (w.g * 1000.0), bicim.w); }
  float anaOku(vec3 p, float lod) { return textureLod(anaG, p / ANA, lod).r; }
  float asinmis(float g, vec3 p, float lod) { return g - bicim.x * (1.0 - anaOku(p, lod)); }
  // ayrıntı: tepede karnabahar kabarıklığı, tabanda ve dağılan bulutta tel tel
  float kivrim;                                 // son ayrıntı örneği: 0 çukur, 1 kabarık
  float inceGen(vec4 w) { return bicim.y * clamp(0.5 / w.g, 0.7, 1.7) * (1.0 + w.b * 0.7); }
  float ayrinti(float s, vec4 w, vec3 p, float h, float lod, float yakinlik, float lodY) {
    float en = inceGen(w) * (1.0 - smoothstep(0.1, 0.55, s) * 0.75); if (s - en * 1.2 > bicim.z * (1.0 + 2.5 * w.b)) { kivrim = 0.7; return s; }
    vec2 n = textureLod(inceG, (p - kabarma) / INCE, lod).rg; float tel = clamp(max(w.b * 1.1, 1.0 - h / 170.0), 0.0, 1.0), k = mix(n.r, n.g, tel);
    if (yakinlik > 0.0) { vec2 y = textureLod(inceG, (p - kabarma * 1.7) / YAKIN, lodY).rg; k += (mix(y.r, y.g, tel) - 0.5) * 0.42 * yakinlik; }
    kivrim = k; return s - en * (1.0 - k);
  }
  float yogunlasma(float s, vec4 w, float h) { return smoothstep(0.0, bicim.z * (1.0 + 2.5 * w.b), s) * smoothstep(-15.0, 60.0, h) * (1.0 - 0.62 * w.b) * (0.62 + 0.38 * smoothstep(0.0, 420.0, h)); }
  float kabaYogunluk(vec3 p, float lod) {        // ışık ızgarası ve gölge için: ayrıntı ortalama değeriyle
    float h = p.y - TABAN; if (h < -60.0) return 0.0; vec4 w = havaOku(p.xz); float g = govde(w, h); if (g <= 0.0) return 0.0;
    float s = asinmis(g, p, lod) - inceGen(w) * 0.4; return smoothstep(-0.1, 0.2, s) * smoothstep(-60.0, 90.0, h) * (1.0 - 0.62 * w.b) * (0.62 + 0.38 * smoothstep(0.0, 420.0, h));
  }`;

const ISIK_GLSL = BAS + YOGUNLUK_GLSL + /* glsl */`
  uniform float katman; uniform vec3 isikY; out vec4 cik;
  void main() {
    vec3 p = vec3(gl_FragCoord.x / ${IZGARA_N}.0 * ALAN, mix(ALT, UST, (katman + 0.5) / ${IZGARA_K}.0), gl_FragCoord.y / ${IZGARA_N}.0 * ALAN);
    if (havaOku(p.xz).a > 0.25) { cik = vec4(1.0); return; }
    float od = 0.0, s = 124.0, a = 70.0; for (int i = 0; i < 12; i++) { vec3 q = p + isikY * (s + a * 0.5); if (q.y > UST) break; od += kabaYogunluk(q, 0.6 + float(i) * 0.2) * a; s += a; a *= 1.27; }
    float us = 0.0; s = 30.0; a = 70.0; for (int i = 0; i < 6; i++) { vec3 q = p + vec3(0.0, s + a * 0.5, 0.0); if (q.y > UST) break; us += kabaYogunluk(q, 1.0) * a; s += a; a *= 1.4; }
    cik = vec4(exp(-od * sigma * 0.14), exp(-us * sigma * 0.14), 0.0, 1.0);
  }`;
const GOLGE_GLSL = BAS + YOGUNLUK_GLSL + /* glsl */`
  uniform vec3 isikY; uniform float boy; out vec4 cik;
  void main() {
    vec2 xz = gl_FragCoord.xy / boy * ALAN; float od = 0.0, a = (UST - TABAN) / 22.0; vec3 y = isikY / max(isikY.y, 0.05);
    for (int i = 0; i < 22; i++) { float h = (float(i) + 0.5) * a; od += kabaYogunluk(vec3(xz.x + y.x * h, TABAN + h, xz.y + y.z * h), 0.8) * a * length(y); }
    float g = exp(-od * sigma) * 0.86 + exp(-od * sigma * 0.12) * 0.14; cik = vec4(g, g, g, 1.0);
  }`;

const YURUT_GLSL = BAS + YOGUNLUK_GLSL + SIS_GLSL.replace('vec3 sisUygula', 'uniform float evren[8]; uniform float sisRenk[6];\n  vec3 sisUygula') + /* glsl */`
  layout(location = 0) out vec4 renkC; layout(location = 1) out vec4 yerC;
  uniform sampler3D isikG; uniform sampler2D mavi, sirusD, tepeD;
  uniform mat3 isin; uniform vec3 kam, isikY, isikR, ortamU, ortamA, yerR; uniform vec4 kaydir;   // kaydir: xy örnek kayması, z kat, w kare
  uniform vec2 boy, sirusK, ortuB; uniform float sirusM, pikselA; uniform sampler2D ortu;
  const float EGRI = 0.5 / ${YARICAP}.0, PI = 3.14159265;
  float hg(float m, float g) { float k = 1.0 + g * g - 2.0 * g * m; return (1.0 - g * g) / (k * sqrt(k)); }
  // eğri yer üzerinde ışının verilen yüksekliği kestiği iki uzaklık (küçük, büyük); kesmiyorsa 1e9
  vec2 kesis(float y0, float dy, float hedef) {
    float a = EGRI * (1.0 - dy * dy), c = y0 - hedef, d = dy * dy - 4.0 * a * c; if (d < 0.0) return vec2(1e9); float k = -0.5 * (dy + (dy >= 0.0 ? 1.0 : -1.0) * sqrt(d));
    float r1 = a > 1e-14 ? k / a : 1e9, r2 = abs(k) > 1e-9 ? c / k : 1e9; return vec2(min(r1, r2), max(r1, r2));
  }
  void main() {
    vec2 fp = (floor(gl_FragCoord.xy) * kaydir.z + kaydir.xy + 0.5) / boy * 2.0 - 1.0; vec3 y = isin * vec3(fp, 1.0); float egim = length(y); y /= egim;
    float gur = fract(texelFetch(mavi, ivec2(gl_FragCoord.xy) & 63, 0).r + kaydir.w * 0.61803399);
    vec2 gur2 = fract(vec2(texelFetch(mavi, ivec2(gl_FragCoord.xy + vec2(23.0, 41.0)) & 63, 0).r, texelFetch(mavi, ivec2(gl_FragCoord.xy + vec2(47.0, 11.0)) & 63, 0).r) + kaydir.w * vec2(0.75487767, 0.56984029));
    // katmana giriş ve çıkış
    vec2 ka = kesis(kam.y, y.y, ALT + 84.0), ku = kesis(kam.y, y.y, UST); float t0, t1;
    if (kam.y < ALT + 84.0) { t0 = ka.y; t1 = ku.y; }
    else if (kam.y > UST) { t0 = ku.x > 0.0 ? ku.x : 1e9; t1 = ka.x > 0.0 && ka.x < 1e8 ? ka.x : ku.y; }
    else { t0 = 0.0; t1 = ka.x > 0.0 && ka.x < 1e8 ? ka.x : ku.y; }
    t1 = min(t1, ${UZAK}.0); if (texelFetch(ortu, ivec2((fp * 0.5 + 0.5) * ortuB), 0).r * egim < t0) { renkC = vec4(0.0); yerC = vec4(0.0, 60.0, 0.0, 0.0); return; }   // önü bütünüyle kapalı
    float mu = dot(y, isikY), T = 1.0, agir = 0.0, agirT = 0.0, ilk = 1e6, yakinOd = 0.0, yerel = -1.0; vec3 C = vec3(0.0);
    // çok saçılma üç basamakla: her basamakta ışık daha derine iner, yön etkisi azalır
    vec3 faz = vec3(mix(hg(mu, 0.82), hg(mu, -0.22), 0.45), mix(hg(mu, 0.45), hg(mu, -0.12), 0.45), mix(hg(mu, 0.2), 1.0, 0.5)); faz.x = min(faz.x, 14.0);
    if (t0 < t1) {
      float yatay = max(length(y.xz), 1e-3), t = t0, ds = 12.0; bool taze = true;
      int dolu = 0; for (int i = 0; i < ADIM * 2; i++) {
        ds = clamp(t * KADEME, 13.0, 420.0) * (1.0 + float(i) * (0.7 / float(ADIM))) * (T < 0.45 ? T < 0.12 ? 2.2 : 1.5 : 1.0);   // bulutun içine girdikçe örnek az şey katar, adım açılır
        if (taze) { t += ds * gur; taze = false; }
        if (t >= t1) break;
        vec3 p = kam + y * t; p.y += t * t * EGRI * (1.0 - y.y * y.y); vec4 w = havaOku(p.xz);
        float h = p.y - TABAN, tepe = textureLod(tepeD, p.xz / ALAN, 0.0).r, atla = w.a > 0.04 ? w.a * 1000.0 / yatay : 0.0;
        if (h > tepe) { float inis = -(y.y + 2.0 * t * EGRI); atla = max(atla, min(630.0 / yatay, inis > 1e-4 ? (h - tepe) / inis : 1e6)); }
        if (atla > ds * 0.5) { t += atla; taze = true; continue; }
        float g = govde(w, h);
        if (g <= 0.0) { t += g < -0.45 ? ds * 2.0 : ds; continue; }   // adım yüzeye göre kısalırsa örnekler aynı yere yığılıp halka izi bırakır
        float lod = max(0.0, log2(t * pikselA / (ANA / ${ANA_N}.0))), n1 = anaOku(p, lod), s = g - bicim.x * (1.0 - n1);
        if (s > 0.0) {
          if (++dolu > ADIM) break; float lod2 = max(0.0, log2(t * pikselA / (INCE / ${INCE_N}.0))), yk = T > 0.3 ? 1.0 - smoothstep(500.0, 1600.0, t) : 0.0;   // yakın ayrıntı bulutun yalnız görünen kabuğunda okunur
          s = ayrinti(s, w, p, h, lod2 + 0.35, yk, max(0.0, log2(t * pikselA / (YAKIN / ${INCE_N}.0)) + 1.0));
          if (s > 0.0) {
            float d = yogunlasma(s, w, h) * smoothstep(${UZAK}.0, 58000.0, t) * mix(0.24, 1.0, smoothstep(0.0, 240.0, t));
            if (d > 0.002) {
              // güneşe doğru: yakın kıvrımlar birkaç örnekle, uzağı hazır ızgaradan. Işık geçirgenliği düştüyse önceki değer yeter
              float oyuk = smoothstep(0.2, 0.8, n1) * mix(0.55, 1.0, smoothstep(0.25, 0.8, kivrim));
              if (T > 0.18 || yerel < 0.0) {
                bool uzak = t > 10000.0; float od = 0.0; vec3 kay = (fract(vec3(gur, gur2) + float(i) * vec3(0.8191725, 0.6710436, 0.5497005)) - 0.5) * (ANA / ${ANA_N}.0) * exp2(floor(lod + 0.3));   // örgü aralığı kadar oynat: doğrusal ara değerin basamakları silinir
                for (int k = 0; k < 3; k++) {
                  vec2 u = uzak ? vec2(50.0, 122.0) : k == 0 ? vec2(11.0, 22.0) : k == 1 ? vec2(38.0, 36.0) : vec2(92.0, 64.0); vec3 q = p + isikY * u.x + kay; vec4 wq = havaOku(q.xz); float hq = q.y - TABAN, gq = govde(wq, hq);
                  if (gq > 0.0) { float sq = asinmis(gq, q, lod + 0.3); if (sq > 0.0) { if (k == 0) sq = ayrinti(sq, wq, q, hq, lod2 + 0.6, 0.0, 0.0); else sq -= inceGen(wq) * 0.33 * (1.0 - smoothstep(0.1, 0.55, sq) * 0.75); if (sq > 0.0) od += yogunlasma(sq, wq, hq) * u.y; } }
                  if (uzak || (k == 1 && t > 4500.0)) break;
                }
                yerel = od * sigma;
              }
              vec2 iz = textureLod(isikG, vec3(p.xz / ALAN, (p.y - ALT) / (UST - ALT) + (fract(gur * 5.37 + float(i) * 0.618) - 0.5) / ${IZGARA_K}.0), 0.0).rg; float od = yerel - log(max(iz.r, 0.003)) / 0.14; float us = -log(max(iz.g, 0.003)) / 0.14;
              float toz = mix(1.0 - 0.5 * exp(-(yerel + d) * 1.6), 1.0, clamp(mu * 0.7 + 0.45, 0.0, 1.0));   // Beer-Powder: güneşten yana bakınca kıvrım araları koyulur
              vec3 J = isikR * dot(faz * vec3(1.0, 0.52, 0.27), exp(-od * vec3(1.0, 0.3, 0.065))) * toz * mix(0.56, 1.0, oyuk);
              float yk2 = clamp(h / 900.0, 0.0, 1.0); J += ortamU * (0.28 + 0.72 * exp(-us * 0.22)) * (0.62 + 0.38 * yk2) * mix(0.62, 1.0, oyuk) + ortamA * exp(-us * 0.05) * 0.3 + yerR * exp(-h / 420.0);
              float od1 = d * sigma * ds, gec = exp(-od1), pay = T * (1.0 - gec); C += J * pay; T *= gec; agir += pay; agirT += pay * t; ilk = min(ilk, t); if (t < 70.0) yakinOd += od1;
              if (T < 0.02) { T = 0.0; break; }
            }
          }
        }
        t += ds;
      }
    }
    float a = agir, dm = agir > 1e-4 ? agirT / agir : 0.0;
    if (a > 1e-4) { if (T <= 0.0) { C /= a; a = 1.0; C *= a; } vec3 r = sisUygula(C / a, y * dm, kam.y); r = mix(r, vec3(sisRenk[0], sisRenk[1], sisRenk[2]), 1.0 - exp(-pow(dm / 62000.0, 2.0))); C = r * a; }
    // sirüs: yüksekte tek yaprak
    if (sirusM > 0.0 && T > 0.02 && y.y > -0.01) {
      float ts = kesis(kam.y, y.y, ${SIRUS_Y}.0).y;
      if (ts < 3e5) {
        vec2 q = (kam.xz + y.xz * ts + sirusK) / ${SIRUS_ALAN}.0; float egk = max(y.y + ts * 2.0 * EGRI, 0.03), ld = log2(ts * pikselA / sqrt(egk) / ${SIRUS_ALAN / SIRUS_N}.0);
        float n = textureLod(sirusD, q, max(ld, 0.0)).r; float od = n * sirusM / max(egk, 0.16) , ac = (1.0 - exp(-od)) * smoothstep(2.6e5, 6e4, ts);
        vec3 r = isikR * (0.34 + 0.2 * mix(hg(mu, 0.76), 1.0, 0.45)) + ortamU * 0.55; r = sisUygula(r, y * ts, kam.y); r = mix(r, vec3(sisRenk[0], sisRenk[1], sisRenk[2]), 1.0 - exp(-pow(ts / 95000.0, 2.0)));
        C += T * ac * r; float yeniA = 1.0 - T * (1.0 - ac); if (a < 0.02) { dm = ts; ilk = min(ilk, ts); } a = max(a, yeniA);
      }
    }
    renkC = vec4(C, a); yerC = vec4(dm * 0.001, min(ilk, 6e4) * 0.001, yakinOd / 70.0, 1.0);
  }`;

const KATMULL_GLSL = /* glsl */`
  vec4 katmull(sampler2D d, vec2 uv, vec2 boy) { // beş örnekle Catmull-Rom
    vec2 k = uv * boy, m = floor(k - 0.5) + 0.5, f = k - m, w0 = f * (-0.5 + f * (1.0 - 0.5 * f)), w1 = 1.0 + f * f * (-2.5 + 1.5 * f), w2 = f * (0.5 + f * (2.0 - 1.5 * f)), w3 = f * f * (-0.5 + 0.5 * f), w12 = w1 + w2, e = w2 / w12;
    vec2 a = (m - 1.0) / boy, b = (m + e) / boy, c = (m + 2.0) / boy; vec4 r = textureLod(d, vec2(b.x, a.y), 0.0) * (w12.x * w0.y) + textureLod(d, vec2(a.x, b.y), 0.0) * (w0.x * w12.y) + textureLod(d, b, 0.0) * (w12.x * w12.y) + textureLod(d, vec2(c.x, b.y), 0.0) * (w3.x * w12.y) + textureLod(d, vec2(b.x, c.y), 0.0) * (w12.x * w3.y);
    return r / (w12.x * w0.y + w0.x * w12.y + w12.x * w12.y + w3.x * w12.y + w12.x * w3.y);
  }`;

const BIRIKTIR_GLSL = BAS + KATMULL_GLSL + /* glsl */`
  layout(location = 0) out vec4 renkC; layout(location = 1) out vec4 yerC;
  uniform sampler2D yeni, yeniY, eski, eskiY; uniform mat3 isin, once; uniform vec3 fark; uniform vec4 kaydir; uniform vec2 boy, kBoy; uniform float gecmis, enCok;
  void main() {
    vec2 o = floor(gl_FragCoord.xy), k = (o - kaydir.xy) / kaydir.z + 0.5; ivec2 c = ivec2(floor(k)), son = ivec2(kBoy) - 1;
    if (texelFetch(yeniY, clamp(c, ivec2(0), son), 0).a < 0.5) { renkC = vec4(0.0); yerC = vec4(0.0, 60.0, 0.0, 0.0); return; }   // kapalı bölge: açılınca geçmişsiz başlar
    vec4 simdi = textureLod(yeni, k / kBoy, 0.0), t1 = vec4(0.0), t2 = vec4(0.0); vec3 yer = vec3(0.0); float ag = 0.0, tw = 0.0;   // komşuluk ağırlıkları sürekli: blok izi kalmaz
    vec2 l = vec2(c) + 0.5 - k; vec3 wx = l.x + vec3(-1.0, 0.0, 1.0), wy = l.y + vec3(-1.0, 0.0, 1.0); wx = exp(-0.85 * wx * wx); wy = exp(-0.85 * wy * wy);
    for (int j = 0; j < 3; j++) for (int i = 0; i < 3; i++) { ivec2 q = clamp(c + ivec2(i, j) - 1, ivec2(0), son); vec4 r = texelFetch(yeni, q, 0), z = texelFetch(yeniY, q, 0); float w = wx[i] * wy[j], g = (r.a + 1e-6) * w; t1 += r * w; t2 += r * r * w; tw += w; yer += z.xyz * g; ag += g; }
    t1 /= tw; t2 = sqrt(max(t2 / tw - t1 * t1, 0.0)); yer /= ag; vec2 uz = k - (vec2(c) + 0.5); float pay = exp(-2.2 * dot(uz, uz) * kaydir.z);
    float dm = yer.x > 0.0 ? yer.x * 1000.0 : 50000.0; vec3 y = normalize(isin * vec3((o + 0.5) / boy * 2.0 - 1.0, 1.0)), e = once * (y * dm + fark); vec2 eu = e.xy / e.z * 0.5 + 0.5;
    float n = 0.0; vec4 h = vec4(0.0); vec3 hy = yer;
    if (gecmis > 0.0 && e.z > 0.0 && all(greaterThan(eu, vec2(0.0))) && all(lessThan(eu, vec2(1.0)))) {
      h = max(katmull(eski, eu, boy), 0.0); vec4 z = textureLod(eskiY, eu, 0.0); n = z.w; hy = z.xyz; float hiz = length((eu - (o + 0.5) / boy) * boy);
      vec4 yar = t2 * 1.35 + 0.004, f = h - t1; float tas = max(max(abs(f.r) / yar.r, abs(f.g) / yar.g), max(abs(f.b) / yar.b, abs(f.a) / yar.a)); if (tas > 1.0) { h = t1 + f / tas; n *= mix(1.0, 0.45, clamp((tas - 1.0) * 0.5, 0.0, 1.0)); }
      n = min(n, mix(enCok, enCok * 0.55, clamp(hiz / 24.0, 0.0, 1.0)));
    }
    simdi = mix(mix(t1, simdi, 0.35), simdi, smoothstep(0.5, 3.0, n));   // geçmişi kısa pikselde komşulardan süz
    float u = pay / (n + pay), v = max(u, 0.12), ws = v * (t1.a + 1e-4), wh = (1.0 - v) * (h.a + 1e-5); renkC = mix(h, simdi, u); yerC = vec4(mix(hy, yer, ws / (ws + wh)), n + pay);
  }`;

/** Birleştirme çekirdeği: bulutu sahnenin üstüne koyar. uz: metre cinsinden sahne uzaklığı, gökyüzünde 1e6'dan büyük. q: ekran yeri + izdüşüm kaydırması, vec2(P[8], P[9]) / 2 */
export const BULUT_GLSL = KATMULL_GLSL + /* glsl */`
  vec4 bulutOku(sampler2D renk, sampler2D yer, float uz, vec2 q, vec2 boy) {   // önce uzaklık okunur: buluttan yakın yüzeyde renge hiç bakılmaz
    vec3 z = textureLod(yer, q, 0.0).xyz; float ilk = z.y * 1000.0, yk = z.z > 0.0 ? 1.0 - exp(-z.z * min(uz, 70.0)) : 0.0; if (uz <= ilk && yk <= 0.0) return vec4(0.0);
    if (textureLod(renk, q, 0.0).a < 1e-4) return vec4(0.0); vec4 r = max(katmull(renk, q, boy), 0.0); r.a = min(r.a, 1.0); if (uz > 1e6) return r;
    return r * (uz < 70.0 ? min(yk / max(r.a, 1e-4), 1.0) : min(max(uz <= ilk ? 0.0 : 1.0 - exp((ilk - uz) / max(z.x * 1000.0 - ilk, 25.0)), yk), 1.0));   // o uzaklığa kadar olan bulutun payı
  }`;

// Hangi bölgede gökyüzü var: 8x8 pikselin en uzağı (yarım boy derinlikten 4x4 okuma), sonra çevresindeki 5x5 gözün en uzağı; ağacın yaprakları arasındaki delik de sayılır.
const ORTU = 8, ORTU_GLSL = BAS + `uniform sampler2D uzak; out vec4 cik; void main() { ivec2 o = ivec2(gl_FragCoord.xy) * ${ORTU / 2}, son = textureSize(uzak, 0) / ivec2(1, 2) - 1; float e = 0.0; for (int j = 0; j < ${ORTU / 2}; j++) for (int i = 0; i < ${ORTU / 2}; i++) e = max(e, texelFetch(uzak, min(o + ivec2(i, j), son), 0).r); cik = vec4(min(e, 6e4)); }`;
const ORTU2_GLSL = BAS + 'uniform sampler2D uzak; out vec4 cik; void main() { ivec2 o = ivec2(gl_FragCoord.xy), son = textureSize(uzak, 0) - 1; float e = 0.0; for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) e = max(e, texelFetch(uzak, clamp(o + ivec2(i, j), ivec2(0), son), 0).r); cik = vec4(e); }';
/** Yere düşen bulut gölgesi: malzemelere eklenecek parça. bulutGolge {doku}, bulutGolgeA (kayma x, kayma z, 1/alan, güç), bulutGolgeY (ışık eğimi x, z) */
export const BULUT_GOLGE_GLSL = /* glsl */`
  uniform sampler2D bulutGolge; uniform vec4 bulutGolgeA; uniform vec2 bulutGolgeY;
  float bulutGolgesi(vec3 dunya) { vec2 q = dunya.xz + bulutGolgeY * max(${TABAN}.0 - dunya.y, 0.0) - bulutGolgeA.xy; return mix(1.0, texture2D(bulutGolge, q * bulutGolgeA.z).r, bulutGolgeA.w); }`;

/* ---------- sınıf ---------- */
const yum = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
const HAVA = {                                   // bicim: ana aşındırma, ayrıntı aşındırma, kenar yumuşaklığı, tepe üssü
  acik: { bicim: [0.6, 0.3, 0.075, 2.4], sigma: 0.052, sirus: 0.34 },
  puslu: { bicim: [0.6, 0.34, 0.1, 2.4], sigma: 0.04, sirus: 0.42 },
  bulutlu: { bicim: [0.55, 0.26, 0.1, 3.2], sigma: 0.042, sirus: 0.2 }
};

export class HacimBulut {
  constructor(cizer, ayar = {}) {
    this.cizer = cizer; this.adim = Math.round(ayar.bulutAdim || 96); this.olcek = ayar.bulutOlcek || 0.5; this.kat = ayar.bulutKat || 2; this.tohum = ayar.bulutTohum || 1071; this.sakla = !!ayar.bulutSakla; this.ruzgar = new THREE.Vector2(7.5, -3.2);
    this.kare = 0; this.gecmis = false; this.izKatman = 99; this.hazir = false; this.zaman = 0; this.kayma = new THREE.Vector2(); this.onceKayma = new THREE.Vector2(); this.onceKonum = new THREE.Vector3();
    this.sahne = new THREE.Scene(); this.sahne.matrixWorldAutoUpdate = false; this.goz = new THREE.OrthographicCamera(); this.goz.matrixWorldAutoUpdate = false;
    const uc = new THREE.BufferGeometry(); uc.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); this.ag = new THREE.Mesh(uc); this.ag.frustumCulled = false; this.sahne.add(this.ag);
    const kup = (n, b, bicim) => { const h = new THREE.WebGL3DRenderTarget(n, n, n, { format: bicim, type: THREE.UnsignedByteType, depthBuffer: false, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true }); h.texture.wrapS = h.texture.wrapT = h.texture.wrapR = THREE.RepeatWrapping; h.texture.mipmapsAutoUpdate = false; h.texture.name = b; return h; };
    this.ana = kup(ANA_N, 'bulut ana', THREE.RedFormat); this.ince = kup(INCE_N, 'bulut ince', THREE.RGFormat);
    this.sirus = new THREE.WebGLRenderTarget(SIRUS_N, SIRUS_N, { format: THREE.RedFormat, type: THREE.UnsignedByteType, depthBuffer: false, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
    this.izgara = new THREE.WebGL3DRenderTarget(IZGARA_N, IZGARA_N, IZGARA_K, { format: THREE.RGFormat, type: THREE.UnsignedByteType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); this.izgara.texture.wrapS = this.izgara.texture.wrapT = THREE.RepeatWrapping; this.izgara.texture.wrapR = THREE.ClampToEdgeWrapping;
    this.golgeH = new THREE.WebGLRenderTarget(1024, 1024, { format: THREE.RedFormat, depthBuffer: false, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
    this.golge = { doku: this.golgeH.texture, uniforms: { bulutGolge: { value: this.golgeH.texture }, bulutGolgeA: { value: new THREE.Vector4(0, 0, 1 / ALAN, 1) }, bulutGolgeY: { value: new THREE.Vector2() } } };
    const V = (...d) => ({ value: d.length === 4 ? new THREE.Vector4(...d) : d.length === 3 ? new THREE.Vector3(...d) : new THREE.Vector2(...d) }), u = this.u = {
      havaD: { value: null }, tepeD: { value: null }, anaG: { value: this.ana.texture }, inceG: { value: this.ince.texture }, isikG: { value: this.izgara.texture }, sirusD: { value: this.sirus.texture }, mavi: { value: maviGurultu() },
      bicim: V(0.6, 0.3, 0.08, 2), sigma: { value: 0.05 }, kabarma: V(0, 0, 0), katman: { value: 0 }, boy: V(1, 1), isikY: V(0, 1, 0), isikR: V(1, 1, 1), ortamU: V(1, 1, 1), ortamA: V(1, 1, 1), yerR: V(0, 0, 0),
      isin: { value: new THREE.Matrix3() }, kam: V(0, 0, 0), kaydir: V(0, 0, 2, 0), sirusK: V(0, 0), sirusM: { value: 0.3 }, pikselA: { value: 0.002 }, evren: { value: evren }, sisRenk: { value: sisRenk },
      yeni: { value: null }, yeniY: { value: null }, eski: { value: null }, eskiY: { value: null }, once: { value: new THREE.Matrix3() }, fark: V(0, 0, 0), kBoy: V(1, 1), gecmis: { value: 0 }, enCok: { value: 9 }, uzak: { value: null }, ortu: { value: null }, ortuB: V(1, 1) };
    const mal = (f, defines = {}, ek = {}) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: KOSE, fragmentShader: f, defines, uniforms: { ...u, ...ek }, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
    const tek = b => ({ boy: { value: b }, uc: { value: 4 } });
    this.m = { ana: mal(ANA_GLSL, {}, tek(ANA_N)), ince: mal(INCE_GLSL, {}, tek(INCE_N)), sirus: mal(SIRUS_GLSL, {}, tek(SIRUS_N)), isik: mal(ISIK_GLSL), golge: mal(GOLGE_GLSL, {}, tek(1024)),
      yurut: mal(YURUT_GLSL, { ADIM: this.adim, KADEME: (0.0125 * Math.sqrt(96 / this.adim)).toFixed(5) }), biriktir: mal(BIRIKTIR_GLSL), ortu: mal(ORTU_GLSL), ortu2: mal(ORTU2_GLSL) };
    this.gen = this.yuk = 0;
  }

  /** Gölgelendiricileri arka planda derler, gürültüleri üretir. Yükleme sırasında beklenirse ilk kare takılmaz. */
  async hazirla() { const s = this._sakla(), t = new THREE.Scene(); for (const k in this.m) { const a = new THREE.Mesh(this.ag.geometry, this.m[k]); a.frustumCulled = false; t.add(a); } this.cizer.setRenderTarget(this.golgeH); const soz = this.cizer.compileAsync(t, this.goz); this._geri(s); await soz; this._uret(); }
  _sakla() { const c = this.cizer; return [c.getRenderTarget(), c.getActiveCubeFace(), c.getActiveMipmapLevel(), c.autoClear, c.shadowMap.autoUpdate, c.shadowMap.needsUpdate]; }
  _geri(s) { const c = this.cizer; c.setRenderTarget(s[0], s[1], s[2]); c.autoClear = s[3]; c.shadowMap.autoUpdate = s[4]; c.shadowMap.needsUpdate = s[5]; }
  _gec(malzeme, hedef, katman = 0) { this.ag.material = malzeme; this.cizer.setRenderTarget(hedef, katman); this.cizer.render(this.sahne, this.goz); }
  _uret() {
    if (this.hazir) return; const s = this._sakla(), c = this.cizer; c.autoClear = false; c.shadowMap.autoUpdate = false;
    for (const [h, m] of [[this.ana, this.m.ana], [this.ince, this.m.ince]]) for (let i = 0; i < h.depth; i++) { this.u.katman.value = i; h.texture.mipmapsAutoUpdate = i === h.depth - 1; this._gec(m, h, i); }
    this._gec(this.m.sirus, this.sirus); this._geri(s); this.hazir = true;
  }

  boyut(gen, yuk) {
    gen = Math.max(1, Math.round(gen)); yuk = Math.max(1, Math.round(yuk)); if (gen === this.gen && yuk === this.yuk) return; this.gen = gen; this.yuk = yuk; for (const h of [this.hYeni, this.hA, this.hB, this.hO, this.hO2]) h?.dispose();
    const g = this.bGen = Math.max(8, Math.ceil(gen * this.olcek)), y = this.bYuk = Math.max(8, Math.ceil(yuk * this.olcek)), ort = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false };
    this.kGen = Math.ceil(g / this.kat); this.kYuk = Math.ceil(y / this.kat); this.hYeni = new THREE.WebGLRenderTarget(this.kGen, this.kYuk, { ...ort, count: 2 }); this.hA = new THREE.WebGLRenderTarget(g, y, { ...ort, count: 2 }); this.hB = new THREE.WebGLRenderTarget(g, y, { ...ort, count: 2 }); const o = { ...ort, format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }; this.hO = new THREE.WebGLRenderTarget(Math.ceil(gen / ORTU), Math.ceil(yuk / ORTU), o); this.hO2 = new THREE.WebGLRenderTarget(this.hO.width, this.hO.height, o); this.u.ortuB.value.set(gen / ORTU, yuk / ORTU); this.gecmis = false;
  }

  saatKur(g, hava = 'acik') {
    const h = HAVA[hava] || HAVA.acik, u = this.u, y = g.gunes.y, ayMi = y < -0.085; this.hava = hava;
    if (this.haritaAd !== hava) { this._haritaSil(); this.haritaAd = hava; const t = u.havaD.value = havaHaritasi(hava, this.tohum, h.bicim[3]); u.tepeD.value = t.userData.tepe; if (!this.sakla) t.onUpdate = () => { t.image.data = null; }; }   // karta yüklenince ana bellekteki kopya bırakılır
    u.bicim.value.set(...h.bicim); u.sigma.value = h.sigma; u.sirusM.value = h.sirus;
    // ışık: bulut yüksekte olduğu için güneş ufkun biraz altındayken de kızıl aydınlanır; sonra ay ışığı
    const L = u.isikY.value.copy(ayMi ? g.isik : g.gunes); if (L.y < 0.035) { L.y = 0.035; } L.normalize();
    const r = new THREE.Color(), kir = new THREE.Color('#ff5a3c'), tur = new THREE.Color('#ff9a4a'), sar = new THREE.Color('#ffd9a0'), gun = new THREE.Color('#fff4e4');
    r.copy(kir).lerp(tur, yum(-0.06, 0.03, y)).lerp(sar, yum(0.03, 0.2, y)).lerp(gun, yum(0.14, 0.42, y)); let guc = 3.1 / Math.PI * yum(-0.1, 0.16, y) * 0.6; if (ayMi) { r.copy(g.isikRenk); guc = 0.5 / Math.PI * yum(-0.085, -0.17, y); }
    u.isikR.value.set(r.r * guc, r.g * guc, r.b * guc);
    const gd = g.gunduz, A = u.ortamU.value, ust = g.gokUst, uf = g.ufuk; A.set(ust.r * 0.55 + uf.r * 0.45, ust.g * 0.55 + uf.g * 0.45, ust.b * 0.55 + uf.b * 0.45); const p = A.dot(new THREE.Vector3(0.2126, 0.7152, 0.0722)); A.lerp(new THREE.Vector3(p, p, p), 0.3 * gd).multiplyScalar(0.62 + 0.1 * gd); u.ortamA.value.set(uf.r, uf.g, uf.b).multiplyScalar(0.5);
    const yk = Math.max(g.gunes.y, 0) * gd; u.yerR.value.set(g.yer.r * 0.16 * yk + g.gece * 0.012, g.yer.g * 0.16 * yk + g.gece * 0.0085, g.yer.b * 0.16 * yk + g.gece * 0.0055);
    this.golge.uniforms.bulutGolgeY.value.set(L.x / Math.max(L.y, 0.05), L.z / Math.max(L.y, 0.05)); this.golge.uniforms.bulutGolgeA.value.w = ayMi ? 0.5 : yum(0.03, 0.16, y); this.izKatman = 0; this.tazele = 6; this.golgeYeni = true;
  }

  _haritaSil() { this.u.havaD.value?.dispose(); this.u.tepeD.value?.dispose(); }

  /** Işık ızgarasının katmanlarını kareler arasına yayarak yeniler */
  _izgaraYenile(n) { for (; n > 0 && this.izKatman < IZGARA_K; n--) { this.u.katman.value = this.izKatman; this._gec(this.m.isik, this.izgara, this.izKatman++); } if (this.golgeYeni) { this._gec(this.m.golge, this.golgeH); this.golgeYeni = false; } }

  /** uzaklikDokusu: bakış doğrultusunda metre cinsinden uzaklık; alt yarısı yarım boy sahnedir (goruntu.js gKat) */
  ciz(kam, uzaklikDokusu, zaman = 0) {
    if (!this.hYeni || !this.u.havaD.value) return; if (!this.hazir) this._uret();
    const c = this.cizer, s = this._sakla(), u = this.u; c.autoClear = false; c.shadowMap.autoUpdate = false;
    this._izgaraYenile(this.gecmis ? 8 : IZGARA_K);
    const e = kam.matrixWorld.elements, P = kam.projectionMatrix.elements, I = u.isin.value, x = e[12], yk = e[13], z = e[14], sar = a => a - Math.round(a / ALAN) * ALAN;
    // ışın = X*ndc.x + Y*ndc.y + Z. İzdüşümün piksel altı kaydırması (P[8], P[9]) burada yok sayılır: birikim kaydırmasız durur, birleştirme düzeltir
    const ax = 1 / P[0], ay = 1 / P[5]; I.set(e[0] * ax, e[4] * ay, -e[8], e[1] * ax, e[5] * ay, -e[9], e[2] * ax, e[6] * ay, -e[10]);
    const kx = this.ruzgar.x * zaman, kz = this.ruzgar.y * zaman; u.kam.value.set(sar(x - kx), yk, sar(z - kz)); u.kabarma.value.set(0, zaman * 1.1 % ALAN, 0); u.sirusK.value.set((x - u.kam.value.x) + zaman * 14, (z - u.kam.value.z) - zaman * 5); u.sirusK.value.set(u.sirusK.value.x % SIRUS_ALAN, u.sirusK.value.y % SIRUS_ALAN);
    this.golge.uniforms.bulutGolgeA.value.x = sar(kx); this.golge.uniforms.bulutGolgeA.value.y = sar(kz);
    const sira = this.kat === 2 ? [[0, 0], [1, 1], [1, 0], [0, 1]][this.kare & 3] : [0, 0]; u.kaydir.value.set(sira[0], sira[1], this.kat, this.kare % 1024); u.boy.value.set(this.bGen, this.bYuk); u.kBoy.value.set(this.kGen, this.kYuk); u.pikselA.value = 2 * ay / this.bYuk * 0.8;
    u.uzak.value = uzaklikDokusu; this._gec(this.m.ortu, this.hO); u.uzak.value = this.hO.texture; this._gec(this.m.ortu2, this.hO2); u.ortu.value = this.hO2.texture;
    this._gec(this.m.yurut, this.hYeni);
    // önceki kareye izdüşüm
    const f = u.fark.value.set(x - this.onceKonum.x - (kx - this.onceKayma.x), yk - this.onceKonum.y, z - this.onceKonum.z - (kz - this.onceKayma.y)); if (f.lengthSq() > 700 * 700) this.gecmis = false;
    if (this.tazele > 0) { this.tazele--; u.enCok.value = 2; } else u.enCok.value = 9;
    u.yeni.value = this.hYeni.textures[0]; u.yeniY.value = this.hYeni.textures[1]; u.eski.value = this.hB.textures[0]; u.eskiY.value = this.hB.textures[1]; u.gecmis.value = this.gecmis ? 1 : 0; this._gec(this.m.biriktir, this.hA);
    u.once.value.set(e[0] * P[0], e[1] * P[0], e[2] * P[0], e[4] * P[5], e[5] * P[5], e[6] * P[5], -e[8], -e[9], -e[10]);
    this.onceKonum.set(x, yk, z); this.onceKayma.set(kx, kz); this.gecmis = true; this.kare++;
    this.son = this.hA; this.hA = this.hB; this.hB = this.son; this._geri(s);
  }

  /** Biriktirilmiş bulut ve uzaklığı (x: ağırlıklı uzaklık km, y: ilk karşılaşma km, z: yakın yoğunluk 1/m) */
  get ham() { return this.son?.textures[0]; }
  get derinlik() { return this.son?.textures[1]; }
  bosalt() { for (const h of [this.ana, this.ince, this.sirus, this.izgara, this.golgeH, this.hYeni, this.hA, this.hB, this.hO, this.hO2]) h?.dispose(); for (const k in this.m) this.m[k].dispose(); this._haritaSil(); this.u.mavi.value.dispose(); }
}
