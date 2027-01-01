// Camilerin içi: kapıdan mihraba yürünür, saflar duvara ve sütuna değmez, kıbleye bakar, kamera duvardan taşmaz; girip çıkan eski yerine döner, içeride koşulmaz; cemaat kapıdan tek tek girer
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { oyundan } from './ortam.js'; import { THREE } from './sahte.js'; import { readFileSync } from 'node:fs';
globalThis.document ??= { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {} }), set: () => true }), style: {}, append() {} }), body: { append() {} } };
const { CAMI_PLAN, camiPlan, camiKapi } = await oyundan('js/cami-ic-plan.js'), { Yaya } = await oyundan('js/yaya.js'), { bosluk } = await oyundan('js/arkadan.js'), { IcMekan } = await oyundan('js/ic-mekan.js'), { CAMI, CEMAAT } = await oyundan('js/mekan-kural.js'), K2 = await oyundan('js/cami-ic-kapi.js'), A = await oyundan('js/cami-akis.js'), { SURE } = await oyundan('js/namaz-durus.js'), { GUN_MS } = await oyundan('js/gun-akis.js');
const sar = a => Math.atan2(Math.sin(a), Math.cos(a)), D = Math.PI / 180, ADLAR = CAMI_PLAN.map(t => t.ad);
/** İçeride yürüyen kişi: zemin ve kutular yalnız iç mekânındır */
const icYaya = P => new Yaya({ zemin: P.zemin, kutular: () => P.kutular });
const yuru = (y, P, l, sn = 60) => { let i = 0, t = 0; while (i < l.length && t < sn) { const [X, Z] = P.dunya(...l[i]), dx = X - y.x, dz = Z - y.z, u = Math.hypot(dx, dz); if (u < 0.25) { i++; continue; } y.bas = Math.atan2(dx, -dz); y.adim(1 / 30, { ileri: 0.8, yan: 0, kos: false, zipla: false }); t += 1 / 30; } return i >= l.length; };

test('on bir caminin kapısı haritadaki yeridir, adları ve sırası korunur', () => {
  assert.deepEqual(CAMI.map(c => c.ad), ['Selimiye Camii', 'Aziziye Camii', 'Kapu Camii', 'Şerafettin Camii', 'İplikçi Camii', 'Alaeddin Camii', 'Hacıveyiszade Camii', 'Şems-i Tebrizi Camii', 'Tolluoğlu Camii', 'Nakipoğlu Camii', 'İbrahim Hakkı Konyalı Camii']);
  for (const c of CAMI) { const k = camiPlan(c.ad).kapi[0], q = camiKapi(c.ad); assert.ok(Math.hypot(c.x - k.onX, c.z - k.onZ) < 0.1, c.ad); assert.deepEqual([q.x, q.z], [c.x, c.z]); }
});
for (const ad of ADLAR) test(`${ad}: kapıdan mihrabın önüne ve ilk saflara yürünür, her kapıdan çıkılır`, () => {
  const P = camiPlan(ad); for (const k of P.kapi) {
    const x = k.x + k.yon[0] * k.ic, z = k.z + k.yon[1] * k.ic, F = P.alanYolu(x, z), y = icYaya(P), hedef = [P.imam, P.saflar[0], P.saflar[5], P.saflar[Math.floor(P.saflar.length / 2)], P.saflar.at(-1)];
    for (const s of hedef) { const l = P.yol(F, s.x, s.z); assert.ok(l, `${ad}: ${s.x}, ${s.z} yerine yol yok`); y.koy(...P.dunya(x, z), 0); assert.ok(yuru(y, P, l), `${ad}: ${s.x}, ${s.z} yerine varılamadı`); assert.ok(Math.abs(y.y - P.kot) < 0.02, 'zeminden ayrıldı'); }
    const l = P.yol(F, P.imam.x, P.imam.z).reverse(); y.koy(...P.dunya(...l[0]), 0); assert.ok(yuru(y, P, [...l, [x, z]]), ad + ': mihraptan kapıya dönülemedi'); for (let i = 0; i < 90 && P.kapida(k, y.x, y.z)[0] > 0.6; i++) { y.bas = k.bas + Math.PI; y.adim(1 / 30, { ileri: 1, yan: 0 }); } assert.ok(P.kapida(k, y.x, y.z)[0] < 0.62, ad + ': kapının eşiğine varılamadı ' + P.kapida(k, y.x, y.z)[0]);
  }
});
test('saf yerleri: duvara, ayağa ve eşyaya değmez, birbirine binmez, kıbleye bakar', () => {
  for (const ad of ADLAR) {
    const P = camiPlan(ad); assert.ok(P.saflar.length >= 70, ad + ' saf ' + P.saflar.length); assert.ok(P.kadin.length >= 3, ad + ' kadın safı ' + P.kadin.length); const aci = ((P.kible / D) % 360 + 360) % 360; assert.ok(aci > 150 && aci < 210, ad + ' kıble ' + aci);   // Konya'dan kıble 157°; tarihî camiler sapar, içerideki her şey kendi mihrabına bakar
    const m = P.dunya(P.olcu.mihrap.x, P.olcu.mihrap.z), i = P.dunya(P.imam.x, P.imam.z); assert.ok(Math.abs(sar(Math.atan2(m[0] - i[0], -(m[1] - i[1])) - P.kible)) < 0.02, ad + ': imam mihraba bakmıyor');
    for (const l of [P.saflar, P.kadin]) for (const [j, s] of l.entries()) { assert.ok(P.icinde(...P.dunya(s.x, s.z)), ad + ' saf dışarıda'); assert.ok(P.bos(s.x, s.z, 0.2, (s.y || 0) + 0.02), `${ad}: ${s.x}, ${s.z} dolu`); assert.ok(P.icinde(...P.dunya(s.x, s.z + 0.95)), ad + ': secde yeri duvarda'); for (const q of l.slice(Math.max(0, j - 3), j)) assert.ok(Math.hypot(q.x - s.x, q.z - s.z) > 0.6, ad + ' saflar üst üste'); }
    for (const s of P.saflar.slice(0, 11)) assert.ok(Math.hypot(s.x - P.imam.x, s.z - P.imam.z) > 0.9, ad + ': imamın üstünde kişi');
  }
});
test('kadınlar mahfili yukarıdaysa altında döşeme vardır; merdivenle çıkılır', () => {
  for (const ad of ADLAR) {
    const P = camiPlan(ad), t = P.olcu; for (const s of P.kadin) if (s.y) { const y = icYaya(P), [X, Z] = P.dunya(s.x, s.z); y.koy(X, Z, 0); y.y = P.kot + s.y; assert.ok(Math.abs(y._yer() - P.kot - s.y) < 0.02, `${ad}: ${s.x}, ${s.z} altı boş`); }
    if (!t.merdiven) continue; const e = t.merdiven, y = icYaya(P), b = [e.x - e.yon[0] * 0.5, e.z - e.yon[1] * 0.5], [X, Z] = P.dunya(...b); y.koy(X, Z, P.bas(e.yon)); for (let i = 0; i < 30 * 9 && y.y < P.kot + e.h1 - 0.05; i++) y.adim(1 / 30, { ileri: 0.7, yan: 0 }); assert.ok(Math.abs(y.y - P.kot - e.h1) < 0.06, `${ad}: mahfile çıkılamadı, ${(y.y - P.kot).toFixed(2)}`);
  }
});
test('arkadan bakış kamerası duvardan ve kubbeden taşmaz', () => {
  for (const ad of ADLAR) {
    const P = camiPlan(ad), y = icYaya(P), l = [P.imam, ...P.saflar.filter((_, i) => i % Math.ceil(P.saflar.length / 24) === 0), ...P.kapi.map(k => ({ x: k.x + k.yon[0] * k.ic, z: k.z + k.yon[1] * k.ic }))]; for (const s of l) { const [X, Z] = P.dunya(s.x, s.z); y.koy(X, Z, 0); for (let a = 0; a < 12; a++) for (const e of [-0.4, 0.13, 0.7, 1.2]) { const b = a * Math.PI / 6, c = Math.cos(e), dx = -Math.sin(b) * c, dz = Math.cos(b) * c, dy = Math.sin(e), u = bosluk(y, y.x, y.y + 1.5, y.z, dx, dy, dz, 3.1); assert.ok(P.hacimde(y.x + dx * u, y.y + 1.5 + dy * u, y.z + dz * u), `${ad}: kamera dışarıda, (${s.x}, ${s.z}) yön ${a * 30}° eğim ${e}`); } }
  }
});

// ---------------------------------------------------------------- girip çıkma
const plan = ad => camiPlan(ad);
function kapiKur(ad) {
  const P = plan(ad), sahne = new THREE.Scene(), y = new Yaya({ zemin: () => P.kot + (P.kapi[0].disKot ?? 0), tabanlar: { it: () => null }, kutular: () => [] }), say = { yik: 0, kur: 0 }, gok = { gokIsik: new THREE.HemisphereLight() }, ic = new IcMekan({ sahne, kam: new THREE.PerspectiveCamera(), cizer: { shadowMap: { render() {} }, getClearColor: c => c, getClearAlpha: () => 1, setClearColor() {} }, gok, yaya: () => y, uygun: () => true, kalan: () => false });
  const m = ic.ekle({ plan: P, *kur() { say.kur++; yield; const grup = new THREE.Group(); yield; return { grup, isik: { avize: [[0, 3, 0, 1]] }, yik() { say.yik++; } }; } }); return { P, sahne, y, ic, m, say, k: P.kapi[0] };
}
const adimla = (s, sn, ileri, bas) => { for (let i = 0; i < sn * 30; i++) { if (bas !== undefined) s.y.bas = bas; s.y.adim(1 / 30, s.ic.kisit({ ileri, yan: 0, kos: true, zipla: true })); s.ic.adim(1 / 30); } };
test('kapıya yürüyen içeri geçer: zemin ve kutular iç mekânındır; koşulmaz, zıplanmaz; çıkınca kapının önündedir', async () => {
  for (const ad of ADLAR) {
    const s = kapiKur(ad), { P, y, ic, k, m } = s, eskiZemin = y.zemin; y.koy(k.X - Math.sin(k.bas) * 3, k.Z + Math.cos(k.bas) * 3, k.bas); adimla(s, 0.3, 0); await 0; await 0; await 0; assert.equal(m.durum, 'hazir', ad); for (let i = 0; i < 150 && !ic.icinde; i++) adimla(s, 1 / 30, 1, k.bas); assert.equal(ic.icinde, m, ad + ': içeri girilemedi'); assert.equal(y.zemin, P.zemin); assert.equal(y.tabanlar, null); adimla(s, 0.6, 0); assert.ok(P.icinde(y.x, y.z)); assert.equal(y.y, P.kot);
    let enHiz = 0; for (let i = 0; i < 40; i++) { adimla(s, 1 / 30, 1, k.bas); enHiz = Math.max(enHiz, Math.hypot(y.vx, y.vz)); } assert.ok(enHiz < 1.8, 'koştu ' + enHiz); assert.equal(y.yerde, true); assert.ok(ic.disYer && Math.hypot(ic.disYer.x - k.onX, ic.disYer.z - k.onZ) < 1e-6);
    for (let i = 0; i < 400 && ic.icinde; i++) { const [, u] = P.kapida(k, y.x, y.z); adimla(s, 1 / 30, 1, k.bas + Math.PI + Math.max(-0.6, Math.min(0.6, u))); } assert.equal(ic.icinde, null, ad + ': çıkılamadı'); assert.equal(y.zemin, eskiZemin); assert.ok(y.tabanlar); assert.ok(Math.hypot(y.x - k.onX, y.z - k.onZ) < 0.6, 'kapının önünde değil'); y.koy(k.X + 400, k.Z, 0); adimla(s, 0.1, 0); assert.equal(m.durum, 'yok'); assert.equal(s.say.yik, 1); assert.equal(s.sahne.children.filter(c => c.type === 'Group').length, 0, 'iç mekân sahnede kaldı');
  }
});
test('içerideyken şehir çizilmez, çizimden sonra geri gelir; ışınlanan dışarıya bırakılır', async () => {
  const s = kapiKur('Aziziye Camii'), { ic, y, k, sahne } = s, sehir = new THREE.Group(), gizli = new THREE.Group(); gizli.visible = false; sahne.add(sehir, gizli); y.koy(k.X - Math.sin(k.bas) * 4, k.Z + Math.cos(k.bas) * 4, k.bas); adimla(s, 0.3, 0); await 0; await 0; await 0; assert.equal(ic.cizOnce(0, new THREE.Vector3(0, 1, 0)), false); assert.ok(sehir.visible); for (let i = 0; i < 150 && !ic.icinde; i++) adimla(s, 1 / 30, 1, k.bas); assert.ok(ic.cizOnce(0.5, new THREE.Vector3(0.3, 0.8, 0.2).normalize())); assert.equal(sehir.visible, false); assert.equal(s.m.cizim.grup.visible, true); ic.cizSonra(); assert.equal(sehir.visible, true); assert.equal(gizli.visible, false); assert.equal(s.m.cizim.grup.visible, false); adimla(s, 0.6, 0); y.koy(5000, 5000, 0); adimla(s, 0.1, 0); assert.equal(ic.icinde, null); assert.ok(y.tabanlar);
});

// ---------------------------------------------------------------- cemaat
test('cemaat ezandan sonra tek tek gelir, namaz başlamadan safını alır, bitince dağılır', () => {
  const SN = GUN_MS / 24000, bas = CEMAAT * SN, C = Object.create(A.CamiAkis.prototype); Object.assign(C, { N: 12, yollar: new Map(), o: { zemin: () => 0 } }); C._disa = () => false;
  for (const ad of ADLAR) {
    const P = plan(ad), m = { P }, q = {}, yeri = (i, g) => C._kisiYeri(m, i, g, q, true) ? { ...q } : null; let once = -1; for (let i = 1; i < 12; i++) { const g = A.gelir(i, 12); assert.ok(g > once + 5, 'aynı anda girdiler'); once = g; }
    for (let i = 0; i < 12; i++) { const n = `${ad} ${i}. kişi`; assert.equal(yeri(i, 0.5), null, n + ' erken geldi'); const k = yeri(i, A.gelir(i, 12) + 0.1); assert.ok(k && P.kapida(P.kapi[0], k.x, k.z)[0] < 4, n + ' kapıdan girmedi'); const s = yeri(i, bas - 0.5), y = i ? P.saflar[i - 1] : P.imam, [X, Z] = P.dunya(y.x, y.z); assert.ok(s && Math.hypot(s.x - X, s.z - Z) < 0.01, n + ' safına yetişmedi'); assert.equal(s.ad, 'onde'); assert.ok(Math.abs(sar(s.bas - P.kible)) < 1e-6); const z = yeri(i, bas + 20); assert.equal(z.ad, 'namaz'); assert.ok(Math.abs(z.faz - 20) < 1e-6); assert.equal(yeri(i, bas + SURE + A.gider(i, 12) + 80), null, n + ' çıkmadı'); }
    for (let g = 5; g < bas; g += 3) { const l = Array.from({ length: 12 }, (_, i) => yeri(i, g)).filter(Boolean); for (let i = 0; i < l.length; i++) assert.ok(P.icinde(l[i].x, l[i].z), `${ad}: ${g}. saniyede duvarda`); }
  }
});
test('akşam vaktinde bile cemaat dağılmaya yetişir: çıkış en geç iki buçuk dakika sürer', () => { for (const n of [8, 12]) for (let i = 0; i < n; i++) assert.ok(A.gider(i, n) + 40 / 1.15 < 150, i + ': ' + A.gider(i, n)); });
test('kapıya çıkan basamaklarda boşluk yoktur: yer eşiğe kadar hiç alçalmaz', () => {
  for (const ad of ADLAR) { const P = camiPlan(ad); for (const k of P.kapi) { if (!k.gecit) continue; for (const u of [-0.5, 0, 0.5]) { let once = -1e9; for (let s = 13; s > 0.4; s -= 0.01) { const X = k.X - Math.sin(k.bas) * s - Math.cos(k.bas) * u, Z = k.Z + Math.cos(k.bas) * s - Math.sin(k.bas) * u, g = P.gecit(X, Z); if (!g) continue; let h = -1e9; for (const q of g) { const dx = X - q.x, dz = Z - q.z; if (q.h < P.kot + 0.5 && Math.abs(dx * q.cs - dz * q.sn) < q.a && Math.abs(dx * q.sn + dz * q.cs) < q.b) h = Math.max(h, q.h); } assert.ok(h >= once - 1e-6, `${ad}: kapıya ${s.toFixed(2)} m kala boşluk`); assert.ok(once < -1e8 || h - once < 0.5, `${ad}: ${s.toFixed(2)} m'de basamak çok yüksek ${h - once}`); once = h; } assert.ok(once >= P.kot + (k.disKot ?? 0) - 0.03, ad + ' eşik'); } } }
});
test('çeşmede abdest yeri çeşmenin önündedir: kutusuna girmez, musluğa bakar', () => { let n = 0; for (const ad of ADLAR) { const P = camiPlan(ad), c = P.olcu.cesme; if (!c) continue; n++; const K = P.disKutu.find(q => q.ad === 'çeşme'); assert.ok(K, ad); for (let i = 0; i < c.n; i++) { const q = K2.abdestYeri(P, i), dx = q.x - K.x, dz = q.z - K.z, a = dx * K.cs - dz * K.sn, b = dx * K.sn + dz * K.cs; assert.ok(Math.abs(b) > K.b + 0.36 && Math.abs(a) < K.a, `${ad} ${i}: ${a.toFixed(2)}, ${b.toFixed(2)}`); assert.ok(Math.sin(q.bas) * (K.x - q.x) - Math.cos(q.bas) * (K.z - q.z) > 0.6, ad + ' musluğa bakmıyor'); } } assert.equal(n, 4); });
test('merdivenin başından kadın saflarına yürünür: korkuluk yolu kapatmaz, yer boşluğa düşmez', () => {
  for (const ad of ADLAR) {
    const P = camiPlan(ad), t = P.olcu, e = t.merdiven; if (!e) continue; const y = icYaya(P), U = P.kot + e.h1, b = [e.x + e.yon[0] * (e.n * e.k - 0.1), e.z + e.yon[1] * (e.n * e.k - 0.1)], gor = new Set(), acik = [b], bitti = q => P.kadin.some(s => Math.hypot(s.x - q[0], s.z - q[1]) < 0.4); let vardi = false;
    while (acik.length && !vardi) { const q = acik.shift(); for (const [dx, dz] of [[0.2, 0], [-0.2, 0], [0, 0.2], [0, -0.2]]) { const n = [q[0] + dx, q[1] + dz], ad2 = Math.round((n[0] - b[0]) * 5) + ',' + Math.round((n[1] - b[1]) * 5); if (gor.has(ad2)) continue; gor.add(ad2); const [X, Z] = P.dunya(...n); if (!P.icinde(X, Z)) continue; y.koy(X, Z, 0); y.x = X; y.z = Z; y.y = U; if (Math.abs(y._yer() - U) > 0.25 || y._it()) continue; if (bitti(n)) { vardi = true; break; } acik.push(n); } } assert.ok(vardi, `${ad}: merdivenden kadın safına çıkılamıyor (${gor.size} kare)`);
  }
});
test('şadırvanda oturaklar havuzun önündedir: kişi ne havuza ne direğe girer, suya bakar; kaba kutunun yerini gerçek kutular alır', () => { let n = 0; for (const ad of ADLAR) { const S = camiPlan(ad).sadirvan; if (!S) continue; n++; assert.ok(S.yer.length >= 8, ad); for (const q of S.yer) { const Y = q.y ?? camiPlan(ad).kot, u = Math.hypot(q.x - S.X, q.z - S.Z); assert.ok((Math.sin(q.bas) * (S.X - q.x) - Math.cos(q.bas) * (S.Z - q.z)) / u > 0.9, ad + ' suya bakmıyor'); for (const k of S.kutu) { if (Y + 0.5 >= k.h) continue; const dx = q.x - k.x, dz = q.z - k.z; assert.ok(Math.abs(dx * k.cs - dz * k.sn) >= k.a + 0.33 || Math.abs(dx * k.sn + dz * k.cs) >= k.b + 0.33, `${ad} ${k.ad} içinde`); } } const kaba = { x: S.X + 0.03, z: S.Z, a: 3, b: 3, y0: 0, h: 5, cs: 1, sn: 0 }, uzak = { ...kaba, x: S.X + 6 }, l = S.listele([kaba, uzak]); assert.ok(!l.includes(kaba) && l.includes(uzak) && l.length === S.kutu.length + 1); } assert.equal(n, 7); });

// ---------------------------------------------------------------- takılmadan kurulma
const bek = () => new Promise(r => setTimeout(r));
function agirKapi(ad) {
  const s = kapiKur(ad), d = { hazir: false, soz: [], kapi: 0, mesaj: 0 }; s.ic.l.length = 0; s.ic.o.derle = () => new Promise(r => d.soz.push(r)); s.ic.o.bekle = () => d.mesaj++; s.d = d;
  s.m = s.ic.ekle({ plan: s.P, *kur() { while (!d.hazir) yield 'bekle'; const grup = new THREE.Group(); return { grup, isik: { avize: [[0, 3, 0, 1]] }, yik() { s.say.yik++; } }; }, *dis() { yield 'bekle'; yield; const G = new THREE.Group(); G.userData = { ac() {}, resim() {}, yik() { d.kapi--; } }; d.kapi++; return G; } }); return s;
}
test('içerisi yetişmediyse kapı kapalı bekler, hazır olunca kendiliğinden girilir', async () => {
  const s = agirKapi('Selimiye Camii'), { P, y, ic, k, m, d, sahne } = s; y.koy(k.X - Math.sin(k.bas) * 3, k.Z + Math.cos(k.bas) * 3, k.bas); adimla(s, 0.3, 0); assert.equal(m.disG, undefined, 'kapı derlenmeden sahneye girdi'); assert.equal(sahne.children.length, 0); d.soz.shift()(); await bek(); adimla(s, 0.1, 0); assert.ok(sahne.children.includes(m.disG));
  adimla(s, 4, 1, k.bas); assert.equal(ic.icinde, null); assert.equal(d.mesaj, 1); assert.ok((m.acik[0] || 0) < 0.01, 'kapı boşa açıldı'); assert.ok(P.kapida(k, y.x, y.z)[0] < 0.3, 'kapalı kapıdan geçildi ' + P.kapida(k, y.x, y.z)[0]);
  d.hazir = true; adimla(s, 0.1, 1, k.bas); d.soz.shift()(); await bek(); adimla(s, 1.5, 1, k.bas); assert.equal(ic.icinde, m, 'beklenen kapıdan girilmedi'); assert.ok(m.acik[0] > 0.5);
});
test('kapıda bekleyen vazgeçip dönebilir; uzaklaşınca yarım kalan kurulum bırakılır, derlenmekte olan kapı ortada kalmaz', async () => {
  const s = agirKapi('Aziziye Camii'), { y, ic, k, m, d, sahne } = s; y.koy(k.X - Math.sin(k.bas) * 2, k.Z + Math.cos(k.bas) * 2, k.bas); adimla(s, 3, 1, k.bas); assert.ok(ic.bek); adimla(s, 3, 1, k.bas + Math.PI); assert.equal(ic.bek, null); assert.ok(Math.hypot(y.x - k.X, y.z - k.Z) > 2); y.koy(k.X + 400, k.Z, 0); adimla(s, 0.2, 0); assert.equal(m.durum, 'yok'); assert.equal(m.uret, null); for (const f of d.soz) f(); await bek(); assert.equal(d.kapi, 0); assert.equal(sahne.children.length, 0); assert.ok(!ic.dis);
});
test('camilerin planı adım adım kurulur: sonuç aynıdır, hiçbir adım uzun sürmez', async () => { const b = await import(new URL('../public/js/cami-ic-plan.js?adim', import.meta.url).href); for (const ad of ADLAR) { let n = 0; while (b.camiPlanAdim(ad) === false) n++; assert.ok(n > 5, ad); const P = plan(ad), Q = b.camiPlan(ad); assert.deepEqual([Q.saflar, Q.kadin, Q.kutular], [P.saflar, P.kadin, P.kutular]); } assert.equal(b.camiPlanAdim('yok'), null); assert.equal(b.camiPlan('yok'), null); });
test('işçinin dosyaları three.js istemez: işçide içe aktarma haritası yoktur', () => { const gor = new Set(), gez = u => { if (gor.has(u.href)) return; gor.add(u.href); for (const m of readFileSync(u, 'utf8').matchAll(/from '(\.[^']+)'/g)) gez(new URL(m[1], u)); assert.ok(!/from 'three'/.test(readFileSync(u, 'utf8')), u.href + ' three istiyor'); }; gez(new URL('../public/js/cami-isci.js', import.meta.url)); assert.ok(gor.size >= 7); });
test('namazda, abdestte ve hesaplanan öteki hareketlerde elde telefon ya da çay bardağı durmaz', async () => {
  const { iskelet, durus } = await oyundan('js/namaz-durus.js'), { EK_HAREKET } = await oyundan('js/halay-durus.js'), b = readFileSync(new URL('../public/veri/sivil.bin', import.meta.url)), j = JSON.parse(b.subarray(8, 8 + b.readUInt32LE(4)));
  for (const B of j.bedenler) for (const f of [durus, ...EK_HAREKET.map(e => e[3])]) for (const t of [0.2, 3, 7]) { const I = iskelet(B.P, f(t)); for (const k of [44, 45]) if (B.P[k]) assert.ok(I[k][0].every(v => v === 0), k + ' görünüyor'); assert.ok(I[21][0].some(v => v !== 0)); }
});
test('iç mekânın ortak boyaları içerideki ağlarla aynı gölgelendiriciyi kullanır ve teker teker derlenir', async () => {
  const L = [], sahne = new THREE.Scene(), ic = new IcMekan({ sahne, kam: new THREE.PerspectiveCamera(), yaya: () => null, uygun: () => true, kalan: () => false, derle: async o => { let n = 0; o.traverse(a => { if (a.material) n++; }); L.push(n); }, hafif: false }); ic.hazirla(); await ic.boya;
  assert.ok(L.length >= 8); assert.ok(L.every(n => n === 1)); for (const a of ic.ortak) for (const ad of ['position', 'normal']) assert.ok(a.geometry.attributes[ad], ad + ' yok: three ayrı gölgelendirici derler');
});
test('gölge düşüren kutu, içinde bulunduğu yerleşimle birlikte döner (yarım kubbelerin arkasındaki ayaklarda kara leke kalmasın)', async () => {
  const { Orgu } = await oyundan('js/ic-orgu.js'), O = new Orgu(); O.it(1, 2, 3, Math.PI / 2, () => O.gol(6, 8, 0, 4, 7, 12)); const e = O.engel[0].slice(0, 6).map(v => +v.toFixed(3)); assert.deepEqual(e, [8, 13, 2, 6, -5, -3]);
});
test('camilerde kullanılan her boya çeşidi önceden derlenenler arasındadır', async () => {
  const { camiOr } = await oyundan('js/cami-ic.js'), { IC_CESIT, icMalzeme } = await oyundan('js/ic-malzeme.js'), { desenBilgi } = await oyundan('js/cami-ic-resim.js'), an = z => JSON.stringify(Object.keys(icMalzeme({}, null, z).defines).sort()), V = new Set(IC_CESIT.map(an));
  for (const ad of ADLAR) { const g = camiOr(ad, false); let r; do r = g.next(); while (!r.done); for (const b of r.value.boya) assert.ok(V.has(an({ ...b.z, delik: b.z.delik ?? !!desenBilgi(b.desen).delik })), ad + ' ' + b.ad); }
});
test('yapıyı saran kabuk aralıkları kapatır, kapının ağzını açık bırakır', async () => {
  const { Orgu } = await oyundan('js/ic-orgu.js'), { kabuk } = await oyundan('js/cami-ic.js');
  const O = new Orgu(); O.kutu('siva', 10, 6, 20, {}); const kapi = { x: 1, z: -10, yon: [0, 1], en: 2, boy: 3, disKot: 0 }; kabuk(O, [kapi]); const K = O.k.get('siva'), deler = (E, d) => { let n = 0; for (let i = 0; i < K.i.length; i += 3) { const [A, B, C] = [0, 1, 2].map(j => K.i[i + j] * 3).map(j => [K.p[j], K.p[j + 1], K.p[j + 2]]), z = -10.35; if (![A, B, C].every(p => Math.abs(p[2] - z) < 1e-3)) continue; const t = (z - E[2]) / d[2], x = E[0] + d[0] * t, y = E[1] + d[1] * t, s = (p, q) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]), a = s(A, B), b = s(B, C), c = s(C, A); if (a >= 0 && b >= 0 && c >= 0 || a <= 0 && b <= 0 && c <= 0) n++; } return n; };
  assert.equal(deler([1, 1.5, 0], [0.02, 0, -1]), 0, 'kapının ağzı kapanmış'); assert.ok(deler([1, 1.5, 0], [0.2, 0.01, -1]) > 0, 'kapının yanı açık'); assert.ok(deler([1, 1.5, 0], [0.01, 0.3, -1]) > 0, 'kapının üstü açık');
});
test('mahfilin üstündeki avize ayakta duranın başından yüksektir, döşemeyi ve korkuluğu kesmez', async () => {
  const { Usta } = await oyundan('js/cami-ic-esya.js'), { camiOr } = await oyundan('js/cami-ic.js'), eski = Usta.prototype.avizeKur, L = []; Usta.prototype.avizeKur = function (...a) { L.push(a); return eski.apply(this, a); };
  try { for (const ad of ADLAR) { L.length = 0; const g = camiOr(ad, true); while (!g.next().done); const O = camiPlan(ad).olcu; for (const [tip, x, y, z, o = {}] of L) for (const m of O.mahfil || []) { const u = Math.hypot(Math.max(m.x0 - x, 0, x - m.x1), Math.max(m.z0 - z, 0, z - m.z1)), alt = y - (tip === 'halka' ? 0 : 0.5); if (u < (o.r || 1.6) + 0.1 && y > m.y0) assert.ok(alt > m.h + 2, `${ad}: ${x}, ${z} avizesi mahfilde ${(alt - m.h).toFixed(2)} m yüksekte`); } } } finally { Usta.prototype.avizeKur = eski; }
});
test('kapıdan çıkanın kamerası: kapının ardındaki gündüz levhası dışarıda çizilmez, açık kanat kamerayı durdurur ama yürüyeni durdurmaz', () => {
  const eski = document.createElement; document.createElement = () => { const c = { width: 1, height: 1, style: {}, append() {}, getContext: () => new Proxy({}, { get: (_, k) => k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : () => ({ addColorStop() {} }), set: () => true }) }; return c; };
  try {
  for (const ad of ADLAR) {
    const P = camiPlan(ad), g = K2.camiDis(P, { duz: true, zemin: () => P.kot }); let r; do r = g.next(); while (!r.done); const G = r.value, gun = G.children.filter(c => c.name === 'gun'); assert.ok(gun.length, ad + ': levha yok');
    G.userData.ac(0, 1, 0, false); assert.ok(gun.every(c => !c.visible), ad + ': levha dışarıda görünüyor'); G.userData.ac(0, 1, 0, true); assert.ok(gun.every(c => c.visible), ad + ': içeriden dışarısı boş');
    assert.equal(G.userData.kanatlar(P.kapi.map(() => 0)).length, 0); const l = G.userData.kanatlar(P.kapi.map((_, i) => i ? 0 : 1)), k = P.kapi[0]; assert.equal(l.length, 2);
    for (const q of l) { const [s, u] = P.kapida(k, q.x, q.z); assert.ok(s < -0.3 && s > -2.2, `${ad}: açık kanat dışarıda durmuyor ${s}`); assert.ok(Math.abs(Math.abs(u) - k.en / 2) < 0.5, `${ad}: kanat kapının kenarında değil ${u}`); }
    const [q] = l, y = { zemin: () => P.kot - 9, kutular: () => [], ucaklar: [], perdeler: l }, n = [q.sn, q.cs], b = perde => bosluk({ ...y, perdeler: perde }, q.x + n[0], P.kot + (k.disKot ?? 0) + 1.5, q.z + n[1], -n[0], 0, -n[1], 3); assert.equal(b(null), 3); assert.ok(b(l) < 1, `${ad}: kamera kanadın arkasına geçiyor ${b(l)}`);
  }
  } finally { document.createElement = eski; }
});
test('mahfilin altındaki lamba döşemeyi delmez, altından geçenin başına değmez', async () => {
  const { Usta } = await oyundan('js/cami-ic-esya.js'), { camiOr } = await oyundan('js/cami-ic.js'), eski = Usta.prototype.avizeKur, L = []; Usta.prototype.avizeKur = function (...a) { L.push(a); return eski.apply(this, a); }; let n = 0;
  try { for (const ad of ADLAR) { L.length = 0; const g = camiOr(ad, false); let r; do r = g.next(); while (!r.done); for (const [, x, y, z, o = {}] of L) for (const m of camiPlan(ad).olcu.mahfil || []) { if (!(x > m.x0 && x < m.x1 && z > m.z0 && z < m.z1 && y < m.y0)) continue; n++; for (const a of r.value.ag) if (a.ad === 'altin' || a.ad === 'demir') for (let i = 0; i < a.p.length; i += 3) if (Math.hypot(a.p[i] - x, a.p[i + 2] - z) < (o.r || 1) + 0.05 && a.p[i + 1] < m.h + 1.2) { assert.ok(a.p[i + 1] <= m.y0 + 0.05, `${ad}: ${x}, ${z} lambası döşemeden ${a.p[i + 1].toFixed(2)} m'ye çıkıyor`); assert.ok(a.p[i + 1] > 1.95, `${ad}: ${x}, ${z} lambası ${a.p[i + 1].toFixed(2)} m'ye iniyor`); } } } } finally { Usta.prototype.avizeKur = eski; } assert.ok(n >= 10);
});
