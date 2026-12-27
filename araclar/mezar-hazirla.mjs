// Mezarlıkları hazırlar: ham/osm/alanlar.json'daki mezarlık çokgenleri + içlerinden geçen yollar + içlerindeki yapılar -> public/veri/mezar.json
// Çalıştırma: node araclar/mezar-hazirla.mjs   (veri-hazirla.mjs'den sonra; yol.bin, bina.bin ve cami.json'u okur, internet kullanmaz)
import { readFileSync, writeFileSync } from 'node:fs';
import { xz } from '../public/js/cografya.js';
import { paketAc } from '../public/js/paket.js';
import { YAPILAR } from '../public/js/yapi-liste.js';
const U = y => new URL('../' + y, import.meta.url), ikili = a => { const b = readFileSync(U('public/veri/' + a)); return paketAc(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
const icinde = (x, z, n) => { let c = false; for (let i = 0, j = n.length - 1; i < n.length; j = i++) if ((n[i][1] > z) !== (n[j][1] > z) && x < (n[j][0] - n[i][0]) * (z - n[i][1]) / (n[j][1] - n[i][1]) + n[i][0]) c = !c; return c; };
const alan = n => Math.abs(n.reduce((a, p, i) => { const q = n[(i + 1) % n.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2, yuv = v => Math.round(v * 10) / 10;

// Eski Osmanlı taşlarının payı: haritada yazmaz, mezarlığın bilinen eskiliğine göre tahmindir
const ESKI = { 'Üçler Mezarlığı': 0.34, 'Musalla Mezarlığı': 0.24, 'Hacı Fettah Mezarlığı': 0.36, 'Tekke Mezarlığı': 0.3, 'Uluırmak Mezarlığı': 0.26, 'Sarıyakup Mezarlığı': 0.34, 'Sille Mezarlığı 1': 0.22 };
const EN_AZ = 250;                                // bundan küçük parseller türbe haziresidir, yapının kendi modelinde çizilir

const A = JSON.parse(readFileSync(U('ham/osm/alanlar.json'), 'utf8')).elements.filter(e => e.geometry && !e.tags?.building && (e.tags?.landuse === 'cemetery' || e.tags?.amenity === 'grave_yard')).map(e => {
  const n = e.geometry.map(p => xz(p.lat, p.lon)); if (Math.hypot(n[0][0] - n.at(-1)[0], n[0][1] - n.at(-1)[1]) < 0.05) n.pop(); return { ad: e.tags.name || '', n, a: alan(n) };
}).filter(q => q.a > EN_AZ).sort((p, q) => q.a - p.a);

const Y = ikili('yol.bin'), yollar = []; for (let i = 0; i < Y.sinif.length; i++) { let x = Y.ilk[i * 2], z = Y.ilk[i * 2 + 1]; const n = []; for (let k = Y.bas[i]; k < Y.bas[i + 1]; k++) { x += Y.fark[k * 2]; z += Y.fark[k * 2 + 1]; n.push([x / 10, z / 10]); } if (n.length > 1) yollar.push({ gen: Y.gen[i] / 4, n }); }
const B = ikili('bina.bin'), yapilar = []; for (let i = 0; i + 1 < B.bas.length; i++) { const X = B.mer[i * 2] / 10, Z = B.mer[i * 2 + 1] / 10, n = []; for (let k = B.bas[i]; k < B.bas[i + 1]; k++) n.push([B.kos[k * 2] / 10 + X, B.kos[k * 2 + 1] / 10 + Z]); yapilar.push({ x: X, z: Z, n }); }
for (const c of JSON.parse(readFileSync(U('public/veri/cami.json'), 'utf8'))) yapilar.push({ x: c.x, z: c.z, n: c.n.map(p => [p[0] + c.x, p[1] + c.z]) });
const simge = YAPILAR.map(y => [...xz(y.enlem, y.boylam), y.r]);

const son = A.map(({ ad, n, a }) => {
  const xs = n.map(p => p[0]), zs = n.map(p => p[1]), k = [Math.min(...xs) - 12, Math.min(...zs) - 12, Math.max(...xs) + 12, Math.max(...zs) + 12], yol = [];
  for (const { gen, n: q } of yollar) for (let i = 1; i < q.length; i++) {      // çokgene değen yol parçaları: [genişlik, x0, z0, x1, z1]
    const [p, r] = [q[i - 1], q[i]]; if (Math.max(p[0], r[0]) < k[0] || Math.min(p[0], r[0]) > k[2] || Math.max(p[1], r[1]) < k[1] || Math.min(p[1], r[1]) > k[3]) continue;
    const L = Math.hypot(r[0] - p[0], r[1] - p[1]), m = Math.ceil(L / 2); let deger = false; for (let t = 0; t <= m && !deger; t++) { const x = p[0] + (r[0] - p[0]) * t / m, z = p[1] + (r[1] - p[1]) * t / m; for (const [dx, dz] of [[0, 0], [gen, 0], [-gen, 0], [0, gen], [0, -gen]]) if (icinde(x + dx, z + dz, n)) { deger = true; break; } }
    if (deger) yol.push([gen, ...p, ...r].map(yuv));
  }
  const yapi = yapilar.filter(y => y.x > k[0] && y.x < k[2] && y.z > k[1] && y.z < k[3] && (icinde(y.x, y.z, n) || y.n.some(p => icinde(p[0], p[1], n)))).map(y => y.n.flat().map(yuv));
  return { ad, eski: ESKI[ad] ?? (/^$|Mezarlık$/.test(ad) ? 0.06 : 0.1), sehit: /Şehit/.test(ad) ? 1 : 0, n: n.flat().map(yuv), yol, yapi, simge: simge.filter(s => s[0] + s[2] > k[0] && s[0] - s[2] < k[2] && s[1] + s[2] > k[1] && s[1] - s[2] < k[3]).map(s => s.map(yuv)) };
});
const y = JSON.stringify({ kaynak: '© OpenStreetMap katkıcıları, ODbL', alanlar: son }); writeFileSync(U('public/veri/mezar.json'), y);
console.log(`${son.length} mezarlık, ${Math.round(A.reduce((t, q) => t + q.a, 0))} m2, ${(y.length / 1024).toFixed(1)} KB`); for (const s of son.slice(0, 8)) console.log(' ', s.ad || '(adsız)', 'yol', s.yol.length, 'yapı', s.yapi.length, 'simge', s.simge.length);
