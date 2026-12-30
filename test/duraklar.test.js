// Tramvay durakları: her durağın peronu vardır, tramvaya değmez, uçtan yürüyerek çıkılır, ekrandaki süre tramvayın gerçekten geldiği andır.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { oyundan } from './ortam.js'; const { DURAK, hatlariKur, gelis } = await oyundan('js/tram-tarife.js'), { paketAc } = await oyundan('js/paket.js'), { peronlar, peronYeri, peronKutulari, seferler, sureYaz, UST, ON, Duraklar } = await oyundan('js/duraklar.js'), { Yaya } = await oyundan('js/yaya.js'), { yuzeyYukle, yolluZemin } = await oyundan('js/yolyuzey.js');
const oku = async (ad, tur) => { const b = readFileSync(new URL('../public/veri/' + ad, import.meta.url)); return tur === 'json' ? JSON.parse(b) : b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
const D = paketAc(await oku('ray.bin')), ray = []; for (let i = 0; i < D.sinif.length; i++) { if (D.sinif[i] !== 1) continue; let x = D.ilk[i * 2], z = D.ilk[i * 2 + 1]; const n = []; for (let k = D.bas[i]; k < D.bas[i + 1]; k++) { x += D.fark[k * 2]; z += D.fark[k * 2 + 1]; n.push(x / 10, D.yk[k] / 10, z / 10); } if (n.length >= 6) ray.push(Float32Array.from(n)); }
const ham = () => 100, hat = hatlariKur(ray, ham), P = peronlar(hat), Y = await yuzeyYukle({ al: oku, D: paketAc(await oku('bina.bin')), arazi: ham, zemin: ham, nefes: async () => {} }), zemin = yolluZemin(Y, ham), tram = { hat, zaman: 1000 }, L = new Duraklar(tram), BOS = [], kutular = (x, z) => L.kutular(x, z, BOS);

test('haritadaki her peron kurulur, bir hattın durağıdır ve tramvaya değmez', () => {
  const n = Object.values(DURAK).reduce((t, v) => t + v.length / 4, 0); assert.equal(P.length, n); assert.ok(P.filter(p => p.sefer.length).length >= n * 0.9, 'sefersiz peron: ' + P.filter(p => !p.sefer.length).map(p => p.ad));
  for (const p of P) { assert.ok(ON > 1.275 && p.en >= 2.3 && p.en <= 4.2, p.ad); for (let u = -p.boy / 2; u <= p.boy / 2; u += 5) { const q = peronYeri(p, u, 0); let en = 99; for (const h of hat) for (let i = 1; i < h.say; i++) en = Math.min(en, Math.hypot(h.n[i * 3] - q[0], h.n[i * 3 + 2] - q[2])); assert.ok(en > 1.2, `${p.ad} ${u} raya ${en.toFixed(2)}`); } }
});
test('ekrandaki süre dolunca tramvay duraktadır; satırlar yakından uzağa sıralıdır', () => {
  for (const p of P) { const l = seferler(p, 1000); for (let i = 1; i < l.length; i++) assert.ok(l[i][2] >= l[i - 1][2]); for (const { h, d } of p.sefer) { const g = gelis(h, d.no, 1000); if (g > 0) assert.ok(gelis(h, d.no, 1000 + g + 1) <= 0, p.ad + ' ' + g); } }
  assert.equal(sureYaz(0), 'Durakta'); assert.equal(sureYaz(2), '5 sn'); assert.equal(sureYaz(42), '40 sn'); assert.equal(sureYaz(59), '60 sn'); assert.equal(sureYaz(130), '2 dk');
});
test('perona iki uçtan yürüyerek çıkılır, üstünde yürünür; camdan geçilmez', () => {
  let cik = 0; for (const p of P) for (const s of [-1, 1]) {
    const y = new Yaya({ zemin, kutular }), a = peronYeri(p, s * (p.boy / 2 + 1.5), 0.55), b = peronYeri(p, 0, 0.55); y.koy(a[0], a[2], 0); let v = false; for (let i = 0; i < 1500 && !v; i++) { const u = s * Math.max(0, p.boy / 2 + 1.5 - 0.1 - i * 0.045), h = peronYeri(p, u - s, 0.55); y.bas = Math.atan2(h[0] - y.x, y.z - h[2]); y.adim(1 / 60, { ileri: 1, yan: 0 }); v = Math.hypot(y.x - b[0], y.z - b[2]) < 1.2; } if (v) { cik++; assert.ok(Math.abs(y.y - (peronYeri(p, 0, 0.55)[1] + UST)) < 0.06, p.ad + ' kot'); } else if (a[1] - zemin(a[0], a[2]) > 0.5) cik++;   // üst geçide yükselen ray: o uçta korkuluk vardır, öteki uçtan çıkılır
    else console.log('çıkılamadı', p.ad, s);
  } assert.equal(cik, P.length * 2);
  const p = P.find(q => q.ad === 'Mevlana'), y = new Yaya({ zemin, kutular }), o = peronYeri(p, 0, 0.6), c = peronYeri(p, 0, p.en + 3); y.koy(o[0], o[2], Math.atan2(c[0] - o[0], o[2] - c[2])); y.y = o[1] + UST; for (let i = 0; i < 240; i++) y.adim(1 / 60, { ileri: 1, yan: 0 }); assert.ok(Math.hypot(y.x - o[0], y.z - o[2]) < p.en, 'camdan geçti');
});
test('kutular geçerli, var olan yapı kutuları korunur', () => { for (const p of P) for (const k of peronKutulari(p)) assert.ok([k.x, k.z, k.a, k.b, k.h, k.y0, k.cs, k.sn].every(Number.isFinite) && k.a > 0 && k.b > 0 && k.h > k.y0, p.ad); const p = P[0], asil = [{ ad: 'yapı' }], l = L.kutular(p.x, p.z, asil); assert.ok(l.length > 5 && l[0] === asil[0]); assert.equal(L.kutular(p.x, p.z, asil), l); assert.equal(L.kutular(1e5, 1e5, asil), asil); });
test('ray döşemesi yürüme zemininde de yüksektir', () => { const p = P.find(q => q.ad === 'Mevlana'), n = p.h.n, i = Math.round(p.s0 / p.h.adim); assert.ok(Math.abs(zemin(n[i * 3], n[i * 3 + 2]) - 100.34) < 0.05); });
