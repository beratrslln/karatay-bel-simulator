// Ağı bilerek bozan ara katman: istemci ile sunucu arasına girer, gecikme, titreme, kayıp, donma, bant sınırı ve kopma ekler.
// Kullanım: node araclar/ag-bozucu.mjs hedef=localhost:5190 kapi=5191 ag=mobil      sonra oyun http://localhost:5191 adresinden açılır
//   ag: iyi | ev | mobil | kotu        tek tek de verilir: gec=90 titreme=50 (tek yön, ms) yukEk=20 (yalnız gidişe ek, ms) kayip=0.01 donma=250 ara=1000 (ms) bant=64 (KB/sn)
//   kopma=20: 20 sn'de bir bütün bağlantılar kesilir      dinle=0.0.0.0: ev ağındaki telefon da girer
// TCP gibi davranır: hiçbir bayt kaybolmaz ve sırası değişmez; kaybolan parça yeniden gelene kadar arkasındakiler de bekler, sonra hepsi birden gelir.
// Windows'ta zamanlayıcı ~15 ms adımlıdır: her gecikme en yakın adıma yuvarlanır (±8 ms).
import net from 'node:net';
import { pathToFileURL } from 'node:url';

export const AGLAR = {
  iyi: { gec: 5, titreme: 2 },
  ev: { gec: 30, titreme: 15 },
  mobil: { gec: 90, titreme: 50, donma: 250, ara: 1000 },
  kotu: { gec: 140, titreme: 90, kayip: 0.03, donma: 600, ara: 2500, bant: 24 }
};
const BOS = { gec: 0, titreme: 0, yukEk: 0, kayip: 0, donma: 0, ara: 1000, bant: 0 }, PENCERE = 65536, PAY = process.platform === 'win32' ? 7.8 : 0.5;
const rasgele = t => () => { t = t + 0x6D2B79F5 | 0; let r = Math.imul(t ^ t >>> 15, 1 | t); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; };

/** Bağlantının tek yönü: gelen parçalar sırayla, geciktirilerek bırakılır */
class Yon {
  constructor(hat, giris, cikis, yukari) {
    Object.assign(this, { hat, giris, cikis, yukari }); this.kuyruk = []; this.bekleyen = 0; this.sonAn = this.bosAn = 0; this.z = null; this.bitti = this.koptu = false;
    giris.on('data', v => this.al(v)); giris.on('end', () => { this.bitti = true; this.birak(); }); giris.on('close', () => { this.bitti = this.koptu = true; this.birak(); });   // yoldakiler yine de varır
  }
  al(v) {
    const { a, r } = this.hat.v, t = performance.now(); if (a.bant) this.bosAn = Math.max(t, this.bosAn) + v.length / a.bant / 1.024;
    let an = (a.bant ? this.bosAn : t) + Math.max(0, a.gec + (r() * 2 - 1) * a.titreme + (this.yukari ? a.yukEk : 0));
    if (r() < a.kayip) an += 2 * a.gec + 60;                                     // yeniden gönderme: bir gidiş geliş ve biraz bekleme
    an = this.sonAn = Math.max(an, this.sonAn); this.kuyruk.push({ an, v }); this.bekleyen += v.length; if (this.bekleyen > PENCERE) this.giris.pause(); this.birak();
  }
  birak() {
    if (this.hat.kapali) return; const t = performance.now(), k = this.kuyruk, acik = this.hat.acilis(t);
    if (acik <= t + PAY) while (k.length && k[0].an <= t + PAY) { const { v } = k.shift(); this.bekleyen -= v.length; this.hat.v.bayt += v.length; this.hat.v.parca++; if (this.cikis.writable) this.cikis.write(v); }
    if (this.bekleyen < PENCERE / 2 && this.giris.isPaused()) this.giris.resume();
    if (!k.length) { if (this.bitti && this.cikis.writable) this.cikis.end(); if (this.koptu) this.hat.kes(); return; }
    if (this.z) return; this.z = setTimeout(() => { this.z = null; this.birak(); }, Math.max(1, Math.max(k[0].an, acik) - PAY - t));
  }
}
/** Bir istemcinin bağlantısı. Donma iki yönü birden tutar (telefonun çekmediği an gibi) */
class Hat {
  constructor(v, soket) {
    this.v = v; this.soket = soket; this.kapali = false; const a = v.a, t = performance.now(); this.dBas = t + a.ara * (0.4 + v.r() * 0.8); this.dSon = this.dBas + a.donma;
    const uc = this.uc = net.connect(v.hedef); for (const s of [soket, uc]) { s.setNoDelay(true); s.on('error', () => this.kes()); }
    this.yonler = [new Yon(this, soket, uc, true), new Yon(this, uc, soket, false)];
  }
  /** Donma varsa biteceği an, yoksa 0 */
  acilis(t) {
    const { a, r } = this.v; let s = this.v.donukSon > t ? this.v.donukSon : 0; if (!a.donma) return s;
    while (t >= this.dSon) { this.dBas = this.dSon + Math.max(20, (a.ara - a.donma) * (0.6 + r() * 0.8)); this.dSon = this.dBas + a.donma * (0.7 + r() * 0.6); }
    return t >= this.dBas ? Math.max(s, this.dSon) : s;
  }
  /** sessiz: sunucu kopmayı duymaz (telefon kapsama dışına çıkınca olduğu gibi), oradaki uç bu kadar ms daha açık kalır */
  kes(sessiz = 0) { if (this.kapali) return; this.kapali = true; for (const y of this.yonler) clearTimeout(y.z); this.soket.destroy(); this.v.hatlar.delete(this); if (sessiz) { this.uc.resume(); setTimeout(() => this.uc.destroy(), sessiz).unref(); } else this.uc.destroy(); }
}

/** Ara katmanı açar. hedef: 'sunucu:kapı' ya da kapı numarası. Dönüş: { kapi, ayarla({…}), dondur(ms), kes(sessiz), erisim(açık mı, sessiz), kapat() } */
export async function agBoz({ hedef, kapi = 0, dinle = '127.0.0.1', tohum = 7, ag, ...ayar }) {
  const h = typeof hedef === 'number' ? { host: '127.0.0.1', port: hedef } : { host: String(hedef).replace(/:\d+$/, ''), port: +/:(\d+)$/.exec(hedef)[1] };
  const v = { a: { ...BOS, ...AGLAR[ag], ...ayar }, r: rasgele(tohum), hedef: h, hatlar: new Set(), donukSon: 0, bayt: 0, parca: 0, acik: true };
  const s = net.createServer(soket => { if (!v.acik) { soket.on('error', () => {}); soket.destroy(); return; } v.hatlar.add(new Hat(v, soket)); });
  await new Promise((tamam, red) => { s.once('error', red); s.listen(kapi, dinle, tamam); });
  const kes = sessiz => { for (const x of [...v.hatlar]) x.kes(sessiz); };
  return {
    kapi: s.address().port, hatlar: v.hatlar, get bayt() { return v.bayt; }, get parca() { return v.parca; },
    /** Açık bağlantılarda da hemen geçerli olur */
    ayarla(y) { v.a = { ...BOS, ...AGLAR[y.ag], ...(y.ag ? {} : v.a), ...y }; },
    /** Bütün hatları bu kadar ms tutar, sonra birikeni birden bırakır */
    dondur(ms) { v.donukSon = performance.now() + ms; },
    kes, erisim(acik, sessiz) { v.acik = acik; if (!acik) kes(sessiz); },
    kapat() { v.acik = false; kes(); return new Promise(r => s.close(r)); }
  };
}

if (process.argv[1] && import.meta.url.toLowerCase() === pathToFileURL(process.argv[1]).href.toLowerCase()) {
  const { hedef = 'localhost:5190', kapi = 5191, dinle, ag, kopma, ...sayi } = Object.fromEntries(process.argv.slice(2).map(s => { const i = s.indexOf('='); return [s.slice(0, i), s.slice(i + 1)]; }));
  const bilinmeyen = Object.keys(sayi).filter(k => !(k in BOS)); if (bilinmeyen.length || ag && !AGLAR[ag]) { console.error(`Bilinmeyen: ${bilinmeyen.join(', ') || 'ag=' + ag}. Kullanım dosyanın başında.`); process.exit(1); }
  const b = await agBoz({ hedef, kapi: +kapi, ...(dinle && { dinle }), ag: ag || (Object.keys(sayi).length ? undefined : 'ev'), tohum: Date.now(), ...Object.fromEntries(Object.entries(sayi).map(([k, d]) => [k, +d])) });
  console.log(`http://localhost:${b.kapi} → ${hedef}`); if (kopma) setInterval(() => { console.log(`kesildi (${b.hatlar.size} bağlantı)`); b.kes(); }, kopma * 1000);
  process.on('SIGINT', () => b.kapat().then(() => process.exit()));
}
