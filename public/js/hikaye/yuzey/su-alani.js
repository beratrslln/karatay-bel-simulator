// Yerde akan su: 128 × 128 hücrelik yükseklik alanında sığ su (sanal borular yöntemi). Su eğimi okur, çamuru söker, askıya alır, taşır; mazgala akar. Mazgal tıkanınca göllenir.
// Yalnız sayıdır (çizim su-ortu.js); sınamada Node'da çalışır. Yalnız ıslak kutu hesaplanır, kuru yerin bedeli yoktur.
export const N = 128, HU = 0.3, G = 9.81;
const kir = (v, a, b) => Math.min(b, Math.max(a, v));
export class SuAlani {
  /** taban: Float32Array(N×N) zemin kotu (m, yerel); camur: 0…1 kir örtüsü (Float32Array) ; mazgal: [{ x, z, tikali }] hücre koordinatı */
  constructor({ taban, camur, mazgal = [] }) {
    this.b = taban; this.camur = camur; this.mazgal = mazgal.map(m => ({ tikali: 0, alinan: 0, ...m })); const n = N * N; this.h = new Float32Array(n); this.aski = new Float32Array(n); this.nem = new Float32Array(n); this.fx = new Float32Array(n); this.fz = new Float32Array(n); this.vx = new Float32Array(n); this.vz = new Float32Array(n); this.ta = new Float32Array(n); this.kutu = [N, N, -1, -1]; this.art = 0; this.toplam0 = camur.reduce((a, v) => a + v, 0); this.giren = 0; this.cikan = 0;
  }
  _genis(i, j, r = 2) { const k = this.kutu; if (i - r < k[0]) k[0] = Math.max(1, i - r); if (j - r < k[1]) k[1] = Math.max(1, j - r); if (i + r > k[2]) k[2] = Math.min(N - 2, i + r); if (j + r > k[3]) k[3] = Math.min(N - 2, j + r); }
  /** Yerel metre → hücre */
  hucre(x, z) { return [x / HU + N / 2 - 0.5, z / HU + N / 2 - 0.5]; }
  /** Yumuşak okuma. ad: 'h' | 'camur' | 'b' | 'nem' … */
  oku(ad, x, z) { const A = this[ad], u = kir(x / HU + N / 2 - 0.5, 0, N - 1.001), v = kir(z / HU + N / 2 - 0.5, 0, N - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * N + i; return (A[k] * (1 - a) + A[k + 1] * a) * (1 - b) + (A[k + N] * (1 - a) + A[k + N + 1] * a) * b; }
  /** Tazyikli suyun yere vurması: (x, z) yer, (dx, dz) gidiş yönü (birim), q: m³/sn, guc: 0…1 vuruşun sertliği */
  vur(x, z, dx, dz, q, guc, dt) {
    const [u, v] = this.hucre(x, z), R = 2.6, Y = 8; let t = 0; for (let j = Math.ceil(v - R); j <= v + R; j++) for (let i = Math.ceil(u - R); i <= u + R; i++) { const d = Math.hypot(i - u, j - v); if (d < R) t += (1 - d / R) ** 2; } if (!t) return 0; let sok = 0; for (let j = Math.ceil(v - Y); j <= v + Y; j++) for (let i = Math.ceil(u - Y); i <= u + Y; i++) {
      if (i < 2 || j < 2 || i > N - 3 || j > N - 3) continue; const k = j * N + i, ex = i - u, ez = j - v, bo = ex * dx + ez * dz, yn = -ex * dz + ez * dx, d = Math.hypot(ex, ez); if (d < R) { const w = (1 - d / R) ** 2 / t; this.h[k] += w * q * dt / (HU * HU); this.giren += w * q * dt; } const e = Math.hypot((bo - 1.8) / 1.8, yn), w = kir(1.35 - e / 2.9, 0, 1) * guc; /* yelpaze: 2 m en, gidiş yönünde uzun */ if (w > 0) { const s = Math.min(this.camur[k], w * dt * 5.2 * (0.4 + 0.6 * this.camur[k])); this.camur[k] -= s; this.aski[k] += s; sok += s; const it = w * dt * 9; this.fx[k] += dx * it * (this.h[k] + 0.004) * 0.9; this.fz[k] += dz * it * (this.h[k] + 0.004) * 0.9; this.nem[k] = 1; } this._genis(i, j); } return sok;
  }
  /** Dışarıdan su: hortum kaçağı, dolu kova */
  ekle(x, z, m3) { const [u, v] = this.hucre(x, z), i = kir(Math.round(u), 2, N - 3), j = kir(Math.round(v), 2, N - 3); this.h[j * N + i] += m3 / (HU * HU); this.giren += m3; this._genis(i, j); }
  adim(dt) { this.art = Math.min(0.09, this.art + dt); const S = 1 / 48; while (this.art >= S) { this.art -= S; this._adim(S); } this._kuru(dt); }
  _adim(dt) {
    const [i0, j0, i1, j1] = this.kutu; if (i1 < i0) return; const { h, b, fx, fz, vx, vz, aski, ta, camur, nem } = this, am = this._m ||= new Float32Array(N * N), g = G * dt, gh = g / HU, gs = g * 0.00042, on = 1 + 0.25 * dt, S = dt / HU;   // fx: i→i+1 arası akı (m²/sn), fz: j→j+1
    const aki = (F, k, q) => { const h1 = h[k], h2 = h[q]; if (h1 === 0 && h2 === 0) { F[k] = 0; return; } const b1 = b[k], b2 = b[q], y = b1 + h1, y2 = b2 + h2, d = (y > y2 ? y : y2) - (b1 > b2 ? b1 : b2); if (d < 0.0003) { F[k] = 0; return; } const e = F[k], f = (e + gh * d * (y - y2)) / (on + gs * (e < 0 ? -e : e) / (d * d * Math.cbrt(d))), u = d * 2.4; F[k] = f > u ? u : f < -u ? -u : f; };
    for (let j = j0; j <= j1; j++) for (let k = j * N + i0, e = j * N + i1; k <= e; k++) { aki(fx, k, k + 1); aki(fz, k, k + N); }
    // hiçbir hücre elindekinden çok veremez
    for (let j = j0; j <= j1; j++) for (let k = j * N + i0, e = j * N + i1; k <= e; k++) { const R = fx[k], L = fx[k - 1], D = fz[k], U = fz[k - N], a = (R > 0 ? R : 0) + (L < 0 ? -L : 0) + (D > 0 ? D : 0) + (U < 0 ? -U : 0); if (a * S > h[k]) { const r = h[k] / (a * S); if (R > 0) fx[k] = R * r; if (L < 0) fx[k - 1] = L * r; if (D > 0) fz[k] = D * r; if (U < 0) fz[k - N] = U * r; } }
    let a0 = N, b0 = N, a1 = -1, b1 = -1; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const k = j * N + i, L = fx[k - 1], R = fx[k], U = fz[k - N], D = fz[k], h0 = h[k]; if (h0 === 0 && L === 0 && R === 0 && U === 0 && D === 0 && aski[k] === 0) { ta[k] = am[k] = vx[k] = vz[k] = 0; continue; } const c = h0 > 1e-5 ? aski[k] / h0 : 0; let y = h0 + (L - R + U - D) * S; if (y < 1e-5) y = 0; // askıdaki çamur suyla gider
      let m = aski[k]; m -= ((R > 0 ? R : 0) + (L < 0 ? -L : 0) + (D > 0 ? D : 0) + (U < 0 ? -U : 0)) * S * c; if (L > 0 && h[k - 1] > 1e-5) m += L * S * aski[k - 1] / h[k - 1]; if (R < 0 && h[k + 1] > 1e-5) m -= R * S * aski[k + 1] / h[k + 1]; if (U > 0 && h[k - N] > 1e-5) m += U * S * aski[k - N] / h[k - N]; if (D < 0 && h[k + N] > 1e-5) m -= D * S * aski[k + N] / h[k + N]; ta[k] = y; const d = (h0 + y) / 2 + 0.002, X = vx[k] = (L + R) / 2 / d, Z = vz[k] = (U + D) / 2 / d, v = Math.sqrt(X * X + Z * Z);
      if (y > 0.0004) { nem[k] = 1; const s = Math.min(camur[k], dt * 0.75 * kir(v - 0.1, 0, 0.9) * Math.min(1, y * 90)); camur[k] -= s; m += s; const c1 = v < 0.045 ? m * dt * 0.16 : 0; if (camur[k] < 0.13) camur[k] = Math.min(0.13, camur[k] + c1 * 0.5); m -= c1; if (i < a0) a0 = i; if (i > a1) a1 = i; if (j < b0) b0 = j; if (j > b1) b1 = j; } else if (y > 0 || m > 0) { if (camur[k] < 0.13) camur[k] = Math.min(0.13, camur[k] + m * dt * 0.15); m -= m * dt * 0.3;   // askıda kalan ince bir film olur, yeniden çamur olmaz
        if (m < 1e-6) m = 0; if (i < a0) a0 = i; if (i > a1) a1 = i; if (j < b0) b0 = j; if (j > b1) b1 = j; } am[k] = m > 0 ? m : 0;
    }
    for (let j = j0; j <= j1; j++) { const p = j * N + i0, q = j * N + i1 + 1; h.set(ta.subarray(p, q), p); aski.set(am.subarray(p, q), p); }
    // mazgallar yutar; tıkanınca yalnız sızar
    for (const M of this.mazgal) { const o = M.ac ?? (1 - M.tikali), i = Math.round(M.x), j = Math.round(M.z); M.alinan = 0; for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { const k = (j + q) * N + i + p, v = Math.min(h[k], h[k] * dt * 9 * o + (h[k] > 0 ? dt * 0.05 * o : 0) + dt * 0.0004 * (h[k] > 0 ? 1 : 0)); if (v > 0) { const c = h[k] > 1e-6 ? v / h[k] : 1; aski[k] *= 1 - c; h[k] -= v; M.alinan += v * HU * HU; } } this.cikan += M.alinan; M.akis = (M.akis || 0) * 0.94 + M.alinan / dt * 0.06; M.gol = (M.gol || 0) * 0.94 + h[j * N + i] * 0.06; }
    if (a1 < 0) { this.kutu = [N, N, -1, -1]; fx.fill(0); fz.fill(0); } else this.kutu = [Math.max(1, a0 - 2), Math.max(1, b0 - 2), Math.min(N - 2, a1 + 2), Math.min(N - 2, b1 + 2)];
  }
  /** İnce su zamanla sızar, yer nemli kalır; nem yavaş çekilir */
  _kuru(dt) { const [i0, j0, i1, j1] = this.kutu, s = dt * 0.000012; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * N + i; if (h0(this.h[k])) this.h[k] = Math.max(0, this.h[k] - s); } }
  /** Bölgenin temizliği 0…1. maske: Uint8Array(N×N), no: bölge numarası */
  temiz(maske, no) { let t = 0, n = 0; for (let k = 0; k < N * N; k++) if (maske[k] === no) { n++; t += this.camur[k] < 0.16 ? 1 : 0.35 * (1 - this.camur[k]); } return n ? t / n : 1; }
  /** Alandaki su (m³) */
  get su() { let t = 0; for (const v of this.h) t += v; return t * HU * HU; }
}
const h0 = v => v > 0 && v < 0.004;
