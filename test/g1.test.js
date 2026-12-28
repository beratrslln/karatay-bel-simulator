// 1. görev: konteynerlerin yeri, adımların yalnız kayıttan kurulması ve kapanış sahnesinin zamanları. Çizici ve belge yoktur.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { registerHooks } from 'node:module';
registerHooks({ resolve(ad, b, s) { return ad === 'three' ? { url: new URL('../public/vendor/three/three.module.js', import.meta.url).href, shortCircuit: true } : s(ad, b); } });
const THREE = await import('three'), { default: G, KAP, rota, DUR, tur } = await import('../public/js/hikaye/gorev/g1.js'), { default: S } = await import('../public/js/hikaye/sahne/g1son.js'), { sahneKur } = await import('../public/js/hikaye/sinema.js'), { Tabanlar } = await import('../public/js/yaya.js'), { paketAc } = await import('../public/js/paket.js');
const b = fs.readFileSync(new URL('../public/veri/bina.bin', import.meta.url)), T = new Tabanlar(paketAc(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)));

test('beş konteyner: üçü boş, ikisi taşmış; hiçbiri ve tutma yeri binanın içinde değil', () => {
  assert.equal(KAP.length, 5); assert.equal(KAP.filter(k => tur(k) === 'bos').length, 3); assert.equal(KAP.filter(k => tur(k) === 'tasan').length, 2);
  for (const k of KAP) { assert.ok(!T.it(k.x, k.z, 0.75), 'konteyner ' + k.no); const x = k.x - Math.sin(k.bas) * 1.0, z = k.z + Math.cos(k.bas) * 1.0; assert.ok(!T.it(x, z, 0.32), 'tutma yeri ' + k.no); }
});
test('aynı duraktaki iki konteynerin arasından kişi geçer; durak kamyonun arkasındadır', () => {
  for (const a of KAP) for (const c of KAP) if (a.no < c.no && a.durak === c.durak) assert.ok(Math.hypot(a.x - c.x, a.z - c.z) > 2.2, a.no + '-' + c.no);
  DUR.forEach((s, i) => { if (i) assert.ok(s > DUR[i - 1] + 30); const y = rota.yol(s); assert.ok(!T.it(y.x, y.z, 1.4)); });
});

/** Görevin gördüğü dünyanın yalın bir taklidi */
function dunya() {
  const nokta = {}, grup = new THREE.Group(), arac = { grup, olcu: { boy: 9, en: 2.5, yukseklik: 3.3, dingil: 4.4, arka: 4.2, kutular: [[0, 1.6, 0, 1.25, 1.6, 4.4]] }, tekerler: [0, 1, 2, 3], kir() {}, hareket() {}, isik() {}, teker() {}, hiz() {}, adim() {}, farYaz() {}, tepeYonu: v => v.set(0, 0, -1), nokta(ad) { if (!nokta[ad]) { const o = nokta[ad] = new THREE.Object3D(); o.position.set(ad === 'kumanda' ? 1.3 : 1.0, 0.5, 4.8); grup.add(o); } return nokta[ad]; } }, sesler = [], sozler = [], islem = { yer: [0, 0] };
  const olaylar = [], d = { olaylar, tepki: ad => { olaylar.push(ad); return true; }, duzeldi: ad => { olaylar.push("+" + ad); return true; }, an: ad => { olaylar.push(ad); return true; }, araclar: {}, sesler, sozler, islem, kapandi: null, zemin: () => 0, arac(t) { return this.araclar[t] = arac; }, esyalar: () => ({ konteyner: () => { const mat = new THREE.Matrix4(); return { mat, koy(m) { mat.copy(m); }, doluluk() {}, tekerlek() {}, nokta: (a, v) => v.set(0, 1, 0).applyMatrix4(mat) }; } }), aracKutu: () => [], engel() {}, dolu: () => false, trafikAz() {}, saat() {}, sayac() {}, dolum() {}, titret() {}, parkBosalt: () => () => {}, suren: () => null, ses1: a => sesler.push(a), telsiz: (k, m) => sozler.push(m), ic: m => sozler.push(m), yap(l) { this.is = l; },
    yonet: { far() {}, tepe() {}, calisma() {}, isciGor() {} }, isci: { elHedef() { return this; }, durus() {} }, giris: { ileri: 0, yan: 0, kos: false }, g: { kaydet() {} }, kayit: { n: [], nokta(o) { this.n.push(o); } }, defterAc(o) { this.defter = o; }, defterBitti: null,
    M: { S: { CatalIsi: Object.assign(class { deger() {} adim() {} bitir() {} }, { yer: (a, m) => m.copy(a.grup.matrixWorld) }) } },
    oyuncu: { x: 0, z: 0, durgun: 0, mod: null, koy(x, z) { this.x = x; this.z = z; }, koyYumusak(x, z) { this.x = x; this.z = z; }, bakYon() {}, donYavas() {}, arkada() {}, is(o) { this.mod = o; const y = o.yer?.(); if (y) { this.x = y.x; this.z = y.z; } }, birak() { this.mod = null; } } }; return d;
}
test('her adım yalnız kayıttan kurulur (sayfa yenilenince)', () => {
  for (let i = 0; i < G.adim.length; i++) { const a = G.adim[i], d = dunya(), v = JSON.parse(JSON.stringify({ ...G.veri(), biten: KAP.filter(k => k.durak < Math.floor(i / 2)).map(k => k.no) })); a.kur?.(v, d); const y = typeof a.yer === 'function' ? a.yer(v, d) : a.yer, h = typeof a.hedef === 'function' ? a.hedef(v, d) : a.hedef; if (a.her) { assert.equal(typeof h, 'string'); assert.ok(h.length > 2, a.ad); } if (y) assert.ok(y.every(Number.isFinite)); for (let n = 0; n < 20 && a.her; n++) a.her(1 / 30, v, d); }
});
test('kamyon durağa yumuşak varır, geçmez', () => { const d = dunya(), v = G.veri(), a = G.adim[0]; a.kur(v, d); let t = 0; while (!a.her(1 / 30, v, d) && t < 60) t += 1 / 30; assert.ok(t > 6 && t < 30, 'süre ' + t); assert.ok(Math.abs(d.k.s - DUR[0]) < 0.05); });
test('defterde işaretlenenler kayda girer', () => { const d = dunya(), a = G.adim.find(q => q.ad === 'defter'), v = { biten: KAP.map(k => k.no), isaret: {} }; a.kur(v, d); assert.equal(d.defter.yerler.length, 5); assert.equal(a.her(0.03, v, d), false); d.defterBitti = { 1: 'bos' }; assert.equal(a.her(0.03, v, d), true); assert.equal(d.kayit.n.length, 5); });
test('kapanış sahnesi: çekimler birbirine eklenir, yazılar üst üste binmez', () => { const s = sahneKur(S), son = s.cekim.at(-1); assert.ok(Math.abs(son.bas + son.sure - 34) < 1e-6); for (let i = 1; i < s.yazi.length; i++) assert.ok(s.yazi[i].a >= s.yazi[i - 1].b); for (const c of S.cekim) for (const k of c.kam) assert.ok(k.every(Number.isFinite)); });
test('kamyon ilk durağa geri gelirken sensör öter ve sözü tetikler', () => { const d = dunya(), v = G.veri(), a = G.adim[0], ot = []; let t = 0; const s1 = d.ses1; d.ses1 = (ad, o) => { if (ad === 'bip') ot.push([t, d.k.s - DUR[0]]); return s1?.call(d, ad, o); }; a.kur(v, d); while (!a.her(1 / 60, v, d) && t < 60) t += 1 / 60; assert.ok(ot.length > 6, ot.length + ' bip'); assert.ok(ot[1][0] - ot[0][0] > 2 * (ot.at(-2)[0] - ot.at(-3)[0]), 'yaklaştıkça sıklaşmalı'); assert.ok(d.olaylar.includes('bip-1')); });

test('tanışma sahnesi: filmin bittiği karede başlar, görevin başladığı karede biter', async () => {
  const { sahneKur } = await import('../public/js/hikaye/sinema.js'), { default: F } = await import('../public/js/hikaye/sahne/acilis.js'), { default: B } = await import('../public/js/hikaye/sahne/ben.js'), f = sahneKur(F), b = sahneKur(B), son = f.cekim.at(-1).kam.at(-1), ilk = b.cekim[0].kam[0], bit = b.cekim.at(-1).kam.at(-1);
  for (let i = 1; i < 8; i++) { assert.ok(Math.abs(son[i] - ilk[i]) < 0.02, `ilk kare kayıyor: ${i} ${son[i]} ${ilk[i]}`); assert.ok(Math.abs(son[i] - bit[i]) < 0.02, 'son kare kayıyor'); }
  const iz = ad => [f.iz[ad].at(-1)[1], b.iz[ad][0][1], b.iz[ad].at(-1)[1]]; for (const ad of ['saat', 'serit', 'poz', 'lamba']) { const [x, y, z] = iz(ad); assert.equal(x, y, ad); assert.equal(y, z, ad); }
  assert.ok(b.sure > 60 && b.sure < 100); for (const y of b.yazi) assert.ok(!/\b(oğlum|kızım|gız|bacım|aslanım|abi|abla)\b/i.test(y.metin), y.metin); assert.equal(b.yazi.at(-1).kim, 'Cemal Usta');
});

test('konteynerlerin hepsi kaldırımdadır, hiçbiri yolda durmaz', async () => {
  const { yuzeyYukle } = await import('../public/js/yolyuzey.js'), oku = ad => { const b = fs.readFileSync(new URL('../public/veri/' + ad, import.meta.url)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
  const Y = await yuzeyYukle({ al: async ad => ad.endsWith('json') ? JSON.parse(Buffer.from(oku(ad)).toString()) : oku(ad), D: paketAc(oku('bina.bin')), arazi: () => 0, zemin: () => 0, nefes: async () => {} });
  for (const k of KAP) for (const [a, b] of [[0, 0], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]]) { Y.kot(k.x + a, k.z + b, 1e9); assert.notEqual(Y.s.tur, 1, 'yolda: ' + k.no); }
});
test('eski düzende yarım kalan kayıt bölümü baştan açar', async () => {
  const { Gorevler } = await import('../public/js/hikaye/is.js'), ac = veri => { const kayit = { k: { acik: { no: 1, adim: 2, veri, sure: 9 } }, acikMi: () => true, yaz() {} }, a = { ad: 'x', her: () => false }, g = new Gorevler({ gorevler: [{ ...G, adim: [a, a, a, a] }], kayit }); g.surdur(); return g; };
  const eski = ac({ biten: [0, 6], isaret: {} }), yeni = ac({ ...G.veri(), biten: [0] }); assert.equal(eski.i, 0); assert.deepEqual(eski.v.biten, []); assert.equal(yeni.i, 2); assert.deepEqual(yeni.v.biten, [0]);
});

test('kayıttan "is" adımında açılınca Atla düğmesi oyuncuyla birlikte gelir', () => { for (const no of [0, 1, 2]) { const d = dunya(), v = G.veri(), a = G.adim.find(q => q.ad === 'is' + no); let l = null; d.yap = q => { l = q; }; a.kur(v, d); d.oyuncu.x += 170; d.oyuncu.z -= 40; const i = l.find(q => q.ad === 'Atla'); assert.ok(i, a.ad); assert.ok(Math.hypot(i.x - d.oyuncu.x, i.z - d.oyuncu.z) < i.r, a.ad + ': iş oyuncudan uzakta kaldı'); } });
