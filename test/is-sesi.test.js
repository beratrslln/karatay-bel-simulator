// Meslek sesleri: hikâyenin ses kitaplığındaki adlarla uyuşur, bir kez çalar, çağrılmayan döngü susar, ses yokken oyun durmaz
import test from 'node:test'; import assert from 'node:assert/strict'; import { DONGU, ISIN, IsSesi, TEK, anlar } from '../public/js/is-sesi.js'; import * as IS from '../public/js/hikaye/muzik/is-ses.js'; import * as ALET from '../public/js/hikaye/alet/ek-ses.js'; import * as HAVA from '../public/js/hikaye/hava/ek-ses.js'; import { VARDIYA } from '../public/js/is-kural.js'; import { readFileSync } from 'node:fs';
const bekle = () => new Promise(r => setTimeout(r, 5));
test('her ses hikâyede var, her işin sesi tanımlı', () => {
  for (const [ad, [k, s]] of Object.entries(TEK)) assert.ok((k === 'is' ? IS.TEK : k === 'alet' ? ALET.EK : HAVA.EK_TEK).includes(s), ad); for (const [ad, [s]] of Object.entries(DONGU)) assert.ok(IS.SUREN.includes(s), ad);
  for (const v of Object.keys(VARDIYA)) assert.ok(ISIN[v], v); for (const l of Object.values(ISIN)) for (const a of l) assert.ok(a[0] === '+' ? DONGU[a.slice(1)] : TEK[a], a);
  for (const d of ['is-sahne.js', 'is-yol.js', 'is-otobus.js', 'is-ambulans.js', 'is-tram.js']) { const m = readFileSync(new URL('../public/js/' + d, import.meta.url), 'utf8'); for (const [, a] of m.matchAll(/sesi\?\.cal\('(\w+)'/g)) assert.ok(TEK[a], a); for (const [, a] of m.matchAll(/suren\('(\w+)'/g)) assert.ok(DONGU[a], a); }
});
function kur() {
  const calan = [], don = []; class Tek { constructor() { this.D = new Map(); } hazirla(L) { for (const q of L) this.D.set(Array.isArray(q) ? q[0] : q, [1]); } cal(ad, o) { calan.push([ad, o]); } } class Suren { constructor(o) { this.ad = o.ad; this.g = 0; don.push(this); } guc(v) { this.g = v; return this; } hiz() { return this; } dur() { this.bitti = true; } }
  const ses = { k: {}, ana: {} }; return { calan, don, ses, S: new IsSesi(() => ses, async () => [{ IsSes: Tek, SurenSes: Suren }, { EkSes: Tek }, { EkSes: Tek }]) };
}
test('ses açılmadıysa sessizce geçer; açılınca işin sesleri hazırlanır ve çalar', async () => {
  const { S, ses, calan } = kur(), k = ses.k; ses.k = null; S.hazirla('temizlik'); assert.equal(S.cal('supur'), false); S.suren('su', 1); S.adim(0.1); ses.k = k; assert.equal(S.cal('supur'), false); await bekle(); assert.equal(S.cal('supur'), true); assert.equal(calan[0][0], 'supurge'); assert.equal(S.cal('yok'), false);
  const bos = new IsSesi(() => null); bos.hazirla('yol'); assert.equal(bos.cal('koni'), false); bos.suren('su', 1); bos.adim(1); bos.sus();
});
test('döngü çağrılınca sürer, çağrılmayınca susar, uzun sessizlikte kapanır', async () => {
  const { S, don } = kur(); S.hazirla('kurye'); await bekle(); S.suren('su', 0.5); assert.equal(don.length, 1); assert.ok(don[0].g > 0.2); S.adim(0.1); assert.ok(don[0].g > 0.2, 'çağrıldığı kare'); S.adim(0.1); assert.equal(don[0].g, 0); for (let i = 0; i < 60; i++) S.adim(0.1); assert.ok(don[0].bitti); S.suren('su', 1); assert.equal(don.length, 2); S.sus(); assert.ok(don[1].bitti); S.suren('su', 0); assert.equal(don.length, 2, 'güçsüz ses açılmaz');
});
test('hareketin anı bir kez çalar, hareket baştan başlayınca yeniden', () => { const c = [], s = { cal: a => c.push(a) }, o = {}; for (const t of [0.1, 0.4, 0.5, 0.9, 1.4]) anlar(s, o, t, [[0.42, 'vur'], [1.2, 'kilit']]); assert.deepEqual(c, ['vur', 'kilit']); anlar(s, o, 0.02, [[0.01, 'vur']]); assert.equal(c.length, 3); anlar(null, o, 3, [[1, 'vur']]); });
