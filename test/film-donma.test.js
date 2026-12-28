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
test('yarıda bırakılan film biter: sonradan açılanın yazısını ve şeridini kapatmaz, hazırlanırken bırakılan da başlamaz', async () => {
  const { Sinema } = await import('../public/js/hikaye/sinema.js'), biten = [], kok = { hidden: true, classList: { toggle() {} } }; let bekle = null;
  const y = Object.assign(Object.create(Yonetmen.prototype), { sin: new Sinema({ zemin: () => 0 }), ayar: {}, v: {}, e: { kok, yazi: { replaceChildren() {}, classList: { remove() {} } } }, isit: () => bekle, _bitir(n) { biten.push(n); kok.hidden = true; } });
  const film = ad => ({ ad, cekim: [{ sure: 5, kam: [[0, 0, 1, 0, 1, 0, 0], [5, 0, 1, 0, 1, 0, 0]] }], topla: (d, n) => biten.push(ad + ':' + n) }), sus = () => new Promise(r => setTimeout(r, 5));
  /* menüye dönülünce söz çözülür */ const a = y.oynat(film('a')); await sus(); assert.ok(y.acik); y.birak(); assert.equal(await a, 'birakildi'); assert.deepEqual(biten, ['a:birakildi', 'birakildi']); assert.ok(kok.hidden && !y.acik);
  /* üstüne başka film açılınca eskisi yenisinin ekranını kapatmaz */ biten.length = 0; const b = y.oynat(film('b')); await sus(); const c = y.oynat(film('c')); assert.equal(await b, 'birakildi'); await sus(); assert.deepEqual(biten, ['b:birakildi']); assert.equal(kok.hidden, false); assert.ok(y.acik); y.birak(); await c;
  /* hazırlanırken bırakılan film hiç başlamaz */ biten.length = 0; let coz; bekle = new Promise(r => { coz = r; }); const e = y.oynat(film('e')); await sus(); y.birak(); coz(); assert.equal(await e, 'birakildi'); assert.ok(!y.acik && kok.hidden); assert.deepEqual(biten, ['e:birakildi', 'birakildi']);
  const { readFileSync } = await import('node:fs'); assert.match(readFileSync(new URL('../public/js/oyun.js', import.meta.url), 'utf8'), /function hikayeCik\(\) \{ filmSira\+\+; yonet\?\.birak\(\)/);
});
