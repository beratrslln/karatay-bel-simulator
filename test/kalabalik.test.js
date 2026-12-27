// Meydan kalabalığı: hikâye kişi sayısını ve adımları eskisi gibi meydan.ins üzerinden yönetir, çizim ona uyar
import { registerHooks } from 'node:module'; import test from 'node:test'; import assert from 'node:assert/strict';
registerHooks({ resolve(ad, b, s) { return ad === 'three' ? { url: new URL('../public/vendor/three/three.module.js', import.meta.url).href, shortCircuit: true } : s(ad, b); } });
const THREE = await import('three'), { Kalabalik } = await import('../public/js/kalabalik.js'), { insanlar } = await import('../public/js/insan.js'), { goz } = await import('../public/js/eleme.js');
test('görünen kişi sayısı meydan.ins.count ile azalır, geri gelir; 0 iken gölge de düşmez', () => {
  let t = 7; const r = () => (t = t * 16807 % 2147483647) / 2147483647, ins = insanlar(120, r), K = new Kalabalik(ins), k = new THREE.PerspectiveCamera(80, 16 / 9, 0.1, 4000); for (let i = 0; i < 120; i++) K.koy(i, 403 + r() * 268, 0, 78 + r() * 138, r() * 6); k.position.set(400, 60, 140); k.lookAt(540, 0, 150); k.updateMatrixWorld(); goz.basla(k);
  const f = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse)), g = new THREE.OrthographicCamera(-900, 900, 900, -900, 1, 3000); g.position.set(500, 1000, 100); g.lookAt(500, 0, 100); g.updateMatrixWorld(); const gf = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(g.projectionMatrix, g.matrixWorldInverse));
  const say = () => { K.yakin.intersectsFrustum(f); K.uzak.intersectsFrustum(f); K.gUzak.intersectsFrustum(gf); return [K.yakin.count + K.uzak.count, K.gUzak.count]; };
  const [a, ga] = say(); assert.ok(a > 40, 'görünen ' + a); assert.equal(ga, 120); ins.count = 30; const [b, gb] = say(); assert.ok(b < a && b <= 30); assert.equal(gb, 30); ins.count = 0; assert.deepEqual(say(), [0, 0]); ins.count = 120; assert.deepEqual(say(), [a, ga]);
  ins.userData.kisi[4] = 0.77; say(); assert.ok(Math.abs(K.gUzak.kisi.array[4] - 0.77) < 1e-6, 'adım hızı çizime geçer'); assert.equal(K.yakin.material, ins.material);
});
test('göz, yalnız kendi katmanını gören ayna kamerasıyla da tazelenir', async () => {
  const { GozDugumu } = await import('../public/js/eleme.js'), d = new GozDugumu(), k = new THREE.PerspectiveCamera(); assert.ok(d.isLOD && d.autoUpdate);
  for (const kat of [0, 1, 5, 6]) { k.layers.set(kat); assert.ok(d.layers.test(k.layers), 'katman ' + kat); } k.position.set(3, -2, 9); k.updateMatrixWorld(); d.update(k); assert.deepEqual([goz.x, goz.y, goz.z], [3, -2, 9]);
});
