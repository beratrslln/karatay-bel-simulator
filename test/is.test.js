import test from 'node:test'; import assert from 'node:assert/strict'; import { Ilerleme, Gorevler } from '../public/js/hikaye/is.js';
const kutu = (b = null) => { const k = { d: b, oku: () => k.d, yaz: s => { k.d = s; } }; return k; };
const G = iz => [{ no: 1, ad: 'İlk sabah', veri: () => ({ bosalan: 0 }), adim: [
  { ad: 'film', sahne: 'acilis' }, { ad: 'topla', hedef: v => `Konteyner ${v.bosalan}/3`, yer: [10, 20], kur: () => iz.push('kur'), her: (dt, v) => ++v.bosalan >= 3, bitir: () => iz.push('bitir'), birak: () => iz.push('birak') },
  { ad: 'kısa', ara: true, her: () => true }, { ad: 'defter', kur: (v, d) => d.yaz?.(v.bosalan) }] }, { no: 2, ad: 'Aynı çukur', adim: [{ ad: 'tek', her: () => true }] }];
const bekle = () => new Promise(r => setTimeout(r));

test('görev baştan sona yürür, biter, sıradaki açılır', async () => {
  const iz = [], K = new Ilerleme(kutu()), son = []; const g = new Gorevler({ gorevler: G(iz), kayit: K, dunya: { yaz: n => iz.push(n) }, bitince: n => son.push(n) });
  assert.equal(g.basla(2), false, 'kilitli görev açılmaz'); assert.ok(g.basla(1)); assert.equal(g.simdi.ad, 'film'); g.adim(1); assert.equal(g.sure, 0, 'ara sahne süreye sayılmaz'); await bekle(); assert.equal(g.hedef, 'Konteyner 0/3'); assert.deepEqual(g.yer, [10, 20]);
  for (let i = 0; i < 6; i++) g.adim(0.5); assert.deepEqual(iz, ['kur', 'bitir', 3]); assert.deepEqual(son, [1]); assert.equal(g.acik, false); assert.ok(K.bitti(1) && K.acikMi(2)); assert.equal(K.siradaki, 2); assert.deepEqual(K.k.izlenen, ['acilis']); assert.equal(K.k.acik, null);
});
test('sayfa yenilenince kaldığı adımdan, o adımın başındaki bilgiyle sürer', async () => {
  const iz = [], y = kutu(), g = new Gorevler({ gorevler: G(iz), kayit: new Ilerleme(y) }); g.basla(1); await bekle(); g.adim(0.5); g.adim(0.5); assert.equal(g.v.bosalan, 2);
  const g2 = new Gorevler({ gorevler: G(iz), kayit: new Ilerleme(kutu(y.d)) }); assert.ok(g2.surdur()); assert.equal(g2.simdi.ad, 'topla'); assert.equal(g2.v.bosalan, 0);
});
test('ara adım kontrol noktası değildir', () => { const K = new Ilerleme(kutu()), g = new Gorevler({ gorevler: G([]), kayit: K }); g.basla(1, { adim: 1, veri: { bosalan: 2 } }); g.adim(0.1); assert.equal(g.simdi.ad, 'kısa'); assert.equal(K.k.acik.adim, 1); });
test('bırakılan görev yarım kalan sahneyle ilerlemez ve topladığını bilir', async () => {
  const iz = []; let bit; const g = new Gorevler({ gorevler: G(iz), kayit: new Ilerleme(kutu()), sahneOyna: () => new Promise(r => { bit = r; }) }); g.basla(1); g.birak(); bit('bitti'); await bekle(); assert.equal(g.acik, false); g.basla(1, { adim: 1 }); g.birak(); assert.deepEqual(iz, ['kur', 'birak']);
  g.basla(1); bit('birakildi'); await bekle(); assert.equal(g.simdi.ad, 'film');
});
test('bozuk ya da eski kayıt oyunu düşürmez', () => { for (const b of ['{', '{"surum":99,"biten":[1]}', '{"surum":1,"biten":"x","defter":7}', 'null']) { const K = new Ilerleme(kutu(b)); assert.deepEqual(K.k.biten, []); assert.deepEqual(K.k.defter, []); assert.equal(K.siradaki, 1); } const K = new Ilerleme({ oku: () => null, yaz: () => { throw new Error('dolu'); } }); K.sec('yol', 'defter'); assert.equal(K.k.secim.yol, 'defter'); });
test('defterde aynı nokta iki kez olmaz; baştan başlayınca oyuncunun adı kalır', () => { const K = new Ilerleme(kutu()); assert.ok(K.nokta({ x: 5, z: 5, tur: 'cukur', g: 2 })); assert.equal(K.nokta({ x: 5.5, z: 5, tur: 'cukur', g: 2 }), false); assert.ok(K.nokta({ x: 5, z: 5, tur: 'mazgal', g: 2 })); K.k.ad = 'Deneme'; K.sifirla(); assert.equal(K.k.defter.length, 0); assert.equal(K.k.ad, 'Deneme'); });
test('ağır adım perde inince kurulur; perde zaten inikse beklemez, beklerken menüye dönülürse hiç kurulmaz', async () => {
  const kur = (perdeIn, iz) => new Gorevler({ gorevler: [{ no: 1, ad: 'x', adim: [{ ad: 'son', sahne: 'son', agir: true, kur: () => iz.push('kur') }] }], kayit: new Ilerleme(kutu()), dunya: { perdeIn: () => { iz.push('perde'); return perdeIn(); } }, sahneOyna: async () => { iz.push('film'); return 'bitti'; } });
  let coz; const a = [], g = kur(() => new Promise(r => { coz = r; }), a); g.basla(1); await bekle(); assert.deepEqual(a, ['perde']); coz(); await bekle(); assert.deepEqual(a, ['perde', 'kur', 'film']);
  const b = []; kur(() => null, b).basla(1); assert.deepEqual(b, ['perde', 'kur', 'film'], 'perde inikken aynı anda');
  const c = [], q = kur(() => new Promise(r => { coz = r; }), c); q.basla(1); q.birak(); coz(); await bekle(); assert.deepEqual(c, ['perde']);
  const { readFileSync } = await import('node:fs'); assert.match(readFileSync(new URL('../public/js/hikaye/gorev/g9.js', import.meta.url), 'utf8'), /ad: 'perde', sahne: 'perde', agir: true/);
});
