// Görev yerindeki yuvarlak: konteyneri sarar, kamyonun içinde kalmaz, varınca söner, sınırda yanıp sönmez; hikâyede tek yerden yürür.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { dunyaYap, THREE } from './son-dunya.mjs';
const { YerIsareti, yerlestir, vardi, YAYA_R, ARAC_R } = await import('../public/js/hikaye/yer-isareti.js');
test('konteynerin çevresini sarar, kamyonun yanına çıkar', () => {
  assert.deepEqual(yerlestir(5, 6), { x: 5, z: 6, r: YAYA_R }); assert.equal(yerlestir(5, 6, [], true).r, ARAC_R);
  const kap = { x: 0, z: 0, cs: 1, sn: 0, a: 0.6, b: 0.5 }; assert.ok(yerlestir(0, 0, [kap]).r > Math.hypot(0.6, 0.5));
  for (const aci of [0, 0.7, 2.1]) { const k = { x: 10, z: -4, cs: Math.cos(aci), sn: Math.sin(aci), a: 1.25, b: 4 }, q = yerlestir(10.4 * 1, -4, [k]), dx = q.x - k.x, dz = q.z - k.z, a = Math.abs(dx * k.cs - dz * k.sn), b = Math.abs(dx * k.sn + dz * k.cs); assert.ok(a > k.a || b > k.b, 'kamyonun içinde kaldı ' + aci); assert.ok(Math.hypot(dx, dz) < 6); }
});
test('belirir, yere yatar, varınca söner', () => {
  const I = new YerIsareti(), zemin = (x, z) => x > 0.5 ? 0.15 : 0, y = { x: 0, z: 0, r: 1 }; for (let i = 0; i < 30; i++) I.adim(1 / 30, y, { zemin, uzak: 20 }); assert.equal(I.a, 1); assert.ok(I.grup.visible && Math.abs(I.disk.scale.x - 1) < 0.02);
  const P = I.g.attributes.position; for (let i = 0; i < P.count; i++) assert.ok(Math.abs(P.getY(i) - zemin(P.getX(i), 0) - 0.035) < 1e-6); for (let i = 0; i < 12; i++) I.adim(1 / 30, y, { zemin, son: true }); assert.equal(I.grup.visible, false);
  for (let i = 0; i < 30; i++) I.adim(1 / 30, y, { zemin }); for (let i = 0; i < 40; i++) I.adim(1 / 30, { x: 30, z: 0, r: 1 }, { zemin }); assert.equal(I.grup.position.x, 30, 'yeni yere geçmedi'); assert.equal(I.a, 1);
  assert.ok(vardi({ u: 0.5, r: 1 }) && !vardi({ u: 1.5, r: 1 }) && vardi({ u: 9, r: 1, is: true }) && vardi({ u: 3, r: 2.4, arac: true }) && !vardi({ u: 5, r: 2.4, arac: true })); void THREE;
});
test('ilk bölümde sıradaki konteynerde belirir, mavi kare çizilmez', async () => {
  const h = await dunyaYap(1, {}); await h.basla(1, { adim: 1 }); const g = { ileri: 0, yan: 0, kos: false, bakX: 0, bakY: 0 }; for (let i = 0; i < 20; i++) h.adim(1 / 30, g); h.isler[0].is(); for (let i = 0; i < 60; i++) h.adim(1 / 30, g);
  const y = h.g.yer; assert.ok(y); assert.ok(h.yerI.grup.visible, 'işaret yok'); assert.ok(Math.hypot(h.yerI.grup.position.x - y[0], h.yerI.grup.position.z - y[1]) < 3); h.birak(); assert.equal(h.yerI.grup.visible, false);
  const E = fs.readFileSync(new URL('../public/js/ekran.js', import.meta.url), 'utf8'), O = fs.readFileSync(new URL('../public/js/oyun.js', import.meta.url), 'utf8'); assert.match(O, /hy \? \{ v: hy, ad: '', yuvarlak: true \}/); assert.match(E, /if \(!p\.dis && R\)/);
});
