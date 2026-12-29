// Dört küçük özel hastane (Kosova, Binkonut, Sancak, Bedir) ile iki ağız ve diş sağlığı yapısının ortak takımı: karo, bronz levha, sıva, dökme duvar, pencere resimleri, yazılar, tonoz, seki, rampa, tel çit.
// Tek başına yapı değildir; ozelhast9-12.js ve agizdis1-2.js kullanır. Çift kabuklu cephe, taşıt, duvar ve ağaç beyhekim-ortak.js'teki Is sınıfından gelir; Kh sınıfı pencere ve yazı dokusunu buradakiyle değiştirir.
// Özel hastanelerde marka, ad ve logo yazılmaz; yalnız "HASTANE" ve "ACİL".
import { ozelMalzeme } from '../ortak.js';
import { benek, leke } from '../yerleske.js';
import { ara, cepheYol, Is, kis, kut, PI, pUv, sil } from './beyhekim-ortak.js';

// ---------- kaplamalar ----------
/** Pişmiş toprak karo: 2,4 m; 0,6 x 0,3 m, ince koyu derz. Rengi köşeden gelir */
export const KARO = () => ozelMalzeme('kh-karo', 512, 512, (g, w, h, r) => {
  const nx = 4, ny = 8, a = w / nx, b = h / ny;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const v = 206 + r() * 40 | 0; g.fillStyle = `rgb(${v},${v - 4 + r() * 6 | 0},${v - 8 + r() * 8 | 0})`; g.fillRect(i * a, j * b, a, b); for (let k = 0; k < 4; k++) { g.fillStyle = `rgba(40,20,12,${0.07 * r()})`; g.fillRect(i * a, (j + r()) * b, a, 1 + r() * 4); } }
  leke(g, w, h, 12, q => { for (let i = 0; i < 26; i++) { q.fillStyle = `rgba(46,28,20,${0.09 * r()})`; const s = 40 + r() * 130; q.fillRect(r() * w - s / 2, r() * h - s / 2, s, s * (0.5 + r())); } });
  g.fillStyle = 'rgba(30,16,10,.55)'; for (let i = 0; i < nx; i++) g.fillRect(i * a, 0, 2.4, h); for (let j = 0; j < ny; j++) g.fillRect(0, j * b, w, 3); g.fillStyle = 'rgba(255,240,226,.16)'; for (let j = 0; j < ny; j++) g.fillRect(0, j * b + 3, w, 1.4); benek(g, w, h, 3000, 0.06, r);
}, { olcek: 2.4, puruz: 0.7, aydinlatma: 0.45, tohum: 91 });

/** Bronz levha: 6 m; 0,6 m yüksek, 1,5-3 m uzun şaşırtmalı levhalar, levhadan levhaya ton değişir */
export const BRONZ = () => ozelMalzeme('kh-bronz', 1024, 1024, (g, w, h, r) => {
  const ny = 10, b = h / ny; for (let j = 0; j < ny; j++) { let x = -r() * 300; while (x < w) { const L = 250 + r() * 260, v = 188 + r() * 62 | 0; g.fillStyle = `rgb(${v},${v - 3 + r() * 6 | 0},${v - 6 + r() * 8 | 0})`; g.fillRect(x, j * b, L, b); const d = g.createLinearGradient(0, j * b, 0, (j + 1) * b); d.addColorStop(0, 'rgba(255,250,244,.12)'); d.addColorStop(1, 'rgba(20,14,10,.12)'); g.fillStyle = d; g.fillRect(x, j * b, L, b); g.fillStyle = 'rgba(16,11,8,.6)'; g.fillRect(x, j * b, 3, b); x += L; } g.fillStyle = 'rgba(16,11,8,.6)'; g.fillRect(0, j * b, w, 3.4); g.fillStyle = 'rgba(255,246,236,.2)'; g.fillRect(0, j * b + 3.4, w, 1.6); }
  leke(g, w, h, 22, q => { for (let i = 0; i < 46; i++) { q.fillStyle = r() < 0.6 ? `rgba(20,14,10,${0.09 * r()})` : `rgba(255,240,226,${0.06 * r()})`; const s = 60 + r() * 200; q.fillRect(r() * w - s / 2, r() * h - s / 2, s, s * (0.3 + r())); } });
}, { olcek: 6, puruz: 0.5, metal: 0.18, aydinlatma: 0.35, tohum: 92 });

/** Boyalı sıva: 6 m; belirsiz lekeler, yağmur izleri */
export const SIVA = () => ozelMalzeme('kh-siva', 512, 512, (g, w, h, r) => {
  g.fillStyle = '#e2e0dc'; g.fillRect(0, 0, w, h); leke(g, w, h, 26, q => { for (let i = 0; i < 70; i++) { q.fillStyle = r() < 0.62 ? `rgba(70,58,44,${0.09 * r()})` : `rgba(255,255,250,${0.12 * r()})`; const s = 30 + r() * 150; q.fillRect(r() * w - s / 2, r() * h - s / 2, s, s * (0.4 + r())); } }); leke(g, w, h, 5, q => { for (let i = 0; i < 34; i++) { q.fillStyle = `rgba(52,44,34,${0.07 * r()})`; q.fillRect(r() * w, r() * h, 2 + r() * 5, 40 + r() * 140); } }); benek(g, w, h, 9000, 0.09, r);
}, { olcek: 6, puruz: 0.9, aydinlatma: 0.55, tohum: 93 });

/** Kabartma desenli dökme bahçe duvarı: 4,8 m; iç içe geçen kısa yaylar */
export const DOKME = () => ozelMalzeme('kh-dokme', 1024, 1024, (g, w, h, r) => {
  g.fillStyle = '#c3b9a4'; g.fillRect(0, 0, w, h); const n = 34, a = w / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i + 0.5 + (r() - 0.5) * 0.3) * a, y = (j + 0.5 + (r() - 0.5) * 0.3) * a, t = r() * 7, u = 1.4 + r() * 1.6; g.lineCap = 'round'; for (const [d, s, k] of [[2.6, 'rgba(58,46,30,.62)', 9], [0, '#d9cfb9', 8]]) { g.strokeStyle = s; g.lineWidth = k; g.beginPath(); g.arc(x + d, y + d, a * 0.36, t, t + u); g.stroke(); } }
  leke(g, w, h, 26, q => { for (let i = 0; i < 60; i++) { q.fillStyle = `rgba(60,50,36,${0.12 * r()})`; q.fillRect(r() * w, r() * h, 20 + r() * 90, 40 + r() * 200); } }); benek(g, w, h, 9000, 0.09, r);
}, { olcek: 4.8, puruz: 0.95, aydinlatma: 0.5, tohum: 94 });

/** Kesme taş görünümlü bahçe duvarı: 4,8 m; 0,48 x 0,2 m kırmızımsı taş, açık gri derz */
export const KESME = () => ozelMalzeme('kh-kesme', 1024, 1024, (g, w, h, r) => {
  g.fillStyle = '#8f857a'; g.fillRect(0, 0, w, h); const nx = 10, ny = 24, a = w / nx, b = h / ny; for (let j = 0; j < ny; j++) for (let i = -1; i <= nx; i++) { const x = (i + (j % 2) * 0.5) * a, v = 0.82 + r() * 0.3; g.fillStyle = `rgb(${158 * v | 0},${122 * v | 0},${106 * v | 0})`; g.fillRect(x + 4, j * b + 4, a - 8, b - 8); g.fillStyle = 'rgba(255,230,214,.2)'; g.fillRect(x + 4, j * b + 4, a - 8, 3); g.fillStyle = 'rgba(40,20,14,.3)'; g.fillRect(x + 4, j * b + b - 8, a - 8, 4); }
  leke(g, w, h, 20, q => { for (let i = 0; i < 40; i++) { q.fillStyle = `rgba(50,40,32,${0.12 * r()})`; const s = 40 + r() * 160; q.fillRect(r() * w, r() * h, s, s * 0.6); } }); benek(g, w, h, 8000, 0.08, r);
}, { olcek: 4.8, puruz: 0.92, aydinlatma: 0.5, tohum: 95 });

// ---------- pencereler ----------
/** Pencere resimleri, 4 x 4 */
export const Q = { kare: 0, kareStor: 1, mavi: 2, maviStor: 3, bant: 4, bantStor: 5, bronz: 6, bronzStor: 7, giris: 8, vitrin: 9, kizil: 10, kizilPerde: 11, yesil: 12, yesilKoyu: 13, cam: 14, camKoyu: 15 };
export const KPEN = () => ozelMalzeme('kh-pen', 1024, 1024, (g, w, h, r) => {
  const s = w / 4, goz = (k, f) => { g.save(); g.translate((k % 4) * s, (k >> 2) * s); g.beginPath(); g.rect(0, 0, s, s); g.clip(); f(); g.restore(); };
  const gecis = (a, b, c) => { const d = g.createLinearGradient(0, 0, s * 0.2, s); d.addColorStop(0, a); d.addColorStop(0.5, b); d.addColorStop(1, c); g.fillStyle = d; g.fillRect(-1, -1, s + 2, s + 2); };
  const parla = a => { g.fillStyle = `rgba(206,224,236,${a})`; g.beginPath(); g.moveTo(s * 0.1, 0); g.lineTo(s * 0.42, 0); g.lineTo(s * 0.12, s); g.lineTo(-s * 0.2, s); g.fill(); g.beginPath(); g.moveTo(s * 0.72, 0); g.lineTo(s * 0.8, 0); g.lineTo(s * 0.5, s); g.lineTo(s * 0.42, s); g.fill(); };
  const ic = () => { g.fillStyle = 'rgba(120,110,96,.26)'; g.fillRect(s * 0.1, s * 0.5, s * 0.38, s * 0.22); g.fillStyle = 'rgba(10,12,15,.42)'; g.fillRect(0, s * 0.74, s, s * 0.3); };
  const stor = (y, t, dik) => { g.fillStyle = `rgb(${t},${t - 4},${t - 14})`; g.fillRect(0, 0, s, y * s); for (let i = 0; i * 9 < (dik ? s : y * s); i++) { g.fillStyle = 'rgba(30,28,24,.13)'; dik ? g.fillRect(i * 9, 0, 2, y * s) : g.fillRect(0, i * 9, s, 2); } g.fillStyle = 'rgba(16,16,18,.45)'; g.fillRect(0, y * s, s, 4); };
  const perde = (a, b, t) => { for (let x = a * s; x < b * s; x += 11) { const v = t - 22 + r() * 40 | 0; g.fillStyle = `rgb(${v},${v - 5},${v - 16})`; g.fillRect(x, 0, 10.4, s); g.fillStyle = 'rgba(30,26,20,.24)'; g.fillRect(x + 8, 0, 3, s); } };
  const dogr = (renk, golge, X, Y, e, dis) => { const c = (x, y, a, b) => { g.fillStyle = renk; g.fillRect(x, y, a, b); g.fillStyle = golge; g.fillRect(x, y + b - 1.6, a, 1.6); g.fillRect(x + a - 1.6, y, 1.6, b); }; if (dis) { c(0, 0, s, dis); c(0, s - dis, s, dis); c(0, 0, dis, s); c(s - dis, 0, dis, s); } for (const x of X) c(x * s - e / 2, 0, e, s); for (const y of Y) c(0, y * s - e / 2, s, e); };
  const BY = ['#d9d7cf', 'rgba(60,60,56,.55)'], GR = ['#8b9295', 'rgba(22,26,28,.6)'], KZ = ['#7c2f22', 'rgba(30,8,4,.6)'], ZY = ['#7d8274', 'rgba(20,26,22,.6)'];
  goz(0, () => { gecis('#64798a', '#37444f', '#1b2228'); ic(); parla(0.14); dogr(...BY, [0.5], [], 13, 22); });
  goz(1, () => { gecis('#5a6d7c', '#333f49', '#1b2228'); stor(0.55, 168); parla(0.1); dogr(...BY, [0.5], [], 13, 22); });
  goz(2, () => { gecis('#5d8cb2', '#2f5a7c', '#1b3648'); ic(); parla(0.2); dogr('#c9ccc8', 'rgba(50,56,58,.55)', [0.25, 0.5, 0.75], [0.3], 7, 8); });
  goz(3, () => { gecis('#4f7da2', '#2a506e', '#182f3f'); stor(0.52, 158); parla(0.14); dogr('#c9ccc8', 'rgba(50,56,58,.55)', [0.25, 0.5, 0.75], [0.3], 7, 8); });
  goz(4, () => { gecis('#6d93a6', '#3a5866', '#1d2d35'); ic(); parla(0.18); dogr(...GR, [0.5], [], 6, 3); });
  goz(5, () => { gecis('#5c8092', '#32505d', '#1a2a32'); stor(0.6, 150, true); parla(0.16); dogr(...GR, [0.5], [], 6, 3); });
  goz(6, () => { gecis('#6b7c88', '#333d45', '#161b1f'); ic(); parla(0.17); dogr('#46382f', 'rgba(10,6,4,.7)', [], [], 7, 14); });
  goz(7, () => { gecis('#5b6a75', '#2f383f', '#161b1f'); stor(0.7, 152); parla(0.12); dogr('#46382f', 'rgba(10,6,4,.7)', [], [], 7, 14); });
  goz(8, () => { gecis('#5a6a74', '#4a4941', '#2a2824'); g.fillStyle = 'rgba(224,196,146,.3)'; g.fillRect(0, s * 0.16, s, s * 0.32); g.fillStyle = 'rgba(20,19,18,.5)'; g.fillRect(s * 0.28, s * 0.4, s * 0.06, s * 0.6); g.fillRect(s * 0.68, s * 0.36, s * 0.05, s * 0.64); parla(0.13); dogr('#a7adaf', 'rgba(24,28,30,.6)', [0.5], [0.24], 11, 10); g.fillStyle = '#d8dcdc'; g.fillRect(s * 0.43, s * 0.5, 5, s * 0.24); g.fillRect(s * 0.55, s * 0.5, 5, s * 0.24); });
  goz(9, () => { gecis('#5d747f', '#434640', '#24221f'); g.fillStyle = 'rgba(228,192,132,.24)'; g.fillRect(0, s * 0.1, s, s * 0.36); perde(0.04, 0.22, 126); g.fillStyle = 'rgba(24,22,20,.5)'; g.fillRect(s * 0.56, s * 0.24, s * 0.06, s * 0.8); g.fillStyle = 'rgba(250,238,208,.55)'; for (let i = 0; i < 4; i++) g.fillRect(s * (0.1 + i * 0.23), s * 0.06, s * 0.1, 5); parla(0.16); dogr('#52585b', 'rgba(14,16,18,.6)', [0.5], [], 7, 5); });
  goz(10, () => { gecis('#657a89', '#38454f', '#1c2329'); ic(); parla(0.15); dogr(...KZ, [0.34, 0.67], [0.33], 10, 13); });
  goz(11, () => { gecis('#5b6f7d', '#333f49', '#1c2329'); perde(0.03, 0.32, 160); perde(0.7, 0.97, 160); parla(0.1); dogr(...KZ, [0.34, 0.67], [0.33], 10, 13); });
  const kap = (a, b, c) => { gecis(a, b, c); for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { g.fillStyle = r() < 0.5 ? `rgba(255,255,255,${0.08 * r()})` : `rgba(0,14,16,${0.2 * r()})`; g.fillRect(i * s / 2, j * s / 2, s / 2, s / 2); } parla(0.15); };
  goz(12, () => { kap('#5f9790', '#2f635d', '#1a3d3a'); dogr(...ZY, [0.5], [0.5], 6, 4); }); goz(13, () => { kap('#4a827c', '#25534f', '#15322f'); g.fillStyle = 'rgba(8,20,20,.5)'; g.fillRect(s * 0.52, s * 0.52, s * 0.46, s * 0.46); dogr(...ZY, [0.5], [0.5], 6, 4); });
  goz(14, () => { kap('#5a8cad', '#335f79', '#1d3e51'); dogr(...GR, [0.5], [0.5], 6, 4); }); goz(15, () => { kap('#3a5a6d', '#223a48', '#13232d'); dogr(...GR, [0.5], [0.5], 6, 4); });
}, { puruz: 0.2, metal: 0.25, aydinlatma: 0.05, tohum: 96 });
const YAN = 0.3;
/** Geceleyin yanan pencere: aynı resim, ışık odanın aydınlığına göre dağılır */
export const KPENY = () => { const m = ozelMalzeme('kh-yanik', 8, 8, (g, w, h) => { g.fillStyle = '#888'; g.fillRect(0, 0, w, h); }, { puruz: 0.2, metal: 0.25, aydinlatma: 0.05, camIsik: YAN, tohum: 97 }); if (!m.userData.khYan) { m.userData.khYan = 1; const p = KPEN(); m.map = p.map; m.normalMap = p.normalMap; m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n  if (evren[3] > 0.004) { float ls = dot(diffuseColor.rgb, vec3(0.3, 0.5, 0.2)); totalEmissiveRadiance += evren[3] * (vec3(1.0, 0.76, 0.46) * (0.1 + 1.5 * ls) - vec3(1.0, 0.72, 0.38) * ${(YAN * 0.86).toFixed(3)}); }`); }; m.customProgramCacheKey = () => 'kh-yanik'; } return m; };

// ---------- yazı, lamel, tel çit, parmaklık: tek saydam doku ----------
/** Satır 64 nokta: [satır, x0, x1] */
export const KZ = { konya: [0, 0, 1024], beyhekim: [1, 0, 1024], tcKirmizi: [2, 0, 512], tcMavi: [2, 512, 1024], hastane: [3, 108, 404], hastaneBeyaz: [3, 620, 916], acil: [4, 52, 204], acilBeyaz: [4, 308, 460], hastaneMavi: [4, 620, 916] };
/** Çimin köşe rengi */
export const CIMR = '#bea83a';
const HARF = 'HASTNE', LAMEL = [384, 512], CIT = [512, 768];
export const KSAYDAM = () => { const m = ozelMalzeme('kh-saydam', 1024, 1024, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; const K = '#b3161b', M = '#1f4f8e', B = '#e9e7de', ft = s => { g.font = `700 ${s}px Arial, "Liberation Sans", sans-serif`; };
  const yz = (k, t, renk) => { const [i, a, b] = KZ[k]; let s = 58; ft(s); while (g.measureText(t).width > b - a - 14 && s > 8) ft(--s); g.fillStyle = renk; g.fillText(t, (a + b) / 2, i * 64 + 34); };
  yz('konya', 'KONYA AĞIZ ve DİŞ SAĞLIĞI HASTANESİ', K); yz('beyhekim', 'BEYHEKİM AĞIZ ve DİŞ SAĞLIĞI MERKEZİ', M); yz('tcKirmizi', 'T.C. SAĞLIK BAKANLIĞI', K); yz('tcMavi', 'T.C. SAĞLIK BAKANLIĞI', M); yz('hastane', 'HASTANE', K); yz('hastaneBeyaz', 'HASTANE', B); yz('hastaneMavi', 'HASTANE', M); yz('acil', 'ACİL', K); yz('acilBeyaz', 'ACİL', B);
  ft(60); [...HARF].forEach((c, i) => { g.fillStyle = B; g.fillText(c, i * 64 + 32, 354); g.fillStyle = K; g.fillText(c, i * 64 + 416, 354); });
  for (let j = 0; j < 5; j++) { const y = LAMEL[0] + 4 + j * 25; g.fillStyle = '#8d9395'; g.fillRect(0, y, w, 15); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, y, w, 3); g.fillStyle = 'rgba(20,24,26,.4)'; g.fillRect(0, y + 12, w, 3); } g.fillStyle = '#6f7577'; for (let i = 0; i < 8; i++) g.fillRect(i * 128, LAMEL[0], 7, 128);
  g.fillStyle = '#234f38'; for (let i = 0; i < 24; i++) g.fillRect(i * 42.67, CIT[0], 7, 256); for (let j = 0; j < 5; j++) g.fillRect(0, CIT[0] + 4 + j * 60, w, 8);
  g.fillStyle = '#1f2225'; for (let i = 0; i < 18; i++) { const x = 8 + i * 57; g.fillRect(x, 792, 11, 232); g.beginPath(); g.moveTo(x - 6, 796); g.lineTo(x + 5.5, 770); g.lineTo(x + 17, 796); g.fill(); }
}, { saydam: true, puruz: 0.6, aydinlatma: 0.3, tohum: 98 }); if (!m.userData.khYz) { m.userData.khYz = 1; m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  if (evren[3] > 0.004 && vMapUv.y > 0.626) totalEmissiveRadiance += diffuseColor.rgb * evren[3] * 1.15;'); }; m.customProgramCacheKey = () => 'kh-saydam'; } return m; };

const DEGIS = { 'bh-pen': KPEN, 'bh-yanik': KPENY, 'bh-yazi': KSAYDAM };
/** beyhekim-ortak.js'teki iş takımı, bu dosyanın pencere ve yazı dokularıyla */
export class Kh extends Is {
  constructor(...a) { super(...a); for (const G of [this.K, this.I]) { const g = G.g.bind(G); G.g = (mal, ...o) => g(DEGIS[mal.name]?.() || mal, ...o); } }
  /** Yazı: yolun a noktasında başlar, gen boyunca; y alt kot */
  yazi(yol, a, gen, y, ad, d = 0.06, o = {}) { const [i, x0, x1] = KZ[ad], h = gen * 64 / (x1 - x0), v0 = 1 - (i * 64 + 62) / 1024, v1 = 1 - (i * 64 + 2) / 1024; return this.pano(yol, a, a + gen, y, h, [x0 / 1024, x1 / 1024, v0, v1], d, o.ince === false ? this.K : this.I); }
  /** Cepheye koşut resimli levha. U: [u0, u1, v0, v1] */
  pano(yol, a, b, y, h, [u0, u1, v0, v1], d, G = this.I) { const N = yol.n(a), A = yol.k(a, d), C = yol.k(b, d), ters = (C[0] - A[0]) * N[2] - (C[1] - A[1]) * N[0] < 0, [p, q] = ters ? [C, A] : [A, C]; G.g(KSAYDAM(), '#ffffff').dort([p[0], y, p[1]], [q[0], y, q[1]], [q[0], y + h, q[1]], [p[0], y + h, p[1]], N, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); return this; }
  /** Yukarıdan aşağı HASTANE. u: harflerin ortası, ust: ilk harfin üstü, renk 0 beyaz 1 kırmızı */
  dikey(yol, u, ust, boy, renk = 0, d = 0.12) { const w = boy * 0.92; [...'HASTANE'].forEach((c, i) => { const x = HARF.indexOf(c) * 64 + renk * 384; this.pano(yol, u - w / 2, u + w / 2, ust - (i + 1) * boy * 1.1, boy, [(x + 3) / 1024, (x + 61) / 1024, 1 - 382 / 1024, 1 - 322 / 1024], d, this.K); }); return this; }
  /** Yatay güneş kırıcı lameller: a-b arası, h yükseklikte (4,8 m'de bir dikme) */
  lamel(yol, a, b, y, h, d = 0.3) { const n = Math.max(1, Math.ceil((b - a) / 4.8 - 0.02)); for (let i = 0; i < n; i++) { const p = a + i * 4.8, q = Math.min(b, p + 4.8); this.pano(yol, p, q, y, h, [0.004, 0.004 + 0.992 * (q - p) / 4.8, 1 - (LAMEL[1] - 1) / 1024, 1 - (LAMEL[0] + 1) / 1024], d); } return this; }
  /** Cepheye dayalı kutu. o: { mal, ince, ic: duvara giren pay, d0: alt kenarın taşması (eğik ön yüz) } */
  serit(yol, a, b, y0, y1, d, renk, o = {}) {
    const mal = o.mal || 'duz', M = typeof mal === 'string' ? 6 : mal.userData.olcek || 6, G = (o.ince ? this.I : this.K).g(mal, renk), ic = o.ic ?? 0.05, e = o.d0 ?? d, k = (u, y, q) => { const p = yol.k(u, q); return [p[0], y, p[1]]; }, N = yol.n(a), A = yol.k(a), C = yol.k(b), L = b - a, t = [(C[0] - A[0]) / L, 0, (C[1] - A[1]) / L], H = y1 - y0, eg = (e - d) / H, U = [[a / M, y0 / M], [b / M, y0 / M], [b / M, y1 / M], [a / M, y1 / M]];
    G.dort(k(a, y0, e), k(b, y0, e), k(b, y1, d), k(a, y1, d), [N[0], eg, N[2]], U); G.dort(k(a, y1, -ic), k(b, y1, -ic), k(b, y1, d), k(a, y1, d), [0, 1, 0], [[a / M, 0], [b / M, 0], [b / M, (d + ic) / M], [a / M, (d + ic) / M]]);
    if (o.alt !== false) G.dort(k(a, y0, -ic), k(b, y0, -ic), k(b, y0, e), k(a, y0, e), [0, -1, 0], [[a / M, 0], [b / M, 0], [b / M, (d + ic) / M], [a / M, (d + ic) / M]]); if (o.uc !== false) for (const [u, s] of [[a, -1], [b, 1]]) G.dort(k(u, y0, -ic), k(u, y0, e), k(u, y1, d), k(u, y1, -ic), t.map(v => v * s), [[0, y0 / M], [(e + ic) / M, y0 / M], [(d + ic) / M, y1 / M], [0, y1 / M]]); return this;
  }
  /** Kat kuşağı: önde ince çıkıntılı şerit, uzaktan görünen duvarda aynı renkte düz bant */
  kusak(yol, a, b, y0, y1, renk, d = 0.06, D = 0.2) { this.serit(yol, a, b, y0, y1, d, renk, { ince: true, uc: false }); const k = (u, y) => { const p = yol.k(u, -D + 0.015); return [p[0], y, p[1]]; }; this.K.g('duz', renk).dort(k(a, y0), k(b, y0), k(b, y1), k(a, y1), yol.n(a)); return this; }
  /** Kalın tabla (saçak, konsol): n çokgeni, y0-y1 arası; altı ve yanları görünür. ust: üst yüz rengi, alt: alt yüz rengi, ustsuz: üstü çizme */
  tabla(n, y0, y1, renk, o = {}) { const K = o.ince ? this.I : this.K, mal = o.mal || 'duz', M = typeof mal === 'string' ? 6 : mal.userData.olcek || 6; this.levha(K.g('duz', o.alt || renk), n, y0, -1, o.delik || []); if (!o.ustsuz) this.levha(K.g(o.ustMal || 'duz', o.ust || renk), n, y1, 1, o.delik || [], o.ustMal ? 16 : 6); const G = K.g(mal, renk); this.yollar(n).forEach((yl, i) => { if (o.yok?.includes(i)) return; const k = (u, y) => { const p = yl.k(u); return [p[0], y, p[1]]; }; G.dort(k(0, y0), k(yl.L, y0), k(yl.L, y1), k(0, y1), yl.n(0), [[0, y0 / M], [yl.L / M, y0 / M], [yl.L / M, y1 / M], [0, y1 / M]]); }); return this; }
  /** Tonoz. eks 'u' ya da 'v' doğrultusunda p0-p1 arası; q0-q1 enine açıklık, y ayak kotu, h yükselti. o: { mal, renk, kal: kalınlık, alt: iç renk, n, bombe: uçların dışa kavsi, alin: uç rengi } */
  tonoz(eks, p0, p1, q0, q1, y, h, o = {}) {
    const n = o.n || 10, mal = o.mal || 'metal', M = typeof mal === 'string' ? 6 : mal.userData.olcek || 4, renk = o.renk || '#9da2a3', kal = o.kal || 0, G = (o.ince ? this.I : this.K).g(mal, renk), c = (q0 + q1) / 2, w = (q1 - q0) / 2, R = (w * w + h * h) / (2 * h), A = Math.asin(kis(w / R, 0, 1)) * (h > w ? 1 : 1), k = (i, p, e = 0) => { const t = ara(-A, A, i / n), q = c + Math.sin(t) * (R - e), z = y + h - R + Math.cos(t) * (R - e), b = (o.bombe || 0) * Math.cos(t / A * PI / 2), P = p > (p0 + p1) / 2 ? p + b : p - b; return eks === 'u' ? [P, z, q] : [q, z, P]; }, yn = i => { const t = ara(-A, A, i / n); return eks === 'u' ? [0, Math.cos(t), Math.sin(t)] : [Math.sin(t), Math.cos(t), 0]; }, L = 2 * A * R, U = (i, p) => [i / n * L / M, p / M];
    for (let i = 0; i < n; i++) { G.dortN([k(i, p0), k(i + 1, p0), k(i + 1, p1), k(i, p1)], [yn(i), yn(i + 1), yn(i + 1), yn(i)], [U(i, p0), U(i + 1, p0), U(i + 1, p1), U(i, p1)]); if (kal) { const F = this.K.g('duz', o.alt || renk); F.dortN([k(i, p0, kal), k(i + 1, p0, kal), k(i + 1, p1, kal), k(i, p1, kal)], [yn(i), yn(i + 1), yn(i + 1), yn(i)].map(v => v.map(z => -z)), [[0, 0], [1, 0], [1, 1], [0, 1]]); for (const [p, s] of [[p0, -1], [p1, 1]]) F.dort(k(i, p), k(i + 1, p), k(i + 1, p, kal), k(i, p, kal), eks === 'u' ? [s, 0, 0] : [0, 0, s]); } }
    if (o.alin) for (const [p, s] of [[p0, -1], [p1, 1]]) if (!o.uc || o.uc.includes(s)) { const F = this.K.g(o.alinMal || 'duz', o.alin), m = eks === 'u' ? [p, y, c] : [c, y, p]; for (let i = 0; i < n; i++) F.uc(m, k(i, p, 0.02), k(i + 1, p, 0.02), eks === 'u' ? [s, 0, 0] : [0, 0, s]); } return { k, A, R, n };
  }
  /** Kemer tepeli cam yüz: yolun a-b arası, y0'dan başlar; ayak kotu y, yükselti h. sut: sütun, sat: sıra boyu, p: resimler */
  camKemer(yol, a, b, y0, y, h, sut, sat, p, o = {}) {
    const w = (b - a) / 2, R = (w * w + h * h) / (2 * h), ust = u => h > 0 ? y + h - R + Math.sqrt(Math.max(0, R * R - (u - a - w) ** 2)) : y, d = o.d ?? 0.03, N = yol.n(a), k = (u, z) => { const q = yol.k(u, d); return [q[0], z, q[1]]; }; for (let i = 0; i < sut; i++) { const u0 = ara(a, b, i / sut), u1 = ara(a, b, (i + 1) / sut), t0 = ust(u0), t1 = ust(u1), en = Math.max(t0, t1); for (let z = y0; z < en - 0.05; z += sat) { const c0 = Math.min(z + sat, t0), c1 = Math.min(z + sat, t1), U = pUv(this.sec(p)), f = c => ara(U[0][1], U[3][1], kis((c - z) / sat, 0, 1)); if (c0 <= z && c1 <= z) continue; const G = this.K.g(this.r() < (o.yan ?? 0.4) ? KPENY() : KPEN(), o.renk || '#ffffff'); G.dort(k(u0, z), k(u1, z), k(u1, Math.max(z, c1)), k(u0, Math.max(z, c0)), N, [U[0], U[1], [U[1][0], f(c1)], [U[0][0], f(c0)]]); } } return this;
  }
  /** Yükseltilmiş düz seki: üstü y kotunda, kenarları toprağa iner. Üstünde yürünür */
  seki(n, y, mal, renk, o = {}) { const M = mal.userData?.olcek || 4, G = this.K.g(mal, renk), Y = this.K.g(o.yanMal || 'duz', o.yan || '#8d897f'); this.levha(G, n, y, 1, [], M); this.yollar(n).forEach((yl, i) => { if (o.yok?.includes(i)) return; const N = yl.n(0), a = yl.k(0), b = yl.k(yl.L), ha = Math.min(y - 0.02, this.h(...a) - 0.4), hb = Math.min(y - 0.02, this.h(...b) - 0.4); Y.dort([a[0], ha, a[1]], [b[0], hb, b[1]], [b[0], y, b[1]], [a[0], y, a[1]], N, [[0, ha / 4], [yl.L / 4, hb / 4], [yl.L / 4, y / 4], [0, y / 4]]); }); return this; }
  /** Rampa: p (alt) -> q (üst) orta çizgisi, en; kotlar y0, y1 */
  rampa(p, q, en, y0, y1, renk = '#8d897f', o = {}) { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), t = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], n = [-t[1] * en / 2, t[0] * en / 2], G = this.K.g(o.mal || 'duz', renk), k = (z, s, y) => [z[0] + n[0] * s, y, z[1] + n[1] * s], z0 = Math.min(y0, this.h(...p), this.h(...q)) - 0.4; G.dort(k(p, -1, y0), k(p, 1, y0), k(q, 1, y1), k(q, -1, y1), [0, 1, 0], [[0, 0], [en / 4, 0], [en / 4, L / 4], [0, L / 4]]); for (const s of [-1, 1]) G.dort(k(p, s, z0), k(q, s, z0), k(q, s, y1), k(p, s, y0), [n[0] * s, 0, n[1] * s]); if (o.kork !== false) for (const s of o.yan || [-1, 1]) this.korkuluk([k(p, s * 0.95, y0), k(q, s * 0.95, y1)], 0.95, o.renk || '#a3a8aa'); return this; }
  /** Yeşil tel çit: alçak duvarın üstünde. ek: araziden yükseklik */
  cit(l, ek = 0, boy = 1.1, renk = '#214a35') { const G = this.I.g(KSAYDAM(), '#ffffff'), D = this.I.g('duz', renk), v0 = 1 - (CIT[1] - 2) / 1024, v1 = 1 - (CIT[0] + 2) / 1024; for (let i = 1; i < l.length; i++) { const [p, q] = [l[i - 1], l[i]], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(L / 2.4)), t = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], z = f => { const u = ara(p[0], q[0], f), v = ara(p[1], q[1], f); return [u, this.h(u, v) + ek, v]; }; for (let j = 0; j < n; j++) { const a = z(j / n), b = z((j + 1) / n); G.dort(a, b, [b[0], b[1] + boy, b[2]], [a[0], a[1] + boy, a[2]], [-t[1], 0, t[0]], [[0, v0], [1, v0], [1, v1], [0, v1]]); kut(D, a, t, 0.06, boy + 0.08, 0.06); } this.ic(() => { const a = z(0.5); this.y.engel((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, L, 0.1, a[1] + boy, -Math.atan2(t[1], t[0])); }); } return this; }
  /** Çakıllı yuvarlak ada: koyu taş halka, açık çakıl */
  ada(u, v, r, o = {}) { const y = this.h(u, v) + (o.pay ?? 0.14), n = 18, k = (i, e) => { const a = i / n * 2 * PI; return [u + Math.cos(a) * e, y, v + Math.sin(a) * e]; }, H = this.I.g('duz', o.halka || '#3b3d3e'), C = this.I.g('duz', o.cakil || '#a29d92'); for (let i = 0; i < n; i++) { C.uc([u, y + 0.03, v], k(i, r * 0.72), k(i + 1, r * 0.72), [0, 1, 0]); H.dort(k(i, r * 0.7), k(i + 1, r * 0.7), k(i + 1, r), k(i, r), [0, 1, 0]); } return this; }
  /** Beşik ışıklık: mahya u boyunca; cam gözleri uzunlukta n, eğimde m; uçları kapalı */
  isiklik(u0, u1, v0, v1, y, h, n, m = 2, o = {}) { const c = (v0 + v1) / 2, w = (v1 - v0) / 2, L = Math.hypot(w, h), p = o.p || [Q.cam, Q.camKoyu], k = (i, j, s) => { const f = j / m; return [ara(u0, u1, i / n), y + h * f, c + s * w * (1 - f)]; }; for (const s of [-1, 1]) { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) this.K.g(this.r() < (o.yan ?? 0.35) ? KPENY() : KPEN(), o.renk || '#ffffff').dort(k(i, j, s), k(i + 1, j, s), k(i + 1, j + 1, s), k(i, j + 1, s), [0, w / L, s * h / L], pUv(this.sec(p))); } const G = this.K.g(o.mal || 'metal', o.uc || '#4d7083'); for (const [u, s] of [[u0, -1], [u1, 1]]) G.uc([u, y, v0], [u, y, v1], [u, y + h, c], [s, 0, 0]); if (o.kasa) this.tabla([[u0 - 0.2, v0 - 0.2], [u1 + 0.2, v0 - 0.2], [u1 + 0.2, v1 + 0.2], [u0 - 0.2, v1 + 0.2]], y - o.kasa, y, o.kasaRenk || '#a9aaa6'); this.eng(u0, u1, v0, v1, y + h, 0); return this; }
  /** Baştan başa cam yüz: a-b, y0-y1 arası sut x sat göz; arkası renk */
  camYuz(yol, a, b, y0, y1, sut, sat, p, o = {}) { const l = []; for (let j = 0; j < sat; j++) for (let i = 0; i < sut; i++) l.push({ a: ara(a, b, i / sut), b: ara(a, b, (i + 1) / sut), c: ara(y0, y1, j / sat), d: ara(y0, y1, (j + 1) / sat), p: this.sec(p), y: this.r() < (o.yan ?? 0.3), sove: 0, renk: o.camRenk }); return l; }
  /** İki nokta arası ince çubuk (askı, payanda) */
  cubuk3(p, q, w = 0.08, mal = 'metal', renk = '#a9aeb0', ince = true) { const d = q.map((v, i) => v - p[i]), L = Math.hypot(...d), t = d.map(v => v / L), yt = Math.hypot(t[0], t[2]) > 0.01 ? [-t[2], 0, t[0]].map(v => v / Math.hypot(t[0], t[2])) : [1, 0, 0], n = [t[1] * yt[2] - t[2] * yt[1], t[2] * yt[0] - t[0] * yt[2], t[0] * yt[1] - t[1] * yt[0]], G = (ince ? this.I : this.K).g(mal, renk), k = (z, a, b) => z.map((v, i) => v + (yt[i] * a + n[i] * b) * w / 2); for (const [a, b, c, e, y] of [[-1, 1, 1, 1, n], [-1, -1, 1, -1, n.map(v => -v)], [1, -1, 1, 1, yt], [-1, -1, -1, 1, yt.map(v => -v)]]) G.dort(k(p, a, b), k(p, c, e), k(q, c, e), k(q, a, b), y); return this; }
  /** Yuvarlak kolon; çarpışma kutusuyla */
  kolon(u, v, r, y0, y1, renk, o = {}) { sil(this.K.g(o.mal || 'duz', renk), u, y0, v, r, r, y1 - y0, o.n || 12); this.eng(u - r, u + r, v - r, v + r, y1, 0); return this; }
}
/** Bir hat boyunca eşit aralıkla iş */
export const dizi = (a, b, adim, fn) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / adim)); for (let i = 0; i <= n; i++) fn(ara(a[0], b[0], i / n), ara(a[1], b[1], i / n), i); };
/** Tek pencere kaydı */
export const pn = (B, a, b, c, d, p, yan = 0.34, o = {}) => ({ a, b, c, d, p: Array.isArray(p) ? B.sec(p) : p, y: B.r() < yan, ...o });
export { cepheYol };
