// Ağaç biçimleri: çizim sırası değişse de çizilen dörtgenler aynı kalır; göze dönük demetler önce gelir
import test from 'node:test'; import assert from 'node:assert/strict'; import { registerHooks } from 'node:module';
registerHooks({ resolve(ad, b, s) { return ad === 'three' ? { url: new URL('../public/vendor/three/three.module.js', import.meta.url).href, shortCircuit: true } : s(ad, b); } });
const { CESIT } = await import('../public/js/agac.js');

const KOSE = 256, TAU = Math.PI * 2;
/** Demetin yaprak kartlarının yatay ortası (köşe kaydının ilk iki sözcüğünden) */
function orta(v, j) { let x = 0, z = 0, n = 0; for (let k = j * KOSE; k < (j + 1) * KOSE; k++) { const a = v[k * 4], b = v[k * 4 + 1]; if (!v[k * 4 + 2] && !v[k * 4 + 3] && !a && !b) continue; x += (a & 65535) / 65535 * 3 - 1.5; z += (b & 65535) / 65535 * 3 - 1.5; n++; } return [x / n, z / n]; }

test('demet sırası her yönde bütün demetleri bir kez sayar', () => {
  for (const c of CESIT) for (const yakin of [true, false]) {
    const b = c.kur(c.o, yakin), adet = b.veri.length / (KOSE * 4); assert.equal(b.sira.length, 16 * adet, c.ad); assert.equal(adet, Math.ceil(b.ucgen / 2 / 64), c.ad);
    for (let a = 0; a < 16; a++) assert.deepEqual([...b.sira.subarray(a * adet, (a + 1) * adet)].sort((p, q) => p - q), Array.from({ length: adet }, (_, i) => i), c.ad + ' yön ' + a);
  }
});

test('göze dönük demet, arkadakinden önce çizilir', () => {
  for (const c of CESIT) {
    const b = c.kur(c.o, true), adet = b.veri.length / (KOSE * 4), O = Array.from({ length: adet }, (_, j) => orta(b.veri, j));
    for (let a = 0; a < 16; a++) { const x = Math.cos(a / 16 * TAU), z = Math.sin(a / 16 * TAU), pay = [...b.sira.subarray(a * adet, (a + 1) * adet)].map(j => O[j][0] * x + O[j][1] * z); for (let i = 1; i < adet; i++) assert.ok(pay[i] <= pay[i - 1] + 1e-3, `${c.ad} yön ${a} sıra ${i}`); }
  }
});

test('demetler tam dolar: boş dörtgen yalnız son demettedir', () => {
  for (const c of CESIT) { const b = c.kur(c.o, true), n = b.ucgen / 2, v = b.veri; for (let q = 0; q < v.length / 16; q++) { const bos = v.subarray(q * 16, q * 16 + 16).every(k => k === 0); assert.equal(bos, q >= n, c.ad + ' dörtgen ' + q); } }
});
