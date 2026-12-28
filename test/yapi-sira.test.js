// Yapılar kurulurken dokular kartta arka planda sıkışır: sıra, kayıt ve hatalı yapı.
import { registerHooks } from 'node:module'; import test from 'node:test'; import assert from 'node:assert/strict';
registerHooks({ resolve(ad, b, s) { return ad === 'three' ? { url: new URL('../public/vendor/three/three.module.js', import.meta.url).href, shortCircuit: true } : s(ad, b); } });
const THREE = await import('three'), { Simgeler } = await import('../public/js/simgeler.js');

const kurulum = (l, bozuk) => {
  const s = new Simgeler(), iz = [], yazilan = []; s.liste = l.map((ad, n) => ({ ad, isim: ad, x: n * 500, z: 0, r: 40, m: { kur() { iz.push('kur ' + ad); if (ad === bozuk) throw new Error('bozuk'); const g = new THREE.Group(); g.name = ad; g.userData = { carpisma: [{ x: 0, z: 0, gen: 10, der: 10, yuk: 9 }] }; return g; } } }));
  s.hazir = { oku: async () => null, sakla: (ad, v) => { iz.push('yaz ' + ad); yazilan.push([ad, v]); } };
  s.dokuGonder = (g, sakli, yeni) => { iz.push('gonder ' + g.name); return async () => { await new Promise(r => setTimeout(r, 3)); yeni.doku = g.name; iz.push('bitir ' + g.name); }; }; return { s, iz, yazilan };
};
test('sıradaki yapı, öncekinin dokuları kartta sıkışırken kurulur; kart aynı anda tek yapıyla uğraşır', async () => {
  const { s, iz, yazilan } = kurulum(['a', 'b', 'c']), bitti = []; await s.kur(() => 0, [], y => bitti.push(y.ad));
  assert.deepEqual(iz, ['kur a', 'gonder a', 'kur b', 'bitir a', 'yaz yapi:a', 'gonder b', 'kur c', 'bitir b', 'yaz yapi:b', 'gonder c', 'bitir c', 'yaz yapi:c']);
  assert.deepEqual(bitti, ['a', 'b', 'c']); assert.deepEqual(yazilan.map(q => q[1].doku.doku), ['a', 'b', 'c'], 'dokular gelmeden kaydedildi'); assert.equal(s.grup.children.length, 3); assert.equal(s.carp(1000, 5, 0), 'c');
});
test('kurulamayan yapı ötekileri eksiltmez', async () => {
  const hata = console.error; console.error = () => {}; try { for (const bozuk of ['a', 'b', 'c']) { const { s } = kurulum(['a', 'b', 'c'], bozuk); await s.kur(() => 0, []); assert.deepEqual(s.grup.children.map(g => g.name), ['a', 'b', 'c'].filter(q => q !== bozuk)); assert.ok(s.liste.every(y => y.g)); } } finally { console.error = hata; }
});
