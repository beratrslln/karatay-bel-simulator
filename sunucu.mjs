// Bağımlılıksız küçük dosya ve oda sunucusu. Çalıştır: node sunucu.mjs [kapı]
import { createServer } from 'node:http';
import { realpathSync } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import { gzip } from 'node:zlib';
import { promisify } from 'node:util';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { odaKur } from './oda.mjs'; import { dosyalar, metin } from './araclar/dosya-listesi.mjs';
import { stunAc } from './stun.mjs'; import { Kariyer, kariyerSun } from './kariyer.mjs'; import { KariyerDepo } from './kariyer-depo.mjs';

const KOK = join(fileURLToPath(new URL('.', import.meta.url)), 'public');
const TUR = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.bin': 'application/octet-stream', '.woff2': 'font/woff2', '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json', '.glb': 'model/gltf-binary', '.obj': 'text/plain; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg'
};
const sikistir = promisify(gzip);
const bellek = new Map();

// Dosya listesi ve sürüm damgası buradan canlı verilir: bir dosya değişince "npm run liste" beklenmeden tarayıcıdaki hazır kayıtlar yenilenir
const liste = { imza: '', metin: '' };
async function canliListe() { const l = dosyalar(), t = await Promise.all(['index.html', ...l.slice(1)].map(async d => { const b = await stat(join(KOK, d)); return d + b.size + '-' + b.mtimeMs; })), imza = t.join(); if (imza !== liste.imza) { liste.metin = metin(); liste.imza = imza; } return liste.metin; }

async function dosyaSun(istek, cevap, kariyer) {
  if (process.env.YAYIN === 'deneme') cevap.setHeader('X-Robots-Tag', 'noindex');   // deneme yayını arama motorlarına düşmesin
  try {
    let yol = decodeURIComponent(new URL(istek.url, 'http://x').pathname);
    if (yol === '/kariyer') return await kariyerSun(kariyer, istek, cevap);
    // bu bilgisayarda localhost ile oynayan, arkadaşına gidecek adresi sorar
    if (yol === '/ag-adresi') { const a = /^(127\.|::1$|::ffff:127\.)/.test(istek.socket.remoteAddress || '') && agAdresleri()[0]; if (!a) { cevap.writeHead(404).end(); return; } cevap.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify({ adres: `http://${a}:${istek.socket.localPort}` })); return; }
    if (yol === '/dosyalar.js') { const g = Buffer.from(await canliListe()); cevap.writeHead(200, { 'Content-Type': TUR['.js'], 'Cache-Control': 'no-cache', 'Content-Length': g.length }).end(istek.method === 'HEAD' ? undefined : g); return; }
    if (yol.endsWith('/')) yol += 'index.html';
    const dosya = normalize(join(KOK, yol));
    if (!dosya.startsWith(KOK + sep)) { cevap.writeHead(403).end(); return; }
    const b = await stat(dosya);
    const imza = `"${b.size}-${Math.round(b.mtimeMs)}"`;
    const basliklar = { 'Content-Type': TUR[extname(dosya)] || 'application/octet-stream', 'Cache-Control': 'no-cache', ETag: imza };
    if (istek.headers['if-none-match'] === imza) { cevap.writeHead(304, basliklar).end(); return; }
    let govde;
    const zipli = /gzip/.test(istek.headers['accept-encoding'] || '') && /\.(html|m?js|css|json|bin|svg|obj|glb)$/.test(dosya);
    if (zipli) {
      const ad = dosya.toLowerCase(), k = bellek.get(ad);   // Windows'ta harf büyüklüğü fark etmez: aynı dosya bir kez saklanır
      if (k && k.imza === imza) govde = k.govde;
      else { govde = await sikistir(await readFile(dosya)); bellek.set(ad, { imza, govde }); }
      basliklar['Content-Encoding'] = 'gzip';
    } else govde = await readFile(dosya);
    // Safari ses ve görüntüyü yalnız parça parça ister (Range); sıkıştırılan dosyada kullanılmaz
    const p = !zipli && /^bytes=(\d*)-(\d*)$/.exec(istek.headers.range || ''); if (!zipli) basliklar['Accept-Ranges'] = 'bytes';
    if (p && (p[1] || p[2]) && (!istek.headers['if-range'] || istek.headers['if-range'] === imza)) {
      const n = govde.length, bas = p[1] ? Number(p[1]) : Math.max(0, n - Number(p[2])), son = p[1] && p[2] ? Math.min(n - 1, Number(p[2])) : n - 1; if (bas >= n || bas > son) { cevap.writeHead(416, { 'Content-Range': `bytes */${n}` }).end(); return; }
      cevap.writeHead(206, { ...basliklar, 'Content-Range': `bytes ${bas}-${son}/${n}`, 'Content-Length': son - bas + 1 }).end(istek.method === 'HEAD' ? undefined : govde.subarray(bas, son + 1)); return;
    }
    basliklar['Content-Length'] = govde.length;
    cevap.writeHead(200, basliklar).end(istek.method === 'HEAD' ? undefined : govde);
  } catch { cevap.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Bulunamadı'); }
}

/** Kayıt yeri yazılamıyorsa oyun yine açılır; profiller o çalışma boyunca bellekte kalır */
const kariyerAc = yol => { try { return new Kariyer({ yol }); } catch (h) { console.error(`Kariyer kaydı açılamadı (${yol}): ${h.message}. Profiller KALICI DEĞİL.`); return new Kariyer(); } };

// Dinlemeye başlamadan kurar: sunucuKur().sunucu.listen(kapı). kariyerYolu: profillerin veritabanı; verilmezse bellekte durur, sunucu kapanınca gider; null: kaydı sonra kariyer-depo.mjs açar
export function sunucuKur(odaAyar, kariyerYolu) {
  const kariyer = kariyerYolu === null ? new Kariyer({ yol: null }) : kariyerAc(kariyerYolu), sunucu = createServer((i, c) => dosyaSun(i, c, kariyer)), oda = odaKur(sunucu, { ...odaAyar, kariyer }); let stun = null;
  // STUN aynı numaralı UDP kapısındadır; açılamazsa oyun sunucu yolundan sürer
  sunucu.on('listening', async () => { const { port, address } = sunucu.address(), s = await stunAc({ kapi: port, adres: address }).catch(() => null); if (!sunucu.listening) { s?.kapat(); return; } stun = s; oda.stun = s && port; });
  sunucu.on('close', () => { stun?.kapat(); stun = null; oda.stun = null; });
  return { sunucu, oda, kariyer };
}

const agAdresleri = () => Object.entries(networkInterfaces()).filter(([ad]) => !/vethernet|virtual|vmware|vbox|docker|wsl|hyper-v/i.test(ad)).flatMap(([, l]) => l).filter(a => a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254.')).map(a => a.address);
const dogrudan = () => { try { return realpathSync(process.argv[1]).toLowerCase() === realpathSync(fileURLToPath(import.meta.url)).toLowerCase(); } catch { return false; } };
if (dogrudan()) {
  const KAPI = Number(process.argv[2] || process.env.PORT || 5190);
  const yol = process.env.KARIYER || join(fileURLToPath(new URL('.', import.meta.url)), 'kayit', 'kariyer.db'), adres = process.env.KARIYER_DEPO, { sunucu, oda, kariyer } = sunucuKur(undefined, adres ? null : yol), depo = adres && new KariyerDepo({ kariyer, adres, yol }); if (depo) depo.basla();
  for (const s of ['SIGTERM', 'SIGINT']) process.once(s, async () => { setTimeout(() => process.exit(1), 25000).unref(); /* Azure 30 saniye tanır */ oda.kapat(); if (depo) await depo.kapat(); else kariyer.kapat(); process.exit(0); });   // kayıt düzgün kapanır
  sunucu.listen(KAPI, () => { console.log(`Konya uçuşu: http://localhost:${KAPI}`); for (const a of agAdresleri()) console.log(`Telefondan: http://${a}:${KAPI}`); });
}
