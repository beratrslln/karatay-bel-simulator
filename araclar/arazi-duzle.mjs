// Uydu yükseklik verisi binaları ve ağaçları da "tepe" sanır. Havaalanını ve simge yapıların altını gerçekteki gibi düzler.
// raster-uret'ten sonra çalışır. Ham hâli ham/ara/arazi.ham.bin içinde saklanır; tekrar çalıştırmak güvenlidir.
import fs from 'node:fs'; import { paketAc, paketle } from '../public/js/paket.js'; import { xz } from '../public/js/cografya.js'; import { yukseklikci } from '../public/js/izgara.js'; import { YAPILAR } from '../public/js/yapi-liste.js';
const D = 'public/veri/arazi.bin', H = 'ham/ara/arazi.ham.bin'; if (!fs.existsSync(H) || process.argv.includes('--yeni')) fs.copyFileSync(D, H);
const oku = () => { const b = fs.readFileSync(H); return paketAc(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }, a = oku(), y0 = yukseklikci(oku()), g = a.meta.MER, h = a.merkez, W = g.nx + 1, yum = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
const orta = d => d.sort((p, q) => p - q)[d.length >> 1];
// 1) havaalanı: pist, taksi yolu ve apronlara en küçük kareler düzlemi
const p = JSON.parse(fs.readFileSync('public/veri/pist.json', 'utf8')), nk = [...p.cizgi, ...p.alan].flatMap(c => c.n || c), pist = p.cizgi.filter(c => c.tur === 'runway').flatMap(c => c.n);
let [n, sx, sz, sh, xx, zz, xt, xh, zh] = Array(9).fill(0); const cx = 5600, cz = -11900;
for (let i = 1; i < pist.length; i++) for (let t = 0; t < 1; t += 0.05) { const x = pist[i - 1][0] * (1 - t) + pist[i][0] * t - cx, z = pist[i - 1][1] * (1 - t) + pist[i][1] * t - cz, y = y0(x + cx, z + cz); n++; sx += x; sz += z; sh += y; xx += x * x; zz += z * z; xt += x * z; xh += x * y; zh += z * y; }
const det = m => m[0] * (m[4] * m[8] - m[5] * m[7]) - m[1] * (m[3] * m[8] - m[5] * m[6]) + m[2] * (m[3] * m[7] - m[4] * m[6]), M = [n, sx, sz, sx, xx, xt, sz, xt, zz], T = [sh, xh, zh], d0 = det(M), k = [0, 1, 2].map(j => det(M.map((v, i) => i % 3 === j ? T[(i / 3) | 0] : v)) / d0), duz = (x, z) => k[0] + k[1] * (x - cx) + k[2] * (z - cz);
// 2) yapılar: çevre halkasının orta değeri (listede egimli yazan yer gerçek eğiminde kalır, modeli araziyi kendi okur)
const yp = YAPILAR.filter(y => !y.egimli).map(y => { const [x, z] = xz(y.enlem, y.boylam), o = []; for (let i = 0; i < 24; i++) { const c = i / 24 * 6.283; o.push(y0(x + Math.cos(c) * y.r * 1.15, z + Math.sin(c) * y.r * 1.15)); } return { ...y, x, z, h: y.ad === 'terminal' ? duz(x, z) : orta(o) }; });
let en = 0; for (let j = 0; j <= g.nz; j++) for (let i = 0; i <= g.nx; i++) {
  const x = g.x0 + i * g.adim, z = g.z0 + j * g.adim, o = j * W + i; let v = h[o] * 0.1; const v0 = v;
  if (x > 3000 && x < 9500 && z < -8000) { let m = 1e9; for (const q of nk) m = Math.min(m, Math.hypot(q[0] - x, q[1] - z)); for (const c of p.cizgi) if (c.tur === 'runway') for (let s = 1; s < c.n.length; s++) { const [ax, az] = c.n[s - 1], bx = c.n[s][0] - ax, bz = c.n[s][1] - az, t = Math.min(1, Math.max(0, ((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz))); m = Math.min(m, Math.hypot(ax + bx * t - x, az + bz * t - z)); } const w = 1 - yum((m - 230) / 700); v += (duz(x, z) - v) * w; }
  let tw = 0, th = 0, mx = 0; for (const y of yp) { const w = 1 - yum((Math.hypot(y.x - x, y.z - z) - y.r - 128) / 230); if (w > 0) { const s = w * w * w / (y.r / 60); tw += s; th += s * y.h; mx = Math.max(mx, w); } } if (tw) v += (th / tw - v) * mx;
  en = Math.max(en, Math.abs(v - v0)); h[o] = Math.round(v * 10);
}
fs.writeFileSync(D, paketle(a.meta, { merkez: a.merkez, orta: a.orta, uzak: a.uzak }));
const y1 = yukseklikci(a); console.log('en büyük düzeltme', en.toFixed(1), 'm'); for (const y of yp) console.log(y.ad.padEnd(12), 'eski', y0(y.x, y.z).toFixed(1), 'yeni', y1(y.x, y.z).toFixed(1)); console.log('pist eğimi', (k[1] * 1000).toFixed(2), (k[2] * 1000).toFixed(2), 'm/km', 'uçlar', y1(5099, -10277).toFixed(1), y1(6061, -13481).toFixed(1));
