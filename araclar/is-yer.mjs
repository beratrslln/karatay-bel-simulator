// Mesleklerin yerlerini üretir → is-yer.json (yalnız sunucu okur, kariyer.mjs).
//   kapi: bina kapıları [x, z, yon] : duvarın üstündeki nokta ve kapının baktığı yön (rad, 0 kuzey, saat yönünde)
//   yol: yol kenarında durulacak yerler [x, z, bas, kx, kz, sol] : aracın ortası, yolun yönü, yanındaki kaldırım, aracın solunda kalan boşluk (m)
//   sinav: sınavın başladığı yerler [x, z, bas]
//   hat: otobüs hatlarının çarşıdan geçen durakları { no, ad, durak: [[x, z, bas, kx, kz, m], …] }, m: hattın kaçıncı metresi
//   node araclar/is-yer.mjs      yol, bina, yapı ya da otobüs hattı değişince yeniden çalıştırılır
import fs from 'node:fs'; import { dunyaKur } from '../test/doseme-dunya.mjs'; import { paketAc } from '../public/js/paket.js'; import { kaldirimAgi, yollariOku } from '../public/js/gezinti.js'; import { yerOku } from '../kariyer.mjs';
const { Trafik } = await import('../public/js/trafik.js'), { otobusAc } = await import('../public/js/otobus.js');
const V = new URL('../public/veri/', import.meta.url), ac = a => { const b = fs.readFileSync(new URL(a, V)); return paketAc(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }, y1 = v => Math.round(v * 10) / 10, y2 = v => Math.round(v * 100) / 100, { hypot, atan2, sin, cos, min, max, abs } = Math;
const BOLGE = [[500, 100, 2300], [2230, -15400, 720]], KW = [2.6, 3.6, 3.2, 2.4, 1.7], sinir = (x, z) => max(0, min(...BOLGE.map(b => hypot(x - b[0], z - b[1]) - b[2])));
const D = await dunyaKur(), Y = D.kisi(), T = Y.tabanlar, B = T.D, YER = yerOku(), zem = D.zemin; const YUZ = D.Y;

// ---- kapılar: kaldırım noktasının baktığı bina duvarı
const mezar = JSON.parse(fs.readFileSync(new URL('mezar.json', V))).alanlar, mezarda = (x, z) => mezar.some(({ n: p }) => { let ic = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if (p[i + 1] > z !== p[j + 1] > z && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) ic = !ic; return ic; });
const kapi = [], sik = new Map(), k9 = (x, z) => Math.floor(x / 14) + ',' + Math.floor(z / 14);
for (let q = 0; q < YER.length; q += 2) {
  const px = YER[q], pz = YER[q + 1], K = karesi(); let en = 9, e = null; const aday = new Set(); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const i of T.kare.get(Math.floor((px + a * 9) / K) * 100003 + Math.floor((pz + b * 9) / K)) || []) aday.add(i);
  for (const i of aday) { const X = B.mer[i * 2] / 10, Z = B.mer[i * 2 + 1] / 10, b0 = B.bas[i], b1 = B.bas[i + 1]; let al = 0; for (let k = b0, j = b1 - 1; k < b1; j = k++) al += (B.kos[j * 2] * B.kos[k * 2 + 1] - B.kos[k * 2] * B.kos[j * 2 + 1]) / 200; if (abs(al) < 60) continue; for (let k = b0, j = b1 - 1; k < b1; j = k++) { const ax = X + B.kos[j * 2] / 10, az = Z + B.kos[j * 2 + 1] / 10, dx = X + B.kos[k * 2] / 10 - ax, dz = Z + B.kos[k * 2 + 1] / 10 - az, L = hypot(dx, dz); if (L < 4.2) continue; const t = min(1 - 1.4 / L, max(1.4 / L, ((px - ax) * dx + (pz - az) * dz) / (L * L))), wx = ax + dx * t, wz = az + dz * t, u = hypot(px - wx, pz - wz); if (u < en) { en = u; const s = (px - wx) * -dz + (pz - wz) * dx > 0 ? 1 : -1; e = [wx, wz, -dz / L * s, dx / L * s, u]; } } }
  if (!e || e[4] < 1.2) continue; const [x, z, nx, nz] = e; if (sik.has(k9(x, z)) || mezarda(x, z)) continue; const h0 = zem(x + nx * 0.6, z + nz * 0.6); let iyi = true; for (const u of [0.7, 1.2, 1.8]) if (Y._dolu(x + nx * u, z + nz * u, 0.5) || abs(zem(x + nx * u, z + nz * u) - h0) > 0.35) { iyi = false; break; } if (!iyi) continue; for (const w of [-0.55, 0.55]) if (abs(zem(x + nx * 0.4 - nz * w, z + nz * 0.4 + nx * w) - h0) > 0.12) iyi = false;
  { const ex = x + nx * 1.4, ez = z + nz * 1.4, L = hypot(px - ex, pz - ez); for (let t = 0.4; t < L && iyi; t += 0.5) if (Y._dolu(ex + (px - ex) * t / L, ez + (pz - ez) * t / L, 0.3)) iyi = false; } if (!iyi) continue;
  sik.set(k9(x, z), 1); kapi.push([y2(x), y2(z), y2(atan2(nx, -nz))]);
}
function karesi() { return karesi.v ||= (() => { const m = /KARE = (\d+)/.exec(fs.readFileSync(new URL('../public/js/yaya.js', import.meta.url), 'utf8')); return +m[1]; })(); }

// ---- yol kenarı: birbirine bağlı geniş caddelerin sağ kenarı
const yollar = yollariOku(ac('yol.bin'), sinir), u = kaldirimAgi(yollar, () => true, () => 1); let e; do e = u.next(); while (!e.done); const asfalt = e.value.asfalt, ana = yollar.filter(c => c.s <= 4), ust = ana.map((_, i) => i), bul = i => { while (ust[i] !== i) i = ust[i] = ust[ust[i]]; return i; }, uclar = new Map();
ana.forEach((c, i) => { for (const [x, z] of [[c.n[0], c.n[2]], [c.n.at(-3), c.n.at(-1)]]) { const k = Math.round(x * 4) + ',' + Math.round(z * 4); if (uclar.has(k)) ust[bul(i)] = bul(uclar.get(k)); else uclar.set(k, i); } });
const boyu = new Map(); ana.forEach((c, i) => { let b = 0; for (let k = 3; k < c.n.length; k += 3) b += hypot(c.n[k] - c.n[k - 3], c.n[k + 2] - c.n[k - 1]); const g = bul(i); boyu.set(g, (boyu.get(g) || 0) + b); });
const yol = [], ARA = 24, sikY = new Map();
ana.forEach((c, i) => {
  if (boyu.get(bul(i)) < 3000 || c.gen < 6) return; for (const yon of c.tek ? [1] : [1, -1]) {
    let kal = ARA * 0.6; const N = c.n, m = N.length / 3; for (let a = 1; a < m; a++) {
      const p = yon > 0 ? a - 1 : m - a, q = yon > 0 ? a : m - 1 - a, ax = N[p * 3], az = N[p * 3 + 2], dx = N[q * 3] - ax, dz = N[q * 3 + 2] - az, L = hypot(dx, dz); if (L < 0.01) continue; let t = kal;
      for (; t < L; t += ARA) {
        if (N[p * 3 + 1] > 0.1 || N[q * 3 + 1] > 0.1 || t < 5 || t > L - 5 && L < 30) continue; const sx = -dz / L, sz = dx / L, k = c.gen / 2 - 1.75, x = ax + dx / L * t + sx * k, z = az + dz / L * t + sz * k, kx = ax + dx / L * t + sx * (c.gen / 2 + (KW[c.s] || 0) * 0.5), kz = az + dz / L * t + sz * (c.gen / 2 + (KW[c.s] || 0) * 0.5);
        if (sinir(x, z) > 0 || mezarda(x, z) || Y._dolu(x, z, 1.6) || Y._dolu(kx, kz, 0.6) || asfalt(kx, kz)) continue; let tamam = true; for (const o of [-7, -4, 4, 7]) if (!asfalt(x + dx / L * o, z + dz / L * o) || Y._dolu(x + dx / L * o, z + dz / L * o, 1.3)) tamam = false; if (!tamam) continue; const s = Math.floor(x / 15) + ',' + Math.floor(z / 15); if (sikY.has(s)) continue; sikY.set(s, 1);
        yol.push([y1(x), y1(z), y2(atan2(dx, -dz)), y1(kx), y1(kz), y1(c.gen / 2 + k - 1.3)]);
      } kal = t - L;
    }
  }
});

// ---- sınav yeri: trafiği olmayan, düz ve geniş cadde. Aracın başladığı yer ve yön; önünde 185 m boş asfalt vardır
const { carsiUzak } = await import('../public/js/trafik.js'), sinav = []; { const aday = []; for (const [x, z, b] of yol) { if (carsiUzak(x, z) < 160) continue; const S = sin(b), C = cos(b); let tamam = true, dik = 0, h0 = zem(x, z); for (let u = -8; u <= 185 && tamam; u += 4) { const X = x + S * u, Z = z - C * u; for (const v of [0.9, -1.5, -3.6]) if (!asfalt(X + C * v, Z + S * v, -0.2) || Y._dolu(X + C * v, Z + S * v, 1)) { tamam = false; break; } const h = zem(X, Z); dik = max(dik, abs(h - h0) / 4); h0 = h; } if (tamam && dik < 0.035) aday.push([x, z, b, dik, carsiUzak(x, z)]); } aday.sort((p, q) => p[4] - q[4]); for (const a of aday) if (!sinav.some(s => hypot(s[0] - a[0], s[1] - a[1]) < 260)) sinav.push(a.slice(0, 3)); }
// ---- otobüs durakları: 86, 53 ve 52'nin merkezden geçen kesimleri, durağın gerçek yeri otobüsün şeridindedir
const cizgiler = []; { const Q = ac('yol.bin'); for (let i = 0; i < Q.sinif.length; i++) { if (Q.sinif[i] > 3) continue; let x = Q.ilk[i * 2], z = Q.ilk[i * 2 + 1]; const n = []; for (let k = Q.bas[i]; k < Q.bas[i + 1]; k++) { x += Q.fark[k * 2]; z += Q.fark[k * 2 + 1]; n.push(x / 10, Q.yk[k] / 10, z / 10); } cizgiler.push({ s: Q.sinif[i], gen: Q.gen[i] / 4, tek: !!(Q.bayrak[i] & 1), n: Float32Array.from(n) }); } }
const tr = new Trafik({ cizgiler, tramlar: [] }, () => 0, { sayi: 10, park: 10, ince: false, otobus: otobusAc(ac('otobus.bin')) }), hat = [];
for (const h of tr.otobus.hat) { if (!['52', '53', '86'].includes(h.no)) continue; const d = []; for (const m of h.durak) { const c = {}; tr.otobus.parca(h, m, c); const [a] = tr.otobus.parca(h, m), o = h.P[a].o, s = tr.otobus.serit(o, h.P[a].yon), k = o.w - s + 1.1; d.push([y1(c.x), y1(c.z), y2(atan2(c.dx, -c.dz)), y1(c.x - c.dz * k), y1(c.z + c.dx * k), Math.round(m)]); } hat.push({ no: h.no, ad: h.ad, boy: Math.round(h.boy), durak: d }); }
fs.writeFileSync(new URL('../is-yer.json', import.meta.url), JSON.stringify({ kapi, yol, sinav: sinav.slice(0, 16), hat }).replaceAll('],[', '],\n[')); console.log('kapı', kapi.length, 'yol', yol.length, 'sınav', sinav.length, 'hat', hat.map(h => `${h.no} ${h.boy} m ${h.durak.length} durak`).join(', '));
process.exit(0);
