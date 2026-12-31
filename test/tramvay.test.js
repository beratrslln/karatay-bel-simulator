// Tramvay: tarife (yer saatten okunur), çakışmazlık, duraklar ve kapılar, içeride yürüyüş
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { registerHooks } from 'node:module';
registerHooks({ resolve(ad, b, s) { return ad === 'three' ? { url: new URL('../public/vendor/three/three.module.js', import.meta.url).href, shortCircuit: true } : s(ad, b); } });
const { paketAc } = await import('../public/js/paket.js'), T = await import('../public/js/tram-tarife.js'), P = await import('../public/js/tram-plan.js');
const raylar = (() => { const b = fs.readFileSync(new URL('../public/veri/ray.bin', import.meta.url)), D = paketAc(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), l = []; for (let i = 0; i < D.sinif.length; i++) { if (D.sinif[i] !== 1) continue; let x = D.ilk[i * 2], z = D.ilk[i * 2 + 1]; const n = []; for (let k = D.bas[i]; k < D.bas[i + 1]; k++) { x += D.fark[k * 2]; z += D.fark[k * 2 + 1]; n.push(x / 10, D.yk[k] / 10, z / 10); } if (n.length >= 6) l.push(Float32Array.from(n)); } return l; })();
const H = T.hatlariKur(raylar, (x, z) => 3 * Math.sin(x / 700) + 2 * Math.cos(z / 900));   // hafif eğimli arazi
const tram = (h, sira = 0, no = 0) => ({ h, sira, no, b: new Float64Array(25), yan: 1 }), an = (t, z) => T.diz(T.tarifeden(t, z));
const hepsi = () => H.flatMap(h => Array.from({ length: h.adet }, (_, i) => tram(h, i))).map((t, no) => (t.no = no, t));

test('iki hat da kurulur; durakların adı, peronu ve sırası vardır', () => {
  assert.deepEqual(H.map(h => h.ad), ['adliye', 'selcuk']); assert.equal(H[0].aralik, H[1].aralik);
  for (const h of H) { assert.ok(h.artan > 0, 'tur süresine sığmıyor ' + h.ad); for (const d of h.durak) { assert.ok(d.ad && d.boy > 40 && d.yan === 1, JSON.stringify(d)); assert.equal(h.durak[d.no], d); } }
  assert.equal(H[0].durak.length, 18); assert.equal(H[1].durak.length, 59); assert.equal(H[0].durak[0].ad, 'Şehir Hastanesi'); assert.equal(H[0].durak.at(-1).ad, 'Şehir Hastanesi');
});

test('tarife kesintisiz: hız, ivme, viraj hızı sınırda; tur sonunda da sıçrama yok', () => {
  for (const h of H) {
    const t = tram(h), e = new Float64Array(25), dt = 0.1, c = [0, 0, 0]; an(t, 1e6); e.set(t.b); let ov = t.v; for (let z = dt; z < h.sure * 1.02; z += dt) {
      an(t, 1e6 + z); const en = h.ad === 'adliye' ? 11.5 : 13.9; assert.ok(t.v <= en + 1e-6, 'hız ' + t.v); assert.ok(Math.abs(t.v - ov) / dt < 1.05, `ivme ${(t.v - ov) / dt} an ${z}`); ov = t.v;
      const yanal = t.v * t.v * Math.abs(h.egri[Math.round((t.s - T.YARIM) / h.adim)] || 0); assert.ok(yanal < 1.35, 'yanal ivme ' + yanal + ' ' + t.x + ',' + t.z);
      for (let k = 0; k < 5; k++) { const u = Math.hypot(t.b[k * 5] - e[k * 5], t.b[k * 5 + 1] - e[k * 5 + 1], t.b[k * 5 + 2] - e[k * 5 + 2]); assert.ok(u < Math.max(t.v, ov) * dt + 0.09, `bölüm ${k} sıçradı ${u} an ${z}`); let a = t.b[k * 5 + 3] - e[k * 5 + 3]; a = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); assert.ok(a < 0.03, 'dönüş ' + a); } e.set(t.b);
    } void c;
  }
});

test('iki tramvay hiçbir anda birbirine girmez', () => {
  // sefer aralığı bir turun tam bölenidir: bir aralık boyunca bütün tramvaylar birlikte turun tamamını tarar
  for (const h of H) assert.ok(Math.abs(h.sure / h.aralik - h.adet) < 1e-9);
  const L = hepsi(), kut = t => P.KUTU.map(([yb, o], k) => { const a = t.b[k * 5 + 3], s = Math.sin(a), c = Math.cos(a); return [t.b[k * 5] + s * o, t.b[k * 5 + 2] + c * o, s, c, yb]; });
  const acik = (p, q) => { let en = -1e9; for (const [ax, az] of [[p[2], p[3]], [p[3], -p[2]], [q[2], q[3]], [q[3], -q[2]]]) { const r = k => k[4] * Math.abs(k[2] * ax + k[3] * az) + P.EN * Math.abs(k[3] * ax - k[2] * az); en = Math.max(en, Math.abs((q[0] - p[0]) * ax + (q[1] - p[1]) * az) - r(p) - r(q)); } return en; };
  let enAz = 1e9; for (let z = 0; z < H[0].aralik; z += 0.25) { for (const t of L) { an(t, z); t.k = null; } for (let i = 0; i < L.length; i++) for (let j = 0; j < i; j++) { const a = L[i], b = L[j]; if (Math.abs(a.x - b.x) > 34 || Math.abs(a.z - b.z) > 34) continue; for (const p of a.k ||= kut(a)) for (const q of b.k ||= kut(b)) { const d = acik(p, q); if (d < enAz) enAz = d; assert.ok(d > 0.1, `${a.h.ad} ${a.sira} – ${b.h.ad} ${b.sira}: ${d.toFixed(2)} m, an ${z}, ${a.x | 0},${a.z | 0}`); } } }
  assert.ok(enAz < 5, 'karşılaşan tramvay bulunamadı');
});

test('durakta tramvayın ortası peronun ortasındadır; kapı yalnız dururken ve durakta açıktır', () => {
  for (const h of H) { const t = tram(h), acildi = new Set(); for (let z = 0; z < h.sure; z += 0.2) { an(t, z - h.kay); if (t.kapi > 0) { assert.equal(t.v, 0); const d = h.durak[t.durak]; assert.ok(Math.abs(t.s - T.YARIM - d.s) < 0.01, `${d.ad} ${t.s - T.YARIM - d.s}`); if (t.kapi === 1) acildi.add(t.durak); } if (t.v > 0.02) assert.equal(t.kapi, 0); } assert.equal(acildi.size, h.durak.length); }
});

test('bekleme süresi doğru: söylenen anda o durakta kapı açılır', () => {
  for (const h of H) for (const no of [0, 5, h.durak.length - 1]) { const z0 = 12345.6, g = T.gelis(h, no, z0), L = Array.from({ length: h.adet }, (_, i) => tram(h, i)), acik = z => L.some(t => (T.tarifeden(t, z), t.durak === no && t.kapi > 0)); if (g > 0) { assert.ok(g <= h.aralik); assert.ok(!acik(z0 + g - 0.1)); assert.ok(acik(z0 + g + 0.1)); } else assert.ok(acik(z0 + 0.01)); }
});

test('aynı an → aynı yer: kare hızı ve odaya giriş anı fark etmez', async () => {
  const { Tramvaylar } = await import('../public/js/tramvay.js'), kur = zaman => Object.assign(Object.create(Tramvaylar.prototype), { t: hepsi(), zaman, odaSaat: null, _ileri: false });
  const A = kur(5000), B = kur(5000); for (let i = 0; i < 1800; i++) A.adim(1 / 60); for (let i = 0; i < 450; i++) B.adim(1 / 15); for (const [i, a] of A.t.entries()) assert.ok(Math.hypot(a.x - B.t[i].x, a.z - B.t[i].z) < 1e-4);
  // odada: biri 60 karede 40 sn önce, öteki 24 karede ve sekiz saat kaymış saatle yeni girmiş
  let saat = 1.7e9; const C = kur(17), D = kur(17 - 8 * 3600); C.odaSaat = D.odaSaat = () => saat; const s0 = saat; let c = 0, d = 0; for (let ms = 0; ms < 44000; ms++) { saat = s0 + ms / 1000; if (ms >= c) { C.adim(1 / 60); c += 1000 / 60; } if (ms >= 40000 && ms >= d) { D.adim(1 / 24); d = Math.max(d, 40000) + 1000 / 24; } } C.adim(1e-9); D.adim(1e-9);
  assert.ok(Math.abs(C.zaman - saat) < 0.03 && Math.abs(D.zaman - saat) < 0.05, `${C.zaman - saat} ${D.zaman - saat}`); for (const [i, a] of C.t.entries()) assert.ok(Math.hypot(a.x - D.t[i].x, a.z - D.t[i].z) < 0.7);
  const s1 = A.t[3].s; A.adim(0); assert.equal(A.t[3].s, s1); // duraklatınca durur
});

// ---- içeride: yürüyen, dışarıdakiyle aynı Yaya sınıfı
const { Yaya } = await import('../public/js/yaya.js'), IL = { ileri: 1, yan: 0 };
const icinde = (y, ayak = [], pay = 1e-6) => { const lx = -y.x, lz = -y.z, [a, b] = P.UCLAR[y.bol], r = P.GOVDE; if (Math.abs(lx) > P.DUVAR - r + pay) return 'yan duvar'; if (y.bol === 0 && lz > b - r + pay || y.bol === 4 && lz < a + r - pay) return 'sürücü bölmesi'; if ((lz > b || lz < a) && Math.abs(lx) > P.GEC - r + 0.03) return 'körük'; for (const [x0, x1, z0, z1] of [...P.PLAN[y.bol].engel, ...ayak.filter(q => q.bol === y.bol).map(q => [q.x - 0.17, q.x + 0.17, q.z - 0.17, q.z + 0.17])]) if (lx > x0 - r + 1e-3 && lx < x1 + r - 1e-3 && lz > z0 - r + 1e-3 && lz < z1 + r - 1e-3) return 'koltuk'; return ''; };
test('içeride duvardan, koltuktan, yolcudan, kapalı kapıdan ve sürücü bölmesinden geçilmez', () => {
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, t = tram(H[0]), gezilen = new Set();
  for (let g = 0; g < 60; g++) { an(t, 1000 + g * 37.3); const ayak = P.yolcular(g), y = P.icYaya(Yaya, g % 5, -0.2, 0, ayak); for (let i = 0; i < 160; i++) { y.bas = r() * 6.283; const n = 4 + r() * 22; for (let q = 0; q < n; q++) { y.adim(1 / 30, IL); P.gecis(t, y); const h = icinde(y, ayak); assert.equal(h, '', `${h}: ${y.bol} ${-y.x} ${-y.z}`); assert.equal(y.y, P.TABAN); } gezilen.add(y.bol); } } assert.equal(gezilen.size, 5);
});
test('baştan sona yürünür; virajda körükten geçerken yer, yön ve hız sıçramaz', () => {
  let gecis = 0, enCok = 0; const W0 = [0, 0, 0], W1 = [0, 0, 0];
  for (const h of H) { const t = tram(h); for (let z = 3000; z < 3000 + h.sure; z += 53) { an(t, z); for (const yon of [-1, 1]) {
    const y = P.icYaya(Yaya, yon < 0 ? 0 : 4, yon < 0 ? -0.2 : 0.2, yon < 0 ? 1.9 : -1.9), bit = () => yon < 0 ? y.bol === 4 && -y.z < -1.9 : y.bol === 0 && -y.z > 1.9; let n = 0;
    while (n++ < 900 && !bit()) { const hx = y.bol < 3 ? -0.2 : 0.2, dx = hx + y.x; y.bas = yon > 0 ? -Math.max(-0.5, Math.min(0.5, dx * 3)) : Math.PI + Math.max(-0.5, Math.min(0.5, dx * 3)); y.adim(1 / 30, IL);
      const b = y.bol, p0 = P.pusula(t, y), v0 = Math.hypot(y.vx, y.vz); P.dunya(t, b, -y.x, P.TABAN, -y.z, W0); if (P.gecis(t, y)) { gecis++; P.dunya(t, y.bol, -y.x, P.TABAN, -y.z, W1); enCok = Math.max(enCok, Math.hypot(W1[0] - W0[0], W1[1] - W0[1], W1[2] - W0[2])); const d = P.pusula(t, y) - p0; assert.ok(Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) < 1e-9); assert.ok(Math.abs(Math.hypot(y.vx, y.vz) - v0) < 1e-9); const yan = Math.abs(y.x); assert.ok(yan < 0.6, 'geçitte yana kaydı ' + yan); } }
    assert.ok(bit(), `sıkıştı ${y.bol} ${-y.x} ${-y.z} yön ${yon} an ${z}`); } } }
  assert.ok(gecis > 600, gecis); assert.ok(enCok < 0.02, 'geçişte sıçrama ' + enCok);
});
test('dar gövde seçeneği dışarıdaki yürüyüşü değiştirmez', () => {
  const kutu = [{ x: 3, z: -4, a: 1, b: 1, h: 3, y0: 0, cs: 1, sn: 0 }], yap = o => new Yaya({ zemin: () => 0, kutular: () => kutu, ...o }).koy(0, 0, 0.64), a = yap(), b = yap({ yaricap: 0.36 }), c = yap({ yaricap: 0.24 }); for (let i = 0; i < 240; i++) for (const y of [a, b, c]) y.adim(1 / 60, { ileri: 1, yan: 0, kos: i > 100 });
  assert.equal(a.x, b.x); assert.equal(a.z, b.z); assert.equal(a.yaricap, 0.36); assert.ok(Math.hypot(a.x - c.x, a.z - c.z) > 0.01);
});
test('koltuklar gövdenin içinde, üst üste değil; ayakta duranlar her oyuncuda aynı', () => {
  P.KOLTUK.forEach((k, i) => { assert.ok(Math.abs(k.x) + 0.22 <= P.DUVAR + 0.01); const [a, b] = P.UCLAR[k.bol]; assert.ok(k.z > a + 0.2 && k.z < b - 0.2); for (let j = 0; j < i; j++) { const q = P.KOLTUK[j]; if (q.bol === k.bol) assert.ok(Math.abs(q.x - k.x) > 0.43 || Math.abs(q.z - k.z) > 0.43, `${i} ${j}`); } });
  assert.deepEqual(P.yolcular(7), P.yolcular(7)); let en = 0; for (let i = 0; i < 18; i++) { const y = P.yolcular(i); en += y.length; for (const q of y) { const [a, b] = P.UCLAR[q.bol]; assert.ok(q.z > a && q.z < b && Math.abs(q.x) + 0.2 < P.DUVAR + 0.1); for (const [x0, x1, z0, z1] of P.PLAN[q.bol].engel) assert.ok(!(q.x > x0 && q.x < x1 && q.z > z0 && q.z < z1), 'yolcu koltuğun içinde ' + JSON.stringify(q)); } } assert.ok(en > 60);
});
test('kapı doğru yanda: açık kapının önü peron tarafıdır, inilen yer tramvayın dışındadır', () => {
  for (const h of H) for (const tur of [0, 1]) for (const d of h.durak) { const t = tram(h); an(t, tur * h.sure + d.var + 8 - h.kay); assert.equal(t.kapi, 1, d.ad); const p = [0, 0, 0], q = [0, 0, 0]; h.nokta(d.s, p); h.nokta(d.s + 1, q); const l = P.inisler(t, 2); for (const [x, z] of l) { const yan = (q[0] - p[0]) * (z - p[2]) - (q[2] - p[2]) * (x - p[0]); assert.ok(yan > 1.5, d.ad + ' ' + yan); } const e = P.enYakinKapi(t, l[0][0], l[0][1]); assert.equal(e.kapi, 2); assert.ok(e.uzak < 0.8); }
});

// ---- oyun bağı (sahnesiz)
const oyunKur = async () => {
  globalThis.document ??= undefined; const { tramKur } = await import('../public/js/tram-oyun.js'), { Tramvaylar } = await import('../public/js/tramvay.js');
  const tr = Object.assign(Object.create(Tramvaylar.prototype), { t: hepsi(), hat: H, zaman: 0, odaSaat: null, _ileri: false, icli: -1 }), zemin = (x, z) => 3 * Math.sin(x / 700) + 2 * Math.cos(z / 900), yaya = new Yaya({ zemin }), sesler = [], ses = { adim() {}, sehir: { cal: a => sesler.push(a) } };
  const k = tramKur({ trafik: { tram: tr }, yaya, ses, sahne: { add() {} }, isle() {}, odaSaat: () => null }); const sahte = { parca: [], goster() {}, guncelle() {}, birak() {}, grup: {} }; k.ic = sahte; k.isin = 0; return { k, tr, yaya, sesler };
};
const { Vector3, Quaternion } = await import('three');
const G0 = { ileri: 0, yan: 0, fren: false, kos: false, zipla: false, t: new Set(), bakX: 0, bakY: 0 };
test('duraktan biner, iki durak gider, iner; kapalıyken inemez; sayfa yenilenince aynı yerdedir', async () => {
  const { k, tr, yaya, sesler } = await oyunKur(), h = H[0], d = h.durak[2], p = [0, 0, 0], q = [0, 0, 0]; h.nokta(d.s + 3.7, p); h.nokta(d.s + 4.7, q); const X = p[0] - (q[2] - p[2]) * 2.6, Z = p[2] + (q[0] - p[0]) * 2.6; yaya.koy(X, Z, 0); assert.equal(k.yakin(yaya), null);
  tr.zaman = 0; const g = T.gelis(h, d.no, 0); tr.zaman = g - 80 + (g < 80 ? h.aralik : 0); k.guncelle(0.02); assert.match(k.ust(), new RegExp(`^${d.ad} durağı\nAlaaddin tramvayı 1 dk( \\d+ sn)? sonra$`));
  const gez = (b, sn, i = G0) => { for (let t = 0; t < sn; t += 0.05) { k.guncelle(0.05); if (b) b.adim(0.05, i); else yaya.adim(0.05, G0); } };
  gez(null, 78.5); assert.equal(k.yakin(yaya), null, 'kapı kapalıyken düğme çıkmamalı'); gez(null, 6); const y = k.yakin(yaya); assert.equal(y?.ad, 'Tramvaya bin'); assert.match(k.ust(), /durakta/); const b = y.bin(); assert.equal(b.tur, 'tram'); assert.equal(k.yakin(yaya), null); assert.equal(b.ust(), d.ad + ' durağı');
  gez(b, 30); assert.equal(b.dugme, ''); assert.equal(b.in(), null); assert.equal(b.neden, 'Durakta inebilirsin'); assert.equal(b.ust(), 'Sonraki durak: ' + h.durak[3].ad); assert.ok(b.hiz > 5 && b.kapi === 0);
  const a = { ...b.ag() }, yer = tr.yer(a.no, a.bol, a.lx, a.lz); assert.ok(Math.hypot(yer.x - b.x, yer.y - b.y, yer.z - b.z) < 1e-6); assert.ok(Object.values(a).every(v => v === 'tram' || Number.isFinite(v)));
  const kay = JSON.parse(JSON.stringify(b.sakla())), s2 = await oyunKur(), c = s2.k.geri(kay); assert.ok(Math.hypot(c.x - b.x, c.z - b.z) < 1e-3 && c.t.no === b.t.no); assert.equal(s2.k.geri({ tur: 'araba' }), null); assert.equal(s2.k.geri({ tur: 'tram', no: 99, bol: 0, lx: 0, lz: 0 }), null);
  let durak = 0, eski = -1, n = 0; while (durak < 2 && n++ < 9000) { gez(b, 0.05); if (b.dugme && b.t.durak !== eski) { eski = b.t.durak; durak++; } } assert.equal(durak, 2); assert.equal(b.in(), null); assert.equal(b.neden, ''); assert.equal(b.dugme, '');
  { const kam = { position: new Vector3(), quaternion: new Quaternion() }, o = new Vector3(); b.kamera(0, kam); o.copy(kam.position); let en = 0, sn = 0; while (!b.cikti && sn < 4) { k.guncelle(1 / 60); b.adim(1 / 60, G0); b.kamera(1 / 60, kam); en = Math.max(en, o.distanceTo(kam.position) * 60); o.copy(kam.position); sn += 1 / 60; } assert.ok(b.cikti && sn < 2, 'iniş süresi ' + sn); assert.ok(en < 5.5, 'inerken göz hızı ' + en); const c = b.in(); assert.ok(o.distanceTo(new Vector3(c.x, yaya.zemin(c.x, c.z) + 1.66, c.z)) < 0.02, 'indiği yerde göz sıçradı'); }
  const inis = b.in(); assert.ok(inis); b.bitir(); yaya.koy(inis.x, inis.z, inis.bas); const u = P.enYakinKapi(b.t, yaya.x, yaya.z); assert.ok(u.uzak < 1.2, 'kapıdan uzak ' + u.uzak); assert.ok(Math.hypot(yaya.x - inis.x, yaya.z - inis.z) < 1e-6, 'indiği yer dolu');
  for (const s of ['tram-kapi-ac', 'tram-kapi-kapa', 'anons']) assert.ok(sesler.includes(s), s);
});
test('raydaki yürüyene çan çalar, kenara iter, içinden geçmez', async () => {
  for (const yan of [0, 0.5, -0.9]) { const { k, tr, yaya, sesler } = await oyunKur(), h = H[0], t = tr.t[0]; tr.zaman = h.durak[4].kalk + 25; tr._yerles(0); assert.ok(t.v > 6); const p = [0, 0, 0], q = [0, 0, 0]; h.nokta(t.s + 45, p); h.nokta(t.s + 46, q); yaya.koy(p[0] - (q[2] - p[2]) * yan, p[2] + (q[0] - p[0]) * yan, 0); let gecti = false;
    for (let i = 0; i < 260; i++) { const x0 = yaya.x, z0 = yaya.z; k.guncelle(1 / 30); yaya.adim(1 / 30, G0); assert.ok(Math.hypot(yaya.x - x0, yaya.z - z0) < t.v / 30 + 0.3, 'bir karede sıçradı ' + Math.hypot(yaya.x - x0, yaya.z - z0)); const c = [0, 0, 0]; for (let j = 0; j < 5; j++) { P.yerele(t, j, yaya.x, t.y, yaya.z, c); const [yb, o] = P.KUTU[j]; assert.ok(!(Math.abs(c[0]) < P.EN + 0.2 && Math.abs(c[2] - o) < yb - 0.1), `içinden geçti yan ${yan} bölüm ${j} ${c[0].toFixed(2)}`); } if (Math.hypot(t.x - yaya.x, t.z - yaya.z) < 9) gecti = true; }
    assert.ok(gecti, 'tramvay yanından geçmedi'); assert.ok(sesler.includes('tram-zil')); }
});
test('ayakta duranın eli askıya ya da direğe denk gelir', () => {
  const g = new Set(); for (let no = 0; no < 40; no++) for (const q of P.yolcular(no)) { if (!q.kol) continue; g.add(q.bol + ' ' + q.z); const c = Math.cos(q.a), s = Math.sin(q.a), o = q.kol * 0.235, f = 0.6 * Math.sin(q.aci), x = q.x + o * c + f * s, z = q.z - o * s + f * c, y = P.TABAN + 1.42 - 0.6 * Math.cos(q.aci), p = P.PLAN[q.bol]; assert.ok(p.aski.some(([X, Z]) => Math.hypot(X - x, Z - z, 1.87 - y) < 0.08) || p.direk.some(([X, Z]) => Math.hypot(X - x, Z - z) < 0.08), JSON.stringify([q, x, y, z])); } assert.equal(g.size, 9);
});
test('üstteki yazı kalkılan durağı bir daha "sonraki" diye göstermez', async () => {
  const { k, tr } = await oyunKur(); tr._yerles(0); for (const no of [0, 7]) { const b = k.geri({ tur: 'tram', no, bol: 2, lx: 0, lz: 0 }), t = b.t; let son = '', n = 0; for (let z = 0; z < 900; z += 0.1) { tr.zaman = 5e5 + z; tr._yerles(0); const u = b.ust(); if (u.endsWith(' durağı')) { if (u !== son) n++; son = u; } else if (son) assert.notEqual(u.slice(15) + ' durağı', son, 'an ' + z); } assert.ok(n > 6, 'durak ' + n); b.bitir(); void t; }
});
test('koltuğa oturur, kalkar', async () => {
  const { k, tr } = await oyunKur(); tr._yerles(0); const b = k.geri({ tur: 'tram', no: 1, bol: 2, lx: -0.1, lz: -0.66, bas: -1.2 }); b.adim(0.05, G0); b.adim(0.05, { ...G0, zipla: true }); assert.ok(b.koltuk >= 0 && P.KOLTUK[b.koltuk].bol === 2); for (let i = 0; i < 20; i++) b.adim(0.05, { ...G0, zipla: true }); assert.ok(b.koltuk >= 0 && b.otur === 1); b.adim(0.05, G0); const s = b.sakla(); assert.equal(k.geri(JSON.parse(JSON.stringify(s))).koltuk, b.koltuk); b.adim(0.05, { ...G0, ileri: 1 }); assert.equal(b.koltuk, -1);
});
