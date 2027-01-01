// Etliekmek lokantasının duruşları: ustanın hamuru açması, harcı yayması, küreği sürmesi; tahta, çuval ve odun taşıma; masada dilim dilim yeme. İskeleti namaz-durus.js çözer, sivil-isci.js hareket dokusunun sonuna ekler.
// Sol yan +x'tir (el), sağ yan elS ve ayakS ile ayrılır. Yer -1'de, tezgâhın üstü -0,08'de, masanın üstü -0,245'tedir. DOM ve three bilmez.
const { PI, sin, cos, abs, max, min } = Math, kir = u => max(0, min(1, u)), yum = u => { u = kir(u); return u * u * (3 - 2 * u); }, ara = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), mod = (t, s) => (t % s + s) % s;
/** Anahtar kareler: [[zaman, değer], …], arası yumuşak */
const yol = (t, L) => { let i = 0; while (i < L.length - 1 && t >= L[i + 1][0]) i++; if (i >= L.length - 1) return L.at(-1)[1]; const [a, A] = L[i], [b, B] = L[i + 1], k = yum((t - a) / (b - a)); return Array.isArray(A) ? ara(A, B, k) : A + (B - A) * k; };
const DUZ = { kal: [0, 0], egim: [0, 0, 0.02, 0.02, 0.03], yuz: 0, el: [0.23, -0.12, 0.03], elY: [0, -1, 0.1], dirsek: [1, -0.7, 0.2], ayak: [0.1, -0.912, -0.02], ayY: [0.02, -0.42, 0.9], diz: [0.05, 0, 1] };
const TEZGAH = { ...DUZ, kal: [-0.03, -0.05], egim: [0.1, 0.2, 0.3, 0.3, 0.42], elY: [-0.2, -0.35, 1], dirsek: [1, 0.2, -0.5], ayak: [0.13, -0.912, 0.03], ayakS: [0.13, -0.912, -0.1] };

export const HAMUR_SN = 1, HARC_SN = 1.4, KUREK_SN = 1.4, ADIM_SN = 1, ADIM_YOL = 1.24, YE_SN = 1.7, EGIL_SN = 1.4, SERVIS_SN = 1.1, ODUN_SN = 1.6, KES_SN = 0.4;
/** Merdaneyle açma: eller birlikte ileri geri gider. Merdanenin yeri: hamurYol(t) */
export const hamurYol = t => 0.42 + 0.09 * sin(t / HAMUR_SN * 2 * PI);
export function hamurDurus(t) { const s = sin(t / HAMUR_SN * 2 * PI); return { ...TEZGAH, kal: [-0.03, -0.05 + 0.025 * s], egim: [0.1, 0.2 + 0.05 * s, 0.3 + 0.06 * s, 0.3, 0.42], yuz: 0.08 * sin(t / HAMUR_SN * PI * 2 - 1), el: [0.21, 0.0, hamurYol(t)] }; }
/** Harç: sağ el tepsiden alır, hamurun boyunca sürer; sol el hamuru tutar */
export function harcDurus(t) { const u = mod(t, HARC_SN), e = yol(u, [[0, [0.4, 0.02, 0.36]], [0.2, [0.42, -0.01, 0.4]], [0.5, [0.14, 0.08, 0.44]], [0.65, [0.06, 0.0, 0.42]], [1.05, [-0.26, 0.0, 0.46]], [1.2, [-0.12, 0.08, 0.42]], [HARC_SN, [0.4, 0.02, 0.36]]]); return { ...TEZGAH, yuz: yol(u, [[0, -0.35], [0.3, -0.3], [0.7, 0.1], [1.1, 0.28], [HARC_SN, -0.35]]), el: [0.3, 0.0, 0.4], elS: e, elYS: [0, -0.5, 1] }; }
/** Kürek: 0 geride, 0,55–0,8 fırının içinde, sonra geri. Sap sol kalçanın yanından geçer */
export const kurekYol = t => yol(mod(t, KUREK_SN), [[0, 0], [0.55, 1], [0.8, 1], [KUREK_SN, 0]]);
export function kurekDurus(t) { const k = kurekYol(t); return { ...DUZ, kal: [-0.05 - 0.05 * k, 0.04 * k], egim: [0.05 + 0.1 * k, 0.1 + 0.12 * k, 0.12 + 0.12 * k, 0.1, 0.16 + 0.1 * k], yuz: 0, el: [0.2, 0.05, 0.3 + 0.16 * k], elS: [-0.12, 0.05, 0.16 + 0.2 * k], elY: [0, 0.1, 1], elYS: [0.3, 0.1, 1], dirsek: [1, -0.5, -0.4], ayak: [0.12, -0.912, 0.06 + 0.16 * k], ayakS: [0.12, -0.912, -0.06 - 0.12 * k], ayY: [0.05, -0.42, 0.9], diz: [0.1, 0, 1] }; }
/** Ayakların yürüyüşü: f, 0…1 iki adımın evresi. Basan ayak yere göre durur */
function bacak(f) { const B = 0.6, A = ADIM_YOL * B / 2, tek = p => { p = mod(p, 1); if (p < B) { const k = kir((p - 0.42) / 0.18); return [A - 2 * A * p / B, 0.075 * k * k, -0.42 - 0.25 * k]; } const u = (p - B) / (1 - B); return [-A + 2 * A * yum(u), 0.075 * (1 - u) + 0.09 * sin(PI * u), -0.67 + 0.45 * u]; }, a = tek(f), b = tek(f + 0.5), kal = -0.035 - 0.02 * cos(f * 4 * PI); return { kal: [kal, 0], ayak: [0.09, -0.912 + a[1], a[0] - 0.02], ayakS: [0.09, -0.912 + b[1], b[0] - 0.02], ayY: [0.03, (a[2] + b[2]) / 2, 0.9], diz: [0.04, 0, 1] }; }
const TASI = { egim: [-0.03, -0.05, -0.05, 0.02, 0.06], el: [0.21, 0.1, 0.36], elY: [-0.25, 0.1, 1], dirsek: [0.8, -1, -0.5] };
/** İki elle önde taşıma: tahta, odun kucağı. Yürürken evre alınan yoldan gelir */
export const tasiYuru = t => { const b = bacak(t / ADIM_SN); return { ...DUZ, ...b, ...TASI, el: [0.21, 0.1 + b.kal[0] * 0.3, 0.36] }; };
export const tasiDur = t => ({ ...DUZ, ...TASI, kal: [-0.008 - 0.004 * sin(t / 3 * 2 * PI), 0], yuz: 0.12 * sin(t / 3 * 2 * PI) });
/** Omuzda un çuvalı: sağ el çuvalı tutar */
const OMUZ = { egim: [0.05, 0.1, 0.1, 0.05, 0.02], yuz: 0.12, elS: [0.24, 0.62, 0.1], elYS: [-0.4, 0.8, 0.2], dirsek: [1, -0.6, 0.5] };
export const cuvalYuru = t => { const f = t / ADIM_SN; return { ...DUZ, ...bacak(f), ...OMUZ, el: [0.26, -0.1, -0.16 * cos(f * 2 * PI) + 0.03], elY: [0, -1, 0.15] }; };
export const cuvalDur = t => ({ ...DUZ, ...OMUZ, kal: [-0.012 - 0.004 * sin(t / 3 * 2 * PI), 0], el: [0.25, -0.12, 0.03], yuz: 0.12 + 0.08 * sin(t / 3 * 2 * PI) });
/** Yerden alma ve yere bırakma: çömelir, kalkar */
export function egilDurus(t) { const k = yol(mod(t, EGIL_SN), [[0, 0], [0.55, 1], [0.8, 1], [EGIL_SN, 0]]); return { ...DUZ, kal: [-0.4 * k, -0.12 * k], egim: ara([0, 0, 0.02, 0.02, 0.03], [0.55, 0.75, 0.85, 0.6, 0.6], k), el: ara([0.21, 0.02, 0.3], [0.2, -0.62, 0.42], k), elY: ara([-0.2, -0.2, 1], [-0.2, -0.8, 0.6], k), dirsek: [1, -0.2, -0.4], ayak: [0.14, -0.912, 0.05], ayakS: [0.14, -0.912, -0.1], diz: [0.25, 0.2, 1] }; }
/** Tahtayı tezgâhtan alma, masaya koyma */
export function servisDurus(t) { const k = yol(mod(t, SERVIS_SN), [[0, 0], [0.45, 1], [0.65, 1], [SERVIS_SN, 0]]); return { ...DUZ, kal: [-0.02 * k, -0.06 * k], egim: ara(TASI.egim, [0.2, 0.32, 0.4, 0.3, 0.35], k), el: ara(TASI.el, [0.22, -0.14, 0.5], k), elY: [-0.25, 0, 1], dirsek: [0.9, -0.8, -0.5], ayak: [0.1, -0.912, 0.04], ayakS: [0.1, -0.912, -0.08] }; }
/** Fırına odun atma: kucaktakini alır, ağızdan içeri sürer */
export function odunDurus(t) { const k = yol(mod(t, ODUN_SN), [[0, 0], [0.35, -0.35], [0.75, 1], [0.95, 1], [ODUN_SN, 0]]), K = max(0, k); return { ...DUZ, kal: [-0.03 - 0.05 * K, 0.03 * k], egim: [0.03 + 0.1 * K, 0.08 + 0.18 * k, 0.1 + 0.2 * k, 0.05, 0.1], el: ara(TASI.el, [0.12, 0.16, 0.58], K), elS: ara(TASI.el, [0.12, 0.16, 0.6], k > 0 ? k : 0.4 * k), elY: [-0.1, 0.05, 1], dirsek: [1, -0.6, -0.3], ayak: [0.12, -0.912, 0.12], ayakS: [0.12, -0.912, -0.14] }; }
/** Dilimleme: sağ el bıçağı indirip kaldırır */
export function kesDurus(t) { const s = abs(sin(t / KES_SN * PI)); return { ...TEZGAH, el: [0.2, 0.02, 0.4], elS: [0.05, 0.05 + 0.1 * s, 0.42], elYS: [0.1, -0.3, 1] }; }
const OTUR = { ...DUZ, kal: [-0.47, -0.04], dirsek: [1, -0.5, -0.5], ayak: [0.12, -0.912, 0.34], ayY: [0.05, -0.42, 0.9], diz: [0.12, 0.7, 1] };
/** Bir dilimin yenmesi: sağ el tahtadan alır, ağza götürür, çiğnerken iner. Elin yeri: yeEl(t) */
const TAHTA_EL = [0.03, -0.16, 0.5], AGIZ_EL = [0.0, 0.06, 0.23], BOS_EL = [0.14, -0.2, 0.38];
export const yeEl = t => yol(mod(t, YE_SN), [[0, BOS_EL], [0.3, TAHTA_EL], [0.42, TAHTA_EL], [0.85, AGIZ_EL], [1.15, AGIZ_EL], [YE_SN, BOS_EL]]);
/** Dilim elde mi: tutulduğu andan ağızda bitene kadar */
export const yeElde = t => { const u = mod(t, YE_SN); return u > 0.38 && u < 1.12; };
export function yeDurus(t) { const u = mod(t, YE_SN), k = yol(u, [[0, 0.2], [0.35, 1], [0.8, 0.45], [1.15, 0.45], [YE_SN, 0.2]]), c = u > 1 ? 0.025 * sin((u - 1) * 20) : 0; return { ...OTUR, egim: [0, 0.06 + 0.14 * k, 0.12 + 0.18 * k, 0.12 + 0.1 * k, 0.12 + 0.12 * k + c], yuz: 0.06 * sin(u / YE_SN * 2 * PI), el: [0.17, -0.2, 0.4], elY: [-0.4, 0, 1], elS: yeEl(t), elYS: yol(u, [[0, [-0.2, 0, 1]], [0.3, [0, -0.5, 1]], [0.85, [0.35, 0.55, 0.2]], [1.15, [0.35, 0.55, 0.2]], [YE_SN, [-0.2, 0, 1]]]) }; }
/** Masada bekleyen: elleri masada, çevresine bakar */
export function masadaDurus(t) { const u = t / 6 * 2 * PI; return { ...OTUR, egim: [-0.04, 0.02 + 0.02 * sin(u), 0.08, 0.06, 0.05], yuz: 0.4 * sin(u), el: [0.12, -0.2, 0.37], elY: [-0.7, 0, 0.8] }; }
/** Hareket dokusuna eklenenler: ad, süre, kare sayısı, duruş */
export const FIRIN_HAREKET = [['hamurAc', HAMUR_SN, 10, hamurDurus], ['harcYay', HARC_SN, 16, harcDurus], ['kurek', KUREK_SN, 16, kurekDurus], ['tasiYuru', ADIM_SN, 16, tasiYuru], ['tasiDur', 3, 6, tasiDur], ['cuvalYuru', ADIM_SN, 16, cuvalYuru], ['cuvalDur', 3, 6, cuvalDur], ['egil', EGIL_SN, 14, egilDurus], ['servis', SERVIS_SN, 12, servisDurus], ['odunAt', ODUN_SN, 16, odunDurus], ['kes', KES_SN, 6, kesDurus], ['yeDilim', YE_SN, 20, yeDurus], ['masada', 6, 14, masadaDurus]];
