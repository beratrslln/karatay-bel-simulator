// Harita ekranındaki cadde ve sokak adları: ham/osm/ulasim.json → public/veri/adlar.json
// Çalıştırma: node araclar/ad-hazirla.mjs   (internet kullanmaz)
import fs from 'node:fs';
const S = [-8000, -15000, 10000, 5600], SINIF = { trunk: 0, primary: 0, secondary: 1, tertiary: 2, unclassified: 3, residential: 3, living_street: 3, pedestrian: 3 }, ARA = [1500, 1000, 700, 450];
// OSM'deki eski ad yerine caddenin bugünkü adı (Google Sokak Görünümü ve cadde sakini)
const AD = { 288902833: 'Demircan Caddesi' };
const E = JSON.parse(fs.readFileSync('ham/osm/ulasim.json', 'utf8')).elements, xz = p => [(p.lon - 32.4985) * 87981, -(p.lat - 37.8720) * 110992], grup = new Map(), gor = new Set();
for (const e of E) { const t = e.tags || {}, s = SINIF[t.highway]; if (s === undefined || !t.name || !e.geometry || gor.has(e.id)) continue; gor.add(e.id); const a = AD[e.id] || t.name.trim(); if (!grup.has(a)) grup.set(a, []); grup.get(a).push({ s, n: e.geometry.filter(Boolean).map(xz) }); }
// her yol için yazının oturacağı en düz parçalar: aynı ad kendine yakın yinelenmez
const adlar = [], L = []; for (const [ad, yollar] of grup) {
  const aday = []; for (const y of yollar) { const n = y.n; let i = 0; while (i < n.length - 1) { const a0 = Math.atan2(n[i + 1][1] - n[i][1], n[i + 1][0] - n[i][0]); let j = i + 1; while (j < n.length - 1) { let d = Math.atan2(n[j + 1][1] - n[j][1], n[j + 1][0] - n[j][0]) - a0; d = Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); if (d > 0.2) break; j++; } aday.push({ s: y.s, a: n[i], b: n[j], L: Math.hypot(n[j][0] - n[i][0], n[j][1] - n[i][1]) }); i = j; } }
  aday.sort((p, q) => p.s - q.s || q.L - p.L); const kon = []; for (const q of aday) { const x = (q.a[0] + q.b[0]) / 2, z = (q.a[1] + q.b[1]) / 2; if (q.L < 25 || x < S[0] || x > S[2] || z < S[1] || z > S[3] || kon.some(k => Math.hypot(k[0] - x, k[1] - z) < (Object.values(AD).includes(ad) ? 260 : ARA[q.s]))) continue; kon.push([x, z]); let a = Math.atan2(q.b[1] - q.a[1], q.b[0] - q.a[0]) * 180 / Math.PI; if (a > 90) a -= 180; if (a <= -90) a += 180; L.push([adlar.length, q.s, Math.round(x), Math.round(z), Math.round(a), Math.round(q.L)]); } if (kon.length) adlar.push(ad); }
L.sort((a, b) => a[1] - b[1] || b[5] - a[5]); fs.writeFileSync('public/veri/adlar.json', JSON.stringify({ adlar, yer: L.flat() })); console.log(adlar.length, 'ad', L.length, 'yer', (fs.statSync('public/veri/adlar.json').size / 1024).toFixed(0), 'KB', [0, 1, 2, 3].map(s => L.filter(q => q[1] === s).length));
for (const a of ['Demircan Caddesi', 'Barış Caddesi', 'Mevlana Caddesi', 'Alaaddin Bulvarı', 'Ankara Caddesi']) console.log(a, L.filter(q => adlar[q[0]] === a).length);
