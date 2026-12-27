// 2. görev "Aynı çukur": baştan sona oynanır, her adım yalnız kayıttan kurulur, yeri binaların dışındadır, sahnelerin zamanları tutar.
import test from 'node:test'; import assert from 'node:assert/strict'; import { dunyaYap, oynat, T, sahneDenetle } from './hikaye-dunya.mjs'; import { el2 } from './el2.js';
const { default: G, YER, dunya, yerel } = await import('../public/js/hikaye/gorev/g2.js'); let ara = [];
test('görev baştan sona oynanır; yama, puan, iki nokta ve mazgal kayda geçer', async () => {
  const h = dunyaYap(2, G); await h.basla(2); let son = null; const r = await oynat(h, el2(YER, dunya, yerel), { enCok: 700, bak: h => { const a = h.g?.simdi?.ad; if (a && a !== son) { son = a; ara.push([a, JSON.parse(JSON.stringify(h.kayit.k))]); } } });
  assert.equal(r.kaldi, null, 'takıldığı adım: ' + r.kaldi); assert.equal(r.bitti, 2); assert.deepEqual(h.hatalar || [], []); const k = h.kayit.k; assert.ok(k.secim.yama && k.secim.yamaPuan > 50, 'puan ' + k.secim.yamaPuan); assert.equal(k.secim.mazgal, 1); assert.deepEqual(k.defter.map(n => n.tur).sort(), ['cukur', 'mazgal']); assert.ok(r.t > 120 && r.t < 420, 'süre ' + r.t);
});
test('sayfa yenilenince her adım kaldığı yerden sürer ve görev yine biter', async () => { for (const [ad, k] of ara.filter(a => a[1].acik)) { const h = dunyaYap(2, G, { kayit: JSON.stringify(k) }); assert.equal(await h.surdur(), true, ad); const r = await oynat(h, el2(YER, dunya, yerel), { enCok: 500 }); assert.equal(r.kaldi, null, ad + ' adımından sürdürülünce takıldı: ' + r.kaldi); } });
test('çukur, mazgal ve durulan yerler binanın içinde değil', () => { for (const [ad, y] of Object.entries(YER)) if (Array.isArray(y) && y.length >= 2 && y.every(Number.isFinite)) assert.ok(!T.it(...dunya(y[0], y[1]), 0.3), ad); });
for (const ad of ['g2ac', 'g2iz', 'g2son']) test('sahne ' + ad, async () => { const { sure, kusur } = sahneDenetle((await import(`../public/js/hikaye/sahne/${ad}.js`)).default); assert.deepEqual(kusur, []); assert.ok(sure >= 25 && sure <= 70, 'süre ' + sure); });
test('masadaki elin gölgelendiricisi kurulur: kolun ucu düz kesilir, eldivenin yerini çıplak el alır', async () => {
  const { THREE } = await import('./hikaye-dunya.mjs'), { isciMalzeme } = await import('../public/js/hikaye/isci/isci-malzeme.js'), { elMalzeme } = await import('../public/js/hikaye/alet/masa-eli.js'), L = THREE.ShaderLib.standard, s = { uniforms: {}, vertexShader: L.vertexShader, fragmentShader: L.fragmentShader }; assert.ok(isciMalzeme);
  elMalzeme({}, { renk: null, kabartma: null }).onBeforeCompile(s); assert.match(s.fragmentShader, /if \(iElT\(vB\)\.x < -0\.25000\) discard; iBoya\(\); diffuseColor/); assert.match(s.fragmentShader, /iDeriH\(p\)/);
});
test('sabunlu su: gölgelendirici kurulur, köpük yalnız istenince vardır', async () => {
  const { THREE } = await import('./hikaye-dunya.mjs'), { SuYolu } = await import('../public/js/hikaye/alet/kova.js'), y = new SuYolu({ l: [[0, 0, 0.2], [1, 0, 0.2], [2, 0, 0.3]], zemin: () => 0 }), L = THREE.ShaderLib.standard, s = { uniforms: {}, vertexShader: L.vertexShader, fragmentShader: L.fragmentShader };
  y.mal.onBeforeCompile(s); assert.match(s.fragmentShader, /suK = mix\(yog/); assert.equal(s.uniforms.kopuk.value, 0); y.koy({ on: 1, kopuk: 0.8 }, 0); assert.equal(s.uniforms.kopuk.value, 0.8); y.koy({ on: 1 }, 0); assert.equal(s.uniforms.kopuk.value, 0.8, 'verilmezse eskisi kalır'); y.boz();
});
