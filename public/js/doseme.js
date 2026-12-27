// Yapıların önündeki döşeme: taş, basamak, çim ve sahalar arazinin üstünde durur; kişi araziye bassaydı ayağı içine gömülürdü.
// veri/doseme.bin (araclar/doseme-uret.mjs): 64 m'lik karolar, 25 cm'lik kareler, araziden yükseklik 2 cm'lik basamaklarla. 255: üst satırın aynısı. Karo ilk basıldığında açılır, son 24 karo bellekte kalır.
export const KARO = 64, G = 0.25, N = KARO / G, BIRIM = 0.02;
export class Doseme {
  constructor({ yer, bas, boy, deger }) { this.yer = new Map(); for (let i = 0; i < yer.length / 2; i++) this.yer.set(yer[i * 2] * 65536 + yer[i * 2 + 1], i); this.bas = bas; this.boy = boy; this.deger = deger; this.acik = new Map(); this.son = null; this.sonK = NaN; }
  _ac(k) {
    let a = this.acik.get(k); if (a !== undefined) return a; const i = this.yer.get(k); if (i === undefined) return null; a = new Uint8Array(N * N); let u = 0; for (let j = this.bas[i]; j < this.bas[i + 1]; j++) { const n = this.boy[j], v = this.deger[j]; if (v === 255) for (let q = u; q < u + n; q++) a[q] = a[q - N]; else if (v) a.fill(v, u, u + n); u += n; }
    if (this.acik.size >= 24) this.acik.delete(this.acik.keys().next().value); this.acik.set(k, a); return a;
  }
  /** Karenin ham değeri (0: döşeme yok) */
  kare(u, v) { const k = (u >> 8) * 65536 + (v >> 8); if (k !== this.sonK) { this.son = this._ac(k); this.sonK = k; } return this.son ? this.son[(u & 255) * N + (v & 255)] : 0; }
  /** (x, z)'deki döşemenin araziden yüksekliği (m); döşeme yoksa 0. Düz döşemede kareler arası yumuşatılır (2 cm'lik basamak ayağı titretmesin), basamak ve kenar keskin kalır */
  pay(x, z) {
    const u = Math.floor(x / G), v = Math.floor(z / G), c = this.kare(u, v); if (!c) return 0; const fx = x / G - u - 0.5, fz = z / G - v - 0.5, i = fx < 0 ? -1 : 1, j = fz < 0 ? -1 : 1, a = Math.abs(fx), b = Math.abs(fz), s = q => q && Math.abs(q - c) < 4 ? q : c;
    const p = s(this.kare(u + i, v)), q = s(this.kare(u, v + j)), r = s(this.kare(u + i, v + j)); return ((c * (1 - a) + p * a) * (1 - b) + (q * (1 - a) + r * a) * b) * BIRIM;
  }
}
/** Yürüyen kişinin zemini: z0 (yollar ve kaldırımlar) ile döşemenin yükseği. taban(x, z): döşemenin ölçüldüğü arazi. .yol .ham .yuzey .yumusak aynen kalır: araba, kar ve sahne kamerası eskisi gibi okur. .dose: döşeme payı içinde */
export function doseliZemin(D, z0, taban) { if (!D || z0.dose) return z0; return Object.assign((x, z) => { const y = z0(x, z), d = D.pay(x, z); return d ? Math.max(y, taban(x, z) + d) : y; }, { yol: z0.yol, ham: z0.ham || z0, yuzey: z0.yuzey, yumusak: z0.yumusak || z0, dose: D }); }
