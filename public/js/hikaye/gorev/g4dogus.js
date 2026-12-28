// 4. görevin son bölümü: Canlı Karatay doğar (tasarim/canli-karatay.md). g4.js adımlarının arasına girer.
//   defter: sayfa bankın üstünde, telefonla çekilir · kanal7: telsiz yedinci kanala alınır, ölçerler tek tek uyandırılır · ad: başlık kurşun kalemle yazılır
//   dinleyen: kanalda biri daha vardır (entrika), Nermin telefon eder · sekiz: sekizinci ölçer tuzlama aracının şoförüne verilir
// Kayıt: v.foto, v.uyan [konteyner no], v.kipir, v.adi, v.kanal, v.aradi, v.sekiz ('elde' | 'verildi'). Her adım yalnız bunlardan yeniden kurulur.
import * as THREE from 'three'; import { sik } from '../yonetmen.js'; import { BANK, KUTU, KON } from '../gece-tamiri.js'; import { SOKAK, KIPIR, KIPIR_DOLU, KEHRIBAR, RENK, carsi } from '../alet/canli.js'; import { yaklas } from '../alet/yaklas.js'; import { Dogus, beden } from '../alet/dogus.js'; import { Telefon } from '../alet/harita-telefon.js'; import { EkSes } from '../alet/ek-ses.js'; import { TuzArabasi, BOY } from '../alet/tuz-arabasi.js';
import { BIP_HIZ } from '../muzik/ezgi.js';
const { sin, cos, min, abs, hypot, exp, atan2, PI } = Math, don = a => atan2(sin(a), cos(a)), V = new THREE.Vector3(), H = new THREE.Vector3(), P = new THREE.Vector3(), C = 'Cemal Usta', A = 'Acemi', N = 'Nermin', S = 'Şoför', SAY = KON.length;
export { SOKAK };
const SAYI = ['Bir', 'İki', 'Üç', 'Dört', 'Beş', 'Altı', 'Yedi'], HAL = q => q < 0.2 ? 'Boş' : q < 0.8 ? 'Yarım' : 'Dolu';
/** Defterin önünde diz çökülen yer: bankın önü, yüz çarşıya (batıya) dönük */
const c0 = cos(BANK.bas), s0 = sin(BANK.bas); export const DIZ = { x: BANK.x + c0 * 0.1 + s0 * 0.66, z: BANK.z + s0 * 0.1 - c0 * 0.66, bas: BANK.bas + PI };
/** Ölçerin yönü: diz çöken kişinin baktığı pusula açısı */
export const yonu = k => atan2(k.x - DIZ.x, -(k.z - DIZ.z));
const dolu = (v, no) => no === KIPIR && v.kipir ? KIPIR_DOLU : KON[no].dolu;

const G4 = { SAYFA: 'Sayfayı telefona sığdır' };
/** Uyanmamış ilk ölçerin yönü (batıdan kuzeye); hepsi uyandıysa null */
export const siradakiYon = v => { let en = null; for (const k of KON) if (!v.uyan.includes(k.no)) { const a = don(yonu(k) - DIZ.bas); if (en === null || a < en) en = a; } return en === null ? null : DIZ.bas + en; };
/** Cemal telsizi kapatmıştır: ne azar ne sohbet gelir */
const sustur = d => { if (d.T) d.T.durgun = d.T.sessiz = 0; };
export function dogusHazirla(d) { return kurulu(d); }
function kurulu(d) { const f = d.f; if (f.D) return f.D; const Q = { Dogus, EkSes, ...d.sinama }, D = f.D = new Q.Dogus(d); f.ek = new Q.EkSes(d); f.ek.hazirla(['deklansor', 'zil']); const e = d.temizlik; d.temizlik = () => { e?.(); D.boz(); f.D = null; if (d.trafik) d.trafik.bos = null; }; D.hazirla(KON.map(k => ({ no: k.no, x: k.x, z: k.z }))); return D; }
/** Defter bankın üstünde mi: latanın takımına göre konur */
const yatir = d => { const M = d.f.bank.lataYeri(1, new THREE.Matrix4()); d.f.D.koy(M); };
/** Gece: tuz arabasının geçeceği yolda akan araba çizilmez. Oyuncu banka eğilmişken boşalır, kaybolan araba görülmez */
const yolBos = d => { if (d.trafik) d.trafik.bos = [182, 122, 86 * 86]; };
/** Diz çöker; varınca göz hizasına geçer. foto: sayfa çekilmiştir, elde telsiz vardır */
function cok(d, v, { foto = false, ky = 0.3, ke = 0.7 } = {}) {
  const f = d.f, D = f.D, p = { x: DIZ.x, y: d.zemin(DIZ.x, DIZ.z), z: DIZ.z, b0: DIZ.bas, bas: DIZ.bas }; f.is = { tur: 'dogus', t: 0, tut: 0, tas: 0, hal: '' }; f.harita.goster(false);
  f.is.yan = yaklas(d, { durus: 'dur', gecis: 0.4, yakin: 0.03, yer: () => beden(p, D.w?.yaz || 0), her: dt => { if (D.poz) { f.B.iste('diz', 1, beden(p, D.w?.yaz || 0).diz, 0.5); p.bas = DIZ.bas + sik(don(d.oyuncu.ky - DIZ.bas) * 0.62, -0.5, 0.95); D.her(dt || 1 / 60); } }, kamera: (_, dt) => D.poz ? D.kamera(dt) : null }, { varinca() { yolBos(d); f.B.iste('diz', 1, { a: 0.22, bak: 0.35, don: 0 }, 0.5); const o = d.oyuncu; o.ky = DIZ.bas + ky; o.ke = ke; D.basla(p, { foto }); if (foto) for (const n of v.uyan) D.yak(KON[n], RENK(dolu(v, n)), true); } });
}
function kalk(d) { const f = d.f; if (f.is?.tur !== 'dogus') return; f.is = null; f.D.kapat(); f.B.birak(0.45); d.dolum(null); const o = d.oyuncu; o.birak(0.5); o.ky = DIZ.bas; o.ke = 0.1; }
/** Köşedeki telefon: ad konduktan sonra, görevin sonuna kadar */
export const dogusTelefon = (d, v) => canli(d, v);
function canli(d, v) { const f = d.f; f.harita.goster(false); if (f.canli) return f.canli; const T = (d.sinama?.Telefon || Telefon), t = f.canli = new T(d, { kapali: false, nokta: carsi(no => dolu(v, no)), mer: [142, 181], ol: 1.55 }); for (const k of KON) t.nokta(k.no, true); const e = d.temizlik; d.temizlik = () => { e?.(); t.birak(); f.canli = null; }; return t; }

// ---- sayfanın fotoğrafı ----
/** Bakış ve çubuk kadrajı kaydırır; el soğuktan titrer. Açılar çarşıdan bankın altına kadardır */
function bak(dt, d, q, el) { const o = d.oyuncu, g = d.giris, t = q.t; o.ky += (g.yan * 0.42 + el * (sin(t * 0.83) * 0.030 + sin(t * 2.1 + 1) * 0.022)) * dt; o.ke -= (g.ileri * 0.36 + el * (sin(t * 0.67 + 2) * 0.026 + sin(t * 1.9) * 0.018)) * dt; o.ky = DIZ.bas + sik(don(o.ky - DIZ.bas), -0.95, 1.8); o.ke = sik(o.ke, -0.3, 1.14); }
export const SURE = { cek: 0.8, bul: 0.5, yaz: 5.6 };
function fotoSur(dt, d, v) {
  const f = d.f, D = f.D, q = f.is; if (!q.yan.vardi || !D.poz) return false; q.t += dt;
  if (q.cek !== undefined) { q.cek += dt; d.yap([]); return q.cek > 1.6 && !d.konusuyor; }
  bak(dt, d, q, 1); const e = D.kadraj(), iyi = D.sigdi = e < 1; d.yap([{ x: d.oyuncu.x, z: d.oyuncu.z, r: 9, ad: 'Çek', tut: true, is() {} }]); q.bek = Math.max(0, (q.bek || 0) - dt);
  if (!d.basili || q.bek > 0) { q.tut = 0; q.tas = 0; d.dolum(null); return false; }
  if (iyi) { q.tas = 0; q.tut += dt; d.dolum(q.tut / SURE.cek); if (q.tut >= SURE.cek) { D.cek(KON); f.ek.cal('deklansor', { g: 0.9 }); d.titret?.(0.12); d.dolum(null); v.foto = true; q.cek = 0; d.duzeldi('kadraj') || d.ic('Çarşı telefona sığdı. Ama ötmüyor daha.', 0.5); d.g.kaydet(); } }
  else { q.tut = 0; d.dolum(0); if ((q.tas += dt) > 0.35) { q.tas = 0; q.bek = 0.7; f.ek.cal('deklansor', { g: 0.5, hiz: 0.8 }); d.dolum(null); d.tepki('kadraj'); } } return false;
}

// ---- yedinci kanal ----
function tikla(f, g = 0.22) { f.hava.ses.cal('miknatis', { g, hiz: 2.3 }); }
function ayarla(dt, d, v, q) {
  const f = d.f, D = f.D, y = d.giris.yan, cev = n => { const k = sik(D.kanal + n, 1, 9); if (k === D.kanal) return; D.kanal = k; q.yedi = 0; tikla(f); d.titret?.(0.06); if (k === 5 && !q.bekci) { q.bekci = true; d.an('bekci'); } };
  if (abs(y) > 0.5) { if (!q.yn) { q.yn = 1; cev(Math.sign(y)); } } else if (abs(y) < 0.25) q.yn = 0; d.oyuncu.ke += (0.2 - d.oyuncu.ke) * (1 - exp(-dt * 1.6)); d.yap([{ x: d.oyuncu.x, z: d.oyuncu.z, r: 9, ad: 'Kanalı çevir', is: () => cev(D.kanal === 9 ? -8 : 1) }]); D.sin = D.kanal === 7 ? 0 : D.kanal === 5 && d.konusuyor ? 0.85 : 0.12; f.hava.ses.suren('cizirti').guc(D.kanal === 7 ? 0.1 : 0.42);
  if (D.kanal === 7 && (q.yedi = (q.yedi || 0) + dt) > 0.7 && !d.konusuyor) { q.hal = 'bul'; q.bos = 0; v.yedide = true; d.telsiz(N, 'Geldin. Burda bir sen, bir ben.', 0.2); d.ic('Ölçerin sesi cılız. Telsizi ona tutacağım.', 0.4); d.yap([]); }
}
function uyandir(d, v, k, pan) {
  const f = d.f, D = f.D, n = v.uyan.push(k.no), q = dolu(v, k.no); D.yak(k, RENK(q)); bip(f, q, 0.95, pan, BIP_HIZ[n - 1]); const e = f.kon[k.no]; if (e) e.isik = 1; d.sayac(SAY, n); d.titret?.(0.25); d.muzik?.vurgu?.('olcer', { i: n - 1 }); d.duzeldi('hizli') || d.duzeldi('dinle'); d.g.kaydet();
  d.telsiz(N, `${SAYI[n - 1]}. ${SOKAK[k.no]}. ${HAL(q)}.`, 0.45); if (n === 1) d.ic('Öttü, yandı. Gitmeden görüyorum!', 0.2); else if (n === 3) d.telsiz(N, 'Aziziye’den Bedesten’e kadar duyuyorum.', 0.2); else if (n === 5) { d.telsiz(N, 'Bunu Sedirler’e de koysan. Fetih’e de.', 0.3); d.telsiz(A, 'Seksen mahalle var. Ölçer yetmez.', 0.2); }
}
/** Ölçerin sesi: boş bir, yarım iki, dolu üç */
function bip(f, q, g, pan = 0, hiz = 1) { const n = q < 0.2 ? 1 : q < 0.8 ? 2 : 3; for (let i = 0; i < n; i++) f.hava.ses.cal('olcer-bip', { g, hiz: hiz * (1 + i * 0.12), bekle: 0.05 + i * 0.16, pan }); }
/** Telsiz çarşıya tutulur: ölçerin yönüne gelince cızırtı kesilir, sesi yaklaşır; biraz tutulunca uyanır */
function bul(dt, d, v, q) {
  const f = d.f, D = f.D, o = d.oyuncu, onc = q.ky0 ?? o.ky; q.ky0 = o.ky; q.hz = (q.hz || 0) + (abs(don(o.ky - onc)) / Math.max(dt, 1e-3) - (q.hz || 0)) * min(1, dt * 6); let en = null, a0 = 9; for (const k of KON) { if (v.uyan.includes(k.no)) continue; const a = don(yonu(k) - o.ky); if (abs(a) < abs(a0)) { a0 = a; en = k; } }
  if (!en) { q.hal = 'sus'; return; } const s = exp(-((a0 / 0.17) ** 2)), pan = sik(sin(a0) * 1.5, -1, 1); D.sin = 0.04 + 0.96 * s; D.titre = s; D.donuk = pan; f.hava.ses.suren('cizirti').guc(0.46 * (1 - 0.92 * s)); q.arap = (q.arap || 0) - dt; if (s > 0.16 && q.arap <= 0 && !q.dur) { q.arap = 0.62; f.hava.ses.cal('olcer-bip', { g: 0.05 + 0.3 * s * s, hiz: 0.97, pan }); }
  if (d.konusuyor) { q.bos = 0; q.dur = 0; return; } q.bos += dt; q.dur = abs(a0) < 0.08 ? (q.dur || 0) + dt : 0; if (q.dur > SURE.bul) { q.dur = 0; q.bos = 0; q.hizT = 0; uyandir(d, v, en, pan); return; }
  q.hizT = q.hz > 2.4 ? (q.hizT || 0) + dt : 0; if (q.hizT > 0.45) { q.hizT = 0; d.tepki('hizli'); } else if (q.bos > 9) { q.bos = 0; d.tepki('dinle'); }
}
const KIPIRTI = [[N, 'Dur. …Ziyapaşa’nın dibi değişti.', 0.5], [A, 'Biri çöp attı oraya. Şimdi.', 0.4], [N, 'Kıpırdadı! …Canlı bu.', 0.4], ['', 'Defter dünü biliyor. Bu, şimdiyi.', 0.6], [N, 'Adı ne bunun?', 0.5], [A, 'Adı yok.', 0.3], [N, 'Canlı Karatay olsun adı.', 0.7]];
function yediSur(dt, d, v) {
  const f = d.f, D = f.D, q = f.is; if (!q.yan.vardi || !D.poz) return false; q.t += dt; bak(dt, d, q, 0.35); q.hal ||= v.uyan.length >= SAY ? 'sus' : v.uyan.length || v.yedide ? 'bul' : 'ayar'; if (q.hal !== 'ayar') D.kanal = 7;
  if (q.hal === 'ayar') ayarla(dt, d, v, q); else if (q.hal === 'bul') { d.yap([]); bul(dt, d, v, q); }
  else { d.yap([]); D.sin = 0; D.titre = 0; f.hava.ses.suren('cizirti').guc(0.05); if (q.hal === 'sus') { if (d.konusuyor) return false; if (!q.soz) { q.soz = true; q.bek = 0; if (!v.kipir) { d.telsiz(N, 'Yedisi de konuşuyor. Çarşı benim masada.', 0.5); d.telsiz(A, 'Sabah kamyon yalnız dolu yanana gitsin.', 0.4); } return false; } if (v.kipir) { q.hal = 'son'; return false; } if ((q.bek += dt) > 1.5 && !q.kapak) { q.kapak = true; d.ses1('konteyner-kapak', { g: 0.2, hiz: 0.92 }); } if (q.bek > 2.9) { v.kipir = true; q.hal = 'son'; const k = KON[KIPIR], e = f.kon[KIPIR]; if (e) e.dolu = KIPIR_DOLU; bip(f, KIPIR_DOLU, 0.9, sik(sin(don(yonu(k) - d.oyuncu.ky)) * 1.5, -1, 1)); D.yak(k, KEHRIBAR); d.titret?.(0.3); d.muzik?.vurgu?.('nokta'); for (const [a, m, b] of KIPIRTI) d.telsiz(a, m, b); d.g.kaydet(); } } else return !d.konusuyor; }
  return false;
}

// ---- ad: başlık ----
function adSur(dt, d, v) {
  const f = d.f, D = f.D, q = f.is; if (!q.yan.vardi || !D.poz) return false; q.t += dt; D.kanal = 7; D.sin = 0; D.hal = 'yaz'; const o = d.oyuncu, [ky, ke] = D.bakis(410 + 420 * (q.u || 0), 210), w = 1 - exp(-dt * 3.2); o.ky += don(ky - o.ky) * w; o.ke += (ke - o.ke) * w;
  if (q.bit !== undefined) { q.bit += dt; D.yaz(1, false); d.yap([]); return q.bit > 0.8 && !d.konusuyor; } const hazir = q.t > 0.9, bas = d.basili && hazir; q.u = sik((q.u || 0) + (bas ? dt / SURE.yaz : 0)); if (hazir) D.yaz(q.u, bas); if (D.yeniCizgi) { D.yeniCizgi = false; d.ses1('kalem-cizgi', { g: 0.5, hiz: 0.95 + 0.1 * Math.random() }); } d.dolum(q.u > 0 ? q.u : null); d.yap(hazir ? [{ x: o.x, z: o.z, r: 9, ad: 'Yaz', tut: true, is() {} }] : []);
  if (q.u >= 1) { q.bit = 0; v.adi = true; d.dolum(null); d.muzik?.vurgu?.('canli'); d.telsiz(N, 'Yazdın mı?', 0.9); d.telsiz(A, 'Yazdım. Kurşun kalemle.', 0.3); d.telsiz(N, 'Silinir o.', 0.3); d.telsiz(A, 'Silinirse yine yazarım.', 0.6); d.g.kaydet(); } return false;
}

// ---- üçüncü telsiz (tasarim/entrika.md, 'acik-telsiz'): dinlenen kanal yedidir. Durup dinleyen deftere yazar; yürüyen kendi ayak sesinden duymaz ----
export function kanal(dt, d, v) {
  const f = d.f, q = f.kanal ||= { hal: 0, t: 0, dur: 0, kas: 0 }, ses = f.hava.ses, dur = hypot(d.giris.ileri, d.giris.yan) < 0.1; if (q.hal === 0) { if (d.konusuyor) return false; q.hal = 1; q.t = 0; } q.t += dt; const kasik = (n, t) => { if (q.kas < n && q.t > t) { q.kas = n; ses.cal('cay-kasigi', { g: dur ? 1 : 0.45, pan: 0.25 }); } };
  ses.suren('cizirti').guc(dur ? 0.85 : 0.32); if (dur) q.dur += dt;
  if (q.hal === 1) { kasik(1, 1.4); if (q.t > 2.9) { q.hal = 2; d.telsiz(N, '…Acemi. Kanalda biri daha var.'); d.telsiz(A, 'Dinleyen kim?', 0.5); } } else if (q.hal === 2) { if (!d.konusuyor) { q.hal = 3; q.t = 0; q.kas = 1; } } else if (q.hal === 3) { kasik(2, 0.7); kasik(3, 2.6); if (q.t > 4.6) { q.hal = 4; ses.suren('cizirti').guc(0); d.ses1('telsiz-kapa'); v.kanal = true; if (q.dur > 2.6) d.iz?.('acik-telsiz'); d.telsiz(N, 'Kapandı.', 0.7); d.g.kaydet(); return true; } }
  return false;
}
/** Nermin telefon eder: bundan sonrasını kanaldaki duymaz. Büro bu yüzden "yedi" bilir */
const TELEFON = [[N, 'Telsizden olmaz.', 0.4], [N, 'Bende her kış o rampa dert. Karaman’ın köprüsü.', 0.7], [A, 'Bir ölçer daha var. Onu soğuğa yaptım.', 0.4], [N, 'Tuz arabası oraya gidiyor. Şoföre ver, assın.', 0.4], [N, 'Üçümüzden başka bilen olmasın.', 0.8]];
function zil(dt, d, v) { const f = d.f, q = f.zil ||= { t: -1.4, n: 0 }; q.t += dt; if (v.aradi) return !d.konusuyor; if (q.t > q.n * 2.5) { q.n++; f.ek.cal('zil', { g: 0.55, hiz: 1.1 }); d.titret?.(0.2); } if (q.n) d.yap([{ x: d.oyuncu.x, z: d.oyuncu.z, r: 9, ad: 'Telefonu aç', is: () => { v.aradi = true; d.yap([]); for (const [a, m, b] of TELEFON) d.telsiz(a, m, b); d.g.kaydet(); } }]); return false; }

// ---- sekizinci ölçer ----
function sekizSur(dt, d, v) {
  const f = d.f, T = f.tuz; if (T) { T.adim(dt); if ((f.engT = (f.engT || 0) - dt) <= 0) { f.engT = 0.25; f.engelle(); if (!T.gitti) d.kutular.push(...d.aracKutu(T.k)); } }
  if (!v.sekiz) { d.yap([{ x: KUTU.x, z: KUTU.z, r: 1.4, ad: 'Sekizinci ölçeri al', is: () => { v.sekiz = 'elde'; f.hava.ses.cal('miknatis', { g: 0.5 }); d.ic('Bu çöpe değil. Soğuğa.', 0.2); d.g.kaydet(); } }]); return false; }
  if (v.sekiz === 'verildi') { if (T && !T.gitti && T.hal === 'dur' && !d.konusuyor && !f.is) T.geri(); d.yap([]); return !T || T.hal === 'geri' && T.s < BOY - 6 || T.gitti; }
  if (f.is?.tur === 'uzat') return uzat(dt, d, v); elde(d); T.pencere(V); if (T.durdu && !v.durSoz) { v.durSoz = true; d.telsiz(S, 'Yol kapalı mı Acemi? Nermin “dur” dedi, durdum.', 0.5); }
  d.yap(T.durdu ? [{ x: V.x + 0.75, z: V.z, r: 1.5, ad: 'Ölçeri uzat', is: () => uzatBasla(d) }] : []); return false;
}
/** Sekizinci ölçer: yedisinden ayrı, turuncu kapaklı ve ısı boncuklu olanı */
const sekizinci = f => f.sekizO ||= f.E.ekle('olcer8');
/** Yürürken ölçer sağ avuçtadır, ışığı kısık */
function elde(d) { const f = d.f, i = d.isci, s = sin(i.bas), c = -cos(i.bas), rx = cos(i.bas), rz = sin(i.bas); P.set(i.x + s * 0.3 + rx * 0.2, i.y + 1.08 + sin(f.evre || 0) * 0.012, i.z + c * 0.3 + rz * 0.2); d.isci.elHedef('sag', P, { avuc: H.set(-rx * 0.5, 0.85, -rz * 0.5).normalize() }); sekizinci(f).goster(true).deger({ isik: 0.25, renk: 0 }).yerlestir(P.x, P.y + 0.03, P.z, -i.bas); }
/** Ölçer sağ avucun içinde: kapağı avuçtan dışarı, merceği ve ısı boncuğu kameraya yakın yanda. Avucun gerçek yerinden konur: kol pencereye yetişmezse ölçer havada kalmasın */
function avucta(d, P, isik) { const e = sekizinci(d.f), a = d.isci.kemik?.('avuc-sag'); e.goster(true).deger({ isik, renk: 0 }); if (!a?.isObject3D) return e.yerlestir(P.x, P.y, P.z, PI / 2); a.updateWorldMatrix(true, false); e.koy(AVUC.multiplyMatrices(a.matrixWorld, AVUCTA)); }
const BP = new THREE.Vector3(), AVUC = new THREE.Matrix4(), AVUCTA = new THREE.Matrix4().makeBasis(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0)).setPosition(0.02, 0, -0.014).multiply(new THREE.Matrix4().makeRotationY(-0.1)); /* avuçta hafif çapraz: kapağı kameradan da görünür */
/** Uzatma anı, sürücünün camına göre (m): elin yeri, kamera ve baktığı yer; avucun yüzü ve başparmağın yönü; merceğin nefesi: en az, en çok, süre (sn) */
export const UZAT = { el: [0.125, -0.11, 0], kam: [0.76, -0.2, 0.24], bak: [-0.35, 0.147, -0.1], fov: 46, avuc: [0.62, 0.6, 0.5], bas: [0.2, 0.7, -0.7], sik: 0.3, nefes: [0.02, 0.4, 3.4] };
const nefes = t => { const [a, b, s] = UZAT.nefes, k = 0.5 + 0.5 * cos(t / s * 2 * PI); return a + (b - a) * k * k * (3 - 2 * k); };
function uzatBasla(d) {
  const f = d.f, T = f.tuz, W = T.pencere(new THREE.Vector3()), y = { x: W.x + 0.42, y: 0, z: W.z + 0.12, bas: -PI / 2 }; y.y = d.zemin(y.x, y.z); f.is = { tur: 'uzat', t: 0, W };
  f.is.yan = yaklas(d, { durus: 'dur', gecis: 0.35, yer: () => y, her: () => { const q = f.is; if (q?.tur !== 'uzat') return; const w = sik(q.t / 0.85), u = w * w * (3 - 2 * w); P.set(y.x - 0.3, y.y + 1.1, y.z - 0.16).lerp(H.fromArray(UZAT.el).add(W), u); if (q.alindi) { d.isci.elHedef('sag', null); return; } d.isci.elHedef('sag', P, { avuc: H.fromArray(UZAT.avuc).normalize(), boru: BP.fromArray(UZAT.bas).normalize(), sik: UZAT.sik }); avucta(d, P, nefes(q.t)); }, kamera: () => ({ p: P.fromArray(UZAT.kam).add(W), h: H.fromArray(UZAT.bak).add(W), fov: UZAT.fov }) }, { varinca() { d.telsiz(A, 'Karaman’daki rampaya gidiyor musun?', 0.2); d.telsiz(S, 'Her gece. İsmil yolundan geliyorum, ova buz kesiyor.', 0.3); d.telsiz(A, 'Köprünün başındaki direğe as bunu.', 0.3); d.telsiz(S, 'Ne bu?', 0.2); d.telsiz(A, 'Soğuğu yazıyor.', 0.2); d.telsiz(S, 'İyi. …Ne olduğunu sormuyorum.', 0.5); } });
}
function uzat(dt, d, v) { const f = d.f, q = f.is; if (!q.yan.vardi) return false; q.t += dt; d.yap([]); if (!q.alindi && q.t > 2.2 && d.konusma?.metin?.startsWith('Köprünün')) q.gec = true; if (!q.alindi && (q.gec && !d.konusma?.metin?.startsWith('Köprünün') || q.t > 14)) { q.alindi = true; sekizinci(f).goster(false); f.hava.ses.cal('miknatis', { g: 0.45 }); } if (d.konusuyor || q.t < 2) return false; sekizinci(f).goster(false); f.is = null; v.sekiz = 'verildi'; d.oyuncu.birak(0.45); d.g.kaydet(); f.tuz.geri(); d.ic('Geri geri gidiyor, ötüyor. Bu gece her şey ötüyor.', 1.6); return false; }

/** g4.js'in adımlarına eklenir. kur, surekli: g4.js'in ortak işleri */
export const dogusAdim = ({ kur, surekli }) => {
  const ac = (v, d, adim) => { const f = kur(v, d); v.uyan ||= []; if (v.kipir && f.kon[KIPIR]) f.kon[KIPIR].dolu = KIPIR_DOLU; kurulu(d); f.kutuYere(); sustur(d); void adim; return f; }, ortak = (dt, v, d, h = null) => { surekli(dt, v, d, h); sustur(d); d.f.canli?.adim(dt); };
  return [
    { ad: 'defter', hedef: (v, d) => d.f?.is ? G4.SAYFA : 'Defteri tamir ettiğin banka koy', yer: (v, d) => d.f?.is ? null : [DIZ.x, DIZ.z], kur(v, d) { ac(v, d); d.sayac(0); if (!v.kapadi) { v.kapadi = true; for (const [k, m, b] of [[C, 'Bank bitti, taş bitti. Ben de bittim. Kapatıyom.', 0.5], [A, 'İyi geceler usta.', 0.3], [N, 'Acemi. Ölçerlerin ötüyor da kim duyuyor?', 1.1], [A, '…Kimse. Başına gidip dinlemek lazım.', 0.6], ['', 'Yerleri defterde. Defter telefonda dursa…', 0.6], ['', '…öttükçe yansa.', 0.2]]) d.telsiz(k, m, b); } },
      her(dt, v, d) { ortak(dt, v, d, [DIZ.x, DIZ.z]); const f = d.f, D = f.D; if (v.foto && !f.is) return true; if (f.is) { if (!fotoSur(dt, d, v)) return false; d.yap([]); return true; } d.yap(D.hazir ? [{ x: DIZ.x, z: DIZ.z, r: 1.4, ad: 'Defteri koy', is: () => { yatir(d); d.ses1('defter-kapak', { g: 0.6 }); cok(d, v); } }] : []); return !!D.hata; } },
    { ad: 'kanal7', hedef: (v, d) => { const q = d.f?.is; return !q || q.hal === 'ayar' || !q.hal ? 'Telsizi yedinci kanala al' : q.hal === 'bul' ? 'Telsizi çarşıda gezdir, sesi bul' : 'Haritaya bak'; }, yer: () => null, kur(v, d) { const f = ac(v, d); d.sayac(SAY, v.uyan.length); f.harita.goster(false); if (!v.yediSoz) { v.yediSoz = true; d.telsiz(N, 'Boş bir kanalım var. Yedi.', 0.3); d.telsiz(N, 'Bipleri oradan yolla, ben dinleyeyim.', 0.2); } if (f.is?.tur === 'dogus') { f.is.hal = ''; f.is.t = 0; f.D.hal = 'dinle'; } },
      her(dt, v, d) { ortak(dt, v, d); const f = d.f, D = f.D; if (D.hata) return true; if (!D.hazir) return false; if (!f.is) { yatir(d); cok(d, v, { foto: true, ke: 0.3 }); return false; } return yediSur(dt, d, v); } },
    { ad: 'ad', hedef: 'Adını deftere yaz', yer: () => null, kur(v, d) { const f = ac(v, d); d.sayac(0); f.harita.goster(false); f.hava.ses.suren('cizirti').guc(0); if (f.is?.tur === 'dogus') f.is.t = 0; },
      her(dt, v, d) { ortak(dt, v, d); const f = d.f, D = f.D; if (D.hata) return true; if (!D.hazir) return false; if (v.adi && !f.is) return true; if (!f.is) { yatir(d); cok(d, v, { foto: true, ke: 0.9 }); return false; } if (!adSur(dt, d, v)) return false; kalk(d); D.topla(); d.ses1('defter-kapak', { g: 0.5 }); return true; } },
    { ad: 'dinleyen', hedef: v => v.kanal ? v.aradi ? 'Nermin’i dinle' : 'Telefonu aç' : 'Dur, dinle', yer: () => null, kur(v, d) { ac(v, d); canli(d, v); d.sayac(0); }, her(dt, v, d) { ortak(dt, v, d); if (!v.kanal) { d.yap([]); kanal(dt, d, v); return false; } return zil(dt, d, v); } },
    { ad: 'sekiz', hedef: v => !v.sekiz ? 'Kutudan sekizinci ölçeri al' : v.sekiz === 'elde' ? 'Ölçeri şoföre uzat' : 'Tuz arabasını uğurla', yer: (v, d) => { if (!v.sekiz) return [KUTU.x, KUTU.z]; const T = d.f?.tuz; if (v.sekiz !== 'elde' || !T) return null; T.pencere(V); return T.durdu ? [V.x + 0.75, V.z] : [180.8, 193.4]; }, kur(v, d) { const f = ac(v, d); canli(d, v); yolBos(d); d.sayac(0); if (v.sekiz !== 'verildi') { f.tuz ||= new TuzArabasi(d); const e = d.temizlik, T = f.tuz; d.temizlik = () => { e?.(); T.boz(); }; } if (v.sekiz === 'elde') sekizinci(f).goster(true); }, her(dt, v, d) { ortak(dt, v, d); return sekizSur(dt, d, v); } }
  ];
};
