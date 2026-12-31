// Arazi yüksekliği (AWS Terrain Tiles, terrarium) ve uydu görüntüsü (EOX Sentinel-2 cloudless 2016, CC BY 4.0) karolarını indirir.
import { writeFileSync, existsSync, mkdirSync } from 'node:fs';
const ENLEM = 37.8745, BOYLAM = 32.4985;
const kx = (b, z) => (b + 180) / 360 * 2 ** z;
const ky = (e, z) => { const r = e * Math.PI / 180; return (1 - Math.asinh(Math.tan(r)) / Math.PI) / 2 * 2 ** z; };
const isler = [];
function alan(tur, z, e0, b0, e1, b1) {
  for (let x = Math.floor(kx(b0, z)); x <= Math.floor(kx(b1, z)); x++)
    for (let y = Math.floor(ky(e1, z)); y <= Math.floor(ky(e0, z)); y++) isler.push([tur, z, x, y]);
}
const cevre = (tur, z, d) => alan(tur, z, ENLEM - d, BOYLAM - d / 0.789, ENLEM + d, BOYLAM + d / 0.789);
cevre('yukseklik', 12, 0.27); cevre('yukseklik', 9, 1.2);
alan('uydu', 14, 37.82, 32.41, 38.06, 32.61); cevre('uydu', 12, 0.27); cevre('uydu', 9, 1.2);
console.log(isler.length, 'karo');
let toplam = 0, hata = 0;
async function isci() {
  while (isler.length) {
    const [tur, z, x, y] = isler.shift();
    const uz = tur === 'uydu' ? 'jpg' : 'png';
    const dosya = new URL(`../ham/${tur}/${z}_${x}_${y}.${uz}`, import.meta.url);
    if (existsSync(dosya)) continue;
    const adres = tur === 'uydu' ? `https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/${z}/${y}/${x}.jpg`
      : `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`;
    for (let i = 0; ; i++) {
      try {
        const c = await fetch(adres, { headers: { 'User-Agent': 'city-sim-builder/1.0' }, signal: AbortSignal.timeout(30000) });
        if (!c.ok) throw new Error(c.status + ' ' + adres);
        const b = Buffer.from(await c.arrayBuffer()); writeFileSync(dosya, b); toplam += b.length; break;
      } catch (h) { if (i > 3) { console.log(h.message); hata++; break; } await new Promise(r => setTimeout(r, 1500 * (i + 1))); }
    }
  }
}
await Promise.all([1, 2, 3, 4].map(isci));
console.log('bitti', (toplam / 1e6).toFixed(1), 'MB, hata', hata);
