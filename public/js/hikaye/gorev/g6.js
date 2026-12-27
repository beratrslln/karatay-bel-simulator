// 6. görev, "Fırtına": 18.40, Mevlana Caddesi. Ağaç tramvay yoluna devrilmiş; dallar testereyle ayrılır, gövde ağırlık merkezinden bağlanıp vinçle kenara konur, raydaki tepe dalı elle çekilir.
// İlk dal saatsizdir; kopunca son tramvay Alaaddin'den kalkar. Yetişen onu yanı başından geçerken görür, yetişemeyenin önünde tramvay durup bekler. İkisinde de görev biter.
// Hatalar soz/g6.js'teki olaylara d.tepki / d.duzeldi / d.an ile bağlıdır. Ağaç 5. görevde tebeşirle işaretlenen ağaçtır; dilekçesinin nerede kaldığı burada yalnız şüphedir (g6isaret, g6son; tasarim/entrika.md). Nermin 5'ten beri kırgındır: kısa ve resmî konuşur.
import * as THREE from 'three'; import { sik } from '../yonetmen.js'; import { firtina, AGAC, YERI, KUMANDA, BASLA, KAMYON, TEPE, RAY } from '../firtina.js'; import { takimHazirla } from '../alet/takim.js'; import { Kesim } from '../alet/testere.js'; import { KUTLE, BUYUK, dalCapi, DAL_YER } from '../alet/kutuk.js'; import { dakika } from '../alet/tram.js'; import { yaklas } from '../alet/yaklas.js'; import { Telefon } from '../alet/harita-telefon.js'; import { carsi, FIRTINA_DOLU, AGAC_RENK } from '../alet/canli.js';
if (typeof Worker !== 'undefined') await takimHazirla(); const C = 'Cemal Usta', A = 'Acemi', N = 'Nermin';

const V = new THREE.Vector3(), H = new THREE.Vector3(), P = new THREE.Vector3(), M4 = new THREE.Matrix4(), don = a => Math.atan2(Math.sin(a), Math.cos(a)), kar = (a, b, t) => a + (b - a) * t, yak = (a, b, h, dt) => a + (b - a) * (1 - Math.exp(-dt * h));
/** Kesilecek dört dal; beşincisi düşerken kırılmıştır */
export const DALLAR = [0, 1, 2, 3], SURE = 200, ISARETYER = { x: 124.0, z: 38.5, bas: -0.62 };
const kesilen = v => v.kesik.filter(i => i < 4).length;

// ---- kurulum: her adım yalnız v'den ----
function kur(v, d, { x, z, bas, ky = bas, yeni = false } = {}) {
  const f = firtina(d, v); f.gunAk(); d.yonet.sokak(0); d.trafikAz(0); const o = d.oyuncu; if (yeni || !f.basladi) { f.basladi = true; if (x !== undefined) { o.koy(x, z, bas, ky); o.gecis = 0; } } f.gos.gizle(); f.adim(0); return f;
}
/** Köşedeki telefon: harita iki haftadır herkesin cebindedir. Devrilen ağaç orada yanar; üçgen bulununca ne zaman yazıldığı görünür */
const BAKAN = { kes: 23, govde: 31, dal: 47 };
function kose(d, v, ad) {
  const f = d.f; let t = f.canli; if (!t) { const T = d.sinama?.Telefon || Telefon; t = f.canli = new T(d, { kapali: false, nokta: [...carsi(no => FIRTINA_DOLU[no]), ['Ağaç', 'Mevlana Caddesi', AGAC.x, AGAC.z, AGAC_RENK]], mer: [136, 126], ol: 1.5, bakan: BAKAN[ad] }); for (let i = 0; i < 7; i++) t.nokta(i, true); if (v.agacSoz) t.nokta(8, true); const e = d.temizlik; d.temizlik = () => { e?.(); t.birak(); f.canli = null; }; }
  t.bakan = BAKAN[ad]; if (!v.agacSoz) { v.agacSoz = 1; t.uyari(8, 'Ağaç, Mevlana Caddesi', AGAC_RENK); } else if (ad === 'govde' && v.agacSoz < 2) { v.agacSoz = 2; t.uyari(8, 'İki hafta önce yazıldı', AGAC_RENK); } return t;
}
function saat(d, v) { const f = d.f; if (v.kal == null) return f.gos.saat(null); d.muzik?.guc?.(sik(1 - v.kal / SURE * 0.55, 0.45, 1)); const t = f.tram; f.gos.saat('Son tramvay', !t || t.duruyor ? 'bekliyor' : v.acik ? 'geliyor' : dakika(Math.max(1, v.kal)) + ' dk'); }
/** Tramvayın yolu üzerine telsiz sözleri; durursa söz değişir */
function haber(d, v) {
  const t = d.f.tram; if (!t || v.kal == null) return; const de = (n, k, m) => { if ((v.haber || 0) < n) { v.haber = n; if (m) d.telsiz(k, m); } };
  if (t.duruyor && !v.acik) { if (!v.durdu) { v.durdu = true; d.telsiz(N, 'Üç Yedi, tramvay ağacın önünde durdu. Bekliyor.'); d.f.hava.ses.cal('tram-can', { g: 0.8 }); } return; }
  if (v.kal < 66) de(3, N, v.kondu ? '' : 'Üç Yedi, tramvay Hükümet’ten kalktı. İki dakika.'); else if (v.kal < 118) de(2, N, 'Üç Yedi, dört dakika. İçinde on bir yolcu var.');
}
/** Tramvay yaklaşırken iş geride kaldıysa Nermin'in sesi kısalır */
function geride(d, v, ad) { const e = [[150, ad === 'kes' && kesilen(v) < 3], [100, ad === 'kes'], [48, ad === 'govde' && d.f.asili !== 'havada']][v.ger || 0]; if (!e || v.kal == null || v.kal > e[0] || v.acik) return; v.ger = (v.ger || 0) + 1; if (e[1]) d.tepki('sure'); }
/** Rayın üstünde oyalanan: tramvay yakınsa söz beklemez */
function rayda(dt, d) { const f = d.f, o = d.oyuncu; if (!f.kesim && !f.cek && !f.sapanBag && Math.abs(o.z - RAY(o.x)) < 1.45) { f.rayT = (f.rayT || 0) + dt; if (f.rayT > 4.5) { const yakin = f.tram && !f.tram.duruyor && f.tram.uzak < 90; f.rayU = d.tepki('ray', { acil: !!yakin }) || f.rayU; f.rayT = f.rayU ? -4 : 2; } } else { f.rayT = 0; if (f.rayU && Math.abs(o.z - RAY(o.x)) > 2) { f.rayU = false; d.duzeldi('ray'); } } }
/** Asılı duran dalın altına girmek: dal gerilidir, koparsa üstüne iner */
function altinda(dt, d, v) {
  const f = d.f, o = d.oyuncu; let var_ = false; if (!f.kesim) for (const i of DALLAR) { if (v.kesik.includes(i)) continue; const e = M4.multiplyMatrices(f.gov.matrixWorld, f.dallar[i].m).elements, L = Math.hypot(e[0], e[2]) || 1, dx = o.x - e[12], dz = o.z - e[14], u = (dx * e[0] + dz * e[2]) / L; if (u > 0.55 && u < 2.3 && Math.abs(dx * e[2] - dz * e[0]) / L < 0.5) var_ = true; }
  if (var_) { f.altT = (f.altT || 0) + dt; f.altC = 0; if (f.altT > 1.4) { f.altU = d.tepki('alt', { acil: true }) || f.altU; f.altT = -3; } } else { f.altT = 0; if (f.altU && (f.altC = (f.altC || 0) + dt) > 0.8) { f.altU = false; d.duzeldi('alt'); } }
}
const surekli = (dt, v, d, ad) => { d.f.adim(dt); d.f.canli?.adim?.(dt); saat(d, v); haber(d, v); geride(d, v, ad); rayda(dt, d); };

// ---- testere ----
const kesYeri = (f, i) => { const c = f.kesimYeri(i); return c; };
function kesmeyeBasla(d, v, i) {
  const f = d.f, c = kesYeri(f, i), n = kesilen(v), k = f.kesim = { i, c, h: new Kesim({ kalin: dalCapi(i), agir: [0.12, 0.32, 0.5, 0.66][n] ?? 0.5, tohum: 1 + i * 1.7 }), t: 0, n, cik: 0, kalk: 0.22 };
  k.yan = yaklas(d, { durus: 'dur', gecis: 0.4, yakin: 0.05, yer: () => ({ x: c.px, y: d.zemin(c.px, c.pz), z: c.pz, bas: c.bas }), her: () => f.testereKes(c, k.h.d, k.h.aci, k.h.devir * (k.h.takili ? 0.2 : 1), k.kalk), kamera: () => { const yan = -c.s * 0.72, sar = k.h.takili ? 0 : k.h.bas * 0.004, s = Math.sin(c.bas), z = -Math.cos(c.bas); P.set(c.px - s * 1.12 + c.dx * yan, d.zemin(c.px, c.pz) + 1.86 + (Math.random() - 0.5) * sar, c.pz - z * 1.12 + c.dz * yan); H.set(c.x + s * 0.12, c.y - 0.05 + (Math.random() - 0.5) * sar, c.z + z * 0.12); return { p: P, h: H, fov: 48 }; } },
    { varinca() { f.isikVer(c.x, c.z, 1.15); f.testereTut('kes'); f.B.iste('bicki', 1, { bas: 0, tit: 0, yan: 0, inis: 0.5 }, 0.5); f.hava.ses.cal('miknatis', { g: 0.35, hiz: 0.8 }); } });
}
function kesBirak(d) { const f = d.f; if (!f.kesim) return; f.kesim = null; f.isikVer(null); f.B.birak(0.35); d.oyuncu.ky = d.oyuncu.don; d.oyuncu.birak(0.35); f.testereTut('tasi'); f.gos.gizle(); }
function kes(dt, d, v) {
  const f = d.f, k = f.kesim, h = k.h, g = d.giris; if (!k.yan.vardi) return; k.t += dt; if (k.kopu !== undefined) { k.kopu -= dt; k.kalk = yak(k.kalk, 0.12, 5, dt); f.B.iste('bicki', 1, { bas: 0, inis: 0.35 }); if (k.kopu <= 0) kesBirak(d); return; }
  const bas = d.basili && k.t > 0.35, s = h.adim(dt, bas, g.yan, f.hava.yel?.h || 0); k.kalk = yak(k.kalk, bas || h.d > 0.02 ? 0 : 0.1, 7, dt); f.B.iste('bicki', 1, { bas: h.bas, tit: h.takili ? 0.2 : h.devir, yan: h.aci * 1.6, inis: 0.45 + 0.35 * h.d }); f.gos.testere(h.devir, h.sapma, h.d, h.takili); if (!h.takili && h.bas > 0.2) f.talasSac(k.c, h.bas * h.devir, dt); if (h.bas > 0.3 && !h.takili) d.titret?.(0.035 + 0.05 * h.devir);
  if (s === 'takildi') { d.titret?.(0.3); f.hava.ses.cal('gerilme'); k.takildi = true; d.tepki('sikis'); }
  if (bas && h.d > 0.05 && Math.abs(h.sapma) > 0.24) { if ((k.egT = (k.egT || 0) + dt) > 1.1) { k.egT = -5; k.egri = true; d.tepki('egri'); } } else k.egT = Math.min(0, k.egT || 0);
  // üçüncü dal yay gibi gerilidir: daha yarısındayken kendi patlar
  const patlar = k.n === 2 && h.d > 0.6; if (s === 'koptu' || patlar) { v.kesik.push(k.i); f.dalKopar(k.i); f.hava.ses.cal('lata-catla', { hiz: 0.6, g: patlar ? 1 : 0.7 }); d.ses1('agac-catla', { g: patlar ? 1.2 : 0.8 }); d.titret?.(patlar ? 0.9 : 0.45); if (patlar) { f.hava.cak(1, 0.5); d.an('patlak'); } else if (k.n === 1) d.an('dal-2'); else if (v.kal != null) !k.takildi && d.duzeldi('sikis') || !k.egri && d.duzeldi('egri') || d.duzeldi('yarim') || d.duzeldi('yer') || !k.takildi && !k.egri && d.an('ustaca'); k.kopu = 0.75; k.kalk = 0; f.gos.gizle(); d.sayac(4, kesilen(v)); if (v.kal == null) { v.kal = SURE; if (f.tram) f.tram.kal = SURE; d.telsiz(N, 'Üç Yedi, son tramvay Alaaddin’den çıktı. Altı dakikanız var.', 0.6); d.telsiz(C, 'Altı dakika mı?! Yürü Acemi, yürü!', 0.2); } d.g.kaydet(); return; }
  if (!bas && g.ileri < -0.6 && !h.takili) { if ((k.cik += dt) > 0.5) { if (h.d > 0.08) d.tepki('yarim'); kesBirak(d); } } else k.cik = 0;
}
/** Yanlış yer: gövdeye dayanan testere talaş atar, geri teper; gövdeyi vinç alacaktır */
function govdeKes(d) { const f = d.f, y = f.yakinZ(d.oyuncu.x, d.oyuncu.z), t = f.t || 0; if (t - (f.gvT ?? -9) < 0.9) return; f.gvT = t; f.govdede(y.z, V, 0.1); const bas = Math.atan2(V.x - d.oyuncu.x, -(V.z - d.oyuncu.z)); f.talasSac({ x: V.x, y: V.y, z: V.z, bas, dx: 0, dz: 0 }, 1, 0.35); f.gaz = 1; f.hava.ses.cal('gerilme', { g: 0.8, hiz: 1.5 }); d.titret?.(0.5); d.tepki('yer'); }
function testereSesi(d, dt) { const f = d.f, h = f.kesim?.h, s = d.suren('testere'), v = f.elde === 'kes' || f.elde === 'tasi' ? h && f.kesim.kopu === undefined ? h.gaz : 0.06 : 0; f.gaz = yak(f.gaz || 0, v, 9, dt); s?.guc(f.gaz); }

// ---- sapan ----
function bagla(d, v) {
  const f = d.f, z = f.yakinda.z, s = f.sapanBag = { t: 0, z, bx: f.kx, bz: f.kz, ip: f.vinc.ip }; f.testereTut('yerde'); f.govdede(z, V); const yan = f.yakinda.yan < 0 ? -1 : 1, nx = Math.cos(f.yon) * yan, nz = -Math.sin(f.yon) * yan, x = V.x + nx * 0.62, zz = V.z + nz * 0.62, bas = Math.atan2(-nx, nz); s.hx = V.x; s.hz = V.z; s.x = x; s.z0 = zz;
  s.yan = yaklas(d, { durus: 'dur', gecis: 0.35, yer: () => ({ x, y: d.zemin(x, zz), z: zz, bas }), her: () => { f.govdede(z, V, 0.17); const k = Math.sin(Math.min(1, s.t / 1.9) * Math.PI) * 0.05; d.isci.elHedef('sag', P.set(V.x + nx * 0.14 + nz * 0.13, V.y + k, V.z + nz * 0.14 - nx * 0.13)); d.isci.elHedef('sol', H.set(V.x + nx * 0.14 - nz * 0.13, V.y - k * 0.5, V.z + nz * 0.14 + nx * 0.13)); } },
    { varinca() { f.B.iste('uzan', 1, { a: 1.0, m: 0.16, don: 0 }, 0.5); f.hava.ses.cal('miknatis', { g: 0.35, hiz: 0.8 }); } }); f.vinc.sal = [0, 0]; f.isikVer(V.x, V.z, 1.1);
}
function bagliyor(dt, d, v) {
  const f = d.f, s = f.sapanBag; if (!s.yan.vardi) { f.sapanKoy(s.z); return; } s.t += dt; const u = sik(s.t / 1.5), w = u * u * (3 - 2 * u), x = kar(s.bx, s.hx, w), z = kar(s.bz, s.hz, w); f.sapanKoy(s.z); f.vinc.sal = [Math.sin(s.t * 3) * 0.05 * (1 - u), 0]; f.kolKoy(x, z, 4.4); f.kancaDunya(V); const y = V.y; f.govdede(s.z, V); const hedef = y - V.y - 0.76; f.vinc.ip = kar(s.ip, hedef, sik(s.t / 1.9) ** 2 * (3 - 2 * sik(s.t / 1.9))); f.kolUygula(); d.suren('hidrolik')?.guc(s.t < 1.9 ? 0.7 : 0);
  if (s.t < 2.15) return; f.sapanBag = null; f.asili = 'yerde'; f.yuk.yon = f.yon; f.yuk.w = 0; f.yuk.yatma = 0; f.yuk.vy = 0; f.yuk.hx = null; f.bagX = V.x; f.bagZ = V.z; f.vinc.wy = f.vinc.vip = 0; f.hava.ses.cal('miknatis', { g: 0.8, hiz: 0.7 }); d.titret?.(0.25); f.B.birak(0.4); d.oyuncu.birak(0.4); v.hal = 'kumanda'; f.v.bag = s.z; v.deneme = (v.deneme || 0) + 1; f.yol0 = f.vinc.yon; f.yolR = f.vinc.R;
}

// ---- vinç ----
function kumandaAl(d, v) {
  const f = d.f; v.hal = 'vinc'; const m0 = f.kumanda; m0.visible = true; m0.position.set(KUMANDA.x + Math.sin(KUMANDA.bas) * 0.285, d.zemin(KUMANDA.x, KUMANDA.z) + 1.035, KUMANDA.z - Math.cos(KUMANDA.bas) * 0.285); m0.rotation.set(-0.12, -KUMANDA.bas, 0, 'YXZ'); f.kam = null; const i = d.isci, s = Math.sin(KUMANDA.bas), c = -Math.cos(KUMANDA.bas), rx = Math.cos(KUMANDA.bas), rz = Math.sin(KUMANDA.bas);
  f.kumYan = yaklas(d, { durus: 'dur', gecis: 0.4, yer: () => ({ x: KUMANDA.x, y: d.zemin(KUMANDA.x, KUMANDA.z), z: KUMANDA.z, bas: KUMANDA.bas }), her: (dt, g) => { const m = f.kumanda; m.position.set(i.x + s * 0.285, i.y + 1.035, i.z + c * 0.285); m.rotation.set(-0.12, -KUMANDA.bas, 0, 'YXZ'); m.updateMatrixWorld(true); f.kol ||= [0, 0]; f.kol[0] = yak(f.kol[0], g.yan, 12, dt); f.kol[1] = yak(f.kol[1], g.ileri, 12, dt); i.elHedef('sol', V.set(-0.07 + f.kol[0] * 0.016, 0.098, 0.022).applyMatrix4(m.matrixWorld)); i.elHedef('sag', H.set(0.07, 0.098, 0.022 - f.kol[1] * 0.016).applyMatrix4(m.matrixWorld)); void rx; void rz; },
    kamera: (kam, dt) => { const b = KUMANDA.bas - 0.05, X = Math.sin(b), Z = -Math.cos(b), g = f.gov.position; f.kam ||= new THREE.Vector3(AGAC.x, 1, AGAC.z); f.govdede(f.sapan, V); f.kam.x = yak(f.kam.x, V.x, 2.4, dt); f.kam.y = yak(f.kam.y, V.y - d.zemin(g.x, g.z), 2, dt); f.kam.z = yak(f.kam.z, V.z, 2.4, dt); const y = d.zemin(KUMANDA.x, KUMANDA.z); P.set(KUMANDA.x - X * 2.7 - Z * 0.75, y + 2.12, KUMANDA.z - Z * 2.7 + X * 0.75); H.set(kar(KUMANDA.x + X * 7, f.kam.x, 0.55), y + 0.95 + f.kam.y * 0.3, kar(KUMANDA.z + Z * 7, f.kam.z, 0.55)); return { p: P, h: H, fov: 54 }; } },
    { varinca() { f.B.iste('uzan', 1, { a: 0.12, m: 0, don: 0 }, 0.5); } });
}
const yerUzak = f => { f.govdede(KUTLE.z, V); return Math.hypot(V.x - YERI.x, V.z - YERI.z); };
function vincSur(dt, d, v) {
  const f = d.f, c = f.vinc, g = d.giris; if (!f.kumYan.vardi) return false; const once = f.asili, r = f.hava.yel || { x: 0, z: 0, h: 0 }; const kilit = f.asili !== 'havada', hw = kilit ? 0 : g.yan * 0.17, hv = -g.ileri * (g.ileri > 0 ? 0.5 : 0.62); c.wy += sik(hw - c.wy, -0.22 * dt, 0.22 * dt); c.vip += sik(hv - c.vip, -1.5 * dt, 1.5 * dt);
  const once_ = c.ip, enUzun = f.asili === 'yerde' ? c.ip + (f.gerili ? 0.05 : 0) : 3.6; c.ip = sik(c.ip + c.vip * dt, 0.5, Math.max(once_, enUzun)); if (c.ip === once_) c.vip *= 0.5; const y0 = f.yol0 ?? c.yon, hedefYon = Math.atan2(YERI.x - f.kuleY.x, -(YERI.z - f.kuleY.z)), hedefR = Math.hypot(YERI.x - f.kuleY.x, YERI.z - f.kuleY.z), top = don(hedefYon - y0); let yon = don(c.yon + c.wy * dt - y0); yon = sik(yon, Math.min(0, top) - 0.42, Math.max(0, top) + 0.34); c.yon = y0 + yon; c.R = kar(f.yolR, hedefR, sik(yon / top)); f.kolUygula();
  const hal = f.govdeAs(dt, { ruz: hal0(f, r), donme: c.wy ? -c.wy : 0 }); d.suren('hidrolik')?.guc(Math.min(1, Math.abs(c.wy) * 4 + Math.abs(c.vip) * 1.6)); d.suren('hidrolik')?.hiz?.(0.9 + Math.abs(c.vip) * 0.25); const ya = f.yuk.yatma, uz = yerUzak(f); f.gos.yuk(ya, hal === 'havada' ? f.yuk.salinim * Math.sign(f.yuk.dx * Math.cos(KUMANDA.bas) + f.yuk.dz * Math.sin(KUMANDA.bas) || 1) : 0, hal === 'havada' ? Math.max(0, uz - YERI.r * 0.55) : null);
  if (hal === 'yarim' && once === 'yerde') { f.hava.ses.cal('gerilme'); d.titret?.(0.2); }
  // sapan merkezden uzaksa gövde kayıp düşer: yeniden bağlanır
  if (Math.abs(ya) > 0.345 && hal !== 'yerde') { const yon2 = Math.sign(KUTLE.z - f.sapan), kac = Math.abs(KUTLE.z - f.sapan) * BUYUK; f.hava.ses.cal('govde-kon'); d.ses1('agac-catla', { g: 0.7 }); d.titret?.(0.8); f.asili = 'yerde'; f.dusme = { t: 0, x: f.gov.position.x, z: f.gov.position.z, y: f.gov.position.y, a: ya }; f.halka.visible = false; v.hal = 'bagla'; v.bag = null; kumandaBirak(d); d.tepki(yon2 > 0 ? kac > 1 ? 'sapan-kok' : 'sapan-az' : 'sapan-uc', { acil: true }); return; }
  if (hal === 'havada' && once !== 'havada') { d.titret?.(0.25); d.duzeldi('sapan-kok') || d.duzeldi('sapan-az') || d.duzeldi('sapan-uc'); if (!v.kalkti) { v.kalkti = true; d.telsiz(C, 'Kalktı! Usul çevir! Sallanırsa bekle!', 0.3); } }
  if (hal === 'havada') { const u = f.kamyonaDegdi(); if (u && !f.vurdu) { f.vurdu = true; c.wy *= -0.5; f.yuk.vx *= -0.5; f.yuk.vz *= -0.5; d.ses1('catal', { g: 1.1 }); d.titret?.(0.7); v.vurdu = (v.vurdu || 0) + 1; d.tepki('kamyon'); } else if (!u) f.vurdu = false; if (f.yuk.salinim > 0.68) { f.salT = 0; if ((f.salB = (f.salB || 0) - dt) <= 0) { f.salB = 1.5; if (d.tepki('salla')) f.salU = true; } } else if (f.salU && f.yuk.salinim < 0.24 && (f.salT = (f.salT || 0) + dt) > 0.7) { f.salU = false; d.duzeldi('salla'); } }
  if (once === 'havada' && hal !== 'havada') { const hiz = Math.abs(c.vip); f.hava.ses.cal('govde-kon', { g: sik(0.5 + hiz) }); d.titret?.(0.3 + hiz * 0.8); f.kondu = 0; f.serT = hiz > 0.72; if (f.serT) d.tepki('sert'); else if (uz >= YERI.r + 0.35) d.tepki('orta'); }
  if (hal === 'yerde' && v.kalkti && uz < YERI.r + 0.35) { f.kondu = (f.kondu || 0) + dt; if (f.kondu > 0.5) { v.kondu = true; v.hal = ''; f.halka.visible = false; f.asili = null; c.sal = [0, 0]; c.wy = c.vip = 0; kumandaBirak(d); f.hava.ses.cal('miknatis', { g: 0.6, hiz: 0.8 }); if (!f.serT) d.duzeldi('orta') || d.duzeldi('sert') || d.duzeldi('kamyon') || d.an('kondu'); d.g.kaydet(); return true; } }
  return false;
}
const RZ = { x: 0, z: 0 }, hal0 = (f, r) => { RZ.x = r.x; RZ.z = r.z; return RZ; };
function kumandaBirak(d) { const f = d.f; f.kumanda.visible = false; f.B.birak(0.4); d.oyuncu.ky = KUMANDA.bas; d.oyuncu.birak(0.5); d.suren('hidrolik')?.guc(0); f.gos.gizle(); f.engelle(); }
/** Sapandan sıyrılan gövde yere oturur */
function dus(dt, d) { const f = d.f, q = f.dusme; if (!q) return; q.t += dt; const u = sik(q.t / 0.28), y = d.zemin(q.x, q.z); f.gov.position.set(q.x, kar(q.y, y, u * u), q.z); f.gov.rotation.set(q.a * (1 - u * u), f.yon, 0, 'YXZ'); f.gov.updateMatrixWorld(true); f.A.govde.koy(f.gov.matrixWorld); f.vinc.sal = [Math.sin(q.t * 3.2) * 0.35 * Math.exp(-q.t * 0.8), 0]; f.vinc.ip = yak(f.vinc.ip, 1.1, 1.6, dt); f.kolUygula(); if (q.t > 4) f.dusme = null; }

// ---- Tuncay: sormadan savunur (tasarim/entrika.md, 'cekmece'). Cevap veren ya da iki saniye durup dinleyen deftere yazar ----
const T = 'Tuncay';
function tuncay(dt, d, v) {
  const f = d.f, q = f.tun ||= { hal: 0, t: 0, dur: 0 }; if (v.tun || f.sapanBag) return null; q.t += dt; if (q.hal === 0) { if (q.t < 7 || d.konusuyor) return null; q.hal = 1; q.t = 0; d.telsiz(T, 'Büro burası. …Evrak çoktu o hafta.', 0.2); }
  if (Math.hypot(d.giris.ileri, d.giris.yan) < 0.1 && !d.basili) q.dur += dt; const bit = () => { v.tun = true; d.iz?.('cekmece'); d.g.kaydet(); return null; };
  if (q.t > 9) { if (q.dur > 2.2) { geliyorlar(d, v, 0.2); return bit(); } v.tun = true; geliyorlar(d, v, 0.2); return null; }
  return q.t > 1.2 ? { x: d.oyuncu.x + 1.05, z: d.oyuncu.z, r: 9, ad: 'Cevap ver', is: () => { d.telsiz(A, 'Ben sana sormadım ki Tuncay!', 0.1); d.telsiz(T, '…Neyse. Kolay gelsin.', 1.1); geliyorlar(d, v, 0.8); bit(); } } : null;
}

/** Kapanıştaki iki kişi birden belirmesin: geldikleri önce telsizden duyulur */
function geliyorlar(d, v, bekle) { if (v.geliyor) return; v.geliyor = true; d.telsiz(N, 'Üç Yedi, Müdür Bey size geliyor. Tuncay da yanında.', bekle); }

// ---- raydaki dal ----
function dalTut(d, v) {
  const f = d.f, q = f.dal; f.takil(); f.cek = { hiz: 0, bas: Math.atan2(Math.cos(q.yon), Math.sin(q.yon)) }; d.oyuncu.ky = don(-0.95); 
  f.cek.yan = yaklas(d, { durus: 'cek', gecis: 0.35, yer: () => { const X = Math.cos(q.yon), Z = -Math.sin(q.yon), x = q.x - X * 0.42, z = q.z - Z * 0.42; return { x, y: d.zemin(x, z), z, bas: Math.atan2(X, -Z) }; }, her: () => { const y = d.zemin(q.x, q.z) + 0.05 + q.kalk * 0.7, X = Math.cos(q.yon), Z = -Math.sin(q.yon); d.isci.elHedef('sag', V.set(q.x + X * 0.02 - Z * 0.05, y + 0.02, q.z + Z * 0.02 + X * 0.05), { boru: H.set(X, 0.2, Z), sik: 0.75, r: 0.05 }); d.isci.elHedef('sol', P.set(q.x + X * 0.24 + Z * 0.05, y + 0.02, q.z + Z * 0.24 - X * 0.05), { boru: H, sik: 0.75, r: 0.05 }); } }, { varinca() { f.B.iste('uzan', 1, { a: 0.42, m: 0.07, don: 0 }, 0.5); d.ses1('agac-catla', { g: 0.35 }); } });
}
function dalBirak(d) { const f = d.f; if (!f.cek) return; f.cek = null; f.B.birak(0.35); d.oyuncu.birak(0.35); f.hava.ses.cal('dal-dus', { g: 0.6 }); d.suren('teker-parke')?.guc(0); }
function dalSur(dt, d, v) {
  const f = d.f, q = f.dal, c = f.cek?.yan.vardi ? f.cek : null, g = d.giris; q.kalk = yak(q.kalk, c ? 1 : 0, c ? 5 : 8, dt); if (!c) { f.tepeKoy(); return; } const h = f.hava.yel?.h || 0, iste = Math.max(0, -g.ileri), it = Math.hypot(g.ileri, g.yan), hedef = it > 0.1 ? 1.0 * iste * (1 - 0.62 * h) + Math.max(0, g.ileri) * -0.4 : -0.22 * Math.max(0, h - 0.45); c.hiz = yak(c.hiz, hedef, 3, dt); d.isci.durus('cek', { gecis: 0.3, hiz: Math.abs(c.hiz) });
  const b = d.oyuncu.ky + Math.PI + (g.yan ? -g.yan * 0.75 : 0), gx = Math.sin(b), gz = -Math.cos(b), X = -Math.cos(q.yon), Z = Math.sin(q.yon), yx = X * 0.45 + 0 * gx, yz = Z * 0.45 + 0.55, L = Math.hypot(yx, yz), sx = Math.cos(d.oyuncu.ky) * g.yan * 0.5, sz = Math.sin(d.oyuncu.ky) * g.yan * 0.5; void gz; const nx = q.x + (yx / L * c.hiz + sx * Math.abs(c.hiz)) * dt, nz = q.z + (yz / L * c.hiz + sz * Math.abs(c.hiz)) * dt; if (!d.dolu(nx, nz, 0.3)) f.dalCek(nx, nz); f.surt = yak(f.surt || 0, Math.abs(c.hiz), 6, dt); if (Math.random() < Math.abs(c.hiz) * dt * 3) f.hava.ses.cal('dal-dus', { g: 0.16, hiz: 1.3 }); f.gos.gizle(); d.dolum(sik(1 + f.dalPay / 3.2));
  if (g.ileri > 0.4) { if ((c.itT = (c.itT || 0) + dt) > 0.7) { c.itT = -3; d.tepki('it'); } } else { c.itT = Math.min(0, c.itT || 0); if (v.birakti && f.dalPay > -0.8) { v.birakti = false; d.duzeldi('birak'); } }
}

export default {
  no: 6, ad: 'Fırtına', yer: 'Mevlana Caddesi, 18.40', araclar: ['vinc'], hazirla: () => Promise.all(['g6acilis', 'g6isaret', 'g6son', 'g6gec'].map(a => import(`../sahne/${a}.js`))), sesler: ['telsiz-ac', 'telsiz-kapa', 'agac-catla', 'catal', 'hidrolik-dur', 'bot-su', 'defter-kapak', 'kalem-nokta', 'kalem-cizgi'], veri: () => ({ kesik: [4], kal: null, hal: 'bagla', bag: null, isaret: false, kondu: false, acik: false, gec: false }),
  adim: [
    { ad: 'acilis', sahne: 'g6acilis', ara: false, kur(v, d) { const f = kur(v, d, { ...BASLA, yeni: true }); f.testereTut(null); } },
    { ad: 'kes', hedef: (v, d) => d.f?.kesim ? d.f.kesim.h.takili ? 'Bırak, devir toplasın' : 'Kesiğin yönünü tut' : kesilen(v) ? 'Kalan dalları kes' : 'Dalları gövdeden ayır', yer: (v, d) => { const f = d.f; if (!f || f.kesim) return null; let en = null, u0 = 1e9; for (const i of DALLAR) if (!v.kesik.includes(i)) { const c = f.kesimYeri(i), u = Math.hypot(c.px - d.oyuncu.x, c.pz - d.oyuncu.z); if (u < u0) { u0 = u; en = [c.px, c.pz]; } } return en; },
      kur(v, d) { const f = kur(v, d, { ...BASLA, yeni: true }); f.testereTut('tasi'); kose(d, v, 'kes'); d.sayac(4, kesilen(v)); d.muzik?.cal?.('gerilim', { gecis: 4, guc: 0.5 }); if (!v.basladi) { v.basladi = true; d.telsiz(C, 'Testere sende! Dalları kes, gövdeyi vince bağlarız!', 1.2); d.telsiz(A, 'Ne dedin usta?!', 0.2); d.telsiz(C, 'DALLARI! KES!', 0.1); } },
      her(dt, v, d) { const f = d.f; surekli(dt, v, d, 'kes'); altinda(dt, d, v); testereSesi(d, dt); if (f.kesim) { kes(dt, d, v); d.yap(f.kesim && f.kesim.kopu === undefined ? [{ x: d.oyuncu.x, z: d.oyuncu.z, r: 9, ad: 'Bastır', tut: true, is() {} }] : []); return false; } f.engelle(); if (kesilen(v) >= 4) { f.bek = (f.bek || 0) + dt; return f.bek > 0.9; } const l = DALLAR.filter(i => !v.kesik.includes(i)).map(i => { const c = f.kesimYeri(i); return { x: c.px, z: c.pz, r: 1.25, ad: 'Dalı kes', is: () => kesmeyeBasla(d, v, i) }; }), y = f.yakinZ(d.oyuncu.x, d.oyuncu.z); if (y.uz < 1.1 && !l.some(q => Math.hypot(q.x - d.oyuncu.x, q.z - d.oyuncu.z) < q.r)) l.push({ x: d.oyuncu.x, z: d.oyuncu.z, r: 2, ad: 'Gövdeyi kes', is: () => govdeKes(d) }); d.yap(l); return false; }, birak(v, d) { d.suren('testere')?.guc(0); } },
    { ad: 'isaret', sahne: 'g6isaret', kur(v, d) { const f = kur(v, d, { ...ISARETYER }); f.bek = 0; if (f.kesim) kesBirak(d); f.testereTut('yerde'); d.suren('testere')?.guc(0); d.sayac(0); d.yap([]); f.gos.saat(null); v.isaret = true; } },
    { ad: 'govde', hedef: (v, d) => v.hal === 'bagla' ? d.f?.sapanBag ? '' : 'Sapanı ağırlık merkezine bağla' : v.hal === 'kumanda' ? 'Kumandanın başına geç' : d.f?.asili === 'havada' ? 'Gövdeyi yol kenarına indir' : 'Gövdeyi kaldır', yer: (v, d) => v.hal === 'kumanda' ? [KUMANDA.x, KUMANDA.z] : v.hal === 'vinc' ? null : d.f && !d.f.sapanBag ? [d.f.gov.position.x, d.f.gov.position.z] : null,
      kur(v, d) { v.hal = 'bagla'; v.bag = null; const f = kur(v, d, { x: ISARETYER.x, z: ISARETYER.z, bas: ISARETYER.bas, yeni: true }); f.testereTut('yerde'); f.teb.ag.visible = true; f.teb.ciz(1); kose(d, v, 'govde'); d.muzik?.cal?.('gerilim', { gecis: 3, guc: 0.6 }); d.iz?.('kagat'); if (!v.sozBag) { v.sozBag = true; d.telsiz(C, 'Kâğıdı sonra ararız! Sapanı ağırlığının ortasına sar!', 0.5); d.telsiz(C, 'Kök ağırdır, unutma!', 0.2); } },
      her(dt, v, d) { const b = this.isle(dt, v, d), t = b ? null : tuncay(dt, d, v); if (t) d.yap([...d.isler, t]); return b; },
      isle(dt, v, d) {
        const f = d.f; surekli(dt, v, d, 'govde'); dus(dt, d); testereSesi(d, dt); if (f.sapanBag) { d.yap([]); bagliyor(dt, d, v); if (v.hal === 'kumanda' && (v.deneme || 0) < 2) d.telsiz(C, 'Tamam! Çekil, kumanda sende!', 0.2); return false; }
        if (v.hal === 'bagla') { f.engelle(); const y = f.yakinda = f.yakinZ(d.oyuncu.x, d.oyuncu.z), yak_ = y.uz < 1.5; f.sapZ = yak_ ? yak(f.sapZ ?? y.z, sik(y.z, -1.9, 1.9), 12, dt) : undefined; if (yak_) f.sapanKoy(f.sapZ, true); else f.halka.visible = false; if (yak_) y.z = f.sapZ; d.yap(yak_ ? [{ x: d.oyuncu.x, z: d.oyuncu.z, r: 2, ad: 'Sapanı bağla', is: () => bagla(d, v) }] : []); return false; }
        if (v.hal === 'kumanda') { f.engelle(); d.yap([{ x: KUMANDA.x, z: KUMANDA.z, r: 1.5, ad: 'Kumandayı al', is: () => kumandaAl(d, v) }]); return false; } d.yap([]); return vincSur(dt, d, v) || false; } },
    { ad: 'dal', hedef: (v, d) => d.f?.cek ? 'Geri çek, rayı aç' : 'Raydaki dalı çek', yer: (v, d) => d.f && !d.f.cek ? [d.f.dal.x, d.f.dal.z + 0.4] : null,
      kur(v, d) { v.kondu = true; const f = kur(v, d, { x: KUMANDA.x, z: KUMANDA.z, bas: KUMANDA.bas }); f.testereTut('yerde'); f.teb.ag.visible = true; kose(d, v, 'dal'); if (v.kal == null) v.kal = 90; if (f.tram && f.tram.uzak > 330) { f.hizli = 7; if (!v.erken) { v.erken = true; d.telsiz(N, 'Üç Yedi, tramvay Hükümet’i erken geçti. Durakta yolcu yok.', 0.4); } } d.telsiz(C, 'Raydaki dal kaldı! Elinle al, çabuk!', 0.3); geliyorlar(d, v, 1.2); d.muzik?.cal?.('gerilim', { gecis: 1.5, guc: 1 }); },
      her(dt, v, d) { const f = d.f; if (f.tram && f.tram.uzak < 330) f.hizli = 1; surekli(dt, v, d, 'dal'); testereSesi(d, dt); if (f.vinc.ip > 1.0) { f.vinc.ip = yak(f.vinc.ip, 0.95, 1.2, dt); f.kolUygula(); } f.engelle(); dalSur(dt, d, v); if (f.dalPay > 0) { v.acik = true; v.gec = !!f.tram && f.tram.oran < 0.97; dalBirak(d); d.dolum(null); d.yap([]); return true; } const q = f.dal; d.yap(f.cek ? [{ x: d.oyuncu.x, z: d.oyuncu.z, r: 2, ad: 'Bırak', is: () => { dalBirak(d); d.dolum(null); v.birakti = true; d.tepki('birak'); } }] : [{ x: q.x, z: q.z, r: 1.6, ad: 'Dalı tut', is: () => dalTut(d, v) }]); return false; }, birak(v, d) { d.dolum(null); } },
    { ad: 'son', gec: false, get sahne() { return this.gec ? 'g6gec' : 'g6son'; }, kur(v, d) { v.acik = true; v.kondu = true; const f = kur(v, d, { x: 121.6, z: 37.2, bas: -0.5, ky: -0.95 }); this.gec = !!v.gec; f.hizli = 1; f.testereTut('yerde'); f.gos.saat(null); d.sayac(0); d.yap([]); d.muzik?.sus?.(2.5); d.kayit.nokta({ x: AGAC.x, z: AGAC.z, tur: 'agac', g: 6 }); d.kayit.sec('tramvay', v.gec ? 'bekledi' : 'gecti'); } }
  ]
};
void KAMYON; void TEPE; void DAL_YER;
