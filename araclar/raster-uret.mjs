// Arazi, zemin dokuları ve ağaç dağılımını başsız Chrome içinde üretir (tuval gerektiği için).
// Sıra: veri-hazirla.mjs --dolgusuz → raster-uret.mjs dolgu → veri-hazirla.mjs → raster-uret.mjs dismahalle → veri-hazirla.mjs → raster-uret.mjs
// dolgu yalnız --dolgusuz veriyle koşulur; yoksa eski evleri dolu yer sayıp atlar.
//
import { createServer } from 'node:http';
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join, extname } from 'node:path';
import { tmpdir } from 'node:os';
const KOK = fileURLToPath(new URL('..', import.meta.url)), TUR = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const s = createServer(async (i, c) => {
  const y = decodeURIComponent(i.url.split('?')[0]);
  try {
    if (y === '/ham/ara/agac.once.bin' && process.argv.includes('--yeni')) { c.writeHead(404).end(); return; }
    if (y === '/liste') { c.end(JSON.stringify({ uydu: await readdir(join(KOK, 'ham/uydu')), yukseklik: await readdir(join(KOK, 'ham/yukseklik')) })); return; }
    if (i.method === 'POST' && (y.startsWith('/yaz/public/veri/') || y === '/yaz/ham/ara/dolgu.json' || y === '/yaz/ham/ara/dolgu_dis.json')) { const p = []; for await (const b of i) p.push(b); await writeFile(join(KOK, y.slice(5)), Buffer.concat(p)); c.end('ok'); return; }
    c.setHeader('Content-Type', TUR[extname(y)] || 'application/octet-stream'); c.end(await readFile(join(KOK, y)));
  } catch { c.writeHead(404).end(); }
}).listen(+process.env.KAPI || 5197, '127.0.0.1', () => {
  const p = spawn(process.execPath, [join(KOK, 'araclar/foto.mjs'), `adres=http://127.0.0.1:${+process.env.KAPI || 5197}/araclar/raster-uret.html?is=${process.argv[2] || 'hepsi'}`, 'cikti=' + join(tmpdir(), 'konya-raster'), 'js=1', 'konsol=1', 'sure=200', 'enfazla=240'], { stdio: 'inherit' });
  p.on('exit', k => { s.close(); process.exit(k); });
});
