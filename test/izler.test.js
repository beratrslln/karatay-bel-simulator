// Yamanın izi: kayıtta yama yoksa hiçbir şey kurulmaz, varsa bir kez kurulur; görev oynanırken gizlenir. Defterdeki çay izi her açılışta çizilir.
import test from 'node:test'; import assert from 'node:assert/strict'; import { THREE } from './hikaye-dunya.mjs'; const { izleriKur, izGizle } = await import('../public/js/hikaye/izler.js'), { AsfaltAlan } = await import('../public/js/hikaye/yuzey/asfalt-alan.js'), { YAMA } = await import('../public/js/hikaye/yuzey/asfalt.js');
test('yama izi kayıttan kurulur, iki kez kurulmaz, görevde gizlenir', async () => {
  const sahne = new THREE.Scene(), ortak = { sahne, zemin: () => 0, isle() {} }; assert.equal(await izleriKur({ ...ortak, secim: {} }), null); assert.equal(sahne.children.length, 0);
  const a = new AsfaltAlan(); for (const [u, v] of [[-0.3, -0.15], [0.3, -0.15], [-0.3, 0.2], [0.3, 0.2]]) a.dok(u, v, 0.0215); const secim = { yama: a.yaz() }, bir = await izleriKur({ ...ortak, secim }); assert.equal(sahne.children.length, 1); assert.equal(await izleriKur({ ...ortak, secim }), bir);
  izGizle(true); assert.equal(sahne.children[0].visible, false); izGizle(false); assert.equal(sahne.children[0].visible, true); const k = new THREE.Box3().setFromObject(sahne), o = k.getCenter(new THREE.Vector3()); assert.ok(Math.hypot(o.x - YAMA.yer[0], o.z - YAMA.yer[1]) < 1.5, o.toArray().join());
  a.dok(0, 0, 0.01); await izleriKur({ ...ortak, secim: { yama: a.yaz() } }); assert.equal(sahne.children.length, 1);
});
test('yol payı oyunun çizdiği yolla aynıdır', async () => {
  const fs = await import('node:fs'), KOK = process.env.KONYA_KOK ? process.env.KONYA_KOK + '/' : new URL('../public/', import.meta.url), oku = async a => { const { paketAc } = await import('../public/js/paket.js'), b = fs.readFileSync(typeof KOK === 'string' ? KOK + 'veri/' + a : new URL('veri/' + a, KOK)); return paketAc(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
  const { YolYuzey } = await import('../public/js/yolyuzey.js'), { yolPayi, yolluZemin } = await import('../public/js/hikaye/yuzey/yol-kot.js'), q = new YolYuzey({ arazi: () => 0, kent: () => true }); await q.ekle(await oku('yol.bin')); q.bitir();
  let en = 0, say = 0, fark = 0; for (let x = 380; x <= 495; x += 1.7) for (let z = -500; z <= -390; z += 1.7) { const g = q.kot(x, z, 9), b = yolPayi(x, z); say++; if (Math.abs(g - b) > 0.03) fark++; if (b > 0.2) en++; }
  for (const [ad, x, z] of [['yama', ...YAMA.yer], ['mazgal', YAMA.yer[0] - 3, YAMA.yer[1] + 2.27], ['kaldırım', 452, -432.4]]) assert.ok(Math.abs(q.kot(x, z, 9) - yolPayi(x, z)) < 0.012, ad + ' ' + q.kot(x, z, 9) + ' ' + yolPayi(x, z));
  assert.ok(en > 200 && fark / say < 0.06, `farklı ${fark} / ${say}`); const z1 = yolluZemin(() => 0); assert.equal(yolluZemin(z1), z1);
});
test('zemin yolu zaten biliyorsa yolaCik hiçbir şeyi iki kez yükseltmez, bilmiyorsa bir kez yükseltir', async () => {
  const { yolluZemin: oyunun } = await import('../public/js/yolyuzey.js'), { yolaCik } = await import('../public/js/hikaye/yuzey/yol-kot.js'), ham = () => 5, yer = YAMA.yer, kot = z => +z(...yer).toFixed(3); assert.equal(typeof oyunun, 'function');
  const kur = z => { const d = { zemin: z, yaya: { zemin: z }, oyuncu: { zemin: z }, yonet: { zemin: z, sin: { zemin: z.yumusak || z } } }; return [d, [d, d.yaya, d.oyuncu, d.yonet, d.yonet.sin]]; };
  const pay = { kot: () => 5.248, yol: () => true }, yollu = Object.assign(() => 5.248, { yol: true, ham, yuzey: pay, yumusak: () => 5.2 }); for (const z of [ham, yollu]) { const [d, L] = kur(z), once = L.map(q => q.zemin), geri = yolaCik(d); for (const q of L) assert.equal(kot(q.zemin), 5.248); const geri2 = yolaCik(d); for (const q of L) assert.equal(kot(q.zemin), 5.248); geri2(); geri(); L.forEach((q, i) => assert.equal(q.zemin, once[i])); if (z === yollu) { const [d2] = kur(z); yolaCik(d2); assert.equal(d2.zemin, z); assert.equal(d2.yaya.zemin, z); assert.equal(d2.oyuncu.zemin, z); } }
});
