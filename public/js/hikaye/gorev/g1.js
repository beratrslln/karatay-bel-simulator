// 1. görev, "İlk sabah": 05.30, Mevlana Caddesi. Kamyonun arkasında gidilir, beş konteyner çekilir, çatala oturtulur, boşaltılır, yerine konur.
// Üçü boş, ikisi taşmıştır: ağırlığından ve sesinden anlaşılır. Sonunda deftere aklında kalanı işler.
import * as THREE from 'three'; import { Rota, araciKoy, sik } from '../yonetmen.js'; import { Itilen, oturmaPayi, KON } from '../cisim.js'; import { CADDE, GOREV1 } from '../yer.js';

const yum = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const rota = new Rota(CADDE), DUR = GOREV1.durak, SON = DUR.at(-1), BASLA = GOREV1.basla, V = new THREE.Vector3(), V2 = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), BIR = new THREE.Vector3(1, 1, 1);
/** Hepsi kaldırımdadır (test/g1.test.js). durak, kamyonun ortasından geriye (m), yolun ortasından sağa (m), doluluk */
export const KAP = [[0, 9.4, 5.6, 0.06], [1, 8.8, 5.5, 1.3], [1, 11.3, 5.7, 0.05], [2, 8.6, 5.5, 0.05], [2, 11.9, 5.6, 1.3]].map(([durak, geri, yan, dolu], no) => { const y = rota.yol(DUR[durak] - geri), cs = Math.cos(y.bas), sn = Math.sin(y.bas); return { no, durak, x: y.x + cs * yan, z: y.z + sn * yan, bas: y.bas - Math.PI / 2 + (no * 37 % 9 - 4) * 0.02, dolu }; });
const tur = k => k.dolu < 0.2 ? 'bos' : k.dolu > 1.02 ? 'tasan' : 'dolu';

// ---- kurulum: her adım yalnız v'den kurulabilir ----
function kur(v, d, { s, bin }) {
  const k = d.arac('cop'), E = d.esyalar(200, 55); d.trafikAz(0); d.saat(5.5 + v.biten.length * 0.14); d.bosPark = d.parkBosalt([...KAP.map(q => [q.x, q.z]), ...DUR.map(u => { const y = rota.yol(u); return [y.x, y.z]; })], 9); /* kameranın durduğu yer */ d.bosBas = d.parkBosalt([-8, -11].map(u => { const y = rota.yol(BASLA + u); return [y.x + Math.cos(y.bas) * 2.8, y.z + Math.sin(y.bas) * 2.8]; }), 2.4); d.bosPark(); d.bosBas();
  k.kir(0.5); k.hareket('catal', 0); k.hareket('dolu', 0.3 + v.biten.length * 0.05); k.isik({ far: 1, park: 1, tepe: 1, calisma: 1 }); d.k = { s, hiz: 0, bin, tut: null, is: null, catal: 0, kon: KAP.map(q => { const biten = v.biten.includes(q.no), e = E.konteyner({ yer: [q.x, d.zemin(q.x, q.z), q.z], yon: -q.bas, doluluk: biten ? 0 : q.dolu, kir: 0.6 + (q.no * 7 % 5) * 0.12 }), c = new Itilen({ x: q.x, z: q.z, bas: q.bas, doluluk: biten ? 0 : q.dolu, zemin: d.zemin, dolu: (x, z, r) => d.dolu(x, z, r) }); return { q, e, c, biten, yol: 0, tek: [0.3, -0.5, 0.2, 0.8] }; }) };
  kamyonKoy(d); if (bin) { tutun(d); d.oyuncu.bakYon(d.kamyonBas); } else { inisYeri(d, V); d.oyuncu.koy(V.x, V.z, d.kamyonBas + Math.PI, d.kamyonBas + Math.PI); } d.sayac(KAP.length, v.biten.length); engeller(d); d.muzik?.cal('isbasi', { gecis: 3, guc: 0.2 + v.biten.length * 0.126 });
}
/** Kenara park etmiş arabalardan yarım metre açılır; filmle birleştiği ilk ve son noktada tam yolundadır */
export const kamyonYan = s => -0.5 * yum(BASLA, BASLA + 14, s) * (1 - yum(SON - 16, SON - 2, s));
function kamyonKoy(d) { const k = d.araclar.cop, y = araciKoy(d, k, rota, d.k.s, { yan: kamyonYan(d.k.s) }); d.kamyonBas = y.bas; isiklar(d); }
/** Durağı bir araba boyu geçer, sonra geri gelir: sensör, arkadaki konteynere yaklaştıkça sık öter (ölçerin tohumu, tasarim/hikaye-bag.md) */
const GERI = { 0: 3.4, 1: 3.0 };
function sur2(d, dt, S, no) { const k = d.k, u = GERI[no]; if (!u) return sur(d, dt, S); if (!k.geri) { if (sur(d, dt, S + u)) { k.bekle = (k.bekle || 0) + dt; if (k.bekle > 0.9) { k.geri = true; k.bip = 0; } } return false; }
  const kal = k.s - S; k.hiz = kal < 0.02 ? 0 : Math.max(0.1, Math.min(0.95, Math.sqrt(2 * 0.6 * kal), (k.hiz || 0) + 0.6 * dt)); k.s = Math.max(S, k.s - k.hiz * dt); d.araclar.cop.isik({ far: 1, park: 1, tepe: 1, calisma: 1, geri: k.hiz ? 1 : 0, fren: k.hiz ? 0 : 1 }); kamyonKoy(d); k.bip -= dt; if (k.hiz && k.bip <= 0) { d.ses1('bip', { g: 0.8 }); k.bip = Math.max(0.13, 0.12 + kal * 0.24); } if (k.hiz) return false; d.ses1('bip', { g: 0.8 }); d.an(no ? 'bip-2' : 'bip-1'); k.geri = false; k.bekle = 0; return true; }
const isiklar = d => { const k = d.araclar.cop; d.yonet.far(k); d.yonet.tepe(k); d.yonet.calisma(k); };
const yer = (d, ad, o) => d.araclar.cop.nokta(ad).getWorldPosition(o);
const inisYeri = (d, o) => { yer(d, 'basamakSag', o); o.x += Math.cos(d.kamyonBas) * 0.75 - Math.sin(d.kamyonBas) * 0.35; o.z += Math.sin(d.kamyonBas) * 0.75 + Math.cos(d.kamyonBas) * 0.35; return o; };
/** Basamağa çıkar: gövde kamyonla gider, eller tutamaklarda */
function tutun(d) { d.k.bin = true; d.oyuncu.is({ durus: 'tutun', omuz: -0.75, /* sol omuz: sağda park etmiş arabaların içinden geçmesin */ yer: () => { yer(d, 'basamakSag', V); d.isci.elHedef('sag', yer(d, 'tutunSagUst', V2)); if (d.k.hiz > 0.3 && d.oyuncu.durgun > 1.2) d.oyuncu.donYavas(d.kamyonBas); return { x: V.x, y: V.y, z: V.z, bas: d.kamyonBas }; }, birakYer: () => inisYeri(d, V) }); }
function engeller(d) { const l = d.k.bin ? [] : d.aracKutu(d.araclar.cop); for (const k of d.k.kon) { const c = k.c; l.push({ x: c.x, z: c.z, cs: Math.cos(c.bas), sn: -Math.sin(c.bas), a: KON.en / 2, b: KON.boy / 2, h: d.zemin(c.x, c.z) + 1.25, y0: d.zemin(c.x, c.z), kendi: k === d.k.tut || k === d.k.catalda }); } d.engel(l.filter(k => !k.kendi)); }

// ---- kamyon ----
/** Hedefe yumuşak hızlanıp yumuşak durur. Dönüş: durdu mu */
function sur(d, dt, hedef) {
  const k = d.k, kal = hedef - k.s, fren = Math.sqrt(Math.max(0, 2 * 1.35 * kal)), h = Math.min(7.2, fren, k.hiz + 1.15 * dt), durur = h < k.hiz - 0.2 * dt; k.hiz = kal < 0.02 ? 0 : Math.max(0.12, h); k.s = Math.min(hedef, k.s + k.hiz * dt); d.araclar.cop.isik({ far: 1, park: 1, tepe: 1, calisma: 1, fren: durur || k.hiz === 0 ? 1 : 0 }); kamyonKoy(d); return k.hiz === 0;
}

// ---- konteyneri tutma ----
function kapKoy(d, k) { const c = k.c, y = d.zemin(c.x, c.z), g = 0.5, sn = Math.sin(c.bas), cs = Math.cos(c.bas); Q.setFromEuler(new THREE.Euler(Math.atan2(d.zemin(c.x + sn * g, c.z - cs * g) - d.zemin(c.x - sn * g, c.z + cs * g), 2 * g), -c.bas, Math.atan2(d.zemin(c.x + cs * g, c.z + sn * g) - d.zemin(c.x - cs * g, c.z - sn * g), 2 * g), 'YXZ')); k.e.koy(M.compose(V.set(c.x, y, c.z), Q, BIR)); }
function tut(d, k) {
  d.k.tut = k; d.ses1('konteyner-kapak'); const c = k.c; d.oyuncu.is({ durus: 'it', gecis: 0.35, yer: () => { const p = c.iten(0.5); return { x: p.x, y: d.zemin(p.x, p.z), z: p.z, bas: p.bas }; }, her: () => { d.isci.elHedef('sag', k.e.nokta('kulpSag', V)); d.isci.elHedef('sol', k.e.nokta('kulpSol', V2)); } }); engeller(d);
}
function birak(d) { const k = d.k.tut; if (!k) return; d.k.tut = null; k.c.w *= 0.3; d.oyuncu.birak(0.3); d.suren('teker-parke')?.guc(0); engeller(d); }
/** İtilen kabı yürütür: ses, teker yönü, iten kişinin adımı */
function it(d, dt) {
  const k = d.k.tut, g = d.giris; if (!k) return; const c = k.c; c.adim(dt, g.ileri, g.yan, g.kos ? 330 : 255); const u = c.vx * Math.sin(c.bas) - c.vz * Math.cos(c.bas), h = c.hiz; k.yol += u * dt; d.isci.durus(u < -0.08 ? 'cek' : 'it', { gecis: 0.3, hiz: Math.abs(u) });
  if (d.oyuncu.durgun > 0.9 && h > 0.1) d.oyuncu.donYavas(c.bas, 0.05); d.oyuncu.arkada(c.bas); if (h > 0.05) { const a = Math.atan2(c.vx * Math.cos(c.bas) + c.vz * Math.sin(c.bas), u); k.tek = k.tek.map((v, i) => { const f = Math.atan2(Math.sin(a + v), Math.cos(a + v)); return v - f * Math.min(1, dt * h * (5 + i)); }); } k.e.tekerlek(k.yol, k.tek); kapKoy(d, k); const s = d.suren('teker-parke'); s?.guc(sik(h / 1.4)); s?.ayar?.({ bos: 1 - sik(c.doluluk) }); if (c.carpti > 0.35 && !k.vurdu) { d.ses1('catal', { ayar: { doluluk: c.doluluk } }); d.titret?.(0.4 * c.carpti); d.tepki('carpma'); k.hasar = 1; } k.vurdu = c.carpti > 0.2; engeller(d);
  if (g.kos && h > 1.75) { if ((k.kosT = (k.kosT || 0) + dt) > 1.1) { k.kosT = -4; d.tepki('hizli'); } } else k.kosT = Math.max(0, k.kosT || 0);
  if (k.biten !== 'geri') { const e = catalYeri(d), yak = Math.hypot(c.x - e.x, c.z - e.z), a = Math.abs(Math.atan2(Math.sin(c.bas - e.bas), Math.cos(c.bas - e.bas))); k.hizaT = yak < 1.9 && a > 0.36 ? (k.hizaT || 0) + dt : Math.max(0, (k.hizaT || 0) - dt); if (k.hizaT > 4.5) { k.hizaT = 0; k.egri = 1; d.tepki('hiza'); } }
}

// ---- çatal ----
const catalYeri = (d, o = {}) => { const m = d.M.S.CatalIsi.yer(d.araclar.cop, M), e = m.elements; o.x = e[12]; o.z = e[14]; o.bas = d.kamyonBas; return o; };
function otur(d) { const k = d.k.tut; birak(d); d.k.catalda = k; const h = catalYeri(d); Object.assign(k.c, { x: h.x, z: h.z, bas: h.bas, vx: 0, vz: 0, w: 0 }); k.gel = { m: k.e.mat.clone(), t: 0 }; d.ses1('catal', { ayar: { doluluk: k.c.doluluk } }); d.titret?.(0.35); d.k.catal = 0; engeller(d); if (k.egri) d.duzeldi('hiza'); else if (!k.hasar) d.duzeldi('carpma'); }
/** Kolu basılı tutunca çatal kalkar, dökünce kendi yolunda geri iner. Kol bırakılınca olduğu yerde durur */
function kaldir(d, dt) {
  const K = d.k, k = K.catalda; K.kolda = 0.25; if (!d.oyuncu.mod) d.oyuncu.is({ durus: 'dur', gecis: 0.3, yer: () => { yer(d, 'kumanda', V); const x = V.x + Math.cos(d.kamyonBas) * 0.42 - Math.sin(d.kamyonBas) * 0.12, z = V.z + Math.sin(d.kamyonBas) * 0.42 + Math.cos(d.kamyonBas) * 0.12; return { x, y: d.zemin(x, z), z, bas: d.kamyonBas - 0.95 }; }, her: () => { d.isci.elHedef('sag', yer(d, 'kumanda', V2)); } }); if (!K.is) { d.araclar.cop.grup.updateMatrixWorld(true); k.e.koy(d.M.S.CatalIsi.yer(d.araclar.cop, M)); K.is = new d.M.S.CatalIsi(d.araclar.cop, k.e); K.yon = 1; K.bek = 0; K.v = 0; }
  if (K.yon > 0) { K.v = Math.min(1, K.v + dt / 3.4); if (K.v >= 1) { K.bek += dt; if (K.bek > (k.q.dolu > 1 ? 1.9 : k.q.dolu < 0.2 ? 0.7 : 1.4)) { K.yon = -1; d.ses1(k.q.dolu < 0.2 ? 'catal-bos' : 'catal-dolu'); } } } else { K.v = Math.max(0, K.v - dt / 2.9); }
  K.oynuyor = 1; d.dolum((K.yon > 0 ? K.v * 0.6 : 1 - K.v * 0.4)); if (K.yon < 0 && K.v <= 0) { K.is.deger(0); K.is.bitir(); K.is = null; K.catalda = null; K.kolda = 0; d.oyuncu.birak(0.35); k.biten = 'geri'; k.e.doluluk(0); k.c.yuk(0); d.ses1('hidrolik-dur'); d.dolum(null); sonuc(d, k); }
}
function sonuc(d, k) { const t = tur(k.q), n = d.k.kon.filter(q => q.biten && q !== k && tur(q.q) === t).length; if (t === 'dolu') { if (!n) d.an('dolu'); return; } d.an(t + '-' + (n + 1), { acil: true }); }

// ---- duraktaki işler ----
function isler(d, v, no) {
  const K = d.k, l = []; if (K.bin) return []; if (K.tut) { if (K.tut.biten !== 'geri') { const p = oturmaPayi(K.tut.c, catalYeri(d), { yer: 0.42, aci: 0.34 }); if (p === 1) { otur(d); return []; } } else { const q = K.tut.q; if (Math.hypot(K.tut.c.x - q.x, K.tut.c.z - q.z) < 1.5 && K.tut.c.hiz < 0.5) l.push({ x: d.oyuncu.x, z: d.oyuncu.z, ad: 'Yerine bırak', is: () => { const k = K.tut; birak(d); bitti(d, v, k); } }); } if (!l.length) l.push({ x: d.oyuncu.x, z: d.oyuncu.z, r: 0.5, ad: 'Bırak', is: () => { const k = K.tut; birak(d); if (Math.hypot(k.c.x - k.q.x, k.c.z - k.q.z) > 2.6) { k.orta = 1; d.tepki('orta'); } } }); return l; }
  if (K.catalda) { yer(d, 'kumanda', V); l.push({ x: V.x + Math.cos(d.kamyonBas) * 0.5, z: V.z + Math.sin(d.kamyonBas) * 0.5, r: 1.15, ad: 'Kolu çek', tut: true, is: dt => kaldir(d, dt) }); return l; }
  for (const k of K.kon) if (k.q.durak === no && k.biten !== true && (k.biten === 'geri' || !K.kon.some(q => q.biten === 'geri'))) { const p = k.c.iten(0.5); l.push({ x: p.x, z: p.z, r: 1.45, ad: 'Konteyneri tut', is: () => tut(d, k) }); }
  if (!l.length) { inisYeri(d, V); l.push({ x: V.x, z: V.z, r: 1.6, ad: 'Basamağa çık', is: () => { tutun(d); } }); } return l;
}
/** Bırakılan boş kap son yarım adımda çizgisine yanaşır: komşusuyla arası kapanmaz */
function yanas(d, dt) { for (const k of d.k.kon) { if (!k.yanas) continue; const c = k.c, q = k.q, p = Math.min(1, dt * 4.5); k.yanas -= dt; c.x += (q.x - c.x) * p; c.z += (q.z - c.z) * p; c.bas += Math.atan2(Math.sin(q.bas - c.bas), Math.cos(q.bas - c.bas)) * p; if (k.yanas <= 0) k.yanas = 0; kapKoy(d, k); engeller(d); } }
function bitti(d, v, k) { k.biten = true; k.yanas = 1.2; v.biten.push(k.q.no); d.sayac(KAP.length, v.biten.length); d.g.kaydet(); d.saat(5.5 + v.biten.length * 0.14); d.muzik?.guc(0.2 + v.biten.length * 0.126); d.muzik?.vurgu('nokta'); if (k.orta) d.duzeldi('orta'); if (v.biten.length === 1) d.an('ilk'); else if (v.biten.length === KAP.length - 1) { d.an('eski-acemi', { acil: true }); d.iz?.('eski-acemi'); } else if (!k.hasar && !k.egri && !k.orta) d.an('seri'); }
/** Şimdi gidilecek yer: tutulan kap için çatal ya da kabın yeri, boş el için sıradaki kap, kol */
function nerede(d, no) { const K = d.k; if (!K || K.bin) return null; if (K.tut) { if (K.tut.biten === 'geri') return [K.tut.q.x, K.tut.q.z]; const h = catalYeri(d); return [h.x, h.z]; } if (K.catalda) { yer(d, 'kumanda', V); return [V.x, V.z]; } const k = K.kon.find(q => q.q.durak === no && q.biten === 'geri') || K.kon.find(q => q.q.durak === no && !q.biten); if (k) return [k.c.x, k.c.z]; inisYeri(d, V); return [V.x, V.z]; }
const hedefYazi = (d, no) => { const K = d.k; if (!K) return ''; if (K.tut) return K.tut.biten === 'geri' ? 'Konteyneri yerine götür' : 'Konteyneri çatala oturt'; if (K.catalda) return K.is ? 'Kolu bırakma, çatal insin' : 'Kolu çek, konteyneri boşalt'; const kal = K.kon.filter(q => q.q.durak === no && q.biten !== true).length; return kal ? K.kon.some(q => q.biten === 'geri') ? 'Boş konteyneri yerine götür' : 'Konteyneri arkasından tut' : 'Basamağa çık'; };

const DURAK = [
  { gel: [['Cemal Usta', 'İlkini göster bakayım Acemi. Arkasından tut, düz gir çatala.']] }, { gel: [['Cemal Usta', 'İki tane. Tekeri taşa takma.']] }, { gel: [['Cemal Usta', 'Son durak. İki tane, sonra çay.']] }
];
const adimlar = DUR.flatMap((S, no) => [
  { ad: 'sur' + no, hedef: 'Tutun, sıradaki durağa', kur(v, d) { kur(v, d, { s: no ? DUR[no - 1] : BASLA, bin: true }); if (!no) { d.telsiz('Nermin', 'Üç Yedi, cadde sizde. Altı buçukta otobüsler başlıyor.', 1.5); d.telsiz('Cemal Usta', 'Anlaşıldı. Acemi, sıkı tutun. Düşersen geri dönmem ha.', 0.3); } else if (S === SON) { d.telsiz('Tuncay', 'Büro burası. Üç Yedi, listeden şaşmayın lütfen.', 4); d.telsiz('Cemal Usta', 'Dedi listenin sahibi. Hadi gari.', 0.4); } }, her(dt, v, d) { d.bosPark(); const dur = sur2(d, dt, S, no); engeller(d); if (dur && !d.k.sozBitti) { d.k.sozBitti = true; for (const [k, m] of DURAK[no].gel) d.telsiz(k, m); } return dur; } },
  { ad: 'is' + no, hedef: (v, d) => d.k?.bin && !d.k.indi ? 'Atla' : hedefYazi(d, no), yer: (v, d) => nerede(d, no),
    kur(v, d) { if (!d.k || Math.abs(d.k.s - S) > 0.5 || !d.araclar.cop?.grup.visible) kur(v, d, { s: S, bin: true }); d.k.indi = false; d.yap([{ get x() { return d.oyuncu.x; }, get z() { return d.oyuncu.z; }, r: 9, ad: 'Atla', is() { d.k.bin = false; d.k.indi = true; d.oyuncu.birak(0.35); inisYeri(d, V); d.oyuncu.koyYumusak(V.x, V.z, d.kamyonBas + Math.PI * 0.75); d.ses1('bot-su'); } }]); },
    her(dt, v, d) { const K = d.k; isiklar(d); if (!K.indi) return false; if (K.bin) return true; it(d, dt); yanas(d, dt); K.oynuyor = Math.max(0, (K.oynuyor || 0) - dt * 4); if (K.catalda) { const k = K.catalda; if (k.gel && !K.is) { k.gel.t = Math.min(1, k.gel.t + dt * 4); k.e.koy(ara(k.gel.m, d.M.S.CatalIsi.yer(d.araclar.cop, M), k.gel.t)); } if (K.is) { K.is.deger(K.v); K.is.adim(dt); } } if (K.kolda > 0 && K.catalda && (K.kolda -= dt) <= 0) { d.oyuncu.birak(0.35); if (K.is && K.v > 0.06) d.tepki('kol'); } d.suren('hidrolik')?.guc(K.oynuyor > 0.5 ? 1 : 0); d.suren('hidrolik')?.hiz?.(K.yon > 0 ? 0.86 : 1.08); if (!K.oynuyor && !K.catalda) d.dolum(null); d.yap(isler(d, v, no)); return false; } }
]);
const P1 = new THREE.Vector3(), P2 = new THREE.Vector3(), Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), S1 = new THREE.Vector3(), MA = new THREE.Matrix4();
const ara = (a, b, t) => { a.decompose(P1, Q1, S1); b.decompose(P2, Q2, S1); return MA.compose(P1.lerp(P2, t), Q1.slerp(Q2, t), BIR); };

export default {
  no: 1, ad: 'İlk sabah', yer: 'Mevlana Caddesi, 05.30', araclar: ['cop'], sesler: ['catal', 'catal-bos', 'catal-dolu', 'telsiz-ac', 'telsiz-kapa', 'hidrolik-dur', 'bot-su', 'konteyner-kapak', 'defter-kapak', 'kalem-nokta', 'kalem-cizgi', 'bip'], duzen: 2, veri: () => ({ biten: [], isaret: {}, duzen: 2 }),
  adim: [...adimlar, { ad: 'defter', hedef: 'Aklında kalanı deftere işle', kur(v, d) { if (!d.k || !d.araclar.cop?.grup.visible) kur(v, d, { s: SON, bin: true }); d.defterAc?.({ ad: 'Mevlana Caddesi', yerler: KAP.map(q => ({ x: q.x, z: q.z, no: q.no, grup: q.durak, dogru: tur(q) === 'bos' ? 'bos' : tur(q) === 'tasan' ? 'dolu' : null })), isaret: v.isaret, soru: 'Hangileri boştu, hangileri taşmıştı?', amac: 'Kamyon her sabah hepsine gidiyor. Buraya yazarsan boşuna gidilen yerler ortaya çıkar.' }); }, her(dt, v, d) { if (!d.defterAc) return true; const s = d.defterBitti; if (!s) return false; d.defterBitti = null; v.isaret = s; for (const q of KAP) if (tur(q) !== 'dolu') d.kayit.nokta({ x: q.x, z: q.z, tur: tur(q) === 'bos' ? 'bos' : 'dolu', g: 1 }); return true; } }, { ad: 'son', sahne: 'g1son', kur(v, d) { if (!d.k || !d.araclar.cop?.grup.visible) kur(v, d, { s: SON, bin: true }); d.oyuncu.birak(0); } }]
};
export { rota, DUR, tur };
