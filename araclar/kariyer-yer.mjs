// Online görevlerin yerlerini üretir: şehir merkezinin kaldırımlarında, binaya ve simge yapıya değmeyen noktalar → kariyer-yer.bin (Int16 x, z; yarım metre). Dosyayı yalnız sunucu okur.
//   node araclar/kariyer-yer.mjs      yol, bina ya da yapı değişince yeniden çalıştırılır
import fs from 'node:fs'; import { dunyaKur } from '../test/doseme-dunya.mjs'; import { paketAc } from '../public/js/paket.js'; import { kaldirimAgi, yollariOku } from '../public/js/gezinti.js';
const V = new URL('../public/veri/', import.meta.url), ac = a => { const b = fs.readFileSync(new URL(a, V)); return paketAc(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const BOLGE = [[500, 100, 2300], [2230, -15400, 720]], ARA = 14, KW = [2.6, 3.6, 3.2, 2.4, 1.7], sinir = (x, z) => Math.max(0, Math.min(...BOLGE.map(b => Math.hypot(x - b[0], z - b[1]) - b[2])));   // çarşı ve çevresi, Bosna Hersek
const yollar = yollariOku(ac('yol.bin'), sinir), u = kaldirimAgi(yollar, () => true, () => 1); let e; do e = u.next(); while (!e.done); const asfalt = e.value.asfalt;   // ağın kendisi değil, yalnız "burası asfalt mı" sorusu gerekiyor
const D = await dunyaKur(), Y = D.kisi(), n = [], kare = new Map(), no = (x, z) => Math.floor(x / ARA) * 65536 + Math.floor(z / ARA);
const yakin = (x, z) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const q of kare.get(no(x + i * ARA, z + j * ARA)) || []) if (Math.hypot(q[0] - x, q[1] - z) < ARA * 0.7) return true; return false; };
// yalnız cadde kaldırımları: iç yollar mezarlığa, avluya, siteye girer. Mezarlığa hiç görev düşmez
const mezar = JSON.parse(fs.readFileSync(new URL('mezar.json', V))).alanlar, mezarda = (x, z) => mezar.some(({ n: p }) => { let ic = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if (p[i + 1] > z !== p[j + 1] > z && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) ic = !ic; return ic; });
for (const c of yollar) for (const yan of c.s <= 4 ? [1, -1] : []) {
  let kal = ARA / 2; for (let i = 3; i < c.n.length; i += 3) {
    const ax = c.n[i - 3], az = c.n[i - 1], dx = c.n[i] - ax, dz = c.n[i + 2] - az, b = Math.hypot(dx, dz); if (b < 0.01) continue; let t = kal;
    for (; t < b; t += ARA) { const k = yan * (c.gen / 2 + (KW[c.s] || 0) * 0.5), x = ax + dx / b * t - dz / b * k, z = az + dz / b * t + dx / b * k; if (c.n[i - 2] > 0.1 || c.n[i + 1] > 0.1 || sinir(x, z) > 0 || asfalt(x, z) || yakin(x, z) || mezarda(x, z) || Y._dolu(x, z, 0.8)) continue; kare.has(no(x, z)) ? kare.get(no(x, z)).push([x, z]) : kare.set(no(x, z), [[x, z]]); n.push(Math.round(x * 2), Math.round(z * 2)); }
    kal = t - b;
  }
}
fs.writeFileSync(new URL('../kariyer-yer.bin', import.meta.url), Buffer.from(Int16Array.from(n).buffer)); console.log('nokta', n.length / 2);
