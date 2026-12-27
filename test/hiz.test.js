// Teşhis yazısı (?hiz): kare sayacı ve ad kısaltmaları
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { Sayac, kartAdi, duzeyAdi, bin } from '../public/js/hiz.js';
test('kare hızı son iki saniyeden, en uzun kare son on saniyeden okunur', () => {
  const s = new Sayac(); let t = 1000; for (let i = 0; i < 100; i++) s.al(t += 20, 8); s.al(t += 180, 90); for (let i = 0; i < 150; i++) s.al(t += 20, 8);
  const o = s.ozet(t); assert.ok(Math.abs(o.hiz - 50) < 0.6, 'hız ' + o.hiz); assert.equal(o.enKare, 180); assert.equal(o.enJs, 90); assert.equal(o.js, 8); assert.equal(o.takilma, 1);
  for (let i = 0; i < 520; i++) s.al(t += 20, 8); assert.equal(s.ozet(t).enKare, 20, 'eski takılma on saniye sonra düşer');
});
test('sekme arkada kalınca geçen süre kare sayılmaz', () => { const s = new Sayac(); s.al(1000, 5); s.al(9000, 5); s.al(9020, 5); assert.equal(s.ozet(9020).enKare, 20); });
test('ekran kartının adı kısalır', () => { assert.equal(kartAdi('ANGLE (ARM, Mali-G57 MC2, OpenGL ES 3.2 v1.r38p1)'), 'Mali-G57 MC2'); assert.equal(kartAdi('ANGLE (AMD, AMD Radeon(TM) 610M (0x000015BF) Direct3D11 vs_5_0 ps_5_0, D3D11)'), 'AMD Radeon(TM) 610M'); assert.equal(kartAdi('Apple GPU'), 'Apple GPU'); assert.equal(kartAdi(null), 'bilinmiyor'); });
test('düzey adı ayar ekranındakiyle aynıdır', () => { assert.equal(duzeyAdi('oto', 'orta'), 'Kendiliğinden (Dengeli)'); assert.equal(duzeyAdi('dusuk', 'dusuk'), 'Hızlı'); assert.equal(bin(1234567), '1,23 milyon'); assert.equal(bin(48210), '48 bin'); assert.equal(bin(312), '312'); });
test('yalnız ?hiz yazılınca indirilir', () => { const k = readFileSync(new URL('../public/js/oyun.js', import.meta.url), 'utf8'); assert.match(k, /param\.has\('hiz'\) \? await import\('\.\/hiz\.js'\)/); assert.doesNotMatch(k, /^import .*hiz\.js/m); });
