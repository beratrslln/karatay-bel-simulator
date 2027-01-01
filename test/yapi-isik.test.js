// Yapıların gece ışığı: projektörler duvarın dibinde durur, ışık yukarı çıktıkça ve kaynağa sırtını dönen yüzde söner
import test from 'node:test'; import assert from 'node:assert/strict'; import { registerHooks } from 'node:module';
registerHooks({ resolve(ad, b, s) { return ad === 'three' ? { url: new URL('../public/vendor/three/three.module.js', import.meta.url).href, shortCircuit: true } : s(ad, b); } });
const { projektorler, haritaYap, haritaOku, YapiIsik, YAPI_ISIK } = await import('../public/js/yapi-isik.js');
const kutu = { x: 0, z: 0, gen: 30, der: 20, yuk: 24, don: 0, t: 0 }, BOY = [64, 28, 64];
test('projektörler duvarın dışında durur ve içe bakar; bitişik kutunun içine projektör konmaz', () => {
  const l = projektorler([kutu]); assert.ok(l.length >= 8 && l.length < 40, l.length + ' projektör'); for (const [x, y, z, nx, nz] of l) { assert.ok(Math.abs(x) > 15 || Math.abs(z) > 10); assert.ok(y < 1); assert.ok(x * nx + z * nz < 0, 'içe bakmıyor'); }
  const c = projektorler([kutu, { ...kutu, x: 30 }]); for (const [x, , z] of c) assert.ok(!(Math.abs(x) < 15 && Math.abs(z) < 10) && !(Math.abs(x - 30) < 15 && Math.abs(z) < 10));
});
test('alçak bölümün üstünden yükselen kubbe damdan aydınlanır', () => { const l = projektorler([kutu, { ...kutu, gen: 8, der: 8, yuk: 40 }]).filter(p => p[1] > 20); assert.ok(l.length >= 4, l.length + ' dam projektörü'); for (const p of l) assert.ok(Math.abs(p[1] - 24.4) < 0.01); });
test('dönük kutuda projektörler kutunun kenarlarını izler', () => { const don = 0.6, c = Math.cos(don), s = Math.sin(don); for (const [x, , z] of projektorler([{ ...kutu, don }])) { const X = Math.abs(x * c - z * s), Z = Math.abs(x * s + z * c); assert.ok(X > 15.2 || Z > 10.2, X + ',' + Z); assert.ok(X < 24 && Z < 19); } });
test('ışık dipte parlak, yukarıda sönük; çatı ve ters yüz karanlık', () => {
  const H = haritaYap({ carpisma: [kutu], isiklar: [] }, null, BOY), on = y => haritaOku(H, 0, y, 10.2, 0, 0, 1), dip = on(3), ust = on(22); assert.ok(dip > 0.6, 'dip ' + dip); assert.ok(ust < dip * 0.55, `dip ${dip}, üst ${ust}`); assert.ok(on(10) < dip && on(10) > ust); assert.ok(haritaOku(H, 0, 24.2, 0, 0, 1, 0) < 0.12, 'çatı'); assert.ok(haritaOku(H, 0, 3, 10.2, 0, 0, -1) < dip * 0.3, 'ters yüz');
});
test('lamba çevresini aydınlatır, kırmızı uyarı lambası aydınlatmaz', () => { const u = r => ({ carpisma: [], isiklar: [{ x: 0, y: 5, z: 0, renk: r, boy: 3 }] }), H = haritaYap(u('#ffd9a0'), null, BOY); assert.ok(haritaOku(H, 0, 0.1, 0, 0, 1, 0) > 2 * haritaOku(H, 9, 0.1, 0, 0, 1, 0)); assert.equal(haritaYap(u('#ff3a2a'), null, BOY), null); });
test('bütün yapılar tek haritada: her yapının yeri çizelgede kendi satırındadır', () => {
  const I = new YapiIsik(true), Y = Array.from({ length: 30 }, (_, i) => [Math.round(Math.sin(i * 7.1) * 9000), Math.round(Math.cos(i * 3.3) * 9000)]); for (const [x, z] of Y) I.ekle(x, z, { carpisma: [kutu], isiklar: [] }, null); I.bitir();
  const YUVA = YAPI_ISIK.yapiYer.value.image.width, A = YAPI_ISIK.yapiKar.value, q = YAPI_ISIK.yapiYer.value.image.data, no = new Set(); for (const [x, z] of Y) { const i = (((x * A.x + z * A.y) % YUVA) + YUVA) % YUVA; assert.equal(q[i * 4], x + 0); assert.equal(q[i * 4 + 1], z + 0); assert.equal(q[i * 4 + 3], 1); no.add(q[i * 4 + 2]); } assert.equal(no.size, 30); const d = YAPI_ISIK.yapiIsik.value.image; assert.equal(d.data.length, d.width * d.height * d.depth * 4);
  assert.equal(YAPI_ISIK.yapiIsik.value.clone(), YAPI_ISIK.yapiIsik.value);
});
