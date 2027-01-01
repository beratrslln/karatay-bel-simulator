// Selçuk Üniversitesi Tıp Fakültesi Hastanesi'nin alçak bölümleri: B Blok poliklinikler, kuzeydeki beş katlı blok, ikisinin arasındaki sekizgen, turuncu kiremitli küçük yapı ve güneybatıdaki beyaz damlı giriş.
// Ölçüler: uydu görüntüsü ve Sokak Görünümü'nden (38.02042,32.51076 · 38.02008,32.51120 · 38.02186,32.51104 · 38.02237,32.51169). Tahmin: avlu yüzleri, kuzey bloğun merdiven kulesinin arkası.
import { ara, Cer, CU, duzYol, ortu, PANEL, PI, R, SIVA } from './su-ortak.js';
import { H, Saglik } from './sutip-ortak.js';

export const OSM = ['w526527165', 'w526527152', 'w526527117', 'w526489793'];

/** Kuzey bloğun güneybatısındaki merdiven kulesi: parapetten yüksek, ortasında boydan boya koyu cam */
function merdivenKulesi(s, c, T) {
  const F = new Cer(135 * PI / 180, ...c), B = H.beyaz, Y = s.Y, y0 = s.taban(F.dort(32, 45, -7, 7))[0] - 0.6; s.yapi(F.dort(32.4, 44.5, -6.6, 6.6), y0, T, { mal: PANEL(), renk: B, dam: '#8d8673', par: 0.7, yuz: (yl, i) => { const L = yl.L; if (i === 1) { s.yuz(s.K, 'duz', '#15181b', yl, L / 2 - 1.5, L / 2 + 1.5, y0 + 1, T - 1, 0.02); s.perde(yl, L / 2 - 1.45, L / 2 + 1.45, y0 + 3.6, T - 1.1, { en: 1.45, boy: 1.8, renk: '#22282b', k: CU.koyu, oran: 0.3, d: 0.05 }); for (const u of [L / 2 - 1.9, L / 2 + 1.9]) s.cita(s.K, 'duz', '#b4b2aa', yl, u - 0.3, u + 0.3, y0, T - 0.6, 0, 0.35, 'uc'); s.pencere(yl, [0, 1, 2, 3, 4].flatMap(k => [[0.9, 2.5, Y(140.1 - 3.6 * k), Y(141.4 - 3.6 * k)], [L - 2.5, L - 0.9, Y(140.1 - 3.6 * k), Y(141.4 - 3.6 * k)]]), { sove: '#bcbab2', en: 0.08, cik: 0.1 }); }
    if (i === 0 || i === 2) { s.pencere(yl, s.dizi(1, L - 1, 3, 2, [0, 1, 2, 3, 4].map(k => [Y(140.1 - 3.6 * k), Y(141.4 - 3.6 * k)])), { sove: '#bcbab2', en: 0.08, cik: 0.1 }); } s.derz(s.I, '#a3a199', yl, 0, L, 2.2, y0, T, 0.012, 0.012, 0.03); } });
  const q = F.f(46.5, 0), F2 = new Cer(135 * PI / 180, ...q); s.kutu(s.K, 'duz', '#b9b7ae', F2, -2, 2, -2.6, 2.6, s.h(...q) + 3, s.h(...q) + 3.3, { alt: true }); for (const e of [-2.3, 2.3]) { const p = F2.f(1.7, e); s.kolon(...p, s.h(...p) - 0.3, s.h(...q) + 3, 0.35, '#b9b7ae'); } s.spot(q[0], s.h(...q) + 2.95, q[1], 3);
}
/** Üç katlı sekizgen bağlantı: beyaz döşeme kuşakları, kesintisiz pencere bantları, sekizgen ışık kuyusu */
function sekizgen(s) {
  const Y = s.Y, c = s.w(1167.3, -16542.6), n = [[-15, -7], [-7.6, -13.2], [7.6, -13.2], [15, -7], [15, 7], [7.6, 13.2], [-7.6, 13.2], [-15, 7]].map(p => [c[0] + p[0], c[1] + p[1]]), y0 = s.taban(n)[0] - 0.6, T = Y(138.8), B = '#c6c4bb';
  s.yapi(n, y0, T, { mal: PANEL(), renk: B, dam: 0, par: 0.6, yuz: yl => { const L = yl.L; for (const [a, b] of [[Y(134.9), Y(136.9)], [Y(131), Y(133)], [Y(127), Y(129)]]) { s.perde(yl, 0.25, L - 0.25, a, b, { en: 1.35, boy: 1, renk: '#c0c0ba', k: CU.bant, oran: 0.34, d: 0.03 }); s.cita(s.K, 'duz', B, yl, -0.1, L + 0.1, b + 0.05, b + 0.5, 0, 0.42, 'uc'); s.cita(s.K, 'duz', '#b5b3aa', yl, 0, L, a - 0.35, a - 0.12, 0, 0.16, 'uc'); } } });
  s.kusak(s.K, 'duz', '#cfcdc5', n, T - 0.7, T + 0.1, -0.3, 0.75); s.isikKuyusu(s.kaydir(n, 0.34, true), c, T - 0.6, '#8f8875', 4.2);
  // güneybatı girişi: beyaz kolonlu sundurma
  { const yl = s.kenar2(n, 6), L = yl.L, g = Math.max(...[0.3, 0.5, 0.7].map(t => s.h(...yl.k(L * t, 2)))) + 0.2; s.cita(s.K, 'duz', B, yl, L / 2 - 4.4, L / 2 + 4.4, g + 3.2, g + 3.75, 0, 3.4); for (const u of [-4, -1.4, 1.4, 4]) { const p = yl.k(L / 2 + u, 3); s.kolon(...p, s.h(...p) - 0.3, g + 3.2, 0.36, '#c6c4bb'); } for (let j = 0; j < 4; j++) s.goz(s.K, s.secCam(1), yl, L / 2 - 4 + j * 2, L / 2 - 2 + j * 2, g, g + 2.8, j === 1 || j === 2 ? CU.kapi : CU.lobi, 0.08); s.spot(...yl.k(L / 2, 1.8).toSpliced(1, 0, g + 3.15), 3); }
}
/** Turuncu kiremitli tek katlı yapı ve arkasındaki avlu */
function kiremitli(s) {
  const n = s.W([[1110, -16540.3], [1131.9, -16561.5], [1140.3, -16552.9], [1118.3, -16531.8]]), F = new Cer(Math.atan2(-21.2, 21.9), ...n[0]), y0 = s.taban(n)[0] - 0.4, T = y0 + 4.2, L = 30.5, W = 11.9; void L;
  const b = F.t(...n[2])[1], a = F.t(...n[1])[0], b0 = Math.min(0, b), b1 = Math.max(0, b); s.kutu(s.K, SIVA(), '#c4c1b6', F, 0, a, b0, b1, y0, T, { ust: false }); s.engel(F, 0, a, b0, b1, T); s.kirma(F, 0, a, b0, b1, T, 2.5, { sacak: 0.7, renk: '#9c4a2b', alin: '#b7b3a6' });
  for (const t of 'DBKG') { const yl = F.yuz(t, 0, a, b0, b1), k = Math.max(2, Math.round(yl.L / 3.6)); s.yuz(s.K, 'duz', '#2f5f9e', yl, 0, yl.L, y0, y0 + 1.15, 0.03); for (let j = 0; j <= k; j++) s.cita(s.K, 'duz', '#2f5f9e', yl, Math.max(0, j * yl.L / k - 0.18), Math.min(yl.L, j * yl.L / k + 0.18), y0, T, 0, 0.12, 'ust alt'); s.pencere(yl, s.dizi(0, yl.L, k, 1.7, [[y0 + 1.7, y0 + 3.3]]), { sove: '#bdbbb2', en: 0.08, cik: 0.1 }); } void W;
  { const yl = F.yuz(b < 0 ? 'G' : 'K', 0, a, b0, b1), u = yl.L / 2; s.goz(s.K, s.secCam(1), yl, u - 1, u + 1, y0 + 0.45, y0 + 2.8, CU.kapi, 0.16); s.cita(s.K, 'duz', '#2f5f9e', yl, u - 1.6, u + 1.6, y0 + 3, y0 + 3.2, 0, 1.3); s.spot(...yl.k(u, 0.8).toSpliced(1, 0, y0 + 2.95), 2.4); }
}
/** Yoldan bodruma inen beyaz damlı uzun giriş: mavi kuşaklı alçak duvar, mavi korkuluklu merdiven */
function beyazDam(s) {
  const F = s.cer(-41, 1102.5, -16479.5), Y = s.Y, L = 38.5, w = 4.1; const h0 = s.h(...F.f(0, 0)), T = h0 + 1.45, n = F.dort(0, L, -w, w), y0 = s.taban(n)[0] - 0.6; void Y; s.yapi(n, y0, T, { mal: SIVA(), renk: '#bfbdb4', dam: '#b9b8b1', par: 0.12, engel: true, yuz: (yl, i) => { s.cita(s.K, 'duz', '#24519b', yl, 0, yl.L, T - 0.75, T - 0.1, 0, 0.09, 'uc'); if (i % 2 === 0) s.pencere(yl, s.dizi(2, yl.L - 1, 9, 1.6, [[T - 1.75, T - 0.95]]), { sove: '#bdbbb2', en: 0.06, cik: 0.08 }); if (i === 1) s.perde(yl, 1.2, yl.L - 1.2, s.h(...yl.k(4, 1)) + 0.1, T - 0.85, { en: 1.5, boy: 1.3, renk: '#7d8486', k: CU.lobi, oran: 0.8 }); } });
  for (let j = 1; j < 10; j++) s.kutu(s.I, 'duz', '#a9a8a1', F, j * L / 10 - 0.05, j * L / 10 + 0.05, -w, w, T - 0.1, T - 0.03, { yok: 'DBKG' });
  // merdiven kovası
  const M = F.dort(-9, 0, -w, 0.6), g = Math.max(...M.map(p => s.h(...p))); for (const [a, b] of [[0, 1], [2, 3]]) s.duvar(s.K, 'duz', '#24519b', [M[a], M[b]], 0.22, -0.2, 0.95, { engel: 1 }); for (const k of [-w + 0.1, 0.5]) { const p = F.f(-9, k), q = F.f(0, k); s.korkuluk([[p[0], g + 0.75, p[1]], [q[0], g + 0.75, q[1]]], { renk: '#24519b', boy: 0.7, sira: 3 }); }
}

export function kur() {
  const s = new Saglik(38.02125, 32.51175, 9117), Y = s.Y, c = s.w(1169.5, -16485);
  s.kume(c, { ust: Y(131.3), sira: [[Y(126.6), Y(127.95)], [Y(123.1), Y(124.45)]], gecit: { 135: ['pol', 0], 225: ['duvar', 0], 315: ['duvar', 0], 45: ['duvar', 0] } });
  const k = s.w(1166.5, -16603.5); s.kume(k, { ust: Y(144.3), fas: 2.4, sira: [0, 1, 2, 3, 4].map(q => [Y(140.05 - 3.6 * q), Y(141.45 - 3.6 * q)]), cati: 'duz', orta: '#5b3430', ortaKubbe: true, dikRenk: H.dikme, gecit: { 45: ['cam', 0], 315: ['cam', 0], 225: ['cam', 0], 135: ['duvar', 0] } });
  merdivenKulesi(s, k, Y(146.6)); sekizgen(s); kiremitli(s); beyazDam(s);
  // bloklar arasındaki alçak bağlantılar
  for (const [n, u] of [[[[1176, -16563], [1190, -16577], [1204, -16563], [1190, -16549]], 130.2], [[[1160, -16533], [1175, -16533], [1175, -16526], [1160, -16526]], 130.6], [[[1182, -16549], [1196, -16549], [1196, -16538], [1182, -16538]], 130.6]]) { const N = s.W(n); s.yapi(N, s.taban(N)[0] - 0.6, Y(u), { mal: PANEL(), renk: H.beyaz, dam: '#8b8471', par: 0.4, yuz: yl => s.pencere(yl, s.dizi(1, yl.L - 1, Math.floor((yl.L - 2) / 3), 2, [[Y(126.6), Y(127.95)]]), { sove: '#bcbab2', en: 0.08, cik: 0.1 }) }); }
  void ara; void duzYol; void ortu; void R; return s.bitir();
}
