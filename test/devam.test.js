import test from 'node:test'; import assert from 'node:assert/strict'; import { devamOku, devamYaz, yenileTusu, yeniSurum, resimOku } from '../public/js/devam.js';
const depo = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), m }; };
const U = { x: 10, y: 300, z: -4, bas: 90, yunus: 2, kmh: 420, gaz: 0.5, takim: false, askida: false, yerde: false };
test('uçuş ve yürüyüş saklanıp geri okunur', () => { const s = depo(); devamYaz({ durum: 'ucus', gorev: 'serbest', u: U }, s); assert.equal(devamOku(s).u.bas, 90); devamYaz({ durum: 'yaya', gorev: 'serbest', u: U, y: { x: 1, z: 2, bas: 0, egim: 0 } }, s); assert.equal(devamOku(s).y.z, 2); devamYaz(null, s); assert.equal(devamOku(s), null); assert.equal(s.m.size, 0); });
test('eski, eksik ve bozuk kayıt yok sayılır', () => { const s = depo(); devamYaz({ durum: 'ucus', gorev: 'serbest', u: U }, s); assert.equal(devamOku(s, Date.now() + 46 * 60e3), null); s.setItem('konya-devam', '{bozuk'); assert.equal(devamOku(s), null); devamYaz({ durum: 'ucus', gorev: 'serbest', u: { ...U, x: null } }, s); assert.equal(devamOku(s), null); devamYaz({ durum: 'yaya', gorev: 'serbest', u: U }, s); assert.equal(devamOku(s), null); devamYaz({ durum: 'menu' }, s); assert.equal(devamOku(s), null); });
test('hikâye ve filmin saniyesi saklanıp geri okunur', () => { const s = depo(); devamYaz({ durum: 'hikaye', film: 66, oda: null }, s); assert.equal(devamOku(s).durum, 'hikaye'); assert.equal(devamOku(s).film, 66); for (const film of [undefined, null, 'x', -3]) { devamYaz({ durum: 'hikaye', film }, s); assert.equal(devamOku(s).film, 0); } });
test('menüdeyken yalnız odadaysan saklanır; bozuk oda kimliği atılır', () => { const s = depo(), oda = { kod: 'ABCD', anahtar: 'x1' }; devamYaz({ durum: 'menu', oda }, s); assert.deepEqual(devamOku(s).oda, oda); devamYaz({ durum: 'menu', oda: { kod: 'ABCD' } }, s); assert.equal(devamOku(s), null); devamYaz({ durum: 'ucus', gorev: 'serbest', u: U, oda: { kod: 5 } }, s); assert.equal(devamOku(s).oda, null); });
test('depo kapalıysa hata çıkmaz', () => { const s = { getItem() { throw new Error('kapalı'); }, setItem() { throw new Error('dolu'); }, removeItem() { throw new Error('kapalı'); } }; devamYaz({ durum: 'ucus' }, s); devamYaz(null, s); assert.equal(devamOku(s), null); assert.equal(resimOku(s), null); });
test('yalnız düz yenileme tuşu yakalanır', () => { const t = (code, o = {}) => yenileTusu({ code, ...o }); assert.ok(t('F5')); assert.ok(t('KeyR', { ctrlKey: true })); assert.ok(!t('F5', { ctrlKey: true })); assert.ok(!t('KeyR', { ctrlKey: true, shiftKey: true })); assert.ok(!t('KeyR')); });
test('yeni sürüm yalnız sunucudaki damga değişince bildirilir', async () => { const g = m => async () => ({ ok: true, text: async () => m }); assert.equal(await yeniSurum('a1', g("self.SURUM = 'a1';")), false); assert.equal(await yeniSurum('a1', g("self.SURUM = 'b2';")), true); assert.equal(await yeniSurum('a1', async () => { throw new Error('ağ yok'); }), false); assert.equal(await yeniSurum('a1', g('boş')), false); });

/** Hazir'in kullandığı kadar IndexedDB: tek kutu, işlem bitmeden iptal edilirse yazılan geri alınır */
function sahteDepo() {
  const K = new Map(), ist = (f) => { const i = {}; queueMicrotask(() => { i.result = f(); i.onsuccess?.({ target: i }); }); return i; };
  const islem = () => { const eski = new Map(), t = { abort() { for (const [a, v] of eski) v === undefined ? K.delete(a) : K.set(a, v); t.onabort?.(); }, objectStore: () => ({ get: a => ist(() => K.get(a)), put: (v, a) => { if (!eski.has(a)) eski.set(a, K.get(a)); K.set(a, v); return ist(() => a); }, clear: () => ist(() => K.clear()) }) }; return t; };
  return { K, open: () => ist(() => ({ transaction: islem, createObjectStore() {}, close() {} })) };
}
const nefes = () => new Promise(r => setTimeout(r, 5));
test('hazır kayıt: başka sürümün sekmesi araya girince eski sekme ne yazar ne okur', async () => {
  const { Hazir } = await import('../public/js/hazir.js'), depo = sahteDepo(), a = new Hazir('s1', depo); await a.acilis; a.sakla('x', 1); await nefes(); assert.equal(depo.K.get('x'), 1);
  const b = new Hazir('s2', depo); await b.acilis; assert.equal(depo.K.has('x'), false, 'eski sürümün kaydı silinmedi'); b.sakla('x', 2); await nefes();
  a.sakla('x', 1); a.sakla('y', 1); await nefes(); assert.equal(depo.K.get('x'), 2); assert.equal(depo.K.has('y'), false); a.bos = false; assert.equal(await a.oku('x'), null);
  const c = new Hazir('s2', depo); await c.acilis; assert.equal(await c.oku('x'), 2);
});
test('hazır kayıt: ekran kartı bağlantısı kopunca boş dokular saklanmaz', async () => {
  const { Hazir } = await import('../public/js/hazir.js'), depo = sahteDepo(), a = new Hazir('s1', depo); await a.acilis; a.gecerli = () => false; a.sakla('x', 0); await nefes(); assert.equal(depo.K.has('x'), false);
});
