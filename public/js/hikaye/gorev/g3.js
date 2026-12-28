// 3. görev, "Çay molası": boş arsadaki şantiye, 15.00. Parke taşları kucakla kamyonetin kasasına taşınır; nereye konduğu ağırlık merkezini belirler, araç o yana çöker.
// Sonra kamyoneti oyuncu sürer: borunun üstündeki toprak rampada dengesiz yük kayar ve dökülür (taşlar gerçek katı cisimdir, alet/kasa.js). Rampanın dibine geri geri, sensörün sesiyle yanaşılır; kasa kalkar, taşlar akar.
// Yola düşen taş yolda kalmaz: araç durunca inilir, taşlar eğilip toplanır, kasaya geri konur; hepsi dönmeden boşaltmaya geçilmez.
// Çay masası ara sahnesinden (sahne/g3cay.js) kalan halka d.kayit.k.secim.cay'dadır: [x, z, r]. Yeri Mevlana Meydanı'dır ve bir daha çıkmaz.
import * as THREE from 'three'; import { sik } from '../yonetmen.js'; import { bedenEk } from '../alet/beden.js'; import { KamyonetSur } from '../alet/surus.js'; import { TasKasa, rapier, kamyonetYaz, KY, TAS } from '../alet/kasa.js'; import { Santiye, santiyeAglari, YERLER, RAMPA, ALAN, OTURAK, HARITA, kot } from '../alet/santiye.js'; import { CayMasasi } from '../alet/masa.js'; import { EkSes } from '../alet/ek-ses.js'; import { Olay } from '../alet/olay.js'; import { direksiyonTut } from '../alet/direksiyon-eli.js'; import { bak } from '../alet/bakis.js'; import { DuvarHarita } from '../alet/duvar-harita.js'; import { Anahtar } from '../alet/anahtar.js'; import { TABLA } from '../alet/masa.js'; import { yumusakDon } from './g2.js'; import { ekli } from '../yuzey/ham-zemin.js';

const [R] = await Promise.all([rapier(), santiyeAglari()]);      // görev dosyası yüklenirken hazırlanır: adımlar beklemeden kurulur
const V = new THREE.Vector3(), V2 = new THREE.Vector3(), V3 = new THREE.Vector3(), M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), Q = new THREE.Quaternion(), BIR = new THREE.Vector3(1, 1, 1), { sin, cos, hypot, atan2, max, min, abs, PI, floor } = Math, yum = (a, b, v) => { v = sik((v - a) / (b - a)); return v * v * (3 - 2 * v); }, kar = (a, b, t) => a + (b - a) * t;
export const SAHA = { yer: [707, 562], yon: -0.34 }, YUK = 32, KUCAK = 8;
const S = sin(SAHA.yon), C = cos(SAHA.yon), [X0, Z0] = SAHA.yer;
export const dunya = (u, v) => [X0 + S * u + C * v, Z0 - C * u + S * v], yerel = (x, z) => [(x - X0) * S - (z - Z0) * C, (x - X0) * C + (z - Z0) * S];
export const YER = { basla: [-2.6, -3.6], palet: YERLER.palet[1], masa: YERLER.masa, yol: [-7.4, -3.4] };
export const veri = () => ({ tas: null, arac: null, dusen: -1, dustu: 0, bosaldi: 0, cay: 0 });

// ---- kurulum ----
/** Açılış sahnesinde kahramanın koyduğu ilk kucak: kasanın sağ önü. Oyun onunla başlar, gerisini (ve dengeyi) oyuncu tamamlar */
const ILK = [0.58, 1.40]; export function ilkKucak(k, n = KUCAK) { k.K.koy(...ILK, n); k.K.tas.slice(-n).forEach(t => { t.ilk = true; }); }
export function kur(v, d) {
  if (d.k?.g === 3 && d.araclar.kamyonet?.grup.visible) return d.k; const E = d.esyalar(X0, Z0), k = d.k = { g: 3, t: 0, ses: new EkSes(d), O: new Olay(d), damper: 0, suruyor: false, el: [], sars: 0 }; k.ses.hazirla(); d.trafikAz(0); d.saat(15.0); d.bosPark = d.parkBosalt?.([dunya(-6, -2), dunya(5, -2), dunya(16, -2)], 17); d.bosPark?.();
  const s = k.s = new Santiye({ ...SAHA, zemin: d.zemin }).kur(); d.isle?.(s.grup); d.grup.add(s.grup); k.zemin = (x, z) => s.zemin(x, z); { const Y = d.oyuncu.yaya, y0 = Y.zemin, o0 = d.oyuncu.zemin, r = f => ekli((x, z) => f(x, z) + kot(...yerel(x, z)), d.zemin); Y.zemin = r(y0); if (y0.dose) Y.zemin.dose = y0.dose; d.oyuncu.zemin = r(o0); k.zeminGeri = () => { Y.zemin = y0; d.oyuncu.zemin = o0; }; } /* toprak rampaya yürüyerek de çıkılır: düşen taşlar oradadır */ { const q = k.harita = new DuvarHarita(d); d.isle?.(q.grup); s.grup.add(q.grup); q.grup.position.set(...HARITA); q.grup.position.applyMatrix4(s.esyaM.matrix); }
  for (const [u, w, a] of YERLER.palet) { const [x, z] = dunya(u, w); E.ekle('palet', { yer: [x, d.zemin(x, z), z], yon: PI / 2 - SAHA.yon - a }); } { const [x, z] = dunya(...YERLER.kum); E.ekle('kum', { yer: [x, d.zemin(x, z), z], yon: 0.4, olcek: 1.25 }); const [kx, kz] = dunya(-1.7, -7.72); E.ekle('kurek').koy(M.compose(V.set(kx, d.zemin(kx, kz) + 0.96, kz), Q.setFromEuler(new THREE.Euler(-0.2, 0.3, 0.05)), BIR)); }
  // kamyonet: yan ve arka kapaklar açık, mandalları kırık
  const a = d.arac('kamyonet'); a.kir?.(0.62); a.hareket('damper', 0); a.hareket('yuk', 0); for (const q of ['kapak', 'yanSag', 'yanSol']) a.hareket(q, 0.985); a.isik({ park: 0, tepe: 0 }); const [ax, az] = v.arac || dunya(YERLER.arac[0], YERLER.arac[1]); k.sur = new KamyonetSur({ x: ax, z: az, bas: v.arac ? v.arac[2] : SAHA.yon, zemin: k.zemin, dolu: (x, z, r) => aracEngel(d, x, z, r) }); k.sur._adim(0.001, 0, 0, 4); kamyonetYaz(a, k.sur);
  // taşlar: kasadakiler ve düşenler katı cisim, kalanı paletin üstünde
  const ko = [[ALAN[0], ALAN[1]], [ALAN[2], ALAN[1]], [ALAN[0], ALAN[3]], [ALAN[2], ALAN[3]]].map(q => dunya(...q)), xs = ko.map(q => q[0]), zs = ko.map(q => q[1]); k.K = new TasKasa(R, { kok: [X0, d.zemin(X0, Z0), Z0], zemin: k.zemin, alan: [min(...xs), min(...zs), max(...xs), max(...zs)] }); k.K.yer(a.grup.matrixWorld); const doldur = () => { if (v.tas) k.K.oku(v.tas); else if (!v.bosaldi) ilkKucak(k); }; doldur(); k.sur.yuk = k.K.yuk(); for (let i = 0; i < 90; i++) { k.sur.adim(1 / 60, 0, 0); kamyonetYaz(a, k.sur); k.K.yer(a.grup.matrixWorld); } if (k.K.tas.length) { k.K.boz(); k.K = new TasKasa(R, { kok: [X0, d.zemin(X0, Z0), Z0], zemin: k.zemin, alan: [min(...xs), min(...zs), max(...xs), max(...zs)] }); k.K.yer(a.grup.matrixWorld); doldur(); }
  // masa hep oradadır; bardaklar çay demlenince gelir
  k.masa = new CayMasasi(); d.isle?.(k.masa.grup); s.grup.add(k.masa.grup); k.masa.grup.position.set(YERLER.masa[0], s.masaY, YERLER.masa[1]); for (const q of k.masa.buharKur()) { d.isle?.(q.ag); d.grup.add(q.ag); } cayGor(k, false);
  k.ust = []; const [pu, pw, pa] = YER.palet, kalan = YUK - k.K.tas.length; for (let i = 0; i < YUK; i++) { const [x, z] = dunya(pu + (i % 4 - 1.5) * 0.232, pw + (floor(i / 4) - 3.5) * 0.119), e = E.ekle('parke'); e.yer0 = [x, d.zemin(x, z) + 0.772, z, PI / 2 - SAHA.yon - pa + 0.03 * sin(i * 7)]; e.yerlestir(...e.yer0); k.ust.push(e); if (i >= kalan) { e.goster(false); } } k.ust.length = kalan; k.tasE = new Map(); k.hepsi = E; tasCiz(d);
  const once = d.temizlik; d.temizlik = () => { once?.(); d.temizlik2?.(); k.zeminGeri(); k.K.boz(); k.masa.boz(); k.anahtar?.boz(); k.harita.boz(); k.s.boz(); bedenEk(d.isci).sil(); d.isci.elHedef('sag', null).elHedef('sol', null); d.k = null; d.temizlik2 = null; }; const [bx, bz] = dunya(...YER.basla); d.oyuncu.koy(bx, bz, AC_BAK, AC_BAK); engeller(d); return k;
}
export const AC_BAK = SAHA.yon - 0.62;
const aracEngel = (d, x, z, r) => { const [u, v] = yerel(x, z); if (u < ALAN[0] + 1.2 || u > ALAN[2] - 0.6 || v < ALAN[1] + 1 || v > ALAN[3] - 1.2) return true; const e = d.kutular; d.kutular = d.k?.kutSab || []; const s = d.dolu(x, z, r); d.kutular = e; return s; };
export function engeller(d) { const k = d.k, l = k.s.engeller(); k.kutSab = l.filter(q => q.u !== RAMPA.u0); const m = d.aracKutu(d.araclar.kamyonet); d.engel([...k.kutSab, ...(k.suruyor ? [] : m)]); }

/** Çaydan sonra kahramanın durduğu yer (masanın yereli): sahne burada biter, oyun buradan sürer */
export const MASA_ONU = [-0.03, 0.82];
const DUZEY = { mudur: 0.12, tuncay: 0.92, nermin: 0.06, cemal: 0.05, acemi: 0.35 };
/** İçilmiş bardaklar; tüten bir tek dolu olandır. ilk: sahneden önceki hâl */
export function cayDuzeyi(k, ilk = false) { for (const [ad, b] of Object.entries(k.masa.b)) b.seviyeKoy(ilk ? b.ilk ?? b.seviye : DUZEY[ad]); for (const q of k.masa.buhar) q.ag.visible = k.cayVar && (ilk || q.b === k.masa.b.tuncay); }
/** Hurdalığın anahtarı masada, Cemal'in bardağının önünde */
export function anahtarKoy(d) { const k = d.k; if (!k.anahtar) { k.anahtar = new Anahtar(); d.isle?.(k.anahtar.grup); k.masa.grup.add(k.anahtar.grup); } k.anahtar.grup.visible = true; return k.anahtar.koy(0.140, TABLA.y + 0.0012, 0.215, 0.35); }
export function cayGor(k, v) { k.cayVar = v; for (const b of Object.values(k.masa.b)) b.ilk ??= b.seviye; for (const b of Object.values(k.masa.b)) b.grup.visible = v; for (const q of k.masa.buhar) q.ag.visible = v; }
// ---- her karede: yük, makas, taşlar ----
function tasCiz(d) { const k = d.k; for (const t of k.K.tas) { let e = k.tasE.get(t); if (!e) k.tasE.set(t, e = k.hepsi.ekle('parke')); if (t.uyku && t.g.isSleeping()) continue; t.uyku = t.g.isSleeping(); e.koy(k.K.matris(t, M)); } for (const [t, e] of k.tasE) if (!k.K.tas.includes(t)) { e.sil(); k.tasE.delete(t); } }
export function surekli(dt, v, d) {
  const k = d.k, a = d.araclar.kamyonet; if (!dt) return; k.t += dt; k.O.adim(dt); d.bosPark?.(); if (!k.suruyor) k.sur.adim(dt, 0, 0); k.sur.yuk = k.K.yuk(); kamyonetYaz(a, k.sur); a.hareket('damper', k.damper); k.K.yer(a.grup.matrixWorld, k.damper); k.K.adim(dt); tasCiz(d); if (k.K.vur > 0.12 && k.t - (k.sonVur || 0) > 0.05) { k.sonVur = k.t; k.ses.cal('tas', { g: 0.4 + 0.6 * k.K.vur, hiz: 0.88 + 0.24 * abs(sin(k.t * 37)) }); d.titret?.(0.05); }
  if (k.cayVar && !k.masaElle) k.masa.adim(dt, 0); const y = k.sur.yat, e = abs(y - (k.yatO ?? y)) + abs(k.sur.bas2 - (k.basO ?? k.sur.bas2)); k.yatO = y; k.basO = k.sur.bas2; k.gicir = (k.gicir || 0) + e; if (k.gicir > 0.035 && !k.suruyor) { k.gicir = 0; d.ses1('hidrolik-dur', { g: 0.35, hiz: 0.55 }); }
}

// ---- duvardaki harita: bakmak zorunlu değildir, bakan haritaya sığmayanları da görür ----
export const haritaOnu = (uz = 1.0) => dunya(HARITA[0], HARITA[2] + uz);
/** Elin boş ve haritanın önündeysen: "Haritaya bak". İlkinde bütünü, sonra kenardaki küçük yazıları gösterir */
export function haritaIsi(d) {
  const k = d.k, o = d.oyuncu, [x, z] = haritaOnu(); if (o.mod || k.mes || hypot(o.x - x, o.z - z) > 1.5) return null; return { x, z, r: 1.5, ad: 'Haritaya bak', is: () => { const [hx, hz] = dunya(HARITA[0], HARITA[2]), y = d.zemin(hx, hz) + HARITA[1], n = (k.haritaN = (k.haritaN || 0) + 1), ilk = n === 1, [px, pz] = ilk ? dunya(HARITA[0] - 0.10, HARITA[2] + 1.16) : dunya(HARITA[0] + 0.12, HARITA[2] + 0.70), [gx, gz] = dunya(HARITA[0] + 0.30, HARITA[2]); if (n < 3) k.O.bir(ilk ? 'harita' : 'harita-2');
    k.mes = true; bak(d, { yer: haritaOnu(1.35), p: [px, y + (ilk ? 0.04 : 0), pz], h: ilk ? [hx, y, hz] : [gx, y - 0.04, gz], fov: ilk ? 46 : 42, sure: 9, bitti: () => { k.mes = false; } }); } };
}

// ---- kucak ----
const elde = d => d.k.el.length;
/** Kucaktaki i. taşın yeri: iki sütun, dört kat; w: gövdeye göre [sağ, yukarı, ileri] */
const kucakYeri = (d, i, m) => { const o = d.isci, b = d.oyuncu.mod ? d.k.bas ?? d.oyuncu.don : d.oyuncu.don, s = sin(b), c = cos(b), n = elde(d), kat = floor(i / 2), yan = (i % 2 ? 1 : -1) * 0.051, hz = d.oyuncu.mod ? 0 : min(1, hypot(d.oyuncu.yaya.vx, d.oyuncu.yaya.vz)), eg = d.k.egik || 0, y = o.y + 0.93 - 0.30 * eg - 0.012 * n + kat * 0.081 + 0.012 * hz * sin(d.k.t * 11), f = 0.30 + 0.12 * eg + yan + 0.004 * sin(i * 5), x = 0.006 * sin(i * 3 + 1); return m.compose(V.set(o.x + s * f + c * x, y, o.z - c * f + s * x), Q.setFromEuler(new THREE.Euler(0, -b + 0.03 * sin(i * 7), 0)), BIR); };
function kucak(d, dt) {
  const k = d.k, n = elde(d), o = d.isci, U = k.uzan, eg = k.egik || 0; for (let i = 0; i < n; i++) { const t = k.el[i]; t.u = min(1, t.u + dt / 0.26); kucakYeri(d, i, M); const u = yum(0, 1, t.u); if (u < 1) { V.setFromMatrixPosition(M).lerp(t.p, 1 - u); V.y += 0.18 * sin(PI * u); M2.copy(M).setPosition(V); t.e.koy(M2); } else t.e.koy(M); }
  if (n || U) { const b = d.oyuncu.mod ? k.bas ?? d.oyuncu.don : d.oyuncu.don, s = sin(b), c = cos(b), y = o.y + 0.93 - 0.30 * eg - 0.012 * n, f = 0.27 + 0.12 * eg; for (const [ad, q] of [['sag', 1], ['sol', -1]]) { const w = U && (U.iki || q > 0) ? U.w : 0; V.set(o.x + s * f + c * q * 0.112, y + 0.012, o.z - c * f + s * q * 0.112); if (w) { V.lerp(V2.set(U.x + c * q * 0.118, U.y, U.z + s * q * 0.118), w); V.y += U.kalk; } /* el taşı yanından kavrar: avuç kucaktakiyle aynı yana bakar, bilek dönmez */ o.elHedef(ad, V, { avuc: V2.set(-c * q * 0.75, kar(0.66, -0.12, w), -s * q * 0.75).normalize().clone(), boru: V3.set(s, 0.1, -c).clone(), sik: 0.35, r: 0.03 }); } k.elli = true; if (n) bedenEk(o).iste('kucak', 1, { y: n / KUCAK }, 0.4); } else if (k.elli) { k.elli = false; o.elHedef('sag', null).elHedef('sol', null); bedenEk(o).iste('kucak', 0, {}, 0.35); } d.oyuncu.yavas = 1 - 0.42 * n / KUCAK;
}
/** Kasanın neresine uzanılır: oyuncunun yerinden 60 cm ileri, kasanın içinde. null: uzak */
export function kasaYeri(d, uz = 0.62) { const k = d.k, o = d.oyuncu; V.set(o.x, k.K.mat.elements[13] + KY, o.z).applyMatrix4(k.K.ters); const x = V.x, z = V.z, dx = max(0, abs(x) - 0.95), dz = max(0, z - 2.79, 0.05 - z); if (hypot(dx, dz) > 0.95 || z < -0.35 || dx + dz < 0.01 && z < 2) return null; const b = o.don - k.sur.bas, L = [sin(b), -cos(b)], ic = [x > 0.95 ? -1 : x < -0.95 ? 1 : 0, z > 2.7 ? -1 : 0], n = hypot(...ic) || 1; if ((L[0] * ic[0] + L[1] * ic[1]) / n < 0.25) return null; return [sik(x + ic[0] / n * uz + L[0] * 0.12, -0.74, 0.74), sik(z + ic[1] / n * uz + L[1] * 0.12, 0.30, 2.62)]; }
const paletYeri = () => dunya(YER.palet[0], YER.palet[1] + 0.95);
function birTas(d) { const k = d.k, e = k.ust.pop(); if (!e) return false; k.el.push({ e, u: 0, p: V.set(e.yer0[0], e.yer0[1], e.yer0[2]).clone() }); k.ses.cal('tas', { g: 0.35, hiz: 1.15 + 0.1 * sin(k.t * 9) }); return true; }
/** Kucaktakileri kasaya koyar */
function indir(d, v, [x, z]) {
  const k = d.k, o = d.oyuncu, n = elde(d), px = o.x, pz = o.z, y = o.yaya.zemin(px, pz), b = o.don, q = { t: 0 }; k.bas = b; k.mes = true; bedenEk(d.isci).iste('egil', 1, { a: 0.55, m: 0.03 }, 0.3); const bas = k.el.map(t => new THREE.Matrix4()); o.is({ durus: 'dur', gecis: 0.2, yer: () => ({ x: px, y, z: pz, bas: b }), her: dt => {
    const e = q.t; q.t += dt; if (q.t < 0.42) return; if (e < 0.42) { k.el.forEach((t, i) => kucakYeri(d, i, bas[i])); q.hed = Array.from({ length: n }, (_, i) => { const c = i % 4; return [x + (c & 1 ? 1 : -1) * 0.103, KY + k.K.ust(x + (c & 1 ? 1 : -1) * 0.103, z + (c >> 1 ? 1 : -1) * 0.053) + 0.02 + (i >> 2) * 0.083, z + (c >> 1 ? 1 : -1) * 0.053]; }); }
    if (!q.son) { const u = yum(0.42, 0.86, q.t); k.tasiyor = u; k.el.forEach((t, i) => { V.setFromMatrixPosition(bas[i]); V2.set(...q.hed[i]).applyMatrix4(k.K.mat); V.lerp(V2, u); V.y += 0.10 * sin(PI * u); Q.setFromRotationMatrix(bas[i]).slerp(new THREE.Quaternion().setFromRotationMatrix(k.K.mat), u); t.e.koy(M.compose(V, Q, BIR)); }); V.set(x, KY + 0.10, z).applyMatrix4(k.K.mat); for (const [ad, s] of [['sag', 1], ['sol', -1]]) d.isci.elHedef(ad, V2.set(px + sin(b) * 0.28 + cos(b) * s * 0.12, d.isci.y + 0.95, pz - cos(b) * 0.28 + sin(b) * s * 0.12).lerp(V3.set(V.x + cos(b) * s * 0.13, V.y + 0.05, V.z + sin(b) * s * 0.13), u * 0.8).clone(), { sik: 0.35, r: 0.03 }); }
    if (q.t >= 0.86 && !q.son) { q.son = true; for (const t of k.el) t.e.sil(); k.el = []; k.K.koy(x, z, n); k.sur.yatV += (x > 0 ? 1 : -1) * 0.02; k.ses.cal('tas', { g: 1, hiz: 0.8 }); d.titret?.(0.2); bedenEk(d.isci).iste('egil', 0, {}, 0.35); d.isci.elHedef('sag', null).elHedef('sol', null); } if (q.t > 1.15) { k.mes = false; k.tasiyor = 0; k.bas = undefined; o.birak(0.25); engeller(d); if (k.topN) return sakla(v, d); v.tas = k.K.yaz(); d.sayac(YUK / KUCAK, floor(k.K.yuk().n / KUCAK)); d.g.kaydet(); }
  } });
}
/** Kasadaki taşları geri alır */
function geriAl(d, v, l) { const k = d.k; k.mes = true; bedenEk(d.isci).iste('egil', 1, { a: 0.6, m: 0.05 }, 0.25); let i = 0, t = 0; const n = min(KUCAK - elde(d), l.length), o = d.oyuncu, px = o.x, pz = o.z, y = d.zemin(px, pz), b = o.don; k.bas = b; o.is({ durus: 'dur', gecis: 0.2, yer: () => ({ x: px, y, z: pz, bas: b }), her: dt => { t += dt; while (i < n && t > 0.25 + i * 0.09) { const q = l[i++]; k.K.matris(q, M); const e = k.hepsi.ekle('parke'); k.el.push({ e, u: 0, p: V.setFromMatrixPosition(M).clone() }); k.K.sil(q); k.ses.cal('tas', { g: 0.4, hiz: 1.1 }); } if (t > 0.6 + n * 0.09) { bedenEk(d.isci).iste('egil', 0, {}, 0.3); k.mes = false; k.bas = undefined; o.birak(0.25); v.tas = k.K.yaz(); d.sayac(YUK / KUCAK, floor(k.K.yuk().n / KUCAK)); } } }); }

// ---- düşen taşlar ----
const UZAN = 1.45, tasYeri = (k, t) => { const p = t.g.translation(); return [p.x + k.K.kok[0], p.z + k.K.kok[2]]; };
/** Yerde ve kucakta kalan taş: hepsi kasaya dönünce 0 */
export const kalan = d => d.k.K.dokulen.length + elde(d);
/** Oyuncuya en yakın düşmüş taş: { t, x, z, u: uzaklık } */
function yakinTas(d) { const k = d.k, o = d.oyuncu; let e = null; for (const t of k.K.dokulen) { const [x, z] = tasYeri(k, t), u = hypot(x - o.x, z - o.z); if (!e || u < e.u) e = { t, x, z, u }; } return e; }
/** (x, z)'ye en yakın, ayakta durulabilen yer; r metre içinde yoksa null */
function bosYer(d, x, z, r) { for (let q = 0; q <= r + 1e-6; q += 0.3) for (let i = 0, n = q ? 14 : 1; i < n; i++) { const a = i / n * 2 * PI, X = x + q * cos(a), Z = z + q * sin(a), [u, w] = yerel(X, Z); if (u > ALAN[0] + 1.2 && u < ALAN[2] - 1.2 && w > ALAN[1] + 1.2 && w < ALAN[3] - 1.2 && !d.dolu(X, Z, 0.42)) return [X, Z]; } return null; }
/** Arabanın altında, kum yığınında ya da sahanın dışında kalan taş, en yakın açık yere alınır: hiçbiri erişilmez kalmaz */
function erisilir(d) {
  const k = d.k; let n = 0; for (const t of k.K.dokulen) { const [x, z] = tasYeri(k, t), [u, w] = yerel(x, z), y = t.g.translation().y + k.K.kok[1], dis = y < k.zemin(x, z) - 0.4 || u < ALAN[0] + 0.6 || u > ALAN[2] - 0.6 || w < ALAN[1] + 0.6 || w > ALAN[3] - 0.6; if (!dis && (t.hz > 0.3 || bosYer(d, x, z, 0.9))) continue;
    const q = bosYer(d, ...dunya(sik(u, ALAN[0] + 1.5, ALAN[2] - 1.5), sik(w, ALAN[1] + 1.5, ALAN[3] - 1.5)), 9); if (!q) continue; const X = q[0] + 0.24 * (n % 3 - 1), Z = q[1] + 0.24 * (floor(n / 3) % 3 - 1); n++; k.K.tasi(t, X, k.zemin(X, Z) + 0.09, Z); }
}
/** Taşa bir iki adım yaklaşır, eğilir, elinin altındakilerden en çok üçünü kucağına alır */
function yerdenAl(d, v, e) {
  const k = d.k, o = d.oyuncu, x0 = o.x, z0 = o.z, b0 = o.don, yon = atan2(e.x - x0, z0 - e.z), don = atan2(sin(yon - b0), cos(yon - b0)); let hx = x0, hz = z0; if (e.u > 0.5) { const a = (e.u - 0.46) / e.u, x = x0 + (e.x - x0) * a, z = z0 + (e.z - z0) * a; if (!d.dolu(x, z, 0.3)) { hx = x; hz = z; } }
  const yol = hypot(hx - x0, hz - z0), tY = max(0.12, yol / 1.3, abs(don) / 5), S2 = sin(yon), C2 = cos(yon), l = k.K.dokulen.map(t => { const [x, z] = tasYeri(k, t), dx = x - hx, dz = z - hz; return { t, u: t === e.t ? -1 : hypot(dx, dz), on: dx * S2 - dz * C2 }; }).filter(q => q.u < 0 || q.u < 0.95 && q.on > 0.12 && q.t.hz < 0.6).sort((a, b) => a.u - b.u).slice(0, min(3, KUCAK - elde(d))).map(q => q.t), EG = 0.34, TA = 0.44, tSon = tY + EG + l.length * TA; let t = 0, i = 0, tut = null; k.mes = true;
  o.is({ durus: yol > 0.15 ? 'yuru' : 'dur', gecis: 0.2, yer: () => { const u = yum(0, 1, t / tY), x = kar(x0, hx, u), z = kar(z0, hz, u); k.bas = b0 + don * u; return { x, y: o.yaya.zemin(x, z), z, bas: k.bas }; }, her: dt => {
    const e0 = t; t += dt; if (t >= tY && e0 < tY) { d.isci.durus('dur', { gecis: 0.2 }); bedenEk(d.isci).iste('egil', 1, { a: 0.95, m: 0.24 }, EG); } k.egik = yum(tY, tY + EG, t) * (1 - yum(tSon, tSon + 0.34, t));
    const q = l[i], s = t - tY - EG - i * TA; if (q && s >= -0.12) { if (!tut) { k.K.matris(q, M); V.setFromMatrixPosition(M); tut = k.uzan = { x: V.x, y: V.y + 0.045, z: V.z, w: 0, kalk: 0, iki: !elde(d), al: 0 }; } if (!tut.al) tut.w = yum(-0.12, 0.16, s); if (s >= 0.16 && !tut.al) { tut.al = 1; k.K.matris(q, M); const es = k.hepsi.ekle('parke'); es.koy(M); k.el.push({ e: es, u: 0, p: V.setFromMatrixPosition(M).clone() }); const [qx, qz] = tasYeri(k, q); k.K.sil(q); for (const n of k.K.dokulen) { const [nx, nz] = tasYeri(k, n); if (hypot(nx - qx, nz - qz) < 0.5) n.g.wakeUp(); } k.ses.cal('tas', { g: 0.4, hiz: 1.05 + 0.1 * sin(k.t * 9) }); d.titret?.(0.04); } if (tut.al) { const u = yum(0, 1, min(1, (s - 0.16) / 0.26)); tut.w = 1 - u; tut.kalk = 0.18 * sin(PI * u); } if (s >= TA - 0.12) { i++; tut = k.uzan = null; } }
    if (t >= tSon && e0 < tSon) bedenEk(d.isci).iste('egil', 0, {}, 0.34); if (t > tSon + 0.36) { k.mes = false; k.uzan = null; k.egik = 0; k.bas = undefined; o.birak(0.2); if (k.topN) sakla(v, d); else v.tas = k.K.yaz(); }
  } });
}
/** Toplarken kontrol noktası: kucaktaki taş oyuncunun ayağının dibine yazılır, araç olduğu yerde kalır */
function sakla(v, d) { const k = d.k, m = k.sur, o = d.oyuncu, t = v.tas = k.K.yaz(), r = q => Math.round(q * 1000) / 1000; k.el.forEach((_, i) => { const x = o.x + 0.26 * (i % 3 - 1), z = o.z + 0.26 * (floor(i / 3) - 1); t.d.push([r(x), r(k.zemin(x, z) + 0.05), r(z), 0, 0, 0, 1]); }); v.arac = [m.x, m.z, m.bas]; d.g?.kaydet?.(); }
const rampada = d => abs(yerel(d.k.sur.x, d.k.sur.z)[0] - RAMPA.u0) < 6.2;
/** Yola taş düştüyse toplatır. Dönüş: iş sürüyor, adım bitemez */
function toplat(dt, v, d) {
  const k = d.k, o = d.oyuncu, n = elde(d), kal = kalan(d); if (!kal && !k.topN) return false; if (kal) { k.topN = max(k.topN || 0, kal); v.dustu = max(v.dustu || 0, kal); k.tamam = 0; } d.sayac(k.topN, k.topN - kal);
  if (k.suruyor) {
    if (!kal) { k.topN = 0; k.min = k.K.yuk().n; v.dusen = 0; d.sayac(0); d.yap([]); return false; }
    k.inT = abs(k.sur.hiz) < 0.06 ? (k.inT || 0) + dt : 0; if (k.inT > 0.4 && k.inT - dt <= 0.4) { sakla(v, d); if (!rampada(d)) k.O.bir('topla'); }
    d.yap(k.inT > 0.4 ? [{ x: o.x, z: o.z, r: 9, ad: 'Kamyonetten in', is: () => { k.inT = 0; d.suren('teker-parke')?.guc(0); in_(d); erisilir(d); } }] : []); return true;
  }
  if (!k.tasiyor) kucak(d, dt); if (k.mes) { d.yap([]); return true; } if ((k.erT = (k.erT ?? 0) - dt) <= 0) { k.erT = 1; erisilir(d); }
  const l = [], e = yakinTas(d), ky = n ? kasaYeri(d) : null, [bx, bz] = kapi(d); if (e && e.u < UZAN && n < KUCAK) l.push({ x: o.x, z: o.z, r: 1, ad: 'Taşı al', is: () => yerdenAl(d, v, e) }); else if (ky) l.push({ x: o.x, z: o.z, r: 1, ad: 'Kasaya koy', is: () => indir(d, v, ky) }); else if (!n) l.push({ x: bx, z: bz, r: 1.2, ad: 'Kamyonete bin', is: () => { o.yavas = 1; bin(d); } });
  if (!kal && !k.tamam) { k.tamam = 1; k.O.duzel('dus'); } d.yap(l); return true;
}
/** Toplarken ekranda yazan iş ve okun gösterdiği yer; toplanacak taş yoksa null */
const topHedef = d => { const k = d.k; if (!k?.topN) return null; const n = elde(d), y = k.K.dokulen.length; if (k.suruyor) return y ? rampada(d) ? 'Taş düştü. Rampadan in, dur' : 'Dur, in, düşen taşları topla' : null; return n && (n >= KUCAK || !y) ? 'Taşları kasaya koy' : y ? `Düşen taşları topla: ${y} kaldı` : 'Kamyonete bin'; };
const topYer = d => { const k = d.k, n = elde(d), y = k.K.dokulen.length; if (k.suruyor && rampada(d)) return dunya(...YERLER.varis); if (y && n < KUCAK) { const e = yakinTas(d); return [e.x, e.z, 1.0, 0.5]; } if (n) { V.set(d.oyuncu.x, k.K.mat.elements[13], d.oyuncu.z).applyMatrix4(k.K.ters); V.set(V.x > 0 ? 1.35 : -1.35, KY, 1.4).applyMatrix4(k.K.mat); return [V.x, V.z, 1.2]; } return [...kapi(d), 1.2]; };

// ---- 1. yükleme ----
const kapi = d => { d.araclar.kamyonet.nokta('kapiSol').getWorldPosition(V); return [V.x, V.z]; };
const denge = k => max(abs(k.sur.yat) / 0.085, abs(k.sur.bas2) / 0.1);
const yukle = {
  ad: 'yukle', hedef: (v, d) => !d.k ? 'Parkeyi kamyonete yükle' : elde(d) ? 'Kasaya koy, dengeyi gözet' : d.k.ust.length ? 'Paletten taş al' : d.k.K.dokulen.length ? 'Düşen taşları topla' : 'Kamyonete bin', yer: (v, d) => { if (!d.k || !elde(d) && d.k.ust.length) return paletYeri(); if (elde(d)) return null; const e = yakinTas(d); return e ? [e.x, e.z, 1.0, 0.5] : kapi(d); },
  kur(v, d) { const k = kur(v, d); d.sayac(YUK / KUCAK, floor(k.K.yuk().n / KUCAK)); if (!v.tas) d.telsiz('Cemal Usta', 'Kapakların mandalı kırık. Dengeli koy, yoksa rampada döker.', 0.7); },
  her(dt, v, d) {
    const k = d.k, o = d.oyuncu, n = elde(d); if (!k.tasiyor) kucak(d, dt); if (k.mes) { d.yap([]); return false; } const [px, pz] = paletYeri(), up = hypot(o.x - px, o.z - pz), l = [], ky = kasaYeri(d), yn = k.K.yuk().n;
    if (d.basili && k.aliyor && up < 1.25 && n < KUCAK && k.ust.length) { k.at = (k.at || 0) + dt; if (!k.at0) { k.at0 = true; bedenEk(d.isci).iste('egil', 1, { a: 0.42, m: 0.02 }, 0.3); } if (k.at > 0.2) { k.at -= 0.2; birTas(d); } } else if (k.at0) { k.at0 = false; k.at = 0; bedenEk(d.isci).iste('egil', 0, {}, 0.3); }
    k.aliyor = up < 1.25 && n < KUCAK && k.ust.length > 0; if (k.aliyor) l.push({ x: px, z: pz, r: 1.25, ad: 'Taş al', tut: true, is: () => {} }); else if (n && ky) l.push({ x: o.x, z: o.z, r: 1, ad: 'Bırak', is: () => indir(d, v, ky) });
    const [bx, bz] = kapi(d); const yerde = k.K.dokulen.length, e = yerde && !k.aliyor && !(n && ky) && n < KUCAK ? yakinTas(d) : null; if (yerde && (k.erT = (k.erT ?? 0) - dt) <= 0) { k.erT = 1; erisilir(d); } if (!n && yn >= YUK - 4 && !k.ust.length && !yerde) l.push({ x: bx, z: bz, r: 1.1, ad: 'Bin', is: () => { k.bindi = true; k.O.bir(denge(k) < 0.75 ? 'yuk-iyi' : denge(k) > 1.25 ? 'yuk-egri' : 'yuk-orta'); } }); if (e && e.u < UZAN) l.push({ x: o.x, z: o.z, r: 1, ad: 'Düşenleri topla', is: () => yerdenAl(d, v, e) }); else if (!n && hypot(o.x - bx, o.z - bz) > 1.2 && !k.aliyor) { if (ky && yn && (denge(k) > 1 || !k.ust.length)) { const q = k.K.tas.filter(t => t.kasada).map(t => { k.K._yerel(t, V); return [hypot(V.x - ky[0], V.z - ky[1]) - V.y * 0.5, V.y, t]; }).filter(q => q[0] < 0.1).sort((a, b) => b[1] - a[1]).map(q => q[2]).slice(0, KUCAK); if (q.length) l.push({ x: o.x, z: o.z, r: 1, ad: 'Geri al', is: () => { k.O.hata('geri-al'); geriAl(d, v, q); } }); } }
    if (!n) { const q = haritaIsi(d); if (q) l.push(q); } d.yap(l); const O = k.O, yn0 = k.yn0 ?? yn; if (yn > KUCAK) O.bir('makas', { acil: false });
    if (yn !== yn0) k.yukT = k.t; k.yn0 = yn; if (k.yukT !== undefined && k.t - k.yukT > 0.9) { k.yukT = undefined; if (denge(k) > 1.25 && yn > KUCAK) O.hata(abs(k.sur.yat) / 0.085 >= abs(k.sur.bas2) / 0.1 ? k.sur.yat > 0 ? 'yan-sag' : 'yan-sol' : 'arka'); else if (denge(k) < 0.9) O.duzel('yan-sag', 'yan-sol', 'arka'); }
    if (yerde > (k.yerde0 ?? yerde)) { O.hata('dus-yukle'); d.titret?.(0.1); } else if (!yerde && k.yerde0) O.duzel('dus-yukle'); k.yerde0 = yerde; if (n && n < 4 && k.ust.length > 3) { if (O.sure('az', up > 2.6, dt, 0.8) && !k.azS) { k.azS = 1; O.hata('az-kucak'); } } else { if (n === KUCAK) O.duzel('az-kucak'); if (!n) k.azS = 0; }
    const hz = o.mod ? 0 : hypot(o.yaya.vx, o.yaya.vz); O.sureli('bekle-kucak', n >= 5 && hz < 0.1 && !k.aliyor, dt, 9); O.sureli('kos-kucak', n >= 5 && hz > 1.75, dt, 0.8); if (!n && yn > yn0) O.duzel('bekle-kucak'); return !!k.bindi;
  }, birak(v, d) { if (d.k) { v.tas = d.k.K.yaz(); } }, bitir(v, d) { v.tas = d.k.K.yaz(); d.k.bindi = false; d.oyuncu.yavas = 1; d.sayac(0); }
};
// ---- 2. sürüş ----
export function bin(d) {
  const k = d.k, a = d.araclar.kamyonet; k.suruyor = true; engeller(d); a.isik({ park: 1 }); bedenEk(d.isci).iste('surucu', 1, { yuk: 0.36, on: 0.42 }, 0.2); d.oyuncu.ky = k.sur.bas; d.oyuncu.ke = 0.16;
  d.oyuncu.is({ durus: 'otur', secenek: { yukseklik: 0.36 }, gecis: 0.3, yer: () => { V.set(-0.42, 0.80, -1.50).applyMatrix4(a.grup.matrixWorld); return { x: V.x, y: V.y, z: V.z, bas: k.sur.bas }; }, her: () => { if (a.direksiyon) direksiyonTut(d.isci, a.direksiyon, { r: 0.165 }); }, kamera: (kam, dt) => { const o = d.oyuncu, m = k.sur; if (o.durgun > 0.9 && abs(m.hiz) > 0.25 && k.damper < 0.01) o.donYavas(m.bas, 0.035); const e = sik(0.17 + o.ke * 0.8, 0.05, 1.2), uz = 7.4, f = -0.6, y = k.kamY = kar(k.kamY ?? m._d?.y ?? 0, a.grup.position.y, 1 - Math.exp(-dt * 5)); V.set(m.x + sin(m.bas) * f - sin(o.ky) * cos(e) * uz + cos(o.ky) * 0.35, y + 1.25 + sin(e) * uz, m.z - cos(m.bas) * f + cos(o.ky) * cos(e) * uz + sin(o.ky) * 0.35); V.y = max(V.y, k.zemin(V.x, V.z) + 0.5); return { p: V.clone(), h: V2.set(m.x + sin(m.bas) * f + sin(o.ky) * 1.5, y + 1.18, m.z - cos(m.bas) * f - cos(o.ky) * 1.5).clone(), fov: 48 }; } });
}
export function in_(d) { const k = d.k; k.suruyor = false; k.sur.hiz = 0; bedenEk(d.isci).iste('surucu', 0, {}, 0.3); d.isci.elHedef('sag', null).elHedef('sol', null); const [x, z] = kapi(d); d.oyuncu.birak(0.3); d.oyuncu.koyYumusak(x, z, k.sur.bas - PI / 2); d.araclar.kamyonet.isik({ park: 0 }); engeller(d); }
/** Direksiyon oyuncudadır; görevin sur kancası buradan geçer */
function sur(dt, g, d) { const k = d.k; if (!k?.suruyor) return false; const kal = k.damper > 0.01 || k.elKol; k.sur.adim(dt, kal ? 0 : g.ileri, kal ? 0 : g.yan, { azami: 4.4 }); if (k.sur.carpti > 0.5 && !k.carp) { k.carp = true; k.ses.cal('koni', { g: 0.9, hiz: 0.7 }); d.titret?.(0.4); k.O.hata('carp', { acil: true }); } if (k.sur.carpti < 0.05) { if (k.carp) k.carpT = k.t; k.carp = false; } if (k.carpT && k.t - k.carpT > 4 && k.sur.hiz > 1) { k.carpT = 0; k.O.duzel('carp'); } d.suren('teker-parke')?.guc(min(0.55, abs(k.sur.hiz) * 0.16)); d.araclar.kamyonet.isik({ park: 1, fren: g.ileri < 0 && k.sur.hiz > 0.2 ? 1 : 0, geri: k.sur.hiz < -0.05 ? 1 : 0 }); if (k.sur.hiz < -0.05) geriBip(d, dt); else k.bip = 0; return true; }
/** Geri giderken arkadaki engele olan uzaklık (m). Sensörün menzili 3 m'dir; ölçerin nasıl çalıştığı burada duyulur (tasarim/hikaye-bag.md, Bip) */
export function arkada(d) { const m = d.k.sur, s = sin(m.bas), c = cos(m.bas); const y = k => d.k.zemin(m.x - s * k, m.z + c * k), y0 = y(1.4); for (let u = 0.1; u <= 3; u += 0.1) { if (y(2.65 + u) > y0 + 0.1) return u; for (const w of [-0.6, 0, 0.6]) if (aracEngel(d, m.x - s * (2.65 + u) + c * w, m.z + c * (2.65 + u) + s * w, 0.05)) return u; } return 9; }
function geriBip(d, dt) { const k = d.k, O = k.O; k.bip = (k.bip || 0) - dt; if (k.bip > 0) return; const u = arkada(d); d.ses1('bip', { g: 0.75 }); k.bip = u > 3 ? 0.85 : max(0.12, 0.10 + u * 0.24); if ((k.bipN = (k.bipN || 0) + 1) > 1) O.bir('bip-1'); }
const varisU = d => { const [u, w] = yerel(d.k.sur.x, d.k.sur.z); return [u, w, hypot(u - YERLER.varis[0], (w - YERLER.varis[1]) * 0.8)]; };
const rampa = {
  ad: 'rampa', hedef: (v, d) => topHedef(d) || ((d.k ? varisU(d)[0] : 0) > RAMPA.u0 + 3 ? 'Rampadan uzaklaş, dur' : 'Rampadan geç, taşları dökme'), yer: (v, d) => d.k?.topN ? topYer(d) : dunya(...YERLER.varis), kur(v, d) { const k = kur(v, d); if (elde(d)) k.el = []; bin(d); d.suren('teker-parke'); k.top = k.K.yuk().n; d.telsiz('Cemal Usta', 'Rampanın altı boru, üstü kabarık toprak. Yavaş.', 0.6); },
  her(dt, v, d) {
    const k = d.k, bek = toplat(dt, v, d); if (!k.suruyor) return false; const n = k.K.yuk().n, [u, , r] = varisU(d); const O = k.O, rh = u > RAMPA.u0 - 2.5 && u < RAMPA.u0 + 5.5, hz = k.sur.hiz; if (n < (k.min ?? k.top)) { d.titret?.(0.3); O.hata('dus', { acil: true }); } if (k.K.dusen) d.titret?.(0.15); k.min = min(k.min ?? n, n); if (!bek) d.yap([]); if (O.sure('hz', rh && hz > 2.95, dt, 0.25)) O.hata('hizli'); else if (u > RAMPA.u0 + 5.5 && hz < 2.6) O.duzel('hizli', 'dur-rampa'); O.sureli('dur-rampa', rh && !bek && abs(hz) < 0.05, dt, 4.5); if (!bek && r < 2.3 && u > YERLER.varis[0] - 0.8 && abs(k.sur.hiz) < 0.06) { k.dur = (k.dur || 0) + dt; } else k.dur = 0; return k.dur > 0.35;
  }, birak(v, d) { if (d.k) v.tas = d.k.K.yaz(); }, bitir(v, d) { const k = d.k, m = k.sur; v.arac = [m.x, m.z, m.bas]; v.tas = k.K.yaz(); v.dusen = max(0, YUK - k.K.yuk().n); d.suren('teker-parke')?.guc(0); d.kayit.sec('tas', YUK - v.dusen); }
};
// ---- 3. geri yanaşma: arkası görünmez, sensör sayar. Oyuncu ölçerin nasıl çalıştığını kendi eliyle duyar ----
const yanas = {
  ad: 'yanas', hedef: (v, d) => topHedef(d) || 'Geri geri yanaş, bip sıklaşınca dur', yer: (v, d) => d.k?.topN ? topYer(d) : null, kur(v, d) { const k = kur(v, d); if (!k.suruyor) bin(d); k.top = k.min = k.K.yuk().n; k.dur = 0; d.suren('teker-parke'); d.telsiz('Cemal Usta', 'Rampanın dibine dökeceğiz, toprağı tutsun. Geri geri gel.', 0.2); },
  her(dt, v, d) {
    const k = d.k, O = k.O, bek = toplat(dt, v, d); if (!k.suruyor) return false; const n = k.K.yuk().n, u = arkada(d), dur = abs(k.sur.hiz) < 0.05; if (!bek) d.yap([]); if (n < k.min) O.hata('dus', { acil: true }); k.min = min(k.min, n); if (u < 0.35 && !k.cokY) { k.cokY = 1; O.hata('yanas-cok', { acil: true }); d.titret?.(0.2); } else if (u > 0.5 && k.cokY) k.cokY = 0;
    if (bek) { k.dur = 0; return false; } O.sureli('yanas-az', dur && u > 1.45 && k.oynadi, dt, 2.2); if (k.sur.hiz < -0.2) k.oynadi = 1; O.sureli('yanas-kac', k.sur.hiz > 0.3 && u > 3, dt, 0.6); if (dur && u >= 0.35 && u <= 1.45) k.dur += dt; else k.dur = 0; if (k.dur < 0.45) return false; if (!O.duzel('yanas-cok', 'yanas-az', 'yanas-kac')) O.bir('bip-2', { acil: true }); return true;
  }, birak(v, d) { if (d.k) v.tas = d.k.K.yaz(); }, bitir(v, d) { const k = d.k, m = k.sur; v.arac = [m.x, m.z, m.bas]; v.tas = k.K.yaz(); v.dusen = max(0, YUK - k.K.yuk().n); d.suren('teker-parke')?.guc(0); d.kayit.sec('tas', YUK - v.dusen); }
};
// ---- 4. boşaltma ----
const bosalt = {
  ad: 'bosalt', hedef: (v, d) => topHedef(d) || 'Kasayı kaldır, taşları akıt', yer: (v, d) => d.k?.topN ? topYer(d) : null, kur(v, d) { const k = kur(v, d); if (!k.suruyor) bin(d); k.elKol = true; k.bt = 0; d.suren('hidrolik'); d.oyuncu.ky = k.sur.bas + 0.75; d.oyuncu.ke = 0.10; },
  her(dt, v, d) {
    const k = d.k; if (!k.bosal && k.damper < 0.01 && toplat(dt, v, d)) return false; /* eski kayıtta yolda kalmış taş olabilir */ if (k.damper >= 0.01) k.bosal = 1; const y = k.K.yuk().n, bos = y === 0; d.yap(k.iniyor ? [] : [{ x: d.oyuncu.x, z: d.oyuncu.z, r: 9, ad: 'Kasayı kaldır', tut: true, is: () => {} }]); const v0 = k.damper; if (bos && !k.iniyor && k.damper > 0.4) { k.bt += dt; if (k.bt > 0.8) k.iniyor = true; } if (k.iniyor) k.damper = max(0, k.damper - dt / 2.4); else if (d.basili) k.damper = min(1, k.damper + dt / 4.6); if (k.damper >= 1 && !bos) { k.bt2 = (k.bt2 || 0) + dt; if (k.bt2 > 2.5) k.iniyor = true; } const h = abs(k.damper - v0) / max(dt, 1e-3); d.suren('hidrolik')?.guc(min(0.8, h * 3.2)); d.dolum(k.iniyor ? null : k.damper); k.O.sureli('kol-birak', !k.iniyor && !bos && !d.basili && k.damper > 0.06 && k.damper < 0.97, dt, 1.3); if (bos) k.O.duzel('kol-birak'); if (k.iniyor && v0 > 0 && !k.damper) { d.ses1('hidrolik-dur', { g: 0.8 }); d.titret?.(0.2); } return !!k.iniyor && !k.damper;
  }, birak(v, d) { if (d.k) d.k.damper = 0; }, bitir(v, d) { const k = d.k; k.damper = 0; v.bosaldi = 1; v.tas = k.K.yaz(); d.dolum(null); d.suren('hidrolik')?.guc(0); k.elKol = false; k.iniyor = false; in_(d); const n = v.dusen; k.O.bir('bosaldi-' + (n <= 0 ? v.dustu > 0 ? 4 : 0 : n < 9 ? 1 : n < 28 ? 2 : 3)); }
};
// ---- 5. çaya yürüyüş ----
const cagri = {
  ad: 'cagri', hedef: 'Çay demlendi. Masaya git', yer: () => dunya(...YER.masa), kur(v, d) { const k = kur(v, d); if (k.suruyor) in_(d); cayGor(k, true); d.telsiz('Cemal Usta', 'Çay demlendi. Müdür de geldi. Defterini de getir.', 0.6); }, her(dt, v, d) { const [x, z] = dunya(...YER.masa), u = hypot(d.oyuncu.x - x, d.oyuncu.z - z), k = d.k, O = k.O; d.yap([]); k.cayT = (k.cayT || 0) + dt; if (k.cayT > 26) O.sureli('cay-beklet', u > 6, dt, k.cayS ? 10 : 0.1) && (k.cayS = 1); if (u < 9 && k.cayT > 6) O.bir('cay-ses', { acil: false }); if (u < 4.2) O.duzel('cay-beklet'); return u < 3.1; }, bitir() {}
};
/** Halkanın haritadaki yeri: Mevlana Meydanı. r sayfanın eni cinsinden */
export const CAY = [571, 144, 0.095];
const cay = { ad: 'cay', sahne: 'g3cay', kur(v, d) { cayGor(kur(v, d), true); d.oyuncu.birak(0); }, bitir(v, d) { v.cay = 1; d.kayit.sec('cay', CAY); masadaDur(d); yumusakDon(d); } };
const masaYer = (x, z) => dunya(YER.masa[0] + x, YER.masa[1] + z), masadaDur = d => { const [x, z] = masaYer(...MASA_ONU); d.oyuncu.koy(x, z, SAHA.yon - PI / 2, SAHA.yon - PI / 2); };
// ---- 6. masada kalanlar: küreğini alıp gitmek yeter. Bardağa bakan ipucunu yazar, anahtara bakan künyesini okur ----
const KUREK = [-1.7, -7.72], kurek = {
  ad: 'kurek', hedef: 'Küreğini al', yer: () => dunya(...KUREK), kur(v, d) { const yeni = d.k?.g !== 3, k = kur(v, d); if (k.suruyor) in_(d); cayGor(k, true); cayDuzeyi(k); anahtarKoy(d); d.saat(18.25); if (yeni) masadaDur(d); k.kT = 0; k.alT = 0; },
  her(dt, v, d) {
    const k = d.k, o = d.oyuncu, O = k.O, l = [], [kx, kz] = dunya(...KUREK), y = k.s.y0 + k.s.masaY; k.kT += dt; if (k.kT > 1.6) O.bir('kurek-al', { acil: false });
    if (k.alT) { k.alT += dt; d.yap([]); return k.alT > 1.1; }
    if (!o.mod) { const [bx, bz] = masaYer(0.215, -0.235), [ax, az] = masaYer(0.140, 0.215), yakin = (px, py, pz, hx, hy, hz) => { const p = masaYer(px, pz), h = masaYer(hx, hz); return { p: [p[0], y + py, p[1]], h: [h[0], y + hy, h[1]] }; };
      if (!k.bakti) l.push({ x: bx, z: bz, r: 1.7, ad: 'Bardağa bak', is: () => { k.bakti = 1; bak(d, { ...yakin(0.075, 0.985, 0.115, 0.215, 0.788, -0.235), fov: 25, sure: 7.5, her: t => { if (t > 0.9) O.bir('dolu-bardak'); if (t > 2.6) d.iz?.('deklansor'); }, bitti: () => d.iz?.('deklansor') }); } });
      else if (!k.bakti2) l.push({ x: ax, z: az, r: 1.5, ad: 'Anahtara bak', is: () => { k.bakti2 = 1; bak(d, { ...yakin(0.095, 0.975, 0.420, 0.105, 0.738, 0.212), fov: 22, sure: 6.5, her: t => { if (t > 0.8) O.bir('anahtar-gor'); } }); } });
      l.push({ x: kx, z: kz, r: 1.5, ad: 'Küreği al', is: () => { k.alT = 0.001; const px = o.x, pz = o.z, b = atan2(kx - px, pz - kz), g = d.zemin(kx, kz); d.ses1('kurek-sapla', { g: 0.5, hiz: 1.2 }); o.is({ durus: 'dur', gecis: 0.3, yer: () => ({ x: px, y: d.zemin(px, pz), z: pz, bas: b }), her: () => { d.isci.elHedef('sag', V.set(kx, g + 1.02, kz).clone(), { avuc: V2.set(sin(b), 0, -cos(b)).clone(), boru: V3.set(0, 1, 0).clone(), sik: 0.8, r: 0.018 }); } }); } }); }
    d.yap(l); return false;
  }, bitir(v, d) { d.oyuncu.birak(0.3); d.isci.elHedef('sag', null); }
};

// ---- sahnelerin ortak işleri ----
export async function sahneHazir(d, v) { const h = d.hik; d.v.kendi = false; if (h.k?.g !== 3) { await h.hazirla(3); d.v.kendi = true; d.v.veri = { ...veri(), ...v }; kur(d.v.veri, h); } else d.v.veri = h.g?.v || veri(); h.isci.grup.visible = true; h.oyuncu.birak(0); h.isci.elHedef('sag', null).elHedef('sol', null); if (h.trafik) h.trafik.bos = [SAHA.yer[0], SAHA.yer[1], 70 * 70]; return d.v.k = h.k; }
export function sahneAdim(d, dt) { const h = d.hik; surekli(dt, d.v.veri, h); for (const a of Object.values(h.araclar)) if (a.grup.visible) a.adim(dt); }
export function sahneTopla(d) { if (d.v.kendi) d.hik.topla(); d.v = {}; }
/** Oyun kamerasının sahnedeki karşılığı (y yerden) */
export const oyunKam = (u, w, ky) => { const [x, z] = dunya(u, w), c = cos(0.1), e = sin(0.1), ox = x + cos(ky) * 0.42, oz = z + sin(ky) * 0.42; return [ox - sin(ky) * c * 3.3, 1.52 + e * 3.3, oz + cos(ky) * c * 3.3, ox + sin(ky) * c * 6, 1.52 - e * 6, oz - cos(ky) * c * 6, 21.7]; };

const ac = { ad: 'ac', sahne: 'g3ac', kur(v, d) { kur(v, d); }, bitir(v, d) { const [x, z] = dunya(...YER.basla); d.oyuncu.koy(x, z, AC_BAK, AC_BAK); yumusakDon(d); } };
export default { no: 3, ad: 'Çay molası', yer: dunya(...YER.basla), araclar: ['kamyonet'], sesler: ['bip', 'hidrolik-dur', 'hidrolik', 'teker-parke', 'cay', 'defter-kapak', 'kurek-sapla', 'telsiz-ac', 'telsiz-kapa'], veri, sur, esya: (dt, d) => { if (d.k?.g === 3) surekli(dt, d.g?.v, d); }, adim: [ac, yukle, rampa, yanas, bosalt, cagri, cay, kurek] };
void OTURAK; void kot; void TAS;
