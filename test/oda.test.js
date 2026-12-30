// Oda sunucusu: gerçek bağlantılarla (Node'un kendi WebSocket istemcisi ve ham soket). Süreler parametreyle kısaltılır.
import test from 'node:test'; import assert from 'node:assert/strict'; import net from 'node:net'; import { createServer } from 'node:http'; import { once } from 'node:events';
import { odaKur, kodDuzelt, adDuzelt } from '../oda.mjs'; import { sunucuKur } from '../sunucu.mjs';
import { SURUM, KISI, RENKLER, durumYaz, durumOku, paketYaz, paketOku } from '../public/js/oda-paket.js';
const bekle = ms => new Promise(r => setTimeout(r, ms));
const durum = (x = 0, ek = {}) => ({ z: 1000, bekliyor: false, jet: { x, y: 250.5, z: -40, q: [0, 0, 0, 1], hx: 0, hy: 0, hz: -120, devir: 0.8, ay: 0, takim: 0, duman: false, yerde: false, askida: false, kaza: false }, yaya: null, ...ek });

async function ac(t, ayar, kur = () => { const s = createServer(); return { sunucu: s, oda: odaKur(s, ayar) }; }) {
  const { sunucu, oda } = kur(); sunucu.listen(0, '127.0.0.1'); await once(sunucu, 'listening');
  const kapi = sunucu.address().port, acik = []; t.after(async () => { for (const i of acik) i.kes(); oda.kapat(); sunucu.close(); sunucu.closeAllConnections(); await once(sunucu, 'close'); });
  return { kapi, oda, istemci: async () => { const i = new Istemci(kapi); acik.push(i); await i.acildi; return i; }, ham: async basliklar => { const h = new Ham(kapi, basliklar); acik.push(h); await h.acildi; return h; } };
}
class Istemci {
  constructor(kapi) {
    this.gelen = []; this.bek = []; const w = this.ws = new WebSocket(`ws://127.0.0.1:${kapi}/oda`); w.binaryType = 'arraybuffer';
    this.acildi = new Promise((r, h) => { w.onopen = r; w.onerror = () => h(new Error('açılmadı')); }); this.kapandi = new Promise(r => { w.onclose = e => r(e.code); });
    w.onmessage = e => { const m = typeof e.data === 'string' ? JSON.parse(e.data) : { t: 'durum', liste: paketOku(e.data) }; const b = this.bek.findIndex(b => b.t === m.t); if (b >= 0) this.bek.splice(b, 1)[0].r(m); else this.gelen.push(m); };
  }
  yolla(o) { this.ws.send(o instanceof ArrayBuffer ? o : JSON.stringify(o)); }
  al(t, sure = 1500) { const k = this.gelen.findIndex(m => m.t === t); if (k >= 0) return Promise.resolve(this.gelen.splice(k, 1)[0]); return new Promise((r, h) => { const z = setTimeout(() => h(new Error(t + ' gelmedi')), sure); this.bek.push({ t, r: m => { clearTimeout(z); r(m); } }); }); }
  yok(t) { return !this.gelen.some(m => m.t === t); }
  async kur(ek) { this.yolla({ t: 'kur', surum: SURUM, ad: 'Kurucu', renk: 0, dunya: { saat: 18.5, hava: 'puslu' }, ...ek }); return this.al('oda'); }
  async gir(kod, ek) { this.yolla({ t: 'gir', surum: SURUM, kod, ad: 'Konuk', renk: 1, ...ek }); return this.al('oda'); }
  kes() { this.ws.close(); }
}
// Ham soket: bozuk çerçeve yollayabilmek için
const cer = (tur, govde = '', { son = true, maske = true, rsv = 0, boy } = {}) => { const g = Buffer.from(govde), n = boy ?? g.length, b = [(son ? 128 : 0) | rsv | tur]; const m = maske ? 128 : 0; if (n < 126) b.push(m | n); else if (n < 65536) b.push(m | 126, n >> 8, n & 255); else { const u = Buffer.alloc(8); u.writeBigUInt64BE(BigInt(n)); b.push(m | 127, ...u); } const k = [7, 201, 33, 90]; return Buffer.concat([Buffer.from(b), Buffer.from(maske ? k : []), maske ? g.map((x, i) => x ^ k[i & 3]) : g]); };
class Ham {
  constructor(kapi, basliklar = {}) {
    this.veri = Buffer.alloc(0); const s = this.s = net.connect(kapi, '127.0.0.1'); s.on('error', () => {}); this.kapandi = once(s, 'close');
    const h = { Host: `127.0.0.1:${kapi}`, Upgrade: 'websocket', Connection: 'Upgrade', 'Sec-WebSocket-Key': 'dGhlIHNhbXBsZSBub25jZQ==', 'Sec-WebSocket-Version': '13', ...basliklar }, yol = h.yol || '/oda'; delete h.yol;
    s.write(`GET ${yol} HTTP/1.1\r\n${Object.entries(h).map(([a, b]) => `${a}: ${b}\r\n`).join('')}\r\n`);
    this.acildi = new Promise(r => s.on('data', p => { this.veri = Buffer.concat([this.veri, p]); const k = this.veri.indexOf('\r\n\r\n'); if (!this.bas && k > 0) { this.bas = this.veri.toString('latin1', 0, k); this.veri = this.veri.subarray(k + 4); r(); } }));
  }
  get kod() { return +this.bas.split(' ')[1]; }
  cerceveler() { const l = []; let b = this.veri; while (b.length > 1) { let n = b[1] & 127, k = 2; if (n === 126) { n = b.readUInt16BE(2); k = 4; } if (b.length < k + n) break; l.push({ tur: b[0] & 15, govde: b.subarray(k, k + n) }); b = b.subarray(k + n); } return l; }
  async kapanisKodu() { await Promise.race([this.kapandi, bekle(1500)]); const c = this.cerceveler().find(c => c.tur === 8); return c?.govde.length ? c.govde.readUInt16BE() : null; }
  kes() { this.s.destroy(); }
}

test('paket: gidiş dönüş hassasiyeti, sarılı açılar, kırpma', () => {
  let r = 7; const rs = () => (r = r * 16807 % 2147483647) / 2147483647, ar = (a, b) => a + rs() * (b - a);
  for (let i = 0; i < 400; i++) {
    let q = [ar(-1, 1), ar(-1, 1), ar(-1, 1), ar(-1, 1)]; const n = Math.hypot(...q); q = q.map(v => v / n);
    const d = { z: Math.floor(ar(0, 4294967295)), bekliyor: rs() > 0.5, jet: { x: ar(-40000, 40000), y: ar(-50, 12000), z: ar(-40000, 40000), q, hx: ar(-550, 550), hy: ar(-550, 550), hz: ar(-550, 550), devir: rs(), ay: rs(), takim: rs(), duman: rs() > 0.5, yerde: rs() > 0.5, askida: rs() > 0.5, kaza: rs() > 0.5 }, yaya: i % 2 ? { x: ar(-9000, 9000), y: ar(-5, 90), z: ar(-9000, 9000), bas: ar(-20, 20), egim: ar(-1.45, 1.45), surat: ar(0, 9), kos: rs() > 0.5, yerde: rs() > 0.5 } : null };
    const { d: o, son } = durumOku(new DataView(durumYaz(d)), 0), yakin = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m} ${a} ${b}`); assert.equal(son, i % 2 ? 52 : 34); assert.equal(o.z, d.z); assert.equal(o.bekliyor, d.bekliyor);
    for (const k of ['x', 'y', 'z']) yakin(o.jet[k], d.jet[k], 0.00501, k); for (const k of ['hx', 'hy', 'hz']) yakin(o.jet[k], d.jet[k], 0.01001, k); for (const k of ['devir', 'ay', 'takim']) yakin(o.jet[k], d.jet[k], 0.00197, k); for (let j = 0; j < 4; j++) yakin(o.jet.q[j], q[j], 0.0001, 'q'); yakin(Math.hypot(...o.jet.q), 1, 1e-9, 'birim');
    for (const k of ['duman', 'yerde', 'askida', 'kaza']) assert.equal(o.jet[k], d.jet[k]);
    if (d.yaya) { for (const k of ['x', 'y', 'z', 'surat']) yakin(o.yaya[k], d.yaya[k], 0.00501, k); yakin(Math.cos(o.yaya.bas - d.yaya.bas), 1, 1e-7, 'bas'); yakin(o.yaya.egim, d.yaya.egim, 0.0001, 'egim'); assert.equal(o.yaya.kos, d.yaya.kos); assert.equal(o.yaya.yerde, d.yaya.yerde); } else assert.equal(o.yaya, null);
  }
  const b = durumOku(new DataView(durumYaz({ z: 2 ** 32 + 9, jet: { x: NaN, y: Infinity, z: 'a', q: [0, 0, 0, NaN], hx: 9000, hy: -9000, devir: 7, ay: -1 } })), 0).d; assert.deepEqual([b.z, b.jet.x, b.jet.y, b.jet.z, b.jet.hx, b.jet.hy, b.jet.devir, b.jet.ay], [9, 0, 21474836.47, 0, 655.34, -655.34, 1, 0]); assert.deepEqual(b.jet.q, [0, 0, 0, 1]);
});
test('paket: toplu paket, bozuk ve kısa tamponda null', () => {
  const a = durumYaz(durum(5)), b = durumYaz(durum(9, { yaya: { x: 1, y: 2, z: 3, bas: 1, egim: 0, surat: 1.5, kos: false, yerde: true } })), p = paketYaz([{ no: 3, tampon: a }, { no: 7, tampon: new Uint8Array(b) }]), l = paketOku(p);
  assert.deepEqual(l.map(o => [o.no, o.d.jet.x, !!o.d.yaya]), [[3, 5, false], [7, 9, true]]); assert.deepEqual(paketOku(Buffer.from(p)), l); assert.deepEqual(paketOku(paketYaz([])), []);
  for (let n = 0; n < p.byteLength; n++) assert.equal(paketOku(p.slice(0, n)), null); for (let n = 0; n < b.byteLength; n++) assert.equal(durumOku(new DataView(b.slice(0, n)), 0), null); for (const x of [null, undefined, 'abc', {}]) { assert.equal(paketOku(x), null); assert.equal(durumOku(x, 0), null); } assert.equal(durumOku(new DataView(a), 5), null); assert.equal(durumOku(new DataView(a), -1), null);
  for (let i = 0; i < 300; i++) { const c = crypto.getRandomValues(new Uint8Array(i)); c[0] %= 9; paketOku(c.buffer); durumOku(new DataView(c.buffer), 1); } assert.equal(RENKLER.length, KISI);
});
test('kod ve ad düzeltilir', () => {
  assert.equal(kodDuzelt(' kı-iş '), 'KLLS'); assert.equal(kodDuzelt('1İgü'), 'LLGU'); assert.equal(kodDuzelt(null), ''); assert.equal(kodDuzelt({}).length > 0, true);
  assert.equal(adDuzelt('  <b>Çağrı\u0000\u202e  Öz</b> '), 'bÇağrı Öz/b'); assert.equal(adDuzelt('\u200b \n'), 'Pilot'); assert.equal(adDuzelt(5), 'Pilot'); assert.equal([...adDuzelt('😀'.repeat(40))].length, 16);
});

test('oda kurulur, girilir; yanlış kod, eski sürüm, 9. kişi geri çevrilir', async t => {
  const s = await ac(t), a = await s.istemci(), o = await a.kur({ ad: '<Ali>', renk: 3 });
  assert.match(o.kod, /^[A-HJ-NPR-VYZ]{4}$/); assert.deepEqual([o.no, o.kurucu, o.dunya, o.oyuncular], [1, 1, { saat: 18.5, hava: 'puslu' }, [{ no: 1, ad: 'Ali', renk: 3 }]]); assert.ok(o.anahtar.length >= 20 && o.zaman >= 0);
  const b = await s.istemci(); b.yolla({ t: 'gir', surum: SURUM, kod: 'QQQQ', ad: 'B', renk: 1 }); assert.equal((await b.al('hata')).kod, 'yok'); b.yolla({ t: 'gir', surum: 99, kod: o.kod }); assert.equal((await b.al('hata')).kod, 'surum'); b.yolla({ t: 'kur', surum: 0 }); const h = await b.al('hata'); assert.ok(h.kod === 'surum' && h.metin.length > 5);
  const p = await b.gir(` ${o.kod.toLowerCase().replace('l', 'ı')} `, { ad: 'Bengü', renk: 99 }); assert.equal(p.no, 2); assert.equal(p.oyuncular.length, 2); assert.deepEqual((await a.al('geldi')).oyuncu, { no: 2, ad: 'Bengü', renk: 0 });
  b.yolla({ t: 'kur', surum: SURUM }); assert.equal((await b.al('hata')).kod, 'istek');
  const nolar = []; for (let i = 3; i <= KISI; i++) nolar.push((await (await s.istemci()).gir(o.kod)).no); assert.deepEqual(nolar, [3, 4, 5, 6, 7, 8]);
  const d = await s.istemci(); d.yolla({ t: 'gir', surum: SURUM, kod: o.kod }); assert.equal((await d.al('hata')).kod, 'dolu'); b.yolla({ t: 'cik' }); assert.equal((await a.al('gitti')).no, 2); assert.equal((await d.gir(o.kod)).no, 2);
});
test('durum ötekilere ulaşır, kendine dönmez; sonradan giren son durumu alır', async t => {
  const s = await ac(t), a = await s.istemci(), b = await s.istemci(), o = await a.kur(); await b.gir(o.kod);
  a.yolla(durumYaz(durum(12.34))); const m = await b.al('durum'); assert.equal(m.liste.length, 1); assert.equal(m.liste[0].no, 1); assert.equal(m.liste[0].d.jet.x, 12.34);
  b.yolla(durumYaz(durum(-7))); const n = await a.al('durum'); assert.deepEqual(n.liste.map(x => [x.no, x.d.jet.x]), [[2, -7]]); await bekle(130); assert.ok(a.yok('durum') && b.yok('durum'), 'yeni durum yokken paket gitmez');
  const c = await s.istemci(); await c.gir(o.kod); assert.deepEqual((await c.al('durum')).liste.map(x => x.no).sort(), [1, 2]);
  for (const bozuk of [new ArrayBuffer(0), new ArrayBuffer(33), durumYaz(durum()).slice(0, 20), new ArrayBuffer(53)]) a.yolla(bozuk); await bekle(120); assert.ok(b.yok('durum'));
  let say = 0; b.ws.addEventListener('message', e => { if (typeof e.data !== 'string') say++; }); const t0 = performance.now(); for (let i = 0; i < 25; i++) { a.yolla(durumYaz(durum(i))); await bekle(15); } const olmali = Math.min(25, (performance.now() - t0) / 25); assert.ok(say > olmali * 0.5 && say < olmali + 2, `yayın ${say}, olmalı ${olmali.toFixed(1)}`);
});
test('saat, dünya ve olay iletileri', async t => {
  const s = await ac(t), a = await s.istemci(), b = await s.istemci(), c = await s.istemci(), o = await a.kur(); await b.gir(o.kod); await c.gir(o.kod);
  b.yolla({ t: 'ping', a: 12.5 }); const p = await b.al('pong'), q = (b.yolla({ t: 'ping', a: 'x' }), await b.al('pong')); assert.ok(p.a === 12.5 && p.z >= o.zaman && q.a === null && q.z >= p.z);
  b.yolla({ t: 'dunya', saat: 6, hava: 'acik' }); a.yolla({ t: 'dunya', saat: 21, hava: 'bulutlu' }); assert.deepEqual(await c.al('dunya'), { t: 'dunya', saat: 21, hava: 'bulutlu' }); await b.al('dunya'); a.yolla({ t: 'dunya', saat: 'x', hava: '<script>' }); assert.deepEqual(await c.al('dunya'), { t: 'dunya', saat: 21, hava: 'bulutlu' });
  a.yolla({ t: 'olay', ad: 'carpma', kime: 3, kim: 9, veri: { siddet: 0.4 } }); assert.deepEqual(await c.al('olay'), { t: 'olay', kim: 1, ad: 'carpma', veri: { siddet: 0.4 } }); c.yolla({ t: 'olay', ad: 'kaza' }); assert.deepEqual(await a.al('olay'), { t: 'olay', kim: 3, ad: 'kaza', veri: null }); assert.equal((await b.al('olay')).ad, 'kaza');  a.yolla({ t: 'olay', ad: 'oyun', veri: { k: 'gel', id: 5 } }); assert.deepEqual((await b.al('olay')).veri, { k: 'gel', id: 5 }); await c.al('olay'); assert.ok(b.yok('olay') && c.yok('olay'));
  for (const veri of [{ t: 'olay', ad: 'carpma', veri: 'x'.repeat(600) }, { t: 'olay', ad: 'baska' }, { t: 'nedir' }]) { a.yolla(veri); assert.equal((await a.al('hata')).kod, 'istek'); } await bekle(30); assert.ok(b.yok('olay'));
});
test('işaret yalnız aynı odadaki hedefe gider; boyu ve hızı sınırlı, denetim sayacını yemez', async t => {
  const s = await ac(t), [a, b, c, d] = [await s.istemci(), await s.istemci(), await s.istemci(), await s.istemci()], o = await a.kur(); assert.equal(o.stun, null); s.oda.stun = 5190; assert.equal((await b.gir(o.kod)).stun, 5190); await c.gir(o.kod); await d.kur(); const y = (kime, veri, ek) => ({ t: 'isaret', kime, veri, ...ek });
  a.yolla(y(2, { k: 'x', o: 'v=0\r\n' }, { kim: 7 })); assert.deepEqual(await b.al('isaret'), { t: 'isaret', kim: 1, veri: { k: 'x', o: 'v=0\r\n' } }); b.yolla(y(1, { i: 0 })); assert.deepEqual(await a.al('isaret'), { t: 'isaret', kim: 2, veri: { i: 0 } });
  for (const k of [1, 9, '2', null, { a: 1 }]) a.yolla(y(k, { i: 0 })); d.yolla(y(2, { i: 0 })); d.yolla(y(1, { i: 0 })); await bekle(40); for (const x of [a, b, c, d]) assert.ok(x.yok('isaret') && x.yok('hata'));
  const dolgu = n => ({ o: 'x'.repeat(n - 8) }); a.yolla(y(2, dolgu(3584))); assert.equal((await b.al('isaret')).veri.o.length, 3576); for (const v of [dolgu(3585), 'x', 5, null, undefined]) { a.yolla(y(2, v)); assert.equal((await a.al('hata')).kod, 'istek'); } const e = await s.istemci(); e.yolla(y(1, { i: 0 })); assert.equal((await e.al('hata')).kod, 'istek');
  await bekle(1050); for (let i = 0; i < 90; i++) a.yolla(y(2, { i })); for (let i = 0; i < 20; i++) a.yolla({ t: 'ping', a: i }); await bekle(100); const n = b.gelen.filter(m => m.t === 'isaret').length; assert.ok(n >= 60 && n <= 90, 'işaret ' + n); assert.equal(a.gelen.filter(m => m.t === 'pong').length, 20);
  await bekle(1000); a.gelen.length = 0; for (let i = 0; i < 70; i++) a.ws.send('{"t":"isaret","t":"ping","a":1}'); await bekle(80); assert.ok(a.yok('pong'), 'işaret kılığında denetim iletisi');
});
test('saniyede 60 durum sürer; ağ takılıp açılınca birikenlerin en yenisi ulaşır', async t => {
  const s = await ac(t), a = await s.istemci(), b = await s.istemci(), o = await a.kur(); await b.gir(o.kod); for (let i = 1; i <= 170; i++) a.yolla(durumYaz(durum(i))); await bekle(120); assert.equal(b.gelen.filter(m => m.t === 'durum').at(-1).liste[0].d.jet.x, 170);
  for (let i = 0; i < 200; i++) a.yolla(durumYaz(durum(1000 + i))); await bekle(120); const x = b.gelen.filter(m => m.t === 'durum').at(-1).liste[0].d.jet.x; assert.ok(x > 1000 && x < 1060, 'pay bitince sınır geçerli ' + x);
});
test('sunucu yolu bekletmez: tek kişinin durumu hemen iletilir, kalabalıkta dağıtım 25 ms aralığı aşmaz', async t => {
  const s = await ac(t), a = await s.istemci(), b = await s.istemci(), o = await a.kur(); await b.gir(o.kod); const g = []; b.ws.addEventListener('message', e => { if (typeof e.data !== 'string') g.push(performance.now() - paketOku(e.data)[0].d.z / 10); }); await bekle(40);
  for (let i = 0; i < 20; i++) { a.yolla(durumYaz({ ...durum(i), z: performance.now() * 10 })); await bekle(33); } g.sort((x, y) => x - y); assert.equal(g.length, 20); assert.ok(g[10] < 8, 'orta gecikme ' + g[10].toFixed(1));
  g.length = 0; const c = await s.istemci(); await c.gir(o.kod); await bekle(60); g.length = 0; const t0 = performance.now(); while (performance.now() - t0 < 400) { a.yolla(durumYaz(durum(1))); c.yolla(durumYaz(durum(2))); await bekle(1); } await bekle(40); assert.ok(g.length <= 440 / 25 + 2, 'dağıtım ' + g.length);
});
test('kurucu çıkınca sıradaki kurucu olur, boş oda süresi dolunca silinir', async t => {
  const s = await ac(t, { bosSakla: 60 }), a = await s.istemci(), b = await s.istemci(), c = await s.istemci(), o = await a.kur(); await b.gir(o.kod); await c.gir(o.kod);
  a.yolla({ t: 'cik' }); assert.equal((await c.al('gitti')).no, 1); assert.equal((await c.al('kurucu')).no, 2); b.yolla({ t: 'dunya', saat: 7, hava: 'acik' }); assert.equal((await c.al('dunya')).saat, 7);
  b.yolla({ t: 'cik' }); assert.equal((await c.al('kurucu')).no, 3); c.yolla({ t: 'cik' }); await bekle(140); a.yolla({ t: 'gir', surum: SURUM, kod: o.kod }); assert.equal((await a.al('hata')).kod, 'yok'); assert.equal(s.oda.odalar.size, 0);
});
test('kopan oyuncu anahtarıyla aynı numaraya döner; eski, yanlış ve başka odanın anahtarı işe yaramaz', async t => {
  const s = await ac(t, { sakla: 350 }), a = await s.istemci(), b = await s.istemci(), o = await a.kur(), p = await b.gir(o.kod, { ad: 'Ece', renk: 5 }); await a.al('geldi');
  b.yolla(durumYaz(durum(1))); await a.al('durum'); b.kes(); await b.kapandi; await bekle(80); assert.ok(a.yok('gitti'), 'süre dolmadan gitti');
  const c = await s.istemci(), r = await c.gir(o.kod, { ad: 'Başka', anahtar: p.anahtar }); assert.equal(r.no, 2); assert.deepEqual(r.oyuncular[1], { no: 2, ad: 'Ece', renk: 5 }); assert.notEqual(r.anahtar, p.anahtar); c.yolla(durumYaz(durum(2))); assert.equal((await a.al('durum')).liste[0].no, 2); assert.deepEqual(await a.al('bekle'), { t: 'bekle', no: 2 }); assert.deepEqual(await a.al('geldi'), { t: 'geldi', oyuncu: { no: 2, ad: 'Ece', renk: 5 }, dondu: true }); await bekle(330); assert.ok(a.yok('gitti') && a.yok('geldi') && c.yok('geldi'));
  const d = await s.istemci(); assert.equal((await d.gir(o.kod, { anahtar: p.anahtar })).no, 3); const e = await s.istemci(); assert.equal((await e.gir(o.kod, { anahtar: 'yok' })).no, 4); const f = await s.istemci(), g = await s.istemci(), o2 = await f.kur(); assert.equal((await g.gir(o2.kod, { anahtar: r.anahtar })).no, 2); c.yolla({ t: 'ping', a: 1 }); await c.al('pong');
  // Telefon ağ değiştirdi: sunucu eskisini açık sanırken yenisi gelir
  const h = await s.istemci(); assert.equal((await h.gir(o.kod, { anahtar: r.anahtar })).no, 2); assert.equal(await c.kapandi, 4000); h.yolla(durumYaz(durum(3))); await bekle(80); assert.ok(a.yok('gitti'));
  a.kes(); assert.equal((await h.al('gitti')).no, 1); assert.equal((await h.al('kurucu')).no, 2);
});

test('kopan oyuncu için ötekilere bekle gider, sonradan giren de öğrenir; dönünce dondu, dönmezse gitti', async t => {
  const s = await ac(t, { sakla: 250 }), a = await s.istemci(), b = await s.istemci(), o = await a.kur(), p = await b.gir(o.kod, { ad: 'Ece', renk: 5 }); assert.equal((await a.al('geldi')).dondu, undefined); b.kes(); assert.equal((await a.al('bekle')).no, 2);
  const c = await s.istemci(), q = await c.gir(o.kod); assert.equal(q.oyuncular.length, 2 + 1); assert.equal((await c.al('bekle')).no, 2); await a.al('geldi'); const d = await s.istemci(); assert.equal((await d.gir(o.kod, { anahtar: p.anahtar })).no, 2); for (const x of [a, c]) assert.deepEqual(await x.al('geldi'), { t: 'geldi', oyuncu: { no: 2, ad: 'Ece', renk: 5 }, dondu: true }); assert.ok(d.yok('geldi') && d.yok('bekle'));
  d.kes(); assert.equal((await a.al('bekle')).no, 2); assert.equal((await a.al('gitti')).no, 2);
});
test('boş oda durur: kodla giren kurucu olur, saat ve hava korunur; yer dolunca en eski boş oda silinir', async t => {
  const s = await ac(t, { sakla: 60, enCokOda: 2 }), a = await s.istemci(), b = await s.istemci(), o = await a.kur({ dunya: { saat: 21, hava: 'karli' } }); await b.gir(o.kod); a.yolla({ t: 'cik' }); await b.al('kurucu'); b.kes(); await b.kapandi; await bekle(150); assert.equal(s.oda.odalar.get(o.kod).oyuncular.size, 0);
  const p = await a.gir(o.kod, { ad: 'Dönen' }); assert.deepEqual([p.no, p.kurucu, p.dunya, p.oyuncular.length], [1, 1, { saat: 21, hava: 'karli' }, 1]); a.yolla({ t: 'dunya', saat: 5, hava: 'acik' }); a.yolla({ t: 'cik' }); await bekle(30);
  const c = await s.istemci(), d = await s.istemci(), e = await s.istemci(), k = await c.kur(); c.yolla({ t: 'cik' }); await bekle(30); const m = await d.kur(); assert.deepEqual([...s.oda.odalar.keys()], [k.kod, m.kod], 'en eski boş oda gitti'); await e.kur(); assert.equal(s.oda.odalar.has(k.kod), false); a.yolla({ t: 'kur', surum: SURUM }); assert.equal((await a.al('hata')).kod, 'dolu'); assert.equal(s.oda.odalar.size, 2);
});

test('bozuk çerçeve, dev ileti ve çöp JSON sunucuyu düşürmez', async t => {
  const s = await ac(t), a = await s.istemci(), o = await a.kur(), B = Buffer.from;
  const dene = async (kod, ...p) => { const h = await s.ham(); assert.equal(h.kod, 101); for (const x of p) h.s.write(x); assert.equal(await h.kapanisKodu(), kod, String(p[0].subarray(0, 12).toString('hex'))); };
  await Promise.all([
    dene(1002, cer(1, '{}', { maske: false })), dene(1002, cer(1, '{}', { rsv: 64 })), dene(1002, cer(3, 'x')), dene(1002, cer(11, '')), dene(1002, cer(0, 'x')), dene(1002, cer(1, 'x', { son: false }), cer(1, 'y')), dene(1002, cer(9, 'x', { son: false })), dene(1002, cer(9, 'x'.repeat(126))),
    dene(1002, B([0x81, 0xfe, 0, 5, 1, 2, 3, 4])), dene(1002, B([0x81, 0xff, 0, 0, 0, 0, 0, 0, 0, 5])), dene(1002, B([0x81, 0xff, 0x80, 0, 0, 0, 0, 0, 0, 5])), dene(1002, cer(8, 'x')), dene(1002, cer(8, B([3, 237]))), dene(1002, B('GET / HTTP/1.1\r\n\r\n')),
    dene(1009, cer(1, 'x'.repeat(5000))), dene(1009, cer(2, '', { boy: 2 ** 40 })), dene(1009, cer(1, 'x'.repeat(3000), { son: false }), cer(0, 'x'.repeat(3000))), dene(1007, cer(1, B([0xff, 0xfe, 0x41]))), dene(1000, cer(8, B([3, 232]))), dene(null, cer(8))
  ]);
  const h = await s.ham(); for (const x of ['{', '', 'null', '5', '[]', '"a"', '{"t":"__proto__"}', '{"t":{"a":1}}', '['.repeat(3000)]) h.s.write(cer(1, x)); h.s.write(cer(2, 'abc')); await bekle(60); assert.deepEqual(h.cerceveler().map(c => JSON.parse(c.govde).kod), Array(9).fill('istek')); h.s.resetAndDestroy();
  // Parçalı ileti, arada ping, bayt bayt gönderim
  const p = await s.ham(), hepsi = Buffer.concat([cer(1, `{"t":"gir","surum":${SURUM},`, { son: false }), cer(9, 'nabız'), cer(0, '', { son: false }), cer(0, `"kod":"${o.kod}","ad":"Ğü`, { son: false }), cer(0, 'ş"}')]); p.s.setNoDelay(true); for (let i = 0; i < hepsi.length; i++) { p.s.write(hepsi.subarray(i, i + 1)); if (i % 16 === 0) await bekle(1); } assert.equal((await a.al('geldi')).oyuncu.ad, 'Ğüş'); assert.deepEqual([p.cerceveler()[0].tur, p.cerceveler()[0].govde.toString()], [10, 'nabız']);
  for (let i = 0; i < 12; i++) { const r = await s.ham(); r.s.write(crypto.getRandomValues(new Uint8Array(3000))); if (i % 2) r.s.resetAndDestroy(); } await bekle(60); assert.equal((await (await s.istemci()).gir(o.kod)).kurucu, 1);
});
test('uzun iletiler: 126 ve 127 uzunlukları', async t => { const s = await ac(t, { enCokIleti: 100000 }), a = await s.istemci(); for (const n of [90, 200, 65600]) { a.yolla({ t: 'ping', a: n, dolgu: 'ğ'.repeat(n / 2) }); assert.equal((await a.al('pong')).a, n); } });
test('ileti sınırı: fazlası atılır, sel bağlantıyı kapatır', async t => {
  const s = await ac(t), a = await s.istemci(); for (let i = 0; i < 100; i++) a.yolla({ t: 'ping', a: i }); await bekle(80); const n = a.gelen.length; assert.ok(n >= 30 && n <= 60, 'yanıt ' + n);
  for (let i = 0; i < 900; i++) a.yolla(durumYaz(durum(i))); assert.equal(await a.kapandi, 1008); const b = await s.istemci(); assert.ok((await b.kur()).kod);
});
test('başka siteden, yanlış yoldan ve sınırın üstünde bağlanılmaz', async t => {
  const s = await ac(t, { enCokBag: 2 }), kod = async b => { const h = await s.ham(b); const k = h.kod; h.kes(); await h.kapandi; await bekle(15); return k; };
  assert.equal(await kod({ Origin: 'https://kotu.example' }), 403); assert.equal(await kod({ Origin: 'null' }), 403); assert.equal(await kod({ Origin: `http://127.0.0.1:${s.kapi + 1}` }), 403); assert.equal(await kod({ Origin: `http://127.0.0.1:${s.kapi}` }), 101); assert.equal(await kod({ Origin: 'https://Oyun.example', Host: 'oyun.example:443' }), 101);
  assert.equal(await kod({ yol: '/baska' }), 404); assert.equal(await kod({ 'Sec-WebSocket-Version': '8' }), 426); assert.equal(await kod({ 'Sec-WebSocket-Key': 'kisa' }), 400);
  await s.istemci(); await s.istemci(); assert.equal(await kod(), 503);
});
test('sessiz kalan bağlantı kapanır, yanıt veren kalır', async t => {
  const s = await ac(t, { sessiz: 300, sakla: 100 }), a = await s.istemci(), o = await a.kur(), h = await s.ham(); h.s.write(cer(1, JSON.stringify({ t: 'gir', surum: SURUM, kod: o.kod }))); await a.al('geldi');
  await Promise.race([h.kapandi, bekle(1200)]); assert.ok(h.s.destroyed || h.s.readableEnded, 'açık kaldı'); assert.ok(h.cerceveler().some(c => c.tur === 9)); assert.equal((await a.al('gitti')).no, 2); await bekle(400); a.yolla({ t: 'ping', a: 1 }); await a.al('pong');
});
test('yavaş istemcide durum atlanır, denetim iletisi atlanmaz; açılınca son durum gider', async t => {
  const s = await ac(t), a = await s.istemci(), b = await s.istemci(), o = await a.kur(); await b.gir(o.kod); const oda = s.oda.odalar.get(o.kod), soket = oda.oyuncular.get(2).bag.soket; let birikti = 300 * 1024; Object.defineProperty(soket, 'writableLength', { get: () => birikti });
  a.yolla(durumYaz(durum(5))); a.yolla({ t: 'dunya', saat: 9, hava: 'acik' }); await b.al('dunya'); await bekle(130); assert.ok(b.yok('durum')); birikti = 0; assert.equal((await b.al('durum')).liste[0].d.jet.x, 5); birikti = 2e6; a.yolla({ t: 'olay', ad: 'kaza' }); assert.equal(await b.kapandi, 1006);
});
test('dosya sunucusu eskisi gibi, oda aynı kapıda', async t => {
  const s = await ac(t, null, () => sunucuKur()), u = `http://127.0.0.1:${s.kapi}`, r = await fetch(u + '/'); assert.equal(r.status, 200); assert.equal(r.headers.get('content-type'), 'text/html; charset=utf-8'); assert.match(await r.text(), /<html/i);
  const e = await fetch(u + '/js/oda-paket.js'); assert.equal(e.headers.get('content-encoding'), 'gzip'); await e.text(); assert.equal((await fetch(u + '/js/oda-paket.js', { headers: { 'If-None-Match': e.headers.get('etag') } })).status, 304); assert.equal((await fetch(u + '/yok.js')).status, 404); assert.equal((await fetch(u + '/..%2fsunucu.mjs')).status, 403);
  assert.ok((await (await s.istemci()).kur()).kod);
});
test('localhost ile oynayan, arkadaşına gidecek ağ adresini sorabilir', async () => { const { sunucuKur } = await import('../sunucu.mjs'), { sunucu, oda } = sunucuKur(); await new Promise(r => sunucu.listen(0, '127.0.0.1', r)); try { const y = await fetch(`http://127.0.0.1:${sunucu.address().port}/ag-adresi`); if (y.ok) assert.match((await y.json()).adres, new RegExp(`^http://\\d+(\\.\\d+){3}:${sunucu.address().port}$`)); else assert.equal(y.status, 404); } finally { oda.kapat(); sunucu.closeAllConnections(); sunucu.close(); } });
test('dönüş yanıtı yolda iki kez kaybolsa da oyuncu kendi yerine döner', async t => {
  const s = await ac(t), a = await s.istemci(), b = await s.istemci(), o = await a.kur(), k = (await b.gir(o.kod)).anahtar; b.kes(); await a.al('bekle');
  for (let i = 0; i < 3; i++) { const c = await s.istemci(); assert.equal((await c.gir(o.kod, { anahtar: k })).no, 2, i + '. dönüş'); c.kes(); await bekle(30); }
  const c = await s.istemci(), y = await c.gir(o.kod, { anahtar: k }); c.yolla(durumYaz(durum())); await a.al('durum'); c.kes(); await bekle(30); const d = await s.istemci(); assert.equal((await d.gir(o.kod, { anahtar: k })).no, 3, 'yanıtı alınmış girişten sonra eski anahtar geçmez'); const e = await s.istemci(); assert.equal((await e.gir(o.kod, { anahtar: y.anahtar })).no, 2);
});
test('yer dolunca herkesi kopmuş oda silinir, içinde oyuncu olan kalır', async t => {
  const s = await ac(t, { enCokOda: 2 }), a = await s.istemci(), b = await s.istemci(), dolu = await a.kur(), bos = await b.kur(); b.kes(); await bekle(60); const c = await s.istemci(), y = await c.kur(); assert.deepEqual([...s.oda.odalar.keys()].sort(), [dolu.kod, y.kod].sort()); assert.ok(!s.oda.odalar.has(bos.kod));
  const d = await s.istemci(); d.yolla({ t: 'kur', surum: SURUM, ad: 'D', renk: 0 }); assert.equal((await d.al('hata')).kod, 'dolu');
});
test('hattı kalıcı yavaşlayan oyuncuya durum gitmeyi sürdürür', async t => {
  const s = await ac(t), a = await s.istemci(), o = await a.kur(), h = await s.ham(); let gec = 40, tampon = Buffer.alloc(0); const gelen = [], t0 = performance.now(), an = () => performance.now() - t0;
  h.s.on('data', p => { tampon = Buffer.concat([tampon, p]); while (tampon.length > 1) { let n = tampon[1] & 127, k = 2; if (n === 126) { if (tampon.length < 4) return; n = tampon.readUInt16BE(2); k = 4; } if (tampon.length < k + n) return; const tur = tampon[0] & 15, v = Buffer.from(tampon.subarray(k, k + n)); tampon = tampon.subarray(k + n); if (tur === 2) gelen.push(an()); if (tur === 9) setTimeout(() => { if (!h.s.destroyed) h.s.write(cer(10, v)); }, gec); } });
  h.s.write(cer(1, JSON.stringify({ t: 'gir', surum: SURUM, kod: o.kod, ad: 'Yavaş', renk: 1 }))); let i = 0; while (an() < 9000) { a.yolla(durumYaz(durum(i++))); if (an() > 1500) gec = 800; await bekle(33); }
  let en = 0, y = 1500; for (const g of [...gelen.filter(g => g > 1500), an()]) { en = Math.max(en, g - y); y = g; } const son = gelen.filter(g => g > 7000).length / 2; assert.ok(en < 1200, 'en uzun boşluk ' + en.toFixed(0)); assert.ok(son > 10, 'sonda saniyede ' + son);
});
test('paket: araba kullanan ve tramvaydaki oyuncu; bozuk binek geri çevrilir', async t => {
  const Y = { x: 12.34, y: 5.6, z: -78.9, bas: 1.25, egim: 0, surat: 41.5, kos: false, yerde: true }, A = { tur: 'araba', b: 2, r1: [12, 200, 255], r2: [1, 2, 3], egim: -0.0712, yatis: 0.0345, hiz: -3.21, direksiyon: -0.44, fren: true, far: true, geri: true, el: false, taksi: false, kayma: 0.5, devir: 0.8 }, T = { tur: 'tram', no: 11, bol: 3, lx: -0.85, lz: 2.71 };
  for (const b of [A, T, null]) { const v = new DataView(durumYaz(durum(5, { yaya: { ...Y, binek: b } }))), { d, son } = durumOku(v); assert.equal(son, v.byteLength); assert.equal(son, b === A ? 69 : b === T ? 59 : 52); assert.ok(Math.abs(d.yaya.surat - 41.5) < 0.01); if (!b) { assert.equal(d.yaya.binek, null); continue; } for (const k in b) typeof b[k] === 'number' ? assert.ok(Math.abs(d.yaya.binek[k] - b[k]) < 0.011, k) : assert.deepEqual(d.yaya.binek[k], b[k], k); assert.equal(durumOku(new DataView(v.buffer, 0, son - 1)), null); const k = new Uint8Array(v.buffer.slice(0)); k[52] = 7; assert.equal(durumOku(k), null, 'bilinmeyen tür'); }
  const s = await ac(t), a = await s.istemci(), b = await s.istemci(), o = await a.kur(); await b.gir(o.kod); const al = async y => { a.yolla(durumYaz(durum(1, { yaya: y }))); return (await b.al('durum')).liste[0].d; };
  assert.equal((await al({ ...Y, binek: A })).yaya.binek.b, 2); assert.equal((await al(Y)).yaya.binek, null); assert.equal((await al({ ...Y, binek: T })).yaya.binek.no, 11); assert.equal((await al(null)).yaya, null);
});

test('açık unutulan sekme odadan çıkar, gezen oyuncu kalır', async t => {
  const { istemci } = await ac(t, { sessiz: 240, dalgin: 600 }); const a = await istemci(), o = await a.kur(), b = await istemci(), m = await b.gir(o.kod); let x = 0;
  const z = setInterval(() => { a.yolla(durumYaz(durum(x += 5))); if (b.ws.readyState === 1) b.yolla(durumYaz(durum(40))); }, 60); t.after(() => clearInterval(z));
  assert.equal(await Promise.race([b.kapandi, bekle(2500)]), 4000); assert.equal((await a.al('gitti')).no, m.no); await bekle(800); assert.equal(a.ws.readyState, 1, 'gezen oyuncu da atıldı');
});
