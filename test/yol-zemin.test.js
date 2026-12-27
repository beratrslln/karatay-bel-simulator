// Yürüyen kişinin ve görev araçlarının bastığı yüzey, ekranda çizilen yolla aynı olmalı: yoksa tekerler ve ayaklar asfalta gömülür.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import { yuzeyYukle, yolluZemin } from '../public/js/yolyuzey.js'; import { paketAc } from '../public/js/paket.js';
const oku = async (ad, tur) => { const b = readFileSync(new URL('../public/veri/' + ad, import.meta.url)); return tur === 'json' ? JSON.parse(b) : b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
const ham = (x, z) => 100 + x * 0.001, Y = await yuzeyYukle({ al: oku, D: paketAc(await oku('bina.bin')), arazi: ham, zemin: ham, nefes: async () => {} }), f = yolluZemin(Y, ham);
test('ara sokağın ortasında asfaltın üstüne, kenarında kaldırıma basılır', () => {
  assert.ok(f.yol && f.ham === ham && f.yuzey === Y); const x = 521.5, z = -551.1;   // 2. görevin sokağı: 4. sınıf, yarı eni 3,5 m, çizgisi (542,5 -500,6) (494,8 -647,6)
  const ex = 47.7, ez = 147, l = Math.hypot(ex, ez), t = ((x - 494.8) * ex + (z + 647.6) * ez) / l / l, ox = 494.8 + ex * t, oz = -647.6 + ez * t, nx = ez / l, nz = -ex / l, pay = u => f(ox + nx * u, oz + nz * u) - ham(ox + nx * u, oz + nz * u);
  for (const u of [-3.3, 0, 3.3]) assert.ok(Math.abs(pay(u) - 0.248) < 0.002, u + ' m: ' + pay(u)); assert.ok(Math.abs(pay(4.6) - 0.12) < 0.002, 'kaldırım ' + pay(4.6));
  let on = f.yumusak(ox, oz); for (let u = 0.1; u < 9; u += 0.1) { const y = f.yumusak(ox + nx * u, oz + nz * u); assert.ok(Math.abs(y - on) < 0.09, 'kamera zıplıyor: ' + u.toFixed(1)); on = y; }
});
test('yol olmayan yerde ve üstü açık alt geçitte arazi kotu döner, sayı hep geçerlidir', () => { let yol = 0; for (let i = 0; i < 40000; i++) { const x = -3000 + (i % 200) * 40, z = -3000 + Math.floor(i / 200) * 30, p = f(x, z) - ham(x, z); assert.ok(p >= 0 && p < 3, x + ' ' + z + ' ' + p); if (p > 0.05) yol++; } assert.ok(yol > 4000 && yol < 30000, 'yola düşen: ' + yol); });
