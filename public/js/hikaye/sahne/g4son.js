// 4. görevin kapanışı, 52 saniye: tamir edilen bankta oturulur, telefonda yedi ışık birlikte nefes alır. Ekran büyür, aynı kare şehrin kendisi olur. Rampadaki sekizinciye ilk kar tanesi düşer.
// Son kare karşıda duran çöp kamyonunun karanlık kabinidir: termos, buhar, yedinci kanala ayarlı bir telsiz. Kim olduğu söylenmez (tasarim/hikaye-bag.md, Merak).
import * as THREE from 'three'; import { sik } from '../yonetmen.js'; import { gece, BANK, KON } from '../gece-tamiri.js'; import { olcerDirek, DIREK } from '../alet/olcer-direk.js'; import { karedenBasla, sahneHazir, sahneBitti } from '../alet/kare.js'; import { carsi, KIPIR, KIPIR_DOLU, BUZ } from '../alet/canli.js'; import { CanliEkran, EN } from '../alet/canli-ekran.js'; import { EldeTelefon, EKRAN } from '../alet/elde-telefon.js'; import { IsikNokta } from '../alet/isik-nokta.js'; import { IlkKar } from '../alet/ilk-kar.js'; import { ElTelsizi } from '../alet/dogus.js'; import { Buhar } from '../buhar.js';
const yum = (a, b, v) => { const t = sik((v - a) / (b - a)); return t * t * (3 - 2 * t); }, kar = (a, b, t) => a + (b - a) * t, V = new THREE.Vector3(), W = new THREE.Vector3(), X = Math.sin(BANK.bas), Z = -Math.cos(BANK.bas), RX = Math.cos(BANK.bas), RZ = Math.sin(BANK.bas);
/** Yedisi birden: dört saniyede bir nefes */
export const nefes = t => 0.12 + 0.88 * Math.pow(0.5 - 0.5 * Math.cos(t * Math.PI / 2), 1.6);
const goz = (on, sag, y) => [BANK.x + X * on + RX * sag, y, BANK.z + Z * on + RZ * sag];
// çekimlerin başları
const S = [8.5, 7, 7.5, 7, 6.5, 5.5, 10], B = S.map((_, i) => S.slice(0, i).reduce((a, b) => a + b, 0)), SON = S.reduce((a, b) => a + b, 0), OT = 0.465;
/** Eşlenen kare: telefonda bu yer ortadadır, şehirde de. FW: telefonun görünen eni (m), F: mercek */
const ORTA = { x: 136, z: 181 }, OL = 1.55, FW = 0.052, F = 44, Q0 = FW * F / 36, H0 = FW / (EKRAN.en / EN * OL) * F / 36;
/** Dirsekler dizde, öne eğik oturur: telefon dizlerinin arasında, ekranı eğik yüzüne dönüktür. Normal ve üst */
const TN = new THREE.Vector3(-X * 0.58, 0.81, -Z * 0.58), TU = new THREE.Vector3(X * 0.81, 0.58, Z * 0.81);
function telKoy(d, w) { const v = d.v, a = goz(0.22, 0.2, v.ys + 0.62), b = goz(0.56, 0.02, v.ys + 0.8); v.tel.grup.visible = w > 0.03; v.tel.koy(kar(a[0], b[0], w), kar(a[1], b[1], w), kar(a[2], b[2], w), V.set(kar(X, TN.x, w), kar(0.3, TN.y, w), kar(Z, TN.z, w)).normalize().clone(), TU); if (w > 0.6) v.tel.elde(d.hik.isci, 'sol', -0.09); if (w > 0.03) v.tel.elde(d.hik.isci, 'sag', -0.072); else d.hik.isci.elHedef('sag', null); }
/** Oturan kişi */
const otur = (d, dt) => { const i = d.hik.isci; i.git(BANK.x + X * 0.1, d.zemin(BANK.x + X * 0.1, BANK.z + Z * 0.1), BANK.z + Z * 0.1, BANK.bas); i.adim(dt); d.isciGor(i); };
/** Kabinin içi: çöp kamyonunun kendi ekseninden dünyaya */
const kabin = (d, x, y, z, o = new THREE.Vector3()) => o.set(x, y, z).applyMatrix4(d.v.f.cop.grup.matrixWorld);
/** Rampadaki direk ve sekizinci ölçer: 5. görevin karlı gecesinde de aynısı durur (alet/olcer-direk.js) */
const RN = DIREK.yon; function rampaKur(d) { const D = d.v.rampa = olcerDirek(d.v.f.E, d.zemin(DIREK.x, DIREK.z)); d.ekle(D.grup); d.isle?.(D.grup); }

export default {
  ad: 'g4son', muzik: false, an: { kondu: B[3] + 4, kapandi: B[6] + 7.4 },
  async kur(d) {
    const h = d.hik, v = await sahneHazir(d, 4, { x: BANK.x + X * 1.7 + RX * 0.5, z: BANK.z + Z * 1.7 + RZ * 0.5, bas: BANK.bas + Math.PI }, { l: { 1: { h: 'yeni', s: [-1, 1] }, 3: { h: 'yeni', s: [-1, 1] } }, takili: KON.map(k => k.no), tas: 4, uyan: KON.map(k => k.no), kipir: true, adi: true, kanal: true, sekiz: 'verildi' }), f = d.v.f = (h.trafik.bos = [170, 200, 70 * 70], gece)(h, v); if (d.v.tek) d.saatAk(23, 'acik'); f.copPark?.(); f.harita.goster(false); f.canli?.gor?.(false); f.gos.gizle(); f.gos.saat(null); if (f.tuz) f.tuz.k.grup.visible = false; const i = h.isci, w = d.v; w.x0 = i.x; w.z0 = i.z; w.b0 = i.bas; w.ys = d.zemin(BANK.x, BANK.z); const Y = w.ys, c = d.simdi.cekim, k = (t, a, b, m) => [t, a[0], a[1] + Y, a[2], b[0], b[1] + Y, b[2], m, 0], dolu = no => no === KIPIR ? KIPIR_DOLU : KON[no].dolu, N = carsi(dolu);
    // telefon: yakın harita (yedisi) ve geniş harita (sekizi birden)
    w.yakin = new CanliEkran(h, { nokta: N, mer: [142, 181], ol: OL }); w.genis = new CanliEkran(h, { nokta: N, mer: [470, 1480], ol: 0.13 }); await Promise.all([w.yakin.soz, w.genis.soz]); for (let n = 0; n < 7; n++) { w.yakin.yak(n, -9); w.genis.yak(n, -9); } w.yakin.ciz(0, 0.5); w.genis.ciz(0, 0.5); w.tel = new EldeTelefon(d, w.yakin.tuval, { parla: 1.15 }); w.tel.grup.visible = false; i.elHedef('sag', null).elHedef('sol', null);
    w.isik = new IsikNokta(d, KON.map(q => ({ x: q.x + q.ox * 0.4, y: d.zemin(q.x, q.z) + 1.55, z: q.z + q.oz * 0.4, renk: N[q.no][4], guc: 0 })), { olcek: 9000, enAz: 40, enCok: 90 }); w.kar = new IlkKar(d, { n: 520 }); w.kar.pay(0); rampaKur(d); w.buz = new IsikNokta(d, [{ x: w.rampa.goz.x, y: w.rampa.goz.y, z: w.rampa.goz.z, renk: BUZ, guc: 0 }], { olcek: 34, enAz: 26, enCok: 260, cekirdek: 70 });
    // kabin: telsiz, termos, kapağına konmuş çay
    w.telsiz = new ElTelsizi(); w.telsiz.yaz(7, 0); d.isle?.(w.telsiz.grup); d.ekle(w.telsiz.grup); const cg = f.cop.grup, T = new THREE.Matrix4(); cg.updateMatrixWorld(true); w.telsiz.grup.matrixAutoUpdate = false; w.telsiz.grup.matrix.copy(T.multiplyMatrices(cg.matrixWorld, new THREE.Matrix4().compose(new THREE.Vector3(0.155, 1.9, -3.14), new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.3, -0.16, 0.03)), new THREE.Vector3(1, 1, 1)))); w.telsiz.grup.visible = false;
    w.esya = [['termos', -0.262, 1.842, -3.16, 0], ['termosKapak', -0.15, 1.916, -3.1, Math.PI]].map(([ad, x, y, z, a]) => { const e = f.E.ekle(ad); e.koy(T.multiplyMatrices(cg.matrixWorld, new THREE.Matrix4().makeRotationX(a).setPosition(x, y, z))); return e; }); w.buhar = new Buhar({ en: 0.12, boy: 0.34, guc: 1.5 }); d.isle?.(w.buhar.ag); d.ekle(w.buhar.ag); w.buhar.ag.visible = false;
    // kameralar
    c[0].kam = [[0, 0, 0, 0, 1, 0, 0, 40, 0], k(4.4, goz(-2.3, -1.6, 1.42), goz(4, 0.85, 1.22), 36), k(S[0], goz(-1.35, -0.95, 1.5), goz(2.4, 0.6, 1.0), 38)]; karedenBasla(d); telKoy(d, 1); const P = w.tel.ekranda(...w.yakin.px(ORTA.x, ORTA.z).map(q => q * w.yakin.tuval.width / EN)), n = q => [P.x + TN.x * q, P.y + TN.y * q - Y, P.z + TN.z * q], p = [P.x, P.y - Y, P.z]; telKoy(d, 0);
    c[1].kam = [k(0, goz(-0.12, -0.56, 1.5), goz(0.52, 0.0, 0.8), 34), k(2.6, goz(0.2, -0.38, 1.3), p, 40), k(5.6, n(Q0 * 1.22), p, F), k(S[1], n(Q0), p, F)];
    const y0 = d.zemin(ORTA.x, ORTA.z) + 1.5; c[2].kam = [[0, ORTA.x, y0 + H0, ORTA.z, ORTA.x, y0, ORTA.z, F, 0], [S[2], ORTA.x, y0 + H0 * 0.8, ORTA.z, ORTA.x, y0, ORTA.z, F, 0]];
    const r = w.rampa, ra = (t, uz, ya, yu, hy, yan, m) => [t, r.goz.x + RN.x * uz + RN.z * ya, r.goz.y + yu, r.goz.z + RN.z * uz - RN.x * ya, r.goz.x + RN.z * yan, r.goz.y + hy, r.goz.z - RN.x * yan, m, 0]; c[3].kam = [ra(0, 0.74, 0.04, -0.03, 0.045, -0.17, 40), ra(S[3], 0.5, 0.02, -0.02, 0.03, -0.115, 46)];
    c[4].kam = [k(0, goz(0.17, -0.42, 1.33), goz(0.56, 0.0, 0.8), 54), k(S[4], goz(0.23, -0.36, 1.25), goz(0.555, 0.005, 0.8), 60)];
    const kb = (t, a, b, m) => { const p = kabin(d, ...a), q = kabin(d, ...b); return [t, p.x, p.y, p.z, q.x, q.y, q.z, m, 0]; }; c[5].kam = [kb(0, [-2.25, 0.85, 7.6], [-0.9, 1.75, -9], 34), kb(S[5], [-2.05, 0.95, 6.7], [-0.9, 1.7, -9], 36)]; c[6].kam = [kb(0, [0.03, 2.03, -2.18], [-0.05, 1.93, -3.2], 34), kb(S[6], [0.0, 2.0, -2.42], [-0.02, 1.93, -3.2], 38)];
  },
  topla(d) { const v = d.v, f = v.f; for (const a of ['isik', 'buz', 'kar', 'tel', 'telsiz', 'buhar']) { v[a]?.boz(); v[a] = null; } for (const e of v.esya || []) e.sil(); v.esya = null; v.rampa?.boz(); v.rampa = null; if (f) { f.nefes = null; f.isikYeri = null; f.hava.ses.suren('cizirti').guc(0); } d.hik.isci.grup.visible = true; d.hik.isci.elHedef('sag', null).elHedef('sol', null); sahneBitti(d); },
  cekim: [
    // 1: oturur, telefonu çıkarır
    { sure: S[0], bag: true, yakin: 0.05, kam: [[0, 0, 0, 0, 1, 0, 0], [S[0], 0, 0, 0, 1, 0, 0]],
      her(d, t, dt) {
        const i = d.hik.isci, v = d.v, w = yum(0.1, 1.5, t), on = [BANK.x + X * 0.52, BANK.z + Z * 0.52]; if (t < 1.6) { i.durus(t < 1.2 && Math.hypot(on[0] - v.x0, on[1] - v.z0) > 0.2 ? 'yuru' : 'dur', { gecis: 0.3, hiz: 0.9 }); const x = kar(v.x0, on[0], w), z = kar(v.z0, on[1], w); i.git(x, d.zemin(x, z), z, v.b0 + Math.atan2(Math.sin(BANK.bas - v.b0), Math.cos(BANK.bas - v.b0)) * yum(0.5, 1.6, t)); i.adim(dt); d.isciGor(i); }
        else { const s = yum(1.6, 2.7, t); if (!v.otur) { v.otur = true; i.durus('otur', { gecis: 1.0, yukseklik: OT }); } telKoy(d, yum(4.6, 6.0, t)); if (s < 1) { const x = kar(on[0], BANK.x + X * 0.1, s), z = kar(on[1], BANK.z + Z * 0.1, s); i.git(x, d.zemin(x, z), z, BANK.bas); i.adim(dt); d.isciGor(i); } else otur(d, dt); }
      } },
    // 2: omzunun üstünden ekrana; kare yalnız haritaya kalana dek yaklaşır
    { sure: S[1], yakin: 0.012, uc: 'dur', kam: [[0, 0, 0, 0, 1, 0, 0], [S[1], 0, 0, 0, 1, 0, 0]], gir(d) { d.hik.isci.durus('otur', { gecis: 0, yukseklik: OT }); telKoy(d, 1); }, her(d, t, dt) { telKoy(d, 1); otur(d, dt); } },
    // 3: aynı kare, şehrin kendisi. Yedi ışık telefondaki yerlerindedir
    { sure: S[2], kam: [[0, 0, 0, 0, 1, 0, 0], [S[2], 0, 0, 0, 1, 0, 0]], her(d) { for (let n = 0; n < 7; n++) d.v.isik.guc(n, d.v.n); d.v.isik.adim(); }, cik(d) { for (let n = 0; n < 7; n++) d.v.isik.guc(n, 0); } },
    // 4: rampadaki sekizinci. İlk kar tanesi üstüne konar, ölçer eksiyi yazar
    { sure: S[3], yakin: 0.03, el: 0.05, kam: [[0, 0, 0, 0, 1, 0, 0], [S[3], 0, 0, 0, 1, 0, 0]],
      her(d, t, dt) { const v = d.v, r = v.rampa, u = sik((t - 0.7) / 3.3), q = 1 - u, a = r.uc; v.kar.tek(a.x + Math.sin(t * 2.1) * 0.05 * q + 0.10 * q * RN.z, a.y + 0.36 * q ** 1.25, a.z + Math.cos(t * 1.7) * 0.03 * q - 0.10 * q * RN.x, 0.0052, sik((t - 0.6) * 3)); v.kar.merkez.set(r.goz.x - RN.x * 1.2, r.goz.y + 0.3, r.goz.z - RN.z * 1.2); v.kar.u.kutu.value.set(3.2, 2.4, 3.2); v.kar.u.boy.value = 0.0075; v.kar.u.dus.value = 0.4; v.kar.pay(0.22 * yum(4.2, 6.6, t)); v.kar.adim(dt); const g = t < 4.35 ? 0.1 + 0.06 * Math.sin(t * 2) : 0.35 + 0.65 * Math.exp(-(t - 4.35) * 1.1); v.buz.guc(0, g); v.buz.adim(); r.isik(0.25 * g); if (t > 4.35 && !v.oto) { v.oto = true; v.f.hava.ses.cal('olcer-bip', { g: 0.5, hiz: 0.82 }); d.hik.muzik?.vurgu?.('nokta'); } } },
    // 5: telefonda sekizi birden. Aynı tane camın üstüne düşer, erir
    { sure: S[4], yakin: 0.03, el: 0.1, kam: [[0, 0, 0, 0, 1, 0, 0], [S[4], 0, 0, 0, 1, 0, 0]],
      gir(d) { const v = d.v; v.tel.t.image = v.genis.tuval; v.tel.ciz(); v.oto = false; }, her(d, t, dt) { const v = d.v, e = v.genis; telKoy(d, 1); if (t > 0.6 && !v.oto) { v.oto = true; e.yak(7, d.sin.t); v.f.hava.ses.cal('olcer-bip', { g: 0.3, hiz: 0.82 }); } e.yazi = t > 0.6 ? { m: 'Karaman Caddesi, −1°', renk: BUZ, y: 426, a: sik((t - 0.6) * 5), yildiz: yum(1.8, 2.6, t) } : null; const c = v.tel.ekranda(1010, 1240, W), q = 1 - sik((t - 2.0) / 1.9); v.kar.tek(c.x + 0.04 * q * Math.sin(t * 2.4) + TN.x * 0.001, c.y + 0.16 * q ** 1.2 + 0.001, c.z + 0.03 * q, 0.0046, sik((t - 2) * 4) * (1 - yum(4.4, 5.8, t))); v.kar.merkez.set(...goz(0.9, 0, v.ys + 1.2)); v.kar.u.kutu.value.set(4, 3, 4); v.kar.u.boy.value = 0.009; v.kar.pay(0.35 * yum(3.6, 6, t)); v.kar.adim(dt); otur(d, dt); } },
    // 6: karşı kaldırım. Önde duran bir çöp kamyonu, uzakta lambanın altında bank
    { sure: S[5], el: 0.12, yakin: 0.05, kam: [[0, 0, 0, 0, 1, 0, 0], [S[5], 0, 0, 0, 1, 0, 0]], gir(d) { const v = d.v; v.kar.u.tekG.value = 0; v.kar.u.kutu.value.set(16, 7, 16); v.kar.u.boy.value = 0.022; v.kar.u.parlak.value = 2.4; const p = kabin(d, -1, 2.4, -1); v.kar.merkez.copy(p); v.kar.pay(0.8); }, her(d, t, dt) { telKoy(d, 1); otur(d, dt); d.v.kar.adim(dt); } },
    // 7: kabinin içi. Dinleyen görünmez; çayı sıcaktır
    { sure: S[6], yakin: 0.03, el: 0.05, kam: [[0, 0, 0, 0, 1, 0, 0], [S[6], 0, 0, 0, 1, 0, 0]], gir(d) { const v = d.v; v.telsiz.grup.visible = v.buhar.ag.visible = true; v.oto = 0; const p = kabin(d, -1, 2.2, -14); v.kar.merkez.copy(p); v.kar.u.parlak.value = 2; v.f.hava.ses.suren('cizirti').guc(0.3); },
      her(d, t, dt) {
        const v = d.v, s = v.f.hava.ses, son = t > 7.4; telKoy(d, 1); otur(d, dt); v.kar.adim(dt); v.buhar.koy(kabin(d, -0.15, 1.92, -3.1, V), dt); v.buhar.mal.uniforms.guc.value = 1.5; const n = nefes(d.sin.t - B[1]); v.telsiz.yaz(7, son ? 0 : n > 0.86 ? 0.8 : 0.2); v.telsiz.ekran.material.color.setScalar(son ? 0.015 : 1);
        for (const [k, a] of [[1, 1.3], [2, 2.0], [3, 4.9]]) if (v.oto < k && t > a) { v.oto = k; s.cal('cay-kasigi', { g: 0.9 }); } if (son && v.oto < 9) { v.oto = 9; s.suren('cizirti').guc(0); d.hik.ses1('telsiz-kapa'); }
      } }
  ],
  her(d, t, dt) {
    const v = d.v, f = v.f, n = v.n = t < B[1] ? 0.6 : nefes(t - B[1]), k = Math.floor((t - B[1]) / 2); if (t >= B[1] && t < B[5] && k !== v.nota) { v.nota = k; d.hik.muzik?.vurgu?.('nokta'); } f.nefes = t < B[1] ? null : n; const e = t >= B[4] ? v.genis : v.yakin; if (t < B[2] || t >= B[4] && t < B[5]) { const a = Math.floor(t * 20); if (a !== v.kare) { v.kare = a; e.ciz(t, n); v.tel.ciz(); } }
    // ışığın kaynağı: telefonun ekranı, rampada sokak lambası, kabinde telsizin göstergesi
    f.isikYeri = null; f.adim(dt); if (t >= B[6]) { const p = kabin(d, 0.05, 2.02, -2.98, V); d.lambaKoy(p.x, p.y, p.z, t - B[6] > 7.4 ? 0.02 : 0.075); } else if (t >= B[4] && t < B[5]) d.lambaKoy(...goz(0.1, -0.5, v.ys + 1.75), 0.16); else if (t >= B[3] && t < B[4]) d.lambaKoy(v.rampa.goz.x + RN.x * 0.5 - RN.z * 0.5, v.rampa.goz.y + 0.85, v.rampa.goz.z + RN.z * 0.5 + RN.x * 0.5, 0.3); else if (t >= B[1] && t < B[2]) d.lambaKoy(...goz(0.12, -0.6, v.ys + 1.7), 0.16);
  },
  yazi: [[2.8, 4.6, 'Sağlam olmuş.'], [9.6, 12.0, 'Şehir uyuyor. Bunlar uyumuyor.'], [16.6, 18.8, 'Masamda yedi ışık var Acemi.', 'Nermin'], [19.8, 21.2, 'Bende de.', 'Acemi'], [31.2, 33.2, 'Sekizinci. Eksi bir.'], [34.2, 35.8, '…Kar geliyor.']],
  iz: { perde: [[0, 0], [SON - 1.4, 0], [SON, 1]], serit: [[0, 0], [1.4, 1], [SON, 1]], akis: [[0, 1], [SON, 1]], ses: [[0, 1], [B[1], 0.6], [B[1] + 2, 0.12], [B[3], 0.15], [B[5], 0.4], [B[6], 0.4], [B[6] + 0.3, 0.05], [SON, 0.05]], poz: [[0, 1], [4, 1.25], [B[2] - 0.01, 1.25], [B[2], 1.5], [B[3] - 0.01, 1.5], [B[3], 1.2], [B[5], 1.3], [B[6] - 0.01, 1.3], [B[6], 1.45], [SON, 1.45]] }
};
