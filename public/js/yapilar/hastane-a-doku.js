// Şehir, Numune ve Kadın Doğum hastanelerinin ortak takımı: dokular, gece ışığı ve yardımcılar. sehirhast.js, numune.js ve kadindogum.js kullanır, tek başına yapı değildir.
import * as THREE from 'three';
import { ayrinti, ozelMalzeme } from '../ortak.js';
import { Ag, benek, gri, kot, leke, ortu } from '../yerleske.js';
import { LEDM, ledNokta, PANEL, YERISIK } from './selcuker-doku.js';
export { LEDM, ledNokta, PANEL };

export const PI = Math.PI, ara = (a, b, t) => a + (b - a) * t, kis = (v, a, b) => Math.max(a, Math.min(b, v));
/** Yerin payına yakın derinlik payı: uzaktan bakınca alttaki yer döşemenin üstüne çıkmaz */
const one = (m, k = -1) => { if (!m.polygonOffset) { m.polygonOffset = true; m.polygonOffsetFactor = k; m.polygonOffsetUnits = k * 2; } return m; };
/** Yüzeye geceleyin kendi ışığını ekler. satir: gölgelendiriciye eklenecek ışıma satırı */
export const isiyan = (m, satir) => { if (!m.userData.haIsik) { m.userData.haIsik = 1; m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n  if (evren[3] > 0.004) { ${satir} }`); }; m.customProgramCacheKey = () => m.name; } return m; };
/** Odası tek tek yanan cam cephe. bol: dokudaki oda ve kat sayısı; oran: yanan oda payı; alt, ust: katın camlı bölümü (0-1); koyu: bundan açık renkli levha yanmaz */
const odalar = (oda, kat, oran, alt, ust, koyu, guc = 0.6) => `vec2 hu = vMapUv * vec2(${oda.toFixed(1)}, ${kat.toFixed(1)}); vec3 hp = fract(vec3(floor(hu).xyx) * 0.1031 + 0.19); hp += dot(hp, hp.yzx + 33.33); float hk = fract((hp.x + hp.y) * hp.z), hr = fract(hu.y), hd = diffuseColor.g;
  float yat = step(0.6, abs((vec4(vNormal, 0.0) * viewMatrix).y)); totalEmissiveRadiance += vec3(1.0, 0.84, 0.6) * (yat * 0.03 * evren[3]);
  if (yat < 0.5 && hk < ${oran.toFixed(3)}) totalEmissiveRadiance += mix(vec3(1.0, 0.76, 0.46), vec3(0.8, 0.92, 1.0), step(${(oran * 0.45).toFixed(3)}, hk)) * smoothstep(${(alt - 0.02).toFixed(3)}, ${(alt + 0.02).toFixed(3)}, hr) * (1.0 - smoothstep(${(ust - 0.02).toFixed(3)}, ${(ust + 0.02).toFixed(3)}, hr)) * (1.0 - smoothstep(${koyu.toFixed(3)}, ${(koyu * 1.5).toFixed(3)}, hd)) * clamp(hd * 26.0, 0.0, 1.0) * (0.35 + 0.65 * fract(hk * 71.0)) * (0.45 + 0.55 * hr) * ${guc.toFixed(2)} * evren[3];`;

// ---------- dokular ----------
/** Şehir Hastanesi kanatlarının giydirme camı: 17,6 x 18 m; 16 cam (1,1 m) x 4 kat. Her katta altta ve üstte nane yeşili kapalı levha, ortada koyu cam; bantlar yer yer kayar */
export const SCAM_X = 17.6, SCAM_Y = 18;
export const SCAM = () => isiyan(ozelMalzeme('ha-sehircam', 1024, 1024, (g, w, h, r) => {
  const nx = 16, ny = 16, a = w / nx, b = h / ny, T = Array.from({ length: ny }, (_, j) => Array(nx).fill(j % 4 === 1 || j % 4 === 2 ? 1 : 0));   // j alttan üste
  const kay = (j, x, n, v) => { for (let k = 0; k < n; k++) T[j][(x + k) % nx] = v; };
  for (let j = 0; j < ny; j++) { const koyu = j % 4 === 1 || j % 4 === 2; for (let x = 0; x < nx;) { const n = 1 + (r() * 4 | 0); if (r() < (koyu ? 0.2 : 0.13)) kay(j, x, n, koyu ? 0 : 1); x += n + 1; } }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = i * a, y = h - (j + 1) * b, v = r(), d = g.createLinearGradient(x, y, x + a * 0.35, y + b);
    if (T[j][i]) { const k = 0.8 + v * 0.42; d.addColorStop(0, `rgb(${62 * k | 0},${92 * k | 0},${110 * k | 0})`); d.addColorStop(0.5, `rgb(${38 * k | 0},${62 * k | 0},${78 * k | 0})`); d.addColorStop(1, `rgb(${27 * k | 0},${46 * k | 0},${60 * k | 0})`); }
    else { const k = 0.93 + v * 0.12; d.addColorStop(0, `rgb(${146 * k | 0},${190 * k | 0},${183 * k | 0})`); d.addColorStop(1, `rgb(${122 * k | 0},${168 * k | 0},${162 * k | 0})`); }
    g.fillStyle = d; g.fillRect(x, y, a, b);
    if (T[j][i] && r() < 0.2) { g.fillStyle = 'rgba(196,204,198,.26)'; const q = b * (0.3 + r() * 0.7); for (let k2 = 0; k2 < q; k2 += 6) g.fillRect(x + 4, y + k2, a - 8, 3.4); }
    if (T[j][i] && j % 4 === 2 && i % 3 === 1) { g.strokeStyle = 'rgba(12,18,22,.9)'; g.lineWidth = 4; g.strokeRect(x + 5, y + 4, a - 10, b - 8); }   // açılır kanat
    if (r() < 0.16) { g.fillStyle = 'rgba(206,230,236,.12)'; g.beginPath(); g.moveTo(x + a * 0.2, y); g.lineTo(x + a * 0.6, y); g.lineTo(x + a * 0.3, y + b); g.lineTo(x - a * 0.05 + 4, y + b); g.fill(); }
  }
  for (let j = 0; j <= ny; j++) { const kat = j % 4 === 0; g.fillStyle = 'rgba(14,28,32,.75)'; g.fillRect(0, h - j * b - (kat ? 3 : 1.8), w, kat ? 6 : 3.6); g.fillStyle = 'rgba(214,226,224,.38)'; g.fillRect(0, h - j * b + (kat ? 3 : 1.8), w, 1.8); }
  for (let i = 0; i <= nx; i++) { g.fillStyle = 'rgba(16,32,36,.62)'; g.fillRect(i * a - 1.6, 0, 3.2, h); g.fillStyle = 'rgba(220,232,230,.16)'; g.fillRect(i * a + 1.6, 0, 1.2, h); }
}, { puruz: 0.16, metal: 0.3, aydinlatma: 0.09, camIsik: 0.016, tohum: 211 }), odalar(8, 4, 0.42, 0.25, 0.75, 0.13));

/** Koyu lacivert-gri giydirme cam (acil önü, lobiler, kavisli etek): 8,8 x 9 m; 8 cam x 4 sıra, sıra aralarında açık renk kayıt */
export const KCAM_X = 8.8, KCAM_Y = 9;
export const KCAM = () => isiyan(ozelMalzeme('ha-koyucam', 512, 512, (g, w, h, r) => {
  const nx = 8, ny = 4, a = w / nx, b = h / ny; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = i * a, y = j * b, k = 0.86 + r() * 0.3, d = g.createLinearGradient(x, y, x + a * 0.4, y + b); d.addColorStop(0, `rgb(${84 * k | 0},${100 * k | 0},${118 * k | 0})`); d.addColorStop(0.45, `rgb(${50 * k | 0},${66 * k | 0},${84 * k | 0})`); d.addColorStop(1, `rgb(${34 * k | 0},${47 * k | 0},${62 * k | 0})`); g.fillStyle = d; g.fillRect(x, y, a, b); if (r() < 0.3) { g.fillStyle = 'rgba(190,210,224,.12)'; g.beginPath(); g.moveTo(x + a * 0.15, y); g.lineTo(x + a * 0.6, y); g.lineTo(x + a * 0.25, y + b); g.lineTo(x - a * 0.1 + 6, y + b); g.fill(); } g.fillStyle = 'rgba(12,18,24,.4)'; g.fillRect(x, y + b * 0.5 - 1, a, 2); }
  for (let i = 0; i <= nx; i++) { g.fillStyle = 'rgba(12,20,26,.7)'; g.fillRect(i * a - 1.5, 0, 3, h); } for (let j = 0; j <= ny; j++) { g.fillStyle = 'rgba(10,18,24,.7)'; g.fillRect(0, j * b - 5, w, 10); g.fillStyle = 'rgba(196,208,214,.85)'; g.fillRect(0, j * b - 3, w, 6); }
}, { puruz: 0.13, metal: 0.34, aydinlatma: 0.08, camIsik: 0.016, tohum: 223 }), odalar(4, 2, 0.4, 0.08, 0.93, 0.2, 0.5));

/** Resimli gözler, 4 x 4. Pencere gözleri, köşe renginin yeşili tamsa (beyaz, su yeşili) geceleyin yanar; kırık beyazsa karanlık kalır */
export const G = { pencere: 0, stor: 1, lobi: 2, kapi: 3, panjur: 4, isiklik: 5, camcati: 6, gunes: 7, pervane: 8, klima: 9, bej: 10, kenet: 11, serit: 12, ofis: 13, koyu: 14, izgara: 15 };
export const gUv = (k, pay = [0, 1, 0, 1]) => { const x = (k % 4) / 4, y = 0.75 - (k >> 2) / 4, e = 0.003, s = 0.25 - 2 * e, X = t => x + e + s * t, Y = t => y + e + s * t; return [[X(pay[0]), Y(pay[2])], [X(pay[1]), Y(pay[2])], [X(pay[1]), Y(pay[3])], [X(pay[0]), Y(pay[3])]]; };
export const SONUK = '#e6e8ea';   // ışığı yanmayan pencerenin köşe rengi
export const GOZ = () => isiyan(one(ozelMalzeme('ha-goz', 1024, 1024, (g, w, h, r) => {
  const s = w / 4, goz = (k, f) => { g.save(); g.translate((k % 4) * s, (k >> 2) * s); g.beginPath(); g.rect(0, 0, s, s); g.clip(); f(); g.restore(); };
  const gec = l => { const d = g.createLinearGradient(0, 0, 0, s); l.forEach(([t, c]) => d.addColorStop(t, c)); g.fillStyle = d; g.fillRect(-1, -1, s + 2, s + 2); }, kut = (c, x, y, a, b) => { g.fillStyle = c; g.fillRect(x * s, y * s, a * s, b * s); };
  const parla = a => { g.fillStyle = `rgba(206,222,232,${a})`; g.beginPath(); g.moveTo(s * 0.08, 0); g.lineTo(s * 0.32, 0); g.lineTo(s * 0.06, s); g.lineTo(-s * 0.16, s); g.fill(); };
  const cerceve = (c, n) => { for (let i = 0; i <= n; i++) kut(c, i / n - 0.012, 0, 0.024, 1); kut(c, 0, 0, 1, 0.03); kut(c, 0, 0.965, 1, 0.035); };
  goz(0, () => { gec([[0, '#5d7f86'], [0.5, '#3c5a63'], [1, '#26393f']]); kut('rgba(150,140,118,.3)', 0, 0.3, 1, 0.3); kut('rgba(30,34,36,.6)', 0.1, 0.62, 0.36, 0.2); parla(0.14); cerceve('#c9ccca', 2); });
  goz(1, () => { gec([[0, '#5b7a80'], [0.6, '#38525a'], [1, '#22343a']]); for (let i = 0; i < 16; i++) kut(gri(150 + (i % 2) * 18), 0, 0.03 + i * 0.036, 1, 0.028); parla(0.1); cerceve('#c9ccca', 2); });
  goz(2, () => { gec([[0, '#4e4a42'], [0.1, '#a99b80'], [0.62, '#b5a78c'], [0.66, '#8d8068'], [1, '#5b5344']]); for (const x of [0.14, 0.5, 0.86]) { kut('#d6cfbf', x - 0.035, 0.08, 0.07, 0.62); } kut('#7b5a3a', 0.2, 0.5, 0.24, 0.2); kut('#e6ddc6', 0.2, 0.48, 0.24, 0.03); kut('#3f6a74', 0.62, 0.22, 0.18, 0.1); for (let i = 0; i < 6; i++) { g.fillStyle = '#fff2d2'; g.beginPath(); g.ellipse((i + 0.5) / 6 * s, s * 0.055, s * 0.03, s * 0.014, 0, 0, 7); g.fill(); } for (let i = 0; i < 7; i++) { const x = 0.06 + r() * 0.88, b = 0.2 + r() * 0.05, c = ['#2d3440', '#5a3a34', '#cfd3d2', '#3d4a3a', '#6b5d4a', '#7a8a96'][r() * 6 | 0]; kut(c, x - 0.018, 0.86 - b, 0.036, b * 0.62); kut('#262a30', x - 0.014, 0.86 - b * 0.4, 0.028, b * 0.4); g.fillStyle = '#a97f62'; g.beginPath(); g.arc(x * s, (0.845 - b) * s, s * 0.013, 0, 7); g.fill(); } parla(0.12); for (let i = 0; i <= 4; i++) kut('rgba(24,30,34,.9)', i / 4 - 0.008, 0, 0.016, 1); kut('rgba(24,30,34,.9)', 0, 0.72, 1, 0.014); });
  goz(3, () => { gec([[0, '#5a564c'], [0.2, '#a89b80'], [0.75, '#8a7c62'], [1, '#4a443a']]); kut('#f2ead2', 0.1, 0.1, 0.8, 0.03); kut('rgba(16,20,22,.92)', 0.485, 0, 0.03, 1); kut('rgba(16,20,22,.92)', 0, 0.17, 1, 0.03); kut('rgba(16,20,22,.92)', 0, 0, 0.03, 1); kut('rgba(16,20,22,.92)', 0.97, 0, 0.03, 1); for (const x of [0.42, 0.56]) kut('#c8cccd', x, 0.44, 0.02, 0.24); kut('#c23a34', 0.18, 0.52, 0.1, 0.035); kut('#c23a34', 0.72, 0.52, 0.1, 0.035); parla(0.12); });
  goz(4, () => { g.fillStyle = '#6d7274'; g.fillRect(0, 0, s, s); for (let i = 0; i < 20; i++) { kut('#23282a', 0, i / 20, 1, 0.022); kut('#a4a9aa', 0, i / 20 + 0.022, 1, 0.009); } });
  goz(5, () => { gec([[0, '#20262a'], [0.5, '#15191c'], [1, '#0f1214']]); for (let i = 0; i < 9; i++) kut('rgba(150,120,110,.35)', i / 9, 0, 0.01, 1); parla(0.07); });
  goz(6, () => { gec([[0, '#a9c6cb'], [1, '#6f949c']]); for (let i = 0; i <= 8; i++) kut('#dfe4e3', i / 8 - 0.008, 0, 0.016, 1); for (let j = 0; j <= 4; j++) kut('#dfe4e3', 0, j / 4 - 0.008, 1, 0.016); });
  goz(7, () => { g.fillStyle = '#16243c'; g.fillRect(0, 0, s, s); for (let i = 0; i < 6; i++) for (let j = 0; j < 10; j++) { g.fillStyle = `rgb(${20 + r() * 8 | 0},${34 + r() * 10 | 0},${62 + r() * 16 | 0})`; g.fillRect(i * s / 6 + 1.5, j * s / 10 + 1.5, s / 6 - 3, s / 10 - 3); } kut('#a9adb0', 0, 0, 1, 0.02); kut('#a9adb0', 0, 0.98, 1, 0.02); kut('#a9adb0', 0, 0, 0.03, 1); kut('#a9adb0', 0.97, 0, 0.03, 1); });
  goz(8, () => { g.fillStyle = '#8f9594'; g.fillRect(0, 0, s, s); g.fillStyle = '#1c2022'; g.beginPath(); g.arc(s / 2, s / 2, s * 0.44, 0, 7); g.fill(); g.fillStyle = '#4b5254'; for (let i = 0; i < 6; i++) { g.save(); g.translate(s / 2, s / 2); g.rotate(i * PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(s * 0.4, -s * 0.05); g.lineTo(s * 0.36, s * 0.12); g.fill(); g.restore(); } g.fillStyle = '#9aa0a0'; g.beginPath(); g.arc(s / 2, s / 2, s * 0.08, 0, 7); g.fill(); g.strokeStyle = 'rgba(190,196,196,.7)'; g.lineWidth = 2; for (const q of [0.18, 0.28, 0.38, 0.44]) { g.beginPath(); g.arc(s / 2, s / 2, s * q, 0, 7); g.stroke(); } });
  goz(9, () => { g.fillStyle = '#b4b7b4'; g.fillRect(0, 0, s, s); kut('#5b6163', 0.08, 0.12, 0.84, 0.55); for (let i = 0; i < 14; i++) kut('#8f9596', 0.08, 0.13 + i * 0.039, 0.84, 0.014); kut('#8a8e8d', 0, 0.76, 1, 0.012); kut('#6a6f70', 0.5, 0.76, 0.012, 0.24); });
  goz(10, () => { g.fillStyle = '#b5a37e'; g.fillRect(0, 0, s, s); for (let i = 0; i < 5; i++) { kut('rgba(70,56,34,.55)', i / 5, 0, 0.014, 1); } for (let j = 0; j < 22; j++) kut('rgba(82,66,40,.34)', 0, j / 22, 1, 0.014); });
  goz(11, () => { for (let i = 0; i < 12; i++) { g.fillStyle = gri(212 + r() * 22); g.fillRect(i * s / 12, 0, s / 12 + 1, s); kut('rgba(46,52,58,.7)', i / 12, 0, 0.012, 1); kut('rgba(255,255,255,.4)', i / 12 + 0.012, 0, 0.008, 1); } });
  goz(12, () => { gec([[0, '#53707e'], [0.5, '#33505e'], [1, '#203440']]); for (let i = 0; i < 4; i++) if (r() < 0.6) for (let j = 0; j < 9; j++) kut('rgba(196,200,194,.4)', i / 4 + 0.02, 0.03 + j * 0.05, 0.21, 0.034); parla(0.1); cerceve('#d2d0c8', 4); });
  goz(13, () => { gec([[0, '#5c6d72'], [0.12, '#8c8a7c'], [0.6, '#6f6b5e'], [1, '#33383a']]); kut('#f3ecd6', 0.12, 0.08, 0.3, 0.03); kut('#f3ecd6', 0.58, 0.08, 0.3, 0.03); kut('#3a3c3c', 0.1, 0.62, 0.32, 0.16); kut('#c9c4b4', 0.55, 0.34, 0.3, 0.22); parla(0.12); cerceve('#8d9394', 2); });
  goz(14, () => { gec([[0, '#2b353b'], [0.5, '#1d252a'], [1, '#14191c']]); parla(0.07); cerceve('#3a4246', 3); });
  goz(15, () => { g.fillStyle = '#777d7f'; g.fillRect(0, 0, s, s); for (let i = 0; i < 16; i++) { kut('#1e2326', i / 16, 0, 0.03, 1); kut('#1e2326', 0, i / 16, 1, 0.03); } });
}, { puruz: 0.3, metal: 0.12, aydinlatma: 0.26, camIsik: 0.016, tohum: 227 }), -2),
// lobi ve kapı hep açık; pencere, ofis ve cam şeridi köşe rengi beyazsa yanar
`vec2 gs = floor(vMapUv * 4.0); float gn = (3.0 - gs.y) * 4.0 + gs.x, hep = step(1.5, gn) * step(gn, 3.5), oda = (step(gn, 1.5) + step(11.5, gn) * step(gn, 13.5)) * step(0.97, vColor.g); totalEmissiveRadiance += (diffuseColor.rgb * vec3(1.0, 0.94, 0.84) * hep * 1.1 + (mix(diffuseColor.rgb, diffuseColor.rgb / max(vColor.rgb, vec3(0.1)), 0.75) * 1.6 + 0.05) * vec3(1.0, 0.88, 0.7) * oda * 1.3) * evren[3];`);

/** Yazılar: beyaz çizilir, rengi köşe renginden gelir. Harfler geceleyin kendi ışığıyla okunur, arkası karanlık kalır */
const YZ = [['ACİL SERVİS - EMERGENCY'], ['KONYA ŞEHİR HASTANESİ'], ['GENEL HASTANE', 'ONKOLOJİ HASTANESİ'], ['KADIN DOĞUM VE ÇOCUK HASTANESİ'], ['KVC / GÖĞÜS HASTANESİ'], ['A KAPISI', 'C KAPISI', 'ACİL'], ['KONYA NUMUNE HASTANESİ'], ['ACİL SERVİS', 'POLİKLİNİK'], ['DR. ALİ KEMAL BELVİRANLI'], [...'KADIN DOĞUM VE ÇOCUK'], ['HASTANESİ', 'POLİKLİNİKLER'], ['H', 'P', 'OTOPARK', 'AMBULANS']];
export const YAZI = { acilEm: [0, 0], sehir: [1, 0], genel: [2, 0], onkoloji: [2, 1], kadin: [3, 0], kvc: [4, 0], a: [5, 0], c: [5, 1], acilK: [5, 2], numune: [6, 0], acil: [7, 0], poli: [7, 1], belvi: [8, 0], harf: [9, 0], hast: [10, 0], poliler: [10, 1], h: [11, 0], p: [11, 1], otopark: [11, 2], ambulans: [11, 3] };
export const YAZIM = () => isiyan(one(ozelMalzeme('ha-yazi', 1024, 1024, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; const sh = h / YZ.length; YZ.forEach((l, i) => l.forEach((t, k) => { const en = w / l.length; let b = l.length > 10 ? sh * 0.62 : sh * 0.84; const f = () => { g.font = `800 ${b}px "Segoe UI", Arial, sans-serif`; }; f(); while (g.measureText(t).width > en * 0.96) { b -= 1; f(); } g.fillStyle = '#fff'; g.fillText(t, (k + 0.5) * en, (i + 0.54) * sh); }));
}, { puruz: 0.5, aydinlatma: 0.5, saydam: true, tohum: 5 }), -2), 'totalEmissiveRadiance += diffuseColor.rgb * 1.5 * evren[3];');
/** K.yazi: harflerin toplandığı ayrıntı kabı. Harfler kaba hâle konmaz: telefon düzeyinin uzak ağı saydamlığı okumaz, yazı dolu kırmızı kutu görünür */
/** Yazıyı p-q arasına diker (soldan sağa okunur); en = |pq|, boy yazının en-boy oranından gelir. ust: alt kot */
export function yaz(K, tur, p, q, alt, renk, boyKat = 1) {
  const [i, k] = tur, n = YZ[i].length, L = Math.hypot(q[0] - p[0], q[1] - p[1]), boy = L * (1 / YZ.length) / (1 / n) * boyKat, u0 = k / n, u1 = (k + 1) / n, v1 = 1 - i / YZ.length, v0 = v1 - 1 / YZ.length, N = [-(q[1] - p[1]) / L, 0, (q[0] - p[0]) / L];
  (K.yazi || K).g(YAZIM(), renk).dort([p[0], alt, p[1]], [q[0], alt, q[1]], [q[0], alt + boy, q[1]], [p[0], alt + boy, p[1]], N, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); return boy;
}
/** Yazıyı kavisli çizgi boyunca diker. l: okuma yönünde (soldan sağa) noktalar; boy: satır yüksekliği */
export function yayYaz(K, tur, l, alt, boy, renk) {
  const [i, k] = tur, n = YZ[i].length, v1 = 1 - i / YZ.length, v0 = v1 - 1 / YZ.length, U = [0]; for (let j = 1; j < l.length; j++) U.push(U[j - 1] + Math.hypot(l[j][0] - l[j - 1][0], l[j][1] - l[j - 1][1])); const T = U[U.length - 1], g = (K.yazi || K).g(YAZIM(), renk), u = j => (k + U[j] / T) / n;
  for (let j = 1; j < l.length; j++) { const p = l[j - 1], q = l[j], L = U[j] - U[j - 1] || 1; g.dort([p[0], alt, p[1]], [q[0], alt, q[1]], [q[0], alt + boy, q[1]], [p[0], alt + boy, p[1]], [-(q[1] - p[1]) / L, 0, (q[0] - p[0]) / L], [[u(j - 1), v0], [u(j), v0], [u(j), v1], [u(j - 1), v1]]); }
}
/** Harfleri alt alta dizer (YAZI.harf satırı). p: sütunun ortası, t: okuma yönü, ust: en üst harfin tepesi, adim: harf aralığı */
export function dikeyYaz(K, p, t, ust, adim, renk) { const i = YAZI.harf[0], l = YZ[i], v1 = 1 - i / YZ.length, v0 = v1 - 1 / YZ.length, boy = adim * 1.36, en = boy * YZ.length / l.length, g = (K.yazi || K).g(YAZIM(), renk); l.forEach((h, k) => { if (h === ' ') return; const y0 = ust - (k + 0.5) * adim - boy * 0.46, a = [p[0] - t[0] * en / 2, p[1] - t[1] * en / 2], b = [p[0] + t[0] * en / 2, p[1] + t[1] * en / 2]; g.dort([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y0 + boy, b[1]], [a[0], y0 + boy, a[1]], [-t[1], 0, t[0]], [[k / l.length, v0], [(k + 1) / l.length, v0], [(k + 1) / l.length, v1], [k / l.length, v1]]); }); }
/** Taşıt boyası: düz, parlak */
export const BOYAM = () => ozelMalzeme('ha-boya', 16, 16, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); }, { puruz: 0.42, metal: 0.03, aydinlatma: 0.22 });
/** Yürüyüş yollarının açık gri plak taşı: 6 m, 20 cm taş, gri-beyaz satranç dokusu */
export const TASM = () => one(ozelMalzeme('ha-tas', 1024, 1024, (g, w, h, r) => {
  const n = 30, s = w / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = (i + j) % 2, v = (k ? 176 : 214) + r() * 16; g.fillStyle = `rgb(${v | 0},${v - 3 | 0},${v - 9 | 0})`; g.fillRect(i * s, j * s, s, s); g.fillStyle = 'rgba(60,54,46,.34)'; g.fillRect(i * s, j * s, s, 1.6); g.fillRect(i * s, j * s, 1.6, s); }
  leke(g, w, h, 34, q => { for (let i = 0; i < 90; i++) { q.fillStyle = r() < 0.65 ? `rgba(52,46,38,${0.12 * r()})` : `rgba(255,250,238,${0.09 * r()})`; const a = 60 + r() * 170; q.fillRect(r() * w - a / 2, r() * h - a / 2, a, a); } }); benek(g, w, h, 9000, 0.08, r);
}, { olcek: 6, puruz: 0.9, aydinlatma: 0.13, tohum: 233 }));

// ---------- biriktirici ve temel biçimler ----------
/** Renge ve malzemeye göre biriktirir, sonunda tek seferde yapıya ekler */
export class Kap {
  constructor(y, ince) { this.y = y; this.ince = ince; this.m = new Map(); }
  g(mal, renk = '#ffffff', uv) { const k = (typeof mal === 'string' ? mal : mal.name) + renk + (uv || ''); let v = this.m.get(k); if (!v) this.m.set(k, v = { mal, renk, uv, G: new Ag() }); return v.G; }
  bas() { const f = () => { for (const { mal, renk, uv, G } of this.m.values()) if (!G.bos) this.y.ekle(mal, G.geo(), { renk, uv: uv || (typeof mal === 'string' ? 'kutu' : 'aynen') }); }; this.ince ? this.y.ince(f) : f(); }
}
/** Yanan camların telefon düzeyindeki karşılığı: orada malzemenin kendi ışıma satırı çalışmaz (hafif-dunya.js), hastane geceleyin karanlık kalırdı. Yanan gözün ve odanın önüne yalnız gece görünen düz ışık konur; hangi odanın yandığı odalar() ile aynı kuraldan çıkar. bas()'tan önce çağrılır */
const CEPHE = { 'ha-koyucam': [4, 2, 0.4, 0.08, 0.93], 'ha-sehircam': [8, 4, 0.42, 0.25, 0.75] }, SICAK = '#c2935a', SOGUK = '#8d9ca3';
export function geceCam(L, ...kaplar) {
  if (!ayrinti.hafif) return; const orta = [[0.75, 0.75], [0.75, 0.75], [0.75, 0.75], [0.75, 0.75]], fr = v => v - Math.floor(v), ayni = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 1e-6;
  const koy = (a, b, d, n, s0, s1, t0, t1, renk) => { const f = (s, t) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * s + (d[i] - a[i]) * t + n[i] * 0.05); L.g(LEDM(), renk).dort(f(s0, t0), f(s1, t0), f(s1, t1), f(s0, t1), n, orta); };
  for (const k of kaplar) for (const { mal, renk, G } of [...k.m.values()]) {
    const c = CEPHE[mal.name]; if (!c && mal.name !== 'ha-goz') continue; const P = i => G.p.slice(i * 3, i * 3 + 3), U = i => G.u.slice(i * 2, i * 2 + 2), N = G.p.length / 3;
    for (let i = 0; i + 5 < N;) {   // dort() iki üçgen yazar: a b c, a c d ya da a c b, a d c
      const duz = ayni(P(i + 2), P(i + 4)), ters = ayni(P(i + 1), P(i + 5)); if (!ayni(P(i), P(i + 3)) || !(duz || ters)) { i += 3; continue; } const [ib, id] = duz ? [i + 1, i + 5] : [i + 2, i + 4], n = G.n.slice(i * 3, i * 3 + 3), a = P(i), b = P(ib), e = P(id), u0 = U(i), u1 = U(ib), u2 = U(id); i += 6; if (Math.abs(n[1]) > 0.6) continue;
      if (!c) { const g = (3 - Math.floor((u0[1] + u2[1]) * 2)) * 4 + Math.floor((u0[0] + u1[0]) * 2), hep = g === 2 || g === 3; if (hep || ([0, 1, 12, 13].includes(g) && parseInt(renk.slice(3, 5), 16) > 247)) koy(a, b, e, n, 0.02, 0.98, 0.03, 0.97, hep || fr(a[0] * 7.31 + a[1] * 3.17 + a[2] * 5.13) < 0.5 ? SICAK : SOGUK); continue; }
      const [oda, katlar, oran, alt, ust] = c, x0 = u0[0] * oda, x1 = u1[0] * oda, y0 = u0[1] * katlar, y1 = u2[1] * katlar; if (x1 - x0 < 0.05 || y1 - y0 < 0.05) continue;
      for (let x = Math.floor(x0); x < x1; x++) for (let y = Math.floor(y0); y < y1; y++) { const h = [x, y, x].map(v => fr(v * 0.1031 + 0.19)), t = h[0] * (h[1] + 33.33) + h[1] * (h[2] + 33.33) + h[2] * (h[0] + 33.33), hk = fr((h[0] + h[1] + 2 * t) * (h[2] + t)); if (hk >= oran) continue; const s0 = Math.max(x0, x + 0.02), s1 = Math.min(x1, x + 0.98), t0 = Math.max(y0, y + alt), t1 = Math.min(y1, y + ust); if (s1 - s0 > 0.2 && t1 - t0 > 0.2) koy(a, b, e, n, (s0 - x0) / (x1 - x0), (s1 - x0) / (x1 - x0), (t0 - y0) / (y1 - y0), (t1 - y0) / (y1 - y0), hk < oran * 0.45 ? SICAK : SOGUK); }
    }
  }
}
/** Yönlü kutu: o alt yüzün ortası, t uzun eksenin yönü [x, z]. o2: { alt: alt yüz de, ust: false üst yüz yok } */
export function kut(G, o, t, gen, yuk, der, o2 = {}) {
  const l = Math.hypot(...t), a = [t[0] / l, t[1] / l], b = [-a[1], a[0]], k = (i, j, y) => [o[0] + a[0] * gen / 2 * i + b[0] * der / 2 * j, o[1] + y, o[2] + a[1] * gen / 2 * i + b[1] * der / 2 * j], M = 6, U = (p, q) => [[0, 0], [p / M, 0], [p / M, q / M], [0, q / M]];
  for (const s of [-1, 1]) { G.dort(k(-1, s, 0), k(1, s, 0), k(1, s, yuk), k(-1, s, yuk), [b[0] * s, 0, b[1] * s], o2.uv || U(gen, yuk)); G.dort(k(s, -1, 0), k(s, 1, 0), k(s, 1, yuk), k(s, -1, yuk), [a[0] * s, 0, a[1] * s], o2.uv || U(der, yuk)); }
  if (o2.ust !== false) G.dort(k(-1, -1, yuk), k(1, -1, yuk), k(1, 1, yuk), k(-1, 1, yuk), [0, 1, 0], o2.ustUv || U(gen, der)); if (o2.alt) G.dort(k(-1, -1, 0), k(1, -1, 0), k(1, 1, 0), k(-1, 1, 0), [0, -1, 0], U(gen, der));
}
/** Düşey silindir ya da koni */
export function sil(G, x, y, z, r0, r1, yuk, n = 12, kapak = false) { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI, p = (t, r, v) => [x + Math.cos(t) * r, y + v, z + Math.sin(t) * r], m = (a + b) / 2, L = 2 * PI * r0 / 6, e = (r0 - r1) / Math.max(yuk, 0.01), l = Math.hypot(1, e); G.dort(p(a, r0, 0), p(b, r0, 0), p(b, r1, yuk), p(a, r1, yuk), [Math.cos(m) / l, e / l, Math.sin(m) / l], [[i / n * L, 0], [(i + 1) / n * L, 0], [(i + 1) / n * L, yuk / 6], [i / n * L, yuk / 6]]); if (kapak) G.uc([x, y + yuk, z], p(a, r1, yuk), p(b, r1, yuk), [0, 1, 0]); } }
const birim = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); }, capraz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** İki nokta arasında ince çubuk (n kenar) */
export function cubuk(G, p, q, r, n = 4) { const t = birim(q.map((v, i) => v - p[i])), s = birim(capraz(t, Math.abs(t[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0])), u = capraz(s, t); for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * 2 * PI, b = (i + 1.5) / n * 2 * PI, k = (m, e) => m.map((v, j) => v + (s[j] * Math.cos(e) + u[j] * Math.sin(e)) * r), c = (a + b) / 2; G.dort(k(p, a), k(q, a), k(q, b), k(p, b), s.map((v, j) => v * Math.cos(c) + u[j] * Math.sin(c))); } }
/** Düz çokgen levha, delikli olabilir. M: dokunun metresi */
export function levha(G, n, y, yon = 1, M = 6, delik = []) { const N = [...n, ...delik.flat()], v = l => l.map(p => new THREE.Vector2(...p)), Y = typeof y === 'function' ? y : () => y; for (const t of THREE.ShapeUtils.triangulateShape(v(n), delik.map(v))) { const q = t.map(i => N[i]); G.uc(...q.map(p => [p[0], Y(...p), p[1]]), [0, yon, 0], ...q.map(p => [p[0] / M, p[1] / M])); } }
/** Çizgi boyunca duvar. s: 1 gidişin sağı dış. o: { M: [en, boy] dokunun metresi, u0, d: dışa kayma (sayı), taban: y0 işlevi, kapali, ic: iç yüz de } */
export function duvar(G, P, y0, y1, s = 1, o = {}) {
  const [mu, mv] = o.M || [6, 6], N = o.kapali ? [...P, P[0]] : P, f0 = typeof y0 === 'function' ? y0 : () => y0, f1 = typeof y1 === 'function' ? y1 : () => y1; let u = o.u0 || 0, Q = N; if (o.d) Q = kaydir(N, o.d * s, o.kapali);
  for (let i = 1; i < Q.length; i++) { const a = Q[i - 1], b = Q[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-3) continue; const n = [-(b[1] - a[1]) / L * s, 0, (b[0] - a[0]) / L * s], a0 = f0(...a), b0 = f0(...b), a1 = f1(...a), b1 = f1(...b), v = q => (q - (o.v0 || 0)) / mv; G.dort([a[0], a0, a[1]], [b[0], b0, b[1]], [b[0], b1, b[1]], [a[0], a1, a[1]], n, [[u / mu, v(a0)], [(u + L) / mu, v(b0)], [(u + L) / mu, v(b1)], [u / mu, v(a1)]]); if (o.ic) G.dort([a[0], a0, a[1]], [b[0], b0, b[1]], [b[0], b1, b[1]], [a[0], a1, a[1]], n.map(q => -q), [[u / mu, v(a0)], [(u + L) / mu, v(b0)], [(u + L) / mu, v(b1)], [u / mu, v(a1)]]); u += L; } return u;
}
/** Çizgiyi sağına d kadar kaydırır, köşeleri gönyeler */
export function kaydir(P, d, kapali = false) { const N = P.length, yon = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }, ayni = kapali && Math.hypot(P[0][0] - P[N - 1][0], P[0][1] - P[N - 1][1]) < 1e-6; return P.map((p, i) => { const on = i ? P[i - 1] : kapali ? P[ayni ? N - 2 : N - 1] : null, so = i < N - 1 ? P[i + 1] : kapali ? P[ayni ? 1 : 0] : null, a = on && yon(on, p), b = so && yon(p, so), m = a && b ? [a[0] + b[0], a[1] + b[1]] : (a || b).map(v => v * 2), l2 = Math.max(0.35, (m[0] * m[0] + m[1] * m[1]) / 2); return [p[0] + m[0] * d / l2, p[1] + m[1] * d / l2]; }); }
/** Çizgi boyunca kutu kesitli kuşak: d0 içten d1 dışa. s: dışın tarafı. o: { ust, alt, ic: false ile yüzler atlanır } */
export function kusak(G, P, y0, y1, d0, d1, s = 1, o = {}) { const N = o.kapali ? [...P, P[0]] : P, A = d0 ? kaydir(N, d0 * s, o.kapali) : N, B = d1 ? kaydir(N, d1 * s, o.kapali) : N; let u = 0; for (let i = 1; i < N.length; i++) { const L = Math.hypot(N[i][0] - N[i - 1][0], N[i][1] - N[i - 1][1]), n = [-(N[i][1] - N[i - 1][1]) / L * s, 0, (N[i][0] - N[i - 1][0]) / L * s], k = (q, h) => [q[0], h, q[1]], U = (a, b) => [[u / 6, a / 6], [(u + L) / 6, a / 6], [(u + L) / 6, b / 6], [u / 6, b / 6]]; if (o.dis !== false) G.dort(k(B[i - 1], y0), k(B[i], y0), k(B[i], y1), k(B[i - 1], y1), n, U(y0, y1)); if (o.ic) G.dort(k(A[i - 1], y0), k(A[i], y0), k(A[i], y1), k(A[i - 1], y1), n.map(v => -v), U(y0, y1)); if (o.ust !== false) G.dort(k(A[i - 1], y1), k(A[i], y1), k(B[i], y1), k(B[i - 1], y1), [0, 1, 0], U(d0, d1)); if (o.alt !== false) G.dort(k(A[i - 1], y0), k(A[i], y0), k(B[i], y0), k(B[i - 1], y0), [0, -1, 0], U(d0, d1)); u += L; } }
/** Damın çevresindeki parapet: üst başlık ve iç yüz (dış yüz cepheyle birlikte çizilir). n kapalı çokgen; s dışın tarafı */
export function parapet(G, n, yDam, yUst, s, en = 0.35) { const ic = kaydir(n, -en * s, true); for (let i = 0; i < n.length; i++) { const j = (i + 1) % n.length, L = Math.hypot(n[j][0] - n[i][0], n[j][1] - n[i][1]); if (L < 0.01) continue; const k = (q, h) => [q[0], h, q[1]], N = [(n[j][1] - n[i][1]) / L * s, 0, -(n[j][0] - n[i][0]) / L * s]; G.dort(k(n[i], yUst), k(n[j], yUst), k(ic[j], yUst), k(ic[i], yUst), [0, 1, 0], [[0, 0], [L / 6, 0], [L / 6, en / 6], [0, en / 6]]); G.dort(k(ic[i], yDam), k(ic[j], yDam), k(ic[j], yUst), k(ic[i], yUst), N, [[0, 0], [L / 6, 0], [L / 6, (yUst - yDam) / 6], [0, (yUst - yDam) / 6]]); } }
/** Yay noktaları: merkez, yarıçaplar, açı aralığı (radyan) */
export const yay = (cx, cz, rx, rz, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = ara(a0, a1, i / n); return [cx + Math.cos(a) * rx, cz + Math.sin(a) * rz]; });
/** Çokgenin yönü: 1 ise dışı gidişin soluna düşer */
export const yonu = n => { let t = 0; for (let i = 0; i < n.length; i++) { const p = n[i], q = n[(i + 1) % n.length]; t += p[0] * q[1] - q[0] * p[1]; } return t > 0 ? -1 : 1; };
/** Eksenlere koşut dikdörtgen */
export const dik = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
/** Köşesi yuvarlatılmış dikdörtgen */
export const yuvar = (x0, x1, z0, z1, r, n = 4) => [...yay(x1 - r, z1 - r, r, r, 0, PI / 2, n), ...yay(x0 + r, z1 - r, r, r, PI / 2, PI, n), ...yay(x0 + r, z0 + r, r, r, PI, 1.5 * PI, n), ...yay(x1 - r, z0 + r, r, r, 1.5 * PI, 2 * PI, n)];
/** Çizgiyi eşit aralıklı noktalara böler: [x, z, yön x, yön z] */
export const dizi = (P, adim, bas = adim / 2) => { const r = []; let s = bas; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); while (s <= L) { r.push([a[0] + (b[0] - a[0]) * s / L, a[1] + (b[1] - a[1]) * s / L, (b[0] - a[0]) / L, (b[1] - a[1]) / L]); s += adim; } s -= L; } return r; };
/** Saçağın altında kalan ya da cam olan engelin dibine projektör dizilmesin (yapi-isik.js kutunun boyuna bakar) */
export const isiksiz = (y, is) => { const n = y.carpisma.length; is(); for (const k of y.carpisma.slice(n)) if (!k.asili) k.t = k.yuk; };
/** Çizgi boyunca engel kutuları: d içe kayma, der derinlik */
export const cizgiEngel = (y, P, s, der, yuk) => { for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.2) continue; const n = [(b[1] - a[1]) / L * s, -(b[0] - a[0]) / L * s]; y.engel((a[0] + b[0]) / 2 + n[0] * der / 2, (a[1] + b[1]) / 2 + n[1] * der / 2, L + 0.2, der, yuk, -Math.atan2(b[1] - a[1], b[0] - a[0])); } };

// ---------- arazi üstü ----------
/** Yapının araziyle işleri; her şey yerel metre */
export function yer(OX, OZ) {
  const TABAN = kot(OX, OZ) + 0.05, h = (x, z) => kot(OX + x, OZ + z) - TABAN;
  /** Çokgeni araziye serer: uzun kenarlar bölünür */
  function serme(G, n, ek, o = {}) {
    const boy = o.boy || 24, M = o.M || 6, cs = Math.cos(o.don || 0), sn = Math.sin(o.don || 0), uv = p => [(p[0] * cs - p[1] * sn) / M, (p[0] * sn + p[1] * cs) / M], uc = p => [p[0], h(...p) + ek, p[1]], ort = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], uz = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) > boy, N = [...n, ...(o.delik || []).flat()], v = l => l.map(p => new THREE.Vector2(...p));
    const bol = (a, b, c, d) => { const p = d < 8 && uz(a, b), q = d < 8 && uz(b, c), r = d < 8 && uz(c, a), k = p + q + r; if (!k) { G.uc(uc(a), uc(b), uc(c), [0, 1, 0], uv(a), uv(b), uv(c)); return; } if (k === 3) { const e = ort(a, b), f = ort(b, c), g = ort(c, a); bol(a, e, g, d + 1); bol(e, b, f, d + 1); bol(g, f, c, d + 1); bol(e, f, g, d + 1); return; } if (k === 1) { const [A, B, D] = p ? [a, b, c] : q ? [b, c, a] : [c, a, b], e = ort(A, B); bol(A, e, D, d + 1); bol(e, B, D, d + 1); return; } const [A, B, D] = !r ? [a, b, c] : !p ? [b, c, a] : [c, a, b], e = ort(A, B), f = ort(B, D); bol(e, B, f, d + 1); bol(A, e, f, d + 1); bol(A, f, D, d + 1); };
    for (const t of THREE.ShapeUtils.triangulateShape(v(n), (o.delik || []).map(v))) bol(N[t[0]], N[t[1]], N[t[2]], 0);
  }
  /** Araziyi izleyen kenar taşı ya da alçak duvar. ust, alt: araziden yükseklik ve gövde boyu */
  function bordur(G, l, o = {}) {
    const n = o.kapali ? [...l, l[0]] : l, w = (o.en || 0.22) / 2, ust = o.ust ?? 0.34, alt = o.alt ?? 0.24, A = kaydir(n, -w, o.kapali), B = kaydir(n, w, o.kapali); let u = 0;
    for (let i = 1; i < n.length; i++) { const L = Math.hypot(n[i][0] - n[i - 1][0], n[i][1] - n[i - 1][1]); if (L < 0.01) continue; const k = Math.max(1, Math.ceil(L / (o.boy || 14))), m = [-(n[i][1] - n[i - 1][1]) / L, 0, (n[i][0] - n[i - 1][0]) / L]; for (let j = 0; j < k; j++) { const c = (S, t, v) => { const x = ara(S[i - 1][0], S[i][0], t), z = ara(S[i - 1][1], S[i][1], t); return [x, h(x, z) + v, z]; }, a = j / k, b = (j + 1) / k, U = q => [[(u + L * a) / 6, 0], [(u + L * b) / 6, 0], [(u + L * b) / 6, q / 6], [(u + L * a) / 6, q / 6]]; G.dort(c(A, a, ust), c(A, b, ust), c(B, b, ust), c(B, a, ust), [0, 1, 0], U(w * 2)); G.dort(c(B, a, ust - alt), c(B, b, ust - alt), c(B, b, ust), c(B, a, ust), m, U(alt)); if (!o.tek) G.dort(c(A, a, ust - alt), c(A, b, ust - alt), c(A, b, ust), c(A, a, ust), m.map(q => -q), U(alt)); } u += L; }
  }
  /** Çizgi boyunca yere yatık şerit (yol çizgisi, asfalt kol) */
  function serit(G, l, en, ek, M = 6) { const w = en / 2, A = kaydir(l, -w), B = kaydir(l, w); let u = 0; for (let i = 1; i < l.length; i++) { const L = Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]), k = Math.max(1, Math.ceil(L / 24)); for (let j = 0; j < k; j++) { const c = (S, t) => { const x = ara(S[i - 1][0], S[i][0], t), z = ara(S[i - 1][1], S[i][1], t); return [x, h(x, z) + ek, z]; }, a = j / k, b = (j + 1) / k; G.dort(c(A, a), c(A, b), c(B, b), c(B, a), [0, 1, 0], [[(u + L * a) / M, 0], [(u + L * b) / M, 0], [(u + L * b) / M, en / M], [(u + L * a) / M, en / M]]); } u += L; } }
  /** Yere düşen ışık lekesi */
  const isikLeke = (G, x, z, ek, r) => { const k = (a, b) => [x + a * r, h(x + a * r, z + b * r) + ek, z + b * r]; G.dort(k(-1, -1), k(1, -1), k(1, 1), k(-1, 1), [0, 1, 0], YERISIK); };
  return { TABAN, h, serme, bordur, serit, isikLeke };
}

// ---------- taşıtlar ----------
// Burun +x. Her kesit: [x, üst kot, yarı en, tavan yarı eni]; cam: ön cam ve arka cam dilimleri, yan camlar
const TIP = [
  { W: 0.88, bel: 0.9, S: [[2.2, 0.56, 0.72, 0.6], [2.06, 0.74, 0.82, 0.7], [1.02, 0.93, 0.88, 0.74], [0.3, 1.43, 0.88, 0.6], [-0.92, 1.42, 0.88, 0.6], [-1.6, 1.03, 0.87, 0.7], [-2.14, 0.98, 0.82, 0.7], [-2.24, 0.6, 0.76, 0.66]], on: 2, arka: 4, yan: [2, 3, 4], t: [1.36, -1.32], r: 0.32 },
  { W: 0.87, bel: 0.92, S: [[1.98, 0.58, 0.72, 0.6], [1.84, 0.78, 0.82, 0.7], [0.94, 0.98, 0.87, 0.74], [0.24, 1.48, 0.87, 0.62], [-1.3, 1.46, 0.87, 0.62], [-1.82, 0.98, 0.84, 0.68], [-1.98, 0.6, 0.78, 0.68]], on: 2, arka: 4, yan: [2, 3], t: [1.2, -1.24], r: 0.31 },
  { W: 0.9, bel: 1.0, S: [[2.2, 0.62, 0.74, 0.62], [2.04, 0.86, 0.84, 0.72], [1.16, 1.06, 0.9, 0.78], [0.5, 1.8, 0.9, 0.7], [-2.0, 1.82, 0.9, 0.72], [-2.18, 1.1, 0.88, 0.76], [-2.22, 0.55, 0.84, 0.76]], on: 2, arka: 4, yan: [2, 3], t: [1.42, -1.36], r: 0.32 },
  { W: 1.0, bel: 1.25, S: [[2.9, 0.7, 0.84, 0.7], [2.74, 1.05, 0.94, 0.8], [2.0, 1.3, 1.0, 0.88], [1.3, 2.35, 1.0, 0.84], [-2.75, 2.42, 1.0, 0.86], [-2.88, 0.6, 0.97, 0.88]], on: 2, arka: -1, yan: [2], t: [1.9, -1.9], r: 0.36 }];
/** Araç renkleri: çoğu beyaz ve gri */
export const RENK = ['#c9cbca', '#cfd0ce', '#c4c6c4', '#b4b8ba', '#83898d', '#565c60', '#2a2d31', '#1f2225', '#6b1512', '#27395a', '#8f9498', '#77705f', '#8c8f8c', '#c9cbca'];
/** Duran taşıt: K araç gövdesinin biriktiricisi (BOYAM). no: 0 sedan, 1 hatchback, 2 hafif ticari, 3 panelvan; don: burnun yönü (radyan, y ekseninde). o: { ambulans } */
export function tasit(K, x, y, z, don, no, renk, o = {}) {
  const T = TIP[no], B = K.g(BOYAM(), renk), C = K.g(BOYAM(), '#141a20'), KR = K.g(BOYAM(), '#16181a'), c = Math.cos(don), s = Math.sin(don), D = (a, b, e) => [x + a * c + e * s, y + b, z - a * s + e * c], Nn = (a, b, e) => { const l = Math.hypot(a, b, e) || 1; return [(a * c + e * s) / l, b / l, (-a * s + e * c) / l]; };
  const al = i => { const [a, u, w, v] = T.S[i], bel = Math.min(u, T.bel); return [[a, 0.24, w * 0.97], [a, bel, w], [a, u, u > T.bel + 0.1 ? v : w * 0.94], [a, u, 0]]; }, S = T.S.map((_, i) => al(i));
  for (let i = 1; i < S.length; i++) for (let j = 0; j < 3; j++) { const p = S[i - 1][j], q = S[i][j], r = S[i][j + 1], t = S[i - 1][j + 1]; if (Math.hypot(p[1] - t[1], p[2] - t[2]) < 0.01 && Math.hypot(q[1] - r[1], q[2] - r[2]) < 0.01) continue; const e = [q[0] - p[0] || r[0] - t[0], q[1] - p[1], q[2] - p[2]], f = [r[0] - p[0], r[1] - p[1], r[2] - p[2]]; let n = capraz(f, e); if (n[1] * 0.4 + n[2] < 0) n = n.map(v => -v); const cam = j === 1 && T.yan.includes(i - 1) || j === 2 && (i - 1 === T.on || i - 1 === T.arka); for (const m of [1, -1]) (cam ? C : B).dort(D(p[0], p[1], p[2] * m), D(q[0], q[1], q[2] * m), D(r[0], r[1], r[2] * m), D(t[0], t[1], t[2] * m), Nn(n[0], n[1], n[2] * m)); }
  for (const [i, m] of [[0, 1], [S.length - 1, -1]]) { const k = S[i]; B.dort(D(k[0][0], k[0][1], -k[0][2]), D(k[0][0], k[0][1], k[0][2]), D(k[1][0], k[2][1], k[2][2]), D(k[1][0], k[2][1], -k[2][2]), Nn(m, 0, 0)); const F = K.g(BOYAM(), m > 0 ? '#dfe3e0' : '#8c1a1a'), yy = k[2][1] - (m > 0 ? 0.04 : 0.12); for (const e of [-1, 1]) F.dort(D(k[0][0] + m * 0.012, yy - 0.12, e * k[1][2] * 0.95), D(k[0][0] + m * 0.012, yy - 0.12, e * k[1][2] * 0.55), D(k[0][0] + m * 0.012, yy + 0.02, e * k[1][2] * 0.55), D(k[0][0] + m * 0.012, yy + 0.02, e * k[1][2] * 0.95), Nn(m, 0, 0)); }
  const J = K.g(BOYAM(), '#767b7e'); for (const a of T.t) for (const e of [1, -1]) { const zz = e * (T.W + 0.015); for (let i = 0; i < 8; i++) { const p = i / 8 * 2 * PI, q = (i + 1) / 8 * 2 * PI; KR.uc(D(a, T.r, zz), D(a + Math.cos(p) * T.r, T.r + Math.sin(p) * T.r, zz), D(a + Math.cos(q) * T.r, T.r + Math.sin(q) * T.r, zz), Nn(0, 0, e)); } const u = T.r * 0.56; for (let i = 1; i < 7; i++) { const p = i / 8 * 2 * PI, q = (i + 1) / 8 * 2 * PI, k = b => D(a + Math.cos(b) * u, T.r + Math.sin(b) * u, zz + e * 0.01); J.uc(k(0), k(p), k(q), Nn(0, 0, e)); } }
  if (o.ambulans) { const L = K.g(BOYAM(), '#b3261e'); for (const e of [1, -1]) L.dort(D(1.9, 1.02, e * 1.012), D(-2.8, 1.02, e * 1.012), D(-2.8, 1.24, e * 1.012), D(1.9, 1.24, e * 1.012), Nn(0, 0, e)); const M = K.g(BOYAM(), '#1d5fb0'), q = D(1.1, 2.36, 0); kut(M, q, [c, -s], 0.3, 0.14, 1.3); }
}

// ---------- yapı parçaları ve otopark ----------
/** Çizgiyi n eşit parçaya böler */
export const esit = (l, n) => { const U = [0]; for (let i = 1; i < l.length; i++) U.push(U[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])); return Array.from({ length: n + 1 }, (_, k) => { const s = U[U.length - 1] * k / n; let i = 1; while (i < l.length - 1 && U[i] < s) i++; const t = (s - U[i - 1]) / (U[i] - U[i - 1]); return [ara(l[i - 1][0], l[i][0], t), ara(l[i - 1][1], l[i][1], t)]; }); };
/** İki çizgi arasını döner kutularla kapatır */
export function arasi(y, A, B, yuk, n) { const a = esit(A, n), b = esit(B, n); for (let i = 1; i <= n; i++) { const p = [a[i - 1], a[i], b[i], b[i - 1]], m = p.reduce((t, q) => [t[0] + q[0] / 4, t[1] + q[1] / 4], [0, 0]), t = [p[1][0] + p[2][0] - p[0][0] - p[3][0], p[1][1] + p[2][1] - p[0][1] - p[3][1]]; y.engel(m[0], m[1], Math.max(Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]), Math.hypot(p[2][0] - p[3][0], p[2][1] - p[3][1])) + 0.1, (Math.hypot(p[0][0] - p[3][0], p[0][1] - p[3][1]) + Math.hypot(p[1][0] - p[2][0], p[1][1] - p[2][1])) / 2, yuk, -Math.atan2(t[1], t[0])); } }
/** Duvar üstünde tek göz: p-q arasında u uzaklığında, w en */
export function goz(g, p, q, u, y0, w, hh, k, d = 0.06) { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), t = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], n = [-t[1], t[0]], f = (e, v) => [p[0] + t[0] * (u + e) + n[0] * d, v, p[1] + t[1] * (u + e) + n[1] * d]; g.dort(f(0, y0), f(w, y0), f(w, y0 + hh), f(0, y0 + hh), [n[0], 0, n[1]], gUv(k)); }
/** Basit gövde: levha duvar, dam, parapet. dam: parapetin boyu */
export function hacim(K, mal, renk, n, y0, y1, dam = 0.7, damRenk = '#97928a') { const s = yonu(n); duvar(K.g(mal, renk), n, y0, y1, s, { kapali: true }); levha(K.g(ortu(), damRenk), n, y1 - dam, 1, 16); parapet(K.g('duz', '#a39f94'), n, y1 - dam, y1, s, 0.35); }
/** Duran araçlar ve çizgili sıra: arac(x, z, yön, o), sira(a, b, yön, doluluk). r: yapının rastgele sayıcısı */
export function otopark(y, I, Y, r) {
  const cz = I.g('duz', '#b7b4aa'), gl = I.g('duz', '#1d1e1f');
  const arac = (x, z, don, o = {}) => { const no = o.no ?? [0, 0, 0, 1, 1, 1, 0, 2, 2, 3][r() * 10 | 0], t = Y.h(x, z) + 0.2 + 0.015; tasit(I, x, t, z, don, no, o.renk || RENK[r() * RENK.length | 0], o); y.engel(x, z, 4.3, 1.8, no === 3 ? 2.3 : 1.4, don); const c = Math.cos(don), s = Math.sin(don), k = (a, b) => [x + a * c + b * s, t + 0.01, z - a * s + b * c]; gl.dort(k(-2.35, -0.98), k(2.35, -0.98), k(2.35, 0.98), k(-2.35, 0.98), [0, 1, 0]); };
  const sira = (a, b, don, dolu) => { const L0 = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(L0 / 2.6), t = [(b[0] - a[0]) / L0, (b[1] - a[1]) / L0], N = [Math.cos(don), -Math.sin(don)]; for (let i = 0; i <= n; i++) { const p = [a[0] + t[0] * i * 2.6, a[1] + t[1] * i * 2.6]; Y.serit(cz, [[p[0] - N[0] * 2.3, p[1] - N[1] * 2.3], [p[0] + N[0] * 2.3, p[1] + N[1] * 2.3]], 0.11, 0.235); if (i < n && r() < dolu) arac(p[0] + t[0] * 1.3, p[1] + t[1] * 1.3, don + (r() < 0.5 ? PI : 0) + (r() - 0.5) * 0.05); } };
  return { arac, sira };
}
/** Üç noktadan geçen yay: a'dan b'den geçerek c'ye, n parça */
export function yay3(a, b, c, n) { const D = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])), A = a[0] ** 2 + a[1] ** 2, B = b[0] ** 2 + b[1] ** 2, C = c[0] ** 2 + c[1] ** 2, x = (A * (b[1] - c[1]) + B * (c[1] - a[1]) + C * (a[1] - b[1])) / D, z = (A * (c[0] - b[0]) + B * (a[0] - c[0]) + C * (b[0] - a[0])) / D, R = Math.hypot(a[0] - x, a[1] - z), ac = p => Math.atan2(p[1] - z, p[0] - x), yak = (v, u) => { while (v - u > PI) v -= 2 * PI; while (v - u < -PI) v += 2 * PI; return v; }, a0 = ac(a), a1 = yak(ac(b), a0), a2 = yak(ac(c), a1); return yay(x, z, R, R, a0, a2, n); }
/** Noktalardan yumuşak geçen eğri (Catmull-Rom), her aralık k parça */
export function egri(P, k = 3) { const r = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const p = P[Math.max(0, i - 1)], q = P[i], s = P[i + 1], t = P[Math.min(P.length - 1, i + 2)]; for (let j = 1; j <= k; j++) { const u = j / k, f = m => 0.5 * (2 * q[m] + (s[m] - p[m]) * u + (2 * p[m] - 5 * q[m] + 4 * s[m] - t[m]) * u * u + (3 * q[m] - p[m] - 3 * s[m] + t[m]) * u ** 3); r.push([f(0), f(1)]); } } return r; }
/** Çizginin toplam boyu ve u uzaklığındaki noktası: [x, z, yön x, yön z] */
export const boyu = l => l.slice(1).reduce((t, p, i) => t + Math.hypot(p[0] - l[i][0], p[1] - l[i][1]), 0);
export function nokta(l, u) { for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (u <= L || i === l.length - 1) return [a[0] + (b[0] - a[0]) * u / L, a[1] + (b[1] - a[1]) * u / L, (b[0] - a[0]) / L, (b[1] - a[1]) / L]; u -= L; } }

// ---------- bahçe eşyası ----------
/** Kampüsün aydınlatma direği: siyah boru, altın başlık, kavisli iki kol. I ince biriktirici, L ışık biriktiricisi */
export function fener(y, I, L, Y, x, z, yon = 0, o = {}) {
  const H = o.h || 8, t = Y.h(x, z) + (o.ek ?? 0.2), S = I.g('metal', o.renk || '#1c2424'), A = I.g('metal', o.baslik || '#b48f3c'), c = Math.cos(yon), s = Math.sin(yon), kol = o.kol || [1, -1]; sil(S, x, t, z, 0.11, 0.06, H, 6); if (o.tepe !== false) sil(A, x, t + H, z, 0.07, 0.005, 0.55, 5); sil(A, x, t + H * 0.42, z, 0.12, 0.12, 0.1, 6);
  for (const k of kol) { const p = (d, v) => [x + c * d * k, t + v, z + s * d * k]; cubuk(S, p(0.05, H - 0.7), p(1.5, H - 0.25), 0.035, 3); cubuk(S, p(0.05, H - 1.7), p(0.75, H - 0.55), 0.03, 3); kut(S, p(1.75, H - 0.33), [c, s], 0.75, 0.1, 0.24, { alt: true }); L.g(LEDM(), '#ffe0ae').dort(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const q = p(1.75 + a * 0.36, H - 0.35); return [q[0] - s * b * 0.12, q[1], q[2] + c * b * 0.12]; }), [0, -1, 0], [[0.56, 0.56], [0.94, 0.56], [0.94, 0.94], [0.56, 0.94]]); }
  Y.isikLeke(L.g(LEDM(), '#5e4c33'), x, z, (o.ek ?? 0.2) + 0.12, 6.5); if (o.lamba !== false) y.lamba(x, t + H, z, '#ffd9a0', o.boy || 3);
}
/** Arkalıklı bank */
export function bank(I, Y, x, z, don = 0, ek = 0.2) { const t = Y.h(x, z) + ek, c = Math.cos(don), s = Math.sin(don), p = (a, b, v) => [x + a * c + b * s, t + v, z - a * s + b * c], W = I.g('duz', '#6e5238'), M = I.g('metal', '#26292a'); for (const a of [-0.75, 0.75]) kut(M, p(a, 0, 0), [c, -s], 0.07, 0.42, 0.45); kut(W, p(0, 0.02, 0.42), [c, -s], 1.8, 0.05, 0.42); kut(W, p(0, -0.24, 0.52), [c, -s], 1.8, 0.36, 0.05); }
/** Budanmış çit: çizgi boyunca */
export function cit(G, Y, l, en = 0.8, boy = 0.8, ek = 0.2) { for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 7)); for (let k = 0; k < n; k++) { const x = ara(a[0], b[0], (k + 0.5) / n), z = ara(a[1], b[1], (k + 0.5) / n); kut(G, [x, Y.h(x, z) + ek - 0.1, z], [b[0] - a[0], b[1] - a[1]], L / n - 0.12, boy + 0.1 + ((k * 7) % 5) * 0.02, en); } } }
