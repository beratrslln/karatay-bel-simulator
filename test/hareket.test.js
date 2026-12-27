// Nesnenin kendi hareketi: kodlama ekran kartındakiyle aynı aritmetikle sınanır, önceki yer three dizeyleriyle
import { registerHooks } from 'node:module'; import test from 'node:test'; import assert from 'node:assert/strict';
registerHooks({ resolve(ad, b, s) { return ad === 'three' ? { url: new URL('../public/vendor/three/three.module.js', import.meta.url).href, shortCircuit: true } : s(ad, b); } });
const THREE = await import('three'), { hareketli, hareketBasla, hareketBitir, HAR, liste } = await import('../public/js/hareket.js');
const yari = n => { const e = n >> 10 & 31, m = n & 1023; return -(2 ** (e - 15)) * (1 + m / 1024); }, geri = v => { const a = -v, e = Math.floor(Math.log2(a)); return (e + 15) * 1024 + Math.round((a / 2 ** e - 1) * 1024); };
const kod = (v, kum) => Math.max(-61, Math.min(61, Math.floor(Math.sign(v) * Math.sqrt(Math.abs(v) * 61 * 61 / 48) + kum))) + 61, coz = k => Math.sign(k) * k * k * 48 / 61 / 61;
test('kod: sıra ve pay geri okunur, taşmaz, hep eksidir', () => {
  for (const n of [1024, 1024 + 253]) assert.equal(geri(yari(n)), n);
  for (const yuva of [0, 1]) for (const [x, y] of [[0, 0], [0.02, -0.02], [7.3, 40], [-48, 48], [400, -400]]) {
    const n = 1280 + yuva * 15129 + kod(x, 0.5) + kod(y, 0.5) * 123, v = yari(n); assert.ok(n < 31744 && v < -1e-5 && v > -65504, 'aralık ' + v); const m = geri(v) - 1024 - 256; assert.equal(Math.floor(m / 15129), yuva); const q = m % 15129, s = a => Math.max(-48, Math.min(48, a));
    for (const [g, i] of [[coz(q % 123 - 61), s(x)], [coz(Math.floor(q / 123) - 61), s(y)]]) assert.ok(Math.abs(g - i) <= 0.013 + Math.sqrt(Math.abs(i) * 48) / 61 * 1.05, `${i} → ${g}`); }
});
test('yuvarlama birikimde toplanmaz: her karede %8 yenilenen birikimin sapması bir basamak kadar kalır, sabit yuvarlamada büyür', () => {
  const sapma = (v, kum) => { let top = 0, en = 0; for (let i = 1; i < 600; i++) { top = top * 0.92 + coz(kod(v, kum(i)) - 61) - v; if (i > 60) en = Math.max(en, Math.abs(top)); } return en; }; let sabit = 0;
  for (let v = -20; v <= 20; v += 0.37) { const e = sapma(v, i => i * 0.6180339887 % 1); assert.ok(e < 0.1 + 1.15 * 2 * Math.sqrt(Math.abs(v) * 48) / 61, /* kodun o andaki basamağı kadar */ `${v.toFixed(2)}: ${e.toFixed(3)}`); sabit = Math.max(sabit, sapma(v, () => 0.5)); } assert.ok(sabit > 2, 'sabit ' + sabit);
});
// kameranın önündeki nesne: şimdiki görüş yerinden önceki karedeki ekran yeri
const kamera = (x, z) => { const k = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 5000); k.position.set(x, 1.5, z); k.lookAt(500, 1, 100); k.updateMatrixWorld(); return k; }, VP = k => new THREE.Matrix4().multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse), B = new THREE.Vector2(1920, 1080);
const once = (sira, M, p, k) => new THREE.Vector4(...p.clone().applyMatrix4(M).applyMatrix4(k.matrixWorldInverse).toArray(), 1).applyMatrix4(new THREE.Matrix4().fromArray(HAR.satir.value.image.data, sira * 16)), px = v => [v.x / v.w * 960, v.y / v.w * 540];
test('sert parça: önceki yeri ekranda binde bir pikselden iyi bulunur; duran, yeni görünen ve kesilen nesne sıçramaz', () => {
  const s = new THREE.Scene(), g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial()), p = new THREE.Vector3(0.3, -0.2, 0.4); g.add(m); s.add(g); m.position.set(0.5, 0.2, 0); hareketli(g); g.position.set(500, 1, 100); g.rotation.y = 0.3; const u = m.material.userData.har.u, k1 = kamera(500, 108), k2 = kamera(500.4, 107.9);
  s.updateMatrixWorld(); hareketBasla(s, VP(k1), k1.matrixWorld, B, false); assert.equal(u.hNo.value, 1024); assert.equal(HAR.ac.value, 1); hareketBitir(); assert.equal(HAR.ac.value, 0); const M1 = m.matrixWorld.clone(), es = new THREE.Vector4(...p.clone().applyMatrix4(M1).toArray(), 1).applyMatrix4(VP(k1));
  g.position.x += 0.3; g.rotation.y += 0.05; m.rotation.x = 0.2; s.updateMatrixWorld(); hareketBasla(s, VP(k1), k2.matrixWorld, B, false); let q = px(once(0, m.matrixWorld, p, k2)); px(es).forEach((v, i) => assert.ok(Math.abs(v - q[i]) < 1e-3, `${v} ${q[i]}`)); hareketBitir();
  const durgun = () => { const a = new THREE.Vector4(...p.clone().applyMatrix4(m.matrixWorld).toArray(), 1).applyMatrix4(VP(k1)), b = px(once(0, m.matrixWorld, p, k2)); px(a).forEach((v, i) => assert.ok(Math.abs(v - b[i]) < 1e-3)); };
  s.updateMatrixWorld(); hareketBasla(s, VP(k1), k2.matrixWorld, B, false); durgun(); hareketBitir();
  g.visible = false; hareketBasla(s, VP(k1), k2.matrixWorld, B, false); hareketBitir(); g.visible = true; g.position.x += 5; s.updateMatrixWorld(); hareketBasla(s, VP(k1), k2.matrixWorld, B, false); durgun(); hareketBitir();
  g.position.x += 5; s.updateMatrixWorld(); hareketBasla(s, VP(k1), k2.matrixWorld, B, true); durgun(); hareketBitir(); m.material.dispose(); assert.equal(liste.size, 0);
});
test('kemikli ağ kökünün taşınışını paylaşır; aynı iskelet tek yuva, üçüncü iskelet son yuvaya göre yazılır', () => {
  const s = new THREE.Scene(), yap = () => { const g = new THREE.BoxGeometry(), n = g.attributes.position.count; g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(new Uint16Array(n * 4), 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(Float32Array.from({ length: n * 4 }, (_, i) => i % 4 ? 0 : 1), 4)); const m = new THREE.SkinnedMesh(g, new THREE.MeshStandardMaterial()), b = new THREE.Bone(); m.add(b); m.bind(new THREE.Skeleton([b])); s.add(m); return m; };
  const a = yap(), b = yap(), c = yap(), a2 = new THREE.SkinnedMesh(a.geometry, new THREE.MeshStandardMaterial()); a2.bind(a.skeleton, a.bindMatrix); a.add(a2); [a, b, c].forEach((m, i) => { m.position.set(500 + i, 1, 100); hareketli(m); }); const k = kamera(500, 108), u = m => m.material.userData.har.u, sifir = m => u(m).hGecis.value.elements.every(v => v === 0);
  const kare = () => { s.updateMatrixWorld(); hareketBasla(s, VP(k), k.matrixWorld, B, false); hareketBitir(); }; kare(); a.position.x += 0.2; b.position.z += 0.1; c.position.x -= 0.3; kare();
  assert.equal(u(a).hNo.value, 1280); assert.equal(u(a2).hNo.value, 1280); assert.equal(u(b).hNo.value, 1280 + 15129); assert.equal(u(c).hNo.value, 1280 + 15129); assert.ok(sifir(a) && sifir(a2) && sifir(b) && !sifir(c));
  // üçüncü: yuvanın taşınışı + fark = kendi eski yeri
  const T = new THREE.Vector4(0.1, 0.2, 0.3, 1), t = T.clone().applyMatrix4(u(c).hKare.value).add(T.clone().applyMatrix4(u(c).hGecis.value)), e = c.matrixWorld.clone(); e.elements[12] += 0.3; const d = T.clone().applyMatrix4(e).applyMatrix4(VP(k)); assert.ok(t.sub(d).length() < 1e-6); for (const m of [a, a2, b, c]) m.material.dispose(); assert.equal(liste.size, 0);
});
test('ortak malzeme: her parça kendi hareketini taşır, saydam ve çoğaltılmış ağlara dokunulmaz', () => {
  const g = new THREE.Group(), o = new THREE.MeshStandardMaterial(), a = new THREE.Mesh(new THREE.BoxGeometry(), o), b = new THREE.Mesh(a.geometry, o), c = new THREE.Mesh(a.geometry, new THREE.MeshStandardMaterial({ transparent: true })), i = new THREE.InstancedMesh(a.geometry, new THREE.MeshStandardMaterial(), 2); g.add(a, b, c, i); hareketli(g); hareketli(g);
  assert.notEqual(a.material, b.material); assert.notEqual(a.material.userData.har, b.material.userData.har); assert.ok(!c.material.userData.har && !i.material.userData.har); assert.equal(liste.size, 2); a.material.dispose(); b.material.dispose(); assert.equal(liste.size, 0);
});
