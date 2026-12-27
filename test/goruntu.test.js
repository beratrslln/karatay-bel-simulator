import { registerHooks } from 'node:module'; import test from 'node:test'; import assert from 'node:assert/strict';
registerHooks({ resolve(ad, b, s) { return ad === 'three' ? { url: new URL('../public/vendor/three/three.module.js', import.meta.url).href, shortCircuit: true } : s(ad, b); } });
const THREE = await import('three'), { Goruntu } = await import('../public/js/goruntu.js');

const kur = (gen, yuk, butce = 1.15e6) => { const g = new Goruntu({ capabilities: { reversedDepthBuffer: true }, toneMapping: THREE.ACESFilmicToneMapping, getDrawingBufferSize: v => v.set(gen, yuk) }, { pikselButce: butce, karartma: 1 }); g.boyut(); return g; };
const boy = h => [h.width, h.height];

test('Ara hedefler ekrana göre boylanır; küçültülmüş derinlikler alt alta sığar', () => {
  for (const [gen, yuk] of [[1920, 1080], [844, 390], [390, 844], [8, 8]]) {
    const g = kur(gen, yuk), { x, y } = g.r, yw = Math.ceil(x / 2), yh = Math.ceil(y / 2);
    assert.deepEqual(boy(g.A), [x, y]); assert.deepEqual(boy(g.B), [x, y]); assert.deepEqual(boy(g.N), [x, y]); assert.deepEqual(boy(g.T[0]), [gen, yuk]); assert.deepEqual(boy(g.K2), [yw, yh]);
    const k = g.gKat.u.katY.value; assert.ok(k >= yh && k % 8 === 0, 'her kat tam satırdan başlar'); assert.deepEqual(boy(g.D), [yw, k * 2]);
    let sy = yh; for (const [ust, son] of [[k, k * 1.5], [k * 1.5, k * 1.75], [k * 1.75, k * 2]]) { sy = Math.ceil(sy / 2); assert.ok(ust + sy <= son, 'kat bir sonrakine taşmaz'); }
    for (const z of g.zincir) for (const h of z) assert.ok(h.width >= 2 && h.height >= 2);
  }
  assert.deepEqual(boy(kur(1920, 1080).A), [1430, 804]);
});

test('Hareket bulanıklığı yalnız kamera bir pikselden çok kayınca çizilir', () => {
  const g = kur(1920, 1080), kam = new THREE.PerspectiveCamera(62, 16 / 9, 0.8, 220000), P = kam.projectionMatrix, s = { tasi: { value: new THREE.Matrix4() }, bulanik: { value: 0.5 } }; kam.position.set(700, 12, 150); kam.updateMatrixWorld(); g.egik.set(1 / P.elements[0], 1 / P.elements[5]);
  const once = P.clone().multiply(kam.matrixWorldInverse), oynat = f => { kam.position.set(700, 12, 150); kam.rotation.set(0, 0, 0); f(); kam.updateMatrixWorld(); s.tasi.value.multiplyMatrices(once, kam.matrixWorld); return g.hizli(s); };
  assert.equal(oynat(() => {}), false); assert.equal(oynat(() => { kam.position.x += 0.02; }), false, 'ağır yürüyüş'); assert.equal(oynat(() => { kam.rotation.y = 0.0003; }), false);
  assert.equal(oynat(() => { kam.rotation.y = 0.02; }), true, 'dönüş'); assert.equal(oynat(() => { kam.position.z -= 6; }), true, 'uçuş'); assert.equal(oynat(() => { kam.rotation.y = 3; }), true, 'arkaya dönüş');
});
