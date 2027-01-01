// Namaz hareketi: iki rekâtlık kısa bir namazın duruşları (tekbir, kıyam, rükû, secde, oturuş, selam) sivillerin iskeletinden hesaplanır; kayıt dosyası yoktur. sivil-isci.js hareket dokusunun sonuna ekler.
// Birim iskeletinkidir: kalça sıfırda, ayak tabanı -1'de, ön +z. DOM ve three bilmez.
const top = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], cik = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], kat = (a, k) => [a[0] * k, a[1] * k, a[2] * k], ic = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], boy = a => Math.hypot(...a), bir = a => kat(a, 1 / (boy(a) || 1)), vek = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const uyg = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]], carp = (a, b) => { const c = Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) c[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]; return c; };
const don = (egim, yan = 0) => { const c = Math.cos(egim), s = Math.sin(egim), C = Math.cos(yan), S = Math.sin(yan); return carp([C, 0, S, 0, 1, 0, -S, 0, C], [1, 0, 0, 0, c, -s, 0, s, c]); };
/** a yönünü b yönüne en kısa yoldan çeviren dizey */
const cevir = (a, b) => { a = bir(a); b = bir(b); const v = vek(a, b), c = ic(a, b), k = 1 / (1 + Math.max(-0.999, c)); return [v[0] * v[0] * k + c, v[0] * v[1] * k - v[2], v[0] * v[2] * k + v[1], v[1] * v[0] * k + v[2], v[1] * v[1] * k + c, v[1] * v[2] * k - v[0], v[2] * v[0] * k - v[1], v[2] * v[1] * k + v[0], v[2] * v[2] * k + c]; };
/** İki kemikli uzuv: kökten hedefe, ek yeri (dirsek, diz) yana bakar */
const ek = (kok, hedef, a, b, yan) => { const f = cik(hedef, kok), d = Math.min(a + b - 1e-3, Math.max(Math.abs(a - b) + 1e-3, boy(f))), y = bir(f), x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x)), p = bir(cik(yan, kat(y, ic(yan, y)))); return [top(kok, top(kat(y, x), kat(p, h))), top(kok, kat(y, d))]; };

// kal: kalçanın kayması [y, z]; egim: kalça, bel, göğüs, boyun, baş; yuz: başın yana dönüşü; el: bilek [x, y, z], elY: elin yönü, dirsek: dirseğin baktığı yan; ayak: bilek [x, y, z], ayY: ayağın yönü, diz: dizin baktığı yan. elS, elYS, ayakS: sağ yan (-x) ayrı duracaksa
const AYAK = { ayak: [0.1, -0.912, -0.02], ayY: [0.02, -0.42, 0.9], diz: [0.05, 0, 1] };
const KIYAM = { kal: [0, 0], egim: [0, 0, 0.03, 0.2, 0.38], yuz: 0, el: [0.03, 0.13, 0.17], elY: [-1, -0.05, 0.1], dirsek: [1, -0.5, -0.5], ...AYAK }, TEKBIR = { ...KIYAM, egim: [0, 0, 0, 0.05, 0.1], el: [0.21, 0.5, 0.09], elY: [0, 1, 0.05], dirsek: [1, -0.7, 0.2] }, DOGRUL = { ...KIYAM, el: [0.23, -0.12, 0.03], elY: [0, -1, 0.1] };
// Eğilirken yükün çoğu belin üstündedir: kalça az döner, hırkanın eteği pantolonun üstünde kalır, yırtık gibi durmaz
const RUKU = { kal: [-0.02, -0.12], egim: [0.55, 1.3, 1.54, 1.5, 1.42], yuz: 0, el: [0.14, -0.44, 0.1], elY: [0, -0.9, 0.3], dirsek: [1, 0.1, -0.3], ...AYAK };
const DIZDE = { ayak: [0.09, -0.915, -0.04], ayY: [0.05, -0.16, -1], diz: [0.05, 0, 1] }, SECDE = { kal: [-0.495, 0.31], egim: [0.8, 1.99, 2.5, 2.49, 2.66], yuz: 0, el: [0.19, -0.95, 0.76], elY: [0, -0.05, 1], dirsek: [1, 0.5, -0.5], ...DIZDE };
const OTUR = { kal: [-0.66, -0.02], egim: [0.05, 0.08, 0.08, 0.2, 0.36], yuz: 0, el: [0.12, -0.68, 0.27], elY: [0, -0.25, 1], dirsek: [1, 0.1, -0.6], ...DIZDE }, SAG = { ...OTUR, egim: [0.05, 0.06, 0.06, 0.06, 0.06], yuz: -1.1 }, SOL = { ...SAG, yuz: 1.1 };
/** [duruş, geçiş sn, bekleme sn, adı] */
export const AKIS = [[DOGRUL, 0, 0.6, 'Niyet'], [TEKBIR, 0.8, 0.7, 'Tekbir'], [KIYAM, 0.8, 5, 'Kıyam'], [RUKU, 1.1, 2.6, 'Rükû'], [DOGRUL, 1, 1, 'Kıyam'], [SECDE, 1.6, 2.6, 'Secde'], [OTUR, 1, 0.9, 'Oturuş'], [SECDE, 1, 2.6, 'Secde'], [KIYAM, 1.7, 4, 'Kıyam'], [RUKU, 1.1, 2.6, 'Rükû'], [DOGRUL, 1, 1, 'Kıyam'], [SECDE, 1.6, 2.6, 'Secde'], [OTUR, 1, 0.9, 'Oturuş'], [SECDE, 1, 2.6, 'Secde'], [OTUR, 1, 4.2, 'Oturuş'], [SAG, 0.7, 1.1, 'Selam'], [SOL, 1, 1.1, 'Selam'], [DOGRUL, 1.6, 0.4, 'Selam']];
export const SURE = AKIS.reduce((t, a) => t + a[1] + a[2], 0), KARE = Math.round(SURE * 7);
const ara = (a, b, t) => { const y = {}; for (const k in a) y[k] = Array.isArray(a[k]) ? a[k].map((v, i) => v + (b[k][i] - v) * t) : a[k] + (b[k] - a[k]) * t; return y; };
/** t saniyesindeki duruş ve adı */
export function durus(t) { let u = Math.min(SURE - 1e-6, Math.max(0, t)); for (let i = 0; i < AKIS.length; i++) { const [d, g, b, ad] = AKIS[i]; if (u < g + b) { const k = g && u < g ? u / g : 1; const y = i ? ara(AKIS[i - 1][0], d, k * k * (3 - 2 * k)) : d; return { ...y, ayak: [y.ayak[0], y.ayak[1] + 0.12 * Math.max(0, 1 - Math.abs(y.ayY[2]) / 0.85), y.ayak[2]], ad, bos: true }; } /* diz çökerken ayak parmak ucunda döner: bilek o an yükselir, ayak yere gömülmez */ u -= g + b; } return { ...DOGRUL, ad: 'Selam', bos: true }; }

/** P: eklemlerin durağan yeri (46 kemik). Dönüş: kemik başına [dizey, yer]; köşe = dizey · (köşe - P) + yer */
export function iskelet(P, d) {
  const n = P.length, R = Array(n), J = Array(n), bag = (k, a, r) => { J[k] = top(J[a], uyg(R[a], cik(P[k], P[a]))); R[k] = r || R[a]; }, L = (boy(cik(P[26], P[25])) + boy(cik(P[28], P[26]))) / 0.8432, g = P[6][0] / 0.182, D = v => [v[0], v[1], v[2]];
  const yer = P[29][1] - 0.028 + 1; J[0] = [P[0][0], P[0][1] + d.kal[0] * L, P[0][2] + d.kal[1] * L]; R[0] = don(d.egim[0]); bag(1, 0, don(d.egim[1])); bag(2, 1, don(d.egim[2])); bag(3, 2, don(d.egim[3], d.yuz * 0.4)); bag(4, 3, don(d.egim[4], d.yuz));
  for (const [s, o] of [[1, 5], [-1, 15]]) {   // kollar
    const A = v => [v[0] * s, v[1], v[2]]; bag(o, 2); bag(o + 1, o); const E = s < 0 && d.elS || d.el, el = A(E); el[0] *= g; el[1] = E[1] < -0.9 ? yer - 1 + (E[1] + 1) * L : E[1] < -0.3 ? E[1] * L : E[1] * P[6][1] / 0.404; el[2] = E[2] * L + (s < 0 && E[0] < 0.1 ? 0.035 : 0);
    const [dk, bk] = ek(J[o + 1], el, boy(cik(P[o + 3], P[o + 1])), boy(cik(P[o + 6], P[o + 4])), A(d.dirsek)), ru = cevir(cik(P[o + 3], P[o + 1]), cik(dk, J[o + 1])), ro = cevir(cik(P[o + 6], P[o + 4]), cik(bk, dk)), re = cevir(cik(P[o + 8], P[o + 6]), A(s < 0 && d.elYS || d.elY)); R[o + 1] = ru; bag(o + 2, o + 1); bag(o + 3, o + 1); J[o + 4] = dk; R[o + 4] = ro; bag(o + 5, o + 4); J[o + 6] = bk; R[o + 6] = re; for (const k of [7, 8, 9]) bag(o + k, o + 6);
  }
  for (const [s, o] of [[1, 25], [-1, 30]]) {   // bacaklar ve etek
    const A = v => [v[0] * s, v[1], v[2]]; bag(o, 0); const Y = s < 0 && d.ayakS || d.ayak, ay = A(D(Y)); ay[1] = P[28][1] + (Y[1] + 0.912) * L; ay[2] *= L; const [dz, bl] = ek(J[o], ay, boy(cik(P[o + 1], P[o])), boy(cik(P[o + 3], P[o + 2])), A(d.diz)), ru = cevir(cik(P[o + 1], P[o]), cik(dz, J[o])), ra = cevir(cik(P[o + 3], P[o + 2]), cik(bl, dz)); R[o] = ru; J[o + 1] = J[o + 2] = dz; R[o + 1] = ru; R[o + 2] = ra; J[o + 3] = bl; R[o + 3] = cevir(cik(P[o + 4], P[o + 3]), A(d.ayY)); bag(o + 4, o + 3);
    const e = s > 0 ? 35 : 36; for (const k of [e, e + 2]) { bag(k, 0, ru); bag(k + 4, k, ra); }
  }
  for (const [k, a] of [[43, 11], [44, 21], [45, 21]]) if (P[k]) bag(k, a); for (const k of [43, 44, 45]) if (P[k] && (k > 43 || d.bos)) R[k] = Array(9).fill(0); /* el çantası yere bırakılmıştır; telefon (44) ve çay bardağı (45) yalnız kayıtlı hareketlerde eldedir */ return P.map((_, k) => [R[k] || R[0], J[k] || P[k]]);
}
