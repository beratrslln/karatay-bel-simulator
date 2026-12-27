// Yoldaki araçlar: sedan, hatchback, hafif ticari, dolmuş (minibüs) ve belediye otobüsü.
// Beş biçimin köşe düzeni aynıdır; köşe yerleri bir veri dokusundan, örneğin biçim numarasıyla okunur. Böylece bütün araçlar üç çizimdir: yakın, orta, uzak. Orta düzey yakının köşelerinden seçilmiş daha az üçgendir; gölge için ondan da sadesi kullanılır.
// Boyutlar o sınıftaki araçların yaygın ölçüleridir, belli bir modelin ölçüsü değildir. Marka, plaka yazısı yoktur.
// Renkler Konya fotoğraflarından: dolmuş beyaz + turkuaz bant, otobüs kırmızı ya da beyaz + sarı, taksi sarı.
import * as THREE from 'three';
import { golgeAyar } from './tramvay.js';

// boy, yarı en, yükseklik, teker yarıçapı, ön ve arka dingilin burundan uzaklığı; çizelgeler burundan uzaklığa göre
export const BICIM = [
  { ad: 'sedan', L: 4.56, W: 0.9, H: 1.46, r: 0.315, on: 0.9, arka: 3.55, te: 0.21, orta: [1.62, 1.98, 2.35, 2.62, 2.85, 3.05], uzak: [0, 0.1, 1.12, 1.98, 2.7, 3.28, 3.98, 4.46, 4.56],
    ust: [[0, 0.5], [0.015, 0.6], [0.06, 0.7], [0.2, 0.78], [0.6, 0.89], [1.12, 0.965], [1.62, 1.24], [1.98, 1.4], [2.35, 1.455], [2.85, 1.45], [3.28, 1.38], [3.62, 1.21], [3.98, 1.05], [4.3, 1.03], [4.45, 0.98], [4.54, 0.85], [4.56, 0.72]], bel: [[0, 0.44], [0.06, 0.63], [0.2, 0.72], [0.6, 0.82], [1.2, 0.9], [3.6, 0.965], [4.2, 0.97], [4.45, 0.92], [4.56, 0.64]],
    en: [[0, 0.6], [0.02, 0.7], [0.08, 0.79], [0.22, 0.855], [0.6, 0.89], [1.2, 0.9], [3.5, 0.9], [4.1, 0.875], [4.42, 0.82], [4.53, 0.75], [4.56, 0.66]], tavan: [[0, 0.52], [0.2, 0.72], [1.12, 0.74], [1.98, 0.585], [2.85, 0.575], [3.28, 0.585], [3.98, 0.71], [4.56, 0.6]], ayna: [1.45, 0.98, 0.17, 0.12, 0.11], kutu: [0.17, 1.44, 1.6, 2.15, 2.33] },
  { ad: 'hatchback', L: 4.08, W: 0.885, H: 1.49, r: 0.31, on: 0.84, arka: 3.38, te: 0.2, orta: [1.5, 1.85, 2.2, 2.45, 2.7, 2.92], uzak: [0, 0.1, 1.02, 1.85, 2.5, 3.2, 3.62, 4.0, 4.08],
    ust: [[0, 0.5], [0.015, 0.62], [0.06, 0.73], [0.18, 0.82], [0.55, 0.93], [1.02, 1.0], [1.5, 1.28], [1.85, 1.43], [2.2, 1.485], [2.8, 1.48], [3.3, 1.43], [3.55, 1.36], [3.78, 1.14], [3.93, 1.0], [4.04, 0.9], [4.08, 0.72]], bel: [[0, 0.44], [0.06, 0.66], [0.18, 0.76], [0.55, 0.86], [1.1, 0.92], [3.4, 1.0], [3.8, 1.0], [3.95, 0.92], [4.08, 0.62]],
    en: [[0, 0.62], [0.02, 0.72], [0.08, 0.8], [0.2, 0.845], [0.55, 0.875], [1.1, 0.885], [3.3, 0.885], [3.8, 0.86], [3.98, 0.81], [4.05, 0.75], [4.08, 0.68]], tavan: [[0, 0.54], [0.18, 0.72], [1.02, 0.74], [1.85, 0.59], [2.8, 0.58], [3.5, 0.6], [3.93, 0.68], [4.08, 0.62]], ayna: [1.34, 1.02, 0.17, 0.12, 0.11], kutu: [0.17, 1.47, 1.63, 2.0, 2.18] },
  { ad: 'ticari', L: 4.5, W: 0.92, H: 1.84, r: 0.325, on: 0.92, arka: 3.68, te: 0.21, orta: [1.5, 1.82, 2.2, 2.55, 2.85, 3.15], uzak: [0, 0.1, 1.0, 1.75, 2.6, 3.9, 4.36, 4.46, 4.5],
    ust: [[0, 0.52], [0.015, 0.68], [0.06, 0.8], [0.2, 0.92], [0.6, 1.03], [1.0, 1.1], [1.5, 1.58], [1.82, 1.77], [2.2, 1.835], [3.6, 1.84], [4.28, 1.82], [4.4, 1.76], [4.46, 1.6], [4.5, 1.2]], bel: [[0, 0.46], [0.06, 0.73], [0.2, 0.85], [0.6, 0.95], [1.1, 1.0], [4.3, 1.02], [4.46, 0.98], [4.5, 0.8]],
    en: [[0, 0.66], [0.02, 0.76], [0.08, 0.84], [0.2, 0.885], [0.6, 0.915], [1.1, 0.92], [4.2, 0.92], [4.4, 0.9], [4.47, 0.86], [4.5, 0.8]], tavan: [[0, 0.58], [0.2, 0.76], [1.0, 0.8], [1.82, 0.7], [3.8, 0.71], [4.4, 0.74], [4.5, 0.74]], ayna: [1.28, 1.12, 0.19, 0.2, 0.12], kutu: null },
  { ad: 'minibus', L: 6.35, W: 1.0, H: 2.66, r: 0.35, on: 1.0, arka: 4.75, te: 0.24, orta: [1.75, 2.2, 2.75, 3.25, 3.7, 4.1], uzak: [0, 0.1, 0.82, 1.7, 3.0, 5.4, 6.2, 6.31, 6.35],
    ust: [[0, 0.55], [0.015, 0.74], [0.06, 0.88], [0.18, 1.06], [0.5, 1.22], [0.82, 1.32], [1.35, 2.1], [1.75, 2.52], [2.2, 2.63], [3.0, 2.66], [5.9, 2.66], [6.15, 2.6], [6.27, 2.46], [6.32, 2.2], [6.35, 1.5]], bel: [[0, 0.48], [0.06, 0.8], [0.18, 0.96], [0.5, 1.1], [0.95, 1.18], [6.2, 1.2], [6.35, 0.9]],
    en: [[0, 0.7], [0.02, 0.82], [0.08, 0.9], [0.2, 0.955], [0.6, 0.99], [1.0, 1.0], [6.05, 1.0], [6.22, 0.98], [6.31, 0.94], [6.35, 0.88]], tavan: [[0, 0.62], [0.2, 0.84], [0.82, 0.88], [1.75, 0.8], [5.8, 0.8], [6.35, 0.82]], ayna: [1.12, 1.35, 0.24, 0.34, 0.14], kutu: [0.62, 2.62, 2.86, 1.72, 1.92] },
  { ad: 'otobus', L: 12.0, W: 1.275, H: 2.98, r: 0.48, on: 2.72, arka: 8.65, te: 0.32, orta: [3.6, 4.4, 5.2, 6.0, 6.8, 7.6], uzak: [0, 0.06, 0.24, 0.5, 4.0, 10.0, 11.7, 11.95, 12.0],
    ust: [[0, 0.9], [0.012, 1.3], [0.05, 1.8], [0.1, 2.35], [0.17, 2.74], [0.28, 2.9], [0.5, 2.97], [1.0, 2.98], [11.4, 2.98], [11.75, 2.95], [11.9, 2.82], [11.96, 2.55], [12.0, 1.8]], bel: [[0, 0.7], [0.05, 0.98], [0.2, 1.02], [11.8, 1.02], [12.0, 0.95]],
    en: [[0, 1.0], [0.02, 1.1], [0.08, 1.19], [0.2, 1.245], [0.5, 1.275], [11.6, 1.275], [11.85, 1.25], [11.95, 1.2], [12.0, 1.12]], tavan: [[0, 0.95], [0.1, 1.06], [0.5, 1.13], [11.6, 1.13], [12.0, 1.02]], ayna: [0.05, 2.1, 0.26, 0.5, 0.18], kutu: [0.85, 2.94, 3.34, 3.3, 7.9] }
];
// ikinci rengin bandı (yükseklik aralığı): dolmuşta kapı altı, otobüste etek
const BANT = [[9, 9], [9, 9], [9, 9], [0.62, 1.12], [0, 1.0]];
const DW = 1024, DH = 768, OL = [100, 100, 84, 67, 64], ONOL = [88, 88, 84, 67, 48];                          // yan ve ön görünüş ölçeği (piksel/m)
// doku yerleri: yan [x, y], ön [x, y], arka [x, y]
const YER = [{ yan: [2, 397], on: [2, 588], arka: [168, 588] }, { yan: [462, 397], on: [334, 588], arka: [500, 588] }, { yan: [430, 206], on: [666, 588], arka: [826, 588] }, { yan: [2, 206], on: [822, 206], arka: [874, 397] }, { yan: [2, 2], on: [774, 2], arka: [900, 2] }];

// ---------------------------------------------------------------- doku: kırmızı = gövde boyası payı, yeşil = boyasız yerin griliği (0-0,2 cam, 0,85 üstü lamba)
function doku() {
  const tuval = () => { const c = document.createElement('canvas'); c.width = DW; c.height = DH; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000'; x.fillRect(0, 0, DW, DH); x.lineJoin = x.lineCap = 'round'; return x; }, T = [tuval(), tuval()];
  const gr = v => { const k = Math.round(v * 255); return `rgb(${k},${k},${k})`; }, BOYA = [1, 0.5], CAM = [0, 0.03], LAMBA = [0, 1], MERCEK = [0, 0.56], MAT = [0, 0.27], KOYU = [0, 0.22], PLAKA = [0, 0.78], KROM = [0, 0.62];
  BICIM.forEach((b, no) => {
    const cizer = (o, x0, y0, gen) => { // metre ile çizen kalem: x soldan, y yerden
      const X = x => x0 + x * o, Y = y => y0 + (b.H + 0.04 - y) * o, is = (f, d, k, s = 1) => T.forEach((c, i) => { c.globalAlpha = s; c.beginPath(); f(c); if (k) { c.lineWidth = k * o; c.strokeStyle = gr(d[i]); c.stroke(); } else { c.fillStyle = gr(d[i]); c.fill(); } c.globalAlpha = 1; });
      return { gen, cok: (l, d, k, s) => is(c => { l.forEach((p, i) => i ? c.lineTo(X(p[0]), Y(p[1])) : c.moveTo(X(p[0]), Y(p[1]))); if (!k) c.closePath(); }, d, k, s), kut: (x, y, w, h, d, r = 0, s) => is(c => c.roundRect(X(x), Y(y + h), w * o, h * o, r * o), d, 0, s), daire: (x, y, r, d, k) => is(c => c.arc(X(x), Y(y), r * o, 0, 7), d, k), kirp: (w, h, f) => { for (const c of T) { c.save(); c.beginPath(); c.rect(x0, y0, w * o, h * o); c.clip(); } f(); for (const c of T) c.restore(); }, yazi: (s, x, y, h, d) => T.forEach((c, i) => { c.fillStyle = gr(d[i]); c.font = `bold ${h * o}px Arial`; c.textAlign = 'center'; c.fillText(s, X(x), Y(y)); }) };
    };
    const y = YER[no], W2 = b.W * 2, ust = d => ara(b.ust, d), bel = d => ara(b.bel, d);
    // ---- yandan (burun solda)
    { const c = cizer(OL[no], ...y.yan, b.L); c.kirp(b.L, b.H + 0.04, () => {
        c.kut(-1, -1, 20, 9, BOYA); c.kut(-1, -1, 20, 1.2, KOYU); const et = no === 4 ? 0.3 : 0.24; c.kut(-1, et, 20, 9, BOYA); if (no < 3) c.kut(-1, et, 20, 0.07, MAT);
        for (const a of [b.on, b.arka]) { c.daire(a, b.r, b.r + 0.075, KOYU); c.daire(a, b.r, b.r, [0, 0.21]); c.daire(a, b.r, b.r * 0.66, [0, no === 4 ? 0.45 : 0.6]); c.daire(a, b.r, b.r * 0.2, MAT); for (let k = 0; k < 5; k++) { const q = k * 1.2566; c.cok([[a + Math.cos(q) * b.r * 0.25, b.r + Math.sin(q) * b.r * 0.25], [a + Math.cos(q) * b.r * 0.56, b.r + Math.sin(q) * b.r * 0.56]], KOYU, 0.06); } }
        const pen = l => { c.cok(l, KOYU, 0.05); c.cok(l, CAM); }, cizgi = l => c.cok(l, KOYU, 0.013, 0.75), kol = (x, h) => c.kut(x, h, 0.17, 0.03, [0.55, 0.3], 0.01);
        const kafa = (x, h, g = 0.12) => { const al = Math.max(h - 0.34, [0.99, 1.02, 1.1, 1.3, 1.16][no]); c.kut(x - 0.09, al, 0.16, h + 0.02 - al, [0, g], 0.03); c.kut(x - 0.07, h, 0.12, 0.14, [0, g], 0.04); };
        if (no < 2) { const t = no ? 1.4 : 1.36, g = no ? 0.985 : 0.955, a0 = no ? 1.2 : 1.3, a1 = no ? 1.83 : 1.98, s1 = no ? 3.22 : 3.2, s0 = no ? 3.5 : 3.62, or = no ? 2.32 : 2.48;
          pen([[a0, g - 0.03], [a1, t], [a1 + 0.5, t + 0.03], [s1, t - 0.01], [s0, g + 0.04]]); kafa(or - 0.28, 1.16); kafa(or + 0.62, 1.15); c.kut(or, g - 0.05, 0.075, t - g + 0.12, KOYU); if (no) c.kut(3.02, g - 0.05, 0.05, 0.6, KOYU); else c.cok([[3.18, g], [3.12, t + 0.02]], KOYU, 0.05);
          cizgi([[a0 - 0.02, g], [a0 - 0.05, 0.6], [a0 + 0.12, 0.33], [or + 0.03, 0.33], [or + 0.04, g]]); cizgi([[or + 0.04, 0.33], [b.arka - 0.5, 0.33], [b.arka - 0.4, 0.62], [no ? 3.1 : 3.22, 0.8], [no ? 3.12 : 3.3, g]]); kol(or - 0.25, 0.86); kol(or + 0.55, 0.87); c.cok([[0.5, 0.74], [2, 0.78], [b.L - 0.25, 0.82]], [0.8, 0.3], 0.02, 0.5); }
        else if (no === 2) { pen([[1.2, 1.06], [1.72, 1.66], [2.35, 1.7], [2.35, 1.06]]); kafa(2.12, 1.32); pen([[2.47, 1.08], [2.47, 1.7], [3.4, 1.7], [3.4, 1.08]]); kafa(3.05, 1.3); pen([[3.52, 1.1], [3.52, 1.69], [4.22, 1.66], [4.26, 1.1]]); cizgi([[1.18, 1.05], [1.14, 0.62], [1.35, 0.34], [2.4, 0.34], [2.41, 1.72]]); cizgi([[2.41, 0.34], [3.2, 0.34], [3.3, 0.7], [3.46, 0.8], [3.46, 1.74]]); cizgi([[2.5, 1.02], [4.4, 1.02]]); kol(2.15, 0.94); kol(2.52, 0.94); }
        else if (no === 3) { pen([[0.95, 1.26], [1.5, 2.12], [2.0, 2.16], [2.0, 1.26]]); kafa(1.75, 1.75); c.kut(2.08, 1.24, 0.98, 0.98, CAM, 0.04); c.kut(2.1, 0.36, 0.94, 0.86, BOYA); c.kut(3.14, 1.27, 1.0, 0.92, CAM, 0.05); c.kut(4.22, 1.27, 0.98, 0.92, CAM, 0.05); c.kut(5.28, 1.27, 0.84, 0.92, CAM, 0.05); for (const x of [2.5, 3.45, 3.9, 4.5, 4.95, 5.5]) kafa(x, 1.62, 0.1); cizgi([[2.04, 0.34], [2.04, 2.25], [3.1, 2.25], [3.1, 0.34], [2.04, 0.34]]); cizgi([[2.57, 0.36], [2.57, 2.22]]); cizgi([[0.92, 1.2], [0.98, 0.8]]); kol(1.75, 1.08); c.kut(0.1, 2.35, 6.2, 0.02, [0.7, 0.3], 0, 0.6); }
        else { c.kut(0.1, 1.06, 11.78, 1.56, KOYU, 0.08); for (const [a, e] of [[0.2, 1.0], [2.05, 1.5], [3.65, 1.55], [6.95, 1.5], [8.55, 1.55], [10.2, 1.45]]) c.kut(a, 1.12, e - 0.08, 1.42, CAM, 0.05); for (const a of [1.0 + 0.02, 5.32]) { c.kut(a, 0.34, a < 2 ? 0.98 : 1.5, 2.24, KOYU, 0.03); const e = a < 2 ? 0.98 : 1.5; for (const k of [0, 1]) c.kut(a + 0.05 + k * e / 2, 0.44, e / 2 - 0.1, 2.06, CAM, 0.04); } for (const x of [2.5, 3.1, 4.1, 4.7, 7.3, 7.9, 9.0, 9.6, 10.6, 11.1]) kafa(x, 1.55, 0.1); for (const x of [2.0, 3.55, 5.25, 6.85, 8.5, 10.1]) cizgi([[x, 0.32], [x, 1.05]]); c.kut(9.6, 0.45, 1.5, 0.42, MAT, 0.02, 0.7); c.kut(1.02, 2.66, 0.02, 0.2, KOYU); c.kut(0.35, 2.66, 1.3, 0.17, [0, 0.05]); c.yazi('MERKEZ', 1.0, 2.69, 0.15, LAMBA); }
        // yana dolanan lambalar
        const f = ust(0.12) - 0.07; if (no < 3) { c.cok([[0, f - 0.09], [0, f + 0.05], [0.36, f + 0.1], [0.3, f - 0.03]], MERCEK); c.cok([[b.L, bel(b.L - 0.15) - 0.17], [b.L - 0.3, bel(b.L - 0.3) - 0.1], [b.L - 0.22, bel(b.L - 0.3) + (no === 2 ? 0.3 : 0.02)], [b.L, bel(b.L - 0.15) + (no === 2 ? 0.3 : 0.02)]], LAMBA); } else if (no === 3) { c.cok([[0, 0.78], [0, 0.96], [0.3, 1.1], [0.26, 0.84]], MERCEK); c.kut(6.2, 0.95, 0.3, 0.6, LAMBA); } else { c.kut(0, 0.62, 0.16, 0.2, MERCEK); c.kut(11.9, 0.75, 0.2, 0.7, LAMBA); }
      }); }
    // ---- önden ve arkadan (x = 0 orta)
    for (const arka of [0, 1]) { const c0 = cizer(ONOL[no], ...(arka ? y.arka : y.on), W2), c = { ...c0, kut: (x, h, w, u, d, r, s) => c0.kut(x + b.W, h, w, u, d, r, s), cok: (l, d, k, s) => c0.cok(l.map(p => [p[0] + b.W, p[1]]), d, k, s), daire: (x, h, r, d, k) => c0.daire(x + b.W, h, r, d, k) }, iki = f => { f(1); f(-1); };
      c0.kirp(W2, b.H + 0.04, () => {
        c.kut(-3, -1, 6, 9, BOYA); c.kut(-3, -1, 6, 1.22, KOYU); iki(s => c.kut(s * (b.W - 0.17) - 0.12, 0, 0.24, 0.3, [0, 0.21])); const cizgi = l => c.cok(l, KOYU, 0.013, 0.75), t = b.H;
        if (no < 3) {
          const cy = [0.98, 1.02, 1.14][no], cu = [1.39, 1.42, 1.74][no], ca = [0.76, 0.76, 0.82][no], cb = [0.56, 0.57, 0.68][no];
          if (!arka) { c.cok([[-ca, cy], [ca, cy], [cb, cu], [-cb, cu]], KOYU, 0.05); c.cok([[-ca, cy], [ca, cy], [cb, cu], [-cb, cu]], CAM); iki(s => { c.kut(s * 0.36 - 0.12, cy + 0.03, 0.24, 0.16, [0, 0.1], 0.05); c.kut(s * 0.36 - 0.07, cy + 0.17, 0.14, 0.12, [0, 0.1], 0.04); }); c.cok([[-0.6, cy + 0.02], [0.05, cy + 0.05]], KOYU, 0.018); c.cok([[0.0, cy + 0.02], [0.65, cy + 0.05]], KOYU, 0.018);
            const h = no === 2 ? 0.66 : 0.56; c.cok([[-0.5, h], [0.5, h], [0.56, h + 0.13], [-0.56, h + 0.13]], KOYU); for (let k = 1; k < 4; k++) c.cok([[-0.5, h + k * 0.034], [0.5, h + k * 0.034]], KROM, 0.008); iki(s => { c.cok([[s * 0.56, h + 0.02], [s * 0.88, h + 0.06], [s * 0.9, h + 0.2], [s * 0.62, h + 0.15]], KOYU, 0.03); c.cok([[s * 0.56, h + 0.02], [s * 0.88, h + 0.06], [s * 0.9, h + 0.2], [s * 0.62, h + 0.15]], MERCEK); c.daire(s * 0.68, h + 0.1, 0.042, LAMBA); c.daire(s * 0.8, h + 0.125, 0.046, LAMBA); c.kut(s * 0.68 - 0.09, 0.32, 0.18, 0.07, MAT, 0.02); }); c.kut(-0.52, 0.27, 1.04, 0.13, KOYU, 0.03); c.kut(-0.26, 0.42, 0.52, 0.11, PLAKA, 0.01); cizgi([[-0.75, h + 0.19], [0, h + 0.2], [0.75, h + 0.19]]); }
          else { const ry = [1.07, 1.05, 1.12][no], ru = [1.37, 1.41, 1.7][no], ra = [0.68, 0.66, 0.68][no], rb = [0.55, 0.56, 0.64][no]; c.cok([[-ra, ry], [ra, ry], [rb, ru], [-rb, ru]], KOYU, 0.04); c.cok([[-ra, ry], [ra, ry], [rb, ru], [-rb, ru]], CAM); const l0 = no === 2 ? 0.78 : 0.8, l1 = no === 2 ? 1.3 : 0.96, li = no === 2 ? 0.74 : no ? 0.6 : 0.5; iki(s => c.cok([[s * li, l0], [s * 0.93, l0 - 0.03], [s * 0.93, l1], [s * (li + 0.03), l1 - 0.02]], LAMBA)); c.kut(-0.26, no === 2 ? 0.88 : no ? 0.78 : 0.72, 0.52, 0.11, PLAKA, 0.01); c.kut(-0.72, 0.27, 1.44, 0.11, MAT, 0.03); cizgi([[-0.8, 0.6], [0.8, 0.6]]); if (no === 2) { cizgi([[0, 0.55], [0, 1.78]]); c.kut(-0.015, ry, 0.03, ru - ry, KOYU); } else cizgi([[-0.72, 0.6], [-0.66, 1.02], [0.66, 1.02], [0.72, 0.6]]); }
        } else if (no === 3) {
          if (!arka) { const l = [[-0.9, 1.36], [0.9, 1.36], [0.78, 2.34], [-0.78, 2.34]]; c.cok(l, KOYU, 0.06); c.cok(l, CAM); iki(s => c.kut(s * 0.42 - 0.14, 1.42, 0.28, 0.42, [0, 0.1], 0.08)); c.kut(-0.62, 1.4, 0.5, 0.2, [0, 0.5], 0.01, 0.8); c.cok([[-0.7, 1.38], [0.1, 1.42]], KOYU, 0.02); c.cok([[0, 1.38], [0.75, 1.42]], KOYU, 0.02); c.cok([[-0.46, 0.76], [0.46, 0.76], [0.54, 1.0], [-0.54, 1.0]], KOYU); for (let k = 1; k < 5; k++) c.cok([[-0.46, 0.76 + k * 0.047], [0.46, 0.76 + k * 0.047]], KROM, 0.009); iki(s => { const q = [[s * 0.58, 0.76], [s * 0.93, 0.82], [s * 0.95, 1.08], [s * 0.64, 0.99]]; c.cok(q, KOYU, 0.03); c.cok(q, MERCEK); c.daire(s * 0.7, 0.875, 0.06, LAMBA); c.daire(s * 0.85, 0.93, 0.066, LAMBA); c.daire(s * 0.72, 0.42, 0.055, LAMBA); }); c.kut(-0.6, 0.32, 1.2, 0.16, KOYU, 0.03); c.kut(-0.26, 0.54, 0.52, 0.11, PLAKA, 0.01); }
          else { iki(s => { c.kut(s * 0.44 - 0.36, 1.34, 0.72, 0.86, KOYU, 0.05); c.kut(s * 0.44 - 0.33, 1.37, 0.66, 0.8, CAM, 0.04); c.kut(s * 0.93 - 0.08, 0.92, 0.16, 0.6, LAMBA, 0.02); }); cizgi([[0, 0.5], [0, 2.5]]); cizgi([[-0.86, 0.5], [0.86, 0.5]]); c.kut(-0.26, 0.86, 0.52, 0.11, PLAKA, 0.01); c.kut(-0.95, 0.3, 1.9, 0.14, MAT, 0.03); }
        } else if (!arka) { const l = [[-1.16, 1.0], [1.16, 1.0], [1.12, 2.86], [-1.12, 2.86]]; c.cok(l, KOYU, 0.06); c.cok(l, CAM); c.kut(-0.95, 2.5, 1.9, 0.3, [0, 0.05]); c0.yazi('MERKEZ', b.W, 2.54, 0.24, LAMBA); c.cok([[-0.9, 1.04], [0.0, 1.12]], KOYU, 0.03); c.cok([[0.05, 1.04], [0.95, 1.12]], KOYU, 0.03); c.kut(0.2, 1.05, 0.55, 0.5, [0, 0.1], 0.1); iki(s => { c.cok([[s * 0.72, 0.58], [s * 1.2, 0.64], [s * 1.22, 0.86], [s * 0.8, 0.78]], KOYU, 0.05); c.cok([[s * 0.72, 0.58], [s * 1.2, 0.64], [s * 1.22, 0.86], [s * 0.8, 0.78]], MERCEK); c.daire(s * 0.88, 0.69, 0.066, LAMBA); c.daire(s * 1.07, 0.735, 0.07, LAMBA); }); c.kut(-0.6, 0.6, 1.2, 0.16, KOYU, 0.03); c.kut(-0.26, 0.42, 0.52, 0.11, PLAKA, 0.01); cizgi([[-1.2, 0.95], [1.2, 0.95]]); }
        else { c.kut(-1.02, 1.55, 2.04, 1.1, KOYU, 0.08); c.kut(-0.98, 1.6, 1.96, 1.0, CAM, 0.06); c.kut(-0.9, 0.7, 1.8, 0.66, MAT, 0.03); for (let k = 0; k < 6; k++) c.cok([[-0.85, 0.77 + k * 0.1], [0.85, 0.77 + k * 0.1]], KOYU, 0.025); iki(s => { c.kut(s * 1.13 - 0.09, 0.72, 0.18, 0.72, LAMBA, 0.03); c.kut(s * 1.12 - 0.07, 2.62, 0.14, 0.1, LAMBA, 0.02); }); c.kut(-0.26, 0.5, 0.52, 0.11, PLAKA, 0.01); void t; }
      }); }
  });
  const A = T.map(x => x.getImageData(0, 0, DW, DH).data), d = new Uint8Array(DW * DH * 2); for (let i = 0; i < DW * DH; i++) { d[i * 2] = A[0][i * 4]; d[i * 2 + 1] = A[1][i * 4]; }
  const t = new THREE.DataTexture(d, DW, DH, THREE.RGFormat); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; t.name = 'arac'; return t;
}
function ara(T, d) { let i = 1; while (i < T.length - 1 && T[i][0] < d) i++; const a = T[i - 1], b = T[i], t = Math.max(0, Math.min(1, (d - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * t; }

// ---------------------------------------------------------------- geometri: bütün biçimlerde aynı üçgenler, farklı köşe yerleri
// köşe başına iki dört-sayı: [x, y, z, tür] ve [nx, ny, nz, dingil z]. tür: 0 gövde | 1 koyu | 2 teker | 3 ayna | 4 çatı kutusu
function bicimKur(b, no, ince) {
  const P = [], N = [], uc = [], tk = [], kt = [], an = []; let I = kt, u0 = -1; const say = () => P.length / 4, kose = (x, y, z, t, n, e = 0) => { P.push(x, y, b.L / 2 - z, t); N.push(n[0], n[1], n[2], e); return say() - 1; }, R = b.r + 0.055;   // z burundan uzaklıktır; içeride +z öne bakar
  const kemer = a => [a - R - 0.015, a - R * 0.93, a - R * 0.62, a, a + R * 0.62, a + R * 0.93, a + R + 0.015], D = ince ? [0, 0.018, 0.06, 0.15, 0.3, ...kemer(b.on), ...b.orta, ...kemer(b.arka), b.L - 0.3, b.L - 0.15, b.L - 0.06, b.L - 0.018, b.L] : b.uzak;
  const etek = d => { if (!ince) return 0.05; let y = ara([[0, 0.3], [0.1, 0.24], [b.L - 0.12, 0.26], [b.L, 0.36]], d) + (no === 4 ? 0.06 : 0); for (const a of [b.on, b.arka]) { const u = Math.abs(d - a); if (u < R) y = Math.max(y, b.r + Math.sqrt(R * R - u * u)); } return y; };
  // enine kesit: etekten tavan ortasına
  const kesit = d => { const w = ara(b.en, d), wt = Math.min(w * 0.97, ara(b.tavan, d)), yt = ara(b.ust, d), yb = Math.min(ara(b.bel, d), yt - 0.03), y0 = Math.min(etek(d), yb - 0.05), m = (a, c, t) => a + (c - a) * t, e = Math.min(no > 2 ? 0.14 : 0.085, (yt - yb) * 0.5), yu = Math.max(y0 + 0.02, Math.min(0.5, yb - 0.1)); return ince ? [[w * 0.975, y0], [w, m(y0, yu, 0.35)], [w * 1.003, yu], [w * 0.995, Math.max(yu + 0.01, yb - 0.12)], [w * 0.97, yb], [m(w * 0.965, wt, 0.06), yb + 0.02], [m(w * 0.965, wt, 0.52), m(yb, yt - e, 0.52)], [wt, yt - e], [wt - e * 0.55, yt - e * 0.28], [wt * 0.6, yt - 0.002], [0, yt + 0.012]] : [[w * 0.98, y0], [w, yu], [w * 0.97, yb], [wt, yt - e], [0, yt + 0.01]]; };
  const S = D.map(kesit), M = S[0].length, G = M * 2 - 1, al = (i, j) => { const k = Math.max(0, Math.min(D.length - 1, i)), q = Math.max(0, Math.min(G - 1, j)), s = S[k], p = q < M ? s[q] : s[G - 1 - q]; return [q < M ? p[0] : -p[0], p[1], b.L / 2 - D[k]]; };
  const cap = (a, c) => { const n = [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]], l = Math.hypot(...n) || 1; return n.map(v => v / l); }, fark = (a, c) => [a[0] - c[0], a[1] - c[1], a[2] - c[2]];
  // gövde: +x yanından tavanın üstünden -x yanına
  const g0 = say(); for (let i = 0; i < D.length; i++) for (let j = 0; j < G; j++) { const p = al(i, j), n = cap(fark(al(i, j + 1), al(i, j - 1)), fark(al(i + 1, j), al(i - 1, j))); P.push(p[0], p[1], p[2], 0); N.push(-n[0], -n[1], -n[2], 0); }
  for (const [i, yon] of [[0, 1], [D.length - 1, -1]]) { const c0 = say(), q = al(i, 0), t = al(i, M - 1); uc.push([c0, yon]); kose(0, (q[1] + t[1]) / 2, D[i], 0, [0, 0, yon]); for (let j = 0; j < G; j++) { const p = al(i, j); kose(p[0], p[1], D[i], 0, [0, 0, yon]); } }
  if (ince) { // alt yüz ve çamurluk içi
    u0 = say(); const al2 = (i, j) => { const w = ara(b.en, D[i]), s = S[i][0]; return j === 0 ? [-s[0], s[1]] : j === 1 ? [-w * 0.8, 0.27] : j === 2 ? [w * 0.8, 0.27] : [s[0], s[1]]; };
    for (let i = 0; i < D.length; i++) for (let j = 0; j < 4; j++) { const p = al2(i, j); kose(p[0], p[1], D[i], 1, [j === 0 ? -0.6 : j === 3 ? 0.6 : 0, -0.8, 0]); }
    for (const a of [b.on, b.arka]) for (const s of [-1, 1]) { const n = TK, k0 = say(), xd = s * (b.W - 0.035), xi = xd - s * b.te, za = b.L / 2 - a; for (let i = 0; i <= n; i++) { const q = i / n * Math.PI * 2, c = Math.cos(q), d = Math.sin(q); for (const [x, r, nn] of [[xi, 1, [0, c, d]], [xd, 0.97, [0, c, d]], [xd, 0.97, [s, 0, 0]]]) { P.push(x, b.r + c * b.r * r, za + d * b.r * r, 2); N.push(...nn, za); } } P.push(xd - s * 0.03, b.r, za, 2); N.push(s, 0, 0, za); tk.push([k0, s, say() - 1]); }
  }
  const kutu = (x0, x1, y0, y1, d0, d1, t, p = 0) => { const z0 = b.L / 2 - d1, z1 = b.L / 2 - d0, a = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], c = [[x0 + p, y1, z0 + p], [x1 - p, y1, z0 + p], [x1 - p, y1, z1 - p], [x0 + p, y1, z1 - p]], yuz = (q, n) => { const k = say(); for (const v of q) { P.push(v[0], v[1], v[2], t); N.push(...n, 0); } I.push(k, k + 1, k + 2, k, k + 2, k + 3); }; yuz([a[1], a[0], c[0], c[1]], [0, 0, -1]); yuz([a[2], a[1], c[1], c[2]], [1, 0, 0]); yuz([a[3], a[2], c[2], c[3]], [0, 0, 1]); yuz([a[0], a[3], c[3], c[0]], [-1, 0, 0]); yuz([c[0], c[3], c[2], c[1]], [0, 1, 0]); };
  const k = b.kutu || [0, 1, 1, 1, 1]; kutu(-k[0], k[0], k[1], k[2], k[3], k[4], 4, b.kutu ? Math.min(0.12, k[0] * 0.15) : 0);
  I = an; if (ince) { const [d, y, e, h, t] = b.ayna, w = ara(b.en, d) * 0.97; for (const s of [-1, 1]) { const x = [s * w, s * (w + e)].sort((p, q) => p - q); kutu(x[0], x[1], y, y + h, d, d + t, 3, 0.015); } }
  /** Üçgenler. Dz: kullanılan enine kesitler, Js: kesitteki noktalar, ta: tekerlek diliminin adımı, karin: alt yüzün eni boyunca parçaları, ayna: aynalar da çizilsin */
  const dizin = (Dz, Js, ta, karin, ayna) => {
    const X = []; for (let k = 0; k < Dz.length - 1; k++) { const p = g0 + Dz[k] * G, q = g0 + Dz[k + 1] * G; for (let j = 0; j < Js.length - 1; j++) { const a = p + Js[j], c = p + Js[j + 1], d = q + Js[j], e = q + Js[j + 1]; X.push(a, d, c, c, d, e); } if (u0 >= 0) for (const [j, v] of karin) { const a = u0 + Dz[k] * 4, d = u0 + Dz[k + 1] * 4; X.push(a + j, d + j, a + v, a + v, d + j, d + v); } }
    for (const [c0, yon] of uc) for (let j = 0; j < Js.length; j++) { const a = c0 + 1 + Js[j], c = c0 + 1 + Js[(j + 1) % Js.length]; yon > 0 ? X.push(c0, a, c) : X.push(c0, c, a); }
    for (const [k0, s, m] of tk) for (let i = 0; i < TK; i += ta) { const e = k0 + i * 3, f = e + ta * 3; s > 0 ? X.push(e, f, e + 1, e + 1, f, f + 1, e + 2, f + 2, m) : X.push(e, e + 1, f, e + 1, f + 1, f, e + 2, m, f + 2); }
    return ayna ? X.concat(kt, an) : X.concat(kt); }, hep = n => Array.from({ length: n }, (_, i) => i), ayni = l => l.concat(l.slice(0, -1).reverse().map(j => G - 1 - j));
  return { P, N, n: say(), I: dizin(hep(D.length), hep(G), 1, [[0, 1], [1, 2], [2, 3]], true), orta: ince ? dizin(ORTA_D, ayni(ORTA_J), 2, [[0, 3]], true) : null, golge: ince ? dizin(GOLGE_D, ayni(GOLGE_J), 2, [[0, 3]], false) : null };
}
// tekerlek dilimi; orta düzeyde ve gölgede kalan kesitler ile kesitin yarısındaki noktalar (burun, çamurluk ağzı, cam direkleri, tavan kenarı, kuyruk)
const TK = 16, ORTA_D = [0, 2, 3, 4, 5, 7, 8, 9, 11, 12, 13, 14, 16, 18, 20, 21, 22, 24, 25, 27, 29], ORTA_J = [0, 3, 5, 7, 8, 10], GOLGE_D = [0, 3, 5, 8, 11, 13, 16, 18, 21, 24, 25, 27, 29], GOLGE_J = [0, 3, 5, 8, 10];
export function aracGeo(ince) {
  const B = BICIM.map((b, i) => bicimKur(b, i, ince)), n = B[0].n, d = new Float32Array(n * 4 * B.length * 2); B.forEach((q, i) => { d.set(q.P, i * 2 * n * 4); d.set(q.N, (i * 2 + 1) * n * 4); });
  const t = new THREE.DataTexture(d, n, B.length * 2, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(n * 4), 4, true));   // boş; yalnızca three.js düz yüzeyli gölgelemeye geçmesin diye
  g.setIndex(B[0].I); const ek = I => { if (!I) return null; const q = new THREE.InstancedBufferGeometry(); q.setAttribute('position', g.attributes.position); q.setAttribute('normal', g.attributes.normal); q.setIndex(I); return q; };   // aynı köşeler, daha az üçgen
  return { g, konum: t, ucgen: B[0].I.length / 3, orta: ek(B[0].orta), golge: ek(B[0].golge) };
}

// ---------------------------------------------------------------- gölgelendirici
const KOSE = /* glsl */`
  attribute vec4 ia, ib, ic, id; uniform highp sampler2D tKonum; uniform vec4 bOlcu[5];
  mat3 aracKur(out vec3 p, out vec3 n, out vec3 yerel, out vec4 bilgi, out vec2 teker) {
    float kod = floor(ib.z / 8.0 + 0.01); int b = int(ib.z - kod * 8.0 + 0.5); vec4 A = texelFetch(tKonum, ivec2(gl_VertexID, b * 2), 0), B = texelFetch(tKonum, ivec2(gl_VertexID, b * 2 + 1), 0); p = A.xyz; n = B.xyz; teker = vec2(0.0);
    if (A.w > 1.5 && A.w < 2.5) { float r = bOlcu[b].w; teker = vec2(p.y - r, p.z - B.w) / r; float a = -ib.y / r, c = cos(a), s = sin(a); teker = vec2(teker.x * c - teker.y * s, teker.x * s + teker.y * c); }
    if (A.w > 3.5 && b < 2 && id.a < 0.5) p = vec3(0.0, 0.8, 0.0);   // çatı kutusu: takside tabela, dolmuşta güzergâh levhası, otobüste gaz tüpleri
    yerel = p; bilgi = vec4(A.w, float(b), ib.w, id.a); float s = sin(ia.w), c = cos(ia.w), sp = sin(ib.x), cp = cos(ib.x); mat3 M = mat3(vec3(c, 0.0, -s), vec3(-sp * s, cp, -sp * c), vec3(cp * s, sp, cp * c)); p = ia.xyz + M * p; n = M * n; return M; }`;
const PIKSEL = /* glsl */`
  uniform sampler2D tArac, tHat; uniform vec4 bOlcu[5], bYan[5], bOn[5]; uniform vec2 bBant[5]; varying vec3 vAy, vAn, vR1, vR2; varying vec4 vAb; varying vec2 vAt; varying float vHiz;`;
const BOYAMA = /* glsl */`
  float puruz = 0.3, metal = 0.0; vec3 isima = vec3(0.0); {
    vec3 ax = dFdx(vAy), ay = dFdy(vAy); float tur = vAb.x, gece = evren[3]; int b = int(vAb.y + 0.5); vec4 o = bOlcu[b]; vec3 N = normalize(vAn), c;
    if (tur < 0.5) {
      bool yanda = abs(N.x) > 0.6, onde = vAy.z > 0.0; vec4 ry = bYan[b], ro = bOn[b]; float yy = o.z + 0.04 - vAy.y; float bd = o.x * 0.5 - vAy.z; if (b == 4) { if (vAy.x > 0.0) bd += bd > 0.98 && bd < 2.02 ? 2.9 : bd > 5.28 && bd < 6.86 ? -1.66 : 0.0; else if (vAy.y > 2.64 && bd > 0.33 && bd < 1.67) bd = 2.0 - bd; } vec2 u1 = (ry.xy + vec2(bd, yy) * ry.z), u2 = (onde ? ro.xy : ro.zw) + vec2(vAy.x + o.y, yy) * ry.w, olc = 1.0 / vec2(${DW}.0, ${DH}.0); u1 *= olc; u2 *= olc;
      vec2 a = yanda ? textureGrad(tArac, u1, ax.zy * ry.z * olc, ay.zy * ry.z * olc).rg : textureGrad(tArac, u2, ax.xy * ry.w * olc, ay.xy * ry.w * olc).rg;
      vec3 boya = mix(vR1, vR2, step(bBant[b].x, vAy.y) * step(vAy.y, bBant[b].y)); float ks = 1.0 - a.r, cam = ks * smoothstep(0.2, 0.13, a.g), lamba = ks * smoothstep(0.8, 0.93, a.g); c = mix(vec3(a.g * a.g), boya, a.r); c = mix(c, vec3(0.006 + a.g * 0.05), cam);
      puruz = mix(0.62, 0.27, a.r); puruz = mix(puruz, 0.05, cam); c = mix(c, onde ? vec3(0.62) : vec3(0.3, 0.012, 0.01), lamba); puruz = mix(puruz, 0.12, lamba);
      if (vAb.z > -0.5) isima = lamba * (onde ? vec3(1.0, 0.95, 0.86) * mix(0.08, 6.0, gece) : vec3(1.0, 0.03, 0.015) * max(gece * 1.4, vAb.z * mix(1.6, 3.6, gece))); if (b > 2) isima += cam * vec3(1.0, 0.92, 0.78) * gece * (yanda ? 0.2 + 0.16 * smoothstep(0.55, 0.8, vAy.y / o.z) : 0.035) * clamp(1.25 - a.g * 9.0, 0.2, 1.0) * step(-0.5, vAb.z);
      if (b == 4 && vAb.w > 0.002) { vec4 k = yanda ? vec4(o.x * 0.5 - 1.1, 2.645, 1.6, 0.21) : onde ? vec4(0.0, 2.49, 1.94, 0.31) : vec4(0.0, 2.29, 0.62, 0.31); float yn = (yanda ? vAy.x < 0.0 : onde) ? 1.0 : -1.0; vec2 q = vec2(((yanda ? vAy.z : vAy.x) - k.x) * yn / k.z + 0.5, (vAy.y - k.y) / k.w);   // k: tabelanın ortası, altı, eni, boyu
        if (q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0) { bool no = !yanda && !onde; vec2 ek = vec2((no ? 128.0 : 448.0) / 576.0, -64.0 / float(textureSize(tHat, 0).y)), kt = vec2(yn / k.z, 1.0 / k.w) * ek; float isik = textureGrad(tHat, vec2(q.x * ek.x + (no ? 448.0 / 576.0 : 0.0), (q.y - 1.0) * ek.y + (floor(vAb.w * 255.0 + 0.5) - 1.0) * -ek.y), (yanda ? ax.zy : ax.xy) * kt, (yanda ? ay.zy : ay.xy) * kt).r; c = mix(vec3(0.008), vec3(0.5, 0.2, 0.01), isik); puruz = 0.35; isima = vec3(1.0, 0.34, 0.02) * isik * mix(1.5, 2.2, gece); } }
      c *= mix(0.62, 1.0, smoothstep(0.12, 0.55, vAy.y));
    } else if (tur < 1.5) { c = vec3(0.012); puruz = 0.9; }
    else if (tur < 2.5) { float r = length(vAt), q = atan(vAt.x, vAt.y) / 1.2566, k = abs(fract(q) - 0.5); c = vec3(0.022); puruz = 0.85; if (abs(N.x) > 0.5 && r < 0.68) { float kol = b > 2 ? smoothstep(0.2, 0.26, abs(r - 0.42) + k * 0.2) : smoothstep(0.36, 0.3, k + (r - 0.4) * 0.12); c = mix(vec3(0.03), vec3(0.34, 0.35, 0.36), max(kol, max(step(0.6, r), step(r, 0.18)))); puruz = 0.35; metal = 0.5; } }
    else if (tur < 3.5) { c = b > 2 ? vec3(0.02) : vR1; }
    else { c = b < 2 ? vec3(0.85, 0.5, 0.02) : b == 3 ? vec3(0.42, 0.02, 0.018) : vR1; if (b < 2) isima = c * gece * 1.5; else if (b == 3) { float yz = step(abs(vAy.y - 2.75), 0.035) * step(abs(vAy.x), 0.5) * step(0.35, fract(vAy.x * 9.0 + 0.2)) * step(0.5, N.z); c = mix(c, vec3(0.8), yz); isima = c * gece * 0.5; } }
    isima += c * vec3(1.0, 0.74, 0.46) * gece * (0.075 + 0.05 * N.y);   // sokak lambasından gelen ışık
    diffuseColor.rgb = c; }`;

/** Dünya hızının (m/sn; x doğu, z güney) piksele yazılan sayısı: 2 + yön dilimi (60) * 32 + hız adımı (1,25 m/sn). Duran araçta 0 */
// ---- oyun sürerken arka planda hazırlanan işler için
export const nefes = () => new Promise(r => setTimeout(r, 0));
/** Bir sonraki karenin çizilmesini bekler; sekme gizliyse beklemez */
export const kare = () => typeof requestAnimationFrame === 'function' && !document.hidden ? new Promise(r => { const z = setTimeout(r, 120); requestAnimationFrame(() => { clearTimeout(z); setTimeout(r, 0); }); }) : nefes();
/** Ekran kartı o ana kadar verilen işi bitirince döner. Karta soru sormadan önce beklenir: soru bütün sıranın bitmesini bekletir, oyun o süre durur */
export async function kartBitsin(c) {
  const gl = c.getContext(), s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); if (!s) return kare(); gl.flush();   // kare başında değil sık sık bakılır: iş biter bitmez, yeni kare sıraya girmeden dönsün
  try { for (;;) { await new Promise(r => setTimeout(r, 4)); if (gl.isContextLost()) throw new Error('ekran kartı bağlantısı koptu'); const d = gl.clientWaitSync(s, 0, 0); if (d === gl.WAIT_FAILED) throw new Error('ekran kartı yanıt vermedi'); if (d !== gl.TIMEOUT_EXPIRED) return; } } finally { gl.deleteSync(s); }
}
/** Nesnenin gölgelendiricilerini çizileceği hedefe göre önceden derletir (hedef verilmezse oyunun ana hedefi). Kare başına bir malzeme gönderilir; derleme sürücünün iş parçacıklarında sürer, ilk görünüşte oyun beklemez */
export async function ondenDerle(kok, { cizer: c, kam, sahne, g }, hedef = null) {
  const rt = hedef || (g?.efekt ? new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }) : null), soz = [], gor = new Set(), L = []; kok.traverse(q => { if (q.material && !gor.has(q.material)) { gor.add(q.material); L.push(q); } });
  for (const q of L) { const eski = c.getRenderTarget(); if (rt) c.setRenderTarget(rt); soz.push(c.compileAsync(q, kam, sahne)); if (rt) c.setRenderTarget(eski); await kare(); } await Promise.all(soz); if (!hedef) rt?.dispose();
  // three bir gölgelendiricinin değişkenlerini ilk çizimde karta sorar; hepsi burada, kart boşken ve bir arada sorulur
  await kartBitsin(c); for (const q of L) for (const m of [q.material].flat()) { const p = c.properties.get(m).currentProgram; p?.getUniforms(); p?.getAttributes(); }
}

export const hizKodu = (vx, vz) => { const v = Math.hypot(vx, vz); return v < 0.05 ? 0 : 2 + (Math.round(Math.atan2(vz, vx) / 0.10471976) + 60) % 60 * 32 + Math.min(31, Math.round(v / 1.25)); };

/** Ekrana göre düzey uzaklığı: 68 derecelik bakışta yakın 42 m, orta 180 m'ye kadar (sonra bir pikselin altındaki farklar kalır); dürbün gibi dar bakışta uzar */
const DUZEY = { yakin: 28.4, orta: 121.4, yakinEn: 250, ortaEn: 700, kirp: true }; export const GOLGE_UZ2 = 32400;
/** Çizimden hemen önce, çizen kameraya göre doldurulan grup: görüş dışındaki araç ekran kartına gitmez */
class AracGrup extends THREE.LOD { constructor(f) { super(); this.f = f; } update(kam) { this.f(kam); } raycast() {} }

/** ince: yakın ve orta düzey de kurulsun (parlak malzeme). kapasite: örnek sayısı. Döner: { grup, yakin, orta, uzak, basla(), yaz(araç, kameraya uzaklığın karesi), bitir() } */
export function aracKur(kapasite, ince) {
  const tA = doku(), grup = new AracGrup(kam => doldur(kam)); grup.name = 'araclar';
  const V4 = f => ({ value: BICIM.map((b, i) => new THREE.Vector4(...f(b, i))) }), ortak = { bOlcu: V4(b => [b.L, b.W, b.H, b.r]), bYan: V4((b, i) => [...YER[i].yan, OL[i], ONOL[i]]), bOn: V4((b, i) => [...YER[i].on, ...YER[i].arka]), bBant: { value: BANT.map(b => new THREE.Vector2(...b)) }, tArac: { value: tA }, tHat: { value: new THREE.DataTexture(new Uint8Array(4), 1, 1) } };
  const mal = (konum, parlak) => {
    const m = parlak ? new THREE.MeshStandardMaterial() : new THREE.MeshLambertMaterial(); m.name = 'arac'; m.customProgramCacheKey = () => 'arac' + parlak;
    m.onBeforeCompile = s => { Object.assign(s.uniforms, ortak, { tKonum: { value: konum } });
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${KOSE}\n varying vec3 vAy, vAn, vR1, vR2; varying vec4 vAb; varying vec2 vAt; varying float vHiz;`).replace('#include <beginnormal_vertex>', 'vec3 arP, objectNormal, arY; vec4 arB; vec2 arT; mat3 arM = aracKur(arP, objectNormal, arY, arB, arT); vAy = arY; vAn = objectNormal * arM; vAb = arB; vAt = arT; vR1 = ic.rgb * ic.rgb; vR2 = id.rgb * id.rgb; vHiz = floor(ib.z / 8.0 + 0.01);').replace('#include <begin_vertex>', 'vec3 transformed = arP;');
      s.fragmentShader = s.fragmentShader.replace('#include <clipping_planes_pars_fragment>', `#include <clipping_planes_pars_fragment>\n${PIKSEL}`).replace('#include <color_fragment>', BOYAMA).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = puruz;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metal;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += isima;').replace('#include <dithering_fragment>', '#include <dithering_fragment>\n if (vHiz > 1.5) gl_FragColor.a = floor(vHiz + 0.5);');   // hareketli araç kendi hızını yazar (goruntu.js birikimi okur)
      if (parlak) s.fragmentShader = s.fragmentShader.replace('#include <aomap_fragment>', '#include <aomap_fragment>\n { vec3 yr = inverseTransformDirection(reflect(-normalize(vViewPosition), normal), viewMatrix); reflectedLight.indirectSpecular *= mix(vec3(0.34, 0.4, 0.48), vec3(1.0), smoothstep(-0.12, 0.06, yr.y)); }');   // yere bakan yansıma koyu asfalttır
    };
    return m; };
  // örnek verisi iki tampondur: 8 ondalık (yer, yön, eğim, yol, biçim + hız kodu, fren) ve 8 bayt (iki renk, taksi)
  const kur = (g, konum, m, ad) => { const F = new THREE.InstancedInterleavedBuffer(new Float32Array(kapasite * 8), 8), C = new THREE.InstancedInterleavedBuffer(new Uint8Array(kapasite * 8), 8); F.setUsage(THREE.DynamicDrawUsage); C.setUsage(THREE.DynamicDrawUsage); g.setAttribute('ia', new THREE.InterleavedBufferAttribute(F, 4, 0)); g.setAttribute('ib', new THREE.InterleavedBufferAttribute(F, 4, 4)); g.setAttribute('ic', new THREE.InterleavedBufferAttribute(C, 4, 0, true)); g.setAttribute('id', new THREE.InterleavedBufferAttribute(C, 4, 4, true)); g.instanceCount = 0;
    const o = new THREE.Mesh(g, m); o.name = ad; o.frustumCulled = false; o.matrixAutoUpdate = false; o.receiveShadow = true; o.visible = false; o.userData = { F, C, n: 0, ucgen: g.index.count / 3, konum }; grup.add(o); return o; };
  const U = aracGeo(false), uzak = kur(U.g, U.konum, mal(U.konum, ince), 'arac-uzak'); let yakin = null, orta = null, golge = null;
  if (ince) {
    const Y = aracGeo(true), m = mal(Y.konum, true); yakin = kur(Y.g, Y.konum, m, 'arac-yakin'); orta = kur(Y.orta, Y.konum, m, 'arac-orta'); golge = kur(Y.golge, Y.konum, m, 'arac-golge');
    // gölgeyi kameradan bağımsız ayrı bir çizim düşürür: görüşün dışındaki aracın gölgesi de yere düşer; asıl çizimde bu ağ boş geçer
    const d = new THREE.MeshDepthMaterial(); d.customProgramCacheKey = () => 'arac-golge'; d.onBeforeCompile = s => { Object.assign(s.uniforms, { bOlcu: ortak.bOlcu, tKonum: { value: Y.konum } }); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${KOSE}`).replace('#include <begin_vertex>', 'vec3 transformed, arN, arY; vec4 arB; vec2 arT; aracKur(transformed, arN, arY, arB, arT);'); }; golgeAyar(golge, d);
    golge.onBeforeRender = () => { golge.geometry.instanceCount = 0; }; golge.onAfterRender = () => { golge.geometry.instanceCount = golge.userData.n; };
  }
  const L = []; let say = 0; const D2 = new Float32Array(kapasite), H2 = BICIM.map(b => b.H / 2), R = BICIM.map(b => Math.hypot(b.L / 2 + 0.3, b.W + 0.3, b.H / 2 + 0.3)), M = new THREE.Matrix4(), PL = new Float32Array(16);
  const yerlestir = (a, o) => { const u = o.userData, i = u.n++ * 8, F = u.F.array, C = u.C.array, r1 = a.r1, r2 = a.r2; F[i] = a.x; F[i + 1] = a.y; F[i + 2] = a.z; F[i + 3] = a.aci; F[i + 4] = a.egim; F[i + 5] = a.yol; F[i + 6] = a.b + 8 * a.kod; F[i + 7] = a.fren; C[i] = r1[0]; C[i + 1] = r1[1]; C[i + 2] = r1[2]; C[i + 4] = r2[0]; C[i + 5] = r2[1]; C[i + 6] = r2[2]; C[i + 7] = a.taksi ? 255 : a.hat ? a.hat.sira : 0; };
  const gonder = o => { const { n, F, C } = o.userData; o.visible = n > 0; o.geometry.instanceCount = n; if (n) for (const k of [F, C]) { k.clearUpdateRanges(); k.addUpdateRange(0, n * 8); k.needsUpdate = true; } };
  /** Kameranın gördüğü araçlar ekrandaki boylarına göre üç düzeye dağıtılır */
  function doldur(kam) {
    const e = M.multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse).elements; for (let k = 0; k < 4; k++) { const s = k & 1 ? -1 : 1, q = k >> 1, a = e[3] + s * e[q], b = e[7] + s * e[4 + q], c = e[11] + s * e[8 + q], d = e[15] + s * e[12 + q], l = Math.hypot(a, b, c) || 1; PL[k * 4] = a / l; PL[k * 4 + 1] = b / l; PL[k * 4 + 2] = c / l; PL[k * 4 + 3] = d / l; }   // yalnız yan yüzler: arkada kalan da bunlardan birinin dışındadır
    const p = kam.projectionMatrix.elements[5], y0 = Math.min(DUZEY.yakinEn, DUZEY.yakin * p), o0 = Math.min(DUZEY.ortaEn, Math.max(180, DUZEY.orta * p)), y1 = (y0 * 1.05) ** 2, y2 = y0 * y0, o1 = (o0 * 1.03) ** 2, o2 = o0 * o0; uzak.userData.n = 0; if (yakin) yakin.userData.n = orta.userData.n = 0;
    for (let i = 0; i < say; i++) {
      const a = L[i], x = a.x, y = a.y + H2[a.b], z = a.z, r = DUZEY.kirp ? -R[a.b] : -1e9; if (PL[0] * x + PL[1] * y + PL[2] * z + PL[3] < r || PL[4] * x + PL[5] * y + PL[6] * z + PL[7] < r || PL[8] * x + PL[9] * y + PL[10] * z + PL[11] < r || PL[12] * x + PL[13] * y + PL[14] * z + PL[15] < r) continue;
      if (!yakin) { yerlestir(a, uzak); continue; } const u = D2[i], k = a.duzey, n = u < (k === 2 ? y1 : y2) ? 2 : u < (k ? o1 : o2) ? 1 : 0; a.duzey = n; yerlestir(a, n === 2 ? yakin : n ? orta : uzak);   // sınırda gidip gelen araç titremesin diye bulunduğu düzeyde biraz fazla kalır
    }
    gonder(uzak); if (yakin) { gonder(yakin); gonder(orta); }
  }
  return { grup, yakin, orta, uzak, golge, duzey: DUZEY, /** hat tabelalarının dokusu (otobus.js, tabelaDoku) */ tabela(t) { ortak.tHat.value = t; },
    basla() { say = 0; if (golge) golge.userData.n = 0; },
    /** a: { x, y, z, aci, egim, yol (m, teker dönüşü), b (biçim), kod (hizKodu; park hâlinde 0), fren (-1 park, 0..1), r1, r2 (0-255 üçlü), taksi }; uz2: kameraya uzaklığın karesi */
    yaz(a, uz2) { L[say] = a; D2[say++] = uz2; if (golge && uz2 < GOLGE_UZ2) yerlestir(a, golge); },
    bitir() { if (golge) gonder(golge); L.length = say; } };
}
