// 6. görev: adımlar yalnız kayıttan kurulur, görev baştan sona oynanabilir; yanlış bağlanan gövde düşer, geç kalan tramvayı bekletir.
import test from 'node:test'; import assert from 'node:assert/strict'; import { bizden, oyundan } from './ortam.js'; import { dunya, oynat, tabanlar, THREE } from './sahte.js'; import { el6 } from './el.js';
globalThis.document ??= { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => {}, set: () => true }), style: {} }) };
const { default: G, DALLAR, ISARETYER } = await bizden('js/hikaye/gorev/g6.js'), F = await bizden('js/hikaye/firtina.js'), { KUTLE, BUYUK } = await bizden('js/hikaye/alet/kutuk.js'), { sahneKur } = await oyundan('js/hikaye/sinema.js');
const don = a => Math.atan2(Math.sin(a), Math.cos(a)), sik = (v, a = -1, b = 1) => Math.min(b, Math.max(a, v));
const el = el6({ G, F, THREE });

test('her adım yalnız kayıttan kurulur', () => { for (const a of G.adim) for (const kesik of [[4], [4, 0, 2], [4, 0, 1, 2, 3]]) { const d = dunya(), v = { ...G.veri(), kesik, kal: 120 }; d.g = { kaydet() {} }; a.kur?.(v, d); const h = typeof a.hedef === 'function' ? a.hedef(v, d) : a.hedef, y = typeof a.yer === 'function' ? a.yer(v, d) : a.yer; if (a.her) { assert.ok(h?.length > 2, a.ad); assert.ok(h.split(' ').length <= 6, h); for (let i = 0; i < 30; i++) { d.oyuncu.adim(1 / 30, d.giris); if (a.her(1 / 30, v, d)) break; } } if (y) assert.ok(y.every(Number.isFinite)); d.temizlik(); } });
test('durulacak yerler yürünebilir; vinç gövdeye ve konacak yere uzanır', () => {
  const d = dunya(), v = G.veri(); d.g = { kaydet() {} }; G.adim[1].kur(v, d); const f = d.f; for (const i of DALLAR) { const c = f.kesimYeri(i); assert.ok(!tabanlar.it(c.px, c.pz, 0.3)); assert.ok(!d.dolu(c.px, c.pz, 0.12), 'dal ' + i + ' kesim yeri gövdenin içinde'); } for (const y of [F.KUMANDA, F.BASLA, ISARETYER, F.YERI]) assert.ok(!tabanlar.it(y.x, y.z, 0.5));
  f.govdede(KUTLE.z, d.kam.position); for (const p of [d.kam.position, F.YERI]) { f.kolKoy(p.x, p.z, 4.4); const u = f.kancaDunya(new THREE.Vector3()); assert.ok(Math.hypot(u.x - p.x, u.z - p.z) < 0.03, 'kol ucu ' + u.toArray()); assert.ok(u.y > 3.6, 'yükseklik ' + u.y); } assert.ok(f.dalPay < -1, 'ray başta kapalı'); d.temizlik();
});
test('baştan sona oynanır; ilk denemede yanlış bağlanan gövde sıyrılıp düşer', async () => {
  const s = await oynat(G, el({ ilkZ: 0.05 })); assert.ok(s.bitti, 'bitmedi: ' + s.g.simdi?.ad + ' ' + s.hedefler.slice(-4)); assert.deepEqual(s.sahneler, ['g6acilis', 'g6isaret', 'g6son']); assert.ok(s.d.sozler.some(m => /sıyrıldı|yarım adım/.test(m)), s.d.sozler.join('\n')); assert.ok(s.sure > 60 && s.sure < 420, 'süre ' + s.sure); assert.equal(s.d.kayit.n.length, 1); console.log('süre', s.sure.toFixed(0), s.hedefler.join(' > '));
});
test('merkezden bağlanan gövde ilk denemede kalkar; konunca rayın dışındadır', async () => { const s = await oynat(G, el({ ilkZ: 0.66 })); assert.ok(s.bitti); assert.ok(!s.d.sozler.some(m => /sıyrıldı/.test(m))); });
test('geç kalınca görev yine biter, kapanış değişir', async () => { const s = await oynat(G, el({ bekle: 260 }), { ek: { trafik: { tram: sahteTram() } } }); assert.ok(s.bitti); assert.equal(s.sahneler.at(-1), 'g6gec'); assert.equal(s.d.kayit.s.tramvay, 'bekledi'); });
test('yetişince son tramvay beklemez', async () => { const s = await oynat(G, el({ ilkZ: 0.66 }), { ek: { trafik: { tram: sahteTram() } } }); assert.ok(s.bitti); assert.equal(s.sahneler.at(-1), 'g6son'); assert.equal(s.d.kayit.s.tramvay, 'gecti'); });
test('sahnelerin süreleri ve yazıları tutarlı', async () => { for (const ad of ['g6acilis', 'g6isaret', 'g6son', 'g6gec']) { const s = sahneKur((await bizden(`js/hikaye/sahne/${ad}.js`)).default), t = s.cekim.at(-1).bas + s.cekim.at(-1).sure; assert.ok(t >= 20 && t <= 60, ad + ' ' + t); } });

import fs from 'node:fs'; import { OYUN } from './ortam.js'; const { paketAc } = await oyundan('js/paket.js'), TT = await oyundan('js/tram-tarife.js');
function sahteTram() { const b = fs.readFileSync(OYUN + 'veri/ray.bin'), D = paketAc(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), l = []; for (let i = 0; i < D.sinif.length; i++) { if (D.sinif[i] !== 1) continue; let x = D.ilk[i * 2], z = D.ilk[i * 2 + 1]; const n = []; for (let k = D.bas[i]; k < D.bas[i + 1]; k++) { x += D.fark[k * 2]; z += D.fark[k * 2 + 1]; n.push(x / 10, 0, z / 10); } if (n.length >= 6) l.push(Float32Array.from(n)); } const H = TT.hatlariKur(l, () => 0); class T0 { constructor() { this.zaman = 1; this.grup = new THREE.Group(); this.t = H.flatMap(h => Array.from({ length: h.adet }, (_, i) => ({ h, sira: i, b: new Float64Array(25), y: 0 }))); } _yerles() { for (const t of this.t) { TT.tarifeden(t, this.zaman); TT.diz(t); } } adim() {} } return new T0(); }
test('ray açılınca kesik dalların hiçbiri tramvayın yolunda kalmaz: oynayınca da, kayıttan dönünce de', async () => {
  const bak = (f, ad) => { for (const q of f.dallar) { const e = q.e.mat.elements; for (const u of [0, 0.6, 1.2, 1.7]) { const x = e[12] + e[0] * u, z = e[14] + e[2] * u; assert.ok(z - F.RAY(x) > 1.6, ad + ' dal ' + q.i + ' raya ' + (z - F.RAY(x)).toFixed(2) + ' m'); } } };
  const el2 = el({ ilkZ: 0.66 }); let f = null; const s = await oynat(G, (d, v, ad, bas, t) => { f = d.f || f; return el2(d, v, ad, bas, t); }); assert.ok(s.bitti); bak(f, 'oynayınca'); const d = dunya(); d.g = { kaydet() {} }; const v = { ...G.veri(), kesik: [4, 0, 1, 2, 3], kal: 20, kondu: true, acik: true }; G.adim.at(-1).kur(v, d); bak(d.f, 'kayıttan'); d.temizlik();
});
test('ışık son tramvaya doğru kararır, hiç geri gitmez; lambalar baştan yanacak kadar karanlıktır', async () => {
  const s = await oynat(G, el({ ilkZ: 0.66 }), { ek: { trafik: { tram: sahteTram() } } }), l = s.d.saatler.map(q => q[0]); assert.ok(l.length > 5, 'saat akmıyor'); assert.ok(l[0] >= 18.95, 'başta ' + l[0]); for (let i = 1; i < l.length; i++) { assert.ok(l[i] >= l[i - 1], 'saat geri gitti'); assert.ok(l[i] - l[i - 1] < 0.004, 'ışık sıçradı ' + (l[i] - l[i - 1])); } assert.ok(l.at(-1) > 19.08, 'sonda ' + l.at(-1)); assert.ok(s.d.saatler.every(q => q[1] === 'bulutlu'));
});
test('sahneler menüden de açılır: görev açık değilse dünyasını kendisi kurar, bitince toplar', async () => {
  const { sahneHazir, sahneBitti } = await bizden('js/hikaye/alet/kare.js'), h = dunya(); let n = 0, t = 0; h.acik = false; h.g = null; h.oyuncu.kamera = () => ({ fov: 50 }); h.hazirla = async no => { assert.equal(no, 6); n++; }; h.topla = () => t++; const d = { hik: h, v: { eski: 1 } }, v = await sahneHazir(d, 6, { x: 121.6, z: 37.2, bas: -0.5, ky: -0.95 }, { kal: 14 }); assert.equal(v.kal, 14); assert.equal(n, 1); assert.equal(d.v.eski, undefined); assert.equal(h.oyuncu.x, 121.6); sahneBitti(d); sahneBitti(d); assert.equal(t, 1);
  h.acik = true; h.g = { v: { kal: 3 } }; assert.equal((await sahneHazir(d, 6, null, {})).kal, 3); sahneBitti(d); assert.equal(n + t, 2);
});
void BUYUK;
test('her hatanın kendi olayı vardır: kaba el hepsini çağırır, sapan sözü hep yön söyler, görev biter', async () => {
  const s = await oynat(G, el({ kaba: true })), c = s.d.cagrilan; assert.ok(s.bitti, s.g.simdi?.ad + ' ' + s.hedefler.slice(-3)); for (const ad of ['sikis', 'egri', 'yer', 'alt', 'yarim', 'ray', 'salla', 'birak', 'it']) assert.ok(c.has(ad), 'çağrılmadı: ' + ad + ' / ' + [...c]); assert.ok(s.d.barisan.size >= 3, [...s.d.barisan].join()); const S = (await bizden('js/hikaye/soz/g6.js')).default; for (const [ad, r] of [['sapan-kok', /[Kk]ök/], ['sapan-az', /Kök|kök|Köke/], ['sapan-uc', /[Uu]ca/]]) for (const m of S.olay[ad].kademe.flat()) assert.ok(r.test(m), ad + ': ' + m);
});

test('6. görevin sahneleri kurulmadan bırakılınca hata vermez', async () => {
  const { default: s } = await import('../public/js/hikaye/sahne/g6acilis.js').then(m => ({ default: m.default || m.sahne || Object.values(m).find(x => x?.topla) }));
  const bos = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : bos, apply: () => bos, set: () => true }); assert.doesNotThrow(() => s.topla({ v: {}, hik: bos, farBirak() {}, sokak() {}, su() {}, e: bos }));
});
