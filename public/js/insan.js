// Gezinen insanlar: tek geometri, tek çizim. Kol ve bacak salınımı köşe gölgelendiricisinde yapılır.
// parça numarası: 0 gövde | 1-2 bacaklar | 3-4 kollar | 5 etek/pardösü | 6 saç ya da başörtüsü | 7 ten | 8 ayakkabı (sol) | 9 ayakkabı (sağ) | 10 ceket yakası gölgesi
import * as THREE from 'three';
import { tuval } from './ortak.js';
/** Işıklı meydanda (bosna.js) gece kişilere düşen ışık, 0–1: oyuncu meydandan uzaklaşınca söner */
export const meydanIsik = { value: 0 };

/** az: uzaktan bakılan yalın biçim (kişi başına ~130 üçgen; tam biçim ~1370) */
function parcalar(az = false) {
  const p = [], n = [], no = [], ek = (g, k) => { g = g.index ? g.toNonIndexed() : g; const a = g.attributes.position, b = g.attributes.normal; for (let i = 0; i < a.count; i++) { p.push(a.getX(i), a.getY(i), a.getZ(i)); n.push(b.getX(i), b.getY(i), b.getZ(i)); no.push(k); } };
  // profil: [y, genişlik, derinlik, z kayması]; halkalar arası yüzey
  const boru = (halka, k, x = 0, dilim = 9) => {
    if (az) { if (k > 7) return; halka = [halka[0], k ? halka.at(-1) : halka[4]]; dilim = 4; }
    const g = new THREE.BufferGeometry(), q = [], ix = []; halka.forEach(([y, w, d, z = 0, xk = 0]) => { for (let i = 0; i < dilim; i++) { const a = i / dilim * Math.PI * 2; q.push(x + xk + Math.cos(a) * w / 2, y, z + Math.sin(a) * d / 2); } });
    for (let j = 0; j < halka.length - 1; j++) for (let i = 0; i < dilim; i++) { const a = j * dilim + i, b = j * dilim + (i + 1) % dilim, c = a + dilim, d = b + dilim; ix.push(a, c, b, b, c, d); }
    const u = halka.length - 1; for (const [r, ters] of [[0, false], [u, true]]) { const m = q.length / 3, h = halka[r]; q.push(x + (h[4] || 0), h[0], h[3] || 0); for (let i = 0; i < dilim; i++) { const a = r * dilim + i, b = r * dilim + (i + 1) % dilim; ters ? ix.push(m, b, a) : ix.push(m, a, b); } }
    g.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); g.setIndex(ix); g.computeVertexNormals(); ek(g, k);
  };
  boru([[0.93, 0.32, 0.21], [1.06, 0.3, 0.2], [1.22, 0.37, 0.23, 0.01], [1.36, 0.41, 0.23, 0.005], [1.43, 0.36, 0.18, 0], [1.48, 0.15, 0.13, -0.005]], 0, 0, 12);        // gövde
  for (const [s, b, k, a] of [[-1, 1, 3, 8], [1, 2, 4, 9]]) {
    boru([[0.07, 0.1, 0.12, -0.01], [0.28, 0.12, 0.13, -0.015], [0.5, 0.13, 0.14], [0.75, 0.165, 0.18], [0.95, 0.17, 0.2]], b, s * 0.09, 8);                                   // bacak
    boru([[0.0, 0.09, 0.25, 0.05], [0.05, 0.095, 0.25, 0.05], [0.09, 0.09, 0.13, 0]], a, s * 0.09, 8);                                                                         // ayakkabı
    boru([[0.86, 0.07, 0.075, 0.03, s * 0.045], [1.08, 0.085, 0.09, 0.01, s * 0.035], [1.3, 0.105, 0.11, 0, s * 0.01], [1.42, 0.1, 0.12, 0, -s * 0.01], [1.45, 0.05, 0.07, 0, -s * 0.03]], k, s * 0.215, 7); // kol
    boru([[0.77, 0.045, 0.075, 0.04, s * 0.048], [0.87, 0.06, 0.06, 0.03, s * 0.045]], k + 10, s * 0.215, 6);                                                                  // el
  }
  boru([[0.32, 0.46, 0.4], [0.6, 0.4, 0.33], [0.95, 0.35, 0.25], [1.12, 0.33, 0.23]], 5, 0, 12);
  boru([[1.45, 0.1, 0.1], [1.54, 0.1, 0.11, 0.01], [1.57, 0.13, 0.16, 0.02], [1.65, 0.155, 0.19, 0.015], [1.73, 0.13, 0.17, 0.005]], 7, 0, 9);                                  // boyun + baş
  boru([[1.56, 0.12, 0.09, -0.06], [1.66, 0.175, 0.16, -0.025], [1.74, 0.165, 0.19, -0.008], [1.78, 0.09, 0.11, -0.01]], 6, 0, 9);                                              // saç
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('parca', new THREE.Float32BufferAttribute(no, 1)); return g;
}

const GIYSI = ['#2c3340', '#4a3b32', '#6e6a62', '#8a2f2a', '#25405c', '#3d4a3a', '#b9b2a4', '#1e1e22', '#7c5c43', '#56677a', '#c9c4ba', '#40333f', '#d8d2c6', '#5a2632'];

/** sayi kişilik örnekli ağ. ag.userData.zaman.value saniye olarak ilerletilir. */
export function insanlar(sayi, r) {
  const g = parcalar(), k = new Float32Array(sayi * 3); for (let i = 0; i < sayi; i++) { k[i * 3] = r() * 100; k[i * 3 + 1] = 1; k[i * 3 + 2] = r() < 0.42 ? 1 + r() : 0; }
  g.setAttribute('kisi', new THREE.InstancedBufferAttribute(k, 3)); const zaman = { value: 0 }, m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }); m.name = 'insan';
  m.onBeforeCompile = s => {
    s.uniforms.zamanK = zaman; s.uniforms.sMeydan = meydanIsik;
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute float parca; attribute vec3 kisi; uniform float zamanK; varying vec3 vKisi;
      void salla(inout vec3 p, float a, float y) { float c = cos(a), s = sin(a); p.y -= y; p.yz = vec2(p.y * c - p.z * s, p.y * s + p.z * c); p.y += y; }
      float salinim() { return kisi.y > 0.05 ? sin(zamanK * 5.4 * kisi.y + kisi.x) * min(kisi.y, 1.2) : 0.0; }
      void yuru(inout vec3 p) { float n = parca, s = salinim(); if (n == 1.0 || n == 8.0) salla(p, s * 0.42, 0.93); else if (n == 2.0 || n == 9.0) salla(p, -s * 0.42, 0.93); else if (n == 3.0 || n == 13.0) salla(p, -s * 0.36 + 0.04, 1.42); else if (n == 4.0 || n == 14.0) salla(p, s * 0.36 + 0.04, 1.42); else if (n == 5.0) p.z += s * 0.05 * (1.1 - p.y); }`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normal; { vec3 o = vec3(0.0, 0.93, 0.0); vec3 a = o + normal, b = o; yuru(a); yuru(b); objectNormal = normalize(a - b); }')
      .replace('#include <begin_vertex>', `vec3 transformed = position; if (parca == 5.0 && kisi.z < 1.0) transformed = vec3(0.0, 1.0, 0.0); if (parca == 6.0 && kisi.z >= 1.0) { transformed = (transformed - vec3(0.0, 1.62, 0.0)) * vec3(1.14, 1.0, 1.1) + vec3(0.0, 1.62, 0.0); if (position.y < 1.6) { transformed.y -= 0.13; transformed.x *= 1.5; } } /* 0,5: uzun saçlı kadın (kariyer-kisi.js) */ if (parca == 6.0 && kisi.z > 0.4 && kisi.z < 0.6 && position.y < 1.64) { transformed.y -= 0.2; transformed.x *= 1.12; } yuru(transformed); transformed *= 0.93 + fract(kisi.x * 3.7) * 0.13;`)
      .replace('#include <color_vertex>', `#include <color_vertex>
      { float f = fract(kisi.x * 7.13); vec3 kis = vec3(1.0); if (parca == 1.0 || parca == 2.0) kis = kisi.z >= 1.0 ? vec3(0.03) : f < 0.45 ? vec3(0.035, 0.05, 0.085) : f < 0.75 ? vec3(0.03) : vec3(0.19, 0.155, 0.11); else if (parca == 7.0 || parca > 12.0) kis = mix(vec3(0.5, 0.29, 0.19), vec3(0.62, 0.4, 0.28), f); else if (parca == 8.0 || parca == 9.0) kis = vec3(0.025); else if (parca == 6.0) kis = kisi.z >= 1.0 ? mix(vec3(0.42, 0.37, 0.33), vec3(0.24, 0.07, 0.1), step(0.5, f)) : mix(vec3(0.018, 0.013, 0.01), vec3(0.16, 0.15, 0.14), step(0.8, f)); else kis = vColor.rgb; vKisi = kis; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vKisi; uniform float sMeydan;').replace('#include <color_fragment>', 'diffuseColor.rgb = vKisi;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.76, 0.5) * sMeydan * 0.42;');
  };
  const ag = new THREE.InstancedMesh(g, m, sayi), c = new THREE.Color(); for (let i = 0; i < sayi; i++) ag.setColorAt(i, c.set(GIYSI[r() * GIYSI.length | 0])); 
  const ga = parcalar(true); ga.setAttribute('kisi', g.getAttribute('kisi')); const uzak = new THREE.InstancedMesh(ga, m, sayi); uzak.instanceMatrix = ag.instanceMatrix; uzak.instanceColor = ag.instanceColor; uzak.frustumCulled = false; uzak.visible = false;
  ag.userData = { zaman, kisi: k, uzak }; return ag;
}


// ================= PİLOT: yakından bakılan tek kişi =================
// Jetten inen oyuncu: oyuncunun renginde uçuş tulumu, boyunda can yeleği, koşum kayışları, kask ve koyu vizör.
// Gövde yumuşak birleşen kapsüllerden bir kez örülür; 19 kemikle hareket eder, adımı gidilen yola bağlıdır.
// Model: ileri -Z, sağ +X, yukarı +Y; başlangıç ayakların arasında, yerde. Kollar örülürken açıktır (38°), duruşta iner.
const PI = Math.PI, sikis = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, kar = (a, b, t) => a + (b - a) * t, yum = (a, b, v) => { v = sikis((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const KOL_ACI = 0.663, KS = Math.sin(KOL_ACI), KC = Math.cos(KOL_ACI), OMUZ = [0.188, 1.432, 0.012], KOL_UST = 0.288, KOL_ALT = 0.262;
// kemik: [ad, üst kemik, x, y, z]; sol (-x) önce
const KEMIK = [['kok', -1, 0, 0.965, 0], ['bel', 0, 0, 1.08, 0.004], ['gogus', 1, 0, 1.27, 0.008], ['boyun', 2, 0, 1.485, 0.014], ['bas', 3, 0, 1.575, 0.006]];
for (const s of [-1, 1]) KEMIK.push(['omuz', 2, s * OMUZ[0], OMUZ[1], OMUZ[2]], ['dirsek', KEMIK.length, s * (OMUZ[0] + KS * KOL_UST), OMUZ[1] - KC * KOL_UST, OMUZ[2]], ['el', KEMIK.length + 1, s * (OMUZ[0] + KS * (KOL_UST + KOL_ALT)), OMUZ[1] - KC * (KOL_UST + KOL_ALT), OMUZ[2]]);
for (const s of [-1, 1]) KEMIK.push(['kalca', 0, s * 0.095, 0.93, 0], ['diz', KEMIK.length, s * 0.1, 0.505, -0.012], ['bilek', KEMIK.length + 1, s * 0.106, 0.088, 0.02], ['parmak', KEMIK.length + 2, s * 0.111, 0.024, -0.112]);
const K = { kok: 0, bel: 1, gogus: 2, boyun: 3, bas: 4, omuz: [5, 8], dirsek: [6, 9], el: [7, 10], kalca: [11, 15], diz: [12, 16], bilek: [13, 17], parmak: [14, 18] };

// ---- biçim: uzaklık alanı ----
const kapsul = (x, y, z, a, b, c, d, e, f, ra, rb) => { const ux = d - a, uy = e - b, uz = f - c, px = x - a, py = y - b, pz = z - c, t = sikis((px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz)), X = px - ux * t, Y = py - uy * t, Z = pz - uz * t; return Math.sqrt(X * X + Y * Y + Z * Z) - ra - (rb - ra) * t; };
const top = (x, y, z, a, b, c, r) => Math.sqrt((x - a) ** 2 + (y - b) ** 2 + (z - c) ** 2) - r;
const elips = (x, y, z, a, b, c, p, q, r) => { x = (x - a) / p; y = (y - b) / q; z = (z - c) / r; const u = Math.sqrt(x * x + y * y + z * z); return (u - 1) * Math.min(p, q, r) * (u > 1 ? 1 : 1.1); };
const kutuc = (x, y, z, a, b, c, p, q, r, k) => { x = Math.abs(x - a) - p + k; y = Math.abs(y - b) - q + k; z = Math.abs(z - c) - r + k; return Math.hypot(Math.max(x, 0), Math.max(y, 0), Math.max(z, 0)) + Math.min(Math.max(x, y, z), 0) - k; };
const bir = (a, b, k) => { const h = k - Math.abs(a - b); return h > 0 ? Math.min(a, b) - h * h / k * 0.25 : Math.min(a, b); }, kes = (a, b, k) => -bir(-a, -b, k), tepe = (v, m, g) => Math.exp(-(((v - m) / g) ** 2));
let dG = 9, dK = 9, dB = 9;                          // son hesapta gövde, kol, bacak uzaklığı: deri ağırlıkları bunlardan çıkar
/** Kol boyunca yer (omuzdan metre) */
const kolYolu = (x, y) => (x - OMUZ[0]) * KS - (y - OMUZ[1]) * KC;
/** Tulum. İki yan aynıdır; kıvrımlar yana göre değişir */
function tulum(x, y, z) {
  const s = x / Math.sqrt(x * x + 0.0006), X = Math.abs(x); dG = dK = dB = 9;
  if (y > 0.8) { const Q = Math.sqrt(x * x + 0.0011);   // ortada kat izi kalmasın
    let g = kapsul(X, y, z * 1.08, 0, 0.972, 0.01, 0.074, 0.966, 0.01, 0.108, 0.098); g = bir(g, top(Q, y, z, 0.072, 0.928, 0.042, 0.079), 0.05);
    g = bir(g, kapsul(X, y, z * 1.26, 0, 1.05, 0.006, 0.02, 1.2, 0.004, 0.139, 0.149), 0.07); g = bir(g, kapsul(Q, y, z * 1.2, 0.058, 1.27, 0.008, 0.074, 1.365, 0.012, 0.127, 0.115), 0.07);
    g = bir(g, kapsul(Q, y, z, 0.05, 1.438, 0.016, 0.165, 1.43, 0.014, 0.058, 0.055), 0.06); g = bir(g, kapsul(Q, y, z, 0.03, 1.485, 0.024, 0.13, 1.445, 0.02, 0.046, 0.042), 0.05); g = bir(g, kapsul(X, y, z, 0, 1.45, 0.018, 0, 1.528, 0.008, 0.066, 0.062), 0.03);
    g -= 0.0042 * Math.sin(y * 92 + X * 21 + Math.sin(z * 17 + s) * 1.4) * tepe(y, 1.055, 0.05) + 0.0032 * Math.sin((X * 0.8 - y) * 74 + s * 1.3) * tepe(y, 0.925, 0.045) * yum(0.09, -0.02, z) + 0.0026 * Math.sin(X * 46 + y * 31 + s * 2.1) * tepe(y, 1.3, 0.09); dG = g;
  }
  if (y > 0.84 && X > 0.1) {
    const t = kolYolu(X, y), a = OMUZ[0], b = OMUZ[1], c = OMUZ[2], dx = a + KS * KOL_UST, dy = b - KC * KOL_UST, ex = a + KS * (KOL_UST + KOL_ALT - 0.012), ey = b - KC * (KOL_UST + KOL_ALT - 0.012);
    let k = kapsul(X, y, z, a, b, c, dx, dy, c, 0.062, 0.0505); k = bir(k, top(X, y, z, a + 0.014, b - 0.02, c, 0.066), 0.03); k = bir(k, kapsul(X, y, z, dx, dy, c, ex, ey, c, 0.0505, 0.041), 0.02);
    const q = (X - a) * KC + (y - b) * KS; k -= 0.0044 * Math.sin(t * 118 + q * 30 + Math.sin(z * 40) * 0.9 + s) * tepe(t, KOL_UST + 0.005, 0.06) + 0.0034 * Math.sin(t * 150 + z * 28 + s * 0.7) * tepe(t, 0.47, 0.05) + 0.0024 * Math.sin(t * 58 + Math.atan2(q, z - c) * 2 + s) * tepe(t, 0.12, 0.09); dK = Math.max(k, t - 0.51);
  }
  if (y < 1.02) {
    let b = kapsul(X, y, z, 0.092, 0.93, 0.002, 0.1, 0.505, -0.012, 0.0885, 0.0645); b = bir(b, kapsul(X, y, z, 0.1, 0.505, -0.008, 0.104, 0.17, 0.018, 0.0635, 0.0605), 0.03); b = bir(b, kapsul(X, y, z, 0.1, 0.42, 0.024, 0.102, 0.33, 0.03, 0.05, 0.047), 0.05); b = bir(b, kapsul(X, y, z, 0.092, 0.82, -0.022, 0.098, 0.66, -0.026, 0.07, 0.055), 0.06);
    const a = Math.atan2(X - 0.1, z); b -= 0.0046 * Math.sin(y * 104 + a * 1.3 + s) * tepe(y, 0.51, 0.055) * (0.55 + 0.45 * Math.cos(a)) + 0.0056 * Math.sin(y * 122 + a * 1.1 + Math.sin(a * 2 + s) * 0.8) * tepe(y, 0.215, 0.05) + 0.0026 * Math.sin(y * 34 + a * 2 + s * 2) * tepe(y, 0.74, 0.13); dB = Math.max(b, 0.168 - y);
  }
  let d = bir(dG, dK, 0.045); d = bir(d, dB, 0.05);
  // koşum kayışları hafifçe kabarıktır
  if (y > 0.86 && y < 1.5 && d < 0.05 && X < 0.17) d -= 0.0042 * yum(0.032, 0.013, Math.abs(X - 0.098)) * yum(0.98, 1.01, y) + 0.0042 * yum(0.031, 0.012, Math.abs(y - 1.0)) + 0.0036 * yum(0.03, 0.011, Math.abs(y - (z < 0 ? 1.215 : 1.3))) * yum(0.12, 0.1, X);
  return d;
}
/** Boyundan göğse inen can yeleği tüpleri ve kemerdeki çanta */
function yelek(x, y, z) { const X = Math.abs(x); let d = kapsul(X, y * 1.2, z, 0, 1.82, 0.082, 0.09, 1.812, 0.034, 0.026, 0.029); d = bir(d, kapsul(X * 0.86, y, z, 0.08, 1.508, 0.034, 0.096, 1.468, -0.052, 0.026, 0.0265), 0.007); d = bir(d, kapsul(X * 0.8, y, z, 0.09, 1.468, -0.052, 0.08, 1.385, -0.099, 0.0265, 0.028), 0.007); d = bir(d, kapsul(X * 0.8, y, z, 0.08, 1.385, -0.099, 0.071, 1.27, -0.119, 0.028, 0.027), 0.007);
  d += 0.0022 * tepe(y, 1.36, 0.009) + 0.0008 * Math.sin(y * 70 + X * 30); d = Math.min(d, kutuc(x, y, z, 0.132, 1.052, -0.086, 0.04, 0.046, 0.024, 0.012), kutuc(x, y, z, -0.142, 1.056, -0.072, 0.032, 0.056, 0.026, 0.012)); return d; }
/** Eldiven: kolun eksen takımında; işaret parmağı önde */
function eldiven(x, y, z) {
  const X = Math.abs(x) - (OMUZ[0] + KS * (KOL_UST + KOL_ALT)), Y = y - (OMUZ[1] - KC * (KOL_UST + KOL_ALT)), u = X * KS - Y * KC, m = -(X * KC + Y * KS), f = -(z - OMUZ[2]);   // u: parmaklara, m: avuca, f: öne
  let d = kapsul(u, m, f, -0.055, 0, 0, 0, 0, 0.002, 0.051, 0.038); d = bir(d, kutuc(u, m, f, 0.052, 0.004, 0.002, 0.043, 0.0165, 0.042, 0.016), 0.03);
  for (let i = 0; i < 4; i++) { const g = 0.031 - i * 0.0205, L = [0.041, 0.047, 0.043, 0.033][i], b = 0.093 - Math.abs(i - 1.2) * 0.003, e = 0.13 + i * 0.07, c1 = Math.cos(e), s1 = Math.sin(e), c2 = Math.cos(e + 0.62), s2 = Math.sin(e + 0.62), p = b + L * c1, q = 0.004 + L * s1; d = bir(d, Math.min(kapsul(u, m, f, b, 0.004, g, p, q, g, 0.0112, 0.0102), kapsul(u, m, f, p, q, g, p + L * 0.84 * c2, q + L * 0.84 * s2, g, 0.0102, 0.0088)), 0.006); }
  d = bir(d, kapsul(u, m, f, 0.024, 0.01, 0.03, 0.062, 0.022, 0.058, 0.0165, 0.0122), 0.014); return Math.min(d, kapsul(u, m, f, 0.062, 0.022, 0.058, 0.09, 0.03, 0.061, 0.0122, 0.0098));
}
function bot(x, y, z) { const X = Math.abs(x); let d = kapsul(X, y, z, 0.104, 0.25, 0.016, 0.106, 0.1, 0.02, 0.05, 0.0455); d = bir(d, kapsul(X, y, z, 0.106, 0.052, 0.044, 0.11, 0.044, -0.05, 0.0405, 0.0425), 0.045); d = bir(d, kapsul(X, y, z, 0.11, 0.044, -0.05, 0.113, 0.037, -0.132, 0.0425, 0.037), 0.03); d = bir(d, kapsul(X, y, z, 0.106, 0.12, -0.008, 0.11, 0.07, -0.06, 0.036, 0.034), 0.04); d -= 0.0022 * Math.sin(y * 260) * tepe(y, 0.15, 0.05) * yum(0, -0.03, z); if (y < 0.026) d -= 0.0035; return Math.max(d, -y); }
const KASK = [0, 1.692, 0.014, 0.1165, 0.1225, 0.1375], VIZ = [0, 1.692, 0.014, 0.1215, 0.1275, 0.1435];
function yuz(x, y, z) {
  const X = Math.abs(x); let d = elips(X, y, z, 0, 1.675, -0.008, 0.074, 0.1, 0.092); d = bir(d, kapsul(X, y, z, 0.044, 1.605, -0.012, 0.014, 1.567, -0.07, 0.027, 0.021), 0.035); d = bir(d, top(X, y, z, 0, 1.566, -0.079, 0.0165), 0.02); d = bir(d, elips(X, y, z, 0, 1.614, -0.05, 0.047, 0.042, 0.046), 0.03); d = bir(d, elips(X, y, z, 0.037, 1.632, -0.064, 0.022, 0.02, 0.021), 0.025);
  d = bir(d, kapsul(X, y, z, 0, 1.662, -0.094, 0, 1.633, -0.11, 0.0075, 0.009), 0.014); d = bir(d, top(X, y, z, 0.0085, 1.6295, -0.102, 0.0062), 0.009); d = bir(d, elips(X, y, z, 0, 1.6, -0.0925, 0.022, 0.005, 0.0085), 0.009); d = bir(d, elips(X, y, z, 0, 1.5885, -0.0905, 0.018, 0.0058, 0.009), 0.009);
  return bir(d, kapsul(X, y, z, 0, 1.47, 0.014, 0, 1.6, 0.012, 0.055, 0.052), 0.03);
}
function kask(x, y, z) { const X = Math.abs(x); let d = elips(X, y, z, ...KASK); d = bir(d, elips(X, y, z, 0.084, 1.648, 0.016, 0.039, 0.064, 0.054), 0.03); d = bir(d, kapsul(X, y, z, 0, 1.63, 0.082, 0.04, 1.61, 0.07, 0.05, 0.045), 0.04); d = kes(d, -kutuc(X, y, z, 0, 1.59, -0.13, 0.081, 0.13, 0.135, 0.04), 0.012); d = kes(d, 1.572 + sikis(-z) * 0.12 - y, 0.012); d = Math.min(d, top(X, y, z, 0.112, 1.703, -0.03, 0.0135)); return Math.min(d, Math.max(kapsul(X, y, z, 0.078, 1.612, -0.022, 0, 1.546, -0.066, 0.0085, 0.0085), -z - 0.09)); }
function vizor(x, y, z) { const X = Math.abs(x), d = elips(X, y, z, ...VIZ); let k = Math.max(X - 0.116, y - 1.757 + z * z * 0.6, 1.647 - X * 0.12 - y, z + 0.022); return kes(d, k, 0.008); }

// ---- ağ: yüzeye yakın küçük küplerde örülür, köşeler yüzeye oturtulur ----
function* orgu(f, [x0, y0, z0, x1, y1, z1], h) {
  const nx = Math.ceil((x1 - x0) / h) + 1, ny = Math.ceil((y1 - y0) / h) + 1, nz = Math.ceil((z1 - z0) / h) + 1, D = new Float32Array(nx * ny * nz).fill(NaN), no = new Int32Array(nx * ny * nz).fill(-1), P = [], N = [], I = [], B = 4, yari = h * B * 0.867 * 1.4 + 0.006, blok = [], V = (i, j, k) => (k * ny + j) * nx + i;
  for (let k = 0; k < nz - 1; k += B) for (let j = 0; j < ny - 1; j += B) for (let i = 0; i < nx - 1; i += B) if (Math.abs(f(x0 + (i + B / 2) * h, y0 + (j + B / 2) * h, z0 + (k + B / 2) * h)) < yari) blok.push(i, j, k);
  const al = (i, j, k) => { const n = V(i, j, k); let d = D[n]; if (d !== d) d = D[n] = f(x0 + i * h, y0 + j * h, z0 + k * h); return d; }, e = 0.002, c = new Float32Array(8), hucre = [];
  for (let b = 0; b < blok.length; b += 3) { if (b % 60 === 0) yield; for (let k = blok[b + 2]; k < Math.min(nz - 1, blok[b + 2] + B); k++) for (let j = blok[b + 1]; j < Math.min(ny - 1, blok[b + 1] + B); j++) for (let i = blok[b]; i < Math.min(nx - 1, blok[b] + B); i++) {
    let m = 0; for (let q = 0; q < 8; q++) if ((c[q] = al(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))) < 0) m |= 1 << q; if (!m || m === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0; for (let q = 0; q < 8; q++) for (const o of [1, 2, 4]) if (!(q & o) && (c[q] < 0) !== (c[q | o] < 0)) { const t = c[q] / (c[q] - c[q | o]); sx += (q & 1) + (o === 1 ? t : 0); sy += (q >> 1 & 1) + (o === 2 ? t : 0); sz += (q >> 2) + (o === 4 ? t : 0); n++; }
    let x = x0 + (i + sx / n) * h, y = y0 + (j + sy / n) * h, z = z0 + (k + sz / n) * h; const d = f(x, y, z), gx = (f(x + e, y, z) - f(x - e, y, z)) / e / 2, gy = (f(x, y + e, z) - f(x, y - e, z)) / e / 2, gz = (f(x, y, z + e) - f(x, y, z - e)) / e / 2, u = gx * gx + gy * gy + gz * gz, it = sikis(d / Math.max(0.3, u), -h * 0.5, h * 0.5), L = Math.sqrt(u) || 1; N.push(gx / L, gy / L, gz / L);
    no[V(i, j, k)] = P.length / 3; P.push(x - gx * it, y - gy * it, z - gz * it); hucre.push(i, j, k);
  } }
  for (let b = 0; b < hucre.length; b += 3) { const i = hucre[b], j = hucre[b + 1], k = hucre[b + 2], d = D[V(i, j, k)] < 0, dort = (p, q, r, s, ters) => { if (p < 0 || q < 0 || r < 0 || s < 0) return; ters ? I.push(p, r, q, q, r, s) : I.push(p, q, r, q, s, r); };
    if (j && k && d !== (D[V(i + 1, j, k)] < 0)) dort(no[V(i, j - 1, k - 1)], no[V(i, j, k - 1)], no[V(i, j - 1, k)], no[V(i, j, k)], !d); if (i && k && d !== (D[V(i, j + 1, k)] < 0)) dort(no[V(i - 1, j, k - 1)], no[V(i - 1, j, k)], no[V(i, j, k - 1)], no[V(i, j, k)], !d); if (i && j && d !== (D[V(i, j, k + 1)] < 0)) dort(no[V(i - 1, j - 1, k)], no[V(i, j - 1, k)], no[V(i - 1, j, k)], no[V(i, j, k)], !d); }
  return { P, N, I };
}

// ---- deri ağırlıkları: [kemik, ağırlık]... ----
const AG = []; const agEk = (k, w) => { if (w > 0.004) AG.push(k, w); };
const govdeAg = (y, w) => { const a = yum(1.0, 1.13, y), b = yum(1.14, 1.32, y), c = yum(1.462, 1.53, y); agEk(K.kok, w * (1 - a)); agEk(K.bel, w * a * (1 - b)); agEk(K.gogus, w * b * (1 - c)); agEk(K.boyun, w * c); };
const kolAg = (s, t, w) => { const a = yum(KOL_UST - 0.035, KOL_UST + 0.04, t), b = yum(KOL_UST + KOL_ALT - 0.03, KOL_UST + KOL_ALT + 0.012, t); agEk(K.omuz[s], w * (1 - a)); agEk(K.dirsek[s], w * a * (1 - b)); agEk(K.el[s], w * b); };
const bacakAg = (s, y, z, w) => { const a = yum(0.555, 0.455, y), b = yum(0.15, 0.085, y), c = b * yum(-0.085, -0.13, z); agEk(K.kalca[s], w * (1 - a)); agEk(K.diz[s], w * a * (1 - b)); agEk(K.bilek[s], w * (b - c)); agEk(K.parmak[s], w * c); };
function tulumAg(x, y, z) {
  tulum(x, y, z); const s = x < 0 ? 0 : 1, X = Math.abs(x), t = kolYolu(X, y), kol = dK > 8 ? 0 : yum(-0.03, 0.028, dG - dK) * yum(-0.075, 0.035, t), ust = yum(0.05, -0.045, y - 0.925 + (z > 0 ? -0.01 : 0.015)), bck = dB > 8 ? 0 : y < 0.84 ? 1 : ust * (1 - kol), u = yum(-0.02, 0.02, x);
  if (kol > 0.004) kolAg(s, t, kol); if (bck > 0.004) { bacakAg(1, y, z, bck * u); bacakAg(0, y, z, bck * (1 - u)); } govdeAg(y, Math.max(0, 1 - kol - bck));
}
// parça: [uzaklık, ağırlık, sınırlar, ağ sıklığı (gövdeye göre)]; sırası gölgelendiricideki bölge numarasıdır
const yanAg = x => x < 0 ? 0 : 1, PARCA = [
  [tulum, tulumAg, [-0.62, 0.15, -0.2, 0.62, 1.62, 0.2], 1], [bot, (x, y, z) => bacakAg(yanAg(x), y, z, 1), [-0.18, -0.012, -0.2, 0.18, 0.31, 0.12], 0.72], [eldiven, (x, y) => kolAg(yanAg(x), kolYolu(Math.abs(x), y), 1), [-0.72, 0.76, -0.1, 0.72, 1.1, 0.09], 0.42],
  [kask, () => agEk(K.bas, 1), [-0.15, 1.53, -0.16, 0.15, 1.84, 0.18], 0.6], [vizor, () => agEk(K.bas, 1), [-0.145, 1.61, -0.16, 0.145, 1.84, 0.01], 0.6], [yuz, (x, y) => { const b = yum(1.52, 1.57, y); agEk(K.boyun, 1 - b); agEk(K.bas, b); }, [-0.1, 1.46, -0.14, 0.1, 1.72, 0.1], 0.42], [yelek, (x, y) => govdeAg(Math.min(y, 1.46), 1), [-0.21, 0.98, -0.18, 0.21, 1.57, 0.13], 0.75]];
/** Bölgeler: 0 tulum, 1 bot, 2 eldiven, 3 kask, 4 vizör, 5 ten, 6 yelek. Ağır iş dilimlenebilsin diye adım adım örülür */
function* pilotOr(adim) {
  const P = [], N = [], B = [], S = [], W = [], I = [], hep = (x, y, z, no) => { let d = 9; if (no) d = tulum(x, y, z); if (no !== 1 && y < 0.33) d = Math.min(d, bot(x, y, z)); if (y > 0.95) { if (no !== 6) d = Math.min(d, yelek(x, y, z)); if (y > 1.45) { if (no !== 3) d = Math.min(d, kask(x, y, z)); if (no !== 5) d = Math.min(d, yuz(x, y, z)); if (no !== 4) d = Math.min(d, vizor(x, y, z)); } } return d; };
  for (let no = 0; no < PARCA.length; no++) {
    const [f, ag, sinir, sik] = PARCA[no], bas = P.length / 3, o = yield* orgu(f, sinir, adim * sik), n = o.P.length / 3, gizli = new Uint8Array(n), yer = new Int32Array(n).fill(-1); let say = 0;
    for (let i = 0; i < n; i++) if (hep(o.P[i * 3], o.P[i * 3 + 1], o.P[i * 3 + 2], no) < -0.008) gizli[i] = 1;   // başka parçanın içinde kalan görünmez
    const ix = []; for (let i = 0; i < o.I.length; i += 3) if (!(gizli[o.I[i]] && gizli[o.I[i + 1]] && gizli[o.I[i + 2]])) ix.push(o.I[i], o.I[i + 1], o.I[i + 2]); yield;
    for (const i of ix) { if (yer[i] < 0) {
      yer[i] = bas + say++; const x = o.P[i * 3], y = o.P[i * 3 + 1], z = o.P[i * 3 + 2], a = o.N[i * 3], b = o.N[i * 3 + 1], c = o.N[i * 3 + 2]; P.push(x, y, z); N.push(Math.round(a * 127), Math.round(b * 127), Math.round(c * 127), 0); if (say % 400 === 0) yield;
      const kap = r => { const q = [x + a * r, y + b * r, z + c * r]; return sikis(Math.min(f(...q), hep(...q, no)) / r); }; B.push(no, Math.round(255 * (0.18 + 0.42 * kap(0.035) + 0.4 * kap(0.11))), 0, 0);
      AG.length = 0; ag(x, y, z); const l = []; for (let q = 0; q < AG.length; q += 2) l.push([AG[q], AG[q + 1]]); l.sort((p, q) => q[1] - p[1]); l.length = Math.min(4, l.length); const t = l.reduce((p, q) => p + q[1], 0); let kalan = 255; for (let q = 0; q < 4; q++) { const w = !l[q] ? 0 : q === l.length - 1 ? kalan : Math.round(l[q][1] / t * 255); kalan -= w; S.push(l[q]?.[0] ?? 0); W.push(w); }
    } I.push(yer[i]); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(N), 4, true)); g.setAttribute('bilgi', new THREE.BufferAttribute(new Uint8Array(B), 4)); g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(S), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(W), 4, true)); g.setIndex(I);
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.95, 0), 1.5); g.boundingBox = new THREE.Box3(new THREE.Vector3(-1, -0.2, -1), new THREE.Vector3(1, 2.2, 1)); return g;
}
/** adim: ağ aralığı (m) */
export function pilotGeometri(adim = 0.015) { const u = pilotOr(adim); for (;;) { const s = u.next(); if (s.done) return s.value; } }

// ---- boya: önden ve arkadan izdüşümle giydirilir (soldaki yarı ön, sağdaki yarı arka). Yeşil, oyuncunun rengine çevrilir ----
const BS = 1024 / 1.9;
function tulumBoya(g) {
  const X = [x => (0.7125 - x) * BS, x => 768 + (x + 0.7125) * BS], Y = y => (1.9 - y) * BS, yes = v => `rgb(0,${v},0)`; let r = 7; const rs = () => (r = r * 16807 % 2147483647) / 2147483647;
  g.fillStyle = yes(222); g.fillRect(0, 0, 1536, 1024); for (let i = 0; i < 900; i++) { const v = rs() < 0.5 ? 180 + rs() * 25 : 232 + rs() * 23; g.globalAlpha = 0.05 + rs() * 0.07; g.fillStyle = yes(v | 0); g.beginPath(); g.ellipse(rs() * 1536, rs() * 1024, 4 + rs() * 26, 8 + rs() * 40, rs() * 3, 0, 7); g.fill(); } g.globalAlpha = 1; g.lineCap = 'round'; g.lineJoin = 'round';
  const cizgi = (y, l, w, renk, kes) => { g.strokeStyle = renk; g.lineWidth = w; g.setLineDash(kes || []); g.beginPath(); l.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](X[y](a), Y(b))); g.stroke(); g.setLineDash([]); }, dikis = (y, l) => { cizgi(y, l, 4.2, yes(196)); cizgi(y, l, 2.2, yes(164)); cizgi(y, l, 1, yes(240), [4, 3]); }, fermuar = (y, l, w = 5) => { cizgi(y, l, w + 5, yes(150)); cizgi(y, l, w, '#17191b'); cizgi(y, l, w * 0.42, '#b9bcc0', [1.6, 1.5]); };
  const KY = '#23272a', kayis = (y, l, w) => { cizgi(y, l, w + 3, 'rgba(0,40,0,.55)'); cizgi(y, l, w, KY); cizgi(y, l, w * 0.72, '#2f3438'); cizgi(y, l, w * 0.56, KY); }, toka = (y, a, b, w, h) => { g.fillStyle = '#0f1113'; g.fillRect(X[y](a) - w / 2 - 2, Y(b) - h / 2 - 2, w + 4, h + 4); g.fillStyle = '#a4a8ac'; g.fillRect(X[y](a) - w / 2, Y(b) - h / 2, w, h); g.fillStyle = '#2b2f33'; g.fillRect(X[y](a) - w * 0.28, Y(b) - h * 0.2, w * 0.56, h * 0.4); };
  const cep = (y, a, b, w, h, k = 0) => { const l = [[a - w / 2, b + h / 2 - k], [a + w / 2, b + h / 2 + k], [a + w / 2, b - h / 2 + k], [a - w / 2, b - h / 2 - k], [a - w / 2, b + h / 2 - k]]; g.fillStyle = yes(208); g.beginPath(); l.forEach(([p, q], i) => g[i ? 'lineTo' : 'moveTo'](X[y](p), Y(q))); g.fill(); dikis(y, l); };
  // dikişler: yan, omuz, bel, bacak ortası, kol
  for (const y of [0, 1]) for (const s of [-1, 1]) { dikis(y, [[s * 0.08, 1.5], [s * 0.19, 1.47], [s * 0.2, 1.33]]); dikis(y, [[s * 0.104, 0.86], [s * 0.106, 0.6], [s * 0.106, 0.2]]); dikis(y, [[s * 0.05, 0.19], [s * 0.16, 0.19]]); dikis(y, [[s * 0.23, 1.38], [s * 0.36, 1.21], [s * 0.505, 1.03]]); dikis(y, [[s * 0.46, 1.045], [s * 0.53, 1.09]]); }
  dikis(1, [[0, 1.5], [0, 0.86]]); for (const y of [0, 1]) dikis(y, [[-0.17, 1.075], [0.17, 1.075]]);
  // ön: orta fermuar, göğüs, uyluk ve baldır cepleri
  dikis(0, [[0.022, 1.52], [0.022, 0.94]]); fermuar(0, [[0, 1.53], [0, 0.9]], 6); for (const s of [-1, 1]) { fermuar(0, [[s * 0.045, 1.33], [s * 0.14, 1.27]], 4); cep(0, s * 0.118, 0.7, 0.088, 0.2); fermuar(0, [[s * 0.082, 0.765], [s * 0.154, 0.785]], 4); cep(0, s * 0.112, 0.36, 0.078, 0.15); fermuar(0, [[s * 0.082, 0.41], [s * 0.142, 0.41]], 4); dikis(0, [[s * 0.06, 0.575], [s * 0.15, 0.575]]); dikis(0, [[s * 0.06, 0.45], [s * 0.15, 0.45]]); }
  for (const s of [-1, 1]) cep(1, s * 0.082, 0.9, 0.09, 0.1);
  // koşum: omuzdan kalçaya, göğüs, kemer, bacak
  for (const y of [0, 1]) { for (const s of [-1, 1]) { kayis(y, [[s * 0.098, 1.52], [s * 0.098, 1.0]], 19); kayis(y, [[s * 0.18, 0.955], [s * 0.1, 0.9], [s * 0.012, 0.85]], 18); } kayis(y, [[-0.2, 1.0], [0.2, 1.0]], 20); kayis(y, y ? [[-0.098, 1.3], [0.098, 1.3]] : [[-0.098, 1.215], [0.098, 1.215]], 17); }
  toka(0, 0, 1.215, 20, 22); toka(0, 0, 1.0, 26, 24); for (const s of [-1, 1]) { toka(0, s * 0.098, 1.12, 15, 11); toka(0, s * 0.125, 0.918, 14, 12); toka(1, s * 0.098, 1.3, 17, 15); toka(0, s * 0.098, 1.0, 14, 14); }
  // göğüs adlığı, kolda bayrak ve filo arması, sırtta ay yıldız
  const yildiz = (x, y, q, a) => { g.beginPath(); for (let i = 0; i < 10; i++) { const c = a + i * PI / 5, u = i % 2 ? q * 0.382 : q; g.lineTo(x + Math.cos(c) * u, y + Math.sin(c) * u); } g.fill(); }, ay = (x, y, q, renk, zemin) => { g.fillStyle = renk; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); g.fillStyle = zemin; g.beginPath(); g.arc(x + q * 0.25, y, q * 0.8, 0, 7); g.fill(); g.fillStyle = renk; yildiz(x + q * 1.05, y, q * 0.42, PI); };
  { const x = X[0](-0.047), y = Y(1.39); g.fillStyle = '#121416'; g.fillRect(x - 18, y - 8, 36, 16); g.strokeStyle = '#c9a24a'; g.lineWidth = 1.2; g.strokeRect(x - 16.5, y - 6.5, 33, 13); g.fillStyle = '#d8b45c'; yildiz(x, y - 1, 4, -PI / 2); g.fillRect(x - 13, y + 1, 8, 1.6); g.fillRect(x + 5, y + 1, 8, 1.6); }
  for (const y of [0, 1]) { g.save(); g.translate(X[y](0.262), Y(1.335)); g.rotate(y ? 0.91 : -0.91); g.fillStyle = '#7d0d16'; g.fillRect(-23, -15, 46, 30); g.fillStyle = '#d3121f'; g.fillRect(-21.5, -13.5, 43, 27); ay(-6, 0, 7.6, '#fff', '#d3121f'); g.restore(); g.save(); g.translate(X[y](-0.262), Y(1.335)); g.fillStyle = '#c9a24a'; g.beginPath(); g.arc(0, 0, 18, 0, 7); g.fill(); g.fillStyle = '#141d33'; g.beginPath(); g.arc(0, 0, 16, 0, 7); g.fill(); g.fillStyle = '#d3121f'; g.beginPath(); g.moveTo(-10, 8); g.lineTo(0, -12); g.lineTo(10, 8); g.lineTo(0, 3); g.fill(); g.fillStyle = '#fff'; yildiz(0, 0, 4.4, -PI / 2); g.restore(); }
  ay(X[1](-0.018), Y(1.395), 25, '#e9e6de', yes(222));
  // kaskın yan amblemi (gövdenin değmediği köşede, siyah zeminde beyaz)
  g.fillStyle = '#000'; g.fillRect(8, 792, 136, 136); ay(64, 860, 44, '#fff', '#000');
}
let pilotDoku = null;
const PARCA_GLSL = /* glsl */`
  varying vec3 vB, vBn; varying vec2 vBi; uniform vec3 oRenk, oIki; uniform float oSoluk, oHiz; float pPuruz, pMetal, pKabar;
  float pH(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
  float pG(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(pH(i), pH(i + vec3(1, 0, 0)), f.x), mix(pH(i + vec3(0, 1, 0)), pH(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(pH(i + vec3(0, 0, 1)), pH(i + vec3(1, 0, 1)), f.x), mix(pH(i + vec3(0, 1, 1)), pH(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
  vec3 pBoya() {
    int b = int(vBi.x + 0.5); vec3 p = vB, px = dFdx(vB), py = dFdy(vB), r;   // türevler dallanmadan önce alınır, yoksa bölge kenarında çizgi çıkar
     pPuruz = 0.84; pMetal = 0.0; pKabar = 0.0; float kir = pG(p * 9.0), ince = pG(p * vec3(75.0, 52.0, 75.0)), x = abs(p.x);
    if (b == 0) { vec2 q = vec2(vBn.z > 0.0 ? 0.5 + (p.x + 0.7125) / 2.85 : (0.7125 - p.x) / 2.85, p.y / 1.9); vec2 o = vec2(1.0 / 2.85, 1.0 / 1.9); r = textureGrad(map, q, px.xy * o, py.xy * o).rgb; float t = clamp(r.g - max(r.r, r.b), 0.0, 1.0); pKabar = mix(0.0005, (t - 0.7) * 0.0012, smoothstep(0.0, 0.3, t)) + ince * 0.0016 + pG(p * 210.0) * 0.0004; pMetal = smoothstep(0.3, 0.42, min(r.r, r.b)) * (1.0 - t) * 0.6 * step(abs(r.r - r.b), 0.06); pPuruz = mix(0.86, 0.42, pMetal); r += t * (oRenk * 1.3 - vec3(0.0, 1.0, 0.0)); r *= 0.86 + 0.2 * kir; r = mix(r, r * 0.6 + 0.02, smoothstep(0.34, 0.16, p.y) * 0.35 * kir); }
    else if (b == 1) { float s = smoothstep(0.027, 0.024, p.y), bag = vBn.z < -0.25 && p.y > 0.085 && p.y < 0.27 ? smoothstep(0.55, 0.8, sin((p.y + abs(x - 0.106) * 0.7) * 330.0)) * smoothstep(0.024, 0.02, abs(x - 0.107)) : 0.0; r = mix(vec3(0.017, 0.015, 0.014), vec3(0.03, 0.028, 0.026), s) + bag * 0.012; r += vec3(0.055, 0.045, 0.034) * smoothstep(0.55, 0.9, kir) * smoothstep(0.12, 0.0, p.y); pPuruz = mix(0.4 + 0.25 * ince, 0.85, max(s, bag)); pKabar = bag * 0.002 + ince * 0.0006; }
    else if (b == 2) { r = vec3(0.028, 0.033, 0.029) * (0.8 + 0.5 * ince); pPuruz = 0.72; pKabar = ince * 0.0014; }
    else if (b == 3) { vec3 e = (p - vec3(0.0, 1.692, 0.014)) / vec3(0.1165, 0.1225, 0.1375); float dis = max(smoothstep(0.962, 0.975, length(e)) * smoothstep(1.578, 1.586, p.y + max(-p.z, 0.0) * 0.12), smoothstep(0.112, 0.114, x)) * (1.0 - step(p.z, -0.03) * step(p.y, 1.605) * step(x, 0.085)), w = abs(px.x) + abs(py.x) + 1e-5;
      r = mix(oRenk, oIki, max(1.0 - smoothstep(0.017 - w, 0.017 + w, x), smoothstep(0.022 - w, 0.022 + w, x) * (1.0 - smoothstep(0.0265 - w, 0.0265 + w, x)))); vec2 q = vec2((0.036 - p.z) / 0.098, (p.y - 1.708) / 0.098); if (x > 0.05 && abs(q.x) < 0.49 && abs(q.y) < 0.49) { vec2 o = vec2(136.0 / 1536.0, 136.0 / 1024.0); r = mix(r, oIki, textureGrad(map, vec2(76.0 / 1536.0, 164.0 / 1024.0) + q * o, vec2(-px.z, px.y) / 0.098 * o, vec2(-py.z, py.y) / 0.098 * o).r); }
      r = mix(vec3(0.012), r, dis); pPuruz = mix(0.9, 0.17 + 0.08 * kir, dis); }
    else if (b == 4) { r = vec3(0.05, 0.054, 0.062); pMetal = 0.9; pPuruz = 0.07; }
    else if (b == 5) { r = mix(vec3(0.43, 0.225, 0.14), vec3(0.52, 0.29, 0.19), kir); r = mix(r, vec3(0.5, 0.17, 0.11), 0.4 * smoothstep(0.03, 0.0, length(vec2(x - 0.0, p.y - 1.634))) + 0.25 * smoothstep(0.03, 0.0, length(vec2(x - 0.045, p.y - 1.63)))); float du = smoothstep(1.15, 0.8, length(vec2(x / 0.024, (p.y - 1.595) / 0.0088))) * step(p.z, -0.07), sk = smoothstep(1.628, 1.605, p.y) * smoothstep(1.53, 1.56, p.y) * (1.0 - du); r = mix(r, r * vec3(0.62, 0.68, 0.74), sk * (0.38 + 0.16 * pG(p * 700.0))); r = mix(r, vec3(0.36, 0.12, 0.09), du * 0.65); r *= 1.0 - 0.75 * smoothstep(0.0016, 0.0004, abs(p.y - 1.5945 + x * x * 2.0)) * step(x, 0.021) * step(p.z, -0.07); pPuruz = 0.5; pKabar = pG(p * 420.0) * 0.0003; }
    else { r = vec3(0.036, 0.042, 0.034) * (0.75 + 0.5 * kir); float d = min(abs(p.y - 1.36), abs(p.y - 1.285)); r *= 0.55 + 0.45 * smoothstep(0.001, 0.003, d); r += 0.03 * smoothstep(0.0012, 0.0006, abs(d - 0.0045)) * step(0.4, fract((p.x + p.z) * 160.0)); pPuruz = 0.78; pKabar = ince * 0.0022 + smoothstep(0.0, 0.004, d) * 0.0015; }
    return r;
  }`;
/** Titreşimli eleme: saydamlık açmadan soluklaştırır (sıra ve derinlik bozulmaz) */
export const SOLUK_GLSL = 'if (oSoluk < 0.995 && fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) > oSoluk) discard;';
function pilotMalzeme(u) {
  if (!pilotDoku) { pilotDoku = new THREE.CanvasTexture(tuval(1536, 1024, tulumBoya)); pilotDoku.colorSpace = THREE.SRGBColorSpace; pilotDoku.anisotropy = 8; pilotDoku.generateMipmaps = true; pilotDoku.minFilter = THREE.LinearMipmapLinearFilter; }
  const m = new THREE.MeshStandardMaterial({ map: pilotDoku, roughness: 0.8, metalness: 0, envMapIntensity: 1 }); m.name = 'pilot'; m.customProgramCacheKey = () => 'pilot';
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u); s.uniforms.sMeydan = meydanIsik; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n attribute vec4 bilgi; varying vec3 vB, vBn; varying vec2 vBi;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vB = position; vBn = normal; vBi = vec2(bilgi.x, bilgi.y / 255.0);');
    s.fragmentShader = s.fragmentShader.replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\nuniform float sMeydan;' + PARCA_GLSL).replace('#include <map_fragment>', SOLUK_GLSL + ' diffuseColor.rgb = pBoya(); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3, 0.5, 0.2)) + 0.05), (1.0 - oSoluk) * 0.6);')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = pPuruz;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = pMetal;')
      .replace('#include <normal_fragment_maps>', `{ vec3 gx = dFdx(-vViewPosition), gy = dFdy(-vViewPosition), a = cross(gy, normal), b = cross(normal, gx); float d = dot(gx, a), k = smoothstep(26.0, 5.0, vViewPosition.z); if (k > 0.0) normal = normalize(abs(d) * normal - sign(d) * (dFdx(pKabar) * a + dFdy(pKabar) * b) * k); }`)
      .replace('#include <aomap_fragment>', `{ float ao = vBi.y, kn = pow(1.0 - clamp(dot(normal, geometryViewDir), 0.0, 1.0), 3.0) * step(0.6, pPuruz); reflectedLight.indirectDiffuse *= ao * (1.0 + 0.7 * kn); reflectedLight.directDiffuse *= mix(0.72, 1.0, ao) * (1.0 + 0.35 * kn); reflectedLight.indirectSpecular *= ao * ao; }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.76, 0.5) * min(sMeydan, 1.0) * (0.34 + 0.24 * dot(normal, viewMatrix[1].xyz));')   // lambalı yerde (lokantanın içi, meydanın direği) öteki kişiler gibi aydınlanır
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>\n if (oHiz > 1.5) gl_FragColor.a = floor(oHiz + 0.5);');   // birikim hareketi buradan izler (goruntu.js)
  };
  return m;
}

// ---- ağlar: bütün pilotlar aynı üç ağı paylaşır; yakın ağ uzun sürdüğü için kare aralarına bölünerek örülür ----
const PILOT_AG = [null, null, null], PILOT_ADIM = [0.015, 0.03, 0.046]; let pilotSoz = null;
export function pilotHazirla(dilim = 6) {
  return pilotSoz ||= (async () => { for (const i of [2, 1, 0]) { const u = pilotOr(PILOT_ADIM[i]); let t = performance.now(); for (;;) { const r = u.next(); if (r.done) { PILOT_AG[i] = r.value; break; } if (performance.now() - t > dilim) { await new Promise(c => setTimeout(c, 4)); t = performance.now(); } } } return PILOT_AG; })();
}

// ---- hareket ----
const Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), QP = new THREE.Quaternion(), QT = new THREE.Quaternion(), QS = new THREE.Quaternion(), EU = new THREE.Euler(0, 0, 0, 'YXZ'), VH = new THREE.Vector3(), X1 = new THREE.Vector3(1, 0, 0), Z1 = new THREE.Vector3(0, 0, 1), Y1 = new THREE.Vector3(0, 1, 0);
const sar = a => { a = (a + PI) % (2 * PI); return a < 0 ? a + PI : a - PI; }, ara = (T, v) => { let i = 1; while (i < T.length - 1 && v > T[i][0]) i++; const [a, b] = [T[i - 1], T[i]]; return kar(a[1], b[1], sikis((v - a[0]) / (b[0] - a[0]))); };
const ADIM = [[0, 0.36], [1.4, 0.74], [2, 0.88], [2.7, 0.99], [4.5, 1.42], [7.2, 2.05]], BASMA = [[0, 0.66], [1.4, 0.61], [2.7, 0.49], [4.5, 0.34], [7.2, 0.24]];   // hıza göre adım boyu (m) ve ayağın yerde kaldığı pay
const UYLUK = 0.4253, BALDIR = 0.4183, UYLUK0 = 0.0282, BALDIR0 = -0.0766, KOL_EKSEN = [-1, 1].map(s => new THREE.Vector3(1, 0, 0).applyAxisAngle(Z1, s * KOL_ACI));
/** Bir oyuncunun pilotu. grup sahneye eklenir; guncelle(durum, dt) her karede çağrılır. durum: { x, y, z, bas, egim, surat, yerde } */
export class Pilot {
  constructor(renk = '#c9222a', iki = '#f1eee6') {
    const grup = this.grup = new THREE.Group(); grup.name = 'pilot'; this.k = KEMIK.map(() => new THREE.Bone()); KEMIK.forEach(([, ust, x, y, z], i) => { const b = this.k[i], u = KEMIK[ust]; b.position.set(x - (u?.[2] || 0), y - (u?.[3] || 0), z - (u?.[4] || 0)); if (u) this.k[ust].add(b); });
    this.iskelet = new THREE.Skeleton(this.k, KEMIK.map(([, , x, y, z]) => new THREE.Matrix4().makeTranslation(-x, -y, -z))); this.u = { oRenk: { value: new THREE.Color(renk) }, oIki: { value: new THREE.Color(iki) }, oSoluk: { value: 1 }, oHiz: { value: 0 } }; this.m = pilotMalzeme(this.u);
    this.omuz0 = K.omuz.map(i => this.k[i].position.clone()); this.ag = [null, null, null]; this.duzey = -1; this.ayak = [-1, 1].map(yan => ({ yan, basili: true, x: 0, z: 0, yon: 0, s: 0, sx: 0, sf: 0, a: 0, bx: 0, bf: 0, by: 0, bp: 0, parmak: 0 })); this.sifirla();
  }
  renk(renk, iki) { this.u.oRenk.value.set(renk); this.u.oIki.value.set(iki); }
  sifirla() { this.ilk = true; this.v = 0; this.hx = this.hz = 0; this.ivme = 0; this.faz = 0; this.hava = 0; this.cok = 0; this.don = false; this.yuru = false; this.geri = false; this.t = 0; this.kalcaY = 0.93; this.vy = 0; this.bosT = 0; }
  /** 0 yakın, 1 orta, 2 uzak; ağ henüz örülmediyse hazır olan en yakını */
  gorunum(i) {
    while (i < 3 && !PILOT_AG[i]) i++; if (i === this.duzey) return; this.duzey = i; for (let j = 0; j < 3; j++) { let a = this.ag[j]; if (j === i && !a) { a = this.ag[j] = new THREE.SkinnedMesh(PILOT_AG[j], this.m); a.name = 'pilot-' + j; a.bindMode = THREE.DetachedBindMode; a.bind(this.iskelet, new THREE.Matrix4()); a.castShadow = a.receiveShadow = true; a.matrixAutoUpdate = false; a.boundingSphere = PILOT_AG[j].boundingSphere; a.boundingBox = PILOT_AG[j].boundingBox; this.grup.add(a); this.m.map = pilotDoku; this.yeniAg?.(a); pilotDoku = this.m.map; /* sıkıştırılan doku öteki pilotlara da geçer */ } if (a) a.visible = j === i; }
  }
  _yerle(f, x, F, yon) { const c = Math.cos(this.yon), n = Math.sin(this.yon); f.x = this.x + x * c + F * n; f.z = this.z + x * n - F * c; f.yon = yon; f.basili = true; }
  guncelle(o, dt) {
    if (this.m.map !== pilotDoku) this.m.map = pilotDoku; dt = sikis(dt, 1e-4, 0.1); this.t += dt; let dx = o.x - this.x, dz = o.z - this.z; const yok = Math.hypot(dx, dz), t = this.t;
    if (this.ilk || !(yok < 3)) { this.sifirla(); this.ilk = false; this.x = o.x; this.y = o.y; this.z = o.z; this.yon = o.bas; for (const f of this.ayak) this._yerle(f, f.yan * 0.1, 0.13, this.yon + f.yan * 0.12); dx = dz = 0; }
    const yol = Math.hypot(dx, dz), vy = (o.y - this.y) / dt; this.x = o.x; this.y = o.y; this.z = o.z; const kh = 1 - Math.exp(-dt * 11); this.hx += (dx / dt - this.hx) * kh; this.hz += (dz / dt - this.hz) * kh; this.vy += (vy - this.vy) * (1 - Math.exp(-dt * 16));
    const hv = Math.hypot(this.hx, this.hz), ev = this.v; this.v += (Math.min(9, Math.max(o.surat || 0, hv * 0.9)) - this.v) * (1 - Math.exp(-dt * 9)); const v = this.v; this.ivme += (sikis((v - ev) / dt, -14, 14) - this.ivme) * (1 - Math.exp(-dt * 6));
    // yerden kesilme ve iniş
    const havada = o.yerde === false; if (!havada && this.hava > 0.45 && this.uctu) { this.cok = sikis(0.05 + Math.max(0, -this.vy) * 0.018, 0.05, 0.17); for (const f of this.ayak) this._yerle(f, f.yan * 0.1, 0.13 + f.yan * 0.06 + v * 0.03, this.yon + f.yan * 0.1); this.hava *= 0.5; } this.uctu = havada; this.hava += ((havada ? 1 : 0) - this.hava) * (1 - Math.exp(-dt * (havada ? 11 : 16))); this.cok *= Math.exp(-dt * 6.5);
    // leğen gidilen yöne, gövde bakılan yöne döner; geri giderken adımlar tersine işler
    const yuru = !havada && hv > (this.yuru ? 0.22 : 0.38); let hedef = this.yon; if (hv > 0.3) { const g = sar(Math.atan2(this.hx, -this.hz) - o.bas); this.geri = Math.abs(g) > (this.geri ? 1.6 : 1.95); hedef = o.bas + sikis(this.geri ? sar(g + PI) : g, -1.1, 1.1); this.don = false; } else { const g = Math.abs(sar(o.bas - this.yon)); if (g > 0.7) this.don = true; else if (g < 0.06) this.don = false; if (this.don) hedef = o.bas; }
    this.yon += sar(hedef - this.yon) * (1 - Math.exp(-dt * (yuru ? 9 : 5.5))); this.yon = o.bas + sikis(sar(this.yon - o.bas), -1.15, 1.15); const teta = sar(o.bas - this.yon), cY = Math.cos(this.yon), sY = Math.sin(this.yon);
    const r = yum(2.2, 5, v), adim = ara(ADIM, v), D = ara(BASMA, v), menzil = 2 * adim * D, yan = kar(0.082, 0.04, r), ileri = 0.132 + kar(-0.02, -0.05, r) + (this.geri ? -0.03 : 0), yn = this.geri ? -1 : 1, A = this.ayak, sapma = hv > 0.3 ? sar(Math.atan2(this.hx, -this.hz) - this.yon) : 0, onF = menzil / 2 * Math.cos(sapma) + ileri, onX = menzil / 2 * Math.sin(sapma);
    if (yuru && !this.yuru) this.faz = yn > 0 ? D + 0.002 : 0.998; this.yuru = yuru; if (yuru) this.faz = (this.faz + yn * yol / (2 * adim) + 1) % 1; this.bosT = yuru || havada ? 0 : this.bosT + dt;
    const Pb = kar(0.34, 0.12, r) * sikis(v / 1.2), Ps = -kar(0.62, 0.95, r), Pm = -kar(0.5, 1.35, r);
    for (let i = 0; i < 2; i++) {
      const f = A[i]; let P = 0, H = 0, x, F;
      if (yuru) {
        const p = (this.faz + i * 0.5) % 1, yerde = p < D; if (yerde) { if (!f.basili) this._yerle(f, f.yan * yan + onX, onF, this.yon + f.yan * 0.1); const u = p / D; P = u < 0.16 ? Pb * (1 - u / 0.16) : u > 0.5 ? Ps * yum(0.5, 1.04, u) ** 1.4 : 0; }
        else { const s = (p - D) / (1 - D), g = yn > 0 ? s : 1 - s; if (f.basili) this._kalk(f, cY, sY); const e = g * g * (3 - 2 * g); f.ax = kar(f.sx, f.yan * yan + onX, e); f.af = kar(f.sf, onF, e); f.ay = kar(f.sa, f.yan * 0.1, e); P = s < 0.32 ? kar(Ps * 0.95, Pm, yum(0, 0.32, s)) : kar(Pm, Pb, yum(0.32, 0.94, s)); H = kar(0.03, 0.25, r) * Math.sin(PI * Math.pow(s, 0.72)) ** 1.2; }
      } else if (!havada) {
        // durunca ya da dönünce ayaklar sırayla yerine basar
        if (f.basili) { const bx = f.x - this.x, bz = f.z - this.z, X = bx * cY + bz * sY, G = bx * sY - bz * cY, hata = Math.hypot(X - f.yan * 0.1, G - 0.13 - f.yan * 0.012) + Math.abs(sar(f.yon - this.yon - f.yan * 0.12)) * 0.22; if (hata > (this.bosT > 0.9 ? 0.03 : 0.085) && A[1 - i].basili) this._kalk(f, cY, sY); }
        if (!f.basili) { f.s += dt / 0.27; const e = yum(0, 1, f.s); f.ax = kar(f.sx, f.yan * 0.1, e); f.af = kar(f.sf, 0.13 + f.yan * 0.012, e); f.ay = kar(f.sa, f.yan * 0.12, e); H = 0.055 * Math.sin(PI * sikis(f.s)); P = -0.32 * Math.sin(PI * sikis(f.s)); if (f.s >= 1) this._yerle(f, f.ax, f.af, this.yon + f.ay); }
      }
      if (f.basili && !havada) { const bx = f.x - this.x, bz = f.z - this.z; x = bx * cY + bz * sY; F = bx * sY - bz * cY; f.a = sikis(sar(f.yon - this.yon), -0.7, 0.7); } else { x = f.ax ?? f.yan * 0.1; F = f.af ?? 0.13; f.a = f.ay ?? 0; }
      // ayak bileği: topuk ya da parmak ucu yerde dayanak olur
      const c = Math.cos(P), n = Math.sin(P); let bf, by; if (P < 0) { bf = F - 0.132 * c - 0.088 * n; by = -0.132 * n + 0.088 * c; } else { bf = F - 0.187 + 0.055 * c - 0.088 * n; by = 0.055 * n + 0.088 * c; } by += H; f.parmak = P < 0 && H < 0.05 ? -P * 0.85 : 0;
      const h = this.hava; if (h > 0.004) { const top2 = kar(0.3, 1, sikis(0.75 + this.vy * 0.12)), hf = i ? 0.1 + 0.05 * top2 : -0.12 - 0.04 * top2, hy = 0.1 + top2 * (i ? 0.33 : 0.25); if (havada) { f.basili = false; f.s = 0; f.sx = f.ax = f.yan * 0.09; f.sf = f.af = hf + 0.13; f.sa = f.ay = f.yan * 0.08; } x = kar(x, f.yan * 0.095, h); bf = kar(bf, hf, h); by = kar(by, hy, h); P = kar(P, -0.45 - 0.2 * top2, h); f.parmak *= 1 - h; }
      f.bx = x; f.bf = bf; f.by = by; f.bp = P;
    }
    // leğen: basan bacağın yetiştiği yükseklik (yürürken sarkaç, koşarken yaylanma)
    const f0 = 2 * PI * this.faz, orta = 2 * PI * D / 2, g1 = yuru ? sikis(v / 1.3) : 0, nefes = Math.sin(t * 1.55), agir = Math.sin(t * 0.43) * (1 - g1) * (1 - this.hava);
    let y = 0.931 - 0.045 * r * g1 - this.cok - 0.028 * r * g1 * Math.cos(2 * (f0 - orta)); if (!havada) for (const f of A) if (f.basili) { const q = 0.834 ** 2 - f.bf ** 2 - (f.bx - f.yan * 0.095) ** 2; y = bir(y, f.by + Math.sqrt(Math.max(0.2, q)), 0.02); }
    this.kalcaY += (y - this.kalcaY) * (1 - Math.exp(-dt * 30)); y = this.kalcaY; const salin = Math.cos(f0 - orta) * g1, kay = -salin * 0.02 * (1 - 0.6 * r) + agir * 0.014, egik = -(0.03 + 0.31 * r + 0.018 * v * g1 * (1 - r)) * (this.geri ? -0.35 : 1) * g1 - sikis(this.ivme, -6, 6) * 0.018 - this.cok * 1.4 + this.hava * -0.12;
    const kd = -0.09 * Math.cos(f0) * g1 * (1 + r * 0.6), k = this.k; this.grup.position.set(o.x, o.y, o.z); this.grup.rotation.y = -this.yon;
    k[0].position.set(kay, y + 0.035, 0); QP.setFromEuler(EU.set(egik * 0.4, kd, salin * 0.035 - agir * 0.02)); k[0].quaternion.copy(QP);
    const burk = -kd * (2.1 + r * 0.6), eg = o.egim || 0, gb = sikis(eg * 0.14, -0.14, 0.14); k[1].quaternion.setFromEuler(EU.set(egik * 0.3 + nefes * 0.004, -teta * 0.35 + burk * 0.4, -salin * 0.03 + agir * 0.02)); k[2].quaternion.setFromEuler(EU.set(egik * 0.45 + gb - nefes * 0.008, -teta * 0.65 + burk * 0.6, 0));
    const bk = eg * 0.86 - egik * 1.05, by2 = -(kd + burk) + (1 - g1) * Math.sin(t * 0.31) * Math.sin(t * 0.83) * 0.12; k[3].quaternion.setFromEuler(EU.set(sikis(bk * 0.4, -0.55, 0.5), by2 * 0.45, 0)); k[4].quaternion.setFromEuler(EU.set(sikis(bk * 0.6, -0.75, 0.62), by2 * 0.55, 0));
    for (let i = 0; i < 2; i++) this._bacak(A[i], i);
    for (let i = 0; i < 2; i++) this._kol(i, r, g1, f0, nefes);
    this.k[0].updateMatrixWorld(true); this.u.oHiz.value = hv < 0.1 || yok > 3 ? 0 : 2 + (Math.round(Math.atan2(this.hz, this.hx) / 0.10471976) + 60) % 60 * 32 + Math.min(31, Math.round(hv / 1.25));
  }
  _kalk(f, c, s) { const bx = f.x - this.x, bz = f.z - this.z; f.sx = bx * c + bz * s; f.sf = bx * s - bz * c; f.sa = sikis(sar(f.yon - this.yon), -0.8, 0.8); f.s = 0; f.basili = false; f.ax = f.sx; f.af = f.sf; f.ay = f.sa; }
  _bacak(f, i) {
    const k = this.k, yan = f.yan; VH.set(yan * 0.095, -0.035, 0).applyQuaternion(QP).add(k[0].position); const dx = f.bx - VH.x - yan * 0.011, dy = f.by - VH.y, F = f.bf + VH.z, ro = Math.atan2(dx, -dy), q = Math.hypot(dx, dy), L = sikis(Math.hypot(q, F), 0.32, UYLUK + BALDIR - 0.0015), yon = Math.atan2(F, q), a = Math.acos(sikis((UYLUK ** 2 + L * L - BALDIR ** 2) / (2 * UYLUK * L), -1, 1)), b = Math.acos(sikis((BALDIR ** 2 + L * L - UYLUK ** 2) / (2 * BALDIR * L), -1, 1)), A = yon + a - UYLUK0, B = yon - b - BALDIR0;
    QT.setFromAxisAngle(Z1, ro).multiply(Q1.setFromAxisAngle(X1, A)); k[K.kalca[i]].quaternion.copy(QP).conjugate().multiply(QT); k[K.diz[i]].quaternion.setFromAxisAngle(X1, B - A); QS.setFromAxisAngle(Z1, ro).multiply(Q1.setFromAxisAngle(X1, B)).conjugate(); k[K.bilek[i]].quaternion.copy(QS).multiply(Q2.setFromAxisAngle(Y1, -f.a)).multiply(Q1.setFromAxisAngle(X1, f.bp)); k[K.parmak[i]].quaternion.setFromAxisAngle(X1, f.parmak);
  }
  _kol(i, r, g, f0, nefes) {
    const yan = i ? 1 : -1, c = Math.cos(f0 + i * PI), h = this.hava, S = kar((kar(0.02, 0.05, r) - c * kar(0.2 + 0.17 * sikis(this.v / 2.6), 0.78, r)) * g + this.cok * 1.2, 0.12 + 0.3 * i, h), ac = kar(kar(0.1, 0.17, r * g) + nefes * 0.006 + this.cok, 0.78, h), E = kar(kar(0.2, kar(0.34, 1.58, r) - c * kar(0.16, 0.32, r), g) + this.cok * 1.5, 0.8, h), ic = kar(0.12, 0.42, r * g) * (1 - h);
    const k = this.k; k[K.omuz[i]].quaternion.setFromAxisAngle(X1, S).multiply(Q1.setFromAxisAngle(Y1, yan * ic)).multiply(Q2.setFromAxisAngle(Z1, -yan * (KOL_ACI - ac))); /* kol inince omuz başı da aşağı ve içeri düşer */ const du = sikis(1 - ac / KOL_ACI); k[K.omuz[i]].position.set(this.omuz0[i].x - yan * 0.016 * du, this.omuz0[i].y - 0.026 * du, this.omuz0[i].z); k[K.dirsek[i]].quaternion.setFromAxisAngle(KOL_EKSEN[i], E); k[K.el[i]].quaternion.setFromAxisAngle(KOL_EKSEN[i], 0.08 + 0.12 * r);
  }
}
