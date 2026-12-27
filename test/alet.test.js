// Aletlerin hesabı: vida, parke taşı, testere, vinçteki yük. Doğru oynayan başarır, acele eden bedelini öder, hiçbir durum çıkmaza girmez.
import test from 'node:test'; import assert from 'node:assert/strict'; import { bizden } from './ortam.js';
const { Vida, Tas, TAM } = await bizden('js/hikaye/alet/vida.js'), { Kesim } = await bizden('js/hikaye/alet/testere.js'), { Yuk, agirlik, egim, DENGE } = await bizden('js/hikaye/alet/yuk.js'), { Yuzey } = await bizden('js/hikaye/alet/yuzey.js'), THREE = await import('three');
const DT = 1 / 60;
test('vida: aralıkta bırakan tam oturtur, bırakmayan çatlatır, erken bırakan sürdürür', () => {
  for (const sert of [0.8, 1, 1.35, 1.6]) {
    let v = new Vida({ sert }), t = 0, tam = 0, bas = 0; while (!v.bitti && t < 12) { const b = !(v.boy >= 1 && v.tork > (TAM[0] + TAM[1]) / 2 - 0.05); v.adim(DT, b); t += DT; if (v.boy >= 1 && v.tork >= TAM[0] && v.tork <= TAM[1]) tam += DT; } assert.equal(v.bitti, 'tam'); assert.ok(t > 1.2 && t < 4, 'süre ' + t);
    v = new Vida({ sert }); t = 0; let ilk = 0, son = 0; while (!v.bitti && t < 12) { v.adim(DT, true); t += DT; if (v.tork >= TAM[0] && !ilk) ilk = t; if (v.tork <= TAM[1]) son = t; } assert.equal(v.bitti, 'catladi'); assert.ok(son - ilk > 0.16 && son - ilk < 0.8, `aralık ${son - ilk} sert ${sert}`); bas++;
    v = new Vida({ sert }); while (v.boy < 1) v.adim(DT, true); v.adim(DT, true); assert.equal(v.adim(DT, false), 'gevsek'); assert.equal(v.bitti, ''); void tam; void bas;
  }
  const v = new Vida({ ters: true }); let t = 0; while (!v.bitti && t < 9) { v.adim(DT, true); t += DT; } assert.equal(v.bitti, 'cikti'); assert.ok(t < 2.2);
});
test('taş: yanlış yönde sığmaz, kumsuz çöker, yüksek köşesine vurulunca oturur', () => {
  let t = new Tas({ yon: 1 }); assert.equal(t.birak(), 'sigmaz'); t.cevir(); assert.equal(t.birak(), 'oturdu');
  t = new Tas({ yon: 0, kum: -0.03 }); assert.equal(t.birak(), 'cokuk'); let s = 0; while (!t.kumDok(DT)) s += DT; assert.ok(s > 0.6 && s < 2.5, 'kum ' + s); assert.equal(t.birak(), 'oturdu');
  for (const egri of [[0.05, -0.03], [-0.06, 0.05], [0.02, 0.07], [0, 0]]) { t = new Tas({ egri }); t.birak(); let n = 0; while (!t.bitti && n < 30) { t.vur(Math.abs(t.ez) > 0.012 ? Math.sign(t.ez) * 0.8 : 0, Math.abs(t.ex) > 0.012 ? -Math.sign(t.ex) * 0.8 : 0); n++; for (let i = 0; i < 20; i++) t.adim(DT); } assert.ok(t.bitti && n <= 9, `vuruş ${n}`); }
  t = new Tas({}); t.birak(); for (let i = 0; i < 40; i++) { t.vur(1, 1); t.adim(0.3); } assert.ok(!t.bitti, 'hep aynı köşeye vuran düzeltemez'); for (let n = 0; n < 40 && !t.bitti; n++) { t.vur(Math.sign(t.ez) * Math.min(1, Math.abs(t.ez) / 0.03), -Math.sign(t.ex) * Math.min(1, Math.abs(t.ex) / 0.03)); t.adim(0.3); } assert.ok(t.bitti, 'geri dönülebilir');
});
const kes = (o, f) => { const k = new Kesim(o); let t = 0; while (!k.bitti && t < 90) { const [b, y] = f(k, t); k.adim(DT, b, y, 0.6); t += DT; } return { k, t }; };
test('testere: iyi el hızlı keser, gözü kapalı basan takılır ama yine keser', () => {
  for (const [kalin, agir] of [[0.09, 0.2], [0.11, 0.4], [0.12, 0.5], [0.135, 0.65]]) for (const tohum of [1, 2, 3, 4]) {
    const iyi = kes({ kalin, agir, tohum }, k => [!k.takili && k.devir > 0.4, Math.max(-1, Math.min(1, -k.sapma * 8))]), kor = kes({ kalin, agir, tohum }, k => [k.takili ? false : true, 0]), inat = kes({ kalin, agir, tohum }, (k, t) => [t % 3 < 2.4, 0]);
    assert.ok(iyi.k.bitti && iyi.t < 16, `iyi ${iyi.t} ${kalin}`); assert.ok(iyi.k.takilma <= 1, 'iyi el takıldı ' + iyi.k.takilma); assert.ok(kor.k.bitti && kor.t >= iyi.t * 0.95, `kör ${kor.t} iyi ${iyi.t}`); assert.ok(inat.k.bitti, 'inat eden de keser');
  }
  const z = kes({ kalin: 0.16, agir: 1, tohum: 2 }, k => [!k.takili, 0]); assert.ok(z.k.takilma > 0, 'kalın dal gözü kapalı kesilince takılır');
});
test('testere: takılınca bırakmadan kurtulmaz, bırakınca kurtulur', () => { const k = new Kesim({ kalin: 0.17, agir: 1, tohum: 2 }); k.aci = 0.6; let t = 0; while (!k.takili && t < 20) { k.adim(DT, true, 1); t += DT; } assert.ok(k.takili); const d = k.d; for (let i = 0; i < 300; i++) k.adim(DT, true, 0); assert.ok(k.takili && k.d === d); let s = 0; while (k.takili && s < 5) { k.adim(DT, false, 0); s += DT; } assert.ok(!k.takili && s < 2.5, '' + s); });
test('yük: ağırlık merkezinden bağlanan düz kalkar, uzağından bağlanan yatar; kesilmeyen dal merkezi kaydırır', () => {
  const m = agirlik(300, 0.35); assert.equal(m, 0.35); assert.ok(agirlik(300, 0.35, [[-2.4, 9], [-2, 8]]) < m - 0.1); assert.ok(Math.abs(egim(m, m)) < 1e-9); assert.ok(Math.abs(egim(m + DENGE, m)) < 0.28); assert.ok(egim(m - 1, m) > 0.6 - 1e-9 && egim(m + 1, m) < -0.6 + 1e-9);
});
test('sarkaç: kanca durunca söner, ters yöne kısa hareket salınımı azaltır, büyük adımda patlamaz', () => {
  for (const dt of [1 / 120, 1 / 60, 1 / 30, 1 / 12]) { const y = new Yuk({ boy: 2.5 }); y.havada = true; let x = 0, t = 0; for (; t < 2; t += dt) { x += 0.8 * dt; y.adim(dt, x, 0, 2.5); } const en = y.salinim; assert.ok(Number.isFinite(en) && en < 1.2, 'salınım ' + en); let m = 0; for (; t < 42; t += dt) { y.adim(dt, x, 0, 2.5); if (t < 6) m = Math.max(m, y.salinim); } assert.ok(m > 0.12 && m < 1.4, 'durunca sallanır ' + m); assert.ok(y.salinim < 0.06, 'söner ' + y.salinim); }
  const y = new Yuk({ boy: 2 }); y.havada = false; for (let i = 0; i < 100; i++) y.adim(DT, i * 0.1, 0, 2); assert.equal(y.salinim, 0);
});

test('oyunun zemini çizilen yüzü veriyorsa Yuzey karışmaz, vermiyorsa bağlar ve geri bırakır', () => {
  const yol = new THREE.Mesh(new THREE.PlaneGeometry(20, 20).rotateX(-Math.PI / 2)); yol.position.y = 0.25; const grup = new THREE.Group(); grup.add(yol);
  const ham = () => 0, d = { zemin: ham, yaya: { zemin: ham }, oyuncu: { zemin: ham }, sehir: { grup } }, a = new Yuzey(d, 0, 0, 12).bagla(d);
  assert.ok(Math.abs(d.zemin(1, 1) - 0.25) < 1e-6 && d.zemin.yuzey && d.yaya.zemin === d.zemin); assert.equal(d.zemin(11.5, 11.5), 0); a.birak(); assert.equal(d.zemin, ham); assert.equal(d.yaya.zemin, ham);
  const hazir = () => 0.3; hazir.yol = true; const e = { zemin: hazir, yaya: { zemin: hazir }, sehir: { grup } }, b = new Yuzey(e, 0, 0, 12).bagla(e); assert.equal(e.zemin, hazir); assert.equal(b.say, 0); b.birak(); assert.equal(e.yaya.zemin, hazir);
});
const { yaklas } = await bizden('js/hikaye/alet/yaklas.js');
test('işe yanaşan kişi ışınlanmaz: adım adım gelir, döner; eller ve alet varmadan işe başlamaz', () => {
  for (const [x, z, bas] of [[1.2, 0.8, 0.4], [0.3, -0.9, 3.0], [0.02, 0.01, 0.02]]) {
    const durus = [], d = { zemin: () => 0, isci: { durus(a) { durus.push(a); return this; } }, oyuncu: { x: 0, z: 0, don: 0, is(m) { this.mod = m; } } }; let her = 0, vardi = 0; const s = yaklas(d, { durus: 'it', yer: () => ({ x, y: 0, z, bas }), her: () => { her++; } }, { varinca: () => { vardi++; assert.equal(her, 0); } }); let px = 0, pz = 0, pb = 0, t = 0;
    while (!s.vardi && t < 4) { const y = d.oyuncu.mod.yer(1 / 30); d.oyuncu.mod.her(1 / 30, {}); assert.ok(Math.hypot(y.x - px, y.z - pz) < 0.075, 'sıçradı ' + Math.hypot(y.x - px, y.z - pz)); assert.ok(Math.abs(y.bas - pb) < 0.2); px = y.x; pz = y.z; pb = y.bas; t += 1 / 30; } assert.ok(s.vardi && vardi === 1 && t < 2.3, 'süre ' + t); const y = d.oyuncu.mod.yer(1 / 30); assert.ok(y.x === x && y.z === z && y.bas === bas); const y2 = d.oyuncu.mod.yer(); assert.ok(y2.x === x); d.oyuncu.mod.her(1 / 30, {}); assert.ok(her > 0); if (t > 0) assert.equal(durus.at(-1), 'it');
  }
});
