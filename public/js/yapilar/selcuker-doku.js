// Selçuker Çarşısı'nın dokuları, LED ışığı ve eğri çizgi yardımcıları. selcuker.js kullanır, tek başına yapı değildir.
import * as THREE from 'three';
import { ayrinti, ozelMalzeme } from '../ortak.js';
import { benek, gri, leke } from '../yerleske.js';

// ---------- eğri çizgi ----------
/** Noktalardan geçen yumuşak çizgi; yerleske.js'in cephe, kusak ve finler işlevleriyle aynı arayüz: L boy, k(u, d) nokta, n(u) dış yön. Gidişin sağı (batıdan doğuya giderken güney) dıştır */
export function egriYol(P, { adim = 2, duz = false } = {}) {
  let N; if (duz) N = P.map(p => [...p]); else { const c = new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(p[0], 0, p[1])), false, 'centripetal'); c.arcLengthDivisions = P.length * 40; const n = Math.max(P.length * 2, Math.ceil(c.getLength() / 0.6)); N = c.getSpacedPoints(n).map(p => [p.x, p.z]); }
  const S = [0]; for (let i = 1; i < N.length; i++) S.push(S[i - 1] + Math.hypot(N[i][0] - N[i - 1][0], N[i][1] - N[i - 1][1])); const L = S.at(-1);
  const ara = u => { u = Math.max(0, Math.min(L, u)); let a = 0, b = S.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (S[m] <= u) a = m; else b = m; } return [a, (u - S[a]) / (S[b] - S[a] || 1)]; };
  const yon = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }, kn = i => yon(N[Math.max(0, i - 1)], N[Math.min(N.length - 1, i + 1)]);
  const n2 = u => { const [i, t] = ara(u); if (duz) return yon(N[i], N[i + 1]); const p = kn(i), q = kn(i + 1), x = p[0] + (q[0] - p[0]) * t, z = p[1] + (q[1] - p[1]) * t, l = Math.hypot(x, z) || 1; return [x / l, z / l]; };
  return { L, adim, n: u => { const p = n2(u); return [p[0], 0, p[1]]; }, k: (u, d = 0) => { const [i, t] = ara(u), p = n2(u); return [N[i][0] + (N[i + 1][0] - N[i][0]) * t + p[0] * d, N[i][1] + (N[i + 1][1] - N[i][1]) * t + p[1] * d]; },
    /** Çizginin (x, z)'ye en yakın yeri, baştan metre */
    bul(x, z) { let e = 1e9, s = 0; for (let i = 1; i < N.length; i++) { const [a, b] = N[i - 1], dx = N[i][0] - a, dz = N[i][1] - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(a + dx * t - x, b + dz * t - z); if (d < e) { e = d; s = S[i - 1] + (S[i] - S[i - 1]) * t; } } return s; },
    /** a'dan b'ye, d kadar dışarıda, aralıkla noktalar */
    dizi(a, b, d = 0, ar = adim) { const n = Math.max(1, Math.round(Math.abs(b - a) / ar)); return Array.from({ length: n + 1 }, (_, i) => this.k(a + (b - a) * i / n, d)); } };
}
const eksi = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], capraz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], birim = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
/** İki sıra 3B nokta arasını örer. yon: yüzün bakması istenen yön (ya da i'ye göre yön veren işlev); uv(i, ust) isteğe bağlı */
export function orgu(G, A, B, yon, uv) { for (let i = 1; i < A.length; i++) { const p = [A[i - 1], A[i], B[i], B[i - 1]]; let n = capraz(eksi(p[1], p[0]), eksi(p[3], p[0])); if (Math.hypot(...n) < 1e-6) n = capraz(eksi(p[2], p[1]), eksi(p[3], p[1])); if (Math.hypot(...n) < 1e-7) continue; n = birim(n); const y = typeof yon === 'function' ? yon(i) : yon; if (n[0] * y[0] + n[1] * y[1] + n[2] * y[2] < 0) n = n.map(v => -v); G.dort(...p, n, uv ? [uv(i - 1, 0), uv(i, 0), uv(i, 1), uv(i - 1, 1)] : undefined); } }

// ---------- gece ışığı ----------
/** Yüzeye geceleyin kendi ışığını ekler. satir: gölgelendiriciye eklenecek ışıma satırı */
const isiyan = (m, satir) => { one(m); if (!m.userData.scIsik) { m.userData.scIsik = 1; m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n  if (evren[3] > 0.004) { ${satir} }`); }; m.customProgramCacheKey = () => m.name; } return m; };

/** LED (stadyumdaki yöntem): yalnız gece görünür, arkasındakine eklenir. Doku solda çizgi (u şeridin eni), sağ üstte nokta, sağ altta yere düşen yumuşak ışık */
const LEDGUC = 1.45;
export function LEDM() {
  const m = ozelMalzeme('sc-led', 128, 128, (g, w, h) => {
    const yaz = (x, y, d) => { const c = Math.round(255 * Math.pow(Math.min(1, Math.max(0, d)), 1 / 2.2)); g.fillStyle = `rgb(${c},${c},${c})`; g.fillRect(x, y, 1, 1); };
    for (let j = 0; j < h; j++) for (let i = 0; i < 64; i++) { const u = Math.abs((i + 0.5) / 32 - 1), k = 1 - u; yaz(i, j, Math.exp(-((u / 0.075) ** 2)) + 0.2 * k * k * Math.exp(-u * 2.6)); const r = Math.hypot((i + 0.5) / 32 - 1, (j % 64 + 0.5) / 32 - 1), q = Math.max(0, 1 - r); yaz(64 + i, j, r >= 1 ? 0 : j < 64 ? Math.exp(-((r / 0.24) ** 2)) * q + 0.16 * q * q * Math.exp(-r * 2) : (1 - r * r) ** 2 * 0.6); }
  }, { aydinlatma: 0 });
  if (!m.userData.led) { m.userData.led = LEDGUC; m.transparent = true; m.depthWrite = false; m.blending = THREE.AdditiveBlending; m.side = THREE.DoubleSide; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; m.normalMap = null;
    m.onBeforeCompile = q => { q.fragmentShader = q.fragmentShader.replace('#include <opaque_fragment>', `if (evren[3] < 0.01) discard;\n  outgoingLight = diffuseColor.rgb * evren[3] * ${LEDGUC}; diffuseColor.a = 1.0;\n#include <opaque_fragment>`).replace('#include <fog_fragment>', 'gl_FragColor.rgb *= exp(-length(vSisIsin) * evren[4]);'); }; m.customProgramCacheKey = () => 'sc-led'; }
  return m;
}
/** Çizgi boyunca LED: birbirini dik kesen iki şerit, her yönden görünür; köşelerde kopmaz. R ışığın yayıldığı yarı en */
export function ledCizgi(G, P, R = 1.1) {
  const n = P.length, T = P.slice(1).map((b, i) => birim(eksi(b, P[i]))); let on = null; // kesit bir öncekinden taşınır: dikleşen yerde dönüp düğüm yapmaz
  const yan = t => { const k = on ? on[0] * t[0] + on[1] * t[1] + on[2] * t[2] : 0, s = on = birim(on ? on.map((v, i) => v - t[i] * k) : capraz(t, Math.abs(t[1]) > 0.96 ? [1, 0, 0] : [0, 1, 0])); return [s, capraz(s, t)]; };
  const K = P.map((_, i) => { const a = T[Math.max(0, i - 1)], b = T[Math.min(n - 2, i)], [s, u] = yan(birim(a.map((v, k) => v + b[k]))), g = Math.min(1.6, 1 / Math.max(0.5, Math.sqrt((1 + a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / 2))); return [s.map(v => v * g), u]; });
  for (let i = 1; i < n; i++) for (const e of [0, 1]) { const k = (j, q) => P[j].map((v, m) => v + K[j][e][m] * R * q); G.dort(k(i - 1, -1), k(i, -1), k(i, 1), k(i - 1, 1), birim(capraz(T[i - 1], K[i][e])), [[0.004, 0.3], [0.004, 0.7], [0.496, 0.7], [0.496, 0.3]]); }
}
/** Dokudaki yumuşak yer lekesinin köşeleri */
export const YERISIK = [[0.506, 0.006], [0.994, 0.006], [0.994, 0.494], [0.506, 0.494]];
/** Tek ışık noktası: n yönüne bakar. yer: yere düşen yumuşak leke */
export function ledNokta(G, p, n, R = 0.6, yer = false) { const s = Math.abs(n[1]) > 0.96 ? [1, 0, 0] : birim(capraz([0, 1, 0.01], n)), u = capraz(n, s), k = (a, b) => [0, 1, 2].map(i => p[i] + s[i] * a * R + u[i] * b * R); G.dort(k(-1, -1), k(1, -1), k(1, 1), k(-1, 1), n, yer ? YERISIK : [[0.506, 0.506], [0.994, 0.506], [0.994, 0.994], [0.506, 0.994]]); }

// ---------- dokular ----------
/** Beyaz kompozit levha ve taş kaplama: 6 m; 4 x 8 levha (1,5 x 0,75 m) */
/** Yolun derinlik payıyla aynı pay: uzaktan bakınca meydanın altındaki servis yolu döşemenin üstüne çıkmaz */
const one = m => { if (!m.polygonOffset) { m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -2; } return m; };
export const PANEL = () => one(ozelMalzeme('sc-panel', 1024, 1024, (g, w, h, r) => {
  const nx = 4, ny = 8; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { g.fillStyle = gri(232 + r() * 12); g.fillRect(i * w / nx, j * h / ny, w / nx, h / ny); }
  leke(g, w, h, 26, q => { for (let i = 0; i < 70; i++) { q.fillStyle = r() < 0.6 ? `rgba(70,62,50,${0.045 * r()})` : `rgba(255,255,255,${0.06 * r()})`; const a = 60 + r() * 180; q.fillRect(r() * w - a / 2, r() * h - a / 2, a, a * (0.4 + r())); } });
  leke(g, w, h, 5, q => { for (let i = 0; i < 60; i++) { q.fillStyle = `rgba(60,52,42,${0.05 * r()})`; q.fillRect(r() * w, r() * h, 2 + r() * 5, 30 + r() * 90); } });
  for (let i = 0; i < nx; i++) { g.fillStyle = 'rgba(52,50,46,.5)'; g.fillRect(i * w / nx, 0, 3, h); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(i * w / nx + 3, 0, 1.6, h); } for (let j = 0; j < ny; j++) { g.fillStyle = 'rgba(52,50,46,.34)'; g.fillRect(0, j * h / ny, w, 2.4); } benek(g, w, h, 2500, 0.022, r);
}, { olcek: 6, puruz: 0.55, aydinlatma: 0.42, tohum: 71 }));

/** Vitrin ve cam gözleri, 4 x 4: 0-7 dükkân içi, 8 kapı, 9 koyu yeşil cam, 10 açık yeşil cam, 11 korkuluk camı, 12 ofis, 13 göbek camı, 14 ahşap kaset, 15 koyu örgü */
export const V = { giyim: 0, kahve: 1, kitap: 2, mobilya: 3, ayakkabi: 4, telefon: 5, lokanta: 6, market: 7, kapi: 8, koyu: 9, yesil: 10, korkuluk: 11, ofis: 12, gobek: 13, kaset: 14, orgu: 15 };
export const vUv = (k, pay = [0, 1, 0, 1]) => { const x = (k % 4) / 4, y = 1 - (k >> 2) / 4 - 0.25, a = 0.0025, s = 0.25 - 2 * a, X = t => x + a + s * t, Y = t => y + a + s * t; return [[X(pay[0]), Y(pay[2])], [X(pay[1]), Y(pay[2])], [X(pay[1]), Y(pay[3])], [X(pay[0]), Y(pay[3])]]; };
const CAMISIK = 0.1;
export const VITRIN = () => isiyan(ozelMalzeme('sc-vitrin', 1024, 1024, (g, w, h, r) => {
  const s = w / 4, goz = (k, f) => { g.save(); g.translate((k % 4) * s, (k >> 2) * s); g.beginPath(); g.rect(0, 0, s, s); g.clip(); f(); g.restore(); };
  const gec = l => { const d = g.createLinearGradient(0, 0, 0, s); l.forEach(([t, c]) => d.addColorStop(t, c)); g.fillStyle = d; g.fillRect(-1, -1, s + 2, s + 2); };
  const kut = (c, x, y, a, b) => { g.fillStyle = c; g.fillRect(x * s, y * s, a * s, b * s); }, sec = l => l[r() * l.length | 0];
  const parla = a => { g.fillStyle = `rgba(206,222,232,${a})`; g.beginPath(); g.moveTo(s * 0.08, 0); g.lineTo(s * 0.3, 0); g.lineTo(s * 0.06, s); g.lineTo(-s * 0.16, s); g.fill(); g.beginPath(); g.moveTo(s * 0.7, 0); g.lineTo(s * 0.76, 0); g.lineTo(s * 0.52, s); g.lineTo(s * 0.46, s); g.fill(); };
  const lamba = (n, y = 0.06, c = '#fff3d8') => { for (let i = 0; i < n; i++) { const x = (i + 0.5) / n; const d = g.createRadialGradient(x * s, y * s, 1, x * s, y * s, s * 0.2); d.addColorStop(0, 'rgba(255,236,196,.75)'); d.addColorStop(1, 'rgba(255,236,196,0)'); g.fillStyle = d; g.fillRect((x - 0.2) * s, 0, 0.4 * s, 0.32 * s); g.fillStyle = c; g.beginPath(); g.ellipse(x * s, y * s, s * 0.022, s * 0.011, 0, 0, 7); g.fill(); } };
  const dukkan = (duvar, zemin, ic) => { gec([[0, '#3a3530'], [0.12, duvar], [0.7, duvar], [0.72, zemin], [1, '#2a2622']]); ic(); g.fillStyle = 'rgba(10,14,18,.16)'; g.fillRect(0, 0, s, s); parla(0.1); };
  const insan = (x, b) => { const c = sec(['#2d3440', '#5a3a34', '#3d4a3a', '#6b5d4a']), Y = t => (0.95 - b * t) * s, X = t => (x + t) * s; g.fillStyle = '#23262c'; g.beginPath(); g.moveTo(X(-0.032), Y(0.34)); g.lineTo(X(0.032), Y(0.34)); g.lineTo(X(0.028), Y(0)); g.lineTo(X(0.006), Y(0)); g.lineTo(X(0), Y(0.28)); g.lineTo(X(-0.006), Y(0)); g.lineTo(X(-0.028), Y(0)); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(X(-0.034), Y(0.3)); g.lineTo(X(-0.046), Y(0.56)); g.quadraticCurveTo(X(-0.044), Y(0.62), X(-0.014), Y(0.635)); g.lineTo(X(0.014), Y(0.635)); g.quadraticCurveTo(X(0.044), Y(0.62), X(0.046), Y(0.56)); g.lineTo(X(0.034), Y(0.3)); g.fill(); g.fillStyle = '#a97f62'; g.beginPath(); g.ellipse(X(0), Y(0.68), s * 0.015, s * 0.021, 0, 0, 7); g.fill(); g.fillStyle = '#2a211c'; g.beginPath(); g.ellipse(X(0), Y(0.695), s * 0.016, s * 0.014, 0, 3.1, 6.3); g.fill(); };
  const aski = (y, l) => { kut('#8c8f92', 0.06, y, 0.88, 0.012); for (let x = 0.08; x < 0.9; x += 0.024 + r() * 0.014) kut(sec(l), x, y + 0.02, 0.02, 0.16 + r() * 0.06); };
  goz(0, () => dukkan('#b9ab93', '#8a7358', () => { aski(0.3, ['#6b2f33', '#2f3d52', '#c9bfa8', '#3e4a38', '#8d6a44', '#d8d2c4']); aski(0.56, ['#2b2d33', '#7d8794', '#a3503f', '#d5cdb8', '#54604a']); lamba(4); insan(0.2, 0.78); insan(0.8, 0.8); }));
  goz(1, () => dukkan('#6d4a30', '#4a3424', () => { kut('#2a211b', 0.1, 0.18, 0.8, 0.2); for (let i = 0; i < 7; i++) { g.fillStyle = 'rgba(236,222,190,.7)'; for (let j = 0; j < 3; j++) g.fillRect((0.14 + i * 0.107) * s, (0.22 + j * 0.05) * s, s * (0.04 + r() * 0.03), 3); } kut('#8a5c38', 0.08, 0.6, 0.84, 0.24); kut('#d8c7a4', 0.08, 0.58, 0.84, 0.025); lamba(5, 0.13, '#ffdf9e'); insan(0.36, 0.66); insan(0.7, 0.68); }));
  goz(2, () => dukkan('#a08d70', '#7a6248', () => { for (let j = 0; j < 5; j++) { for (let x = 0.05; x < 0.94;) { const b = 0.014 + r() * 0.024; kut(sec(['#7a3d34', '#a88a4c', '#4e6248', '#8b8672', '#41546b', '#92603c', '#c9c0a8']), x, 0.16 + j * 0.135, b, 0.105); x += b + 0.003; } kut('#5f4a34', 0.04, 0.265 + j * 0.135, 0.92, 0.014); } lamba(4); insan(0.55, 0.74); }));
  goz(3, () => dukkan('#c0b49c', '#94805f', () => { kut('#4c5a66', 0.08, 0.6, 0.46, 0.22); kut('#5c6b78', 0.08, 0.5, 0.46, 0.12); kut('#7d5636', 0.62, 0.64, 0.28, 0.03); kut('#5e4028', 0.65, 0.67, 0.02, 0.16); kut('#5e4028', 0.85, 0.67, 0.02, 0.16); kut('#9d4b38', 0.24, 0.2, 0.2, 0.18); kut('#d9cba6', 0.26, 0.22, 0.16, 0.14); lamba(3); }));
  goz(4, () => dukkan('#c7c1b4', '#8d8576', () => { for (let j = 0; j < 4; j++) { kut('#efe7d2', 0.05, 0.27 + j * 0.15, 0.9, 0.014); for (let i = 0; i < 9; i++) kut(sec(['#2a2a2e', '#7c4a2c', '#b9b2a4', '#8c2f2c', '#3c4d66']), 0.075 + i * 0.098, 0.235 + j * 0.15, 0.06, 0.034); } lamba(5); insan(0.3, 0.8); }));
  goz(5, () => dukkan('#c3cbd0', '#9aa1a5', () => { for (let i = 0; i < 4; i++) { kut('#20303e', 0.06 + i * 0.235, 0.22, 0.19, 0.13); kut(sec(['#3f86a8', '#d08a3a', '#5b9a6a', '#b04a50']), 0.07 + i * 0.235, 0.23, 0.17, 0.11); } kut('#e2e2dc', 0.1, 0.64, 0.8, 0.05); kut('#b9b7b0', 0.14, 0.69, 0.72, 0.14); lamba(5, 0.05, '#f4f7ff'); insan(0.62, 0.76); }));
  goz(6, () => dukkan('#86603f', '#584030', () => { for (let i = 0; i < 3; i++) { const x = 0.17 + i * 0.32; kut('#6a4629', x - 0.11, 0.66, 0.22, 0.026); kut('#2c2420', x - 0.012, 0.69, 0.024, 0.16); insan(x - 0.1, 0.56); insan(x + 0.1, 0.54); } kut('#c9a468', 0.08, 0.2, 0.84, 0.03); lamba(3, 0.2, '#ffd58c'); }));
  goz(7, () => dukkan('#cbc6b6', '#a29a88', () => { for (let j = 0; j < 5; j++) for (let x = 0.04; x < 0.94; x += 0.032) kut(sec(['#b2433a', '#d0a13c', '#5d8a4a', '#3f6f9a', '#d9d2c0', '#c87838']), x, 0.18 + j * 0.13 + r() * 0.02, 0.026, 0.085); for (let j = 0; j < 5; j++) kut('#8f9396', 0.03, 0.27 + j * 0.13, 0.94, 0.012); lamba(6, 0.05, '#f8f6ea'); insan(0.45, 0.78); }));
  goz(8, () => { gec([[0, '#4c4640'], [0.2, '#a8987c'], [0.75, '#8a775c'], [1, '#4a4036']]); lamba(2, 0.1); kut('rgba(16,18,20,.92)', 0.485, 0, 0.03, 1); kut('rgba(16,18,20,.92)', 0, 0.2, 1, 0.025); for (const x of [0.43, 0.55]) kut('#c4c8ca', x, 0.42, 0.02, 0.26); parla(0.12); });
  goz(9, () => { gec([[0, '#2b5551'], [0.5, '#1f4643'], [1, '#173533']]); g.fillStyle = 'rgba(8,20,20,.5)'; for (let i = 0; i < 4; i++) g.fillRect(i * s / 4, 0, 2.4, s); parla(0.05); });
  goz(10, () => { gec([[0, '#457d74'], [0.5, '#35706a'], [1, '#2a5a54']]); g.fillStyle = 'rgba(8,24,22,.45)'; for (let i = 0; i < 3; i++) g.fillRect(i * s / 3, 0, 2.4, s); parla(0.05); });
  goz(11, () => { gec([[0, '#86b6a9'], [0.08, '#639a8c'], [0.7, '#4d7d71'], [1, '#365d54']]); g.fillStyle = 'rgba(224,240,234,.5)'; g.fillRect(0, 0, s, 4); g.fillStyle = 'rgba(20,40,36,.5)'; for (let i = 0; i < 2; i++) g.fillRect(i * s / 2, 0, 3, s); parla(0.12); });
  goz(12, () => { gec([[0, '#52666e'], [0.5, '#39464c'], [1, '#22292c']]); kut('rgba(196,178,140,.34)', 0, 0.2, 1, 0.3); kut('#3a3c3c', 0.1, 0.62, 0.3, 0.14); kut('#3a3c3c', 0.6, 0.6, 0.26, 0.16); parla(0.14); });
  goz(13, () => { gec([[0, '#16303a'], [0.5, '#0f242c'], [1, '#0b191f']]); g.fillStyle = 'rgba(130,160,170,.16)'; for (let i = 0; i < 6; i++) g.fillRect(i * s / 6, 0, 2, s); parla(0.06); });
  goz(14, () => { g.fillStyle = '#4b2a20'; g.fillRect(0, 0, s, s); for (let i = 0; i < 16; i++) { const v = r(); g.fillStyle = `rgb(${70 + v * 26 | 0},${36 + v * 16 | 0},${26 + v * 12 | 0})`; g.fillRect(0, i * s / 16, s, s / 16 - 3); for (let k = 0; k < 12; k++) { g.fillStyle = `rgba(20,8,4,${0.25 * r()})`; g.fillRect(r() * s, i * s / 16 + r() * 12, 20 + r() * 80, 1); } } });
  goz(15, () => { g.fillStyle = '#17403c'; g.fillRect(0, 0, s, s); for (let i = 0; i < 32; i++) { g.fillStyle = i % 2 ? 'rgba(6,18,18,.6)' : 'rgba(120,170,160,.14)'; g.fillRect(0, i * 8, s, 4); } g.fillStyle = 'rgba(6,16,16,.6)'; for (let i = 0; i < 4; i++) g.fillRect(i * s / 4, 0, 3, s); });
}, { puruz: 0.16, metal: 0.18, aydinlatma: ayrinti.hafif ? 3.2 : 0.28, camIsik: CAMISIK, tohum: 83 }),
// ışığı dükkânın içindeki resim verir (atlasın üst yarısı ve kapı); koyu cam, korkuluk ve ahşap yanmaz. CAM_ISIK'in her yere eşit düşen payı geri alınır, o yalnız telefon düzeyinde kalır; telefonda gölgelendirici eki çalışmadığı için resmi güçlü aydınlatma değeri yakar
`vec2 sg = floor(vMapUv * 4.0); float dk = step(1.5, sg.y) + (1.0 - step(0.5, abs(sg.y - 1.0))) * (1.0 - step(0.5, sg.x)); totalEmissiveRadiance += (diffuseColor.rgb * vec3(1.0, 0.93, 0.82) * dk * 0.9 - vec3(1.0, 0.72, 0.38) * ${CAMISIK.toFixed(2)}) * evren[3]; totalEmissiveRadiance = max(totalEmissiveRadiance, vec3(0.0));`);

/** Yeşilimsi saydam korkuluk camı; fıskiye de bunu kullanır */
export const KORKULUK = () => { const m = ozelMalzeme('sc-korkuluk', 64, 64, (g, w, h) => { const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#9cc9bd'); d.addColorStop(0.12, '#6fa89b'); d.addColorStop(1, '#4d8577'); g.fillStyle = d; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(225,242,236,.45)'; g.beginPath(); g.moveTo(8, 0); g.lineTo(24, 0); g.lineTo(6, h); g.lineTo(-10, h); g.fill(); g.fillStyle = 'rgba(16,40,36,.55)'; g.fillRect(0, 0, 1.6, h); }, { puruz: 0.12, metal: 0.1, aydinlatma: 0.35, tohum: 93 }); if (!m.transparent) { m.transparent = true; m.opacity = 0.46; m.depthWrite = false; } return m; };

/** Dükkân levhaları: yalnız iş kolu yazar. 2 x 10 göz, her biri 512 x 100 */
export const ISLER = [['GİYİM', '#20242a', '#efe9dc'], ['KAHVE', '#3b2417', '#f0dfbf'], ['KİTAP', '#1f4f55', '#eef0e8'], ['MOBİLYA', '#d8d2c4', '#4a3222'], ['AYAKKABI', '#8c2a26', '#f3ead8'], ['TELEFON', '#24476b', '#eef2f4'], ['LOKANTA', '#6b3a1f', '#f4e2ba'], ['MARKET', '#c5661f', '#fff3dc'], ['YATAK', '#2c3440', '#e4e8ea'], ['GÖZLÜK', '#e2ded2', '#1e4d57'],
  ['PASTANE', '#ddd3bd', '#7a2f35'], ['KÖFTE', '#992a1f', '#f8e7c0'], ['OYUNCAK', '#d1a02c', '#33302a'], ['SPOR', '#1f5a3a', '#eef2e8'], ['ÇİÇEK', '#3f5f38', '#f1ecd8'], ['TATLI', '#5b2130', '#f0dcc4'], ['KUAFÖR', '#1c1d20', '#cfa765'], ['ECZANE', '#e6e4dc', '#a3262a'], ['ANNE BEBEK', '#2f7d86', '#f3f1e6'], ['ÇAY OCAĞI', '#4a2c1c', '#efd9a6']];
/** Her iş kolunun vitrini */
export const ISVIT = [0, 1, 2, 3, 4, 5, 6, 7, 3, 5, 1, 6, 7, 0, 7, 1, 5, 7, 0, 1];
export const LEVHA = () => isiyan(ozelMalzeme('sc-levha', 1024, 1024, (g, w, h) => {
  g.fillStyle = '#2a2c2e'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle';
  ISLER.forEach(([t, z, k], i) => { const x = (i % 2) * 512, y = (i >> 1) * 100; g.fillStyle = z; g.fillRect(x, y, 512, 100); const d = g.createLinearGradient(0, y, 0, y + 100); d.addColorStop(0, 'rgba(255,255,255,.1)'); d.addColorStop(1, 'rgba(0,0,0,.16)'); g.fillStyle = d; g.fillRect(x, y, 512, 100); let b = 62; const f = () => { g.font = `800 ${b}px "Segoe UI", Arial, sans-serif`; }; f(); while (g.measureText(t).width > 430 && b > 20) { b -= 2; f(); } g.fillStyle = 'rgba(0,0,0,.3)'; g.fillText(t, x + 259, y + 55); g.fillStyle = k; g.fillText(t, x + 256, y + 52); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x, y + 96, 512, 4); });
}, { puruz: 0.5, aydinlatma: ayrinti.hafif ? 2.6 : 0.4, tohum: 89 }), 'totalEmissiveRadiance += diffuseColor.rgb * 0.7 * evren[3];');
/** Levhanın atlas köşeleri */
export const levhaUv = i => { const x = (i % 2) * 0.5, y = 1 - (i >> 1) * 100 / 1024, a = 0.003, e = 95 / 1024; return [[x + a, y - e], [x + 0.5 - a, y - e], [x + 0.5 - a, y - a], [x + a, y - a]]; };

/** Kulenin giydirme camı: 10 x 14 m; 8 x 12 cam (1,25 x 1,17 m), kat başına üç sıra, alttaki koyu */
export const KULE_X = 10, KULE_Y = 14;
/** Işığı hiç yanmayan koyu cam şeridi: kule dokusunun alt sırası. Vitrin atlasındaki koyu cam telefon düzeyinde geceleri sarı parlıyordu */
export const KOYUCAM = { renk: '#a3aeab', uv: [[0.004, 0.005], [0.246, 0.005], [0.246, 0.078], [0.004, 0.078]] };
export const KULE = () => isiyan(ozelMalzeme('sc-kule', 1024, 1024, (g, w, h, r) => {
  const nx = 8, ny = 12, a = w / nx, b = h / ny; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = i * a, y = j * b, alt = j % 3 === 2, v = r(), k = alt ? 0.86 : 0.94 + v * 0.2, d = g.createLinearGradient(x, y, x + a * 0.3, y + b); const c = (R, G, B, q) => `rgb(${R * k * q | 0},${G * k * q | 0},${B * k * q | 0})`; d.addColorStop(0, c(92, 164, 150, 1.05)); d.addColorStop(0.5, c(64, 134, 122, 1)); d.addColorStop(1, c(50, 112, 103, 0.95)); g.fillStyle = d; g.fillRect(x, y, a, b);
    if (!alt && r() < 0.16) { g.fillStyle = 'rgba(206,214,204,.3)'; const q = b * (0.3 + r() * 0.7); for (let k2 = 0; k2 < q; k2 += 7) g.fillRect(x + 4, y + k2, a - 8, 4); } if (r() < 0.25) { g.fillStyle = 'rgba(196,226,228,.14)'; g.beginPath(); g.moveTo(x + a * 0.2, y); g.lineTo(x + a * 0.55, y); g.lineTo(x + a * 0.3, y + b); g.lineTo(x - a * 0.05 + 4, y + b); g.fill(); } }
  for (let j = 0; j <= ny; j++) { g.fillStyle = 'rgba(10,26,28,.75)'; g.fillRect(0, j * b - 2, w, 4); g.fillStyle = 'rgba(180,206,202,.25)'; g.fillRect(0, j * b + 2, w, 1.4); } for (let i = 0; i <= nx; i++) { g.fillStyle = 'rgba(12,30,30,.6)'; g.fillRect(i * a - 1.6, 0, 3.2, h); }
}, { puruz: 0.12, metal: 0.42, aydinlatma: 0.06, tohum: 97 }),
// geceleyin tek tük ışığı yanan ofis: her camın numarasından seçilir
`vec2 kn = vec2(floor(vMapUv.x * 4.0), floor(vMapUv.y * 4.0)); vec3 kp = fract(vec3(kn.xyx) * 0.1031 + 0.17); kp += dot(kp, kp.yzx + 33.33); float kk = fract((kp.x + kp.y) * kp.z), kr = fract(vMapUv.y * 4.0); if (kk < 0.11 && kr > 0.34) totalEmissiveRadiance += mix(vec3(1.0, 0.72, 0.4), vec3(0.78, 0.9, 1.0), step(0.075, kk)) * (0.05 + 1.1 * diffuseColor.g) * (0.2 + 0.8 * kr * kr) * evren[3] * 0.6;`);
