// Film ve görev açılırken ekranı donduran nedenler geri gelmesin (açılış filmi bir kez 52 saniye takılmıştı).
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { THREE } from './hikaye-dunya.mjs';
const { isciMalzeme } = await import('../public/js/hikaye/isci/isci-malzeme.js'), { Yonetmen } = await import('../public/js/hikaye/yonetmen.js');   // three adını hikaye-dunya bağlar: sonra yüklenmeli
const oku = y => fs.readFileSync(new URL('../public/js/' + y, import.meta.url), 'utf8');

for (const uzak of [false, true]) test(`işçinin ${uzak ? 'uzak' : 'yakın'} gölgelendiricisi hızlı derlenir: döngüler açılmaz, dalın içinde türev ve doku yok`, () => {
  const L = THREE.ShaderLib.standard, s = { uniforms: {}, vertexShader: L.vertexShader, fragmentShader: L.fragmentShader }; isciMalzeme({}, { renk: null, kabartma: null }, uzak).onBeforeCompile(s); const f = s.fragmentShader; assert.equal(s.uniforms.oUc.value, 3); assert.match(f, /uniform int oUc;/);
  assert.equal(f.match(/iH\((?!vec3 p)/g)?.length, 1, 'yükseklik tek yerde, döngüde hesaplanır'); assert.match(f, /for \(int i = 0; i < oUc; i\+\+\) t \+= iG/);
  for (const [ad, bas] of [['iBoya', f.indexOf('void iBoya()')], ['kabartma', f.indexOf('vec3 q0 = dFdx(-vViewPosition)')]]) { const dal = f.indexOf('if (b < 4) {', bas), son = ad === 'iBoya' ? f.indexOf('iIsl = is;', dal) : f.indexOf('#include', dal); assert.ok(bas > 0 && dal > bas && son > dal, ad); assert.doesNotMatch(f.slice(dal, son), /dFd[xy]|texture2D/, ad); }
});
test('su birikintisinin aynası oyunla aynı sayıda ışık görür: malzemeler ikinci kez derlenmez', () => {
  const sahne = new THREE.Scene(), l = [new THREE.DirectionalLight(), new THREE.DirectionalLight(), new THREE.DirectionalLight(), new THREE.HemisphereLight()]; sahne.add(...l); const kat = new THREE.Layers(); kat.set(5);
  const y = Object.assign(Object.create(Yonetmen.prototype), { sahne, gok: { gunes: l[0], gokIsik: l[3] }, grup: new THREE.Group() }); y.su({ yer: [0, 0], kot: 0 }); assert.ok(l.every(q => q.layers.test(kat))); y.su(null); assert.ok(l.every(q => !q.layers.test(kat)));
});
test('gök yansıması yenilenirken programlar baştan derlenmez; film, programları hazır olmadan başlamaz', () => {
  const g = oku('gok.js'); assert.equal(g.split('new THREE.PMREMGenerator').length, 2); assert.doesNotMatch(g, /pm\.dispose\(\)/); assert.match(oku('hikaye/yonetmen.js'), /await s\.kur\?\.\(this\); await this\.isit\?\.\(\)/); assert.match(oku('oyun.js'), /isit: \(\) => hikayeIsit\(\)/);
});
