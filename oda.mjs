// Oda sunucusu: bağımlılıksız WebSocket (RFC 6455) ve bellekteki odalar. Kullanım: odaKur(httpSunucu)
import { createHash, randomBytes, randomInt } from 'node:crypto';
import { STATUS_CODES } from 'node:http';
import { SURUM, KISI, RENKLER, DURUM_BOY, durumBoyu, durumOku, paketYaz } from './public/js/oda-paket.js';
import { GUN_MS, gunSaat } from './public/js/gun-akis.js'; import { kotuAd } from './public/js/ad-suz.js';

const HARF = 'ABCDEFGHJKLMNPRSTUVYZ';               // I, O, Q, W, X yok: karışmasın, söylemesi kolay olsun
const YAVAS = 256 * 1024, TIKALI = 1024 * 1024;     // bu kadar bayt birikince durum atlanır / bağlantı kesilir
const OLC = 200, KUYRUK = 300;                      // yol yoklaması aralığı; en iyi gidiş dönüşü bu kadar aşan yolda (ms) kuyruk birikmiştir, durum atlanır
const CERCEVE_SN = 400, YANLIS = 20;                // saniyedeki çerçeve ve bağlantı başına yanlış kod sınırı
const ISARET = 3584;                                // doğrudan bağlantı kurulurken iletilen SDP ve adayların en çok baytı
const METIN = { yok: 'Bu kodla oda bulunamadı.', dolu: 'Oda dolu.', surum: 'Oyun yenilendi. Sayfayı yenile.', istek: 'İstek anlaşılamadı.' };
const coz = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });

export const kodDuzelt = k => String(k ?? '').slice(0, 32).toUpperCase().normalize('NFD').replace(/[I1]/g, 'L').replace(/[^A-Z]/g, '');
export const adDuzelt = a => [...(typeof a === 'string' ? a : '').normalize('NFC').replace(/[\p{Cc}\p{Cf}\p{Cs}\p{Co}\p{Zl}\p{Zp}<>]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, 16).join('').trim() || 'Pilot';
const renkDuzelt = r => Number.isInteger(r) && r >= 0 && r < RENKLER.length ? r : 0;
const dunyaDuzelt = (d, eski = { saat: 10, hava: 'acik' }) => ({ saat: Number.isFinite(d?.saat) ? Math.min(24, Math.max(0, d.saat)) : eski.saat, hava: typeof d?.hava === 'string' && /^[a-z0-9-]{1,16}$/i.test(d.hava) ? d.hava : eski.hava });

function cerceve(tur, govde) {
  const n = govde.length, bas = n < 126 ? 2 : n < 65536 ? 4 : 10, c = Buffer.allocUnsafe(bas + n);
  c[0] = 128 | tur;
  if (bas === 2) c[1] = n; else if (bas === 4) { c[1] = 126; c.writeUInt16BE(n, 2); } else { c[1] = 127; c.writeUInt32BE(Math.floor(n / 4294967296), 2); c.writeUInt32BE(n >>> 0, 6); }
  c.set(govde, bas); return c;
}
const jsonCerceve = o => cerceve(1, Buffer.from(JSON.stringify(o)));

class Baglanti {
  constructor(soket, { enCokIleti, ileti, koptu, kapandi }) {
    Object.assign(this, { soket, enCokIleti, ileti, koptu });
    this.kalan = Buffer.alloc(0); this.parca = null; this.parcaBoy = 0; this.parcaTur = 0; this.bitti = false;
    this.son = performance.now(); this.pingAn = 0; this.oda = this.oyuncu = null; this.yanlis = 0; this.yolda = []; this.olcNo = this.olcSon = 0; this.enAz = Infinity; this.tikAn = this.gecti = 0; this.acilis = this.son;
    this.pencere = 0; this.nCerceve = this.nDenetim = this.nIsaret = 0; this.hak = Infinity; this.hakAn = this.son;
    soket.setTimeout(0); soket.setNoDelay(true);
    soket.on('data', p => this._al(p)); soket.on('end', () => { this._bit(); soket.end(); }); soket.on('close', () => { this._bit(); kapandi(this); });
  }
  _bit(bekle = 2000) { if (this.bitti) return; this.bitti = true; this.kalan = this.parca = null; setTimeout(() => this.soket.destroy(), bekle).unref(); this.koptu(this); }
  yaz(c) {
    if (this.bitti || !this.soket.writable) return;
    if (this.soket.writableLength > TIKALI) { this.kes(); return; }
    this.soket.write(c);
  }
  /** Yavaş hatta biriken, soketten görünmez (işletim sistemi tutar): numaralı yoklamaların dönüşünden anlaşılır. Yanıtı hiç gelmemiş istemci ölçülmez */
  tikandi(t) {
    if (this.soket.writableLength > YAVAS) return true; if (t - this.olcSon >= OLC && this.yolda.length < 50) { const g = Buffer.alloc(4); g.writeUInt32BE(this.olcNo = this.olcNo + 1 >>> 0); this.olcSon = t; this.yolda.push([this.olcNo, t]); this.yaz(cerceve(9, g)); }
    if (!(this.enAz < Infinity && this.yolda.length > 0 && t - this.yolda[0][1] > this.enAz + KUYRUK)) { this.tikAn = 0; return false; }
    this.tikAn ||= t; if (t - this.gecti < 400) return true; this.gecti = t; return false;   // sıkışıkken de seyrek durum gider: kimse büsbütün kör kalmaz
  }
  _yanit(v) { if (v.length !== 4) return; const n = v.readUInt32BE(), i = this.yolda.findIndex(y => y[0] === n); if (i < 0) return;
    // 2 sn'dir susuyoruz ama gecikme düşmediyse kuyruk bizim değildir (hat yavaşlamış, başkası indiriyor): yeni taban budur
    const an = performance.now(), s = an - this.yolda[i][1]; this.enAz = this.tikAn && an - this.tikAn > 2000 ? s : Math.min(s, this.enAz + 1); this.yolda.splice(0, i + 1);
  }
  kes() { this._bit(); this.soket.destroy(); }
  kapat(kod, bekle) {
    if (this.bitti) return;
    const g = Buffer.alloc(kod ? 2 : 0); if (kod) g.writeUInt16BE(kod);
    this._bit(bekle); if (this.soket.writable) this.soket.end(cerceve(8, g));
  }
  _al(p) {
    if (this.bitti) return;
    this.son = performance.now(); this.pingAn = 0;
    if (this.son - this.pencere >= 1000) { this.pencere = this.son; this.nCerceve = this.nDenetim = this.nIsaret = 0; }
    this.kalan = this.kalan.length ? Buffer.concat([this.kalan, p]) : p;
    try { while (!this.bitti && this._cerceve()); } catch (h) { console.error('Oda:', h); this.kapat(1011); }
  }
  // Baştaki çerçeveyi işler; tamamı gelmediyse ya da bağlantı kapandıysa false
  _cerceve() {
    const b = this.kalan; if (b.length < 2) return false;
    const tur = b[0] & 15, son = b[0] & 128, denet = tur > 7; let boy = b[1] & 127, k = 2;
    if (b[0] & 112 || !(b[1] & 128) || tur > 10 || tur > 2 && !denet || denet && (!son || boy > 125) || !denet && (tur === 0) !== (this.parca !== null)) return this.kapat(1002);
    if (boy === 126) { if (b.length < 4) return false; boy = b.readUInt16BE(2); k = 4; if (boy < 126) return this.kapat(1002); }
    else if (boy === 127) { if (b.length < 10) return false; boy = b.readUInt32BE(2) * 4294967296 + b.readUInt32BE(6); k = 10; if (boy < 65536 || b[2] & 128) return this.kapat(1002); }
    if (!denet && this.parcaBoy + boy > this.enCokIleti) return this.kapat(1009);
    if (b.length < k + 4 + boy) return false;
    if (++this.nCerceve > CERCEVE_SN) return this.kapat(1008);
    const v = b.subarray(k + 4, k + 4 + boy); for (let i = 0; i < boy; i++) v[i] ^= b[k + (i & 3)];
    this.kalan = b.subarray(k + 4 + boy);
    if (denet) return this._denet(tur, v);
    if (tur) { this.parcaTur = tur; if (!son) this.parca = []; }
    if (this.parca) {
      if (boy) { this.parca.push(v); this.parcaBoy += boy; }
      if (!son) return true;
      const tam = Buffer.concat(this.parca); this.parca = null; this.parcaBoy = 0; return this._ileti(tam);
    }
    return this._ileti(v);
  }
  _denet(tur, v) {
    if (tur === 9) this.yaz(cerceve(10, v)); else if (tur === 10) this._yanit(v);
    if (tur !== 8) return true;
    const kod = v.length > 1 ? v.readUInt16BE() : 0;
    if (v.length === 1 || kod && !(kod >= 1000 && kod <= 1003 || kod >= 1007 && kod <= 1014 || kod >= 3000 && kod <= 4999)) return this.kapat(1002);
    return this.kapat(kod);
  }
  _ileti(v) {
    if (this.parcaTur === 2) { this.ileti(this, v, null); return true; }
    let s; try { s = coz.decode(v); } catch { return this.kapat(1007); }
    this.ileti(this, null, s); return true;
  }
}

export function odaKur(sunucu, { yol = '/oda', yayin = 25, sessiz = 15000, sakla = 90000, dalgin = 900000, bosSakla = 300000, enCokBag = 200, enCokOda = 200, enCokIleti = 4096, durumSn = 60, denetimSn = 30, isaretSn = 60, kariyer = null } = {}) {
  const odalar = new Map(), baglar = new Set(), simdi = () => Math.round(performance.now());   // sunucu saati: açılıştan beri ms
  const yolla = (b, o) => b.yaz(jsonCerceve(o)), hata = (b, kod, metin = METIN[kod]) => yolla(b, { t: 'hata', kod, metin });
  const herkese = (oda, o, haric) => { const c = jsonCerceve(o); for (const x of oda.oyuncular.values()) if (x !== haric) x.bag?.yaz(c); };
  const kimlik = ({ no, ad, renk }) => ({ no, ad, renk }), odaSil = oda => { clearTimeout(oda.silme); odalar.delete(oda.kod); };

  const yeniKod = () => { let k; do { k = ''; for (let i = 0; i < 4; i++) k += HARF[randomInt(HARF.length)]; } while (odalar.has(k)); return k; };
  /** Yeni oda; yer yoksa önce boş oda, o da yoksa herkesi kopmuş oda gider. O da yoksa null */
  const odaYeni = (dunya, ortak = false) => {
    if (odalar.size >= enCokOda) {
      let e = null; const sira = x => x.oyuncular.size ? 1e15 + x.son : x.bosAn; for (const x of odalar.values()) if (![...x.oyuncular.values()].some(q => q.bag) && (!e || sira(x) < sira(e))) e = x;
      if (!e) return null; for (const q of e.oyuncular.values()) clearTimeout(q.sure); e.oyuncular.clear(); odaSil(e);
    }
    const y = { kod: yeniKod(), ortak, oyuncular: new Map(), kurucu: ortak ? 0 : 1, dunya, dunyaAn: simdi(), son: 0, sirada: false, bosAn: 0, silme: null }; odalar.set(y.kod, y); return y;
  };
  const yeniOyuncu = (oda, m) => {
    let no = 1; while (oda.oyuncular.has(no)) no++;
    const u = new Uint8Array(DURUM_BOY), o = { no, ad: kotuAd(adDuzelt(m.ad)) ? 'Pilot' : adDuzelt(m.ad), renk: renkDuzelt(m.renk), anahtar: '', onceki: '', bag: null, sure: null, yer: u, tampon: null, yeni: false, tumu: true, yurAn: performance.now(), bakAn: 0, x: 0, z: 0 };
    oda.oyuncular.set(no, o); return o;
  };
  // Her girişte yeni anahtar verilir; öncekisi ancak oyuncu yenisini aldıktan (ilk iletisinden) sonra geçersiz olur.
  const bagla = (b, oda, o, sunulan) => {   // sunulan: oyuncunun elindeki anahtar; yanıt yolda kaybolursa onunla bir daha dönebilir
    const eski = o.bag; clearTimeout(o.sure); o.bag = b; b.oda = oda; b.oyuncu = o; o.tumu = true; o.onceki = sunulan || o.anahtar; o.anahtar = randomBytes(16).toString('base64url');
    if (eski) { eski.oda = eski.oyuncu = null; eski.kapat(4000); }
    yolla(b, { t: 'oda', kod: oda.kod, no: o.no, anahtar: o.anahtar, kurucu: oda.kurucu, ortak: !!oda.ortak, dunya: dunyaSimdi(oda), zaman: simdi(), stun: kendi.stun, oyuncular: [...oda.oyuncular.values()].map(kimlik) }); for (const x of oda.oyuncular.values()) if (!x.bag) yolla(b, { t: 'bekle', no: x.no }); planla(oda);
  };
  const ayril = (oda, o) => {
    clearTimeout(o.sure); oda.oyuncular.delete(o.no); if (o.kariyer) kariyer.odaCik(o.kariyer, o.kBag); if (o.bag) { o.bag.oda = o.bag.oyuncu = null; o.bag = null; }
    if (!oda.oyuncular.size) { oda.bosAn = performance.now(); oda.silme = setTimeout(odaSil, bosSakla, oda); oda.silme.unref(); return; }   // boş oda bir süre durur: sayfasını yenileyen aynı kodla döner
    herkese(oda, { t: 'gitti', no: o.no });
    if (!oda.ortak && oda.kurucu === o.no) { const s = [...oda.oyuncular.values()]; oda.kurucu = (s.find(x => x.bag) || s[0]).no; herkese(oda, { t: 'kurucu', no: oda.kurucu }); }
  };
  const koptu = b => {
    const { oda, oyuncu: o } = b; b.oda = b.oyuncu = null; if (!o) return;
    if (o.kariyer) kariyer.yerYaz(o.kariyer, o.kBag); o.bag = null; o.yeni = false; o.tampon = null; o.sure = setTimeout(ayril, sakla, oda, o); o.sure.unref(); herkese(oda, { t: 'bekle', no: o.no });
  };

  /** Odanın saati akar (gun-akis.js); girene şu anki hâli gider. Beş saniyelik adımlarla: kurucunun az önce seçtiği saat olduğu gibi kalır */
  const dunyaSimdi = oda => ({ saat: gunSaat(oda.dunya.saat, Math.floor((simdi() - oda.dunyaAn) / 5000) * 5000), hava: oda.dunya.hava });
  // ---- kariyer (kariyer.mjs) ---- Oyuncu jetonunu söyler; oda onun yerini ve odadakileri kariyere gösterir. Jeton ötekilere hiç gitmez
  const kartYolla = (b, x) => { const k = x.kariyer && kariyer.kartOku(x.kariyer); if (k) yolla(b, { t: 'kariyer', ne: 'kart', no: x.no, kart: k }); };
  const kariyerBag = (oda, o) => ({
    yer: () => { const v = o.bag && o.tampon, d = v && durumOku(new DataView(v.buffer, v.byteOffset, v.length)).d, y = d?.yaya; return y ? { x: y.x, z: y.z, araba: y.binek?.tur === 'araba', b: y.binek?.b || 0, tur: y.binek?.tur || '', hiz: Math.abs(y.surat || 0) } : null; },
    kisiler: () => [...oda.oyuncular.values()].filter(x => x.kariyer).map(x => [x.kariyer, x.no]), yolla: (no, m) => { const x = oda.oyuncular.get(no); if (!x?.bag) return false; yolla(x.bag, { ...m, kim: o.no }); return true; },
    son: () => { const v = oda.ortak && o.tampon, y = v && durumOku(new DataView(v.buffer, v.byteOffset, v.length)).d?.yaya; return y && y.binek?.tur !== 'yolcu' ? { x: y.x, z: y.z, b: y.bas } : null; },   // şehirden ayrılırken durduğu yer: bir dahaki girişte orada başlar
    kart: k => { if (!k) o.kariyer = 0; herkese(oda, { t: 'kariyer', ne: 'kart', no: o.no, kart: k }); }
  });

  // Ağ takılıp açılınca birikenler birden gelir: 3 saniyelik pay vardır, yoksa en yeni durum atılırdı
  const durum = (b, v) => {
    b.hak = Math.min(3 * durumSn, b.hak + (b.son - b.hakAn) * durumSn / 1000); b.hakAn = b.son; if (b.hak < 1) return; b.hak--;
    const o = b.oyuncu; if (!o || !v.length || durumBoyu(new DataView(v.buffer, v.byteOffset, v.length)) !== v.length) return;
    if (o.tampon?.length !== v.length) o.tampon = o.yer.subarray(0, v.length); o.tampon.set(v); o.yeni = true; planla(b.oda);
    if (b.son - o.bakAn > Math.min(1000, dalgin / 4)) { o.bakAn = b.son; const q = durumOku(new DataView(v.buffer, v.byteOffset, v.length)).d, k = q.yaya || q.jet; if (k && Math.hypot(k.x - o.x, k.z - o.z) > 1) { o.x = k.x; o.z = k.z; o.yurAn = b.son; } }
  };
  const denetim = (b, s) => {
    const isaret = s.startsWith('{"t":"isaret"'); if (isaret ? ++b.nIsaret > isaretSn : ++b.nDenetim > denetimSn) return;   // sayacı ayrı
    let m = null; try { m = JSON.parse(s); } catch { /* aşağıda */ } if (isaret && m?.t !== 'isaret') m = null;
    const { oda, oyuncu: o } = b;
    switch (m?.t) {
      case 'ping': yolla(b, { t: 'pong', a: Number.isFinite(m.a) ? m.a : null, z: simdi() }); return;
      case 'kur': {
        if (o) break; if (m.surum !== SURUM) return hata(b, 'surum'); const y = odaYeni(dunyaDuzelt(m.dunya)); if (!y) return hata(b, 'dolu', 'Sunucu dolu. Biraz sonra dene.'); bagla(b, y, yeniOyuncu(y, m)); return;
      }
      case 'sehir': {   // ortak şehir: yeri olan en kalabalık şehre girilir, yoksa yenisi açılır. Kurucusu yoktur, saati herkes için aynı akar
        if (o) break; if (m.surum !== SURUM) return hata(b, 'surum'); let y = null; for (const x of odalar.values()) if (x.ortak && x.oyuncular.size < KISI && (!y || x.oyuncular.size > y.oyuncular.size)) y = x;
        y ||= odaYeni(dunyaDuzelt({ saat: gunSaat(8, Date.now() % GUN_MS), hava: 'acik' }), true); if (!y) return hata(b, 'dolu', 'Sunucu dolu. Biraz sonra dene.'); clearTimeout(y.silme); const n = yeniOyuncu(y, m); bagla(b, y, n); herkese(y, { t: 'geldi', oyuncu: kimlik(n) }, n); return;
      }
      case 'gir': {
        if (o) break; if (m.surum !== SURUM) return hata(b, 'surum');
        const y = odalar.get(kodDuzelt(m.kod)); if (!y) { hata(b, 'yok'); if (++b.yanlis >= YANLIS) b.kapat(1008); return; }
        const a = typeof m.anahtar === 'string' && m.anahtar, eski = a && [...y.oyuncular.values()].find(x => x.anahtar === a || x.onceki === a); if (eski) { bagla(b, y, eski, a); herkese(y, { t: 'geldi', oyuncu: kimlik(eski), dondu: true }, eski); return; }
        if (y.oyuncular.size >= KISI) return hata(b, 'dolu');
        const n = yeniOyuncu(y, m); if (y.oyuncular.size === 1) { clearTimeout(y.silme); if (!y.ortak) y.kurucu = n.no; } bagla(b, y, n); herkese(y, { t: 'geldi', oyuncu: kimlik(n) }, n); return;
      }
      case 'cik': if (o) ayril(oda, o); return;
      case 'dunya': if (!o) break; if (oda.kurucu !== o.no) return; oda.dunya = dunyaDuzelt(m, dunyaSimdi(oda)); oda.dunyaAn = simdi(); herkese(oda, { t: 'dunya', ...oda.dunya }, o); return;
      case 'isaret': {
        if (!o || m.veri == null || typeof m.veri !== 'object' || Buffer.byteLength(JSON.stringify(m.veri)) > ISARET) break;
        const x = m.kime !== o.no && oda.oyuncular.get(m.kime); if (x?.bag) yolla(x.bag, { t: 'isaret', kim: o.no, veri: m.veri }); return;
      }
      case 'kariyer': {
        if (!o || !kariyer) break; if (!kariyer.hazir) { if (!o.kBek) kariyer.hazirOlunca(() => { const j = o.kBek; o.kBek = null; if (o.bag === b) denetim(b, JSON.stringify({ t: 'kariyer', jeton: j })); }); o.kBek = String(m.jeton || '-'); return; } const p = kariyer.kim(m.jeton); if (p && o.kariyer !== p.id) { if (o.kariyer) kariyer.odaCik(o.kariyer, o.kBag); o.kariyer = p.id; o.kBag = kariyerBag(oda, o); kariyer.odaGir(p, o.kBag); }
        for (const x of oda.oyuncular.values()) kartYolla(b, x); if (p) herkese(oda, { t: 'kariyer', ne: 'kart', no: o.no, kart: kariyer.kart(p) }, o); return;
      }
      case 'olay': {
        const veri = m.veri ?? null; if (!o || m.ad !== 'carpma' && m.ad !== 'kaza' && m.ad !== 'oyun' && m.ad !== 'namaz' && m.ad !== 'poz' || Buffer.byteLength(JSON.stringify(veri)) > 512) break;
        const y = { t: 'olay', kim: o.no, ad: m.ad, veri }; if (m.kime == null) herkese(oda, y, o); else if (m.kime !== o.no) { const x = oda.oyuncular.get(m.kime); if (x?.bag) yolla(x.bag, y); } return;
      }
    }
    hata(b, 'istek');
  };
  const ileti = (b, ikili, metin) => { if (b.oyuncu) b.oyuncu.onceki = ''; if (ikili) durum(b, ikili); else denetim(b, metin); };

  // Dağıtım: öncekinin üstünden yayin ms geçtiyse gelen durum hemen gider (aynı anda gelenler tek pakette), geçmediyse o an beklenir. Sakin odada zamanlayıcı yoktur.
  const planla = oda => { if (oda.sirada) return; oda.sirada = true; const k = oda.son + yayin - performance.now(), f = () => { oda.sirada = false; dagit(oda); }; if (k <= 0) setImmediate(f); else setTimeout(f, k).unref(); };
  const dagit = oda => {
    oda.son = performance.now(); let tikali = false;
    const s = [...oda.oyuncular.values()], dolu = s.filter(o => o.tampon);
    for (const o of s) {
      if (!o.bag) continue; if (o.bag.tikandi(oda.son)) { o.tumu = tikali = true; continue; }   // tumu: açılınca herkesin son durumu gider
      const l = dolu.filter(x => x !== o && (x.yeni || o.tumu)); o.tumu = false; if (l.length) o.bag.yaz(cerceve(2, new Uint8Array(paketYaz(l))));
    }
    for (const o of dolu) o.yeni = false; if (tikali) planla(oda);
  };
  const yokla = setInterval(() => {
    const t = performance.now(), ping = cerceve(9, Buffer.alloc(0));
    for (const b of baglar) { if (b.bitti) continue; if (!b.oyuncu && t - b.acilis > 30000) { b.kapat(1008); continue; }   /* odaya girmeyen bağ yer tutmaz */ if (b.oyuncu && t - b.oyuncu.yurAn > dalgin) { ayril(b.oda, b.oyuncu); b.kapat(4000); continue; }   /* açık unutulan sekme odayı ve sunucuyu uyanık tutmaz */ if (b.pingAn) { if (t - b.pingAn >= sessiz / 2) b.kes(); } else if (t - b.son >= sessiz / 2) { b.pingAn = t; b.yaz(ping); } }
  }, sessiz / 6); yokla.unref();

  const yukselt = (istek, soket, bas) => {
    soket.on('error', () => soket.destroy());
    const red = (kod, ek = '') => { soket.end(`HTTP/1.1 ${kod} ${STATUS_CODES[kod]}\r\nConnection: close\r\nContent-Length: 0\r\n${ek}\r\n`, () => soket.destroy()); setTimeout(() => soket.destroy(), 2000).unref(); };
    const h = istek.headers, sade = s => String(s || '').toLowerCase().replace(/:(80|443)$/, ''); let u = '', koken = null;
    try { u = new URL(istek.url, 'http://x').pathname; } catch { /* 404 */ }
    if (u !== yol) return red(404);
    if (h.origin !== undefined) { try { koken = new URL(h.origin).host; } catch { /* "null" gibi */ } if (!koken || sade(koken) !== sade(h.host)) return red(403); }
    const a = h['sec-websocket-key'] || '';
    if (istek.method !== 'GET' || String(h.upgrade).toLowerCase() !== 'websocket' || !/^[A-Za-z0-9+/]{22}==$/.test(a)) return red(400);
    if (h['sec-websocket-version'] !== '13') return red(426, 'Sec-WebSocket-Version: 13\r\n');
    if (baglar.size >= enCokBag) return red(503);
    soket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${createHash('sha1').update(a + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')}\r\n\r\n`);
    if (bas.length) soket.unshift(bas);
    baglar.add(new Baglanti(soket, { enCokIleti, ileti, koptu, kapandi: b => baglar.delete(b) }));
  };
  sunucu.on('upgrade', yukselt);

  const kendi = {
    odalar, stun: null,                               // stun: STUN sunucusunun UDP kapısı, girene bildirilir
    kapat() {
      sunucu.off('upgrade', yukselt); clearInterval(yokla);
      for (const oda of odalar.values()) { clearTimeout(oda.silme); for (const o of oda.oyuncular.values()) { clearTimeout(o.sure); if (o.bag) o.bag.oda = o.bag.oyuncu = null; } oda.oyuncular.clear(); }
      odalar.clear(); for (const b of baglar) b.kapat(1001, 200);
    }
  };
  return kendi;
}
