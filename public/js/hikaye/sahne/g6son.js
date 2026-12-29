// 6. görevin kapanışı: son tramvay yanı başından geçer (g6son) ya da ağacın önünde bekleyip ağır ağır yürür (g6gec). Son vagon çekilince rayın karşısında iki kişi durmaktadır: Müdür ve Tuncay.
// Yüzler görünmez: ışık arkalarından gelir, sonra yalnız ayakkabılar, telefon ve koltuk altındaki dosya. Müdür Tuncay'a döner gibi olur, susar. En ağır söz en alçak sesle söylenir (tasarim/entrika.md).
// Son kare bir eşyadır: Tuncay'ın dosyası. "Kim sakladı? Kim söyledi?" sorusu cevapsız kalır; dosyadan taşan kareli kâğıdı yalnız dikkatli bakan görür.
import * as THREE from 'three'; import { sik } from '../yonetmen.js'; import { firtina, AGAC, RAY } from '../firtina.js'; import { karedenBasla, sahneHazir, sahneBitti } from '../alet/kare.js'; import { Ayakta } from '../alet/ayakta.js'; import { CanliEkran } from '../alet/canli-ekran.js'; import { EldeTelefon } from '../alet/elde-telefon.js'; import { carsi, FIRTINA_DOLU, AGAC_RENK } from '../alet/canli.js';
const yum = (a, b, v) => { const t = sik((v - a) / (b - a)); return t * t * (3 - 2 * t); }, kar = (a, b, t) => a + (b - a) * t, V = new THREE.Vector3(), aciYak = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
/** Rayın yanındaki kişinin yeri: çekilen dalların batısı, tramvayın yanından iki buçuk metre açıkta. Oraya yığının arkasından dolaşır */
const KISI = { x: 118.5, z: 35.3 }, DOLAS = { x: 119.3, z: 37.8 }, HIZ = 1.75;
/** Karşıdakiler: tramvay geçerken arkasında dururlar, sonra raydan geçip gelirler, batıya yürüyüp giderler */
const MUD = { bas: [118.95, 27.5], gel: [118.75, 33.72], git: [[118.35, 33.0], [116.4, 32.7], [104, 33.4]] }, TUN = { bas: [117.7, 26.9], gel: [117.4, 33.15], git: [[116.9, 32.9], [114.6, 33.05], [103, 33.9]] };
const bakis = (a, b) => Math.atan2(b[0] - a[0], -(b[1] - a[1])), YUZ = bakis([KISI.x, KISI.z], MUD.gel);
function yolda(v, t) { const P = [[v.x0, v.z0], [Math.min(DOLAS.x, v.x0), DOLAS.z], [KISI.x, KISI.z]]; let s = HIZ * Math.max(0, t - 0.3) * yum(0.2, 1.1, t); for (let i = 1; i < 3; i++) { const dx = P[i][0] - P[i - 1][0], dz = P[i][1] - P[i - 1][1], u = Math.hypot(dx, dz); if (s < u) return { x: P[i - 1][0] + dx * s / u, z: P[i - 1][1] + dz * s / u, bas: Math.atan2(dx, -dz), yurur: t > 0.35 }; s -= u; } return { ...KISI, yurur: false }; }
/** Rayın yanında duran kişi, y yönüne döner */
function dursun(d, y, dt, hiz = 3) { const i = d.hik.isci; d.v.bas = aciYak(d.v.bas, y, 1 - Math.exp(-dt * hiz)); i.durus('dur'); i.git(KISI.x, d.zemin(KISI.x, KISI.z), KISI.z, d.v.bas); i.adim(dt); d.isciGor(i); }
/** Telefonu göğsünün önünde tutar; w 0 aşağıda, 1 yüzüne dönük */
function telKoy(d, w) { const v = d.v, i = d.hik.isci, b = v.bas, fx = Math.sin(b), fz = -Math.cos(b), rx = Math.cos(b), rz = Math.sin(b), on = kar(0.24, 0.37, w), sag = kar(0.24, 0.05, w), y = d.zemin(KISI.x, KISI.z) + kar(0.86, 1.15, w); v.tel.grup.visible = w > 0.02; if (w <= 0.02) return i.elHedef('sag', null); v.tel.koy(KISI.x + fx * on + rx * sag, y, KISI.z + fz * on + rz * sag, new THREE.Vector3(-fx * 0.72, 0.69, -fz * 0.72), new THREE.Vector3(fx * 0.69, 0.72, fz * 0.69)); v.tel.elde(i, 'sag'); }
const adimSes = (d, g) => () => d.hik.ses1('bot-su', { g, hiz: 0.9 + Math.random() * 0.25 });
export const kapanis = gec => {
  const T1 = gec ? 9.5 : 8, GEC = gec ? 7.6 : 7.0, S = [T1, gec ? 8.2 : 7.2, 6.6, 6.8, 8, 6.4, 7.6], B = S.map((_, i) => S.slice(0, i).reduce((a, b) => a + b, 0)), SON = S.reduce((a, b) => a + b, 0), kal = (f, t) => { if (f.tram && !gec) f.tram.kal = GEC - t; };
  return {
    ad: gec ? 'g6gec' : 'g6son', muzik: false,
    async kur(d) {
      const h = d.hik, v = await sahneHazir(d, 6, { x: 121.6, z: 37.2, bas: -0.5, ky: -0.95 }, { kesik: [4, 0, 1, 2, 3], isaret: true, kondu: true, acik: true, ...(gec ? { kal: 0, gec: true, durdu: true } : { kal: 14 }) }), w = d.v, f = w.f = firtina(h, v), i = h.isci; h.trafik.bos = [122, 34, 80 * 80]; f.testereTut('yerde'); f.gos.saat(null); f.gos.gizle(); f.canli?.gor?.(false); f.isik = 0.5; w.x0 = i.x; w.z0 = i.z; w.bas = i.bas; w.k0 = Math.min(f.tram?.kal ?? 9, gec ? 1e9 : 15);
      w.mud = new Ayakta(d, 'mudur'); w.tun = new Ayakta(d, 'tuncay'); w.mud.dur(...MUD.bas, bakis(MUD.bas, [KISI.x, KISI.z])).adim(0); w.tun.dur(...TUN.bas, bakis(TUN.bas, [KISI.x, KISI.z])).adim(0); w.mud.grup.visible = w.tun.grup.visible = false; for (const k of [w.mud, w.tun]) f.hava.ekle(k.grup);
      const e = w.ekran = new CanliEkran(h, { nokta: [...carsi(no => FIRTINA_DOLU[no]), ['Ağaç', 'Mevlana Caddesi', AGAC.x, AGAC.z, AGAC_RENK]], mer: [136, 126], ol: 1.5, bakan: 47 }); await e.soz; for (let n = 0; n < e.N.length; n++) if (n < 7 || n === e.N.length - 1) e.yak(n, -9); e.ciz(0, 0.6); w.tel = new EldeTelefon(d, e.tuval, { parla: 1.6 }); w.tel.grup.visible = false; f.hava.ekle(w.tel.grup);
      const Y = (x, z, y) => d.zemin(x, z) + y, k = (t, x, y, z, hx, hy, hz, m) => [t, x, Y(x, z, y), z, hx, Y(hx, hz, hy), hz, m, 0], c = d.simdi.cekim, F = [Math.sin(YUZ), -Math.cos(YUZ)], R = [Math.cos(YUZ), Math.sin(YUZ)], g = (on, sag) => [KISI.x + F[0] * on + R[0] * sag, KISI.z + F[1] * on + R[1] * sag], kk = (t, a, y, b, hy, m) => k(t, a[0], y, a[1], b[0], hy, b[1], m);
      c[0].kam = [[0, 0, 0, 0, 1, 0, 0, 40, 0], k(T1 * 0.45, 121.9, 1.7, 39.0, 109, 1.25, 31.2, 35), k(T1 * 0.82, 121.2, 1.55, 38.5, 111, 1.4, 31.7, 35), k(T1, 120.9, 1.5, 38.3, 115.5, 1.5, 32.4, 33)]; karedenBasla(d);
      c[1].kam = [k(0, 120.3, 0.95, 39.3, 118.4, 1.45, 30, 33), k(S[1] * 0.55, 120.1, 1.0, 39.0, 118.5, 1.4, 30, 34), k(S[1], 119.95, 1.05, 38.5, 118.5, 1.3, 30, 39)];
      c[2].kam = [k(0, 113.4, 0.2, 35.9, 118.3, 0.98, 34.2, 30), k(S[2], 113.9, 0.24, 35.7, 118.3, 0.93, 34.25, 32)];
      c[3].kam = [k(0, 118.12, 0.15, 35.05, 118.13, 0.17, 33.3, 33), k(S[3], 118.18, 0.17, 34.92, 118.1, 0.17, 33.3, 35)];
      c[4].kam = [kk(0, g(0.0, -0.36), 1.74, g(0.42, 0.03), 1.1, 44), kk(5.6, g(0.03, -0.33), 1.68, g(0.42, 0.04), 1.11, 54), kk(S[4], g(0.0, -0.35), 1.71, g(0.62, 0.04), 0.95, 44)];
      c[5].kam = [k(0, 119.9, 2.25, 39.9, 118.2, 1.05, 33.2, 36), k(S[5], 119.8, 2.5, 40.6, 117.7, 1.05, 33.2, 36)];
      c[6].kam = [k(0, 112.2, 1.02, 34.62, 114.7, 1.06, 33.3, 50), k(2.6, 111.9, 1.02, 34.6, 112.9, 1.05, 33.4, 50), k(S[6], 111.5, 1.0, 34.55, 107.4, 1.05, 33.7, 54)];
    },
    topla(d) { const w = d.v, f = w.f; for (const k of [w.mud, w.tun, w.tel]) if (k) { f?.hava.ekle(k.grup, false); k.boz(); } w.mud = w.tun = w.tel = null; if (f) { f.isik = undefined; f.isikVer(null); f.k.isik({ far: 1, park: 1, tepe: 1, calisma: 1 }); } d.hik.isci.elHedef('sag', null).elHedef('sol', null); sahneBitti(d); },
    cekim: [
      // 1: raydan çekilir, tramvay gelir
      { sure: S[0], bag: true, yakin: 0.05, kam: [[0, 0, 0, 0, 1, 0, 0], [T1, 0, 0, 0, 1, 0, 0]],
        her(d, t, dt) {
          const f = d.v.f, i = d.hik.isci, y = yolda(d.v, t), { x, z } = y; i.durus(y.yurur ? 'yuru' : 'dur', { gecis: 0.35 }); d.v.bas = aciYak(d.v.bas, y.yurur ? y.bas : kar(-1.15, 0.2, yum(GEC - 0.9, GEC + 0.9, t)), 1 - Math.exp(-dt * 4)); i.git(x, d.zemin(x, z), z, d.v.bas); i.adim(dt); d.isciGor(i);
          if (f.tram && !gec) { const u = sik(t / GEC), k0 = d.v.k0, u2 = u * u, u3 = u2 * u; f.v.kal = null; f.tram.kal = t < GEC ? (2 * u3 - 3 * u2 + 1) * k0 - (u3 - 2 * u2 + u) * GEC - (u3 - u2) * GEC : GEC - t; }
        } },
      // 2: ışıklı pencereler akar; son vagon çekilince karşıda iki karaltı
      { sure: S[1], yakin: 0.05, el: 0.4, kam: [[0, 0, 0, 0, 1, 0, 0], [S[1], 0, 0, 0, 1, 0, 0]], gir(d) { d.v.mud.grup.visible = d.v.tun.grup.visible = true; d.v.f.hava.ayar({ yagis: 0.5, ruzgar: 0.35 }); },
        her(d, t, dt) { const w = d.v; kal(w.f, T1 + t); const ac = S[1] - 2.0; dursun(d, t < ac - 0.4 ? kar(0.2, 0.75, yum(0.4, 3, t)) : YUZ, dt, 2.6); if (t > S[1] - 1.1 && !w.gel) { w.gel = true; w.mud.yol([MUD.bas, MUD.gel], 0.95); w.tun.yol([TUN.bas, TUN.gel], 0.95, 0.3); } w.mud.adim(dt); w.tun.adim(dt); } },
      // 3: yerden, kamyonun ışığına karşı. Gelirler, önünde dururlar
      { sure: S[2], yakin: 0.05, el: 0.15, kam: [[0, 0, 0, 0, 1, 0, 0], [S[2], 0, 0, 0, 1, 0, 0]], gir(d) { const w = d.v; for (const [k, y, b] of [[w.mud, MUD, 0], [w.tun, TUN, 0.35]]) { k.yol([[kar(y.bas[0], y.gel[0], 0.56), kar(y.bas[1], y.gel[1], 0.56)], y.gel], 0.98, b); k.don_ = 0; } w.f.hava.ayar({ yagis: 0.34, ruzgar: 0.22 }); w.f.isikVer(118.4, 34.4, 0.35, 1.8, 2.4); },
        her(d, t, dt) { const w = d.v; kal(w.f, B[2] + t); dursun(d, YUZ, dt); w.mud.adim(dt, adimSes(d, 0.32)); w.tun.adim(dt, adimSes(d, 0.22)); if (w.tun.vardi) w.tun.don(0.62); } },
      // 4: ayakkabılar. Müdür Tuncay'a döner gibi olur; öbürü ayağını çeker. Söz geri dönünce gelir
      { sure: S[3], yakin: 0.02, kam: [[0, 0, 0, 0, 1, 0, 0], [S[3], 0, 0, 0, 1, 0, 0]], gir(d) { const w = d.v; w.mud.dur(...MUD.gel, bakis(MUD.gel, [KISI.x, KISI.z])).adim(0); w.tun.dur(...TUN.gel, bakis(TUN.gel, [KISI.x, KISI.z])).adim(0); w.f.isikVer(118.3, 33.9, 0.75, 1.5, 1.5); w.f.lambaS = null; },
        her(d, t, dt) { const w = d.v; kal(w.f, B[3] + t); dursun(d, YUZ, dt); w.mud.don(t > 0.5 && t < 2.5 ? 0.95 : 0); w.tun.don(t > 1.3 ? -0.5 : 0); if (t > 0.55 && !w.ses1) { w.ses1 = 1; d.hik.ses1('bot-su', { g: 0.2, hiz: 0.7 }); } if (t > 1.4 && w.ses1 < 2) { w.ses1 = 2; d.hik.ses1('bot-su', { g: 0.16, hiz: 1.2 }); } w.mud.adim(dt); w.tun.adim(dt); } },
      // 5: telefonu gösterir: kanıt sandığı şey, kapanmasına yol açar
      { sure: S[4], yakin: 0.03, el: 0.2, kam: [[0, 0, 0, 0, 1, 0, 0], [S[4], 0, 0, 0, 1, 0, 0]], gir(d) { d.v.f.isikVer(118.6, 34.4, 0.6, 1.5, 2.2); d.v.f.lambaS = null; d.v.bas = YUZ; telKoy(d, 0.3); },
        her(d, t, dt) { const w = d.v; kal(w.f, B[4] + t); telKoy(d, 0.3 + 0.7 * yum(0, 0.9, t) - yum(S[4] - 0.9, S[4] - 0.1, t)); const n = Math.floor(t * 15); if (n !== w.kare) { w.kare = n; w.ekran.ciz(t, 0.5 + 0.4 * Math.sin(t * 1.6)); w.tel.ciz(); } dursun(d, YUZ, dt); w.mud.don(0); w.tun.don(-0.5); w.mud.adim(dt); w.tun.adim(dt); }, cik(d) { d.v.tel.grup.visible = false; d.hik.isci.elHedef('sag', null); } },
      // 6: uzaktan, arkasından. En ağır söz en alçak sesle; dönüp giderler, o kalır
      { sure: S[5], yakin: 0.05, el: 0.2, kam: [[0, 0, 0, 0, 1, 0, 0], [S[5], 0, 0, 0, 1, 0, 0]], gir(d) { d.v.f.isikVer(118.4, 34.4, 0.5, 1.8, 2.6); },
        her(d, t, dt) { const w = d.v; kal(w.f, B[5] + t); dursun(d, YUZ, dt); if (t > 4.4 && !w.git) { w.git = true; w.mud.yol([MUD.gel, ...MUD.git], 1.05); w.tun.yol([TUN.gel, ...TUN.git], 1.05, 0.2); } w.mud.adim(dt); w.tun.adim(dt); } },
      // 7: dosya. Tuncay yanımızdan geçerken onu koltuğuna sıkıştırır; kamyonun ışığı söner
      { sure: S[6], yakin: 0.03, el: 0.12, kam: [[0, 0, 0, 0, 1, 0, 0], [S[6], 0, 0, 0, 1, 0, 0]], gir(d) { const w = d.v; w.tun.yol([[116.2, 32.98], [114.6, 33.05], [103, 33.9]], 1.0); w.tun.don_ = 0; w.mud.yol([[113.4, 32.6], [102, 33.1]], 1.05); w.mud.don_ = 0; w.f.isikVer(112.6, 34.0, 0.8, 2.2, 1.9); w.f.lambaS = null; },
        her(d, t, dt) { const w = d.v; kal(w.f, B[6] + t); dursun(d, -1.3, dt, 1); w.mud.adim(dt); w.tun.adim(dt, adimSes(d, 0.25)); const D = w.tun.dosya, q = yum(1.9, 2.8, t); D.position.x = 0.218 - 0.012 * q; D.position.y = 1.035 + 0.035 * q; D.rotation.x = 0.10 - 0.16 * q; if (t > S[6] - 2.0 && !w.son) { w.son = true; w.f.k.isik({ tepe: 0 }); w.f.isikVer(112.6, 34.0, 0.12, 2.2, 1.9); d.hik.ses1('hidrolik-dur', { g: 0.35 }); } } }
    ],
    her(d, t, dt) { d.v.f.adim(dt); },
    yazi: [...(gec ? [[2.2, 5.0, 'Yol açık artık! Yürüsün tramvay!', 'Cemal Usta'], [B[1] + 0.8, B[1] + 3.6, 'On bir yolcu, on dakika. Yazıldı.', 'Nermin']] : [[1.0, 3.4, 'Raydan çekil Acemi! Geliyor!', 'Cemal Usta'], [B[1] + 0.8, B[1] + 3.2, 'Geçti. …Ohh, geçti.', 'Cemal Usta']]),
      [B[2] + 3.3, B[2] + 6.0, 'İki hafta önce yazdım Müdürüm.', 'Acemi'], [B[3] + 3.3, B[3] + 6.4, 'Ben o ağaçları senden önce saydım.', 'Müdür'], [B[4] + 0.6, B[4] + 2.6, 'Bak, haritada da duruyor!', 'Acemi'], [B[4] + 3.6, B[4] + 7.2, 'Harita şimdilik kapanacak. Kanal yedi izinsizmiş.', 'Müdür'], [B[5] + 0.9, B[5] + 4.2, 'Yarın pazar yerinde iş var. Sana güveniyorum.', 'Müdür'], [B[6] + 2.8, B[6] + 5.6, 'İzinsizmiş… Kim dedi ona?']],
    iz: { perde: [[0, 0], [SON - 1.7, 0], [SON - 0.2, 1]], serit: [[0, 0], [1.2, 1], [SON, 1]], akis: [[0, 1], [SON, 1]], ses: [[0, 1], [T1, 0.8], [B[2], 0.4], [B[3], 0.22], [B[5], 0.2], [SON - 1, 0.12], [SON, 0]] }
  };
};
export default kapanis(false);
void RAY;
