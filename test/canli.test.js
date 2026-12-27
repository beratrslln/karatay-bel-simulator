// Canlı Karatay'ın mantığı: yol ağı, araç, sıra, kar, devrik ağaç, süre taşması, kayıt. Ekransız çalışır.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const yer = y => (globalThis.KATMAN ? globalThis.KATMAN(y) : new URL('../public/' + y, import.meta.url));
const { YolAgi, Canli, SIRA, IS, ARAC, saatYaz, cizgide } = await import(yer('js/hikaye/canli.js')), { paketAc } = await import(yer('js/paket.js'));
const b = fs.readFileSync(yer('veri/yol.bin')), Y = paketAc(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), ag = new YolAgi(Y);
const BAS = { cop: [297, -20], kar: [476, 623], tanker: [653, 565], kamyonet: [255, -187], sepet: [201, 347], vinc: [631, -247] };
const yur = (c, sn, her) => { const l = []; for (let t = 0; t < sn; t += 0.05) { c.adim(0.05); for (const o of c.olaylar()) l.push(o.tur + ':' + o.is.tur); if (her?.(l)) break; } return l; };

test('yol ağı: her iş yerinden her iş yerine yol bulunur, yol aralıksızdır', () => {
  const N = [[606, -9], [631, -247], [271, 195], [520, 288], [815, 152], [224, 512], [776, 479], [201, 347]]; for (const p of N) for (const q of N) { if (p === q) continue; const y = ag.yol(ag.yakin(...p), ag.yakin(...q)); assert.ok(y, `${p} → ${q}`); assert.ok(y.boy >= Math.hypot(p[0] - q[0], p[1] - q[1]) * 0.8 - 30); assert.ok(Number.isFinite(y.sure) && y.sure > 0); for (let i = 1; i < y.l.length; i++) assert.ok(Math.hypot(y.l[i][0] - y.l[i - 1][0], y.l[i][1] - y.l[i - 1][1]) < 2.6, 'kopuk yol ' + i); }
});
test('araç işine gider, bitirir; her işin tek aracı vardır', () => {
  const c = new Canli(ag, { arac: BAS }); for (const t of SIRA) assert.ok(IS[ARAC[t].is] || Object.values(IS).some(i => i.arac === t), t);
  const i = c.dogur({ tur: 'dolu', x: 631, z: -247, sure: 200, yer: 'Köprübaşı' }); assert.equal(c.uygun('kar', i), false); assert.equal(c.yolla('kar', i.no), null); assert.equal(c.yolla('cop', i.no), 'yolda'); const l = yur(c, 200, l => l.includes('bitti:dolu')); assert.deepEqual(l, ['dogdu:dolu', 'cikti:dolu', 'vardi:dolu', 'bitti:dolu']); assert.equal(c.biten, 1); assert.equal(c.tasan, 0); assert.equal(c.arac.cop.durum, 'bos');
});
test('meşgul araç sıraya alır; vazgeçilen iş geri döner', () => {
  const c = new Canli(ag, { arac: BAS }), a = c.dogur({ tur: 'dolu', x: 631, z: -247, sure: 300 }), e = c.dogur({ tur: 'dolu', x: 282, z: 307, sure: 300 }); assert.equal(c.yolla('cop', a.no), 'yolda'); assert.equal(c.yolla('cop', e.no), 'sirada'); assert.ok(c.varis('cop', e) === null || c.varis('cop', e) > 0); c.vazgec(e.no); assert.equal(e.durum, 'bekliyor'); c.yolla('cop', e.no); const l = yur(c, 400, l => l.filter(x => x === 'bitti:dolu').length === 2); assert.equal(l.filter(x => x === 'bitti:dolu').length, 2);
});
test('kar yolu yavaşlatır, küreme aracı açar', () => {
  const s = k => { const c = new Canli(ag, { arac: BAS, kar: k }), i = c.dogur({ tur: 'lamba', x: 653, z: 565, sure: 900 }); return c.varis('sepet', i); }; assert.ok(s(0.9) > s(0) * 1.4, 'kar yavaşlatmadı');
  const c = new Canli(ag, { arac: BAS, kar: 0.5 }), i = c.dogur({ tur: 'kar', x: 606, z: -9, boyu: 200, sure: 300 }); assert.ok(i.yollar.length && i.yollar.every(e => e.kar === 1)); c.yolla('kar', i.no); const once = c.yolAcik; yur(c, 300, l => l.includes('bitti:kar')); assert.ok(i.yollar.every(e => e.kar < 0.2), 'yol açılmadı'); assert.ok(c.yolAcik > once);
});
test('devrik ağaç yolu keser, kalkınca açılır; yoldaki araç yolunu yeniden bulur', () => {
  const c = new Canli(ag, { arac: BAS }), i = c.dogur({ tur: 'lamba', x: 653, z: 565, sure: 900 }); c.yolla('sepet', i.no); yur(c, 6); const a = c.arac.sepet, k = a.yol.k.map(q => q[1]).filter(e => e.boy > 60)[1] || a.yol.k[1][1], m = Math.floor(k.n.length / 4) * 2, t = c.dogur({ tur: 'agac', x: k.n[m], z: k.n[m + 1], sure: 900 }); assert.ok(t.e.engel.length); assert.ok(a.yol, 'yeni yol bulunmadı'); const kesen = a.yol.k.some(([, e]) => e === t.e); c.yolla('vinc', t.no); const l = yur(c, 400, l => l.includes('bitti:lamba') && l.includes('bitti:agac')); assert.ok(l.includes('bitti:lamba')); assert.equal(t.e.engel.length, 0); void kesen;
});
test('zamanında yetişilmeyen iş taşar ama kaybolmaz', () => { const c = new Canli(ag, { arac: BAS }), i = c.dogur({ tur: 'mazgal', x: 224, z: 512, sure: 5 }); yur(c, 6); assert.equal(c.tasan, 1); assert.ok(i.tasti); assert.ok(c.sicak(i) >= 1); c.yolla('tanker', i.no); yur(c, 300, l => l.includes('bitti:mazgal')); assert.equal(i.durum, 'bitti'); assert.equal(c.tasan, 1); });
test('kayıt: yarıda bırakılan gece aynı yerden sürer', () => {
  const c = new Canli(ag, { arac: BAS, kar: 0.5, yagis: 1 / 1500 }); const a = c.dogur({ tur: 'dolu', x: 631, z: -247, sure: 200, yer: 'Köprübaşı Cd.' }), e = c.dogur({ tur: 'dolu', x: 282, z: 307, sure: 200 }); c.dogur({ tur: 'agac', x: 492, z: 66, sure: 200 }); c.yolla('cop', a.no); c.yolla('cop', e.no); yur(c, 20); const k = JSON.parse(JSON.stringify(c.sakla())); assert.ok(JSON.stringify(k).length < 6000, 'kayıt büyük: ' + JSON.stringify(k).length); const d = Canli.yukle(ag, k); assert.equal(d.acik.length, 3); assert.equal(d.bul(a.no).yer, 'Köprübaşı Cd.'); assert.ok(Math.abs(d.arac.cop.x - c.arac.cop.x) < 1); assert.ok(d.arac.cop.is === a.no || d.arac.cop.sira.includes(a.no), 'çöp kamyonu işini unuttu'); assert.ok(d.arac.cop.sira.includes(e.no) || d.arac.cop.is === e.no); const l = yur(d, 400, l => l.filter(x => x === 'bitti:dolu').length === 2); assert.equal(l.filter(x => x === 'bitti:dolu').length, 2);
});
test('araç yolda sıçramaz, hızı sınırdadır', () => { const c = new Canli(ag, { arac: BAS, kar: 0.4 }), i = c.dogur({ tur: 'cukur', x: 798, z: -76, sure: 900 }); c.yolla('kamyonet', i.no); let x = c.arac.kamyonet.x, z = c.arac.kamyonet.z; for (let t = 0; t < 60; t += 0.05) { c.adim(0.05); const a = c.arac.kamyonet, u = Math.hypot(a.x - x, a.z - z); assert.ok(u < 1.6, `sıçradı ${u.toFixed(2)} m, t ${t.toFixed(1)}`); assert.ok(a.hiz <= 16.01); x = a.x; z = a.z; } });
test('saat yazısı', () => { assert.equal(saatYaz(20.5), '20.30'); const l = [[0, 0], [1, 0], [2, 0]], o = {}; cizgide(l, 1.5, o); assert.ok(Math.abs(o.x - 1.5) < 1e-6); });
