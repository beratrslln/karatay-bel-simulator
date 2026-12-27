// Doku yerleşimi: üretim aracı doku koordinatını, boyacı da resmi buradan alır. Ölçüler metre; 1 metre = 1024 piksel (tam boy)
export const DOKU_EN = 2, DOKU_BOY = 1.25;
/** x0, y0: levhadaki köşe; u0, v0: parçanın kendi başlangıcı; o: ölçek; dik: parça yan yatırılır */
export const LEVHA = {
  arka: { x: 0.004, y: 0.004, en: 0.616, boy: 0.667, u: -0.308, v: 0.892 },      // yelek arkası: u = 0 sırt ortası, v = yerden yükseklik
  on: { x: 0.624, y: 0.004, en: 0.616, boy: 0.667, u: -0.308, v: 0.892 },        // yelek önü
  bacak: { x: 1.248, y: 0.004, en: 0.572, boy: 0.94, u: -0.286, v: 0.06 },      // u = 0 dış yan, -0.14 ön, +0.14 arka
  kol: { x: 0.004, y: 0.672, en: 0.64, boy: 0.44, u: -0.1, v: -0.22, dik: 1 },  // boy ekseni yatay: x = kol boyunca, y = çevre
  govde: { x: 0.652, y: 0.672, en: 0.57, boy: 0.36, u: -0.57, v: 0.82, o: 0.5 }, // montun gövdesi yarı ayrıntıda: çoğu yeleğin altında
  yaka: { x: 0.652, y: 1.04, en: 0.63, boy: 0.135, u: -0.005, v: -0.004 }
};
/** Parçanın (u, v) yeri → levha (metre) */
export function levhaYeri(L, u, v) { const o = L.o || 1; return L.dik ? [L.x + (v - L.u) * o, L.y + (u - L.v) * o] : [L.x + (u - L.u) * o, L.y + (v - L.v) * o]; }
export const PARCA = { mont: 0, yelek: 1, pantolon: 2, yaka: 3, boyunluk: 4, bere: 5, eldiven: 6, bileklik: 7, bot: 8, taban: 9, bagcik: 10, halka: 11, ten: 12, telsiz: 13 };
/** Yeleğin bantları: [alt, üst] yükseklik (m) ve omuz bantlarının iç, dış kenarı */
export const BANT = { yatay: [[0.945, 0.995], [1.075, 1.125]], dik: [0.098, 0.148] };
