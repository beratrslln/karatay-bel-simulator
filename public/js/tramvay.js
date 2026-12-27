// Konya tramvayı: Škoda 28T (ForCity Classic). Beş bölüm rayın üstünde ayrı ayrı döner, körükler aralarını kapatır.
// Bütün tramvaylar iki çizimdir: yakın (ayrıntılı) ve uzak (sade). Bir örnek = bir tramvay; bölümlerin yeri örnek verisinden gelir.
// ÖLÇÜLÜ (yayımlanmış): boy 32,52 m, en 2,55 m, gövde yüksekliği 3,56 m, 5 bölüm, 3 sabit boji (1, 3 ve 5. bölüm), yanda 6 kapı.
// FOTOĞRAFTAN ORANLA: bölüm boyları (uç 6,85 / kapılı 6,2 / orta 3,75 / körük 0,67 m), burun profili, pencere ve kapı yerleri, renk düzeni.
// Hareket burada değildir: her tramvayın yeri tram-tarife.js çizelgesinden, saate bakılarak okunur.
// TAHMİN: teker çapı 0,6 m, dingil arası 1,85 m, akım alıcının kol boyları, çatı kutularının boyutları, içerideki koltuk düzeni.
// Kaynak: en/cs.wikipedia "Škoda 28T", Wikimedia Commons "Škoda 28T in Konya" fotoğrafları; ray ve durak yerleri OpenStreetMap.
import * as THREE from 'three';
import { evren } from './atmosfer.js'; import { KAPILI, ORTA, KORUK, BOJI, hatlariKur, tarifeden, diz, yonNo } from './tram-tarife.js'; import { dunya, TABAN } from './tram-plan.js';

const AW = 1024, AH = 896, OL = 100;                                                                         // doku ve ölçeği (piksel/m)
const R = { kapili: [2, 0], orta: [628, 0], uc: [2, 342], burun: [462, 342, 300], kabin: [768, 344, 250, 188], cati: [768, 540, 128, 128], yazi: [2, 690], koltuk: [518, 690, 504, 204] };
// köşe türleri: 0 boya | 1 pencere | 6 körük | 7 mat | 8 metal | 9 kapı kanadı | 10 parlak siyah | 11 kapı açıklığı | 12 burun ve ön cam
// iç mekân (tram-ic.js): 13 yüzey (har: 1 metal, 2 kumaş; ek: pürüz) | 14 tavan ışığı | 15 ledli yazı | 17 kapı kanadının içi | 18 saydam cam | 19 körüğün içi
const YAZI = ['H4 ALAADDİN', 'H5 ŞEHİR HASTANESİ', 'H1 ALAADDİN', 'H2 S.ÜNİVERSİTESİ'];

// yan duvar: yükseklik → yarı en
const YAN = [[0.17, 1.225], [0.3, 1.245], [0.66, 1.268], [1.16, 1.275], [1.9, 1.264], [2.63, 1.24], [2.96, 1.222], [3.2, 1.19], [3.33, 1.145], [3.45, 1.07], [3.53, 0.97], [3.565, 0.86]];
// burun: yükseklik, ucun körükten uzaklığı, yarı en
const BURUN = [[0.17, 6.30, 1.12], [0.21, 6.50, 1.17], [0.32, 6.67, 1.215], [0.48, 6.75, 1.248], [0.64, 6.785, 1.265], [0.72, 6.795, 1.268], [0.84, 6.83, 1.271], [0.96, 6.85, 1.273], [1.06, 6.815, 1.274], [1.15, 6.70, 1.275], [1.25, 6.50, 1.275], [1.35, 6.28, 1.274], [1.41, 6.235, 1.273], [1.7, 6.16, 1.268], [2.0, 6.07, 1.262], [2.3, 5.97, 1.253], [2.6, 5.86, 1.242], [2.86, 5.765, 1.228], [2.92, 5.77, 1.225], [2.965, 5.86, 1.222], [3.0, 5.85, 1.218], [3.17, 5.61, 1.196], [3.3, 5.38, 1.157], [3.42, 5.1, 1.095], [3.51, 4.86, 1.0], [3.565, 4.6, 0.86]];
export const GECIT = 0.8;                                                                                     // körük geçidinin yarı eni
const US = 2.4, DUZ = 4.55;                                                                                  // burun eğrisinin üssü, düz duvarın bittiği yer
const ara = (T, y, k) => { let i = 1; while (i < T.length - 1 && T[i][0] < y) i++; const a = T[i - 1], b = T[i], t = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0]))); return a[k] + (b[k] - a[k]) * t; };
const yanEn = y => ara(YAN, y, 1);
const burunNokta = (f, y) => { const a = f * Math.PI / 2, z = ara(BURUN, y, 1), b = ara(BURUN, y, 2), w = b + (yanEn(y) - b) * f ** 4; return [w * Math.sin(a) ** (2 / US), y, DUZ + (z - DUZ) * Math.max(0, Math.cos(a)) ** (2 / US)]; };
const burunF = (z, y) => z <= DUZ ? 1 + (DUZ - z) / 2.75 : Math.acos(Math.min(1, ((z - DUZ) / (ara(BURUN, y, 1) - DUZ)) ** (US / 2))) / (Math.PI / 2);
const burunX = (x, y) => Math.asin(Math.min(1, (x / ara(BURUN, y, 2)) ** (US / 2))) / (Math.PI / 2);

// ---------------------------------------------------------------- doku: kırmızı = grilik, yeşil = hat rengi, mavi = geometrik desen, saydamlık = ışık/örtme
function dokular() {
  const tuval = () => { const c = document.createElement('canvas'); c.width = AW; c.height = AH; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000'; x.fillRect(0, 0, AW, AH); x.lineJoin = x.lineCap = 'round'; return x; };
  const T = [tuval(), tuval(), tuval(), tuval()], gr = v => { const k = Math.round(v * 255); return `rgb(${k},${k},${k})`; };
  // bir biçimi dört katmana birden boyar: [grilik, hat rengi, desen, ışık]
  const boya = (yol, d, kalin = 0) => T.forEach((x, i) => { if (d[i] == null) return; x.beginPath(); yol(x); if (kalin) { x.lineWidth = kalin; x.strokeStyle = gr(d[i]); x.stroke(); } else { x.fillStyle = gr(d[i]); x.fill(); } });
  const kirp = (x, y, w, h, is) => { for (const c of T) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); } is(); for (const c of T) c.restore(); };
  const kut = (x, y, w, h) => c => c.rect(x, y, w, h), cok = (l, kapat = true) => c => { l.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (kapat) c.closePath(); }, daire = (x, y, r) => c => { c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); };
  // yumuşak eğri: noktalardan geçen Catmull-Rom
  const egri = (l, n = 10) => { const s = []; for (let i = 0; i < l.length - 1; i++) { const a = l[Math.max(0, i - 1)], b = l[i], c = l[i + 1], d = l[Math.min(l.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; s.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } } s.push(l.at(-1)); return s; };
  const G = 0.78, B = 0.95, V = [B, 1, 0, 0], D = [B, 0, 1, 0], GUMUS = [G, 0, 0, 0], BEYAZ = [B, 0, 0, 0], SIYAH = [0.09, 0, 0, 0], CIZGI = [0.4, 0, 0, null];
  const Y = (r, y) => r[1] + (3.6 - y) * OL;
  // --- düz yan duvar: bütün bölümlerde ortak kuşaklar
  const yan = (r, boy, ek) => kirp(r[0], r[1], boy * OL, 341, () => {
    const X = z => r[0] + z * OL, dik = (z0, z1, y0, y1, d) => boya(kut(X(z0), Y(r, y1), (z1 - z0) * OL, (y1 - y0) * OL), d);
    dik(0, boy, 0.1, 3.6, GUMUS); dik(0, boy, 2.6, 2.965, BEYAZ); dik(0, boy, 2.965, 3.19, V); dik(0, boy, 0.6, 1.2, BEYAZ); dik(0, boy, 0.68, 1.13, D); dik(0, boy, 1.16, 2.64, SIYAH);
    boya(kut(X(0), Y(r, 0.62), boy * OL, 1.6), CIZGI); ek(X, dik); boya(kut(X(0), Y(r, 3.205), boy * OL, 1.2), [0.5, null, null, null]);
  });
  const etekYay = (r, X, z0, z1) => { const o = (z0 + z1) / 2, l = []; for (let i = 0; i <= 24; i++) { const z = z0 + (z1 - z0) * i / 24; l.push([X(z), Y(r, 0.17 + 0.27 * Math.sqrt(Math.max(0, 1 - ((z - o) / (z1 - o)) ** 2)))]); } boya(cok(l, false), [B, 1, 0, 0], 5); };
  const kapak = (r, X, l) => { for (const z of l) boya(kut(X(z), Y(r, 0.6), 1.6, 45), CIZGI); };
  yan(R.kapili, KAPILI, (X, dik) => { for (const z of [0.42, 4.33]) dik(z - 0.03, z + 1.48, 0.28, 2.64, SIYAH); dik(1.87, 1.96, 0.62, 1.2, GUMUS); dik(4.24, 4.33, 0.62, 1.2, GUMUS); kapak(R.kapili, X, [2.6, 3.6]); for (const z of [2.25, 3.95]) boya(daire(X(z), Y(R.kapili, 0.52), 3), [0.55, null, null, null]); });
  yan(R.orta, ORTA, X => {   // orta bölüm: kuşak ortada sivri bir uçla aşağı iner
    const r = R.orta, l = [[0.9, 2.97], [1.45, 2.93], [1.75, 2.82], [1.875, 2.66], [2.0, 2.82], [2.3, 2.93], [2.85, 2.97]]; boya(cok(l.map(p => [X(p[0]), Y(r, p[1])])), V); etekYay(r, X, 0.75, 3.0); kapak(r, X, [0.6, 3.15]); });
  // --- uç bölüm ve burun aynı çizimi iki ayrı açılımda kullanır
  const ucCiz = M => {
    const P = l => l.map(p => M(p[0], p[1]));
    // hat rengi: çatıdaki kuşaktan kapının üstünden geçip sürücü penceresini saran geniş yay
    const ust = egri([[1.7, 2.965], [2.5, 2.93], [3.05, 2.8], [3.6, 2.45], [3.95, 1.95], [4.13, 1.4], [4.2, 0.95], [4.32, 0.74]]), on = egri([[4.62, 0.66], [4.86, 0.78], [5.02, 1.05], [5.1, 1.45], [5.08, 2.1], [4.98, 2.7], [4.86, 3.02], [4.7, 3.19]]);
    boya(cok([...P(ust), ...P(on), ...P([[4, 3.19], [3, 3.19], [1.7, 3.19]])]), V);
    boya(cok([...P(egri([[4.23, 1.16], [4.27, 0.92], [4.42, 0.8], [4.62, 0.76], [4.8, 0.86], [4.92, 1.06], [4.99, 1.36], [4.99, 1.7]])), ...P([[4.92, 1.42], [4.74, 1.16], [4.55, 1.06], [4.4, 1.12], [4.3, 1.4]])]), D);
    boya(cok(P(egri([[4.3, 2.62], [4.62, 2.64], [4.93, 2.6], [4.985, 2.3], [5.0, 1.85], [4.9, 1.42], [4.74, 1.17], [4.55, 1.08], [4.4, 1.15], [4.3, 1.45], [4.29, 2.1], [4.3, 2.62]]))), SIYAH);   // sürücü yan penceresi
    boya(cok(P(egri([[5.16, 3.16], [5.24, 2.8], [5.33, 2.2], [5.36, 1.6], [5.32, 1.3]])), false), [B, 1, 0, 0], 2.6);                                                                          // ön direğin önündeki ince yay
  };
  yan(R.uc, DUZ, (X, dik) => {
    const r = R.uc; dik(3.1, 4.15, 0.28, 2.64, SIYAH); dik(4.15, DUZ, 0.2, 2.96, GUMUS); ucCiz((z, y) => [X(z), Y(r, y)]); dik(3.1, 4.12, 0.28, 2.64, SIYAH); etekYay(r, X, 0.72, 3.02); kapak(r, X, [0.55, 3.05, 4.2]); boya(daire(X(2.4), Y(r, 1.145), 2.5), [0.85, 0, 0, null]);
  });
  { const r = R.burun, M = (z, y) => [r[0] + burunF(z, y) * r[2], Y(r, y)], N = (f, y) => [r[0] + f * r[2], Y(r, y)], H = l => l.map(p => N(p[0], p[1]));
    kirp(r[0] - 2, r[1], r[2] + 4, 341, () => {
      boya(kut(r[0] - 2, r[1], r[2] + 4, 341), GUMUS);
      ucCiz(M);
      boya(cok(H([...egri([[-0.02, 2.985], [0.5, 2.985], [0.78, 2.97]]), ...egri([[0.8, 3.0], [0.76, 3.12], [0.5, 3.165], [-0.02, 3.17]])])), D);                          // cam üstü desen
      boya(cok(H([...egri([[-0.02, 1.115], [0.2, 1.12], [0.34, 1.19], [0.5, 1.28], [0.6, 1.345]]), [0.58, 1.375], [-0.02, 1.375]])), D);                                   // kaput deseni
      const far = egri([[0.235, 1.075], [0.33, 1.155], [0.47, 1.235], [0.64, 1.3], [0.78, 1.31], [0.815, 1.22], [0.77, 1.08], [0.64, 1.0], [0.46, 0.985], [0.32, 1.02], [0.235, 1.075]]);
      boya(cok(H(far)), V, 11); boya(cok(H(far)), V); boya(cok(H(egri([[0.7, 1.3], [0.82, 1.42], [0.86, 1.62]])), false), V, 7);                                               // far çerçevesi
      boya(cok(H(far.map(p => [0.53 + (p[0] - 0.53) * 0.93, 1.13 + (p[1] - 1.13) * 0.84]))), SIYAH);
      for (const [f, y, q, m] of [[0.44, 1.105, 7.5, 1], [0.62, 1.145, 8, 0]]) { boya(daire(...N(f, y), q + 2.2), [0.34, 0, 0, 0]); boya(daire(...N(f, y), q), [0.6, m, 0, 0.92]); if (m) boya(daire(...N(f, y), 3), [0.3, 0, 0, 0]); else boya(daire(...N(f, y), 3), [1, 0, 0, 1]); }
      boya(cok(H([[0.5, 1.2], [0.6, 1.232], [0.72, 1.252]]), false), [0.7, 0, 0, 0.5], 2.2);                                                                                // gündüz ışığı çizgisi
      boya(cok(H(egri([[-0.02, 0.735], [0.4, 0.735], [0.62, 0.71], [0.8, 0.64], [1.02, 0.61]])), false), [0.16, 0, 0, 0], 2.2);                                                  // tampon çizgisi
      boya(cok(H([[0.255, 1.06], [0.29, 0.92], [0.33, 0.74]]), false), [0.22, 0, 0, 0], 1.8); boya(cok(H([[0.8, 1.05], [0.84, 0.85], [0.82, 0.64]]), false), [0.3, 0, 0, 0], 1.6);
      boya(cok(H(egri([[-0.02, 0.62], [0.3, 0.62], [0.5, 0.58], [0.56, 0.5], [0.48, 0.41], [0.3, 0.38], [-0.02, 0.38]]))), [0.66, 0, 0, 0]); boya(cok(H([[-0.02, 0.5], [0.42, 0.5]]), false), [0.52, 0, 0, 0], 1.6);
      for (const y of [0.555, 0.475]) { boya(daire(...N(0.36, y), 4.2), [0.25, 0, 0, 0]); boya(daire(...N(0.36, y), 2.8), [0.7, 0, 0, 0]); }
      boya(cok(H([[0.52, 0.665], [0.62, 0.65], [0.61, 0.6], [0.52, 0.61]])), [0.4, 1, 0, 0.6]);                                                                                  // tampon köşesindeki kırmızı lamba
      boya(cok(H(egri([[-0.02, 0.2], [0.5, 0.2], [0.8, 0.22], [1.02, 0.3]])), false), [B, 1, 0, 0], 4); boya(cok(H([[-0.02, 3.2], [1.02, 3.2]]), false), [0.5, 0, 0, 0], 1.4);
    }); }
  // --- kabin: gösterge arkasındaki koltuk ve sürücü (x −1,2..1,2 / y 0,9..2,7)
  { const [x0, y0, w, h] = R.kabin, X = x => x0 + (x + 1.2) / 2.4 * w, YY = y => y0 + (2.7 - y) / 1.8 * h, q = l => l.map(p => [X(p[0]), YY(p[1])]);
    boya(cok(q([[-0.3, 0.9], [-0.3, 1.72], [-0.2, 1.86], [0.2, 1.86], [0.3, 1.72], [0.3, 0.9]])), [0.1, 0, 0, 1]); boya(cok(q(egri([[-0.27, 0.9], [-0.26, 1.42], [-0.12, 1.56], [0.12, 1.56], [0.26, 1.42], [0.27, 0.9]]))), [0.3, 0, 0, 1]); boya(cok(q([[-0.07, 1.4], [0.07, 1.4], [0.02, 1.2]])), [0.8, 0, 0, 1]);
    boya(daire(X(0), YY(1.72), 11.5), [0.62, 0, 0, 1]); boya(c => { c.arc(X(0), YY(1.745), 12, Math.PI, 0); }, [0.12, 0, 0, 1]); for (const s of [-1, 1]) boya(cok(q([[s * 0.24, 1.38], [s * 0.42, 1.12], [s * 0.3, 0.95]]), false), [0.28, 0, 0, 1], 9); boya(cok(q([[-1.1, 0.9], [-1.05, 1.3], [-0.6, 1.36], [-0.55, 0.9]])), [0.07, 0, 0, 1]); boya(cok(q([[0.55, 0.9], [0.6, 1.34], [1.05, 1.3], [1.1, 0.9]])), [0.07, 0, 0, 1]); }
  // --- çatı kliması: iki pervane
  { const [x, y, w, h] = R.cati; boya(kut(x - 2, y - 2, w + 4, h + 4), [0.62, 0, 0, 0]); boya(kut(x + 5, y + 5, w - 10, h - 10), [0.55, 0, 0, 0]); for (const c of [36, 92]) { boya(daire(x + c, y + 40, 23), [0.2, 0, 0, 0]); for (let r = 6; r < 23; r += 5) boya(daire(x + c, y + 40, r), [0.42, 0, 0, 0], 1.2); boya(daire(x + c, y + 40, 5), [0.4, 0, 0, 0]); } for (let k = 0; k < 9; k++) boya(kut(x + 14, y + 78 + k * 4.6, w - 28, 2), [0.3, 0, 0, 0]); }
  // --- ledli gösterge: 128 x 12 nokta, nokta başına 4 piksel
  { const c = document.createElement('canvas'), n = 128; c.width = n; c.height = 12; const x = c.getContext('2d', { willReadFrequently: true });
    YAZI.forEach((s, k) => { x.fillStyle = '#000'; x.fillRect(0, 0, n, 12); x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; x.font = 'bold 10px Arial, sans-serif'; const w = x.measureText(s).width, o = Math.min(1, 124 / w); x.save(); x.translate(Math.round((n - w * o) / 2), 11); x.scale(o, 1); x.fillText(s, 0, 0); x.restore(); const d = x.getImageData(0, 0, n, 12).data; T[3].fillStyle = '#fff'; for (let j = 0; j < 12; j++) for (let i = 0; i < n; i++) if (d[(j * n + i) * 4] > 105) T[3].fillRect(R.yazi[0] + i * 4 + 0.4, R.yazi[1] + k * 48 + j * 4 + 0.4, 3.2, 3.2); }); }
  // --- koltuk, direk ve yolcu gölgeleri (4,2 m x 2,14 m, döşenir)
  { const [x0, y0, w, h] = R.koltuk, X = z => x0 + z / 4.2 * w, YY = y => y0 + (2.5 - y) / 2.14 * h, q = l => l.map(p => [X(p[0]), YY(p[1])]);
    kirp(x0, y0, w, h, () => {
      for (const [z, yon] of [[0.35, 1], [1.15, 1], [2.55, -1], [3.35, -1]]) { const z1 = z + 0.42 * yon; boya(cok(q([[z, 0.78], [z1, 0.8], [z1, 0.86], [z, 0.86]])), [0.3, 0.5, 0, 1]); boya(cok(q([[z - 0.03 * yon, 0.76], [z + 0.05 * yon, 0.78], [z - 0.06 * yon, 1.4], [z - 0.14 * yon, 1.42]])), [0.34, 0.6, 0, 1]); boya(cok(q([[z + 0.2 * yon, 0.78], [z + 0.2 * yon, 0.36]]), false), [0.3, 0, 0, 1], 5); }
      for (const z of [0.02, 1.98, 2.1, 4.1]) boya(kut(X(z), y0, 3.4, h), [0.74, 0, 0, 1]); boya(kut(x0, YY(2.08), w, 3), [0.7, 0, 0, 1]); for (let z = 0.25; z < 4.2; z += 0.36) { boya(cok(q([[z, 2.06], [z, 1.9]]), false), [0.25, 0, 0, 1], 2.4); boya(daire(X(z), YY(1.86), 4), [0.32, 0, 0, 1], 2); }
      const otur = (z, g, sac) => { boya(cok(q(egri([[z - 0.13, 0.86], [z - 0.15, 1.25], [z - 0.08, 1.42], [z + 0.08, 1.42], [z + 0.15, 1.25], [z + 0.3, 1.0], [z + 0.3, 0.86], [z - 0.13, 0.86]]))), [g, 0, 0, 1]); boya(daire(X(z), YY(1.56), 11.5), [0.6, 0, 0, 1]); boya(c => c.arc(X(z), YY(1.585), 12, Math.PI, 0.3), [sac, 0, 0, 1]); }, ayak = (z, g, sac) => { boya(cok(q(egri([[z - 0.16, 0.36], [z - 0.2, 1.1], [z - 0.19, 1.55], [z - 0.08, 1.68], [z + 0.08, 1.68], [z + 0.19, 1.55], [z + 0.2, 1.1], [z + 0.16, 0.36]]))), [g, 0, 0, 1]); boya(daire(X(z), YY(1.83), 11.5), [0.58, 0, 0, 1]); boya(c => c.arc(X(z), YY(1.86), 12, Math.PI, 0), [sac, 0, 0, 1]); };
      otur(0.45, 0.22, 0.12); otur(2.45, 0.42, 0.2); otur(3.22, 0.16, 0.3); ayak(1.72, 0.27, 0.1); ayak(3.78, 0.36, 0.16);
    }); }
  const V8 = T.map(x => x.getImageData(0, 0, AW, AH).data), d = new Uint8Array(AW * AH * 4); for (let i = 0; i < AW * AH; i++) for (let k = 0; k < 4; k++) d[i * 4 + k] = V8[k][i * 4];
  const t = new THREE.DataTexture(d, AW, AH); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; t.name = 'tramvay';
  // --- iç içe geçen Y desenli geometrik örgü: 1 = taş, 0 = aradaki çizgi
  const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', { willReadFrequently: true }), H = Math.sqrt(3); x.fillStyle = '#000'; x.fillRect(0, 0, N, N); x.scale(N, N / H); x.strokeStyle = '#fff'; x.lineWidth = 0.27;
  for (const [a, b] of [[0, 0], [1, 0], [0, H], [1, H], [0.5, H / 2]]) for (const u of [90, 210, 330]) { const r = u * Math.PI / 180; x.beginPath(); x.moveTo(a, b); x.lineTo(a + Math.cos(r) * 0.5, b + Math.sin(r) * 0.5); x.stroke(); }
  const s = x.getImageData(0, 0, N, N).data, e = new Uint8Array(N * N); for (let i = 0; i < N * N; i++) e[i] = s[i * 4]; const p = new THREE.DataTexture(e, N, N, THREE.RedFormat); p.wrapS = p.wrapT = THREE.RepeatWrapping; p.magFilter = THREE.LinearFilter; p.minFilter = THREE.LinearMipmapLinearFilter; p.generateMipmaps = true; p.anisotropy = 4; p.needsUpdate = true;
  return { atlas: t, desen: p };
}

// ---------------------------------------------------------------- geometri
export class Kap {
  constructor() { this.p = []; this.n = []; this.u = []; this.t = []; this.c = []; this.i = []; }
  get say() { return this.p.length / 3; }
  kose(p, n, u, o) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.u.push(u[0], u[1]); this.t.push(o.tur, o.bol ?? 0, o.har ?? 0, o.ek ?? 0); const r = o.renk || [1, 1, 1]; this.c.push(r[0], r[1], r[2], 1); return this.say - 1; }
  /** f(i, j) → [x, y, z, u, v]; dışarı bakan yüz: i × j (ters: arkası) */
  izgara(nu, nv, f, o, ters) {
    const P = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(f(i, j)); const A = (i, j) => P[Math.max(0, Math.min(nv, j)) * (nu + 1) + Math.max(0, Math.min(nu, i))], b = this.say;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = A(i, j), a = A(i - 1, j), c = A(i + 1, j), d = A(i, j - 1), e = A(i, j + 1), U = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], W = [e[0] - d[0], e[1] - d[1], e[2] - d[2]], n = [U[1] * W[2] - U[2] * W[1], U[2] * W[0] - U[0] * W[2], U[0] * W[1] - U[1] * W[0]], l = (Math.hypot(...n) || 1) * (ters ? -1 : 1); this.kose(q, n.map(v => v / l), [q[3] || 0, q[4] || 0], typeof o === 'function' ? o(i, j) : o); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * (nu + 1) + i, c = a + 1, d = a + nu + 1, e = d + 1; ters ? this.i.push(a, d, c, c, d, e) : this.i.push(a, c, d, c, e, d); }
  }
  /** a b c d saat yönünün tersine; uv köşe köşe */
  dort(a, b, c, d, o, uv = [[0, 0], [0, 0], [0, 0], [0, 0]]) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]; let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) || 1; n = n.map(x => x / l); const k = [a, b, c, d].map((p, i) => this.kose(p, n, uv[i], o)); this.i.push(k[0], k[1], k[2], k[0], k[2], k[3]); }
  /** pah: üst kenarların içeri çekilmesi; ust: üst yüz için ayrı nitelik ve uv */
  kutu(x0, x1, y0, y1, z0, z1, o, { pah = 0, alt = false, ust = null, uv = null } = {}) {
    const a = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], b = [[x0 + pah, y1, z0 + pah], [x1 - pah, y1, z0 + pah], [x1 - pah, y1, z1 - pah], [x0 + pah, y1, z1 - pah]];
    this.dort(a[1], a[0], b[0], b[1], o); this.dort(a[2], a[1], b[1], b[2], o); this.dort(a[3], a[2], b[2], b[3], o); this.dort(a[0], a[3], b[3], b[0], o); this.dort(b[0], b[3], b[2], b[1], ust || o, uv || undefined); if (alt) this.dort(a[0], a[1], a[2], a[3], o);
  }
  /** iki nokta arasında ince kare çubuk */
  cubuk(a, b, k, o) { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1, e = d.map(x => x / l), y = Math.abs(e[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]; let s = [e[1] * y[2] - e[2] * y[1], e[2] * y[0] - e[0] * y[2], e[0] * y[1] - e[1] * y[0]]; const m = Math.hypot(...s); s = s.map(x => x / m * k); const t = [e[1] * s[2] - e[2] * s[1], e[2] * s[0] - e[0] * s[2], e[0] * s[1] - e[1] * s[0]], N = (p, u, v) => [0, 1, 2].map(i => p[i] + s[i] * u + t[i] * v), K = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (let i = 0; i < 4; i++) { const u = K[i], v = K[(i + 1) % 4]; this.dort(N(a, ...u), N(a, ...v), N(b, ...v), N(b, ...u), o); } }
  /** ekseni x olan teker */
  teker(x, y, z, r, en, n, o) { const b = this.say, s = Math.sign(x); for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, c = Math.cos(a), d = Math.sin(a); for (const [q, m] of [[x - en / 2 * s, 0], [x + en / 2 * s, 0], [x + en / 2 * s, 1]]) this.kose([q, y + c * r, z + d * r], m ? [s, 0, 0] : [0, c, d], [0, 0], o); } const m = this.kose([x + en * 0.3 * s, y, z], [s, 0, 0], [0, 0], o); for (let i = 0; i < n; i++) { const a = b + i * 3; s > 0 ? this.i.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 2, a + 5, m) : this.i.push(a, a + 1, a + 3, a + 1, a + 4, a + 3, a + 2, m, a + 5); } }
  /** bir bölümün köşelerini düşey eksende yarım döndürüp başka bölüme kopyalar */
  donCopy(bas, basI, bol) { const n = this.say, k = n - bas; for (let i = bas; i < n; i++) { const a = i * 3; this.p.push(-this.p[a], this.p[a + 1], -this.p[a + 2]); this.n.push(-this.n[a], this.n[a + 1], -this.n[a + 2]); this.u.push(this.u[i * 2], this.u[i * 2 + 1]); const t = i * 4; this.t.push(this.t[t], bol, -this.t[t + 2], this.t[t + 3]); this.c.push(...this.c.slice(t, t + 4)); } const m = this.i.length; for (let i = basI; i < m; i++) this.i.push(this.i[i] + k); }
  bitir() { const g = new THREE.InstancedBufferGeometry(), A = (d, k, b) => new THREE.BufferAttribute(d, k, b), n = this.say, N = new Int8Array(n * 4); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) N[i * 4 + k] = Math.round(this.n[i * 3 + k] * 127); g.setAttribute('position', A(new Float32Array(this.p), 3)); g.setAttribute('normal', A(N, 4, true)); g.setAttribute('uv', A(new Float32Array(this.u), 2)); g.setAttribute('nit', A(new Float32Array(this.t), 4)); g.setAttribute('renk', A(Uint8Array.from(this.c, v => Math.round(v * 255)), 4, true)); g.setIndex(this.i); return g; }
}

/** Bütün tramvay. ince: yakın düzey */
export function tramGeo(ince) {
  const K = new Kap(), uv = (px, py) => [px / AW, py / AH], KOYU = [0.028, 0.03, 0.033], SIY = [0.012, 0.012, 0.014], GRI = [0.2, 0.21, 0.22], ACIK = [0.52, 0.54, 0.55];
  // Bir bölümün iki yan duvarı. hucre: [z0, z1, tür]; z0 = bölümün körük tarafı, zk = yerel başlangıç
  const duvar = (bol, reg, boy, zk, hucre) => {
    const SY = [0.17, 0.3, 0.66, 1.16, 1.9, 2.63, 2.96, 3.2, 3.33, 3.45, 3.53, 3.565];
    for (const s of [-1, 1]) {
      const bant = (y, z0, z1, o, f) => K.izgara(1, y.length - 1, (i, j) => { const z = i ? z1 : z0; return [s * yanEn(y[j]), y[j], zk + z, ...f(z, y[j])]; }, o, s > 0);
      const boyaUv = (z, yy) => uv(reg[0] + z * OL, reg[1] + (3.6 - yy) * OL);
      if (!ince) { // sade: boya bir parça, camlar tek kuşak
        bant([0.17, 0.3, 1.16], 0, boy, { tur: 0, bol }, boyaUv); bant([2.63, 3.2, 3.45, 3.565], 0, boy, { tur: 0, bol }, boyaUv);
        const L = hucre.filter(h => h[2] !== 0), a = L[0][0] < 0.45 ? 0 : L[0][0], son = L.at(-1)[1] > boy - 0.45 ? boy : L.at(-1)[1]; if (a > 0) bant([1.16, 2.63], 0, a, { tur: 0, bol }, boyaUv); if (son < boy) bant([1.16, 2.63], son, boy, { tur: 0, bol }, boyaUv);
        bant([1.16, 2.63], a, son, { tur: 1, bol, ek: s * (son - a) }, (q, y) => [q - a, y]); continue;
      }
      for (const [z0, z1, tur, yz] of hucre) {
        const UST = [2.63, 2.96, 3.2, 3.33, 3.45, 3.53, 3.565];
        if (tur === 1) { bant([0.17, 0.3, 0.66, 1.16], z0, z1, { tur: 0, bol }, boyaUv); bant([1.16, 1.9, 2.63], z0, z1, { tur: 1, bol, ek: s * (z1 - z0), har: yz ? 1 : 0 }, (z, y) => [z - z0, y]); bant(UST, z0, z1, { tur: 0, bol }, boyaUv); }
        else if (tur === 9) { // kapı: önde kanatlar, arkada içi görünen açıklık
          bant([0.17, 0.3], z0, z1, { tur: 0, bol }, boyaUv); bant([0.3, 1.16, 1.9, 2.63], z0, z1, { tur: 11, bol }, (z, y) => [z, y]); bant(UST, z0, z1, { tur: 0, bol }, boyaUv);
          const kanat = (a, b, yon) => K.izgara(1, 3, (i, j) => { const yy = [0.3, 1.16, 1.9, 2.64][j], z = i ? b : a; return [s * (yanEn(yy) + 0.012), yy, zk + z, yon > 0 ? z - a : b - z, yy]; }, { tur: 9, bol, har: yon, ek: b - a }, s > 0);
          if (yz) kanat(z0 + 0.01, z1 - 0.01, -1); else { const o = (z0 + z1) / 2; kanat(z0 + 0.01, o - 0.004, -1); kanat(o + 0.004, z1 - 0.01, 1); }
        } else bant(SY, z0, z1, { tur: 0, bol }, boyaUv);
      }
    }
  };
  // Çatı: iç yüzler, güverte ve bölüm uçlarındaki koyu alınlar
  const cati = (bol, z0, z1, alinlar) => {
    const o = { tur: 7, bol, renk: [0.13, 0.135, 0.14] }, w = 0.86, d = 3.34; for (const s of [-1, 1]) { const a = [s * w, 3.565, z0], b = [s * w, 3.565, z1], c = [s * (w - 0.03), d, z1], e = [s * (w - 0.03), d, z0]; s < 0 ? K.dort(a, b, c, e, { ...o, renk: ACIK }) : K.dort(b, a, e, c, { ...o, renk: ACIK }); }
    K.dort([-w, d, z0], [-w, d, z1], [w, d, z1], [w, d, z0], o);
    for (const [z, yon] of alinlar) { const l = ince ? YAN : [YAN[0], YAN[3], YAN[7], YAN[11]]; for (let i = 0; i < l.length - 1; i++) { const [ya, wa] = l[i], [yb, wb] = l[i + 1], k = { tur: 7, bol, renk: KOYU }; if (ince && yb > 0.31 && yb < 2.64) { for (const s of [-1, 1]) { const g = GECIT; yon * s > 0 ? K.dort([s * g, ya, z], [s * wa, ya, z], [s * wb, yb, z], [s * g, yb, z], k) : K.dort([s * wa, ya, z], [s * g, ya, z], [s * g, yb, z], [s * wb, yb, z], k); } continue; } yon > 0 ? K.dort([-wa, ya, z], [wa, ya, z], [wb, yb, z], [-wb, yb, z], k) : K.dort([wa, ya, z], [-wa, ya, z], [-wb, yb, z], [wb, yb, z], k); } }
  };
  // Yarım körük: bölüm ucundan ek yerinin ortasına; ortadaki halka iki bölümün açıortayında birleşir (köşe gölgelendiricisi). har = yan bölümün numara farkı
  const koruk = (bol, z, yon, fark) => {
    const L = ince ? [[-0.9, 0.36], [-1.12, 0.4], [-1.17, 0.7], [-1.17, 1.6], [-1.14, 2.6], [-1.09, 3.1], [-0.98, 3.27], [0, 3.32], [0.98, 3.27], [1.09, 3.1], [1.14, 2.6], [1.17, 1.6], [1.17, 0.7], [1.12, 0.4], [0.9, 0.36], [-0.9, 0.36]] : [[-1.15, 0.36], [-1.17, 1.6], [-1.05, 3.25], [1.05, 3.25], [1.17, 1.6], [1.15, 0.36]], n = ince ? 5 : 1;
    K.izgara(L.length - 1, n, (i, j) => { const t = j / n; return [L[i][0] * (ince && j % 2 ? 0.965 : 1), 0.36 + (L[i][1] - 0.36) * (ince && j % 2 ? 0.985 : 1), z + yon * t * KORUK / 2, t, L[i][1]]; }, (i, j) => ({ tur: 6, bol, har: fark, ek: j / n, renk: [0.15, 0.155, 0.16] }), yon > 0);
  };
  const boji = (bol, z) => { const o = { tur: 7, bol, renk: KOYU }; K.kutu(-1.0, 1.0, 0.2, 0.335, z - 1.35, z + 1.35, o, { alt: true }); if (!ince) return; for (const d of [-0.925, 0.925]) for (const s of [-1, 1]) K.teker(s * 0.76, 0.3, z + d, 0.3, 0.13, 14, { tur: 8, bol, renk: [0.3, 0.29, 0.28] }); for (const s of [-1, 1]) K.kutu(s > 0 ? 0.9 : -1.04, s > 0 ? 1.04 : -0.9, 0.12, 0.28, z - 0.55, z + 0.55, { ...o, renk: GRI }); };
  const govdeAlt = (bol, z0, z1) => K.dort([-1.22, 0.24, z0], [1.22, 0.24, z0], [1.22, 0.24, z1], [-1.22, 0.24, z1], { tur: 7, bol, renk: KOYU });
  const catiUv = () => { const [x, y, w, h] = R.cati; return [[0, 0], [0, 1], [1, 1], [1, 0]].map(([a, b]) => uv(x + w * a, y + h * b)); };
  const klima = (bol, z0, z1, w = 0.7) => K.kutu(-w, w, 3.34, 3.66, z0, z1, { tur: 7, bol, renk: [0.34, 0.35, 0.36] }, { pah: 0.05, ust: { tur: 0, bol }, uv: catiUv() });

  // ---- 1. bölüm (uç): yerel z = körükten uzaklık − 1,95
  const b0 = K.say, i0 = K.i.length, z0 = -BOJI;
  duvar(0, R.uc, DUZ, z0, [[0, 0.06, 0], [0.06, 1.5, 1], [1.5, 1.56, 0], [1.56, 3.08, 1, 1], [3.08, 3.13, 0], [3.13, 4.12, 9, 1], [4.12, DUZ, 0]]);
  { const F = ince ? 26 : 10, YY = ince ? BURUN.map(b => b[0]) : [0.17, 0.32, 0.72, 0.96, 1.15, 1.38, 2.88, 2.965, 3.17, 3.42, 3.565], r = R.burun;
    K.izgara(F, YY.length - 1, (i, j) => { const f = i / F * 2 - 1, y = YY[j], q = burunNokta(Math.abs(f), y); return [q[0] * Math.sign(f), y, z0 + q[2], ...uv(r[0] + Math.abs(f) * r[2], r[1] + (3.6 - y) * OL)]; }, { tur: 12, bol: 0, ek: 1 });
    K.dort([-0.86, 3.34, z0 + DUZ - 0.02], [-0.86, 3.565, z0 + DUZ], [0.86, 3.565, z0 + DUZ], [0.86, 3.34, z0 + DUZ - 0.02], { tur: 7, bol: 0, renk: ACIK }); K.dort([-0.86, 3.565, z0 + DUZ], [-0.86, 3.565, z0 + 4.6], [0.86, 3.565, z0 + 4.6], [0.86, 3.565, z0 + DUZ], { tur: 0, bol: 0 }, Array(4).fill(uv(R.uc[0] + 200, R.uc[1] + 5)));
    K.dort([-1.1, 0.19, z0 + DUZ], [1.1, 0.19, z0 + DUZ], [0.75, 0.19, z0 + 6.1], [-0.75, 0.19, z0 + 6.1], { tur: 7, bol: 0, renk: KOYU }); }
  cati(0, z0, z0 + DUZ, [[z0, -1]]); govdeAlt(0, z0, z0 + DUZ); koruk(0, z0, -1, 1); boji(0, 0); klima(0, z0 + 0.45, z0 + 2.1); klima(0, z0 + 2.4, z0 + 4.05);
  if (ince) {
    // silecek: ön camın sağ altında, camın eğrisini izler
    const cam = (x, y, c = 0.035) => { const g = burunX(Math.abs(x), y), q = burunNokta(g, y), e = burunNokta(Math.min(1, g + 0.02), y), nx = -(e[2] - q[2]), nz = e[0] - q[0], l = Math.hypot(nx, nz) || 1; return [(q[0] + nx / l * c) * (Math.sign(x) || 1), y, z0 + q[2] + nz / l * c]; };
    const kol = (l, k) => { for (let i = 0; i < l.length - 1; i++) K.cubuk(cam(...l[i]), cam(...l[i + 1]), k, { tur: 7, bol: 0, renk: SIY }); }; kol([[0.34, 1.4], [0.46, 1.52], [0.58, 1.66], [0.7, 1.82]], 0.013); kol([[0.42, 1.4], [0.54, 1.52], [0.65, 1.64], [0.74, 1.76]], 0.009); kol([[0.44, 1.46], [0.58, 1.66], [0.72, 1.88], [0.84, 2.1], [0.93, 2.3]], 0.016);
    // aynalar: iki yanda, sürücü penceresinin üst önünde
    for (const s of [-1, 1]) { const A = { tur: 10, bol: 0, renk: SIY }; K.cubuk([s * 1.2, 2.72, z0 + 4.95], [s * 1.42, 2.62, z0 + 5.12], 0.022, A); const x = [s * 1.36, s * 1.52].sort((a, b) => a - b); K.kutu(x[0], x[1], 2.16, 2.58, z0 + 5.04, z0 + 5.16, A, { pah: 0.02, alt: true }); K.kutu(x[0] + 0.01, x[1] - 0.01, 1.88, 2.12, z0 + 5.05, z0 + 5.14, A, { pah: 0.02, alt: true }); for (const z of [0.9, 2.9]) K.kutu(s > 0 ? 1.255 : -1.27, s > 0 ? 1.27 : -1.255, 0.5, 0.55, z0 + z, z0 + z + 0.1, { tur: 7, bol: 0, renk: [0.7, 0.22, 0.02] }); }
    // burnun altındaki kırmızı çekme parçası ve ray süpürücü
    K.kutu(-0.24, 0.24, 0.14, 0.23, z0 + 5.9, z0 + 6.36, { tur: 7, bol: 0, renk: [0.2, 0.016, 0.012] }, { alt: true }); K.kutu(-1.0, 1.0, 0.07, 0.2, z0 + 5.4, z0 + 5.5, { tur: 7, bol: 0, renk: KOYU }, { alt: true });
  }
  K.donCopy(b0, i0, 4);
  // ---- 2. ve 4. bölüm (iki çift kapı)
  const kapili = bol => { const b = -KAPILI / 2; duvar(bol, R.kapili, KAPILI, b, [[0, 0.42, 0], [0.42, 1.87, 9], [1.87, 1.93, 0], [1.93, 3.07, 1], [3.07, 3.13, 0], [3.13, 4.27, 1], [4.27, 4.33, 0], [4.33, 5.78, 9], [5.78, KAPILI, 0]]); cati(bol, b, -b, [[b, -1], [-b, 1]]); govdeAlt(bol, b, -b); koruk(bol, -b, 1, -1); koruk(bol, b, -1, 1); };
  const kasa = (bol, x0, x1, y1, z0, z1, r = GRI) => K.kutu(x0, x1, 3.34, y1, z0, z1, { tur: 7, bol, renk: r }, { pah: ince ? 0.03 : 0 });
  kapili(1); kasa(1, -0.66, 0.66, 3.6, 1.75, 2.9); kasa(1, -0.72, 0.72, 3.56, -2.95, -2.2); if (ince) { kasa(1, -0.6, -0.2, 3.5, 0.9, 1.6, [0.12, 0.12, 0.13]); kasa(1, 0.2, 0.62, 3.47, 0.8, 1.6, [0.26, 0.27, 0.28]); }
  { // akım alıcı: gövdesi 2. bölümde, kolları köşe gölgelendiricisinde kalkar (har: 1 alt kol, 2 üst kol, 3 başlık)
    const o = { tur: 8, bol: 1, renk: [0.07, 0.072, 0.075] }; kasa(1, -0.5, 0.5, 3.46, -1.5, -0.55, [0.1, 0.1, 0.11]); K.kutu(-0.42, 0.42, 3.56, 3.62, -1.35, -0.7, o, { alt: true }); if (ince) for (const x of [-0.36, 0.36]) for (const z of [-1.28, -0.78]) K.kutu(x - 0.05, x + 0.05, 3.44, 3.57, z - 0.05, z + 0.05, { ...o, renk: [0.3, 0.13, 0.08] });
    K.kutu(-0.06, 0.06, -0.05, 0.05, 0, 1.75, { ...o, har: 1 }, { alt: true }); for (const s of [-1, 1]) K.cubuk([s * 0.05, 0, 0], [s * 0.3, 0, 1.9], 0.022, { ...o, har: 2 });
    if (ince) K.cubuk([0, 0.09, 0.15], [0, 0.09, 1.7], 0.014, { ...o, har: 1 }); for (const z of [-0.18, 0.18]) { K.kutu(-0.56, 0.56, 0, 0.035, z - 0.025, z + 0.025, { ...o, har: 3 }, { alt: true }); if (ince) for (const s of [-1, 1]) K.cubuk([s * 0.56, 0.015, z], [s * 0.82, -0.12, z], 0.014, { ...o, har: 3 }); } for (const s of [-1, 1]) K.cubuk([s * 0.32, -0.03, -0.18], [s * 0.32, -0.03, 0.18], 0.02, { ...o, har: 3 }); }
  kapili(3); kasa(3, -0.72, 0.72, 3.64, -2.9, -1.05, [0.3, 0.31, 0.32]); kasa(3, -0.72, 0.72, 3.64, -0.85, 0.95, [0.3, 0.31, 0.32]); kasa(3, -0.66, 0.66, 3.58, 1.2, 2.9, GRI);
  // ---- 3. bölüm (orta)
  { const b = -ORTA / 2; duvar(2, R.orta, ORTA, b, [[0, 0.06, 0], [0.06, 1.25, 1], [1.25, 1.31, 0], [1.31, 2.44, 1], [2.44, 2.5, 0], [2.5, 3.69, 1], [3.69, ORTA, 0]]); cati(2, b, -b, [[b, -1], [-b, 1]]); govdeAlt(2, b, -b); koruk(2, -b, 1, -1); koruk(2, b, -1, 1); boji(2, 0); kasa(2, -0.7, 0.7, 3.62, -1.6, -0.1, [0.24, 0.25, 0.26]); kasa(2, -0.7, 0.7, 3.55, 0.15, 1.6, GRI); }
  if (ince) for (const b of [0, 1, 2, 3, 4]) { const L = [1.9, 2.8, 1.6][Math.min(b, 4 - b)]; for (const x of [-0.78, 0.78]) K.cubuk([x, 3.4, -L], [x, 3.4, L], 0.025, { tur: 7, bol: b, renk: SIY }); }
  return K.bitir();
}

// ---------------------------------------------------------------- gölgelendirici
const KOSE = /* glsl */`
  attribute vec4 nit, renk, b0, b1, b2, b3, b4, eg, ek;
  vec4 bolumAl(float k) { return k < 0.5 ? b0 : k < 1.5 ? b1 : k < 2.5 ? b2 : k < 3.5 ? b3 : b4; }
  float egimAl(float k) { return k < 0.5 ? eg.x : k < 1.5 ? eg.y : k < 2.5 ? eg.z : k < 3.5 ? eg.w : ek.x; }
  mat3 tramKur(inout vec3 p, inout vec3 n, out vec3 yerel) {
    float tur = nit.x, k = nit.y, yon = ek.w < 0.0 ? -1.0 : 1.0; vec4 B = bolumAl(k); float ph = egimAl(k);
    if (mod(abs(ek.w) - 1.0, 8.0) > 3.5 && (tur > 10.5 && tur < 11.5 || GOLGEDE && tur > 0.5 && tur < 1.5)) p = vec3(0.0);   // içi çizilen tramvay: kapı açıklığından içerisi görünür, güneş pencereden girer
    if ((tur > 8.5 && tur < 9.5 || tur > 16.5 && tur < 18.5 && abs(nit.z) > 0.5) && p.x * yon * ek.z < 0.0) { float a = abs(ek.z); p.x += sign(p.x) * 0.075 * smoothstep(0.0, 0.25, a); p.z += sign(nit.z) * nit.w * 0.93 * smoothstep(0.18, 1.0, a); }
    if (tur > 7.5 && tur < 8.5 && nit.z > 0.5) {   // akım alıcı kolları
      float r = ek.y, a = mix(0.07, 0.62, r), b = mix(0.05, 0.47, r); vec2 kok = vec2(3.64, -1.0), dir = vec2(cos(a), sin(a)), dir2 = vec2(-cos(b), sin(b)), eklem = kok + vec2(dir.y, dir.x) * 1.75; vec3 q = p;
      if (nit.z < 1.5) { p.y = kok.x + q.z * dir.y + q.y * dir.x; p.z = kok.y + q.z * dir.x - q.y * dir.y; n = vec3(n.x, n.z * dir.y + n.y * dir.x, n.z * dir.x - n.y * dir.y); }
      else if (nit.z < 2.5) { p.y = eklem.x + q.z * dir2.y - q.y * dir2.x; p.z = eklem.y + q.z * dir2.x + q.y * dir2.y; p.x = -q.x; n = vec3(-n.x, n.z * dir2.y - n.y * dir2.x, n.z * dir2.x + n.y * dir2.y); }
      else { vec2 u = eklem + vec2(dir2.y, dir2.x) * 1.9; p.y = u.x + 0.06 + q.y; p.z = u.y + q.z; }
    }
    if (tur > 5.5 && tur < 6.5 || tur > 18.5) {   // körük: ortadaki halka iki bölümün açıortayına yatar
      vec4 C = bolumAl(k + nit.z); float d = C.w - B.w, h = 0.5 * atan(sin(d), cos(d)), hp = 0.5 * (egimAl(k + nit.z) - ph); p.z -= nit.w * (p.x * tan(h) + (p.y - 0.4) * tan(hp)); }
    yerel = p; float s = sin(B.w), c = cos(B.w), sp = sin(ph), cp = cos(ph); mat3 M = mat3(vec3(c, 0.0, -s), vec3(-sp * s, cp, -sp * c), vec3(cp * s, sp, cp * c)); p = B.xyz + M * p; n = M * n; return M; }`;

const PIKSEL = /* glsl */`
  uniform sampler2D tAtlas, tDesen; varying vec3 vYer, vBak; varying vec4 vNit; varying vec3 vRnk; varying vec2 vUv2; varying vec3 vKim; varying float vHiz;
  vec4 koltukAl(vec3 k, float lod) { float u = fract(k.z / 4.2) * 500.0 + 520.0, v = 692.0 + (2.5 - clamp(k.y, 0.38, 2.48)) / 2.14 * 200.0; return textureLod(tAtlas, vec2(u / 1024.0, v / 896.0), lod); }
  vec3 disIsik(float g) { return vec3(sisRenk[0], sisRenk[1], sisRenk[2]) * mix(0.42, 0.9, g); }
  // Camın arkası: tavan, taban, karşı duvarın pencereleri ve iki koltuk sırası; ayrı geometri yoktur
  vec3 icGor(vec3 p, vec3 d, float kay) {
    float gece = evren[3], yan = d.x > 0.0 ? 1.0 : -1.0, dx = abs(d.x) < 1e-3 ? yan * 1e-3 : d.x, dy = abs(d.y) < 1e-3 ? 1e-3 : d.y, tx = (yan * 1.2 - p.x) / dx, ty = ((dy > 0.0 ? 2.5 : 0.36) - p.y) / dy, t = min(tx, ty), guc = mix(0.2, 0.62, gece); vec3 q = p + d * t, c;
    if (ty < tx) c = dy > 0.0 ? vec3(0.7, 0.72, 0.73) * guc + vec3(1.0, 0.97, 0.9) * smoothstep(0.16, 0.09, abs(abs(q.x) - 0.6)) * mix(0.3, 1.7, gece) : vec3(0.1, 0.11, 0.13) * guc;
    else { float pen = step(1.16, q.y) * step(q.y, 2.42) * smoothstep(0.04, 0.07, 0.5 - abs(fract((q.z + kay) / 1.55) - 0.5)); c = mix(vec3(0.55, 0.57, 0.58) * guc, disIsik(gece), pen); }
    float lod = log2(max(length(vBak) * 0.11, 1.0));
    for (int i = 0; i < 2; i++) { float xk = (i == 0 ? yan : -yan) * 0.66, tk = (xk - p.x) / dx; if (tk > 0.0 && tk < t) { vec3 k = p + d * tk; k.z += kay + float(i) * 1.9; vec4 a = koltukAl(k, lod); c = mix(c, a.r * a.r * mix(vec3(1.0), vec3(0.45, 0.85, 1.05), a.g) * guc * 1.5, a.a); } }
    return c; }
  // Ön camın arkası: gösterge tablosu, sürücü, yan pencereler ve kabinin arka duvarı (s: 1 ön uç, -1 arka uç)
  vec3 kabinGor(vec3 p, vec3 d, float s) {
    float gece = evren[3], guc = mix(0.17, 0.05, gece); p.xz *= s; d.xz *= s; vec3 c; float dz = min(d.z, -1e-3), tz = (2.3 - p.z) / dz, tx = ((d.x > 0.0 ? 1.18 : -1.18) - p.x) / (abs(d.x) < 1e-3 ? 1e-3 : d.x), ty = ((d.y > 0.0 ? 2.62 : 0.9) - p.y) / (abs(d.y) < 1e-3 ? 1e-3 : d.y);
    if (d.y < 0.0) { float t = (1.37 + 0.05 * cos(p.x * 2.2) - p.y) / d.y; vec3 q = p + d * t; if (t > 0.0 && q.z > 3.2 + 0.25 * q.x * q.x) return vec3(0.055, 0.058, 0.062) * guc * 2.2 + vec3(0.02, 0.05, 0.05) * smoothstep(0.3, 0.1, abs(q.x)) * smoothstep(3.5, 3.3, q.z) * (0.4 + gece); }
    float t = min(tz, min(tx, ty)); vec3 q = p + d * t;
    if (t == tz) { float kp = step(abs(q.x - 0.1), 0.42) * step(1.2, q.y) * step(q.y, 2.35); c = mix(vec3(0.3, 0.31, 0.32) * guc, vec3(0.5, 0.52, 0.5) * mix(0.16, 0.5, gece), kp); }
    else if (t == tx) { float pn = step(2.45, q.z) * step(1.15, q.y) * step(q.y, 2.5); c = mix(vec3(0.25) * guc, disIsik(gece) * 0.9, pn); } else c = vec3(0.2) * guc;
    float ts = (2.95 - p.z) / dz; if (ts > 0.0 && ts < t) { vec3 k = p + d * ts; if (abs(k.x) < 1.17 && k.y > 0.92 && k.y < 2.68) { vec4 a = textureLod(tAtlas, vec2((768.0 + (k.x + 1.2) / 2.4 * 250.0) / 1024.0, (344.0 + (2.7 - k.y) / 1.8 * 188.0) / 896.0), log2(max(length(vBak) * 0.11, 1.0))); c = mix(c, vec3(a.r * a.r) * guc * 1.6, a.a); } }
    return c; }
  vec3 ledli(vec2 u, float yazi) { vec2 q = vec2((2.0 + u.x * 512.0) / 1024.0, (690.0 + (yazi + 1.0 - u.y) * 48.0) / 896.0); float a = textureLod(tAtlas, q, log2(max(length(vBak) * 0.42, 1.0))).a; vec2 e = step(vec2(0.0), u) * step(u, vec2(1.0)); return vec3(0.07, 1.0, 0.42) * a * e.x * e.y * mix(1.5, 2.2, evren[3]); }`;

const BOYAMA = /* glsl */`
  float puruz = 0.8, metal = 0.0; vec3 isima = vec3(0.0); {
    // türev isteyen okumalar dallanmadan önce: yoksa bütün dallar her pikselde çalışır
    vec4 a = texture2D(tAtlas, vUv2); float d = texture2D(tDesen, vUv2 * vec2(${AW}.0, ${AH}.0) / ${OL}.0 / vec2(0.15, 0.26)).r, fw = length(fwidth(vYer)) * 0.6;
    float tur = floor(vNit.x + 0.5), gece = evren[3], cins = vKim.x, yazi = vKim.y, yon = vKim.z, uc = vNit.y < 0.5 ? 1.0 : vNit.y > 3.5 ? -1.0 : 0.0; vec3 vurgu = cins > 0.5 ? vec3(0.004, 0.19, 0.075) : vec3(0.018, 0.42, 0.43), bak = normalize(-vBak), c = vRnk;
    float kay = vNit.y * 1.37 + yazi * 0.8;
    if (tur > 12.5) {   // iç mekân: gün ışığı pencereden, gece tavan ışığından
      float yk = dot(normalize(vNormal), (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz), h = abs(vNit.z); puruz = 0.5;
      if (tur < 13.5) { puruz = vNit.w; metal = h > 0.5 && h < 1.5 ? 0.85 : 0.0; if (h > 1.5) c = mix(c, c * 2.6 + 0.012, d); if (vYer.y < 0.3615) c *= 0.8 + 0.4 * mix(fract(sin(dot(floor(vYer.xz * 110.0), vec2(12.9898, 78.233))) * 43758.5453), 0.5, smoothstep(0.004, 0.012, fw)); }
      else if (tur < 14.5) isima = vec3(1.0, 0.965, 0.89) * mix(0.95, 1.9, gece);
      else if (tur < 15.5) { puruz = 0.2; isima = ledli(vUv2, yazi); }
      else if (tur > 18.5) { c *= 0.72 + 0.28 * cos(vUv2.x * 25.0); puruz = 0.8; }
      if (tur < 13.5 || tur > 16.5) isima = c * vec3(1.0, 0.95, 0.86) * mix(0.5, 1.0, smoothstep(0.36, 1.3, vYer.y)) * (0.8 + 0.2 * yk) * mix(0.3, 0.95, gece);
    } else if (tur < 0.5 || tur > 11.5) {
      float isikli = a.a, renkli = a.g * (1.0 - step(0.03, isikli)); c = a.r * a.r * vec3(0.975, 0.995, 1.0); c = mix(c, vurgu, renkli);
      c = mix(c, cins > 0.5 ? mix(vec3(0.42, 0.44, 0.45), vec3(0.88), d) : mix(vec3(0.88), vurgu, d), a.b);
      puruz = mix(0.05, 0.33, smoothstep(0.015, 0.1, a.r * a.r + renkli)); metal = 0.12 * smoothstep(0.4, 0.6, a.r) * (1.0 - a.b) * (1.0 - renkli); c *= mix(0.72, 1.0, smoothstep(0.1, 0.7, vYer.y));
      if (isikli > 0.03) { float on = uc * yon, kir = a.g; vec3 L = kir > 0.5 ? vec3(1.0, 0.03, 0.015) * (on < 0.0 ? mix(0.55, 2.4, gece) : 0.0) : vec3(1.0, 0.97, 0.9) * (on > 0.0 ? mix(1.5, 7.0, gece) : 0.0); isima = L * isikli * isikli; c = mix(c, kir > 0.5 ? vec3(0.24, 0.012, 0.01) : vec3(0.5), 0.7); puruz = 0.12; }
      if (tur > 11.5) {   // ön cam: köşeleri yuvarlatılmış tek parça
        float f = (vUv2.x * 1024.0 - ${R.burun[0]}.0) / 300.0, y = vYer.y, fk = mix(0.74, 0.815, (y - 1.4) / 1.5); vec2 k = 0.17 - vec2((fk - f) * 2.5, min(y - 1.405 - 0.05 * f * f, 2.9 - y)); float m = length(max(k, 0.0)) + min(max(k.x, k.y), 0.0) - 0.17, w = fw, cam = smoothstep(w, -w, m);
        if (cam > 0.0) { float ic = smoothstep(-0.03, -0.055, m); vec3 g = kabinGor(vYer, bak, uc) * ic; vec2 u = vec2(vYer.x * uc / 1.5 + 0.5, (y - 2.6) / 0.17); g = mix(g, vec3(0.004), step(abs(u.x - 0.5), 0.53) * step(abs(u.y - 0.5), 0.72)) + ledli(u, yazi); c = mix(c, vec3(0.006), cam); puruz = mix(puruz, 0.04, cam); metal *= 1.0 - cam; isima = mix(isima, g * mix(0.5, 1.0, gece) + ledli(u, yazi) * mix(0.5, 0.0, gece), cam); }
      }
    } else if (tur < 1.5) { c = vec3(0.007); puruz = 0.04; isima = icGor(vYer, bak, kay) * mix(0.26, 0.85, gece); float w = abs(vNit.w), m = vNit.w > 0.0 ? w - vUv2.x : vUv2.x; vec2 e = vec2(min(vUv2.x, w - vUv2.x), min(vUv2.y - 1.18, 2.61 - vUv2.y)); isima *= smoothstep(0.0, 0.035, min(e.x, e.y)); if (vNit.z * uc > 0.5) { vec2 u = vec2((m - w * 0.5) / 1.1 + 0.5, (vUv2.y - 2.4) / 0.13); isima = mix(isima, vec3(0.004), step(abs(u.x - 0.5), 0.52) * step(abs(u.y - 0.5), 0.7)) + ledli(u, yazi); } }
    else if (tur < 6.5) { float s = 0.5 + 0.5 * cos(vUv2.x * 14.14); c *= mix(0.4, 1.0, s); puruz = 0.8; }
    else if (tur < 7.5) { puruz = 0.72; c *= mix(0.45, 1.0, smoothstep(0.1, 0.6, vYer.y)); }
    else if (tur < 8.5) { puruz = 0.45; metal = 0.6; }
    else if (tur < 9.5) {   // kapı kanadı: siyah çerçeveli cam, beyaz şerit, sarı düğme
      vec2 u = vUv2, e = vec2(min(u.x, vNit.w - u.x) - 0.045, min(u.y - 0.42, 2.52 - u.y)); float ic = smoothstep(0.0, 0.03, min(e.x, e.y)); c = vec3(0.01); puruz = 0.05; isima = icGor(vYer, bak, kay) * mix(0.24, 0.8, gece) * ic; float s = step(abs(u.y - 1.32), 0.035) * step(0.02, e.x); c = mix(c, vec3(0.75), s); isima *= 1.0 - s;
      float dg = smoothstep(0.036, 0.03, length(u - vec2(0.06, 1.12))); c = mix(c, vec3(0.75, 0.42, 0.01), dg); isima = mix(isima, vec3(0.3, 0.16, 0.0) * gece, dg); }
    else if (tur < 10.5) { puruz = 0.18; }
    else { c = vec3(0.004); puruz = 0.9; isima = icGor(vYer, bak, kay) * mix(1.0, 1.15, gece); }
    if (tur < 0.5 || tur > 5.5 && tur < 9.0 || tur > 11.5 && tur < 12.5) isima += c * vec3(1.0, 0.76, 0.5) * gece * 0.085;   // sokak lambasından gelen ışık
    diffuseColor.rgb = c; }`;

export function tramMalzeme(D) {
  const kose = KOSE.replace('GOLGEDE', 'false'), koseG = KOSE.replace('GOLGEDE', 'true');
  const m = new THREE.MeshStandardMaterial({ side: THREE.FrontSide }); m.name = 'tramvay'; m.customProgramCacheKey = () => 'tramvay-28t';
  m.onBeforeCompile = s => {
    s.uniforms.tAtlas = { value: D.atlas }; s.uniforms.tDesen = { value: D.desen };
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${kose}\n varying vec3 vYer, vBak; varying vec4 vNit; varying vec3 vRnk; varying vec2 vUv2; varying vec3 vKim; varying float vHiz;`)
      .replace('#include <beginnormal_vertex>', 'vec3 trP = position, objectNormal = normal, trY; mat3 trM = tramKur(trP, objectNormal, trY); vYer = trY; vBak = (cameraPosition - (modelMatrix * vec4(trP, 1.0)).xyz) * trM; vNit = nit; vRnk = renk.rgb; vUv2 = uv; { float k = abs(ek.w) - 1.0, h = floor(k / 16.0), y = sign(ek.w); k -= h * 16.0; vec2 g = vec2(sin(bolumAl(nit.y).w), cos(bolumAl(nit.y).w)) * y; vHiz = h < 0.5 ? 0.0 : 1.0 + mod(floor(atan(g.y, g.x) / 0.10471976 + 0.5), 60.0) * 32.0 + h; vKim = vec3(floor(k / 8.0), mod(k, 4.0), sign(ek.w)); if (nit.x > 12.5) vHiz = 2000.0 + nit.y; }')
      .replace('#include <begin_vertex>', 'vec3 transformed = trP;');
    s.fragmentShader = s.fragmentShader.replace('#include <clipping_planes_pars_fragment>', `#include <clipping_planes_pars_fragment>\n${PIKSEL}`).replace('#include <color_fragment>', BOYAMA)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n { vec3 yr = inverseTransformDirection(reflect(-normalize(vViewPosition), normal), viewMatrix); reflectedLight.indirectSpecular *= mix(vec3(0.34, 0.4, 0.48), vec3(1.0), smoothstep(-0.12, 0.06, yr.y)); if (vNit.x > 12.5) { reflectedLight.indirectDiffuse *= mix(0.3, 0.62, smoothstep(0.36, 1.8, vYer.y)); reflectedLight.indirectSpecular *= 0.45; } }')   // yere bakan yansıma koyu asfalttır
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = puruz;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metal;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += isima;').replace('#include <dithering_fragment>', '#include <dithering_fragment>\n if (vHiz > 1.5) gl_FragColor.a = floor(vHiz + 0.5);');   // her bölüm kendi yönünü ve hızını yazar (goruntu.js birikimi okur)
  };
  const d = new THREE.MeshDepthMaterial(); d.customProgramCacheKey = () => 'tramvay-28t-golge'; d.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${koseG}`).replace('#include <begin_vertex>', 'vec3 transformed = position, trN = normal, trY; tramKur(transformed, trN, trY);'); };
  // binilen tramvayın camları: ışık hesabı olmayan hazır malzeme; dik bakınca neredeyse görünmez, eğik bakınca içerinin yansıması belirir (gece daha parlak)
  const cam = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }); cam.name = 'tramvay-cam'; cam.customProgramCacheKey = () => 'tramvay-28t-cam';
  cam.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${kose}\n varying vec3 vN, vG;`).replace('#include <begin_vertex>', 'vec3 transformed = position, trY; vN = normal; tramKur(transformed, vN, trY); vG = cameraPosition - (modelMatrix * vec4(transformed, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vN, vG;').replace('#include <color_fragment>', 'float e = pow(1.0 - abs(dot(normalize(vN), normalize(vG))), 3.0); diffuseColor = vec4(mix(vec3(0.02, 0.03, 0.03), vec3(0.5, 0.48, 0.44) * mix(0.35, 0.6, evren[3]), smoothstep(0.02, 0.4, e)), 0.07 + 0.5 * e);');
  };
  return { m, d, cam };
}

// ---------------------------------------------------------------- tramvaylar
const OZ = ['b0', 'b1', 'b2', 'b3', 'b4', 'eg', 'ek'];
/** Bir tramvayı örnek verisine yazar. A: geometrinin nitelikleri, i: örnek sırası × 4, hk: hız kodu, icli: içi çizilen tramvay, o: verinin ölçüldüğü başlangıç */
export function ornekYaz(t, A, i, hk = 0, icli = false, o = SIFIR) {
  const b = t.b, e = A.ek.array, yesil = t.h.ad === 'selcuk'; for (let q = 0; q < 5; q++) { const d = A[OZ[q]].array, j = q * 5; d[i] = b[j] - o.x; d[i + 1] = b[j + 1] - o.y; d[i + 2] = b[j + 2] - o.z; d[i + 3] = b[j + 3]; if (q < 4) A.eg.array[i + q] = b[j + 4]; else e[i] = b[j + 4]; }
  e[i + 1] = t.panto; e[i + 2] = t.kapi * t.kapi * (3 - 2 * t.kapi) * t.yan; e[i + 3] = t.yon * ((yesil ? 10 : 0) + (icli ? 4 : 0) + yonNo(t) + 1 + 16 * hk);
}
/** Geometriye örnek niteliklerini ekler */
export function ornekKur(geo, n) { for (const k of OZ) { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(k, a); } geo.instanceCount = 0; return geo; }
const SIFIR = { x: 0, y: 0, z: 0 }, D3 = [0, 0, 0];
export class Tramvaylar {
  /** tramlar: şehir işçisinin ray çizgileri; ince: yakin (m) içindekiler ayrıntılı çizilsin. Tramvay sayısı her kalite düzeyinde aynıdır: odadaki herkes aynı tramvayları görür */
  constructor(tramlar, yukseklik, { ince = true, yakin = 250, uzak = 5000 } = {}) {
    this.grup = new THREE.Group(); this.grup.name = 'tramvaylar'; this.yakin = yakin; this.uzak = uzak; this.t = []; this.hat = hatlariKur(tramlar, yukseklik);
    /** Tarifenin saati (sn). Odada odanın saatine uyar (odaSaat sn döndürür), değilse geçen süreyle ilerler */
    this.zaman = Date.now() / 1000; this.odaSaat = null; this._ileri = false; this.icli = -1;   // icli: içi çizilen tramvay (tram-ic.js)
    for (const h of this.hat) for (let i = 0; i < h.adet; i++) this.t.push({ h, sira: i, no: this.t.length, s: 0, v: 0, hz: 0, yon: 1, kapi: 0, yan: 1, durak: -1, sonra: 0, bek: 0, son: 0, panto: 1, b: new Float64Array(25), x: 0, y: 0, z: 0 });
    const n = this.t.length; this.isikSay = n * 4; if (!n) return; const mal = this.mal = tramMalzeme(dokular());
    const ag = (geo, ad) => { const o = new THREE.Mesh(ornekKur(geo, n), mal.m); o.name = ad; o.frustumCulled = false; o.matrixAutoUpdate = false; o.receiveShadow = true; o.visible = false; this.grup.add(o); return o; };
    this.uzakAg = ag(tramGeo(false), 'tramvay-uzak'); this.yakinAg = ag(tramGeo(true), 'tramvay-yakin'); golgeAyar(this.yakinAg, mal.d); if (!ince) this.yakin = 24;   // sade düzeyde yalnız dibindeki tramvay ayrıntılıdır: kapısından binilir, içi gezilir
    this._yerles(0);
  }
  _yerles(dt) { for (const t of this.t) { const s0 = t.s; tarifeden(t, this.zaman); diz(t); const hz = dt > 0 ? Math.abs(t.s - s0) / dt : 0; t.hz = hz > 40 ? 0 : hz; } }
  /** Saati ilerletir ve bütün tramvayları yerine koyar. Yürürken kameradan önce çağrılır (tram-oyun.js); çağrılmadıysa guncelle kendisi yapar */
  adim(dt) {
    this._ileri = true; if (!this.t.length || !(dt > 0)) return; const o = this.odaSaat?.() ?? null; this.zaman += dt;
    if (o !== null) { const d = o - this.zaman; this.zaman += Math.abs(d) > 0.25 ? d : d * Math.min(1, dt * 3); }   // odanın saatinden küçük sapma yumuşakça, büyük sapma birden kapanır
    this._yerles(dt);
  }
  /** Tramvayın içindeki bir yolcunun dünyadaki yeri (odadaki öteki oyuncular için): bölüm ve bölüm içindeki yer (m) → { x, y, z, bas }; bas: bölümün baktığı pusula yönü (rad) */
  yer(no, bol, lx, lz, c = { x: 0, y: 0, z: 0, bas: 0 }) { const t = this.t[no]; if (!t || !(bol >= 0 && bol < 5)) return null; dunya(t, bol, lx, TABAN, lz, D3); c.x = D3[0]; c.y = D3[1]; c.z = D3[2]; c.bas = Math.PI - t.b[bol * 5 + 3]; return c; }
  /** Yalnız çizer. far: ışık noktaları dizisi, bas: bu dizide başlanacak nokta. Yazılan nokta sayısını döndürür */
  guncelle(kam, dt, far, bas = 0) {
    if (!this.t.length) return 0; if (!this._ileri) { if (dt > 0) this.icYok?.(); this.adim(dt); } this._ileri = false; const gece = evren[3], ag = [this.yakinAg, this.uzakAg], say = [0, 0]; let f = 0; this.hareket = false; const yk = this.yakin + 16;
    for (const t of this.t) {
      const hz = dt > 0 ? t.hz : 0, hk = hz < 0.05 ? 0 : 1 + Math.min(31, Math.round(hz / 1.25));   // bu karede alınan yol
      const uz = Math.hypot(t.x - kam.x, t.y - kam.y, t.z - kam.z); if (uz > this.uzak) continue; const k = uz < yk || t.no === this.icli ? 0 : 1, o = ag[k], i = say[k]++ * 4, A = o.geometry.attributes, b = t.b; if (uz < 200 && t.v > 0) this.hareket = true;
      ornekYaz(t, A, i, hk, t.no === this.icli);
      if (far && gece > 0.05) for (let q = 0; q < 2; q++) { const s = q ? -1 : 1, j = q * 20, a = b[j + 3], sx = Math.sin(a), sz = Math.cos(a), on = s === t.yon, z = 4.2 * s; for (let x = -1; x < 2; x += 2) { const c = (bas + f++) * 8; far[c] = b[j] + sx * z + sz * x; far[c + 1] = b[j + 1] + 1.13; far[c + 2] = b[j + 2] + sz * z - sx * x; far[c + 3] = on ? 1.5 : 1.0; far[c + 4] = on ? 1.42 : 0.05; far[c + 5] = on ? 1.25 : 0.03; far[c + 6] = on ? 2.4 : 1.2; far[c + 7] = 0; } }
    }
    for (let k = 0; k < 2; k++) { const o = ag[k]; if (!o) continue; o.visible = say[k] > 0; o.geometry.instanceCount = say[k]; if (say[k]) for (const q of OZ) { const a = o.geometry.attributes[q]; a.clearUpdateRanges(); a.addUpdateRange(0, say[k] * 4); a.needsUpdate = true; } }
    return f;
  }
}

/** Yalnızca en yakın gölge haritasına düşen gölge: geniş haritalar seyrek yenilendiği için orada iz kalırdı */
export function golgeAyar(o, derinlik, menzil = 260) {
  o.castShadow = true; o.customDepthMaterial = derinlik; let say = 0;
  o.onBeforeShadow = (_c, _o, _k, gk) => { say = o.geometry.instanceCount; if (gk.right > menzil) o.geometry.instanceCount = 0; }; o.onAfterShadow = () => { o.geometry.instanceCount = say; };
}
