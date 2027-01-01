// Mühendislik ile Ziraat arasındaki yer: tramvay geçidinin yanındaki parkeli uzun otopark, kiremit çatılı trafo yapısı, tel çitli halı saha, sıra sıra dikilmiş çamlık ve Ziraat yolunun otoparkı.
// Kaynak: Sokak Görünümü (38.02754,32.51119 · 38.02761,32.51074 · 38.02735,32.51143) ve uydu görüntüsü. Tahmin: halı sahanın çizgileri, trafo yapısının arkası. Tramvay durağını oyun kendisi çizer.
import { PI, SIVA } from './su-ortak.js';
import { AGAC, Bati, BT, Z } from './subati-ortak.js';

export const OSM = ['w526270911'], AGAC_YOK = 0.95;
export const PARK_YOK = [[1100, -17254, 1116, -17267, 9], [1116, -17267, 1148, -17237, 9], [1148, -17237, 1157, -17224, 8], [...BT(68, 384), ...BT(94, 478), 9]];
const LOT = 0.08, PARKE = '#94796b';

export function kur() {
  const s = new Bati(38.0279565, 32.5111129, 6347), F = s.eksen(0), n = l => s.nok(F, l), q = (a, b) => F.f(a, b), cim = (l, renk = '#5a5a30', o = {}) => s.cimlik(s.W(l), { ek: 0.01, renk, bordur: false, ...o });
  // ---------- toprak ve çim ----------
  cim([[1002, -17330], [1015, -17329], [1034, -17323.5], [1051, -17317], [1062, -17308.5], [1111, -17261.5], [1121, -17250], [1127.5, -17239], [1133, -17225], [1140, -17210], [1157, -17226], [1199, -17272], [1196, -17312], [1180, -17333], [1093, -17420], [1056, -17384], [1046, -17374], [1026, -17377], [1006, -17354]], '#5c5a33');
  cim([[1121.4, -17240], [1127.6, -17226], [1129.6, -17212], [1131, -17196], [1131.8, -17178], [1133, -17162], [1121, -17162], [1121, -17200], [1119, -17236]], '#4f5a2d');
  // ---------- parkeli uzun otopark; ortasındaki yol da parkedir ----------
  const LP = s.W([[1093, -17286.4], [1102.4, -17296.4], [1126, -17275.6], [1158.4, -17245.4], [1161, -17238.4], [1154, -17227.6], [1146.8, -17218.8], [1139.6, -17224.6], [1127.6, -17243], [1118.4, -17255], [1110.4, -17263.6]]); for (const ek of [0.14, 0.17]) s.meydan(LP, PARKE, { ek, tur: 'parke', don: -0.75 });   // alttaki, yolun kenarında kalan boşluğu kapatır
  s.yolKapla([[1111, -17259.8], [1116, -17267.4], [1147.9, -17236.5], [1154.6, -17226.8]], 7.4, PARKE, 4);
  s.sira(s.w(1103.6, -17286.6), s.w(1152.4, -17241.2), -47, 0.92, { ek: 0.18, cizgi: false }); s.sira(s.w(1124.2, -17251.4), s.w(1145.4, -17231.6), 133, 0.9, { ek: 0.18, cizgi: false });
  s.duvar(s.I, 'duz', '#8f8a7e', s.W([[1102.6, -17296.6], [1126.2, -17275.8], [1158.6, -17245.6]]), 0.18, 0, 0.36); s.turuncu(s.W([[1112.6, -17263.4], [1118.8, -17256]]), 2); s.turuncu(s.W([[1105, -17276], [1109, -17271]]), 2.4);
  s.agacSira([[1108.6, -17296], [1128, -17278.4], [1160, -17249]], 7, 8, 'cinar', AGAC.cinar); for (const [x, z] of [[1115.6, -17282.9], [1134.6, -17265.2], [1153, -17248.1]]) s.lamba(...s.w(x, z), 'disk', { don: 2.4 });
  // ---------- trafo yapısı: pembemsi duvar, kahverengi çift kapılar, kiremitli kırma çatı ----------
  { const f = s.cer(40, 1089, -17297), T = 3.9, l = f.dort(-7, 7, -5.4, 5.4), G = Math.max(...l.map(p => s.h(...p))) + 0.25, sac = f.dort(-7.7, 7.7, -6.1, 6.1);
    s.yapi(l, G - 1.6, G + T, { mal: SIVA(), renk: '#bca79c', dam: 0, par: 0 }); for (const y of ['K', 'G', 'D', 'B']) { const yl = f.yuz(y, -7, 7, -5.4, 5.4); s.yuzM(s.K, 'duz', '#97817a', yl, 0, yl.L, G - 1.6, G + 0.95, 0.03); s.cita(s.I, 'duz', '#8a746c', yl, 0, yl.L, G + 0.95, G + 1.05, 0, 0.06, 'ust alt'); }
    s.levha2(s.K, 'duz', '#8d8077', sac, G + T - 0.02, { yon: -1 }); s.kusak(s.K, 'duz', '#94867d', sac, G + T - 0.02, G + T + 0.16, 0, 0); s.kiremit(sac, [f.f(-2.6, 0), f.f(2.6, 0)], G + T + 0.14, 2.1, { renk: '#a4522c' });
    const yl = f.yuz('G', -7, 7, -5.4, 5.4); for (const u of [3.2, 9.2]) { for (const e of [0, 1.12]) { s.yuz(s.K, 'duz', '#6b4c43', yl, u + e, u + e + 1.06, G + 0.62, G + 3.1, 0.06); s.yuz(s.I, 'duz', '#c0b8ae', yl, u + e + 0.4, u + e + 0.62, G + 1.9, G + 2.12, 0.08); for (let k = 0; k < 4; k++) s.cita(s.I, 'duz', '#7d5e54', yl, u + e + 0.12, u + e + 0.94, G + 0.76 + k * 0.13, G + 0.82 + k * 0.13, 0.06, 0.04); } s.cita(s.I, 'duz', '#8b6a5f', yl, u - 0.1, u + 2.28, G + 3.1, G + 3.22, 0, 0.1, 'ust alt'); s.yuz(s.I, 'duz', '#74665f', yl, u + 0.1, u + 2.1, G + 0.08, G + 0.44, 0.05); }
    const d = f.yuz('D', -7, 7, -5.4, 5.4); s.pencere(d, [[2.4, 3.8, G + 2.3, G + 3.1], [7, 8.4, G + 2.3, G + 3.1]], { sove: '#a8988e' }); s.agaclar([[1099.6, -17286.4, 5.4, 'cam', AGAC.sedir], [1083, -17288.6, 1.4, 'cali', { renk: '#6d4a3a' }], [1087.6, -17284.6, 1.3, 'cali', { renk: '#4d6231' }]]); }
  // ---------- tel çitli halı saha ----------
  { const f = s.cer(40, 1097.4, -17317.6), A = 21.6, B = 12.8, k = (a, b, c, d) => s.cizgi(f.f(a, b), f.f(c, d), 0.12, 0.2, '#b9bdb0'); s.ser(s.K, 'cim', '#2c5a2a', f.dort(-A, A, -B, B), 0.15); s.ser(s.K, 'duz', '#6f6c62', f.dort(-A - 1.2, A + 1.2, -B - 1.2, B + 1.2), 0.06);
    const a = A - 0.8, b = B - 0.8; k(-a, -b, a, -b); k(-a, b, a, b); k(-a, -b, -a, b); k(a, -b, a, b); k(0, -b, 0, b); for (let i = 0; i < 12; i++) { const t = i * PI / 6, u = t + PI / 6; k(Math.cos(t) * 3, Math.sin(t) * 3, Math.cos(u) * 3, Math.sin(u) * 3); } for (const e of [-1, 1]) { k(e * a, -5, e * (a - 6), -5); k(e * a, 5, e * (a - 6), 5); k(e * (a - 6), -5, e * (a - 6), 5); const M = s.I.g('metal', '#c3c5c0', 'aynen'), p = (x, z, y) => { const c = f.f(x, z); return [c[0], s.h(...c) + 0.2 + y, c[1]]; }; s.cubuk(M, p(e * a, -1.6, 0), p(e * a, -1.6, 2), 0.1); s.cubuk(M, p(e * a, 1.6, 0), p(e * a, 1.6, 2), 0.1); s.cubuk(M, p(e * a, -1.6, 2), p(e * a, 1.6, 2), 0.1); for (const z of [-1.6, 1.6]) s.cubuk(M, p(e * a, z, 2), p(e * (a + 0.8), z, 0), 0.06); }
    const C = [...f.dort(-A - 0.6, A + 0.6, -B - 0.6, B + 0.6)]; s.tel([...C, C[0]], { boy: 1.9 }); s.tel([...C, C[0]], { boy: 1.9, alt: 1.9, engel: false }); s.tel([...C, C[0]], { boy: 1.6, alt: 3.8, engel: false }); for (let i = 0; i < 4; i++) { const c = C[i], e = C[(i + 1) % 4], m = Math.round(Math.hypot(e[0] - c[0], e[1] - c[1]) / 6); for (let j = 0; j < m; j++) { const x = c[0] + (e[0] - c[0]) * j / m, z = c[1] + (e[1] - c[1]) * j / m, y = s.h(x, z); s.cubuk(s.I.g('metal', '#2d5a45', 'aynen'), [x, y, z], [x, y + 5.5, z], 0.12); } }
    for (const [x, z] of [[-A - 1, -B - 1], [A + 1, -B - 1], [-A - 1, B + 1], [A + 1, B + 1]]) s.lamba(...f.f(x, z), 'disk', { don: Math.atan2(-z, -x) + 40 * PI / 180, boy: 8 }); }
  // ---------- sıra sıra çamlık ve içindeki patika ----------
  { const P = [[1104, -17387], [1187, -17301], [1183, -17274], [1166, -17248.6], [1131, -17281], [1112, -17296.6], [1127.6, -17314], [1089.6, -17346.6], [1069, -17326], [1062.6, -17330], [1062, -17337]], ic = (x, z) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > z !== P[j][1] > z && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) k = !k; return k; };
    const yol = [[1112, -17283], [1130, -17290], [1158, -17299], [1176, -17309]], uz = (x, z) => { let e = 99; for (let i = 1; i < yol.length; i++) { const [a, b] = [yol[i - 1], yol[i]], u = b[0] - a[0], v = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v))); e = Math.min(e, Math.hypot(x - a[0] - u * t, z - a[1] - v * t)); } return e; };
    for (let r = 0; r < 14; r++) for (let t = -40; t < 150; t += 4.3) { const x = 1104 - r * 3.67 + t * 0.704 + (s.r() - 0.5) * 0.9, z = -17386 + r * 3.55 + t * 0.71 + (s.r() - 0.5) * 0.9; if (!ic(x, z) || uz(x, z) < 1.9 || s.r() < 0.07) continue; s.agaclar([[x, z, 5 + s.r() * 2.2, 'cam', s.r() < 0.3 ? { ...AGAC.sedir, x: 0.8 } : { ...AGAC.cam, x: 0.85 }]]); }
    s.serit2(s.W(yol), 1.6, '#8f8674', { ek: 0.1, tur: 'plak' }); }
  // tramvayın kuzeyindeki dar yol
  s.serit2(s.W([[1050, -17336], [1056, -17324], [1066, -17312], [1080, -17299], [1086, -17289.5], [1094, -17286]]), 3.4, '#8a867c', { ek: 0.12, tur: 'plak' });
  // ---------- Ziraat yolunun otoparkı ----------
  s.asfalt(n([[82, 478], [98, 478], [98, 389], [92, 383], [72, 383], [65, 389], [65, 419], [75, 427], [82, 436]]), LOT); s.sira(q(94.6, 392), q(94.6, 476), 45, 0.93, { ek: LOT + 0.01 }); s.sira(q(84.8, 441), q(84.8, 472), 225, 0.75, { ek: LOT + 0.01 }); s.sira(q(68.2, 391), q(68.2, 416), 225, 0.8, { ek: LOT + 0.01 });
  s.duvar(s.I, 'duz', '#94907f', n([[82, 478], [98.2, 478.2], [98.2, 389], [92, 382.8], [72, 382.8], [64.8, 389], [64.8, 419]]), 0.18, 0, 0.26); for (const b of [398, 424, 450, 474]) s.lamba(...q(97.6, b), 'disk', { don: PI + PI / 4 });
  s.serp([BT(54, 390), BT(63, 390), BT(63, 424), BT(54, 416)], 5.4, [[3, 'cinar', 6.4, AGAC.akasya], [2, 'cam', 7, AGAC.sedir], [1, 'cinar', 5.4, AGAC.erik]]); s.serp([...[[1036, -17334], [1050, -17328], [1060, -17318], [1066, -17322], [1056, -17340], [1046, -17344]]], 5, [[2, 'cinar', 5.6, AGAC.akasya], [2, 'cam', 6, AGAC.cam], [1, 'cali', 1.4, { renk: '#6a5a34' }], [2, null]]);
  // ---------- tramvayın batısındaki büyük ağaçlar ----------
  s.agacSira([[1122.6, -17228], [1126.4, -17212], [1127.6, -17166]], 6.4, 9.6, 'cinar', AGAC.disbudak); s.agacSira([[1124, -17208], [1124.6, -17168]], 9, 9, 'cam', AGAC.cam);
  return s.bitir();
}
