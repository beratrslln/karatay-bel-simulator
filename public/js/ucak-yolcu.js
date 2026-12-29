// Yolcu uçağı: iki motorlu dar gövde. Ölçüler bu sınıfın ortalamasıdır (boy 37,6 m, açıklık 35,8 m, yükseklik 11,8 m, gövde 3,95 x 4,14 m).
// Boya kurgudur: turkuaz kuyruk, Selçuklu yıldızı, "KONYA". Gerçek havayolu, üretici adı ve işareti yoktur.
import { THREE, Orgu, egri, PI, sikis, kar, yerci, nokta, tYuk, tEn, Ada, kanat, dikeyKanat, damla, bicak, teker, govdeMalzeme, isikKur, Iskelet, durumKur, ekranBoyu } from './ucak-parca.js';
import { rastgele, tuval } from './ortak.js';

const S0 = 17, H0 = 3.3, V3 = yerci(S0, H0), N = 24, BOY = 37.57;
// ================= GÖVDE =================
const G = {
  T: egri([[0, 3.25], [0.02, 3.37], [0.07, 3.475], [0.17, 3.59], [0.36, 3.725], [0.7, 3.88], [1.2, 4.07], [1.7, 4.29], [2.2, 4.66], [2.7, 5.03], [3.2, 5.31], [3.8, 5.53], [4.6, 5.72], [5.6, 5.84], [6.8, 5.89], [26, 5.89], [29, 5.87], [32, 5.79], [34.5, 5.66], [36.3, 5.52], [37.3, 5.42], [BOY, 5.38]]),
  B: egri([[0, 3.25], [0.02, 3.115], [0.07, 2.99], [0.17, 2.85], [0.36, 2.69], [0.7, 2.505], [1.2, 2.315], [2, 2.11], [3, 1.93], [4.2, 1.81], [5.6, 1.755], [7, 1.75], [22.5, 1.75], [24.5, 1.88], [26.5, 2.22], [28.5, 2.74], [31, 3.48], [33.5, 4.2], [35.5, 4.72], [37, 5.03], [BOY, 5.12]]),
  w: egri([[0, 0], [0.02, 0.14], [0.07, 0.265], [0.17, 0.415], [0.36, 0.605], [0.7, 0.855], [1.2, 1.105], [2, 1.4], [3, 1.66], [4.2, 1.85], [5.6, 1.95], [7, 1.975], [24, 1.975], [26.5, 1.9], [28.5, 1.73], [31, 1.39], [33.5, 0.97], [35.5, 0.62], [37, 0.34], [BOY, 0.18]]),
  M: egri([[0, 3.25], [0.35, 3.25], [1.2, 3.31], [2.2, 3.47], [3.5, 3.68], [5.6, 3.81], [7, 3.82], [24, 3.82], [28, 4.12], [31, 4.52], [34, 4.95], [BOY, 5.25]]),
  nu: egri([[0, 2], [1.4, 2.05], [2.4, 2.25], [4, 2.05], [6, 2], [BOY, 2]])
};
const kesit = s => ({ w: G.w(s), T: G.T(s), M: G.M(s), B: G.B(s), nu: G.nu(s), nl: 2 });
/** Gövdenin üst orta çizgisinin verilen yüksekliğe çıktığı yer (ön camın dibi) */
const ustS = h => { let a = 0, b = 6.8; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; G.T(m) < h ? a = m : b = m; } return a; };
const KARIN = { w: egri([[10.4, 0.9], [11, 1.55], [11.9, 1.96], [13, 2.1], [18.2, 2.12], [19.8, 1.95], [20.9, 1.5], [21.8, 0.8]]), B: egri([[10.4, 1.95], [11, 1.72], [11.9, 1.55], [13, 1.47], [18.2, 1.46], [19.8, 1.58], [20.9, 1.78], [21.8, 1.98]]), M: 2.62 };

// ================= KANAT =================
const HUCUM = u => 12.1 + (Math.min(u, 16.5) - 1.975) * 0.5206 + Math.max(0, u - 16.5) * 0.8;
const kiris = egri([[1.2, 7.35], [1.975, 6.9], [4.2, 5.58], [6.4, 4.2], [9, 3.54], [12, 2.79], [14.5, 2.15], [16.5, 1.65], [17.2, 1.46], [18.2, 1.1], [19.1, 0.78], [19.45, 0.5]]);
const mentese = u => u < 6.4 ? 1 - 1.3 / kiris(u) : kar(0.69, 0.75, (u - 6.4) / 9.6);
// kanat ucu yukarı kıvrılır: açıklık boyunca yön açısı toplanır
const UC = (() => { const T = [], A = u => 0.089 + 1.3 * Math.pow(sikis((u - 16.35) / 1.35), 1.6) * (u > 16.35 ? 1 : 0); let x = 1.2, h = 2.62 - 0.775 * 0.089; for (let u = 1.2; u < 19.51; u += 0.05) { T.push([u, x, h, A(u)]); const a = Math.min(1.36, A(u + 0.025)); x += Math.cos(a) * 0.05; h += Math.sin(a) * 0.05; } return u => { const i = sikis((u - 1.2) / 0.05, 0, T.length - 1.001), k = Math.floor(i), t = i - k, a = T[k], b = T[k + 1]; return [kar(a[1], b[1], t), kar(a[2], b[2], t), Math.min(1.36, kar(a[3], b[3], t))]; }; })();
const KANAT = { yer: u => { const p = UC(u); return [p[0], p[1], HUCUM(u)]; }, kiris, kalin: u => kiris(u) * kar(0.15, 0.105, sikis((u - 1.9) / 12)), yon: u => { const a = UC(u)[2]; return [-Math.sin(a), Math.cos(a)]; }, kambur: 0.012 };
const kanatYuk = u => UC(u)[1];
const KUYRUK = { yer: u => [u, 4.98 + (u - 0.7) * 0.105, 31 + (u - 0.7) * 0.625], kiris: u => kar(3.6, 1.32, (u - 0.7) / 5.52), kalin: u => kar(0.36, 0.115, (u - 0.7) / 5.52) };
const finOn = egri([[5.4, 27.1], [5.75, 28.1], [6, 28.75], [6.35, 29.5], [6.8, 30.15], [7.3, 30.6], [11.45, 33.68], [11.75, 34.05]]), finArka = h => 35.15 + (h - 5.6) * 0.13;
const FIN = dikeyKanat(finOn, h => finArka(h) - finOn(h), h => h < 7.3 ? kar(0.2, 0.44, sikis((h - 5.5) / 1.8)) : h < 11.45 ? kar(0.44, 0.19, (h - 7.3) / 4.15) : kar(0.19, 0.06, (h - 11.45) / 0.3));
const MOT = { x: 5.75, h: 1.85, s: 10.85 };

// ================= BOYA =================
const D = 2048;
// ad: [renk, pürüz, metal]
const RENK = {
  beyaz: ['#e6e8e9', 0.3, 0], gri: ['#a4abb2', 0.38, 0], turkuaz: ['#0f8791', 0.28, 0], petrol: ['#0a4a58', 0.27, 0], lacivert: ['#0a2038', 0.27, 0], altin: ['#c2933a', 0.35, 0.35],
  krom: ['#d3d6d9', 0.22, 1], metal: ['#aeb2b6', 0.36, 0.9], celik: ['#83878b', 0.42, 0.85], titan: ['#5f656c', 0.34, 0.85], yanik: ['#5c5048', 0.5, 0.75], koyuMetal: ['#33363a', 0.5, 0.6],
  siyah: ['#101113', 0.6, 0], lastik: ['#18181a', 0.88, 0], jant: ['#c3c7ca', 0.35, 0.6], karanlik: ['#050506', 0.95, 0], icgri: ['#6d747a', 0.6, 0], astar: ['#7a8458', 0.7, 0], cam: ['#0b1016', 0.05, 0], kirmizi: ['#a8121c', 0.3, 0], yesil: ['#0f7a3c', 0.3, 0], isikCam: ['#dfe6ea', 0.08, 0.3], bacak: ['#d5d8da', 0.35, 0.1], ince: ['#8d959c', 0.45, 0.1]
}, AD = Object.keys(RENK), KY = [820, 1772];
const renkUv = ad => { const i = AD.indexOf(ad); if (i < 0) throw new Error('renk yok: ' + ad); return [(KY[0] + (i % 8) * 44 + 20) / D, 1 - (KY[1] + (i / 8 | 0) * 44 + 20) / D]; };
const ada = (...a) => new Ada(D, ...a), BAS = { s0: 7.4, s1: 12.9, t0: 4 / N, t1: 8 / N }, TES = { s0: 25.2, s1: 28, t0: 7 / N, t1: 9 / N };
const ADA = {
  on: ada(4, 4, 2040, 556, 0, 19), arka: ada(4, 568, 2040, 556, 19, 37.6), fin: ada(4, 1136, 620, 470, 27, 36.2, 11.9, 5.3),
  kanatUst: ada(632, 1136, 910, 226, 1.2, 19.5), kanatAlt: ada(632, 1370, 910, 226, 1.2, 19.5), motor: ada(1550, 1136, 494, 330, 0, 3.25), kuyruk: ada(1550, 1474, 494, 130, 0.5, 6.3),
  baslik: [ada(4, 1614, 760, 148, BAS.s0, BAS.s1, BAS.t0, BAS.t1), ada(772, 1614, 760, 148, BAS.s0, BAS.s1, BAS.t0, BAS.t1, true)], tescil: [ada(1540, 1614, 300, 54, TES.s0, TES.s1, TES.t0, TES.t1), ada(1540, 1674, 300, 54, TES.s0, TES.s1, TES.t0, TES.t1, true)],
  karin: ada(4, 1772, 700, 150, 10.4, 21.8, 0.25, 1), gobek: ada(712, 1772, 100, 100, -1, 1, -1, 1)
};
const PENCERE = Array.from({ length: 43 }, (_, i) => 6.55 + i * 0.533), PH = 4.27;
/** Aynı çizim iki kez koşar: renk dokusu, sonra yüzey dokusu (R gece ışığı, G pürüz, B metal). is verilmeyen iş yüzeyi değiştirmez */
function boya(g, yuz) {
  const r = rastgele(77), P = ([p, m = 0, i = 0]) => `rgb(${Math.round(i * 255)},${Math.round(p * 255)},${Math.round(m * 255)})`;
  const doldur = (renk, is) => { if (yuz && !is) return false; g.fillStyle = yuz ? P(is) : renk; g.fill(); return true; }, cizgi = (renk, kal, is) => { if (yuz && !is) return; g.strokeStyle = yuz ? P(is) : renk; g.lineWidth = kal; g.stroke(); };
  const kare = (x, y, w, h, renk, is) => { if (yuz && !is) return; g.fillStyle = yuz ? P(is) : renk; g.fillRect(x, y, w, h); }, yol = l => { g.beginPath(); l.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); };
  const sik = (l, n = 8) => { const o = []; for (let i = 0; i < l.length - 1; i++) for (let k = 0; k < n; k++) o.push([kar(l[i][0], l[i + 1][0], k / n), kar(l[i][1], l[i + 1][1], k / n)]); o.push(l[l.length - 1]); return o; };
  const yumusak = (l, n = 30) => { const a = egri(l.map((p, i) => [i, p[0]])), b = egri(l.map((p, i) => [i, p[1]])); return Array.from({ length: n + 1 }, (_, i) => [a(i / n * (l.length - 1)), b(i / n * (l.length - 1))]); };
  const kose = (x, y, w, h, q) => { g.beginPath(); g.roundRect(x, y, w, h, q); };
  /** Sekiz köşeli Selçuklu yıldızı: iki kare */
  const yildiz = (x, y, R, a = 0) => { g.beginPath(); for (let i = 0; i < 16; i++) { const t = a + i * PI / 8, q = i % 2 ? R * 0.765 : R; g.lineTo(x + Math.cos(t) * q, y + Math.sin(t) * q); } g.closePath(); };
  kare(0, 0, D, D, RENK.beyaz[0], [0.3, 0, 0]); g.lineJoin = 'round'; AD.forEach((ad, i) => { const q = RENK[ad]; kare(KY[0] + (i % 8) * 44, KY[1] + (i / 8 | 0) * 44, 42, 42, q[0], [q[1], q[2], 0]); });

  // ----- gövde yanı: ön ve arka yarı -----
  for (const a of [ADA.on, ADA.arka]) a.kirp(g, () => {
    const s0 = a.sa - 0.05, s1 = a.sb + 0.05, sh = (s, h) => a.px(s, tYuk(kesit(sikis(s, 0, BOY)), h, N)), st = (s, t) => a.px(s, t), var_ = (x, y) => y > s0 && x < s1;
    const alan = (l, renk, is, n = 8) => { yol(sik(l, n).map(p => sh(...p))); g.closePath(); doldur(renk, is); }, hat = (l, renk, kal, is, n = 8) => { yol(sik(l, n).map(p => sh(...p))); cizgi(renk, kal, is); };
    kare(a.x - 3, a.y - 3, a.g + 6, a.y2 + 6, RENK.beyaz[0], [0.3, 0, 0]);
    // gri karın
    { const l = [], sin = egri([[1.16, G.B(1.16)], [1.7, 2.38], [2.7, 2.52], [4, 2.6], [5.5, 2.62]]); for (let s = Math.max(1.16, s0); s <= Math.min(BOY, s1) + 0.01; s += 0.12) l.push(st(s, tYuk(kesit(sikis(s, 0, BOY)), sin(s), N))); yol([...l, st(s1, 1.05), st(Math.max(1.16, s0), 1.05)]); doldur(RENK.gri[0], [0.4, 0, 0]); }
    // kuyruğa kıvrılan turkuaz: altın ve açık turkuaz çizgiyle
    { const k = d => yumusak([[20.6 + d, 1.7], [22.8 + d, 1.95], [24.9 + d, 2.5], [26.8 + d, 3.3], [28.2 + d, 4.2], [29.1 + d, 5.05], [29.7 + d, 5.95]], 44), dol = (d, renk) => { if (!var_(20 + d, 99)) return; yol([...k(d).map(p => sh(p[0], Math.max(p[1], G.B(sikis(p[0], 0, BOY)) - 0.01))), st(38, -0.05), st(38, 1.05), st(20.6 + d, 1.05)]); doldur(renk, [0.27, 0, 0]); };
      dol(-0.62, RENK.altin[0]); dol(-0.5, RENK.beyaz[0]); dol(-0.34, RENK.turkuaz[0]); if (var_(20, 99)) { const q = g.createLinearGradient(st(22, 0)[0], 0, st(36.5, 0)[0], 0); q.addColorStop(0, '#0c5b68'); q.addColorStop(0.55, RENK.petrol[0]); q.addColorStop(1, RENK.lacivert[0]); dol(0.12, q); }
      // turkuazın içinde silik yıldız örgüsü
      if (!yuz && var_(24, 99)) { g.save(); yol([...k(0.3).map(p => sh(p[0], Math.max(p[1], G.B(sikis(p[0], 0, BOY)) - 0.01))), st(38, -0.05), st(38, 1.05), st(20.9, 1.05)]); g.clip(); for (let i = 0; i < 13; i++) for (let j = 0; j < 7; j++) { const p = st(21.5 + i * 1.3 + (j % 2) * 0.65, 0.02 + j * 0.16); yildiz(p[0], p[1], 46, PI / 8); cizgi('rgba(80,190,196,.17)', 2.4); } g.restore(); } }
    // levha ekleri
    if (!yuz) { const k = 'rgba(58,66,76,.3)', ince = 'rgba(58,66,76,.17)'; for (const s of [2.95, 4.18, 6.2, 9.1, 12, 14.9, 17.8, 20.7, 23.6, 26.4, 29.2, 31.8, 34.4, 36.6]) if (var_(s - 0.1, s + 0.1)) { yol([st(s, 0), st(s, 1)]); cizgi(k, 1); } for (const h of [5.35, 4.72, 3.42, 2.95]) hat([[Math.max(3.2, s0), h], [Math.min(27, s1), h]], ince, 1, null, 60); hat([[Math.max(7, s0), 2.2], [Math.min(23, s1), 2.2]], ince, 1, null, 50); }
    // burun konisi
    if (var_(0, 1.3)) { yol([st(1.16, 0), st(1.1, 0.5), st(1.16, 1)]); cizgi('rgba(50,58,68,.45)', 1.6); }
    // yolcu pencereleri
    for (const s of PENCERE) { const p = sh(s, PH + 0.165), q = sh(s, PH - 0.165), w = 0.232 / (a.sb - a.sa) * a.g, h = q[1] - p[1], koyu = s > 28.6; kose(p[0] - w / 2 - 2.6, p[1] - 2.6, w + 5.2, h + 5.2, w * 0.5); doldur(koyu ? '#0d5b68' : '#c9ced2', [0.35, 0.2, 0]); const kap = r() < 0.17; kose(p[0] - w / 2, p[1], w, h, w * 0.42); doldur(kap ? '#aab1b6' : '#10161d', kap ? [0.35, 0, 0.1] : [0.06, 0, r() < 0.8 ? 0.75 + r() * 0.25 : 0.18]); if (!yuz && !kap) { g.save(); g.clip(); g.fillStyle = 'rgba(150,180,205,.22)'; g.fillRect(p[0] - w / 2, p[1], w, h * 0.3); g.restore(); } }
    // kapılar: ön, arka; kanat üstü çıkışlar
    for (const [x0, x1, b, t] of [[4.42, 5.26, 3.4, 5.28], [29.95, 30.75, 3.72, 5.42]]) if (var_(x0, x1)) { const p = sh(x0, t), q = sh(x1, b); kose(p[0], p[1], q[0] - p[0], q[1] - p[1], 9); cizgi(x0 > 20 ? 'rgba(190,225,230,.65)' : 'rgba(46,54,64,.8)', 2.2); const c = sh((x0 + x1) / 2, PH + 0.32), w = 9; kose(c[0] - w, c[1] - 8, w * 2, 20, 7); doldur('#141b22', [0.06, 0, 0.5]); const e = sh(x1 - 0.13, 3.98); kose(e[0] - 11, e[1] - 3, 18, 6, 2); doldur('#7d858c', [0.35, 0.6, 0]); hat([[x0, b - 0.04], [x1, b - 0.04]], 'rgba(120,126,132,.9)', 3, [0.4, 0.6, 0], 2); }
    for (const x of [14.31, 15.38]) if (var_(x, x)) { const p = sh(x - 0.27, 4.72), q = sh(x + 0.27, 3.72); kose(p[0], p[1], q[0] - p[0], q[1] - p[1], 9); cizgi('rgba(150,30,34,.75)', 1.8); }
    // yük kapısı ile küçük kapaklar
    if (!yuz) { for (const [x0, x1, b, t] of [[8.1, 9.92, 2.02, 3.24], [23.0, 24.75, 2.15, 3.24]]) if (var_(x0, x1)) { hat([[x0, t], [x1, t], [x1, b], [x0, b], [x0, t]], 'rgba(48,56,66,.55)', 1.6, null, 6); hat([[(x0 + x1) / 2 - 0.12, b + 0.12], [(x0 + x1) / 2 + 0.12, b + 0.12]], 'rgba(40,46,54,.8)', 3, null, 2); } for (const [s, h, q] of [[3.3, 2.7, 9], [6.6, 2.5, 10], [7.3, 2.4, 6], [12.6, 3.1, 7], [21.4, 2.5, 9], [27.2, 3.0, 7]]) if (var_(s, s)) { const p = sh(s, h); g.strokeStyle = 'rgba(50,58,68,.5)'; g.lineWidth = 1.2; g.strokeRect(p[0] - q, p[1] - q * 0.7, q * 2, q * 1.4); } }
    if (a === ADA.on) {
      // pilot kabini camları: yan yana üç parça, ortada ince dikme
      const b0 = 4.35, t0 = 4.97, C = [[h => ustS(h), h => kar(2.2, 3.0, (h - b0) / (t0 - b0)), 0.045], [h => kar(2.29, 3.08, (h - b0) / (t0 - b0)), h => kar(3.0, 3.44, (h - b0) / (t0 - b0)), 0], [h => kar(3.1, 3.53, (h - b0) / (t0 - b0)), h => h < 4.62 ? kar(3.55, 3.95, (h - b0) / 0.27) : kar(3.95, 3.8, (h - 4.62) / 0.35), 0]];
      const cerceve = (d, renk, is) => { for (const [x0, x1, or] of C) { const l = [], n = 12; for (let i = 0; i <= n; i++) { const h = kar(b0 - d, t0 + d, i / n), q = sikis(h, b0, t0), s = x0(or ? h : q) - (or ? 0 : d * 1.1); l.push(or ? st(s, Math.max(0, tEn(kesit(s), or - d, N, true))) : sh(Math.max(s, ustS(Math.min(h, 5.6))), h)); } for (let i = n; i >= 0; i--) { const h = kar(b0 - d, t0 + d, i / n), q = sikis(h, b0, t0); l.push(sh(x1(q) + d * 1.1, h)); } yol(l); g.closePath(); doldur(renk, is); if (d) cizgi(renk, 3, is); } };
      cerceve(0.03, '#4c535a', [0.45, 0.2, 0]); cerceve(0, '#0a0f15', [0.045, 0, 0.008]);
      if (!yuz) { g.save(); g.globalAlpha = 0.28; for (const [x0, x1] of C) { yol([sh(x0(4.95) + 0.1, 4.95), sh(kar(x0(4.95), x1(4.95), 0.62), 4.95), sh(kar(x0(4.7), x1(4.7), 0.35), 4.7), sh(x0(4.8) + 0.06, 4.8)]); g.fillStyle = '#6f8ba3'; g.fill(); } g.restore(); }
      hat([[1.86, 4.36], [2.5, 4.62]], '#0c0d0e', 2.4, [0.5, 0, 0], 4);
      // yan bayrak
      const w = 0.98 / 19 * 2040, p = sh(5.72, 5.24), q = sh(5.72, 4.6), H = q[1] - p[1]; kare(p[0], p[1], w, H, '#c30f1c', [0.3, 0, 0]); if (!yuz) { const cx = p[0] + w * 0.36, cy = p[1] + H / 2, R = H * 0.27; g.fillStyle = '#f3f3f1'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.fillStyle = '#c30f1c'; g.beginPath(); g.arc(cx + R * 0.27, cy, R * 0.8, 0, 7); g.fill(); g.fillStyle = '#f3f3f1'; g.beginPath(); for (let i = 0; i < 10; i++) { const t = PI + i * PI / 5, e = i % 2 ? R * 0.2 : R * 0.52; g.lineTo(cx + R * 1.18 + Math.cos(t) * e, cy + Math.sin(t) * e); } g.fill(); }
      // hız ölçer ve sıcaklık uçlarının levhaları
      for (const [s, h] of [[2.35, 3.35], [2.35, 3.15], [2.9, 3.0]]) { const c = sh(s, h); g.beginPath(); g.arc(c[0], c[1], 5, 0, 7); doldur('#9aa0a5', [0.3, 0.8, 0]); }
    }
    // kullanım izi: karında ve kapı altlarında ince is
    if (!yuz) { for (let i = 0; i < 70; i++) { const s = kar(Math.max(3, s0), Math.min(33, s1), r()), t = 0.72 + r() * 0.27, p = st(s, t), L = 20 + r() * 110, q = g.createLinearGradient(p[0], 0, p[0] + L, 0); q.addColorStop(0, 'rgba(34,32,30,.13)'); q.addColorStop(1, 'rgba(34,32,30,0)'); g.fillStyle = q; g.fillRect(p[0], p[1], L, 1.4 + r() * 2.6); } }
  });
  // ----- yazı ve tescil yamaları (sağ ve sol ayrı, düz okunsun) -----
  const yama = (a, metin, fn) => a.kirp(g, () => { kare(a.x - 3, a.y - 3, a.g + 6, a.y2 + 6, RENK.beyaz[0], [0.3, 0, 0]); if (!yuz) fn(a, metin); });
  for (const a of ADA.baslik) yama(a, 'KONYA', () => { g.fillStyle = '#0b3345'; g.textBaseline = 'middle'; g.font = '800 138px "Bahnschrift", "Segoe UI", Arial, sans-serif'; const L = [...'KONYA'], w = L.map(h => g.measureText(h).width), top = w.reduce((x, y) => x + y, 0), ara = 34, W = top + ara * 4; let x = a.x + (a.ters ? a.g - W - 24 : 24); for (const [i, h] of L.entries()) { g.fillText(h, x, a.y + a.y2 / 2 + 5); x += w[i] + ara; } });
  if (!yuz) for (const a of ADA.baslik) { g.strokeStyle = 'rgba(58,66,76,.3)'; g.lineWidth = 1.2; for (const s of [9.1, 12]) { const p = a.px(s, BAS.t0), q = a.px(s, BAS.t1); g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); } }
  for (const a of ADA.tescil) yama(a, 'TC-K42', () => { g.fillStyle = '#0b3345'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = '700 38px "Bahnschrift", "Segoe UI", Arial, sans-serif'; g.fillText('TC-K42', a.x + a.g / 2, a.y + a.y2 / 2 + 2); g.textAlign = 'left'; });
  // ----- dikey kuyruk -----
  { const a = ADA.fin, p = (s, h) => a.px(s, h); a.kirp(g, () => { const q = g.createLinearGradient(a.x, a.y, a.x + a.g, a.y + a.y2); q.addColorStop(0, '#0f7f8a'); q.addColorStop(0.45, '#0b5665'); q.addColorStop(1, RENK.lacivert[0]); kare(a.x - 3, a.y - 3, a.g + 6, a.y2 + 6, q, [0.27, 0, 0]);
    if (!yuz) { const ad = 86; for (let i = -1; i < 9; i++) for (let j = -1; j < 7; j++) { const x = a.x + i * ad + (j % 2 ? ad / 2 : 0), y = a.y + j * ad * 0.86; yildiz(x, y, 47, PI / 8); cizgi('rgba(94,206,208,.2)', 3); yildiz(x, y, 21, 0); cizgi('rgba(94,206,208,.14)', 2); }
      const c = p(33.35, 9.15); yildiz(c[0], c[1], 104, PI / 8); g.fillStyle = '#0a3f4d'; g.fill(); yildiz(c[0], c[1], 96, PI / 8); g.fillStyle = '#e9ecec'; g.fill(); yildiz(c[0], c[1], 78, PI / 8); g.fillStyle = '#0e6d78'; g.fill(); yildiz(c[0], c[1], 58, 0); cizgi('#c2933a', 5); yildiz(c[0], c[1], 40, PI / 8); g.fillStyle = '#e9ecec'; g.fill(); yildiz(c[0], c[1], 20, 0); g.fillStyle = '#0a3f4d'; g.fill();
      yol([p(finOn(6.25) + (finArka(6.25) - finOn(6.25)) * 0.7, 6.25), p(finOn(11.6) + (finArka(11.6) - finOn(11.6)) * 0.7, 11.6), p(finArka(11.6), 11.6)]); cizgi('rgba(4,16,24,.6)', 2.4); for (const h of [7.6, 9.4, 10.8]) { yol([p(finOn(h), h), p(finArka(h), h)]); cizgi('rgba(4,16,24,.25)', 1.2); } }
    // çıplak metal hücum kenarı
    yol([p(finOn(7.2) - 0.2, 7.2), p(finOn(11.6) - 0.2, 11.6), p(finOn(11.6) + 0.12, 11.6), p(finOn(7.2) + 0.15, 7.2)]); g.closePath(); doldur('#a9afb4', [0.34, 0.9, 0]); }); }
  // ----- kanat -----
  for (const [a, ust] of [[ADA.kanatUst, true], [ADA.kanatAlt, false]]) a.kirp(g, () => {
    kare(a.x - 3, a.y - 3, a.g + 6, a.y2 + 6, ust ? '#8b939a' : '#969da4', [0.42, 0.12, 0]); const p = (u, c) => a.px(u, c), L = (l, renk, kal, is) => { yol(l.map(q => p(...q))); cizgi(renk, kal, is); }, boyunca = (f, u0, u1) => Array.from({ length: 13 }, (_, i) => { const u = kar(u0, u1, i / 12); return [u, f(u)]; });
    // çıplak metal hücum kenarı (öndeki kanatçıklar)
    yol([...boyunca(() => -0.02, 2.4, 16.6).map(q => p(...q)), ...boyunca(u => ust ? 0.125 : 0.05, 2.4, 16.6).reverse().map(q => p(...q))]); g.closePath(); doldur('#b7bcc0', [0.32, 0.92, 0]);
    if (!yuz) {
      const K = 'rgba(28,34,40,.72)', I = 'rgba(28,34,40,.3)'; if (ust) L(boyunca(() => 0.125, 2.4, 16.6), K, 1.8); for (const u of [4.9, 7.6, 10.4, 13.2]) L([[u, 0], [u, ust ? 0.125 : 0.05]], K, 1.6);
      L(boyunca(mentese, 2.2, 6.4), K, 2.4); L(boyunca(mentese, 6.41, 16), K, 2.4); for (const u of [2.24, 6.4, 12.9, 15.97]) L([[u, mentese(u)], [u, 1]], K, 2.4); for (const u of [3.6, 5, 6.4, 8.2, 10, 11.7, 13.4, 15]) L([[u, 0.13], [u, mentese(u)]], I, 1); L(boyunca(() => 0.33, 2, 16.4), I, 1); L(boyunca(() => 0.52, 2, 16.4), I, 1);
      if (ust) { for (let i = 0; i <= 4; i++) { const u = 6.7 + i * 1.5; L([[u, 0.555], [u, 0.685]], K, 1.8); } L([[6.7, 0.555], [12.7, 0.555]], K, 1.8); L([[3.4, 0.62], [5.9, 0.555]], K, 1.6); L([[2.4, 0.2], [5.2, 0.24], [5.2, 0.6], [2.4, 0.64]], 'rgba(20,24,28,.55)', 2.2); for (let i = 0; i < 24; i++) { const u = 2.5 + r() * 13, c = 0.2 + r() * 0.55, q = p(u, c); g.fillStyle = `rgba(${r() < 0.5 ? '40,46,52' : '190,196,200'},.07)`; g.fillRect(q[0], q[1], 14 + r() * 34, 10 + r() * 26); } }
      else for (let i = 0; i < 17; i++) { const q = p(3 + i * 0.75, 0.36), e = p(3 + i * 0.75, 0.56); for (const z of [q, e]) { g.beginPath(); g.ellipse(z[0], z[1], 11, 6.5, 0, 0, 7); g.strokeStyle = 'rgba(28,34,40,.42)'; g.lineWidth = 1.2; g.stroke(); } }
    }
    // kıvrık uç: kuyruğun rengi
    { const x = p(16.72, 0)[0]; const q = g.createLinearGradient(x, 0, a.x + a.g, 0); q.addColorStop(0, '#0b5665'); q.addColorStop(1, '#0f8791'); kare(x, a.y - 3, a.g, a.y2 + 6, q, [0.27, 0, 0]); kare(x - 9, a.y - 3, 6, a.y2 + 6, RENK.altin[0], [0.35, 0.35, 0]); }
    kare(p(16.5, 0)[0], a.y - 3, 900, 9, '#b7bcc0', [0.32, 0.92, 0]);
  });
  // ----- yatay kuyruk -----
  { const a = ADA.kuyruk; a.kirp(g, () => { kare(a.x - 3, a.y - 3, a.g + 6, a.y2 + 6, '#99a1a8', [0.4, 0.1, 0]); kare(a.x - 3, a.y - 3, a.g + 6, 12, '#b7bcc0', [0.32, 0.92, 0]); if (!yuz) { const L = l => { yol(l.map(q => a.px(...q))); cizgi('rgba(28,34,40,.65)', 2); }; L([[1.15, 1], [1.15, 0.7], [6, 0.7], [6, 1]]); g.globalAlpha = 0.4; L([[2.6, 0.1], [2.6, 0.7]]); L([[4.3, 0.1], [4.3, 0.7]]); g.globalAlpha = 1; } }); }
  // ----- motor kaportası -----
  { const a = ADA.motor; a.kirp(g, () => { const q = g.createLinearGradient(0, a.y, 0, a.y + a.y2); q.addColorStop(0, '#0c5b68'); q.addColorStop(0.5, '#0a4453'); q.addColorStop(1, RENK.lacivert[0]); kare(a.x - 3, a.y - 3, a.g + 6, a.y2 + 6, q, [0.25, 0, 0]); const X = z => a.px(z, 0)[0]; kare(X(-0.1), a.y - 3, X(0.2) - X(-0.1), a.y2 + 6, '#cfd3d6', [0.2, 1, 0]); kare(X(3.02), a.y - 3, 60, a.y2 + 6, '#8f9499', [0.36, 0.9, 0]); kare(X(0.24), a.y - 3, 5, a.y2 + 6, RENK.altin[0], [0.35, 0.35, 0]);
    if (!yuz) { for (const z of [1.02, 2.12]) { g.fillStyle = 'rgba(2,10,16,.6)'; g.fillRect(X(z), a.y - 3, 2, a.y2 + 6); } for (const t of [0.1, 0.97]) { const p = a.px(1.02, t), e = a.px(3, t); yol([p, e]); cizgi('rgba(2,10,16,.6)', 2); } for (let i = 0; i < 6; i++) { const p = a.px(1.2 + i * 0.32, 0.955); g.fillStyle = '#7f868c'; g.fillRect(p[0], p[1], 14, 4); } const c = a.px(1.57, 0.44); g.save(); g.translate(...c); g.scale(1, 0.585); yildiz(0, 0, 58, PI / 8); g.fillStyle = '#e9ecec'; g.fill(); yildiz(0, 0, 45, PI / 8); g.fillStyle = '#0a4453'; g.fill(); yildiz(0, 0, 25, 0); g.fillStyle = '#c2933a'; g.fill(); g.restore(); const d = a.px(0.62, 0.3); g.strokeStyle = 'rgba(200,210,214,.5)'; g.lineWidth = 1.2; g.strokeRect(d[0] - 13, d[1] - 9, 26, 18); } }); }
  // ----- gövde altı kaportası -----
  { const a = ADA.karin; a.kirp(g, () => { kare(a.x - 3, a.y - 3, a.g + 6, a.y2 + 6, RENK.gri[0], [0.4, 0, 0]); if (!yuz) { const L = (l, k = 1.4) => { yol(l.map(q => a.px(...q))); cizgi('rgba(46,54,62,.5)', k); }; for (const s of [12.2, 14, 15.8, 19.6]) L([[s, 0.3], [s, 1]]); L([[11, 0.62], [21, 0.62]]); L([[16.55, 0.74], [18.6, 0.74], [18.6, 0.99], [16.55, 0.99], [16.55, 0.74]], 2.2); for (let i = 0; i < 40; i++) { const p = a.px(14 + r() * 5, 0.6 + r() * 0.4), q = g.createLinearGradient(p[0], 0, p[0] + 160, 0); q.addColorStop(0, 'rgba(30,28,26,.2)'); q.addColorStop(1, 'rgba(30,28,26,0)'); g.fillStyle = q; g.fillRect(p[0], p[1], 160, 2 + r() * 3); } } }); }
  // ----- pervane göbeği: dönünce belli olan beyaz kıvrım -----
  { const a = ADA.gobek, c = a.px(0, 0); a.kirp(g, () => { kare(a.x - 3, a.y - 3, a.g + 6, a.y2 + 6, '#16181b', [0.4, 0, 0]); g.beginPath(); for (let i = 0; i <= 30; i++) { const t = i / 30 * 5, q = 6 + i * 1.32; g.lineTo(c[0] + Math.cos(t) * q, c[1] + Math.sin(t) * q); } cizgi('#e8e8e4', 6, [0.4, 0, 0]); }); }
}

// ================= AĞ =================
const TAM = [0, 0.02, 0.07, 0.17, 0.36, 0.7, 1.1, 1.5, 1.9, 2.25, 2.6, 2.95, 3.4, 3.9, 4.6, 5.5, 6.4, 7.4, 9.2, 11, 12.9, 15, 17, 19, 21, 23, 24.2, 25.2, 26.6, 28, 29.4, 30.8, 32.2, 33.6, 35, 36.2, 37.1, BOY], AZ = [0, 0.17, 0.7, 1.9, 2.7, 3.9, 5.5, 7.4, 12.9, 19, 24.2, 25.2, 28, 30.8, 33.6, 36.2, BOY];
function govdeKur(o, sd) {
  const S = sd ? AZ : TAM, K = S.map(kesit), adim = sd ? 3 : 1, J = Array.from({ length: N / adim + 1 }, (_, j) => j * adim);
  for (const yan of [0, 1]) { const x = yan ? 1 : -1, P = S.map((s, i) => J.map(j => { const p = nokta(K[i], j / N); return V3(x * p[0], p[1], s); })), ic = (q, i, j) => S[i] >= q.s0 - 0.01 && S[i + 1] <= q.s1 + 0.01 && J[j] / N >= q.t0 - 0.001 && J[j + 1] / N <= q.t1 + 0.001;
    // sade ağda yazının satırları ağın adımına oturmaz: yazı satırı genişletilmez, yalnız tam ağda yama kullanılır
    o.izgara(P, { ters: !yan, simetrik: true, bolge: (i, j) => !sd && ic(BAS, i, j) ? 'b' : !sd && ic(TES, i, j) ? 't' : S[i + 1] <= 19.001 ? 'on' : 'arka', uv: (i, j, bl) => (bl === 'b' ? ADA.baslik[yan] : bl === 't' ? ADA.tescil[yan] : ADA[bl]).uv(S[i], J[j] / N) });
    // gövde altı kaportası
    const Q = sd ? [10.4, 11.9, 18.2, 21.8] : [10.4, 10.7, 11, 11.4, 11.9, 13, 15.5, 18.2, 19, 19.8, 20.4, 20.9, 21.4, 21.8], M = sd ? 4 : 10; o.izgara(Q.map(s => { const k = { w: KARIN.w(s), T: 3.1, M: KARIN.M, B: KARIN.B(s), nu: 2, nl: 2.7 }; return Array.from({ length: M + 1 }, (_, j) => { const p = nokta(k, kar(0.3, 1, j / M)); return V3(x * p[0], p[1], s); }); }), { ters: !yan, simetrik: true, uv: (i, j) => ADA.karin.uv(Q[i], kar(0.3, 1, j / M)) }); }
  // arka uçta egzoz ağzı
  { const k = kesit(BOY), hal = (d, ds) => Array.from({ length: 13 }, (_, j) => { const t = j / 12 * 2 * PI; return V3(Math.sin(t) * k.w * d, 5.25 + Math.cos(t) * 0.13 * d, BOY + ds); }); o.izgara([hal(1, 0), hal(0.82, 0.01), hal(0.7, -0.25)], { uv: (i, j, bl) => renkUv(bl ? 'yanik' : 'karanlik'), bolge: i => i ? '' : 'k', kapali: true }); o.yuz(hal(0.72, -0.24).slice(0, 12).reverse(), renkUv('karanlik')); }
}
const CS = [0, 0.006, 0.02, 0.05, 0.11, 0.22, 0.38, 0.56, 0.78, 1], CA = [0, 0.12, 0.45, 1];
function kanatKur(o, sd, K) {
  for (const [i, x] of [[0, -1], [1, 1]]) {
    const uv = (u, c, ust) => ADA[ust ? 'kanatUst' : 'kanatAlt'].uv(u, c), W = { yan: x, uv }, met = renkUv('ince');
    if (sd) { kanat(o, V3, KANAT, { ...W, us: [1.3, 6.4, 16.4, 17.1, 19.45], cs: CA, uc: renkUv('turkuaz') }); }
    else {
      const kk = o.kemik = K.kanat[i]; kanat(o, V3, KANAT, { ...W, us: [1.3, 2.22], cs: CS, uc: met }); kanat(o, V3, KANAT, { ...W, us: [2.22, 3.6, 5, 6.4, 8.6, 10.8, 13, 16], cs: CS, b: mentese, arkaKapak: renkUv('icgri') }); kanat(o, V3, KANAT, { ...W, us: [16, 16.4, 16.65, 16.9, 17.15, 17.4, 17.7, 18.3, 18.9, 19.3, 19.45], cs: [0, 0.006, 0.02, 0.05, 0.12, 0.3, 0.6, 1], uc: renkUv('turkuaz') });
      const h = u => mentese(u) + 0.0025, c2 = [0, 0.04, 0.14, 0.4, 0.7, 1], hy = (kemik, us) => { o.kemik = kemik; kanat(o, V3, KANAT, { ...W, us, cs: c2, a: h, onKapak: met, uc: met }); }; hy(K.flapIc[i], [2.26, 4.3, 6.35]); hy(K.flapDis[i], [6.45, 8.6, 10.8, 12.86]); hy(K.kanatcik[i], [12.94, 14.4, 15.95]);
      // öndeki kanatçıklar: hücum kenarının üstüne oturan metal kabuk
      o.kemik = K.slat[i]; for (const us of [[2.9, 4, 4.85], [4.95, 6.2, 7.55], [7.65, 9, 10.35], [10.45, 11.8, 13.15], [13.25, 14.8, 16.3]]) kanat(o, V3, { ...KANAT, yer: u => { const p = KANAT.yer(u); return [p[0], p[1], p[2] - 0.014]; }, kalin: u => KANAT.kalin(u) * 1.03 + 0.016 }, { ...W, us, cs: [0, 0.05, 0.18, 0.5, 1], b: () => 0.122, arkaKapak: met, uc: met });
      // hız kesiciler: kanadın üstündeki levhalar
      o.kemik = K.fren[i]; for (let q = 0; q < 4; q++) { const u0 = 6.74 + q * 1.5, u1 = u0 + 1.42, y = (u, c, d) => { const p = KANAT.yer(u), k = kiris(u); return V3(x * p[0], p[1] + 0.012 * k * 4 * c * (1 - c) + kalinlik(c) * KANAT.kalin(u) * 0.5 + d, p[2] + c * k); }, us = [u0, u1], cc = [0.558, 0.62, 0.684]; o.izgara(cc.map(c => us.map(u => y(u, c, 0.012))), { uv: (a, b) => ADA.kanatUst.uv(us[b], cc[a]), ters: x < 0 }); o.izgara(cc.map(c => us.map(u => y(u, c, 0.002))), { uv: () => renkUv('kirmizi'), ters: x > 0 }); o.izgara([us.map(u => y(u, cc[2], 0.012)), us.map(u => y(u, cc[2], 0.002))], { uv: () => met, ters: x < 0 }); }
      // flap raylarının kaportaları
      for (const [u, L, q] of [[4.35, 2.9, 1.1], [8.1, 2.5, 1], [10.3, 2.2, 0.9], [12.3, 1.9, 0.8]]) for (const [kem, dl] of [[kk, [[0, 0.012], [0.05, 0.07], [0.16, 0.13], [0.35, 0.165], [0.52, 0.16], [0.56, 0.12]]], [u < 6.4 ? K.flapIc[i] : K.flapDis[i], [[0.5, 0.12], [0.53, 0.157], [0.66, 0.143], [0.8, 0.1], [0.94, 0.045], [1, 0.008]]]]) { o.kemik = kem; const k = kiris(u), s = HUCUM(u) + k * 0.98 - L * 0.62, y = kanatYuk(u) - KANAT.kalin(u) * 0.3; damla(o, V3, dl.map(([t, w]) => [x * KANAT.yer(u)[0], y - 0.12 * q * Math.sin(PI * Math.min(1, t * 1.15)) + t * 0.03, s + t * L, w * q, w * q * 1.5]), 8, met); } o.kemik = kk;
      // durgun elektrik iğneleri
      for (const u of [10.5, 11.8, 14, 15, 15.8, 18.3]) { const p = KANAT.yer(u), s = p[2] + kiris(u); o.boru(V3(x * p[0], p[1], s - 0.02), V3(x * p[0], p[1] - 0.01, s + 0.16), 0.006, 0.003, 3, renkUv('siyah'), false); }
    }
    // yatay kuyruk
    const ku = (u, c) => ADA.kuyruk.uv(u, c), kw = { yan: x, uv: ku }; o.kemik = 0; if (sd) kanat(o, V3, KUYRUK, { ...kw, us: [0.5, 6.22], cs: CA }); else { const cs = [0, 0.01, 0.04, 0.1, 0.25, 0.5, 1]; kanat(o, V3, KUYRUK, { ...kw, us: [0.4, 1.1], cs, uc: met }); kanat(o, V3, KUYRUK, { ...kw, us: [1.1, 2.6, 4.3, 6.05], cs, b: () => 0.7, arkaKapak: renkUv('icgri') }); kanat(o, V3, { ...KUYRUK, kalin: u => KUYRUK.kalin(u) * (u > 6.1 ? 0.7 : 1) }, { ...kw, us: [6.05, 6.22, 6.28], cs, uc: met }); o.kemik = K.kuyruk[i]; kanat(o, V3, KUYRUK, { ...kw, us: [1.14, 3.6, 6.02], cs: [0, 0.05, 0.4, 1], a: () => 0.704, onKapak: met, uc: met }); o.kemik = 0; }
  }
  // dikey kuyruk ve dümen
  const fu = (h, c) => ADA.fin.uv(finOn(h) + (finArka(h) - finOn(h)) * c, h), fw = { dikey: true, uv: fu }, pt = renkUv('petrol'); if (sd) kanat(o, V3, FIN, { ...fw, us: [5.5, 6.4, 7.3, 11.75], cs: CA, uc: pt }); else { const cs = [0, 0.008, 0.03, 0.08, 0.2, 0.42, 0.7, 1]; kanat(o, V3, FIN, { ...fw, us: [5.4, 5.75, 6, 6.25], cs, uc: pt }); kanat(o, V3, FIN, { ...fw, us: [6.25, 6.55, 6.9, 7.3, 8.8, 10.3, 11.45, 11.6], cs, b: () => 0.7, arkaKapak: pt }); kanat(o, V3, FIN, { ...fw, us: [11.6, 11.7, 11.75], cs, uc: pt }); o.kemik = K.dumen; kanat(o, V3, FIN, { ...fw, us: [6.29, 8.8, 11.56], cs: [0, 0.05, 0.4, 1], a: () => 0.704, onKapak: pt, uc: pt }); o.kemik = 0; }
}
const kalinlik = egri([[0.4, 0.98], [0.558, 0.85], [0.62, 0.75], [0.684, 0.64], [0.8, 0.42]]);
function motorKur(o, sd, K) {
  for (const [i, x] of [[0, -1], [1, 1]]) {
    const m = V3(x * MOT.x, MOT.h, MOT.s), n = sd ? 10 : 30, krn = renkUv('karanlik'), kp = z => (a, j) => ADA.motor.uv(z[a][0], Math.abs(((j / n * 2 + 1) % 2) - 1)); if (!sd) o.kemik = K.kanat[i];
    const dis = sd ? [[0, 0.95], [0.4, 1.13], [1.6, 1.18], [3.15, 0.99]] : [[0, 0.945], [0.03, 1.0], [0.1, 1.045], [0.24, 1.095], [0.5, 1.14], [0.9, 1.175], [1.4, 1.185], [1.9, 1.17], [2.4, 1.125], [2.85, 1.055], [3.15, 0.99]]; o.donel(m, dis, n, kp(dis));
    if (sd) { const d = (z, r, ad, ters) => { const l = Array.from({ length: n }, (_, j) => { const t = -j / n * 2 * PI; return new THREE.Vector3(m.x + Math.sin(t) * r, m.y + Math.cos(t) * r, m.z + z); }); o.yuz(ters ? l.reverse() : l, renkUv(ad)); }; d(0.12, 0.93, 'karanlik', true); d(3.12, 0.98, 'karanlik'); o.donel(m, [[2.9, 0.68], [4.2, 0.4]], n, renkUv('yanik')); }
    else {
      // ağız: parlak dudak, ses yalıtımlı kanal
      const uvl = (a, j, bl) => renkUv(['krom', 'krom', 'metal', 'icgri', 'icgri', 'koyuMetal'][+bl]); o.donel(m, [[0, 0.945], [0.02, 0.905], [0.09, 0.868], [0.28, 0.85], [0.55, 0.862], [0.72, 0.872], [0.95, 0.875]], n, uvl, { ters: true, bolge: a => String(a) });
      { const l = Array.from({ length: n }, (_, j) => { const t = j / n * 2 * PI; return new THREE.Vector3(m.x + Math.sin(t) * 0.875, m.y + Math.cos(t) * 0.875, m.z + 0.93); }); o.yuz(l, krn); }
      // bypass çıkışı, çekirdek, egzoz konisi
      o.donel(m, [[3.15, 0.99], [3.155, 0.965], [2.75, 0.985]], n, (a, j, bl) => renkUv(bl === '0' ? 'metal' : 'koyuMetal'), { ters: true, bolge: a => String(a) }); { const h = r => Array.from({ length: n + 1 }, (_, j) => { const t = j / n * 2 * PI; return new THREE.Vector3(m.x + Math.sin(t) * r, m.y + Math.cos(t) * r, m.z + 2.76); }); o.izgara([h(0.985), h(0.6)], { uv: () => krn, kapali: true }); }
      o.donel(m, [[2.76, 0.7], [3.1, 0.69], [3.5, 0.62], [3.95, 0.49], [4.3, 0.41]], 24, (a, j, bl) => renkUv(+bl < 2 ? 'celik' : 'yanik'), { bolge: a => String(a) }); o.donel(m, [[4.3, 0.41], [4.305, 0.392], [3.9, 0.42]], 24, (a, j, bl) => renkUv(bl === '0' ? 'yanik' : 'karanlik'), { ters: true, bolge: a => String(a) }); { const h = r => Array.from({ length: 25 }, (_, j) => { const t = j / 24 * 2 * PI; return new THREE.Vector3(m.x + Math.sin(t) * r, m.y + Math.cos(t) * r, m.z + 3.92); }); o.izgara([h(0.42), h(0.2)], { uv: () => krn, kapali: true }); } o.donel(m, [[3.9, 0.27], [4.25, 0.25], [4.6, 0.15], [4.85, 0.02]], 16, renkUv('yanik'));
      // kaportanın yanındaki hava kanadı
      { const a = -0.62 * x, p = (z, r) => new THREE.Vector3(m.x + Math.sin(a) * r, m.y + Math.cos(a) * r, m.z + z), l = [p(0.75, 1.15), p(1.75, 1.17), p(1.72, 1.5), p(1.25, 1.42)]; o.yuz(l, renkUv('petrol')); o.yuz(l.slice().reverse(), renkUv('petrol')); }
      // pervane: göbek ve geniş kanatlar
      o.kemik = K.fan[i]; o.donel(m, [[0.42, 0.004], [0.46, 0.09], [0.54, 0.17], [0.66, 0.24], [0.76, 0.27]], 20, (a, j) => { const q = [0.02, 0.33, 0.62, 0.86, 0.98][a], t = j / 20 * 2 * PI; return ADA.gobek.uv(Math.sin(t) * q, Math.cos(t) * q); });
      const ti = renkUv('titan'), ce = renkUv('celik'); for (let b = 0; b < 24; b++) { const t0 = b / 24 * 2 * PI, P = [[0.25, 0.55, 0.05], [0.5, 0.85, 0.02], [0.7, 1.05, -0.02], [0.86, 1.16, -0.05]].map(([r, bur, kay]) => [-1, 0, 1].map(c => { const w = 0.115, ts = c * w * Math.sin(bur) / r + kay * 0.4, z = 0.76 + kay + c * w * Math.cos(bur) + (c ? 0 : -0.008); return new THREE.Vector3(m.x + Math.sin(t0 + ts) * r, m.y + Math.cos(t0 + ts) * r, m.z + z); })); o.izgara(P, { uv: (a, c) => c === 0 ? ce : ti }); o.izgara(P, { uv: () => ti, ters: true }); }
      o.kemik = K.kanat[i];
    }
    // motorun askısı
    { const L = sd ? [[11.6, 2.8, 2.95, 0.05], [13.6, 2.55, 3.13, 0.16], [17, 2.62, 2.72, 0.02]] : [[11.5, 2.8, 2.93, 0.02], [12, 2.75, 3.06, 0.09], [12.8, 2.65, 3.15, 0.15], [13.7, 2.5, 3.16, 0.17], [14.3, 2.3, 3.05, 0.17], [15.2, 2.22, 2.95, 0.15], [16.2, 2.4, 2.8, 0.09], [17.2, 2.66, 2.74, 0.02]], pr = renkUv('petrol'), X = x * MOT.x; o.izgara(L.map(([s, b, t, w]) => [V3(X, t, s), V3(X + w * 0.8, t - 0.03, s), V3(X + w, t - 0.1, s), V3(X + w, b + 0.06, s), V3(X, b, s)]), { uv: () => pr }); o.izgara(L.map(([s, b, t, w]) => [V3(X, t, s), V3(X - w * 0.8, t - 0.03, s), V3(X - w, t - 0.1, s), V3(X - w, b + 0.06, s), V3(X, b, s)]), { uv: () => pr, ters: true }); }
  }
  o.kemik = 0;
}
/** Uzaktan görünen teker: düz silindir */
function tekerSade(o, m, R, w, { lastik, jant }) { const eski = o.M; o.M = new THREE.Matrix4().makeTranslation(m.x, m.y, m.z).multiply(new THREE.Matrix4().makeRotationY(PI / 2)); o.donel(new THREE.Vector3(), [[-w / 2, 0.004], [-w / 2, R * 0.55], [-w / 2, R * 0.9], [0, R], [w / 2, R * 0.9], [w / 2, R * 0.55], [w / 2, 0.004]], 8, (i, j, bl) => bl === 'j' ? jant : lastik, { bolge: i => i === 0 || i === 5 ? 'j' : 'l' }); o.M = eski; }
function takimKur(o, K, sd) {
  const L = { lastik: renkUv('lastik'), jant: renkUv('jant'), koyu: renkUv('siyah'), n: 20 }, bac = renkUv('bacak'), kr = renkUv('krom'), gr = renkUv('gri'), krn = renkUv('karanlik'), siy = renkUv('siyah'), n = sd ? 5 : 12, tk = sd ? tekerSade : teker;
  for (const [i, x] of [[0, -1], [1, 1]]) {
    const X = x * 3.795; o.kemik = K.ana[i]; o.boru(V3(X - x * 0.05, 2.75, 17.6), V3(X, 1.35, 17.69), 0.15, 0.125, n, bac); o.boru(V3(X, 1.35, 17.69), V3(X, 0.58, 17.71), 0.085, 0.085, n, kr); o.boru(V3(X - 0.62, 0.58, 17.71), V3(X + 0.62, 0.58, 17.71), 0.07, 0.07, sd ? 4 : 10, bac);
    if (!sd) { o.boru(V3(X, 1.5, 17.86), V3(X, 1.0, 18.12), 0.045, 0.04, 6, bac); o.boru(V3(X, 1.0, 18.12), V3(X, 0.62, 17.8), 0.045, 0.04, 6, bac); o.boru(V3(X - x * 0.08, 1.7, 17.62), V3(X - x * 1.25, 2.5, 17.6), 0.07, 0.07, 8, bac); o.boru(V3(X, 1.95, 17.5), V3(X, 2.62, 17.02), 0.045, 0.045, 6, bac); for (const z of [-0.09, 0.09]) o.boru(V3(X + z, 2.4, 17.52), V3(X + z * 0.7, 0.7, 17.6), 0.012, 0.012, 4, siy, false); }
    // bacak kapağı: dışa bakan kavisli levha
    { const g = [[2.62, 17.02, 18.2], [2.1, 17.06, 18.18], [1.55, 17.12, 18.1], [1.12, 17.3, 17.98]], P = d => g.map(([h, a, b], q) => [a, (a + b) / 2, b].map(s => V3(X + x * (0.3 + q * 0.03 + d), h, s))); o.izgara(P(0.03), { uv: () => gr, ters: x > 0 }); o.izgara(P(0), { uv: () => bac, ters: x < 0 }); }
    o.kemik = K.anaTeker[i]; for (const e of [-1, 1]) tk(o, V3(X + e * 0.46, 0.58, 17.71), 0.58, 0.4, L);
    o.kemik = K.kuyu; o.yuz([[1.0, 17.05], [4.05, 17.2], [4.05, 18.1], [1.0, 18.35]].map(([a, s]) => V3(x * a, a < 2 ? 1.43 : kanatYuk(a) - KANAT.kalin(a) * 0.5 - 0.02, s))[x > 0 ? 'slice' : 'reverse'](), krn);
  }
  o.kemik = K.burun; o.boru(V3(0, 1.95, 5.2), V3(0, 1.05, 5.12), 0.105, 0.09, n, bac); o.boru(V3(0, 1.05, 5.12), V3(0, 0.36, 5.07), 0.06, 0.06, n, kr); o.boru(V3(-0.32, 0.38, 5.07), V3(0.32, 0.38, 5.07), 0.045, 0.045, sd ? 4 : 8, bac);
  if (!sd) { o.boru(V3(0, 1.3, 5.12), V3(0, 1.85, 4.35), 0.045, 0.045, 7, bac); o.boru(V3(0, 1.1, 4.99), V3(0, 0.74, 4.86), 0.025, 0.025, 5, bac); o.boru(V3(0, 0.74, 4.86), V3(0, 0.42, 5.0), 0.025, 0.025, 5, bac); for (const e of [-1, 1]) { o.boru(V3(e * 0.14, 1.42, 5.02), V3(e * 0.14, 1.42, 4.93), 0.075, 0.09, 10, kr); o.boru(V3(e * 0.14, 1.42, 4.93), V3(e * 0.14, 1.42, 4.925), 0.082, 0.082, 10, renkUv('isikCam')); } o.boru(V3(-0.2, 1.42, 5.1), V3(0.2, 1.42, 5.1), 0.025, 0.025, 5, bac); }
  o.kemik = K.burunTeker; for (const e of [-1, 1]) tk(o, V3(e * 0.25, 0.38, 5.07), 0.38, 0.22, { ...L, n: 16 });
  o.kemik = K.kuyu; o.yuz([[-0.34, 3.55], [0.34, 3.55], [0.34, 5.55], [-0.34, 5.55]].map(([a, s]) => V3(a, G.B(s) - 0.012 + a * a * 0.1, s)), krn);
  // burun kuyusunun iki yan kapağı
  for (const [i, x] of [[0, -1], [1, 1]]) { o.kemik = K.burunKapak[i]; const S = [3.6, 4.2, 4.9, 5.5], A = S.map(s => [V3(x * 0.35, G.B(s) - 0.005, s), V3(x * 0.37, G.B(s) - 0.36, s)]), B = A.map(r => r.map((p, j) => p.clone().setX(p.x - x * (0.024 - j * 0.004)))); o.izgara(A, { uv: () => gr, ters: x < 0 }); o.izgara(B, { uv: () => bac, ters: x > 0 }); o.izgara([A.map(r => r[1]), B.map(r => r[1])], { uv: () => gr, ters: x > 0 }); o.izgara([A[0], B[0]], { uv: () => gr, ters: x < 0 }); o.izgara([A[3], B[3]], { uv: () => gr, ters: x > 0 }); }
  o.kemik = 0;
}
function ayrintiKur(o) {
  const by = renkUv('beyaz'), kr = renkUv('krom'), siy = renkUv('siyah'), gr = renkUv('gri');
  bicak(o, V3, 0, 9.6, 5.86, 6.2, 0.42, 0.22, 0.2, by, 0.02); bicak(o, V3, 0, 20.5, 5.86, 6.16, 0.4, 0.2, 0.2, by, 0.02); bicak(o, V3, 0, 8.6, 1.77, 1.44, 0.4, 0.2, 0.18, gr, 0.02); bicak(o, V3, 0, 23.6, 1.84, 1.52, 0.36, 0.18, 0.18, gr, 0.02);
  // uydu ve yön bulucu kaportaları
  damla(o, V3, [[0, 5.86, 22.6, 0.02], [0, 5.9, 22.9, 0.3, 0.1], [0, 5.92, 23.5, 0.42, 0.15], [0, 5.91, 24.1, 0.34, 0.12], [0, 5.87, 24.6, 0.02]], 12, by); damla(o, V3, [[0, 5.87, 12.4, 0.02], [0, 5.89, 12.6, 0.15, 0.06], [0, 5.88, 13.1, 0.12, 0.05], [0, 5.87, 13.3, 0.01]], 8, by);
  // burundaki hız ölçer boruları, sıcaklık ucu, silecekler
  for (const x of [-1, 1]) { const y = (s, h, d = 0) => { const k = kesit(s), t = tYuk(k, h, N), p = nokta(k, t); return V3(x * (p[0] + d), h, s); }; for (const h of [3.35, 3.15]) { o.boru(y(2.35, h), y(2.33, h - 0.01, 0.11), 0.022, 0.018, 5, kr, false); o.boru(y(2.38, h - 0.01, 0.105), y(2.06, h - 0.02, 0.2), 0.016, 0.011, 6, kr); } o.boru(y(2.9, 3.0), y(2.93, 2.99, 0.09), 0.03, 0.02, 6, kr); o.boru(V3(x * 0.12, G.T(1.78) + 0.022, 1.74), V3(x * 0.62, G.T(2.05) - 0.03, 2.06), 0.012, 0.009, 4, siy); }
  o.boru(V3(0.3, 1.8, 21.9), V3(0.3, 1.55, 22.08), 0.025, 0.02, 6, gr);
}

// ================= DIŞ ARAYÜZ =================
let mz = null, sayac = 0;
let T1 = null, T2 = null; const boyaKur = () => T1 ||= new THREE.CanvasTexture(tuval(D, D, g => boya(g, false))), izKur = () => T2 ||= new THREE.CanvasTexture(tuval(D / 2, D / 2, g => { g.scale(0.5, 0.5); boya(g, true); }));
/** Dokuları ayrı karelerde çizer: uçak uçarken seçilince görüntü uzun donmasın */
export async function hazirla(ara) { if (mz) return; boyaKur(); await ara(); if (!mz) izKur(); await ara(); }
function malzeme() {
  if (mz) return mz; const D1 = boyaKur(), D2 = izKur(); T1 = T2 = null; D1.colorSpace = THREE.SRGBColorSpace; for (const t of [D1, D2]) { t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; }
  return mz = govdeMalzeme('yolcu-boya', D1, D2);
}
const kanatU = u => { const p = KANAT.yer(u); return [p[0], p[1], p[2] + kiris(u)]; };
function isiklar() {
  const u = KANAT.yer(16.6), k = 1; return isikKur(V3, [[-u[0], u[1] + 0.05, u[2] + 0.1, k, 0.1, 0.06, 0.8], [u[0], u[1] + 0.05, u[2] + 0.1, 0.12, k, 0.32, 0.8], [0, 5.25, BOY + 0.1, k, 0.95, 0.85, 0.7], [-u[0], u[1] + 0.05, u[2] + 0.35, k, k, k, -11.8], [u[0], u[1] + 0.05, u[2] + 0.35, k, k, k, -11.8], [0, 5.97, 15, k, 0.08, 0.05, -1.3], [0, 1.4, 15.2, k, 0.08, 0.05, -1.2], [-2.35, 2.72, 12.35, k, 0.97, 0.88, 9.6], [2.35, 2.72, 12.35, k, 0.97, 0.88, 9.6], [-0.14, 1.42, 4.9, k, 0.97, 0.88, 8.9], [0.14, 1.42, 4.9, k, 0.97, 0.88, 8.9]], 20);
}
/** jet.js'teki jetKur ile aynı arayüz. Kokpiti yoktur: içeriden görüş burnun üstünden bakar (goz) */
export function yolcuKur({ sade = false } = {}) {
  const grup = new THREE.Group(); grup.name = 'yolcu'; sayac++; const izler = { kanatUcu: [-1, 1].map(x => { const p = kanatU(19.2); return V3(x * p[0], p[1], p[2]); }), lule: [-1, 1].map(x => V3(x * MOT.x, MOT.h, MOT.s + 4.6)), duman: V3(MOT.x, MOT.h, MOT.s + 5), duman2: V3(-MOT.x, MOT.h, MOT.s + 5), tekerY: -H0, teker: [V3(-3.8, 0.1, 17.7), V3(3.8, 0.1, 17.7)] }, isik = isiklar(), iu = isik.material.uniforms, goz = V3(0, 5.72, 3.35), o = new Orgu();
  const birak = () => { grup.removeFromParent(); grup.traverse(n => { n.geometry?.dispose(); n.skeleton?.dispose(); }); isik.material.dispose(); if (--sayac === 0 && mz) { for (const k of ['map', 'roughnessMap', 'metalnessMap']) mz[k]?.dispose(); mz.dispose(); mz = null; } };
  if (sade) {
    govdeKur(o, true); kanatKur(o, true); motorKur(o, true); const m = new THREE.Mesh(o.geometri(false), malzeme()); m.name = 'govde'; m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false;
    const t = new Orgu(), K0 = { ana: [0, 0], anaTeker: [0, 0], burunKapak: [0, 0], kuyu: 0, burun: 0, burunTeker: 0 }; takimKur(t, K0, true); const tk = new THREE.Mesh(t.geometri(false), m.material); tk.name = 'takim'; tk.matrixAutoUpdate = false; grup.add(m, tk, isik); grup.userData.ucgen = o.ucgen + t.ucgen; grup.userData.ag = 3; const dr = durumKur({ takim: 6 });
    return { grup, kokpit: null, goz, izler, birak, guncelle(d = {}, dt = 0.016) { const y = dr(d, dt); tk.visible = y.takim > 0.4; iu.zaman.value = y.zaman; iu.takim.value = y.takim > 0.9 ? 1 : 0; ekranBoyu(iu); } };
  }
  const I = new Iskelet(), kn = (u, c) => { const p = KANAT.yer(u); return [p[0], p[1], p[2] + kiris(u) * c]; }, iki = f => [-1, 1].map((x, i) => f(x, i)), Vx = (x, p) => V3(x * p[0], p[1], p[2]);
  const K = { kanat: iki(x => I.ekle(V3(x * 1.9, 2.6, 15.5))) }; K.flapIc = iki((x, i) => I.ekle(Vx(x, kn(4.3, mentese(4.3))), K.kanat[i])); K.flapDis = iki((x, i) => I.ekle(Vx(x, kn(9.6, mentese(9.6))), K.kanat[i])); K.kanatcik = iki((x, i) => I.ekle(Vx(x, kn(14.4, mentese(14.4))), K.kanat[i])); K.slat = iki((x, i) => I.ekle(Vx(x, kn(9.6, 0.08)), K.kanat[i])); K.fren = iki((x, i) => I.ekle(Vx(x, kn(9.7, 0.558)).add(new THREE.Vector3(0, 0.12, 0)), K.kanat[i])); K.fan = iki((x, i) => I.ekle(V3(x * MOT.x, MOT.h, MOT.s + 0.76), K.kanat[i]));
  K.kuyruk = iki(x => I.ekle(Vx(x, [3.6, KUYRUK.yer(3.6)[1], KUYRUK.yer(3.6)[2] + KUYRUK.kiris(3.6) * 0.704]))); const fh = h => finOn(h) + (finArka(h) - finOn(h)) * 0.704; K.dumen = I.ekle(V3(0, 8.8, fh(8.8))); K.ana = iki(x => I.ekle(V3(x * 3.795, 2.62, 17.62))); K.anaTeker = iki((x, i) => I.ekle(V3(x * 3.795, 0.58, 17.71), K.ana[i])); K.burun = I.ekle(V3(0, 1.95, 5.2)); K.burunTeker = I.ekle(V3(0, 0.38, 5.07), K.burun); K.burunKapak = iki(x => I.ekle(V3(x * 0.35, 1.78, 4.5))); K.kuyu = I.ekle(V3(0, 1.5, 12));
  govdeKur(o, false); kanatKur(o, false, K); motorKur(o, false, K); takimKur(o, K, false); ayrintiKur(o); const ag = I.bagla(o, malzeme(), 21, new THREE.Vector3(0, 1, 1.5)); grup.add(ag, isik); grup.userData.ucgen = o.ucgen; grup.userData.ag = 2;
  // --- hareket ---
  const eks = (u0, u1, f) => iki(x => { const a = Vx(x, kn(u0, f(u0))), b = Vx(x, kn(u1, f(u1))); return (x > 0 ? b.sub(a) : a.sub(b)).normalize(); }), E = { flapIc: eks(2.3, 6.3, mentese), flapDis: eks(6.5, 12.8, mentese), kanatcik: eks(13, 15.9, mentese), slat: eks(3, 16, () => 0.08), fren: eks(6.8, 12.6, () => 0.558) }, kyE = iki(x => new THREE.Vector3(1, 0.105 * x, 0.5 * x * 0.72).normalize()), dE = new THREE.Vector3(0, 1, 0.42).normalize(), Zx = new THREE.Vector3(0, 0, 1), Xx = new THREE.Vector3(1, 0, 0), dur = durumKur({ yatis: 5, burun: 5, sapma: 5, takim: 6, fren: 3.5, flap: 1.4, gaz: 1.2, g: 2.5 }); let fan = 0, esne = 0;
  function guncelle(d = {}, dt = 0.016) {
    const y = dur(d, dt), kat = 1 - y.takim, gor = y.takim > 0.03 ? 1 : 1e-4; esne += ((y.yerde ? 0 : sikis(y.g, -0.5, 3) * 0.021) - esne) * Math.min(1, y.dt * 3);
    for (const i of [0, 1]) { const x = i ? 1 : -1, fl = y.flap; I.don(K.kanat[i], Zx, x * esne); I.don(K.flapIc[i], E.flapIc[i], fl * 0.56); I.kay(K.flapIc[i], 0, -0.13 * fl, 0.5 * fl); I.don(K.flapDis[i], E.flapDis[i], fl * 0.56); I.kay(K.flapDis[i], x * 0.12 * fl, -0.11 * fl, 0.42 * fl); I.don(K.kanatcik[i], E.kanatcik[i], -x * y.yatis * 0.36 + fl * 0.09); I.don(K.slat[i], E.slat[i], -fl * 0.36); I.kay(K.slat[i], -x * 0.08 * fl, -0.075 * fl, -0.17 * fl); I.don(K.fren[i], E.fren[i], -Math.max(y.fren * 0.72, Math.max(0, x * y.yatis) * 0.2)); I.don(K.kuyruk[i], kyE[i], -y.burun * 0.32); I.don(K.ana[i], Zx, -x * kat * PI / 2); I.olcek(K.ana[i], gor); I.don(K.anaTeker[i], Xx, -y.teker / 0.58 % (2 * PI)); I.don(K.burunKapak[i], Zx, -x * kat * 1.35); I.olcek(K.burunKapak[i], gor); }
    fan = (fan + y.dt * (6 + y.gaz * 46)) % (2 * PI); for (const n of K.fan) I.don(n, Zx, -fan); I.don(K.dumen, dE, y.sapma * 0.38); I.don(K.burun, Xx, kat * PI / 2); I.olcek(K.burun, gor); I.don(K.burunTeker, Xx, -y.teker / 0.38 % (2 * PI)); I.kay(K.kuyu, 0, y.takim > 0.03 ? 0 : 9, 0); I.olcek(K.kuyu, gor);
    I.kok.updateMatrixWorld(true); iu.zaman.value = y.zaman; iu.takim.value = y.takim > 0.9 ? 1 : 0; ekranBoyu(iu);
  }
  guncelle({ takim: 1, yerde: true, gaz: 0.3 }, 0.016); return { grup, kokpit: null, goz, izler, guncelle, birak };
}
