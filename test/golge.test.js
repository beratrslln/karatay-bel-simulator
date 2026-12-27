// Gölge haritalarının çizim düzeni: harita birkaç karede çizilip bitince öne alınır, hareketliler durağan haritanın kopyasına eklenir. Ekran kartı yoktur, çizici sahtedir.
import test from 'node:test'; import assert from 'node:assert/strict'; import { registerHooks } from 'node:module';
const KOK = new URL('../public/', import.meta.url); registerHooks({ resolve(ad, b, s) { return ad === 'three' ? { url: new URL('vendor/three/three.module.js', KOK).href, shortCircuit: true } : s(ad, b); } });
const THREE = await import('three'), { Gok } = await import('../public/js/gok.js'), { gunHesapla } = await import('../public/js/atmosfer.js');

/** three'nin gölge çizicisinin yerine: hangi haritaya hangi ağların çizildiğini yazar */
function kur(ayar = {}) {
  const derin = new THREE.MeshDepthMaterial(), sahne = new THREE.Scene(), yazi = [];
  const cizer = { capabilities: { reversedDepthBuffer: true }, hedef: 'asil', renderBufferDirect(k, s, g, m, o) { if (o.name === 'golge-kopya') yazi.at(-1).kopya = o.customDepthMaterial.uniforms.d.value; else yazi.at(-1).ciz.push(o.name); if (s === null) assert.equal(m.colorWrite, false, 'gölgeye renk yazılmaz'); else assert.equal(m.colorWrite, true, 'araya giren çizimin rengi kapanmaz'); }, getRenderTarget() { return this.hedef; }, setRenderTarget(h) { this.hedef = h; }, initRenderTarget() {}, clear() { yazi.push({ sil: true }); }, };
  cizer.shadowMap = { render(l, s) { for (const i of l) { i.shadow.updateMatrices(i); cizer.clear(); const f = i.shadow.getFrustum(0); yazi.push({ harita: i.shadow.map.depthTexture, ciz: [] }); const gez = o => { if (!o.visible) return; if (o.isMesh && o.layers.test(new THREE.Layers()) && o.castShadow && (!o.frustumCulled || o.intersectsFrustum(f))) { o.onBeforeShadow(cizer); cizer.renderBufferDirect(null, null, o.geometry, o.customDepthMaterial || derin, o, null); } o.children.forEach(gez); }; gez(s); i.shadow.needsUpdate = false; } } };
  const temiz = cizer.clear, dogru = cizer.renderBufferDirect, gok = new Gok(sahne, cizer, { bulutSayi: 1, golge: 4096, golgeSabit: 4096, golgeR: 1000, golgeYakin: 2048, golgeYakinR: 180, ...ayar }); gok.g = gunHesapla(10); gok.sabitYenile();
  const grup = ad => { const g = new THREE.Group(); g.name = ad; sahne.add(g); return g; }, sehir = grup('sehir'), trafik = grup('trafik'); const ag = (g, ad, x, z, ucgen = 2, o = {}) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); q.setIndex({ count: ucgen * 3, isBufferAttribute: true }); q.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 10); const m = new THREE.Mesh(q); m.name = ad; m.castShadow = true; m.position.set(x, 0, z); Object.assign(m, o); g.add(m); m.updateMatrixWorld(true); return m; };
  const kam = new THREE.PerspectiveCamera(); const kare = () => { yazi.length = 0; sahne.updateMatrixWorld(); cizer.shadowMap.render([gok.gunes, gok.sabit, gok.yakin].filter(Boolean), sahne, kam); assert.equal(cizer.hedef, 'asil', 'çizim hedefi geri verilmeli'); assert.equal(cizer.clear, temiz); assert.equal(cizer.renderBufferDirect, dogru); return yazi.slice(); };
  return { sahne, cizer, gok, sehir, trafik, ag, kare, kam, yazi, grup };
}
const V = (x, z) => new THREE.Vector3(x, 0, z), adlar = y => y.flatMap(q => q.ciz || []), haritaya = (y, l) => y.filter(q => q.harita === l.shadow.map.depthTexture).flatMap(q => q.ciz);

test('ilk karede bütün haritalar tam çizilir; hareketli yalnız geniş ve yakın haritadadır', () => {
  const o = kur(); o.ag(o.sehir, 'bina', 20, 0, 300000); o.ag(o.sehir, 'uzakBina', 700, 0, 300000); o.ag(o.trafik, 'araba', 10, 5); o.gok.guncelle(0, V(0, 0), false, V(0, 0)); const y = o.kare();
  assert.deepEqual(haritaya(y, o.gok.sabit), ['bina', 'uzakBina']); assert.deepEqual(haritaya(y, o.gok.gunes).sort(), ['araba', 'bina', 'uzakBina']); assert.deepEqual(haritaya(y, o.gok.yakin), ['araba']); assert.equal(y.filter(q => q.kopya).length, 1); assert.deepEqual(o.kare(), [], 'değişiklik yoksa hiçbir şey çizilmez');
});
test('yer değişince harita parça parça çizilir, bitene dek eski harita ve matris kullanılır', () => {
  const o = kur(); for (let i = 0; i < 5; i++) o.ag(o.sehir, 'b' + i, i * 20, 300, 200000); o.gok.guncelle(0, V(0, 0), false, V(0, 0)); o.kare(); const h = o.gok.gunes.shadow.map, m = o.gok.gunes.shadow.matrix.clone(); o.gok.guncelle(0, V(100, 0), false, V(0, 0)); const top = []; let n = 0;
  while (o.gok.gunes.shadow.map === h && n++ < 20) { const y = o.kare(); if (o.gok.gunes.shadow.map === h) assert.ok(o.gok.gunes.shadow.matrix.equals(m), 'yarım haritanın matrisi kullanılmaz'); assert.ok(adlar(y).length <= 1, 'bir karede bütçeyi aşan çizim'); assert.equal(y.filter(q => q.sil).length, top.length ? 0 : 1, 'harita yalnız başta boşaltılır'); top.push(...adlar(y)); }
  assert.deepEqual(top.sort(), ['b0', 'b1', 'b2', 'b3', 'b4']); assert.ok(!o.gok.gunes.shadow.matrix.equals(m));
});
test('çizim sürerken yüklenen yapı eksik kalmaz, sahneden çıkan çizilmez', () => {
  const o = kur(); const b = [0, 1, 2, 3].map(i => o.ag(o.sehir, 'b' + i, i * 20, 300, 200000)); o.gok.guncelle(0, V(0, 0), false, V(0, 0)); o.kare(); const h = o.gok.gunes.shadow.map; o.gok.guncelle(0, V(100, 0), true, V(0, 0)); let top = adlar(o.kare()), n = 0; o.sehir.remove(b[3]); o.ag(o.sehir, 'yeni', 40, 300, 200000); while (o.gok.gunes.shadow.map === h && n++ < 40) top = top.concat(adlar(o.kare())); assert.ok(o.gok.gunes.shadow.map !== h); assert.ok(top.includes('yeni')); assert.ok(!top.includes('b3') || top.indexOf('b3') === 0);
});
test('hareketliler: yalnız kopya ve araba çizilir; sonuncusu gidince harita bir kez temizlenir', () => {
  const o = kur(); o.ag(o.sehir, 'bina', 20, 0, 300000); const a = o.ag(o.trafik, 'araba', 10, 5); o.gok.guncelle(0, V(0, 0), false, V(0, 0)); o.kare(); o.gok.yakin.shadow.needsUpdate = true; let y = o.kare(); assert.deepEqual(adlar(y), ['araba']); assert.equal(y.filter(q => q.kopya).length, 1); assert.equal(y.filter(q => q.sil).length, 0);
  a.position.x = 900; o.gok.yakin.shadow.needsUpdate = true; y = o.kare(); assert.deepEqual(adlar(y), []); assert.equal(y.filter(q => q.kopya).length, 1); o.gok.yakin.shadow.needsUpdate = true; assert.deepEqual(o.kare(), []);
});
test('uzağa atlayınca harita aynı karede yenilenir; saydam katmanın çizimi gölgeye dokunmaz', () => {
  const o = kur(); for (let i = 0; i < 4; i++) o.ag(o.sehir, 'b' + i, 5000 + i * 20, 0, 300000); o.gok.guncelle(0, V(0, 0), false, V(0, 0)); o.kare(); o.gok.guncelle(0, V(5000, 0), false, V(5000, 0)); o.kam.layers.set(1); assert.deepEqual(o.kare(), []); o.kam.layers.set(0); const y = o.kare(); assert.deepEqual(haritaya(y, o.gok.gunes).sort(), ['b0', 'b1', 'b2', 'b3']); assert.deepEqual(o.kare(), []);
});
test('kalabalığın gölgesi sade ağından ve yalnız yakındaysa çizilir; yakın haritası olmayan düzey çalışır', () => {
  const o = kur(), g = o.grup(''), q = () => { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); return b; }, i = new THREE.InstancedMesh(q(), new THREE.MeshBasicMaterial(), 2), u = new THREE.InstancedMesh(q(), i.material, 2); u.instanceMatrix = i.instanceMatrix; i.name = 'insan'; u.name = 'sade'; u.visible = false; i.userData.uzak = u; for (const k of [i, u]) { k.castShadow = true; k.frustumCulled = false; g.add(k); } i.setMatrixAt(0, new THREE.Matrix4().makeTranslation(30, 0, 0)); i.setMatrixAt(1, new THREE.Matrix4().makeTranslation(30, 0, 9));
  o.gok.guncelle(0, V(0, 0), false, V(0, 0)); assert.deepEqual(haritaya(o.kare(), o.gok.yakin), ['sade']); assert.equal(u.visible, false); o.gok.guncelle(0, V(0, 0), false, V(3000, 0)); assert.deepEqual(haritaya(o.kare(), o.gok.yakin), []);
  const d = kur({ golgeYakin: 0 }); d.ag(d.sehir, 'bina', 0, 0); d.gok.guncelle(0, V(0, 0), false, null); assert.ok(haritaya(d.kare(), d.gok.gunes).includes('bina')); assert.equal(d.gok.yakin, undefined);
});
test('gölge çizimi sırasında araya giren çizim (ağaç görüntüsünü pişirme) rengini ve boşaltmasını yitirmez', () => {
  const o = kur(); o.ag(o.sehir, 'bina', 0, 0); const a = o.ag(o.trafik, 'agac', 5, 5), m = new THREE.MeshBasicMaterial(); let n = 0; a.onBeforeShadow = c => { const once = o.yazi.length; c.clear(); assert.equal(o.yazi.length, once + 1, 'boşaltma çalışmalı'); o.yazi.push({ ciz: [] }); c.renderBufferDirect(null, o.sahne, a.geometry, m, a, null); n++; };
  o.gok.guncelle(0, V(0, 0), false, V(0, 0)); o.kare(); o.gok.yakin.shadow.needsUpdate = true; o.kare(); assert.ok(n >= 3); assert.equal(m.colorWrite, true);
});
test('fareyle hızlı dönünce (odak 1 km kayar) harita tek karede değil parça parça yenilenir; saat değişince hemen yenilenir', () => {
  const o = kur(); for (let i = 0; i < 6; i++) o.ag(o.sehir, 'b' + i, i * 20, 300, 200000); o.gok.guncelle(0, V(0, 520), false, V(0, 40)); o.kare(); const h = o.gok.gunes.shadow.map; let n = 0; do { o.gok.guncelle(0, V(0, -520), false, V(0, -40)); assert.ok(adlar(o.kare()).length <= 1); } while ((o.gok.gunes.shadow.map === h || o.gok.duzen.genis.surer || o.gok.duzen.yakin.surer) && n++ < 40); assert.ok(n > 5 && n < 40); assert.deepEqual(o.gok.duzen.genis.on.toArray(), [0, 0, -520]);
  o.gok.g = gunHesapla(17); o.gok.sabitYenile(); o.gok.guncelle(0, V(0, -520), false, V(0, -40)); const y = o.kare(); assert.equal(haritaya(y, o.gok.gunes).length, 6); assert.ok(haritaya(y, o.gok.sabit).length === 6);
});
test('hızlı ve sürekli dönerken geniş harita, durmadan yenilenen yakın haritanın arkasında beklemez', () => {
  const o = kur(); for (let i = 0; i < 6; i++) o.ag(o.sehir, 'b' + i, i * 20, 30, 200000); const yer = a => o.gok.guncelle(0, V(Math.sin(a) * 520, Math.cos(a) * 520), false, V(Math.sin(a) * 40, Math.cos(a) * 40)); yer(0); o.kare(); let sur = 0, en = 0, geri = 0; const { genis: g, yakin: y } = o.gok.duzen;
  for (let i = 1; i <= 240; i++) { yer(i * 0.052); assert.ok(adlar(o.kare()).length <= 1, 'bir karede bir parça'); sur = g.surer ? sur + 1 : 0; en = Math.max(en, sur); if (i > 5) geri = Math.max(geri, y.on.distanceTo(y.odak)); }
  assert.ok(en <= 20, 'geniş harita ' + en + ' karede bitti'); assert.ok(geri < 90, 'yakın harita ' + geri.toFixed(0) + ' m geride kaldı');
});
