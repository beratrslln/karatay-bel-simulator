// Arazi ızgarası: yükseklik okuma. Arayüz ve işçi (worker) ortak kullanır; üçgenleme ekrandaki ağla birebir aynıdır.
export function yukseklikOku(g, a, x, z) {
  const u = Math.min(g.nx - 1e-6, Math.max(0, (x - g.x0) / g.adim)), v = Math.min(g.nz - 1e-6, Math.max(0, (z - g.z0) / g.adim));
  const i = u | 0, j = v | 0, s = u - i, t = v - j, o = j * (g.nx + 1) + i, A = a[o], C = a[o + 1], D = a[o + g.nx + 1], E = a[o + g.nx + 2];
  return (s + t < 1 ? A + (C - A) * s + (D - A) * t : E + (D - E) * (1 - s) + (C - E) * (1 - t)) * 0.1;
}
/** Sık ağlı yerler (yerleşke, Akyokuş): kaba karelerin yerine geçer. Yükseklik santimetre tutulur (dizi: Int16) */
export const yamalar = arazi => (arazi.yama ? arazi.meta.YAMA || [] : []).map(y => ({ ...y, d: arazi.yama.subarray(y.bas, y.bas + (y.nx + 1) * (y.nz + 1)) }));
export const icinde = (g, x, z) => x >= g.x0 && z >= g.z0 && x <= g.x0 + g.nx * g.adim && z <= g.z0 + g.nz * g.adim;
export function yukseklikci(arazi) {
  const { MER, ORT, UZK } = arazi.meta, Y = yamalar(arazi);
  return (x, z) => { for (let i = 0; i < Y.length; i++) if (icinde(Y[i], x, z)) return yukseklikOku(Y[i], Y[i].d, x, z) * 0.1; return kaba(x, z); };
  function kaba(x, z) { return icinde(MER, x, z) ? yukseklikOku(MER, arazi.merkez, x, z) : icinde(ORT, x, z) ? yukseklikOku(ORT, arazi.orta, x, z) : yukseklikOku(UZK, arazi.uzak, x, z); }
}
