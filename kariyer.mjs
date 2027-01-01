// Online kariyerin sunucusu: profil, para, seviye, meslek, görev ve mağaza. Kayıt Node'un kendi SQLite'ında durur; paket gerekmez.
// Para ve deneyimi yalnız burası yazar. Görevi sunucu seçer; adım bitince oyuncunun odadaki yerine, aradaki yolun en az süresine ve yaya mı arabada mı olduğuna bakar.
// Kişisel bilgi tutulmaz: takma ad ve oyundaki seçimler. Jeton ve kurtarma kodu yalnız özetiyle saklanır.
import { createHash, randomBytes, randomInt } from 'node:crypto'; import { readFileSync, mkdirSync } from 'node:fs'; import { dirname } from 'node:path'; import { DatabaseSync } from 'node:sqlite';
import { kotuAd } from './public/js/ad-suz.js'; import { MESLEK, BELGE, SEMT, SOZ, ILK, ILK_TAMAM, ILK_TL, HOS_TL, engel, gorunumDuzelt, seviye, ucret, urunFiyat, sahip } from './public/js/kariyer-kural.js';

import { CAMI, FIRIN, TOK_MS, YEMEK, BILET, DURAK_YER, HALAY, HALAY_ARA, HALAY_XP, MENU, YIYECEK } from './public/js/mekan-kural.js'; import { IS_YAKIN, isAdimlari } from './public/js/firin-kural.js'; import { ADIM, ARAC, PAY, SINAV, VARDIYA, adimAraci, enAzMs, peronUzak } from './public/js/is-kural.js'; import { vardiyaKur } from './is-gorev.mjs';
const KOSU = 8.6, ARABA = 45, IS_ARACI = 30, YAKIN = 14, YAKIN_ARABA = 32, OMUR = 25 * 60000, BIRLIKTE = 10 * 60000, BILET_OMUR = 75 * 60000;   // m/sn: en hızlı yaya, araba ve iş aracı (paylı); m: hedefe yakınlık; görevin ömrü; arkadaşın son işi bu kadar yeniyse birlikte sayılır; tramvay biletinin süresi (aktarmalı en uzun yol buna sığar)
const ISTEK_SN = 8, YENI_SAAT = 400, KURTAR_SAAT = 300, GOVDE = 2048, KOD = 'ABCDEFGHJKLMNPRSTUVYZ23456789';
const ozet = s => createHash('sha256').update(s).digest('hex'), u2 = (a, b, c, d) => Math.hypot(a - c, b - d);
export const adTemiz = a => [...(typeof a === 'string' ? a : '').normalize('NFC').replace(/[^\p{L}\p{M}\p{N} .'_-]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, 16).join('').trim();
export class Red extends Error { constructor(metin, kod = 'olmaz') { super(metin); this.kod = kod; } }
const adAl = a => { a = adTemiz(a); if (a.length < 2) throw new Red('Ad en az iki harf olmalı', 'ad'); if (kotuAd(a)) throw new Red('Bu takma ad kullanılamaz, başka bir ad seç', 'ad'); return a; };

/** Görev noktaları: Int16 [x, z] çiftleri, yarım metre birimiyle (araclar/kariyer-yer.mjs) */
export function yerOku(dosya = new URL('kariyer-yer.bin', import.meta.url)) { const b = readFileSync(dosya), d = new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), n = new Float32Array(d.length); for (let i = 0; i < d.length; i++) n[i] = d[i] / 2; return n; }

export class Kariyer {
  /** yol: veritabanı dosyası; null: kayıt sonra ac() ile gelir (kariyer-depo.mjs), o zamana dek istekler 'hazir' koduyla döner. yerler: Float32Array [x, z, …]. simdi: ms */
  constructor({ yol = ':memory:', yerler = null, simdi = Date.now, sec = n => randomInt(n) } = {}) {
    this.simdi = simdi; this.sec = sec; this.yerler = yerler || yerOku(); this.hak = new Map(); this.pencere = { an: simdi(), yeni: 0, kurtar: 0 }; this.odadaki = new Map(); this.taksi = new Map(); this.db = null; this.hazir = false; this._bekleyen = []; if (yol) this.ac(yol);
  }
  ac(yol) {
    if (yol !== ':memory:') mkdirSync(dirname(yol), { recursive: true }); const d = this.db = new DatabaseSync(yol); d.exec(`PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA foreign_keys = ON;
      CREATE TABLE IF NOT EXISTS profil (id INTEGER PRIMARY KEY, jeton TEXT NOT NULL UNIQUE, kod TEXT UNIQUE, ad TEXT NOT NULL, semt TEXT NOT NULL, gorunum TEXT NOT NULL, para INTEGER NOT NULL DEFAULT 0 CHECK (para >= 0), xp INTEGER NOT NULL DEFAULT 0, meslek TEXT NOT NULL DEFAULT 'kurye', belgeler TEXT NOT NULL DEFAULT '[]', urunler TEXT NOT NULL DEFAULT '[]', sayi TEXT NOT NULL DEFAULT '{}', gorev TEXT, sonIs INTEGER NOT NULL DEFAULT 0, acilis INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS hareket (no INTEGER PRIMARY KEY, profil INTEGER NOT NULL REFERENCES profil(id) ON DELETE CASCADE, an INTEGER NOT NULL, tutar INTEGER NOT NULL, neden TEXT NOT NULL);
      CREATE INDEX IF NOT EXISTS hareketYeri ON hareket (profil, no);`);
    if (!d.prepare('PRAGMA table_info(profil)').all().some(s => s.name === 'tok')) d.exec('ALTER TABLE profil ADD COLUMN tok INTEGER NOT NULL DEFAULT 0');   // sonradan gelen alan: karnın tok olduğu son an (ms)
    if (!d.prepare('PRAGMA table_info(profil)').all().some(s => s.name === 'ilk')) d.exec(`ALTER TABLE profil ADD COLUMN ilk INTEGER NOT NULL DEFAULT 0; ALTER TABLE profil ADD COLUMN yer TEXT; UPDATE profil SET ilk = ${ILK_TAMAM * 2 - 1} WHERE xp > 0`);   // ilk gün görevleri (bit toplamı) ve şehirde son durduğu yer
    this.s = { bul: d.prepare('SELECT * FROM profil WHERE jeton = ?'), no: d.prepare('SELECT * FROM profil WHERE id = ?'), kod: d.prepare('SELECT * FROM profil WHERE kod = ?'), hareketEk: d.prepare('INSERT INTO hareket (profil, an, tutar, neden) VALUES (?, ?, ?, ?)'), hareketler: d.prepare('SELECT an, tutar, neden FROM hareket WHERE profil = ? ORDER BY no DESC LIMIT 30'), buda: d.prepare('DELETE FROM hareket WHERE profil = ? AND no <= (SELECT no FROM hareket WHERE profil = ? ORDER BY no DESC LIMIT 1 OFFSET 200)'), sil: d.prepare('DELETE FROM profil WHERE id = ?') };
    this.hazir = true; for (const f of this._bekleyen.splice(0)) f();
  }
  kapat() { this.hazir = false; this.db?.close(); this.db = null; }
  /** Kayıt açıksa hemen, değilse açılınca çağrılır */
  hazirOlunca(f) { if (this.hazir) f(); else this._bekleyen.push(f); }

  // ---------------------------------------------------------------- kayıt
  _ac(r) { return r && { ...r, gorunum: JSON.parse(r.gorunum), belgeler: JSON.parse(r.belgeler), urunler: JSON.parse(r.urunler), sayi: JSON.parse(r.sayi), gorev: r.gorev ? JSON.parse(r.gorev) : null }; }
  kim(jeton) { return this.hazir && typeof jeton === 'string' && jeton.length < 100 ? this._ac(this.s.bul.get(ozet(jeton))) : undefined; }
  _yaz(id, alan) { const k = Object.keys(alan); this.db.prepare(`UPDATE profil SET ${k.map(a => a + ' = ?').join(', ')} WHERE id = ?`).run(...k.map(a => alan[a] !== null && typeof alan[a] === 'object' ? JSON.stringify(alan[a]) : alan[a]), id); }
  /** Para ve hesap hareketi birlikte yazılır; biri yazılamazsa öteki de yazılmaz */
  _islem(f) { this.db.exec('BEGIN IMMEDIATE'); try { const y = f(); this.db.exec('COMMIT'); return y; } catch (h) { this.db.exec('ROLLBACK'); throw h; } }
  _para(p, tutar, neden, ek = {}) { if (p.para + tutar < 0) throw new Red('Paran yetmiyor', 'para'); this._islem(() => { this._yaz(p.id, { para: p.para + tutar, ...ek }); this.s.hareketEk.run(p.id, this.simdi(), tutar, neden); this.s.buda.run(p.id, p.id); }); }
  /** Oyuncunun kendisine giden */
  _bana(id) { const p = this._ac(this.s.no.get(id)); return { ad: p.ad, semt: p.semt, gorunum: p.gorunum, para: p.para, xp: p.xp, seviye: seviye(p.xp), meslek: p.meslek, belgeler: p.belgeler, urunler: p.urunler, sayi: p.sayi, acilis: p.acilis, ilk: p.ilk, yer: p.yer ? JSON.parse(p.yer) : null, kodVar: !!p.kod, tok: Math.max(0, p.tok - this.simdi()), gorev: this._gorevBana(p.gorev) }; }
  _gorevBana(g) { return g && { no: g.no, meslek: g.meslek, asama: g.asama, adim: g.adim.map(({ tur, x, z, masa, b, kx, kz, kb, t, n, i, ad, m }) => ({ tur, x, z, masa, b, kx, kz, kb, t, n, i, ad, m })), m: g.m, sure: g.sure, arac: g.arac, hat: g.hat, hatAd: g.hatAd, hatM: g.hatM, hastane: g.hastane, sinav: g.sinav, kalan: Math.max(0, g.bas + g.sure - this.simdi()) }; }
  /** Odadakilere giden kart */
  kart(p) { return { ad: kotuAd(p.ad) ? 'Oyuncu' : p.ad, meslek: p.meslek, seviye: seviye(p.xp), gorunum: p.gorunum }; }
  kartOku(id) { if (!this.hazir) return null; const p = this._ac(this.s.no.get(id)); return p ? this.kart(p) : null; }
  _yayinla(id) { const y = this.odadaki.get(id); if (y) y.kart(this.kart(this._ac(this.s.no.get(id)))); }

  // ---------------------------------------------------------------- oda (oda.mjs çağırır). yer(): { x, z, araba, hiz } | null
  odaGir(p, bag) { this.odadaki.set(p.id, bag); }
  /** Şehirde durduğu yer saklanır */
  yerYaz(id, bag) { const y = this.hazir && this.odadaki.get(id) === bag && bag.son?.(); if (y && [y.x, y.z, y.b].every(Number.isFinite)) this._yaz(id, { yer: { x: Math.round(y.x * 10) / 10, z: Math.round(y.z * 10) / 10, b: Math.round(y.b * 100) / 100 } }); }
  odaCik(id, bag) { this.yerYaz(id, bag); if (this.odadaki.get(id) === bag) { this.odadaki.delete(id); this.taksi.delete(id); } }
  _yer(p) { const y = this.odadaki.get(p.id)?.yer(); if (!y) throw new Red('Bunun için bir odada, şehirde olmalısın', 'oda'); return y; }
  _birlikte(p, meslek) { const b = this.odadaki.get(p.id), an = this.simdi(); if (!b) return false; for (const [id] of b.kisiler()) { if (id === p.id) continue; const q = this._ac(this.s.no.get(id)); if (q?.meslek === meslek && (q.gorev || this.taksi.has(id) || an - q.sonIs < BIRLIKTE)) return true; } return false; }

  // ---------------------------------------------------------------- istek
  /** Dönüş: yanıt nesnesi. Olmayacak istek Red fırlatır */
  istek(o) {
    if (!this.hazir) throw new Red('Kariyer kaydı hazırlanıyor, birazdan yeniden dene', 'hazir');
    if (!o || typeof o !== 'object') throw new Red('İstek anlaşılamadı', 'istek'); const an = this.simdi(), P = this.pencere; if (an - P.an > 3600000) Object.assign(P, { an, yeni: 0, kurtar: 0 });
    if (o.is === 'olustur') { if (++P.yeni > YENI_SAAT) throw new Red('Çok yoğunuz. Biraz sonra dene.', 'yogun'); return this._olustur(o); } if (o.is === 'kurtar') { if (++P.kurtar > KURTAR_SAAT) throw new Red('Çok deneme yapıldı. Biraz sonra dene.', 'yogun'); return this._kurtar(o); }
    const p = this.kim(o.jeton); if (!p) throw new Red('Profil bulunamadı', 'profil'); const h = this.hak.get(p.id) || { n: ISTEK_SN * 2, an }; h.n = Math.min(ISTEK_SN * 2, h.n + (an - h.an) * ISTEK_SN / 1000); h.an = an; if (this.hak.size > 5000) this.hak.clear(); this.hak.set(p.id, h); if (h.n < 1) throw new Red('Biraz yavaş', 'yogun'); h.n--;
    const f = Object.hasOwn(IS, o.is) && IS[o.is]; if (!f) throw new Red('İstek anlaşılamadı', 'istek'); const y = f.call(this, p, o) || {}; return y.silindi ? y : { ...y, profil: this._bana(p.id) };
  }
  _olustur({ ad, gorunum, semt }) {
    ad = adAl(ad); const g = gorunumDuzelt(gorunum); if (!g || !SEMT.some(s => s[0] === semt)) throw new Red('Seçimlerde bir eksik var', 'istek');
    const jeton = randomBytes(24).toString('base64url'), r = this.db.prepare('INSERT INTO profil (jeton, ad, semt, gorunum, acilis) VALUES (?, ?, ?, ?, ?)').run(ozet(jeton), ad, semt, JSON.stringify(g), this.simdi()); this._para(this._ac(this.s.no.get(Number(r.lastInsertRowid))), HOS_TL, 'Hoş geldin'); return { jeton, profil: this._bana(Number(r.lastInsertRowid)) };
  }
  /** Kod tek kullanımlıktır ve eski cihazın jetonunu geçersiz kılar */
  _kurtar({ kod }) { const k = String(kod ?? '').slice(0, 40).toLocaleUpperCase('en').replace(/[^A-Z0-9]/g, ''), p = k.length === 12 && this.s.kod.get(ozet(k)); if (!p) throw new Red('Bu kodla profil bulunamadı', 'kod'); const jeton = randomBytes(24).toString('base64url'); this._yaz(p.id, { jeton: ozet(jeton), kod: null }); return { jeton, profil: this._bana(p.id) }; }

  /** İlk günün bir görevi bitti; sonuncusuysa ödül verilir */
  _ilk(id, ad) { const p = this._ac(this.s.no.get(id)), y = p.ilk | 1 << ILK.findIndex(q => q[0] === ad); if (y === p.ilk) return; if (y === ILK_TAMAM - 1) this._para(p, ILK_TL, 'İlk gün tamam', { ilk: y | ILK_TAMAM }); else this._yaz(id, { ilk: y }); }

  // ---------------------------------------------------------------- görev
  /** Uzaklığı [enAz, enCok] arasındaki noktalardan biri; haric: bunlara ara m'den yakın olmasın */
  _nokta(x, z, enAz, enCok, haric = [], ara = 0) { const Y = this.yerler, l = []; for (let i = 0; i < Y.length; i += 2) { const d = u2(Y[i], Y[i + 1], x, z); if (d >= enAz && d <= enCok && !haric.some(h => u2(h.x, h.z, Y[i], Y[i + 1]) < ara)) l.push(i); } if (!l.length) return null; const i = l[this.sec(l.length)]; return { x: Y[i], z: Y[i + 1] }; }
  /** Fırında yemeğin karşılığı: depodan un, fırına odun, masalara tahta. Hepsi lokantanın içindedir (firin-kural.js) */
  _firinGorev(i, y) {
    const adim = isAdimlari(i, this.sec); let m = 0, q = y; for (const a of adim) { m += u2(q.x, q.z, a.x, a.z); q = a; } const an = this.simdi(); return { no: randomInt(1, 1e9), meslek: 'firin', asama: 0, adim, m: Math.round(m), bas: an, sure: Math.round((m * 1.4 / 3.2 + 90) * 1000), an, x: y.x, z: y.z };
  }
  _firin(p, i, L = FIRIN) { const f = Number.isInteger(i) && L[i], y = this._yer(p); if (!f) throw new Red('Böyle bir fırın yok', 'istek'); if (u2(y.x, y.z, f.x, f.z) > YAKIN) throw new Red(f.tur === 'firin' ? 'Kasaya yaklaş' : 'Tezgâha yaklaş', 'uzak'); return [f, y]; }
  _gorevKur(ad, y) {
    const yok = () => { throw new Red('Burada iş yok. Şehir merkezine gel.', 'uzak'); }; yok.Red = Red; let g;
    if (VARDIYA[ad]) g = vardiyaKur(ad, y, { sec: this.sec, nokta: (...a) => this._nokta(...a), yok });   // is-gorev.mjs
    else { const a = this._nokta(y.x, y.z, 60, 500), b = a && this._nokta(a.x, a.z, 900, 2600); if (!b) yok(); const m = u2(a.x, a.z, b.x, b.z); g = { adim: [{ tur: 'al', ...a }, { tur: 'birak', ...b }], m, sure: u2(y.x, y.z, a.x, a.z) / 3 + m * 1.45 / 9 + 50 }; }
    const an = this.simdi(); return { ...g, no: randomInt(1, 1e9), meslek: ad, asama: 0, m: Math.round(g.m), bas: an, sure: Math.round(g.sure * 1000), an, x: y.x, z: y.z };
  }
  /** Uygulamalı sınavla alınan belge: ücret sınava girerken bir kez alınır, kalan oyuncu yeniden parasız girer */
  _sinav(p, belge, b) { const k = 's:' + belge; if (p.gorev && !suresi(p.gorev, this.simdi())) throw new Red('Önce elindeki işi bitir ya da bırak', 'gorev'); if (this.taksi.has(p.id)) throw new Red('Önce yolcunu bırak', 'gorev'); if (!p.sayi[k] && p.para < b.fiyat) throw new Red('Paran yetmiyor', 'para'); const gorev = this._gorevKur(SINAV[belge].gorev, this._yer(p)); if (p.sayi[k]) this._yaz(p.id, { gorev }); else this._para(p, -b.fiyat, b.ad, { gorev, sayi: { ...p.sayi, [k]: 1 } }); return { sinav: belge }; }
  _odeme(p, ad, o) {
    if (ad === 'firin') { const xp = MESLEK.firin.xp, once = seviye(p.xp), sonra = seviye(p.xp + xp), an = this.simdi(); this._yaz(p.id, { xp: p.xp + xp, gorev: null, sonIs: an, tok: an + TOK_MS, sayi: { ...p.sayi, firin: (p.sayi.firin || 0) + 1 } }); this._ilk(p.id, 'is'); this._ilk(p.id, 'yemek'); if (sonra > once) this._yayinla(p.id); return { bitti: { tl: 0, xp, yemek: YEMEK.etli.ad, atladi: sonra > once ? sonra : 0 } }; }
    if (VARDIYA[ad]?.sinav) { const b = VARDIYA[ad].sinav, xp = 30, once = seviye(p.xp), sonra = seviye(p.xp + xp), sayi = { ...p.sayi }; delete sayi['s:' + b]; this._yaz(p.id, { belgeler: [...p.belgeler.filter(q => q !== b), b], xp: p.xp + xp, gorev: null, sayi }); if (sonra > once) this._yayinla(p.id); return { bitti: { tl: 0, xp, belge: BELGE[b].ad, atladi: sonra > once ? sonra : 0 } }; }
    const birlikte = this._birlikte(p, ad), tl = ucret(ad, { ...o, birlikte, tok: p.tok > this.simdi() }), xp = MESLEK[ad].xp, once = seviye(p.xp), sonra = seviye(p.xp + xp), sayi = { ...p.sayi, [ad]: (p.sayi[ad] || 0) + 1 };
    this._para(p, tl, MESLEK[ad].ad, { xp: p.xp + xp, sayi, gorev: null, sonIs: this.simdi() }); this._ilk(p.id, 'is'); if (sonra > once) this._yayinla(p.id); return { bitti: { tl, xp, birlikte, hizli: !!o.hizli, atladi: sonra > once ? sonra : 0 } };
  }
}

const suresi = (g, an) => an - g.bas > OMUR;
const IS = {
  al() {},
  hareketler(p) { return { hareketler: this.s.hareketler.all(p.id) }; },
  duzenle(p, o) {
    const y = {}; if (o.ad !== undefined) y.ad = adAl(o.ad); if (o.gorunum !== undefined) { y.gorunum = gorunumDuzelt(o.gorunum, p.urunler); if (!y.gorunum) throw new Red('Bu kıyafet ya da renk sende yok', 'urun'); } if (o.semt !== undefined) { if (!SEMT.some(s => s[0] === o.semt)) throw new Red('Böyle bir semt yok', 'istek'); y.semt = o.semt; }
    if (Object.keys(y).length) { this._yaz(p.id, y); this._yayinla(p.id); }
  },
  meslek(p, { meslek }) { const n = engel(meslek, p); if (n) throw new Red(n, 'kilitli'); if (p.gorev) throw new Red('Önce elindeki işi bitir ya da bırak', 'gorev'); if (this.taksi.has(p.id)) throw new Red('Önce yolcunu bırak', 'gorev'); this._yaz(p.id, { meslek }); this._yayinla(p.id); },
  belge(p, { belge }) { const b = Object.hasOwn(BELGE, belge) && BELGE[belge]; if (!b || !b.hazir) throw new Red('Bu belge henüz verilmiyor', 'kilitli'); if (p.belgeler.includes(belge)) return; if (seviye(p.xp) < b.sev) throw new Red(`${b.sev}. seviyede alınır`, 'kilitli'); if (SINAV[belge]) return this._sinav(p, belge, b); this._para(p, -b.fiyat, b.ad, { belgeler: [...p.belgeler, belge] }); },
  satinal(p, { urun }) { const f = urunFiyat(urun); if (f === null) throw new Red('Böyle bir ürün yok', 'istek'); if (sahip(urun, p.urunler)) return; this._para(p, -f, urun.startsWith('k:') ? 'Kıyafet' : 'Kıyafet rengi', { urunler: [...p.urunler, urun] }); },
  isAl(p) { const an = this.simdi(); if (p.gorev && !suresi(p.gorev, an)) return; if (p.meslek === 'taksi') throw new Red('Arabaya bin, el eden yolcunun yanında dur', 'taksi'); const n = engel(p.meslek, p); if (n) throw new Red(n, 'kilitli'); this._yaz(p.id, { gorev: this._gorevKur(p.meslek, this._yer(p)) }); },
  /** Bosna meydanında halay: yeterince oynayana saatte bir deneyim */
  halay(p) { const y = this._yer(p), an = this.simdi(), H = this.halayAn ||= new Map(); if (u2(y.x, y.z, HALAY.x, HALAY.z) > HALAY.r + 8) throw new Red('Halaya yaklaş', 'uzak'); if (an - (H.get(p.id) ?? -Infinity) < HALAY_ARA) return { halay: 0 }; if (H.size > 5000) H.clear(); H.set(p.id, an); const once = seviye(p.xp); this._yaz(p.id, { xp: p.xp + HALAY_XP }); if (seviye(p.xp + HALAY_XP) > once) this._yayinla(p.id); return { halay: HALAY_XP }; },
  /** Tramvayla uzak durağa: bilet alınır; oyuncu peronda bekleyip biner, isterse hızlı gider (is-tram.js). İş ya da yolcu varken alınmaz, yoksa iş yolda biterdi */
  tramvay(p, { durak, hedef }) { const D = DURAK_YER, h = Number.isInteger(hedef) && D[hedef]; if (!h || hedef === durak || !Number.isInteger(durak) || !D[durak]) throw new Red('Böyle bir durak yok', 'istek'); if (p.gorev && !suresi(p.gorev, this.simdi()) || this.taksi.has(p.id)) throw new Red('Önce elindeki işi bitir ya da bırak', 'gorev'); const y = this._yer(p); if (Math.min(u2(y.x, y.z, D[durak].x, D[durak].z), peronUzak(durak, y.x, y.z)) > YAKIN + 8) throw new Red('Durağa yaklaş', 'uzak'); this._para(p, -BILET, 'Tramvay bileti'); (this.biletAn ||= new Map()).set(p.id, this.simdi()); return { vardi: hedef }; },
  /** Bileti olmadan binen yolcu kartını kapıda okutur; kartında para yoksa bu seferlik parasız gider */
  kartOkut(p) { const y = this._yer(p), an = this.simdi(), B = this.biletAn ||= new Map(); if (y.tur !== 'tram' && y.tur !== 'otobus') throw new Red('Tramvayda değilsin', 'uzak'); if (an - (B.get(p.id) ?? -Infinity) < BILET_OMUR) return { okundu: 0 }; if (p.para < BILET) return { okundu: 0, bos: true }; if (B.size > 5000) B.clear(); B.set(p.id, an); this._para(p, -BILET, y.tur === 'tram' ? 'Tramvay bileti' : 'Otobüs bileti'); return { okundu: BILET }; },
  /** Etliekmek fırını ve büfeler: parayla ye ya da fırında karşılığını çalışarak ye */
  yemek(p, { firin, yemek }) { const M = Number.isInteger(firin) && YIYECEK[firin], menu = MENU[M && M.menu || 'etli'], q = typeof yemek === 'string' && Object.hasOwn(menu, yemek) && menu[yemek]; if (!q) throw new Red('Böyle bir yemek yok', 'istek'); this._firin(p, firin, YIYECEK); this._para(p, -q.fiyat, q.ad, { tok: Math.max(p.tok, this.simdi() + (q.tok ? q.tok * 60000 : TOK_MS)) }); if (M.tur === 'firin') this._ilk(p.id, 'yemek'); return { yendi: q.ad, tok: q.tok || TOK_MS / 60000 }; },
  /** İlk günün oyuncunun bildirdiği görevleri. Keşifte sunucunun gördüğü yere bakılır */
  ilk(p, { ne }) {
    if (ne === 'telefon') return this._ilk(p.id, ne); if (ne !== 'kesif') throw new Red('İstek anlaşılamadı', 'istek'); if (p.ilk >> 3 & 1) return;
    const y = this._yer(p), b = this.odadaki.get(p.id), yakin = CAMI.some(c => u2(c.x, c.z, y.x, y.z) < 45) || b.kisiler().some(([id]) => { const q = id !== p.id && this.odadaki.get(id)?.yer(); return q && u2(q.x, q.z, y.x, y.z) < 20; }); if (!yakin) throw new Red('Biraz daha yaklaş', 'uzak'); this._ilk(p.id, ne);
  },
  firinIs(p, { firin }) { const an = this.simdi(); if (p.gorev && !suresi(p.gorev, an)) throw new Red('Önce elindeki işi bitir ya da bırak', 'gorev'); if (this.taksi.has(p.id)) throw new Red('Önce yolcunu bırak', 'gorev'); const [, y] = this._firin(p, firin); this._yaz(p.id, { gorev: this._firinGorev(firin, y) }); },
  birak(p) { if (p.gorev) this._yaz(p.id, { gorev: null }); this.taksi.delete(p.id); },
  /** no: görevin numarası, asama: bitirilen adım. Aynı adım iki kez bildirilirse ikincisi sessizce geçer (yanıt yolda kaybolmuş olabilir) */
  adim(p, { no, asama, puan }) {
    const g = p.gorev, an = this.simdi(); if (!g || g.no !== no || !Number.isInteger(asama) || asama < g.asama) return; if (asama > g.asama) throw new Red('Önce sıradaki adımı bitir', 'sira'); if (suresi(g, an)) { this._yaz(p.id, { gorev: null }); throw new Red('Bu işin zamanı geçti', 'gec'); }
    const A = !!MESLEK[g.meslek].araba, a = g.adim[asama], y = this._yer(p), T = VARDIYA[g.meslek] && ADIM[a.tur], arac = T ? adimAraci(g.meslek, a.tur) : '';   // arac: bu adımın yapıldığı iş aracı
    if (arac ? !y.araba || y.b !== ARAC[arac].b : !A && y.araba) throw arac ? new Red(`Bu iş için ${ARAC[arac].ad} gerekir`, 'arac') : new Red('Bu iş yürüyerek yapılır', 'yaya');
    if (u2(y.x, y.z, a.x, a.z) > (T ? T.pay || PAY : A ? YAKIN_ARABA : g.meslek === 'firin' ? IS_YAKIN : YAKIN)) throw new Red('Biraz daha yaklaş', 'uzak'); if (y.hiz > (T?.hiz || 9)) throw new Red('Önce dur', 'hiz');
    const yol = Math.max(0, u2(g.x, g.z, a.x, a.z) - (T?.pay || YAKIN)) / (arac ? IS_ARACI : A ? ARABA : KOSU) * 1000; if (an - g.an < yol + (T ? enAzMs(a.tur) : 0)) throw new Red(an - g.an < yol ? 'Haritadan atlayarak iş bitmez, yürü' : 'İş daha bitmedi', 'hizli');
    if (asama + 1 < g.adim.length) { Object.assign(g, { asama: asama + 1, an, x: a.x, z: a.z }); this._yaz(p.id, { gorev: g }); return; } return this._odeme(p, g.meslek, { m: g.m, hizli: an <= g.bas + g.sure, puan: Number.isInteger(puan) ? Math.min(5, Math.max(1, puan)) : 5 });
  },
  /** Taksi: yolcuyu oyuncunun kendi oyunu seçer; ücreti sunucunun gördüğü yol belirler */
  taksiBin(p, { x, z, acele }) { if (p.meslek !== 'taksi') throw new Red('Yolcu almak için mesleğin taksici olmalı', 'kilitli'); const n = engel('taksi', p); if (n) throw new Red(n, 'kilitli'); const y = this._yer(p); if (!y.araba) throw new Red('Arabada değilsin', 'araba'); if (!Number.isFinite(x) || !Number.isFinite(z) || u2(x, z, y.x, y.z) < 300 || u2(x, z, y.x, y.z) > 6000) throw new Red('Bu yolculuk olmaz', 'istek'); this.taksi.set(p.id, { x0: y.x, z0: y.z, x, z, acele: !!acele, an: this.simdi() }); },
  taksiVar(p, { puan, gec }) { const t = this.taksi.get(p.id), an = this.simdi(); if (!t) throw new Red('Yolcun yok', 'gorev'); const y = this._yer(p), m = u2(t.x0, t.z0, t.x, t.z); if (!y.araba || u2(y.x, y.z, t.x, t.z) > 45) throw new Red('Biraz daha yaklaş', 'uzak'); this.taksi.delete(p.id); if (an - t.an < m / ARABA * 1000) throw new Red('Bu yol bu kadar kısa sürmez', 'hizli'); return this._odeme(p, 'taksi', { m, puan: Number.isInteger(puan) ? Math.min(5, Math.max(1, puan)) : 3, acele: t.acele, gec: !!gec, hizli: t.acele && !gec }); },
  mesaj(p, { kime, soz }) { const b = this.odadaki.get(p.id); if (!b) throw new Red('Mesaj için bir odada olmalısın', 'oda'); if (!Number.isInteger(soz) || !SOZ[soz] || !Number.isInteger(kime)) throw new Red('İstek anlaşılamadı', 'istek'); if (!b.yolla(kime, { t: 'kariyer', ne: 'mesaj', soz })) throw new Red('Arkadaşın odadan çıkmış', 'yok'); },
  /** Odadaki taksicilere çağrı */
  cagri(p) { const b = this.odadaki.get(p.id), y = this._yer(p), an = this.simdi(); if (an - (b.cagriAn || -1e9) < 15000) throw new Red('Az önce çağırdın, biraz bekle', 'yogun'); let n = 0; for (const [id, no] of b.kisiler()) if (id !== p.id && this._ac(this.s.no.get(id))?.meslek === 'taksi' && b.yolla(no, { t: 'kariyer', ne: 'cagri', x: Math.round(y.x), z: Math.round(y.z) })) n++; if (!n) throw new Red('Şu an taksici yok', 'yok'); b.cagriAn = an; return { cagrilan: n }; },
  kodYeni(p) { let k = ''; for (let i = 0; i < 12; i++) k += KOD[randomInt(KOD.length)]; this._yaz(p.id, { kod: ozet(k) }); return { kod: k.replace(/(.{4})(?=.)/g, '$1-') }; },
  sil(p) { const b = this.odadaki.get(p.id); this.s.sil.run(p.id); this.odadaki.delete(p.id); this.taksi.delete(p.id); this.hak.delete(p.id); b?.kart(null); return { silindi: true }; }
};

/** POST /kariyer: { is, jeton, … } → { …, profil } ya da { hata, kod } */
export async function kariyerSun(K, istek, cevap) {
  const yaz = (durum, o) => { const g = Buffer.from(JSON.stringify(o)); cevap.writeHead(durum, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Length': g.length }).end(g); };
  const h = istek.headers, sade = s => String(s || '').toLowerCase().replace(/:(80|443)$/, ''); if (istek.method !== 'POST') return yaz(405, { hata: 'Yalnız POST', kod: 'istek' }); if (h.origin !== undefined) { let k = ''; try { k = new URL(h.origin).host; } catch { /* "null" */ } if (!k || sade(k) !== sade(h.host)) return yaz(403, { hata: 'Başka siteden istek', kod: 'koken' }); }
  try { const l = []; let n = 0; for await (const p of istek) { n += p.length; if (n > GOVDE) { yaz(413, { hata: 'İstek çok büyük', kod: 'istek' }); istek.destroy(); return; } l.push(p); } let o; try { o = JSON.parse(Buffer.concat(l).toString('utf8')); } catch { return yaz(400, { hata: 'İstek anlaşılamadı', kod: 'istek' }); } yaz(200, K.istek(o)); }
  catch (e) { if (e instanceof Red) return yaz(e.kod === 'profil' ? 401 : e.kod === 'hazir' ? 503 : 409, { hata: e.message, kod: e.kod }); if (cevap.headersSent || istek.destroyed) return; console.error('Kariyer:', e); yaz(500, { hata: 'Sunucuda bir sorun oldu. Yeniden dene.', kod: 'sunucu' }); }
}
