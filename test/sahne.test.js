// Altı ara sahne çizilmeden baştan sona yürütülür: süre, kamera ve el sayıları, kesmesiz geçiş kareleri, sahneden artık kalmaması.
import test from 'node:test'; import assert from 'node:assert/strict'; import { film } from './film.js';
for (const [ad, no] of [['g4acilis', 4], ['g4son', 4], ['g6acilis', 6], ['g6isaret', 6], ['g6son', 6], ['g6gec', 6]]) test(`sahne ${ad}`, async () => {
  const r = await film(ad, { no }); assert.equal(r.bitti, 'bitti'); assert.ok(r.s.sure >= 20 && r.s.sure <= 60, `süre ${r.s.sure}`); assert.deepEqual(r.artik, [], 'sahneden artık kaldı');
  const c = new Set(r.kam.map(q => q[1])); assert.equal(c.size, r.s.cekim.length, 'her çekim görünür'); for (const [t, n, k] of r.kam) { const u = Math.hypot(k.x - k.hx, k.y - k.hy, k.z - k.hz); assert.ok(u > 0.05, `${ad} ${t.toFixed(1)}: kamera hedefinin içinde`); assert.ok(k.mercek > 15 && k.mercek < 120, `${ad} ${n}: mercek ${k.mercek}`); }
  // yer 9 metre yükselince kamera da tam 9 metre yükselir: kotu iki kez ekleyen çekim çatılara bakardı
  const y = await film(ad, { no, kot: 9 }); r.kam.forEach(([t, n, k], i) => { const q = y.kam[i][2]; for (const e of ['y', 'hy']) assert.ok(Math.abs(q[e] - k[e] - 9) < 0.35, `${ad} ${n + 1}. çekim, ${t.toFixed(1)} s: yerden yükseklik ${(q[e] - 9).toFixed(2)}, beklenen ${k[e].toFixed(2)}`); });
  let once = -1; for (const { a, b, metin: m } of r.s.yazi) { assert.ok(a > once - 1e-9, `${ad}: altyazılar üst üste: ${m}`); assert.ok(b <= r.s.sure, `${ad}: söz sahneden uzun: ${m}`); assert.ok(m.length / (b - a) <= 21, `${ad}: okunmaz hız: ${m}`); once = b; }
});
