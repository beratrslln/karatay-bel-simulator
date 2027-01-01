// Doğrudan yol: STUN sunucusu gerçek UDP ile; pazarlık sahte RTCPeerConnection ve sahte saatle.
import test from 'node:test'; import assert from 'node:assert/strict'; import { createSocket } from 'node:dgram'; import { once } from 'node:events'; import { randomBytes } from 'node:crypto';
import { stunAc, stunYanit, adresBayt } from '../stun.mjs'; import { sunucuKur } from '../sunucu.mjs'; import { OdaDogrudan, buzListesi } from '../public/js/oda-dogrudan.js'; import { durumYaz } from '../public/js/oda-paket.js';
const bekle = ms => new Promise(r => setTimeout(r, ms));

// ---- STUN ----
const alan = (tur, govde) => { const b = Buffer.alloc(4 + (govde.length + 3 & ~3)); b.writeUInt16BE(tur, 0); b.writeUInt16BE(govde.length, 2); govde.copy(b, 4); return b; };
const istek = (alanlar = [], { tur = 1, cerez = 0x2112a442, boy } = {}) => { const g = Buffer.concat(alanlar), b = Buffer.alloc(20); b.writeUInt16BE(tur, 0); b.writeUInt16BE(boy ?? g.length, 2); b.writeUInt32BE(cerez, 4); randomBytes(12).copy(b, 8); return Buffer.concat([b, g]); };
const coz = (y, i) => { assert.equal(y.readUInt16BE(0), 0x0101); assert.equal(y.readUInt16BE(2), y.length - 20); assert.ok(y.subarray(4, 20).equals(i.subarray(4, 20)), 'işlem numarası'); assert.equal(y.readUInt16BE(20), 0x0020); assert.equal(y.readUInt16BE(22), y.length - 24); const a = y.subarray(28).map((v, n) => v ^ i[4 + n]); return { aile: y[25], kapi: y.readUInt16BE(26) ^ 0x2112, adres: [...a] }; };
class Sor {
  constructor(tur = 'udp4') { this.s = createSocket(tur); this.gelen = []; this.s.on('message', m => this.gelen.push(m)); this.s.on('error', () => {}); }
  async ac(adres = '127.0.0.1') { this.adres = adres; this.s.bind(0, adres); await once(this.s, 'listening'); this.kapi = this.s.address().port; return this; }
  async sor(p, kapi, sure = 1000) { const n = this.gelen.length; this.s.send(p, kapi, this.adres); for (const t = performance.now(); performance.now() - t < sure && this.gelen.length === n;) await bekle(5); return this.gelen[n] || null; }
}

test('STUN yanıtı: RFC 5769 örnek adresleri, sarılı IPv4', () => {
  const i = Buffer.concat([Buffer.from('000100002112a442', 'hex'), Buffer.from('b7e7a701bc34d686fa87dfae', 'hex')]);
  assert.equal(stunYanit(i, '192.0.2.1', 32853).toString('hex'), '0101000c2112a442b7e7a701bc34d686fa87dfae002000080001a147e112a643');
  assert.equal(stunYanit(i, '2001:db8:1234:5678:11:2233:4455:6677', 32853).toString('hex'), '010100182112a442b7e7a701bc34d686fa87dfae002000140002a1470113a9faa5d3f179bc25f4b5bed2b9d9');
  assert.ok(stunYanit(i, '::ffff:192.0.2.1', 32853).equals(stunYanit(i, '192.0.2.1', 32853)));
  assert.equal(adresBayt('fe80::1%eth0').toString('hex'), 'fe80' + '0'.repeat(27) + '1'); assert.equal(adresBayt('::').toString('hex'), '0'.repeat(32)); assert.equal(adresBayt('64:ff9b::1.2.3.4').toString('hex'), '0064ff9b' + '0'.repeat(16) + '01020304'); assert.equal(adresBayt('1::').toString('hex'), '0001' + '0'.repeat(28)); assert.equal(adresBayt('abc'), null);
});
test('STUN: bozuk pakete yanıt yok, bilinmeyen zorunlu alana 420, yanıt küçük', () => {
  const y = i => stunYanit(i, '10.0.0.7', 5000);
  for (const b of [Buffer.alloc(0), Buffer.alloc(20), istek().subarray(0, 19), istek([], { tur: 0x0101 }), istek([], { tur: 0x0011 }), istek([], { tur: 3 }), istek([], { cerez: 5 }), istek([], { boy: 4 }), Buffer.concat([istek(), Buffer.alloc(4)]), istek([Buffer.from([0x80, 0x22, 0, 9])]), istek([Buffer.alloc(560)])]) assert.equal(y(b), null);
  for (let n = 0; n < 3000; n++) { const b = istek([randomBytes(n % 30 * 4)]); if (n & 1) b[n % 20] ^= 1 + n % 255; const c = y(b); if (c) assert.ok(c.length <= b.length + 24); }
  assert.equal(y(istek([alan(0x8022, Buffer.from('tarayıcı')), alan(0x0006, Buffer.from('ad')), alan(0x8028, Buffer.alloc(4))])).length, 32); const i = istek([alan(0x0003, Buffer.alloc(4)), alan(0x0003, Buffer.alloc(4))]), h = y(i); assert.equal(h.readUInt16BE(0), 0x0111); assert.equal(h.readUInt16BE(26), 0x0414); assert.equal(h.readUInt16BE(32), 3); assert.equal(h.length, 36); assert.equal(h.readUInt16BE(2), 16);
});
test('STUN sunucusu gerçek UDP: IPv4, IPv6, sınırlar, kapanan soruyu soran düşürmez', async t => {
  const s = await stunAc({ kaynakSn: 40, toplamSn: 60 }), a = await new Sor().ac(), b = await new Sor().ac('127.0.0.2'); t.after(() => { s.kapat(); s.kapat(); a.s.close(); b.s.close(); });
  let i = istek(); assert.deepEqual(coz(await a.sor(i, s.kapi), i), { aile: 1, kapi: a.kapi, adres: [127, 0, 0, 1] });
  let c = null; try { c = await new Sor('udp6').ac('::1'); } catch { /* IPv6 kapalı */ } if (c) { i = istek(); assert.deepEqual(coz(await c.sor(i, s.kapi), i), { aile: 2, kapi: c.kapi, adres: [...Array(15).fill(0), 1] }); c.s.close(); }
  assert.equal(await a.sor(randomBytes(60), s.kapi, 80), null);
  for (let n = 0; n < 6; n++) { const g = createSocket('udp4'); await new Promise(r => g.send(istek(), s.kapi, '127.0.0.1', r)); g.close(); } await bekle(1050);
  a.gelen.length = 0; for (let n = 0; n < 90; n++) a.s.send(istek(), s.kapi, '127.0.0.1'); await bekle(150); assert.equal(a.gelen.length, 40, 'kaynak sınırı'); b.gelen.length = 0; for (let n = 0; n < 90; n++) b.s.send(istek(), s.kapi, '127.0.0.1'); await bekle(150); assert.equal(b.gelen.length, 20, 'toplam sınır');
  await bekle(800); i = istek(); assert.ok(await a.sor(i, s.kapi), 'saniye dolunca yeniden yanıtlar');
});
test('oyun sunucusu STUN kapısını kendi numarasıyla açar; açamazsa null', async t => {
  const { sunucu, oda } = sunucuKur(); assert.equal(oda.stun, null); sunucu.listen(0, '127.0.0.1'); await once(sunucu, 'listening'); const kapi = sunucu.address().port, a = await new Sor().ac(); t.after(() => a.s.close()); for (let n = 0; n < 100 && !oda.stun; n++) await bekle(5);
  assert.equal(oda.stun, kapi); const i = istek(); assert.equal(coz(await a.sor(i, kapi), i).kapi, a.kapi); oda.kapat(); sunucu.close(); await once(sunucu, 'close'); assert.equal(oda.stun, null); assert.equal(await a.sor(istek(), kapi, 100), null);
  let dolu, y; for (let n = 0; ; n++) { dolu = createSocket('udp4'); dolu.bind({ port: 20000 + Math.floor(Math.random() * 25000), address: '127.0.0.1', exclusive: true }); await once(dolu, 'listening'); y = sunucuKur(); y.sunucu.listen(dolu.address().port, '127.0.0.1'); try { await once(y.sunucu, 'listening'); break; } catch (h) { /* Windows bazı TCP kapılarını kendine ayırır: başka kapı denenir */ y.oda.kapat(); dolu.close(); if (h.code !== 'EACCES' && h.code !== 'EADDRINUSE' || n > 20) throw h; } } await bekle(60); assert.equal(y.oda.stun, null); y.oda.kapat(); y.sunucu.close(); dolu.close();
});

// ---- pazarlık: sahte tarayıcı ----
class Saat {
  constructor() { this.t = 1000; this.l = []; this.no = 0; }
  zamanla = (f, ms) => { const z = { f, t: this.t + Math.max(0, ms), no: this.no++ }; this.l.push(z); return z; };
  birak = z => { const i = this.l.indexOf(z); if (i >= 0) this.l.splice(i, 1); };
  async ilerle(ms) { const son = this.t + ms; for (;;) { await new Promise(setImmediate); const z = this.l.filter(z => z.t <= son).sort((a, b) => a.t - b.t || a.no - b.no)[0]; if (!z) break; this.birak(z); this.t = Math.max(this.t, z.t); z.f(); } this.t = son; await new Promise(setImmediate); }
}
/** Tarayıcının kurallarına uyan sahte bağlantı: durum denetimi, kapananın sözü çözülmez, aday tariften önce eklenemez */
function sahteRTC(saat, ayar = {}) {
  const hepsi = [], ag = Object.assign({ gecikme: 10, kesik: false, sessiz: false }, ayar);
  class RTC {
    constructor(a) { if (ag.bozukBuz && a.iceServers) throw new Error('bozuk'); this.ayar = a; this.no = hepsi.length; this.signalingState = 'stable'; this.connectionState = 'new'; this.tur = 0; this.adaylar = []; this.kapali = false; hepsi.push(this); }
    createDataChannel(ad, a) { const k = this.k = { ad, ayar: a, readyState: 'connecting', bufferedAmount: 0, giden: [], send: v => { if (k.readyState !== 'open') throw new Error('kapalı'); k.giden.push(v); const c = v.slice(0); if (!ag.kesik) saat.zamanla(() => { const e = this.es; if (e && !e.kapali && !ag.kesik && this.yol === e.yol) e.k.onmessage?.({ data: c }); }, ag.gecikme); }, close: () => { k.readyState = 'closed'; } }; return k; }
    _is(f) { return new Promise((r, h) => setImmediate(() => { if (this.kapali) return; try { r(f()); } catch (x) { h(x); } })); }
    createOffer(a) { return this._is(() => { if (!this.uf || a?.iceRestart) this.yeniUf = `u${this.no}-${++this.tur}`; return { type: 'offer', sdp: `o ${this.no} ${this.yeniUf || this.uf}` }; }); }
    createAnswer() { return this._is(() => { if (this.signalingState !== 'have-remote-offer') throw new Error('sıra'); if (this.uzakYeni) this.yeniUf = `u${this.no}-${++this.tur}`; return { type: 'answer', sdp: `a ${this.no} ${this.yeniUf}` }; }); }
    setLocalDescription(d) { return this._is(() => { this.signalingState = d.type === 'offer' ? 'have-local-offer' : 'stable'; this.uf = this.yeniUf; for (const [n, x] of ['udp', 'udp', 'tcp'].entries()) saat.zamanla(() => { if (!this.kapali) this.onicecandidate?.({ candidate: { candidate: `candidate:${n} 1 ${x} 1 10.0.0.${n} 9 typ host ufrag ${this.uf}` } }); }, 5 + n); saat.zamanla(() => this.onicecandidate?.({ candidate: null }), 20); this._bak(); }); }
    setRemoteDescription(d) { return this._is(() => { if (d.type === 'answer' ? this.signalingState !== 'have-local-offer' : this.signalingState !== 'stable') throw new Error('sıra ' + this.signalingState); const [t, no, uf] = d.sdp.split(' '); if (t !== d.type[0]) throw new Error('tür'); if (this.es && this.es !== hepsi[no]) throw new Error('parmak izi'); this.es = hepsi[no]; this.uzakYeni = this.uzakUf !== uf; this.uzakUf = uf; this.signalingState = d.type === 'offer' ? 'have-remote-offer' : 'stable'; this._bak(); }); }
    addIceCandidate(a) { return this._is(() => { if (!this.uzakUf) throw new Error('tarif yok'); if (a.candidate.split(' ').at(-1) !== this.uzakUf) throw new Error('eski'); this.adaylar.push(a); this._bak(); }); }
    _bak() { const e = this.es; if (!e || ag.kesik || this.kapali || e.kapali || e.es !== this || this.signalingState !== 'stable' || e.signalingState !== 'stable' || this.uzakUf !== e.uf || e.uzakUf !== this.uf || !(this.adaylar.length + e.adaylar.length)) return; this.yol = e.yol = `${ag.yol || ''}${this.uf}${e.uf}`; saat.zamanla(() => { for (const p of [this, e]) if (!p.kapali && p.k.readyState === 'connecting') { p.connectionState = 'connected'; p.k.readyState = 'open'; p.k.onopen?.(); } }, ag.gecikme * 2); }
    close() { if (this.kapali) return; this.kapali = true; this.k.readyState = 'closed'; const e = this.es; if (e && !e.kapali && !ag.kesik) saat.zamanla(() => { if (!e.kapali && e.k.readyState === 'open') { e.k.readyState = 'closed'; e.k.onclose?.(); } }, ag.gecikme); }
    static hepsi = hepsi; static ag = ag; static get acik() { return hepsi.filter(p => !p.kapali).length; }
  }
  return RTC;
}
/** İki ya da daha çok oyuncu, aralarında sıralı işaret yolu */
function duzen(nolar, ek = {}) {
  const saat = new Saat(), RTC = sahteRTC(saat, ek.ag), o = {}, isaretler = [], d = { saat, RTC, o, isaretler, gelen: {}, suz: ek.suz || (() => true), isaretGec: 15, kur: null };
  d.yap = no => { d.gelen[no] = []; return o[no] = new OdaDogrudan({ RTC, simdi: () => saat.t, zamanla: saat.zamanla, birak: saat.birak, buz: ek.buz || (() => buzListesi('10.0.0.1', 5190)), durumGeldi: (kim, v) => d.gelen[no].push([kim, new DataView(v).getUint32(0, true)]), isaret: (kime, veri) => { veri = JSON.parse(JSON.stringify(veri)); isaretler.push({ kim: no, kime, veri }); if (d.suz(no, kime, veri)) saat.zamanla(() => o[kime]?.isaretGeldi(no, veri), d.isaretGec); } }); };
  for (const no of nolar) d.yap(no); d.tanis = () => { for (const a of nolar) for (const b of nolar) if (a !== b) o[a].oyuncu(b, a < b); }; return d;
}
const paket = z => durumYaz({ z, jet: { x: 1, y: 2, z: 3, q: [0, 0, 0, 1], hx: 0, hy: 0, hz: 0 } });

test('doğrudan yol: kurulur, durum gider, gecikme ölçülür, kapanınca iz kalmaz', async () => {
  const d = duzen([1, 2]), { saat, RTC, o } = d; d.tanis(); assert.equal(o[1].yolla(paket(1)), 0); await saat.ilerle(400); assert.ok(o[1].acik(2) && o[2].acik(1)); assert.equal(RTC.hepsi.length, 2); assert.equal(o[1].gecikme(2), 20); assert.equal(o[1].gecikme(9), null);
  const k = RTC.hepsi[0].k; assert.deepEqual(k.ayar, { negotiated: true, id: 0, ordered: false, maxRetransmits: 0 }); assert.equal(k.binaryType, 'arraybuffer'); assert.deepEqual(RTC.hepsi[0].ayar.iceServers, [{ urls: 'stun:10.0.0.1:5190' }]);
  assert.ok(d.isaretler.length <= 4, 'işaret sayısı ' + d.isaretler.length); assert.ok(!JSON.stringify(d.isaretler).includes('tcp')); assert.ok(d.isaretler.some(i => i.veri.a?.length === 2), 'adaylar toplu gider');
  assert.equal(o[1].yolla(paket(7)), 1); await saat.ilerle(20); assert.deepEqual(d.gelen[2], [[1, 7]]); await saat.ilerle(60000); assert.equal(RTC.hepsi.length, 2, 'boşta kalan kanal ping ile yaşar'); assert.ok(o[1].acik(2)); assert.deepEqual(d.gelen[1], [], 'ping durum sayılmaz');
  k.bufferedAmount = 16385; const n = k.giden.length; assert.equal(o[1].yolla(paket(8)), 0); assert.equal(k.giden.length, n); k.bufferedAmount = 16384; assert.equal(o[1].yolla(paket(9)), 1); k.bufferedAmount = 0;
  for (const cop of ['metin', new ArrayBuffer(0), new ArrayBuffer(9), new ArrayBuffer(33), new ArrayBuffer(52), new ArrayBuffer(5000), null]) RTC.hepsi[1].k.onmessage({ data: cop }); await saat.ilerle(20); assert.deepEqual(d.gelen[2].map(g => g[1]), [7, 9]);
  o[1].gitti(2); assert.equal(o[1].acik(2), false); o[2].kapat(); await saat.ilerle(100); assert.equal(RTC.acik, 0); assert.equal(saat.l.length, 0, 'zamanlayıcı kaldı'); o[1].gitti(2); o[1].isaretGeldi(2, { i: 0 }); assert.equal(RTC.acik, 0);
});
test('sekiz oyuncu: 28 bağlantı, kuruluşlar tek kareye yığılmaz', async () => {
  const d = duzen([1, 2, 3, 4, 5, 6, 7, 8]), { saat, RTC, o } = d; d.tanis(); d.tanis(); assert.ok(RTC.hepsi.length <= 7); await saat.ilerle(2600); assert.equal(RTC.acik, 56); assert.equal(RTC.hepsi.length, 56); for (const a in o) assert.equal(o[a].yolla(paket(1)), 7); for (const a in o) o[a].kapat(); await saat.ilerle(50); assert.equal(RTC.acik, 0); assert.equal(saat.l.length, 0);
});
test('iki teklif birden gelirse biri kalır; ikisi de beklerse yine kurulur', async () => {
  let d = duzen([1, 2]); d.o[1].oyuncu(2, true); d.o[2].oyuncu(1, true); await d.saat.ilerle(500); assert.ok(d.o[1].acik(2) && d.o[2].acik(1)); assert.equal(d.RTC.acik, 2); assert.equal(d.RTC.hepsi.length, 3);
  d = duzen([1, 2]); d.o[1].oyuncu(2, false); d.o[2].oyuncu(1, false); await d.saat.ilerle(3000); assert.ok(d.o[1].acik(2) && d.o[2].acik(1)); assert.equal(d.RTC.acik, 2);
});
test('kurulamazsa 6 saniyede bırakır, artan aralıkla yeniden dener; ağ açılınca kurulur', async () => {
  const d = duzen([1, 2], { ag: { kesik: true } }), { saat, RTC, o } = d; d.tanis(); await saat.ilerle(5800); assert.equal(RTC.hepsi.length, 2); await saat.ilerle(700); assert.equal(RTC.acik, 0); await saat.ilerle(180000); const n = RTC.hepsi.length; assert.ok(n >= 10 && n <= 28, 'deneme ' + n); assert.ok(RTC.acik <= 2); RTC.ag.kesik = false; await saat.ilerle(75000); assert.ok(o[1].acik(2) && o[2].acik(1)); assert.equal(RTC.acik, 2);
});
test('ağ değişir: 3 saniye sessizlikte ölü sayılır, aynı bağlantı ICE yenilemesiyle döner', async () => {
  const d = duzen([1, 2]), { saat, RTC, o } = d; d.tanis(); await saat.ilerle(500); for (const p of RTC.hepsi) p.yol += 'x' + p.no; await saat.ilerle(2500); assert.ok(o[1].acik(2)); await saat.ilerle(900); assert.ok(d.isaretler.some(i => i.veri.n === 2 && i.veri.o)); await saat.ilerle(700); assert.ok(o[1].acik(2) && o[2].acik(1), 'dönmedi'); assert.equal(RTC.hepsi.length, 2, 'yeni bağlantı gerekmez');
  // Yenileme de işe yaramazsa baştan kurulur; bu sırada durum doğrudan yola yazılmaz
  RTC.ag.kesik = true; await saat.ilerle(3600); assert.ok(!o[1].acik(2)); assert.equal(o[1].yolla(paket(3)), 0); assert.equal(o[1].gecikme(2), null); await saat.ilerle(8000); RTC.ag.kesik = false; await saat.ilerle(20000); assert.ok(o[1].acik(2) && o[2].acik(1)); assert.equal(RTC.acik, 2);
});
test('kopup dönen oyuncu: sunucudan yeniden tanışınca hemen kurulur; sayfasını yenileyen de aynı numarayla bağlanır', async () => {
  const d = duzen([1, 2]), { saat, RTC, o } = d; d.tanis(); await saat.ilerle(500); o[2].oyuncu(1, false); await saat.ilerle(300); assert.equal(RTC.hepsi.length, 2, 'açık kanala dokunulmaz');
  // 2 numara sayfayı yeniledi: 1 bunu bilmez (sunucu yerini sakladı)
  for (const no of [2, 1]) { const eski = o[no]; eski.isaret = () => {}; d.yap(no); o[no].oyuncu(3 - no, no === 1); await saat.ilerle(3000); assert.ok(o[1].acik(2) && o[2].acik(1), no + ' dönünce kurulmadı'); eski.kapat(); await saat.ilerle(600); assert.ok(o[1].acik(2) && o[2].acik(1)); assert.equal(RTC.acik, 2); }
  // Çıkıp aynı numarayı alan yeni oyuncu
  o[1].gitti(2); o[2].kapat(); await saat.ilerle(30); d.yap(2); o[1].oyuncu(2, true); o[2].oyuncu(1, false); await saat.ilerle(400); assert.ok(o[1].acik(2) && o[2].acik(1)); assert.equal(RTC.acik, 2);
  // Kendi numarası değişen taraf: başlatan yer değiştirir
  o[1].oyuncu(2, false); o[2].oyuncu(1, true); await saat.ilerle(1500); assert.ok(o[1].acik(2) && o[2].acik(1)); assert.equal(RTC.acik, 2);
});
test('kaybolan işaretler, bozuk işaretler ve kapanan bağlantı kuruluşu kilitlemez', async () => {
  let at = 1; const d = duzen([1, 2], { suz: (kim, kime, v) => !(v.o && at-- > 0) }), { saat, RTC, o } = d; d.tanis(); await saat.ilerle(4000); assert.ok(o[1].acik(2) && o[2].acik(1), 'teklif kaybolunca isteyerek kurulur');
  const kotu = [null, 5, 'x', [], {}, { k: 1, n: 1, o: 'x' }, { k: 'a'.repeat(40), n: 1, o: 'x' }, { k: 'z', n: 'x', o: 'x' }, { k: 'z', n: 1, c: 'x' }, { k: 'z', n: 1, a: 'x' }, { i: {} }]; for (const v of kotu) { o[1].isaretGeldi(2, v); o[2].isaretGeldi(1, v); o[1].isaretGeldi(77, v); } await saat.ilerle(3000); assert.ok(o[1].acik(2) && o[2].acik(1));
  const b = o[2]._es.get(1).b; o[2].isaretGeldi(1, { k: b.k, n: b.n, a: [5] }); o[2].isaretGeldi(1, { k: b.k, n: b.n, a: Array(500).fill('candidate:1 1 udp 1 1.1.1.1 9 typ host ufrag yok') }); await saat.ilerle(300); assert.ok(o[2].acik(1));
  for (let i = 0; i < 60; i++) o[2].isaretGeldi(1, { k: 'sel' + i, n: 1, o: 'bozuk' }); await saat.ilerle(300); assert.ok(RTC.hepsi.length < 16, 'teklif seli ' + RTC.hepsi.length); await saat.ilerle(20000); assert.ok(o[1].acik(2) && o[2].acik(1)); assert.equal(RTC.acik, 2); o[1].kapat(); o[2].kapat(); assert.equal(saat.l.filter(z => z.t > saat.t + 60).length, 0);
});
test('uyuyan sekme: geçen süre sessizlik sayılmaz', async () => {
  const d = duzen([1, 2]), { saat, RTC, o } = d; d.tanis(); await saat.ilerle(500); saat.t += 40000; await saat.ilerle(1000); assert.ok(o[1].acik(2) && o[2].acik(1)); assert.equal(RTC.hepsi.length, 2); assert.equal(d.isaretler.filter(i => i.veri.n > 1).length, 0);
});
test('WebRTC yoksa ya da hata verirse sessizce geçilir', async () => {
  const o = new OdaDogrudan({ RTC: null }); o.oyuncu(2, true); o.isaretGeldi(2, { i: 0 }); assert.equal(o.yolla(paket(1)), 0); assert.equal(o.acik(2), false); assert.equal(o.gecikme(2), null); o.gitti(2); o.kapat();
  const s = new Saat(), p = new OdaDogrudan({ RTC: class { constructor() { throw new Error('yok'); } }, simdi: () => s.t, zamanla: s.zamanla, birak: s.birak }); p.oyuncu(2, true); await s.ilerle(5000); p.isaretGeldi(2, { k: 'a', n: 1, o: 'x' }); p.kapat(); assert.equal(s.l.length, 0);
  const d = duzen([1, 2], { ag: { bozukBuz: true } }); d.tanis(); await d.saat.ilerle(500); assert.ok(d.o[1].acik(2), 'bozuk STUN adresiyle de kurulur'); assert.deepEqual(buzListesi('ev', null), []); assert.deepEqual(buzListesi('', 5), []);
});
