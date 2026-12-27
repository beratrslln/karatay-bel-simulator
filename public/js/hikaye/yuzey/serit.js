// Yol boyunca uzanan şerit: köşeleri yuvarlatılmış bir sürüş çizgisi ve onun kesitleri. Kar alanı, küreme aracı ve ambulans aynı şeridi kullanır.
// Yön: bas 0 kuzey (−z), saat yönünde. İleri (sin, −cos), sağ (cos, sin). y: çizgiden sağa uzaklık (m), s: baştan uzaklık (m).
/** Kırık çizgiyi sağa doğru kaydırır (m); her noktanın kendi payı olabilir: [x, z, pay] */
export function kaydir(l, pay = 0) {
  const yon = i => { const a = l[Math.max(0, i)], b = l[Math.min(l.length - 1, i + 1)], u = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / u, (b[1] - a[1]) / u]; };
  return l.map((p, i) => { const a = i ? yon(i - 1) : yon(0), b = i < l.length - 1 ? yon(i) : a, nx = -(a[1] + b[1]), nz = a[0] + b[0], u = Math.hypot(nx, nz) || 1, es = 1 / Math.max(0.6, (-nx * a[1] + nz * a[0]) / u), k = (p[2] ?? pay) * es; return [p[0] + nx / u * k, p[1] + nz / u * k]; });
}
/** Köşeleri r yarıçaplı yayla keser, ds aralıkla örnekler: [[x, z], …] */
export function yuvarla(l, r = 10, ds = 0.25) {
  const P = [l[0]]; for (let i = 1; i < l.length - 1; i++) {
    const a = l[i - 1], b = l[i], c = l[i + 1], u = Math.hypot(b[0] - a[0], b[1] - a[1]), v = Math.hypot(c[0] - b[0], c[1] - b[1]), A = [(b[0] - a[0]) / u, (b[1] - a[1]) / u], B = [(c[0] - b[0]) / v, (c[1] - b[1]) / v], d = Math.acos(Math.min(1, Math.max(-1, A[0] * B[0] + A[1] * B[1]))); if (d < 0.004) { P.push(b); continue; }
    const t = Math.min(Math.max(r, 4) * Math.tan(d / 2), u * 0.49, v * 0.49), n = Math.max(2, Math.ceil(d / 0.05)); for (let k = 0; k <= n; k++) { const q = k / n, x0 = b[0] - A[0] * t, z0 = b[1] - A[1] * t, x1 = b[0] + B[0] * t, z1 = b[1] + B[1] * t; P.push([(1 - q) ** 2 * x0 + 2 * q * (1 - q) * b[0] + q * q * x1, (1 - q) ** 2 * z0 + 2 * q * (1 - q) * b[1] + q * q * z1]); }
  } P.push(l.at(-1));
  const O = [P[0]]; let kal = ds; for (let i = 1; i < P.length; i++) { let [x, z] = P[i - 1]; const u = Math.hypot(P[i][0] - x, P[i][1] - z); let s = kal; while (s <= u) { const t = s / u; O.push([x + (P[i][0] - x) * t, z + (P[i][1] - z) * t]); s += ds; } kal = s - u; } return O;
}
export class Serit {
  /** nokta: ds aralıklı çizgi (yuvarla'nın verdiği) */
  constructor(nokta, ds = 0.25) {
    const n = this.n = nokta.length; this.ds = ds; this.boy = (n - 1) * ds; const X = this.x = new Float64Array(n), Z = this.z = new Float64Array(n), F = this.f = new Float32Array(n * 2); nokta.forEach((p, i) => { X[i] = p[0]; Z[i] = p[1]; });
    for (let i = 0; i < n; i++) { const a = Math.max(0, i - 3), b = Math.min(n - 1, i + 3), dx = X[b] - X[a], dz = Z[b] - Z[a], u = Math.hypot(dx, dz) || 1; F[i * 2] = dx / u; F[i * 2 + 1] = dz / u; }
  }
  /** s, y → dünya. o.bas: şeridin yönü */
  yer(s, y = 0, o = {}) { const q = Math.min(this.n - 1.001, Math.max(0, s / this.ds)), i = Math.floor(q), t = q - i, F = this.f; let fx = F[i * 2] + (F[i * 2 + 2] - F[i * 2]) * t, fz = F[i * 2 + 1] + (F[i * 2 + 3] - F[i * 2 + 1]) * t; const u = Math.hypot(fx, fz) || 1; fx /= u; fz /= u; const uc = s < 0 ? s : s > this.boy ? s - this.boy : 0; o.x = this.x[i] + (this.x[i + 1] - this.x[i]) * t - fz * y + fx * uc; o.z = this.z[i] + (this.z[i + 1] - this.z[i]) * t + fx * y + fz * uc; o.bas = Math.atan2(fx, -fz); return o; }
  /** Dünya → { s, y }. yakin: aramaya başlanacak s (verilmezse bütün çizgi) */
  bul(x, z, yakin = null, o = {}) {
    const { x: X, z: Z, n, f: F, ds } = this; let i0 = 0, i1 = n - 1; if (yakin !== null) { i0 = Math.max(0, Math.floor((yakin - 14) / ds)); i1 = Math.min(n - 1, Math.ceil((yakin + 14) / ds)); } let en = 1e18, k = i0; for (let i = i0; i <= i1; i += 4) { const d = (X[i] - x) ** 2 + (Z[i] - z) ** 2; if (d < en) { en = d; k = i; } } for (let i = Math.max(0, k - 4); i <= Math.min(n - 1, k + 4); i++) { const d = (X[i] - x) ** 2 + (Z[i] - z) ** 2; if (d < en) { en = d; k = i; } }
    const dx = x - X[k], dz = z - Z[k], fx = F[k * 2], fz = F[k * 2 + 1]; o.s = k * ds + dx * fx + dz * fz; o.y = -dx * fz + dz * fx; return o;
  }
  bas(s) { const i = Math.min(this.n - 1, Math.max(0, Math.round(s / this.ds))); return Math.atan2(this.f[i * 2], -this.f[i * 2 + 1]); }
}
