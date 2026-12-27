// Son tramvay: gerçek hat üzerinde zamanında gelir, ray kapalıysa ağacın gerisinde yumuşak durur, açılınca kalkar.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { OYUN, oyundan, bizden } from './ortam.js';
const { paketAc } = await oyundan('js/paket.js'), TT = await oyundan('js/tram-tarife.js'), { SonTramvay, dakika } = await bizden('js/hikaye/alet/tram.js');
const raylar = (() => { const b = fs.readFileSync(OYUN + 'veri/ray.bin'), D = paketAc(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), l = []; for (let i = 0; i < D.sinif.length; i++) { if (D.sinif[i] !== 1) continue; let x = D.ilk[i * 2], z = D.ilk[i * 2 + 1]; const n = []; for (let k = D.bas[i]; k < D.bas[i + 1]; k++) { x += D.fark[k * 2]; z += D.fark[k * 2 + 1]; n.push(x / 10, D.yk[k] / 10, z / 10); } if (n.length >= 6) l.push(Float32Array.from(n)); } return l; })();
const H = TT.hatlariKur(raylar, () => 0);
class T0 { constructor() { this.zaman = 1; this._ileri = false; this.hat = H; this.t = H.flatMap(h => Array.from({ length: h.adet }, (_, i) => ({ h, sira: i, b: new Float64Array(25), y: 0 }))); } _yerles() { for (const t of this.t) { TT.tarifeden(t, this.zaman); TT.diz(t); } } adim(dt) { this.zaman += dt; this._yerles(dt); } }
const YER = { x: 122.5, z: 32.1 };
test('kalan saniye bitince burnu tam ağacın yerindedir; geldiği yön Alaaddin tarafıdır; öteki tramvaylar yoktur', () => {
  const T = new T0(), S = new SonTramvay(T, YER); S.kal = 0; T.adim(0.03); assert.ok(Math.abs(S.uzak) < 0.1, '' + S.uzak); const t = S.t; assert.ok(t.b[0] < YER.x && Math.hypot(t.b[0] - YER.x, t.b[2] - YER.z) < 8); assert.ok(T.t.filter(q => q !== t).every(q => q.b[1] === -900));
  S.kal = 12; T.adim(0.03); assert.ok(S.uzak > 60 && S.uzak < 110, 'on iki saniye önce ' + S.uzak); assert.ok(t.b[2] > 0 && Math.sin(t.b[3]) > 0.9, 'doğuya bakar'); S.kal = 200; assert.ok(S.uzak > 700); const D = new Float32Array(24); S.farYaz(D, 8); assert.ok(D.every(Number.isFinite) && D[11] > 1); S.boz(); assert.equal(Object.hasOwn(T, 'adim'), false);
});
test('ray kapalıysa durur, kayıp gitmez; açılınca geçer', () => {
  const T = new T0(), S = new SonTramvay(T, YER); S.kal = 60; const dt = 1 / 30; let os = S.uzak, ov = 0, t = 0; for (; t < 120; t += dt) { S.adim(dt, { engel: true }); T.adim(dt); const v = (os - S.uzak) / dt; assert.ok(v > -1e-6 && v < 9.5, 'hız ' + v); assert.ok(ov - v < 2.4 * dt + 0.05, `ani fren ${(ov - v) / dt} an ${t}`); os = S.uzak; ov = v; } assert.ok(S.duruyor); assert.ok(Math.abs(S.uzak - 27) < 0.6, 'durduğu yer ' + S.uzak);
  for (t = 0; t < 40 && S.uzak > 0; t += dt) { S.adim(dt, {}); T.adim(dt); } assert.ok(t > 4 && t < 14, 'kalkış ' + t); assert.equal(dakika(200), 7); assert.equal(dakika(1), 1);
});
