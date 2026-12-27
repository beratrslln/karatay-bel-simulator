// Dayanıklılık: gerçek sunucu, ağı bozan ara katman ve gerçek uçuş fiziğiyle uçan botlar. Oyuncunun ekranda göreceği yol, gerçek yolla karşılaştırılır.
// Denemeler aynı anda koşar ki toplam süre kısa kalsın. OLCUM=1: ölçümleri yazar.   Tek deneme: node --test --test-name-pattern=mobil test/oda-dayanik.test.js
import test, { after, describe } from 'node:test'; import assert from 'node:assert/strict'; import { once } from 'node:events';
import { sunucuKur } from '../sunucu.mjs'; import { agBoz } from '../araclar/ag-bozucu.mjs'; import { Bot, zemin, tabanlar } from '../araclar/oda-bot.mjs';
import { OdaAg } from '../public/js/oda-ag.js'; import { Carpisma } from '../public/js/carpisma.js'; import { Yaya } from '../public/js/yaya.js'; import { KISI } from '../public/js/oda-paket.js';

const { sunucu, oda } = sunucuKur(); sunucu.listen(0, '127.0.0.1'); await once(sunucu, 'listening'); const KAPI = sunucu.address().port, vekiller = [];
after(async () => { for (const v of vekiller) await v.kapat(); oda.kapat(); sunucu.close(); sunucu.closeAllConnections(); });
const bekle = ms => new Promise(r => setTimeout(r, ms)), YAZ = !!process.env.OLCUM, yaz = (...m) => { if (YAZ) console.log(...m); };
const olunca = async (f, ms, ad) => { const s = performance.now() + ms; while (!f()) { if (performance.now() > s) assert.fail(`${ms} ms içinde olmadı: ${ad}`); await bekle(15); } };
const vekil = async o => { const v = await agBoz({ hedef: KAPI, ...o }); vekiller.push(v); return v; };
const DUNYA = { saat: 10, hava: 'acik' }; zemin(0, 0); tabanlar();   // harita baştan okunur, ölçüm sırasında takılma olmasın

/** Ölçüm gerçek zamanlıdır: bilgisayar o sırada takıldıysa deneme bir kez yinelenir, yine olmazsa atlanır. Bilgisayar rahatken çıkan hata gerçek hatadır */
const araliklar = []; { let once = performance.now(); setInterval(() => { const t = performance.now(); araliklar.push([t, t - once]); once = t; }, 10).unref(); }
const mesgul = t0 => { const l = araliklar.filter(a => a[0] > t0).map(a => a[1]), en = Math.max(...l), ort = l.reduce((a, b) => a + b, 0) / l.length; return en > 110 || ort > 19 ? `en uzun ara ${en.toFixed(0)} ms, ortalama ${ort.toFixed(1)} ms` : ''; };
/** Öteki test dosyaları da koşuyorsa bilgisayarın rahatlamasını bekler (en çok 10 sn) */
const sakin = async () => { const s = performance.now() + 10000; for (let n = 0; n < 50 && performance.now() < s; n++) { await bekle(10); if (araliklar.at(-1)?.[1] > 45) n = 0; } };
const dene = (ad, f, ayar = {}) => test(ad, ayar, async t => { for (let i = 0; ; i++) { const t0 = performance.now(); try { return await f(); } catch (h) { const m = mesgul(t0); if (!m) throw h; yaz(`${ad}: bilgisayar meşguldü (${m})`); if (i) return t.skip('bilgisayar meşgul: ' + m); await sakin(); } } });
await sakin();

/** Bir alıcının ekranında bir oyuncunun yolu, gerçeğiyle karşılaştırmalı */
class Olcum {
  constructor(gonderen) { this.g = gonderen; this.o = null; this.v = null; this.acik = false; this.sapma = []; this.sicrama = []; this.gecikme = []; this.zaman = []; this.simdi = []; this.takilma = this.geri = this.n = this.yok = 0; }
  /** p: görünen yer, h: bildirilen hız, yas: bildirilen yaş */
  ekle(p, h, yas, an) {
    const o = this.o; if (o && an - o.t < 11) return; const dt = o ? (an - o.t) / 1000 : 0, v = o ? [(p.x - o.x) / dt, (p.y - o.y) / dt, (p.z - o.z) / dt] : null, once = this.v; this.o = { x: p.x, y: p.y, z: p.z, t: an }; this.v = v; if (!this.acik || !once) return;
    const iz = this.g.iz; let en = 1e9, tEn = 0; for (let i = iz.length - 1; i > 0 && iz[i].t > an - 1600; i--) { const a = iz[i - 1], b = iz[i], X = b.x - a.x, Y = b.y - a.y, Z = b.z - a.z, L = X * X + Y * Y + Z * Z, u = L > 1e-9 ? Math.max(0, Math.min(1, ((p.x - a.x) * X + (p.y - a.y) * Y + (p.z - a.z) * Z) / L)) : 1, d = Math.hypot(a.x + X * u - p.x, a.y + Y * u - p.y, a.z + Z * u - p.z); if (d < en) { en = d; tEn = a.t + (b.t - a.t) * u; } }
    const y = this.g.yer(an - yas), son = this.g.yer(an), e = yas / 1000, V = Math.hypot(...v), G = y.V; this.n++; this.sapma.push(en); this.gecikme.push(an - tEn); this.sicrama.push(Math.max(0, Math.hypot(v[0] - once[0], v[1] - once[1], v[2] - once[2]) - this.g.ani(an - yas))); this.zaman.push(Math.hypot(y.x - p.x, y.y - p.y, y.z - p.z)); this.simdi.push(Math.hypot(p.x + h[0] * e - son.x, p.y + h[1] * e - son.y, p.z + h[2] * e - son.z));
    if (G > 3) { if (V < G * 0.5) this.takilma += dt * 1000; if ((v[0] * y.vx + v[1] * y.vy + v[2] * y.vz) < -0.5) this.geri++; }
  }
  sonuc() { const f = l => { const s = [...l].sort((a, b) => a - b), k = q => +(s[Math.min(s.length - 1, Math.floor(s.length * q))] ?? NaN).toFixed(2); return { orta: k(0.5), p95: k(0.95), p99: k(0.99), en: k(1) }; }; return { n: this.n, sapma: f(this.sapma), sicrama: f(this.sicrama), gecikme: f(this.gecikme), zaman: f(this.zaman), simdi: f(this.simdi), takilma: Math.round(this.takilma), geri: this.geri, yok: this.yok }; }
}
const ozet = (ad, r) => yaz(`${ad.padEnd(22)} n ${String(r.n).padStart(4)} | sapma ${r.sapma.orta}/${r.sapma.p95}/${r.sapma.en} m | sıçrama ${r.sicrama.orta}/${r.sicrama.p95}/${r.sicrama.en} m/sn | gecikme ${r.gecikme.orta}/${r.gecikme.p95}/${r.gecikme.en} ms | yaşa göre ${r.zaman.orta}/${r.zaman.p95} m | şimdiye göre ${r.simdi.orta}/${r.simdi.p95}/${r.simdi.en} m | takılma ${r.takilma} ms geri ${r.geri} yok ${r.yok}`);

/** Odadaki bir oyuncu: bot sürer, ekranında gördükleri ölçülür */
class Oyuncu {
  constructor({ kapi, hareket, merkez = [3300, 900], tohum = 1, sira = 0, Dogrudan = null }) { this.kayma = 0; this.ag = new OdaAg({ adres: `ws://127.0.0.1:${kapi}/oda`, simdi: () => performance.now() + this.kayma, Dogrudan }); this.bot = new Bot({ ag: this.ag, hareket, merkez, tohum, sira }); this.iz = []; this.olcum = new Map(); this.son = 0; }
  yer(t) { const l = this.iz; let i = l.length - 1; while (i > 1 && l[i - 1].t > t) i--; const a = l[i - 1] || l[i], b = l[i], T = (b.t - a.t) || 1, u = Math.max(0, Math.min(3, (t - a.t) / T)), k = 1000 / T, vx = (b.x - a.x) * k, vy = (b.y - a.y) * k, vz = (b.z - a.z) * k; return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, z: a.z + (b.z - a.z) * u, vx, vy, vz, V: Math.hypot(vx, vy, vz) }; }
  /** Oyuncunun kendisi o sırada (±0,12 sn) ne kadar ani hız değiştirdi: zıplama, duvara çarpma. Görünen sıçramadan düşülür */
  ani(t) { const l = this.iz; let en = 0; for (let i = l.length - 1; i > 1 && l[i].t > t - 120; i--) if (l[i].t < t + 120) en = Math.max(en, l[i].dv); return en; }
  izle(o) { const m = new Olcum(o); this.olcum.set(o, m); return m; }
  kare(an) {
    const dt = this.son ? (an - this.son) / 1000 : 1 / 60; this.son = an; const b = this.bot; b.adim(dt, an + this.kayma); const p = b.d.yaya || b.d.jet; const e = this.iz.at(-1), n = { t: an, x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0, dv: 0 }; if (e) { const k = 1 / dt; n.vx = (p.x - e.x) * k; n.vy = (p.y - e.y) * k; n.vz = (p.z - e.z) * k; n.dv = Math.hypot(n.vx - e.vx, n.vy - e.vy, n.vz - e.vz); } this.iz.push(n); if (this.iz.length > 200) this.iz.shift();
  }
  /** Ekranda görünenler ölçülür: herkes kımıldadıktan sonra */
  olc(an) {
    const b = this.bot; for (const [g, m] of this.olcum) { const o = b.liste.find(o => o.no === g.ag.no), q = o && (g.bot.d.yaya ? o.yaya : o.jet); if (!q) { if (m.acik) m.yok++; continue; } m.ekle(q, [q.hx || 0, q.hy || 0, q.hz || 0], o.yas, an); }
  }
}
/** Oyuncuları aynı saatle, saniyede ~60 kare yürütür */
function sahne(oyuncular) { let dur = false; const kare = () => { if (dur) return; const an = performance.now(), l = oyuncular.filter(o => o.ag.durum === 'bagli' || o.ag.durum === 'kopuk'); for (const o of l) o.kare(an); for (const o of l) o.olc(an); setTimeout(kare, 10); }; kare(); return () => { dur = true; for (const o of oyuncular) o.ag.cik(); }; }
const nolar = l => l.map(o => o.no).sort().join(), gorulen = o => nolar(o.ag.oku()), dogru = (a, g) => { const an = performance.now(), o = a.ag.oku(an + a.kayma).find(o => o.no === g.ag.no); if (!o || o.yas > 450) return false; const y = g.yer(an - o.yas); return Math.hypot(y.x - o.jet.x, y.y - o.jet.y, y.z - o.jet.z) < 2; };

/** Doğrudan yolun (WebRTC) yerine geçen kayıplı, sırasız hat; Node'da gerçeği yoktur */
function dogrudanHat({ gec, titreme, kayip }) {
  const H = { acik: true, uclar: new Map(), giden: 0 }; let r = 5; const rs = () => (r = r * 16807 % 2147483647) / 2147483647;
  H.sinif = noBul => class { constructor({ durumGeldi }) { this.durumGeldi = durumGeldi; this.es = new Set(); H.uclar.set(noBul, this); this.noBul = noBul; } oyuncu(no) { this.es.add(no); } gitti(no) { this.es.delete(no); } isaretGeldi() {} kapat() { this.es.clear(); H.uclar.delete(this.noBul); } acik(no) { return H.acik && this.es.has(no); } gecikme(no) { return this.acik(no) ? 2 * gec : null; }
    yolla(t) { if (!H.acik) return 0; const ben = this.noBul(); let n = 0; for (const u of H.uclar.values()) { const no = u.noBul(); if (no === ben || !this.es.has(no)) continue; n++; H.giden++; if (rs() < kayip) continue; const k = t.slice(0); setTimeout(() => { if (H.acik && u.es.has(ben)) u.durumGeldi(ben, k); }, Math.max(0, gec + (rs() * 2 - 1) * titreme - 7.8)); } return n; } };
  return H;
}

/** İki oyuncu uçar, her biri ötekini izler. Dönüş: iki yönün ölçümleri */
async function ikili({ ag, hareketler = ['oyna', 'oyna'], sn = 7, merkez, hat, orta = async () => {}, tohum = 1 }) {
  const v = await vekil({ ag, tohum }), H = hat && dogrudanHat(hat), yap = (hareket, i) => { const o = new Oyuncu({ kapi: v.kapi, hareket, merkez, tohum: tohum * 10 + i, sira: i, Dogrudan: H ? H.sinif(() => o.ag.no) : null }); return o; }, l = hareketler.map(yap), dur = sahne(l);
  try {
    const { kod } = await l[0].ag.kur({ ad: 'A', renk: 0, dunya: DUNYA }); await l[1].ag.gir(kod, { ad: 'B', renk: 1 }); const m = [l[0].izle(l[1]), l[1].izle(l[0])]; await bekle(2200); for (const x of m) x.acik = true; const t0 = performance.now(), b0 = v.bayt; await Promise.all([bekle(sn * 1000), orta({ v, H, l, m })]); for (const x of m) x.acik = false;
    return { r: m.map(x => x.sonuc()), v, l, kb: (v.bayt - b0) / 1024 / (performance.now() - t0) * 1000 / 2 };
  } finally { dur(); }
}
const sinirla = (ad, l, s) => { l = [l].flat(); for (const r of l) ozet(ad, r); for (const r of l) denetle(ad, r, s); };
const denetle = (ad, r, s) => { const m = ad + ' ' + JSON.stringify(r); assert.ok(r.n > 60 && r.yok === 0, 'oyuncu görünmedi: ' + m); for (const k of ['sapma', 'sicrama', 'gecikme']) { if (!s[k]) continue; const [p95, en] = s[k]; assert.ok(r[k].p95 <= p95, `${k} (yüzde 95) sınırı ${p95}: ${m}`); assert.ok(r[k].en <= en, `${k} (en çok) sınırı ${en}: ${m}`); } assert.ok(r.takilma <= (s.takilma ?? 0), 'takıldı: ' + m); assert.ok(r.geri <= (s.geri ?? 0), 'geri gitti: ' + m); };

const EV = { sapma: [0.1, 0.6], sicrama: [1, 3], gecikme: [190, 240] };   // [yüzde 95, en çok]: m, m/sn, ms. En çok sapma, jet yerden kaçarken (20–30 g) olur
describe('ağ denemeleri', { concurrency: true }, () => {
  dene('iyi ağ: uçuş ve koşu', async () => { const [a, b] = await Promise.all([ikili({ ag: 'iyi' }), ikili({ ag: 'iyi', hareketler: ['kos', 'yuru'], merkez: [540, 150], tohum: 2 })]); yaz('hat başına', a.kb.toFixed(1), 'KB/sn'); sinirla('iyi uçuş', a.r, { sapma: [0.1, 0.6], sicrama: [1, 3], gecikme: [110, 150] }); sinirla('iyi yaya', b.r, { sapma: [0.05, 0.3], sicrama: [1, 3], takilma: 150 }); });
  dene('ev interneti: uçuş, koşu, kol uçuşu', async () => { const [a, b, c] = await Promise.all([ikili({ ag: 'ev' }), ikili({ ag: 'ev', hareketler: ['kos', 'yuru'], merkez: [540, 150], tohum: 2 }), ikili({ ag: 'ev', hareketler: ['daire', 'yanyana'], tohum: 3 })]); sinirla('ev uçuş', a.r, EV); sinirla('ev yaya', b.r, { sapma: [0.1, 0.4], sicrama: [1, 3], takilma: 150 }); sinirla('ev kol', c.r, EV); });
  // iki uçta da 90 ± 50 ms ve saniyede bir 250 ms donma: kusur görünür ama oynanır olmalı. 85 m/sn uçan jette 20 m/sn oynama, saniyede en çok 0,1 sn duraklama
  dene('kötü mobil: donan hat', async () => { const [a, b] = await Promise.all([ikili({ ag: 'mobil' }), ikili({ ag: 'mobil', hareketler: ['kos', 'yuru'], merkez: [540, 150], tohum: 2 })]); sinirla('mobil uçuş', a.r, { sapma: [1, 3], sicrama: [20, 60], gecikme: [500, 650], takilma: 700, geri: 3 }); sinirla('mobil yaya', b.r, { sapma: [0.4, 1.5], sicrama: [3, 9], takilma: 900, geri: 3 }); });
  dene('araba: ev interneti ve donan mobil hatta yerinde, titremeden sürülür', async () => { const [a, b] = await Promise.all(['ev', 'mobil'].map((ag, i) => ikili({ ag, hareketler: ['araba', 'araba'], merkez: [540, 150], tohum: 5 + i, sn: 10 }))); sinirla('ev araba', a.r, { sapma: [0.1, 0.3], sicrama: [1, 2.5], gecikme: [190, 240] }); sinirla('mobil araba', b.r, { sapma: [0.2, 0.5], sicrama: [1.5, 4], gecikme: [500, 650], takilma: 100, geri: 0 }); });
  dene('doğrudan yol: kayıplı hat; o kapanınca sunucu, sunucu kopunca o sürdürür, geçiş belli olmaz', async () => { let yol = null, koptu = null; const a = await ikili({ ag: 'ev', hat: { gec: 20, titreme: 10, kayip: 0.05 }, tohum: 4, orta: async ({ v, H, l }) => { await bekle(1800); yol = l[0].ag.yol(l[1].ag.no); H.acik = false; await bekle(1800); H.acik = true; await bekle(1000); v.kes(); await bekle(300); koptu = l[0].ag.durum; } }); assert.equal(yol, 'dogrudan'); assert.equal(koptu, 'kopuk'); sinirla('doğrudan → sunucu', a.r, EV); })
,
  dene('ani kopma: aynı numarayla döner, ötekiler onu kaybetmez', async () => {
    for (const [ad, sessiz] of [['duyulan', 0], ['duyulmayan', 4000]]) {
      const v = await vekil({ ag: 'ev' }), w = await vekil({ ag: 'ev', tohum: 9 }), a = new Oyuncu({ kapi: v.kapi, hareket: 'daire', tohum: 3 }), b = new Oyuncu({ kapi: w.kapi, hareket: 'oyna', tohum: 4, sira: 2 }), dur = sahne([a, b]), olay = []; let kopuk = 0;
      try {
        const { kod } = await a.ag.kur({ ad: 'A', renk: 0, dunya: DUNYA }); await b.ag.gir(kod, { ad: 'B', renk: 1 }); a.ag.on('durum', d => olay.push(d.durum)); b.ag.on('gitti', () => olay.push('gitti')); b.ag.on('geldi', () => olay.push('geldi')); await olunca(() => dogru(a, b) && dogru(b, a), 2500, 'ilk görüş');
        const t0 = performance.now(); v.erisim(false, sessiz); await bekle(900); assert.equal(a.ag.oku().length, 1, 'kopukken öteki kayboldu'); assert.equal(b.ag.oku().length, 1, 'kopan oyuncu ötekinde kayboldu'); v.erisim(true); await olunca(() => a.ag.durum === 'bagli', 3000, 'geri dönüş'); kopuk = performance.now() - t0; await olunca(() => dogru(a, b) && dogru(b, a), 1500, 'dönünce doğru yer'); yaz(`kopma (${ad}): ${kopuk.toFixed(0)} ms sonra bağlı, ${(performance.now() - t0).toFixed(0)} ms sonra doğru yerde, olaylar ${olay}`);
        assert.equal(a.ag.no, 1); assert.deepEqual(olay, ['kopuk', 'bagli']); if (ad === 'duyulan') { const t1 = performance.now(); v.dondur(1500); await bekle(1500); await olunca(() => dogru(a, b) && dogru(b, a), 1200, 'donma bitince doğru yer'); assert.equal(a.ag.durum, 'bagli'); yaz(`1,5 sn donma: bittikten ${(performance.now() - t1 - 1500).toFixed(0)} ms sonra doğru yerde`); }
      } finally { dur(); }
    }
  });
  dene('8 kişi: herkes herkesi görür, dokuzuncu giremez', async () => {
    const v = await vekil({ ag: 'ev', tohum: 21 }), l = Array.from({ length: KISI }, (_, i) => new Oyuncu({ kapi: v.kapi, hareket: 'daire', sira: i, tohum: i + 1 })), dur = sahne(l); try {
      const { kod } = await l[0].ag.kur({ ad: 'P0', renk: 0, dunya: DUNYA }); await Promise.all(l.slice(1).map((o, i) => o.ag.gir(kod, { ad: 'P' + (i + 1), renk: i + 1 }))); await assert.rejects(new OdaAg({ adres: `ws://127.0.0.1:${v.kapi}/oda`, Dogrudan: null }).gir(kod, { ad: 'P9', renk: 0 }), h => h.kod === 'dolu');
      const m = l.flatMap(a => l.filter(b => b !== a).map(b => a.izle(b))); await bekle(2200); for (const o of l) assert.equal(gorulen(o), nolar(l.filter(x => x !== o).map(x => x.ag)), 'eksik oyuncu'); for (const x of m) x.acik = true; const b0 = v.bayt, t0 = performance.now(); await bekle(4000); yaz('8 kişi: oyuncu başına', ((v.bayt - b0) / 1024 / (performance.now() - t0) * 1000 / KISI).toFixed(1), 'KB/sn'); for (const x of m) x.acik = false;
      const r = m.map(x => x.sonuc()), kotu = k => r.reduce((a, b) => b[k].p99 > a[k].p99 ? b : a); assert.ok(r.every(x => x.yok === 0 && x.n > 60)); sinirla('8 kişi (en kötü çift)', kotu('sicrama'), EV); sinirla('8 kişi (en geç çift)', kotu('gecikme'), EV);
    } finally { dur(); }
  });
  dene('aynı anda giriş çıkış: eksik ya da hayalet oyuncu kalmaz', async () => {
    const v = await vekil({ ag: 'ev', tohum: 31 }), yap = i => new Oyuncu({ kapi: v.kapi, hareket: 'daire', sira: i, tohum: i + 1 }), k = yap(0), s = yap(1), hepsi = [k, s], dur = sahne(hepsi); try {
      const { kod } = await k.ag.kur({ ad: 'K', renk: 0, dunya: DUNYA }); await s.ag.gir(kod, { ad: 'S', renk: 1 });
      for (let tur = 0; tur < 3; tur++) { const y = Array.from({ length: 6 }, (_, i) => yap(i + 2)); hepsi.push(...y); await Promise.all(y.map(async (o, i) => { await bekle(i % 3 * 20); await o.ag.gir(kod, { ad: 'Y' + i, renk: i }); if (i < 4) { await bekle(i * 90); o.ag.cik(); } })); await bekle(250); for (const o of y.slice(4)) o.ag.cik(); }
      const son = [yap(2), yap(3)]; hepsi.push(...son); await Promise.all(son.map((o, i) => o.ag.gir(kod, { ad: 'Z' + i, renk: i }))); const l = [k, s, ...son]; await bekle(900); for (const o of l) { const ist = nolar(l.filter(x => x !== o).map(x => x.ag)); assert.equal(nolar([...o.ag.oyuncular.values()]), ist, 'liste'); assert.equal(gorulen(o), ist, 'görünen'); } assert.equal(oda.odalar.get(kod).oyuncular.size, 4);
      k.ag.cik(); await bekle(300); assert.equal([s, ...son].filter(o => o.ag.kurucu).length, 1, 'kurucu bir kişi olmalı');
    } finally { dur(); }
  });
  dene('bir oyuncunun saati atlar (telefon uyur): iki taraf da en çok 3 sn içinde düzelir', async () => {
    const r = await Promise.all([-8000, -1500, -300, 300, 1500, 8000].map(async (atla, i) => {
      const v = await vekil({ ag: 'ev', tohum: 40 + i }), a = new Oyuncu({ kapi: v.kapi, hareket: 'daire', tohum: 3 }), b = new Oyuncu({ kapi: v.kapi, hareket: 'daire', tohum: 4, sira: 2 }), dur = sahne([a, b]); try {
        const { kod } = await a.ag.kur({ ad: 'A', renk: 0, dunya: DUNYA }); await b.ag.gir(kod, { ad: 'B', renk: 1 }); await bekle(1800); assert.ok(dogru(a, b) && dogru(b, a), 'ilk görüş'); a.kayma = atla; const t0 = performance.now(), D = [0, 0]; let kotu = [t0, t0]; await bekle(40);
        while (performance.now() - t0 < 6000) { const an = performance.now(); if (!dogru(a, b)) kotu[0] = an; if (!dogru(b, a)) kotu[1] = an; await bekle(30); } D[0] = kotu[0] - t0; D[1] = kotu[1] - t0; return { atla, atlayan: Math.round(D[0]), oteki: Math.round(D[1]), durum: a.ag.durum };
      } finally { dur(); } })); for (const x of r) yaz(`saat ${x.atla} ms atladı: kendi ekranı ${x.atlayan} ms, ötekinin ekranı ${x.oteki} ms bozuk, ${x.durum}`); for (const x of r) assert.ok(x.atlayan < 3000 && x.oteki < 3000 && x.durum === 'bagli', JSON.stringify(r));
  });
  dene('çarpma: iki taraf aynı sonucu görür', async () => {
    const r = (await Promise.all([['iyi', 'surt'], ['iyi', 'kafa'], ['ev', 'surt'], ['ev', 'surt'], ['ev', 'kafa'], ['ev', 'kafa'], ['ev', 'yakin'], ['iyi+mobil', 'surt'], ['iyi+mobil', 'kafa'], ['mobil', 'surt'], ['mobil', 'kafa'], ['mobil', 'yakin']].map(([ag, tur], i) => carpistir(ag, tur, i)))); for (const x of r) yaz(x.ad, JSON.stringify(x)); const kotu = [];
    // donan hatta küçük bir ikinci dokunuş olabilir; ama yalnız bir tarafın çarpması ya da iç içe kalmaları olmaz
    for (const x of r) { const [a, b] = x.son, donan = x.ad.includes('mobil'), fark = Math.hypot(...a.dv.map((v, k) => v + b.dv[k])); if (x.tur === 'yakin') { if (a.vuru || b.vuru) kotu.push(x); } else if (x.tur === 'kafa') { if (!a.kaza || !b.kaza) kotu.push(x); } else if (a.kaza || b.kaza || !a.vuru || !b.vuru || (donan ? fark > 4.5 || x.ayrilma < -1 : a.vuru > 1 || b.vuru > 1 || fark > 1.5 || x.ayrilma < 0.5)) kotu.push(x); } assert.equal(kotu.length, 0, JSON.stringify(kotu));
  });
  dene('dar bant: görüntü 1 sn\'den çok gecikmez, bant açılınca 10 sn içinde düzelir', async () => {   // 40 sn sürer, yalnız UZUN=1 ile koşar. 10 sn'nin ilk 3'ü ara katmanda birikenin boşalması
    const ev = await vekil({ ag: 'ev' }), dar = await vekil({ ag: 'ev', bant: 4 }), l = Array.from({ length: 6 }, (_, i) => new Oyuncu({ kapi: i ? ev.kapi : dar.kapi, hareket: 'daire', sira: i, tohum: i + 1 })), dur = sahne(l), { kod } = await l[1].ag.kur({ ad: 'P', renk: 0, dunya: DUNYA }); for (const o of l) if (o !== l[1]) await o.ag.gir(kod, { ad: 'x', renk: 0 });
    let yas = 0; for (let i = 0; i < 24; i++) { await bekle(1000); yas = Math.max(yas, ...l[0].ag.oku().map(o => o.yas)); } dar.ayarla({ ag: 'ev' }); const t0 = performance.now(); while (performance.now() - t0 < 35000 && !l.slice(1).every(g => dogru(l[0], g))) await bekle(50); const sure = performance.now() - t0; dur(); yaz(`dar bant: en eski görüntü ${yas.toFixed(0)} ms, açılınca ${sure.toFixed(0)} ms sonra doğru`); assert.ok(yas < 1000 && sure < 10000, `en eski görüntü ${yas.toFixed(0)} ms, düzelme ${sure.toFixed(0)} ms`);
  }, { skip: !process.env.UZUN });
  dene('koşan oyuncu duranı iter: ikisi de aynı sarsıntıyı yaşar', async () => { const r = await Promise.all(['iyi', 'ev'].map(kosarakCarp)); for (const x of r) { yaz('koşan → duran', JSON.stringify(x)); assert.ok(x.vuru[0] > 0 && x.vuru[1] > 0 && x.fark < 1.5 && x.itilen > 0.4, JSON.stringify(x)); } });
  dene('koşan oyuncu duranın içinden geçmez', async () => { for (const x of await Promise.all(['iyi', 'ev', 'iyi+mobil'].map((a, i) => kosarakCarp(a, i + 3)))) assert.ok(x.ekranda > 0.45 && x.fark < 1.5, JSON.stringify(x)); });
});

/** Kumandasız iki jet: surt: yan yana uçarken 6 m/sn ile yaklaşır; kafa: karşıdan; yakin: 13 m yandan geçer. Sonuç iki tarafın kendi hesabıdır */
async function carpistir(ag, tur, i) {
  const v = await Promise.all([0, 1].map(n => vekil({ ag: ag.split('+')[n] || ag, tohum: 60 + i * 2 + n }))), S = 4.2, kisi = [0, 1].map(n => { const s = n ? 1 : -1, d = { bekliyor: false, yaya: null, jet: { x: 0, y: 900, z: 0, q: n && tur !== 'surt' ? [0, 1, 0, 0] : [0, 0, 0, 1], hx: 0, hy: 0, hz: 0, devir: 0.6, ay: 0, takim: 0, duman: false, yerde: false, askida: false, kaza: false } }, j = d.jet; if (tur === 'surt') { j.x = s * (3.4 + 3 * S); j.z = i % 3 - 1 + (n ? 1.5 : 0); j.hx = -s * 3; j.hz = -80; } else { j.x = tur === 'yakin' ? s * 6.5 : s * 0.4; j.z = s * -95 * S; j.hz = s * 95; } return { ag: new OdaAg({ adres: `ws://127.0.0.1:${v[n].kapi}/oda`, Dogrudan: null }), d, carp: new Carpisma(), vuru: 0, kaza: false, dv: [0, 0, 0] }; });
  const uygula = (k, s) => { if (k.kaza) return; const j = k.d.jet; if (s.kaza) { k.kaza = j.kaza = true; j.hx = j.hy = j.hz = 0; k.vuru++; return; } j.x += s.it[0]; j.y += s.it[1]; j.z += s.it[2]; j.hx += s.hiz[0]; j.hy += s.hiz[1]; j.hz += s.hiz[2]; if (Math.hypot(...s.hiz) > 0.3) { k.vuru++; s.hiz.forEach((h, n) => k.dv[n] += h); } }; for (const k of kisi) k.ag.on('olay', e => { const s = e.ad === 'carpma' && k.carp.gelen(e.kim, e.veri); if (s) uygula(k, s); });
  const { kod } = await kisi[0].ag.kur({ ad: 'A', renk: 0, dunya: DUNYA }); await kisi[1].ag.gir(kod, { ad: 'B', renk: 1 }); let once = performance.now(), enYakin = 1e9; const t0 = once;
  while (once - t0 < (S + 2.2) * 1000) { await bekle(10); const an = performance.now(), dt = (an - once) / 1000; once = an; for (const k of kisi) { const j = k.d.jet; j.x += j.hx * dt; j.y += j.hy * dt; j.z += j.hz * dt; } for (const k of kisi) { k.ag.yolla(k.d, an); for (const s of k.carp.adim(dt, { no: k.ag.no, jet: k.d.jet, yaya: null }, k.ag.oku(an))) { uygula(k, s); if (s.veri) k.ag.olayYolla('carpma', s.veri, s.kime); } } const [a, b] = kisi.map(k => k.d.jet); enYakin = Math.min(enYakin, Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)); }
  const [a, b] = kisi.map(k => k.d.jet); for (const k of kisi) k.ag.cik(); return { ad: `${ag} ${tur}`, tur, enYakin: +enYakin.toFixed(1), ayrilma: +(b.hx - a.hx).toFixed(1), son: kisi.map(k => ({ vuru: k.vuru, kaza: k.kaza, dv: k.dv.map(v => +v.toFixed(2)) })) };
}

/** Biri 27 m öteden koşup duran öteki oyuncuya çarpar ve koşmayı sürdürür */
async function kosarakCarp(ag, i) {
  const v = await Promise.all([0, 1].map(n => vekil({ ag: ag.split('+')[n] || ag, tohum: 90 + i * 2 + n }))), kisi = [0, 1].map(n => ({ y: new Yaya({ zemin: () => 0 }).koy(n ? 1 : -26, 0, n ? -Math.PI / 2 : Math.PI / 2), ag: new OdaAg({ adres: `ws://127.0.0.1:${v[n].kapi}/oda`, Dogrudan: null }), carp: new Carpisma(), vuru: 0, dv: [0, 0], d: { bekliyor: false, jet: { x: n ? 300 : -300, y: 1.42, z: 50, q: [0, 0, 0, 1], hx: 0, hy: 0, hz: 0, devir: 0, ay: 0, takim: 1, duman: false, yerde: true, askida: false, kaza: false }, yaya: {} } }));
  const uygula = (k, s) => { k.y.x += s.it[0]; k.y.z += s.it[2]; if (Math.hypot(...s.hiz) > 0.05) { k.vuru++; k.dv[0] += s.hiz[0]; k.dv[1] += s.hiz[2]; } k.y.savrul(...s.hiz); }; for (const k of kisi) k.ag.on('olay', e => { const s = e.ad === 'carpma' && k.carp.gelen(e.kim, e.veri); if (s) uygula(k, s); });
  const { kod } = await kisi[0].ag.kur({ ad: 'A', renk: 0, dunya: DUNYA }); await kisi[1].ag.gir(kod, { ad: 'B', renk: 1 }); let once = performance.now(), enYakin = 1e9, ekranda = 1e9; const t0 = once;
  while (once - t0 < 7000) { await bekle(10); const an = performance.now(), dt = (an - once) / 1000; once = an; kisi.forEach((k, n) => { k.y.adim(Math.min(dt, 0.05) /* oyun da kareyi 50 ms ile sınırlar */, { ileri: !n && an - t0 < 5500 ? 1 : 0, yan: 0, kos: true }); const { x, y, z, bas, surat, yerde } = k.y; Object.assign(k.d.yaya, { x, y, z, bas, egim: 0, surat, kos: surat > 4, yerde }); k.ag.yolla(k.d, an); const l = k.ag.oku(an), o = l[0]?.yaya; for (const s of k.carp.adim(dt, { no: k.ag.no, jet: k.d.jet, yaya: k.d.yaya }, l)) { uygula(k, s); if (s.veri) k.ag.olayYolla('carpma', s.veri, s.kime); } if (o) ekranda = Math.min(ekranda, Math.hypot(o.x - k.y.x, o.z - k.y.z)); /* oyundaki gibi: çizilen kare, çarpışma uygulandıktan sonrakidir */ }); enYakin = Math.min(enYakin, Math.hypot(kisi[0].y.x - kisi[1].y.x, kisi[0].y.z - kisi[1].y.z)); }
  const [a, b] = kisi; for (const k of kisi) k.ag.cik(); return { ad: ag, vuru: [a.vuru, b.vuru], fark: +Math.hypot(a.dv[0] + b.dv[0], a.dv[1] + b.dv[1]).toFixed(2), itilen: +Math.hypot(b.y.x - 1, b.y.z).toFixed(1), enYakin: +enYakin.toFixed(2), ekranda: +ekranda.toFixed(2) };
}
