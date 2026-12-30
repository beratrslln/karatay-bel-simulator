// Odadaki arkadaşın arabasına ve uçağına yolcu olarak binme: paket, koltuk, yakınlık, birlikte gitme, inme ve sürücünün ayrılması.
import test from 'node:test'; import assert from 'node:assert/strict'; import { registerHooks } from 'node:module';
import { dunya, durum, ARABA } from './oda-dunya.js'; import { durumYaz, durumOku, durumBoyu, paketYaz, paketOku } from '../public/js/oda-paket.js';
registerHooks({ resolve(ad, b, s) { return ad === 'three' ? { url: new URL('../public/vendor/three/three.module.js', import.meta.url).href, shortCircuit: true } : s(ad, b); } });
globalThis.document ||= { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => new Proxy({}, { get: (t, k) => k === 'canvas' ? {} : (...a) => k === 'createImageData' || k === 'getImageData' ? { data: new Uint8ClampedArray(4 * (a.at(-2) || 1) * (a.at(-1) || 1)) } : { addColorStop() {} }, set: () => true }) }) };
const THREE = await import('three'), { OdaOyun } = await import('../public/js/oda-oyun.js'), { Yolcu, aracOf, koltukSay, bosKoltuk, yakinArac } = await import('../public/js/oda-yolcu.js');
const yaya = o => ({ x: 0, y: 0, z: 0, bas: 0, egim: 0, surat: 0, kos: false, yerde: true, binek: null, ...o }), jet = o => ({ x: 0, y: 1.4, z: 0, q: [0, 0, 0, 1], hx: 0, hy: 0, hz: 0, devir: 0, ay: 0, takim: 1, yerde: true, askida: false, kaza: false, ucak: 0, ...o });
const kisi = (no, ek = {}) => ({ no, ad: 'P' + no, bekliyor: false, jet: jet(ek.jet), yaya: ek.yaya ? yaya(ek.yaya) : null }), surucu = (no, y = {}, b = {}) => kisi(no, { yaya: { ...y, binek: { ...ARABA, hiz: 0, b: 0, ...b } } }), otur = (no, kim, koltuk, arac = 'araba') => kisi(no, { yaya: { binek: { tur: 'yolcu', no: kim, koltuk, arac } } });
function oyun(liste, ben = 9) {
  const y = { x: 0, y: 0, z: 0, bas: 0, tabanlar: { it: () => false }, _dolu: () => false, bosNokta: (x, z) => [x, z] }, o = Object.create(OdaOyun.prototype), l = { binek: null, mesaj: [], yanina: [] };
  Object.assign(o, { liste, ag: { durum: 'bagli', no: ben }, d: {}, h: { yaya: () => l.yuru === false ? null : y, binek: () => l.binek, mesaj: m => l.mesaj.push(m), yanina: (...a) => l.yanina.push(a), ucus: { zemin: () => 0, konum: { x: 5, y: 6, z: 7 } } } }); return Object.assign(l, { o, y });
}
const G = { bakX: 0, bakY: 0 };

test('paket: yolcu 55 bayttır, okunur, kısa ya da uzun olanı geri çevrilir', () => {
  for (const b of [{ tur: 'yolcu', no: 3, koltuk: 2, arac: 'araba' }, { tur: 'yolcu', no: 8, koltuk: 7, arac: 'ucak' }]) { const t = durumYaz(durum({ x: 1 }, yaya({ x: 4, binek: b }))); assert.equal(t.byteLength, 55); assert.equal(durumBoyu(new DataView(t)), 55); assert.deepEqual(durumOku(t).d.yaya.binek, b); assert.equal(durumOku(t.slice(0, 54)), null); const p = paketOku(paketYaz([{ no: 1, tampon: t }, { no: 2, tampon: durumYaz(durum({ x: 2 })) }])); assert.equal(p.length, 2); assert.equal(p[1].d.jet.x, 2); }
});
test('koltuk: arabada üç, sporda bir, jette bir, yolcu uçağında yedi kişi; aynı koltukta küçük numara kalır', () => {
  const s = surucu(1), l = [s]; assert.equal(koltukSay(s), 3); assert.equal(koltukSay(surucu(1, {}, { b: 1 })), 1); assert.equal(koltukSay(kisi(1)), 1); assert.equal(koltukSay(kisi(1, { jet: { ucak: 1 } })), 7); assert.equal(koltukSay(kisi(1, { yaya: {} })), 0, 'uçağından inmiş'); assert.equal(aracOf(otur(2, 1, 1)), null, 'yolcunun yanına binilmez');
  assert.equal(bosKoltuk(l, s, 9), 1); l.push(otur(2, 1, 1), otur(3, 1, 2)); assert.equal(bosKoltuk(l, s, 9), 3); l.push(otur(4, 1, 3)); assert.equal(bosKoltuk(l, s, 9), 0);
  const iki = [s, otur(2, 1, 1), otur(5, 1, 1)]; assert.equal(bosKoltuk(iki, s, 2, 1), 1); assert.equal(bosKoltuk(iki, s, 5, 1), 2);
});
test('yakınlık: yalnız duran aracın yanında; giden, uzaktaki ve bekleyen sayılmaz', () => {
  const y = { x: 2, y: 0, z: 0 }; assert.equal(yakinArac([surucu(1)], y).arac, 'araba'); assert.equal(yakinArac([surucu(1, {}, { hiz: 5 })], y), null); assert.equal(yakinArac([surucu(1, { x: 20 })], y), null); assert.equal(yakinArac([{ ...surucu(1), bekliyor: true }], y), null); assert.equal(yakinArac([surucu(1, { y: 6 })], y), null, 'köprünün üstünde');
  assert.equal(yakinArac([kisi(1)], y).arac, 'ucak'); assert.equal(yakinArac([kisi(1, { jet: { yerde: false } })], y), null); assert.equal(yakinArac([kisi(1, { jet: { kaza: true } })], y), null); assert.equal(yakinArac([kisi(1), surucu(2, { x: 3 })], y).o.no, 2, 'yakın olan');
});
test('arabada yolcu sürücüyle birlikte gider, giderken inemez, durunca yanına iner', () => {
  const s = surucu(1), k = oyun([s]), b = k.binek = k.o.yolcuOl(s), kam = new THREE.PerspectiveCamera(); for (let i = 0; i < 600; i++) { s.yaya.x += 0.4; s.yaya.binek.hiz = 24; k.o._yolcular(k.o.liste); b.adim(1 / 60, G); b.kamera(1 / 60, kam); assert.ok(Math.hypot(kam.position.x - s.yaya.x, kam.position.z - s.yaya.z) < 1.5, 'kamera araçta'); }
  assert.equal(b.x, s.yaya.x); assert.equal(s.adGizli, true); assert.equal(b.in(), null); assert.match(b.neden, /durunca/); assert.equal(b.dugme, ''); b.kameraDegis(); assert.equal(b.kamera(0.016, kam).kes, true); assert.ok(kam.position.distanceTo(new THREE.Vector3(b.x, b.y, b.z)) < 9);
  s.yaya.binek.hiz = 0; b.adim(1 / 60, G); assert.equal(b.dugme, 'Arabadan in'); const y = b.in(); assert.ok(Math.abs(Math.hypot(y.x - b.x, y.z - b.z) - 1.6) < 0.4); assert.deepEqual(b.ag(), { tur: 'yolcu', arac: 'araba', no: 1, koltuk: 1 });
});
test('uçakta yolcu: havada kendi uçağına geçer, yerde iner; kazada bekler', () => {
  const s = kisi(1, { jet: { yerde: false, y: 300, hz: -200 } }), k = oyun([s]), b = k.binek = k.o.yolcuOl(s), kam = new THREE.PerspectiveCamera(); assert.equal(b.dugme, 'Kendi uçağına geç'); const h = b.in().hava; assert.equal(h.yaya, null); assert.equal(h.jet.y, 300);
  for (const m of ['koltuk', 'takip', 'kanat']) { assert.equal(b.kamera_, m); for (let i = 0; i < 60; i++) { s.jet.z -= 3.3; b.kamera(1 / 60, kam); } assert.ok(kam.position.toArray().every(Number.isFinite) && Math.hypot(kam.position.x, kam.position.y - 300, kam.position.z - s.jet.z) < 25, m); b.kameraDegis(); }
  s.jet.kaza = true; b.adim(0.016, G); assert.equal(b.in(), null); assert.equal(b.cikti, false); s.jet = jet(); b.adim(0.016, G); assert.equal(b.dugme, 'Uçaktan in'); assert.ok(Number.isFinite(b.in().x));
});
test('sürücü inince yolcu da iner; ayrılınca kısa kopma beklenir, sonra iner; koltuk doluysa kalkar', () => {
  const s = surucu(1), k = oyun([s]); let b = k.o.yolcuOl(s); s.yaya.binek = null; b.adim(0.016, G); assert.equal(b.cikti, true); assert.ok(b.in().x !== undefined); assert.match(k.mesaj.at(-1), /indi/);
  const u = kisi(1, { jet: { yerde: false, y: 200 } }), t = oyun([u]); b = t.o.yolcuOl(u); t.o.liste = []; for (let i = 0; i < 180; i++) b.adim(1 / 60, G); assert.equal(b.cikti, false, 'üç saniyelik kopma'); for (let i = 0; i < 240; i++) b.adim(1 / 60, G); assert.equal(b.cikti, true); assert.equal(b.in().hava.jet.y, 200);
  const p = kisi(1), q = oyun([p], 5); b = q.o.yolcuOl(p); q.o.liste.push(otur(2, 1, 1, 'ucak')); b.adim(0.016, G); assert.equal(b.cikti, true); assert.match(q.mesaj.at(-1), /doldu/); assert.equal(q.o.yolcuOl(p), null);
});
test('herkes yolcuyu sürücünün yerinde görür; adı sürücünün yanına yazılır, bana binen bir kez bildirilir', () => {
  const s = surucu(1, { x: 50, z: 60 }), a = otur(2, 1, 1), c = otur(3, 9, 1, 'ucak'), k = oyun([a, s, c]); k.yuru = false; for (let i = 0; i < 5; i++) k.o._yolcular(k.o.liste); assert.deepEqual([a.yaya.x, a.yaya.z, a.adGizli, s.adlar], [50, 60, true, 'P1, P2']); assert.deepEqual([c.yaya.x, c.yaya.y, c.adGizli], [5, 6, true]); assert.deepEqual(k.mesaj, ['P3 uçağına bindi']);
  k.o.yolcuDon({ no: 1, arac: 'araba' }); k.o._yolcular(k.o.liste); assert.equal(k.yanina.length, 1); assert.equal(k.yanina[0][1], true); k.o._yolcular(k.o.liste); assert.equal(k.yanina.length, 1);
});
test('ağ üstünden: yolcu kesintisiz görünür, koltuk değişimi hemen gider', async () => {
  const D = dunya({ gec: r => 20 + r() * 40, kayip: 0.1 }), [a, b] = await D.ikili(), t0 = D.t; let n = 0; while (D.t < t0 + 4000) { await D.ilerlet(1000 / 60); const t = (D.t - t0) / 1000; a.yolla(durum({ yerde: true }, yaya({ x: t * 90, binek: { tur: 'yolcu', no: 2, koltuk: t > 2 ? 2 : 1, arac: 'ucak' } })), D.t); const [o] = b.oku(D.t); if (o?.yaya) { n++; assert.equal(o.yaya.binek.no, 2); assert.ok(Number.isFinite(o.yaya.x)); assert.deepEqual(Object.keys(o.yaya.binek).sort(), ['arac', 'koltuk', 'no', 'tur']); if (t > 2.5) assert.equal(o.yaya.binek.koltuk, 2); } } assert.ok(n > 180);
});
