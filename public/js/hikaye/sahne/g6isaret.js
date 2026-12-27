// 6. görevin içindeki küçük sahne, 31 saniye: dallar ayrılınca kabuğun üstünde tebeşir çıkar. Şimşek çakar, aynı kare iki hafta önceki kar gecesidir: ağaç ayakta, üçgen yeni çiziliyor (5. görev).
// Sonra yine yağmur. Acemi ilk kez sesini yükseltir; Müdür "gelmedi" derken tebeşir akıp gider. Kâğıdın nerede kaldığı söylenmez (tasarim/entrika.md, iz 'kagat').
import * as THREE from 'three'; import { sik } from '../yonetmen.js'; import { ISARETYER } from '../gorev/g6.js'; import { karedenBasla, kareyeBitir, sahneHazir, sahneBitti } from '../alet/kare.js'; import { firtina } from '../firtina.js'; import { IlkKar } from '../alet/ilk-kar.js'; import { ElTelsizi } from '../alet/dogus.js'; import { agacKoy } from './g6acilis.js';
const yum = (a, b, v) => { const t = sik((v - a) / (b - a)); return t * t * (3 - 2 * t); }, kar = (a, b, t) => a + (b - a) * t, V = new THREE.Vector3(), P = new THREE.Vector3(), W = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), YUK = new THREE.Vector3(0, 1, 0);
const S = [3.4, 5.6, 4.8, 6.2, 5.4, 5.8], B = S.map((_, i) => S.slice(0, i).reduce((a, b) => a + b, 0)), SON = S.reduce((a, b) => a + b, 0);
/** Tebeşirin kabuktaki açısı: üçgen gövdenin tepesinde değil, doğu omzundadır */
const ACI = 0.72, NX = Math.sin(ACI), NY = Math.cos(ACI), HX = 0.08, HU = -0.6, HY = 0.56;
/** Gövdenin o anki eksenleri: C üçgen, X enine, U uca doğru, N yukarı (yatıkken) */
const eksenler = f => { const q = f.gov.quaternion; return { C: new THREE.Vector3(...f.teb.yer).applyMatrix4(f.gov.matrixWorld), X: new THREE.Vector3(1, 0, 0).applyQuaternion(q), U: new THREE.Vector3(0, 0, -1).applyQuaternion(q), N: new THREE.Vector3(0, 1, 0).applyQuaternion(q), q: q.clone() }; };
const yerel = (e, x, u, n, o = new THREE.Vector3()) => o.copy(e.C).addScaledVector(e.X, x).addScaledVector(e.U, u).addScaledVector(e.N, n);
/** Gövdenin dışına (dis) ve yana (yan) göre: kabuğun üçgene dik yönü */
const disari = (e, dis, yan, u, o) => yerel(e, dis * NX + yan * NY, u, dis * NY - yan * NX, o);
/** Ağacı iki hafta öncesine kaldırır: dalları üstünde, ayakta */
function kaldir(d) { const f = d.v.f; for (const q of f.dallar) { q.hal = 'dur'; q.t = 0; } agacKoy(f, d, Math.PI / 2); }
function yatir(d) { const f = d.v.f; for (const q of f.dallar) { q.hal = 'yerde'; q.t = 9; } f.govdeYatir(); f.dalKoy(); f.tepeKoy(); }
const diz = (d, o, gecis) => { const b = d.v.f.B; if (gecis === 0) b.sil(); b.iste('diz', 1, o); if (gecis === 0) b.hemen(); };
/** Telsiz sol elde, ağzının önünde */
function telsizKoy(d) {
  const i = d.hik.isci, g = d.v.telsiz.grup, s = Math.sin(i.bas), c = -Math.cos(i.bas); i.grup.updateMatrixWorld?.(true); const b = i.kemik?.('bas'); if (b) b.getWorldPosition(V); else V.set(i.x, i.y + 1.0, i.z); V.x += s * 0.19 + c * 0.05; V.z += c * 0.19 - s * 0.05; V.y -= 0.03;
  P.set(-s, 0.25, -c).normalize(); W.copy(YUK).addScaledVector(P, -P.y).normalize(); g.position.copy(V); g.quaternion.setFromRotationMatrix(M.makeBasis(new THREE.Vector3().crossVectors(W, P), W, P)); g.updateMatrixWorld(true); const q = g.quaternion; i.elHedef('sol', V.set(-0.012, -0.03, -0.017).applyQuaternion(q).add(g.position).clone(), { avuc: new THREE.Vector3(0.25, 0.1, 0.96).applyQuaternion(q), boru: new THREE.Vector3(0.5, 0.85, 0).applyQuaternion(q), sik: 0.55, r: 0.02 });
}

export default {
  ad: 'g6isaret', muzik: false,
  async kur(d) {
    const h = d.hik, v = await sahneHazir(d, 6, ISARETYER, { kesik: [4, 0, 1, 2, 3], isaret: true, kal: 120 }), f = d.v.f = firtina(h, v), w = d.v; h.trafik.bos = [122, 34, 80 * 80]; w.kal = f.v.kal; f.canli?.gor?.(false); f.gos.saat(null); f.gos.gizle(); f.teb.ag.visible = true; f.teb.ag.material.opacity = 0.12; f.teb.ciz(0);
    // iki hafta öncesi: aynı gövde ayakta. Eksenleri bir kez alınır, ağaç yine yatırılır
    kaldir(d); w.eski = eksenler(f); yatir(d); const e = w.e = eksenler(f), g = w.eski; w.yer = [e.C.x + e.X.x * 0.66 - e.U.x * 0.16, e.C.z + e.X.z * 0.66 - e.U.z * 0.16]; w.bas = Math.atan2(-e.X.x, e.X.z); f.isikVer(e.C.x, e.C.z, 1.3, 1.6, 1.75);
    const kn = disari(g, 1, 0, 0).sub(g.C).setY(0).normalize(), yr = disari(g, 0.42, 0.29, 0), yn = new THREE.Vector3().subVectors(g.C, yr); w.cizer = { x: yr.x, z: yr.z, bas: Math.atan2(yn.x, -yn.z), n: kn };
    // kar gecesinin taneleri
    // (kamera aşağıdan bakar: yerdeki kar görünmez, taneler gökten iner)
    w.kar = new IlkKar(d, { n: 900, kutu: [5, 4, 5], boy: 0.012, dus: 0.75 }); w.kar.pay(0); w.kar.merkez.copy(g.C); w.tb = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0045, 0.05, 10), new THREE.MeshStandardMaterial({ color: '#e9e4d6', roughness: 0.95 })); w.tb.visible = false; w.tb.castShadow = true; d.isle?.(w.tb); d.ekle(w.tb); w.telsiz = new ElTelsizi(); w.telsiz.yaz(3, 1); w.telsiz.grup.visible = false; d.isle?.(w.telsiz.grup); d.ekle(w.telsiz.grup);
    // eşlenen kare: kamera gövdeye göre aynı yerdedir; ağaç ayakta olduğu için kare yan yatmış başlar, doğrulur
    const bak = (o, y) => Q.clone().setFromRotationMatrix(M.lookAt(o, y, YUK)), a0 = yerel(e, HX, HU, HY), a1 = yerel(g, HX, HU, HY), q = bak(a1, g.C).invert().multiply(g.q.clone().multiply(e.q.clone().invert()).multiply(bak(a0, e.C))), yat = 2 * Math.atan2(q.z, q.w), yt = Math.atan2(Math.sin(yat), Math.cos(yat));
    const c = d.simdi.cekim, k = (t, x, u, y, hx, hu, hy, m) => [t, e.C.x + e.X.x * x + e.U.x * u, e.C.y + y, e.C.z + e.X.z * x + e.U.z * u, e.C.x + e.X.x * hx + e.U.x * hu, e.C.y + hy, e.C.z + e.X.z * hx + e.U.z * hu, m, 0], n = (t, o, y, m, r = 0) => [t, o.x, o.y, o.z, y.x, y.y, y.z, m, r];
    c[0].kam = [[0, 0, 0, 0, 0, 0, 0, 40, 0], k(S[0], 1.25, -0.35, 0.62, 0, 0, 0, 42)]; karedenBasla(d); c[1].kam = [k(0, 0.3, -0.78, 0.72, 0.03, -0.02, 0, 40), k(S[1], HX, HU, HY, 0, 0, 0, 44)];
    c[2].kam = [n(0, a1, g.C, 44, yt), n(1.6, disari(g, 0.5, -0.33, -0.55), g.C, 43, yt * 0.35), n(3.2, disari(g, 0.55, -0.37, -0.46), disari(g, 0, 0, 0.02), 42, 0), n(S[2], disari(g, 0.6, -0.4, -0.4), disari(g, 0, 0, 0.03), 42, 0)];
    c[3].kam = [k(0, 1.5, -1.3, 0.92, 0.3, -0.05, 0.24, 36), k(S[3], 1.3, -1.12, 0.8, 0.22, 0, 0.18, 40)]; c[4].kam = [n(0, disari(e, 0.60, -0.10, 0.20), disari(e, 0, 0, 0), 44), n(S[4], disari(e, 0.52, -0.06, 0.12), disari(e, 0, 0.01, 0), 46)];
    c[5].kam = [k(0, 1.0, -1.22, 0.84, 0.04, 0, 0.04, 44), k(1.5, 1.75, -1.95, 1.5, 0.22, 0, 0.72, 36), k(3.0, 2.2, -2.75, 1.66, 0.5, 0.3, 0.84, 34), k(S[5], 0, 0, 0, 0, 0, 0, 40)]; kareyeBitir(d, ISARETYER);
  },
  topla(d) { const w = d.v, f = w.f; if (w.gecmis) this.gunumuz(d); w.kar?.boz(); w.telsiz?.boz(); for (const o of [w.tb]) if (o) { o.removeFromParent(); o.geometry.dispose(); o.material.dispose(); } w.kar = w.telsiz = w.tb = null; f.isikVer(null); f.teb.ag.material.opacity = 1; f.teb.ciz(1); f.B.sil(); f.canli?.gor?.(true); d.hik.isci.elHedef('sag', null).elHedef('sol', null); d.hik.isci.islak?.(0.9); sahneBitti(d); },
  /** İki hafta öncesine geçiş ve dönüş: yağmur durur, kamyonun ışığı söner, ağaç ayağa kalkar */
  gecmise(d) { const w = d.v, f = w.f, s = f.hava.simdi; w.gecmis = { yagis: s.yagis, ruzgar: s.ruzgar, h: { yagis: f.hava.hedef.yagis, ruzgar: f.hava.hedef.ruzgar } }; s.yagis = 0; s.ruzgar = 0.06; f.hava.ayar({ yagis: 0, ruzgar: 0.06 }); f.hava.kesme(); f.k.isik({}); kaldir(d); f.teb.ag.material.opacity = 1; f.teb.ciz(0); w.kar.pay(1); w.kar.adim(3); w.tb.visible = true; d.hik.isci.islak?.(0); f.isikVer(w.eski.C.x + w.cizer.n.x * 0.4, w.eski.C.z + w.cizer.n.z * 0.4, 1.0, 1.1, 2.7); f.lambaS = null; },
  gunumuz(d) { const w = d.v, f = w.f, s = f.hava.simdi, o = w.gecmis; if (!o) return; w.gecmis = null; s.yagis = o.yagis; s.ruzgar = o.ruzgar; f.hava.ayar(o.h); f.hava.kesme(); f.k.isik({ far: 1, park: 1, tepe: 1, calisma: 1 }); yatir(d); w.tb.visible = false; w.kar.pay(0); d.hik.isci.islak?.(0.9); f.isikVer(w.e.C.x, w.e.C.z, 1.3, 1.6, 1.75); f.lambaS = null; },
  cekim: [
    // 1: oyunun karesinden kabuğa
    { sure: S[0], uc: 'dur', bag: true, yakin: 0.05, kam: [[0, 0, 0, 0, 1, 0, 0], [S[0], 0, 0, 0, 1, 0, 0]], her(d, t, dt) { const i = d.hik.isci; i.adim(dt); d.isciGor(i); } },
    // 2: el yaprağı ve çamuru siler
    { sure: S[1], yakin: 0.03, el: 0.12, uc: 'dur', kam: [[0, 0, 0, 0, 1, 0, 0], [S[1], 0, 0, 0, 1, 0, 0]],
      gir(d) { const i = d.hik.isci, [x, z] = d.v.yer; i.durus('dur', { gecis: 0 }); i.git(x, d.zemin(x, z), z, d.v.bas); diz(d, { a: 0.62, bak: 0.5, don: 0 }, 0); },
      her(d, t, dt) { const i = d.hik.isci, e = d.v.e, f = d.v.f, w = yum(0.8, 2.3, t), geri = yum(2.7, 3.8, t); f.teb.ag.material.opacity = kar(0.12, 1, yum(1.15, 2.15, t)); yerel(e, 0.05 + geri * 0.2, kar(-0.2, 0.17, w) - geri * 0.42, 0.055 - 0.05 * Math.sin(w * Math.PI) - geri * 0.02, V); i.elHedef('sag', V, { avuc: P.set(-e.X.x, -0.75, -e.X.z).normalize(), sik: 0.12 }); f.teb.ciz(yum(3.0, 9, t) * 0.12); if (t > S[1] - 0.22 && !d.v.cak) { d.v.cak = 1; f.hava.cak(1, 1.4); } i.adim(dt); d.isciGor(i); } },
    // 3: kar gecesi. Üçgenin son kenarı çiziliyor, sonra ortasına nokta
    { sure: S[2], yakin: 0.03, el: 0.08, kam: [[0, 0, 0, 0, 1, 0, 0], [S[2], 0, 0, 0, 1, 0, 0]],
      gir(d) { const i = d.hik.isci, c = d.v.cizer; d.simdi.gecmise(d); d.v.f.B.sil(); i.durus('dur', { gecis: 0 }); i.git(c.x, d.zemin(c.x, c.z), c.z, c.bas); d.v.f.B.iste('uzan', 1, { a: 0.1, m: 0.01 }).hemen(); i.adim(1); },
      her(d, t, dt) {
        const i = d.hik.isci, w = d.v, f = w.f, g = w.eski, T = f.teb, u = yum(0.3, 2.5, t), nk = yum(2.9, 3.7, t); if (T.uc) { const no = t < 2.7 ? 2 : 3, q = no === 2 ? u : nk; T.ciz(0, t < 2.7 ? 2 + 0.98 * u : 3 + nk); W.set(...T.uc(no, q, 0.004)).applyMatrix4(f.gov.matrixWorld); } else disari(g, 0.004, kar(-0.1, 0.1, u), kar(0.1, -0.06, u), W);
        const uz = yum(3.9, 4.6, t) * 0.12; W.addScaledVector(w.cizer.n, uz); i.elHedef('sag', P.copy(W).addScaledVector(w.cizer.n, 0.05).add(V.set(0, -0.035, 0)), { avuc: new THREE.Vector3(-w.cizer.n.x, -0.35, -w.cizer.n.z).normalize(), sik: 0.75, r: 0.008 }); if (i.hedef) i.hedef[1].w = 1; if (t > 0.3 && !w.cizgi) { w.cizgi = 1; d.hik.ses1('kalem-cizgi', { g: 0.9, hiz: 0.55 }); } if (t > 2.9 && w.cizgi < 2) { w.cizgi = 2; d.hik.ses1('kalem-nokta', { g: 0.9, hiz: 0.6 }); } if (t > S[2] - 0.12 && w.cak < 2) { w.cak = 2; f.hava.cak(1, 0.5); } w.kar.adim(dt); i.adim(dt); d.isciGor(i); i.grup.updateMatrixWorld(true); const el = i.kemik('avuc-sag').getWorldPosition(V).sub(W).normalize(); w.tb.position.copy(W).addScaledVector(el, 0.025); w.tb.quaternion.setFromUnitVectors(YUK, el);
      }, cik(d) { d.simdi.gunumuz(d); d.v.f.B.sil(); } },
    // 4: yine yağmur, dizinin üstünde. Telsizi kaldırır, bağırır
    { sure: S[3], yakin: 0.05, el: 0.35, kam: [[0, 0, 0, 0, 1, 0, 0], [S[3], 0, 0, 0, 1, 0, 0]],
      gir(d) { const i = d.hik.isci, [x, z] = d.v.yer; i.durus('dur', { gecis: 0 }); i.git(x, d.zemin(x, z), z, d.v.bas); diz(d, { a: 0.4, bak: 0.2, don: 0 }, 0); i.elHedef('sag', null); i.adim(1); telsizKoy(d); if (i.hedef) i.hedef[0].w = 1; d.v.telsiz.grup.visible = true; d.hik.ses1('telsiz-ac', { g: 0.6 }); },
      her(d, t, dt) { const i = d.hik.isci, e = d.v.e, f = d.v.f; f.teb.ciz(0.12 + 0.2 * yum(0, S[3], t)); f.B.iste('diz', 1, { a: kar(0.4, 0.5, yum(4.4, 5.6, t)), bak: kar(0.2, 0.6, yum(4.2, 5.4, t)) }); i.elHedef('sag', yerel(e, 0.24, -0.26, -0.03, V)); telsizKoy(d); if (t > 4.3 && !d.v.kapa) { d.v.kapa = 1; d.hik.ses1('telsiz-kapa', { g: 0.6 }); } i.adim(dt); d.isciGor(i); } },
    // 5: tebeşir akarken Müdür'ün sesi. El üstüne siper olur, su yine yolunu bulur
    { sure: S[4], yakin: 0.02, kam: [[0, 0, 0, 0, 1, 0, 0], [S[4], 0, 0, 0, 1, 0, 0]],
      her(d, t, dt) { const i = d.hik.isci, e = d.v.e, f = d.v.f, w = yum(3.0, 4.3, t); f.teb.ciz(0.32 + 0.5 * yum(0, S[4], t)); if (d.v.kapa < 2) { d.v.kapa = 2; d.hik.ses1('telsiz-ac', { g: 0.45 }); } if (t > 3.7 && d.v.kapa < 3) { d.v.kapa = 3; d.hik.ses1('telsiz-kapa', { g: 0.45 }); } f.B.iste('diz', 1, { a: 0.6, bak: 0.6 }); disari(e, kar(0.02, 0.085, w), kar(0.26, -0.03, w), kar(-0.26, -0.05, w), V); i.elHedef('sag', V, { avuc: disari(e, -1, 0.15, 0, P).sub(e.C).normalize(), sik: 0.1 }); telsizKoy(d); d.v.telsiz.grup.visible = t < 0.1; i.adim(dt); d.isciGor(i); }, cik(d) { d.v.telsiz.grup.visible = false; d.hik.isci.elHedef('sol', null); } },
    // 6: doğrulur; kamera oyunun karesine döner
    { sure: S[5], uc: 'dur', bag: true, yakin: 0.05, kam: [[0, 0, 0, 0, 1, 0, 0], [1.5, 0, 0, 0, 1, 0, 0], [3.0, 0, 0, 0, 1, 0, 0], [S[5], 0, 0, 0, 1, 0, 0]],
      her(d, t, dt) { const i = d.hik.isci, f = d.v.f, w = yum(0.9, 3.4, t), [x, z] = d.v.yer, X = kar(x, ISARETYER.x, w), Z = kar(z, ISARETYER.z, w); if (t > 0.5) { f.B.birak(1.1); i.elHedef('sag', null); } f.teb.ciz(0.82 + 0.18 * yum(0, 4, t)); i.git(X, d.zemin(X, Z), Z, kar(d.v.bas, ISARETYER.bas, w)); i.adim(dt); d.isciGor(i); } }
  ],
  her(d, t, dt) { const f = d.v.f; f.adim(dt); if (d.v.kal != null) { f.v.kal = d.v.kal; if (f.tram) f.tram.kal = d.v.kal; } /* sahne oyuncunun süresinden yemez */ },
  yazi: [[B[1] + 3.2, B[1] + 5.0, 'Bu benim üçgenim.'], [B[2] + 1.0, B[2] + 4.2, 'İki hafta önce çizdim. Kar yağıyordu.'], [B[3] + 0.8, B[3] + 3.9, 'Yazdım ben bunu! Kâğıdı verdim!', 'Acemi'], [B[4] + 0.7, B[4] + 3.4, 'Bana öyle bir kâğıt gelmedi.', 'Müdür'], [B[5] + 0.9, B[5] + 2.7, '…Gelmedi mi?', 'Acemi']],
  iz: { perde: [[0, 0], [SON, 0]], serit: [[0, 0], [1, 1], [SON - 1.6, 1], [SON, 0]], akis: [[0, 1], [SON, 1]], ses: [[0, 1], [3, 0.35], [B[2] - 0.05, 0.3], [B[2], 0], [B[3] - 0.05, 0], [B[3], 0.35], [B[5], 0.25], [SON, 1]], poz: [[0, 1], [B[2] - 0.01, 1], [B[2], 0.86], [B[3] - 0.01, 0.86], [B[3], 1], [SON, 1]] }
};
