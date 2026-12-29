// Ana menünün saatli resimleri: listede yazan her dosya vardır, uçak kutuları karenin içindedir, geçiş seçimi doğrudur
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { registerHooks } from 'node:module';
registerHooks({ resolve(ad, b, s) { return ad === 'three' ? { url: new URL('../public/vendor/three/three.module.js', import.meta.url).href, shortCircuit: true } : s(ad, b); } });
globalThis.matchMedia ||= () => ({ matches: false, addEventListener() {} }); globalThis.document ||= { querySelector: () => null };
const { SAHNE_RESMI, sahneYol } = await import('../public/js/resimler.js'), { saatSec, salinim } = await import('../public/js/menu-sahne.js'), { ONLINE, OZET, BOLUM_RESMI } = await import('../public/js/menu.js'), { LISTE } = await import('../public/js/hikaye/hikaye.js'), { BILGI } = await import('../public/js/bilgi.js');
const var_ = u => fs.existsSync(new URL(u));
test('online’daki on yerin adı ve resmi vardır, her birinde iki uçak durur', () => { assert.equal(ONLINE.length, 10); for (const ad of ONLINE) { assert.ok(BILGI[ad.slice(2)]?.ad, ad); assert.equal(SAHNE_RESMI[ad]?.ucak.length, 2, ad); } });
test('saatli resimlerin bütün dosyaları yerindedir (büyük ve küçük)', () => { for (const [ad, s] of Object.entries(SAHNE_RESMI)) for (let i = 0; i < s.n; i++) for (const k of [false, true]) { for (let u = -1; u < (s.ucak?.length || 0); u++) assert.ok(var_(sahneYol(ad, i, u, k)), `${ad} ${i} ${u}`); } });
test('uçak kutuları karenin içindedir', () => { for (const [ad, s] of Object.entries(SAHNE_RESMI)) for (const [x, y, w, h] of s.ucak || []) assert.ok(x >= 0 && y >= 0 && x + w <= 100.1 && y + h <= 100.1 && w > 3, ad); });
test('zayıf telefonda üç saat, geçiş kapalıyken yalnız gündüz yüklenir', () => { assert.deepEqual(saatSec(4, 'tam'), [0, 1, 2, 3]); assert.deepEqual(saatSec(4, 'az'), [0, 2, 3]); assert.deepEqual(saatSec(4, 'duz'), [3]); assert.deepEqual(saatSec(1, 'tam'), [0]); });
test('uçaklar ayrı hızda süzülür', () => assert.notEqual(salinim(0).sure, salinim(1).sure));
test('her görevin menü yazısı ve resmi vardır', () => { for (const g of LISTE) { assert.ok(OZET[g.no]?.length > 30 && OZET[g.no].length < 110, String(g.no)); assert.ok(BOLUM_RESMI[g.no]); } });
