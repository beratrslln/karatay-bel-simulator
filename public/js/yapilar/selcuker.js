// Selçuker Çarşısı: M1 ile stadyumun yanında, kıvrılan beyaz saçaklı iki katlı açık çarşı; ucunda koyu oval göbek, arkasında iki yelkenli cam kule, önünde kademeli süs havuzu ve bahçe.
// Taban: OSM w821776334 (çizimi gerçek yerinden ~4,5 m kuzeyde; Google uydusuna göre oturtuldu). Kule planı ve yükseklikleri sokak görüntülerinden üçgenlemeyle (±1 m), saçak kotları Kaletaş ve Beyhekim caddelerinden.
// Havuz ve bahçe Mart-Mayıs 2020'deki hâlidir (2021'de kaldırıldı). Tahmini: dükkânların iş kolu ve sırası, teras düzeni, batı servis bölümü, arka duvar ayrıntıları, ışıkların rengi (beyaz).
// Zemin eğimlidir: her şey araziyi izler (yapi-liste.js'te egimli). Galeri kotu iki uçtaki gerçek yüksekliğin ortasıdır.
import * as THREE from 'three';
import { Yapici, rastgele } from '../ortak.js';
import { xz } from '../cografya.js';
import { Ag, asfalt, icerde, kot } from '../yerleske.js';
import { tasitGeo } from './karatay-cevre.js';
import { egriYol, ISLER, ISVIT, KOYUCAM, KULE, KULE_X, KULE_Y, KORKULUK, ledCizgi, LEDM, ledNokta, LEVHA, levhaUv, orgu, PANEL, V, VITRIN, vUv, YERISIK } from './selcuker-doku.js';

export const OSM = ['w821776334'];
const [OX, OZ] = xz(37.94874, 32.49158), TABAN = kot(OX, OZ) + 0.05;
export const AGAC_YOK = 0.6;
/** [x, z, yarıçap]: buradaki kendiliğinden ağaçlar kalkar. Beş sayılı olan: otoparkın ve meydanın altında kalan servis yolu, iki ucuyla; yerine buradaki asfalt ve döşeme çizilir */
export const YOL_YOK = [[OX + 74, OZ + 4, 30], [OX - 62, OZ + 42, 27], [OX - 79.5, OZ + 56, 3, OX + 84.4, OZ + 1]];

const R = { beyaz: '#d3cfc6', bej: '#c2bbab', koyu: '#26292e', siva: '#7f8180', granit: '#a9a7a1', bordur: '#8d8b86', ahsap: '#7b5230', celik: '#a3a8ab', siyah: '#1c1e20' };
const h = (x, z) => kot(OX + x, OZ + z) - TABAN;      // arazinin yerel kotu
const DOS = 0.34, dos = (x, z) => h(x, z) + DOS;       // meydan döşemesi: çevredeki yolların üstünde kalır
const GAL = 3.5, SOF = 8.1, UST = 9.25, TER = 9.32;    // galeri döşemesi, saçak altı, saçak üstü, teras
const PI = Math.PI, ara = (a, b, t) => a + (b - a) * t, kis = (v, a, b) => Math.max(a, Math.min(b, v)), yum = t => { t = kis(t, 0, 1); return t * t * (3 - 2 * t); };

// ---------- çizgiler ----------
const SAC = egriYol([[-78, 42], [-64, 41], [-50.6, 39.9], [-34, 38.4], [-18.8, 36.7], [-6, 34.9], [4, 33], [11, 31.6], [17, 29.4], [21.6, 26.3], [26.4, 22.2], [35.4, 15.2], [43, 9.3], [50.3, 4.3], [57.5, 0.6], [65.2, -2.2], [71, -3.7], [77.5, -4.6], [82.4, -5.7], [85.2, -7.7], [85.8, -10.3], [84, -13.1], [80, -16.4], [76, -19.6], [70, -24.7], [64.2, -30]], { adim: 1.5 });
const uX = x => SAC.bul(...yakin(x)), yakin = x => { let e = 1e9, k = null; for (let u = 0; u < SAC.L * 0.8; u += 0.5) { const p = SAC.k(u); if (Math.abs(p[0] - x) < e) { e = Math.abs(p[0] - x); k = p; } } return k; };
const U56 = uX(56), U62 = uX(62), icten = (d, u1) => { const l = []; for (let u = 0; u < u1; u += 5) l.push(SAC.k(u, d)); l.push(SAC.k(u1, d)); return l; };
const GALERI = egriYol([...icten(-1.5, U62), [68, -4.7], [74, -6.1], [78.4, -7.9], [80.2, -10.7], [78.7, -13.6], [75, -16.8], [70, -21.2], [63.4, -27.6]], { adim: 1.5 });
const UVIT = egriYol([...icten(-6.5, U56), [62.5, -7.6], [66.6, -8.8], [70, -10.6], [71.7, -13.2], [71, -16], [68.4, -18.9], [65, -22.6], [62.4, -26.2]], { adim: 2 });
const AVIT = egriYol([...icten(-5.5, U56), [62.6, -7.2], [66.6, -8.2], [70, -10], [72, -12.8], [71.2, -16], [68, -19.6], [64, -23.6], [61.4, -26.6]], { adim: 2 });
const PARAPET = egriYol([[-79, 38.3], [-69.6, 37.5], [-45, 34.3], [-19.9, 30.5], [-6, 29], [4.9, 27.3], [11, 25.1], [15.5, 22.6], [18.7, 20.5]], { adim: 2 });
const DISK = egriYol([[58.1, -9.1], [61.8, -10.3], [64.6, -12.5], [66.2, -15.4], [66.3, -18.8], [64.8, -22.3], [62, -25], [58, -26.8], [52.6, -27.6], [47.2, -27]], { adim: 1.5 });
const BANT = egriYol([[18.7, 20.5], [50, -1.7], [58.1, -9.1]], { duz: true });
const uB = -26, uBat = uX(uB);   // bu noktanın batısında galerinin altı doludur
/** Kule ekseni: u batıdan doğu ucuna, v güneye */
const KS = [Math.cos(20 * PI / 180), Math.sin(20 * PI / 180)], KP = (u, v) => [18.3 + u * KS[0] - v * KS[1], -22.4 + u * KS[1] + v * KS[0]];
const YELKEN = [[5.2, 8.2], [7.5, 8.75], [10, 8.95], [12.5, 8.85], [15, 8.45], [17.5, 7.8], [20, 6.8], [22, 5.6], [23.8, 4.1], [25, 2.8], [25.6, 1.8]], YB = -1.14 + 21.6, YR = 24.8;
const yelkenUst = u => YB + YR * Math.sqrt(Math.max(0, 1 - ((u - 5.2) / 20.4) ** 2));

// ---------- yardımcılar ----------
const P3 = (yol, u, d, y) => { const k = yol.k(u, d); return [k[0], y, k[1]]; }, deg = (f, u) => typeof f === 'function' ? f(u) : f;
/** Yol boyunca bant: (d0, y0) ile (d1, y1) çizgileri arası. yon: 'dis', 'ic', 1 (yukarı), -1 (aşağı) */
function bant(G, yol, a, b, [d0, y0], [d1, y1], yon = 'dis', o = {}) {
  const n = Math.max(1, Math.ceil(Math.abs(b - a) / (o.ara || yol.adim))), M = o.M || 6, U = Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n), A = U.map(u => P3(yol, u, deg(d0, u), deg(y0, u))), B = U.map(u => P3(yol, u, deg(d1, u), deg(y1, u)));
  const Y = typeof yon === 'number' ? [0, yon, 0] : i => { const k = yol.n((U[i - 1] + U[i]) / 2), s = yon === 'ic' ? -1 : 1; return [k[0] * s, 0.02, k[2] * s]; }, v = typeof yon === 'number' ? u => [deg(d0, u) / M, deg(d1, u) / M] : u => [deg(y0, u) / M, deg(y1, u) / M];
  orgu(G, A, B, Y, (i, ust) => [U[i] / M, o.v ? o.v[ust] : v(U[i])[ust]]);
}
/** Renge ve malzemeye göre biriktirir, sonunda tek seferde yapıya ekler */
class Kap {
  constructor(y, ince) { this.y = y; this.ince = ince; this.m = new Map(); }
  g(mal, renk = '#ffffff', uv) { const k = (typeof mal === 'string' ? mal : mal.name) + renk + (uv || ''); let v = this.m.get(k); if (!v) this.m.set(k, v = { mal, renk, uv, G: new Ag() }); return v.G; }
  bas() { const f = () => { for (const { mal, renk, uv, G } of this.m.values()) if (!G.bos) this.y.ekle(mal, G.geo(), { renk, uv: uv || (typeof mal === 'string' ? 'kutu' : 'aynen') }); }; this.ince ? this.y.ince(f) : f(); }
}
/** Yönlü kutu: o alt yüzün ortası, t uzun eksenin yönü [x, z] */
function kut(G, o, t, gen, yuk, der, alt = false) {
  const l = Math.hypot(...t), a = [t[0] / l, t[1] / l], b = [-a[1], a[0]], k = (i, j, y) => [o[0] + a[0] * gen / 2 * i + b[0] * der / 2 * j, o[1] + y, o[2] + a[1] * gen / 2 * i + b[1] * der / 2 * j], M = 6, U = (p, q) => [[0, 0], [p / M, 0], [p / M, q / M], [0, q / M]];
  for (const s of [-1, 1]) { G.dort(k(-1, s, 0), k(1, s, 0), k(1, s, yuk), k(-1, s, yuk), [b[0] * s, 0, b[1] * s], U(gen, yuk)); G.dort(k(s, -1, 0), k(s, 1, 0), k(s, 1, yuk), k(s, -1, yuk), [a[0] * s, 0, a[1] * s], U(der, yuk)); }
  G.dort(k(-1, -1, yuk), k(1, -1, yuk), k(1, 1, yuk), k(-1, 1, yuk), [0, 1, 0], U(gen, der)); if (alt) G.dort(k(-1, -1, 0), k(1, -1, 0), k(1, 1, 0), k(-1, 1, 0), [0, -1, 0], U(gen, der));
}
/** Düşey silindir */
function sil(G, x, y, z, r0, r1, yuk, n = 14, kapak = false) { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI, p = (t, r, v) => [x + Math.cos(t) * r, y + v, z + Math.sin(t) * r], m = (a + b) / 2, L = 2 * PI * r0 / 6; G.dort(p(a, r0, 0), p(b, r0, 0), p(b, r1, yuk), p(a, r1, yuk), [Math.cos(m), 0, Math.sin(m)], [[i / n * L, 0], [(i + 1) / n * L, 0], [(i + 1) / n * L, yuk / 6], [i / n * L, yuk / 6]]); if (kapak) G.uc([x, y + yuk, z], p(a, r1, yuk), p(b, r1, yuk), [0, 1, 0]); } }
/** Düz çokgen levha, delikli olabilir */
function levha(G, n, y, yon = 1, delik = [], M = 6) { const N = [...n, ...delik.flat()], v = l => l.map(p => new THREE.Vector2(...p)); for (const t of THREE.ShapeUtils.triangulateShape(v(n), delik.map(v))) { const q = t.map(i => N[i]); G.uc(...q.map(p => [p[0], deg(y, p), p[1]]), [0, yon, 0], ...q.map(p => [p[0] / M, p[1] / M])); } }
/** Çokgeni araziye serer: uzun kenarlar bölünür. etek: kenar taşının aşağı inen boyu */
function serme(G, n, ek, o = {}) {
  const boy = o.boy || 9, M = o.M || 6, cs = Math.cos(o.don || 0), sn = Math.sin(o.don || 0), uv = p => [(p[0] * cs - p[1] * sn) / M, (p[0] * sn + p[1] * cs) / M], uc = p => [p[0], h(...p) + ek, p[1]], ort = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], uz = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) > boy;
  const bol = (a, b, c, d) => { const p = d < 8 && uz(a, b), q = d < 8 && uz(b, c), r = d < 8 && uz(c, a), k = p + q + r; if (!k) { G.uc(uc(a), uc(b), uc(c), [0, 1, 0], uv(a), uv(b), uv(c)); return; } if (k === 3) { const e = ort(a, b), f = ort(b, c), g = ort(c, a); bol(a, e, g, d + 1); bol(e, b, f, d + 1); bol(g, f, c, d + 1); bol(e, f, g, d + 1); return; } if (k === 1) { const [A, B, D] = p ? [a, b, c] : q ? [b, c, a] : [c, a, b], e = ort(A, B); bol(A, e, D, d + 1); bol(e, B, D, d + 1); return; } const [A, B, D] = !r ? [a, b, c] : !p ? [b, c, a] : [c, a, b], e = ort(A, B), f = ort(B, D); bol(e, B, f, d + 1); bol(A, e, f, d + 1); bol(A, f, D, d + 1); };
  for (const t of THREE.ShapeUtils.triangulateShape(n.map(p => new THREE.Vector2(...p)), [])) bol(n[t[0]], n[t[1]], n[t[2]], 0);
}
/** Araziyi izleyen kenar taşı */
function bordur(G, l, o = {}) {
  const P = []; const n = o.kapali ? [...l, l[0]] : l; for (let i = 1; i < n.length; i++) { const L = Math.hypot(n[i][0] - n[i - 1][0], n[i][1] - n[i - 1][1]), k = Math.max(1, Math.ceil(L / 4)); for (let j = i > 1 ? 1 : 0; j <= k; j++) P.push([ara(n[i - 1][0], n[i][0], j / k), ara(n[i - 1][1], n[i][1], j / k)]); }
  const w = (o.en || 0.2) / 2, ust = o.ust ?? DOS + 0.02, alt = o.alt ?? 0.3; for (let i = 1; i < P.length; i++) { const p = P[i - 1], q = P[i], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 0.01) continue; const m = [(q[1] - p[1]) / L, -(q[0] - p[0]) / L], k = (s, e, v) => [s[0] + m[0] * e, h(...s) + v, s[1] + m[1] * e]; G.dort(k(p, -w, ust), k(q, -w, ust), k(q, w, ust), k(p, w, ust), [0, 1, 0], [[0, 0], [L / 6, 0], [L / 6, 0.04], [0, 0.04]]); for (const e of [w, -w]) G.dort(k(p, e, ust - alt), k(q, e, ust - alt), k(q, e, ust), k(p, e, ust), [m[0] * Math.sign(e), 0, m[1] * Math.sign(e)], [[0, 0], [L / 6, 0], [L / 6, alt / 6], [0, alt / 6]]); if (!o.kapali) for (const [z, y] of [[p, i === 1 ? -1 : 0], [q, i === P.length - 1 ? 1 : 0]]) if (y) G.dort(k(z, -w, ust - alt), k(z, w, ust - alt), k(z, w, ust), k(z, -w, ust), [(q[0] - p[0]) / L * y, 0, (q[1] - p[1]) / L * y], [[0, 0], [0.04, 0], [0.04, 0.04], [0, 0.04]]); }
}
/** Yere düşen ışık lekesi: araziyle birlikte eğimli */
const leke = (G, x, z, ek, rr) => { const n = rr > 6 ? 3 : 1, k = (a, b) => [x + (a / n * 2 - 1) * rr, h(x + (a / n * 2 - 1) * rr, z + (b / n * 2 - 1) * rr) + ek, z + (b / n * 2 - 1) * rr], U = (a, b) => [ara(YERISIK[0][0], YERISIK[1][0], a / n), ara(YERISIK[0][1], YERISIK[2][1], b / n)]; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) G.dort(k(i, j), k(i + 1, j), k(i + 1, j + 1), k(i, j + 1), [0, 1, 0], [U(i, j), U(i + 1, j), U(i + 1, j + 1), U(i, j + 1)]); };
/** Saçağın altında kalan engellerin dibine projektör dizilmesin (yapi-isik.js kutunun boyuna bakar): tavan düz beyaz parlamaz, ışık lambalardan yayılır */
const isiksiz = (y, is) => { const n = y.carpisma.length; is(); for (const k of y.carpisma.slice(n)) k.t = k.yuk; };
const yolEngel = (y, yol, a, b, d, der, yuk, boy = 7) => { const n = Math.max(1, Math.round((b - a) / boy)); for (let i = 0; i < n; i++) { const p = yol.k(a + (b - a) * i / n, d), q = yol.k(a + (b - a) * (i + 1) / n, d), L = Math.hypot(q[0] - p[0], q[1] - p[1]); y.engel((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, L + 0.3, der, yuk, -Math.atan2(q[1] - p[1], q[0] - p[0])); } };

// ---------- dükkânlar ----------
/** İş kollarını karışık sırayla dağıtır; aynısı ancak hepsi bitince yeniden gelir */
const kura = r => { let l = []; return () => { if (l.length < 4) { const y = ISLER.map((_, i) => i).filter(i => !l.includes(i)); for (let i = y.length - 1; i; i--) { const j = r() * (i + 1) | 0; [y[i], y[j]] = [y[j], y[i]]; } l = [...y, ...l]; } return l.pop(); }; };
/** Yol boyunca vitrin dizisi. alt(u): döşeme; ust: tavan; cam: camın boyu; levhali: vitrinin üstünde iş kolu levhası */
function dukkanlar(K, I, yol, a, b, alt, ust, cam, r, o = {}) {
  const n = Math.max(1, Math.round((b - a) / (o.bay || 5.4))), VT = K.g(VITRIN(), '#ffffff'), LV = K.g(LEVHA(), '#ffffff'), KY = K.g('duz', R.koyu), PN = K.g(PANEL(), R.bej), CR = I.g('metal', '#33383b'), cek = kura(r);
  for (let i = 0; i < n; i++) {
    const u0 = a + (b - a) * i / n, u1 = a + (b - a) * (i + 1) / n, pil = 0.22, L = u1 - u0 - 2 * pil, k = Math.max(1, Math.round(L / 2.2)), kapi = k > 1 ? (k / 2 | 0) : -1; const is = cek();
    const ue = u0 + pil, q = j => ue + L * j / k, C = u => Math.min(deg(alt, u) + cam, ust - 0.12);
    for (let j = 0; j < k; j++) { const p = q(j), s = q(j + 1), N = yol.n((p + s) / 2), hucre = j === kapi ? V.kapi : ISVIT[is], pay = (j * 0.37 + i * 0.21) % 0.35; VT.dort(P3(yol, p, 0, deg(alt, p)), P3(yol, s, 0, deg(alt, s)), P3(yol, s, 0, C(s)), P3(yol, p, 0, C(p)), N, vUv(hucre, j === kapi ? [0.05, 0.95, 0, 1] : [pay, pay + 0.65, 0, 1])); }
    for (let j = 0; j <= k; j++) { const p = kis(q(j), ue + 0.04, ue + L - 0.04), t = yol.k(p + 0.05), t0 = yol.k(p - 0.05), y0 = deg(alt, p); kut(CR, [yol.k(p, 0.03)[0], y0, yol.k(p, 0.03)[1]], [t[0] - t0[0], t[1] - t0[1]], 0.07, C(p) - y0, 0.09); }
    bant(CR, yol, ue, ue + L, [0.07, u => deg(alt, u) + 0.02], [0.07, u => deg(alt, u) + 0.16]); bant(CR, yol, ue, ue + L, [0.07, u => C(u) - 0.08], [0.07, C]);
    bant(KY, yol, ue, ue + L, [0.02, C], [0.02, ust]);
    for (const [p, s] of [[u0, ue], [ue + L, u1]]) { bant(PN, yol, p, s, [0.1, alt], [0.1, ust]); } bant(PN, yol, ue - 0.001, ue, [0, alt], [0.1, alt], 1);
    const m = (u0 + u1) / 2, bos = ust - C(m), en = Math.min(4.3, L - 0.3, (bos - 0.16) * 5.12), yk = en / 5.12; if (bos > 0.5) { const A = yol.k(m - en / 2), B = yol.k(m + en / 2), N = yol.n(m), t = [(B[0] - A[0]), (B[1] - A[1])], l = Math.hypot(...t), c = yol.k(m, 0.12), z = (s, v) => [c[0] + t[0] / l * en / 2 * s, C(m) + (bos - yk) / 2 + v, c[1] + t[1] / l * en / 2 * s]; LV.dort(z(-1, 0), z(1, 0), z(1, yk), z(-1, yk), N, levhaUv(is)); }
  }
}

// ---------- büyük saçak, galeri, dükkân katları ----------
function carsi(y, K, I, L) {
  const S = SAC, son = S.L, P = PANEL(), alin = K.g(P, R.beyaz), koyu = K.g('metal', '#23262d'), tavan = K.g('duz', '#e9f0fb'), sivaG = K.g('duz', R.siva), r = rastgele(11);
  // alın: düşey derzli beyaz levha, altında koyu ince şerit, üst dönüş
  const N1 = egriYol([[64.2, -30], [43.4, -29.1], [40.4, -28.8]], { duz: true, adim: 1.5 });
  for (const [yol, b] of [[S, son], [N1, N1.L]]) { bant(alin, yol, 0, b, [0, 8.42], [0, UST], 'dis', { v: [0.01, 0.118], ara: 1.5 }); bant(alin, yol, 0, b, [-0.5, UST], [0, UST], 1); bant(koyu, yol, 0, b, [0, 8.42], [-0.16, 8.42], -1); bant(koyu, yol, 0, b, [-0.16, SOF], [-0.16, 8.42]); }
  { const A = S.k(0), B = [-78.6, 33.6], b = egriYol([B, A], { duz: true, adim: 1.5 }); bant(alin, b, 0, b.L, [0, 8.42], [0, UST], 'dis', { v: [0.01, 0.118] }); bant(koyu, b, 0, b.L, [-0.16, SOF], [-0.16, 8.42]); }
  // saçak üstü
  levha(K.g('duz', '#bcb6a8'), [...S.dizi(0, son, -0.4, 3), [43.4, -28.7], [40.4, -28.4], [34.5, -24.6], [20.4, -12.9], [3.7, 1.5], [-78, 10]], UST - 0.02, 1, [], 9);
  // saçak altı: kasetli düz bölüm (batı ve orta), uçta oval göbekli düz bölüm
  const uK = U56, KAS = 7.4, kb = 2.6, nk = Math.floor((uK - 6) / KAS), D0 = -1.9, D1 = -4.5, ks = []; for (let i = 0; i < nk; i++) { const u = 4 + i * KAS + (KAS - 5.4) / 2; ks.push([u, u + 5.4]); } void kb;
  bant(tavan, S, 0, uK, [-0.16, SOF], [D0, SOF], -1); bant(tavan, S, 0, uK, [D1, SOF], [-6.7, SOF], -1); { let u = 0; for (const [a, b] of [...ks, [uK, uK]]) { if (a > u) bant(tavan, S, u, a, [D0, SOF], [D1, SOF], -1); u = b; } }
  const kas = K.g(VITRIN(), '#ffffff'), led = L.g(LEDM(), '#ffe2b8'), tup = I.g('duz', '#e4dfd2');
  for (const [a, b] of ks) {
    const Y = SOF + 0.4, n = 3; for (let i = 0; i < n; i++) { const p = ara(a, b, i / n), q = ara(a, b, (i + 1) / n), c = vUv(V.kaset); kas.dort(P3(S, p, D0, Y), P3(S, q, D0, Y), P3(S, q, D1, Y), P3(S, p, D1, Y), [0, -1, 0], c); }
    const kn = K.g('duz', '#3c241b'); bant(kn, S, a, b, [D0, SOF], [D0, Y], 'ic', { ara: 2 }); bant(kn, S, a, b, [D1, SOF], [D1, Y], 'dis', { ara: 2 }); for (const [u, s] of [[a, 1], [b, -1]]) { const p = P3(S, u, D0, SOF), q = P3(S, u, D1, SOF), t0 = S.k(u), t1 = S.k(u + s * 0.1), t = [(t1[0] - t0[0]) * 10, 0, (t1[1] - t0[1]) * 10]; kn.dort(p, q, [q[0], Y, q[2]], [p[0], Y, p[2]], t); }
    // yuvarlak köşeler
    for (const [u, s] of [[a, 1], [b, -1]]) for (const [d, e] of [[D0, -1], [D1, 1]]) tavan.uc(P3(S, u, d, SOF), P3(S, u + s * 0.7, d, SOF), P3(S, u, d + e * 0.7, SOF), [0, -1, 0], [0, 0], [0.1, 0], [0, 0.1]);
    for (const t of [0.24, 0.5, 0.76]) { const p = S.k(ara(a, b, t) - 0.35, D0 - 0.5), q = S.k(ara(a, b, t) + 0.35, D1 + 0.5), m = [(p[0] + q[0]) / 2, SOF + 0.3, (p[1] + q[1]) / 2], l = Math.hypot(q[0] - p[0], q[1] - p[1]); kut(tup, m, [q[0] - p[0], q[1] - p[1]], l, 0.05, 0.08, true); led.dort([p[0] - 0.2, SOF + 0.27, p[1]], [q[0] - 0.2, SOF + 0.27, q[1]], [q[0] + 0.2, SOF + 0.27, q[1]], [p[0] + 0.2, SOF + 0.27, p[1]], [0, -1, 0], [[0.004, 0.3], [0.004, 0.7], [0.496, 0.7], [0.496, 0.3]]); }
  }
  // uçtaki düz tavan ve oval göbek: koyu cam halka, içinde spotlar
  const gx = 79.6, gz = -10.1, gd = 0.72, oval = (a, b, n = 28) => Array.from({ length: n }, (_, i) => { const t = i / n * 2 * PI, p = Math.cos(t) * a, q = Math.sin(t) * b; return [gx + p * Math.cos(gd) + q * Math.sin(gd), gz - p * Math.sin(gd) + q * Math.cos(gd)]; });
  const o0 = oval(4.35, 3.05), o1 = oval(3.7, 2.5), uvU = UVIT.bul(...S.k(uK, -6.5)); levha(tavan, [...S.dizi(uK, son, -0.16, 1.5), [63.6, -28.6], ...UVIT.dizi(uvU, UVIT.L, -0.3, 2).reverse()], SOF, -1, [o0]);
  const gob = K.g(VITRIN(), '#e8f2f4'), hu = vUv(V.gobek), kapali = l => [...l, l[0]], y3 = (l, v) => l.map(p => [p[0], v, p[1]]); orgu(gob, y3(kapali(o0), SOF), y3(kapali(o1), UST - 0.08), i => [gx - o0[i % 28][0], -0.2, gz - o0[i % 28][1]], (i, u) => [ara(hu[0][0], hu[1][0], (i % 4) / 4), u ? hu[2][1] : hu[0][1]]);
  levha(K.g('metal', '#10171b'), o1, UST - 0.1, -1); { const b0 = oval(4.5, 3.2), k = K.g('metal', '#1a1d22'); orgu(k, y3(kapali(o0), SOF - 0.03), y3(kapali(b0), SOF - 0.03), [0, -1, 0]); orgu(k, y3(kapali(b0), SOF - 0.03), y3(kapali(b0), SOF), i => [b0[i % 28][0] - gx, 0, b0[i % 28][1] - gz]); }
  { const nok = L.g(LEDM(), '#fff0d6'), c = I.g('duz', '#ece6d6'), l1 = oval(4.02, 2.78, 14), l2 = oval(2.6, 1.6, 9); for (const [l, v, R0] of [[l1, UST - 0.62, 0.62], [l2, UST - 0.16, 0.7]]) for (const p of l) { const m = [ara(p[0], gx, 0.05), v, ara(p[1], gz, 0.05)]; sil(c, m[0], v - 0.02, m[2], 0.09, 0.09, 0.05, 6); ledNokta(nok, [m[0], v - 0.05, m[2]], [0, -1, 0], R0); }
    // göbeğin içi boyunca ince ışık çizgisi
    ledCizgi(L.g(LEDM(), '#8fa9b4'), y3(kapali(oval(4.2, 2.92)), SOF + 0.14), 0.5); }
  // çatıda göbeğin ışıklığı
  { const t0 = oval(3.9, 2.7), t1 = oval(3.7, 2.5); orgu(alin, y3(kapali(t0), UST - 0.05), y3(kapali(t0), UST + 0.45), i => [t0[i % 28][0] - gx, 0, t0[i % 28][1] - gz]); orgu(alin, y3(kapali(t0), UST + 0.45), y3(kapali(t1), UST + 0.45), [0, 1, 0]); for (let i = 0; i < 28; i++) { const a = t1[i], b = t1[(i + 1) % 28], c = vUv(V.koyu); gob.uc([gx, UST + 0.85, gz], [a[0], UST + 0.42, a[1]], [b[0], UST + 0.42, b[1]], [0, 1, 0], c[3], c[0], c[1]); } }
  // tavan spotları
  { const c = I.g('duz', '#efe9da'), k = L.g(LEDM(), '#e8d9bd'); for (let u = uK + 3; u < son - 12; u += 3.6) for (const d of [-1.9, -4.6]) { const p = S.k(u, d); if (icerde(o0.map(q => [ara(gx, q[0], 1.15), ara(gz, q[1], 1.15)]), ...p)) continue; sil(c, p[0], SOF - 0.02, p[1], 0.11, 0.11, 0.04, 7); ledNokta(k, [p[0], SOF - 0.05, p[1]], [0, -1, 0], 0.5); } }

  // galeri: döşeme, beyaz alın, cam korkuluk
  const G = GALERI, gu = G.bul(...S.k(uBat, -1.5)), D = u => { const p = G.k(u), v = UVIT.k(UVIT.bul(...p)); return -Math.hypot(p[0] - v[0], p[1] - v[1]) - 0.15; }, dg = I.g(P, '#b3b0a8'), dk = K.g(P, '#b3b0a8'); void dg;
  bant(dk, G, 0, G.L, [D, GAL], [-0.05, GAL], 1, { M: 4 }); bant(tavan, G, gu, G.L, [D, 2.95], [0, 2.95], -1); bant(alin, G, gu, G.L, [0, 2.75], [0, 3.62], 'dis', { v: [0.135, 0.24], ara: 1.5 }); bant(tavan, G, gu, G.L, [0, 2.75], [-0.2, 2.75], -1); bant(tavan, G, gu, G.L, [-0.2, 2.75], [-0.2, 2.95], 'ic'); bant(alin, G, gu, G.L, [-0.14, 3.62], [0, 3.62], 1);
  // batıda galerinin altı dolu taş duvardır
  const base = K.g(P, '#9a968c'); bant(base, G, 0, gu, [0, u => { const k = G.k(u); return h(...k) - 0.3; }], [0, 3.3]); bant(alin, G, 0, gu, [0.06, 3.3], [0.06, 3.62]); bant(alin, G, 0, gu, [-0.14, 3.62], [0.06, 3.62], 1);
  { const p = G.k(gu), q = G.k(gu, D(gu)); base.dort([p[0], h(...p), p[1]], [q[0], h(...q), q[1]], [q[0], 2.95, q[1]], [p[0], 2.95, p[1]], [1, 0, 0], [[0, 0], [0.8, 0], [0.8, 0.5], [0, 0.5]]); }
  // korkuluk; merdiven başlarında açık
  const uM0 = G.bul(...S.k(uX(-29.2), -1.5)), uM1 = gu, uE = G.bul(80.4, -10), cam = K.g(KORKULUK(), '#ffffff'), ray = K.g('metal', R.celik), dik = I.g('metal', '#8b9194');
  for (const [a, b] of [[0.3, uM0], [uM1, uE - 1], [uE + 1, G.L]]) { bant(cam, G, a, b, [-0.1, 3.66], [-0.1, 4.55], 'dis', { v: [0.02, 0.98], M: 2 }); bant(ray, G, a, b, [-0.13, 4.6], [-0.07, 4.6], 1); bant(ray, G, a, b, [-0.07, 4.54], [-0.07, 4.6]); bant(ray, G, a, b, [-0.13, 4.54], [-0.13, 4.6], 'ic'); for (let u = a; u <= b; u += 1.5) { const p = G.k(u, -0.13); kut(dik, [p[0], GAL, p[1]], [1, 0], 0.05, 1.08, 0.05); } }
  // galeri geçidinde bitki kasası: batı platformu ile üst galeriyi ayırır
  { const p = G.k(gu - 0.15, -0.3), q = G.k(gu - 0.15, D(gu) + 0.4), m = [(p[0] + q[0]) / 2, GAL, (p[1] + q[1]) / 2], t = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...t); kut(K.g('ahsap', R.ahsap), m, t, l, 0.6, 0.6); kut(K.g('yaprak', '#4e6a32'), [m[0], GAL + 0.55, m[2]], t, l - 0.15, 0.75, 0.5); y.engel(m[0], m[2], l + 0.4, 0.6, 4.9, -Math.atan2(t[1], t[0])); }

  // üst kat dükkânları
  dukkanlar(K, I, UVIT, 0.4, UVIT.L - 0.3, GAL, SOF, 3.05, r);
  // alt kat dükkânları: yüksekliği doğuya gittikçe artar
  const AY = u => { const p = AVIT.k(u); return dos(...p); }, a0 = AVIT.bul(...S.k(uBat, -5.5)), a1 = AVIT.bul(66, -21.6); dukkanlar(K, I, AVIT, a0, a1, AY, 2.95, 2.75, r, { bay: 5.6 }); bant(sivaG, AVIT, a1, AVIT.L, [0, u => AY(u) - 0.5], [0, 2.95]);
  // galeri alnındaki iş kolu levhaları
  { const LV = K.g(LEVHA(), '#ffffff'); const cek = kura(r); for (let u = gu + 6; u < G.bul(74, -6); u += 6.1) { if (r() < 0.22) continue; const is = cek(), w = 3.9, A = G.k(u - w / 2, 0.09), B = G.k(u + w / 2, 0.09), yk = w / 5.12; LV.dort([A[0], 2.8, A[1]], [B[0], 2.8, B[1]], [B[0], 2.8 + yk, B[1]], [A[0], 2.8 + yk, A[1]], G.n(u), levhaUv(is)); } }

  // kolonlar: üstte yuvarlak, altta batıda kare; uçta iki kalın kolon
  const kol = K.g(P, '#d0ccc3'); for (let x = -72, i = 0; x < 70; x += 8.1, i++) { const u = uX(x), p = S.k(u, -2.35); if (Math.abs(p[0] - 11) < 7) continue; sil(kol, p[0], GAL, p[1], 0.36, 0.36, SOF - GAL, 14); if (p[0] < uB + 1) continue; const a = dos(...p) - 0.3, b = 2.95 - a; if (p[0] < 6) kut(kol, [p[0], a, p[1]], [1, -0.1], 0.72, b, 0.72); else sil(kol, p[0], a, p[1], 0.42, 0.42, b, 14); y.engel(p[0], p[1], 0.8, 0.8, 2.95); }
  for (const [x, z] of [[75.6, -7.4], [77.6, -13.1]]) { const a = dos(x, z) - 0.3; sil(kol, x, a, z, 0.62, 0.62, SOF - a, 20); isiksiz(y, () => y.engel(x, z, 1.2, 1.2, SOF)); }
  // köşedeki iki cam silindir (asansör ve merdiven)
  const sc = K.g(VITRIN(), '#ffffff'); for (const [x, z, rr] of [[8.1, 28.9, 1.75], [13.6, 27, 2.55]]) { const a = dos(x, z) - 0.3, n = Math.round(rr * 8); for (let i = 0; i < n; i++) { const t0 = i / n * 2 * PI, t1 = (i + 1) / n * 2 * PI, m = (t0 + t1) / 2, p = (t, v) => [x + Math.cos(t) * rr, v, z + Math.sin(t) * rr]; for (const [y0, y1, c] of [[a + 1.2, 2.7, V.yesil], [3.7, 6, V.yesil], [6, SOF, V.koyu]]) sc.dort(p(t0, y0), p(t1, y0), p(t1, y1), p(t0, y1), [Math.cos(m), 0, Math.sin(m)], vUv(c, [(i % 3) / 3, (i % 3 + 1) / 3, 0, 1])); if (i % 2) { const q = p(t0, 0); kut(dik, [q[0], a + 1.2, q[2]], [Math.cos(t0), Math.sin(t0)], 0.08, SOF - a - 1.2, 0.05); } } sil(kol, x, a, z, rr + 0.08, rr + 0.08, 1.2, n, true); sil(kol, x, 2.7, z, rr + 0.1, rr + 0.1, 1, n); isiksiz(y, () => y.engel(x, z, rr * 1.8, rr * 1.8, SOF)); }

  // batı platformunun basamakları (Zekai Sokağı tarafı) ve meydandan galeriye çıkan merdiven
  const tas = K.g(P, '#a5a299'), kaya = K.g('duz', '#4c4d4d'); { const n = 14, x0 = -77.6, y0 = h(-82, 38) + 0.1, d = (GAL - y0) / n; for (let i = 1; i < n; i++) { const yk = GAL - d * i, x = x0 - i * 0.3; tas.dort([x - 0.3 + 0.3, yk, 35.6], [x - 0.3, yk, 35.6], [x - 0.3, yk, 40.6], [x, yk, 40.6], [0, 1, 0], [[0, 0], [0.05, 0], [0.05, 0.8], [0, 0.8]]); kaya.dort([x, yk, 35.6], [x, yk, 40.6], [x, yk + d, 40.6], [x, yk + d, 35.6], [-1, 0, 0]); } const e = x0 - n * 0.3; kaya.dort([e, h(e, 38), 35.6], [e, h(e, 38), 40.6], [e, y0 + d, 40.6], [e, y0 + d, 35.6], [-1, 0, 0]); for (const z of [35.5, 40.7]) { tas.dort([x0, h(x0, z) - 0.3, z], [e, h(e, z) - 0.3, z], [e, y0 + d + 0.12, z], [x0, GAL + 0.12, z], [0, 0, z > 38 ? 1 : -1]); y.engel((x0 + e) / 2, z, 4.3, 0.3, GAL + 0.6); } tas.dort([x0, GAL, 35.6], [x0 + 1.4, GAL, 35.6], [x0 + 1.4, GAL, 40.8], [x0, GAL, 40.8], [0, 1, 0]); }
  { const n = 18, u0 = uX(-34.8), u1 = uX(-29.2), b0 = -1.45, b1 = 1.2, k0 = S.k(u0, 0), y0 = h(...k0) + 0.2, d = (GAL - y0) / n, U = i => ara(u0, u1, i / n); for (let i = 0; i < n; i++) { const yk = y0 + d * (i + 1); bant(tas, S, U(i), U(i + 1), [b0, yk], [b1, yk], 1, { M: 6 }); const p = P3(S, U(i), b0, yk), q = P3(S, U(i), b1, yk); kaya.dort(p, q, [q[0], yk - d, q[2]], [p[0], yk - d, p[2]], [-1, 0, 0]); }
    const son2 = uX(uB); bant(tas, S, u1, son2, [b0, GAL], [b1, GAL], 1); const AL = u => h(...S.k(u, b1)) - 0.3; bant(alin, S, u0, u1, [b1, AL], [b1, u => y0 + (GAL - y0) * (u - u0) / (u1 - u0) + 0.25]); bant(alin, S, u1, son2, [b1, AL], [b1, 3.62]); { const p = S.k(son2, b0), q = S.k(son2, b1); alin.dort([p[0], h(...p) - 0.2, p[1]], [q[0], h(...q) - 0.2, q[1]], [q[0], 3.62, q[1]], [p[0], 3.62, p[1]], [1, 0, 0]); cam.dort([p[0], 3.62, p[1]], [q[0], 3.62, q[1]], [q[0], 4.55, q[1]], [p[0], 4.55, p[1]], [1, 0, 0]); y.engel((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0.3, 2.7, 4.6); }
    bant(cam, S, u0, u1, [b1 - 0.1, u => y0 + (GAL - y0) * (u - u0) / (u1 - u0) + 0.25], [b1 - 0.1, u => y0 + (GAL - y0) * (u - u0) / (u1 - u0) + 1.2], 'dis', { v: [0.02, 0.98], M: 2 }); bant(cam, S, u1, son2, [b1 - 0.1, 3.62], [b1 - 0.1, 4.55], 'dis', { v: [0.02, 0.98], M: 2 }); bant(ray, S, u0, son2, [b1 - 0.06, u => Math.min(GAL + 1.05, y0 + (GAL - y0) * (u - u0) / (u1 - u0) + 1.2)], [b1 - 0.06, u => Math.min(GAL + 1.11, y0 + (GAL - y0) * (u - u0) / (u1 - u0) + 1.27)]); yolEngel(y, S, u0 + 0.4, son2, b1, 0.3, 4.4, 4); }
  yolEngel(y, G, 0, uM0, 0, 0.3, 4.55, 9);

  // çarpışma: dükkânların önünden geriye doğru gövde
  isiksiz(y, () => { yolEngel(y, UVIT, 0, UVIT.bul(...S.k(uBat, -6.5)), -4.5, 9, 12.4, 13); yolEngel(y, AVIT, a0, AVIT.bul(9, 24), -4.5, 9, 12.2, 11); yolEngel(y, AVIT, AVIT.bul(9, 24), AVIT.bul(67, -8.4), -3.5, 7, UST, 8); yolEngel(y, AVIT, AVIT.bul(67, -8.4), AVIT.L, -3, 6, UST, 5); });

  // ---- ışık ----
  const beyaz = L.g(LEDM(), '#e6ecf6'), uL = S.bul(74, -21.2); ledCizgi(beyaz, S.dizi(0, uL, 0.12, 1.3).map(p => [p[0], UST - 0.26, p[1]]), 0.95);
  // (çizgi kenarın biraz altındadır: göğün önünde kalan ışık bulutların arkasında kaybolurdu)
  // saçağın ışığı aşağıya, yere düşer
  const yer = L.g(LEDM(), '#55554f'), sicak = L.g(LEDM(), '#6d5a40'), tav = L.g(LEDM(), '#5a4d38'); for (let u = 4; u < uL; u += 4.2) { const p = S.k(u, 1.7), v = p[0] > uB ? DOS + 0.05 : 0.35; leke(yer, p[0], p[1], v, 5.4); if (p[0] > uB + 3) { const q = S.k(u, -3), w = DOS + 0.05; leke(sicak, q[0], q[1], w, 3.8); } }
  for (let u = 4; u < uK; u += 7.4) { const p = S.k(u, -3.4); y.lamba(p[0], SOF - 1.7, p[1], '#ffe2b8', 1.1); ledNokta(sicak, [p[0], GAL + 0.05, p[1]], [0, 1, 0], 3.4, true); ledNokta(tav, [p[0], SOF - 0.03, p[1]], [0, -1, 0], 2.1, true); if (p[0] > uB + 2) { const q = S.k(u, -3.2); y.lamba(q[0], 1.9, q[1], '#ffdcae', 0.8); } } for (const [x, z] of [[62, -4.6], [69, -6.2], [76, -10], [82, -9.6], [77, -15], [70, -21]]) { y.lamba(x, SOF - 1.7, z, '#ffeccd', 1); if (x < 78) y.lamba(x, 1.6, z, '#ffdcae', 0.9); }
}

// ---------- batı üst katı, teras, disk ----------
function ustler(y, K, I, L) {
  const P = PANEL(), alin = K.g(P, R.beyaz), S = PARAPET, son = S.L, uD = S.bul(1, 28), T = u => 12.7 - 3.05 * yum((u - uD) / (son - uD)), yesil = K.g(KULE(), KOYUCAM.renk), us = S.bul(-66, 37);
  // beyaz üst bant ve damlık; altında yeşil cam önünde dört yatay lama
  bant(alin, S, 0, son, [0.25, u => T(u) - 1.05], [0.25, T], 'dis', { v: [0.01, 0.118], ara: 1.5 }); bant(alin, S, 0, son, [-0.5, T], [0.25, T], 1); bant(alin, S, 0, son, [0, u => T(u) - 1.05], [0.25, u => T(u) - 1.05], -1); bant(alin, S, 0, son, [-0.5, u => T(u) - 0.7], [-0.5, T], 'ic'); bant(alin, S, 0, us, [0.05, UST], [0.05, u => T(u) - 1.05]);
  { const n = Math.round((son - us) / 2.4); for (let i = 0; i < n; i++) { const a = ara(us, son, i / n), b = ara(us, son, (i + 1) / n), t = u => Math.max(UST, T(u) - 1.05); if (t(a) - UST < 0.05 && t(b) - UST < 0.05) continue; yesil.dort(P3(S, a, 0, UST - 0.05), P3(S, b, 0, UST - 0.05), P3(S, b, 0, t(b)), P3(S, a, 0, t(a)), S.n((a + b) / 2), KOYUCAM.uv); } }
  for (let v = UST + 0.42; v < 11.6; v += 0.6) { let b = son; while (b > us && T(b) - 1.05 < v + 0.2) b -= 0.5; if (b <= us + 1) continue; bant(alin, S, us, b, [0.2, v], [0.2, v + 0.2], 'dis', { v: [0.02, 0.05] }); bant(alin, S, us, b, [0.02, v + 0.2], [0.2, v + 0.2], 1); bant(alin, S, us, b, [0.02, v], [0.2, v], -1); }
  // batı çatısı: açık renk örtü, doğuya doğru alçalır
  const K0 = [-78.6, 10], K1 = [3.7, 1.5], cati = K.g('duz', '#b4b1a8'), n = 20, A = [], B = []; for (let i = 0; i <= n; i++) { const u = son * i / n, p = S.k(u, -0.5); A.push([p[0], T(u) - 0.62, p[1]]); B.push([ara(K0[0], K1[0], i / n), 12.1, ara(K0[1], K1[1], i / n)]); } orgu(cati, A, B, [0, 1, 0], (i, u) => [A[i][0] / 12, (u ? B[i][2] : A[i][2]) / 12]);
  // kuzey, batı ve doğu duvarları
  const siva = K.g('duz', R.siva), kuz = egriYol([K1, K0], { duz: true, adim: 9 }), bat = egriYol([K0, [-78.6, 35.4]], { duz: true, adim: 9 }); bant(siva, kuz, 0, kuz.L, [0, -0.6], [0, 11.3]); bant(alin, kuz, 0, kuz.L, [0.08, 11.3], [0.08, 12.5], 'dis', { v: [0.01, 0.118], ara: 3 }); bant(alin, kuz, 0, kuz.L, [-0.4, 12.5], [0.08, 12.5], 1); bant(siva, bat, 0, bat.L, [0, 0], [0, 7.4]); bant(alin, bat, 0, bat.L, [0.08, 7.4], [0.08, 12.7], 'dis', { ara: 3 }); bant(alin, bat, 0, bat.L, [-0.4, 12.7], [0.08, 12.7], 1); { const w = egriYol([bat.k(bat.L, 0.08), S.k(0, 0.25)], { duz: true, adim: 9 }); bant(alin, w, 0, w.L, [0, SOF - 0.02], [0, 12.7], 'dis', { ara: 3 }); bant(alin, w, 0, w.L, [-0.6, 12.7], [0, 12.7], 1); bant(alin, w, 0, w.L, [-0.9, SOF - 0.02], [0, SOF - 0.02], -1); alin.dort(P3(S, 0, 0.25, SOF - 0.02), P3(S, 0, -0.6, SOF - 0.02), P3(S, 0, -0.6, 12.7), P3(S, 0, 0.25, 12.7), S.n(0.5).map((_, i) => { const a = S.k(0), b = S.k(0.5); return [a[0] - b[0], 0, a[1] - b[1]][i] * 2; })); kut(K.g(P, R.bej), [-78.35, GAL - 0.1, 35.5], [1, 0], 0.7, SOF - GAL + 0.1, 0.7); }
  { const p = A.at(-1), q = B.at(-1); siva.dort([p[0], UST - 0.1, p[2]], [q[0], UST - 0.1, q[2]], q, p, [0.8, 0, -0.6]); }
  { const Vt = K.g(VITRIN(), '#ffffff'); for (let i = 0; i < 5; i++) { const a = 5 + i * 4, x = bat.k(a, 0.06), z = bat.k(a + 2.6, 0.06); Vt.dort([x[0], 4.2, x[1]], [z[0], 4.2, z[1]], [z[0], 6.4, z[1]], [x[0], 6.4, x[1]], [-1, 0, 0], vUv(V.ofis)); } for (let i = 0; i < 11; i++) { const a = 6 + i * 7, x = kuz.k(a, 0.06), z = kuz.k(a + 2.4, 0.06); Vt.dort([x[0], 8.2, x[1]], [z[0], 8.2, z[1]], [z[0], 9.6, z[1]], [x[0], 9.6, x[1]], [0, 0, -1], vUv(V.ofis)); } }
  // kuzeyde alçak servis bölümü ve klima üniteleri
  { const a = kuz.k(14, 2), b = kuz.k(66, 2), m = [(a[0] + b[0]) / 2, -0.6, (a[1] + b[1]) / 2], t = [b[0] - a[0], b[1] - a[1]]; kut(siva, m, t, 52, 4.9, 3.6); kut(alin, [m[0], 4.3, m[2]], t, 52.3, 0.35, 3.9); y.engel(m[0], m[2], 52, 3.6, 4.7, -Math.atan2(t[1], t[0])); for (let i = 0; i < 13; i++) { const k = kuz.k(18 + i * 3.6, 2 + (i % 2) * 0.5); klima(I, [k[0], 4.65, k[1]], t, i % 3 ? 1 : 1.5); } }
  // çatı ayrıntısı: ışıklıklar ve havalandırma
  { const c = K.g(VITRIN(), '#c8d6d4'); for (let i = 0; i < 6; i++) { const x = -66 + i * 11.6, z = 22 - i * 1.7; kut(alin, [x, 12, z], [1, -0.13], 4.6, 0.55, 2.2); const q = (a, b, v) => [x + a, v, z + b - a * 0.13]; c.dort(q(-2.1, 1, 12.58), q(2.1, 1, 12.58), q(2.1, -1, 12.58), q(-2.1, -1, 12.58), [0, 1, 0], vUv(V.yesil)); } for (let i = 0; i < 8; i++) klima(I, [-70 + i * 9.3, 11.95, 14.6 - i * 0.9], [1, -0.1], 1.4); }

  // teras: ahşap döşeme, güney kenarında koyu yeşil cam bant
  const Bn = BANT, yT = u => 11.1 + 1.6 * yum((u - Bn.bul(50, -1.7)) / (Bn.L - Bn.bul(50, -1.7))); levha(K.g('ahsap', '#8a7460', 'aynen'), [[5.2, 1], [18.4, 19.6], [49.6, -2.4], [57.6, -9.6], [47.6, -27], [40.6, -28.2], [34.5, -24.4], [20.4, -12.7]], TER, 1, [], 2);
  { const n2 = 22; for (let i = 0; i < n2; i++) { const a = Bn.L * i / n2, b = Bn.L * (i + 1) / n2, c = KOYUCAM.uv; yesil.dort(P3(Bn, a, 0.1, UST - 0.05), P3(Bn, b, 0.1, UST - 0.05), P3(Bn, b, 0, yT(b) - (b > Bn.L - 11 ? 0.9 : 0)), P3(Bn, a, 0, yT(a) - (a > Bn.L - 11 ? 0.9 : 0)), Bn.n((a + b) / 2), c); } bant(K.g('metal', '#1c3b38'), Bn, 0, Bn.L - 9, [-0.12, 11.1], [0.06, 11.1], 1, { ara: 4 }); bant(K.g('duz', '#5c6664'), Bn, 0, Bn.L, [-0.12, UST], [-0.12, u => yT(u) - 0.05], 'ic', { ara: 4 }); }
  // banttan diske yükselen beyaz kuşak
  { const a = Bn.L - 11; bant(alin, Bn, a, Bn.L, [0.35, u => yT(u) - 1.1 * yum((u - a) / 4)], [0.35, u => yT(u) + 0.02], 'dis', { v: [0.01, 0.118], ara: 1.2 }); bant(alin, Bn, a, Bn.L, [-0.5, u => yT(u) + 0.02], [0.35, u => yT(u) + 0.02], 1, { ara: 1.2 }); }
  // disk: beyaz alın, altında bej tavan, içinde camlı teras bölümü
  const Dk = DISK, dn = Dk.dizi(0, Dk.L, 0, 1.5); bant(alin, Dk, 0, Dk.L, [0.1, 11.55], [0.1, 12.72], 'dis', { v: [0.01, 0.118], ara: 1.5 }); { const g = egriYol([[47.2, -27], [58.1, -9.1]], { duz: true, adim: 1.5 }); bant(alin, g, 0, g.L, [0.1, 11.55], [0.1, 12.72], 'dis', { v: [0.01, 0.118] }); } levha(K.g('duz', '#b7b2a6'), dn, 12.7, 1, [], 9); levha(K.g('duz', '#9a9282'), dn, 11.56, -1);
  { const c = egriYol(Dk.dizi(0, Dk.L, -1.5, 2.4), { duz: true }), Vt = K.g(VITRIN(), '#ffffff'), CR = I.g('metal', '#3a3f41'), m = Math.round(c.L / 2.2); for (let i = 0; i < m; i++) { const a = c.L * i / m, b = c.L * (i + 1) / m; Vt.dort(P3(c, a, 0, TER), P3(c, b, 0, TER), P3(c, b, 0, 11.56), P3(c, a, 0, 11.56), c.n((a + b) / 2), vUv(i % 3 ? V.lokanta : V.yesil, [0.1, 0.9, 0, 1])); const p = c.k(a, 0.04); kut(CR, [p[0], TER, p[1]], [1, 0], 0.09, 2.24, 0.09); } for (let i = 0; i < 5; i++) { const p = Dk.k(Dk.L * (i + 0.5) / 5, -0.7); sil(K.g(P, R.beyaz), p[0], TER, p[1], 0.2, 0.2, 2.25, 8); } }
  // teras düzeni: beyaz büfe ve gölgelikler, klimalar, masalar
  { const g = K.g(P, '#c9c4b8'), t = [0.815, -0.58], bz = K.g('duz', '#b9a27c'); for (const [x, z, a, b, c] of [[13.5, 2.2, 5.5, 2.7, 3], [28.5, 1.8, 6, 2.6, 3.2]]) { kut(g, [x, TER, z], t, a, b, c); kut(K.g('duz', '#4b4038'), [x, TER + b, z], t, a + 0.5, 0.15, c + 0.5); } for (const [x, z] of [[21, 11.5], [30.5, 5.6], [40, -1.6], [44.5, -14]]) { semsiye(I, [x, TER, z], 1.9, '#a8977b', 2.6); masa(I, [x, TER, z], 0.4, 4); } for (const [x, z] of [[17, 6.5], [35, 1.2], [47.5, -8.5], [25, 6.5]]) masa(I, [x, TER, z], x, 4); for (let i = 0; i < 9; i++) klima(I, [9.6 + i * 1.75, TER, -2.6 - i * 1.22], [0.815, -0.58], i % 2 ? 1.4 : 1); void bz; const o = K.g('ahsap', R.ahsap), f = K.g('yaprak', '#516c33'); for (let i = 0; i < 6; i++) { const p = Bn.k(4 + i * 6, -0.8); kut(o, [p[0], TER, p[1]], t, 3.4, 0.5, 0.6); kut(f, [p[0], TER + 0.5, p[1]], t, 3.2, 0.45, 0.45); } }
  // kuzeybatı kenarı
  { const w = egriYol([[21.6, -13.8], [3.7, 1.5]], { duz: true, adim: 8 }); bant(siva, w, 0, w.L, [0, -0.6], [0, UST]); bant(alin, w, 0, w.L, [0.08, UST - 0.3], [0.08, UST + 0.95], 'dis', { v: [0.01, 0.118], ara: 3 }); bant(alin, w, 0, w.L, [-0.3, UST + 0.95], [0.08, UST + 0.95], 1); bant(alin, w, 0, w.L, [-0.3, UST], [-0.3, UST + 0.95], 'ic'); }

  // LED: üst parapet, bandın üstü ve diskin kenarı tek çizgi
  const ce = (l, f) => l.map((p, i) => [p[0], f(i), p[1]]), d1 = S.dizi(0, son, 0.36, 2), d2 = Bn.dizi(0, Bn.L, 0.4, 1.4), d3 = Dk.dizi(0, Dk.L, 0.24, 1.2), led = L.g(LEDM(), '#e6ecf6'); ledCizgi(led, ce(d1, i => T(son * i / (d1.length - 1)) - 0.24), 0.9); ledCizgi(led, ce(d2, i => yT(Bn.L * i / (d2.length - 1)) - 0.22), 0.9); ledCizgi(led, ce(d3, () => 12.46), 0.9);
  for (const [x, z] of [[22, 11], [32, 4], [42, -3], [60, -17], [54, -23]]) y.lamba(x, 11.2, z, '#ffd9a0', 1.3);
  // gövde kutuları
  isiksiz(y, () => { y.engel(-37.5, 19, 82, 19, 12.4, 0.12); y.engel(31, 0.5, 34, 15, UST, 0.63); y.engel(54, -17.5, 17, 17, UST, 0); }); y.engel(56.6, -18.2, 14, 14, 12.7, 0); isiksiz(y, () => y.engel(13, 9, 15, 18, UST, 0.2));
}
/** Dış klima ünitesi */
function klima(I, o, t, b = 1) { kut(I.g('metal', '#b4b6b2'), o, t, 0.95 * b, 0.85 * b, 0.4 * b); const l = Math.hypot(...t), n = [-t[1] / l, t[0] / l], c = [o[0] + n[0] * 0.21 * b, o[1] + 0.42 * b, o[2] + n[1] * 0.21 * b], G = I.g('duz', '#33373a'); for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI, e = (i + 1) / 8 * 2 * PI, p = q => [c[0] + t[0] / l * Math.cos(q) * 0.3 * b, c[1] + Math.sin(q) * 0.3 * b, c[2] + t[1] / l * Math.cos(q) * 0.3 * b]; G.uc(c, p(a), p(e), [n[0], 0, n[1]]); } }
/** Kare şemsiye */
function semsiye(I, o, r, renk, yk = 2.5) { const G = I.g('duz', renk), k = i => { const a = i * PI / 4 + PI / 8; return [o[0] + Math.cos(a) * r * 1.05, o[1] + yk, o[2] + Math.sin(a) * r * 1.05]; }, t = [o[0], o[1] + yk + 0.62, o[2]]; for (let i = 0; i < 8; i++) { const a = k(i), b = k(i + 1), m = [(a[0] + b[0]) / 2 - o[0], 1.6, (a[2] + b[2]) / 2 - o[2]], l = Math.hypot(...m), n = m.map(v => v / l); G.uc(t, a, b, n); G.uc(t, a, b, n.map(v => -v)); G.dort([a[0], a[1] - 0.2, a[2]], [b[0], b[1] - 0.2, b[2]], b, a, [n[0], 0.1, n[2]]); } sil(I.g('metal', '#6d6f6e'), o[0], o[1], o[2], 0.04, 0.04, yk + 0.55, 6); }
/** Masa ve çevresinde sandalyeler */
function masa(I, o, don = 0, n = 4, renk = '#4d3524', otur = '#33302d') { const [x, y, z] = o; kut(I.g('ahsap', renk), [x, y + 0.7, z], [Math.cos(don), Math.sin(don)], 0.85, 0.05, 0.85); kut(I.g('metal', '#2b2d2f'), [x, y, z], [1, 0], 0.09, 0.7, 0.09); const S = I.g('duz', otur); for (let i = 0; i < n; i++) { const a = don + i * 2 * PI / n, c = Math.cos(a), s = Math.sin(a), p = [x + c * 0.78, y, z + s * 0.78]; kut(S, [p[0], y + 0.42, p[2]], [c, s], 0.42, 0.05, 0.42); kut(S, [p[0] + c * 0.2, y + 0.45, p[2] + s * 0.2], [c, s], 0.04, 0.42, 0.42); for (const e of [-0.16, 0.16]) kut(S, [p[0] - s * e, y, p[2] + c * e], [c, s], 0.3, 0.42, 0.035); } }

// ---------- kule ----------
function kule(y, K, I, L) {
  const P = PANEL(), tas = K.g(P, '#aca9a1'), cam = K.g(KULE(), '#ffffff'), camK = K.g(KULE(), '#8fa3a2'), beyaz = K.g(P, R.beyaz), cizgi = K.g('duz', '#4a4a48'), EP = 1.5, UC = 44.1;
  const kn = [KP(0, -6), KP(0, 6), KP(5.2, 8.2), KP(5.2, -8.2)], duv = (p, q, y0, y1, G = tas) => { const yl = egriYol([p, q], { duz: true, adim: 50 }); bant(G, yl, 0, yl.L, [0, y0], [0, y1]); return yl; };
  // taş çekirdek: her katta iki koyu yatay derz
  const yl = [duv(kn[1], kn[2], -2, UC), duv(kn[3], kn[0], -2, UC)]; { const b = egriYol([kn[0], kn[1]], { duz: true, adim: 50 }); bant(tas, b, 0, 4.4, [0, -2], [0, UC]); bant(tas, b, 7.6, 12, [0, -2], [0, UC]); bant(tas, b, 4.4, 7.6, [0, UC - 2.2], [0, UC]); yl.push(b);
    const c = K.g(VITRIN(), '#ffffff'), sv = K.g('duz', '#5e5f5d'); for (let k = 0; k < 12; k++) { const y0 = 0.4 + k * 3.5; c.dort(P3(b, 4.4, -0.45, y0 + 0.9), P3(b, 7.6, -0.45, y0 + 0.9), P3(b, 7.6, -0.45, y0 + 3.1), P3(b, 4.4, -0.45, y0 + 3.1), b.n(6), vUv(k % 3 ? V.ofis : V.koyu)); bant(sv, b, 4.4, 7.6, [-0.45, y0 - 0.4], [-0.45, y0 + 0.9]); } for (const [u, s] of [[4.4, 1], [7.6, -1]]) { const p = P3(b, u, 0, -2), q = P3(b, u, -0.45, -2), t = b.k(u + s) , t0 = b.k(u); sv.dort(p, q, [q[0], UC - 2.2, q[2]], [p[0], UC - 2.2, p[2]], [t[0] - t0[0], 0, t[1] - t0[1]]); } }
  for (const q of yl) for (let v = 2.2; v < UC - 1; v += 3.5) for (const e of [0, 0.42]) { const par = q === yl[2] ? [[0, 4.4], [7.6, 12]] : [[0, q.L]]; for (const [a, b] of par) bant(cizgi, q, a, b, [0.03, v + e], [0.03, v + e + 0.13]); }
  levha(tas, kn, UC, 1); { const c = KP(2.7, 0), G = K.g('duz', '#8f918e'); kut(G, [c[0], UC, c[1]], KS, 3.6, 2.1, 8); for (const q of [...yl, egriYol([kn[2], kn[3]], { duz: true })]) { bant(tas, q, 0, q.L, [0, UC], [0, UC + 0.7]); bant(tas, q, 0, q.L, [-0.3, UC], [-0.3, UC + 0.7], 'ic'); bant(tas, q, 0, q.L, [-0.3, UC + 0.7], [0, UC + 0.7], 1); } for (const [u, v] of [[1.4, 4.6], [1.6, -4.8]]) { const p = KP(u, v); sil(I.g('metal', '#9ba0a2'), p[0], UC, p[1], 0.05, 0.03, 4.2, 5); } }
  y.lamba(...(p => [p[0], UC + 2.6, p[1]])(KP(2.7, 0)), '#ff2a1a', 3.2);
  // çekirdek ile kuzey yelken arasındaki koyu yeşil delikli bant
  { const q = egriYol([KP(5.9, -8.5), KP(4.9, -8.25)], { duz: true, adim: 9 }), G = K.g(VITRIN(), '#ffffff'); for (let v = 8.5; v < UC - 2; v += 3.5) G.dort(P3(q, 0, 0.16, v), P3(q, q.L, 0.16, v), P3(q, q.L, 0.16, v + 3.5), P3(q, 0, 0.16, v + 3.5), q.n(0.5), vUv(V.orgu)); }

  // iki yelken
  const nok = L.g(LEDM(), '#dfe8f6'), led = L.g(LEDM(), '#e6ecf6'), fin = K.g('duz', '#c4c5bf'), finI = I.g('duz', '#c4c5bf');
  for (const s of [1, -1]) {
    const pr = YELKEN.map(([u, v]) => KP(u, v * s)), yol = egriYol(s > 0 ? pr : [...pr].reverse(), { adim: 1.25 }), uSec = q => { const p = yol.k(q), dx = p[0] - 18.3, dz = p[1] + 22.4; return dx * KS[0] + dz * KS[1]; }, n = Math.round(yol.L / 1.28), Y0 = q => s < 0 && uSec(q) < 15.6 ? -2 : TER - 0.1, T = q => yelkenUst(uSec(q));
    for (let i = 0; i < n; i++) {
      const a = yol.L * i / n, b = yol.L * (i + 1) / n, N = yol.n((a + b) / 2), y0 = Y0((a + b) / 2), Ta = T(a), Tb = T(b), uv = (q, v) => [q / KULE_X, v / KULE_Y]; cam.dort(P3(yol, a, 0, y0), P3(yol, b, 0, y0), P3(yol, b, 0, Tb), P3(yol, a, 0, Ta), N, [uv(a, y0), uv(b, y0), uv(b, Tb), uv(a, Ta)]);
      // iç yüz: ancak iki yelkenin arasından ve yukarıdan görünür
      if (uSec((a + b) / 2) > 15.5) camK.dort(P3(yol, a, -EP, TER), P3(yol, b, -EP, TER), P3(yol, b, -EP, Tb), P3(yol, a, -EP, Ta), N.map(v => -v), [uv(a, TER), uv(b, TER), uv(b, Tb), uv(a, Ta)]);
      if (i) { const G = i % 2 ? finI : fin, w = 0.075, p = yol.k(a), q = yol.k(a + 0.1), t = [(q[0] - p[0]) * 10, (q[1] - p[1]) * 10], c = (e, d, v) => { const k = yol.k(a, d); return [k[0] + t[0] * e, v, k[1] + t[1] * e]; }, Na = yol.n(a); G.dort(c(-w, 0.16, y0), c(w, 0.16, y0), c(w, 0.16, Ta), c(-w, 0.16, Ta), Na); for (const e of [-1, 1]) finI.dort(c(w * e, 0, y0), c(w * e, 0.16, y0), c(w * e, 0.16, Ta), c(w * e, 0, Ta), [t[0] * e, 0, t[1] * e]); }
      // birkaç açık pencere
      if (i % 3 === 1) for (const v of [14.6 + (i * 7 % 5) * 3.5, 25.1 + (i * 5 % 3) * 3.5]) if (v + 1.2 < Math.min(Ta, Tb)) { const o = (q, d, h1) => P3(yol, q, d, h1); I.g('metal', '#3b4646').dort(o(a + 0.12, 0.32, v), o(b - 0.12, 0.32, v), o(b - 0.12, 0.04, v + 1), o(a + 0.12, 0.04, v + 1), N); }
    }
    // beyaz çerçeve: kemer eğrisi ve uçtaki düşey kenar
    const uc = s > 0 ? yol.L : 0, C = []; for (let i = 0; i <= 34; i++) { const t = i / 34 * PI / 2, u = 5.2 + 20.4 * Math.sin(t); let lo = 0, hi = yol.L; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; (uSec(m) < u) === (s > 0) ? lo = m : hi = m; } C.push([(lo + hi) / 2, YB + YR * Math.cos(t), t]); } C.push([uc, TER - 0.1, PI / 2]);
    const cz = (d, e) => C.map(([q, v, t], i) => { const k = q + (s > 0 ? -1 : 1) * Math.sin(t) * e * 0.9; return P3(yol, kis(k, 0, yol.L), d, i === C.length - 1 ? v : v - Math.cos(t) * e * 0.9); }), dis = i => { const k = yol.n(C[i][0]); return [k[0], 0.01, k[2]]; }, ustY = i => { const t = C[i][2]; return [KS[0] * Math.sin(t), Math.cos(t) + 0.01, KS[1] * Math.sin(t)]; }, UV = (i, u) => [i * 0.25, u * 0.12];
    orgu(beyaz, cz(0.2, 0), cz(0.2, 1), dis, UV); orgu(beyaz, cz(0.2, 0), cz(-EP, 0), ustY, UV); orgu(beyaz, cz(0.2, 1), cz(0, 1), i => ustY(i).map(v => -v), UV); orgu(beyaz, cz(-EP, 0), cz(-EP, 0.8), i => dis(i).map(v => -v), UV);
    // LED: kemerin kenarı ve yüzeydeki noktalar
    ledCizgi(led, cz(0.28, 0.42).filter((_, i, l) => i % 2 === 0 || i === l.length - 1), 0.95); const sut = 11; for (let i = 0; i < sut; i++) { const q = yol.L * (s > 0 ? 0.03 + 0.9 * i / (sut - 1) : 0.97 - 0.9 * i / (sut - 1)), N = yol.n(q), t = T(q) - 1.7; for (let v = 11; v < t; v += 1.65) ledNokta(nok, P3(yol, q, 0.3, v), N, 0.5); }
  }
  // iki yelkenin arasındaki cam gövde
  { const c = [KP(5, 6.9), KP(17, 6.9), KP(17, -6.9), KP(5, -6.9)], y1 = 40.4, q = egriYol([c[1], c[2]], { duz: true, adim: 1.25 }); for (let i = 0; i < 11; i++) { const a = q.L * i / 11, b = q.L * (i + 1) / 11, uv = (k, v) => [k / KULE_X + 0.3, v / KULE_Y]; camK.dort(P3(q, a, 0, TER), P3(q, b, 0, TER), P3(q, b, 0, y1), P3(q, a, 0, y1), q.n(1), [uv(a, TER), uv(b, TER), uv(b, y1), uv(a, y1)]); } bant(beyaz, q, 0, q.L, [0.1, y1], [0.1, y1 + 0.9]); levha(beyaz, c, y1 + 0.88, 1); const p = KP(11, 0); kut(K.g('duz', '#a3a49f'), [p[0], y1 + 0.88, p[1]], KS, 5, 1.6, 4); for (const s of [1, -1]) { const w = egriYol(s > 0 ? [c[0], c[1]] : [c[2], c[3]], { duz: true, adim: 9 }); bant(camK, w, 0, w.L, [0, 36], [0, y1 + 0.88], 'dis', { M: 12 }); } }
  // zemindeki kuzey girişi
  { const q = egriYol([KP(13.4, -8.85), KP(8.2, -8.85)], { duz: true, adim: 9 }), y0 = h(...KP(11, -9.6)) + DOS, Vt = K.g(VITRIN(), '#ffffff'); for (let i = 0; i < 3; i++) Vt.dort(P3(q, 0.3 + i * 1.6, 0.12, y0), P3(q, 1.8 + i * 1.6, 0.12, y0), P3(q, 1.8 + i * 1.6, 0.12, y0 + 2.6), P3(q, 0.3 + i * 1.6, 0.12, y0 + 2.6), q.n(1), vUv(i === 1 ? V.kapi : V.ofis)); bant(beyaz, q, 0, q.L, [1.6, y0 + 2.75], [1.6, y0 + 3.05]); bant(beyaz, q, 0, q.L, [0, y0 + 3.05], [1.6, y0 + 3.05], 1); bant(beyaz, q, 0, q.L, [0, y0 + 2.75], [1.6, y0 + 2.75], -1); const p = q.k(2.6, 1.2); y.lamba(p[0], y0 + 2.5, p[1], '#ffe2b8', 1.2); }
  for (const [u, g, d, t] of [[3, 7, 15.4, UC], [11.5, 11, 17.4, 44], [20.5, 8, 11, 34], [24.4, 2.6, 5, 24]]) { const p = KP(u, 0); y.engel(p[0], p[1], g, d, t, -20 * PI / 180); }
}

// ---------- kuzey yüzü ----------
function arka(y, K, I) {
  const P = PANEL(), siva = K.g('duz', R.siva), alin = K.g(P, R.beyaz), koyu = K.g('metal', '#23262d'), yesil = K.g(KULE(), KOYUCAM.renk);
  const N = egriYol([[64, -29.9], [43.4, -28.9], [40.4, -28.6]], { duz: true, adim: 3 }), son = N.L; bant(siva, N, 1.3, son, [-0.35, 4.6], [-0.35, SOF]); bant(koyu, N, 0, son, [-0.4, SOF], [0, SOF], -1); bant(alin, N, 0, 1.3, [0, 3.6], [0, SOF]);
  { const n = Math.round(son / 2.2); for (let i = 0; i < n; i++) { const a = son * i / n, b = son * (i + 1) / n; yesil.dort(P3(N, a, -0.06, 3.62), P3(N, b, -0.06, 3.62), P3(N, b, -0.06, 4.6), P3(N, a, -0.06, 4.6), N.n((a + b) / 2), KOYUCAM.uv); } bant(siva, N, 0, son, [-0.4, 4.6], [-0.06, 4.6], 1); }
  bant(alin, N, 0, son, [0, 2.75], [0, 3.62], 'dis', { v: [0.135, 0.24], ara: 1.5 }); bant(alin, N, 0, son, [-3, 2.75], [0, 2.75], -1);
  const A = u => h(...N.k(u, -2.8)) - 0.4; bant(siva, N, 1, son, [-2.8, A], [-2.8, 2.75]); { const p = N.k(1, -2.8), q = N.k(1, 0); void q; const e = AVIT.k(AVIT.L); siva.dort([p[0], h(...p) - 0.4, p[1]], [e[0], h(...e) - 0.4, e[1]], [e[0], 2.95, e[1]], [p[0], 2.95, p[1]], [0.7, 0, 0.7]); }
  { const p = N.k(son, -2.8), q = [36.2, -26.2]; siva.dort([p[0], h(...p) - 0.4, p[1]], [q[0], h(...q) - 0.4, q[1]], [q[0], 2.95, q[1]], [p[0], 2.95, p[1]], [0.3, 0, -1]); }
  { const p = N.k(son, -0.35), q = N.k(son, 0); siva.dort([p[0], 3.6, p[1]], [q[0], 3.6, q[1]], [q[0], SOF, q[1]], [p[0], SOF, p[1]], [1, 0, 0]); }
  // kule yanındaki yüksek gri duvar
  const D = egriYol([[40.4, -28.6], [39.6, -28.5], [34.3, -24.9]], { duz: true, adim: 9 }); bant(siva, D, 0, D.L, [0, -2.2], [0, 10.9]); bant(siva, D, 0, D.L, [-0.4, 10.9], [0, 10.9], 1); bant(siva, D, 0, D.L, [-0.4, TER], [-0.4, 10.9], 'ic');
  // servis kapıları, havalandırma kanalı, klima konsolu, kedi merdiveni, paletler
  const kap = K.g('metal', '#5d6163'), kan = I.g('metal', '#a7abad'), dk = 'duz'; for (const u of [5.2, 17.6]) { const p = N.k(u, -2.74), y0 = dos(...p); kut(kap, [p[0], y0, p[1]], [1, 0.05], 1.3, 2.2, 0.08); } for (const [u, v, a, b, c] of [[8.4, 1.5, 2.6, 0.7, 1], [10.6, 0.7, 2.4, 0.8, 1.1], [12.4, 1.6, 2.8, 0.7, 0.9]]) { const p = N.k(u, -2.1); kut(kan, [p[0], v, p[1]], [1, 0.05], a, b, c, true); } for (const u of [9.6, 11.2]) { const p = N.k(u, -1.9), y0 = dos(...p); kut(kan, [p[0], y0, p[1]], [1, 0], 1.1, 1.2, 1); }
  { const p = N.k(14.6, -1.6), y0 = dos(...p); for (let i = 0; i < 5; i++) kut(I.g('ahsap', '#94703f'), [p[0], y0 + i * 0.15, p[1]], [1, 0.05], 1.2, 0.11, 1); }
  for (let i = 0; i < 4; i++) { const p = D.k(1.6 + i * 1.3, 0.7); klima(I, [p[0], 4.1, p[1]], [D.k(1)[0] - D.k(5)[0], D.k(1)[1] - D.k(5)[1]], 1.2); } { const p = D.k(3.6, 0.7); kut(I.g('metal', '#777c7e'), [p[0], 3.98, p[1]], [-5.3, 3.6], 5.4, 0.1, 1.3, true); } { const p = D.k(D.L - 0.8, 0.12), G = I.g('metal', '#8b9092'); for (const e of [-0.22, 0.22]) kut(G, [p[0] - 0.8 * e, -1, p[1] + 0.55 * e], [1, 0], 0.05, 11.6, 0.05); for (let v = -0.7; v < 10.6; v += 0.4) kut(G, [p[0], v, p[1]], [-0.8, 0.55], 0.44, 0.04, 0.04); }
  // yol kenarında alçak istinat ve çelik korkuluk
  const E = egriYol([[36, -33.4], [44, -34], [61.4, -34], [69.6, -33.6]], { adim: 3 }), ist = K.g('duz', '#96948e'), ray = K.g('metal', R.celik); bant(ist, E, 0, E.L, [-0.15, u => h(...E.k(u)) - 0.3], [-0.15, u => h(...E.k(u)) + 0.62], 'ic'); bant(ist, E, 0, E.L, [0.15, u => h(...E.k(u)) - 0.3], [0.15, u => h(...E.k(u)) + 0.62]); bant(ist, E, 0, E.L, [-0.15, u => h(...E.k(u)) + 0.62], [0.15, u => h(...E.k(u)) + 0.62], 1);
  for (const v of [1.1, 1.5]) for (const [a, b, s] of [[[-0.03, v], [-0.03, v + 0.05], 'ic'], [[0.03, v], [0.03, v + 0.05], 'dis']]) bant(ray, E, 0, E.L, [a[0], u => h(...E.k(u)) + a[1]], [b[0], u => h(...E.k(u)) + b[1]], s); for (let u = 0.4; u < E.L; u += 2.1) { const p = E.k(u); kut(I.g('metal', R.celik), [p[0], h(...p) + 0.6, p[1]], [1, 0], 0.05, 0.95, 0.05); } yolEngel(y, E, 0, E.L, 0, 0.4, 0.4, 9); for (const [x, z] of [[47, -30.5], [58, -31]]) y.lamba(x, 2.4, z, '#ffd9a0', 1); void dk;
}

// ---------- yürüyen merdiven ----------
function yuruyen(y, K, I, L) {
  const a = [79.5, -10.8], b = [88.8, -5.5], y1 = GAL, y0 = dos(...b) + 0.02, t = [b[0] - a[0], b[1] - a[1]], len = Math.hypot(...t), T = [t[0] / len, t[1] / len], n = [-T[1], T[0]], w = 1.0, G = K.g('metal', '#9da1a2'), S = I.g('metal', '#4b4f51'), C = K.g(KORKULUK(), '#ffffff'), E = K.g('duz', '#1f2123'), ust = 2.6, altK = 1.5;
  const Y = s => s < ust ? y1 : s > len - altK ? y0 : ara(y1, y0, (s - ust) / (len - ust - altK)), p = (s, d, v) => [a[0] + T[0] * s + n[0] * d, v, a[1] + T[1] * s + n[1] * d], KE = [0, ust, len - altK, len];
  for (let i = 1; i < 4; i++) { const s0 = KE[i - 1], s1 = KE[i]; for (const e of [-1, 1]) for (const [d, q] of [[w + 0.12, 1], [w - 0.02, -1]]) G.dort(p(s0, d * e, Math.max(Y(s0) - 0.75, y0 - 0.4)), p(s1, d * e, Math.max(Y(s1) - 0.75, y0 - 0.4)), p(s1, d * e, Y(s1) + 0.18), p(s0, d * e, Y(s0) + 0.18), [n[0] * e * q, 0, n[1] * e * q]); G.dort(p(s0, -w, Math.max(Y(s0) - 0.75, y0 - 0.4)), p(s1, -w, Math.max(Y(s1) - 0.75, y0 - 0.4)), p(s1, w, Math.max(Y(s1) - 0.75, y0 - 0.4)), p(s0, w, Math.max(Y(s0) - 0.75, y0 - 0.4)), [0, -1, 0]);
    for (const e of [-1, 1]) { C.dort(p(s0, (w + 0.05) * e, Y(s0) + 0.18), p(s1, (w + 0.05) * e, Y(s1) + 0.18), p(s1, (w + 0.05) * e, Y(s1) + 0.95), p(s0, (w + 0.05) * e, Y(s0) + 0.95), [n[0] * e, 0, n[1] * e], [[0, 0.02], [1, 0.02], [1, 0.98], [0, 0.98]]); for (const [d0, d1, v0, v1, N] of [[w, w + 0.1, 1.02, 1.02, [0, 1, 0]], [w + 0.1, w + 0.1, 0.94, 1.02, [n[0] * e, 0, n[1] * e]], [w, w, 0.94, 1.02, [-n[0] * e, 0, -n[1] * e]]]) E.dort(p(s0, d0 * e, Y(s0) + v0), p(s1, d0 * e, Y(s1) + v0), p(s1, d1 * e, Y(s1) + v1), p(s0, d1 * e, Y(s0) + v1), N); } }
  const m = 24, B = K.g('metal', '#3f4345'); B.dort(p(0, -w, Y(0) + 0.01), p(ust, -w, Y(ust) + 0.01), p(ust, w, Y(ust) + 0.01), p(0, w, Y(0) + 0.01), [0, 1, 0]); B.dort(p(ust, -w, y1 - 0.05), p(len - altK, -w, y0 - 0.05), p(len - altK, w, y0 - 0.05), p(ust, w, y1 - 0.05), [T[0] * 0.4, 0.9, T[1] * 0.4]); B.dort(p(len - altK, -w, y0 + 0.01), p(len, -w, y0 + 0.01), p(len, w, y0 + 0.01), p(len - altK, w, y0 + 0.01), [0, 1, 0]);
  for (let i = 0; i < m; i++) { const s0 = ara(ust, len - altK, i / m), s1 = ara(ust, len - altK, (i + 1) / m), v = ara(y1, y0, (i + 0.4) / m), d = (y1 - y0) / m; S.dort(p(s0, -0.9, v), p(s1, -0.9, v), p(s1, 0.9, v), p(s0, 0.9, v), [0, 1, 0]); S.dort(p(s1, -0.9, v), p(s1, 0.9, v), p(s1, 0.9, v - d), p(s1, -0.9, v - d), [T[0], 0, T[1]]); }
  for (const e of [-1, 1]) ledCizgi(L.g(LEDM(), '#6f7a86'), KE.map(s => p(s, (w + 0.13) * e, Y(s) + 0.1)), 0.4);
  for (const [s0, s1] of [[1.2, 4], [4, 7], [7, len - 0.2]]) { const c = p((s0 + s1) / 2, 0, 0); y.engel(c[0], c[2], s1 - s0, 2.3, Y(s0) + 1, -Math.atan2(T[1], T[0])); }
}

// ---------- meydan, tenteler, havuz, bahçe, otopark ----------
/** Park etmiş taşıt: gövde biçimi karatay-cevre.js'ten, burun +x'e bakar */
function tasit(y, no, x, k, z, don, renk) {
  const { boya, cam, b, w } = tasitGeo(no), L = b.L, X = d => L / 2 - d; y.ince(() => y.it(x, k, z, don, () => {
    y.ekle('metal', boya.clone(), { uv: 'aynen', renk }); y.ekle('metal', cam.clone(), { uv: 'aynen', renk: '#141a20' }); y.kutu('duz', L - 0.5, 0.14, b.W * 2 - 0.2, { y: 0.17, renk: '#17191b' });
    const T = new Ag(), J = new Ag(); for (const d of [b.on, b.arka]) for (const s of [-1, 1]) { const cx = X(d), zz = s * (b.W + 0.02), n = 14; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, e = (i + 1) / n * 2 * PI, p = (q, r, v) => [cx + Math.cos(q) * r, b.r + Math.sin(q) * r, v]; T.uc([cx, b.r, zz], p(a, b.r, zz), p(e, b.r, zz), [0, 0, s]); T.dort(p(a, b.r, zz), p(e, b.r, zz), p(e, b.r, zz - s * b.te), p(a, b.r, zz - s * b.te), [Math.cos(a), Math.sin(a), 0]); if (i % 2) J.uc([cx, b.r, zz + s * 0.012], p(a, b.r * 0.68, zz + s * 0.012), p(e, b.r * 0.68, zz + s * 0.012), [0, 0, s]); } }
    y.ekle('duz', T.geo(), { uv: 'aynen', renk: '#15171a' }); y.ekle('metal', J.geo(), { uv: 'aynen', renk: '#a2a7a9' });
    const yf = [0.6, 0.62, 0.72][no], yr = [0.76, 0.78, 0.9][no]; for (const s of [-1, 1]) { y.kutu('duz', 0.2, 0.13, 0.3, { x: X(0.13), y: yf, z: s * (w(0.05) - 0.12), renk: '#cfd4d4' }); y.kutu('duz', 0.12, no === 2 ? 0.34 : 0.15, 0.26, { x: X(L - 0.075), y: yr, z: s * (w(L - 0.04) - 0.1), renk: '#7e1717' }); y.kutu('duz', 0.12, 0.12, 0.17, { x: X(b.ayna[0]), y: b.ayna[1], z: s * (b.W + 0.06), renk }); }
    y.kutu('duz', 0.03, 0.11, 0.52, { x: X(0) + 0.005, y: 0.4, renk: '#d3d6d4' }); y.kutu('duz', 0.03, 0.11, 0.52, { x: X(L) - 0.005, y: 0.62, renk: '#d3d6d4' });
  }));
}
const HAVUZ = { b: [[47.7, 25.4], [54.2, 20.1], [60.2, 15.6], [69.2, 10.4], [75.2, 7.6], [80.7, 6.1], [88.7, 5.1]], a: [[50.2, 25.8], [56.2, 22.8], [60.2, 20.1], [66.2, 16.6], [73.2, 13.6], [80.7, 12.1], [85.7, 12.3], [89.2, 6.6]] };
/** Çalı kümesi: yüzeyi girintili yuvarlak */
function kume(w, r) { const g = new THREE.IcosahedronGeometry(w, 1), p = g.attributes.position, m = new Map(), v = new THREE.Vector3(), nn = g.attributes.normal, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const a = `${v.x.toFixed(2)},${v.y.toFixed(2)},${v.z.toFixed(2)}`; if (!m.has(a)) m.set(a, 0.8 + r() * 0.36); v.multiplyScalar(m.get(a)); p.setXYZ(i, v.x, v.y * 0.66, v.z); v.normalize(); nn.setXYZ(i, v.x * 0.8, 0.35 + v.y * 0.7, v.z * 0.8); uv.setXY(i, uv.getX(i) * 4, uv.getY(i) * 2); } return g; }
function meydan(y, K, I, L) {
  const P = PANEL(), r = rastgele(23), tas = K.g(P, '#8e8b84'), kenar = K.g('duz', R.bordur);
  const GUN = [[39.6, 42.6], [47.2, 39.8], [55.2, 35.8], [62.2, 32.8], [69, 29], [74, 24.4], [81, 20], [84.8, 16.4], [88.4, 10.8], [92.4, 5.8], [98, -3.6]], KUZ = [[97.6, -7.8], [77.4, -27.2], [70.4, -33.4], [61, -34.6], [44, -34.6], [34, -33.6]];
  const M = [[-26, 27], [-26, 39.2], [-12, 37.8], [4, 35.6], [14, 34.8], [20, 38.4], [25, 45.6], [31, 45], ...GUN, ...KUZ, [14, -33], [12, -22], [22, -8], [10, 14]]; serme(tas, M, DOS, { don: 0.45, M: 6 });
  bordur(kenar, [[-26, 39.2], [-12, 37.8], [4, 35.6], [14, 34.8], [20, 38.4], [25, 45.6], [31, 45], ...GUN, ...KUZ, [14, -33]], { en: 0.24, ust: DOS + 0.015, alt: 0.42 });
  serme(tas, [[-83.4, 32], [-78, 32], [-60, 33], [-26, 28], [-26, 39.2], [-60, 42], [-83.4, 43.6]], 0.3, { don: 0.1 }); bordur(kenar, [[-83.4, 43.6], [-60, 42], [-26, 39.2]], { en: 0.2, ust: 0.315, alt: 0.3 });
  // gezinti yolunda koyu ve kahverengi taş şeritler
  { const s = K.g(P, '#6f655a'); for (let i = 0; i < 9; i++) { const u = uX(26 + i * 4.6), a = SAC.k(u, 6.4), b = SAC.k(u, 11.2), c = SAC.k(u + 0.7, 11.2), d = SAC.k(u + 0.7, 6.4); serme(s, [a, b, c, d], DOS + 0.012, { don: 0.6 }); } }

  // otopark
  const AS = asfalt(), park = K.g(AS, '#6e6d6a'), O = [[-83.4, 43.6], [-60, 42], [-26, 39.2], [-12, 37.8], [4, 35.6], [14, 34.8], [20, 38.4], [25, 45.6], [28.8, 45.9], [6.6, 51.3], [-13.3, 55.3], [-27.2, 58.2], [-83.4, 64.9]]; serme(park, O, 0.2, { M: 8, boy: 10 }); bordur(kenar, [[-83.4, 64.9], [-27.2, 58.2], [-13.3, 55.3], [6.6, 51.3], [28.8, 45.9]], { en: 0.22, ust: 0.34, alt: 0.4 });
  const cz = K.g('duz', '#d8d6cd'), RENK = ['#c9cbcb', '#c2c4c4', '#d2d3d1', '#23262a', '#2f3338', '#7f868a', '#969c9f', '#7a1d20', '#2b3a57', '#5b6266', '#b9b6ad'];
  const sira = (x0, x1, zf, eg, boy, yon, dolu) => { const n = Math.round((x1 - x0) / 2.6); for (let i = 0; i <= n; i++) { const x = ara(x0, x1, i / n), z = zf + (x - x0) * eg, q = (a, b) => [x + a, h(x + a, z + b) + 0.222, z + b]; cz.dort(q(-0.06, 0), q(0.06, 0), q(0.06, boy), q(-0.06, boy), [0, 1, 0]); if (i < n && r() < dolu) { const cx = x + (x1 - x0) / n / 2 + (r() - 0.5) * 0.3, c = z + boy / 2 + (r() - 0.5) * 0.4; tasit(y, r() * 3 | 0, cx, h(cx, c) + 0.2, c, yon * PI / 2 + (r() - 0.5) * 0.05, RENK[r() * RENK.length | 0]); y.engel(cx, c, 1.9, 4.4, h(cx, c) + 1.5); } } };
  sira(-72, -30, 46.6, -0.075, 4.7, 1, 0.72); sira(-76, -31, 58.6, -0.1, 4.7, -1, 0.66); sira(-8, 13, 46.2, -0.2, 4.7, 1, 0.55);
  { const a = K.g(AS, '#b98c1f'), b = K.g(AS, '#33322f'); for (let i = 0; i < 8; i++) { const G = i % 2 ? a : b, x = -19, z = 41.2 + i * 0.62, q = (e, f, v) => [x + e, h(x, z) + v, z + f]; G.dort(q(-0.22, 0, 0.2), q(0, 0, 0.28), q(0, 0.62, 0.28), q(-0.22, 0.62, 0.2), [-0.3, 1, 0]); G.dort(q(0, 0, 0.28), q(0.22, 0, 0.2), q(0.22, 0.62, 0.2), q(0, 0.62, 0.28), [0.3, 1, 0]); } }
  // batı tarhları ve otopark kenarındaki mazı sırası
  const topr = K.g(AS, '#6b5b3a'), ort = K.g('yaprak', '#6f8433'), dv = K.g(P, '#9a968c'); const tarh = (n, ek = 0.62) => { bordur(dv, n, { kapali: true, en: 0.28, ust: ek, alt: ek + 0.2 }); serme(topr, n, ek - 0.12, { M: 5 }); };
  tarh([[-76, 41.9], [-50, 40.6], [-50, 42.8], [-76, 44.2]]); tarh([[-24.6, 37.6], [-13, 36.2], [-13, 37.5], [-24.6, 39]], 0.72); y.ince(() => { for (let i = 0; i < 9; i++) { const x = -74.5 + i * 2.9, z = 43 - i * 0.15; y.agac(x, z, 1.5 + (i % 3) * 0.3, i % 2 ? 'cali' : 'mazi', { y: h(x, z) + 0.45 }); } for (let i = 0; i < 4; i++) y.agac(-23 + i * 2.9, 37.8 - i * 0.35, 1.25, 'cali', { y: h(-23, 37.8) + 0.5 }); for (let i = 0; i < 15; i++) { const x = -80 + i * 3.6, z = 65.3 - (x + 83) * 0.119; if (x > -29) break; y.agac(x, z, 2.7 + (i % 2) * 0.25, 'mazi', { y: h(x, z) }); } for (const [x, z] of [[-10, 56.4], [2, 53.8], [13, 51.3], [24, 48.4]]) y.agac(x, z, 4.6, 'cinar', { y: h(x, z) }); });

  // tenteler ve önlerindeki ahşap çiçeklikler; altlarında masalar
  const TENTE = [[27, 33.4, '#8f2f28', 1, '#d2cdc0', '#8a2b26'], [34.4, 40.6, '#b7a684', 0, '#cfcabd', '#2f7f80'], [41.6, 47.8, '#8c2420', 0, '#6b4a2e', '#2f2c2a'], [48.8, 55, '#26282b', 0, '#5a3d28', '#8f887a'], [56, 62, '#b7a684', 0, '#4d3524', '#7a2a26']], dir = K.g('metal', '#2a2d2f'), ah = K.g('ahsap', '#8a5f38');
  for (const [x0, x1, renk, dama, ms, sn] of TENTE) {
    const u0 = uX(x0), u1 = uX(x1), d0 = -1.3, d1 = 4.9, yk = [2.68, 2.2], G = K.g('duz', renk), G2 = dama ? K.g('duz', '#d2ccc0') : G, n = Math.round((u1 - u0) / 1.1), m = 5; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = ara(u0, u1, i / n), b = ara(u0, u1, (i + 1) / n), e = ara(d0, d1, j / m), f = ara(d0, d1, (j + 1) / m), Y = d => ara(yk[0], yk[1], (d - d0) / (d1 - d0)), q = [P3(SAC, a, e, Y(e)), P3(SAC, b, e, Y(e)), P3(SAC, b, f, Y(f)), P3(SAC, a, f, Y(f))], C = (i + j) % 2 ? G2 : G; C.dort(...q, [0, 1, 0]); C.dort(...q.map(p => [p[0], p[1] - 0.03, p[2]]), [0, -1, 0]); }
    bant(G, SAC, u0, u1, [d1, yk[1] - 0.32], [d1, yk[1]]); for (const u of [u0 + 0.1, (u0 + u1) / 2, u1 - 0.1]) { const p = SAC.k(u, d1 - 0.12), a = dos(...p); kut(dir, [p[0], a, p[1]], [1, 0], 0.11, yk[1] - a - 0.05, 0.11); } bant(dir, SAC, u0, u1, [d1 - 0.06, yk[1] - 0.12], [d1 - 0.06, yk[1]], 'ic');
    // çiçeklikler: ortada geçit
    for (const [a, b] of [[u0, (u0 + u1) / 2 - 0.9], [(u0 + u1) / 2 + 0.9, u1]]) { const k = Math.max(1, Math.round((b - a) / 1.5)); for (let i = 0; i < k; i++) { const p = SAC.k(ara(a, b, i / k) + 0.05, d1 + 0.35), q = SAC.k(ara(a, b, (i + 1) / k) - 0.05, d1 + 0.35), c = [(p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2], t = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...t); c[1] = dos(c[0], c[2]); kut(ah, c, t, l, 0.62, 0.5); I.g('ahsap', '#5f4024'); for (const v of [0.02, 0.56]) kut(I.g('ahsap', '#5f4024'), [c[0], c[1] + v, c[2]], t, l + 0.03, 0.06, 0.54); for (let e = 0; e < 3; e++) { const f = (e - 1) * l * 0.3, w = 0.34 + r() * 0.16; y.ince(() => y.ekle('yaprak', kume(w * 0.66, r), { uv: 'aynen', x: c[0] + t[0] / l * f, y: c[1] + 0.68, z: c[2] + t[1] / l * f, don: e + i, renk: r() < 0.72 ? '#66742f' : '#6b3a30', ton: 0.85 + r() * 0.3 })); } } const p = SAC.k(a, d1 + 0.35), q = SAC.k(b, d1 + 0.35); y.engel((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, Math.hypot(q[0] - p[0], q[1] - p[1]), 0.6, dos(...p) + 0.9, -Math.atan2(q[1] - p[1], q[0] - p[0])); }
    for (let u = u0 + 1.3; u < u1 - 0.8; u += 2.3) for (const d of [1, 3.2]) { const p = SAC.k(u, d); masa(I, [p[0], dos(...p), p[1]], u * 0.4, 4, ms, sn); }
    for (const t of [0.3, 0.7]) { const p = SAC.k(ara(u0, u1, t), 2); y.lamba(p[0], 2.25, p[1], '#ffd49a', 1); leke(L.g(LEDM(), '#7a5c36'), p[0], p[1], DOS + 0.05, 3.4); }
  }
  for (const [x, z, c] of [[17.5, 34.6, '#c0b292'], [21.6, 32, '#c0b292'], [6, 37.4, '#c0b292']]) { const a = x > 10 ? dos(x, z) : h(x, z) + 0.2; semsiye(I, [x, a, z], 1.75, c); y.lamba(x + 0.3, a + 1.95, z + 0.2, '#ffd49a', 0.6); leke(L.g(LEDM(), '#7a5c36'), x, z, (x > 10 ? DOS : 0.2) + 0.06, 2.8); if (x > 10) masa(I, [x + 0.7, a, z + 0.4], 0.3, 3); }

  // kademeli havuz
  const bY = egriYol(HAVUZ.b, { adim: 1.6 }), aY = egriYol(HAVUZ.a, { adim: 1.6 }), su = K.g('su', '#44807f'), gr = K.g('duz', '#55595a'), gr2 = K.g('duz', '#626566'), tb = [[0, 0.255], [0.255, 0.6], [0.6, 1]], KT = []; let onceki = null;
  tb.forEach(([t0, t1], i) => {
    const n = Math.round((t1 - t0) * 22), A = [], B = []; for (let k = 0; k <= n; k++) { const t = ara(t0, t1, k / n); B.push(bY.k(bY.L * t)); A.push(aY.k(aY.L * t)); } const w = Math.max(...[A[0], B[0]].map(p => dos(...p))) + (i ? 0.1 : 0.2); KT.push(w); const y3 = (l, v) => l.map(p => [p[0], v, p[1]]);
    orgu(su, y3(B, w), y3(A, w), [0, 1, 0], (k, u) => { const p = u ? A[k] : B[k]; return [p[0] / 6, p[1] / 6]; });
    // koyu granit kenar: iç, üst ve dış yüz
    const kn = (l, s) => { const yl2 = egriYol(l, { duz: true, adim: 1.6 }), us = w + 0.16; bant(gr2, yl2, 0, yl2.L, [0, us], [0.55 * s, us], 1); bant(gr, yl2, 0, yl2.L, [0.55 * s, u => dos(...yl2.k(u, 0.55 * s)) - 0.2], [0.55 * s, us], s > 0 ? 'dis' : 'ic'); bant(gr, yl2, 0, yl2.L, [0, w - 0.02], [0, us], s > 0 ? 'ic' : 'dis'); yolEngel(y, yl2, 0, yl2.L, 0.27 * s, 0.6, us + 0.35, 6); return yl2; }; kn(B, -1); kn(A, 1);
    // kademe arasındaki set ve su perdesi
    const p = B[0], q = A[0], set = (p2, q2, v0, v1, G, off) => { const t = [q2[0] - p2[0], q2[1] - p2[1]], l = Math.hypot(...t), nn = [t[1] / l, -t[0] / l], s = nn[0] > 0 ? 1 : -1, e = z => [z[0] + nn[0] * s * off, z[1] + nn[1] * s * off], a = e(p2), b = e(q2); G.dort([a[0], v0, a[1]], [b[0], v0, b[1]], [b[0], v1, b[1]], [a[0], v1, a[1]], [nn[0] * s, 0, nn[1] * s]); }; if (onceki !== null) { set(p, q, w - 0.05, onceki + 0.01, gr, 0); set(p, q, w, onceki + 0.02, K.g('su', '#8fb9bb'), 0.06); } else { const t = [q[0] - p[0], q[1] - p[1]], c = [(p[0] + q[0]) / 2, dos(...p) - 0.1, (p[1] + q[1]) / 2]; kut(gr2, c, t, Math.hypot(...t) + 1.1, w + 0.16 - c[1], 0.5); }
    if (i === 2) { const s = B.at(-1), t = A.at(-1), d = [t[0] - s[0], t[1] - s[1]], c = [(s[0] + t[0]) / 2 + 0.2, Math.min(dos(...s), dos(...t)) - 0.1, (s[1] + t[1]) / 2]; kut(gr2, c, d, Math.hypot(...d) + 1.1, w + 0.16 - c[1], 0.55); }
    onceki = w;
    // su altı ışığı: turkuaz lekeler; kenarda ince çizgi; suya vuran saçak ışığı
    const lk = L.g(LEDM(), '#226870'), nn = Math.round((t1 - t0) * 13); for (let k = 0; k < nn; k++) { const t = ara(t0, t1, (k + 0.5) / nn), p1 = bY.k(bY.L * t), q1 = aY.k(aY.L * t); ledNokta(lk, [(p1[0] + q1[0]) / 2, w + 0.02, (p1[1] + q1[1]) / 2], [0, 1, 0], Math.min(3.1, Math.hypot(p1[0] - q1[0], p1[1] - q1[1]) * 0.5), true); }
    ledCizgi(L.g(LEDM(), '#46686d'), y3(B, w + 0.05).filter((_, k) => k % 2 === 0 || k === B.length - 1), 0.45);
    // fıskiyeler
    const f = I.g(KORKULUK(), '#f4fafa'), kp0 = I.g('duz', '#dbe6ea'), m = i ? 4 : 2; for (let k = 0; k < m; k++) { const t = ara(t0, t1, (k + 0.6) / m), p1 = bY.k(bY.L * t), q1 = aY.k(aY.L * t), c = [(p1[0] + q1[0]) / 2, (p1[1] + q1[1]) / 2]; sil(kp0, c[0], w, c[1], 0.05, 0.022, 1.25, 6); sil(f, c[0], w + 0.1, c[1], 0.2, 0.05, 1.1, 8); sil(kp0, c[0], w, c[1], 0.3, 0.12, 0.05, 9); for (let e = 0; e < 7; e++) { const q = e * 0.898 + k, X = Math.cos(q), Z = Math.sin(q), yer = t => [0.03 + t * 0.5, 1.22 + t * 0.32 - t * t * 1.5]; for (let g = 0; g < 5; g++) { const [r0, y0] = yer(g / 5), [r1, y1] = yer((g + 1) / 5), n = (R0, Y0, s) => [c[0] + X * R0 - Z * s, w + Y0, c[1] + Z * R0 + X * s]; kp0.dort(n(r0, y0, -0.016), n(r0, y0, 0.016), n(r1, y1, 0.012), n(r1, y1, -0.012), [X, 0.12, Z]); } } }
  });
  // iki koyu köprü
  { const kp = K.g('ahsap', '#3d342d'), ry = K.g('metal', '#24272a'); for (const [t, i] of [[0.265, 0], [0.61, 1]]) { const p = bY.k(bY.L * t), q = aY.k(aY.L * t), d = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...d), T = [d[0] / l, d[1] / l], c = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], us = KT[i] + 0.3, by = l + 1.6; kut(kp, [c[0], us - 0.14, c[1]], d, by, 0.14, 2.3, true); for (const s of [-1, 1]) { const e = [c[0] + T[0] * s * (by / 2 + 0.2), c[1] + T[1] * s * (by / 2 + 0.2)], z = dos(...e), nb = Math.max(1, Math.ceil((us - z) / 0.2) - 1); for (let k = 0; k < nb; k++) { const x = [c[0] + T[0] * s * (by / 2 + 0.17 + k * 0.34), c[1] + T[1] * s * (by / 2 + 0.17 + k * 0.34)]; kut(kp, [x[0], z - 0.2, x[1]], d, 0.34, us - (us - z) * (k + 1) / (nb + 1) - z + 0.2, 2.3); } for (const f of [-1, 1]) { const o = [c[0] - T[1] * f * 1.12, c[1] + T[0] * f * 1.12]; if (s > 0) { kut(ry, [o[0], us + 0.86, o[1]], d, by, 0.05, 0.06, true); kut(K.g(KORKULUK(), '#cfe0de'), [o[0], us + 0.05, o[1]], d, by - 0.1, 0.8, 0.02); y.engel(o[0], o[1], by, 0.12, us + 0.9, -Math.atan2(d[1], d[0])); } } } } }

  // bahçe: sarı-yeşil yer örtücü, bordo tarh, taş yol, top ve servi ağaçlar
  const yes = K.g(AS, '#6f7c34'), sari = K.g(AS, '#857b35'), bor = K.g(AS, '#58342f'), B1 = [[77.6, 3.9], [79.4, -1.2], [84.2, -1.6], [87.4, 2.9], [82, 4.1]], B2 = [[90.8, -3.6], [94.6, -3.4], [92.4, 3], [90.2, 3.6]], B3 = [[73.6, 15.6], [81.2, 14.1], [85.4, 14.2], [83.2, 16.8], [79.8, 18.9], [73.4, 22.6], [70.6, 19.8]], B4 = [[84.8, -13.4], [89.6, -9.4], [95.2, -9.2], [79.4, -24], [74.6, -22.6]];
  const EN = K.g('duz', '#77756f'); for (const n of [B1, B2, B3, B4]) { bordur(EN, n, { kapali: true, en: 0.16, ust: DOS + 0.16, alt: 0.3 }); serme(yes, n, DOS + 0.12, { M: 3, boy: 5 }); }
  for (const [n, o] of [[[[79, 2.6], [80.4, 0.4], [82.6, 0.8], [81.4, 2.9]], bor], [[[75, 17.4], [79.6, 15.8], [80.6, 17], [75.4, 19.8]], bor], [[[82.4, -15], [86.6, -11.4], [87.6, -12.4], [83.2, -16.4]], sari], [[[83, 0], [85.6, 2.4], [84.4, 3], [82.4, 1]], sari], [[[71.8, 19.8], [73.8, 18.4], [74.4, 20.6], [73.4, 21.6]], sari]]) serme(o, n, DOS + 0.15, { M: 3 });
  // tarhların içinde kümeler: örtücü düz durmasın
  y.ince(() => { const top = (n, s, C, b, cal) => { const x0 = Math.min(...n.map(p => p[0])), x1 = Math.max(...n.map(p => p[0])), z0 = Math.min(...n.map(p => p[1])), z1 = Math.max(...n.map(p => p[1])); for (let i = 0, k = 0; i < s && k < 900; k++) { const x = ara(x0, x1, r()), z = ara(z0, z1, r()); if (!icerde(n, x, z)) continue; i++; const w = b * (0.6 + r() * 0.8), g = kume(w, r); y.ekle('yaprak', g, { uv: 'aynen', x, y: h(x, z) + DOS + 0.14 + w * 0.2, z, don: r() * 6, renk: C[r() * C.length | 0], ton: 0.85 + r() * 0.3 }); } /* yapraklı çalı: oyunun ağaç düzeninden, gövdesi toprağın altında kalan küçük ağaç */ for (let i = 0, k = 0; i < cal && k < 400; k++) { const x = ara(x0, x1, r()), z = ara(z0, z1, r()); if (!icerde(n, x, z)) continue; i++; const b2 = 1.6 + r() * 0.35; y.agac(x, z, b2, 'cinar', { y: h(x, z) + DOS + 0.1 - b2 * 0.5, renk: ['#5f7a33', '#6d2f2f', '#4f6a2e', '#5f7a33'][i % 4] }); } }; const C = ['#667534', '#7d7a35', '#566a32', '#6b7f3c', '#5b3a34', '#847c3c']; top(B1, 70, C, 0.22, 11); top(B2, 34, C, 0.2, 7); top(B3, 80, C, 0.23, 13); top(B4, 90, C, 0.24, 16); });
  for (const [x, z, b, t] of [[80.2, 3.1, 2.4, 'cinar'], [86, 1.6, 2.6, 'cinar'], [78.4, 0.4, 1.4, 'cali'], [92.2, -0.6, 3.6, 'servi'], [93.4, -2.4, 3.2, 'servi'], [75.2, 21, 3.4, 'servi'], [78, 18.6, 2.6, 'cinar'], [83.4, 15, 3.2, 'servi'], [72.4, 20.6, 1.4, 'cali'], [81, 15.6, 1.4, 'cali'], [88.4, -12, 3.4, 'servi'], [85.2, -15.2, 2.7, 'cinar'], [81.6, -18.8, 3.6, 'servi'], [78.2, -22, 2.7, 'cinar'], [91.8, -10.2, 2.5, 'cinar']]) y.ince(() => y.agac(x, z, b, t, { y: h(x, z) + DOS + 0.1, renk: t === 'cinar' ? '#5f7a33' : undefined }));
  { const yk = K.g(P, '#6d6a63'); for (let i = 0; i < 7; i++) { const x = 81.8 + i * 1.05, z = 5 - i * 1.3 + (i > 3 ? 0.1 : 0); if (z > 4.2) continue; void yk; } }
  // bitkilerin arasında yere yakın bahçe ışığı
  for (const [x, z] of [[82.6, 1.6], [92.3, -0.4], [77.6, 17.6], [83.2, 15.4], [80.6, -19.4], [87.2, -12]]) { y.lamba(x, h(x, z) + DOS + 0.6, z, '#ffe0a8', 0.5); leke(L.g(LEDM(), '#5c5230'), x, z, DOS + 0.2, 3); }
  // gezinti babaları (siyah, delikli, ışıklı), çöp kutuları, banklar
  for (const [x, z] of [[43.8, 27.4], [50.6, 19.6], [58, 13.4], [66.6, 7.6], [74.6, 3], [46.6, 30.4], [56, 27.2], [64, 22.4], [70.2, 23.8], [89.8, -4.6], [86.4, -8.2], [90.6, 9.6], [83.4, 21]]) { const k = dos(x, z); kut(K.g('metal', R.siyah), [x, k, z], [1, 0.4], 0.17, 0.95, 0.17); kut(I.g('duz', '#e8dcc0'), [x, k + 0.74, z], [1, 0.4], 0.185, 0.1, 0.185); y.lamba(x, k + 0.8, z, '#ffdca6', 0.75); leke(L.g(LEDM(), '#8a6c40'), x, z, DOS + 0.04, 3); }
  for (const [x, z, d] of [[49, 30.6, -0.6], [61, 26, -0.5], [67, 25.6, -0.5]]) { const k = dos(x, z), t = [Math.cos(d), Math.sin(d)]; for (const e of [-0.8, 0.8]) kut(I.g('metal', '#2b2e30'), [x + t[0] * e, k, z + t[1] * e], t, 0.08, 0.42, 0.42); for (const e of [-0.15, 0, 0.15]) kut(I.g('ahsap', '#8a5f38'), [x - t[1] * e, k + 0.42, z + t[0] * e], t, 1.9, 0.05, 0.12); for (const v of [0.62, 0.78]) kut(I.g('ahsap', '#8a5f38'), [x - t[1] * 0.24, k + v, z + t[0] * 0.24], t, 1.9, 0.1, 0.04); }
  for (const [x, z] of [[45, 25.4], [62.6, 11.4], [53, 29.4]]) sil(I.g('ahsap', '#96653a'), x, dos(x, z) + 0.1, z, 0.24, 0.24, 0.75, 10, true);
  // otopark ve meydan aydınlatma direkleri
  for (const [x, z, a] of [[-66, 52.6, 0], [-44, 52.4, 0], [-22, 50, 0], [6, 45.6, 0], [58, 31.4, 0.4], [88.6, 14.4, 0.8], [38, 39.6, 0.3]]) { const k = h(x, z) + 0.2, t = [Math.cos(a), Math.sin(a)]; sil(I.g('metal', '#565b5d'), x, k, z, 0.09, 0.06, 6.4, 7); kut(I.g('metal', '#565b5d'), [x, k + 6.35, z], t, 2.2, 0.06, 0.08); for (const e of [-1, 1]) { kut(I.g('metal', '#3d4143'), [x + t[0] * e * 1.15, k + 6.28, z + t[1] * e * 1.15], t, 0.6, 0.08, 0.24, true); y.lamba(x + t[0] * e * 1.15, k + 6.2, z + t[1] * e * 1.15, '#ffe0b0', 3); leke(L.g(LEDM(), '#6c583a'), x + t[0] * e * 3.4, z + t[1] * e * 3.4, x > 26 ? DOS + 0.05 : 0.27, 11.5); } y.engel(x, z, 0.3, 0.3, k + 6); }
}

export function kur() {
  const y = new Yapici(29), K = new Kap(y, false), I = new Kap(y, true), L = new Kap(y, false);
  carsi(y, K, I, L); ustler(y, K, I, L); kule(y, K, I, L); arka(y, K, I); yuruyen(y, K, I, L); meydan(y, K, I, L);
  K.bas(); I.bas(); L.bas(); const kok = y.bitir(); kok.traverse(o => { const ad = o.material?.name; if (ad === 'sc-led') { o.castShadow = false; o.renderOrder = 6; } else if (ad === 'sc-korkuluk') { o.castShadow = false; o.renderOrder = 5; } }); return kok;
}
