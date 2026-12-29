// Beyhekim hastaneleri ile iki özel hastanenin ortak takımı: taş levha, pencere resimleri, yazılar, çift kabuklu cephe, dam, taşıt, duvar ve parmaklık.
// Tek başına yapı değildir; beyhekim*.js ve ozelhast*.js kullanır.
// ÇİFT KABUK: uzaktan görünen kaba modelde duvar düz, pencere tek resimdir ve cephenin 20 cm içindedir. Yakına gelince (ince) bunun önüne delikli dış kabuk, pencere yanağı ve söve gelir.
import { THREE, Yapici, ozelMalzeme, rastgele } from '../ortak.js';
import { xz } from '../cografya.js'; import { BICIM } from '../arac.js';
import { alan, asfalt, benek, duzYol, genis, gri, icerde, kot, leke, ortu, parke } from '../yerleske.js';
import { LEDM, YERISIK } from './selcuker-doku.js';
import { ara, capraz, CIM, daire, Kap, kay, kenar, kis, kut, PI, ser, sil, TAS as YOLTAS } from './kelebek-doku.js';
export { alan, ara, asfalt, CIM, daire, duzYol, genis, icerde, kay, kenar, kis, kot, kut, ortu, parke, PI, ser, sil, THREE, xz, YOLTAS };

// ---------- malzemeler ----------
/** Yola denk gelen döşeme uzaktan yolun altında kalıp titremesin diye yolun derinlik payını alır */
const one = m => { if (!m.polygonOffset) { m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -2; } return m; };
/** Taş levha kaplama (traverten, granit): 4,8 m; 1,2 x 0,6 m levha. Rengi köşeden gelir */
export const TASL = () => ozelMalzeme('bh-tas', 1024, 1024, (g, w, h, r) => {
  const nx = 4, ny = 8, a = w / nx, b = h / ny; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const v = 214 + r() * 30; g.fillStyle = `rgb(${v | 0},${v - 2 + r() * 3 | 0},${v - 5 + r() * 5 | 0})`; g.fillRect(i * a, j * b, a, b); g.save(); g.beginPath(); g.rect(i * a, j * b, a, b); g.clip(); for (let k = 0; k < 9; k++) { g.fillStyle = r() < 0.6 ? `rgba(84,68,48,${0.07 * r()})` : `rgba(255,252,240,${0.12 * r()})`; g.fillRect(i * a, (j + r()) * b, a, 2 + r() * 9); } g.restore(); }
  leke(g, w, h, 22, q => { for (let i = 0; i < 90; i++) { q.fillStyle = r() < 0.62 ? `rgba(58,48,36,${0.08 * r()})` : `rgba(255,255,250,${0.07 * r()})`; const s = 50 + r() * 190; q.fillRect(r() * w - s / 2, r() * h - s / 2, s, s * (0.4 + r())); } });
  leke(g, w, h, 5, q => { for (let i = 0; i < 46; i++) { q.fillStyle = `rgba(48,40,30,${0.07 * r()})`; q.fillRect(r() * w, r() * h, 3 + r() * 6, 60 + r() * 170); } });
  for (let i = 0; i < nx; i++) { g.fillStyle = 'rgba(40,34,26,.5)'; g.fillRect(i * a, 0, 2.6, h); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(i * a + 2.6, 0, 1.4, h); } for (let j = 0; j < ny; j++) { g.fillStyle = 'rgba(40,34,26,.52)'; g.fillRect(0, j * b, w, 2.6); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, j * b + 2.6, w, 1.4); } benek(g, w, h, 9000, 0.07, r);
}, { olcek: 4.8, puruz: 0.72, aydinlatma: 0.5, tohum: 41 });

/** Kompozit levha kaplama: 4,8 m; 2,4 x 1,2 m düz levha, koyu ince derz. Rengi köşeden gelir */
export const LEVHA = () => ozelMalzeme('bh-levha', 512, 512, (g, w, h, r) => {
  const nx = 2, ny = 4, a = w / nx, b = h / ny; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const v = 226 + r() * 12 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(i * a, j * b, a, b); const d = g.createLinearGradient(0, j * b, 0, (j + 1) * b); d.addColorStop(0, 'rgba(255,255,255,.1)'); d.addColorStop(1, 'rgba(40,46,50,.07)'); g.fillStyle = d; g.fillRect(i * a, j * b, a, b); }
  leke(g, w, h, 20, q => { for (let i = 0; i < 26; i++) { q.fillStyle = `rgba(60,62,60,${0.035 * r()})`; const s = 60 + r() * 140; q.fillRect(r() * w - s / 2, r() * h - s / 2, s * 0.5, s * 1.6); } }); g.fillStyle = 'rgba(46,52,56,.62)'; for (let i = 0; i < nx; i++) g.fillRect(i * a, 0, 2, h); for (let j = 0; j < ny; j++) g.fillRect(0, j * b, w, 2); g.fillStyle = 'rgba(255,255,255,.35)'; for (let j = 0; j < ny; j++) g.fillRect(0, j * b + 2, w, 1);
}, { olcek: 4.8, puruz: 0.42, metal: 0.1, aydinlatma: 0.25, tohum: 53 });

/** Kenetli sac çatı: 4 m'de 8 dikiş, dikişler eğim boyunca. Rengi köşeden gelir */
export const SAC = () => ozelMalzeme('bh-sac', 512, 512, (g, w, h, r) => {
  g.fillStyle = '#dcdcda'; g.fillRect(0, 0, w, h); const s = w / 8; for (let i = 0; i < 8; i++) { const v = 206 + r() * 30 | 0; g.fillStyle = `rgb(${v},${v},${v - 2})`; g.fillRect(i * s, 0, s, h); g.fillStyle = 'rgba(20,20,20,.42)'; g.fillRect(i * s, 0, 4, h); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(i * s + 4, 0, 3, h); }
  leke(g, w, h, 16, q => { for (let i = 0; i < 60; i++) { q.fillStyle = r() < 0.6 ? `rgba(50,42,34,${0.1 * r()})` : `rgba(255,255,255,${0.08 * r()})`; q.fillRect(r() * w, r() * h, 10 + r() * 60, 60 + r() * 240); } }); for (const y of [0, h / 2]) { g.fillStyle = 'rgba(30,30,30,.2)'; g.fillRect(0, y, w, 2); }
}, { olcek: 4, puruz: 0.5, metal: 0.15, aydinlatma: 0.3, tohum: 47 });

/** Pencere resimleri, 4 x 4. Ayrı yanan malzeme aynı dokuyu kullanır */
export const P = { ikili: 0, ikiliStor: 1, ikiliPerde: 2, ikiliKapali: 3, bant: 4, bantStor: 5, mavi: 6, maviKoyu: 7, giris: 8, lobi: 9, kahve: 10, kahvePerde: 11, panjur: 12, dortlu: 13, dar: 14, ferforje: 15 };
const PENDOKU = (g, w, h, r) => {
  const s = w / 4, goz = (k, f) => { g.save(); g.translate((k % 4) * s, (k >> 2) * s); g.beginPath(); g.rect(0, 0, s, s); g.clip(); f(); g.restore(); };
  const gecis = (a, b, c) => { const d = g.createLinearGradient(0, 0, s * 0.18, s); d.addColorStop(0, a); d.addColorStop(0.5, b); d.addColorStop(1, c); g.fillStyle = d; g.fillRect(-1, -1, s + 2, s + 2); };
  const parla = a => { g.fillStyle = `rgba(200,220,234,${a})`; g.beginPath(); g.moveTo(s * 0.12, 0); g.lineTo(s * 0.4, 0); g.lineTo(s * 0.12, s); g.lineTo(-s * 0.16, s); g.fill(); g.beginPath(); g.moveTo(s * 0.7, 0); g.lineTo(s * 0.78, 0); g.lineTo(s * 0.5, s); g.lineTo(s * 0.42, s); g.fill(); };
  const oda = (a = '#566c7c', b = '#36434d', c = '#1c2328') => { gecis(a, b, c); g.fillStyle = 'rgba(120,112,98,.3)'; g.fillRect(s * 0.08, s * 0.5, s * 0.4, s * 0.24); g.fillStyle = 'rgba(12,14,17,.45)'; g.fillRect(0, s * 0.72, s, s * 0.3); };
  const stor = (y, ton) => { g.fillStyle = `rgb(${ton},${ton - 4},${ton - 14})`; g.fillRect(0, 0, s, y * s); for (let i = 0; i * 8 < y * s; i++) { g.fillStyle = 'rgba(30,28,24,.12)'; g.fillRect(0, i * 8, s, 2); } g.fillStyle = 'rgba(20,20,22,.45)'; g.fillRect(0, y * s, s, 4); };
  const perde = (a, b, ton) => { for (let x = a * s; x < b * s; x += 10) { const v = ton - 24 + r() * 42; g.fillStyle = `rgb(${v | 0},${v - 5 | 0},${v - 16 | 0})`; g.fillRect(x, 0, 9.4, s); g.fillStyle = 'rgba(30,26,20,.24)'; g.fillRect(x + 7, 0, 3, s); } };
  const dogr = (renk, golge, nx, ny, e = 9, dis = 13) => { const ciz = (x, y, a, b) => { g.fillStyle = renk; g.fillRect(x, y, a, b); g.fillStyle = golge; g.fillRect(x, y + b - 1.6, a, 1.6); g.fillRect(x + a - 1.6, y, 1.6, b); }; ciz(0, 0, s, dis); ciz(0, s - dis, s, dis); ciz(0, 0, dis, s); ciz(s - dis, 0, dis, s); for (let i = 1; i < nx; i++) ciz(i * s / nx - e / 2, 0, e, s); for (const y of ny) ciz(0, y * s - e / 2, s, e); };
  const BY = ['#dcdcd6', 'rgba(60,62,60,.55)'], GR = ['#8f9698', 'rgba(24,28,30,.6)'], KH = ['#6d5138', 'rgba(24,14,8,.6)'];
  goz(0, () => { oda(); parla(0.13); dogr(...BY, 2, []); }); goz(1, () => { oda(); stor(0.42, 176); parla(0.1); dogr(...BY, 2, []); });
  goz(2, () => { oda('#4c606e', '#313c45', '#1a2025'); perde(0.02, 0.3, 172); perde(0.74, 0.98, 172); parla(0.11); dogr(...BY, 2, []); }); goz(3, () => { stor(1, 158); parla(0.12); dogr(...BY, 2, []); });
  goz(4, () => { oda('#5f7686', '#3c4b57', '#222b32'); parla(0.15); dogr(...GR, 2, [], 7, 6); }); goz(5, () => { oda('#54697a', '#36434e', '#1f272d'); stor(0.36, 150); parla(0.12); dogr(...GR, 2, [], 7, 6); });
  const mv = (a, b, c) => { gecis(a, b, c); for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { g.fillStyle = r() < 0.5 ? `rgba(255,255,255,${0.07 * r()})` : `rgba(0,10,20,${0.16 * r()})`; g.fillRect(i * s / 2, j * s / 2, s / 2, s / 2); } parla(0.16); };
  goz(6, () => { mv('#5f93b4', '#36657f', '#1f4256'); dogr('#aab1b3', 'rgba(16,24,30,.6)', 2, [0.5], 6, 4); }); goz(7, () => { mv('#457691', '#294e63', '#173341'); dogr('#8f989b', 'rgba(16,24,30,.6)', 2, [0.5], 6, 4); });
  goz(8, () => { gecis('#5b6a72', '#4b4a44', '#2b2926'); g.fillStyle = 'rgba(222,196,146,.3)'; g.fillRect(0, s * 0.16, s, s * 0.34); g.fillStyle = 'rgba(24,22,20,.5)'; g.fillRect(s * 0.3, s * 0.4, s * 0.06, s * 0.6); g.fillRect(s * 0.66, s * 0.36, s * 0.05, s * 0.64); parla(0.13); dogr('#a9afb0', 'rgba(24,28,30,.6)', 2, [0.26], 10, 10); g.fillStyle = '#d8dcdc'; g.fillRect(s * 0.44, s * 0.52, 5, s * 0.22); g.fillRect(s * 0.54, s * 0.52, 5, s * 0.22); });
  goz(9, () => { gecis('#6d7f88', '#5d584d', '#37322a'); g.fillStyle = 'rgba(226,190,130,.28)'; g.fillRect(0, s * 0.2, s, s * 0.4); g.fillStyle = 'rgba(30,27,24,.5)'; g.fillRect(s * 0.18, s * 0.2, s * 0.07, s * 0.8); g.fillRect(s * 0.7, s * 0.2, s * 0.07, s * 0.8); g.fillStyle = 'rgba(250,240,214,.6)'; for (let i = 0; i < 4; i++) g.fillRect(s * (0.12 + i * 0.22), s * 0.1, s * 0.1, 5); parla(0.14); dogr('#989fa1', 'rgba(24,28,30,.6)', 2, [], 6, 5); });
  goz(10, () => { oda('#52626c', '#353f46', '#1c2226'); parla(0.12); dogr(...KH, 2, [], 11, 15); }); goz(11, () => { oda('#4a5a63', '#2f393f', '#191f23'); perde(0.05, 0.95, 156); parla(0.1); dogr(...KH, 2, [], 11, 15); });
  goz(12, () => { g.fillStyle = '#25282a'; g.fillRect(0, 0, s, s); for (let i = 0; i < 18; i++) { g.fillStyle = '#767b7c'; g.fillRect(0, i * s / 18, s, s / 32); g.fillStyle = 'rgba(230,234,234,.35)'; g.fillRect(0, i * s / 18, s, 1.6); } });
  goz(13, () => { oda('#6a8496', '#435562', '#252f36'); stor(0.24, 160); parla(0.14); dogr('#c9ccca', 'rgba(50,54,54,.55)', 4, [0.3], 6, 7); }); goz(14, () => { oda('#5a6f7e', '#394650', '#1e262b'); parla(0.14); dogr(...GR, 1, [0.35, 0.68], 7, 9); });
  goz(15, () => { oda(); perde(0.02, 0.26, 164); parla(0.1); dogr(...BY, 2, []); g.strokeStyle = '#23272a'; g.lineWidth = 3.4; for (let i = 0; i <= 9; i++) { g.beginPath(); g.moveTo(i * s / 9, 0); g.lineTo(i * s / 9, s); g.stroke(); } for (const y of [0.06, 0.34, 0.64, 0.94]) { g.beginPath(); g.moveTo(0, y * s); g.lineTo(s, y * s); g.stroke(); } });
};
export const PEN = () => ozelMalzeme('bh-pen', 1024, 1024, PENDOKU, { puruz: 0.2, metal: 0.25, aydinlatma: 0.05, tohum: 83 });
const YAN = 0.3;
/** Geceleyin yanan pencere. Yüksek düzeyde ışık odanın resmine göre dağılır; hafif düzeyde eş yayılır */
export const PENY = () => { const m = ozelMalzeme('bh-yanik', 8, 8, (g, w, h) => { g.fillStyle = '#888'; g.fillRect(0, 0, w, h); }, { puruz: 0.2, metal: 0.25, aydinlatma: 0.05, camIsik: YAN, tohum: 84 }); if (!m.userData.bhYan) { m.userData.bhYan = 1; const p = PEN(); m.map = p.map; m.normalMap = p.normalMap; m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n  if (evren[3] > 0.004) { float ls = dot(diffuseColor.rgb, vec3(0.3, 0.5, 0.2)); totalEmissiveRadiance += evren[3] * (vec3(1.0, 0.76, 0.46) * (0.1 + 1.5 * ls) - vec3(1.0, 0.72, 0.38) * ${(YAN * 0.86).toFixed(3)}); }`); }; m.customProgramCacheKey = () => 'bh-yanik'; } return m; };
export const pUv = (k, [a, b, c, d] = [0, 1, 0, 1]) => { const x = (k % 4) / 4, y = 0.75 - (k >> 2) / 4, p = 0.0016, f = t => p + t * (0.25 - 2 * p); return [[x + f(a), y + f(c)], [x + f(b), y + f(c)], [x + f(b), y + f(d)], [x + f(a), y + f(d)]]; };

/** Yazılar ve demir parmaklık: tek saydam doku. Satır 64 nokta; [satır, x0, x1] */
export const YZ = { adKirmizi: [0, 0, 1024], adMavi: [1, 0, 1024], ftr: [2, 0, 1024], ruh: [3, 0, 1024], yazir: [4, 0, 512], toplum: [4, 512, 1024], acil: [5, 0, 256], aBlok: [5, 256, 512], bBlok: [5, 512, 768], cBlok: [5, 768, 1024], polik: [6, 0, 512], goz: [6, 512, 1024], hastane: [7, 0, 512], hastaneBeyaz: [7, 512, 1024], acilBeyaz: [8, 0, 256], acilServis: [8, 256, 768], giris: [8, 768, 1024], hastaneMavi: [9, 0, 512], otopark: [9, 512, 1024], adBeyaz: [10, 0, 1024] };
export const YAZI = () => { const m = ozelMalzeme('bh-yazi', 1024, 1024, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; const K = '#b3161b', M = '#1f4f8e', B = '#e9e7de';
  const yz = (k, t, renk) => { const [i, a, b] = YZ[k]; let s = 58; const ft = () => { g.font = `700 ${s}px Arial, "Liberation Sans", sans-serif`; }; ft(); while (g.measureText(t).width > b - a - 14) { s -= 1; ft(); } g.fillStyle = renk; g.fillText(t, (a + b) / 2, i * 64 + 34); };
  const ad = 'BEYHEKİM EĞİTİM VE ARAŞTIRMA HASTANESİ'; yz('adKirmizi', ad, K); yz('adMavi', ad, M); yz('adBeyaz', ad, B); yz('ftr', 'FİZİK TEDAVİ VE REHABİLİTASYON KLİNİĞİ', K); yz('ruh', 'BEYHEKİM PSİKİYATRİ KLİNİĞİ', K); yz('yazir', 'YAZIR EK BİNASI', B); yz('toplum', 'TOPLUM RUH SAĞLIĞI MERKEZİ', B); yz('acil', 'ACİL', K); yz('aBlok', 'A BLOK', K); yz('bBlok', 'B BLOK', K); yz('cBlok', 'C BLOK', K); yz('polik', 'POLİKLİNİKLER', M); yz('goz', 'GÖZ POLİKLİNİKLERİ', B); yz('hastane', 'HASTANE', K); yz('hastaneBeyaz', 'HASTANE', B); yz('acilBeyaz', 'ACİL', B); yz('acilServis', 'ACİL SERVİS', B); yz('giris', 'GİRİŞ', B); yz('hastaneMavi', 'HASTANE', M); yz('otopark', 'OTOPARK', B);
  // parmaklık: 2,4 m boy, 0,8 m yükseklik
  g.fillStyle = '#22262a'; for (let i = 0; i < 18; i++) g.fillRect(8 + i * 57, 768, 11, 256);
}, { saydam: true, puruz: 0.6, aydinlatma: 0.3, tohum: 85 }); if (!m.userData.bhYz) { m.userData.bhYz = 1; m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  if (evren[3] > 0.004 && vMapUv.y > 0.27) totalEmissiveRadiance += diffuseColor.rgb * evren[3] * 1.15;'); }; m.customProgramCacheKey = () => 'bh-yazi'; } return m; };
const PARM = [[0, 0.004], [1, 0.004], [1, 0.246], [0, 0.246]];

// ---------- taşıt gövdesi ----------
// camların burundan uzaklığı: ön camın başı ve sonu, arka camın başı ve sonu
const CAMY = [[1.14, 1.98, 3.28, 3.96], [1.04, 1.86, 3.36, 3.82], [1.02, 1.8, 4.3, 4.47], [0.84, 1.72, 6.18, 6.33]], GOVDE = new Map(), egri = (T, d) => { let i = 1; while (i < T.length - 1 && T[i][0] < d) i++; const [p, q] = [T[i - 1], T[i]]; return ara(p[1], q[1], kis((d - p[0]) / (q[0] - p[0]), 0, 1)); };
/** Yoldaki araçların kesit çizelgelerinden az üçgenli gövde (yaklaşık 160). Burun +x'e bakar. uc: [köşeler, yönler, cam mı]; w(d): yarı en; son(y): arka yüzün x'i */
function govde(tip) {
  if (GOVDE.has(tip)) return GOVDE.get(tip); const b = BICIM[tip], [a0, a1, a2, a3] = CAMY[tip], L = b.L, al = egri;
  const D = [0, 0.07, 0.5, a0, a0 + 0.44, a1, a2, a3, L - 0.1, L].sort((p, q) => p - q).filter((d, i, l) => !i || d - l[i - 1] > 0.03), S = D.map(d => { const w = al(b.en, d), wt = Math.min(w * 0.97, al(b.tavan, d)), yt = al(b.ust, d), yb = Math.min(al(b.bel, d), yt - 0.03), y0 = Math.min(0.26, yb - 0.05); return [[w * 0.95, y0], [w, Math.max(y0 + 0.02, Math.min(0.54, yb - 0.1))], [w * 0.97, yb], [wt, yt - Math.min(0.09, (yt - yb) * 0.5)], [wt * 0.72, yt]]; }), N = 10;
  const P = (i, j) => { i = kis(i, 0, D.length - 1); j = kis(j, 0, N - 1); const p = S[i][j < 5 ? j : N - 1 - j]; return [L / 2 - D[i], p[1], j < 5 ? -p[0] : p[0]]; }, yon = (i, j) => { const p = P(i, j + 1).map((v, k) => v - P(i, j - 1)[k]), q = P(i + 1, j).map((v, k) => v - P(i - 1, j)[k]), n = capraz(q, p), l = Math.hypot(...n) || 1; return n.map(v => v / l); }, uc = [], yaz = (l, cam) => uc.push([l.map(o => P(...o)), l.map(o => yon(...o)), cam]);
  for (let i = 0; i < D.length - 1; i++) { const m = (D[i] + D[i + 1]) / 2, ust = m > a0 && m < a1 || m > a2 && m < a3, yan = m > a0 + 0.44 && m < a2; for (let j = 0; j < N - 1; j++) { const q = Math.min(j, N - 2 - j), cam = q === 2 && yan || q > 2 && ust; yaz([[i, j], [i + 1, j], [i + 1, j + 1]], cam); yaz([[i, j], [i + 1, j + 1], [i, j + 1]], cam); } }
  for (const [i, s] of [[0, 1], [D.length - 1, -1]]) for (let j = 1; j < N - 1; j++) uc.push([[P(i, 0), P(i, j), P(i, j + 1)], [[s, 0, 0], [s, 0, 0], [s, 0, 0]], false]);
  // yan camların arasındaki direk
  { const i = D.findIndex(d => d >= a2 - 0.01), h = tip === 3 ? 1 : 0; for (const j of [2, 6]) for (const f of h ? [0.3, 0.55, 0.8] : [0.46]) { const t = f, k = (e, o) => { const A = P(i - 1, j + o), B = P(i, j + o), g = kis(t + e, 0, 1); return A.map((v, z) => ara(v, B[z], g) + (z === 2 ? (j < 5 ? -0.006 : 0.006) : 0)); }, y = [0, 0.2, j < 5 ? -1 : 1], w = 0.05 / (a2 - a1), K = [k(-w, 0), k(w, 0), k(w, 1), k(-w, 1)]; uc.push([[K[0], K[1], K[2]], [y, y, y], false], [[K[0], K[2], K[3]], [y, y, y], false]); } }
  const son = { b, uc, w: d => al(b.en, d), son: y => { let d = L; while (d > L - 0.6 && al(b.ust, d) < y) d -= 0.01; return L / 2 - d; } }; GOVDE.set(tip, son); return son;
}

// ---------- iş takımı ----------
/** Yerel eksen: (u, v) yatay, u yönü t açısında (oyun x'inden z'ye doğru). Bütün kotlar yapının dibine göredir */
export class Is {
  constructor(enlem, boylam, tohum, t = 0) {
    const [X, Z] = xz(enlem, boylam); Object.assign(this, { X, Z, t, c: Math.cos(t), s: Math.sin(t), taban: kot(X, Z) + 0.05, y: new Yapici(tohum), r: rastgele(tohum * 7 + 3) }); this.K = new Kap(this.y); this.I = new Kap(this.y, true); this.H = (x, z) => this.h(x, z);
  }
  dunya(u, v) { return [this.X + u * this.c - v * this.s, this.Z + u * this.s + v * this.c]; }
  /** Oyun koordinatındaki [enlem, boylam] noktasını yerele çevirir */
  yerel(e, b) { const [x, z] = xz(e, b), a = x - this.X, d = z - this.Z; return [a * this.c + d * this.s, -a * this.s + d * this.c]; }
  h(u, v) { return kot(...this.dunya(u, v)) - this.taban; }
  /** Merkezden doğuya x, güneye z metre uzaktaki nokta -> yerel [u, v] */
  yx(x, z) { return [x * this.c + z * this.s, -x * this.s + z * this.c]; }
  /** Bir kenarın bütün duvarı: dibi toprağın 0,7 m altından başlar, toprakta kalan pencere atılır. kat: döşeme kotları; o: { en, boy, alt (denizlik yüksekliği), bos, a, b (uç payları), p (resimler), ek (hazır boşluklar), ...cephe ayarı } */
  yuz(a, b, yon, ust, kat, o = {}) { const yl = cepheYol(a, b, yon), y0 = o.y0 ?? Math.min(...[0, 0.25, 0.5, 0.75, 1].map(t => this.h(...yl.k(yl.L * t, 0.5)))) - 0.7, ek = o.ek || [], al = o.alt ?? 1, l = yl.L < (o.enaz ?? 3) ? [] : this.suz(yl, kat.flatMap(k => this.dizi(o.a ?? 1.4, yl.L - (o.b ?? 1.4), o.en ?? 1.5, o.bos ?? 1.9, k + al, k + al + (o.boy ?? 1.5), o.p || [P.ikili, P.ikiliStor, P.ikiliPerde], { yan: o.yan ?? 0.38 }))).filter(q => !ek.some(e => q.b > e.a - 0.4 && q.a < e.b + 0.4 && q.d > e.c - 0.3 && q.c < e.d + 0.3)); this.cephe(yl, y0, ust, [...ek, ...l], o); return yl; }
  ic(fn) { this.y.it(0, 0, 0, -this.t, fn); return this; }
  bitir() { this.ic(() => { this.K.bas(); this.I.bas(); }); const kok = this.y.bitir(); return kok; }
  sec(l) { return l[this.r() * l.length | 0]; }
  /** Çarpışma kutusu; dibi zemindedir (projektörler yere otursun). isik 0: çevresine projektör dizilmez */
  eng(u0, u1, v0, v1, ust, isik = 1, don = 0) { const u = (u0 + u1) / 2, v = (v0 + v1) / 2, b = isik ? this.h(u, v) : ust - 0.02; this.ic(() => this.y.it(0, b, 0, 0, () => this.y.engel(u, v, Math.abs(u1 - u0), Math.abs(v1 - v0), ust - b, don))); }
  lamba(u, h, v, renk = '#ffdca6', boy = 2) { this.ic(() => this.y.lamba(u, h, v, renk, boy)); }
  /** Sıra pencere: a0-a1 arasına en genişlikte, bos aralıkla ortalanır. p: resim ya da resim listesi; yan: gece yanma payı */
  dizi(a0, a1, en, bos, c, d, p, o = {}) { const n = o.n || Math.max(1, Math.floor((a1 - a0 + bos) / (en + bos))), t = n * en + (n - 1) * bos, b = (a0 + a1) / 2 - t / 2, l = []; for (let i = 0; i < n; i++) l.push({ a: b + i * (en + bos), b: b + i * (en + bos) + en, c, d, p: Array.isArray(p) ? this.sec(p) : p, y: this.r() < (o.yan ?? 0.34), ...o }); return l; }
  /** Bant pencere: a0-a1 boyunca aralıksız, bölme adım metrede bir */
  bant(a0, a1, c, d, p, adim = 2.4, o = {}) { const n = Math.max(1, Math.round((a1 - a0) / adim)); return Array.from({ length: n }, (_, i) => ({ a: ara(a0, a1, i / n), b: ara(a0, a1, (i + 1) / n), c, d, p: Array.isArray(p) ? this.sec(p) : p, y: this.r() < (o.yan ?? 0.36), ...o })); }

  /**
   * Çift kabuklu cephe. yol: { L, k(u, d), n(u) }; L düz sayılır (eğride parça parça çağrılır). L: pencere listesi { a, b, c, d, p, y, renk, sove, derin }.
   * o: { mal, renk, derin, sove: [en, dışa], soveRenk, yanak (pencere yanağı rengi), u0, tek (yalnız kaba) }
   */
  cephe(yol, y0, y1, l = [], o = {}) {
    const { K, I } = this, mal = o.mal ?? this.T ?? TASL(), renk = o.renk || '#b3a893', M = typeof mal === 'string' ? 1 : mal.userData.olcek || 4, D = o.derin ?? 0.2, U = o.u0 || 0, N = yol.n(yol.L / 2), T = (() => { const a = yol.k(0), b = yol.k(yol.L), q = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / q, 0, (b[1] - a[1]) / q]; })(), ters = T.map(v => -v), k = (u, h, d = 0) => { const p = yol.k(u, d); return [p[0], h, p[1]]; };
    const duv = (G, a, b, c, d, e) => G.dort(k(a, c, e), k(b, c, e), k(b, d, e), k(a, d, e), N, [[(a + U) / M, c / M], [(b + U) / M, c / M], [(b + U) / M, d / M], [(a + U) / M, d / M]]);
    l = l.filter(p => p.b - p.a > 0.05 && p.d - p.c > 0.05); if (!l.length || o.tek) { duv(K.g(mal, renk), 0, yol.L, y0, y1, 0); if (!l.length) return this; }
    const dz = o.tek ? 0.03 : -D + 0.02; if (!o.tek) duv(K.g(mal, renk), 0, yol.L, y0, y1, -D);
    for (const p of l) if (p.p !== undefined) K.g(p.y ? PENY() : PEN(), p.renk || o.camRenk || '#ffffff').dort(k(p.a, p.c, dz), k(p.b, p.c, dz), k(p.b, p.d, dz), k(p.a, p.d, dz), N, pUv(p.p, p.pay)); else if (p.dolgu) duv(K.g(p.dolguMal || 'duz', p.dolgu), p.a, p.b, p.c, p.d, dz);
    if (o.tek) return this;
    // dış kabuk: yatay dilimlere bölünür, aynı boşluklu komşu dilimler birleşir
    const G = I.g(mal, renk), ys = [...new Set([y0, y1, ...l.flatMap(p => [kis(p.c, y0, y1), kis(p.d, y0, y1)])].map(v => +v.toFixed(3)))].sort((a, b) => a - b); let on = null; const dok = () => { if (on) for (const [a, b] of on.l) duv(G, a, b, on.y0, on.y1, 0); };
    for (let i = 1; i < ys.length; i++) { const m = (ys[i - 1] + ys[i]) / 2, b = l.filter(p => p.c < m && p.d > m).map(p => [Math.max(0, p.a), Math.min(yol.L, p.b)]).sort((p, q) => p[0] - q[0]), d = []; let u = 0; for (const [p, q] of b) { if (p - u > 0.004) d.push([u, p]); u = Math.max(u, q); } if (yol.L - u > 0.004) d.push([u, yol.L]); const im = d.map(q => q.map(v => v.toFixed(2)).join()).join(';'); if (on && on.im === im) on.y1 = ys[i]; else { dok(); on = { im, l: d, y0: ys[i - 1], y1: ys[i] }; } } dok();
    // yanaklar ve söveler; bitişik pencerelerin arasındaki yanak çizilmez
    const Y = I.g('duz', o.yanak || '#8f8a80'), S = o.sove || null, SG = S && I.g('duz', o.soveRenk || '#c4bba8'); const bit = (p, u) => l.some(q => q !== p && Math.abs(q.c - p.c) < 0.01 && (Math.abs(q.a - u) < 0.02 || Math.abs(q.b - u) < 0.02));
    for (const p of l) { const { a, b, c, d } = p; if (!bit(p, a)) Y.dort(k(a, c, 0), k(a, d, 0), k(a, d, -D), k(a, c, -D), T); if (!bit(p, b)) Y.dort(k(b, c, 0), k(b, d, 0), k(b, d, -D), k(b, c, -D), ters); Y.dort(k(a, c, 0), k(b, c, 0), k(b, c, -D), k(a, c, -D), [0, 1, 0]); Y.dort(k(a, d, 0), k(b, d, 0), k(b, d, -D), k(a, d, -D), [0, -1, 0]);
      if (S && p.sove !== 0) { const [w, e] = S, f = (a0, b0, c0, d0) => SG.dort(k(a0, c0, e), k(b0, c0, e), k(b0, d0, e), k(a0, d0, e), N); f(a - w, a, c - w, d + w); f(b, b + w, c - w, d + w); f(a, b, d, d + w); f(a, b, c - w, c); SG.dort(k(a - w, c - w, 0), k(a - w, d + w, 0), k(a - w, d + w, e), k(a - w, c - w, e), ters); SG.dort(k(b + w, c - w, 0), k(b + w, d + w, 0), k(b + w, d + w, e), k(b + w, c - w, e), T); SG.dort(k(a - w, d + w, 0), k(b + w, d + w, 0), k(b + w, d + w, e), k(a - w, d + w, e), [0, 1, 0]); SG.dort(k(a - w, c - w, 0), k(b + w, c - w, 0), k(b + w, c - w, e), k(a - w, c - w, e), [0, -1, 0]); } }
    return this;
  }
  /** Çokgenin kenar yolları (dışı dışarı bakar; avlu: içeri) */
  yollar(n, avlu = false) { const s = (alan(n) > 0 ? -1 : 1) * (avlu ? -1 : 1); return n.map((p, i) => duzYol(p, n[(i + 1) % n.length], s)); }
  /** Kütle: n taban; katlar [{ y0, y1, mal, renk, pen(i, L), kenar: [sıra], yok: [sıra], d: dışa taşma, ...cephe ayarı }] */
  kutle(n, katlar, avlu = false) {
    for (const f of katlar) { const m = f.d ? genis(n, avlu ? -f.d : f.d) : n, Y = this.yollar(m, avlu); Y.forEach((yl, i) => { if (yl.L < 0.05 || f.kenar && !f.kenar.includes(i) || f.yok?.includes(i)) return; this.cephe(yl, f.y0, f.y1, f.pen?.(i, yl.L, yl) || [], { u0: i * 1.7, ...f }); });
      if (f.d > 0.02 && !avlu) for (const [h, yon] of [[f.y0, -1], [f.y1, 1]]) this.levha(this.K.g(typeof f.mal === 'string' ? f.mal : 'duz', f.renk), m, h, yon, [genis(n, -0.3)]); }
    return this;
  }
  /** Yatay levha; delik: [çokgen] */
  levha(G, n, y, yon = 1, delik = [], M = 6) { const v = l => l.map(p => new THREE.Vector2(...p)), N = [...n, ...delik.flat()]; for (const t of THREE.ShapeUtils.triangulateShape(v(n), delik.map(v))) { const q = t.map(i => N[i]); G.uc(...q.map(p => [p[0], y, p[1]]), [0, yon, 0], ...q.map(p => [p[0] / M, p[1] / M])); } return this; }
  /** Parapetli düz dam. n: taban, y: parapetin üstü; delik: avlular */
  dam(n, y, o = {}) {
    const par = o.par ?? 0.9, kal = o.kal ?? 0.35, K = this.K, D = o.delik || [], cap = K.g('duz', o.renk || '#a59c8a'), G = K.g('duz', o.icRenk || '#8f8a7e'), R = K.g(o.mal || ortu(), o.dam || '#8d8a83'), ic = genis(n, -kal), dic = D.map(d => genis(d, kal));
    this.levha(cap, n, y, 1, [ic]); D.forEach((d, i) => this.levha(cap, dic[i], y, 1, [d])); this.levha(R, ic, y - par, 1, dic, 16);
    for (const [l, a] of [[ic, true], ...dic.map(d => [d, false])]) this.yollar(l, a).forEach(yl => { const N = yl.n(0), k = (u, h) => { const p = yl.k(u); return [p[0], h, p[1]]; }; G.dort(k(0, y - par), k(yl.L, y - par), k(yl.L, y), k(0, y), N); });
    if (o.engel !== false) void 0; return this;
  }
  /** Kırma çatı: dört yana eğimli, saçaklı. boy > en yönü kendi bulur */
  kirma(u0, u1, v0, v1, y, h, sac, renk, o = {}) {
    const G = this.K.g(o.mal || 'duz', renk), a = u0 - sac, b = u1 + sac, c = v0 - sac, d = v1 + sac, L = b - a, W = d - c, uz = L >= W, m = Math.min(L, W) / 2, A = [[a, y, c], [b, y, c], [b, y, d], [a, y, d]], R = uz ? [[a + m, y + h, (c + d) / 2], [b - m, y + h, (c + d) / 2]] : [[(a + b) / 2, y + h, c + m], [(a + b) / 2, y + h, d - m]], e = m / Math.hypot(m, h), f = h / Math.hypot(m, h), U = (p, q) => [p / 4, q / 4], s = Math.hypot(m, h);
    if (uz) { G.dort(A[0], A[1], R[1], R[0], [0, e, -f], [U(0, 0), U(L, 0), U(L - m, s), U(m, s)]); G.dort(A[3], A[2], R[1], R[0], [0, e, f], [U(0, 0), U(L, 0), U(L - m, s), U(m, s)]); G.uc(A[0], A[3], R[0], [-f, e, 0], U(0, 0), U(W, 0), U(W / 2, s)); G.uc(A[1], A[2], R[1], [f, e, 0], U(0, 0), U(W, 0), U(W / 2, s)); }
    else { G.dort(A[0], A[3], R[1], R[0], [-f, e, 0], [U(0, 0), U(W, 0), U(W - m, s), U(m, s)]); G.dort(A[1], A[2], R[1], R[0], [f, e, 0], [U(0, 0), U(W, 0), U(W - m, s), U(m, s)]); G.uc(A[0], A[1], R[0], [0, e, -f], U(0, 0), U(L, 0), U(L / 2, s)); G.uc(A[3], A[2], R[1], [0, e, f], U(0, 0), U(L, 0), U(L / 2, s)); }
    const S = this.K.g('duz', o.sacRenk || '#8d877b'); this.levha(S, A.map(p => [p[0], p[2]]), y, -1); const E = this.K.g('duz', o.olukRenk || '#6e6a62'); for (const yl of this.yollar(A.map(p => [p[0], p[2]]))) { const N = yl.n(0), k = (u, q) => { const p = yl.k(u); return [p[0], q, p[1]]; }; E.dort(k(0, y - 0.16), k(yl.L, y - 0.16), k(yl.L, y + 0.02), k(0, y + 0.02), N); } return this;
  }
  /** Avlulu bloğun çatısı: dış dikdörtgen [u0, u1, v0, v1], avlu [a0, a1, b0, b1]; mahya ikisinin ortasından dolaşır */
  halka([u0, u1, v0, v1], [a0, a1, b0, b1], y, h, renk, mal = SAC()) {
    const G = this.K.g(mal, renk), D = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], A = [[a0, b0], [a1, b0], [a1, b1], [a0, b1]], M = D.map((p, i) => [(p[0] + A[i][0]) / 2, (p[1] + A[i][1]) / 2]), O = [(a0 + a1) / 2, (b0 + b1) / 2];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; for (const [P, s] of [[D, 1], [A, -1]]) { const p = P[i], q = P[j], L = Math.hypot(q[0] - p[0], q[1] - p[1]), t = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], uz = z => (z[0] - p[0]) * t[0] + (z[1] - p[1]) * t[1], w = Math.abs((M[i][0] - p[0]) * -t[1] + (M[i][1] - p[1]) * t[0]); if (w < 0.05 || L < 0.05) continue; let n = [-t[1], t[0]]; if (((p[0] + q[0]) / 2 - O[0]) * n[0] + ((p[1] + q[1]) / 2 - O[1]) * n[1] < 0) n = n.map(z => -z); const e = Math.hypot(w, h); G.dort([p[0], y, p[1]], [q[0], y, q[1]], [M[j][0], y + h, M[j][1]], [M[i][0], y + h, M[i][1]], [n[0] * s * h / e, w / e, n[1] * s * h / e], [[0, 0], [L / 4, 0], [uz(M[j]) / 4, e / 4], [uz(M[i]) / 4, e / 4]]); } } return this;
  }
  /** Toprağın altında kalan pencereleri atar. pay: pencere altının topraktan en az yüksekliği */
  suz(yl, l, pay = 0.45) { return l.filter(p => { const q = [p.a, p.b].map(u => yl.k(u, 0.6)); return p.c > Math.max(...q.map(z => this.h(z[0], z[1]))) + pay; }); }
  /** Bahçe yolu: noktalardan yumuşak geçer */
  yolcuk(l, en = 1.8, o = {}) { const V = l.map(p => new THREE.Vector3(p[0], 0, p[1])), C = new THREE.CatmullRomCurve3(V, false, 'centripetal'), n = Math.max(2, Math.round(C.getLength() / (o.adim || 4))), G = this.K.g(o.mal || parke(), o.renk || '#8a7f70'), P = C.getSpacedPoints(n), ek = o.d ?? 0.17; let yol = 0, on = null; P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], L = Math.hypot(b.x - a.x, b.z - a.z), t = [(b.x - a.x) / L, (b.z - a.z) / L], k = s => { const u = p.x - t[1] * s * en / 2, v = p.z + t[0] * s * en / 2; return [u, this.h(u, v) + ek, v]; }, q = [k(-1), k(1)]; if (on) { const y2 = yol + Math.hypot(p.x - on.p.x, p.z - on.p.z); G.dort(on.q[0], q[0], q[1], on.q[1], [0, 1, 0], [[yol / 4, 0], [y2 / 4, 0], [y2 / 4, en / 4], [yol / 4, en / 4]]); yol = y2; } on = { p, q }; }); return this; }
  /** Kutu (u eksenine koşut); kat: K ya da I. mal metreyle döşenir */
  kutu(u0, u1, v0, v1, y0, y1, mal, renk, o = {}) { const G = (o.ince ? this.I : this.K).g(mal, renk); kut(G, [(u0 + u1) / 2, y0, (v0 + v1) / 2], [1, 0], u1 - u0, y1 - y0, v1 - v0, o.alt ?? false, typeof mal === 'string' ? 6 : mal.userData.olcek || 6); return this; }
  /** Yazı: yolun a noktasında başlar, gen boyunca; y alt kot */
  yazi(yol, a, gen, y, ad, d = 0.06, o = {}) { const [i, x0, x1] = YZ[ad], h = gen * 64 / (x1 - x0), N = yol.n(a), P0 = yol.k(a, d), P1 = yol.k(a + gen, d), ters = (P1[0] - P0[0]) * N[2] - (P1[1] - P0[1]) * N[0] < 0, [p, q] = ters ? [P1, P0] : [P0, P1], v0 = 1 - (i * 64 + 62) / 1024, v1 = 1 - (i * 64 + 2) / 1024; (o.ince === false ? this.K : this.I).g(YAZI(), '#ffffff').dort([p[0], y, p[1]], [q[0], y, q[1]], [q[0], y + h, q[1]], [p[0], y + h, p[1]], N, [[x0 / 1024, v0], [x1 / 1024, v0], [x1 / 1024, v1], [x0 / 1024, v1]]); return this; }

  // ---------- arazi üstü ----------
  /** Döşeme: çokgen araziye serilir. d: araziden pay */
  zemin(mal, renk, n, d = 0.1, o = {}) { ser(this.K.g(mal, renk), n, (x, z) => this.h(x, z) + d, { boy: o.boy || 8, M: typeof mal === 'string' ? ({ cim: 12, zemin: 4 }[mal] || 6) : mal.userData.olcek || 6, don: o.don, delik: o.delik }); return this; }
  bordur(l, d = 0.1, o = {}) { kenar((o.kaba ? this.K : this.I).g('duz', o.renk || '#8f8c84'), l, this.H, { en: 0.18, ust: d + 0.12, alt: 0.45, adim: 5, ...o }); return this; }
  /** Bahçe duvarı + üstünde demir parmaklık; üstü araziyi izler. l: çizgi; o: { h duvar boyu, en, renk, mal, ayak: ayak aralığı, ayakRenk, parm: parmaklık boyu (0: yok), engel } */
  duvar(l, o = {}) {
    const { K, I } = this, mal = o.mal ?? TASL(), renk = o.renk || '#a3947b', H = o.h ?? 1.2, w = (o.en ?? 0.3) / 2, PB = o.parm ?? 0.85, D = K.g(mal, renk), F = I.g('duz', '#22262a'), A = I.g('duz', o.ayakRenk || renk), Pz = I.g(YAZI(), '#ffffff'), C = K.g('duz', o.capRenk || '#8d8371'), ay = o.ayak ?? 20; let yol = 0, son = -1e9;
    const dik = (p, t) => { const h = this.h(...p); kut(A, [p[0], h - 0.4, p[1]], t, 0.44, H + 0.5 + PB, 0.44); kut(I.g('duz', o.capRenk || '#8d8371'), [p[0], h + H + 0.1 + PB, p[1]], t, 0.54, 0.1, 0.54); };
    for (let i = 1; i < l.length; i++) { const p = l[i - 1], q = l[i], L = Math.hypot(q[0] - p[0], q[1] - p[1]), t = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], n = [-t[1], t[0]], m = Math.max(1, Math.round(L / 10)), at = s => [p[0] + t[0] * L * s, p[1] + t[1] * L * s];
      for (let j = 0; j < m; j++) { const a = at(j / m), b = at((j + 1) / m), ha = this.h(...a), hb = this.h(...b), k = (z, e, h) => [z[0] + n[0] * e, h, z[1] + n[1] * e], S = L / m;
        for (const e of [1, -1]) D.dort(k(a, w * e, ha - 0.4), k(b, w * e, hb - 0.4), k(b, w * e, hb + H), k(a, w * e, ha + H), [n[0] * e, 0, n[1] * e], [[yol / 4.8, 0], [(yol + S) / 4.8, 0], [(yol + S) / 4.8, (H + 0.4) / 4.8], [yol / 4.8, (H + 0.4) / 4.8]]); C.dort(k(a, -w - 0.04, ha + H + 0.02), k(b, -w - 0.04, hb + H + 0.02), k(b, w + 0.04, hb + H + 0.02), k(a, w + 0.04, ha + H + 0.02), [0, 1, 0]);
        if (PB) { for (const v of [PB * 0.12, PB * 0.9]) for (const e of [1, -1]) F.dort(k(a, 0.02 * e, ha + H + v), k(b, 0.02 * e, hb + H + v), k(b, 0.02 * e, hb + H + v + 0.05), k(a, 0.02 * e, ha + H + v + 0.05), [n[0] * e, 0, n[1] * e]); const r = Math.max(1, Math.round(S / 2.4)); for (let e = 0; e < r; e++) { const z = f => [ara(a[0], b[0], f), ara(ha, hb, f) + H, ara(a[1], b[1], f)], x = z(e / r), y = z((e + 1) / r); Pz.dort([x[0], x[1] + 0.02, x[2]], [y[0], y[1] + 0.02, y[2]], [y[0], y[1] + PB, y[2]], [x[0], x[1] + PB, x[2]], [n[0], 0, n[1]], PARM); } }
        if (ay && yol - son >= ay - 5) { dik(a, t); son = yol; } yol += S; if (o.engel !== 0) this.ic(() => this.y.engel((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, S, 2 * w + 0.1, Math.max(ha, hb) + H + PB, -Math.atan2(t[1], t[0]))); }
      if (i === l.length - 1 && ay) dik(q, t); }
    return this;
  }
  /** Boru korkuluk: l [u, h, v] noktaları (dip) */
  korkuluk(l, boy = 0.95, renk = '#a3a8aa', o = {}) { const G = this.I.g('metal', renk), w = 0.028; for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], L = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1e-3, t = [(b[0] - a[0]) / L, (b[2] - a[2]) / L], n = [-t[1], t[0]], k = (p, e, h) => [p[0] + n[0] * e, p[1] + h, p[2] + n[1] * e]; for (const h of o.sira || [boy * 0.35, boy * 0.68, boy]) { G.dort(k(a, w, h), k(b, w, h), k(b, w, h - 0.05), k(a, w, h - 0.05), [n[0], 0, n[1]]); G.dort(k(a, -w, h), k(b, -w, h), k(b, w, h), k(a, w, h), [0, 1, 0]); G.dort(k(a, -w, h), k(b, -w, h), k(b, -w, h - 0.05), k(a, -w, h - 0.05), [-n[0], 0, -n[1]]); } const m = Math.max(1, Math.round(L / (o.adim || 1.6))); for (let j = 0; j <= m; j++) { if (j === m && i < l.length - 1) continue; const p = [0, 1, 2].map(e => ara(a[e], b[e], j / m)); kut(G, p, t, 0.05, boy, 0.05); }
      if (o.engel !== false) this.ic(() => this.y.engel((a[0] + b[0]) / 2, (a[2] + b[2]) / 2, L, 0.12, Math.max(a[1], b[1]) + boy, -Math.atan2(t[1], t[0]))); } return this; }
  /** Merdiven: (u, v) üst basamağın orta ön noktası, yon [du, dv] iniş yönü, en, üst ve alt kot */
  merdiven(u, v, yon, en, ust, alt, mal = 'duz', renk = '#9a958a') { const n = Math.max(1, Math.round((ust - alt) / 0.165)), G = this.K.g(mal, renk), t = [-yon[1], yon[0]]; for (let i = 0; i < n; i++) { const d = i * 0.32, y = ust - (ust - alt) * i / n; kut(G, [u + yon[0] * (d + 0.16), alt - 0.3, v + yon[1] * (d + 0.16)], t, en, y - alt + 0.3, 0.32); } return n * 0.32; }
  agac(u, v, h, tip = 'cinar', o = {}) { this.ic(() => this.y.agac(u, v, h, tip, { ...o, y: this.h(u, v) + (o.pay ?? -0.05) })); return this; }
  /** Lambanın yere düşen ışığı: yalnız geceleyin görünür. ek: araziden pay */
  leke(u, v, r, renk = '#6c583a', ek = 0.27) { const G = this.K.g(LEDM(), renk), n = r > 6 ? 3 : 1, k = (a, b) => { const x = u + (a / n * 2 - 1) * r, z = v + (b / n * 2 - 1) * r; return [x, this.h(x, z) + ek, z]; }, U = (a, b) => [ara(YERISIK[0][0], YERISIK[1][0], a / n), ara(YERISIK[0][1], YERISIK[2][1], b / n)]; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) G.dort(k(i, j), k(i + 1, j), k(i + 1, j + 1), k(i, j + 1), [0, 1, 0], [U(i, j), U(i + 1, j), U(i + 1, j + 1), U(i, j + 1)]); return this; }
  /** Bahçe ya da cadde feneri */
  fener(u, v, h = 5, o = {}) { const G = this.I.g('metal', o.renk || '#3a3f43'), y = this.h(u, v); sil(G, u, y, v, 0.08, 0.05, h, 6); const kol = o.kol ?? 0.7, a = o.don || 0, c = Math.cos(a), s = Math.sin(a); for (const e of o.cift ? [-1, 1] : [1]) { kut(G, [u + c * kol * e / 2, y + h - 0.05, v + s * kol * e / 2], [c, s], kol, 0.06, 0.07); kut(this.I.g('duz', '#cfcabb'), [u + c * kol * e, y + h - 0.12, v + s * kol * e], [c, s], 0.55, 0.1, 0.22, true); this.lamba(u + c * kol * e, y + h - 0.25, v + s * kol * e, o.isik || '#ffdfae', o.boy || 2.6); if (o.yer !== 0) this.leke(u + c * (kol + h * 0.2) * e, v + s * (kol + h * 0.2) * e, h * 1.5, o.yerRenk); } this.eng(u - 0.12, u + 0.12, v - 0.12, v + 0.12, y + h, 0); return this; }
  bank(u, v, don = 0) { const y = this.h(u, v) + 0.12, t = [Math.cos(don), Math.sin(don)], n = [-t[1], t[0]], A = this.I.g('duz', '#6f4a2e'), B = this.I.g('duz', '#55585a'); for (const e of [-0.7, 0.7]) kut(B, [u + t[0] * e, y, v + t[1] * e], t, 0.08, 0.42, 0.44); for (const e of [-0.15, 0, 0.15]) kut(A, [u + n[0] * e, y + 0.42, v + n[1] * e], t, 1.8, 0.05, 0.12); kut(A, [u - n[0] * 0.24, y + 0.62, v - n[1] * 0.24], t, 1.8, 0.2, 0.04); return this; }
  /** Kırmızı-beyaz esnek dikme */
  duba(u, v) { const y = this.h(u, v); sil(this.I.g('duz', '#a8241d'), u, y, v, 0.055, 0.05, 0.75, 6); sil(this.I.g('duz', '#d5d2ca'), u, y + 0.45, v, 0.058, 0.058, 0.09, 6); return this; }
  /** Nöbet kulübesi */
  kulube(u, v, renk = '#cfccc2', o = {}) { const y = this.h(u, v), w = o.en || 2.2, d = o.der || 1.8; this.kutu(u - w / 2, u + w / 2, v - d / 2, v + d / 2, y - 0.3, y + 1, 'duz', renk); for (const yl of this.yollar([[u - w / 2, v - d / 2], [u + w / 2, v - d / 2], [u + w / 2, v + d / 2], [u - w / 2, v + d / 2]])) this.cephe(yl, y + 1, y + 2.5, [{ a: 0.12, b: yl.L - 0.12, c: y + 1.02, d: y + 2.2, p: P.bant, y: true }], { mal: 'duz', renk, tek: 1 }); this.kutu(u - w / 2 - 0.3, u + w / 2 + 0.3, v - d / 2 - 0.3, v + d / 2 + 0.3, y + 2.5, y + 2.7, 'duz', o.cati || '#8c8b86', { alt: true }); this.eng(u - w / 2, u + w / 2, v - d / 2, v + d / 2, y + 2.6, 0); this.lamba(u, y + 2.2, v, '#ffe2b4', 1); return this; }

  /** Park etmiş taşıt: burnu don yönünde (u ekseninden v'ye). tip 0 sedan, 1 hatchback, 2 hafif ticari, 3 ambulans. Uzakta iki kutu, yakında kesitli gövde */
  tasit(u, v, don, tip = 0, renk = this.sec(TASITRENK), kotu = this.h(u, v) + 0.1) {
    const { b, uc, w, son } = govde(tip), O = b.L / 2, W = b.W, c = Math.cos(don), s = Math.sin(don), e = 1.6, em = kis((this.h(u + c * e, v + s * e) - this.h(u - c * e, v - s * e)) / (2 * e), -0.2, 0.2), q = ([x, y, z]) => [u + c * x - s * z, kotu + y + x * em, v + s * x + c * z], n3 = ([x, y, z]) => [c * x - s * z, y, s * x + c * z], G = this.I.g('metal', renk), C = this.I.g('metal', '#171c21'), KG = this.K.g('metal', renk), U0 = [[0, 0], [0, 0], [0, 0]];
    const kb = (x0, x1, y0, y1, g) => { const k = (i, j, y) => q([i ? x1 : x0, y, j * g]); for (const j of [-1, 1]) KG.dort(k(0, j, y0), k(1, j, y0), k(1, j, y1), k(0, j, y1), n3([0, 0, j])); for (const i of [0, 1]) KG.dort(k(i, -1, y0), k(i, 1, y0), k(i, 1, y1), k(i, -1, y1), n3([i ? 1 : -1, 0, 0])); KG.dort(k(0, -1, y1), k(1, -1, y1), k(1, 1, y1), k(0, 1, y1), [0, 1, 0]); }, [a0, a1, a2] = CAMY[tip], bel = [0.72, 0.8, 0.9, 1.05][tip]; kb(-O + 0.14, O - 0.3, 0.32, bel, W - 0.1); kb(O - a2 - 0.05, O - a1, bel - 0.06, b.H - 0.1, b.tavan[3][1] - 0.08); void a0;
    for (const [K, N, cam] of uc) (cam ? C : G).ucN(K.map(q), N.map(n3), U0);
    const Tk = this.I.g('duz', '#141517'), J = this.I.g('metal', '#565b5e'), r = b.r; for (const d of [b.on, b.arka]) for (const j of [-1, 1]) { const x = O - d, z = (W + 0.012) * j, p = t => q([x + Math.cos(t) * r, r + Math.sin(t) * r, z]), g = r * 0.42; for (let i = 0; i < 9; i++) Tk.uc(q([x, r, z]), p(i * PI / 4.5), p((i + 1) * PI / 4.5), n3([0, 0, j])); const m = i => q([x + Math.cos(i * PI / 3) * g * 1.25, r + Math.sin(i * PI / 3) * g * 1.25, z + 0.01 * j]); J.dort(m(0), m(1), m(2), m(3), n3([0, 0, j])); J.dort(m(3), m(4), m(5), m(6), n3([0, 0, j])); }
    const F = this.I.g('duz', '#cdd0cc'), R = this.I.g('duz', '#7c1614'), yf = [0.57, 0.6, 0.68, 0.8][tip], yr = [0.74, 0.76, 0.84, 0.95][tip], h1 = tip > 1 ? 0.34 : 0.14; const on = y => { let t = 0; while (t < 0.6 && egri(b.ust, t) < y) t += 0.01; return O - t; }; for (const j of [-1, 1]) { const z = [0.4, 0.64].map(v => v * j); F.dort(q([on(yf) + 0.015, yf, z[0]]), q([on(yf) + 0.015, yf, z[1]]), q([on(yf + 0.11) + 0.015, yf + 0.11, z[1]]), q([on(yf + 0.11) + 0.015, yf + 0.11, z[0]]), n3([1, 0.2, 0])); F.dort(q([O - 0.08, yf, (w(0.08) + 0.016) * j]), q([O - 0.3, yf + 0.03, (w(0.3) + 0.012) * j]), q([O - 0.3, yf + 0.12, (w(0.3) + 0.012) * j]), q([O - 0.08, yf + 0.11, (w(0.08) + 0.016) * j]), n3([0.3, 0, j])); const z2 = [0.46, w(b.L) - 0.01].map(v => v * j); R.dort(q([son(yr) - 0.015, yr, z2[0]]), q([son(yr) - 0.015, yr, z2[1]]), q([son(yr + h1) - 0.015, yr + h1, z2[1]]), q([son(yr + h1) - 0.015, yr + h1, z2[0]]), n3([-1, 0.1, 0])); R.dort(q([-O + 0.1, yr, (w(b.L - 0.1) + 0.014) * j]), q([-O + 0.28, yr, (w(b.L - 0.28) + 0.012) * j]), q([-O + 0.28, yr + h1, (w(b.L - 0.28) + 0.012) * j]), q([-O + 0.1, yr + h1, (w(b.L - 0.1) + 0.014) * j]), n3([-0.3, 0, j])); }
    F.dort(q([O + 0.006, 0.34, -0.26]), q([O + 0.006, 0.34, 0.26]), q([O + 0.006, 0.44, 0.26]), q([O + 0.006, 0.44, -0.26]), n3([1, 0, 0])); F.dort(q([-O - 0.006, 0.42, -0.26]), q([-O - 0.006, 0.42, 0.26]), q([-O - 0.006, 0.52, 0.26]), q([-O - 0.006, 0.52, -0.26]), n3([-1, 0, 0]));
    if (tip === 3) { const T = this.I.g('duz', '#b0201c'), Mv = this.I.g('duz', '#1f4fa0'); for (const j of [-1, 1]) { const z = (W + 0.02) * j; T.dort(q([-O + 0.3, 0.86, z]), q([O - 0.6, 0.86, z]), q([O - 0.6, 1.04, z]), q([-O + 0.3, 1.04, z]), n3([0, 0, j])); } kut(Mv, q([O - 2, b.H - 0.02, 0]), [c, s], 0.32, 0.16, 1.2); this.lamba(...q([O - 2, b.H + 0.1, 0]), '#5a86ff', 0.8); }
    this.ic(() => this.y.engel(u, v, b.L, W * 2, kotu + b.H, -don)); return this;
  }
  /** Park sırası: a'dan b'ye; boy derinlik (işaretli: + v tarafı gidişin solu), dolu payı; çizgiler ve taşıtlar */
  park(a, b, boy, o = {}) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-t[1], t[0]], en = o.en || 2.55, m = Math.floor(L / en), d = (o.d ?? 0.1) + 0.02, G = this.I.g('duz', o.cizgi || '#c9c6bc'), eg = o.egik || 0, k = (x, w) => { const p = [a[0] + t[0] * (x * en + w) + 0, a[1] + t[1] * (x * en + w)], q = [p[0] + n[0] * boy + t[0] * eg, p[1] + n[1] * boy + t[1] * eg]; return [p, q].map(r => [r[0], this.h(...r) + d, r[1]]); };
    for (let i = 0; i <= m; i++) { const [p, q] = k(i, -0.05), [r, s] = k(i, 0.05); G.dort(p, r, s, q, [0, 1, 0]); if (i < m && this.r() < (o.dolu ?? 0.5)) { const c = [a[0] + t[0] * (i + 0.5) * en + n[0] * boy / 2 + t[0] * eg / 2, a[1] + t[1] * (i + 0.5) * en + n[1] * boy / 2 + t[1] * eg / 2], yon = Math.atan2(n[1] * boy + t[1] * eg, n[0] * boy + t[0] * eg) + (this.r() < 0.72 ? 0 : PI) + (this.r() - 0.5) * 0.05, f = (this.r() - 0.5) * 0.35, z = this.r(); this.tasit(c[0] + n[0] * f, c[1] + n[1] * f, yon, z < 0.45 ? 0 : z < 0.82 ? 1 : 2, undefined, this.h(...c) + (o.d ?? 0.1)); } } return this; }
  /** Dam üstü klima ya da havalandırma kutuları */
  /**
   * Eğri cephe: l noktalarından geçen duvar, kuşak kuşak yükselir. s: dışarının yönü (+1: gidişin solu, -1: sağı). sira: [{ y0, y1, d (dışa taşma), mal, renk, cam: [resimler] ya da resim, yan (yanma oranı), dik: yakında görünen dikme çubuklarının rengi }]
   * Kuşaklar arasındaki çıkıntının altı ve üstü kapatılır. o: { alt, ust: en alttaki/üstteki ağzı kapat, kal: kapağın derinliği }
   */
  perde(l, s, sira, o = {}) {
    const K = this.K, kap = Math.hypot(l[0][0] - l.at(-1)[0], l[0][1] - l.at(-1)[1]) < 0.01, n = l.length, Y = l.map((p, i) => { const a = i ? l[i - 1] : kap ? l[n - 2] : null, b = i < n - 1 ? l[i + 1] : kap ? l[1] : null, q = []; for (const [c, d] of [[a, p], [p, b]]) if (c && d) { const L = Math.hypot(d[0] - c[0], d[1] - c[1]); q.push([s * (d[1] - c[1]) / L, -s * (d[0] - c[0]) / L]); } const m = q.length > 1 ? [q[0][0] + q[1][0], q[0][1] + q[1][1]] : q[0], L = Math.hypot(...m) || 1, e = [m[0] / L, m[1] / L], c = q.length > 1 ? Math.max(0.5, e[0] * q[0][0] + e[1] * q[0][1]) : 1; return { e, c }; }), nok = (i, d, y) => [l[i][0] + Y[i].e[0] * d / Y[i].c, y, l[i][1] + Y[i].e[1] * d / Y[i].c], N = i => [Y[i].e[0], 0, Y[i].e[1]];
    const I = this.I, serit = (y, d0, d1, yon, renk) => { const G = I.g('duz', renk); for (let i = 1; i < n; i++) G.dort(nok(i - 1, d0, y), nok(i, d0, y), nok(i, d1, y), nok(i - 1, d1, y), [0, yon, 0]); };
    const kus = (Kp, mal, renk, y0, y1, d, cam) => { const M = typeof mal === 'string' ? 6 : mal?.userData.olcek || 4; let u = 0; for (let i = 1; i < n; i++) { const L = Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]), kose = [nok(i - 1, d, y0), nok(i, d, y0), nok(i, d, y1), nok(i - 1, d, y1)], nr = [N(i - 1), N(i), N(i), N(i - 1)]; if (cam) Kp.g(this.r() < (cam.yan ?? 0.34) ? PENY() : PEN(), renk || '#ffffff').dortN(kose, nr, pUv(Array.isArray(cam.cam) ? this.sec(cam.cam) : cam.cam)); else Kp.g(mal, renk).dortN(kose, nr, [[u / M, y0 / M], [(u + L) / M, y0 / M], [(u + L) / M, y1 / M], [u / M, y1 / M]]); u += L; } };
    // uzaktan: tek düz duvar ve camlar; yakında: kuşaklar kendi derinliğinde. Ana duvardan ayrı renkteki kuşaklar uzakta da çizilir
    const mal = q => q.mal || this.T || TASL(), ana = q => { const m = mal(q); return (typeof m === 'string' ? m : m.name) + q.renk; }, say = {}; for (const q of sira) if (q.cam === undefined) say[ana(q)] = (say[ana(q)] || 0) + 1; const en = Object.entries(say).sort((p, q) => q[1] - p[1])[0]?.[0], ic = Math.min(0, ...sira.filter(q => q.cam !== undefined).map(q => q.d || 0)) - 0.07, cift = say[en] > 1; let on = null; const dok = () => { if (on) kus(K, mal(on.q), on.q.renk, on.y0, on.y1, ic); on = null; };
    sira.forEach((q, j) => { const d = q.d || 0, bas = q.cam === undefined && ana(q) === en, z = sira[j + 1], renk = q.cam !== undefined ? z?.renk && z.cam === undefined ? z.renk : '#8d9294' : q.renk;
      if (q.cam !== undefined) { kus(K, null, q.renk, q.y0, q.y1, d, q); if (q.dik) for (let i = 1; i < n - 1; i++) { const p = nok(i, d + 0.03, q.y0), e = Y[i].e; kut(I.g('metal', q.dik), p, [-e[1], e[0]], 0.08, q.y1 - q.y0, 0.12); } if (cift && on) on.y1 = q.y1; } else if (cift && bas) { if (on) on.y1 = q.y1; else on = { q, y0: q.y0, y1: q.y1 }; kus(I, mal(q), q.renk, q.y0, q.y1, d); } else { dok(); kus(K, mal(q), q.renk, q.y0, q.y1, d); }
      if (z && Math.abs((z.d || 0) - d) > 0.01) serit(q.y1, d, z.d || 0, d > (z.d || 0) ? 1 : -1, renk); if (!z && o.ust) serit(q.y1, d, d - (o.kal || 0.5), 1, q.renk || '#8d9294'); if (!j && o.alt) serit(q.y0, d, d - (o.kal || 0.5), -1, q.renk || '#8d9294'); }); dok(); return this;
  }
  /** Eğri çizgi boyunca çubuk (küpeşte, halka makas) */
  cubuk(l, y, en, boy, mal, renk, ince = true) { const G = (ince ? this.I : this.K).g(mal, renk); for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L > 0.01) kut(G, [(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2], [(b[0] - a[0]) / L, (b[1] - a[1]) / L], L + en * 0.4, boy, en, true); } return this; }
  /** Açık beton yangın merdiveni [u0, u1, v0, v1]: n yarım kat, h yarım katın yüksekliği. Kollar uz ekseninde gider gelir; acik: korkuluk duvarının olduğu yan (+1/-1) */
  yangin([u0, u1, v0, v1], y0, n, h, renk, uz = 'u', acik = 1) {
    const U = uz === 'u', E = U ? [u0, u1, v0, v1] : [v0, v1, u0, u1], q = (a, b, y) => U ? [a, y, b] : [b, y, a], kt = (a0, a1, b0, b1, y, z, r, o) => U ? this.kutu(a0, a1, b0, b1, y, z, 'duz', r, o) : this.kutu(b0, b1, a0, a1, y, z, 'duz', r, o), G = this.I.g('duz', renk), sa = Math.min(1.5, (E[1] - E[0]) * 0.3), m = (E[2] + E[3]) / 2, dis = acik > 0 ? E[3] : E[2];
    for (const a of [E[0] + 0.2, E[1] - 0.2]) { const p = q(a, dis - acik * 0.2, 0), t = this.h(p[0], p[2]) - 0.5; kut(this.K.g('duz', renk), [p[0], t, p[2]], [1, 0], 0.4, y0 + n * h + 2.6 - t, 0.4); }
    for (let i = 0; i <= n; i++) { const y = y0 + i * h, w = i % 2; if (i) kt(w ? E[1] - sa : E[0], w ? E[1] : E[0] + sa, E[2], E[3], y - 0.18, y, renk, { alt: true }); if (i === n) break; const a = w ? E[1] - sa : E[0] + sa, b = w ? E[0] + sa : E[1] - sa, [b0, b1] = w === (acik > 0 ? 1 : 0) ? [m + 0.04, E[3]] : [E[2], m - 0.04], eg = (b - a) / Math.hypot(b - a, h); for (const [e, s] of [[0, 1], [-0.2, -1]]) G.dort(q(a, b0, y + e), q(a, b1, y + e), q(b, b1, y + h + e), q(b, b0, y + h + e), U ? [0, s, 0] : [0, s, 0]); void eg; }
    for (let i = 0; i <= n; i++) { const y = y0 + i * h; if (i % 2 === 0) kt(E[0], E[1], dis - 0.07, dis + 0.07, y, y + 1.05, renk, { alt: true }); } kt(E[0] - 0.1, E[1] + 0.1, E[2], E[3] + 0.1, y0 + n * h + 2.6, y0 + n * h + 2.8, renk, { alt: true }); this.eng(u0, u1, v0, v1, y0 + n * h + 2.8, 0); return this;
  }
  klima(u, v, y, n = 1, o = {}) { for (let i = 0; i < n; i++) { const a = u + (o.du ?? 2.2) * i, b = v + (o.dv ?? 0) * i, w = o.w || 1.5, d = o.der || 1.1, h = o.h || 1.2; this.kutu(a - w / 2, a + w / 2, b - d / 2, b + d / 2, y + 0.15, y + h, 'metal', o.renk || '#6f7577', { ince: o.ince ?? true }); sil(this.I.g('duz', '#33373a'), a, y + h, b, d * 0.36, d * 0.36, 0.06, 8, true); } return this; }
  /** Bayrak direği */
  bayrak(u, v, h = 11, o = {}) { this.ic(() => this.y.ince(() => this.y.bayrak(u, v, h, { y: this.h(u, v), don: (o.don || 0) + this.t, ...o }))); return this; }
}
export const TASITRENK = ['#c3c5c4', '#c9cac8', '#bfc2c2', '#23262a', '#2c3034', '#6f7679', '#868c8f', '#6d191b', '#25344f', '#4d5558', '#a9a69c', '#c6c8c7'];
/** İki nokta arası cephe yolu; dışı [du, dv] yönüne bakar */
export const cepheYol = (a, b, yon) => { const q = duzYol(a, b, 1), n = q.n(0); return n[0] * yon[0] + n[2] * yon[1] > 0 ? q : duzYol(a, b, -1); };
/** Bir noktada dönmüş küçük yapı için yerel eksen: [a, b] -> [u, v] */
export const donuk = (u, v, t) => { const c = Math.cos(t), s = Math.sin(t); return (a, b) => [u + a * c - b * s, v + a * s + b * c]; };
