import test from 'node:test'; import assert from 'node:assert/strict'; import { Sinema, sahneKur, egri, dogru } from '../public/js/hikaye/sinema.js';
const S = (ek = {}) => ({ ad: 'deneme', cekim: [{ sure: 4, kam: [[0, 0, 10, 0, 0, 0, -50], [4, 40, 10, 0, 0, 0, -50, 30]] }, { sure: 6, uc: 'dur', kam: [[0, 100, 2, 0, 0, 0, 0], [2, 110, 2, 5, 0, 0, 0], [6, 100, 4, 9, 0, 0, 0]] }], ...ek });

test('eğri anahtarların tam üstünden geçer, hızı hiçbir yerde sıçramaz', () => {
  const l = [[0, 0], [1, 10], [4, 12], [4.5, 30], [9, 5]]; for (const [t, v] of l) assert.ok(Math.abs(egri(l, t) - v) < 1e-9);
  for (const [t] of l.slice(1, -1)) { const e = 1e-4, a = (egri(l, t) - egri(l, t - e)) / e, b = (egri(l, t + e) - egri(l, t)) / e; assert.ok(Math.abs(a - b) < 0.2, `${t}: ${a} ${b}`); }
  const h = (egri(l, 1e-4, 1, true) - 0) / 1e-4; assert.ok(Math.abs(h) < 0.05, 'dur: ilk hız sıfır');
});
test('perde ve ses izi hedefini aşmaz', () => { const l = [[0, 1], [1, 1], [2, 0], [9, 0]]; for (let t = -1; t < 10; t += 0.05) { const v = dogru(l, t); assert.ok(v >= 0 && v <= 1); } });
test('görüntü kare hızından bağımsızdır', () => {
  const s = sahneKur(S()), al = fps => { const m = new Sinema(); m.oynat(s); const o = []; for (let i = 1; i <= fps * 9; i++) { m.adim(1 / fps); if (i % (fps / 2) === 0) { const k = m.kamera(); o.push([k.x, k.y, k.z, k.mercek]); } else m.kamera(); } return o; };
  const a = al(20), b = al(120); assert.equal(a.length, b.length); a.forEach((p, i) => p.forEach((v, j) => assert.ok(Math.abs(v - b[i][j]) < 1e-6)));
});
test('kesme yalnız çekim değişince bildirilir, bağlı çekimde bildirilmez', () => {
  const h = S(); h.cekim.push({ sure: 2, bag: true, kam: [[0, 100, 4, 9, 0, 0, 0]] }); const m = new Sinema(); m.oynat(h); const o = []; for (let i = 0; i < 119; i++) { m.adim(0.1); if (!m.acik) break; if (m.kamera().kesildi) o.push(Math.round(m.t * 10) / 10); } assert.deepEqual(o, [0.1, 4]);
});
test('zemin: kamera ve bakılan yer arazinin üstünde ölçülür', () => { const m = new Sinema({ zemin: x => x / 10 }); m.oynat({ ad: 'z', cekim: [{ sure: 1, zemin: true, kam: [[0, 100, 2, 0, 200, 1, 0]] }] }); const k = m.kamera(); assert.equal(k.y, 12); assert.equal(k.hy, 21); });
test('olaylar bir kez ve sırayla; atlanınca yalnız kuranlar çalışır, sonuç bildirilir', async () => {
  const l = [], h = S({ olay: [[8, d => d.push('kapı'), 'kur'], [0, d => d.push('ses')], [5, d => d.push('ışık')]] }); const m = new Sinema(); let p = m.oynat(h, l); for (let i = 0; i < 200; i++) m.adim(0.1); assert.equal(await p, 'bitti'); assert.deepEqual(l, ['ses', 'ışık', 'kapı']);
  l.length = 0; p = m.oynat(h, l); m.adim(1); m.atla(); assert.equal(await p, 'atlandi'); assert.deepEqual(l, ['ses', 'kapı']); p = m.oynat(h, l); l.length = 0; m.birak(); assert.equal(await p, 'birakildi'); assert.deepEqual(l, []);
});
test('olay içinden yeni sahne açılabilir', async () => { const m = new Sinema(), b = sahneKur({ ...S(), ad: 'ikinci' }); m.oynat(S({ olay: [[1, () => m.oynat(b)]] })); m.adim(1.5); assert.equal(m.sahne.ad, 'ikinci'); assert.equal(m.t, 0); });
test('yazı görünür, telsiz satırı hızlı açılır', () => { const m = new Sinema(); m.oynat(S({ yazi: [[1, 4, 'Bir şehir'], [5, 8, 'Günaydın Karatay', 'Nermin']] })); assert.equal(m.yazi(), null); m.adim(1.25); assert.ok(Math.abs(m.yazi().kat - 0.5) < 1e-6); m.adim(4); assert.equal(m.yazi().kim, 'Nermin'); assert.equal(m.yazi().kat, 1); });
test('yanlış yazılmış sahne baştan yakalanır', () => {
  assert.throws(() => sahneKur({ ad: 'a', cekim: [] }), /çekim yok/); assert.throws(() => sahneKur({ ad: 'a', cekim: [{ sure: 2, kam: [[0, 1, 2, 3]] }] }), /eksik/); assert.throws(() => sahneKur(S({ yazi: [[0, 3, 'bir'], [2, 4, 'iki']] })), /çakışıyor/); assert.throws(() => sahneKur(S({ yazi: [[0, 1, 'Bu satır bir saniyede okunamayacak kadar uzun']] })), /okunamayacak/); assert.throws(() => sahneKur(S({ yazi: [[9, 12, 'dışarı']] })), /dışına/);
  assert.throws(() => sahneKur({ ad: 'a', cekim: [{ sure: 2, kam: [[0, 1, 2, 3, 4, 5, 6], [0, 1, 2, 3, 4, 5, 6]] }] }), /ilerlemiyor/);
});
