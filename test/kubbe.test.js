// Havada asılı çarpışma kutusu ve kelebek bahçesinin kubbesi: uçak içinden geçemez, içeride yürünür, eski yapıların kutuları olduğu gibi kalır.
import test from 'node:test'; import assert from 'node:assert/strict'; import { dunyaKur, THREE, OYUN } from './doseme-dunya.mjs'; import { pathToFileURL } from 'node:url';
const { Simgeler } = await import(pathToFileURL(OYUN + 'public/js/simgeler.js').href), { Yapici } = await import(pathToFileURL(OYUN + 'public/js/ortak.js').href);
const kur = async (kutular, egimli, zemin) => { const s = new Simgeler(); s.liste = [{ ad: 'a', isim: 'a', x: 30, z: 30, r: 40, egimli, m: { kur() { const g = new THREE.Group(); g.userData = { carpisma: kutular }; return g; } } }]; await s.kur(zemin, []); return { s, k: s.kutu.get('0,0') }; };
test('tabanı verilmeyen kutu eskisi gibidir: aynı alanlar, eğimli yerde en alçak zemine iner, 2 m altına kadar çarpar', async () => {
  const y = new Yapici(1); y.it(4, 2, -3, 0.5, () => y.engel(1, 2, 6, 4, 9, 0.2)); assert.deepEqual(Object.keys(y.carpisma[0]), ['x', 'z', 'gen', 'der', 'yuk', 'don', 't']); assert.equal(y.carpisma[0].yuk, 11); assert.equal(y.carpisma[0].t, 2);
  const zemin = x => 100 - (x - 30) * 0.5, l = [{ x: 0, z: 0, gen: 10, der: 6, yuk: 9 }], duz = await kur(l, false, zemin), eg = await kur(l, true, zemin); assert.ok(Math.abs(duz.k[0].y0 - 100.05) < 1e-9 && Math.abs(duz.k[0].h - 109.05) < 1e-9); assert.ok(Math.abs(eg.k[0].y0 - 97.2) < 1e-9, 'eğimli taban ' + eg.k[0].y0); assert.equal(duz.k[0].asili, undefined);
  assert.equal(duz.s.carp(30, 98.2, 30), 'a'); assert.equal(duz.s.carp(30, 97.9, 30), null); assert.equal(eg.s.carp(30, 95.3, 30), 'a'); assert.equal(eg.s.carp(30, 109.2, 30), null);
});
test('asılı kutunun tabanı eğimli yerde de yerinde kalır', async () => {
  const y = new Yapici(1); y.it(0, 1, 0, 0, () => y.engel(0, 0, 10, 6, 9, 0, 5)); const [c] = y.carpisma; assert.deepEqual([c.y0, c.t, c.yuk, c.asili], [6, 6, 10, true]);
  const { s, k } = await kur([c], true, x => 100 - (x - 30) * 0.5); assert.ok(Math.abs(k[0].y0 - 106.05) < 1e-9 && Math.abs(k[0].h - 110.05) < 1e-9); assert.equal(s.carp(30, 108, 30), 'a'); assert.equal(s.carp(30, 103.9, 30), null, 'altı boş'); assert.equal(s.carp(30, 110.2, 30), null);
});

const W = await dunyaKur({ yalniz: ['kelebek'] }), S = W.simgeler.liste[0], P0 = 2.3, carp = (x, u, z) => W.simgeler.carp(S.x + x, S.y + u, S.z + z);
test('uçak kubbelerin içinden geçemez: her yönden, saniyede 30 karede 120 m/sn ile', () => {
  let say = 0; for (const [x, z, ...U] of [[-28, 20, 5.6, 6.6], [-22, 8, 6, 7.5], [-10, 6, 5, 9], [0, 0, 4, 11], [10, 0, 5, 10], [24, 6, 5, 9], [35, 13, 5, 6.4], [0, -21, 4, 7], [31, -9, 4, 7]]) for (const u of U) for (let i = 0; i < 24; i++) for (const e of [-0.25, 0, 0.12]) {
    const a = i / 24 * Math.PI * 2 + 0.05; let vur = null; for (let s = -160; s < 160 && !vur; s += 4) if (carp(x + Math.cos(a) * Math.cos(e) * s, P0 + u + Math.sin(e) * s, z + Math.sin(a) * Math.cos(e) * s)) vur = s; assert.ok(vur !== null, `geçti: ${x},${u},${z} yön ${i} eğim ${e}`); say++; }
  assert.ok(say > 1200);
});
test('kubbenin dışında boşluğa çarpılmaz', () => { for (const [x, z] of [[-52, 24], [-34, 40], [0, 34], [14, 30], [52, -14], [30, -28], [-22, -30], [8, -38]]) for (const u of [4, 7, 11, 16]) assert.equal(carp(x, P0 + u, z), null, `${x},${u},${z}`); for (let x = -46; x < 47; x += 4) for (let z = -34; z < 34; z += 4) assert.equal(carp(x, P0 + 20.5, z), null, `üstü ${x},${z}`); });
test('içeride yürünür ve zıplanır, kapıdan girilir', () => {
  const git = l => { const k = W.kisi().koy(S.x + l[0][0], S.z + l[0][1], 0); let i = 1, t = 0; while (i < l.length && t++ < 6000) { const ex = S.x + l[i][0] - k.x, ez = S.z + l[i][1] - k.z; if (Math.hypot(ex, ez) < 0.45) { i++; continue; } k.bas = Math.atan2(ex, -ez); k.adim(1 / 30, { ileri: 1, yan: 0, zipla: t % 40 === 0 }); } assert.equal(i, l.length, `takıldı: ${l[i]} (${(k.x - S.x).toFixed(1)}, ${(k.z - S.z).toFixed(1)})`); return k; };
  const YOL = [[-13.2, -8.7], [-14.6, -4.4], [-16.8, -1.9], [-19, 0.6], [-22.5, 3.7], [-26, 6.8], [-29.5, 10.3], [-33, 14], [-36, 17.6], [-38.2, 21.4], [-38.4, 24.6], [-37.2, 27.4], [-33.8, 28.6], [-30, 28.1], [-25, 26.8], [-20, 25.3], [-9, 21.3], [0, 16.9], [7, 12.3], [10, 11], [13, 10.5], [19, 13.8], [25.5, 18.9], [29, 20.2], [32.5, 19.9], [36, 18.2]];
  git([[-34, -12], [-24, -14], [-19.5, -12.5], [-15.6, -10.8], [-13.2, -8.7]]); const k = git(YOL); assert.ok(k.y - S.y > P0 - 0.1 && k.y - S.y < P0 + 0.5, 'doğu kanadı ' + (k.y - S.y)); git(YOL.slice().reverse());
});
test('uzak cam: kafes köşesi ve cam ortası ayrı renktedir, telefon düzeyinin uzak ağında düz tek renk görünmez', async () => {
  const { UZAKCAM, UZAKRENK, uzakUv } = await import(pathToFileURL(OYUN + 'public/js/yapilar/kelebek-doku.js').href), m = UZAKCAM(); assert.ok(!m.userData.olcek, 'olcek verilirse uzak ağ dokunun yerini değil ortalamasını okur'); assert.equal(m.visible, false); const l = c => parseInt(c.slice(1, 3), 16) + parseInt(c.slice(3, 5), 16) + parseInt(c.slice(5, 7), 16);
  for (let k = 0; k < 16; k += 4) assert.ok(l(UZAKRENK[k + 2]) > 1.3 * Math.max(l(UZAKRENK[k]), l(UZAKRENK[k + 1])), 'kafes camdan açık: ' + k); let ag = null; S.g.traverse(o => { if (o.material?.name === 'kb-uzakcam' && o.name.startsWith('kaba')) ag = o; }); assert.ok(ag, 'uzak cam kaba hâlde'); const u = ag.geometry.attributes.uv.array, goz = new Set(); for (let i = 0; i < u.length; i += 2) goz.add(Math.floor(u[i] * 4) + ',' + Math.floor((1 - u[i + 1]) * 4)); assert.ok(goz.size >= 9, 'kullanılan renk ' + goz.size); assert.deepEqual(uzakUv(5).map(v => v * 8), [3, 5]);
});
