// OpenStreetMap verisini Overpass'tan parça parça indirir (ODbL, © OpenStreetMap katkıcıları).
// `kuzey`: Bosna Hersek Mahallesi ile Selçuk Üniversitesi (ham/osm-kuzey); şehir verisine dokunmaz.
// Sunucuyu yormamak için istekler tek tek gider, doluysa bekleyip yeniden dener.
import { writeFileSync, existsSync, mkdirSync } from 'node:fs';
const KUZEY = process.argv.includes('kuzey'), KUTU = KUZEY ? [38.00, 32.455, 38.052, 32.565] : [37.83, 32.42, 38.00, 32.60];
const SUNUCULAR = ['https://overpass-api.de/api/interpreter'];
const dizin = new URL(KUZEY ? '../ham/osm-kuzey/' : '../ham/osm/', import.meta.url);
mkdirSync(dizin, { recursive: true });
const bekle = ms => new Promise(r => setTimeout(r, ms));

async function sor(ad, sorgu) {
  const dosya = new URL(ad + '.json', dizin);
  if (existsSync(dosya)) { console.log('var', ad); return; }
  let ara = 8000;
  for (let i = 0; i < 12; i++) {
    const t = Date.now();
    try {
      const y = await fetch(SUNUCULAR[i % SUNUCULAR.length], {
        method: 'POST',
        headers: { 'User-Agent': 'city-sim-builder/1.0', 'Content-Type': 'application/x-www-form-urlencoded' },
        body: 'data=' + encodeURIComponent(sorgu),
        signal: AbortSignal.timeout(200000)
      });
      const m = await y.text();
      if (y.ok && m.trimStart().startsWith('{')) {
        const j = JSON.parse(m);
        if (j.remark && /error|timed out/i.test(j.remark)) throw new Error(j.remark);
        writeFileSync(dosya, m);
        console.log('indi', ad, j.elements.length, 'öğe', (m.length / 1e6).toFixed(1) + ' MB', ((Date.now() - t) / 1000).toFixed(0) + ' sn');
        await bekle(3000);
        return;
      }
      console.log('olmadı', ad, y.status, m.slice(0, 90).replace(/\s+/g, ' '));
    } catch (h) { console.log('hata', ad, h.message); }
    await bekle(ara); ara = Math.min(ara * 1.7, 120000);
  }
  console.log('VAZGEÇİLDİ', ad);
}

const k = KUTU.join(',');
await sor('simgeler', `[out:json][timeout:120];nwr[name][~"^(tourism|historic|amenity|building|leisure|shop|office|railway|aeroway|man_made)$"~"."](${k});out tags center;`);
await sor('ulasim', `[out:json][timeout:170];way[~"^(highway|railway|aeroway)$"~"."](${k});out tags geom;`);
await sor('alanlar', `[out:json][timeout:170];(way[~"^(landuse|leisure|natural|waterway|amenity|place)$"~"."](${k});relation[~"^(landuse|leisure|natural|aeroway|amenity)$"~"."]["type"="multipolygon"](${k}););out tags geom;`);
await sor('agaclar', `[out:json][timeout:120];node[natural=tree](${k});out skel;`);
await sor('parcalar', `[out:json][timeout:120];(way["building:part"](${k});relation["building:part"](${k});way[barrier~"wall|city_wall"](${k});nwr[man_made~"tower|minaret|water_tower|chimney"](${k}););out tags geom;`);
if (KUZEY) { await sor('bina', `[out:json][timeout:170];(way[building](${k});relation[building](${k}););out tags geom;`); console.log('BİTTİ'); process.exit(); }
// binalar 4x4 karoya bölünür
const [a0, b0, a1, b1] = KUTU, N = 4;
for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
  const kk = [a0 + (a1 - a0) * i / N, b0 + (b1 - b0) * j / N, a0 + (a1 - a0) * (i + 1) / N, b0 + (b1 - b0) * (j + 1) / N].map(v => v.toFixed(5)).join(',');
  await sor(`bina_${i}_${j}`, `[out:json][timeout:170];(way[building](${kk});relation[building](${kk}););out tags geom;`);
}
// şehir dışı: çevre yolu ve şehirden çıkan ana yollar (60 x 60 km)
await sor('anayol', `[out:json][timeout:170];(way[highway~"^(motorway|trunk|primary|secondary)(_link)?$"](37.60,32.155,38.145,32.845);way[highway=construction][construction~"^(motorway|trunk|primary|secondary)(_link)?$"](37.60,32.155,38.145,32.845););out tags geom;`);
console.log('BİTTİ');
