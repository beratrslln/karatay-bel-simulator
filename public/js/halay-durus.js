// Bosna meydanının duruşları: halay, sandalyede oturma, davul ve zurna çalma. İskeleti namaz-durus.js çözer; sivil-isci.js hareket dokusunun sonuna ekler. DOM ve three bilmez.
// Sağ yan -x'tir (elS, ayakS). Halay sekiz vuruştur: dört vuruş sağa yürünür, sonra iki diz sırayla kalkar.
const { PI, sin, cos, abs, max, min } = Math, yum = u => { u = max(0, min(1, u)); return u * u * (3 - 2 * u); };
export const VURUS = 0.6, HALAY_SURE = VURUS * 8, YOL = 0.64;   // sn; bir turda sağa gidilen yol (m)
const DUZ = { kal: [0, 0], egim: [0, 0, 0.02, 0.02, 0.03], yuz: 0, el: [0.23, -0.12, 0.03], elY: [0, -1, 0.1], dirsek: [1, -0.7, 0.2], ayak: [0.1, -0.912, -0.02], ayY: [0.02, -0.42, 0.9], diz: [0.05, 0, 1] };
const tepe = (b, a) => b > a && b < a + 1 ? sin((b - a) * PI) : 0;
export function halayDurus(t) {
  const b = (t / VURUS % 8 + 8) % 8, ac = tepe(b, 0) + tepe(b, 2), sag = tepe(b, 4) || tepe(b, 5) * 0, sol = tepe(b, 6), yay = abs(sin(b * PI)), kol = 0.035 * cos(b * PI);
  return { ...DUZ, kal: [-0.035 * yay - 0.012, 0], egim: [0.02, 0.01, 0, -0.02, -0.02], yuz: 0.16 * sin(b * PI / 4), el: [0.4, 0.1 + kol, 0.17], elY: [0.5, 0.25, 1], dirsek: [0.35, -1, -0.5], ayak: [0.1 + 0.05 * ac, -0.912 + 0.05 * ac + 0.33 * sol, -0.02 + 0.24 * sol], ayakS: [0.1 + 0.05 * ac, -0.912 + 0.33 * sag, -0.02 + 0.24 * sag], diz: [0.08, 0.1, 1] };
}
/** Halayın başından beri sağa gidilen yol (m); her oyuncuda aynı saatten hesaplanır */
export const halayYol = t => { const n = Math.floor(t / HALAY_SURE), b = (t - n * HALAY_SURE) / VURUS; return YOL * (n + yum(b / 4)); };
export const OTUR_SURE = 8;
export function oturDurus(t) {
  const u = (t % OTUR_SURE + OTUR_SURE) % OTUR_SURE, k = yum((u - 3) / 0.9) * (1 - yum((u - 5) / 0.9)), kar = (a, b) => a.map((v, i) => v + (b[i] - v) * k);
  return { ...DUZ, kal: [-0.47, -0.04], egim: [-0.1, -0.04, 0.04, 0.08, 0.06 - 0.12 * k], yuz: 0.35 * sin(u / OTUR_SURE * 2 * PI), el: [0.13, -0.32, 0.26], elY: [0, -0.3, 1], elS: kar([0.13, -0.32, 0.26], [0.02, 0.1, 0.2]), elYS: kar([0, -0.3, 1], [0.2, 0.7, 0.4]), dirsek: [1, -0.4, -0.6], ayak: [0.12, -0.912, 0.34], ayY: [0.05, -0.42, 0.9], diz: [0.12, 0.7, 1] };
}
export const DAVUL_SURE = VURUS * 4, ZURNA_SURE = VURUS * 4;
const DUM = [0, 1.5, 2], TEK = [1, 3, 3.5], vur = (b, L) => { let g = 0; for (const v of L) for (const d of [b - v, b - v - 4, b - v + 4]) g = max(g, d >= -0.35 && d < 0 ? 1 + d / 0.35 * 0.2 : d >= 0 && d < 0.3 ? 0.2 * d : 0, d > -0.35 && d < 0 ? 1 - (d + 0.35) / 0.35 : 0); return g; };
/** Davulun boynuzdan asıldığı duruş: sağ el tokmak, sol el çubuk */
export function davulDurus(t) { const b = (t / VURUS % 4 + 4) % 4; return { ...DUZ, kal: [-0.02 - 0.02 * abs(sin(b * PI)), 0], egim: [-0.03, 0, 0.05, 0.1, 0.1], yuz: 0.2 * sin(b * PI / 2), el: [0.3, 0.06 + 0.08 * vur(b, TEK), 0.27], elS: [0.38 + 0.07 * vur(b, DUM), 0.05 + 0.2 * vur(b, DUM), 0.27], elY: [-0.4, 0.1, 1], dirsek: [1, -0.6, -0.3] }; }
export function zurnaDurus(t) { const b = (t / VURUS % 4 + 4) % 4, s = 0.05 * sin(b * PI / 2); return { ...DUZ, kal: [-0.015 * abs(sin(b * PI)), 0], egim: [-0.04, -0.03, -0.02, -0.08 + s, -0.1 + s], yuz: 0.1 * sin(b * PI / 2), el: [-0.01, 0.44 + s, 0.33], elS: [-0.01, 0.46 + s, 0.24], elY: [-0.9, 0.3, 0.3], dirsek: [1, -0.6, 0.2] }; }
/** Hareket dokusuna eklenenler: ad, süre, kare sayısı, duruş */
export const EK_HAREKET = [['halay', HALAY_SURE, 48, halayDurus], ['sandalye', OTUR_SURE, 40, oturDurus], ['davulCal', DAVUL_SURE, 24, davulDurus], ['zurnaCal', ZURNA_SURE, 12, zurnaDurus]];
