// Seçilebilen uçaklar: liste, model arayüzü, çizim yükü, uçuş özellikleri, ağda tür. Tuval sahtedir, çizici yoktur.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import { registerHooks } from 'node:module';
registerHooks({ resolve(ad, b, s) { return ad === 'three' ? { url: new URL('../public/vendor/three/three.module.js', import.meta.url).href, shortCircuit: true } : s(ad, b); } });
const g2 = () => new Proxy({}, { get: (h, a) => a in h ? h[a] : a === 'measureText' ? m => ({ width: String(m).length * 7 }) : /^create(Lin|Rad|Con|Pat)/.test(String(a)) ? () => ({ addColorStop() {} }) : /^(get|create)ImageData$/.test(String(a)) ? (x, y, w = x, h2 = y) => ({ width: w, height: h2, data: new Uint8ClampedArray(w * h2 * 4) }) : () => {}, set: (h, a, v) => { h[a] = v; return true; } });
globalThis.document ||= { createElement: () => ({ width: 0, height: 0, style: {}, getContext: g2 }) };
const THREE = await import('three'), { UCAK, ucakBul, ucakKur } = await import('../public/js/ucaklar.js'), { Ucus, UCUS_TURU } = await import('../public/js/ucus.js'), { otopilot } = await import('../public/js/otopilot.js'), { durumYaz, durumOku } = await import('../public/js/oda-paket.js'), { Oyuncular } = await import('../public/js/oyuncular.js');
const oku = a => readFileSync(new URL('../public/js/' + a, import.meta.url), 'utf8'), sin = (v, a, b) => Math.min(b, Math.max(a, v)), dt = 1 / 60;
const yuk = kok => { let ucgen = 0, cizim = 0; kok.traverse(o => { if (!o.isMesh) return; const g = o.geometry; ucgen += (g.index ? g.index.count : g.attributes.position.count) / 3; cizim++; }); return { ucgen, cizim }; };
const TAM = {}, SADE = {}; for (const u of UCAK) { TAM[u.ad] = await ucakKur(u.ad); SADE[u.ad] = await ucakKur(u.ad, { sade: true }); }
const TURLER = [...new Set(UCAK.map(u => u.tur))], yap = (tur, o) => { const u = UCAK.find(q => q.tur === tur); return new Ucus({ zemin: () => 0, pist: () => true, tekerY: TAM[u.ad].izler.tekerY, tur, ...o }); };

test('liste: ilk uçak NF-5, adlar tek, yazılar kısa, gerçek marka yok', () => {
  assert.equal(UCAK[0].ad, 'nf5'); assert.equal(UCAK.length, 4); assert.equal(new Set(UCAK.map(u => u.ad)).size, 4); assert.equal(new Set(UCAK.map(u => u.isim)).size, 4);
  for (const u of UCAK) { assert.ok(u.isim && u.hiz && u.metin.length <= 60, u.ad + ' ' + u.metin.length); assert.ok(UCUS_TURU[u.tur], u.tur); assert.doesNotMatch(u.isim + u.metin, /boeing|airbus|thy|turkish airlines|pegasus|embraer|cessna|pilatus|hürkuş/i); }
  assert.equal(ucakBul('olmayan'), UCAK[0]);
});
test('modeller seçilmeden inmez', () => { const l = oku('ucaklar.js'); assert.doesNotMatch(l, /^\s*import .* from/m); assert.doesNotMatch(l, /document|window/); for (const d of ['oyun.js', 'oyuncular.js']) assert.doesNotMatch(oku(d), /from '\.\/ucak-/, d); });
test('her uçak jetKur ile aynı arayüzü verir', () => {
  for (const u of UCAK) for (const j of [TAM[u.ad], SADE[u.ad]]) {
    assert.ok(j.grup.isObject3D && j.goz.isVector3 && typeof j.guncelle === 'function', u.ad); assert.ok('kokpit' in j); assert.equal(j.izler.kanatUcu.length, 2); assert.ok(j.izler.duman.isVector3 && j.izler.tekerY < -1); assert.ok(j.grup.getObjectByName('govde')?.isMesh, u.ad + ' gövde ağı');
    for (let i = 0; i < 30; i++) j.guncelle({ gaz: 0.8, artYakici: 0, yatis: 0.5, burun: 0.2, sapma: 0.1, takim: 0.5, fren: 0, flap: 1, hizKmh: 300, kmh: 300, irtifaM: 100, yerde: false, gece: 0.5, zaman: i * dt }, dt);
    j.grup.traverse(o => { if (o.isSkinnedMesh) for (const b of o.skeleton.bones) assert.ok(b.matrix.elements.every(Number.isFinite), u.ad); }); if (u.ad !== 'nf5') assert.equal(typeof j.birak, 'function');
  }
});
test('çizim yükü NF-5 aşılmaz; sade modeller çok hafiftir', () => {
  const n = yuk(TAM.nf5.grup), s = yuk(SADE.nf5.grup); for (const u of UCAK) { const a = yuk(TAM[u.ad].grup), b = yuk(SADE[u.ad].grup); assert.ok(a.ucgen <= n.ucgen && a.cizim <= n.cizim, `${u.ad} ${a.ucgen}/${a.cizim}`); assert.ok(b.ucgen <= s.ucgen * 1.2 && b.cizim <= n.cizim, `${u.ad} sade ${b.ucgen}/${b.cizim}`); }
});
test('tekerler yere değer, model gövde yarıçapına sığar', () => {
  for (const u of UCAK) { const j = TAM[u.ad]; j.guncelle({ gaz: 0, takim: 1, yerde: true, flap: 0, kmh: 0, hizKmh: 0 }, 0.1); const k = new THREE.Box3().setFromObject(j.grup.getObjectByName('govde'), true); assert.ok(Math.abs(k.min.y - j.izler.tekerY) < 0.25, `${u.ad} alt ${k.min.y} teker ${j.izler.tekerY}`); if (u.cap) assert.ok(Math.max(k.max.x, -k.min.x, k.max.z, -k.min.z) <= u.cap, u.ad); }
});

for (const tur of TURLER) {
  const ol = UCUS_TURU[tur].ol;
  test(tur + ': pistten kalkar ve tırmanır', () => { for (const kolay of [true, false]) { const u = yap(tur).yerlestir(0, 0, 0, 0, 0, { yerde: true, takim: 1, gaz: 0.1 }); let t = 0; while (u.yerde && t < 90) { u.adim(dt, { gaz: 1, artYakici: true, takim: 1, flap: 1, burun: u.kmh > 230 * ol ? 0.7 : 0, kolay }); t += dt; } assert.ok(!u.yerde && !u.kaza, 'yerde kaldı ' + u.kmh); assert.ok(-u.konum.z < 2200, 'pist yolu ' + -u.konum.z); for (let i = 0; i < 2400; i++) u.adim(dt, { gaz: 1, takim: u.irtifa < 20 ? 1 : 0, flap: u.irtifa < 150 ? 1 : 0, burun: sin((10 - u.acilar.yunus) * 0.08, -0.5, 0.6), kolay }); assert.ok(!u.kaza && u.irtifa > 250, 'tırmanmadı ' + u.irtifa); } });
  test(tur + ': kolay kumandada gaz açılınca kendiliğinden kalkar', () => { const u = yap(tur).yerlestir(0, 0, 0, 15, 0, { yerde: true, takim: 1, gaz: 0.05 }); for (let i = 0; i < 2700; i++) u.adim(dt, { rahat: true, kolay: true, gaz: 1, takim: 1, flap: 1 }); assert.ok(!u.kaza && u.kalkti && u.irtifa > 25, 'kalkmadı ' + u.irtifa + ' ' + u.kmh); });
  test(tur + ': eller boşken sabit irtifada kalır', () => { const u = yap(tur).yerlestir(0, 900, 0, 0, 190 * ol); for (let i = 0; i < 1200; i++) u.adim(dt, { gaz: 0.75, kolay: true }); assert.ok(!u.kaza && Math.abs(u.konum.y - 900) < 60, 'irtifa ' + u.konum.y); });
  test(tur + ': durma hızı makul', () => { const u = yap(tur).yerlestir(0, 2500, 0, 0, 120 * ol); let v = 0; for (let i = 0; i < 12000 && !v; i++) { u.adim(dt, { gaz: 0, burun: sin(-u.hiz.y * 0.12, -0.5, 1) }); if (u.tutunma > 1.02) v = u.kmh; } const [a, b] = { jet: [210, 290], yolcu: [240, 330], egitim: [130, 200] }[tur]; assert.ok(v > a && v < b, 'durma ' + v); });
  test(tur + ': iner ve frenle durur', () => { const u = yap(tur).yerlestir(0, 40, 0, 0, tur === 'egitim' ? 50 : 78, { takim: 1 }); u.flap = 1; let t = 0; while (!u.yerde && !u.kaza && t < 120) { u.adim(dt, { gaz: tur === 'yolcu' ? 0.5 : 0.42, takim: 1, flap: 1, burun: sin((-2.4 - Math.max(0, u.irtifa - 8) * 0.03 - u.hiz.y) * 0.25, -0.5, 0.9), kolay: true }); t += dt; } assert.ok(u.yerde && !u.kaza, 'inemedi ' + u.kaza); for (let i = 0; i < 5400 && u.kmh > 3; i++) u.adim(dt, { gaz: 0, takim: 1, fren: 1 }); assert.ok(!u.kaza && u.kmh <= 3, 'durmadı ' + u.kmh); });
  test(tur + ': otopilot hedefe varır', () => { for (const rahat of [true, false]) { const v = rahat ? 76 : 150, u = yap(tur).yerlestir(0, 500, 0, 0, v * ol), k = { rahat }, w = { x: 3000, y: 600, z: -4000 }; let en = 1e9; for (let i = 0; i < 9000 && en > 180; i++) { otopilot(u, w, v, k); u.adim(dt, k); en = Math.min(en, Math.hypot(u.konum.x - w.x, u.konum.z - w.z)); } assert.ok(!u.kaza && en <= 180, `rahat ${rahat} uzak ${en}`); } });
}
test('yolcu uçağı ağır döner, eğitim uçağı jetten yavaş uçar ve kısa pistten kalkar', () => {
  const don = tur => { const u = yap(tur).yerlestir(0, 1500, 0, 0, 150 * UCUS_TURU[tur].ol); let t = 0; while (t < 60 && !(u.acilar.bas > 90 && u.acilar.bas < 180)) { u.adim(dt, { gaz: 0.9, kolay: true, yatis: u.acilar.yatis < 45 ? 0.8 : 0, burun: 0.1 }); t += dt; } return t; }; const a = TURLER.map(don); assert.ok(a[1] > a[0] * 1.3 && a[2] < a[1] * 0.6, a.map(v => v.toFixed(1)).join(' '));
  const en = tur => { const u = yap(tur).yerlestir(0, 1500, 0, 0, 190 * UCUS_TURU[tur].ol); for (let i = 0; i < 9000; i++) u.adim(dt, { gaz: 1, artYakici: true, kolay: true }); return u.kmh; }, h = TURLER.map(en); assert.ok(h[0] > 1100 && h[1] > 820 && h[1] < 980 && h[2] > 480 && h[2] < 620, h.map(Math.round).join(' '));
});
test('tür uçarken değişir, NF-5 ayarı aynen geri gelir', () => { const a = yap('jet').yerlestir(0, 900, 0, 0, 190), b = yap('jet').yerlestir(0, 900, 0, 0, 190); a.turAyarla('yolcu', -3.3); a.turAyarla('jet', b.tekerY); for (let i = 0; i < 900; i++) { const k = { gaz: 0.8, yatis: Math.sin(i / 90), burun: 0.2, kolay: i > 400 }; a.adim(dt, k); b.adim(dt, { ...k }); } assert.deepEqual(a.konum.toArray(), b.konum.toArray()); assert.equal(a.olcekle(150), 150); });

const durum = (ucak, q = [0.1, -0.7, 0.2, 0.67]) => ({ z: 5, bekliyor: false, jet: { x: 10, y: 500, z: -60, q, hx: 0, hy: 0, hz: -150, devir: 0.8, ay: 0, takim: 0, duman: false, yerde: false, askida: false, kaza: false, ...(ucak === undefined ? {} : { ucak }) }, yaya: null });
test('ağ: tür paketin boyunu ve NF-5 paketini değiştirmez, eski sürüm aynı yönü okur', () => {
  const nf = new Uint8Array(durumYaz(durum())); assert.deepEqual(new Uint8Array(durumYaz(durum(0))), nf); let L = 0; for (let i = 0; i < 4; i++) L += new DataView(nf.buffer).getInt16(17 + i * 2, true) ** 2; assert.ok(Math.abs(Math.sqrt(L) - 32767) < 2);
  for (let t = 0; t < 4; t++) for (let i = 0; i < 200; i++) {
    const q = new THREE.Quaternion().random().toArray(), b = durumYaz(durum(t, q)), v = new DataView(b); assert.equal(b.byteLength, nf.length); const o = durumOku(v, 0).d.jet; assert.equal(o.ucak, t);
    const e = [0, 1, 2, 3].map(k => v.getInt16(17 + k * 2, true)), u = Math.hypot(...e); e.forEach((k, j) => { assert.ok(Math.abs(k / u - q[j]) < 1e-3, 'eski okuyucu'); assert.ok(Math.abs(o.q[j] - q[j]) < 1e-3); });
  }
  for (const t of [-3, 9, NaN, 'a', 1.4]) { const o = durumOku(new DataView(durumYaz(durum(t))), 0).d.jet.ucak; assert.ok(Number.isInteger(o) && o >= 0 && o < 4, String(t)); } assert.equal(durumOku(new DataView(durumYaz(durum(2, [0, 0, 0, 0]))), 0).d.jet.ucak, 2);
});
test('odadakiler ötekinin uçağını sade modelle görür, NF-5 seçene dönünce jet geri gelir', async () => {
  const sahne = new THREE.Scene(), kendi = TAM.nf5; sahne.add(kendi.grup); const O = new Oyuncular({ sahne, isle: () => {} }), kam = new THREE.PerspectiveCamera(62, 1.7, 1, 1e5), D = { ekle() {}, patlat() {} }, o = { gece: 0, zaman: 0, duman: D }; kam.position.set(0, 500, 0);
  const l = [1, 2, 3].map(t => ({ no: t + 1, ad: 'O' + t, renk: t, yas: 50, bekliyor: false, jet: { ...durum(t).jet, x: t * 60 }, yaya: null })), kos = n => { for (let i = 0; i < n; i++) { o.zaman += dt; O.guncelle(l, kam, dt, o); } }, y = no => O.olan.get(no);
  kos(3); assert.ok(y(2).yakin.visible, 'dosya inene kadar NF-5'); await new Promise(r => setTimeout(r, 50)); kos(3);
  assert.equal(y(2).baska.grup.name, SADE.yolcu.grup.name); assert.equal(y(3).baska.grup.name, SADE.egitim.grup.name); assert.ok(!y(2).yakin.visible && !y(2).uzak.visible); assert.equal(y(2).grup.userData.cap, ucakBul('yolcu').cap); assert.ok(!y(4).baska && y(4).yakin.visible); assert.equal(y(4).u.oRenk.value.getHexString(), '0c1829');
  l[0].jet.ucak = 0; l[2].jet.ucak = 0; kos(3); assert.ok(!y(2).baska && y(2).yakin.visible && y(2).grup.userData.cap === undefined); assert.notEqual(y(4).u.oRenk.value.getHexString(), '0c1829'); l.length = 0; kos(2); assert.equal(O.jetler.length, 0); O.birak?.();
});
