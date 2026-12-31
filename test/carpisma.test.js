// Oyuncular arası çarpışma: iki tarafta tutarlı itme, süpürmeli yakalama, kol uçuşunda yanlış çarpma olmaması, yayanın jetle karşılaşması.
import test from 'node:test'; import assert from 'node:assert/strict';
import { Carpisma, jetKutusu } from '../public/js/carpisma.js';
const DT = 1 / 60, KG = 6300, rasgele = t => () => { t = t + 0x6D2B79F5 | 0; let r = Math.imul(t ^ t >>> 15, 1 | t); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; };
/** bas: pusula yönü (radyan), yatis: sağa + */
const donus = (bas = 0, yunus = 0, yatis = 0) => { const y = -bas / 2, x = yunus / 2, z = -yatis / 2, cy = Math.cos(y), sy = Math.sin(y), cx = Math.cos(x), sx = Math.sin(x), cz = Math.cos(z), sz = Math.sin(z); return [sx * cy * cz + cx * sy * sz, cx * sy * cz - sx * cy * sz, cx * cy * sz - sx * sy * cz, cx * cy * cz + sx * sy * sz]; };
const jet = (x, y, z, hiz = [0, 0, 0], ek = {}) => ({ x, y, z, q: donus(ek.bas, ek.yunus, ek.yatis), hx: hiz[0], hy: hiz[1], hz: hiz[2], devir: 0.6, ay: 0, takim: 0, duman: false, yerde: false, askida: false, kaza: false, ...ek });
const yaya = (x, y, z, hx = 0, hz = 0, ek = {}) => ({ x, y, z, bas: 0, egim: 0, surat: Math.hypot(hx, hz), kos: false, yerde: true, hx, hz, ...ek }), kopya = o => ({ ...o, jet: { ...o.jet, q: [...o.jet.q] }, yaya: o.yaya && { ...o.yaya } });
/** İki istemci: her biri kendini şimdi, ötekini `gec` sn geriden görür. gorur: çarpmayı kendi hesaplayanlar, posta: bildirimin yolda geçirdiği süre */
function sahne(a, b, { gec = 0.15, posta = 0.08, gorur = [true, true], isin = 3.2, sur = null } = {}) {
  const S = { o: [{ no: 1, yaya: null, bekliyor: false, ...a }, { no: 2, yaya: null, bekliyor: false, ...b }], c: [new Carpisma(), new Carpisma()], t: 0, iz: [[], []], sonuc: [[], []], posta: [], ilk: null };
  const uygula = (i, r) => { S.sonuc[i].push(r); const o = S.o[i], g = r.tur.startsWith('yaya') ? o.yaya : o.jet; assert.ok([...r.it, ...r.hiz, r.siddet].every(Number.isFinite), 'sayı bozuk'); g.x += r.it[0]; g.y += r.it[1]; g.z += r.it[2]; g.hx += r.hiz[0]; g.hz += r.hiz[2]; if (g === o.jet) g.hy += r.hiz[1]; else if (r.hiz[1] > 0.8) { g.vy = r.hiz[1]; g.yerde = false; } if (r.kaza) g.kaza = true; };
  S.kare = (dt = DT, yurut = true) => {
    S.t += dt; S.o.forEach((o, i) => { sur?.(o, i, S.t, dt); if (!yurut) return; const j = o.jet; if (!j.kaza) { j.x += j.hx * dt; j.y += j.hy * dt; j.z += j.hz * dt; } const y = o.yaya; if (y) { y.x += y.hx * dt; y.z += y.hz * dt; if (!y.yerde) { y.vy -= 17 * dt; y.y += y.vy * dt; if (y.y <= 0) { y.y = 0; y.yerde = true; } } } });
    S.o.forEach((o, i) => { S.iz[i].push([S.t, kopya(o)]); if (S.iz[i].length > 90) S.iz[i].shift(); });
    for (let i = 0; i < 2; i++) { const l = S.iz[1 - i], k = Math.max(0, l.length - 1 - Math.round(gec / dt)), g = { ...kopya(l[k][1]), ad: '', renk: 0, yas: gorur[i] ? (S.t - l[k][0]) * 1000 : 5000 }; for (const r of S.c[i].adim(dt, S.o[i], [g])) { uygula(i, r); if (r.veri) S.posta.push([S.t + posta, 1 - i, S.o[i].no, JSON.parse(JSON.stringify(r.veri))]); } }
    S.posta = S.posta.filter(([t, i, kim, v]) => { if (t > S.t) return true; const r = S.c[i].gelen(kim, v); if (r) uygula(i, { ...r, bildirim: true }); return false; });
  };
  // doğuş dokunulmazlığı geçsin diye baştan yerinde (geriden yaklaşarak) bekletilir
  for (let t = 0; t < isin; t += DT) S.kare(DT, false); S.sonuc = [[], []]; S.kos = (sn, dt = DT) => { for (let t = 0; t < sn - 1e-9; t += dt) S.kare(dt); return S; }; return S;
}
const mom = S => [0, 1, 2].map(k => S.o.reduce((t, o) => t + KG * o.jet[['hx', 'hy', 'hz'][k]], 0)), bagil = S => Math.hypot(S.o[0].jet.hx - S.o[1].jet.hx, S.o[0].jet.hy - S.o[1].jet.hy, S.o[0].jet.hz - S.o[1].jet.hz);
// sunucu yolu, doğrudan yol (kısa gecikme) ve ikisinin arasında kalan kötü hat
const AGLAR = [{}, { gec: 0.055, posta: 0.03 }, { gec: 0.18, posta: 0.12 }];
export { sahne, jet, yaya, donus, mom, bagil };

test('asılı duran jete yavaşça dokunma: ikisi de seker, momentum korunur, kimse düşmez; tek taraf görse de sonuç aynı', () => {
  for (const ag of AGLAR) for (const gorur of [[true, true], [true, false], [false, true]]) for (const v of [2, 6, 12]) {
    const S = sahne({ jet: jet(-14, 100, 0, [v, 0, 0]) }, { jet: jet(0, 100, 0, [0, 0, 0], { askida: true }) }, { gorur, ...ag }), p0 = mom(S); S.kos(14 / v + 1.5); const p1 = mom(S), [a, b] = S.o; const ad = `${gorur} gec ${ag.gec} ${v} m/s: ${a.jet.hx.toFixed(2)} ${b.jet.hx.toFixed(2)}`;
    assert.ok(!a.jet.kaza && !b.jet.kaza, 'düştü ' + ad); assert.ok(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) < KG * v * 0.12, 'momentum ' + ad); assert.ok(b.jet.hx > v * 0.45 && b.jet.hx < v * 0.85 && a.jet.hx < v * 0.55 && a.jet.hx > 0, 'sekme ' + ad); assert.ok(b.jet.x - a.jet.x > 7.3, 'iç içe ' + ad);
    for (const i of [0, 1]) assert.ok(S.sonuc[i].filter(r => Math.hypot(...r.hiz) > 0.1).length === 1, `${i} için bir kez uygulanmalı: ` + S.sonuc[i].filter(r => Math.hypot(...r.hiz) > 0.1).length + ' ' + ad);
  }
});
test('kafa kafaya 400 m/s bağıl hız: iki kare arasında içinden geçemez, ikisi de düşer', () => {
  for (const ag of AGLAR) for (const dt of [1 / 60, 1 / 20]) for (let k = 0; k < 12; k++) { const S = sahne({ jet: jet(0.3, 300, 200 + k * 1.7, [0, 0, -200]) }, { jet: jet(0, 300.2, -200, [0, 0, 200], { bas: Math.PI }) }, ag); S.kos(1.6, dt); assert.ok(S.o[0].jet.kaza && S.o[1].jet.kaza, `kaçtı dt ${dt} k ${k}`); assert.ok(S.sonuc[0].filter(r => r.kaza).length === 1 && S.sonuc[1].filter(r => r.kaza).length === 1); }
  const S = sahne({ jet: jet(0, 300, 200, [0, 0, -200]) }, { jet: jet(0, 300, -200, [0, 0, 200], { bas: Math.PI }) }, { gorur: [true, false] }); S.kos(1.6); assert.ok(S.o[0].jet.kaza && S.o[1].jet.kaza, 'tek taraf görünce öteki düşmedi');
  const U = sahne({ jet: jet(0, 306, 200, [0, 0, -200]) }, { jet: jet(0, 300, -200, [0, 0, 200], { bas: Math.PI }) }); U.kos(1.6); assert.ok(!U.sonuc[0].length && !U.sonuc[1].length, '6 m üstünden geçerken çarptı');
});
test('kol uçuşu: aynı hızda, kanat uçları arası 1 m; düz uçuşta ve 4 g dönüşte çarpma yok, iyice girince var', () => {
  for (const ag of AGLAR) { const S = sahne({ jet: jet(0, 500, 0, [0, 0, -150]) }, { jet: jet(8.75, 500, 2, [0, 0, -150]) }, ag); S.kos(6); assert.equal(S.sonuc[0].length + S.sonuc[1].length, 0, 'düz uçuşta çarptı'); }
  // aynı merkezin çevresinde, aynı açısal hızla: içteki ve dıştaki
  const V = 150, w = 4 * 9.81 / V, R = V / w, yat = Math.atan(4), sur = (o, i, t) => { const a = w * t, r = R + (i ? 1 : -1) * 4.38 * Math.cos(yat), h = 500 + (i ? 1 : -1) * 4.38 * Math.sin(yat), j = o.jet; j.x = Math.cos(a) * r; j.z = Math.sin(a) * r; j.y = h; j.hx = -Math.sin(a) * r * w; j.hz = Math.cos(a) * r * w; j.hy = 0; j.q = donus(Math.PI + a, 0, yat); };
  for (const ag of AGLAR.slice(0, 2)) { const D = sahne({ jet: jet(0, 0, 0) }, { jet: jet(0, 0, 0) }, { sur, ...ag }); for (let t = 0; t < 6; t += DT) D.kare(DT, false); assert.equal(D.sonuc[0].length + D.sonuc[1].length, 0, 'dönüşte çarptı ' + JSON.stringify(D.sonuc[0][0])); }
  const Y = sahne({ jet: jet(0, 500, 0, [0, 0, -150]) }, { jet: jet(9, 500, 0, [-2, 0, -150]) }); Y.kos(3); assert.ok(Y.sonuc[0].length && Y.sonuc[1].length && !Y.o[0].jet.kaza && !Y.o[1].jet.kaza, 'kanada değince sekmeli'); assert.ok(Math.abs(Y.o[0].jet.hz + 150) < 2);
});
test('park etmiş jete taksi yaparak çarpma: yere gömülmez, havalanmaz; sahibi yürüyen jet yerinden oynamaz', () => {
  const S = sahne({ jet: jet(0, 1.42, 40, [0, 0, -8], { yerde: true }) }, { jet: jet(1, 1.42, 0, [0, 0, 0], { yerde: true, bas: 0.5 }) }), p0 = mom(S); S.kos(6); const p1 = mom(S); assert.ok(!S.o[0].jet.kaza && S.o[1].jet.hz < -2, 'itilmedi ' + S.o[1].jet.hz); for (const o of S.o) assert.ok(o.jet.y === 1.42 && o.jet.hy === 0, 'yükseklik değişti'); assert.ok(Math.hypot(p1[0] - p0[0], p1[2] - p0[2]) < KG * 0.9, 'momentum'); for (const l of S.sonuc) for (const r of l) assert.ok(r.it[1] === 0 && r.hiz[1] === 0);
  const P = sahne({ jet: jet(0, 1.42, 40, [0, 0, -8], { yerde: true }) }, { jet: jet(1, 1.42, 0, [0, 0, 0], { yerde: true }), yaya: yaya(60, 0, 60) }); P.kos(6); assert.ok(P.o[0].jet.hz > 0.5, 'geri sekmedi ' + P.o[0].jet.hz); assert.ok(P.o[1].jet.z === 0 && !P.sonuc[1].length, 'boş jet oynadı');
  const H = sahne({ jet: jet(0, 8, 0, [0, -3, 0], { askida: true }) }, { jet: jet(0.5, 1.42, 0, [0, 0, 0], { yerde: true }) }); H.kos(3); assert.ok(H.o[1].jet.y === 1.42 && H.o[0].jet.y > 2 && !H.o[0].jet.kaza && H.sonuc[0][0].hiz[1] > 1 && H.sonuc.flat().length < 12, 'üstüne inen jet sekmeli ' + H.o[0].jet.y);
});
test('tam üst üste doğma: 3 sn dokunulmazlık, sonra yumuşakça ve zıt yönlere ayrılırlar', () => {
  for (const yerde of [true, false]) { const S = sahne({ jet: jet(5, 1.42, 5, [0, 0, 0], { yerde }) }, { jet: jet(5, 1.42, 5, [0, 0, 0], { yerde }) }, { isin: 0 }); S.kos(2.8); assert.equal(S.sonuc[0].length, 0, 'dokunulmazlık yok'); let en = 0; for (let i = 0; i < 360; i++) { const x = S.o[0].jet.x, z = S.o[0].jet.z; S.kare(); en = Math.max(en, Math.hypot(S.o[0].jet.x - x, S.o[0].jet.z - z)); } const [a, b] = S.o; assert.ok(!a.jet.kaza && !b.jet.kaza); assert.ok(Math.hypot(a.jet.x - b.jet.x, a.jet.z - b.jet.z, a.jet.y - b.jet.y) > 1.3, 'ayrılmadı ' + Math.hypot(a.jet.x - b.jet.x, a.jet.z - b.jet.z)); assert.ok(en < 0.2, 'fırladı ' + en); const n = S.c[0].adim(DT, S.o[0], [{ ...kopya(b), yas: 0 }]).length; assert.equal(n, 0, 'hâlâ iç içe'); }
  const Y = sahne({ jet: jet(500, 0, 0), yaya: yaya(3, 0, 3) }, { jet: jet(-500, 0, 0), yaya: yaya(3, 0, 3) }); Y.kos(2); const u = Math.hypot(Y.o[0].yaya.x - Y.o[1].yaya.x, Y.o[0].yaya.z - Y.o[1].yaya.z); assert.ok(u > 0.6 && u < 1.3, 'yayalar ayrılmadı ' + u);
});
test('jetin altından yürüyen yaya: havadaki jete ve kanat altına değmez; gövdenin içinden geçemez, zıplayıp üstüne çıkamaz', () => {
  const yuru = (j, x, z, vx, vz, sn, zipla) => { const c = new Carpisma(), y = yaya(x, 0, z, vx, vz), o = { no: 2, jet: j, yaya: null, bekliyor: false, yas: 120 }; let vy = 0, en = 0, say = 0; for (let t = 0; t < 4 + sn; t += DT) { if (t > 4) { y.x += y.hx * DT; y.z += y.hz * DT; if (zipla && y.y <= 0) vy = 5.4; if (vy || y.y > 0) { vy -= 17 * DT; y.y += vy * DT; if (y.y <= 0) { y.y = 0; vy = 0; } } } for (const r of c.adim(DT, { no: 1, jet: jet(300, 1.42, 0, [0, 0, 0], { yerde: true }), yaya: y }, [o])) { say++; assert.equal(r.tur, 'yaya-jet'); assert.equal(r.it[1], 0); assert.equal(Math.hypot(...r.hiz), 0); assert.equal(r.veri, null); y.x += r.it[0]; y.z += r.it[2]; } en = Math.max(en, y.y); } return { y, en, say }; };
  const ust = yuru(jet(0, 5, 0, [0, 0, 0], { askida: true }), -8, 0, 2.7, 0, 6); assert.ok(ust.say === 0 && ust.y.x > 7, 'alttan geçemedi ' + ust.y.x);
  const kanat = yuru(jet(0, 1.42, 0, [0, 0, 0], { yerde: true }), 2.6, 9, 0, -2.7, 6); assert.ok(kanat.say === 0 && kanat.y.z < -5, 'kanat altında takıldı ' + kanat.y.z);
  for (const zipla of [false, true]) { const g = yuru(jet(0, 1.42, 0, [0, 0, 0], { yerde: true }), -6, 0.5, 7.2, 0, 4, zipla); assert.ok(g.y.x < -1 && g.y.x > -1.6 && g.say > 20, `zipla ${zipla}: gövdeden geçti ${g.y.x}`); assert.ok(g.en < 1.1, 'üstüne çıktı ' + g.en); }
  const k = jetKutusu(jet(10, 1.42, 20, [0, 0, 0], { bas: 0.7 })); for (const a of ['x', 'z', 'a', 'b', 'h', 'y0', 'cs', 'sn']) assert.ok(Number.isFinite(k[a]), a); assert.ok(Math.abs(k.y0) < 1e-9 && Math.abs(k.cs + Math.cos(0.7)) < 1e-9 && Math.abs(k.sn - Math.sin(0.7)) < 1e-9); const u = Math.sin(0.7) * 8 + 10, w = 20 - Math.cos(0.7) * 8, dx = u - k.x, dz = w - k.z; assert.ok(Math.abs(dx * k.cs - dz * k.sn) < 0.01 && Math.abs(dx * k.sn + dz * k.cs) < k.b, 'burun kutunun dışında');
});
test('yürüyen jet yayaya çarparsa yaya yana savrulur, jet düşmez; ikisi de görse bir kez, biri görse yine savrulur', () => {
  for (const ag of AGLAR) for (const gorur of [[true, true], [true, false], [false, true]]) for (const v of [3, 12, 60]) { const S = sahne({ jet: jet(0, 1.42, 30, [0, 0, -v], { yerde: true }) }, { jet: jet(200, 1.42, 0, [0, 0, 0], { yerde: true }), yaya: yaya(0.4, 0, -10) }, { gorur, ...ag }); S.kos(33 / v + 1.2); const y = S.o[1].yaya, n = S.sonuc[1].filter(r => Math.hypot(r.hiz[0], r.hiz[2]) > 0.5), ad = `${gorur} ${v}`; assert.equal(n.length, 1, 'savrulma sayısı ' + n.length + ' ' + ad); assert.ok(n[0].hiz[0] > 1 && n[0].hiz[1] >= 0 && Math.hypot(...n[0].hiz) < 15.5, 'yön ' + n[0].hiz + ' ' + ad); assert.ok(!n[0].kaza && !S.o[0].jet.kaza && y.x > 1.2, 'yaya ' + y.x + ' ' + ad); assert.ok(Math.abs(S.o[0].jet.hz + v) < 0.3 && S.o[0].jet.hy === 0, 'jet ' + S.o[0].jet.hz); }
});
test('yayalar birbirini iter, koşarak çarpan ötekini sarsar', () => {
  const uzak = { jet: jet(500, 1.42, 0, [0, 0, 0], { yerde: true }) }, S = sahne({ ...uzak, yaya: yaya(-4, 0, 0) }, { ...uzak, jet: jet(-500, 1.42, 0), yaya: yaya(0, 0, 0) }, { sur: (o, i, t) => { if (!i && t > 3.2) o.yaya.hx = 2; } }); S.kos(4); assert.ok(S.o[1].yaya.x > 0.8, 'itilmedi ' + S.o[1].yaya.x); assert.ok(S.o[1].yaya.x - S.o[0].yaya.x > 0.3); for (const r of S.sonuc.flat()) assert.ok(r.siddet === 0 && r.veri === null && Math.hypot(...r.hiz) === 0);
  for (const ag of AGLAR) for (const gorur of [[true, true], [true, false], [false, true]]) { const K = sahne({ ...uzak, yaya: yaya(-9, 0, 0, 7, 0) }, { jet: jet(-500, 1.42, 0), yaya: yaya(0, 0, 0) }, { gorur, ...ag }); K.kos(1.9); const n = K.sonuc[1].filter(r => r.siddet > 0.3); assert.equal(n.length, 1, 'sarsma ' + n.length + ' ' + gorur); assert.ok(n[0].hiz[0] > 3 && n[0].tur === 'yaya-yaya'); const p = K.o[0].yaya.hx + K.o[1].yaya.hx; assert.ok(Math.abs(p - 7) < 0.8, 'momentum ' + p); }
});
test('bekleyen, kazalı ve yeni doğan oyuncuya çarpılmaz; uzaktan ya da bozuk bildirim uygulanmaz', () => {
  for (const ek of [{ bekliyor: true }, { jet: jet(0, 100, 0, [0, 0, 0], { kaza: true }) }]) { const S = sahne({ jet: jet(-14, 100, 0, [10, 0, 0]) }, { jet: jet(0, 100, 0), ...ek }); S.kos(3); assert.equal(S.sonuc[0].length + S.sonuc[1].length, 0); }
  const S = sahne({ jet: jet(-20, 100, 0) }, { jet: jet(0, 100, 0) }), c = S.c[0], v = { tur: 'jet-jet', hiz: [3, 0, 0], siddet: 0.3, kaza: false, nokta: [0, 0, 0] }; for (const b of [null, 5, {}, { ...v, tur: 'x' }, { ...v, tur: 'constructor' }, { ...v, hiz: [NaN, 0, 0] }, { ...v, hiz: [1, 2] }, { ...v, tur: 'jet-yaya' }]) assert.equal(c.gelen(2, b), null, JSON.stringify(b)); assert.equal(c.gelen(7, v), null, 'tanınmayan oyuncu'); assert.ok(Math.hypot(...c.gelen(2, { ...v, hiz: [1e6, 0, 0] }).hiz) <= 60.01); assert.equal(c.gelen(2, v).hiz[0], 3);
  const U = sahne({ jet: jet(-2000, 100, 0) }, { jet: jet(0, 100, 0) }); assert.equal(U.c[0].gelen(2, { ...v, kaza: true }), null, 'uzaktan düşürdü');
  const D = sahne({ jet: jet(-300, 100, 0) }, { jet: jet(0, 100, 0) }); D.o[0].jet.x = -6; D.kos(2.5); assert.equal(D.sonuc[0].length, 0, 'ışınlanan jete çarpıldı'); D.kos(1.5); assert.ok(D.sonuc[0].length > 0, 'dokunulmazlık bitmedi');
});
test('rastgele 2000 durum: sayı bozulmaz, iki istemcinin itmeleri birbirini tutar, momentum korunur', () => {
  const r = rasgele(42), a = (x, y) => x + (y - x) * r(); let vuran = 0, kaza = 0; for (let n = 0; n < 2000; n++) {
    const hizli = r() < 0.3, V = hizli ? 250 : 9, v = () => [a(-V, V), a(-V, V) * 0.4, a(-V, V)], yp = r() < 0.2, yq = r() < 0.2, A = { no: 1 + Math.floor(r() * 4), yaya: null, jet: jet(a(-9, 9), a(-3, 3) + 50, a(-9, 9), v(), { bas: a(-3, 3), yunus: a(-1, 1), yatis: a(-3, 3), yerde: yp }) }, B = { no: 5 + Math.floor(r() * 4), yaya: null, jet: jet(0, 50, 0, v(), { bas: a(-3, 3), yunus: a(-1, 1), yatis: a(-3, 3), yerde: yq }) }; if (n % 97 === 0) A.jet.x = A.jet.z = 0, A.jet.y = 50, A.jet.q = [...B.jet.q];
    if (r() < 0.5) [A.no, B.no] = [B.no, A.no]; const c1 = new Carpisma(), c2 = new Carpisma(), bas = (o, t) => { const k = kopya(o); k.jet.x -= o.jet.hx * t; k.jet.y -= o.jet.hy * t; k.jet.z -= o.jet.hz * t; k.yas = 0; return k; }; const dt = [1 / 144, 1 / 60, 1 / 20][n % 3];
    // dokunulmazlık geçene kadar çok uzakta beklerler
    for (let t = 0; t < 3.5; t += 0.5) { const p = bas(A, 0), q = bas(B, 0); p.jet.hx = p.jet.hy = p.jet.hz = q.jet.hx = q.jet.hy = q.jet.hz = 0; p.jet.x += 25; q.jet.x -= 0; c1.adim(0.5, p, [q]); c2.adim(0.5, q, [p]); } const s1 = [...c1.adim(dt, bas(A, 0), [bas(B, 0)])], s2 = [...c2.adim(dt, bas(B, 0), [bas(A, 0)])];
    assert.equal(s1.length, s2.length, 'biri gördü öteki görmedi'); if (!s1.length) continue; const [p] = s1, [q] = s2; for (const s of [p, q]) assert.ok([...s.it, ...s.hiz, ...s.karsi, ...s.nokta, s.siddet].every(Number.isFinite), 'NaN ' + n); assert.equal(p.kaza, q.kaza); if (Math.hypot(...p.hiz) + Math.hypot(...q.hiz) === 0) continue; vuran++; if (p.kaza) kaza++;
    for (const k of yp || yq ? [0, 2] : [0, 1, 2]) { assert.ok(Math.abs(p.hiz[k] + q.hiz[k]) < 1e-6 * (1 + Math.abs(p.hiz[k])), `momentum ${n}: ${p.hiz} / ${q.hiz}`); assert.ok(Math.abs(p.karsi[k] - q.hiz[k]) < 0.002, 'bildirilen itme'); } if (yp) assert.ok(p.hiz[1] === 0 && p.it[1] === 0); if (yq) assert.ok(q.hiz[1] === 0 && q.it[1] === 0);
    const E = (u, w) => [u.jet.hx + w.hiz[0], u.jet.hy + w.hiz[1], u.jet.hz + w.hiz[2]].reduce((t, x) => t + x * x, 0), E0 = [A, B].reduce((t, o) => t + o.jet.hx ** 2 + o.jet.hy ** 2 + o.jet.hz ** 2, 0); assert.ok(E(A, p) + E(B, q) <= E0 + 1e-6, 'enerji arttı ' + n ); assert.equal(c2.gelen(A.no, p.veri), null, 'iki kez uygulandı');
  } assert.ok(vuran > 400 && kaza > 100, `vuran ${vuran} kaza ${kaza}`);
});
test('hava akımı: jetin hemen arkasında güçlü, yanında ve önünde yok', () => {
  const c = new Carpisma(), o = [{ no: 2, jet: jet(0, 500, 0, [0, 0, -150]), yaya: null, bekliyor: false, yas: 0 }], ak = (x, y, z) => c.akim({ no: 1, jet: jet(x, 500 + y, z, [0, 0, -150]), yaya: null }, o); assert.ok(ak(0, 0, 25) > 0.6, 'arka ' + ak(0, 0, 25)); assert.ok(ak(0, 0, 80) > 0.05 && ak(0, 0, 80) < ak(0, 0, 25)); assert.equal(ak(8.7, 0, 1), 0); assert.equal(ak(0, 0, -30), 0); assert.equal(ak(0, 0, 400), 0); assert.ok(ak(3, 1, 30) <= 1); o[0].bekliyor = true; assert.equal(ak(0, 0, 25), 0);
});
test('koşan yaya, duvara sıkışmış yayanın içinden geçemez', () => {
  for (const dt of [1 / 60, 1 / 30]) for (const ag of AGLAR) {
    const uzakta = { jet: jet(-900, 1.42, 0) }, S = sahne({ ...uzakta, yaya: yaya(-6, 0, 0.05) }, { jet: jet(900, 1.42, 0), yaya: yaya(0, 0, 0) }, { ...ag, sur: (o, i, t) => { const y = o.yaya; y.hx = i || t < 3.3 ? 0 : 6; y.hz = 0; if (i) { y.x = 0; y.z = 0; } } });
    let en = 9; for (let t = 0; t < 4; t += dt) { S.kare(dt); en = Math.min(en, Math.hypot(S.o[0].yaya.x - S.o[1].yaya.x, S.o[0].yaya.z - S.o[1].yaya.z)); } assert.ok(en > 0.28, `iç içe ${en.toFixed(2)} (${dt.toFixed(3)})`); assert.ok(S.o[0].yaya.x < 0.3 || Math.abs(S.o[0].yaya.z) > 0.3, 'öteki yana geçti ' + S.o[0].yaya.x.toFixed(2));
  }
});
test('arabadaki ya da tramvaydaki oyuncu itilmez, itmez; inince çarpışma geri gelir', () => {
  const uzak = jet(500, 1, 500, [0, 0, 0], { yerde: true }), dene = (ba, bb) => { const c = new Carpisma(); let n = 0; for (let i = 0; i < 400; i++) n += c.adim(DT, { no: 1, jet: uzak, yaya: { ...yaya(0, 0, 0), binek: ba } }, [{ no: 2, bekliyor: false, yas: 0, jet: { ...uzak, x: 540 }, yaya: { ...yaya(0.3, 0, 0), binek: bb } }]).length; return n; };
  assert.equal(dene({ tur: 'araba' }, null), 0); assert.equal(dene(null, { tur: 'tram' }), 0); assert.ok(dene(null, null) > 10);
});
test('halayda, masada, namazda duran oyuncular itişmez', () => {
  const kos = sakin => { const c = new Carpisma(); c.sakin = sakin; let n = 0; for (let i = 0; i < 400; i++) { const x = i < 330 ? -3 : 0; n += c.adim(DT, { no: 1, jet: jet(-500, 1.42, 0), yaya: yaya(x, 0, 0) }, [{ no: 2, yas: 50, jet: jet(500, 1.42, 0), yaya: yaya(0.2, 0, 0) }]).length; } return n; };
  assert.ok(kos(null) > 0); assert.equal(kos(no => no === 0), 0); assert.equal(kos(no => no === 2), 0);
});
