// Bosna'daki dükkânlarda oturanların duruşları: bardağı ya da fincanı ağza götürme (yudum) ve dürümü iki elle ısırma (lokma). İskeleti namaz-durus.js çözer, sivil-isci.js hareket dokusunun sonuna ekler.
// Sol yan +x'tir (el), sağ yan elS'dir. Yer -1'de, masanın üstü -0,245'tedir. DOM ve three bilmez.
const { sin, max, min, PI } = Math, kir = u => max(0, min(1, u)), yum = u => { u = kir(u); return u * u * (3 - 2 * u); }, mod = (t, s) => (t % s + s) % s;
const yol = (t, L) => { let i = 0; while (i < L.length - 1 && t >= L[i + 1][0]) i++; if (i >= L.length - 1) return L.at(-1)[1]; const [a, A] = L[i], [b, B] = L[i + 1], k = yum((t - a) / (b - a)); return Array.isArray(A) ? A.map((v, j) => v + (B[j] - v) * k) : A + (B - A) * k; };
const OTUR = { kal: [-0.47, -0.04], egim: [0, 0, 0.02, 0.02, 0.03], yuz: 0, el: [0.17, -0.2, 0.4], elY: [-0.4, 0, 1], dirsek: [1, -0.5, -0.5], ayak: [0.12, -0.912, 0.34], ayY: [0.05, -0.42, 0.9], diz: [0.12, 0.7, 1] };
export const YUDUM_SN = 4.6, LOKMA_SN = 3;
/** Bardağın masadaki yeri ve ağza geldiği yer: elin (sağ) konumu */
const MASA_EL = [0.1, -0.17, 0.46], AGIZ_EL = [0.03, 0.045, 0.245], BOS_EL = [0.16, -0.2, 0.38];
export const yudumEl = t => yol(mod(t, YUDUM_SN), [[0, BOS_EL], [0.4, MASA_EL], [0.6, MASA_EL], [1.35, AGIZ_EL], [2.2, AGIZ_EL], [3, MASA_EL], [3.2, MASA_EL], [YUDUM_SN, BOS_EL]]);
/** Bardak elde mi; ne kadar eğik (0–1) */
export const yudumElde = t => { const u = mod(t, YUDUM_SN); return u > 0.5 && u < 3.1; };
export const yudumEgim = t => yol(mod(t, YUDUM_SN), [[0, 0], [1, 0.1], [1.45, 0.75], [2, 1], [2.4, 0.15], [2.9, 0], [YUDUM_SN, 0]]);
export function yudumDurus(t) { const u = mod(t, YUDUM_SN), a = yudumEgim(t), k = yol(u, [[0, 0.1], [0.45, 1], [1.35, 0.3], [2.2, 0.2], [3, 0.9], [YUDUM_SN, 0.1]]); return { ...OTUR, egim: [-0.03, 0.03 + 0.08 * k, 0.08 + 0.1 * k, 0.08 + 0.08 * k - 0.12 * a, 0.08 + 0.08 * k - 0.26 * a], yuz: u > 3 ? 0.3 * sin((u - 3) / (YUDUM_SN - 3) * PI) : 0, elS: yudumEl(t), elYS: yol(u, [[0, [-0.2, 0, 1]], [0.45, [0.1, 0.1, 1]], [1.35, [0.55, 0.45, 0.5]], [2.2, [0.55, 0.45, 0.5]], [3, [0.1, 0.1, 1]], [YUDUM_SN, [-0.2, 0, 1]]]) }; }
/** Dürüm iki elde: masanın üstünde bekler, ağza gelir, çiğnerken iner */
const DUR_EL = [0.075, -0.09, 0.37], ISIR_EL = [0.065, 0.035, 0.27];
export const lokmaEl = t => yol(mod(t, LOKMA_SN), [[0, DUR_EL], [0.55, ISIR_EL], [1, ISIR_EL], [1.6, DUR_EL], [LOKMA_SN, DUR_EL]]);
export function lokmaDurus(t) { const u = mod(t, LOKMA_SN), k = yol(u, [[0, 0], [0.55, 1], [1, 1], [1.6, 0], [LOKMA_SN, 0]]), c = u > 1 && u < 2.6 ? 0.025 * sin((u - 1) * 16) : 0, e = lokmaEl(t); return { ...OTUR, egim: [0, 0.08 + 0.06 * k, 0.14 + 0.1 * k, 0.12 + 0.08 * k, 0.1 + 0.08 * k + c], yuz: 0.12 * sin(u / LOKMA_SN * 2 * PI) * (1 - k), el: e, elS: e, elY: [-0.75, 0.25, 0.6], dirsek: [1, -0.8, -0.2] }; }
/** Hareket dokusuna eklenenler: ad, süre, kare sayısı, duruş */
export const BOSNA_HAREKET = [['yudum', YUDUM_SN, 26, yudumDurus], ['lokma', LOKMA_SN, 18, lokmaDurus]];
