// Bir yapının serptiği ağaç komşu yapının binası içinde kalmaz (simgeler.js, agacSec)
import test from 'node:test'; import assert from 'node:assert/strict'; import { registerHooks } from 'node:module';
const kok = new URL('../public/', import.meta.url).href;
registerHooks({ resolve: (ad, b, s) => ad === 'three' ? { url: kok + 'vendor/three/three.module.js', shortCircuit: true } : s(ad, b) });
globalThis.document ??= { createElement: () => ({ style: {}, getContext: () => null }) }; globalThis.Path2D ??= class {};
const { agacSec } = await import(kok + 'js/simgeler.js');
const { YAPILAR } = await import(kok + 'js/yapi-liste.js'), { xz } = await import(kok + 'js/cografya.js'), { Yaya } = await import(kok + 'js/yaya.js');
const kutu = (k = {}) => new Map([['0,0', [{ x: 30, z: 30, a: 10, b: 4, h: 15, y0: 0, cs: 1, sn: 0, ad: 'bina', ...k }]]]), a = (x, z, y = 0) => [x, y, z, 8, 0];

test('komşunun duvarları içindeki ağaç elenir, dışındaki kalır', () => {
  const ic = a(32, 31), dis = a(32, 40); assert.deepEqual(agacSec([ic, 'park', dis, 'park'], kutu()), [dis]);
});
test('yapının kendi ağacı kalır', () => { const t = a(30, 30); assert.deepEqual(agacSec([t, 'bina'], kutu()), [t]); });
test('dönük binada sınır da döner', () => {
  const t = a(30, 38), k = kutu({ cs: 0, sn: 1 }); assert.deepEqual(agacSec([t, 'park'], k), []); assert.deepEqual(agacSec([a(38, 30), 'park'], k).length, 1);
});
test('alçak duvar ve havadaki saçak ağacı elemez', () => {
  const t = a(30, 30); assert.equal(agacSec([t, 'park'], kutu({ h: 1.2 })).length, 1); assert.equal(agacSec([t, 'park'], kutu({ y0: 5, h: 6 })).length, 1);
});
test('"Konuma git" durma noktası yapının yanındadır ve bakış yönü korunur', () => {
  for (const y of YAPILAR.filter(q => q.dur)) { const [x, z] = xz(...y.dur), [X, Z] = xz(y.enlem, y.boylam); assert.ok(Math.hypot(x - X, z - Z) < y.r + 120, y.ad); assert.ok(y.dur[2] >= 0 && y.dur[2] < 360, y.ad); }
  const y = new Yaya({ zemin: () => 0, kutular: () => [], sinir: [-3e4, -3e4, 3e4, 3e4] }), b = YAPILAR.find(q => q.ad === 'bosna'), [x, z] = xz(...b.dur), s = y.onu({ ...b, x: 0, z: 0 }); assert.deepEqual(s.slice(0, 2), [x, z]); assert.ok(Math.abs(s[2] - b.dur[2] * Math.PI / 180) < 1e-9);
});
