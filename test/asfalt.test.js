// Asfalt bir yükseklik alanıdır: atılan yığılır ve kaybolmaz, tırmık yayar, silindir yalnız sıcakken sıkıştırır, soğuyan sıkışmaz.
import test from 'node:test'; import assert from 'node:assert/strict'; import { AsfaltAlan, SICAK, HAVA, kivam } from '../public/js/hikaye/yuzey/asfalt-alan.js';
const HACIM = 0.0215; const hacim = a => a.k.reduce((t, v) => t + v, 0) * a.d * a.d, sicaklik = a => { let t = 0, n = 0; for (let c = 0; c < a.k.length; c++) if (a.k[c] > 1e-4) { t += a.T[c]; n++; } return n ? t / n : HAVA; };
const dolu = () => { const a = new AsfaltAlan(); a.toz.fill(0); for (const [u, v] of [[-0.3, -0.15], [0.3, -0.15], [-0.3, 0.2], [0.3, 0.2]]) a.dok(u, v, HACIM); for (let i = 0; i < 60; i++) a.yigil(1 / 30); return a; };
test('kürekle atılan asfalt düştüğü yerde yığılır, hacmi korunur', () => { const a = new AsfaltAlan(), once = a.yuk(0.2, 0.1), uzak = a.yuk(-0.4, -0.2), h0 = hacim(a); a.dok(0.2, 0.1, HACIM); for (let i = 0; i < 60; i++) a.yigil(1 / 30); assert.ok(a.yuk(0.2, 0.1) - once > 0.02); assert.ok(Math.abs(a.yuk(-0.4, -0.2) - uzak) < 0.002); assert.ok(Math.abs(hacim(a) - h0 - HACIM / 1.28) < HACIM * 0.03, 'hacim ' + (hacim(a) - h0)); });
test('ısı düşer; soğuyan asfalt sıkışmaz', () => {
  const sik = bekle => { const a = dolu(), t = {}; for (let y = -0.4; y <= 0.4; y += 0.2) { a.tirmik(t, -0.6, y, 0.6, y); a.tirmikKalk(t, 0.6, y); } for (let i = 0; i < bekle * 5; i++) a.sogu(0.2); const T = sicaklik(a); for (let g = 0; g < 4; g++) for (let u = -0.9; u <= 0.9; u += 0.03) a.silindir(u, 0, 0, 1 / 30, { titre: true }); return [T, a.sikisma]; }, [sicak, s1] = sik(5), [soguk, s2] = sik(3600);
  assert.ok(sicak > 110 && sicak <= SICAK, 'sıcak ' + sicak); assert.ok(soguk < 60, 'soğuk ' + soguk); assert.ok(s1 > s2 + 0.25, s1 + ' ' + s2); assert.ok(kivam(30) < 0.01 && kivam(115) > 0.8);
});
test('yama kayda sığar ve geri okunur', () => { const a = dolu(), y = a.yaz(), b = new AsfaltAlan().oku(y); assert.ok((typeof y === 'string' ? y : JSON.stringify(y)).length < 9000); for (const [u, v] of [[0, 0], [0.3, 0.2], [-0.3, -0.1], [0.8, 0.8]]) assert.ok(Math.abs(a.yuk(u, v) - b.yuk(u, v)) < 0.012, u + ',' + v); });

test('tırmık çubuğu hep dolar: nereye atılmış olursa olsun, yön vermeden basılı tutana da; silindir ortadan gidip gelince de tamamlanır', async () => {
  const { PAY } = await import('../public/js/hikaye/yuzey/asfalt-alan.js'); assert.ok(PAY > 0);
  for (const yer of [[[-0.3, -0.15], [0.3, -0.15], [-0.3, 0.2], [0.3, 0.2]], [[0, 0], [0.05, 0.05], [-0.1, 0], [0.1, -0.05]], [[-0.6, 0], [-0.5, 0.2], [-0.6, -0.1], [-0.4, 0]]]) {
    const a = new AsfaltAlan(), h = 1 / 30, t = {}; a.toz.fill(0); for (const [u, v] of yer) { a.dok(u, v, HACIM); for (let i = 0; i < 60; i++) a.yigil(h); } const m = hacim(a); let u = -0.7, v = -0.4, q = [0, 0], n = 0; for (; n < 30 * 60 && a.tarama > 6.4; n++) { if (n % 45 === 0) q = a.alcak(); const T = n * h * 4.2, x = q[0] + 0.16 * Math.sin(T) - u, z = q[1] + 0.1 * Math.cos(T * 0.6) - v, L = Math.hypot(x, z) || 1, w = Math.min(0.9, L * 5) * 0.6 * h / L; a.tirmik(t, u, v, u + x * w, v + z * w); u += x * w; v += z * w; a.toparla(u, v, h); a.yigil(h); a.sogu(h, 84); } assert.ok(n < 30 * 55, 'tırmık bitmedi: ' + a.tarama); assert.ok(Math.abs(hacim(a) + t.tasi.reduce((x, y) => x + y, 0) * a.d * a.d - m) < m * 0.01, 'malzeme eksildi');
    a.tirmikKalk(t, u, v); let g = 0; for (; g < 8 && !(a.sikisma > 0.8 && a.gevsek < 0.16); g++) for (let x = -1; x <= 1; x += 0.03) for (const k of [-0.8, 0]) a.silindir((g & 1 ? -x : x) + k, 0, 0, h, { titre: true, hiz: 0.9 }); assert.ok(g < 8, 'silindir bitmedi: ' + a.sikisma + ' ' + a.gevsek);
  }
  const b = dolu(); for (let i = 0; i < 6000; i++) b.sogu(0.2, 84); assert.ok(sicaklik(b) > 83);
});
