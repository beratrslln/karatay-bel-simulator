import { KARO, G, N, BIRIM } from '../public/js/doseme.js'; export { G }; const PAY = 0.0145; // m: saklanan ile ölçülen arasındaki en büyük fark
/** P: [u, v, yükseklik] kareler → { yer, bas, boy, deger } */
export function sikistir(P) {
  const T = new Map(); for (const [u, v, d] of P) { const i = Math.floor(u / N), j = Math.floor(v / N), k = i * 65536 + j; let t = T.get(k); if (!t) T.set(k, t = { i, j, a: new Float32Array(N * N) }); const s = (u - i * N) * N + (v - j * N); t.a[s] = Math.max(t.a[s], d); }
  const yer = [], bas = [0], boy = [], deger = []; for (const t of [...T.values()].sort((a, b) => a.i - b.i || a.j - b.j)) { yer.push(t.i, t.j); const A = t.a, w = new Uint8Array(N * N), v1 = d => d <= 0 ? 0 : Math.min(254, Math.max(1, Math.round(d / BIRIM))), uy = (v, d) => v === 0 ? d <= 0 : d > 0 && Math.abs(v * BIRIM - d) < PAY;
    for (let u = 0; u < A.length;) { let n = 1; const v = v1(A[u]); while (u + n < A.length && n < 65535 && uy(v, A[u + n])) n++; let m = 0; if (u >= N) while (u + m < A.length && m < 65535 && uy(w[u + m - N], A[u + m])) { w[u + m] = w[u + m - N]; m++; } if (m >= n) { boy.push(m); deger.push(255); u += m; } else { w.fill(v, u, u + n); boy.push(n); deger.push(v); u += n; } } bas.push(boy.length); }
  return { yer: Int16Array.from(yer), bas: Uint32Array.from(bas), boy: Uint16Array.from(boy), deger: Uint8Array.from(deger) };
}
