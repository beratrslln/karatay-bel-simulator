// Tramvay durakları: peron, camlı duraklar, korkuluk, turnike, güvenlik kulübesi ve sıradaki tramvayların süresini yazan ekran.
// ÖLÇÜLÜ (OpenStreetMap): peronların yeri, boyu ve eni (tram-tarife.js DURAK). Peronun ön kenarı raya, yüksekliği tramvayın tabanına uyar.
// FOTOĞRAFTAN (Wikimedia Commons "Mevlana tramvay durağı", "Konya'da tramvay durağı", "Kültürpark durağı"): koyu gri yuvarlak direk, yarıklı metal çatı, cam arka duvar,
// turkuaz ad levhası, iki latalı ahşap bank, sarı kabartmalı şerit ve ayak izleri, taş bordür, cam panolu korkuluk, gri turnike, güvenlik kulübesi.
// TAHMİN: durakların perondaki yeri, ekranın biçimi, parçaların tam ölçüsü. Belediye arması konmadı; camda sekiz köşeli yıldız vardır.
// Ekrandaki süre tramvayların kendi tarifesinden okunur (tram-tarife.js gelis): yazan tramvay o sürede gerçekten gelir.
import * as THREE from 'three'; import { evren } from './atmosfer.js'; import { DURAK, YON, gelis } from './tram-tarife.js';

const PI = Math.PI, kir = (v, a, b) => Math.min(b, Math.max(a, v));
export const UST = 0.3, ON = 1.42;                 // peronun ray üstünden yüksekliği; ön kenarının ray ortasına uzaklığı (tramvayın yarı eni 1,275)
const KOD = { adliye: ['H4', 'H5'], selcuk: ['H1', 'H2'] }, SAYDAM = 260, KABA = 1500, HAZIRLA = 620, KARE = 60;
const DIREK = '#34383c', CELIK = '#8b9195', TAS = '#77756f', AHSAP = '#6b4a33', SARI = '#c79a2c', GRI = '#a3a7a8', LACI = '#23384f';

/** Peronlar: { ad, h, s0, yan, boy, en, x, z, y, sefer: [{ h, d }] }. sefer: bu perona yanaşan hatlar ve duraktaki sıraları */
export function peronlar(hat) {
  const l = []; for (const [ad, V] of Object.entries(DURAK)) for (let k = 0; k < V.length; k += 4) {
    const [x, z, boy, en] = V.slice(k, k + 4); let b = 36, h = null, j = 0; for (const q of hat) for (let i = 1; i < q.say - 1; i++) { const d = (q.n[i * 3] - x) ** 2 + (q.n[i * 3 + 2] - z) ** 2; if (d < b) { b = d; h = q; j = i; } } if (!h) continue;
    const n = h.n, dx = n[j * 3 + 3] - n[j * 3 - 3], dz = n[j * 3 + 5] - n[j * 3 - 1], L = Math.hypot(dx, dz), X = x - n[j * 3], Z = z - n[j * 3 + 2], s0 = j * h.adim + (X * dx + Z * dz) / L, yan = Math.sign(dx * Z - dz * X) || 1, u = Math.abs(dx * Z - dz * X) / L, P = { ad, h, s0, yan, boy, en: kir(u + en / 2 - ON, 2.3, 4.2), x, z, y: n[j * 3 + 1], sefer: [], no: l.length, son: k + 4 >= V.length && kir(u + en / 2 - ON, 2.3, 4.2) > 2.65 };   // son: güvenlik kulübesi olan peron; dar peronda yolu kapatmasın diye konmaz
    const c = [0, 0, 0]; for (const q of hat) for (const d of q.durak) { if (d.ad !== ad) continue; q.nokta(d.s, c); if (Math.hypot(c[0] - x, c[2] - z) < 7) P.sefer.push({ h: q, d }); } l.push(P);
  } return l;
}
/** Perondaki yer: u gidiş yönünde ortadan, v ön kenardan içeri (m) → dünya x, y (ray), z */
export function peronYeri(P, u, v, c = [0, 0, 0]) { const a = P.a ||= [0, 0, 0], b = P.b ||= [0, 0, 0]; P.h.nokta(P.s0 + u - 0.5, a); P.h.nokta(P.s0 + u + 0.5, b); const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, m = (ON + v) * P.yan; c[0] = (a[0] + b[0]) / 2 - dz / l * m; c[1] = (a[1] + b[1]) / 2; c[2] = (a[2] + b[2]) / 2 + dx / l * m; return c; }
/** Durakların yeri (u aralığı): peron uzunsa iki, kısaysa bir. Her bölme 3 m */
const golgelikler = P => (P.boy > 60 ? [-P.boy * 0.21, P.boy * 0.21] : [0]).map(o => [o - 4.5, o + 4.5]);
const derin = P => Math.min(P.en - 0.55, 2.1);
export const sureYaz = sn => sn <= 0 ? 'Durakta' : sn < 60 ? `${Math.max(5, Math.round(sn / 5) * 5)} sn` : `${Math.floor(sn / 60)} dk`;
/** Ekrandaki satırlar: [hat kodu, yön, kalan süre (sn)], en yakın üç sefer */
export function seferler(P, zaman) { const l = []; for (const { h, d } of P.sefer) { const y = d.s >= h.tepe - 1 ? 1 : 0, g = gelis(h, d.no, zaman); l.push([KOD[h.ad][y], YON[h.ad][y], g], [KOD[h.ad][y], YON[h.ad][y], g > 0 ? g + h.aralik : gelis(h, d.no, zaman + 60) + 60]); } return l.sort((a, b) => a[2] - b[2]).slice(0, 3); }
/** Yürüyenin ve arabanın çarptığı kutular (yaya.js biçimi): peron bir basamaktır, cam ve kulübe duvardır */
export function peronKutulari(P) {
  const l = [], a = [0, 0, 0], b = [0, 0, 0], kutu = (u0, u1, v0, v1, y0, y1) => { const v = (v0 + v1) / 2; peronYeri(P, u0, v, a); peronYeri(P, u1, v, b); const dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz) || 1; l.push({ x: (a[0] + b[0]) / 2, z: (a[2] + b[2]) / 2, a: L / 2 + 0.02, b: (v1 - v0) / 2, h: (a[1] + b[1]) / 2 + y1, y0: (a[1] + b[1]) / 2 + y0, cs: dx / L, sn: -dz / L, ad: 'durak' }); };
  const n = Math.ceil(P.boy / 10), S = golgelikler(P), W = P.en, g = P.boy - 4.8; for (let i = 0; i < n; i++) kutu(-g / 2 + g * i / n, -g / 2 + g * (i + 1) / n, 0, W, -1.4, UST);
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const p = s * (g / 2 + 2.4 - i * 0.6), q = p - s * 0.6; kutu(Math.min(p, q), Math.max(p, q), 0, W, -1.4, 0.03 + (UST - 0.03) * (i + 0.5) / 4); }   // iki uçtaki rampa
  for (const [a0, a1] of S) { kutu(a0, a1, W - 0.3, W - 0.22, UST, 2.6); kutu(a0 + 0.5, a1 - 0.5, W - 0.8, W - 0.4, UST, UST + 0.46); } let u = -P.boy / 2 + 1.2; for (const [a0, a1] of [...S, [P.boy / 2 - 1.2, 0]]) { if (a0 - u > 1) for (let q = u, m = Math.ceil((a0 - u) / 10), i = 0; i < m; i++) kutu(q + (a0 - q) * i / m, q + (a0 - q) * (i + 1) / m, W - 0.2, W - 0.12, UST, UST + 1.12); u = a1; }
  const e = -P.boy / 2; kutu(e + 0.5, e + 1.7, 0.95, 1.2, UST, UST + 1.05); if (W > 2.5) kutu(e + 0.5, e + 1.7, 1.95, 2.2, UST, UST + 1.05); if (P.son) kutu(P.boy / 2 - 4.2, P.boy / 2 - 2.8, W - 1.55, W - 0.25, UST, 2.8); return l;
}

// ---------------------------------------------------------------- örgü
class Ag {
  constructor(P, o) { this.P = P; this.o = o; this.p = []; this.n = []; this.c = []; this.t = []; this.l = []; this.i = []; this.r = new THREE.Color(); }
  yer(u, y, v) { const q = peronYeri(this.P, u, v), o = this.o; return [q[0] - o[0], q[1] - o[1] + y, q[2] - o[2]]; }
  /** a, b, c, d: [u, y, v] köşeler, dıştan bakınca saat yönünün tersi (yan 1 için) */
  dort(a, b, c, d, renk, uv = null) {
    let K = [a, b, c, d], U = uv || K.map(q => [q[0], q[2] + q[1]]); if (this.P.yan < 0) { K = [d, c, b, a]; U = [...U].reverse(); } const Q = K.map(q => this.yer(...q)), e = [0, 1, 2].map(i => Q[1][i] - Q[0][i]), f = [0, 1, 2].map(i => Q[3][i] - Q[0][i]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], L = Math.hypot(...n) || 1, s = this.p.length / 3; this.r.set(renk);
    for (let i = 0; i < 4; i++) { this.p.push(...Q[i]); this.n.push(n[0] / L, n[1] / L, n[2] / L); this.c.push(this.r.r, this.r.g, this.r.b); this.t.push(...U[i]); } this.i.push(s, s + 1, s + 2, s, s + 2, s + 3);
  }
  /** Kutu: yüzler harfle seçilir. u: +u ucu, U: -u ucu, v: arka, V: ön, y: üst, Y: alt. bol: u boyunca bölme (eğri ray ve ışık için) */
  kutu(u0, u1, y0, y1, v0, v1, renk, yuz = 'uUvVyY', bol = 0) {
    if (bol && u1 - u0 > bol * 1.2) { const n = Math.ceil((u1 - u0) / bol); for (let i = 0; i < n; i++) this.kutu(u0 + (u1 - u0) * i / n, u0 + (u1 - u0) * (i + 1) / n, y0, y1, v0, v1, renk, yuz.replace(i ? 'U' : '', '').replace(i < n - 1 ? 'u' : '', '')); return; }
    const k = (u, y, v) => [u, y, v]; if (yuz.includes('y')) this.dort(k(u0, y1, v0), k(u0, y1, v1), k(u1, y1, v1), k(u1, y1, v0), renk); if (yuz.includes('Y')) this.dort(k(u0, y0, v0), k(u1, y0, v0), k(u1, y0, v1), k(u0, y0, v1), renk);
    if (yuz.includes('V')) this.dort(k(u0, y0, v0), k(u0, y1, v0), k(u1, y1, v0), k(u1, y0, v0), renk); if (yuz.includes('v')) this.dort(k(u0, y0, v1), k(u1, y0, v1), k(u1, y1, v1), k(u0, y1, v1), renk);
    if (yuz.includes('u')) this.dort(k(u1, y0, v0), k(u1, y1, v0), k(u1, y1, v1), k(u1, y0, v1), renk); if (yuz.includes('U')) this.dort(k(u0, y0, v0), k(u0, y0, v1), k(u0, y1, v1), k(u0, y1, v0), renk);
  }
  /** Yuvarlak çubuk: iki ucu [u, y, v]. Kenar yönleri yumuşaktır */
  cubuk(a, b, r, renk, n = 8) {
    const A = this.yer(...a), B = this.yer(...b), e = new THREE.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]).normalize(), x = new THREE.Vector3(Math.abs(e.y) > 0.9 ? 1 : 0, Math.abs(e.y) > 0.9 ? 0 : 1, 0).cross(e).normalize(), z = e.clone().cross(x), s = this.p.length / 3; this.r.set(renk);
    for (let i = 0; i <= n; i++) { const w = i / n * PI * 2, c = Math.cos(w), d = Math.sin(w), N = [x.x * c + z.x * d, x.y * c + z.y * d, x.z * c + z.z * d]; for (const Q of [A, B]) { this.p.push(Q[0] + N[0] * r, Q[1] + N[1] * r, Q[2] + N[2] * r); this.n.push(...N); this.c.push(this.r.r, this.r.g, this.r.b); this.t.push(0, 0); } if (i < n) { const q = s + i * 2; this.i.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } }
  }
  /** lamba: [x, y, z] (yerel), aşağı ışık verir; köşeye düşen pay kaynağa uzaklıkla azalır */
  bitir(lamba = []) {
    const g = new THREE.BufferGeometry(), N = this.p.length / 3, L = new Float32Array(N); for (let i = 0; i < N; i++) { const x = this.p[i * 3], y = this.p[i * 3 + 1], z = this.p[i * 3 + 2]; let t = 0; for (const [a, b, c] of lamba) { const X = a - x, Y = b - y, Z = c - z, d2 = X * X + Y * Y + Z * Z + 0.02; if (d2 > 130) continue; const d = Math.sqrt(d2), yon = Math.max(0, (X * this.n[i * 3] + Y * this.n[i * 3 + 1] + Z * this.n[i * 3 + 2]) / d), as = kir(Y / d * 1.25, 0, 1); t += (yon * 0.85 + 0.15) * as / (0.35 + d2 * 0.28); } L[i] = Math.min(1.6, t); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.t, 2)); g.setAttribute('lamba', new THREE.BufferAttribute(L, 1)); g.setIndex(this.i); g.computeBoundingSphere(); return g;
  }
}

// ---------------------------------------------------------------- dokular
const YAZI = '"Sofia Sans", "Segoe UI", Arial, sans-serif';
function tuval(w, h, ciz) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); ciz(g, w, h); return c; }
function dokuYap(c, tekrar = false) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (tekrar) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
/** Yazıyı kutuya sığdırır */
function sigdir(g, m, x, y, en, boy, agir = 800) { let b = boy; do { g.font = `${agir} ${b}px ${YAZI}`; b -= 2; } while (g.measureText(m).width > en && b > 8); g.fillText(m, x, y); }
/** Sekiz köşeli yıldız */
function yildiz(g, x, y, r, ic = 0.76) { g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * PI / 8, q = i % 2 ? r * ic : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); }
const kaldirim = () => tuval(256, 256, (g, w, h) => { let t = 7; const r = () => (t = t * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const v = 118 + r() * 26; g.fillStyle = `rgb(${v} ${v + 1} ${v + 2})`; g.fillRect((j * 128 + (i % 2) * 64) % 256, i * 64, 128, 64); if (j * 128 + (i % 2) * 64 > 128) g.fillRect(0, i * 64, 64, 64); } for (let i = 0; i < 2600; i++) { const v = r() * 255; g.fillStyle = `rgb(${v} ${v} ${v} / .07)`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 2); } g.fillStyle = 'rgb(38 38 38 / .8)'; for (let i = 0; i < 4; i++) { g.fillRect(0, i * 64, w, 2); for (const x of [0, 128]) g.fillRect((x + (i % 2) * 64) % 256, i * 64, 2, 64); } });
const izgara = () => tuval(256, 256, (g, w, h) => { g.fillStyle = '#7e8386'; g.fillRect(0, 0, w, h); g.fillStyle = '#6b7073'; g.fillRect(0, 0, w, 3); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 6; i++) for (const x of [10, 138]) { g.beginPath(); g.roundRect(x, 12 + i * 42, 108, 18, 9); g.fill(); } });
const camCiz = () => tuval(256, 256, (g, w, h) => { g.fillStyle = 'rgb(178 205 208 / .13)'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgb(255 255 255 / .1)'; g.lineWidth = 18; for (const x of [40, 90]) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 110, 0); g.stroke(); } g.fillStyle = g.strokeStyle = 'rgb(236 240 240 / .74)'; g.lineWidth = 5; yildiz(g, 128, 118, 46); g.stroke(); yildiz(g, 128, 118, 27); g.fill(); g.fillStyle = 'rgb(236 240 240 / .5)'; g.fillRect(0, 0, w, 2); });
/** Durağın levhaları tek dokuda: ad levhası (üstte), uyarı levhası, kulübe yazısı, hat çizelgesi */
function levhalar(P, hepsi) {
  return tuval(1024, 1024, g => {
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#0d6f86'; g.fillRect(0, 0, 1024, 440); g.save(); g.beginPath(); g.moveTo(0, 0); g.lineTo(1024, 0); g.quadraticCurveTo(700, 130, 512, 130); g.quadraticCurveTo(324, 130, 0, 0); g.clip(); g.strokeStyle = '#dfe9ea'; g.lineWidth = 5; for (let y = 0; y < 3; y++) for (let x = 0; x < 19; x++) { yildiz(g, x * 58 + (y % 2) * 29, y * 50 + 8, 25); g.stroke(); } g.restore();
    g.strokeStyle = '#7a7770'; g.lineWidth = 34; g.beginPath(); g.moveTo(-10, 12); g.quadraticCurveTo(324, 148, 512, 148); g.quadraticCurveTo(700, 148, 1034, 12); g.stroke(); g.fillStyle = '#eef0ee'; sigdir(g, P.ad.toLocaleUpperCase('tr'), 512, 300, 930, 190);
    g.fillStyle = '#d3a92a'; g.fillRect(0, 460, 300, 200); g.fillStyle = '#1c1c1a'; g.font = `800 50px ${YAZI}`; g.fillText('DİKKAT!', 150, 505); g.font = `700 32px ${YAZI}`; g.fillText('Tramvay yoluna', 150, 560); g.fillText('inmeyiniz', 150, 600);
    g.fillStyle = LACI; g.fillRect(320, 460, 460, 100); g.fillStyle = '#e8ecee'; g.font = `800 62px ${YAZI}`; g.fillText('Güvenlik', 550, 512);
    // hat çizelgesi: bu perondan binilen ilk hattın durakları
    g.fillStyle = '#e6e4dc'; g.fillRect(800, 460, 224, 564); g.fillStyle = '#0d6f86'; g.fillRect(800, 460, 224, 52); g.fillStyle = '#f0f1ee'; const q = P.sefer[0], y = q ? q.d.s >= q.h.tepe - 1 ? 1 : 0 : 0; sigdir(g, q ? `${KOD[q.h.ad][y]} ${YON[q.h.ad][y]}` : P.ad, 912, 487, 206, 30); const l = q ? q.h.durak.filter(d => (d.s >= q.h.tepe - 1 ? 1 : 0) === y).map(d => d.ad) : hepsi, n = l.length, ar = Math.min(30, 480 / Math.max(1, n)); g.textAlign = 'left'; g.fillStyle = '#0d6f86'; g.fillRect(818, 530, 4, ar * (n - 1)); l.forEach((a, i) => { const s = a === P.ad, Y = 530 + i * ar; g.fillStyle = s ? '#b3401f' : '#0d6f86'; g.beginPath(); g.arc(820, Y, s ? 8 : 5, 0, 7); g.fill(); g.fillStyle = '#26282a'; g.font = `${s ? 800 : 500} ${Math.min(20, ar * 0.82)}px ${YAZI}`; g.fillText(a, 836, Y + 1); });
  });
}
const LEV = { ad: [0, 0, 1, 440 / 1024], dikkat: [0, 460 / 1024, 300 / 1024, 660 / 1024], guven: [320 / 1024, 460 / 1024, 780 / 1024, 560 / 1024], hat: [800 / 1024, 460 / 1024, 1, 1] }, koseUv = ([a, b, c, d], ters = false) => ters ? [[c, 1 - d], [c, 1 - b], [a, 1 - b], [a, 1 - d]] : [[a, 1 - d], [a, 1 - b], [c, 1 - b], [c, 1 - d]];

/** Gece durağın kendi lambası aydınlatır: ışık köşe köşe hesaplanmıştır, kaynaktan uzaklaştıkça söner */
function isikli(m) { m.onBeforeCompile = s => { s.uniforms.durakGece = { value: evren }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float lamba; varying float vLamba;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLamba = lamba;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLamba; uniform float durakGece[8];').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.9, 0.74) * vLamba * durakGece[3] * 0.8;'); }; m.customProgramCacheKey = () => 'durak'; return m; }

export class Duraklar {
  /** tram: tramvay.js Tramvaylar; hafif: telefon düzeyi (0, 1, 2); isle: doku ve saydamlık işlevi */
  constructor(tram, { hafif = 0, isle = () => {}, golge = true } = {}) {
    this.tram = tram; this.hafif = hafif; this.isle = isle; this.golge = golge && !hafif; this.oran = hafif ? hafif > 1 ? 0.4 : 0.6 : 1; this.grup = new THREE.Group(); this.grup.name = 'duraklar'; this.l = peronlar(tram.hat); this.kareler = new Map(); this.yakinda = null; this.t = 0;
    for (const P of this.l) for (const k of peronKutulari(P)) { const R = Math.hypot(k.a, k.b) + 1.5; for (let a = Math.floor((k.x - R) / KARE); a <= Math.floor((k.x + R) / KARE); a++) for (let b = Math.floor((k.z - R) / KARE); b <= Math.floor((k.z + R) / KARE); b++) { const s = a + ',' + b, q = this.kareler.get(s); q ? q.push(k) : this.kareler.set(s, [k]); } }
    this.birlesik = new Map(); this.sekizgen = hafif ? 5 : 8;
  }
  _mal() {
    if (this.m) return this.m; const S = o => isikli(new THREE.MeshStandardMaterial({ vertexColors: true, ...o })); return this.m = { duz: S({ roughness: 0.62, metalness: 0.15 }), tas: S({ map: dokuYap(kaldirim(), true), roughness: 0.92 }), cati: S({ map: dokuYap(izgara(), true), roughness: 0.55, metalness: 0.3, side: THREE.DoubleSide, alphaTest: 0.45 }), cam: new THREE.MeshStandardMaterial({ map: dokuYap(camCiz(), true), transparent: true, depthWrite: false, roughness: 0.12, side: THREE.DoubleSide }), led: new THREE.MeshBasicMaterial({ color: '#ffffff' }) };
  }
  /** O karedeki kutular; var olan yapı kutularıyla birleştirilir ve saklanır */
  kutular(x, z, asil) { const s = Math.floor(x / KARE) + ',' + Math.floor(z / KARE), d = this.kareler.get(s); if (!d) return asil; let b = this.birlesik.get(s); if (!b || b.n !== asil.length) { b = [...asil, ...d]; b.n = asil.length; this.birlesik.set(s, b); } return b; }

  /** Durağı adım adım kurar: oyun sürerken her karede bir adım atılır, takılma olmaz */
  *_kur(P) {
    const o = peronYeri(P, 0, 0), m = this._mal(), W = P.en, H = P.boy / 2, D = derin(P), arka = W - 0.26, S = golgelikler(P), ag = () => new Ag(P, o), tas = ag(), duz = ag(), cati = ag(), cam = ag(), ince = ag(), lev = ag(), led = ag(), lamba = [], tavan = 2.95, n = this.sekizgen;
    // peron: taş kaplama, bordür, iki uçta rampa
    const ust = (u0, u1, y0, y1) => { const N = Math.ceil((u1 - u0) / 1.5), vv = [0.3, 0.75, W * 0.55, W - 0.2]; for (let i = 0; i < N; i++) { const a = u0 + (u1 - u0) * i / N, b = u0 + (u1 - u0) * (i + 1) / N, ya = y0 + (y1 - y0) * i / N, yb = y0 + (y1 - y0) * (i + 1) / N; for (let k = 0; k < 3; k++) { const c = vv[k], d = vv[k + 1]; tas.dort([a, ya, c], [a, ya, d], [b, yb, d], [b, yb, c], '#c9c9c6', [[a, c], [a, d], [b, d], [b, c]].map(q => [q[0] / 1.6, q[1] / 1.6])); } for (const [c, d] of [[0, 0.3], [W - 0.2, W]]) duz.dort([a, ya, c], [a, ya, d], [b, yb, d], [b, yb, c], TAS); duz.dort([a, -1.3, 0], [a, ya, 0], [b, yb, 0], [b, -1.3, 0], '#6a6862'); duz.dort([a, -1.3, W], [b, -1.3, W], [b, yb, W], [a, ya, W], '#6a6862'); } };
    ust(-H + 2.4, H - 2.4, UST, UST); ust(-H, -H + 2.4, 0.03, UST); ust(H - 2.4, H, UST, 0.03);
    // sarı kabartmalı şerit ve kapı önlerindeki ayak izleri
    for (let u = -H + 2.4; u < H - 2.4; u += 2) { const b = Math.min(H - 2.4, u + 2); duz.dort([u, UST + 0.006, 0.42], [u, UST + 0.006, 0.82], [b, UST + 0.006, 0.82], [b, UST + 0.006, 0.42], '#b89a55'); if (this.hafif < 2) for (const v of [0.47, 0.545, 0.62, 0.695, 0.77]) for (let k = 0; k < (this.hafif ? 1 : 2); k++) ince.kutu(u + 0.02 + k, u + 0.98 + k, UST + 0.006, UST + 0.013, v - 0.014, v + 0.014, '#a78943', 'VvY'); }
    for (let u = -H * 0.75; u < H * 0.76; u += H * 0.25) for (const d of [-0.13, 0.13]) duz.dort([u + d - 0.05, UST + 0.007, 1.0], [u + d - 0.05, UST + 0.007, 1.27], [u + d + 0.05, UST + 0.007, 1.27], [u + d + 0.05, UST + 0.007, 1.0], SARI);
    yield; for (const [a, b] of S) {
      const on = arka - D + 0.12; for (let u = a; u < b + 0.1; u += 3) { duz.cubuk([u, UST, arka], [u, tavan, arka], 0.055, DIREK, n); duz.cubuk([u, UST, on], [u, tavan - 0.1, on], 0.055, DIREK, n); duz.kutu(u - 0.04, u + 0.04, tavan - 0.17, tavan - 0.05, on - 0.35, arka + 0.12, DIREK); ince.kutu(u - 0.1, u + 0.1, UST, UST + 0.015, arka - 0.1, arka + 0.1, CELIK, 'y'); ince.kutu(u - 0.1, u + 0.1, UST, UST + 0.015, on - 0.1, on + 0.1, CELIK, 'y'); }
      // yarıklı çatı ve çerçevesi
      for (let u = a - 0.4; u < b + 0.35; u += 1.4) { const q = Math.min(b + 0.4, u + 1.4); cati.dort([u, tavan - 0.03, on - 0.4], [u, tavan + 0.03, arka + 0.18], [q, tavan + 0.03, arka + 0.18], [q, tavan - 0.03, on - 0.4], '#c4c8ca', [[u, 0], [u, D + 0.46], [q, D + 0.46], [q, 0]]); } duz.kutu(a - 0.42, b + 0.42, tavan - 0.08, tavan + 0.03, on - 0.45, on - 0.38, DIREK, 'uUvVyY', 3); duz.kutu(a - 0.42, b + 0.42, tavan - 0.04, tavan + 0.08, arka + 0.16, arka + 0.23, DIREK, 'uUvVyY', 3); for (const u of [a - 0.42, b + 0.36]) duz.kutu(u, u + 0.06, tavan - 0.08, tavan + 0.07, on - 0.4, arka + 0.2, DIREK);
      // lamba: çatının altında ince şerit
      led.kutu(a + 0.3, b - 0.3, tavan - 0.21, tavan - 0.18, (on + arka) / 2 - 0.05, (on + arka) / 2 + 0.05, '#fff1d6', 'uUvVyY', 3); for (let u = a + 1; u < b; u += 1.75) { const q = duz.yer(u, tavan - 0.22, (on + arka) / 2); lamba.push(q); }
      // cam: arkada üç, iki yanda birer
      for (let u = a; u < b - 0.1; u += 3) { cam.dort([u + 0.08, UST + 0.12, arka], [u + 0.08, tavan - 0.25, arka], [u + 2.92, tavan - 0.25, arka], [u + 2.92, UST + 0.12, arka], '#ffffff', [[0, 0], [0, 1], [1.24, 1], [1.24, 0]].map(q => [q[0] - 0.12, q[1]])); for (const y of [UST + 0.35, tavan - 0.55]) for (const d of [0.05, 2.95]) ince.kutu(u + d - 0.05, u + d + 0.05, y, y + 0.05, arka - 0.03, arka + 0.03, GRI); }
      cam.dort([a, UST + 0.12, arka - 1], [a, tavan - 0.3, arka - 1], [a, tavan - 0.3, arka - 0.06], [a, UST + 0.12, arka - 0.06], '#ffffff', [[0.25, 0], [0.25, 1], [0.75, 1], [0.75, 0]]);
      // ad levhası orta camda, iki yüzlü
      const L = [a + 3.55, 1.5, a + 5.45, 2.3], ad = koseUv(LEV.ad), adT = koseUv(LEV.ad, true); lev.dort([L[0], L[1], arka - 0.02], [L[0], L[3], arka - 0.02], [L[2], L[3], arka - 0.02], [L[2], L[1], arka - 0.02], '#ffffff', P.yan > 0 ? adT : ad); lev.dort([L[0], L[1], arka + 0.02], [L[2], L[1], arka + 0.02], [L[2], L[3], arka + 0.02], [L[0], L[3], arka + 0.02], '#ffffff', (q => [q[0], q[3], q[2], q[1]])(P.yan > 0 ? ad : adT));
      // hat çizelgesi: ışıklı pano, durağın ucunda
      const p0 = b, uz = 1.0; duz.kutu(p0 - 0.06, p0 + 0.06, UST + 0.25, 2.5, arka - uz - 0.12, arka - 0.06, DIREK); for (const s of [-1, 1]) { const u = p0 + s * 0.065, uv = koseUv(LEV.hat), v0 = arka - uz - 0.05, v1 = arka - 0.13; if (s > 0) lev.dort([u, UST + 0.35, v0], [u, 2.42, v0], [u, 2.42, v1], [u, UST + 0.35, v1], '#ffffff', P.yan > 0 ? koseUv(LEV.hat, true) : uv); else lev.dort([u, UST + 0.35, v0], [u, UST + 0.35, v1], [u, 2.42, v1], [u, 2.42, v0], '#ffffff', (q => [q[0], q[3], q[2], q[1]])(P.yan > 0 ? uv : koseUv(LEV.hat, true))); }
      // banklar: iki ahşap lata, çelik ayak
      for (const u of [a + 0.55, a + 6.55]) { for (const v of [0.47, 0.27]) duz.kutu(u, u + 1.9, UST + 0.42, UST + 0.465, arka - v - 0.09, arka - v + 0.09, AHSAP); for (const d of [0.3, 1.6]) { duz.kutu(u + d - 0.03, u + d + 0.03, UST + 0.36, UST + 0.42, arka - 0.56, arka - 0.12, DIREK); duz.cubuk([u + d, UST, arka - 0.3], [u + d, UST + 0.38, arka - 0.3], 0.03, DIREK, 6); } }
      // çöp kutusu
      const cu = a - 0.75; duz.cubuk([cu, UST, arka - 0.25], [cu, UST + 0.8, arka - 0.25], 0.17, '#5b6064', this.hafif ? 7 : 14); duz.cubuk([cu, UST + 0.8, arka - 0.25], [cu, UST + 0.84, arka - 0.25], 0.185, DIREK, this.hafif ? 7 : 14); yield;
    }
    // arka korkuluk: borular ve cam panolar
    let u0 = -H + 2.6; for (const [a, b] of [...S, [H - 2.6, 0]]) { const u1 = a - 0.02; if (u1 - u0 > 1.4) { const N = Math.max(1, Math.round((u1 - u0) / 2.2)), g = (u1 - u0) / N, v = W - 0.16; for (let i = 0; i <= N; i++) { const u = u0 + g * i; duz.cubuk([u, UST, v], [u, UST + 1.1, v], 0.034, CELIK, n); if (i === N) break; duz.cubuk([u, UST + 1.12, v], [u + g, UST + 1.12, v], 0.038, CELIK, n); cam.dort([u + 0.08, UST + 0.16, v], [u + 0.08, UST + 0.98, v], [u + g - 0.08, UST + 0.98, v], [u + g - 0.08, UST + 0.16, v], '#ffffff', [[0, 0.03], [0, 0.3], [1, 0.3], [1, 0.03]]); if (i % 4 === 1) { const c = u + g / 2, uv = koseUv(LEV.dikkat, P.yan > 0); lev.dort([c - 0.27, UST + 0.62, v - 0.03], [c - 0.27, UST + 0.98, v - 0.03], [c + 0.27, UST + 0.98, v - 0.03], [c + 0.27, UST + 0.62, v - 0.03], '#ffffff', uv); } } } u0 = b + 0.02; }
    // peron lambaları: çatısız kısımda direk ve öne uzanan başlık
    for (let u = -H + 4; u < H - 3.5; u += 11) { if (S.some(([a, b]) => u > a - 3 && u < b + 3)) continue; const v = W - 0.32, b = 3.7; duz.cubuk([u, UST, v], [u, UST + 0.55, v], 0.075, DIREK, n); duz.cubuk([u, UST + 0.55, v], [u, b, v], 0.045, DIREK, n); duz.kutu(u - 0.07, u + 0.07, b - 0.02, b + 0.05, v - 1.05, v + 0.08, DIREK); led.kutu(u - 0.05, u + 0.05, b - 0.045, b - 0.02, v - 1.0, v - 0.35, '#fff1d6', 'uUvVY'); lamba.push(duz.yer(u, b - 0.06, v - 0.5), duz.yer(u, b - 0.06, v - 0.8)); }
    yield;
    // turnikeler: girişte gri dolaplar, üç kollu
    for (const v of W > 2.5 ? [0.95, 1.95] : [0.95]) { const a = -H + 0.5; duz.kutu(a, a + 1.2, 0.05, UST + 0.98, v, v + 0.25, GRI, 'uUvVy'); duz.kutu(a - 0.02, a + 1.22, UST + 0.98, UST + 1.03, v - 0.02, v + 0.27, '#5d6265'); ince.kutu(a + 0.15, a + 0.4, UST + 1.03, UST + 1.05, v + 0.04, v + 0.21, '#1d2a30'); for (let k = 0; k < 3; k++) { const w = k * PI * 2 / 3 + 0.5; duz.cubuk([a + 0.75, UST + 0.86, v + 0.25], [a + 0.75 + Math.cos(w) * 0.16, UST + 0.86 + Math.sin(w) * 0.42, v + 0.62], 0.018, CELIK, 6); } }
    // güvenlik kulübesi
    if (P.son) { const a = H - 4.2, v0 = W - 1.55, v1 = W - 0.25; duz.kutu(a, a + 1.4, UST, UST + 1.0, v0, v1, '#b9bdbd'); for (const [x, v] of [[a + 0.05, v0 + 0.05], [a + 1.35, v0 + 0.05], [a + 0.05, v1 - 0.05], [a + 1.35, v1 - 0.05]]) duz.kutu(x - 0.05, x + 0.05, UST + 1.0, 2.55, v - 0.05, v + 0.05, '#b9bdbd'); duz.kutu(a + 0.08, a + 1.32, UST + 1.0, 2.5, v0 + 0.08, v1 - 0.08, '#1a2329', 'uUvV'); duz.kutu(a - 0.08, a + 1.48, 2.5, 2.82, v0 - 0.08, v1 + 0.08, LACI); const uv = koseUv(LEV.guven, P.yan > 0); lev.dort([a, 2.53, v0 - 0.09], [a, 2.79, v0 - 0.09], [a + 1.4, 2.79, v0 - 0.09], [a + 1.4, 2.53, v0 - 0.09], '#ffffff', uv); }
    // ekran kutuları: çatının ön kirişinden asılı, perona dik; iki yüzü de yazar
    const ek = ag(), en = Math.min(1.5, D - 0.25); for (const [a, b] of S) { const u = P.yan > 0 ? a + 1.5 : b - 1.5, v0 = arka - D + 0.05, v1 = v0 + en, y0 = 2.2, y1 = 2.7; duz.kutu(u - 0.05, u + 0.05, y0 - 0.03, y1 + 0.03, v0 - 0.03, v1 + 0.03, '#17191b'); for (const v of [v0 + 0.2, v1 - 0.2]) duz.cubuk([u, y1, v], [u, tavan - 0.05, v], 0.014, DIREK, 5); const T = [[0, 0], [0, 1], [1, 1], [1, 0]], R = [[1, 0], [1, 1], [0, 1], [0, 0]], x = P.yan > 0; ek.dort([u + 0.056, y0, v0], [u + 0.056, y1, v0], [u + 0.056, y1, v1], [u + 0.056, y0, v1], '#ffffff', x ? R : T); const q = x ? T : R; ek.dort([u - 0.056, y0, v0], [u - 0.056, y0, v1], [u - 0.056, y1, v1], [u - 0.056, y1, v0], '#ffffff', [q[0], q[3], q[2], q[1]]); }
    const G = new THREE.Group(); G.name = 'durak'; G.position.set(...o); const ekle = (a, mal, ad, golge = false) => { if (!a.p.length) return null; const k = new THREE.Mesh(a.bitir(lamba), mal); k.name = ad; k.castShadow = golge && this.golge; k.receiveShadow = !this.hafif; k.matrixAutoUpdate = false; G.add(k); return k; };
    yield; P.tuval = tuval(768, 256, () => {}); P.doku = dokuYap(P.tuval); P.doku.generateMipmaps = true; const ekM = new THREE.MeshBasicMaterial({ map: P.doku }), levM = isikli(new THREE.MeshStandardMaterial({ map: dokuYap(levhalar(P, [...new Set(this.l.map(q => q.ad))])), roughness: 0.5, vertexColors: true }));
    yield; ekle(tas, m.tas, 'durak-tas'); yield; ekle(duz, m.duz, 'durak-duz', true); yield; ekle(cati, m.cati, 'durak-cati', true); P.ince = [ekle(ince, m.duz, 'durak-ince'), ekle(lev, levM, 'durak-levha'), ekle(led, m.led, 'durak-led'), ekle(cam, m.cam, 'durak-cam'), ekle(ek, ekM, 'durak-ekran')].filter(Boolean); G.updateMatrix(); G.updateMatrixWorld(true); this.isle(G); P.grup = G; this.ekran(P, true); this.grup.add(G); return G;
  }
  /** Ekranı yeniler; yazı değişmediyse dokunmaz */
  ekran(P, zorla = false) {
    const l = seferler(P, this.tram.zaman), im = l.map(q => q[0] + q[1] + sureYaz(q[2])).join('|'); if (im === P.im && !zorla) return false; P.im = im; const g = P.tuval.getContext('2d'); g.fillStyle = '#0a0c0d'; g.fillRect(0, 0, 768, 256); g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#d7dcdc'; g.font = `700 34px ${YAZI}`; g.fillText(P.ad, 22, 32); g.fillStyle = '#353a3c'; g.fillRect(0, 60, 768, 3);
    if (!l.length) { g.fillStyle = '#e2a53a'; g.font = `600 44px ${YAZI}`; g.fillText('Seferler karşı perondan', 22, 150); }
    l.forEach(([k, y, sn], i) => { const Y = 96 + i * 62, s = sureYaz(sn); g.textAlign = 'left'; g.fillStyle = '#e2a53a'; g.font = `800 48px ${YAZI}`; g.fillText(k, 22, Y); g.textAlign = 'right'; g.fillStyle = sn <= 0 ? '#7fd08a' : '#e2a53a'; g.fillText(s, 746, Y); const w = g.measureText(s).width; g.textAlign = 'left'; g.fillStyle = '#e2a53a'; sigdir(g, y, 112, Y, 746 - w - 140, 46, 600); }); P.doku.needsUpdate = true; return true;
  }
  /** Mevlana durağını açılışta kurar: gölgelendiriciler oyundan önce derlenir */
  hazirla(ad = 'Mevlana') { const P = this.l.find(q => q.ad === ad); if (P && !P.grup) for (const _ of this._kur(P)); return this.grup; }
  guncelle(kam, dt) {
    const o = this.oran, led = this.m?.led; this.t += dt; if (led) led.color.setScalar(0.35 + evren[3] * 1.5); let en = null, e0 = (HAZIRLA * o) ** 2, yak = this.t > 1; for (const P of this.l) { const u = (P.x - kam.x) ** 2 + (P.z - kam.z) ** 2 + (P.y - kam.y) ** 2; if (!P.grup) { if (u < e0) { e0 = u; en = P; } continue; } const v = u < (KABA * o) ** 2, k = u < (SAYDAM * o) ** 2; P.grup.visible = v; if (P.k !== k) { P.k = k; for (const m of P.ince) m.visible = k; } if (k && yak && u < 8100) this.ekran(P); } if (yak) this.t = 0; if (!this.is && en) this.is = this._kur(en); if (this.is?.next().done) this.is = null;
  }
}
