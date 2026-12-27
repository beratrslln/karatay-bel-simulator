// Trafik yalnız çarşıda akar: dışında araç belirmez, çarşıdan çıkan gözden uzakta kalkar, içeride yollar tıkanmaz.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { registerHooks } from 'node:module';
registerHooks({ resolve(ad, b, s) { return ad === 'three' ? { url: new URL('../public/vendor/three/three.module.js', import.meta.url).href, shortCircuit: true } : s(ad, b); } });
const g2 = () => new Proxy({}, { get: (h, a) => a in h ? h[a] : a === 'getImageData' || a === 'createImageData' ? (x, y, w, q) => ({ data: new Uint8ClampedArray(((w || x) * (q || y) || 1) * 4) }) : a === 'measureText' ? () => ({ width: 9 }) : typeof a === 'string' && /^create/.test(a) ? () => ({ addColorStop() {} }) : () => {}, set: (h, a, v) => { h[a] = v; return true; } }); globalThis.document = { createElement: () => ({ width: 1, height: 1, style: {}, getContext: () => g2() }) };
const { Trafik, carsiUzak } = await import('../public/js/trafik.js'), { paketAc } = await import('../public/js/paket.js'); const b = fs.readFileSync(new URL('../public/veri/yol.bin', import.meta.url)), Y = paketAc(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
const cizgiler = []; for (let i = 0; i < Y.sinif.length; i++) { if (Y.sinif[i] > 3) continue; let x = Y.ilk[i * 2], z = Y.ilk[i * 2 + 1]; const n = []; for (let k = Y.bas[i]; k < Y.bas[i + 1]; k++) { x += Y.fark[k * 2]; z += Y.fark[k * 2 + 1]; n.push(x / 10, Y.yk[k] / 10, z / 10); } cizgiler.push({ s: Y.sinif[i], gen: Y.gen[i] / 4, tek: !!(Y.bayrak[i] & 1), n: Float32Array.from(n) }); }
const kur = () => new Trafik({ cizgiler, tramlar: [] }, () => 0, { sayi: 420, park: 250, ince: false }), ak = t => t.a.filter(a => a.o && a.x < 1e8), don = (t, k, n) => { for (let i = 0; i < n; i++) t.guncelle(k, 1 / 30); };

test('çarşıdan uzakta hiç araç yok, park etmiş arabalar duruyor', () => {
  for (const k of [{ x: -917, y: 2, z: -8227 }, { x: 2967, y: 2, z: 118 }, { x: -396, y: 2, z: -1909 }, { x: 0, y: 300, z: 6000 }]) { const t = kur(); don(t, k, 200); assert.equal(ak(t).length, 0, JSON.stringify(k)); }
  const t = kur(); don(t, { x: -396, y: 2, z: -1909 }, 5); assert.ok(t.parkSay > 20, 'park ' + t.parkSay);
});
test('çarşıda trafik var ama yollar dolu değil', () => {
  for (const [ad, k] of Object.entries({ mevlana: { x: 571, y: 2, z: 200 }, hukumet: { x: 41, y: 2, z: 55 }, alaeddin: { x: -400, y: 2, z: -130 } })) { const t = kur(); don(t, k, 90); const n = ak(t).length; assert.ok(n > 40 && n < 160, ad + ' ' + n); don(t, k, 1800); const m = ak(t).length; assert.ok(m > 35 && m < 160, ad + ' bir dakika sonra ' + m); }
});
test('çarşı dışında kalan araç yalnız kameranın yakınındayken görünür', () => {
  const t = kur(), k = { x: 300, y: 2, z: 600 }; for (let i = 0; i < 1800; i++) { t.guncelle(k, 1 / 30); for (const a of ak(t)) if (carsiUzak(a.x, a.z) > 25) assert.ok(Math.hypot(a.x - k.x, a.z - k.z) < 260, `kare ${i}: ${a.x | 0}, ${a.z | 0}`); }
});
test('ışınlanınca çevredeki yollar hemen dolar', () => { const t = kur(); don(t, { x: 2967, y: 2, z: 118 }, 60); assert.equal(ak(t).length, 0); don(t, { x: 100, y: 2, z: 60 }, 2); assert.ok(ak(t).length > 60, '' + ak(t).length); });
