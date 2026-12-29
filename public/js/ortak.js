// Simge yapıları kuran ortak takım: malzemeler ve Yapici.
// Bütün ölçüler metre. Yerel eksen: x doğu, z güney, y yukarı; y = 0 yapının oturduğu zemin.
import './atmosfer.js';
import * as THREE from 'three';
import { yapiKumele, koseDiz } from './kume.js';

// ---------- tekrarlanabilir rastgelelik ----------
export function rastgele(tohum = 1) {
  let a = tohum >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

// ---------- hazır yapı ----------
// Daha önce kurulmuş yapı yeniden kurulurken geometrisi hesaplanmaz, saklanan kayıttan alınır (hazir.js). Tuvallerin çizimi de ertelenir: dokusu kayıtta varsa hiç çizilmez.
let kayit = null; const bos = new Map(), cizdir = c => { const y = bos.get(c); if (y) { bos.delete(c); y(); } };
/** sakli: önceki açılışın ağları (yoksa null); ertele: tuvaller gerekince çizilsin. ag: bu kurulumda hesaplanan ağlar, saklanacak; kayıt kullanıldıysa null */
export function yapiKur(kur, sakli = null, ertele = false) {
  if (sakli) { kayit = { oku: sakli, n: 0, ertele }; try { const g = kur(); if (kayit.n !== sakli.length) throw new Error('ağ sayısı farklı'); return { g, ag: null }; } catch (h) { console.warn('Hazır yapı kullanılamadı, yeniden kuruluyor:', h.message); } finally { kayit = null; } }
  kayit = { yaz: [] }; try { const g = kur(); return { g, ag: kayit.yaz }; } finally { kayit = null; }
}

// ---------- dokular ----------
export function tuval(gen, yuk, ciz, hemen = false) {
  const c = document.createElement('canvas'), yap = () => ciz(c.getContext('2d'), gen, yuk); c.width = gen; c.height = yuk;
  if (kayit?.ertele && !hemen) bos.set(c, yap); else yap(); return c;
}
export function doku(gen, yuk, ciz, { tekrar = true, keskin = 8, hemen = false } = {}) {
  const t = new THREE.CanvasTexture(tuval(gen, yuk, ciz, hemen));
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = keskin; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  if (tekrar) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const kuyruk = [];
/** Dokunun açıklığından kabartma (normal) dokusu: derzler çukur, taşlar çıkıntı olur. Ekran kartında, kabartmaCiz çağrılınca üretilir. */
export function kabartma(t, guc = 1, enBuyuk = 1024) {
  const k = t.image, o = Math.min(1, enBuyuk / Math.max(k.width, k.height)), w = Math.max(4, Math.round(k.width * o)), h = Math.max(4, Math.round(k.height * o));
  const r = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: t.wrapS, wrapT: t.wrapT, anisotropy: t.anisotropy });
  r.texture.userData = { kabartma: true, hedef: r }; kuyruk.push([t, r, guc * 2.2 * Math.max(1, w / 512)]); return r.texture;
}
/** Dokunun içeriği kayıttan geldi: ertelenen çizimi ve kabartması yapılmayacak */
export function dokuGeldi(t) { bos.delete(t.image); const i = kuyruk.findIndex(k => k[1].texture === t); if (i >= 0) kuyruk.splice(i, 1); }
/** Bekleyen kabartma dokularını ve ertelenmiş tuvalleri üretir. gerek: yalnız bu dokular (Set); verilmezse hepsi */
const kabP = new WeakMap();   // çizici → kabartma çizen ağ: her çağrıda yeniden kurulunca programı da her seferinde baştan derleniyordu
export function kabartmaCiz(cizer, gerek = null) {
  const sira = gerek ? kuyruk.filter(k => gerek.has(k[1].texture)) : kuyruk.slice(); for (const [t] of sira) cizdir(t.image); if (gerek) for (const t of gerek) cizdir(t.image); else for (const c of [...bos.keys()]) cizdir(c);
  if (!sira.length) return; for (const k of sira) kuyruk.splice(kuyruk.indexOf(k), 1); let kp = kabP.get(cizer); if (!kp) { const u = { d: { value: null }, p: { value: new THREE.Vector2() }, guc: { value: 1 } }, s = new THREE.Scene(), k = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), m = new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'uniform sampler2D d; uniform vec2 p; uniform float guc; varying vec2 v; float y(vec2 q) { vec4 c = texture2D(d, q); return pow(dot(c.rgb, vec3(0.3, 0.6, 0.1)), 0.4545) * c.a; } void main() { vec2 e = vec2(y(v - vec2(p.x, 0.0)) - y(v + vec2(p.x, 0.0)), y(v - vec2(0.0, p.y)) - y(v + vec2(0.0, p.y))) * guc; gl_FragColor = vec4(normalize(vec3(e, 1.0)) * 0.5 + 0.5, 1.0); }' }), o = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); o.frustumCulled = false; s.add(o); kabP.set(cizer, kp = { u, s, k }); }
  const { u, s, k } = kp, eski = cizer.getRenderTarget(); for (const [t, r, g] of sira) { u.d.value = t; u.p.value.set(1 / r.width, 1 / r.height); u.guc.value = g; cizer.setRenderTarget(r); cizer.render(s, k); } cizer.setRenderTarget(eski); u.d.value = null;
}
// üçlüleri 4 bileşenli tamsayıya sıkıştırır (yön: 12 -> 4 bayt, renk: 12 -> 8 bayt)
const sikis = (l, Tur, kat, dorduncu = 0) => { const n = l.length / 3, t = new Tur(n * 4); for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) t[i * 4 + j] = kat === 1 ? l[i * 3 + j] : Math.round(l[i * 3 + j] * kat); t[i * 4 + 3] = dorduncu; } return t; };
function birak() { this.array = null; }
/** Köşe verisi ekran kartına geçince bellekteki kopyasını bırakır */
export const veriBirak = g => { for (const a of [...Object.values(g.attributes), g.index]) if (a && !a.isInterleavedBufferAttribute) a.onUpload(birak); return g; };
/** Karta yüklenmiş dokuların tuvallerini boşaltır. Sonradan yeniden çizilen tuvaller (kokpit göstergeleri) için kullanılmaz. */
export function tuvalBirak(cizer, kok) {
  const T = new Set(), bekleyen = new Set(); kok.traverse(o => { for (const m of [].concat(o.material || [])) for (const k in m) if (m[k]?.isTexture) T.add(m[k]); });
  const tuval = t => t.image instanceof HTMLCanvasElement || (typeof OffscreenCanvas !== 'undefined' && t.image instanceof OffscreenCanvas); for (const t of T) if (tuval(t) && !(cizer.properties.get(t).__version === t.version)) bekleyen.add(t.image);
  let n = 0; for (const t of T) if (tuval(t) && !bekleyen.has(t.image) && t.image.width > 1) { n += t.image.width * t.image.height * 4; t.image.width = t.image.height = 1; } return n;
}
let duzKab = null;
/** Yalnız gece ışığı değeri farklı malzemeler aynı gölgelendiriciyi paylaşsın: değer tanımdan renk değişkenine taşınır, kabartması olmayana düz kabartma verilir */
export function malzemeleriBirlestir(kok, gurultuDoku) {
  const derle = s => { s.uniforms.ysDoku = { value: gurultuDoku }; };
  duzKab ||= Object.assign(new THREE.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1), { needsUpdate: true }); const gor = new Set();
  kok.traverse(o => { for (const m of [].concat(o.material || [])) { if (gor.has(m) || !m.isMeshStandardMaterial || m.defines?.AYDINLATMA_U) continue; gor.add(m); if (!m.normalMap && m.map) m.normalMap = duzKab; const a = Number(m.defines?.AYDINLATMA), c = m.defines?.CAM_ISIK === undefined ? 0 : Number(m.defines.CAM_ISIK); if (!Number.isFinite(a) || !Number.isFinite(c) || m.emissive.getHex()) continue; m.emissive.setRGB(a, c, 0); m.emissiveIntensity = 1; const { CAM_ISIK, ...t } = m.defines; void CAM_ISIK; m.defines = { ...t, AYDINLATMA: 1, AYDINLATMA_U: 1 }; if (Object.hasOwn(m, 'onBeforeCompile')) { const e = m.onBeforeCompile; m.onBeforeCompile = (s, c) => { derle(s); e.call(m, s, c); }; m.customProgramCacheKey = () => 'ozel-' + m.name; } else m.onBeforeCompile = derle; m.needsUpdate = true; } });
}
/** En yüksek görüntü düzeyi açık mı (oyun, yapılar kurulmadan önce ayarlar) */
export const ayrinti = { yuksek: false, agac: false, zemin: false };
const gri = (v, a = 1) => `rgba(${v | 0},${v | 0},${v | 0},${a})`;
function gurultu(g, gen, yuk, adet, guc, r, boy = 3) {
  for (let i = 0; i < adet; i++) { g.fillStyle = r() < 0.5 ? `rgba(0,0,0,${guc * r()})` : `rgba(255,255,255,${guc * r()})`; const b = 1 + r() * boy; g.fillRect(r() * gen, r() * yuk, b, b); }
}

// Dokular beyaza yakın tutulur; rengi parça rengi (renk seçeneği) verir. olcek: dokunun kapladığı metre.
const TANIM = {
  tas: { renk: '#d3c3a0', olcek: 4, puruz: 0.9, ciz(g, w, h, r) {
    const n = 8, sh = h / n;
    for (let i = 0; i < n; i++) for (let x = -((i % 2) * 0.5 + r() * 0.2) * w / 4; x < w;) { const b = w / 5 + r() * w / 6, v = 214 + r() * 38; g.fillStyle = `rgb(${v},${v - r() * 5},${v - r() * 10})`; g.fillRect(x, i * sh, b, sh); g.fillStyle = 'rgba(70,58,42,.42)'; g.fillRect(x, i * sh, 1.4, sh); x += b; }
    for (let i = 0; i < n; i++) { g.fillStyle = 'rgba(70,58,42,.42)'; g.fillRect(0, i * sh, w, 1.4); }
    gurultu(g, w, h, 5000, 0.09, r);
  } },
  duz: { renk: '#ece7dc', olcek: 6, puruz: 0.88, ciz(g, w, h, r) { g.fillStyle = gri(246); g.fillRect(0, 0, w, h); gurultu(g, w, h, 2600, 0.035, r, 5); } },
  mermer: { renk: '#eceae4', olcek: 5, puruz: 0.45, ciz(g, w, h, r) {
    g.fillStyle = gri(242); g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(120,124,132,${0.05 + r() * 0.12})`; g.lineWidth = 0.6 + r() * 2.4; g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += (r() - 0.3) * 60; y += (r() - 0.5) * 50; g.lineTo(x, y); } g.stroke(); }
  } },
  kursun: { renk: '#92959a', olcek: 4, puruz: 0.55, metal: 0.25, ciz(g, w, h, r) {
    g.fillStyle = gri(226); g.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { g.fillStyle = gri(206 + r() * 44, 0.8); g.fillRect(i * w / 6, j * h / 4, w / 6, h / 4); }
    for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(30,34,40,.5)'; g.fillRect(i * w / 6, 0, 2, h); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(i * w / 6 + 2, 0, 2, h); }
    for (let j = 0; j < 4; j++) { g.fillStyle = 'rgba(30,34,40,.28)'; g.fillRect(0, j * h / 4, w, 1.5); }
    gurultu(g, w, h, 2400, 0.08, r, 6);
  } },
  cini: { renk: '#1f8f86', olcek: 2, puruz: 0.22, ciz(g, w, h, r) {
    const n = 10, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = 178 + r() * 77; g.fillStyle = `rgb(${v - 14 + r() * 20},${v},${v - 8 + r() * 16})`; g.fillRect(i * s, j * s, s, s); g.strokeStyle = 'rgba(8,38,38,.42)'; g.lineWidth = 1.2; g.strokeRect(i * s, j * s, s, s); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(i * s + 2, j * s + 2, s * 0.5, s * 0.22); }
  } },
  kiremit: { renk: '#b5623f', olcek: 3, puruz: 0.85, ciz(g, w, h, r) {
    const nx = 12, ny = 8, sx = w / nx, sy = h / ny;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const v = 196 + r() * 59; const d = g.createLinearGradient(i * sx, 0, (i + 1) * sx, 0); d.addColorStop(0, gri(v * 0.55)); d.addColorStop(0.5, gri(v)); d.addColorStop(1, gri(v * 0.6)); g.fillStyle = d; g.fillRect(i * sx, j * sy, sx + 0.5, sy); }
    for (let j = 0; j < ny; j++) { g.fillStyle = 'rgba(30,14,8,.4)'; g.fillRect(0, j * sy, w, 2); }
  } },
  tugla: { renk: '#b07a58', olcek: 2, puruz: 0.92, ciz(g, w, h, r) {
    g.fillStyle = '#d8cfc2'; g.fillRect(0, 0, w, h); const n = 20, sh = h / n;
    for (let i = 0; i < n; i++) for (let x = -(i % 2) * w / 16; x < w; x += w / 8) { const v = 190 + r() * 62; g.fillStyle = gri(v); g.fillRect(x + 1, i * sh + 1, w / 8 - 2, sh - 2); }
  } },
  ahsap: { renk: '#7a5232', olcek: 2, puruz: 0.75, ciz(g, w, h, r) { for (let i = 0; i < 8; i++) { g.fillStyle = gri(205 + r() * 45); g.fillRect(i * w / 8, 0, w / 8, h); g.fillStyle = 'rgba(20,10,4,.5)'; g.fillRect(i * w / 8, 0, 1.6, h); } for (let i = 0; i < 240; i++) { g.fillStyle = `rgba(40,20,8,${r() * 0.16})`; g.fillRect(r() * w, r() * h, 1, 20 + r() * 80); } } },
  metal: { renk: '#a9aeb4', olcek: 4, puruz: 0.42, metal: 0.55, ciz(g, w, h, r) { g.fillStyle = gri(238); g.fillRect(0, 0, w, h); gurultu(g, w, h, 1200, 0.04, r); } },
  altin: { renk: '#e0ac3f', olcek: 2, puruz: 0.28, metal: 0.85, ciz(g, w, h) { g.fillStyle = gri(252); g.fillRect(0, 0, w, h); } },
  cam: { renk: '#3b4c5a', olcek: 3, puruz: 0.12, metal: 0.35, isik: 0.75, ciz(g, w, h, r) { g.fillStyle = gri(222); g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = gri(175 + r() * 80, 0.55); g.fillRect(i * w / 4, j * h / 4, w / 4, h / 4); } } },
  zemin: { renk: '#c4b9a4', olcek: 4, puruz: 0.93, ciz(g, w, h, r) { const n = 8, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = 212 + r() * 40; g.fillStyle = gri(v); g.fillRect(i * s, j * s, s, s); g.strokeStyle = 'rgba(60,52,40,.3)'; g.strokeRect(i * s, j * s, s, s); } gurultu(g, w, h, 2500, 0.06, r); } },
  cim: { renk: '#5f7f3a', olcek: 12, puruz: 1, ciz(g, w, h, r) { g.fillStyle = gri(214); g.fillRect(0, 0, w, h); gurultu(g, w, h, 26000, 0.2, r, 2.4); } },
  yaprak: { renk: '#4c6b33', olcek: 3, puruz: 1, ciz(g, w, h, r) { g.fillStyle = gri(188); g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = r() < 0.5 ? `rgba(0,0,0,${0.3 * r()})` : `rgba(255,255,220,${0.32 * r()})`; g.beginPath(); g.arc(r() * w, r() * h, 2 + r() * 5, 0, 7); g.fill(); } } },
  su: { renk: '#3f6f7c', olcek: 6, puruz: 0.08, metal: 0.2, ciz(g, w, h, r) { g.fillStyle = gri(235); g.fillRect(0, 0, w, h); gurultu(g, w, h, 900, 0.08, r, 12); } }
};
export const MALZEME_ADLARI = Object.keys(TANIM);
const depo = new Map(), BUYUK = ['tas', 'kursun', 'tugla', 'kiremit', 'cini'], KABART = { tas: 1.3, mermer: 0.25, kursun: 0.9, cini: 0.8, kiremit: 2, tugla: 1.5, ahsap: 1, zemin: 1, duz: 0.7, metal: 0.25, cim: 1.4, yaprak: 1.4, su: 0.5 };

/** Paylaşılan malzemeyi verir. Her çağrı aynı nesneyi döndürür, çizim çağrısı artmaz. */
export function malzeme(ad) {
  if (depo.has(ad)) return depo.get(ad);
  const t = TANIM[ad]; if (!t) throw new Error('Bilinmeyen malzeme: ' + ad);
  const r = rastgele(ad.length * 977 + ad.charCodeAt(0));
  const B = ayrinti.yuksek ? (BUYUK.includes(ad) ? 1024 : 512) : 256, D = doku(B, B, g => { g.scale(B / 256, B / 256); t.ciz(g, 256, 256, r); if (B > 256) { g.setTransform(1, 0, 0, 1, 0, 0); if (KABART[ad]) gurultu(g, B, B, B * 34, 0.075, r, 2.2); } });
  const m = new THREE.MeshStandardMaterial({ map: D, roughness: t.puruz, metalness: t.metal || 0, vertexColors: true, side: THREE.DoubleSide });
  if (ayrinti.yuksek && KABART[ad]) { m.normalMap = kabartma(D, KABART[ad]); m.normalScale.setScalar(1); }
  m.defines.AYDINLATMA = (t.isik ? 0.05 : ['cim', 'yaprak', 'zemin', 'su'].includes(ad) ? 0.12 : 0.62).toFixed(2);
  if (t.isik) m.defines.CAM_ISIK = t.isik.toFixed(2); if (!ayrinti.hafif) m.defines.YAPI_TABLO = 1;   // yapıların ortak ağı (yapi-ag.js)
  m.shadowSide = THREE.DoubleSide;
  m.name = ad; m.userData.olcek = t.olcek; m.userData.renk = t.renk; depo.set(ad, m); return m;
}

/** Yapıya özel doku (yazı, hat, çini panosu, cam cephe). olcek verilirse duvar gibi metreyle döşenir, verilmezse 0-1 UV kullanılır. hemen: çizerken yerleşim de hesaplanıyorsa (atlas) çizim ertelenmez */
export function ozelMalzeme(ad, gen, yuk, ciz, { olcek = 0, puruz = 0.8, metal = 0, aydinlatma = 0.6, camIsik = 0, saydam = false, tohum = 7, hemen = false } = {}) {
  if (depo.has(ad)) return depo.get(ad);
  const r = rastgele(tohum);
  const m = new THREE.MeshStandardMaterial({ map: doku(gen, yuk, (g, w, h) => ciz(g, w, h, r), { tekrar: true, hemen }), roughness: puruz, metalness: metal, vertexColors: true, side: THREE.DoubleSide, alphaTest: saydam ? 0.5 : 0 });
  if (ayrinti.yuksek && !saydam) m.normalMap = kabartma(m.map, 0.6);
  m.defines.AYDINLATMA = aydinlatma.toFixed(2); if (camIsik) m.defines.CAM_ISIK = camIsik.toFixed(2); if (!ayrinti.hafif) m.defines.YAPI_TABLO = 1;
  m.name = ad; m.userData.olcek = olcek; m.userData.renk = '#ffffff'; depo.set(ad, m); return m;
}

// ---------- Yapici ----------
const V = new THREE.Vector3(), N3 = new THREE.Matrix3();

/**
 * Parçaları malzemeye göre biriktirip az sayıda ağda birleştirir.
 *   const y = new Yapici();
 *   y.it(10, 0, 5, Math.PI / 6, () => { y.kutu('tas', 12, 6, 8); });
 *   y.ince(() => { ... });    // yalnızca yakından görünen ayrıntılar
 *   return y.bitir();
 * Ortak seçenekler (son parametre): { x, y, z, don (y ekseninde radyan), renk, ton (0.9 = %10 koyu) }
 */
export class Yapici {
  constructor(tohum = 5) { this.r = rastgele(tohum); this.kap = { kaba: new Map(), ince: new Map() }; this.hedef = 'kaba'; this.m = new THREE.Matrix4(); this.carpisma = []; this.isiklar = []; this.agaclar = []; }

  // --- konum yığını: içindeki her şey (x,y,z)'ye taşınır ve y ekseninde döndürülür (saat yönünün tersi, yukarıdan bakınca) ---
  it(x, y, z, don, fn) {
    const eski = this.m.clone();
    this.m.multiply(new THREE.Matrix4().makeRotationY(don || 0).setPosition(x, y, z));
    try { fn(); } finally { this.m.copy(eski); }
    return this;
  }
  /** Serbest dönüşüm (eğme, ölçek): mat THREE.Matrix4 */
  donustur(mat, fn) { const eski = this.m.clone(); this.m.multiply(mat); try { fn(); } finally { this.m.copy(eski); } return this; }
  /** Yalnızca ~900 m'den yakında çizilecek ayrıntılar */
  ince(fn) { const h = this.hedef; this.hedef = 'ince'; try { fn(); } finally { this.hedef = h; } return this; }

  /** Kayıttan kurulurken: parçanın yalnız malzemesi ve sırası gerekir */
  _yer(mal) { const mt = typeof mal === 'string' ? malzeme(mal) : mal, h = this.kap[this.hedef]; if (!h.has(mt)) h.set(mt, { p: [], n: [], u: [], c: [], i: [] }); return this; }

  /** Herhangi bir THREE.BufferGeometry ekler. uv: 'kutu' (metre, varsayılan) | 'aynen' (geometrinin kendi UV'si) */
  ekle(mal, geo, o = {}) {
    if (kayit?.oku) return this._yer(mal);
    const mt = typeof mal === 'string' ? malzeme(mal) : mal;
    const uvTur = o.uv || (mt.userData.olcek ? 'kutu' : 'aynen');
    if (!geo.attributes.normal) geo.computeVertexNormals();
    const p = geo.attributes.position, n = geo.attributes.normal, u = geo.attributes.uv, ix = geo.index;
    let k = this.kap[this.hedef].get(mt);
    if (!k) this.kap[this.hedef].set(mt, k = { p: [], n: [], u: [], c: [], i: [] });
    const M = this.m.clone();
    if (o.x || o.y || o.z || o.don) M.multiply(new THREE.Matrix4().makeRotationY(o.don || 0).setPosition(o.x || 0, o.y || 0, o.z || 0));
    N3.getNormalMatrix(M);
    const renk = new THREE.Color(o.renk || mt.userData.renk).multiplyScalar(o.ton || 1);
    const bas = k.p.length / 3, olc = mt.userData.olcek || 1;
    for (let i = 0; i < p.count; i++) {
      const px = p.getX(i), py = p.getY(i), pz = p.getZ(i), nx = n.getX(i), ny = n.getY(i), nz = n.getZ(i);
      V.set(px, py, pz).applyMatrix4(M); k.p.push(V.x, V.y, V.z);
      V.set(nx, ny, nz).applyMatrix3(N3).normalize(); k.n.push(V.x, V.y, V.z);
      if (uvTur === 'aynen' && u) k.u.push(u.getX(i), u.getY(i));
      else if (uvTur === 'metre' && u) k.u.push(u.getX(i) / olc, u.getY(i) / olc);
      else {
        const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
        if (ay > ax && ay > az) k.u.push(px / olc, pz / olc); else if (ax > az) k.u.push(pz / olc, py / olc); else k.u.push(px / olc, py / olc);
      }
      const g = o.golge ? 1 - o.golge * (1 - Math.min(1, Math.max(0, py / (o.golgeYuk || 4)))) : 1;
      k.c.push(renk.r * g, renk.g * g, renk.b * g);
    }
    if (ix) for (let i = 0; i < ix.count; i++) k.i.push(bas + ix.getX(i)); else for (let i = 0; i < p.count; i++) k.i.push(bas + i);
    return this;
  }

  /** Tabanı y'de, ortası x,z'de duran kutu */
  kutu(mal, gen, yuk, der, o = {}) { if (kayit?.oku) return this._yer(mal); const g = new THREE.BoxGeometry(gen, yuk, der); g.translate(0, yuk / 2, 0); return this.ekle(mal, g, o); }

  /** Çokgen taban (yerel [x,z] noktaları) y0-y1 arası yükselir. OSM taban çizimlerini doğrudan kullanmak için. delikler: iç avlular */
  prizma(mal, noktalar, y0, y1, o = {}) {
    if (kayit?.oku) return this._yer(mal);
    let n = noktalar.map(a => new THREE.Vector2(a[0], -a[1]));
    if (n.length > 1 && n[0].distanceTo(n[n.length - 1]) < 0.01) n.pop();
    if (THREE.ShapeUtils.area(n) < 0) n = n.reverse();
    const s = new THREE.Shape(n);
    for (const d of o.delikler || []) s.holes.push(new THREE.Path(d.map(a => new THREE.Vector2(a[0], -a[1]))));
    const g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false, curveSegments: 6 });
    g.rotateX(-Math.PI / 2); g.translate(0, y0, 0);
    return this.ekle(mal, g, o);
  }

  /** Düzgün çokgen gövde ya da silindir: r0 alt, r1 üst yarıçap, n kenar. duz: köşeli görünüm (varsayılan n<=16) */
  govde(mal, r0, r1, h, n = 24, o = {}) {
    if (kayit?.oku) return this._yer(mal);
    let g = new THREE.CylinderGeometry(Math.max(r1, 1e-3), Math.max(r0, 1e-3), h, n, 1, !!o.acik, o.aci0 || 0, o.aci || Math.PI * 2);
    if (o.duz ?? n <= 16) { g = g.toNonIndexed(); g.computeVertexNormals(); }
    g.translate(0, h / 2, 0); this._silindirUv(g, Math.max(r0, r1)); return this.ekle(mal, g, { uv: 'metre', ...o });
  }

  /** Dönel yüzey. profil: [[yarıçap, y], ...] alttan üste. n: dilim sayısı */
  donel(mal, profil, n = 32, o = {}) {
    if (kayit?.oku) return this._yer(mal);
    let g = new THREE.LatheGeometry(profil.map(a => new THREE.Vector2(Math.max(a[0], 1e-3), a[1])), n, o.aci0 || 0, o.aci || Math.PI * 2);
    if (o.duz) { g = g.toNonIndexed(); g.computeVertexNormals(); }
    this._silindirUv(g, Math.max(...profil.map(a => a[0]))); return this.ekle(mal, g, { uv: 'metre', ...o });
  }

  /** Dilimli (yivli) dönel yüzey: Kubbe-i Hadra gövdesi, yivli minare. derinlik: dilim çıkıntısı (yarıçap oranı); tip 'disbukey' | 'icbukey' | 'ucgen' */
  dilimli(mal, profil, dilim, derinlik, o = {}) {
    if (kayit?.oku) return this._yer(mal);
    const alt = o.alt || 6, n = dilim * alt, pk = [], uv = [], ix = [], rmax = Math.max(...profil.map(a => a[0]));
    const f = t => { const s = Math.abs(((t % 1) + 1) % 1 - 0.5) * 2; return o.tip === 'icbukey' ? s * s : o.tip === 'ucgen' ? 1 - s : Math.sqrt(Math.max(0, 1 - s * s)); };
    let yol = 0;
    profil.forEach(([r, y], j) => {
      if (j) yol += Math.hypot(r - profil[j - 1][0], y - profil[j - 1][1]);
      for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2 + (o.aci0 || 0), R = r * (1 - derinlik + derinlik * f(i / alt)); pk.push(Math.sin(a) * R, y, Math.cos(a) * R); uv.push(i / n * Math.PI * 2 * rmax, yol); }
    });
    const s = n + 1;
    for (let j = 0; j < profil.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * s + i, b = a + 1, c = a + s, d = c + 1; ix.push(a, b, d, a, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pk, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
    return this.ekle(mal, g, { uv: 'metre', ...o });
  }
  _silindirUv(g, r) { const u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * Math.PI * 2 * r, p.getY(i) + Math.hypot(p.getX(i), p.getZ(i)) * -0.6); }

  /** Kubbe: r yarıçap, h yükseklik (varsayılan basık yarım küre). sivri: 0 küre, 1 soğan gibi sivri */
  kubbe(mal, r, h = r * 0.9, n = 28, o = {}) {
    const p = [], k = o.halka || 9, s = o.sivri || 0;
    for (let i = 0; i <= k; i++) { const t = i / k * Math.PI / 2; p.push([r * Math.cos(t) * (1 - s * 0.12 * Math.sin(2 * t)), h * (Math.sin(t) * (1 - s * 0.15) + s * 0.15 * Math.pow(i / k, 3))]); }
    return this.donel(mal, p, n, o);
  }

  /** Dört yana eğimli (kırma) çatı; sacak: saçak taşması */
  kirmaCati(mal, gen, der, h, o = {}) {
    const s = o.sacak || 0, a = gen / 2 + s, b = der / 2 + s, m = Math.max(0, a - b), m2 = Math.max(0, b - a);
    const U = [[-m, h, -m2], [m, h, m2]];
    const K = [[-a, 0, -b], [a, 0, -b], [a, 0, b], [-a, 0, b]];
    const yuz = a >= b ? [[K[3], K[2], U[1], U[0]], [K[1], K[0], U[0], U[1]], [K[2], K[1], U[1]], [K[0], K[3], U[0]]]
      : [[K[2], K[1], U[0], U[1]], [K[0], K[3], U[1], U[0]], [K[3], K[2], U[1]], [K[1], K[0], U[0]]];
    return this.yuzler(mal, [...yuz, [K[0], K[1], K[2], K[3]]], o);
  }
  /** Beşik çatı; mahya x ekseni boyunca */
  besikCati(mal, gen, der, h, o = {}) {
    const s = o.sacak || 0, a = gen / 2 + s, b = der / 2 + s;
    return this.yuzler(mal, [[[-a, 0, b], [a, 0, b], [a, h, 0], [-a, h, 0]], [[a, 0, -b], [-a, 0, -b], [-a, h, 0], [a, h, 0]], [[a, 0, b], [a, 0, -b], [a, h, 0]], [[-a, 0, -b], [-a, 0, b], [-a, h, 0]], [[-a, 0, -b], [a, 0, -b], [a, 0, b], [-a, 0, b]]], o);
  }
  /** Düz yüzler: her yüz 3+ köşe [x,y,z], dışarıdan bakınca saat yönünün tersi. UV eğim boyunca metre. */
  yuzler(mal, yuzler, o = {}) {
    if (kayit?.oku) return this._yer(mal);
    const p = [], n = [], u = [];
    const A = new THREE.Vector3(), B = new THREE.Vector3(), Nn = new THREE.Vector3(), T = new THREE.Vector3(), S = new THREE.Vector3(), Q = new THREE.Vector3();
    for (const y of yuzler) {
      A.fromArray(y[1]).sub(Q.fromArray(y[0])); B.fromArray(y[2]).sub(Q); Nn.crossVectors(A, B).normalize();
      T.set(0, 1, 0).cross(Nn); if (T.lengthSq() < 1e-4) T.set(1, 0, 0); T.normalize(); S.crossVectors(Nn, T);
      for (let i = 1; i < y.length - 1; i++) for (const k of [y[0], y[i], y[i + 1]]) { p.push(...k); n.push(Nn.x, Nn.y, Nn.z); Q.fromArray(k); u.push(Q.dot(T), Q.dot(S)); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
    return this.ekle(mal, g, { uv: 'metre', ...o });
  }

  /**
   * Açıklıklı duvar: ortası x'te, tabanı y'de, ön yüzü +z'ye bakar.
   * aciklar: [{ x, y, gen, yuk, tip }] tip: 'yuvarlak' | 'sivri' | 'duz' | 'bursa'; yuk toplam yüksekliktir.
   */
  acikliDuvar(mal, gen, yuk, kalin, aciklar = [], o = {}) {
    if (kayit?.oku) return this._yer(mal);
    const s = new THREE.Shape([[-gen / 2, 0], [gen / 2, 0], [gen / 2, yuk], [-gen / 2, yuk]].map(a => new THREE.Vector2(...a)));
    for (const a of aciklar) s.holes.push(kemerYolu(a, Math.max(a.y || 0, 0.001)));
    const g = new THREE.ExtrudeGeometry(s, { depth: kalin, bevelEnabled: false, curveSegments: o.kavis || 8 }); g.translate(0, 0, -kalin / 2);
    return this.ekle(mal, g, o);
  }
  /** Kemerli düz levha (pencere camı, kapı, pano): +z'ye bakar, z'de durur */
  kemerLevha(mal, a, o = {}) { if (kayit?.oku) return this._yer(mal); const p = kemerYolu({ ...a, x: 0 }, 0); const g = new THREE.ShapeGeometry(new THREE.Shape(p.getPoints(8)), 8); return this.ekle(mal, g, { x: a.x || 0, y: a.y || 0, ...o }); }
  /** Pencere: söve + cam. +z'ye bakar, z duvar yüzüdür. */
  pencere(gen, yuk, o = {}) {
    const { x = 0, y = 0, z = 0, tip = 'duz', sove = 0.14, soveMal = 'duz', soveRenk = '#e8e0cc', camRenk, don = 0 } = o;
    if (kayit?.oku) { if (sove) this._yer(soveMal); return this._yer('cam'); }
    return this.it(x, y, z, don, () => {
      if (sove) { const dis = kemerYolu({ gen: gen + 2 * sove, yuk: yuk + sove, tip }, 0), sk = new THREE.Shape(dis.getPoints(8)); sk.holes.push(kemerYolu({ gen, yuk, tip }, 0.001)); this.ekle(soveMal, new THREE.ExtrudeGeometry(sk, { depth: 0.12, bevelEnabled: false, curveSegments: 8 }), { renk: soveRenk }); }
      this.kemerLevha('cam', { gen, yuk, tip }, { z: 0.04, renk: camRenk });
    });
  }

  /** Alem: h toplam yükseklik */
  alem(h, o = {}) {
    const p = [[0.06, 0], [0.05, 0.1], [0.16, 0.18], [0.2, 0.26], [0.14, 0.34], [0.04, 0.4], [0.04, 0.46], [0.11, 0.52], [0.12, 0.58], [0.05, 0.64], [0.03, 0.7], [0.03, 0.78]].map(([r, y]) => [r * h * 0.6, y * h]);
    return this.it(o.x || 0, o.y || 0, o.z || 0, o.don || 0, () => {
      this.donel('altin', p, 10);
      const hilal = new THREE.TorusGeometry(h * 0.11, h * 0.022, 5, 14, Math.PI * 1.55); hilal.rotateZ(Math.PI / 2 + Math.PI * 0.225); hilal.translate(0, h * 0.88, 0); this.ekle('altin', hilal);
    });
  }

  /**
   * Minare. Ölçüler metre, bütün yükseklikler zeminden.
   * { kaide: {gen, yuk}, pabuc: yuk, govde: {r, ust, kenar, yiv, mal, renk}, serefeler: [y...], serefe: {r, renk}, petek: {r, ust}, kulah: {yuk, mal, renk}, alem }
   */
  minare(o) {
    const k = o.kaide || { gen: 3.2, yuk: 6 }, g = { r: 1.3, ust: 24, kenar: 16, mal: 'tas', ...o.govde }, s = { r: g.r * 1.75, mal: g.mal, renk: g.renk, ...o.serefe };
    const pabuc = o.pabuc ?? 2, pt = { r: g.r * 0.82, ust: g.ust + 5, ...o.petek }, kl = { yuk: 6, mal: 'kursun', ...o.kulah };
    return this.it(o.x || 0, o.y || 0, o.z || 0, o.don || 0, () => {
      if (k.yuk > 0) { if (k.kenar && k.kenar !== 4) this.govde(k.mal || g.mal, k.gen / 2, k.gen / 2, k.yuk, k.kenar, { renk: k.renk || g.renk }); else this.kutu(k.mal || g.mal, k.gen, k.yuk, k.gen, { renk: k.renk || g.renk }); }
      if (pabuc) this.govde(k.mal || g.mal, k.gen / 2 * (k.kenar && k.kenar !== 4 ? 1 : 1.32), g.r, pabuc, k.kenar && k.kenar !== 4 ? k.kenar : 8, { y: k.yuk, renk: k.renk || g.renk, aci0: Math.PI / 8 });
      const y0 = k.yuk + pabuc, tepe = Math.max(...(o.serefeler || [g.ust]));
      const gövdeCiz = (r, a, b) => g.yiv ? this.dilimli(g.mal, [[r, a], [r * 0.985, b]], g.yiv, 0.09, { renk: g.renk, tip: g.yivTip || 'disbukey', alt: 4 }) : this.govde(g.mal, r, r * 0.985, b - a, g.kenar, { y: a, renk: g.renk });
      let alt = y0, r = g.r;
      for (const sy of o.serefeler || [g.ust]) {
        gövdeCiz(r, alt, sy);
        // mukarnaslı şerefe altı: kademeli genişleme
        const kad = 5; for (let i = 0; i < kad; i++) { const t = (i + 1) / kad, rr = r + (s.r - r) * Math.pow(t, 0.8); this.govde(s.mal, rr * 0.93, rr, 1.5 / kad, 16, { y: sy - 1.5 + i * 1.5 / kad, renk: s.renk }); }
        this.govde(s.mal, s.r, s.r, 0.22, 16, { y: sy, renk: s.renk });
        this.donel(s.mal, [[s.r - 0.16, sy + 0.2], [s.r - 0.16, sy + 1.15], [s.r, sy + 1.15], [s.r, sy + 0.2]], 16, { renk: s.korkulukRenk || s.renk, duz: true });
        alt = sy + 0.2; if (sy === tepe) r = pt.r;
      }
      this.govde(g.mal, pt.r, pt.r * 0.98, pt.ust - alt, g.kenar, { y: alt, renk: pt.renk || g.renk });
      this.ince(() => this.kemerLevha('ahsap', { gen: 0.7, yuk: 1.9, tip: 'yuvarlak' }, { y: alt, z: pt.r + 0.03, renk: '#3a2a1c' }));
      this.govde(kl.mal, pt.r * 1.22, pt.r * 1.22, 0.3, 16, { y: pt.ust, renk: kl.renk });
      this.donel(kl.mal, [[pt.r * 1.22, pt.ust + 0.3], [pt.r * 1.02, pt.ust + 0.3 + kl.yuk * 0.14], [pt.r * 0.5, pt.ust + kl.yuk * 0.6], [0.05, pt.ust + kl.yuk]], 16, { renk: kl.renk, duz: false });
      this.alem(o.alem || 2, { y: pt.ust + kl.yuk - 0.1 });
    });
  }

  /** Oyunda ağaç geometriyle değil, şehrin ağaç düzeniyle çizilir (agac.js); o düzen yoksa ya da bitki çalıysa false döner */
  agacKoy(x, z, h, tip = 'cinar', o = {}) {
    if (!ayrinti.agac || tip === 'cali' || h < 1.6) return false; const p = new THREE.Vector3(x, o.y || 0, z).applyMatrix4(this.m), c = o.renk ? new THREE.Color(o.renk) : null;
    this.agaclar.push([p.x, p.y, p.z, h, { cam: 1, servi: 2, mazi: 2 }[tip] ?? 0, o.cesit ?? (tip === 'mazi' ? 10 : c && c.r > c.g * 1.25 ? 5 : tip === 'cam' && c && c.b > c.g ? 9 : undefined)]); return true;
  }
  /** Ağaç: tip 'cinar' | 'cam' | 'servi' | 'cali' */
  agac(x, z, h = 8, tip = 'cinar', o = {}) {
    if (this.agacKoy(x, z, h, tip, o)) return this;
    const r = this.r, ton = 0.8 + r() * 0.4, y = o.y || 0;
    return this.it(x, y, z, r() * 6, () => {
      if (tip === 'servi') { this.donel('yaprak', [[h * 0.03, 0.3], [h * 0.1, h * 0.15], [h * 0.105, h * 0.4], [h * 0.06, h * 0.78], [0, h]], 7, { renk: '#2f4a2c', ton }); return; }
      this.govde('ahsap', h * 0.03, h * 0.02, h * 0.45, 5, { renk: '#5b4632' });
      if (tip === 'cam') { for (let i = 0; i < 4; i++) this.govde('yaprak', h * (0.24 - i * 0.05), h * 0.02, h * 0.3, 7, { y: h * (0.2 + i * 0.18), renk: '#33502f', ton: ton * (0.9 + i * 0.06) }); return; }
      const n = tip === 'cali' ? 1 : 3;
      for (let i = 0; i < n; i++) { const g = new THREE.IcosahedronGeometry(h * (0.2 + r() * 0.07), 1), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const b = 1 + 0.22 * Math.sin(p.getX(j) * 9.1 + p.getY(j) * 7.3 + p.getZ(j) * 5.7 + i); p.setXYZ(j, p.getX(j) * b, p.getY(j) * b * 0.9, p.getZ(j) * b); } g.computeVertexNormals(); this.ekle('yaprak', g, { x: (r() - 0.5) * h * 0.26, y: h * (0.55 + i * 0.13), z: (r() - 0.5) * h * 0.26, renk: o.renk || '#55753a', ton: ton * (0.88 + i * 0.1) }); }
    });
  }

  /** Türk bayrağı direğiyle; dalgalanmaz, +x yönüne uzar */
  bayrak(x, z, h = 12, o = {}) {
    const m = ozelMalzeme('bayrak', 384, 256, (g, w, hh) => { g.fillStyle = '#e30a17'; g.fillRect(0, 0, w, hh); g.fillStyle = '#fff'; g.beginPath(); g.arc(hh * 0.5, hh / 2, hh * 0.25, 0, 7); g.fill(); g.fillStyle = '#e30a17'; g.beginPath(); g.arc(hh * 0.5625, hh / 2, hh * 0.2, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = Math.PI + i * Math.PI / 5, R = i % 2 ? hh * 0.0478 : hh * 0.125; g.lineTo(hh * 0.8542 + Math.cos(a) * R, hh / 2 + Math.sin(a) * R); } g.fill(); }, { aydinlatma: 0.7 });
    const fy = o.boy || h * 0.16, fx = fy * 1.5;
    return this.it(x, o.y || 0, z, o.don || 0, () => { this.govde('metal', 0.09, 0.05, h, 7); const g = new THREE.PlaneGeometry(fx, fy, 8, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / fx + 0.5) * 5) * fy * 0.09); g.computeVertexNormals(); g.translate(fx / 2, h - fy / 2 - 0.1, 0); this.ekle(m, g); });
  }

  /** Tabela yazısı; +z'ye bakar */
  yazi(metin, gen, yuk, o = {}) {
    const ad = 'yazi:' + metin + (o.zemin || '') + (o.yaziRenk || '') + (o.font || '');
    const m = ozelMalzeme(ad, 1024, Math.max(32, Math.round(1024 * yuk / gen)), (g, w, h) => {
      if (o.zemin) { g.fillStyle = o.zemin; g.fillRect(0, 0, w, h); } else g.clearRect(0, 0, w, h);
      let b = h * 0.78; g.font = `${o.font || '700'} ${b}px Georgia, serif`; const en = g.measureText(metin).width; if (en > w * 0.95) { b *= w * 0.95 / en; g.font = `${o.font || '700'} ${b}px Georgia, serif`; }
      g.fillStyle = o.yaziRenk || '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(metin, w / 2, h / 2);
    }, { saydam: !o.zemin, aydinlatma: 0.9 });
    const g = new THREE.PlaneGeometry(gen, yuk); g.translate(0, yuk / 2, 0); return this.ekle(m, g, o);
  }

  /** Çarpışma kutusu: jet buna girerse çarpar. x,z merkez; gen,der boyut; yuk tepe yüksekliği; don radyan. alt verilirse kutu havada asılıdır: tabanı o yükseklikte kalır, altından yürünür (içi gezilen kubbenin üstü) */
  engel(x, z, gen, der, yuk, don = 0, alt = null) { const p = new THREE.Vector3(x, 0, z).applyMatrix4(this.m), a = Math.atan2(-this.m.elements[2], this.m.elements[0]); this.carpisma.push({ x: p.x, z: p.z, gen, der, yuk: yuk + p.y, don: don + a, t: p.y }); if (alt !== null) Object.assign(this.carpisma.at(-1), { t: alt + p.y, y0: alt + p.y, asili: true }); return this; }
  /** Gece parlayan nokta (kırmızı ikaz lambası, fener): renk ve boy (m) */
  lamba(x, y, z, renk = '#ffd9a0', boy = 3) { const p = new THREE.Vector3(x, y, z).applyMatrix4(this.m); this.isiklar.push({ x: p.x, y: p.y, z: p.z, renk, boy }); return this; }

  bitir() {
    const kok = new THREE.Group(); let ucgen = 0, ag = 0;
    for (const kat of ['kaba', 'ince']) {
      const grup = new THREE.Group(); grup.name = kat;
      for (const [mt, k] of this.kap[kat]) {
        const g = new THREE.BufferGeometry(), ad = kat + ':' + mt.name; let s = null;
        if (kayit?.oku) { s = kayit.oku[kayit.n++]; if (s?.ad !== ad) throw new Error(ad + ' yerine ' + s?.ad); }
        else {
          const v = k.p.length / 3, enBuyuk = k.i.reduce((q, w) => w > q ? w : q, 0); s = { ad, p: new Float32Array(k.p), n: sikis(k.n, Int8Array, 127), u: new Float32Array(k.u), c: k.c.some(q => q > 1) ? sikis(k.c, Float32Array, 1, 1) : sikis(k.c, Uint16Array, 65535, 65535), i: enBuyuk < 65535 && v < 65536 ? new Uint16Array(k.i) : new Uint32Array(k.i), kure: null }; const q = yapiKumele(s.p, s.i, mt.transparent || mt.alphaTest > 0); s.i = q.i; s.k = q.k; s.h = q.h; [s.p, s.n, s.u, s.c] = koseDiz(s.i, [s.p, 3], [s.n, 4], [s.u, 2], [s.c, 4]);
        }
        g.setAttribute('position', new THREE.BufferAttribute(s.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(s.n, 4, true));
        g.setAttribute('uv', new THREE.BufferAttribute(s.u, 2)); g.setAttribute('color', new THREE.BufferAttribute(s.c, 4, !(s.c instanceof Float32Array))); g.setIndex(new THREE.BufferAttribute(s.i, 1));
        if (s.kure) g.boundingSphere = new THREE.Sphere(new THREE.Vector3(s.kure[0], s.kure[1], s.kure[2]), s.kure[3]); else { g.computeBoundingSphere(); const q = g.boundingSphere; s.kure = [q.center.x, q.center.y, q.center.z, q.radius]; } if (kayit?.yaz) kayit.yaz.push(s); veriBirak(g); g.userData.kume = { k: s.k, h: s.h };
        const a = new THREE.Mesh(g, mt); a.name = ad; a.castShadow = kat === 'kaba' && !['zemin', 'cim', 'su'].includes(mt.name); a.receiveShadow = true; a.matrixAutoUpdate = false; grup.add(a); ucgen += s.i.length / 3; ag++;
      }
      kok.add(grup); kok.userData[kat] = grup;
    }
    kok.userData.ucgen = ucgen; kok.userData.ag = ag; kok.userData.carpisma = this.carpisma; kok.userData.isiklar = this.isiklar; kok.userData.agaclar = this.agaclar;
    return kok;
  }
}

/** Kemer biçimli kapalı yol (THREE.Path) */
export function kemerYolu(a, y0 = a.y || 0) {
  const x = a.x || 0, w = a.gen / 2, h = a.yuk, p = new THREE.Path(), tip = a.tip || 'duz';
  p.moveTo(x - w, y0); p.lineTo(x + w, y0);
  if (tip === 'duz') { p.lineTo(x + w, y0 + h); p.lineTo(x - w, y0 + h); }
  else if (tip === 'yuvarlak') { const o = Math.max(0.01, h - w); p.lineTo(x + w, y0 + o); p.absarc(x, y0 + o, w, 0, Math.PI, false); }
  else if (tip === 'bursa') { const o = h - w * 0.7; p.lineTo(x + w, y0 + o); p.quadraticCurveTo(x + w, y0 + h, x + w * 0.35, y0 + h); p.lineTo(x - w * 0.35, y0 + h); p.quadraticCurveTo(x - w, y0 + h, x - w, y0 + o); }
  else { const o = Math.max(0.01, h - w * 1.25); p.lineTo(x + w, y0 + o); p.quadraticCurveTo(x + w * 0.96, y0 + o + (h - o) * 0.62, x, y0 + h); p.quadraticCurveTo(x - w * 0.96, y0 + o + (h - o) * 0.62, x - w, y0 + o); }
  p.closePath(); return p;
}
export { THREE };
