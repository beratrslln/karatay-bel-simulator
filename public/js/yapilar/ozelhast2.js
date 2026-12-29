// Musalla Bağları'ndaki on iki katlı özel hastane. Yerel eksen: u doğuya, v güneye bakar (15 derece dönük); Gürz Sokak v'nin artı yanındadır.
// Taban: OSM w527621641; alan w288606118. Güneybatıdaki taban kütlesi haritada kulenin yayıyla çakışık çizilmiş, uydu ve Sokak Görünümü'ne (Şubat 2026) göre dışarı taşan sürekli bir yaydır: görüntüye uyuldu.
// Beş katlı beyaz levha kaplı taban (sürekli mavi cam kuşaklar), üstünde iki yaylı on iki kata varan kule, koyu gömme kat, cam küpeşteli balkon halkası, tepede kafes halka, üç mavi cam silindir, batıda testere dişli duvarlı acil bölümü, doğuda beyaz kapı.
// Gerçek binadaki marka, ad ve logo yazılmadı; yalnız "HASTANE" ve "ACİL".
// TAHMİN: kat yükseklikleri, kuzey yüzünün pencere düzeni, kule çatısındaki makineler, avludaki araçlar.
import { ara, asfalt, cepheYol, daire, Is, kut, ortu, P, PI, sil, LEVHA } from './beyhekim-ortak.js';
export const OSM = ['w527621641'];
export const AGAC_YOK = 0.78;

const BYZ = '#bcc0c0', BYZ2 = '#a4a9a9', KOYU = '#33383b', DK = '#9aa2a5', MV = [P.mavi, P.maviKoyu, P.mavi, P.maviKoyu], TB = 19.4, KU = 23.1, KT = 50.6, der = PI / 180;
const yay = (cu, cv, ru, rv, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = ara(a0, a1, i / n) * der; return [cu + Math.cos(a) * ru, cv + Math.sin(a) * rv]; });
const YG = yay(-20.7, 6.6, 17.3, 17.3, 61, 140.6, 9), YK = yay(-27.5, 9.4, 24.6, 24.6, -98.4, -29.7, 12), SG = [-11, 11], SK = [-33.6, -5.35], SD = [39.4, 15.4];
/** Tabanın kuşakları: zemin katı koyu cam, üstte dört sürekli cam kuşak */
const taban = (z = -1.2, zemin = P.lobi) => [{ y0: z, y1: 0.15, d: -0.05, renk: BYZ2 }, { y0: 0.15, y1: 3.1, d: -0.35, cam: [zemin, P.mavi], yan: 0.6, dik: DK }, ...[1, 2, 3, 4].flatMap(k => [{ y0: k * 3.7 - 0.6, y1: k * 3.7 + 0.95, renk: BYZ }, { y0: k * 3.7 + 0.95, y1: k * 3.7 + 2.9, d: -0.22, cam: MV, dik: DK }]), { y0: 17.7, y1: TB, renk: BYZ }];

function tabanKutle(B) {
  const { K, I } = B, T = LEVHA();
  const guney = [...yay(41.5, 16.8, 17.3, 17.26, 0, 90, 10), ...[35, 28.4, 21.8, 15.2, 8.6, 2, -5].map(u => [u, 34.06 + 1.1 * Math.sin((41.5 - u) / 54 * PI)]), ...yay(-12.4, 16, 21.7, 18.06, 90, 178, 12)]; B.perde(guney, 1, taban(-1.4));
  // güney yüzünde yukarıdan aşağı beyaz dikme
  for (const u of [-11.6, 20]) { const v = 34.06 + 1.1 * Math.sin((41.5 - Math.max(u, -12.4)) / 54 * PI); kut(K.g(T, BYZ), [u, -1.4, v + 0.2], [1, 0], 1.3, TB + 1.5, 1.2); }
  const kd = [[-4.5, -1.7], [-2, -1.7], ...yay(0.5, 15.6, 17.3, 17.3, -90, 0, 10)]; B.perde(kd, 1, taban());
  // kuzey yüzü: doğu ucu sağır, silindirin batısı camlı
  B.cephe(cepheYol([18.2, 16.1], [58.7, 16.1], [0, -1]), -1.4, TB, [...[1, 2, 3, 4].flatMap(k => B.bant(0.8, 17.4, k * 3.7 + 0.95, k * 3.7 + 2.9, MV, 2.4)), ...B.bant(0.8, 17.4, 0.1, 3.1, [P.lobi, P.lobi, P.giris], 2.4, { yan: 0.8 })], { renk: BYZ, yanak: '#7f8483' }); for (let i = 1; i < 8; i++) kut(I.g('duz', '#8e9291'), [25.6 + i * 4 + 5, 0.1, 16.05], [1, 0], 0.05, TB - 0.2, 0.06);
  // kulenin kuzey yayı yere kadar iner
  B.perde(YK, 1, taban()); B.cephe(cepheYol([-31.1, -14.9], [-31.1, -9.3], [-1, 0]), -1.2, KT, [], { renk: BYZ }); B.cephe(cepheYol([-6.15, -2.78], [-4.5, -1.7], [1, -1]), -1.2, TB, [], { renk: BYZ });
  const n = [...guney, [-31.1, -1.2], [-31.1, -14.9], ...YK, ...kd, [18.2, 16.1], [58.7, 16.1]], par = n.filter((p, i) => { const q = n[(i + 1) % n.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.06; }); B.levha(K.g(ortu(), '#8f8f8b'), par, TB - 1.1, 1, [], 16); { const G = K.g('duz', BYZ2), M = guney.slice(0, 26); for (const [l, s] of [[M, 1], [kd, 1]]) for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), N = [s * (b[1] - a[1]) / L, -s * (b[0] - a[0]) / L], k = (p, y, d) => [p[0] - N[0] * d, y, p[1] - N[1] * d]; G.dort(k(a, TB, 0), k(b, TB, 0), k(b, TB, 0.4), k(a, TB, 0.4), [0, 1, 0]); G.dort(k(a, TB - 1.1, 0.4), k(b, TB - 1.1, 0.4), k(b, TB, 0.4), k(a, TB, 0.4), [-N[0], 0, -N[1]]); } B.kutu(18.2, 58.7, 16.1, 16.5, TB - 1.1, TB, 'duz', BYZ2); }
  // koyu yuvarlak ışıklık ve çatı makineleri
  { const c = [2, 9.8], d = daire(...c, 5.2, 16), e = daire(...c, 3.9, 8, PI / 8), G = K.g('metal', '#2f4450'); B.levha(K.g('duz', '#4b4e4f'), d, TB - 1, 1); for (let i = 0; i < 8; i++) { const [a, b] = [e[i], e[(i + 1) % 8]], m = [(a[0] + b[0]) / 2 - c[0], (a[1] + b[1]) / 2 - c[1]], L = Math.hypot(...m); kut(K.g('duz', '#6f7475'), [(a[0] + b[0]) / 2, TB - 1, (a[1] + b[1]) / 2], [-m[1], m[0]], Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.1, 0.9, 0.2); G.uc([a[0], TB - 0.1, a[1]], [b[0], TB - 0.1, b[1]], [c[0], TB + 1.6, c[1]], [m[0] / L * 0.4, 0.9, m[1] / L * 0.4]); } B.lamba(c[0], TB + 0.6, c[1], '#dbe8ff', 1.6); }
  for (const [u, v, w, d, h] of [[27, 25, 7, 4, 2.4], [14, 27, 4, 3, 1.8], [47, 24, 5, 5, 2.8]]) B.kutu(u - w / 2, u + w / 2, v - d / 2, v + d / 2, TB - 1.1, TB - 1.1 + h, 'duz', '#969995'); B.klima(20, 21, TB - 1.1, 6, { du: 3 }); B.klima(6, 30, TB - 1.1, 5, { du: 3 });
  B.eng(-12.4, 45, 16.2, 34.4, TB); B.eng(45, 53.6, 16.2, 28.8, TB, 0); B.eng(53.6, 58.2, 16.2, 23, TB, 0); B.eng(-26, -12.4, 6, 29, TB, 0); B.eng(-32.6, -26, 0, 22, TB, 0); B.eng(-4.5, 8, -0.6, 16.2, TB); B.eng(8, 15.6, 6, 16.2, TB, 0); B.eng(-29.6, -9.4, -6.4, 6, TB); B.eng(-30.6, -18, -13.6, -6.4, TB, 0);
  // ana giriş: kuzeydoğu yayında saçak ve yazı
  { const a = -40 * der, N = [Math.cos(a), Math.sin(a)], c = [0.5 + N[0] * 17.3, 15.6 + N[1] * 17.3], t = [-N[1], N[0]], k = (s, d) => [c[0] + t[0] * s + N[0] * d, c[1] + t[1] * s + N[1] * d], n = [k(-5, -1), k(-4.6, 3.6), k(-2, 5), k(2, 5), k(4.6, 3.6), k(5, -1)]; for (const [y, yon] of [[3.6, -1], [4.5, 1]]) B.levha(K.g('duz', BYZ), n, y, yon); for (const yl of B.yollar(n)) B.cephe(yl, 3.6, 4.5, [], { mal: 'duz', renk: BYZ }); B.yazi(cepheYol(k(-2, 5), k(2, 5), N), 0.1, 3.8, 3.82, 'hastaneMavi', 0.04); for (const s of [-3.6, 3.6]) { const p = k(s, 3.3); sil(K.g('duz', BYZ), p[0], B.h(...p) - 0.3, p[1], 0.2, 0.2, 3.9 - B.h(...p), 10); B.eng(p[0] - 0.2, p[0] + 0.2, p[1] - 0.2, p[1] + 0.2, 3.6, 0); } for (const s of [-2, 2]) { const p = k(s, 2.4); B.lamba(p[0], 3.4, p[1], '#ffe6bf', 2.2); } const p = k(0, 6); B.leke(p[0], p[1], 7); }
}

/** Mavi cam silindir: beyaz yatay bilezikler, üstte halka ve kapak */
function silindir(B, c, r, y0, y1, n = 12) {
  const l = [...daire(...c, r, n), [c[0] + r, c[1]]], m = Math.max(3, Math.round((y1 - y0) / 6.4)), s = []; for (let i = 0; i < m; i++) s.push({ y0: ara(y0, y1, i / m), y1: ara(y0, y1, (i + 1) / m), cam: i % 2 ? [P.maviKoyu, P.mavi] : [P.mavi, P.maviKoyu, P.mavi], yan: 0.16 }); B.perde(l, 1, [...s, { y0: y1, y1: y1 + 1.1, d: 0.35, mal: 'duz', renk: BYZ }], { ust: true, kal: r * 0.4 }); B.levha(B.K.g('duz', BYZ2), l.slice(0, -1), y1 + 0.9, 1); B.eng(c[0] - r * 0.72, c[0] + r * 0.72, c[1] - r * 0.72, c[1] + r * 0.72, y1 + 1, 0);
}

function kule(B) {
  const { K, I } = B, w = { renk: BYZ, yanak: '#7f8483' }, sat = Array.from({ length: 5 }, (_, i) => 27.5 + i * 3.75), sira = [{ y0: TB - 1.2, y1: KU - 0.7, d: -0.9, mal: 'duz', renk: KOYU }, { y0: KU - 0.7, y1: KU, d: 1.5, mal: 'duz', renk: BYZ }, { y0: KU, y1: 26.1, d: -0.15, cam: MV }, ...sat.flatMap((y, i) => [{ y0: i ? sat[i - 1] + 2.35 : 26.1, y1: y, renk: BYZ }, { y0: y, y1: y + 2.35, d: -0.2, cam: [P.mavi, P.mavi, P.maviKoyu, P.bant], dik: DK }]), { y0: sat[4] + 2.35, y1: 46.2, renk: BYZ }, { y0: 46.2, y1: 49.3, d: -0.2, cam: MV, dik: DK }, { y0: 49.3, y1: KT, d: 0.15, renk: BYZ }];
  for (const [l, c, r, a0, a1, n] of [[YG, [-20.7, 6.6], 17.3, 61, 140.6, 9], [YK, [-27.5, 9.4], 24.6, -98.4, -29.7, 12]]) {
    B.perde(l, 1, sira); for (let i = 0; i <= n; i += 3) { const [u, v] = l[i], N = [(u - c[0]) / r, (v - c[1]) / r]; kut(I.g('duz', BYZ), [u - N[0] * 0.08, 26.1, v - N[1] * 0.08], [-N[1], N[0]], i % n ? 0.55 : 0.9, 20.2, 0.42); }
    // balkon halkası: cam küpeşte
    const h = yay(...c, r + 1.42, r + 1.42, a0, a1, n), G = I.g('metal', '#5f8597'); for (let i = 1; i < h.length; i++) { const [p, q] = [h[i - 1], h[i]], N = [(p[0] + q[0]) / 2 - c[0], (p[1] + q[1]) / 2 - c[1]].map(z => z / r); for (const s of [1, -1]) G.dort([p[0], KU, p[1]], [q[0], KU, q[1]], [q[0], KU + 0.95, q[1]], [p[0], KU + 0.95, p[1]], [N[0] * s, 0, N[1] * s]); } B.cubuk(h, KU + 0.95, 0.09, 0.07, 'metal', '#b4b9ba');
    // kafes halka: dört sıra çubuk, konsollar, düşey dikmeler
    const H = yay(...c, r + 2, r + 2, a0 - 3, a1 + 3, n + 1), H2 = yay(...c, r + 0.9, r + 0.9, a0 - 3, a1 + 3, n + 1); for (const y of [47.6, 48.9, 50.2, 51.6, 52.8]) B.cubuk(H, y, 0.1, 0.12, 'metal', '#b2b7b8'); for (let i = 0; i < H.length; i++) { const p = H[i], q = H2[i], t = [p[0] - c[0], p[1] - c[1]]; kut(I.g('metal', '#b2b7b8'), [p[0], 47.6, p[1]], t, 0.1, 5.3, 0.1); for (const y of [47.7, 50.4]) kut(I.g('metal', '#a2a7a8'), [(p[0] + q[0]) / 2 - t[0] / r * 0.4, y, (p[1] + q[1]) / 2 - t[1] / r * 0.4], t, 2, 0.1, 0.1, true); }
    { const a = (a0 + a1) / 2 * der, N = [Math.cos(a), Math.sin(a)], t = [-N[1], N[0]], m = [c[0] + N[0] * (r + 2.1), c[1] + N[1] * (r + 2.1)]; B.yazi(cepheYol([m[0] - t[0] * 6.4, m[1] - t[1] * 6.4], [m[0] + t[0] * 6.4, m[1] + t[1] * 6.4], N), 0, 12.8, 49.5, 'hastaneBeyaz', 0.08, { ince: false }); B.lamba(m[0] + N[0] * 1.6, 50.6, m[1] + N[1] * 1.6, '#cfe0ff', 3); }
  }
  // yayların uçları ve aradaki yüzler
  const pn = (L, p) => [...sat, 23.6].flatMap(y => B.dizi(0.7, L - 0.7, 1.2, 1.5, y + 0.2, y + 2, p || [P.dar, P.mavi], { yan: 0.35 })), yz = (a, b, yon, bos) => { const yl = cepheYol(a, b, yon); B.cephe(yl, TB - 1.2, KT, bos ? [] : pn(yl.L), w); }; yz(YG[0], [-9.4, 14.4], [1, 0.3], 1); yz([-9.4, 14.4], [-8, 8], [1, 0]); yz([-8, 8], YK.at(-1), [1, 0.2]); yz([-31.1, -9.3], [-31.1, -1.2], [-1, 0], 1); yz([-31.1, -1.2], YG.at(-1), [-1, -0.2]);
  const n = [...YG, [-31.1, -1.2], [-31.1, -14.9], ...YK.slice(1), [-8, 8], [-9.4, 14.4]]; B.dam(n, KT, { par: 1.1, renk: BYZ2, dam: '#8f8f8b' }); B.kutu(-26, -13, -4, 9, KT - 1.1, KT + 2.8, LEVHA(), BYZ2); B.levha(K.g(ortu(), '#8d8d88'), [[-26, -4], [-13, -4], [-13, 9], [-26, 9]], KT + 2.81, 1, [], 16); B.klima(-29, 12, KT - 1, 4, { du: 3 }); B.klima(-26, -9, KT - 1, 4, { du: 3 });
  B.eng(-30.5, -12, -6, 14.5, KT, 0); B.eng(-29, -13, 14.5, 21, KT, 0); B.eng(-30.5, -14, -12, -6, KT, 0); B.eng(-26, -13, -4, 9, KT + 2.8, 0);
  silindir(B, SG, 3.6, TB - 1.2, 55.6); silindir(B, SK, 3.9, -0.8, 56.4); silindir(B, SD, 3.4, -0.8, 23.6); for (const [c, y] of [[SK, 57.3], [SG, 56.5]]) { sil(I.g('metal', '#a9aeb0'), c[0], y, c[1], 0.11, 0.05, 9, 6); B.lamba(c[0], y + 9.2, c[1], '#ff3b2a', 1); }
}

/** Batıdaki acil bölümü: testere dişli düz duvar, arkası yay */
function acil(B) {
  const { K, I } = B, T = LEVHA(), V = 17.55, a = -52.9, b = -34.1, o = -44; B.perde(yay(-33.8, 18.3, 19.1, 19.1, 182, 277, 16), 1, [{ y0: -1, y1: 1, renk: BYZ }, ...[0, 1, 2].flatMap(k => [{ y0: k * 3.9 + 1, y1: k * 3.9 + 2.9, d: -0.2, cam: MV }, { y0: k * 3.9 + 2.9, y1: k === 2 ? 13.4 : k * 3.9 + 4.9, renk: BYZ }])]);
  const G = K.g(T, BYZ), dis = (u0, u1, h0, h1) => { for (const [v, s] of [[V, 1], [V - 0.5, -1]]) G.dort([u0, 13, v], [u1, 13, v], [u1, h1, v], [u0, h0, v], [0, 0, s], [[u0 / 4.8, 2.7], [u1 / 4.8, 2.7], [u1 / 4.8, h1 / 4.8], [u0 / 4.8, h0 / 4.8]]); K.g('duz', BYZ2).dort([u0, h0, V - 0.5], [u1, h1, V - 0.5], [u1, h1, V], [u0, h0, V], [0, 1, 0]); for (const [u, h, s] of [[u0, h0, -1], [u1, h1, 1]]) G.dort([u, 13, V - 0.5], [u, 13, V], [u, h, V], [u, h, V - 0.5], [s, 0, 0]); }; dis(a, o, 16, 14); dis(o, b, 18.6, 16.6);
  B.cephe(cepheYol([a, V], [b, V], [0, 1]), -1.2, 13, [{ a: 5.4, b: 7.8, c: 0.05, d: 2.9, p: P.lobi, y: 1 }, { a: 7.8, b: 10.2, c: 0.05, d: 2.9, p: P.giris, y: 1 }, { a: 10.2, b: 12.6, c: 0.05, d: 2.9, p: P.giris, y: 1 }, { a: 12.6, b: 15, c: 0.05, d: 2.9, p: P.lobi, y: 1 }], { renk: BYZ, yanak: '#7f8483' }); B.levha(K.g(ortu(), '#8f8f8b'), [...yay(-33.8, 18.3, 18.9, 18.9, 182, 277, 12), [-31.2, 17.5], [a, 17.5]], 13.1, 1, [], 16); B.klima(-46, 10, 13.1, 4, { du: 3 }); B.eng(-50, b, 9, V, 13.4); B.eng(-45, b, 3.4, 9, 13.4, 0); B.eng(-40, -32, 0, 3.4, 13.4, 0);
  // kavisli beyaz saçak ve kırmızı yazı
  { const n = [[-50, V], ...yay(-42, V, 8, 5.4, 172, 8, 12), [-34, V]], y = 3.8, s = n.slice(1, -1).reverse(); B.levha(K.g('duz', BYZ), n, y, -1); B.levha(K.g('duz', BYZ2), n, y + 1.25, 1); B.perde(s, 1, [{ y0: y, y1: y + 1.25, mal: 'duz', renk: BYZ }]); B.yazi(cepheYol([-46, V + 5.36], [-38, V + 5.36], [0, 1]), 2, 4, y + 0.13, 'acil', 0.18, { ince: false }); for (const u of [-47, -37]) { const h = B.h(u, V + 3.2); sil(K.g('duz', BYZ), u, h - 0.3, V + 3.2, 0.22, 0.22, y - h + 0.3, 12); B.eng(u - 0.2, u + 0.2, V + 3, V + 3.4, y, 0); } for (const u of [-46, -42, -38]) B.lamba(u, y - 0.2, V + 2.6, '#fff0d8', 2); for (const u of [-44.6, -39.4]) B.lamba(u, y + 1.9, V + 6.3, '#fff0d8', 1.1); B.leke(-42, V + 5, 8); }
  B.tasit(-49, 24, 0.25, 3, '#c9cac6'); { const u = -39.6, v = 38, h = B.h(u, v); kut(K.g('duz', '#c6c8c5'), [u, h, v], [1, 0], 1.7, 3, 0.2); for (const [z, s] of [[v + 0.1, 1], [v - 0.1, -1]]) B.yazi(cepheYol([u - 0.85, z], [u + 0.85, z], [0, s]), 0.12, 1.46, h + 1.7, 'acil', 0.02); for (const e of [-0.95, 0.95]) sil(I.g('duz', '#b98a1f'), u + e, h, v + 0.5, 0.04, 0.04, 0.9, 6); kut(I.g('duz', '#b98a1f'), [u, h + 0.86, v + 0.5], [1, 0], 1.96, 0.07, 0.07, true); B.eng(u - 0.85, u + 0.85, v - 0.1, v + 0.1, h + 3, 0); B.lamba(u, h + 3.4, v, '#ffe9c9', 1.2); }
  // çiçek tarhı
  { const n = [[-36.6, 27], [-25, 33.8], [-26, 37], [-36.6, 36.4]]; B.duvar([...n, n[0]], { mal: 'duz', renk: '#46494a', capRenk: '#5d6060', h: 0.5, parm: 0, ayak: 0, en: 0.25 }); for (const [u, v] of [[-34, 31], [-31, 33], [-28, 34.8], [-34, 34.6]]) B.agac(u, v, 1.6, 'mazi'); }
}

function saha(B) {
  const { K, I } = B, w = l => l.map(p => B.yx(...p)), AS = asfalt(), g = '#64635e';
  // kuzey avlusu ve doğu kapısının önü
  B.zemin(AS, g, [...w([[-4, -12], [8, -15.5], [57, 3.4], [68, 5], [63, 28]]), [59.6, 16.1], [18, 16.1], ...yay(0.5, 15.6, 17.3, 17.3, 0, -90, 8), [-5, -2]], 0.13, { boy: 9 }); B.park(B.yx(9, -14.4), B.yx(55, 3.2), 5, { dolu: 0.6 }); B.park([57, 11], [41, 11], -4.6, { dolu: 0.5 }); { const c = B.yx(31, 13); B.zemin(AS, '#7d7a72', daire(...c, 2.2, 12), 0.2, { boy: 3 }); B.agac(c[0], c[1], 2.4, 'mazi'); }
  // batıda acil yolu
  B.zemin(AS, g, [[-53, 17.6], [-34, 17.6], [-30, 24], [-37, 27], [-38, 36.4], [-44, 40.6], [-52, 40], [-56, 28], [-60, 20]], 0.13, { boy: 7 });
  // güney bahçesi: sıra sıra ladin ve mazı
  for (let i = 0; i < 17; i++) { const u = -22 + i * 5.4; B.agac(u, 38 + (i % 2) * 0.6, i % 4 === 2 ? 4.4 : 6 + B.r() * 1.6, i % 4 === 2 ? 'mazi' : 'cam'); } for (const [x, z, h, t] of [[60, 34, 6.4, 'cam'], [59, 42, 5.8, 'cam'], [57, 48, 6.4, 'cam'], [-66, -2, 6.8, 'cam'], [-62, -12, 6.4, 'cam'], [-57, -20, 6.8, 'cam'], [-52, -27, 6.2, 'cam'], [-46, -33, 6.6, 'cam'], [-38, -38, 6.2, 'cam'], [-24, -30, 5.8, 'mazi'], [-12, -27, 6, 'mazi'], [0, -21, 5.6, 'mazi']]) B.agac(...B.yx(x, z), h, t);
  const D = { mal: 'duz', renk: '#b1aea4', capRenk: '#9b988f', ayakRenk: '#aaa79d', h: 1.25, parm: 0, ayak: 9, en: 0.28 }; B.duvar([[-63.4, 34], [-60.6, 38.4], [-52.4, 39.8]], D); B.duvar([[-37.6, 41], [-13.9, 41.2], [30, 39.6], [70, 37.2], [69.4, 9]], D);
  for (const [u, v] of [[-55, 30], [30, 4], [54, 9], [10, -8], [-20, 37]]) B.fener(u, v, 7, { boy: 3 });
  // doğu kapısı: beyaz alın, kalın ayak, bekçi kulübesi, bayraklar
  { const u = 68.4, h = B.h(u, 2), y = h + 5.1; kut(K.g('duz', BYZ), [u, h - 0.4, 7.4], [0, 1], 2.2, 6.6, 1); kut(K.g('duz', BYZ), [u, h - 0.4, -4.4], [0, 1], 0.8, 5.6, 1); kut(K.g('duz', BYZ), [u, y, 1.6], [0, 1], 13.6, 1.1, 1, true); B.kulube(u, -6.4, BYZ, { en: 2.6, der: 3, cati: BYZ2 }); for (const s of [1, -1]) B.yazi(cepheYol([u + s * 0.5, -5], [u + s * 0.5, 8], [s, 0]), 3.7, 5.4, y + 0.2, 'hastaneMavi', 0.03); B.eng(u - 0.5, u + 0.5, 6.3, 8.5, y + 1.1, 0); B.eng(u - 0.5, u + 0.5, -4.8, -4, y, 0); B.ic(() => B.y.engel(u, 1.6, 1, 13.6, y + 1.1, 0, y)); kut(I.g('duz', '#b4551c'), [u + 1, B.h(u + 1, -2.6), -2.6], [1, 0], 0.35, 1.05, 0.35); kut(I.g('duz', '#c9c4bb'), [u + 1, B.h(u + 1, -2.6) + 0.95, -0.4], [0, 1], 4.2, 0.08, 0.08, true); for (const v of [-1.6, 3.6]) { B.lamba(u, y - 0.2, v, '#ffe6bf', 2.2); B.leke(u, v, 6); } for (let i = 0; i < 6; i++) B.duba(63 - i * 2.4, 4.4); for (const v of [11.4, 14, 16.6]) B.bayrak(66.6, v, 9.5); }
}

export function kur() { const B = new Is(37.89373, 32.49605, 73, 15.25 * der); B.T = LEVHA(); tabanKutle(B); kule(B); acil(B); saha(B); return B.bitir(); }
