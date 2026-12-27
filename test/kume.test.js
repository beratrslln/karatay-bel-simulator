// Görünmeyeni çizmeme (kume.js): atılan hiçbir şey görünür olmamalı.
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { KS, HS, koseDiz, kumele, kaydir, parcala, yapiKumele, sirtDonuk, isigaBakar, isiktanDonuk, disarida, Ufuk } from '../public/js/kume.js';

let t = 7; const r = () => (t = t * 16807 % 2147483647) / 2147483647;
/** kutu: dışa bakan 12 üçgen; alt: tabanı da olsun */
const kutu = (P, I, x, y, z, a, b, c, alt = true, ters = false) => { const K = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]].map(k => [x + k[0] * a, y + k[1] * b, z + k[2] * c]); for (const [i, j, k, l, tb] of [[0, 3, 2, 1], [4, 5, 6, 7], [0, 4, 7, 3], [1, 2, 6, 5], [3, 7, 6, 2], [0, 1, 5, 4, 1]]) { if (tb && !alt) continue; const n = P.length / 3; for (const q of [i, j, k, l]) P.push(...K[q]); ters ? I.push(n, n + 2, n + 1, n, n + 3, n + 2) : I.push(n, n + 1, n + 2, n, n + 2, n + 3); } };
const normal = (P, i, k) => { const [a, b, c] = [0, 1, 2].map(e => i[k + e] * 3), u = [0, 1, 2].map(e => P[b + e] - P[a + e]), v = [0, 1, 2].map(e => P[c + e] - P[a + e]); return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; };
const anahtar = (i, k) => [i[k], i[k + 1], i[k + 2]].join();
function sehir(n) { const P = [], I = []; for (let k = 0; k < n; k++) kutu(P, I, r() * 400 - 200, 0, r() * 400 - 200, 4 + r() * 20, 3 + r() * 20, 4 + r() * 20); return { p: Float32Array.from(P), i: Uint32Array.from(I) }; }
const bol = { hucreSay: 16, hucre: (x, z) => Math.max(0, Math.min(3, Math.floor(z / 100 + 2))) * 4 + Math.max(0, Math.min(3, Math.floor(x / 100 + 2))) };

test('kümeleme üçgenleri değiştirmez, tablolar bütün dizini boşluksuz kaplar', () => {
  const { p, i } = sehir(120), q = kumele({ p, adim: 3, i, ...bol, sinif: a => a % 5 === 0 ? 1 : 0 }), say = l => { const m = new Map(); for (let k = 0; k < l.length; k += 3) m.set(anahtar(l, k), (m.get(anahtar(l, k)) || 0) + 1); return m; };
  assert.deepEqual([...say(q.i)].sort(), [...say(i)].sort()); let son = 0; for (let k = 0; k < q.k.length; k += KS) { assert.equal(q.k[k], son); son += q.k[k + 1]; } assert.equal(son, i.length); let kume = 0; for (let h = 0; h < q.h.length; h += HS) { assert.equal(q.h[h], kume); kume += q.h[h + 1]; assert.ok(q.h[h + 2] >= q.h[h] && q.h[h + 2] <= kume); } assert.equal(kume, q.k.length / KS);
  for (let h = 0; h < q.h.length; h += HS) for (let k = q.h[h]; k < q.h[h] + q.h[h + 1]; k++) for (let a = q.k[k * KS]; a < q.k[k * KS] + q.k[k * KS + 1]; a++) { assert.equal(q.i[a - a % 3] % 5 === 0, k >= q.h[h + 2]); for (let e = 0; e < 3; e++) { const v = p[q.i[a] * 3 + e]; assert.ok(v >= q.k[k * KS + 2 + e] - 1e-3 && v <= q.k[k * KS + 5 + e] + 1e-3 && v >= q.h[h + 3 + e] - 1e-3 && v <= q.h[h + 6 + e] + 1e-3); } }
});
test('göze ya da ışığa göre elenen kümede yüzü dönük tek üçgen bile yoktur', () => {
  const { p, i } = sehir(150), q = kumele({ p, adim: 3, i, ...bol }); let elenen = 0, top = 0;
  for (let b = 0; b < 60; b++) { const g = [r() * 600 - 300, r() * 90, r() * 600 - 300], l = Math.hypot(...g) || 1, L = g.map(v => v / l); for (let k = 0; k < q.k.length; k += KS) { const s = sirtDonuk(q.k, k, ...g), a = isigaBakar(q.k, k, ...L), d = isiktanDonuk(q.k, k, ...L); top++; if (s) elenen++; for (let u = q.k[k]; u < q.k[k] + q.k[k + 1]; u += 3) { const n = normal(p, q.i, u), A = q.i[u] * 3; if (s) assert.ok(n[0] * (g[0] - p[A]) + n[1] * (g[1] - p[A + 1]) + n[2] * (g[2] - p[A + 2]) <= 1e-3); const h = n[0] * L[0] + n[1] * L[1] + n[2] * L[2]; if (a) assert.ok(h > 0); if (d) assert.ok(h < 0); } } }
  assert.ok(elenen > top * 0.25, 'eleme işe yarıyor: ' + elenen + ' / ' + top);
});
test('ufkun gizlediği kutunun hiçbir noktasını göz göremez', () => {
  const bina = Array.from({ length: 260 }, () => { const x = r() * 500 - 250, z = r() * 500 - 250, a = r() * 3, g = 4 + r() * 14, d = 4 + r() * 14, c = Math.cos(a), s = Math.sin(a); return { n: [[-g, -d], [g, -d], [g, d], [-g, d]].map(([u, v]) => [x + u * c - v * s, z + u * s + v * c]), h: 4 + r() * 18 }; }), kesen = (a, b, p, q) => { const ex = q[0] - p[0], ez = q[1] - p[1], dx = b[0] - a[0], dz = b[2] - a[2], D = dx * ez - dz * ex; if (Math.abs(D) < 1e-9) return null; const s = ((p[0] - a[0]) * ez - (p[1] - a[2]) * ex) / D, w = ((p[0] - a[0]) * dz - (p[1] - a[2]) * dx) / D; return w >= 0 && w <= 1 && s > 0 && s < 1 ? s : null; };
  const icinde = (n, x, z) => { let c = false; for (let i = 0, j = n.length - 1; i < n.length; j = i++) if (n[i][1] > z !== n[j][1] > z && x < (n[j][0] - n[i][0]) * (z - n[i][1]) / (n[j][1] - n[i][1]) + n[i][0]) c = !c; return c; }; let gizli = 0;
  for (let b = 0; b < 12; b++) {
    const g = [r() * 300 - 150, b % 3 ? 1.7 : 1 + r() * 12, r() * 300 - 150]; if (bina.some(k => icinde(k.n, g[0], g[2]))) continue; const U = new Ufuk(); U.temizle(...g); for (const k of bina) U.ekle(k.n.flat(), 0, 4, k.h);
    for (let d = 0; d < 250; d++) { const a = r() * 6.283, u = 380 + r() * 300, x = g[0] + Math.cos(a) * u, z = g[2] + Math.sin(a) * u, K = [x, 0, z, x + 2 + r() * 30, r() * 25, z + 2 + r() * 30]; if (!U.gizli(...K)) continue; gizli++;
      for (let e = 0; e < 24; e++) { const h = [0, 1, 2].map(q => K[q] + (K[q + 3] - K[q]) * (e < 8 ? e >> q & 1 : r())); const kapali = bina.some(k => k.n.some((p, i) => { const s = kesen(g, h, p, k.n[(i + 1) % 4]); return s !== null && g[1] + (h[1] - g[1]) * s <= k.h + 1e-6; })); assert.ok(kapali, `göz ${g} hedef ${h}`); } }
  }
  assert.ok(gizli > 300, 'ufuk işe yarıyor: ' + gizli);
});
test('kapalı parça yalnız deliksiz ve dışa bakan kabuktur', () => {
  const bak = f => { const P = [], I = []; f(P, I); return parcala(Float32Array.from(P), 3, I); }; let q = bak((P, I) => { kutu(P, I, 0, 0, 0, 2, 3, 4); kutu(P, I, 10, 0, 0, 1, 1, 1); }); assert.deepEqual([...q.kapali], [1, 1]); assert.ok(Math.abs(q.x[1] - 10.5) < 1e-3);
  assert.deepEqual([...bak((P, I) => kutu(P, I, 0, 0, 0, 2, 3, 4, false)).kapali], [0]); assert.deepEqual([...bak((P, I) => kutu(P, I, 0, 0, 0, 2, 3, 4, true, true)).kapali], [0]);
  const P = [], I = []; kutu(P, I, 0, 0, 0, 2, 3, 4); kutu(P, I, 30, 0, 0, 2, 3, 4, false); const g = [500, 200, 300], el = s => { const k = yapiKumele(Float32Array.from(P), Uint16Array.from(I), s); let n = 0; for (let a = 0; a < k.k.length; a += KS) if (sirtDonuk(k.k, a, ...g)) n += k.k[a + 1] / 3; return n; }; assert.equal(el(false), 6, 'kapalı kutunun arkadaki üç yüzü elenir, açık kutu bütün kalır'); assert.equal(el(true), 0);
});
test('küçük parçalar kendi boylarına göre ayrı kümelenir', () => {
  const P = [], I = []; for (let k = 0; k < 60; k++) { const b = 0.1 * 1.12 ** k / 2; kutu(P, I, k * 3 % 90, 0, k * 7 % 90, b, b, b); } const p = Float32Array.from(P), q = yapiKumele(p, Uint16Array.from(I), false); let ayri = new Set();
  for (let k = 0; k < q.k.length; k += KS) { ayri.add(q.k[k + 13]); for (let u = q.k[k]; u < q.k[k] + q.k[k + 1]; u++) { const n = Math.floor(q.i[u] / 24), boy = 0.1 * 1.12 ** n / 2 * Math.sqrt(3); assert.ok(boy <= q.k[k + 13] + 0.01, `parça ${boy} m, küme ${q.k[k + 13]} m`); } }
  assert.ok(ayri.size >= 5); assert.equal(kumele({ p, adim: 3, i: Uint16Array.from(I) }).k[13], Math.fround(1e9), 'boyu bilinmeyen küme hiç atılmaz');
});
test('kaydırma ve görüş kutusu', () => {
  const { p, i } = sehir(10), q = kumele({ p, adim: 3, i, orta: () => [1, 2, 3] }), w = kaydir(q, 100, 5, -50, 30, 2); assert.equal(w.k[0], 30); assert.equal(w.h[0], 2); assert.ok(Math.abs(w.h[3] - q.h[3] - 100) < 1e-3 && Math.abs(w.h[8] - q.h[8] + 50) < 1e-3); assert.deepEqual([...w.h.slice(9, 12)], [101, 7, -47]); assert.equal(q.k[0], 0);
  const pl = [1, 0, 0, 0]; assert.ok(disarida(pl, -5, 0, 0, -1, 1, 1)); assert.ok(!disarida(pl, -5, 0, 0, 1, 1, 1));
});
test('köşeler dizin sırasına dizilince her üçgen aynı köşeleri aynı sırayla okur', () => {
  for (const D of [Uint32Array, Uint16Array]) {
    const { p, i: i0 } = sehir(90), q = kumele({ p, adim: 3, i: D.from(i0), ...bol }), eski = q.i.slice(), n = p.length / 3 + 2, P = new Float32Array(n * 3).fill(7), K = Uint8Array.from({ length: n * 4 }, (_, a) => a * 31 & 255); P.set(p); const [P2, K2] = koseDiz(q.i, [P, 3], [K, 4]);
    assert.ok(q.i instanceof D && P2 instanceof Float32Array && K2 instanceof Uint8Array); assert.equal(P2.length, P.length); assert.equal(K2.length, K.length); let sira = -1;
    for (let k = 0; k < eski.length; k++) { for (let e = 0; e < 3; e++) assert.equal(P2[q.i[k] * 3 + e], P[eski[k] * 3 + e]); for (let e = 0; e < 4; e++) assert.equal(K2[q.i[k] * 4 + e], K[eski[k] * 4 + e]); assert.ok(q.i[k] <= sira + 1, 'yeni köşe hep sıradakidir'); sira = Math.max(sira, q.i[k]); }
    assert.deepEqual([...P2.slice(-6)], [7, 7, 7, 7, 7, 7], 'kullanılmayan köşeler sona gider');
  }
});
