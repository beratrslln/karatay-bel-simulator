// Bosna Hersek'teki yüksek otel: alçak ve geniş podyum, arkasında mercek planlı 26 katlı cam kule, iki ucunda taş levha; giriş saçağı, balo salonu, açık havuz, kortlar, otopark, çamlık; kuzeyindeki kongre salonu.
// Kaynak: uydu görüntüsü (kulenin eğikliği düzeltilerek ölçüldü) ve Sokak Görünümü (38.00426,32.51649 güney · 38.00503,32.51953 doğu · 38.00722,32.51918 kuzeydoğu). Tahmin: podyumun yükseklikleri ve arka yüzleri, kongre salonunun cephesi, damdaki cihazların boyu.
// Haritada (w526552728) yalnız podyumun sınırı vardır ve bütününe 101 m yazılıdır; kule bu yüzden burada kendi yerinde ve kendi eninde çizilir. Tabelada otelin adı değil yalnız OTEL yazar.
import { ozelMalzeme } from '../ortak.js';
import { ara, Cer, CU, hUv, Kampus, LEDM, ledNokta, ortu, PANEL, PI } from './su-ortak.js';

export const OSM = ['w526552728', 'w526489812', 'w526489813', 'w526489816'];
export const AGAC_YOK = 0.86;
/** Giriş yolunun ve otopark yollarının kenarına oyun araba koymaz: park yerleri burada çizilir */
export const PARK_YOK = [[107, -111, 57, -56], [57, -56, 66, -46], [66, -46, 61, -25], [61, -25, 105, 11], [105, 11, 121, -67], [121, -67, 130, -102], [105, 11, 142, 21], [75, 92, 110, 69], [110, 69, 124, 16], [124, 16, 140, -63], [142, 21, 156, -57], [106, 12, 97, 59], [97, 59, 69, 78]].map(([a, b, c, d]) => [a + 1572.3, b - 14818.5, c + 1572.3, d - 14818.5, 6]);

const TAS = '#b0a287', TAS2 = '#94866c', LEVHA = '#bcae94', SACAK = '#bdb29b', DAM = '#77786d', DAM2 = '#918a7c', METAL = '#8f8a7e', PARKE = '#83796b', CIM = '#4f5c30', KURU = '#75683a', KIRMIZI = '#6f4136', PETROL = '#4f8296';

// ---------- kulenin camı ----------
/** Bir göz bir odadır: 3,5 m en, bir kat boy. 4 x 4: 0-5 düz cam, 6-8 iki yanda perde, 9-10 tül, 11 yarım stor, 12 dam altındaki koyu kuşak, 13 panjur, 14-15 düz cam. yan: ışığı yanan oda */
const camCiz = yan => (g, w, h, r) => {
  const s = w / 4; for (let k = 0; k < 16; k++) {
    g.save(); g.translate((k % 4) * s, (k >> 2) * s); g.beginPath(); g.rect(0, 0, s, s); g.clip(); const kut = (c, x, y, a, b) => { g.fillStyle = c; g.fillRect(x * s, y * s, a * s, b * s); };
    const d = g.createLinearGradient(0, 0, 0, s); d.addColorStop(0, '#335f76'); d.addColorStop(0.55, '#295266'); d.addColorStop(1, '#214353'); g.fillStyle = d; g.fillRect(0, 0, s, s);
    if (k === 13) { kut('#23282a', 0, 0, 1, 1); for (let i = 0; i < 9; i++) { kut('#6f6f68', 0, i / 9, 1, 0.045); kut('#3b3f40', 0, i / 9 + 0.045, 1, 0.02); } g.restore(); continue; }
    if (k === 12) { kut('#1b3441', 0, 0, 1, 1); for (let i = 0; i < 3; i++) kut(`rgba(${r() < 0.5 ? '4,14,20' : '96,136,152'},${(0.05 + r() * 0.08).toFixed(2)})`, i / 3, 0, 1 / 3, 1); for (let i = 0; i <= 3; i++) kut('rgba(10,20,27,.7)', i / 3 - 0.01, 0, 0.02, 1); g.restore(); continue; }
    if (yan) { kut('rgba(150,126,86,.16)', 0, 0.04, 1, 0.64); for (let i = 0; i < 2; i++) kut('rgba(255,232,184,.5)', 0.16 + i * 0.4 + r() * 0.1, 0.1 + r() * 0.06, 0.1, 0.05); }
    const perde = (a, b, t) => { for (let x = a; x < b; x += 0.03) kut(`rgba(${t + r() * 26 | 0},${t - 6 + r() * 24 | 0},${t - 26 + r() * 20 | 0},${yan ? 0.42 : 0.2})`, x, 0.03, 0.028, 0.66); };
    if (k >= 6 && k <= 8) { perde(0.02, 0.1 + r() * 0.16, yan ? 176 : 116); perde(0.78 + r() * 0.1, 0.99, yan ? 176 : 116); } else if (k === 9 || k === 10) perde(k === 9 ? 0.02 : 0.35, k === 9 ? 0.67 : 0.99, yan ? 190 : 104); else if (k === 11) kut(yan ? 'rgba(204,176,128,.4)' : 'rgba(120,126,122,.22)', 0, 0.02, 0.66, 0.34);
    for (let i = 0; i < 3; i++) kut(`rgba(${r() < 0.5 ? '6,18,26' : '120,168,186'},${(0.03 + r() * 0.06).toFixed(2)})`, i / 3, 0, 1 / 3, 0.7);
    // kat döşemesinin önündeki koyu bant ve iki ince profil
    kut('#1c3d4c', 0, 0.7, 1, 0.3); kut('rgba(118,148,160,.34)', 0, 0.695, 1, 0.024); kut('rgba(118,148,160,.2)', 0, 0.976, 1, 0.024); for (let i = 0; i <= 3; i++) kut('rgba(10,22,30,.85)', i / 3 - 0.011, 0, 0.022, 1);
    g.restore();
  }
};
// olcek: hafif düzeyde uzak kulenin rengi dokunun ortalamasıdır; verilmezse köşeler kâh cama kâh kat bandına denk gelir, kule lekelenir
const OTELCAM = () => ozelMalzeme('bot-cam', 512, 512, camCiz(false), { olcek: 14, puruz: 0.2, metal: 0.3, aydinlatma: 0.06, camIsik: 0.012, tohum: 811 });
/** Işığı yanan oda: ışık perdeden ve lambadan gelir, kat bandı karanlık kalır */
const OTELCAMY = () => {
  const m = ozelMalzeme('bot-camyanan', 512, 512, camCiz(true), { olcek: 14, puruz: 0.22, metal: 0.26, aydinlatma: 0.06, camIsik: 0.05, tohum: 811 });
  if (!m.userData.botYan) { m.userData.botYan = 1; m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  if (evren[3] > 0.004) { float ls = dot(diffuseColor.rgb, vec3(0.6, 0.38, 0.02)); totalEmissiveRadiance = evren[3] * vec3(1.0, 0.64, 0.31) * smoothstep(0.02, 0.09, ls) * (0.05 + 3.6 * ls); }
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.017, 0.062, 0.094), 0.72); /* gündüz ışığı yanan oda ötekilerden ayrılmaz */`); }; m.customProgramCacheKey = () => 'bot-camyanan'; }
  return m;
};
/** Işıklı harf: gündüz boyalı levha, gece kendi rengiyle yanar */
const HARF = () => {
  const m = ozelMalzeme('bot-harf', 8, 8, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); }, { puruz: 0.5, aydinlatma: 0.3, tohum: 5 });
  if (!m.userData.botHarf) { m.userData.botHarf = 1; m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * evren[3] * 2.4;'); }; m.customProgramCacheKey = () => 'bot-harf'; }
  return m;
};

// ---------- yardımcılar ----------
/** Noktalardan geçen yumuşak eğri, eşit kirişlere bölünmüş */
function egri(l, adim) {
  const K = [], n = l.length; for (let i = 0; i < n - 1; i++) { const p = l[Math.max(0, i - 1)], q = l[i], r = l[i + 1], t = l[Math.min(n - 1, i + 2)]; for (let k = 0; k < 12; k++) { const u = k / 12, u2 = u * u, u3 = u2 * u; K.push([0, 1].map(e => 0.5 * (2 * q[e] + (r[e] - p[e]) * u + (2 * p[e] - 5 * q[e] + 4 * r[e] - t[e]) * u2 + (3 * q[e] - p[e] - 3 * r[e] + t[e]) * u3))); } } K.push(l[n - 1]);
  const S = [0]; for (let i = 1; i < K.length; i++) S.push(S[i - 1] + Math.hypot(K[i][0] - K[i - 1][0], K[i][1] - K[i - 1][1])); const L = S[S.length - 1], m = Math.max(1, Math.round(L / adim)), R2 = [];
  for (let i = 0; i <= m; i++) { const u = L * i / m; let k = 1; while (k < S.length - 1 && S[k] < u) k++; const t = (u - S[k - 1]) / (S[k] - S[k - 1] || 1); R2.push([ara(K[k - 1][0], K[k][0], t), ara(K[k - 1][1], K[k][1], t)]); } return R2;
}
/** Kulenin camından bir göz */
const oda = (s, yl, u0, u1, y0, y1, k, yan, renk = '#ffffff') => { const q = (u, v) => { const p = yl.k(u, 0); return [p[0], v, p[1]]; }; s.K.g(yan ? OTELCAMY() : OTELCAM(), renk, 'aynen').dort(q(u0, y0), q(u1, y0), q(u1, y1), q(u0, y1), yl.n(0), hUv(k)); };
/** Blok harfler: her harf [u0, u1, y0, y1] çubuklarından (0-1) */
const HARFLER = { O: [[0, 1, 0, 0.2], [0, 1, 0.8, 1], [0, 0.24, 0.2, 0.8], [0.76, 1, 0.2, 0.8]], T: [[0, 1, 0.8, 1], [0.38, 0.62, 0, 0.8]], E: [[0, 0.24, 0, 1], [0.24, 1, 0, 0.2], [0.24, 0.88, 0.4, 0.6], [0.24, 1, 0.8, 1]], L: [[0, 0.24, 0, 1], [0.24, 1, 0, 0.2]] };
/** Bakan kişinin soluna denk gelen uç: 1 ise u soldan sağa artar */
const soldan = yl => { const a = yl.k(0), b = yl.k(1), n = yl.n(0); return (b[0] - a[0]) * n[2] - (b[1] - a[1]) * n[0] > 0; };
function harf(s, yl, ad, u, y, en, boy, renk) { const d = soldan(yl); for (const [a, b, c, e] of HARFLER[ad]) { const p = u + (d ? a - 0.5 : 0.5 - b) * en, q = u + (d ? b - 0.5 : 0.5 - a) * en; s.cita(s.K, HARF(), renk, yl, p, q, y + c * boy, y + e * boy, 0.12, 0.34); } }

export function kur() {
  const s = new Kampus(38.00551, 32.51637, 5265), W = l => l.map(([x, z]) => [x + s.OX, z + s.OZ]);
  // F: a giriş cephesi boyunca güneydoğuya, b kuzeydoğuya (yola). b = 0 haritadaki cephe çizgisidir
  const F = new Cer(Math.atan2(98.4, 100.5), -10.8, -85.9), P = l => l.map(([a, b]) => F.f(a, b)), G = s.h(...F.f(76, 2)) + 0.28, Y0 = G - 3.6;
  const serit = (yl, u0, u1, y0, y1, oran = 0.3, o = {}) => { s.giydir(yl, u0, u1, [y0, y1], { oda: 2.7, hucre: [[CU.bant, 3]], oran, d: 0.06, ...o }); s.cita(s.I, 'duz', '#4a4f50', yl, u0 - 0.1, u1 + 0.1, y0 - 0.14, y0, 0, 0.16); s.cita(s.I, 'duz', '#4a4f50', yl, u0 - 0.1, u1 + 0.1, y1, y1 + 0.12, 0, 0.16); };
  const etek = (yl, u0 = 0, u1 = yl.L) => s.cita(s.K, 'duz', '#5f584b', yl, u0, u1, Y0, G + 0.55, 0, 0.05, 'uc');
  const metalDam = (n, y, don) => s.levha2(s.K, 'duz', METAL, n, y, { don });

  // ==================== kule ====================
  const KD = egri([[-8.3, -11.9], [-2, -12.8], [5.2, -13.7], [10.1, -13.4], [14.9, -11.8], [20.3, -8.1], [26.4, -2.7], [32.4, 2.7]], 3.5), GB = egri([[-9.8, -10.4], [-3.2, -4.2], [4, 2.7], [9.5, 6.9], [14.3, 9.3], [19.7, 10.6], [26.4, 10.1], [34.6, 9.4]], 3.5);
  const N = [...KD, [37.2, 8.4], ...GB.slice().reverse()], nk = KD.length, KAT = 3.72, K0 = G + 11, KN = 23, KU = K0 + KAT * KN, TG = KU + 3.5;
  for (let i = 0; i < N.length; i++) {
    const yl = s.kenar2(N, i), L = yl.L, gizli = i === nk - 1; if (gizli) continue; const lamel = i === nk, uc = i === N.length - 1;
    for (let j = 0; j < KN; j++) { const k = lamel || uc ? 13 : [0, 1, 2, 3, 4, 5, 14, 15, 6, 7, 8, 9, 10, 11][s.r() * 14 | 0], yan = !lamel && !uc && s.r() < 0.17; oda(s, yl, 0, L, K0 + j * KAT, K0 + (j + 1) * KAT, k, yan, yan && s.r() < 0.4 ? '#cfc2b0' : '#ffffff'); }
    oda(s, yl, 0, L, KU, TG, lamel || uc ? 13 : 12, false); s.cita(s.K, 'duz', '#5d6a70', yl, 0, L, TG - 0.12, TG + 0.28, -0.4, 0.1, 'uc'); s.yuz(s.K, 'duz', '#6d7473', { ...yl, n: () => yl.n(0).map(v => -v) }, 0, L, TG - 1.5, TG + 0.28, -0.4);
  }
  s.levha2(s.K, ortu(), '#8b8a84', N, TG - 1.4); s.engelN(N, TG, null, 7.5);
  // dam: iki yuvarlak soğutma kulesi, cihazlar, uyarı lambaları
  for (const [x, z, r] of [[9.8, -6.6, 4.6], [17.3, 0, 4.7]]) { const D = s.K.g('duz', '#33383a', 'aynen'); s.sil(D, x, TG - 1.4, z, r, r, 2.9, 20); s.disk(s.K.g('duz', '#24282a', 'aynen'), x, TG + 1.2, z, r, 20); s.sil(s.I.g('duz', '#6b7172', 'aynen'), x, TG + 1.3, z, r + 0.08, r + 0.08, 0.24, 20); for (let i = 0; i < 6; i++) { const a = i * PI / 3; s.cubuk(s.I.g('metal', '#6d7375', 'aynen'), [x, TG + 1.4, z], [x + Math.cos(a) * r, TG + 1.4, z + Math.sin(a) * r], 0.16); } }
  { const D = new Cer(22 * PI / 180, 14, -1.6); for (const [a, b, g] of [[-13, -1, 3.2], [-13.5, 2.4, 2], [12, 1, 3.4], [16, 3.2, 2.2]]) s.klima(D, a, b, TG - 1.4, g, 1.8, 1.7); }
  for (const [x, z] of [[-6, -10.4], [33.4, 6.4], [13.4, -11.6], [19.4, 9.4]]) { s.sil(s.I.g('metal', '#6d7375', 'aynen'), x, TG - 1.4, z, 0.06, 0.05, 2.6, 6); ledNokta(s.L.g(LEDM(), '#ff3a26', 'aynen'), [x, TG + 1.35, z], [0, 1, 0], 0.5); s.y.lamba(x, TG + 1.35, z, '#ff2a1c', 2); }
  // iki uçtaki taş levha: batıdaki güneybatıya, doğudaki kuzeydoğuya bakar
  const LB = [[-12.2, -10], [-3.5, -3.3], [-2.5, -4.6], [-11.2, -11.3]], LD = [[33.4, 0.9], [41.1, 8.9], [36.9, 9.7], [30, 2.6]];
  s.yapi(LB, K0 - 0.2, TG - 4.2, { mal: PANEL(), renk: LEVHA, dam: '#8f8878', par: 0 }); s.yapi([[-12.1, -9.7], [-9.8, -7.9], [-9.2, -8.7], [-11.5, -10.5]], TG - 4.2, TG - 2.6, { mal: PANEL(), renk: '#b8b2a3', dam: '#8f8878', par: 0, engel: false });
  s.yapi(LD, K0 - 0.2, TG - 4.9, { mal: PANEL(), renk: LEVHA, dam: '#8f8878', par: 0, yuz: (yl, i) => { if (i === 0) ['O', 'T', 'E', 'L'].forEach((c, k) => { harf(s, yl, c, yl.L / 2, TG - 16 - k * 10, 4.1, 6.2, '#1d8a8e'); const p = yl.k(yl.L / 2, 1.2); /* lamba harfin dolu çizgisinde durur, boşluğunu doldurmaz */ s.y.lamba(p[0], TG - 16 - k * 10 + [0.5, 3, 3.1, 0.5][k], p[1], '#5fd8d2', 1.1); }); } });

  // ==================== podyum ====================
  const kanat = egri(P([[-0.3, -5.2], [7.1, -28.3], [14.7, -44.6], [29.3, -63.2]]), 7.5), T = G + 11;
  const MB = [...P([[0, 0], [63, 0], [63, -21.5], [90, -21.5], [90, -12.5], [104.6, -12.5], [104.6, -63.2]]), ...kanat.slice().reverse()];
  s.yapi(MB, Y0, T, { mal: PANEL(), renk: TAS, dam: DAM, par: 0.9, yok: [5], yuz: (yl, i) => {
    const L = yl.L; if (i === 5) return; if (i !== 2 && i !== 3 && i !== 4) etek(yl); s.cita(s.K, 'duz', SACAK, yl, 0, L, T - 0.35, T + 0.06, 0, 0.3);
    if (i === 0) { serit(yl, 17, 49, T - 4, T - 1.6, 0.25); for (const [a, b] of [[52.5, 60.5], [4, 12.5]]) for (let k = 0; k < 4; k++) { const y = G + 1.5 + k * 2.2; s.yuz(s.K, 'duz', '#262b2d', yl, a, b, y, y + 1, 0.03); s.cita(s.K, 'duz', SACAK, yl, a - 0.2, b + 0.2, y - 0.2, y, 0, 0.3); s.cita(s.I, 'duz', SACAK, yl, a - 0.2, b + 0.2, y + 1, y + 1.14, 0, 0.3); } }
    else if (i === 6) { serit(yl, 50, L - 4, G + 1.2, G + 4, 0.3); serit(yl, 50, L - 4, G + 5.8, G + 8.6, 0.25); } else if (i > 6) { serit(yl, 1, L - 1, G + 3, G + 4.8, 0.2); serit(yl, 1, L - 1, G + 6.8, G + 8.6, 0.2); }
  } });
  // kuzeybatıdaki kavisli kanadın damı bir basamak yüksektir
  { const ic = egri(P([[7.8, -5.8], [12.3, -23.3], [20.2, -39.2], [31.3, -52], [43.5, -60.3]]), 7.5); s.yapi([...kanat, ...ic.slice().reverse()], T - 0.9, T + 1.5, { mal: PANEL(), renk: TAS, dam: DAM2, par: 0.5, engel: false }); }
  s.yapi(P([[9.5, -32], [8.8, -57.5], [25, -58.5], [15.5, -45]]), Y0, G + 7.6, { mal: PANEL(), renk: TAS2, dam: DAM2, par: 0.6, yok: [2, 3], yuz: (yl, i) => { if (i > 1) return; etek(yl); serit(yl, 1.5, yl.L - 1.5, G + 4.2, G + 6, 0.2); } });
  // kuzeydoğudaki alçak bağlantı: damında dört basamaklı levha
  s.yapi(P([[16, 0], [50, 0], [50, 5.4], [16, 5.4]]), Y0, G + 6.2, { mal: PANEL(), renk: TAS, dam: DAM2, par: 0.4, yok: [0], yuz: (yl, i) => { if (!i) return; etek(yl); if (i === 2) { serit(yl, 2, 32, G + 1.1, G + 4.2, 0.35); s.cita(s.K, 'duz', SACAK, yl, 0, yl.L, G + 5.2, G + 6.26, 0, 0.5); } } }); for (let k = 0; k < 4; k++) s.kutu(s.K, 'duz', DAM2, F, 18 + k * 7.9, 24.6 + k * 7.9, 0.6, 4.9, G + 5.8, G + 6.9);
  // giriş: iki kat boyunca cam, önünde alttan eğimli kalın düz saçak ve yuvarlak ayaklar
  { const A0 = 62.6, A1 = 90.4, B1 = 2.2, yl = F.yuz('K', 63, 90, -21, -5.5), q = (a, b, y) => { const p = F.f(a, b); return [p[0], y, p[1]]; }, S = s.K.g('duz', '#a99e88', 'aynen'), U = G + 7.3, V = G + 8.25;
    s.perde(yl, 0, 27, G + 0.1, G + 3.7, { en: 1.8, boy: 3.6, renk: '#3a3f41', k: CU.lobi, oran: 0.85, kal: 0.09 }); s.perde(yl, 0, 27, G + 4, U, { en: 1.8, boy: 3.3, renk: '#3a3f41', k: CU.yansi, oran: 0.5, kal: 0.09 }); s.cita(s.K, 'duz', SACAK, yl, 0, 27, G + 3.7, G + 4, 0, 0.35); s.cita(s.K, 'duz', '#4c4740', yl, 11, 16, G + 2.95, G + 3.25, 0, 1.6); for (let k = 0; k < 3; k++) s.goz(s.K, s.secCam(1), yl, 11.2 + k * 1.55, 12.7 + k * 1.55, G + 0.12, G + 2.9, CU.kapi, 0.12);
    s.levha2(s.K, 'duz', '#a99e88', P([[A0, -5.5], [A1, -5.5], [A1, B1 - 3.6], [A0, B1 - 3.6]]), U, { yon: -1 }); S.dort(q(A0, B1, V), q(A1, B1, V), q(A1, B1 - 3.6, U), q(A0, B1 - 3.6, U), [0, -1, 0]); for (const a of [A0, A1]) S.uc(q(a, B1, V), q(a, B1 - 3.6, U), q(a, B1 - 3.6, V), [F.c * (a === A0 ? -1 : 1), 0, F.s * (a === A0 ? -1 : 1)]);
    for (const [a, yon] of [[A0, 'B'], [A1, 'D']]) { const y2 = F.yuz(yon, A0, A1, -5.5, B1); s.yuz(s.K, 'duz', SACAK, y2, 0, y2.L - 3.6, U, V); s.yuz(s.K, 'duz', SACAK, F.yuz(yon, A0, A1, -21.5, B1), 0, 21.5 + B1, V, G + 9.2); } s.yuz(s.K, 'duz', SACAK, F.yuz('K', A0, A1, -21.5, B1), 0, A1 - A0, V, G + 9.2);
    s.levha2(s.K, ortu(), '#8d8879', P([[A0, -21.5], [A1, -21.5], [A1, B1], [A0, B1]]), G + 9.2); s.engelN(P([[A0, -5.5], [A1, -5.5], [A1, B1], [A0, B1]]), G + 9.2, U); s.engelN(P([[63, -21.5], [90, -21.5], [90, -5.5], [63, -5.5]]), G + 9.2);
    for (let k = 0; k < 5; k++) { const p = F.f(65.4 + k * 5.55, -0.7); s.sil(s.K.g('duz', '#b3a78f', 'aynen'), p[0], G - 0.4, p[1], 0.46, 0.46, 7.8, 14); s.sil(s.I.g('duz', '#5d574c', 'aynen'), p[0], G - 0.2, p[1], 0.56, 0.56, 0.55, 14, true); s.y.engel(p[0], p[1], 0.9, 0.9, G + 7.3); const t = F.f(65.4 + k * 5.55 + 2.7, -2.9); if (k < 4) s.spot(t[0], U - 0.03, t[1], 3.6); }
    s.meydan(P([[62.6, -5.6], [90.4, -5.6], [90.4, 3.3], [62.6, 3.3]]), '#8f8574', { ek: 0.24, tur: 'plak', don: 0.77 }); s.duba(P([[64, 2.9], [89, 2.9]]), 2.1, { renk: '#a8641b' }); }
  // girişin güneydoğusundaki iki katlı kanat: altta ayaklı vitrin, üstte mavi cam bant
  s.yapi(P([[90, -12.5], [137, -12.5], [137, -6], [90, -6]]), Y0, G + 8.7, { mal: PANEL(), renk: SACAK, dam: DAM2, par: 0.5, yok: [0], yuz: (yl, i) => {
    const L = yl.L; if (!i) return; etek(yl); if (i !== 2) return; s.cita(s.K, 'duz', SACAK, yl, 0, L, G + 7.7, G + 8.76, 0, 1); s.cita(s.K, 'duz', SACAK, yl, 0, L, G + 4.1, G + 4.8, 0, 0.7); for (const u of [0.35, L - 0.35]) s.cita(s.K, 'duz', SACAK, yl, u - 0.35, u + 0.35, G + 0.2, G + 7.7, 0, 1, 'ust'); s.camTon = PETROL; s.perde(yl, 0.8, L - 0.8, G + 4.85, G + 7.65, { en: 1.9, boy: 2.8, renk: '#50606a', oran: 0.3 }); s.camTon = null; s.perde(yl, 0.8, L - 0.8, G + 0.35, G + 4.05, { en: 2.3, boy: 3.7, renk: '#4b4f50', k: CU.lobi, oran: 0.45 }); for (let u = 5; u < L - 2; u += 5.1) { const p = yl.k(u, 0.5); s.kolon(p[0], p[1], G - 0.2, G + 4.1, 0.55, '#a89c84', { don: F.don, engel: false }); }
  } });
  // balo salonu: bütün podyumun en yükseği, kenetli gri metal çatı
  const BT = G + 13.4; s.yapi(P([[104.6, -62.6], [137, -62.6], [137, -12.5], [104.6, -12.5]]), Y0, BT, { mal: PANEL(), renk: TAS, dam: 0, par: 0.7, yuz: (yl, i) => { const L = yl.L; s.cita(s.K, 'duz', SACAK, yl, 0, L, BT - 0.5, BT + 0.06, 0, 0.35); if (i === 0) { etek(yl); for (let u = 2.6; u < L - 3; u += 4.7) { s.perde(yl, u, u + 3, G + 0.6, G + 5.4, { en: 1.5, boy: 2.4, renk: '#43474a', k: CU.lobi, oran: 0.5 }); s.goz(s.K, s.secCam(0.3), yl, u + 0.2, u + 2.8, G + 7.4, G + 9.6, CU.bant, 0.06); } } } }); metalDam(P([[104.6, -62.6], [137, -62.6], [137, -12.5], [104.6, -12.5]]), BT - 0.55, -F.don);
  for (let a = 107; a < 136; a += 2.6) { const p = F.f(a, -62.2), q = F.f(a, -12.9); s.cubuk(s.I.g('metal', '#777d7f', 'aynen'), [p[0], BT - 0.5, p[1]], [q[0], BT - 0.5, q[1]], 0.1); } s.kutu(s.I, 'duz', '#6f7476', F, 119, 123, -40, -37.6, BT - 0.6, BT - 0.25);
  // güneydoğu yüzünde teras kuşağı: ak damında koyu ışıklıklar
  s.yapi(P([[137, -60], [143.6, -60], [143.6, -1.5], [137, -1.5]]), Y0, G + 9.2, { mal: PANEL(), renk: TAS, dam: '#a59c89', par: 0.6, yok: [3], yuz: (yl, i) => { if (i === 3) return; etek(yl); s.cita(s.K, 'duz', SACAK, yl, 0, yl.L, G + 8.7, G + 9.26, 0, 0.45); if (i === 1) { serit(yl, 3, yl.L - 3, G + 1.3, G + 4, 0.35); serit(yl, 3, yl.L - 3, G + 5.5, G + 8, 0.25); } else { const c = yl.L / 2; s.goz(s.K, s.secCam(0.6), yl, c - 1.5, c + 1.5, G + 5.5, G + 8, CU.bant, 0.06); s.goz(s.K, s.secCam(0.6), yl, c - 1, c + 1, G + 0.6, G + 3.2, CU.kapi, 0.06); } } }); for (let k = 0; k < 6; k++) { const b = -9.5 - k * 8.6; s.kutu(s.K, 'duz', '#2b3134', F, 138.4, 141.9, b - 1.9, b + 1.9, G + 8.6, G + 9); s.klima(F, 140.2, b - 4.2, G + 8.6, 1.5, 1.2, 1.1); }
  // güneybatı bloğu: yola bakan taş yüzde boydan boya şerit cam
  const CT = G + 11.7, gb = P([[56, -91.2], [100.3, -91.2], [100.3, -63.2], [56, -63.2]]); s.yapi(gb, Y0, CT, { mal: PANEL(), renk: TAS, dam: 0, par: 0.6, yok: [2], yuz: (yl, i) => { const L = yl.L; if (i === 2) return; etek(yl); s.cita(s.K, 'duz', SACAK, yl, i ? 0 : -0.9, i ? L : L + 0.9, CT - 0.75, CT + 0.06, 0, 0.9); serit(yl, 2.4, L - 2.4, G + 1, G + 4.3, i ? 0.25 : 0.4); serit(yl, 2.4, L - 2.4, G + 5.9, G + 9.1, 0.3); } }); metalDam(gb, CT - 0.5, -F.don); for (let a = 58.6; a < 100; a += 2.6) { const p = F.f(a, -90.8), q = F.f(a, -78); s.cubuk(s.I.g('metal', '#777d7f', 'aynen'), [p[0], CT - 0.45, p[1]], [q[0], CT - 0.45, q[1]], 0.1); }
  // kareli camdan yuvarlak ışıklık
  { const [x, z] = F.f(77, -66.2), r = 11.6, y = CT + 0.5, n = 16, D = (a, b) => { const l = Math.hypot(a, b), k = l > r ? r / l : 1; const p = [F.c * a * k + F.s * b * k, F.s * a * k - F.c * b * k]; return [x + p[0], y + 2.1 * (1 - Math.min(1, (l / r) ** 2)), z + p[1]]; }, e = 2 * r / n; s.sil(s.K.g('duz', SACAK, 'aynen'), x, T - 1, z, r + 0.75, r + 0.75, y - T + 1.05, 36); s.disk(s.K.g('duz', SACAK, 'aynen'), x, y - 0.02, z, r + 0.75, 36);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = -r + i * e, b = -r + j * e, m = [[a, b], [a + e, b], [a + e, b + e], [a, b + e]]; if (m.every(p => Math.hypot(...p) > r)) continue; const c = [a + e / 2, b + e / 2], h = 4.2 / r / r, nn = [(F.c * c[0] + F.s * c[1]) * h, 1, (F.s * c[0] - F.c * c[1]) * h], l = Math.hypot(...nn); s.K.g(s.secCam(0), '#56666e', 'aynen').dort(...m.map(p => D(...p)), nn.map(v => v / l), hUv(CU.isiklik, [0.0, 0.25, 0.25, 0.5])); } s.engelN(s.yay(x, z, r + 0.7, 0, 360, 10), y + 1.4, null, 6); }
  // damdaki cihazlar
  for (const [a, b, g] of [[99.7, -44, 3], [99, -57.5, 3.4], [93.6, -58.4, 2.6], [95, -21, 3], [99.6, -30, 2.4], [38, -30, 3.6], [44, -20, 3], [30, -18, 3.2], [52, -12, 2.6], [57, -27, 3], [22, -10, 2.4], [40, -44, 3.4]]) s.klima(F, a, b, T - 0.9, g, 1.9, 1.5 + s.r() * 0.5); { const [x, z] = F.f(47, -30), A = s.I.g('duz', '#a7a69e', 'aynen'); s.sil(A, x, T - 0.9, z, 0.12, 0.12, 1.4, 6); s.sil(A, x, T + 0.5, z, 0.2, 1.3, 0.5, 12); }

  // ==================== teras ve havuz ====================
  s.meydan(P([[100.3, -91], [142, -88], [143.6, -60], [137, -60], [137, -62.6], [100.3, -62.6]]), '#968871', { ek: 0.2, tur: 'plak', don: 0.77 }); { const K = s.K.g('duz', '#a99e88', 'aynen'), [ha] = [G + 4.4]; for (const b of [-63.2, -69.2]) { const p = F.f(105, b), q = F.f(136.6, b); s.cubuk(K, [p[0], ha, p[1]], [q[0], ha, q[1]], 0.3); if (b < -65) for (let a = 105; a <= 136.6; a += 7.9) { const c = F.f(a, b); s.sil(K, c[0], Y0, c[1], 0.2, 0.2, ha - Y0, 8); s.y.engel(c[0], c[1], 0.4, 0.4, ha); } } for (let a = 105; a <= 136.7; a += 2.4) { const p = F.f(a, -62.8), q = F.f(a, -70); s.cubuk(s.I.g('duz', '#a99e88', 'aynen'), [p[0], ha + 0.25, p[1]], [q[0], ha + 0.25, q[1]], 0.18); } }
  { const [x, z] = F.f(120.7, -77), l = s.yay(x, z, 9, 0, 360, 24).filter(p => F.t(...p)[1] < -78); s.duvar(s.K, 'duz', '#a99e88', l, 0.3, -0.2, 0.95); s.meydan(s.yay(x, z, 8.8, 0, 360, 20), '#877763', { ek: 0.24, tur: 'plak' }); for (const a of [108, 133]) s.lamba(...F.f(a, -84), 'park'); }
  // havuzun çevresi: taş güverte, yuvarlak iki havuz ve büyük havuz
  const havuz = (n, d = 0.24) => { s.ser(s.K, 'su', '#256f7c', n, 0.24); s.duvar(s.K, 'duz', '#aaa18d', n, 0.5, 0, 0.36, { kapali: true }); }; s.meydan([[-15, -1.5], [-20, -22], [-34, -27], [-45, -39], [-54.5, -26], [-95, 19], [-77, 40], [-49, 34], [-34.6, 19]], '#9a8d77', { ek: 0.17, tur: 'plak', don: 0.77 });
  havuz([[-53.5, -14.3], [-83.2, 16.2], [-71.8, 27.2], [-46.5, 1.5]]); havuz(s.yay(-42.6, 7.8, 4.4, 0, 360, 20)); havuz(s.yay(-56.2, 17.8, 2.9, 0, 360, 14)); { const l = s.yay(-43.5, -15.5, 7.4, 0, 360, 22); s.meydan(l, '#a3967f', { ek: 0.25, tur: 'plak' }); s.duvar(s.K, 'duz', '#a99e88', s.yay(-43.5, -15.5, 7.4, 100, 330, 16), 0.3, -0.2, 0.9); } for (const [x, z] of [[-41.5, -8], [-88, 22], [-66, 33]]) s.lamba(x, z, 'park');
  for (let i = 0; i < 9; i++) { const t = i / 8, x = ara(-57, -86, t), z = ara(-17, 12.4, t), k = s.h(x, z) + 0.18, D = new Cer(-0.79, x, z); s.kutu(s.I, 'duz', '#a9a08e', D, -0.95, 0.95, -0.32, 0.32, k + 0.22, k + 0.36); if (i % 3 === 1) { const [a, b] = D.f(1.7, 0); s.sil(s.I.g('duz', '#8d8778', 'aynen'), a, k, b, 0.05, 0.05, 2.4, 6); s.sil(s.I.g('duz', '#a4553a', 'aynen'), a, k + 2.1, b, 1.5, 0.05, 0.55, 8); } }
  // iki tenis kortu, çevresi tel örgülü
  { const kort = (n, renk) => { const [a, b, c, d] = n, f = (u, v) => [ara(ara(a[0], b[0], u), ara(d[0], c[0], u), v), ara(ara(a[1], b[1], u), ara(d[1], c[1], u), v)], ck = (u0, v0, u1, v1) => s.cizgi(f(u0, v0), f(u1, v1), 0.09, 0.27); s.ser(s.K, 'duz', renk, n, 0.17); s.ser(s.K, 'duz', '#44506c', [f(0.2, 0.16), f(0.8, 0.16), f(0.8, 0.84), f(0.2, 0.84)], 0.21); for (const u of [0.2, 0.8]) ck(u, 0.16, u, 0.84); for (const v of [0.16, 0.84]) ck(0.2, v, 0.8, v); for (const u of [0.275, 0.725]) ck(u, 0.16, u, 0.84); for (const v of [0.32, 0.68]) ck(0.275, v, 0.725, v); ck(0.5, 0.32, 0.5, 0.68); const p = f(0.15, 0.5), q = f(0.85, 0.5); for (const t of [p, q]) s.sil(s.I.g('duz', '#33393a', 'aynen'), t[0], s.h(...t) + 0.1, t[1], 0.05, 0.05, 1.1, 6); const e = s.h(...p), g = s.h(...q); s.I.g('duz', '#5d6260', 'aynen').dort([p[0], e + 0.25, p[1]], [q[0], g + 0.25, q[1]], [q[0], g + 1.1, q[1]], [p[0], e + 1.1, p[1]], [F.c, 0, F.s]); };
    kort([[-133.8, 12.9], [-146.5, 0.5], [-122.2, -24.2], [-109.5, -11.9]], '#52645a'); kort([[-121.1, 25.2], [-133.8, 12.9], [-109.5, -11.9], [-96.8, 0.5]], '#52645a'); const c = [[-121.1, 26.4], [-147.8, 0.5], [-122.2, -25.6], [-95.6, 0.5], [-121.1, 26.4]]; for (let i = 1; i < c.length; i++) { const a = c[i - 1], b = c[i], n = 8; for (let k = 0; k < n; k++) { const p = [ara(a[0], b[0], k / n), ara(a[1], b[1], k / n)]; s.sil(s.I.g('metal', '#4c5553', 'aynen'), p[0], s.h(...p), p[1], 0.04, 0.04, 3.4, 5); } for (const y of [1.1, 2.2, 3.4]) s.cubuk(s.I.g('metal', '#4c5553', 'aynen'), [a[0], s.h(...a) + y, a[1]], [b[0], s.h(...b) + y, b[1]], 0.05); } for (const [x, z] of [[-134.5, -13], [-108.5, 13.5]]) s.lamba(x, z, 'cift', { don: 0.78, boy: 8 }); }

  // ==================== ön meydan, otopark ====================
  s.meydan(P([[14, 5.4], [50, 5.4], [50, 0], [62.6, 0], [62.6, 3.5], [14, 3.5]].slice(0, 2).concat([[50, 3.5], [14, 3.5]])), PARKE, { ek: 0.13, tur: 'parke' }); s.meydan(P([[50, -0.2], [62.6, -0.2], [62.6, 3.6], [50, 3.6]]), PARKE, { ek: 0.13, tur: 'parke' }); s.meydan(P([[90.4, -1.6], [137, -1.6], [144, 0.6], [150, 4], [90.4, 3.6]]), PARKE, { ek: 0.13, tur: 'parke', don: 0.77 });
  s.cimlik(P([[91.5, -5.6], [136.4, -5.6], [136.4, -1.7], [91.5, -1.7]]), { ek: 0.2, renk: CIM }); s.calilik(P([[92.5, -2.4], [136, -2.4]]), 0.9, 0.9); for (let a = 95; a < 136; a += 5.1) { const [x, z] = F.f(a, -4.2); s.koniMazi(x, z, 3 + s.r() * 1.2, 0.6, '#5f6a38'); }
  // giriş yolunun ve kavşağın altı: harita yolunun açıkta bıraktığı köşeler
  s.meydan(P([[50, 3.6], [98, 3.6], [96, 12], [88, 18], [84, 22], [66, 23], [50, 16]]), PARKE, { ek: 0.07, tur: 'parke' }); s.asfalt([[98, 6], [109, 2], [113, 10], [124, 12], [123, 19], [108, 24], [103, 21]], 0.05, '#5f5d5a');
  // yolun karşısındaki park sırası ve bayraklar
  s.asfalt(P([[92, 10.4], [128, 10.4], [128, 15.6], [92, 15.6]]), 0.2, '#6a6864'); s.sira(F.f(93, 13), F.f(127, 13), Math.atan2(-F.c, F.s) * 180 / PI, 0.85, { ek: 0.24 }); [null, '#2d6f78', '#8f3a2c'].forEach((r, i) => s.bayrakDirek(...F.f(98 + i * 2.6, -0.4), 9, F.don, r));
  for (const a of [18, 42, 58, 112, 134]) s.lamba(...F.f(a, 11.9 + (a > 90 ? 4.3 : 0)), 'tek', { don: Math.atan2(F.c, -F.s), boy: 8 });
  // giriş önündeki halka duvarlı yuvarlak düzenleme
  { const [x, z] = [50.2, -43.4]; s.cimlik(s.yay(x, z, 8, 0, 360, 26), { ek: 0.16, renk: CIM, bRenk: '#a99e88' }); s.duvar(s.K, 'duz', '#a59a84', s.yay(x, z, 7.2, 20, 250, 20), 0.35, -0.2, 1); s.calilik(s.yay(x, z, 6.2, 20, 250, 10), 1.1, 1.2); s.duvar(s.K, 'duz', '#a59a84', s.yay(x, z, 4.6, 0, 360, 20), 0.35, -0.2, 0.55, { kapali: true }); s.meydan(s.yay(x, z, 4.45, 0, 360, 20), '#9b907c', { ek: 0.4, tur: 'plak' }); s.koniMazi(x, z, 4.2, 0.9, '#5d6a38'); s.y.lamba(x + 3, s.h(x, z) + 0.8, z, '#ffd9a4', 2.4); }
  // ada ve yol arasındaki yeşil
  const ADA = [[66.5, -60.5], [106.8, -100.7], [114, -100.6], [117.6, -95], [116.6, -72], [114.4, -57], [105.4, -4], [102.2, 3.6], [96.4, 5], [90.5, 1.6], [72.6, -15.6], [66.6, -27], [70.5, -38], [70.6, -47], [64.4, -55]]; s.cimlik(ADA, { ek: 0.12, renk: KURU }); s.calilik([[112.4, -57], [103.4, -5]], 0.9, 0.8); s.calilik([[70, -61.4], [106, -96.6]], 0.9, 0.7);
  s.agaclar([...W([[78, -46], [81, -50], [84, -46], [80, -41]]).map(p => [...p, 8.5, 'cam']), ...W([[92, -30], [95, -26], [90, -26]]).map(p => [...p, 7.5, 'cam']), ...W([[108, -34], [106, -24], [92, -76], [100, -84], [96, -66]]).map(p => [...p, 5, 'mazi']), ...W([[98, -52], [87, -62], [104, -72], [98, -6]]).map(p => [...p, 6, 'cinar'])]);
  // doğu otoparkı: iki araç yolunun arasında ve iki yanında sıralar
  { const p0 = [123.5, 15.8], d = [0.2053, -0.9787], n = [0.9787, 0.2053], f = (u, e) => [p0[0] + d[0] * u + n[0] * e, p0[1] + d[1] * u + n[1] * e], yon = Math.atan2(n[1], n[0]) * 180 / PI; s.asfalt([f(5, 0), f(73, 0), f(73, 16), f(5, 19)], 0.1, '#686663'); s.asfalt([f(8, 19), f(70, 16), f(70, 25.6), f(8, 27.6)], 0.1, '#686663');
    s.sira(f(8, 5.9), f(70, 5.9), yon, 0.62); s.sira(f(8, 11.2), f(70, 11.2), yon + 180, 0.5); s.sira(f(10, 23.6), f(68, 22), yon, 0.4); for (const u of [16, 38, 60]) s.lamba(...f(u, 8.5), 'cift', { don: Math.atan2(n[1], n[0]), boy: 8 }); s.agacSira(W([f(6, -5.6), f(70, -5.6)]), 9, 6, 'cinar'); s.agacSira(W([f(8, 29.6), f(68, 27.6)]), 10, 6.5, 'cinar'); }
  // güneydoğu dönüşündeki geniş asfalt ve park sırası
  s.asfalt([[107.2, 19], [122, 16], [117, 38.6], [108, 68.6], [98.4, 82], [75.6, 91.4], [62, 95], [58, 83], [69, 78.4], [87.4, 72.6], [94.6, 66], [98.8, 58.7]], 0.1, '#686663'); s.sira([72, 88.4], [96, 77.6], 66, 0.7); for (const [x, z] of [[110, 44], [101, 70]]) s.lamba(x, z, 'cift', { don: 0.3, boy: 8 });
  const GDC = [[91, 13.2], [103, 14.8], [102.2, 19], [93.4, 57.4], [89.8, 62.6], [84.4, 67.4], [68, 73.4], [52, 58]]; s.cimlik(GDC, { ek: 0.12, renk: CIM }); s.serp(W(GDC), 6.4, [[6, 'cam', 8.5], [2, 'mazi', 5], [1, 'cinar', 6]]);

  // ==================== çamlık yamaçlar ====================
  const GUNEY = [[-31, 24], [-3, 53], [6, 45], [20, 60], [44, 82], [56, 98], [22, 142], [-24, 124], [-70, 104], [-88, 66], [-64, 44]]; s.cimlik(GUNEY, { ek: 0.11, renk: KURU, bordur: false }); s.patika([[8, 48], [22, 76], [30, 104], [20, 136]], 2.6, { renk: '#8b7f6c', kenar: null, ek: 0.16 }); s.serp(W(GUNEY), 9.4, [[7, 'cam', 9], [1.4, 'cinar', 6.5], [1.2, 'mazi', 5]], { yol: [[W([[8, 48], [22, 76], [30, 104], [20, 136]]), 3.4]] });
  const BATI = [[-46, -40], [-54, -26], [-96, 18], [-92, -4], [-120, -30], [-104, -46], [-74, -44]]; s.cimlik(BATI, { ek: 0.11, renk: CIM, bordur: false }); s.serp(W(BATI), 9.6, [[4, 'cam', 8.5], [3, 'cinar', 6.5], [1, 'mazi', 4.6]]); s.agacSira(W([[-99, 12], [-57, -29]]), 3.6, 6.5, 'servi'); s.agacSira(W([[-98, 30], [-120, 32], [-152, 2]]), 7, 8, 'cam'); s.agacSira(W([[-126, -30], [-152, -4]]), 7, 7.5, 'cam');

  // ==================== kongre salonu ====================
  // altta düşey pencereli taş duvar ve kiremit renkli teras, üstte yarıkla ayrılan iki gri metal blok, damda iki kareli ışıklık
  { const n = [[-22.5, -117.5], [-0.2, -141.2], [20.1, -158.9], [39.9, -171.6], [64.2, -182.8], [82, -188.4], [86.3, -184.5], [101.1, -200.3], [103.7, -181.5], [102.7, -158.5], [99.5, -140.9], [92.3, -120.5], [84.4, -103.8], [75, -90.5], [43.1, -56.6]], [a0, a1] = s.taban(n), g = (a0 + a1) / 2 + 0.2, y0 = a0 - 0.6, U = g + 9.2, V = g + 13.8;
    s.yapi(n, y0, U, { mal: PANEL(), renk: TAS, dam: KIRMIZI, par: 0.5, yuz: (yl, i) => { const L = yl.L; s.cita(s.K, 'duz', '#5f584b', yl, 0, L, y0, g + 0.5, 0, 0.05, 'uc'); const k = Math.max(1, Math.round((L - 2) / 4.6)); if (L > 6) for (let j = 0; j < k; j++) { const u = 1 + (L - 2) * (j + 0.5) / k; s.yuz(s.K, 'duz', TAS2, yl, u - 0.95, u + 0.95, g + 1.6, g + 7.9, 0.03); s.goz(s.K, s.secCam(0.12), yl, u - 0.6, u + 0.6, g + 1.9, g + 7.6, CU.pen, 0.07, [0.1, 0.9, 0, 1]); } } });
    const A = [[7.7, -90.8], [41, -55.1], [60, -78.2], [74.3, -94.9], [86.2, -116.3], [93.3, -142.5], [94.5, -163.9], [93.8, -179.3], [67.2, -154.4], [38.6, -124.6]], B = [[-16.1, -112.7], [2.9, -96.1], [29.1, -121.5], [61.2, -157.9], [52.9, -167.5], [31.5, -154.4], [16, -143.7], [-4.2, -125.8]];
    for (const q of [A, B]) s.yapi(q, U - 0.4, V, { mal: 'duz', renk: '#6f7677', dam: DAM2, par: 0.35, parRenk: '#8a8f8d', engel: false, yuz: yl => { for (const h of [1.5, 3]) s.cita(s.I, 'duz', '#5d6465', yl, 0, yl.L, U + h, U + h + 0.07, 0, 0.04); } });
    for (const q of [A, B]) s.engelN(q, V, U - 0.4, 6);
    const kare = (q, adim) => { const m = s.secCam(0), X = q.map(v => v[0]), Z = q.map(v => v[1]), y = V + 0.06; s.duvar(s.K, 'duz', '#7d7b72', q, 0.3, 0, 0.1, { kapali: true }); const ic = (x, z) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > z) !== (q[j][1] > z) && x < (q[j][0] - q[i][0]) * (z - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) c = !c; return c; }, cx = (Math.min(...X) + Math.max(...X)) / 2, cz = (Math.min(...Z) + Math.max(...Z)) / 2, c = Math.cos(0.7755), e = Math.sin(0.7755); for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) { const k = (a, b) => [cx + (a * c + b * e) * adim, y, cz + (a * e - b * c) * adim], o = k(i, j); if (!ic(o[0], o[2])) continue; const h = 0.46; s.K.g(m, '#3f4d55', 'aynen').dort(k(i - h, j - h), k(i + h, j - h), k(i + h, j + h), k(i - h, j + h), [0, 1, 0], hUv(CU.isiklik, [0, 0.25, 0.25, 0.5])); } };
    kare([[44.6, -118.7], [39.1, -108], [41, -99.6], [51.7, -90.6], [60, -102]], 2.1); kare([[81.4, -154.8], [84.3, -149.6], [84.3, -143.7], [80.3, -138.9], [72.9, -146.7]], 1.7);
    // otel ile salon arasındaki taş döşeli geçit
    s.meydan([[-26, -111], [-18, -115], [7.6, -90], [42, -55.5], [47, -51], [40, -43], [28, -49.5], [2, -75], [-22, -85], [-32, -91]], '#67493f', { ek: 0.1, tur: 'plak', don: 0.77 });
    const e = [[-71.3, -162.8], [-62.8, -154.9], [-67.6, -149.9], [-27.3, -112.5], [-22.5, -117.5], [-0.2, -141.2], [-48.9, -186.5]], [b0, b1] = s.taban(e), h = (b0 + b1) / 2 + 0.2; s.yapi(e, b0 - 0.6, h + 8.6, { mal: PANEL(), renk: TAS, dam: DAM2, par: 0.6, yok: [4], yuz: (yl, i) => { const L = yl.L; if (i === 4) return; s.cita(s.K, 'duz', '#5f584b', yl, 0, L, b0 - 0.6, h + 0.5, 0, 0.05, 'uc'); if (L > 12) { serit(yl, 2, L - 2, h + 1, h + 3.6, 0.15); serit(yl, 2, L - 2, h + 5, h + 7.2, 0.12); } } });
    for (const [x, z] of [[-14, -168], [28, -186], [-58, -132], [110, -150]]) s.lamba(x, z, 'cift', { don: 0.8, boy: 7 }); s.agacSira(W([[107, -178], [106.4, -158], [103, -140], [96, -120]]), 8, 6, 'cinar'); s.agacSira(W([[-52, -120], [-72, -139]]), 7, 7, 'cam'); }
  return s.bitir();
}
