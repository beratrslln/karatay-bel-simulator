// Öteki oyuncular: jet yerleri, kumanda yüzeyleri, havuz, duman, kaza, yürüyen pilotun ayakları ve ad etiketleri. Tuval sahtedir, çizici yoktur.
import test from 'node:test'; import assert from 'node:assert/strict'; import { registerHooks } from 'node:module';
registerHooks({ resolve(ad, b, s) { return ad === 'three' ? { url: new URL('../public/vendor/three/three.module.js', import.meta.url).href, shortCircuit: true } : s(ad, b); } });
const g2 = () => new Proxy({}, { get: (h, a) => a in h ? h[a] : a === 'measureText' ? m => ({ width: String(m).length * 7 }) : /^create(Lin|Rad|Con|Pat)/.test(String(a)) ? () => ({ addColorStop() {} }) : /^(get|create)ImageData$/.test(String(a)) ? (x, y, w = x, h2 = y) => ({ width: w, height: h2, data: new Uint8ClampedArray(w * h2 * 4) }) : () => {}, set: (h, a, v) => { h[a] = v; return true; } });
globalThis.document ||= { createElement: () => ({ width: 0, height: 0, style: {}, getContext: g2 }) };
const THREE = await import('three'), { Oyuncular, oyuncuRengi, jetDurus } = await import('../public/js/oyuncular.js'), { Pilot, pilotHazirla } = await import('../public/js/insan.js'), { jetKur } = await import('../public/js/jet.js'), { RENKLER, KISI } = await import('../public/js/oda-paket.js');
const kam = new THREE.PerspectiveCamera(62, 16 / 9, 1, 1e5), dt = 1 / 60, PI = Math.PI;
const oyuncu = (no, ek = {}) => ({ no, ad: 'Oyuncu ' + no, renk: (no - 1) % 8, bekliyor: false, jet: { x: no * 40, y: 500, z: -60, q: [0, 0, 0, 1], hx: 0, hy: 0, hz: -200, devir: 0.8, ay: 0, takim: 0, duman: false, yerde: false, askida: false, kaza: false }, yaya: null, yas: 100, ...ek });
const sahne = new THREE.Scene(), jet = jetKur({ no: 1 }); sahne.add(jet.grup); const islenen = [], O = new Oyuncular({ sahne, isle: a => islenen.push(a) }), D = { n: 0, renk: new Set(), patla: [], ekle(p, r) { this.n++; this.renk.add(r); assert.ok(Number.isFinite(p.x + p.y + p.z)); }, patlat(p) { this.patla.push(p.clone()); } }, o = { gece: 0, zaman: 0, duman: D };
const kos = (liste, n = 1, on) => { for (let i = 0; i < n; i++) { on?.(i); o.zaman += dt; O.guncelle(liste, kam, dt, o); } }, yuva = no => O.olan.get(no);

test('jet verilen yere ve yöne konur, kendi jetiyle aynı ağı paylaşır', () => {
  kam.position.set(0, 500, 0);
  const a = oyuncu(2), b = oyuncu(3), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.2, 1, -0.4)); a.jet.q = q.toArray(); kos([a, b], 3);
  assert.equal(O.jetler.length, 2); const y = yuva(2); assert.deepEqual(y.grup.position.toArray(), [80, 500, -60]); assert.ok(y.grup.quaternion.angleTo(q) < 1e-6); assert.ok(y.yakin.visible && !y.uzak.visible);
  const kendi = jet.grup.children.find(c => c.isSkinnedMesh && c.name === 'govde'); assert.equal(y.yakin.geometry, kendi.geometry); assert.equal(yuva(3).yakin.geometry, kendi.geometry); assert.equal(y.uzak.geometry, yuva(3).uzak.geometry); assert.notEqual(y.yakin.skeleton, kendi.skeleton);
  assert.equal(y.u.oRenk.value.getHexString(), new THREE.Color(RENKLER[1]).getHexString()); assert.equal(kendi.material.name, 'jet-boya', 'kendi jetinin boyası değişmez');
});
test('kemik duruşu jet.js ile aynıdır', () => {
  const kendi = jet.grup.children.find(c => c.isSkinnedMesh && c.name === 'govde'), d = { gaz: 0.3, artYakici: 0.6, yatis: 0.7, burun: -0.4, sapma: 0.5, takim: 0.6, fren: 0.8, flap: 1, hizKmh: 300, irtifaM: 100, yerde: false }; for (let i = 0; i < 900; i++) jet.guncelle(d, dt); kendi.skeleton.bones[0].updateMatrixWorld(true);
  const k = yuva(2).yakin.skeleton.bones; jetDurus(k, { yatis: 0.7, burun: -0.4, sapma: 0.5, takim: 0.6, fren: 0.8, flap: 1, lule: 0.6, teker: 0 });
  kendi.skeleton.bones.forEach((b, i) => { if (i === 14) return; const fark = Math.max(...b.matrixWorld.elements.map((v, j) => Math.abs(v - k[i].matrixWorld.elements[j]))); assert.ok(fark < 0.03, `kemik ${i}: ${fark.toFixed(3)}`); });
});
test('kumanda yüzeyleri dönüşten, takım durumdan gelir', () => {
  const a = oyuncu(2), q = new THREE.Quaternion(), d = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -2 * dt); a.jet.takim = 1; kos([a], 40, () => { q.multiply(d); a.jet.q = q.toArray(); a.jet.z -= 200 * dt; });
  const y = yuva(2).y; assert.ok(y.yatis > 0.6, 'sağa yatış ' + y.yatis); assert.ok(y.takim > 0.95); assert.ok(Math.abs(y.burun) < 0.1); assert.ok(y.flap > 0.5);
});
test('uzaktaki jet yalın ağa geçer, çıkan oyuncunun yeri havuza döner', () => {
  const a = oyuncu(2), b = oyuncu(3); a.jet.x = 4000; kos([a, b], 3); assert.ok(yuva(2).uzak.visible && !yuva(2).yakin.visible); const y = yuva(3), n = O.yuvalar.length;
  kos([a], 1); assert.equal(O.jetler.length, 1); assert.ok(!y.grup.visible); assert.ok(O.bos.includes(y)); kos([a, oyuncu(5), oyuncu(6), oyuncu(7), oyuncu(8), oyuncu(4), oyuncu(3)], 6); assert.equal(O.jetler.length, KISI - 1); assert.ok(O.yuvalar.length === KISI - 1 && O.yuvalar.length >= n); assert.equal(new Set([...O.olan.values()]).size, 7);
  kos([a], 1); assert.equal(O.bos.length, KISI - 2); const ag = islenen.length; kos([a, oyuncu(6)], 30); assert.equal(islenen.length, ag, 'yeni oyuncu için bir şey kurulmaz');
});
test('birikim yuvaları: aynı yerdeki jet değişirken bir kare boş kalır', () => {
  O.temizle(); const l = [2, 3, 4, 5, 6, 7].map(n => oyuncu(n)); let once = [...O.izlenen]; for (let i = 0; i < 80; i++) { l.forEach((p, j) => { p.jet.x = 60 + 500 * (1 + Math.sin(i * 0.12 + j * 1.3)); }); kos(l); O.izlenen.forEach((g, k) => assert.ok(!g || !once[k] || g === once[k], 'araya boş kare girer')); assert.equal(new Set(O.izlenen.filter(Boolean)).size, O.izlenen.filter(Boolean).length); once = [...O.izlenen]; } assert.ok(once.filter(Boolean).length >= 3);
});
test('duman oyuncu renginde ve beyaz, kazada bir kez patlar', () => {
  O.temizle(); const a = oyuncu(4); a.jet.duman = true; D.n = 0; D.renk.clear(); kos([a], 400, () => { a.jet.z -= 200 * dt; }); assert.ok(D.n > 300 && D.n < 460, 'parça ' + D.n); assert.deepEqual([...D.renk].sort(), ['#ffffff', oyuncuRengi(3)].sort());
  const n = D.n; a.jet.x += 5000; kos([a], 1); assert.ok(D.n - n < 3, 'sıçramada duman dizilmez'); a.jet.kaza = true; kos([a], 20); assert.equal(D.patla.length, 1); assert.ok(!yuva(4).grup.visible); assert.equal(O.jetler.length, 0); a.jet.kaza = false; kos([a], 2); assert.ok(yuva(4).grup.visible); a.jet.kaza = true; kos([a], 2); assert.equal(D.patla.length, 2);
  const b = oyuncu(6); b.jet.kaza = true; kos([a, b], 3); assert.equal(D.patla.length, 2, 'odaya girince eski kaza patlamaz');
});
test('bekleyen oyuncu solar, dönünce belirginleşir', () => { O.temizle(); const a = oyuncu(2); kos([a], 5); assert.equal(yuva(2).u.oSoluk.value, 1); a.bekliyor = true; kos([a], 120); assert.ok(yuva(2).u.oSoluk.value < 0.52); a.bekliyor = false; kos([a], 120); assert.ok(yuva(2).u.oSoluk.value > 0.98); });
test('yürüyen pilot: ayağı kaymaz, boyu bozulmaz, inince gizlenir', async () => {
  await pilotHazirla(1e9); O.temizle(); kam.position.set(0, 3, 8); const a = oyuncu(2, { yaya: { x: 5, y: 2, z: 0, bas: 0, egim: 0, surat: 0, kos: false, yerde: true } }); kos([a], 3); const y = yuva(2), P = y.pilot; assert.ok(P.grup.visible && y.leke.visible); assert.equal(y.u.oBos.value, 1); assert.deepEqual(P.grup.position.toArray(), [5, 2, 0]);
  for (const v of [1.4, 2.7, 7.2]) for (const yon of [0, 0.9, PI / 2, PI]) {
    let kayma = 0, enAlt = 9, adim = 0; a.yaya.surat = v; const ayak = [0, 1].map(() => null); kos([a], 150, () => { a.yaya.x += Math.sin(yon) * v * dt; a.yaya.z -= Math.cos(yon) * v * dt; }); kos([a], 120, i => {
      if (i) P.ayak.forEach((f, j) => { if (f.basili && ayak[j]) kayma = Math.max(kayma, Math.hypot(f.x - ayak[j][0], f.z - ayak[j][1])); if (f.basili && !ayak[j]) adim++; ayak[j] = f.basili ? [f.x, f.z] : null; }); a.yaya.x += Math.sin(yon) * v * dt; a.yaya.z -= Math.cos(yon) * v * dt;
      for (const b of P.k) { const e = b.matrixWorld.elements; assert.ok(e.every(Number.isFinite)); enAlt = Math.min(enAlt, e[13]); assert.ok(e[13] < 1.9 && e[13] > -0.03, 'kemik yüksekliği ' + e[13]); } });
    assert.equal(kayma, 0, `kayma ${v} ${yon}`); assert.ok(adim >= 2, `adım ${v} ${yon}: ${adim}`);
  }
  a.yaya.surat = 0; kos([a], 90); assert.ok(P.ayak.every(f => f.basili), 'durunca iki ayak yerde'); a.yaya.egim = 0.7; kos([a], 60); const bas = new THREE.Vector3(0, 0, -1).transformDirection(P.k[4].matrixWorld); assert.ok(bas.y > 0.4, 'başını kaldırır ' + bas.y);
  a.yaya.egim = 0; a.yaya.yerde = false; kos([a], 24, i => { a.yaya.y = 2 + 5.4 * (i + 1) * dt - 8.5 * ((i + 1) * dt) ** 2; }); assert.ok(P.hava > 0.9 && P.k[13].matrixWorld.elements[13] > 0.16, 'bacaklar toplanır'); a.yaya = null; kos([a], 1); assert.ok(!P.grup.visible && !y.leke.visible); assert.equal(y.u.oBos.value, 0);
});
test('hız kodu yürüyenin yönünü taşır', () => { const p = new Pilot(), d = { x: 0, y: 0, z: 0, bas: 0, egim: 0, surat: 5, yerde: true }; for (let i = 0; i < 60; i++) { d.x += 5 * dt; p.guncelle(d, dt); } const k = p.u.oHiz.value; assert.equal(Math.floor((k - 2) / 32), 0); assert.equal((k - 2) % 32, 4); });
test('temizlenince sahnede görünen kalmaz', () => { O.temizle(); assert.equal(O.jetler.length, 0); assert.equal(O.bos.length, KISI - 1); for (const y of O.yuvalar) assert.ok(!y.grup.visible && !y.pilot.grup.visible && !y.leke.visible); });
test('haritada oyuncular oynadıkça çizilir, işaretine dokununca seçilir', async () => {
  Object.assign(globalThis, { innerWidth: 844, innerHeight: 390, devicePixelRatio: 1 }); const { HaritaEkrani } = await import('../public/js/harita.js'), dinle = {}, say = { kopya: 0, ad: [] }, t = { style: {}, focus() {}, setPointerCapture() {}, addEventListener: (a, f) => { dinle[a] = f; }, getContext: () => new Proxy(g2(), { get: (h, a) => a === 'drawImage' ? () => say.kopya++ : a === 'fillText' ? m => say.ad.push(m) : h[a] }) };
  const H = new HaritaEkrani({ hidden: true, querySelector: () => t }, { al: () => new Promise(() => {}), resim: {}, sinir: [-8000, -8000, 8000, 8000], pistler: [], yapilar: [] }), a = oyuncu(2), b = oyuncu(3, { yaya: { x: -900, y: 0, z: 300, bas: 1, egim: 0, surat: 0, yerde: true } }); let secilen = 0; H.oyuncuSec = no => { secilen = no; };
  a.jet.x = 200; a.jet.z = 0; H.ac({ ucak: { x: 0, z: 0, bas: 0 } }); H.ciz(); const ilk = say.kopya; H.ciz(); assert.equal(say.kopya, ilk, 'oyuncu yokken boşuna çizilmez'); H.oyuncular = [a, b]; H.ciz(); assert.deepEqual(say.ad.slice(-2), ['Oyuncu 2', 'Oyuncu 3']); const n = say.kopya; H.ciz(); assert.equal(say.kopya, n, 'kıpırdamayan yeniden çizilmez'); a.jet.x = 420; H.ciz(); assert.equal(say.kopya, n + 1);
  const bas = (x, z) => { const e = { pointerId: 1, pointerType: 'touch', clientX: (x - H.x) * H.o + 422, clientY: (z - H.z) * H.o + 195 }; dinle.pointerdown(e); dinle.pointerup(e); }; bas(-890, 310); assert.equal(secilen, 3); assert.equal(H.nokta, null); bas(420, 0); assert.equal(secilen, 2); bas(-200, -700); assert.equal(secilen, 2); assert.ok(H.nokta, 'boş yere iğne dikilir');
  a.jet.kaza = true; say.ad.length = 0; H.ciz(); assert.ok(!say.ad.includes('Oyuncu 2')); H.oyuncular = []; H.ciz(); H.kapat();
});
test('hazirla bütün yerleri kurar, çizim hedefini geri koyar', async () => {
  const s = new THREE.Scene(), Y = new Oyuncular({ sahne: s, jet }); let derle = 0, hedef = 'eski'; const c = { getRenderTarget: () => hedef, setRenderTarget: h => { hedef = h; }, compileAsync: async () => { derle++; assert.equal(hedef, 'A'); } }; await Y.hazirla(c, kam, 'A'); assert.equal(Y.yuvalar.length, KISI - 1); assert.equal(Y.bos.length, KISI - 1); assert.equal(derle, 4); assert.equal(hedef, 'eski'); await Y.hazirla(); assert.equal(Y.yuvalar.length, KISI - 1);
  const gor = () => Y.yuvalar.flatMap(y => [y.grup, y.pilot.grup, y.leke]).filter(g => g.visible), cizilen = new Set(); for (let i = 0; i < 16; i++) { Y.guncelle([], kam, dt, {}); for (const g of gor()) { cizilen.add(g.name.replace(/-.*/, '')); assert.ok(g.scale.x < 0.01 || g.name === 'leke' && g.children.every(m => m.scale.x < 0.01)); } } assert.deepEqual([...cizilen].sort(), ['jet', 'leke', 'pilot']); assert.equal(gor().length, 0, 'ısınma bitince görünen kalmaz');
  Y.isinma = 0; Y.guncelle([], kam, dt, {}); Y.guncelle([2, 3, 4, 5, 6, 7, 8].map(n => oyuncu(n)), kam, dt, {}); for (const y of Y.yuvalar) assert.ok(y.grup.scale.x === 1 && y.grup.visible && !y.pilot.grup.visible);
});
