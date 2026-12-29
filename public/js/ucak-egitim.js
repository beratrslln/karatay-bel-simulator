// Eğitim uçağı: art arda iki kişilik, türboprop, alçak kanatlı, takımı katlanır. Ölçüler bu sınıfın ortalamasıdır (boy 10,4 m, açıklık 10,2 m, yükseklik 3,6 m, pervane çapı 2,4 m).
// Boya kurgudur: eğitim sarısı, lacivert şerit, kuyrukta Türk bayrağı. Gerçek üretici ve birlik işareti yoktur.
// Ön pilotun gözünden görüş de bu ağdan çizilir: gösterge paneli, siperlik, çerçeve gerçek; ibreler birer kemiktir.
import { THREE, Orgu, egri, PI, sikis, kar, yerci, nokta, tYuk, Ada, kanat, dikeyKanat, damla, kapsul, bicak, teker, govdeMalzeme, camMalzeme, isikKur, Iskelet, durumKur, ekranBoyu } from './ucak-parca.js';
import { rastgele, tuval } from './ortak.js';
import { evren } from './atmosfer.js';

const S0 = 4.5, H0 = 1.6, V3 = yerci(S0, H0), N = 24, ACIK = [3.3, 6.3], JA = 6;
// ================= GÖVDE =================
const G = {
  T: egri([[0.72, 2.14], [0.8, 2.165], [1.15, 2.22], [1.7, 2.28], [2.3, 2.33], [3, 2.37], [3.5, 2.4], [4.2, 2.42], [6.2, 2.42], [7.2, 2.405], [8.4, 2.37], [9.85, 2.32]]),
  B: egri([[0.72, 1.52], [0.8, 1.485], [1.15, 1.38], [1.7, 1.27], [2.4, 1.2], [3.4, 1.15], [5.2, 1.15], [6, 1.215], [7, 1.4], [8.2, 1.69], [9.2, 1.91], [9.85, 2.02]]),
  w: egri([[0.72, 0.31], [0.8, 0.335], [1.15, 0.385], [1.7, 0.42], [2.4, 0.445], [3.2, 0.465], [4.4, 0.48], [5.6, 0.47], [6.4, 0.425], [7.2, 0.35], [8.2, 0.24], [9.1, 0.145], [9.85, 0.07]]),
  M: egri([[0.72, 1.83], [2, 1.79], [4, 1.76], [5.6, 1.78], [7, 1.92], [8.6, 2.08], [9.85, 2.18]]),
  nu: egri([[0.72, 2], [1.4, 2.2], [2.6, 2.6], [3.4, 3], [6, 3], [7, 2.5], [8.4, 2.1], [9.85, 2]]), nl: egri([[0.72, 2], [1.6, 2.4], [3, 2.9], [5.5, 2.9], [7, 2.4], [9.85, 2]])
};
const kesit = s => ({ w: G.w(s), T: G.T(s), M: G.M(s), B: G.B(s), nu: G.nu(s), nl: G.nl(s) });
const ustu = (s, x) => { const k = kesit(s); return k.M + (k.T - k.M) * Math.pow(Math.max(0, 1 - Math.pow(sikis(x / k.w), k.nu)), 1 / k.nu); };
// kanopi ve arkasındaki sırt: gövdenin üstüne oturan yarım kesit
const C = {
  T: egri([[3.02, 2.385], [3.18, 2.47], [3.4, 2.6], [3.62, 2.72], [3.9, 2.84], [4.25, 2.935], [4.7, 2.995], [5.2, 3.015], [5.65, 2.985], [6.05, 2.895], [6.4, 2.79], [6.9, 2.665], [7.5, 2.555], [8.1, 2.47], [8.7, 2.4]]),
  w: egri([[3.02, 0.05], [3.18, 0.215], [3.4, 0.315], [3.62, 0.37], [3.9, 0.4], [4.4, 0.418], [5.3, 0.418], [5.9, 0.4], [6.4, 0.36], [7, 0.28], [7.8, 0.18], [8.7, 0.06]]),
  nu: egri([[3.02, 2], [4, 2.15], [5.4, 2.2], [6.4, 2.1], [8.7, 1.9]])
};
const sirt = (s, t) => { const w = C.w(s), M = ustu(s, w) - 0.02, T = C.T(s), a = t * PI / 2, nu = C.nu(s); return [w * Math.pow(Math.sin(a), 2 / nu), M + (T - M) * Math.pow(Math.max(0, Math.cos(a)), 2 / nu)]; };
const KANAT = { yer: u => [u, 1.3 + u * 0.096, 3.72 + u * 0.075 + (u > 4.7 ? Math.pow((u - 4.7) / 0.42, 2) * 0.2 : 0)], kiris: u => kar(2.15, 1.16, Math.min(u, 4.7) / 4.7) - (u > 4.7 ? Math.pow((u - 4.7) / 0.42, 2) * 0.38 : 0), kalin: u => kar(0.32, 0.14, u / 4.7) * (u > 4.7 ? 1 - 0.75 * Math.pow((u - 4.7) / 0.42, 2) : 1), kambur: 0.018 };
const KUYRUK = { yer: u => [u, 2.2 + u * 0.01, 8.72 + u * 0.15 + (u > 1.78 ? Math.pow((u - 1.78) / 0.2, 2) * 0.12 : 0)], kiris: u => kar(1.2, 0.76, Math.min(u, 1.78) / 1.78) - (u > 1.78 ? Math.pow((u - 1.78) / 0.2, 2) * 0.2 : 0), kalin: u => kar(0.13, 0.065, u / 1.98) * (u > 1.78 ? 1 - 0.7 * Math.pow((u - 1.78) / 0.2, 2) : 1) };
const finOn = egri([[2.28, 6.9], [2.42, 7.5], [2.56, 7.98], [2.75, 8.36], [2.95, 8.6], [3.5, 9.06], [3.6, 9.22], [3.65, 9.42]]), finArka = h => 10.4 - (h - 2) * 0.115, dumenOn = h => 9.86 - (h - 2) * 0.13, finK = h => finArka(h) - finOn(h);
const FIN = dikeyKanat(finOn, finK, h => h < 2.95 ? 0.15 : kar(0.15, 0.075, sikis((h - 2.95) / 0.6)) * (h > 3.52 ? 0.6 : 1)), PER = { h: 1.83, s: 0.42, r: 1.2 };

// ================= BOYA =================
const D = 2048;
const RENK = {
  sari: ['#d18f08', 0.29, 0], lacivert: ['#0f1c33', 0.3, 0], beyaz: ['#dcdcd6', 0.32, 0], mat: ['#151618', 0.82, 0], siyah: ['#0f1011', 0.6, 0], lastik: ['#19191a', 0.88, 0], jant: ['#b9bdc0', 0.38, 0.7], krom: ['#cdd0d3', 0.22, 1],
  celik: ['#85898d', 0.42, 0.85], yanik: ['#5e4c3e', 0.5, 0.8], karanlik: ['#050506', 0.95, 0], ic: ['#3a3f44', 0.7, 0], icKoyu: ['#1c1f22', 0.75, 0], zeytin: ['#4a4d2f', 0.85, 0], ten: ['#a87c5c', 0.65, 0], vizor: ['#0a0d12', 0.07, 0.2], kirmizi: ['#a8121c', 0.35, 0], yesil: ['#0f7a3c', 0.3, 0], gri: ['#767c82', 0.45, 0.1], astar: ['#d8d8cf', 0.5, 0], pal: ['#26282b', 0.42, 0.15], isikCam: ['#dfe6ea', 0.08, 0.3], deri: ['#2c241c', 0.75, 0], kemer: ['#6b6a4c', 0.8, 0]
}, AD = Object.keys(RENK), KY = [1010, 1484];
const renkUv = ad => { const i = AD.indexOf(ad); if (i < 0) throw new Error('renk yok: ' + ad); return [(KY[0] + (i % 8) * 44 + 20) / D, 1 - (KY[1] + (i / 8 | 0) * 44 + 20) / D]; };
const ada = (...a) => new Ada(D, ...a), PAN = { w: 0.66, h0: 2.045, h1: 2.445, s0: 3.62, s1: 3.55 };
const ADA = {
  yan: [ada(4, 4, 2040, 430, 0.7, 9.9), ada(4, 440, 2040, 430, 0.7, 9.9, 0, 1, true)], sirt: ada(4, 876, 1240, 170, 3, 8.72), fin: ada(1250, 876, 790, 394, 6.88, 10.48, 3.68, 1.9),
  kanatUst: ada(4, 1052, 1000, 330, 0.2, 5.14), kanatAlt: ada(4, 1388, 1000, 330, 0.2, 5.14), kuyruk: ada(1010, 1276, 460, 200, 0, 2), panel: ada(1480, 1276, 560, 340, -PAN.w / 2, PAN.w / 2, 1, 0), yuz: ada(1480, 1622, 420, 142, 0, 3)
};
// göstergeler: panelde yer (x, 0..1 yükseklik), yarıçap (m)
const SAAT = { hiz: [-0.155, 0.7], ufuk: [-0.035, 0.7], irtifa: [0.085, 0.7], varyo: [-0.155, 0.34], pusula: [-0.035, 0.34], devir: [0.085, 0.34] }, SR = 0.049;
function boya(g, yuz) {
  const r = rastgele(31), P = ([p, m = 0, i = 0]) => `rgb(${Math.round(i * 255)},${Math.round(p * 255)},${Math.round(m * 255)})`;
  const doldur = (renk, is) => { if (yuz && !is) return; g.fillStyle = yuz ? P(is) : renk; g.fill(); }, cizgi = (renk, kal, is) => { if (yuz && !is) return; g.strokeStyle = yuz ? P(is) : renk; g.lineWidth = kal; g.stroke(); }, kare = (x, y, w, h, renk, is) => { if (yuz && !is) return; g.fillStyle = yuz ? P(is) : renk; g.fillRect(x, y, w, h); };
  const yol = l => { g.beginPath(); l.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); }, sik = (l, n = 8) => { const o = []; for (let i = 0; i < l.length - 1; i++) for (let k = 0; k < n; k++) o.push([kar(l[i][0], l[i + 1][0], k / n), kar(l[i][1], l[i + 1][1], k / n)]); o.push(l[l.length - 1]); return o; };
  const yumusak = (l, n = 36) => { const a = egri(l.map((p, i) => [i, p[0]])), b = egri(l.map((p, i) => [i, p[1]])); return Array.from({ length: n + 1 }, (_, i) => [a(i / n * (l.length - 1)), b(i / n * (l.length - 1))]); };
  const vida = (x, y, q = 1.5) => { g.fillStyle = 'rgba(60,36,0,.42)'; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); }, SARI = RENK.sari[0], LAC = RENK.lacivert[0];
  const bayrak = (x, y, w, h) => { kare(x, y, w, h, '#c30f1c', [0.3, 0, 0]); if (yuz) return; const cx = x + w * 0.36, cy = y + h / 2, R = h * 0.27; g.fillStyle = '#f3f3f1'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.fillStyle = '#c30f1c'; g.beginPath(); g.arc(cx + R * 0.27, cy, R * 0.8, 0, 7); g.fill(); g.fillStyle = '#f3f3f1'; g.beginPath(); for (let i = 0; i < 10; i++) { const t = PI + i * PI / 5, e = i % 2 ? R * 0.2 : R * 0.52; g.lineTo(cx + R * 1.18 + Math.cos(t) * e, cy + Math.sin(t) * e); } g.fill(); };
  kare(0, 0, D, D, SARI, [0.29, 0, 0]); g.lineJoin = 'round'; AD.forEach((ad, i) => { const q = RENK[ad]; kare(KY[0] + (i % 8) * 44, KY[1] + (i / 8 | 0) * 44, 42, 42, q[0], [q[1], q[2], 0]); });

  // ----- gövde yanları -----
  for (const a of ADA.yan) a.kirp(g, () => {
    const sh = (s, h) => a.px(s, tYuk(kesit(sikis(s, 0.72, 9.85)), h, N)), st = (s, t) => a.px(s, t), alan = (l, renk, is, n = 8) => { yol(sik(l, n).map(p => sh(...p))); g.closePath(); doldur(renk, is); }, hat = (l, renk, kal, is, n = 8) => { yol(sik(l, n).map(p => sh(...p))); cizgi(renk, kal, is); };
    kare(a.x - 3, a.y - 3, a.g + 6, a.y2 + 6, SARI, [0.29, 0, 0]);
    // karın: beyaz, üstünde lacivert şerit; burundan kuyruğa yükselir
    const cz = yumusak([[0.6, 1.8], [1.6, 1.7], [3, 1.62], [4.6, 1.62], [6, 1.72], [7.4, 1.93], [8.8, 2.14], [10, 2.32]]), kay = d => cz.map(p => [p[0], p[1] + d * (0.55 + 0.45 * sikis((8.6 - p[0]) / 6))]);
    alan([...kay(0), [10, 0.9], [0.6, 0.9]], RENK.beyaz[0], [0.32, 0, 0], 2); alan([...kay(0.115), ...kay(-0.045).reverse()], LAC, [0.3, 0, 0], 2); alan([...kay(-0.085), ...kay(-0.115).reverse()], LAC, [0.3, 0, 0], 2);
    // burnun üstü: göz almasın diye mat siyah
    yol([st(0.6, -0.05), st(3.45, -0.05), ...sik([[3.45, 0.2], [2.4, 0.16], [1.2, 0.13], [0.6, 0.12]]).map(p => st(...p))]); g.closePath(); doldur(RENK.mat[0], [0.85, 0, 0]);
    // kabin kenarı: koyu
    yol([st(3.2, 0.2), st(6.4, 0.2), st(6.4, 0.262), st(3.2, 0.262)]); g.closePath(); doldur('#23272b', [0.6, 0, 0]);
    if (!yuz) {
      const K = 'rgba(52,30,0,.5)', I = 'rgba(52,30,0,.26)'; for (const s of [1.12, 1.95, 2.85, 6.42, 7.35, 8.3, 9.1]) { yol([st(s, 0.1), st(s, 1)]); cizgi(s < 3 ? K : I, 1.4); } hat([[0.74, 1.86], [2.85, 1.98]], K, 1.4); hat([[1.12, 1.5], [2.85, 1.42]], I, 1.2); hat([[3.3, 1.98], [6.4, 1.98]], I, 1.2); hat([[6.42, 2.1], [9.1, 2.18]], I, 1.1); hat([[6.42, 1.62], [8.3, 1.9]], I, 1.1);
      for (const [s0, s1, h] of [[0.8, 2.8, 1.89], [0.8, 2.8, 1.83]]) for (let i = 0; i <= 16; i++) { const s = kar(s0, s1, i / 16), p = sh(s, h + (s - 0.74) * 0.057); vida(p[0], p[1]); } for (const s of [1.09, 1.15, 1.92, 1.98, 2.82, 2.88]) for (let i = 0; i < 9; i++) { const p = st(s, 0.2 + i * 0.085); vida(p[0], p[1], 1.3); }
      for (const [s, h, w, k] of [[2.4, 1.6, 26, 18], [5.2, 1.42, 24, 16], [6.9, 1.8, 30, 20], [7.8, 2.12, 20, 14]]) { const p = sh(s, h); g.strokeStyle = K; g.lineWidth = 1.2; g.strokeRect(p[0] - w / 2, p[1] - k / 2, w, k); }
      // egzoz isi ve yağ izi
      for (let i = 0; i < 26; i++) { const p = sh(1.95 + r() * 0.3, 1.86 + (r() - 0.5) * 0.24), L = (a.ters ? -1 : 1) * (150 + r() * 420), q = g.createLinearGradient(p[0], 0, p[0] + L, 0); q.addColorStop(0, 'rgba(24,20,16,.12)'); q.addColorStop(1, 'rgba(24,20,16,0)'); g.fillStyle = q; g.fillRect(Math.min(p[0], p[0] + L), p[1], Math.abs(L), 3 + r() * 7); }
      for (let i = 0; i < 30; i++) { const p = st(1.2 + r() * 6, 0.82 + r() * 0.17), L = (a.ters ? -1 : 1) * (40 + r() * 150), q = g.createLinearGradient(p[0], 0, p[0] + L, 0); q.addColorStop(0, 'rgba(40,34,26,.16)'); q.addColorStop(1, 'rgba(40,34,26,0)'); g.fillStyle = q; g.fillRect(Math.min(p[0], p[0] + L), p[1], Math.abs(L), 2 + r() * 3); }
      // sayı ve küçük yazılar (düz okunur)
      g.textBaseline = 'middle'; g.textAlign = 'center'; { const p = sh(7.02, 2.16); g.font = '800 82px "Bahnschrift", "Segoe UI", Arial, sans-serif'; g.fillStyle = LAC; g.fillText('42', p[0], p[1]); } g.font = '700 12px "Bahnschrift", Arial, sans-serif'; g.fillStyle = 'rgba(20,24,34,.8)'; for (const [m, s, h] of [['KURTAR', 3.75, 2.07], ['BASMA', 2.35, 2.12], ['YAKIT', 5.2, 1.48]]) { const p = sh(s, h); g.fillText(m, p[0], p[1]); } g.fillStyle = '#b4121d'; { const p = sh(3.75, 2.14); g.beginPath(); g.moveTo(p[0] - 9, p[1] - 7); g.lineTo(p[0] + 9, p[1] - 7); g.lineTo(p[0], p[1] + 7); g.fill(); } g.font = '700 15px "Bahnschrift", Arial, sans-serif'; g.fillStyle = '#b4121d'; { const p = sh(1.5, 2.06); g.fillText('PERVANE', p[0], p[1]); } g.textAlign = 'left';
    }
    // pervane uyarı şeridi
    yol([st(1.03, 0.1), st(1.06, 0.1), st(1.06, 1), st(1.03, 1)]); g.closePath(); doldur('#a8121c', [0.35, 0, 0]);
  });
  // ----- kanopi çerçevesi ve sırt -----
  { const a = ADA.sirt; a.kirp(g, () => { kare(a.x - 3, a.y - 3, a.g + 6, a.y2 + 6, SARI, [0.29, 0, 0]); const x = a.px(6.36, 0)[0]; kare(a.x - 3, a.y - 3, x - a.x + 3, a.y2 + 6, '#23272b', [0.5, 0, 0]); if (!yuz) for (const s of [6.42, 7.35, 8.05]) { yol([a.px(s, 0), a.px(s, 1)]); cizgi('rgba(52,30,0,.4)', 1.4); } }); }
  // ----- dikey kuyruk: bayrak -----
  { const a = ADA.fin, p = (s, h) => a.px(s, h); a.kirp(g, () => { kare(a.x - 3, a.y - 3, a.g + 6, a.y2 + 6, SARI, [0.29, 0, 0]); const q = p(9.0, 3.13), e = p(9.0 + 0.82, 3.13 - 0.55); bayrak(q[0], q[1], e[0] - q[0], e[1] - q[1]); yol([p(9.1, 3.69), p(10.6, 3.69), p(10.6, 3.5), p(9.1, 3.5)]); g.closePath(); doldur(LAC, [0.3, 0, 0]); yol([p(6.8, 2.36), p(10.6, 2.36), p(10.6, 1.85), p(6.8, 1.85)]); g.closePath(); doldur(LAC, [0.3, 0, 0]);
    if (!yuz) { yol([p(dumenOn(1.98), 1.98), p(dumenOn(3.52), 3.52), p(finArka(3.52), 3.52)]); cizgi('rgba(30,18,0,.75)', 2.6); yol([p(8.55, 2.95), p(9.7, 2.95)]); cizgi('rgba(52,30,0,.35)', 1.3); for (let i = 0; i < 9; i++) { const v = p(dumenOn(2.3 + i * 0.14) - 0.05, 2.3 + i * 0.14); vida(v[0], v[1]); } yol([p(10.22, 2.3), p(10.17, 2.75), p(finArka(2.75), 2.75)]); cizgi('rgba(30,18,0,.6)', 1.6); } }); }
  // ----- kanat -----
  for (const [a, ust] of [[ADA.kanatUst, 1], [ADA.kanatAlt, 0]]) a.kirp(g, () => {
    const p = (u, c) => a.px(u, c), L = (l, renk, kal) => { yol(l.map(q => p(...q))); cizgi(renk, kal); }; kare(a.x - 3, a.y - 3, a.g + 6, a.y2 + 6, ust ? SARI : RENK.beyaz[0], [0.31, 0, 0]);
    for (const [u0, u1] of [[4.08, 4.3], [4.4, 4.46]]) { const x = p(u0, 0)[0]; kare(x, a.y - 3, p(u1, 0)[0] - x, a.y2 + 6, LAC, [0.3, 0, 0]); } if (!ust) { const x = p(4.46, 0)[0]; kare(x, a.y - 3, 400, a.y2 + 6, SARI, [0.29, 0, 0]); }
    if (ust) { const x = p(0.5, 0)[0]; kare(x, p(0, 0.12)[1], p(0.95, 0)[0] - x, p(0, 0.72)[1] - p(0, 0.12)[1], '#1b1c1e', [0.9, 0, 0]); }
    if (!yuz) { const K = 'rgba(40,24,0,.72)', I = 'rgba(40,24,0,.28)'; L([[0.52, 1], [0.52, 0.735], [2.76, 0.735], [2.76, 1]], K, 2.4); L([[2.8, 1], [2.8, 0.735], [4.66, 0.735], [4.66, 1]], K, 2.4); for (const u of [1.15, 1.75, 2.35, 3, 3.6, 4.6]) L([[u, 0], [u, 0.735]], I, 1.2); L([[0.5, 0.28], [4.7, 0.28]], I, 1.2); L([[0.5, 0.5], [4.7, 0.5]], I, 1.1); L([[3.5, 1], [3.5, 0.9], [4.1, 0.9], [4.1, 1]], K, 1.6);
      for (let i = 0; i < 46; i++) for (const c of [0.27, 0.72]) { const v = p(0.6 + i * 0.09, c); vida(v[0], v[1], 1.2); } if (ust) { const v = p(1.45, 0.2); g.beginPath(); g.arc(v[0], v[1], 11, 0, 7); g.strokeStyle = K; g.lineWidth = 1.6; g.stroke(); } else { L([[1.0, 0.33], [1.62, 0.33], [1.62, 0.62], [1.0, 0.62], [1.0, 0.33]], K, 1.8); }
      for (let i = 0; i < 20; i++) { const v = p(0.6 + r() * 3.6, 0.1 + r() * 0.6); g.fillStyle = 'rgba(60,40,10,.05)'; g.fillRect(v[0], v[1], 30 + r() * 70, 20 + r() * 40); } }
  });
  // ----- yatay kuyruk -----
  { const a = ADA.kuyruk, p = (u, c) => a.px(u, c); a.kirp(g, () => { kare(a.x - 3, a.y - 3, a.g + 6, a.y2 + 6, SARI, [0.29, 0, 0]); const x = p(1.5, 0)[0]; kare(x, a.y - 3, p(1.62, 0)[0] - x, a.y2 + 6, LAC, [0.3, 0, 0]); if (!yuz) { yol([p(0.2, 1), p(0.2, 0.58), p(1.76, 0.58), p(1.76, 1)]); cizgi('rgba(40,24,0,.72)', 2.2); yol([p(0.9, 0.05), p(0.9, 0.58)]); cizgi('rgba(40,24,0,.3)', 1.2); yol([p(0.5, 1), p(0.5, 0.86), p(1.1, 0.86), p(1.1, 1)]); cizgi('rgba(40,24,0,.6)', 1.5); } }); }
  // ----- gösterge paneli -----
  { const a = ADA.panel, M = a.g / PAN.w, p = (x, y) => a.px(x, y); a.kirp(g, () => {
    kare(a.x - 3, a.y - 3, a.g + 6, a.y2 + 6, '#24282c', [0.7, 0, 0]); if (!yuz) { for (let i = 0; i < 700; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.013)' : 'rgba(0,0,0,.06)'; g.fillRect(a.x + r() * a.g, a.y + r() * a.y2, 3 + r() * 8, 2); } g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 2; g.strokeRect(a.x + 32, a.y + 14, 322, 312); g.strokeRect(a.x + 366, a.y + 14, 180, 312); }
    const kadran = (x, y, R, n, b, etiket, ad, yay) => { g.beginPath(); g.arc(x, y, R + 5, 0, 7); doldur('#5a6066', [0.4, 0.6, 0]); g.beginPath(); g.arc(x, y, R + 1.5, 0, 7); doldur('#08090a', [0.3, 0, 0.02]); if (yay) { g.beginPath(); g.arc(x, y, R - 3, yay[0], yay[1]); cizgi('#2f8a48', 4, [0.4, 0, 0.12]); } for (let i = 0; i <= n; i++) { const t = -PI / 2 - 2.4 + i / n * 4.8, k = i % b === 0; g.beginPath(); g.moveTo(x + Math.cos(t) * (R - 1), y + Math.sin(t) * (R - 1)); g.lineTo(x + Math.cos(t) * (R - (k ? 10 : 6)), y + Math.sin(t) * (R - (k ? 10 : 6))); cizgi('#e9e8df', k ? 2.2 : 1.1, [0.4, 0, k ? 0.5 : 0.3]); if (k && etiket) { const m = String(etiket(i / b)), X = x + Math.cos(t) * (R - 18), Y = y + Math.sin(t) * (R - 18); g.font = `700 ${R > 30 ? 11 : 8}px "Bahnschrift", Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = yuz ? P([0.4, 0, 0.5]) : '#e9e8df'; g.fillText(m, X, Y); } } if (ad) { g.font = '700 8px "Bahnschrift", Arial, sans-serif'; g.textAlign = 'center'; g.fillStyle = yuz ? P([0.4, 0, 0.25]) : '#b9b8ae'; g.fillText(ad, x, y + R * 0.42); } };
    const R = SR * M - 2, q = ad => p(...SAAT[ad]); kadran(...q('hiz'), R, 24, 4, i => i * 100, 'km/sa', [-PI / 2 - 1.5, 0.6]); kadran(...q('irtifa'), R, 40, 4, i => i, 'x100 m'); kadran(...q('varyo'), R, 24, 4, i => [30, 20, 10, 0, 10, 20, 30][i], 'm/sn'); kadran(...q('devir'), R, 20, 4, i => i * 20, '% GÜÇ', [0, 1.4]); for (const ad of ['ufuk', 'pusula']) kadran(...q(ad), R, 1, 1, null, '');
    // motor saatleri, telsiz, ikaz lambaları
    [['YAĞ', 0.185, 0.84], ['ISI', 0.255, 0.84], ['YAKIT', 0.185, 0.6], ['VOLT', 0.255, 0.6]].forEach(([ad, x, y], i) => { const c = p(x, y); kadran(c[0], c[1], 24, 10, 5, null, ad, [-1, 1]); const t = -2.4 + i * 0.7; g.beginPath(); g.moveTo(c[0], c[1]); g.lineTo(c[0] + Math.cos(t) * 18, c[1] + Math.sin(t) * 18); cizgi('#f2f1e8', 2.2, [0.4, 0, 0.5]); });
    { const c = p(0.16, 0.42); kare(c[0], c[1], 104, 40, '#0c0d0e', [0.4, 0, 0]); kare(c[0] + 8, c[1] + 8, 88, 22, '#1a1206', [0.2, 0, 0.12]); g.font = '700 17px "Bahnschrift", Arial, sans-serif'; g.textAlign = 'center'; g.fillStyle = yuz ? P([0.3, 0, 0.9]) : '#e0a03a'; g.fillText('123.450', c[0] + 52, c[1] + 20); for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(c[0] + 18 + i * 34, c[1] + 62, 9, 0, 7); doldur('#0c0d0e', [0.4, 0, 0]); g.beginPath(); g.arc(c[0] + 18 + i * 34, c[1] + 62, 5, 0, 7); doldur('#7e8488', [0.4, 0.6, 0]); } }
    { const c = p(-0.31, 0.86); ['YAĞ', 'ISI', 'YAKIT', 'ELEKT.', 'KANOPİ', 'TAKIM'].forEach((m, i) => { kare(c[0] - 2, c[1] + i * 40, 40, 26, '#0c0d0e', [0.4, 0, 0]); g.font = '700 9px "Bahnschrift", Arial, sans-serif'; g.textAlign = 'center'; g.fillStyle = yuz ? P([0.4, 0, 0.1]) : '#6e5a26'; g.fillText(m, c[0] + 18, c[1] + 13 + i * 40); }); }
    g.textAlign = 'left'; }); }
  // ----- yapay ufuk ve pusula kartı (dönen yüzler) -----
  { const a = ADA.yuz, y = a.y + 71; a.kirp(g, () => { kare(a.x - 3, a.y - 3, a.g + 6, a.y2 + 6, '#08090a', [0.4, 0, 0]); const x = a.x + 70; kare(a.x, a.y, 140, 71, '#2f78b8', [0.4, 0, 0.12]); kare(a.x, y, 140, 71, '#5f3d20', [0.4, 0, 0.05]); kare(a.x, y - 2, 140, 4, '#f2f2ec', [0.4, 0, 0.6]); for (const [d, w] of [[-34, 22], [-17, 12], [17, 12], [34, 22]]) kare(x - w, y + d - 1, w * 2, 2.4, '#f2f2ec', [0.4, 0, 0.5]);
    const X = a.x + 210; for (let i = 0; i < 36; i++) { const t = -PI / 2 + i * PI / 18, k = i % 3 === 0; g.beginPath(); g.moveTo(X + Math.cos(t) * 66, y + Math.sin(t) * 66); g.lineTo(X + Math.cos(t) * (k ? 54 : 60), y + Math.sin(t) * (k ? 54 : 60)); cizgi('#e9e8df', k ? 3 : 1.6, [0.4, 0, 0.4]); } for (let i = 0; i < 12; i++) { g.save(); g.translate(X, y); g.rotate(i * PI / 6); g.font = `700 ${i % 3 ? 14 : 20}px "Bahnschrift", Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = yuz ? P([0.4, 0, 0.5]) : i % 3 ? '#e9e8df' : '#f0a93a'; g.fillText(['K', 3, 6, 'D', 12, 15, 'G', 21, 24, 'B', 30, 33][i], 0, -42); g.restore(); } g.textAlign = 'left'; }); }
}

// ================= AĞ =================
const TAM = [0.72, 0.76, 0.85, 1, 1.2, 1.45, 1.75, 2.1, 2.45, 2.8, 3.1, 3.3, 3.6, 4, 4.5, 4.95, 5.4, 5.85, 6.1, 6.3, 6.6, 7, 7.5, 8, 8.5, 9, 9.45, 9.85], AZ = [0.72, 0.85, 1.4, 2.4, 3.3, 4.6, 6.3, 7.5, 8.7, 9.85];
const CAM = [3.02, 3.09, 3.18, 3.3, 3.45, 3.62, 3.78, 3.86, 4.05, 4.25, 4.5, 4.8, 4.92, 5, 5.25, 5.5, 5.75, 6, 6.18, 6.3, 6.42, 6.6, 6.9, 7.3, 7.8, 8.3, 8.7], CAZ = [3.02, 3.3, 3.78, 4.5, 5.25, 6.05, 6.42, 7.3, 8.7];
const cerceve = s => s < 3.1 || s >= 3.77 && s < 3.86 || s >= 4.91 && s < 5 || s >= 6.17;
function govdeKur(o, sd, cam) {
  const S = sd ? AZ : TAM, adim = sd ? 3 : 1, J = Array.from({ length: N / adim + 1 }, (_, j) => j * adim), SC = sd ? CAZ : CAM, MC = sd ? 4 : 12;
  for (const yan of [0, 1]) {
    const x = yan ? 1 : -1, P = S.map(s => { const k = kesit(s); return J.map(j => { const p = nokta(k, j / N); return V3(x * p[0], p[1], s); }); }); o.izgara(P, { ters: !yan, simetrik: true, bolge: (i, j) => !sd && S[i] >= ACIK[0] - 0.01 && S[i + 1] <= ACIK[1] + 0.01 && J[j] < JA ? null : '', uv: (i, j) => ADA.yan[yan].uv(S[i], J[j] / N) });
    const Q = SC.map(s => Array.from({ length: MC + 1 }, (_, j) => { const p = sirt(s, j / MC); return V3(x * p[0], p[1], s); })), camMi = (i, j) => sd ? SC[i] < 6 : !cerceve(SC[i]) && (j + 1) / MC <= 0.93;
    o.izgara(Q, { ters: !yan, simetrik: true, bolge: (i, j) => camMi(i, j) ? sd ? 'cam' : null : '', uv: (i, j, bl) => bl === 'cam' ? renkUv('vizor') : ADA.sirt.uv(SC[i], j / MC) }); cam?.izgara(Q, { ters: !yan, simetrik: true, bolge: (i, j) => camMi(i, j) ? '' : null, uv: (i, j) => [SC[i], j / MC] });
    // çerçevenin iç yüzü: kokpitten bakınca kemerler görünür
    if (!sd) o.izgara(SC.map(s => Array.from({ length: MC + 1 }, (_, j) => { const p = sirt(s, j / MC); return V3(x * p[0] * 0.965, p[1] - 0.014, s); })), { ters: !!yan, simetrik: true, bolge: (i, j) => !camMi(i, j) && SC[i] < 6.3 ? '' : null, uv: () => renkUv('icKoyu') });
  }
  // kaportanın önü, göbek konisi
  const n = sd ? 8 : 24, on = r => Array.from({ length: n + 1 }, (_, j) => { const t = j / n * 2 * PI; return V3(Math.sin(t) * r, PER.h + Math.cos(t) * r, 0.735); }); o.izgara([on(0.31), on(0.2)], { uv: () => renkUv('icKoyu'), kapali: true, ters: true });
}
/** Pal: kökten uca burulur; uç sarı, önünde gümüş aşınma şeridi */
function pervaneKur(o, K) {
  const sd = !K, m = V3(0, PER.h, 0), n = sd ? 8 : 24, lac = renkUv('lacivert'), kr = renkUv('krom'); if (K) o.kemik = K.pervane; o.donel(m, [[0, 0.003], [0.02, 0.05], [0.07, 0.11], [0.16, 0.18], [0.3, 0.245], [0.45, 0.285], [0.62, 0.302], [0.68, 0.3]].filter((_, i) => !sd || i % 2 === 0 || i === 7), n, (i, j, bl) => bl === 'u' ? kr : lac, { bolge: i => i < 2 && !sd ? 'u' : 'g' });
  const R = [0.2, 0.32, 0.5, 0.72, 0.92, 1.06, 1.14, PER.r], W = egri([[0.2, 0.055], [0.35, 0.075], [0.6, 0.115], [0.85, 0.12], [1.05, 0.105], [1.15, 0.082], [1.2, 0.03]]), KL = egri([[0.2, 0.05], [0.4, 0.03], [0.8, 0.014], [1.2, 0.006]]), A = egri([[0.2, 0.62], [0.5, 0.85], [0.8, 1.05], [1.2, 1.22]]);
  if (K) o.kemik = K.pal; if (!sd) for (let b = 0; b < 5; b++) { const t0 = b / 5 * 2 * PI, e = new THREE.Vector3(Math.sin(t0), Math.cos(t0), 0), y = new THREE.Vector3(Math.cos(t0), -Math.sin(t0), 0); const P = yz => R.map(r => [-1, -0.62, 0.2, 1].map((c, q) => { const w = W(r), a = A(r), d = yz * KL(r) * [0, 0.9, 1, 0][q] * 0.5; return m.clone().addScaledVector(e, r).addScaledVector(y, c * w * Math.sin(a) - d * Math.cos(a)).add(new THREE.Vector3(0, 0, PER.s + c * w * Math.cos(a) + d * Math.sin(a))); })), uv = (i, j, bl) => renkUv(bl), bolge = (i, j) => R[i] >= 1.05 ? R[i] >= 1.13 ? 'beyaz' : 'sari' : j === 0 && i > 1 ? 'celik' : 'pal'; o.izgara(P(1), { uv, bolge }); o.izgara(P(-1), { uv, bolge, ters: true }); o.boru(m.clone().addScaledVector(e, 0.12).setZ(m.z + PER.s), m.clone().addScaledVector(e, 0.33).setZ(m.z + PER.s), 0.052, 0.04, 8, renkUv('pal'), false); }
}
const CS = [0, 0.008, 0.028, 0.07, 0.15, 0.3, 0.5, 1], CA = [0, 0.12, 0.45, 1];
function kanatKur(o, sd, K) {
  const sr = renkUv('sari'), lc = renkUv('lacivert');
  for (const [i, x] of [[0, -1], [1, 1]]) {
    const uv = (u, c, ust) => ADA[ust ? 'kanatUst' : 'kanatAlt'].uv(u, c), W = { yan: x, uv }, ku = { yan: x, uv: (u, c) => ADA.kuyruk.uv(u, c) };
    if (sd) { kanat(o, V3, KANAT, { ...W, us: [0.25, 4.7, 5, 5.12], cs: CA, uc: sr }); kanat(o, V3, KUYRUK, { ...ku, us: [0, 1.78, 1.98], cs: CA, uc: sr }); continue; }
    o.kemik = 0; const m = () => 0.735, h = () => 0.7385; kanat(o, V3, KANAT, { ...W, us: [0.22, 0.51], cs: CS, uc: sr }); kanat(o, V3, KANAT, { ...W, us: [0.51, 1.3, 2.1, 2.9, 3.8, 4.67], cs: CS, b: m, arkaKapak: renkUv('icKoyu') }); kanat(o, V3, KANAT, { ...W, us: [4.67, 4.8, 4.92, 5.02, 5.08, 5.12], cs: [0, 0.02, 0.08, 0.25, 0.55, 1], uc: sr });
    const c2 = [0, 0.05, 0.2, 0.55, 1]; o.kemik = K.flap[i]; kanat(o, V3, KANAT, { ...W, us: [0.53, 1.6, 2.75], cs: c2, a: h, onKapak: sr, uc: sr }); o.kemik = K.kanatcik[i]; kanat(o, V3, KANAT, { ...W, us: [2.81, 3.7, 4.65], cs: c2, a: h, onKapak: sr, uc: sr }); o.kemik = 0;
    // kanat dibi dolgusu
    damla(o, V3, [[x * 0.36, 1.35, 3.56, 0.01], [x * 0.38, 1.34, 3.85, 0.1, 0.07], [x * 0.42, 1.35, 4.3, 0.17, 0.13], [x * 0.41, 1.35, 5.2, 0.15, 0.12], [x * 0.35, 1.36, 5.85, 0.11, 0.09], [x * 0.27, 1.4, 6.45, 0.01]], 10, renkUv('beyaz'));
    // kanat ucu lambası, hız ölçer (sol)
    damla(o, V3, [[x * 5.02, 1.785, 4.12, 0.004], [x * 5.05, 1.785, 4.2, 0.028], [x * 5.05, 1.785, 4.32, 0.028], [x * 5.03, 1.785, 4.42, 0.004]], 6, renkUv(x < 0 ? 'kirmizi' : 'yesil')); if (x < 0) { o.boru(V3(-3.4, 1.63, 4.16), V3(-3.4, 1.49, 3.98), 0.016, 0.014, 6, renkUv('celik'), false); o.boru(V3(-3.4, 1.49, 4.0), V3(-3.4, 1.49, 3.62), 0.014, 0.01, 6, renkUv('celik')); }
    // yatay kuyruk
    const cs = [0, 0.015, 0.06, 0.18, 0.5, 1]; kanat(o, V3, KUYRUK, { ...ku, us: [0, 0.2], cs, uc: sr }); kanat(o, V3, KUYRUK, { ...ku, us: [0.2, 0.9, 1.76], cs, b: () => 0.58, arkaKapak: renkUv('icKoyu') }); kanat(o, V3, KUYRUK, { ...ku, us: [1.76, 1.86, 1.94, 1.98], cs, uc: sr }); o.kemik = K.kuyruk[i]; kanat(o, V3, KUYRUK, { ...ku, us: [0.215, 1, 1.75], cs: [0, 0.08, 0.4, 1], a: () => 0.584, onKapak: sr, uc: sr }); o.kemik = 0;
  }
  const f = { dikey: true, uv: (h, c) => ADA.fin.uv(finOn(h) + finK(h) * c, h) }, b = h => (dumenOn(h) - finOn(h)) / finK(h); if (sd) { kanat(o, V3, FIN, { ...f, us: [2.28, 2.56, 2.95, 3.6], cs: CA, uc: lc }); return; }
  const cs = [0, 0.012, 0.045, 0.12, 0.3, 0.6, 1]; kanat(o, V3, FIN, { ...f, us: [2.28, 2.42, 2.56, 2.75, 2.95, 3.25, 3.52], cs, b, arkaKapak: lc }); kanat(o, V3, FIN, { ...f, us: [3.52, 3.58, 3.62, 3.65], cs, uc: lc });
  // dümen gövdenin arkasını da kapatır
  o.kemik = K.dumen; kanat(o, V3, dikeyKanat(dumenOn, h => finArka(h) - dumenOn(h), h => kar(0.13, 0.075, sikis((h - 2) / 1.5))), { dikey: true, us: [1.98, 2.35, 2.9, 3.505], cs: [0, 0.06, 0.4, 1], uv: (h, c) => ADA.fin.uv(kar(dumenOn(h), finArka(h), c), h), a: () => 0.012, onKapak: lc, uc: lc }); o.kemik = 0;
  bicak(o, V3, 0, 8.3, 1.76, 1.5, 0.95, 0.5, 0.42, lc, 0.03);
}
function ayrintiKur(o, K) {
  const ya = renkUv('yanik'), kr = renkUv('karanlik'), by = renkUv('beyaz'), si = renkUv('siyah');
  // egzoz boruları: gövdeden çıkar, geriye döner
  for (const x of [-1, 1]) { const L = [[0.36, 1.86, 1.42, 0.095], [0.45, 1.865, 1.5, 0.098], [0.52, 1.865, 1.62, 0.092], [0.56, 1.865, 1.78, 0.085], [0.585, 1.865, 1.96, 0.082]], yon = [[1, 0.35], [0.85, 0.6], [0.5, 0.86], [0.26, 0.97], [0.16, 0.99]], n = 12, H = (k, d = 1, ds = 0) => { const [X, h, s, r] = L[k], [a, b] = yon[k]; return Array.from({ length: n + 1 }, (_, j) => { const t = j / n * 2 * PI, e = Math.sin(t) * r * d; return V3(x * (X + b * e + a * ds), h + Math.cos(t) * r * d * 1.15, s - a * e + b * ds); }); }; o.izgara([0, 1, 2, 3, 4].map(k => H(k)), { uv: () => ya, kapali: true, ters: x < 0 }); o.izgara([H(4), H(4, 0.84, 0.002), H(4, 0.8, -0.12)], { uv: (i, j, bl) => bl === '1' ? kr : ya, kapali: true, ters: x < 0, bolge: i => String(i) }); const d = H(4, 0.81, -0.11).slice(0, n); o.yuz(x > 0 ? d.reverse() : d, kr); }
  // çene altındaki hava alığı
  { const Q = [[0.8, 0.17, 1.35, 1.6], [0.84, 0.19, 1.325, 1.6], [1.0, 0.205, 1.29, 1.6], [1.4, 0.21, 1.215, 1.5], [1.9, 0.19, 1.16, 1.45], [2.4, 0.12, 1.165, 1.4], [2.7, 0.03, 1.18, 1.3]], h = ([s, w, b, t], d = 1) => Array.from({ length: 13 }, (_, j) => { const a = (j / 12 - 0.5) * PI; return V3(-Math.sin(a) * w * d, kar(t, b, Math.pow(Math.max(0, Math.cos(a)), 0.6) * d), s); }); o.izgara(Q.map(q => h(q)), { uv: () => by }); const a = h(Q[0]), b = h([0.81, 0.17, 1.35, 1.6], 0.86), c = h([1.05, 0.17, 1.35, 1.6], 0.8); o.izgara([a, b, c], { uv: (i, j, bl) => renkUv(bl === '0' ? 'celik' : 'karanlik'), ters: true, bolge: i => String(i) }); o.yuz(c.slice().reverse(), kr); o.yuz(c.slice(), kr); }
  // antenler, kuyruk lambası, basamak
  bicak(o, V3, 0, 6.95, 2.64, 2.86, 0.2, 0.1, 0.12, by, 0.01); bicak(o, V3, 0, 5.6, 1.17, 0.98, 0.18, 0.1, 0.1, by, 0.01); damla(o, V3, [[0, 2.5, 7.7, 0.004], [0, 2.53, 7.74, 0.035], [0, 2.53, 7.82, 0.035], [0, 2.5, 7.88, 0.004]], 8, renkUv('kirmizi'));
  o.boru(V3(-0.42, 1.3, 5.75), V3(-0.62, 0.98, 5.8), 0.014, 0.014, 5, si); o.boru(V3(-0.52, 0.98, 5.8), V3(-0.74, 0.98, 5.8), 0.016, 0.016, 5, si);
  // karındaki hava freni levhası
  o.kemik = K.fren; const y = s => G.B(s) - 0.012, S = [4.95, 5.25, 5.6]; o.izgara(S.map(s => [V3(-0.26, y(s), s), V3(0.26, y(s), s)]), { uv: () => by, ters: true }); o.izgara(S.map(s => [V3(-0.26, y(s) + 0.012, s), V3(0.26, y(s) + 0.012, s)]), { uv: () => renkUv('kirmizi') }); o.kemik = 0;
}
function takimKur(o, K) {
  const L = { lastik: renkUv('lastik'), jant: renkUv('jant'), koyu: renkUv('siyah'), n: 20, delik: 6 }, by = renkUv('astar'), kr = renkUv('krom'), kn = renkUv('karanlik'), n = 10;
  for (const [i, x] of [[0, -1], [1, 1]]) {
    const X = x * 1.42; o.kemik = K.ana[i]; o.boru(V3(X, 1.3, 4.86), V3(X, 0.72, 4.88), 0.05, 0.046, n, by); o.boru(V3(X, 0.72, 4.88), V3(X, 0.44, 4.89), 0.032, 0.032, n, kr); o.boru(V3(X, 0.46, 4.87), V3(X, 0.27, 5.0), 0.034, 0.03, 8, by); o.boru(V3(X - x * 0.02, 0.27, 5.0), V3(X + x * 0.13, 0.27, 5.0), 0.024, 0.024, 7, kr); o.boru(V3(X, 0.9, 4.87), V3(X - x * 0.42, 1.24, 4.86), 0.022, 0.022, 6, by); o.boru(V3(X + 0.03, 1.2, 4.93), V3(X + 0.03, 0.34, 5.0), 0.008, 0.008, 4, renkUv('siyah'), false);
    const g = [[1.27, 4.7, 5.06], [0.95, 4.72, 5.06], [0.6, 4.76, 5.08], [0.4, 4.82, 5.06]], P = d => g.map(([h, a, b], q) => [a, (a + b) / 2, b].map((s, z) => V3(X + x * (0.055 + q * 0.014 + d + (z === 1 ? 0.012 : 0)), h, s))); o.izgara(P(0.012), { uv: () => by, ters: x > 0 }); o.izgara(P(0), { uv: () => renkUv('gri'), ters: x < 0 });
    o.kemik = K.anaTeker[i]; teker(o, V3(X + x * 0.02 - x * 0.005, 0.27, 5.0), 0.27, 0.17, L); o.kemik = K.kuyu; o.yuz([[0.98, 4.68], [1.52, 4.7], [1.52, 5.08], [0.98, 5.14]].map(([a, s]) => V3(x * a, 1.3 + a * 0.096 - KANAT.kalin(a) * 0.5 - 0.006, s))[x > 0 ? 'slice' : 'reverse'](), kn);
  }
  o.kemik = K.burun; o.boru(V3(0, 1.3, 2.2), V3(0, 0.66, 2.12), 0.045, 0.04, n, by); o.boru(V3(0, 0.66, 2.12), V3(0, 0.48, 2.1), 0.03, 0.03, n, kr); for (const x of [-1, 1]) { o.boru(V3(x * 0.02, 0.5, 2.1), V3(x * 0.085, 0.43, 2.08), 0.018, 0.018, 6, by); o.boru(V3(x * 0.085, 0.44, 2.08), V3(x * 0.085, 0.22, 2.02), 0.019, 0.016, 6, by); } o.boru(V3(-0.1, 0.22, 2.02), V3(0.1, 0.22, 2.02), 0.018, 0.018, 6, kr); o.boru(V3(0, 0.8, 2.13), V3(0, 1.25, 2.62), 0.02, 0.02, 6, by); o.boru(V3(0, 0.92, 2.1), V3(0, 0.92, 2.045), 0.045, 0.058, 10, kr); o.boru(V3(0, 0.92, 2.045), V3(0, 0.92, 2.04), 0.052, 0.052, 10, renkUv('isikCam'));
  o.kemik = K.burunTeker; teker(o, V3(0, 0.22, 2.02), 0.22, 0.13, { ...L, n: 18 }); o.kemik = K.kuyu; o.yuz([[-0.13, 1.95], [0.13, 1.95], [0.13, 2.95], [-0.13, 2.95]].map(([x, s]) => V3(x, Math.min(1.158, G.B(s) - 0.012), s)), kn);
  for (const [i, x] of [[0, -1], [1, 1]]) { o.kemik = K.burunKapak[i]; const A = [1.97, 2.45, 2.93].map(s => [V3(x * 0.135, 1.17, s), V3(x * 0.15, 0.98, s)]), B = A.map(r => r.map(p => p.clone().setX(p.x - x * 0.012))); o.izgara(A, { uv: () => by, ters: x < 0 }); o.izgara(B, { uv: () => renkUv('gri'), ters: x > 0 }); } o.kemik = 0;
}
function pilotKur(o, K) {
  const ig = renkUv('ic'), ik = renkUv('icKoyu'), si = renkUv('mat'), zy = renkUv('zeytin'), by = renkUv('beyaz'), kg = renkUv('gri'), viz = renkUv('vizor'), S = [3.3, 3.6, 4, 4.5, 4.95, 5.4, 5.85, 6.3];
  // tekne: kabin açıklığının kenarından tabana
  for (const x of [-1, 1]) o.izgara(S.map(s => { const k = nokta(kesit(s), JA / N); return [V3(x * k[0], k[1], s), V3(x * k[0] * 1.02, 1.95, s), V3(x * k[0], 1.5, s)]; }), { uv: (i, j, bl) => bl === '0' ? ig : ik, ters: x > 0, bolge: (i, j) => String(j) }); o.izgara(S.map(s => [V3(-0.4, 1.5, s), V3(0.4, 1.5, s)]), { uv: () => ik }); o.yuz([V3(-0.4, 1.5, 6.29), V3(0.4, 1.5, 6.29), V3(0.36, 2.44, 6.29), V3(-0.36, 2.44, 6.29)], ik); o.yuz([V3(-0.4, 1.5, 3.31), V3(-0.36, 2.36, 3.31), V3(0.36, 2.36, 3.31), V3(0.4, 1.5, 3.31)], ik);
  // yan konsollar
  for (const x of [-1, 1]) { o.kutu(V3(x * 0.32, 2.02, 4.35), 0.13, 0.07, 1.0, ik); o.kutu(V3(x * 0.32, 2.02, 5.6), 0.13, 0.07, 0.9, ik); } o.kutu(V3(-0.29, 2.11, 4.02), 0.025, 0.11, 0.03, kg); o.kutu(V3(-0.29, 2.18, 4.02), 0.045, 0.045, 0.06, si);
  for (const [i, d] of [[0, 0], [1, 1.32]]) {
    // gösterge paneli ve siperliği
    const X = PAN.w / 2, y0 = PAN.h0 + i * 0.08, y1 = PAN.h1 + i * 0.08, s0 = PAN.s0 + d, s1 = PAN.s1 + d; { const xs = [-1, -0.9, -0.75, -0.5, 0, 0.5, 0.75, 0.9, 1].map(q => q * X), ust = x => y1 + 0.034 - 0.1 * Math.abs(x / 0.365) ** 3, H = xs.map(x => [y0, Math.min(y1, ust(x)), ust(x)]); o.izgara([0, 1, 2].map(k => xs.map((x, j) => V3(x, H[j][k], kar(s0, s1, (H[j][k] - y0) / (y1 - y0))))), { uv: (a, b) => ADA.panel.uv(xs[b], Math.min(0.998, (H[b][a] - y0) / (y1 - y0))), ters: true }); } o.izgara([[V3(-X, y0, s0), V3(X, y0, s0)], [V3(-X, y0 - 0.25, s0 + 0.06), V3(X, y0 - 0.25, s0 + 0.06)]], { uv: () => ik });
    o.izgara([[s1 - 0.32 + i * 0.1, 0.2 + i * 0.12, -0.02], [s1 - 0.1, 0.33, 0.035], [s1 + 0.07, 0.365, 0.045], [s1 + 0.075, 0.365, 0.03]].map(([s, w, h]) => Array.from({ length: 11 }, (_, j) => { const t = (j / 10 - 0.5) * 2; return V3(t * w, y1 + h - 0.1 * Math.abs(t) ** 3, s); })), { uv: () => si }); o.izgara([[s1 + 0.074, 0.03], [s1 - 0.02, 0.01]].map(([s, h]) => Array.from({ length: 11 }, (_, j) => { const t = (j / 10 - 0.5) * 2; return V3(t * 0.363, y1 + h - 0.1 * Math.abs(t) ** 3, s); })), { uv: () => si });
    // koltuk ve lövye
    const q = d, u = i * 0.1; o.kutu(V3(0, 1.86 + u, 4.42 + q), 0.4, 0.12, 0.42, renkUv('deri')); o.kutu(V3(0, 2.2 + u, 4.68 + q), 0.38, 0.62, 0.1, kg); o.kutu(V3(0, 2.6 + u, 4.7 + q), 0.25, 0.2, 0.1, si); o.boru(V3(0, 1.6, 4.02 + q), V3(0, 1.98 + u, 4.08 + q), 0.014, 0.014, 6, kg); o.boru(V3(0, 1.98 + u, 4.08 + q), V3(0, 2.09 + u, 4.06 + q), 0.022, 0.026, 8, si);
    // pilot
    o.kemik = K.pilot[i]; const Y = (x, h, s) => V3(x, h + u, s + q); kapsul(o, Y(0, 2.02, 4.5), Y(0, 2.34, 4.55), 0.155, 0.145, 10, zy); kapsul(o, Y(-0.125, 2.37, 4.54), Y(0.125, 2.37, 4.54), 0.07, 0.07, 8, zy); for (const x of [-1, 1]) { kapsul(o, Y(x * 0.19, 2.34, 4.53), Y(x * 0.255, 2.12, 4.38), 0.058, 0.05, 8, zy); kapsul(o, Y(x * 0.255, 2.12, 4.38), x > 0 ? Y(0.03, 2.05, 4.12) : Y(-0.27, 2.1, 4.1), 0.048, 0.036, 8, zy); kapsul(o, Y(x * 0.1, 1.98, 4.38), Y(x * 0.13, 2.0, 4.02), 0.08, 0.066, 8, zy); o.kutu(Y(x * 0.085, 2.26, 4.395), 0.035, 0.2, 0.02, renkUv('kemer')); }
    const m = Y(0, 2.585, 4.49); o.donel(m, Array.from({ length: 11 }, (_, z) => { const t = z / 10 * PI; return [-Math.cos(t) * 0.138, Math.max(0.001, Math.sin(t) * 0.12)]; }), 16, (a, j, bl) => bl === 'v' ? viz : bl === 'k' ? renkUv(i ? 'kirmizi' : 'lacivert') : by, { ey: 1.1, bolge: (a, j) => { const y = Math.cos((j + 0.5) / 16 * 2 * PI); return a < 4 && a > 0 && y > -0.35 && y < 0.8 ? 'v' : y > 0.92 ? 'k' : 'b'; } }); kapsul(o, Y(0, 2.52, 4.37), Y(0, 2.495, 4.32), 0.05, 0.034, 8, si); kapsul(o, Y(0, 2.46, 4.34), Y(-0.08, 2.24, 4.37), 0.017, 0.017, 6, kg); o.kemik = 0;
  }
  // çalışan ibreler (ön panel)
  const eg = (PAN.s0 - PAN.s1) / (PAN.h1 - PAN.h0), yer = (x, v, d) => { const h = kar(PAN.h0, PAN.h1, v); return V3(x, h + d * eg, PAN.s0 - (h - PAN.h0) * eg + d); }, B = new THREE.Vector3(0, 1, -eg).normalize(), R = new THREE.Vector3(1, 0, 0);
  for (const [ad, [x, v]] of Object.entries(SAAT)) { o.kemik = K.ibre[ad]; const m = yer(x, v, 0.004), nk = (a, b) => m.clone().addScaledVector(R, a).addScaledVector(B, b); if (ad === 'ufuk' || ad === 'pusula') { const q = ad === 'ufuk' ? 70 : 210, r = SR * 0.9; o.yuz(Array.from({ length: 20 }, (_, j) => { const t = -j / 20 * 2 * PI; return nk(Math.sin(t) * r, Math.cos(t) * r); }), (p, j) => { const t = -j / 20 * 2 * PI; return [(ADA.yuz.x + q + Math.sin(t) * 68) / D, 1 - (ADA.yuz.y + 71 - Math.cos(t) * 68) / D]; }); o.kemik = 0; const e = yer(x, v, 0.006), z = (a, b) => e.clone().addScaledVector(R, a).addScaledVector(B, b), or = renkUv('sari'); if (ad === 'ufuk') for (const s of [-1, 1]) o.yuz([z(Math.min(s * 0.012, s * 0.032), -0.0015), z(Math.max(s * 0.012, s * 0.032), -0.0015), z(Math.max(s * 0.012, s * 0.032), 0.0015), z(Math.min(s * 0.012, s * 0.032), 0.0015)], or); else o.yuz([z(-0.004, 0.047), z(0, 0.034), z(0.004, 0.047)], or); } else o.yuz([nk(-0.0028, -0.009), nk(0.0028, -0.009), nk(0.0012, SR * 0.8), nk(-0.0012, SR * 0.8)], by); }
  o.kemik = 0;
}

// ================= PERVANE DİSKİ =================
/** Dönen pervane göze disk gibi görünür: soluk pus, beş gölge, uçta sarı halka */
function diskKur() {
  const g = new THREE.CircleGeometry(PER.r, 40); g.rotateY(PI); const m = new THREE.ShaderMaterial({ name: 'pervane-disk', transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { guc: { value: 0 }, aci: { value: 0 }, evren: { value: evren } },
    vertexShader: 'varying vec2 v; void main() { v = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 v; uniform float guc, aci, evren[8]; void main() { float r = length(v) / ${PER.r.toFixed(2)}, a = atan(v.x, v.y); float pal = pow(0.5 + 0.5 * cos((a - aci) * 5.0), 3.0), pal2 = pow(0.5 + 0.5 * cos((a + aci * 0.37) * 5.0), 6.0); float w = smoothstep(0.22, 0.4, r) * (1.0 - smoothstep(0.985, 1.0, r)); float s = (0.1 + 0.3 * pal + 0.24 * pal2) * (1.15 - 0.55 * r) * w; float uc = smoothstep(0.85, 0.9, r) * (1.0 - smoothstep(0.93, 0.97, r)); vec3 c = mix(mix(vec3(0.03, 0.032, 0.035), vec3(0.62, 0.64, 0.68), 0.12 + 0.88 * pal2 * (1.0 - 0.7 * pal)), vec3(0.4, 0.27, 0.04), uc * 0.28); c *= mix(1.0, 0.06, evren[3]); gl_FragColor = vec4(c, (s + uc * 0.05 * w) * guc);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
  const n = new THREE.Mesh(g, m); n.name = 'disk'; n.renderOrder = 28; n.position.copy(V3(0, PER.h, PER.s)); n.updateMatrix(); n.matrixAutoUpdate = false; return n;
}

// ================= DIŞ ARAYÜZ =================
let mz = null, camM = null, sayac = 0;
let T1 = null, T2 = null; const boyaKur = () => T1 ||= new THREE.CanvasTexture(tuval(D, D, g => boya(g, false))), izKur = () => T2 ||= new THREE.CanvasTexture(tuval(D / 2, D / 2, g => { g.scale(0.5, 0.5); boya(g, true); }));
/** Dokuları ayrı karelerde çizer: uçak uçarken seçilince görüntü uzun donmasın */
export async function hazirla(ara) { if (mz) return; boyaKur(); await ara(); if (!mz) izKur(); await ara(); }
function malzeme() {
  if (mz) return mz; const D1 = boyaKur(), D2 = izKur(); T1 = T2 = null; D1.colorSpace = THREE.SRGBColorSpace; for (const t of [D1, D2]) { t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; }
  camM = camMalzeme('egitim-cam', '#22303a', 0.16); return mz = govdeMalzeme('egitim-boya', D1, D2, { isik: 1.1 });
}
const isiklar = () => isikKur(V3, [[-5.05, 1.79, 4.25, 1, 0.1, 0.06, 0.42], [5.05, 1.79, 4.25, 0.12, 1, 0.32, 0.42], [0, 2.24, 10.42, 1, 0.95, 0.85, 0.35], [-5.05, 1.79, 4.36, 1, 1, 1, -11], [5.05, 1.79, 4.36, 1, 1, 1, -11], [0, 2.56, 7.78, 1, 0.08, 0.05, -0.7], [0, 0.92, 2.02, 1, 0.97, 0.88, 8.9]], 7);
/** jet.js'teki jetKur ile aynı arayüz. icten: ön pilotun gözünden bakılıyor; pilot ve cam gizlenir, panel bu ağdadır */
export function egitimKur({ sade = false } = {}) {
  const grup = new THREE.Group(); grup.name = 'egitim'; sayac++; const izler = { kanatUcu: [V3(-5.1, 1.79, 5.1), V3(5.1, 1.79, 5.1)], lule: [V3(-0.6, 1.86, 2.1), V3(0.6, 1.86, 2.1)], duman: V3(0, 1.2, 5.9), tekerY: -H0, teker: [V3(-1.42, 0.05, 5), V3(1.42, 0.05, 5)] }, isik = isiklar(), iu = isik.material.uniforms, goz = V3(0, 2.675, 4.36), o = new Orgu(), disk = diskKur(), du = disk.material.uniforms, dur = durumKur({ yatis: 12, burun: 10, sapma: 10, takim: 6, fren: 4, flap: 2, gaz: 2.2 }); let aci = 0, tur = 0;
  /** Pervanenin turu: gaz kapalı ve yerdeyse yavaşlayıp durur */
  const cevir = (y, d, ic = false) => { const h = y.yerde && (d.gaz ?? d.devir ?? 0) < 0.012 && y.kmh < 6 ? 0 : 1; tur += (h - tur) * Math.min(1, y.dt * (h ? 1.4 : 0.55)); aci = (aci + y.dt * tur * (tur > 0.35 ? 7.5 : 22)) % (2 * PI); du.guc.value = sikis((tur - 0.3) / 0.4) * (ic ? 0.3 : 1); du.aci.value = aci; disk.visible = tur > 0.3; return tur < 0.45; };
  const birak = () => { grup.removeFromParent(); grup.traverse(n => { n.geometry?.dispose(); n.skeleton?.dispose(); }); isik.material.dispose(); disk.material.dispose(); if (--sayac === 0 && mz) { for (const k of ['map', 'roughnessMap', 'metalnessMap']) mz[k]?.dispose(); mz.dispose(); camM.dispose(); mz = camM = null; } };
  if (sade) {
    govdeKur(o, true, null); pervaneKur(o, null); kanatKur(o, true); const m = new THREE.Mesh(o.geometri(false), malzeme()); m.name = 'govde'; m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false;
    const t = new Orgu(); { const by = renkUv('astar'), ls = renkUv('lastik'); for (const x of [-1, 1]) { t.boru(V3(x * 1.42, 1.3, 4.86), V3(x * 1.42, 0.27, 5), 0.05, 0.04, 5, by, false); t.boru(V3(x * 1.35, 0.27, 5), V3(x * 1.52, 0.27, 5), 0.27, 0.27, 9, ls); } t.boru(V3(0, 1.3, 2.2), V3(0, 0.22, 2.02), 0.045, 0.04, 5, by, false); t.boru(V3(-0.065, 0.22, 2.02), V3(0.065, 0.22, 2.02), 0.22, 0.22, 9, ls); }
    const tk = new THREE.Mesh(t.geometri(false), m.material); tk.name = 'takim'; tk.matrixAutoUpdate = false; grup.add(m, tk, disk, isik); grup.userData.ucgen = o.ucgen + t.ucgen + 40; grup.userData.ag = 4;
    return { grup, kokpit: null, goz, izler, birak, guncelle(d = {}, dt = 0.016) { const y = dur(d, dt); cevir(y, d); tk.visible = y.takim > 0.4; iu.zaman.value = y.zaman; iu.takim.value = y.takim > 0.9 ? 1 : 0; ekranBoyu(iu); } };
  }
  const I = new Iskelet(), iki = f => [-1, 1].map((x, i) => f(x, i)), kn = (W, u, c) => { const p = W.yer(u); return [p[0], p[1], p[2] + W.kiris(u) * c]; }, Vx = (x, p) => V3(x * p[0], p[1], p[2]), eks = (W, u0, u1, c) => iki(x => { const a = Vx(x, kn(W, u0, c)), b = Vx(x, kn(W, u1, c)); return (x > 0 ? b.sub(a) : a.sub(b)).normalize(); });
  const K = { flap: iki(x => I.ekle(Vx(x, kn(KANAT, 1.6, 0.74)))), kanatcik: iki(x => I.ekle(Vx(x, kn(KANAT, 3.7, 0.74)))), kuyruk: iki(x => I.ekle(Vx(x, kn(KUYRUK, 1, 0.584)))), dumen: I.ekle(V3(0, 2.7, dumenOn(2.7))), fren: I.ekle(V3(0, 1.14, 4.95)), ana: iki(x => I.ekle(V3(x * 1.42, 1.3, 4.86))), burun: I.ekle(V3(0, 1.3, 2.2)), burunKapak: iki(x => I.ekle(V3(x * 0.135, 1.17, 2.4))), kuyu: I.ekle(V3(0, 1.2, 4)), pilot: [0, 1].map(i => I.ekle(V3(0, 2, 4.5 + i * 1.32))), pervane: I.ekle(V3(0, PER.h, PER.s)), ibre: {} };
  K.anaTeker = iki((x, i) => I.ekle(V3(x * 1.435, 0.27, 5), K.ana[i])); K.burunTeker = I.ekle(V3(0, 0.22, 2.02), K.burun); K.pal = I.ekle(V3(0, PER.h, PER.s), K.pervane); const eg = (PAN.s0 - PAN.s1) / (PAN.h1 - PAN.h0), pn = new THREE.Vector3(0, eg, 1).normalize(); for (const [ad, [x, v]] of Object.entries(SAAT)) { const h = kar(PAN.h0, PAN.h1, v); K.ibre[ad] = I.ekle(V3(x, h, PAN.s0 - (h - PAN.h0) * eg)); }
  const cam = new Orgu(); govdeKur(o, false, cam); pervaneKur(o, K); o.kemik = 0; kanatKur(o, false, K); ayrintiKur(o, K); takimKur(o, K); pilotKur(o, K);
  const ag = I.bagla(o, malzeme(), 6.6, new THREE.Vector3(0, 0.6, 0.8)), camAg = new THREE.Mesh(cam.geometri(false), camM); camAg.name = 'cam'; camAg.renderOrder = 25; camAg.matrixAutoUpdate = false; grup.add(ag, camAg, disk, isik); grup.userData.ucgen = o.ucgen + cam.ucgen + 40; grup.userData.ag = 4;
  const E = { flap: eks(KANAT, 0.6, 2.7, 0.735), kanatcik: eks(KANAT, 2.8, 4.6, 0.735), kuyruk: eks(KUYRUK, 0.2, 1.7, 0.58) }, dE = new THREE.Vector3(0, 1, 0.13).normalize(), Zx = new THREE.Vector3(0, 0, 1), Xx = new THREE.Vector3(1, 0, 0), sayi = (a, b = 0) => Number.isFinite(a) ? a : b;
  const u = { grup, kokpit: null, goz, izler, birak, icten: false, guncelle(d = {}, dt = 0.016) {
    const y = dur(d, dt), kat = 1 - y.takim, gor = y.takim > 0.03 ? 1 : 1e-4, ic = u.icten, yavas = cevir(y, d, ic);
    for (const i of [0, 1]) { const x = i ? 1 : -1; I.don(K.flap[i], E.flap[i], y.flap * 0.6); I.don(K.kanatcik[i], E.kanatcik[i], -x * y.yatis * 0.38); I.don(K.kuyruk[i], E.kuyruk[i], -y.burun * 0.42); I.don(K.ana[i], Zx, -x * kat * PI / 2); I.olcek(K.ana[i], gor); I.don(K.anaTeker[i], Xx, -y.teker / 0.27 % (2 * PI)); I.don(K.burunKapak[i], Zx, -x * kat * 1.4); I.olcek(K.burunKapak[i], gor); }
    I.don(K.dumen, dE, y.sapma * 0.45); I.don(K.fren, Xx, y.fren * 0.95); I.don(K.burun, Xx, -kat * PI / 2); I.olcek(K.burun, gor); I.don(K.burunTeker, Xx, -y.teker / 0.22 % (2 * PI)); I.kay(K.kuyu, 0, y.takim > 0.03 ? 0 : 9, 0); I.olcek(K.kuyu, gor); I.don(K.pervane, Zx, -aci);
    // dönerken paller yerini diske bırakır, göbek kalır
    I.olcek(K.pal, yavas ? 1 : 1e-4); I.olcek(K.pilot[0], ic ? 1e-4 : 1); camAg.visible = !ic;
    if (ic) { const s = K.ibre, a = (n, v) => I.don(s[n], pn, -v), kd = v => -2.4 + sikis(v) * 4.8; a('hiz', kd(y.kmh / 600)); a('irtifa', kd(sikis((sayi(d.irtifaM) % 1000) / 1000))); a('varyo', kd(0.5 + sayi(d.tirmanisMs, sayi(d.dikey)) / 60)); a('devir', kd(y.gaz)); a('pusula', -sayi(d.basCevre, sayi(d.bas)) * PI / 180); a('ufuk', -sayi(d.yatisAci) * PI / 180); }
    I.kok.updateMatrixWorld(true); iu.zaman.value = y.zaman; iu.takim.value = y.takim > 0.9 ? 1 : 0; ekranBoyu(iu);
  } };
  u.guncelle({ takim: 1, yerde: true, gaz: 0 }, 0.016); return u;
}
