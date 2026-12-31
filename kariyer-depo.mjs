// Kariyer kaydının kalıcı yanı. Yayındaki kapsayıcının diski geçicidir: boşta kapanınca ve her yayında silinir. SQLite yerel diskte çalışır, kopyası Azure Blob deposunda durur (Litestream'in düzeni, ek program olmadan).
// Açılışta depodaki kopya indirilir, değişiklik oldukça 15 saniyede bir ve kapanırken geri yüklenir. Aynı anda tek sunucu yazar: depodaki dosyanın kirası (lease) kimdeyse o. Yeni sürüm açılırken eskisi bırakana dek bekler.
// Depoya ulaşılamazsa boş kayıtla BAŞLANMAZ: kariyer kapalı kalır, yeniden denenir; oyunun kalanı çalışır. Parola yoktur, kapsayıcının kendi kimliği kullanılır.
import { randomUUID } from 'node:crypto'; import { mkdirSync, promises as fs, rmSync } from 'node:fs'; import { dirname } from 'node:path'; import { backup, DatabaseSync } from 'node:sqlite'; import { promisify } from 'node:util'; import { gunzip, gzip } from 'node:zlib';
const KIRA = 60, YENILE = 20000, sar = promisify(gzip), coz = promisify(gunzip), bekle = ms => new Promise(r => setTimeout(r, ms));
class DepoHata extends Error { constructor(is, y) { super(`${is}: ${y.status} ${y.headers.get('x-ms-error-code') || ''}`); this.durum = y.status; } }

/** Azure kapsayıcısının kimliğiyle alınan, süresi dolmadan yenilenen jeton */
export function kimlikJetonu({ uc = process.env.IDENTITY_ENDPOINT, baslik = process.env.IDENTITY_HEADER, kimlik = process.env.KARIYER_KIMLIK, getir = fetch } = {}) {
  let j = null, bit = 0; const al = async () => {
    if (j && Date.now() < bit) return j; if (!uc) throw new Error('kapsayıcının kimliği yok (IDENTITY_ENDPOINT)');
    const y = await getir(`${uc}?resource=${encodeURIComponent('https://storage.azure.com/')}&api-version=2019-08-01${kimlik ? '&client_id=' + encodeURIComponent(kimlik) : ''}`, { headers: { 'X-IDENTITY-HEADER': baslik }, signal: AbortSignal.timeout(10000) }); if (!y.ok) throw new Error('kimlik jetonu alınamadı: ' + y.status);
    const v = await y.json(); j = v.access_token; bit = Number(v.expires_on) * 1000 - 300000; return j;
  }; al.unut = () => { j = null; }; return al;
}

export class KariyerDepo {
  /** kariyer: bekletilerek açılmış Kariyer. adres: https://<hesap>.blob.core.windows.net/<kap>/<dosya>. yol: yerel dosya */
  constructor({ kariyer, adres, yol, jeton = kimlikJetonu(), aralik = 15000, dene = 2000, yaz = console.error }) { Object.assign(this, { kariyer, adres, yol, jeton, aralik, dene, yaz }); this.kira = randomUUID(); this.etag = null; this.son = 0; this.bitti = false; this.sonHata = ''; this.is = null; }
  async _iste(ad, yontem, { ek = '', baslik = {}, govde, son = '' } = {}) {
    const y = await fetch(this.adres + son + ek, { method: yontem, body: govde, signal: AbortSignal.timeout(10000), headers: { Authorization: 'Bearer ' + await this.jeton(), 'x-ms-version': '2021-12-02', 'x-ms-date': new Date().toUTCString(), ...baslik } });
    if (!y.ok) { await y.arrayBuffer().catch(() => {}); if (y.status === 401) this.jeton.unut?.(); throw new DepoHata(ad, y); } return y;
  }
  _kira(is, ek = {}) { return this._iste('kira ' + is, 'PUT', { ek: '?comp=lease', baslik: { 'x-ms-lease-action': is, ...ek } }).then(y => y.arrayBuffer()); }
  _kiraAl() { return this._kira('acquire', { 'x-ms-lease-duration': String(KIRA), 'x-ms-proposed-lease-id': this.kira }); }
  _koy(govde, son = '', baslik = {}) { return this._iste('yükleme', 'PUT', { govde, son, baslik: { 'x-ms-blob-type': 'BlockBlob', 'Content-Type': 'application/gzip', ...baslik } }).then(async y => { await y.arrayBuffer(); return y.headers.get('etag'); }); }
  _hata(h) { const m = h.message; if (m !== this.sonHata) this.yaz('Kariyer deposu: ' + m); this.sonHata = m; }

  /** Kirayı alıp kaydı indirir, kariyeri açar; olmadıkça dener. Dosya yoksa (ilk kurulum) boş açılır */
  async basla() {
    while (!this.bitti) {
      try {
        try { await this._kiraAl(); } catch (h) { if (h.durum !== 404) throw h; await this._koy(Buffer.alloc(0), '', { 'If-None-Match': '*' }).catch(e => { if (e.durum !== 409 && e.durum !== 412) throw e; }); await this._kiraAl(); }
        await this._indir(); if (this.bitti) return; this.sonHata = ''; this.yenile = Date.now(); this._kur(); return;
      } catch (h) { if (!(h.durum === 409)) this._hata(h); /* 409: eski sunucu henüz bırakmadı */ }
      await bekle(this.dene);
    }
  }
  async _indir() {
    const y = await this._iste('indirme', 'GET'), b = Buffer.from(await y.arrayBuffer()), d = b.length ? await coz(b) : null; mkdirSync(dirname(this.yol), { recursive: true });
    for (const u of ['', '-wal', '-shm']) rmSync(this.yol + u, { force: true }); if (d) { await fs.writeFile(this.yol, d); const v = new DatabaseSync(this.yol); try { if (v.prepare('PRAGMA quick_check').get().quick_check !== 'ok') throw new Error('indirilen kayıt bozuk'); } finally { v.close(); } }
    this.etag = y.headers.get('etag'); if (this.bitti) return; this.kariyer.ac(this.yol); this.son = d ? this._sayac() : -1;
    if (d) await this._koy(b, '.yedek' + new Date().getUTCDay()).catch(h => this._hata(h));   // haftanın her günü için bir eski kopya
  }
  _sayac() { return this.kariyer.db.prepare('SELECT total_changes() n').get().n; }
  _kur() { if (this.bitti) return; this.saat = setTimeout(async () => { this.is = this._adim(); const surer = await this.is; this.is = null; if (surer) this._kur(); }, this.aralik); this.saat.unref(); }
  /** Kaydı yükler, kirayı uzatır. false: kira başkasına geçti, baştan başlandı */
  async _adim() {
    try { if (Date.now() - this.yenile >= YENILE) { await this._kira('renew', { 'x-ms-lease-id': this.kira }); this.yenile = Date.now(); } await this.kaydet(); this.sonHata = ''; return true; }
    catch (h) { this._hata(h); if (h.durum !== 409 && h.durum !== 412 && h.durum !== 404) return true; if (await this._geriAl()) return true; this.kariyer.kapat(); this.basla(); return false; }
  }
  /** Kira düşmüş ama dosyaya kimse dokunmamışsa kaldığı yerden sürer */
  async _geriAl() { try { await this._kiraAl(); const y = await this._iste('bakma', 'HEAD'); this.yenile = Date.now(); return y.headers.get('etag') === this.etag; } catch { return false; } }
  async kaydet() {
    const n = this._sayac(); if (n === this.son) return; const g = this.yol + '.kopya'; rmSync(g, { force: true }); await backup(this.kariyer.db, g); const b = await sar(await fs.readFile(g)); rmSync(g, { force: true });
    this.etag = await this._koy(b, '', { 'x-ms-lease-id': this.kira }); this.son = n;
  }
  /** Kapanış: yeni istek alınmaz, son kayıt yüklenir, kira bırakılır */
  async kapat() {
    if (this.bitti) return; this.bitti = true; clearTimeout(this.saat); this.kariyer.hazir = false; await this.is; if (!this.kariyer.db) { await this._kira('release', { 'x-ms-lease-id': this.kira }).catch(() => {}); return; }
    for (let i = 0; i < 3; i++) try { await this.kaydet(); break; } catch (h) { this._hata(h); await bekle(500); }
    await this._kira('release', { 'x-ms-lease-id': this.kira }).catch(h => this._hata(h)); this.kariyer.kapat();
  }
}
