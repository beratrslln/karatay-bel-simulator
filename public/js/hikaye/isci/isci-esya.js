// Duruşların küçük eşyası: 'cay' için ince belli bardakla kırmızı beyaz tabağı, 'defter' için açık kareli defterle kurşun kalem.
// Eşyaları Isci kendi takar; takım (eksen) her zaman duruşun verdiği yerdir, el ile eşya hiçbir karede ayrılmaz.
import * as THREE from 'three'; import { cayBardagi } from '../arac/esya.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI;
/** Bardağın elle tutulan yüksekliği, ağzının ve tabandaki tabağın yeri (bardağın tabanından, m) */
export const BARDAK = { tut: 0.015, agiz: 0.0855, agizR: 0.0272, taban: 0.0045 };
/** Açık defter: iki sayfa yan yana, her biri A6 */
export const DEFTER = { en: 0.105, boy: 0.148, px: 6000 }, SW = Math.round(DEFTER.en * 2 * DEFTER.px), SH = Math.round(DEFTER.boy * DEFTER.px);

// ---- renkli köşeli küçük parçalar: kapak, kâğıt destesi, kalem tek malzemede ----
let OM = null; const ortakMal = () => OM ||= Object.assign(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 }), { name: 'isci-esya' });
function birlestir(l) { const P = [], N = [], C = []; for (const [g0, renk, yer] of l) { const g = g0.toNonIndexed(), p = g.attributes.position, n = g.attributes.normal, r = new THREE.Color(); for (let i = 0; i < p.count; i++) { P.push(p.getX(i) + (yer?.[0] || 0), p.getY(i) + (yer?.[1] || 0), p.getZ(i) + (yer?.[2] || 0)); N.push(n.getX(i), n.getY(i), n.getZ(i)); r.set(typeof renk === 'function' ? renk(p.getY(i)) : renk); C.push(r.r, r.g, r.b); } g0.dispose(); g.dispose(); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g; }

// ---- çay ----
function tabakKur() {
  const g = new THREE.LatheGeometry([[0.0001, 0.001], [0.03, 0.001], [0.033, 0], [0.034, 0.003], [0.047, 0.008], [0.0555, 0.0138], [0.0562, 0.0152], [0.055, 0.0156], [0.046, 0.0107], [0.03, 0.0052], [0.026, 0.0038], [0.0001, 0.0036]].map(p => new THREE.Vector2(...p)), 56), m = new THREE.MeshStandardMaterial({ color: '#d9d4c9', roughness: 0.16 }); m.name = 'isci-tabak'; m.customProgramCacheKey = () => 'isci-tabak';
  // kahvehane tabağı: kenarda kırmızı beyaz dilimler, ağzında ince kırmızı çizgi
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvT = position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vT;').replace('#include <map_fragment>', 'float tr = length(vT.xz), tk = max(fwidth(tr), 1e-5), ta = abs(fract(atan(vT.z, vT.x) * 2.546479) - 0.5) - 0.25, te = max(16.0 * tk / 6.2832 / max(tr, 0.01), 1e-4); float kz = smoothstep(-te, te, ta) * smoothstep(-tk, tk, tr - 0.0365) * smoothstep(tk, -tk, tr - 0.0505); kz = max(kz, smoothstep(-tk, tk, tr - 0.0532)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.36, 0.009, 0.011), kz * smoothstep(0.0, 0.002, vT.y));'); };
  const o = new THREE.Mesh(g, m); o.name = 'isci-tabak'; o.castShadow = o.receiveShadow = true; return o;
}
/** bardak: başlangıcı elin tuttuğu yer, +Y ağza doğru; agiz: ağzın ortası (buhar buraya); orta: ağzın 5 cm altı, bardağın beli */
export function cayKur() {
  const bardak = new THREE.Group(), b = cayBardagi({ seviye: 0.84 }), agiz = new THREE.Object3D(), orta = new THREE.Object3D(), tabak = new THREE.Group(), t = tabakKur(); bardak.name = 'isci-bardak'; b.position.y = -BARDAK.tut; agiz.name = 'bardak-agiz'; agiz.position.y = BARDAK.agiz - BARDAK.tut; orta.name = 'bardak-orta'; orta.position.y = agiz.position.y - 0.05; bardak.add(b, agiz, orta); tabak.name = 'isci-tabak-yeri'; tabak.add(t); bardak.visible = tabak.visible = false;
  return { bardak, agiz, orta, tabak, boz() { b.boz(); t.geometry.dispose(); t.material.dispose(); } };
}

// ---- defter ----
/** Sayfanın kâğıt kıvrımı: sırta yaklaşırken kabarır, dış alt köşesi biraz kalkıktır. x: sırttan uzaklık */
const kivrim = (x, z) => 0.0046 + 0.0042 * Math.exp(-(((x - 0.013) / 0.017) ** 2)) * (1 - Math.exp(-((x / 0.0045) ** 2))) + 0.0011 * Math.sin(x / DEFTER.en * PI) + 0.005 * Math.max(0, (x - 0.072) / 0.033) ** 2 * Math.max(0, (z - 0.02) / 0.054) ** 2;
function sayfaAg() { const P = [], U = [], I = [], nx = 18, nz = 8; for (const s of [-1, 1]) { const o = P.length / 3; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = 0.0006 + (i / nx) ** 1.35 * (DEFTER.en - 0.0012), z = (j / nz - 0.5) * DEFTER.boy; P.push(s * x, kivrim(x, z * (s > 0 ? 1 : 0.4)), z); U.push(0.5 + s * 0.5 * x / DEFTER.en, 1 - j / nz); } for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = o + j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; if (s > 0) I.push(a, c, b, b, c, d); else I.push(a, b, c, b, d, c); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; }
/** Boş sayfa: kareli kâğıt, solda not satırları, sağda kurşun kalemle bir sokak krokisi. Yazı okunmaz, el yazısı gibi durur */
export function* sayfaCiz(g) {
  let t = 77; const r = () => { t = (t * 1664525 + 1013904223) >>> 0; return t / 4294967296; }, W = SW, H = SH, mm = DEFTER.px / 1000, tit = v => v + (r() - 0.5) * mm * 0.35; g.fillStyle = '#d5ccb4'; g.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++) { const x = r() * W, y = r() * H, b = (12 + r() * 40) * mm, d = g.createRadialGradient(x, y, 0, x, y, b); d.addColorStop(0, `rgba(${r() < 0.5 ? '120,92,52' : '245,238,220'},${0.05 + r() * 0.06})`); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(x - b, y - b, 2 * b, 2 * b); } yield;
  g.strokeStyle = 'rgba(74,96,128,0.42)'; g.lineWidth = 1.1; g.beginPath(); for (let x = 2.5 * mm; x < W; x += 5 * mm) { g.moveTo(x, 0); g.lineTo(x, H); } for (let y = 4 * mm; y < H; y += 5 * mm) { g.moveTo(0, y); g.lineTo(W, y); } g.stroke(); g.fillStyle = 'rgba(60,48,30,0.16)'; for (let i = 0; i < 6; i++) g.fillRect(W / 2 - i * mm * 0.8, 0, i * mm * 1.6, H); yield;   // sırtın gölgesi
  const kalem = (n, a, k = 1) => { g.strokeStyle = `rgba(34,34,38,${a})`; g.lineWidth = k * mm * 0.42; g.lineCap = g.lineJoin = 'round'; g.beginPath(); n.forEach(([x, y], i) => i ? g.lineTo(tit(x), tit(y)) : g.moveTo(x, y)); g.stroke(); }, bol = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]);
  for (let s = 0; s < 11; s++) { let x = (9 + (s % 4 === 1 ? 6 : 0)) * mm; const y = (17 + s * 10) * mm, son = (s % 4 === 3 ? 48 : 88 - r() * 14) * mm; if (s % 4 === 1) kalem([[x - 4 * mm, y - mm], [x - 2.6 * mm, y - mm]], 0.7); while (x < son) { const n = 2 + (r() * 6 | 0), l = []; for (let h = 0; h < n; h++) { const b = r() < 0.22 ? 3.6 : 1.7, w = (1.5 + r() * 0.8) * mm; l.push([x, y], [x + w * 0.3, y - b * mm], [x + w * 0.62, y - (r() < 0.5 ? 0.2 : b * 0.7) * mm], [x + w * 0.8, y + (r() < 0.12 ? 1.8 : 0) * mm]); x += w; } kalem(l, 0.62 + r() * 0.2); x += 2 * mm; } yield; }
  const X = W / 2, yol = [[[14, 30], [92, 44]], [[14, 36], [92, 50]], [[40, 14], [30, 128]], [[46, 14], [36, 128]], [[34, 92], [94, 98]], [[34, 97], [94, 103]], [[72, 46], [66, 96]]]; for (const [a, b] of yol) { for (let q = 0; q < 2; q++) kalem(bol([X + a[0] * mm, a[1] * mm], [X + b[0] * mm, b[1] * mm], 9), 0.55); yield; }
  for (const [x, y, w, h] of [[52, 56, 13, 16], [52, 76, 11, 13], [77, 58, 14, 12], [76, 76, 13, 15], [12, 50, 14, 20], [11, 78, 14, 11], [54, 20, 16, 12], [76, 26, 14, 11]]) { const a = X + x * mm, b = y * mm, c = a + w * mm, d = b + h * mm; kalem([[a, b], [c, b], [c, d], [a, d], [a, b]], 0.6); for (let q = 1; q < (w + h) / 2.4; q++) { const k = q * 2.4 * mm, x0 = Math.min(c, a + k), y0 = b + Math.max(0, k - w * mm), y1 = Math.min(d, b + k), x1 = a + Math.max(0, k - h * mm); kalem([[x0, y0], [x1, y1]], 0.24, 0.8); } yield; }
  for (const [x, y] of [[41, 33], [36, 94], [69, 72]]) for (let q = 0; q < 3; q++) kalem(Array.from({ length: 15 }, (_, i) => [X + (x + Math.cos(i / 14 * 2 * PI) * (2.6 + q * 0.25)) * mm, (y + Math.sin(i / 14 * 2 * PI) * (2.6 + q * 0.2)) * mm]), 0.8); kalem([[X + 44 * mm, 31 * mm], [X + 58 * mm, 12 * mm], [X + 80 * mm, 12 * mm]], 0.7);
}
const canliDoku = c => { const d = new THREE.CanvasTexture(c); d.colorSpace = THREE.SRGBColorSpace; d.anisotropy = 8; d.userData.canli = true; d.name = 'isci-defter'; return d; };   // canli: sikistir.js bu tuvale dokunmaz, sonradan yeniden çizilir
let ORTAK = null;
/** Bütün işçilerin ortak boş sayfası; isciHazirla dilimlerle çizdirir */
export async function sayfaHazirla(bekle) { if (ORTAK) return; const c = document.createElement('canvas'); c.width = SW; c.height = SH; for (const _ of sayfaCiz(c.getContext('2d'))) await bekle(); ORTAK = canliDoku(c); }
export function esyaBirak() { ORTAK?.dispose(); OM?.dispose(); ORTAK = OM = null; }
/** grup: başlangıcı defterin ortası, +Y sayfadan yukarı, -Z sayfanın üstü; kalem: başlangıcı ucu, +Y arkasına */
export function defterKur() {
  const grup = new THREE.Group(), m = new THREE.MeshStandardMaterial({ map: ORTAK, roughness: 0.94, side: THREE.DoubleSide }), sayfa = new THREE.Mesh(sayfaAg(), m); m.name = 'isci-sayfa'; grup.name = 'isci-defter'; grup.visible = false;
  const kapak = new THREE.Mesh(birlestir([[new THREE.BoxGeometry(0.217, 0.0024, 0.157), '#2c0c0d', [0, -0.0012, 0]], [new THREE.BoxGeometry(0.1035, 0.0044, 0.147), '#a89f88', [-0.0523, 0.0022, 0]], [new THREE.BoxGeometry(0.1035, 0.0044, 0.147), '#a89f88', [0.0523, 0.0022, 0]]]), ortakMal());
  const kalem = new THREE.Mesh(birlestir([[new THREE.LatheGeometry([[0.00005, 0], [0.0009, 0.0035], [0.0036, 0.0165], [0.0037, 0.0166], [0.0037, 0.128], [0.0034, 0.1285], [0.0001, 0.1286]].map(p => new THREE.Vector2(...p)), 6), y => y < 0.004 ? '#17171a' : y < 0.0165 ? '#a9824f' : y < 0.118 ? '#7d1512' : '#14120f']]), ortakMal()); kalem.name = 'isci-kalem';
  for (const o of [sayfa, kapak, kalem]) { o.castShadow = o.receiveShadow = true; grup.add(o); } sayfa.name = 'isci-sayfa'; let ozel = null;
  return { grup, sayfa, kalem,
    /** tuval: sayfaya basılacak resim (tuval ya da resim); null eski sayfaya döner. sayfa: 'sag' | 'sol' | 'cift'; yer: o sayfanın içinde [x, y, en, boy], 0…1 */
    doku(tuval, { sayfa: hangi = 'sag', yer = [0, 0, 1, 1] } = {}) {
      if (!tuval) { ozel?.dispose(); ozel = null; m.map = ORTAK; return; } if (!ozel) { const c = document.createElement('canvas'); c.width = SW; c.height = SH; if (ORTAK) c.getContext('2d').drawImage(ORTAK.image, 0, 0); ozel = canliDoku(c); const yeni = !m.map; m.map = ozel; if (yeni) m.needsUpdate = true; }
      const w = hangi === 'cift' ? SW : SW / 2, x = hangi === 'sag' ? SW / 2 : 0; ozel.image.getContext('2d').drawImage(tuval, x + yer[0] * w, yer[1] * SH, yer[2] * w, yer[3] * SH); ozel.needsUpdate = true;
    },
    boz() { ozel?.dispose(); m.dispose(); for (const o of [sayfa, kapak, kalem]) o.geometry.dispose(); } };
}
