// Merkezdeki sekiz küçük hastanenin ortak takımı: seramik karo, şeritli karo, delikli metal, harfler, yuvarlak pencere, saçak, pilon, saksı.
// Tek başına yapı değildir; ozelhast3-8.js, ozelhast13.js ve karataypol.js kullanır. Pencere resimleri, çift kabuklu cephe ve taşıtlar beyhekim-ortak.js'ten gelir.
// Özel hastanelerde marka, ad ve logo yazılmaz; yalnız "HASTANE" ve "ACİL".
import { ozelMalzeme } from '../ortak.js';
import { benek } from '../yerleske.js';
import { ara, cepheYol, Is as TemelIs, kis, kut, P, PI, sil, YAZI, YZ } from './beyhekim-ortak.js';

// ---------- malzemeler ----------
/** Seramik karo: 2,4 m; 0,6 x 0,3 m karo, ince koyu derz. Rengi köşeden gelir */
export const SERAMIK = () => ozelMalzeme('mh-seramik', 512, 512, (g, w, h, r) => {
  const nx = 4, ny = 8, a = w / nx, b = h / ny; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const v = 212 + r() * 34 | 0; g.fillStyle = `rgb(${v},${v - 1},${v - 3})`; g.fillRect(i * a, j * b, a, b); const d = g.createLinearGradient(0, j * b, 0, (j + 1) * b); d.addColorStop(0, 'rgba(255,255,255,.14)'); d.addColorStop(1, 'rgba(30,26,22,.1)'); g.fillStyle = d; g.fillRect(i * a, j * b, a, b); }
  g.fillStyle = 'rgba(34,30,26,.5)'; for (let i = 0; i < nx; i++) g.fillRect(i * a, 0, 2.4, h); for (let j = 0; j < ny; j++) g.fillRect(0, j * b, w, 2.8); benek(g, w, h, 2600, 0.05, r);
}, { olcek: 2.4, puruz: 0.5, metal: 0.05, aydinlatma: 0.35, tohum: 61 });

/** Yatay şeritli karo: bir kat boyunda (3,9 m) bej, açık mavi, mavi ve lacivert sıralar */
export const CIZGI = () => ozelMalzeme('mh-cizgi', 512, 512, (g, w, h, r) => {
  const S = ['#7c8fab', '#7c8fab', '#b1ab9b', '#b1ab9b', '#8b9bb0', '#6b81a0', '#485a74', '#b1ab9b', '#8b9bb0', '#b6b0a1'], n = S.length, b = h / n, nx = 3, a = w / nx; for (let j = 0; j < n; j++) for (let i = 0; i < nx; i++) { g.fillStyle = S[j]; g.fillRect(i * a, j * b, a, b + 1); g.fillStyle = r() < 0.5 ? `rgba(255,255,255,${0.09 * r()})` : `rgba(10,16,30,${0.1 * r()})`; g.fillRect(i * a, j * b, a, b + 1); }
  g.fillStyle = 'rgba(24,28,38,.42)'; for (let j = 0; j < n; j++) g.fillRect(0, j * b, w, 2); for (let i = 0; i < nx; i++) g.fillRect(i * a, 0, 2, h); benek(g, w, h, 2200, 0.05, r);
}, { olcek: 3.9, puruz: 0.45, metal: 0.05, aydinlatma: 0.35, tohum: 67 });

/** Saydam atlas (1024 x 1024). [y0, y1, x0, x1] nokta; metre: resmin gerçek boyu */
const S = { karatay: [0, 64, 0, 1024], gocmen: [64, 128, 0, 704], poliklinik: [64, 128, 704, 1024], kafes: [192, 320, 0, 1024], panjur: [320, 448, 0, 1024], lata: [448, 576, 0, 1024], demir: [576, 704, 0, 1024] }, HARF = 'HASTNE';
const METRE = { kafes: 6.4, panjur: 8, lata: 6.4, demir: 6.4 };
export const SAYDAM = () => { const m = ozelMalzeme('mh-saydam', 1024, 1024, (g, w, h, r) => {
  g.clearRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; const yz = (k, t, renk) => { const [y0, , a, b] = S[k]; let s = 56; const ft = () => { g.font = `700 ${s}px Arial, "Liberation Sans", sans-serif`; }; ft(); while (g.measureText(t).width > b - a - 16) { s -= 1; ft(); } g.fillStyle = renk; g.fillText(t, (a + b) / 2, y0 + 34); };
  yz('karatay', 'KARATAY SEMT POLİKLİNİĞİ', '#a3161b'); yz('gocmen', 'GÖÇMEN SAĞLIĞI MERKEZİ', '#e6e4dc'); yz('poliklinik', 'POLİKLİNİK', '#e6e4dc');
  g.font = '700 58px Arial, "Liberation Sans", sans-serif'; [...HARF].forEach((c, i) => { g.fillStyle = '#e9e8e2'; g.fillText(c, i * 64 + 32, 162); g.fillStyle = '#ab1a1c'; g.fillText(c, i * 64 + 416, 162); g.fillStyle = '#234f92'; g.fillText(c, i * 40 + 788, 162, 36); });
  // delikli metal kuşak
  { const [y0, y1] = S.kafes; g.fillStyle = '#c4c7c8'; g.fillRect(0, y0, w, y1 - y0); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; for (let j = 0; j < 2; j++) for (let i = 0; i < 18; i++) { const c = i * 56.9 + 28, d = y0 + 34 + j * 60, q = (i * 7 + j * 5) % 5; g.beginPath(); if (q === 0) g.arc(c, d, 21, 0, 7); else if (q === 1) { g.moveTo(c, d - 24); g.lineTo(c + 24, d); g.lineTo(c, d + 24); g.lineTo(c - 24, d); } else if (q === 2) for (const [a, b] of [[-12, -12], [12, -12], [12, 12], [-12, 12]]) { g.moveTo(c + a + 9, d + b); g.arc(c + a, d + b, 9.5, 0, 7); } else if (q === 3) g.rect(c - 19, d - 19, 38, 38); else { g.rect(c - 20, d - 7, 40, 14); g.rect(c - 7, d - 20, 14, 40); } g.fill(); } g.globalCompositeOperation = 'source-over'; }
  // beyaz panjur perde: üçte biri aralık
  { const [y0, y1] = S.panjur; g.fillStyle = '#5a5f62'; g.fillRect(0, y0, w, y1 - y0); for (let j = 0; j < 9; j++) { const y = y0 + j * 14.2; g.fillStyle = '#c3c7c8'; g.fillRect(0, y, w, 9.6); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(0, y, w, 2); g.fillStyle = 'rgba(40,44,48,.3)'; g.fillRect(0, y + 8, w, 1.6); } for (let i = 0; i < 9; i++) { g.fillStyle = '#a9aeb0'; g.fillRect(i * 127 - 3, y0, 7, y1 - y0); } }
  // hardal ve yeşil yatay latalar, arası boş
  { const [y0] = S.lata, R = ['#a9762c', '#5f6b36', '#5f6b36', '#a9762c', '#a9762c', '#5f6b36']; for (let j = 0; j < 6; j++) { g.fillStyle = R[j]; g.fillRect(0, y0 + 3 + j * 21, w, 14.5); g.fillStyle = 'rgba(255,240,200,.18)'; g.fillRect(0, y0 + 3 + j * 21, w, 3); g.fillStyle = 'rgba(20,14,6,.25)'; g.fillRect(0, y0 + 15 + j * 21, w, 2.4); } g.fillStyle = '#6b5a34'; for (let i = 0; i <= 8; i++) g.fillRect(kis(i * 128 - 4, 0, w - 8), y0, 8, 128); }
  // dövme demir parmaklık
  { const [y0, y1] = S.demir; g.strokeStyle = g.fillStyle = '#23272a'; g.fillRect(0, y0 + 2, w, 10); g.fillRect(0, y1 - 16, w, 10); g.lineWidth = 7; for (let i = 0; i < 27; i++) { const x = i * 38 + 18; g.fillRect(x - 4, y0 + 4, 8, 116); if (i % 3 === 1) { g.beginPath(); g.arc(x, y0 + 62, 17, 0, 7); g.stroke(); } } }
  void r;
}, { saydam: true, puruz: 0.55, metal: 0.05, aydinlatma: 0.3, tohum: 69 }); if (!m.userData.mhYz) { m.userData.mhYz = 1; m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  if (evren[3] > 0.004 && vMapUv.y > 0.813) totalEmissiveRadiance += diffuseColor.rgb * evren[3] * 1.1;'); }; m.customProgramCacheKey = () => 'mh-saydam'; } return m; };

// ---------- cephe parçaları ----------
/** Yolun teğeti [du, dv] */
export const teget = yol => { const a = yol.k(0), b = yol.k(yol.L), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; };
/** Cepheye dayalı kutu: a-b boyunca, y0-y1 arası, d kadar dışarı taşar. o: { mal, ince, ic (duvarın içine giren pay) } */
export function serit(B, yol, a, b, y0, y1, d, renk, o = {}) { const ic = o.ic ?? 0.05, p = yol.k((a + b) / 2, (d - ic) / 2), mal = o.mal || 'duz'; kut((o.ince ? B.I : B.K).g(mal, renk), [p[0], y0, p[1]], teget(yol), Math.abs(b - a), y1 - y0, d + ic, o.alt ?? true, typeof mal === 'string' ? 6 : mal.userData.olcek || 6); return B; }
/** Saydam atlastan cephe panosu: resim kendi boyunda yinelenir. d: duvardan uzaklık */
export function pano(B, yol, a, b, y, h, ad, d = 0.1, o = {}) {
  const [p0, p1, x0, x1] = S[ad], M = METRE[ad] || b - a, n = Math.max(1, Math.ceil((b - a) / M - 0.02)), N = yol.n(a), v0 = 1 - (p1 - 2) / 1024, v1 = 1 - (p0 + 2) / 1024, G = (o.ince ? B.I : B.K).g(SAYDAM(), o.renk || '#ffffff');
  const A = yol.k(a, d), C = yol.k(b, d), ters = (C[0] - A[0]) * N[2] - (C[1] - A[1]) * N[0] < 0; for (let i = 0; i < n; i++) { const s = a + i * M, e = Math.min(b, s + M), p = yol.k(s, d), q = yol.k(e, d), f = (e - s) / M, U = ters ? [(x0 + (x1 - x0) * f) / 1024, x0 / 1024] : [x0 / 1024, (x0 + (x1 - x0) * f) / 1024]; G.dort([p[0], y, p[1]], [q[0], y, q[1]], [q[0], y + h, q[1]], [p[0], y + h, p[1]], N, [[U[0], v0], [U[1], v0], [U[1], v1], [U[0], v1]]); } return B;
}
/** Delikli metal kuşak: önü resimli, altı ve üstü çıtalı, iki ucu konsollu */
export function kusak(B, yol, a, b, y, h = 0.8, d = 0.75) { pano(B, yol, a, b, y, h, 'kafes', d); const G = B.I.g('duz', '#b4b8b9'), t = teget(yol), L = b - a; for (const e of [0, h - 0.05]) { const p = yol.k((a + b) / 2, d - 0.03); kut(G, [p[0], y + e, p[1]], t, L, 0.06, 0.1, true); } const n = Math.max(1, Math.round(L / 3.6)); for (let i = 0; i <= n; i++) { const p = yol.k(ara(a + 0.05, b - 0.05, i / n), d / 2); kut(G, [p[0], y + 0.02, p[1]], [-t[1], t[0]], d, 0.06, 0.06, true); if (!i || i === n) kut(G, [p[0], y, p[1]], [-t[1], t[0]], d, h, 0.05, true); } return B; }
/** Yukarıdan aşağı HASTANE. u: harflerin ortası; ust: ilk harfin üstü; boy: harf boyu; renk 0 beyaz, 1 kırmızı */
export function dikey(B, yol, u, ust, boy, renk = 0, d = 0.12, ad = 'HASTANE') { const N = yol.n(u), w = boy * 0.92, p0 = yol.k(u - w / 2, d), p1 = yol.k(u + w / 2, d), ters = (p1[0] - p0[0]) * N[2] - (p1[1] - p0[1]) * N[0] < 0, [p, q] = ters ? [p1, p0] : [p0, p1], G = B.K.g(SAYDAM(), '#ffffff'); [...ad].forEach((c, i) => { const x = HARF.indexOf(c) * 64 + renk * 384, y = ust - (i + 1) * boy * 1.12, U = [(x + 3) / 1024, (x + 61) / 1024], V = [1 - 190 / 1024, 1 - 132 / 1024]; G.dort([p[0], y, p[1]], [q[0], y, q[1]], [q[0], y + boy, q[1]], [p[0], y + boy, p[1]], N, [[U[0], V[0]], [U[1], V[0]], [U[1], V[1]], [U[0], V[1]]]); }); return B; }
/** Yuvarlak pencere: koyu cam, dışa taşan halka */
export function yuvarlak(B, yol, u, y, r, o = {}) {
  const N = yol.n(u), n = o.n || 14, t = teget(yol), c = yol.k(u, 0.03), k = (i, e, d = 0) => { const a = i / n * 2 * PI, p = [c[0] + t[0] * Math.cos(a) * e + N[0] * d, c[1] + t[1] * Math.cos(a) * e + N[2] * d]; return [p[0], y + Math.sin(a) * e, p[1]]; }, yan = B.r() < (o.yan ?? 0.35), G = B.K.g(yan || o.cam ? 'duz' : 'metal', o.cam || (yan ? '#8a7a56' : '#2f4b5e')), H = B.I.g('duz', o.renk || '#b9bcba'); void N;
  for (let i = 1; i < n - 1; i++) G.uc(k(0, r), k(i, r), k(i + 1, r), N); const w = o.halka ?? 0.13; for (let i = 0; i < n; i++) { H.dort(k(i, r - 0.02, 0.12), k(i + 1, r - 0.02, 0.12), k(i + 1, r + w, 0.12), k(i, r + w, 0.12), N); const a = (i + 0.5) / n * 2 * PI; H.dort(k(i, r + w), k(i + 1, r + w), k(i + 1, r + w, 0.12), k(i, r + w, 0.12), [t[0] * Math.cos(a), Math.sin(a), t[1] * Math.cos(a)]); } { const p = [c[0] + N[0] * 0.04, c[1] + N[2] * 0.04]; kut(H, [p[0], y - r, p[1]], t, 0.06, 2 * r, 0.05); kut(H, [p[0], y - 0.03, p[1]], t, 2 * r, 0.06, 0.05); } if (yan) B.lamba(c[0] + N[0] * 0.25, y, c[1] + N[2] * 0.25, '#ffdca0', 0.42); return B;
}
/** Kat kat düşey cam şerit: [a, b] aralığı, kat kotları; pencere listesi döner */
export const camSerit = (B, a, b, katlar, h, p = [P.mavi, P.mavi, P.maviKoyu], o = {}) => katlar.map(y => ({ a, b, c: y, d: y + h, p: B.sec(p), y: B.r() < (o.yan ?? 0.3), ...o }));
/** Düz alınlı saçak. o: { mal, ayak: [u...], ayakRenk, yazi: [ad, gen], ek: atlas yazısı, lamba: sayı } */
export function sacak(B, yol, a, b, y, kal, cik, renk, o = {}) {
  serit(B, yol, a, b, y, y + kal, cik, renk, { mal: o.mal, alt: true }); const N = yol.n(a), n = o.lamba ?? Math.max(1, Math.round((b - a) / 3.4)); for (let i = 0; i < n; i++) { const p = yol.k(ara(a, b, (i + 0.5) / n), cik * 0.62); B.lamba(p[0], y - 0.12, p[1], o.isik || '#ffe9c8', 1.7); } { const p = yol.k((a + b) / 2, cik + 1.4); B.leke(p[0], p[1], Math.min(8, (b - a) * 0.75 + 1)); }
  for (const u of o.ayak || []) { const p = yol.k(u, cik - 0.35), h = B.h(...p); sil(B.K.g('duz', o.ayakRenk || renk), p[0], h - 0.3, p[1], 0.16, 0.16, y - h + 0.35, 12); B.eng(p[0] - 0.16, p[0] + 0.16, p[1] - 0.16, p[1] + 0.16, y, 0); } if (o.yazi) { const g = o.yazi[1], u = o.yazi[2] ?? (a + b) / 2 - g / 2; B.yazi(yol, u, g, y + kal / 2 - g / 16, o.yazi[0], cik + 0.04, { ince: false }); } void N; return B;
}

/** Üstten menteşeli açık kanat: camın önünde eğik duran çerçeve */
export function kanat(B, yol, u, y, w, h, renk = '#5f7f94') { const G = B.I.g('metal', renk), C = B.I.g('duz', '#b9bdbd'), N = yol.n(u), e = h * 0.34, k = (a, d, c) => { const p = yol.k(a, d); return [p[0], c, p[1]]; }, a = u - w / 2, b = u + w / 2, n = [N[0] * 0.94, 0.34, N[2] * 0.94]; G.dort(k(a, e, y), k(b, e, y), k(b, 0.06, y + h), k(a, 0.06, y + h), n); G.dort(k(a, e - 0.03, y), k(b, e - 0.03, y), k(b, 0.03, y + h), k(a, 0.03, y + h), n.map(v => -v)); for (const [p, q] of [[a, a + 0.06], [b - 0.06, b]]) C.dort(k(p, e + 0.02, y), k(q, e + 0.02, y), k(q, 0.08, y + h), k(p, 0.08, y + h), n); C.dort(k(a, e + 0.02, y), k(b, e + 0.02, y), k(b, e - 0.01, y + 0.08), k(a, e - 0.01, y + 0.08), n); return B; }

// ---------- bahçe ----------
/** Pilon: dar levha, iki yüzünde yukarıdan aşağı HASTANE */
export function pilon(B, u, v, don, h, renk, o = {}) { const y = B.h(u, v), t = [Math.cos(don), Math.sin(don)], w = o.en || 1.2; kut(B.K.g('duz', renk), [u, y - 0.3, v], t, w, h + 0.3, 0.32); kut(B.I.g('duz', o.alt || '#55595b'), [u, y - 0.1, v], t, w + 0.3, 0.4, 0.6); const n = [-t[1], t[0]], b = o.boy || Math.min(w * 0.62, (h - 1.2) / 8); for (const s of [1, -1]) dikey(B, cepheYol([u - t[0] * w / 2 + n[0] * 0.16 * s, v - t[1] * w / 2 + n[1] * 0.16 * s], [u + t[0] * w / 2 + n[0] * 0.16 * s, v + t[1] * w / 2 + n[1] * 0.16 * s], [n[0] * s, n[1] * s]), w / 2, y + h - 0.35, b, o.harf ?? 0, 0.03); B.eng(u - w / 2, u + w / 2, v - 0.2, v + 0.2, y + h, 0, -don); B.lamba(u, y + h + 0.15, v, '#fff0d4', 0.9); return B; }
/** Beton ya da ahşap saksı, içinde küçük ağaç ya da çalı */
export function saksi(B, u, v, o = {}) { const w = o.en || 1.1, y = B.h(u, v) + 0.08; B.kutu(u - w / 2, u + w / 2, v - w / 2, v + w / 2, y, y + 0.55, 'duz', o.renk || '#6d4a34', { ince: true }); B.ic(() => B.y.ince(() => B.y.agac(u, v, o.h || 1.7, o.tip || 'mazi', { y: B.h(u, v) + 0.5 }))); B.eng(u - w / 2, u + w / 2, v - w / 2, v + w / 2, y + 0.6, 0); return B; }
/** Koyu dökme duba */
export function direkcik(B, u, v, renk = '#26292b') { const y = B.h(u, v), G = B.I.g('duz', renk); sil(G, u, y, v, 0.11, 0.07, 0.72, 7); sil(G, u, y + 0.72, v, 0.1, 0.05, 0.13, 7, true); return B; }
/** Bir hat boyunca eşit aralıkla iş */
export const dizi = (a, b, adim, fn) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / adim)); for (let i = 0; i <= n; i++) fn(ara(a[0], b[0], i / n), ara(a[1], b[1], i / n), i); };
/** Duvardaki klima dış birimi */
export function klimaDis(B, yol, u, y, o = {}) { const t = teget(yol), p = yol.k(u, 0.28); kut(B.I.g('duz', o.renk || '#b9bab6'), [p[0], y, p[1]], t, 0.85, 0.62, 0.34, true); const q = yol.k(u - 0.1, 0.46), N = yol.n(u), G = B.I.g('duz', '#4b4f51'), k = i => { const a = i / 8 * 2 * PI; return [q[0] + t[0] * Math.cos(a) * 0.23, y + 0.31 + Math.sin(a) * 0.23, q[1] + t[1] * Math.cos(a) * 0.23]; }; for (let i = 1; i < 7; i++) G.uc(k(0), k(i), k(i + 1), N); return B; }
/** Çelik kafesli açık yangın merdiveni: [u0, u1, v0, v1] kutusunda gidip gelen kollar, ince dikmeler */
export function celikMerdiven(B, [u0, u1, v0, v1], y0, n, h, renk = '#c1c4c3', o = {}) {
  const G = B.I.g('metal', renk), K = B.K.g('metal', renk), uz = u1 - u0 > v1 - v0, E = uz ? [u0, u1, v0, v1] : [v0, v1, u0, u1], q = (a, b, y) => uz ? [a, y, b] : [b, y, a], m = (E[2] + E[3]) / 2, sa = Math.min(1.1, (E[1] - E[0]) * 0.25), ust = y0 + n * h + 1.1, cb = (a, b, r) => { const L = Math.hypot(...a.map((v, i) => v - b[i])), t = uz ? [1, 0] : [0, 1]; void L; void t; const d = a.map((v, i) => b[i] - v), s = r, e = uz ? [0, 0, s] : [s, 0, 0]; for (const f of [1, -1]) G.dort(a.map((v, i) => v + e[i] * f + (i === 1 ? -s : 0)), b.map((v, i) => v + e[i] * f + (i === 1 ? -s : 0)), b.map((v, i) => v + e[i] * f + (i === 1 ? s : 0)), a.map((v, i) => v + e[i] * f + (i === 1 ? s : 0)), e.map(v => v * f / s)); void d; };
  const cb2 = (a, b) => { const L = Math.hypot(b[0] - a[0], b[2] - a[2]), t = [(b[0] - a[0]) / L, (b[2] - a[2]) / L]; kut(G, [(a[0] + b[0]) / 2, a[1] - 0.03, (a[2] + b[2]) / 2], t, L, 0.06, 0.06, true); };
  for (const a of [E[0], E[1]]) for (const b of [E[2], E[3]]) { const p = q(a, b, 0), z = Math.min(y0, B.h(p[0], p[2])) - 0.3; kut(K, [p[0], z, p[2]], [1, 0], 0.13, ust - z, 0.13); }
  for (let i = 0; i <= n; i++) { const y = y0 + i * h, w = i % 2, a0 = w ? E[1] - sa : E[0], a1 = w ? E[1] : E[0] + sa; { const p = q((a0 + a1) / 2, m, y - 0.08); kut(G, p, uz ? [1, 0] : [0, 1], a1 - a0, 0.08, E[3] - E[2], true); } for (const b of [E[2], E[3]]) for (const r of [0.5, 1]) cb(q(a0, b, y + r), q(a1, b, y + r), 0.03); for (const r of [0.5, 1]) { const a = w ? E[1] : E[0]; cb2(q(a, E[2], y + r), q(a, E[3], y + r)); } if (i === n) break; const a = w ? E[1] - sa : E[0] + sa, b = w ? E[0] + sa : E[1] - sa, [b0, b1] = w ? [m + 0.03, E[3]] : [E[2], m - 0.03]; for (const [e, s] of [[0, 1], [-0.12, -1]]) G.dort(q(a, b0, y + e), q(a, b1, y + e), q(b, b1, y + h + e), q(b, b0, y + h + e), [0, s, 0]); for (const c of [b0, b1]) { cb(q(a, c, y + 1), q(b, c, y + h + 1), 0.035); cb(q(a, c, y + 0.5), q(b, c, y + h + 0.5), 0.025); cb(q(a, c, y - 0.02), q(b, c, y + h - 0.02), 0.11); } }
  if (o.kafes) { const S2 = Math.round((E[1] - E[0]) / 0.55); for (let i = 0; i <= S2; i++) { const p = q(ara(E[0], E[1], i / S2), o.kafes > 0 ? E[3] : E[2], y0); kut(G, p, [1, 0], 0.05, ust - y0, 0.05); } } B.eng(u0, u1, v0, v1, ust, 0); return B;
}
/** Cepheye koşut engel kutusu: a-b boyunca, duvardan d0-d1 uzaklıkta, ust yüksekliğine kadar */
export const engYol = (B, yol, a, b, d0, d1, ust, isik = 0) => { const p = yol.k((a + b) / 2, (d0 + d1) / 2), t = teget(yol), g = Math.abs(b - a) / 2, d = Math.abs(d1 - d0) / 2; B.eng(p[0] - g, p[0] + g, p[1] - d, p[1] + d, ust, isik, -Math.atan2(t[1], t[0])); return B; };
/** Havada duran engel: altından yürünür (çıkma, konsol) */
export const asma = (B, yol, a, b, d0, d1, y0, y1) => { const p = yol.k((a + b) / 2, (d0 + d1) / 2), t = teget(yol); B.ic(() => B.y.engel(p[0], p[1], Math.abs(b - a), Math.abs(d1 - d0), y1, -Math.atan2(t[1], t[0]), y0)); return B; };
/** Eğimli rampa: a alt uç, b üst uç (orta çizgi) */
export function rampa(B, a, b, en, y0, y1, renk = '#85837d', mal = 'duz') { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / L * en / 2, (b[0] - a[0]) / L * en / 2], G = B.K.g(mal, renk), k = (p, s, y) => [p[0] + n[0] * s, y, p[1] + n[1] * s]; G.dort(k(a, -1, y0), k(a, 1, y0), k(b, 1, y1), k(b, -1, y1), [0, 1, 0]); for (const s of [-1, 1]) G.dort(k(a, s, y0 - 0.4), k(b, s, y0 - 0.4), k(b, s, y1), k(a, s, y0), [n[0] * s, 0, n[1] * s]); return B; }
/** Duvar boyunca yay: a-b arasında en çok d kadar dışarı bombeli nokta dizisi */
export const yay = (yol, a, b, d, n = 5) => Array.from({ length: n + 1 }, (_, i) => yol.k(ara(a, b, i / n), d * Math.sin(PI * i / n)));
/** Dikey oksijen tankı: beyaz gövde, mavi kuşak, tel çitli kaide */
export function oksijen(B, u, v, r = 1.05, h = 7.6) { const y = B.h(u, v), K = B.K.g('duz', '#c4c7c6'); B.kutu(u - r - 1, u + r + 1, v - r - 1, v + r + 1, y - 0.4, y + 0.2, 'duz', '#8b8a85'); sil(K, u, y + 0.9, v, r, r, h, 16); sil(K, u, y + 0.9 + h, v, r, r * 0.35, r * 0.45, 16, true); sil(K, u, y + 0.5, v, r * 0.4, r, 0.42, 16); sil(B.I.g('duz', '#1f4f92'), u, y + h * 0.78, v, r + 0.02, r + 0.02, 0.8, 16); for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; kut(B.I.g('duz', '#b2b5b4'), [u + Math.cos(a) * r * 0.8, y + 0.15, v + Math.sin(a) * r * 0.8], [1, 0], 0.16, 1.1, 0.16); } B.kutu(u - r - 0.5, u + r + 0.5, v + r + 0.25, v + r + 0.75, y + 0.2, y + 1.7, 'metal', '#8b9294', { ince: true }); const w = r + 1, k = (a, b) => [u + a * w, y + 0.2, v + b * w]; B.korkuluk([k(-1, -1), k(1, -1), k(1, 1), k(-1, 1), k(-1, -1)], 1.8, '#8f9698', { sira: [0.05, 0.6, 1.2, 1.8], adim: 1.4 }); B.eng(u - w, u + w, v - w, v + w, y + h + 1, 0); return B; }
/** Teleskopik kumaş tente */
export function tente(B, yol, a, b, y, cik, renk) { const N = yol.n(a), k = (u, d, h) => { const p = yol.k(u, d); return [p[0], h, p[1]]; }, G = B.K.g('duz', renk); G.dort(k(a, 0.05, y), k(b, 0.05, y), k(b, cik, y - 0.7), k(a, cik, y - 0.7), [N[0] * 0.4, 0.9, N[2] * 0.4]); G.dort(k(a, 0.05, y - 0.04), k(b, 0.05, y - 0.04), k(b, cik, y - 0.74), k(a, cik, y - 0.74), [0, -1, 0]); for (const s of [1, -1]) G.dort(k(a, cik, y - 0.95), k(b, cik, y - 0.95), k(b, cik, y - 0.7), k(a, cik, y - 0.7), [N[0] * s, 0, N[2] * s]); return B; }
export { cepheYol };
/** Yapı takımı. Yazı resminde alt satırın İ noktaları üst satıra taşar; harflerin altındaki boş 6 nokta kesilir ki levhada çizgi kalmasın */
export class Is extends TemelIs {
  yazi(yol, a, gen, y, ad, d = 0.06, o = {}) {
    const [i, x0, x1] = YZ[ad], k = gen / (x1 - x0), N = yol.n(a), p = yol.k(a, d), q = yol.k(a + gen, d), ters = (q[0] - p[0]) * N[2] - (q[1] - p[1]) * N[0] < 0, [e, f] = ters ? [q, p] : [p, q], y0 = y + 6.4 * k, y1 = y + 64 * k, v0 = 1 - (i * 64 + 56) / 1024, v1 = 1 - (i * 64 + 2) / 1024;
    (o.ince === false ? this.K : this.I).g(YAZI(), '#ffffff').dort([e[0], y0, e[1]], [f[0], y0, f[1]], [f[0], y1, f[1]], [e[0], y1, e[1]], N, [[x0 / 1024, v0], [x1 / 1024, v0], [x1 / 1024, v1], [x0 / 1024, v1]]); return this;
  }
}
