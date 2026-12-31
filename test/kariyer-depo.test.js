// Kariyer kaydının Blob deposundaki kopyası: Azure'un kira, ETag ve jeton davranışını taklit eden küçük bir sunucuyla
import test from 'node:test'; import assert from 'node:assert/strict'; import { createServer } from 'node:http'; import { once } from 'node:events'; import { mkdtempSync, rmSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path'; import { gunzipSync } from 'node:zlib';
import { Kariyer } from '../kariyer.mjs'; import { KariyerDepo, kimlikJetonu } from '../kariyer-depo.mjs';
const bekle = ms => new Promise(r => setTimeout(r, ms)), yerler = new Float32Array([0, 0]), GOR = { cins: 'kadin', kiyafet: 'kotCeketli', renk: 0, ten: 0, sac: 0 };
async function ortam(t) {
  const D = { dosya: new Map(), bozuk: 0, kapYok: false, koy: 0, no: 0 }, s = createServer(async (i, c) => {
    const l = []; for await (const p of i) l.push(p); const u = new URL(i.url, 'http://x'), h = i.headers, don = (k, kod, ek = {}, g) => c.writeHead(k, { ...(kod && { 'x-ms-error-code': kod }), ...ek }).end(g);
    if (D.bozuk) return don(D.bozuk, 'ServerBusy'); if (h.authorization !== 'Bearer anahtar' || !h['x-ms-version'] || !h['x-ms-date']) return don(401, 'NoAuthenticationInformation'); if (D.kapYok) return don(404, 'ContainerNotFound');
    const f = D.dosya.get(u.pathname), dolu = f?.kira && f.bit > Date.now();
    if (u.searchParams.get('comp') === 'lease') { if (!f) return don(404, 'BlobNotFound'); const is = h['x-ms-lease-action'];
      if (is === 'acquire') { if (dolu && f.kira !== h['x-ms-proposed-lease-id']) return don(409, 'LeaseAlreadyPresent'); f.kira = h['x-ms-proposed-lease-id']; f.bit = Date.now() + h['x-ms-lease-duration'] * 1000; return don(201); }
      if (f.kira !== h['x-ms-lease-id']) return don(409, 'LeaseIdMismatchWithLeaseOperation'); if (is === 'release') f.kira = null; else f.bit = Date.now() + 60000; return don(200); }
    if (i.method === 'PUT') { if (h['x-ms-blob-type'] !== 'BlockBlob') return don(400, 'MissingRequiredHeader'); if (h['if-none-match'] === '*' && f) return don(409, 'BlobAlreadyExists'); if (dolu && f.kira !== h['x-ms-lease-id']) return don(412, 'LeaseIdMissing'); if (!dolu && h['x-ms-lease-id']) return don(412, 'LeaseNotPresentWithBlobOperation'); const e = `"${++D.no}"`; D.koy++; D.dosya.set(u.pathname, { ...f, b: Buffer.concat(l), etag: e }); return don(201, '', { etag: e }); }
    return f ? don(200, '', { etag: f.etag }, i.method === 'GET' ? f.b : undefined) : don(404, 'BlobNotFound');
  }); s.listen(0, '127.0.0.1'); await once(s, 'listening'); const kok = mkdtempSync(join(tmpdir(), 'kariyer-depo-')), acik = []; let n = 0;
  t.after(async () => { D.bozuk = 0; for (const a of acik) await a.depo.kapat(); s.closeAllConnections(); s.close(); rmSync(kok, { recursive: true, force: true }); });
  D.ac = (ek = {}) => { const kariyer = new Kariyer({ yol: null, yerler }), depo = new KariyerDepo({ kariyer, adres: `http://127.0.0.1:${s.address().port}/kap/kariyer.db.gz`, yol: join(kok, `${n++}`, 'kariyer.db'), jeton: async () => 'anahtar', aralik: 30, dene: 20, yaz: () => {}, ...ek }), a = { kariyer, depo, soz: depo.basla() }; acik.push(a); return a; };
  D.ana = () => D.dosya.get('/kap/kariyer.db.gz'); return D;
}
const profil = K => K.istek({ is: 'olustur', ad: 'Zeynep', semt: 'mevlana', gorunum: GOR }), ad = (K, jeton) => K.istek({ is: 'al', jeton }).profil?.ad;
const ol = async (f, m) => { for (let i = 0; i < 150; i++) { if (f()) return; await bekle(20); } assert.fail(m); };

test('kapanıp başka diskte açılan sunucu profili bulur; günlük eski kopya durur', async t => {
  const D = await ortam(t), a = D.ac(); assert.throws(() => a.kariyer.istek({ is: 'al' }), { kod: 'hazir' }); await a.soz; const { jeton } = profil(a.kariyer); await a.depo.kapat(); assert.equal(D.ana().kira, null); assert.throws(() => a.kariyer.istek({ is: 'al', jeton }), { kod: 'hazir' });
  const b = D.ac(); await b.soz; assert.equal(ad(b.kariyer, jeton), 'Zeynep'); const y = [...D.dosya.keys()].find(k => /\.yedek\d$/.test(k)); assert.equal(gunzipSync(D.dosya.get(y).b).subarray(0, 15).toString(), 'SQLite format 3');
});
test('değişiklik kapanış beklenmeden yüklenir, değişiklik yokken yüklenmez', async t => {
  const D = await ortam(t), a = D.ac(); await a.soz; const { jeton } = profil(a.kariyer); await ol(() => D.ana().b.length > 300, 'yüklenmedi'); await bekle(120); const n = D.koy; await bekle(200); assert.equal(D.koy, n);
  a.depo.bitti = true; clearTimeout(a.depo.saat); a.kariyer.kapat(); D.ana().bit = 0;   // çöktü: kira kendiliğinden düşer
  const b = D.ac(); await b.soz; assert.equal(ad(b.kariyer, jeton), 'Zeynep');
});
test('yeni sürüm eskisi bırakana dek bekler ve onun son yazdığını alır', async t => {
  const D = await ortam(t), a = D.ac({ aralik: 1e6 }); await a.soz; const b = D.ac(); let acildi = 0; b.kariyer.hazirOlunca(() => acildi++); await bekle(150); assert.equal(b.kariyer.hazir, false);
  const { jeton } = profil(a.kariyer); await a.depo.kapat(); await b.soz; assert.equal(acildi, 1); assert.equal(ad(b.kariyer, jeton), 'Zeynep');
});
test('depoya ulaşılamazken boş kayıtla açılmaz ve depodakinin üstüne yazmaz', async t => {
  const D = await ortam(t), a = D.ac(); await a.soz; const { jeton } = profil(a.kariyer); await a.depo.kapat(); const e = D.ana().etag;
  D.bozuk = 503; const b = D.ac(); await bekle(150); assert.equal(b.kariyer.hazir, false); D.bozuk = 0; D.kapYok = true; await bekle(150); assert.equal(b.kariyer.hazir, false); assert.equal(D.ana().etag, e); D.kapYok = false; await b.soz; assert.equal(ad(b.kariyer, jeton), 'Zeynep');
});
test('kısa kesinti ve düşen kira kaydı kaybettirmez; kirası alınan sunucu ötekinin üstüne yazmaz', async t => {
  const D = await ortam(t), a = D.ac(); await a.soz; D.bozuk = 500; const { jeton } = profil(a.kariyer); await bekle(120); assert.equal(ad(a.kariyer, jeton), 'Zeynep'); D.bozuk = 0; await ol(() => D.ana().b.length > 300 && a.depo.son === a.depo._sayac(), 'kesintiden sonra yüklenmedi');
  D.ana().kira = null; a.kariyer.istek({ is: 'meslek', jeton, meslek: 'temizlik' }); await ol(() => a.depo.son === a.depo._sayac(), 'kira geri alınmadı'); assert.equal(a.kariyer.istek({ is: 'al', jeton }).profil.meslek, 'temizlik');
  const f = D.ana(); f.kira = 'baskasi'; f.bit = Date.now() + 60000; const e = f.etag; a.kariyer.istek({ is: 'meslek', jeton, meslek: 'park' }); await ol(() => !a.kariyer.hazir, 'kira yokken yazmayı sürdürdü'); assert.equal(D.ana().etag, e); D.ana().kira = null; await ol(() => a.kariyer.hazir, 'yeniden açılmadı'); assert.equal(a.kariyer.istek({ is: 'al', jeton }).profil.meslek, 'temizlik');
});
test('kimlik jetonu saklanır, unutulunca yeniden istenir', async () => {
  let n = 0; const al = kimlikJetonu({ uc: 'http://k/msi', baslik: 'gizli', kimlik: 'k-1', getir: async (u, o) => { n++; assert.match(u, /resource=https%3A%2F%2Fstorage\.azure\.com%2F&api-version=2019-08-01&client_id=k-1$/); assert.equal(o.headers['X-IDENTITY-HEADER'], 'gizli'); return Response.json({ access_token: 'j' + n, expires_on: String(Date.now() / 1000 + 3600 | 0) }); } });
  assert.equal(await al(), 'j1'); assert.equal(await al(), 'j1'); al.unut(); assert.equal(await al(), 'j2'); await assert.rejects(kimlikJetonu({ uc: '' })(), /kimliği yok/);
});
