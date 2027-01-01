// Canlı imajına giren dosyalar: sunucunun çağırdığı her dosya depoya gönderilmeli (yayinla.mjs), Dockerfile ve .dockerignore listesinde olmalı, yoksa sunucu canlıda açılmaz.
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs'; import { dirname, join, posix } from 'node:path'; import { fileURLToPath } from 'node:url';
const KOK = join(dirname(fileURLToPath(import.meta.url)), '..'), oku = y => readFileSync(join(KOK, y), 'utf8');
const gerek = new Set(), gez = y => { if (gerek.has(y)) return; gerek.add(y); if (!/\.m?js$/.test(y)) return; const s = oku(y), d = posix.dirname(y); for (const m of s.matchAll(/(?:from\s*|import\s*\(?\s*|new URL\(\s*)['"](\.{1,2}\/[^'"?#]+|[\w-]+\.(?:bin|json|mjs))['"]/g)) { const h = posix.normalize(posix.join(d, m[1])); if (existsSync(join(KOK, h)) && /\.\w+$/.test(h)) gez(h); } };
gez('sunucu.mjs');
test('sunucunun çağırdığı her dosya imaja girer', () => {
  const kopya = oku('Dockerfile').split('\n').filter(l => l.startsWith('COPY ')).flatMap(l => l.split(/\s+/).slice(1, -1)), izin = oku('.dockerignore').split(/\r?\n/).filter(l => l.startsWith('!')).map(l => l.slice(1));
  assert.ok(gerek.size > 8, 'çağrılar bulunamadı'); assert.ok(gerek.has('is-gorev.mjs')); const var_ = (l, y) => l.some(k => y === k || (k === 'public' && y.startsWith('public/')));
  const depo = oku('araclar/yayinla.mjs').match(/const GIRER = \[(.*?)\]/)[1].match(/[^', ]+/g);
  for (const y of gerek) { assert.ok(depo.some(k => y === k || y.startsWith(k + '/')), 'yayinla.mjs GIRER içinde yok: ' + y); assert.ok(var_(kopya, y), 'Dockerfile içinde yok: ' + y); assert.ok(var_(izin, y), '.dockerignore içinde yok: ' + y); }
});
