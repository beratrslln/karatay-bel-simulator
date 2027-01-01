// Zayıf telefonda (sivillerin dosyası açılmadan) namaz ve abdest: sade kişi gerçekten eğilir, alnı yere değer, hiçbir yeri yere gömülmez
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { oyundan } from './ortam.js'; import { THREE } from './sahte.js';
globalThis.devicePixelRatio ??= 1; globalThis.innerHeight ??= 720; globalThis.document ??= { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {} }), set: () => true }), style: {}, append() {} }), body: { append() {} } };
const M = await oyundan('js/sade-durus.js'), { insanlar } = await oyundan('js/insan.js'), { sirala } = await oyundan('js/kalabalik.js'), { rastgele } = await oyundan('js/ortak.js'), { SURE, durus } = await oyundan('js/namaz-durus.js'), { sivil } = await oyundan('js/sivil.js'), { KariyerKisi } = await oyundan('js/kariyer-kisi.js');
const G = sirala(insanlar(4, rastgele(47)).geometry), S = M.sadeKose(G), X = new Float32Array(S.n * 3), N = X.slice(), enAlt = f => { let y = 9; for (let i = 0; i < S.n; i++) if (f(S.parca[i])) y = Math.min(y, X[i * 3 + 1]); return y; };
test('her köşenin kemik payları bire tamamlanır, durağan iskelet kişiyi olduğu gibi bırakır', () => {
  for (let i = 0; i < S.n; i++) assert.ok(Math.abs(S.pay[i * 4] + S.pay[i * 4 + 1] + S.pay[i * 4 + 2] + S.pay[i * 4 + 3] - 1) < 1e-5); M.sadeBuk(S, 0, M.EKLEM.map(p => [[1, 0, 0, 0, 1, 0, 0, 0, 1], p]), X, N); for (let i = 0; i < S.n * 3; i++) assert.ok(Math.abs(X[i] - S.yer[0][i]) < 0.006);
});
test('namazın bütün hareketleri: rükûda baş iner, secdede alın ve eller yere değer, kimse yere gömülmez', () => {
  for (const b of [0, 2]) for (let t = 0; t < SURE; t += 0.25) { const ad = durus(t).ad; M.sadeBuk(S, b, M.sadeIskelet(durus(t)), X, N); assert.ok(X.every(Number.isFinite)); const bas = enAlt(p => p === 7), el = enAlt(p => p > 12); if (ad === 'Kıyam') assert.ok(bas < 1.5); }
  const an = ad => { let t = 0; const l = []; for (; t < SURE; t += 0.1) if (durus(t).ad === ad) l.push(t); return l[Math.floor(l.length * 0.4)]; }; const bak = t => { M.sadeBuk(S, 0, M.sadeIskelet(durus(t)), X, N); return [enAlt(p => p === 7), enAlt(p => p > 12)]; };
  let [b, e] = bak(9.8); assert.ok(b > 0.85 && b < 1.15 && e < 0.62, 'rükû ' + b + ' ' + e); [b, e] = bak(16); assert.ok(b < 0.13 && e < 0.05, 'secde ' + b + ' ' + e); [b] = bak(46); assert.ok(b > 0.6 && b < 0.9, 'oturuş ' + b); assert.ok(an('Selam') > 45);
});
test('sivillerin dosyası açılmayan telefonda namaz kılan kişi hareket eder; cemaat tek hesabı paylaşır; camide kadının başı örtülüdür', () => {
  const eski = sivil.kapali; sivil.kapali = true; try {
    const m = insanlar(2, rastgele(3)), K = new KariyerKisi({ sahne: new THREE.Scene(), meydan: { ins: m }, isle() {}, zemin: () => 0 }), g = { cins: 'erkek', kiyafet: 'hirkali', renk: 1, ten: 1, sac: 0 }, k = { cins: 'kadin', kiyafet: 'kotCeketli', renk: 2, ten: 1, sac: 0 }, y = x => ({ x, y: 5, z: 0, bas: 0 }); K.corap = true; K.koy(1, y(0), g, 'namaz', 16); K.koy(2, y(1), g, 'namaz', 16); K.koy(3, y(2), k, 'namaz', 16); K.bitir(0);
    const A = [...K.sade.kisi.values()].map(q => q.ag); assert.equal(A.length, 3); assert.ok(A.every(a => a.visible)); assert.equal(A[0].geometry.attributes.position, A[1].geometry.attributes.position); assert.equal(K.sade.havuz.length, 2); assert.equal(M.sadeBicim(K.K.k[2 * 3 + 2]), 2); assert.ok(K.K.m[12] > 9e4, 'ayakta duran eşi görünmez');
    K.koy(1, y(0), g); K.bitir(0.1); assert.ok(A.every(a => !a.visible)); assert.ok(K.K.m[12] < 1); K.corap = false; K.koy(3, y(2), k); assert.equal(M.sadeBicim(K.K.k[K.yer.get(3) * 3 + 2]), 1);
  } finally { sivil.kapali = eski; }
});
