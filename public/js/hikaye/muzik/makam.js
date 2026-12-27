// Makam perdeleri ve nota yazısı. Perdeler karardan sent olarak, icradaki yerlerindedir; eşit aralıklı piyano perdesi kullanılmaz.
// Harfler: K kaba karar, Y I r pesler, R yeden, D karar, S 2., Ç 3., N 4., H 5., A 6. (E: tiz 6.), G 7., B sabanın alçak tiz kararı, M tiz karar, T V X Z tizin 2. 3. 4. 5. derecesi
const kur = (S, Ç, N, H, A, G, ek = {}) => ({ K: -1200, Y: N - 1200, I: H - 1200, r: G - 1200 > -150 ? -204 : G - 1200, R: -90, D: 0, S, Ç, N, H, A, E: 862, G, B: 1108, M: 1200, T: S + 1200, V: Ç + 1200, X: N + 1200, Z: H + 1200, ...ek });
export const MAKAM = {
  ussak: kur(148, 294, 498, 702, 792, 996, { E: 852 }), huseyni: kur(156, 294, 498, 702, 862, 996, { A: 862 }), hicaz: kur(116, 380, 498, 702, 792, 996, { E: 880, R: -204 }), saba: kur(150, 294, 398, 702, 792, 996, { T: 1314 }),
  segah: kur(113, 317, 498, 702, 815, 1087, { r: -204, R: -106 }), kurdi: kur(90, 294, 498, 702, 792, 996), nihavent: kur(204, 294, 498, 702, 792, 996, { R: -100, E: 1088 }), rast: kur(204, 384, 498, 702, 906, 996, { E: 1086, R: -114, r: -294 }), karcigar: kur(150, 294, 498, 610, 880, 996), cargah: kur(204, 384, 498, 702, 906, 1088, { R: -112, r: -294, E: 906 })
};
/** "D3 H2* | A2 H1 N4" → [{ c, t, u, bag, … }] vuruş cinsinden. *: üst perdeden çarpma, <: alttan kayarak, ~: şişen nefes, ^: tril ya da tarama, ': sonda hıçkırık, !: vurgu, /: yeni nefes, -: sus, |: yalnız göz için */
export function oku(s, P = MAKAM.ussak) {
  const L = [], ust = c => { let e = 1e9; for (const k in P) if (P[k] > c + 60 && P[k] < e && k !== 'E' && k !== 'B') e = P[k]; return Math.min(204, e - c); }; let t = 0, bag = 0;
  for (const m of s.matchAll(/([KYIrRDSÇNHAEGBMTVXZ-])([\d.]+)([*<~^'!]*)|(\/)/g)) { if (m[4]) { bag = 0; continue; } const u = +m[2], i = m[3]; if (m[1] === '-') bag = 0; else { const n = { c: P[m[1]], t, u, bag }; if (i.includes('*')) n.carp = ust(n.c); if (i.includes('<')) n.kay = 1; if (i.includes('~')) n.sis = 0.22; if (i.includes('^')) n.tril = ust(n.c); if (i.includes("'")) n.hic = ust(n.c); if (i.includes('!')) n.vur = 1; L.push(n); bag = 1; } t += u; }
  L.boy = t; return L;
}
/** "K I D" → [-1200, -498, 0] */
export const perdeler = (s, P = MAKAM.ussak) => typeof s === 'string' ? s.trim().split(/\s+/).map(h => P[h]) : s;
