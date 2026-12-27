// Hafif dünya (hafif-dunya.js): tek ağda toplanan hücreler doğru uzaklıkta çizilir, bakış değişince görünen hiçbir hücre eksik kalmaz; zemin delik açmaz, kabalaşan yapı bozulmaz.
import { registerHooks } from 'node:module'; import test from 'node:test'; import assert from 'node:assert/strict';
registerHooks({ resolve(ad, b, s) { return ad === 'three' ? { url: new URL('../public/vendor/three/three.module.js', import.meta.url).href, shortCircuit: true } : s(ad, b); } });
const THREE = await import('three'), { goz } = await import('../public/js/eleme.js'), { HucreAg, zeminKap, zeminKaro, zeminAg, kabalastir, yolAgKur } = await import('../public/js/hafif-dunya.js'), { KS, HS, disarida } = await import('../public/js/kume.js');
let t = 7; const r = () => (t = t * 16807 % 2147483647) / 2147483647;
const kam = new THREE.PerspectiveCamera(60, 844 / 390, 0.1, 20000), bak = () => { kam.updateMatrixWorld(); goz.basla(kam); goz.secim(kam); }, duz = () => { const f = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse)), d = new Float64Array(24); f.planes.forEach((p, i) => d.set([p.normal.x, p.normal.y, p.normal.z, p.constant], i * 4)); return d; };
goz.adim = 0.8; goz.menzil = 170;
/** n x n hücre, her biri 50 m; üç dilim: 0-300, 300-900, 900-2000 m. Dizin no'su hücreyi ve dilimi söyler */
const n = 40, kutu = [], bas = [0], dilim = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const o = (j * n + i) * 9; kutu.push(i * 50 - 1000, 0, j * 50 - 1000, i * 50 - 950, 12, j * 50 - 950); dilim.push(o, 3, 0, 300, o + 3, 3, 300, 900, o + 6, 3, 900, 2000); bas.push(dilim.length / 4); }
const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); geo.setIndex(new THREE.BufferAttribute(new Uint32Array(n * n * 9), 1));
const ag = new HucreAg(geo, null, { kutu: Float32Array.from(kutu), bas: Int32Array.from(bas), dilim: Float64Array.from(dilim) });
const secili = () => { ag.intersectsFrustum(); const a = ag.ana, M = new Map(); for (let i = 0; i < a.n; i++) { const b = i ? a.bas[i] / 4 : a.bas[0], e = b + a.say[i]; for (let k = b; k < e; k += 3) { const h = Math.floor(k / 9); assert.ok(!M.has(h), 'hücre iki kez çizildi'); M.set(h, k % 9 / 3); } } return M; };
const uzak = h => { const b = h * 6, p = kam.position, e = (v, a, c) => Math.max(a - v, 0, v - c); return Math.hypot(e(p.x, kutu[b], kutu[b + 3]), e(p.y, kutu[b + 1], kutu[b + 4]), e(p.z, kutu[b + 2], kutu[b + 5])); };

test('yürürken, sürerken ve uçarken görünen hiçbir hücre eksik kalmaz, uzaklığına uygun dilim çizilir', () => {
  let ara = 0, kare = 0; for (const [hiz, y, don] of [[0.1, 1.7, 0.03], [0.9, 1.5, 0.02], [4, 120, 0.02]]) for (let k = 0, a = r() * 6, x = 0, z = 0, on = -1; k < 400; k++) {
    a += (r() - 0.5) * don; x += Math.sin(a) * hiz; z -= Math.cos(a) * hiz; if (Math.hypot(x, z) > 700) { x = z = 0; } kam.position.set(x, y, z); kam.rotation.set(-0.05, -a, 0, 'YXZ'); bak(); kare++; if (goz.sec !== on) { on = goz.sec; ara++; }
    const S = secili(), D = duz(); for (let h = 0, b = 0; h < n * n; h++, b += 6) { const d = uzak(h); if (d < 1980 && !disarida(D, ...kutu.slice(b, b + 6)) && !goz.gizli(...kutu.slice(b, b + 6))) { assert.ok(S.has(h), `eksik hücre ${h}, ${d.toFixed(0)} m`); const s = S.get(h), ds = d < 300 ? 0 : d < 900 ? 1 : 2; if (Math.abs(d - 300) > 25 && Math.abs(d - 900) > 25) assert.equal(s, ds); } }
  }
  assert.ok(ara < kare * 0.45, `seçim çok sık yenileniyor: ${ara}/${kare}`);
});
test('aynı bakışta seçim yenilenmez; kapanan hücre haber verilince çizilmez, basamak inince yakın dilim kısalır', () => {
  kam.position.set(0, 2, 0); kam.rotation.set(0, 0, 0); goz.bayat(); bak(); const no = goz.sec, S = secili(); bak(); assert.equal(goz.sec, no); const h = [...S.keys()][3]; ag.kapaliH[h] = 1; goz.bayat(); bak(); assert.ok(!secili().has(h)); ag.kapaliH[h] = 0;
  goz.bayat(); bak(); const say = d => [...secili().values()].filter(v => v === d).length, once = say(0); ag.kat = 0.5; goz.bayat(); bak(); assert.ok(say(0) < once * 0.5 && say(0) > 0); ag.kat = 1; goz.bayat();
});
test('zemin: her seviye bütün alanı örter, delik boş kalır, dizinler geçerlidir', () => {
  const g = { nx: 64, nz: 48, adim: 25, x0: -800, z0: -600 }, W = g.nx + 1, a = new Int16Array(W * (g.nz + 1)); for (let i = 0; i < a.length; i++) a[i] = 300 + 200 * Math.sin(i % W / 9) + 100 * Math.cos((i / W | 0) / 7); const delik = [-100, -100, 100, 50], k = zeminKap(); zeminKaro(k, g, a, { karo: 16, delik: [delik], seviye: [[1, 700], [4, 3000], [16, 1e9]] }); const z = zeminAg(k, null), I = z.geometry.index.array, P = z.geometry.attributes.position.array;
  for (const v of I) assert.ok(v < P.length / 3); const alan = (b, s) => { let t = 0; for (let i = b; i < b + s; i += 3) { const [p, q, u] = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3], m = ((P[q + 2] - P[p + 2]) * (P[u] - P[p]) - (P[q] - P[p]) * (P[u + 2] - P[p + 2])) / 2; assert.ok(m > -1e-3, 'ters dönmüş yüz'); t += m; } return t; };
  for (const d of [100, 1500, 9000]) { let t = 0; for (let h = 0; h + 1 < z.bas.length; h++) for (let s = z.bas[h]; s < z.bas[h + 1]; s++) if (d >= z.dilim[s * 4 + 2] && d < z.dilim[s * 4 + 3]) t += alan(z.dilim[s * 4], z.dilim[s * 4 + 1]); assert.ok(Math.abs(t - (1600 * 1200 - 200 * 150)) < 1, d + ' m: ' + t); }
});
test('kabalaşan yapı: göz büyüdükçe üçgen azalır, kutunun boyu korunur, çökmüş üçgen kalmaz', () => {
  const N = 24, p = [], n4 = [], u = [], c = [], i = []; for (let y = 0; y <= N; y++) for (let x = 0; x <= N; x++) { p.push(x / N * 20, y / N * 12, 0); n4.push(0, 0, 127, 0); u.push(x / N, y / N); c.push(1, 1, 1, 1); } for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const o = y * (N + 1) + x; i.push(o, o + 1, o + N + 1, o + 1, o + N + 2, o + N + 1); }
  const K = new Float32Array(KS); K[0] = 0; K[1] = i.length; K[13] = 20; const l = [{ p: Float32Array.from(p), n: Int8Array.from(n4), u: Float32Array.from(u), c: Float32Array.from(c), i: Uint32Array.from(i), K, renk: () => [0.5, 0.4, 0.3], ek: 0 }]; let once = i.length + 1;
  for (const gz of [0.8, 2.2, 6]) { const kap = { p: [], n: [], c: [], say: 0 }, ix = kabalastir(l, gz, kap, 100, 5, -40); assert.ok(ix.length > 0 && ix.length < once, gz + ' m: ' + ix.length); once = ix.length; assert.equal(kap.p.length, kap.say * 3); for (let k = 0; k < ix.length; k += 3) assert.ok(new Set(ix.slice(k, k + 3)).size === 3 && Math.max(...ix.slice(k, k + 3)) < kap.say); const X = kap.p.filter((_, k) => k % 3 === 0); assert.ok(Math.min(...X) === 100 && Math.max(...X) > 120 - gz - 1e-3); }
});
test('yollar tek ağda: parçalar kendi yerine taşınır, hücre dizinleri kendi köşelerini gösterir', () => {
  const parca = (ox, k) => { const hucre = new Float32Array(HS), kume = new Float32Array(KS); hucre[0] = 0; hucre[1] = 1; hucre.set([ox, 0, 0, ox + 10, 1, 10], 3); kume[0] = 0; kume[1] = 6; return { ox, oy: 1, oz: 0, p: Float32Array.from([0, 0, 0, 10, 0, 0, 10, 0, 10, 0, 0, 10]), b: new Float32Array(16).fill(ox), k: k ? new Int16Array(16) : null, i: Uint32Array.from([0, 2, 1, 0, 3, 2]), hucre, kume }; };
  const o = yolAgKur([parca(0, false), parca(500, true), parca(900, false)], null, 700), P = o.geometry.attributes.position.array, I = o.geometry.index.array; assert.equal(o.kapaliH.length, 3); for (let h = 0; h < 3; h++) for (let k = o.dilim[h * 4]; k < o.dilim[h * 4] + o.dilim[h * 4 + 1]; k++) { const x = P[I[k] * 3]; assert.ok(x >= o.kutular[h * 6] && x <= o.kutular[h * 6 + 3]); assert.equal(P[I[k] * 3 + 1], 1); }
});
test('hafif malzemeler: bildirilen her değişkenin değeri vardır; yağmurda ıslak yol eki malzemeyi bozmaz', async () => {
  const M = await import('../public/js/hafif-dunya.js'), { islakMalzeme, islakD } = await import('../public/js/hikaye/hava/islak.js'), yol = M.yolHafif(), once = yol.onBeforeCompile, anahtar = yol.customProgramCacheKey();
  const eksik = m => { const l = []; for (const g of [m.vertexShader, m.fragmentShader]) for (const [, s] of g.matchAll(/uniform\s+(?:highp\s+|mediump\s+|lowp\s+)?\w+\s+([^;]+);/g)) for (const a of s.split(',')) { const ad = a.trim().replace(/\[.*$/, ''); if (!(ad in m.uniforms) && !['modelMatrix', 'viewMatrix', 'cameraPosition'].includes(ad)) l.push(ad); } return l; };
  assert.deepEqual(eksik(yol), []); assert.equal(islakMalzeme(yol), yol); assert.equal(yol.onBeforeCompile, once); assert.equal(yol.customProgramCacheKey(), anahtar); assert.equal(yol.uniforms.islakD.value, islakD);
});
