// 5. görevin kapanışı, 35 saniye: ağacın dibinde yazılan dilekçe, dalına sürünerek geçen ilk tramvay, büronun kutusu. Kâğıdı alan bir eldir; kimin olduğu görünmez, kamera bir an fazla durur.
import * as THREE from 'three'; import { agacDunya, DIP, BASLA, AGAC } from '../agac-dunya.js'; import { sahneHazir, sahneBitti } from '../alet/kare.js'; import { Dilekce, dilekceHazir } from '../alet/dilekce.js'; import { DilekKutusu } from '../alet/dilek-kutusu.js'; import { ikinci } from '../alet/usta.js';
const sik = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), yum = (a, b, v) => { const t = sik((v - a) / (b - a)); return t * t * (3 - 2 * t); }, V = new THREE.Vector3(), P = new THREE.Vector3(), B = new THREE.Vector3();
/** Oturduğu yer: kürenmiş karın kenarı, ağacın karşısı */
const OTUR = { x: DIP.x + 2.55, z: DIP.z + 1.15 }, YON = Math.atan2(DIP.x - OTUR.x, -(DIP.z - OTUR.z)) + 0.12, S = Math.sin(YON), C = Math.cos(YON), goz = (on, sag) => [OTUR.x + S * on + C * sag, OTUR.z - C * on + S * sag], yone = (o, sag, u, on) => o.set(C * sag + S * on, u, S * sag - C * on).normalize();
/** Kâğıdı tuttuğu yer: gözünün önünde, ağaçtaki üçgenin altında (sağ, yukarı, ileri) */
const KAGIT = [-0.2, 1.16, 0.5];
export default {
  ad: 'kar-agac', muzik: false, an: { dustu: 22.06, isik: 28.1, al: 31.1 },
  async kur(d) {
    const h = d.hik; await sahneHazir(d, 5, { ...BASLA, ky: BASLA.bas }, { s: 0 }); await dilekceHazir(); if (d.v.tek) h.arac('kar'); const v = d.v, A = v.A = agacDunya(h); d.hava = 'bulutlu'; d.saatAk(4.95, 'bulutlu'); h.trafik.bos = [AGAC.x, AGAC.z, 90 * 90]; A.bitir().ciz(4); A.aracKoy(A.as); A.kurekSapla(...goz(1.6, -1.5)); A.kar.kar(1, { yagis: 0.18 }); v.D = new Dilekce(h.kayit?.k?.ad || ''); h.isci.grup.visible = true; v.yy = A.ayak(OTUR.x, OTUR.z);
    v.tram = A.tram; v.K = new DilekKutusu(d, [DIP.x, d.zemin(DIP.x, DIP.z) + 46, DIP.z + 40]); v.el = ikinci(h, 'buro'); v.el.geriYansit?.(0); v.el.grup.visible = false;
    const c = d.simdi.cekim, y0 = v.yy, k = (t, on, sag, u, h1, h2, hu, m) => { const a = goz(on, sag), b = goz(h1, h2); return [t, a[0], y0 + u, a[1], b[0], y0 + hu, b[1], m, 0]; }, T = A.uc(3, 0, 0, new THREE.Vector3()); A.far = 0.45;
    // önden: sırtını kamyonun farına vermiş, dizinde defter. Kamera kalemin ucundan geri çekilir
    c[0].kam = [k(0, 0.7, -0.6, 0.86, 0.3, 0.03, 0.69, 50), k(5.5, 1.12, -0.74, 0.92, 0.05, 0.26, 0.8, 33)];
    // omzunun üstünden: elinde kâğıt, kâğıdın üstünde üçgen; hemen arkasında aynı üçgen ağaçta
    c[1].kam = [k(0, -0.1, -0.37, 1.13, 0.6, -0.19, 1.14, 42), k(5.3, -0.04, -0.35, 1.17, 0.7, -0.18, 1.2, 43)];
    const y = (x, z) => d.zemin(x, z), g = (t, x, z, u, hx, hy, hz, m) => [t, x, y(x, z) + u, z, hx, hy, hz, m, 0], ty = y(DIP.x, DIP.z);
    // tebeşirin yanı başından raylara: tramvayın ışığı üçgenin üstünden geçer
    c[2].kam = [g(0, T.x + 1.25, T.z + 1.35, 1.35, T.x - 0.62, ty + 1.86, T.z - 2.5, 32), g(8.6, T.x + 1.08, T.z + 1.55, 1.36, T.x - 0.5, ty + 2.2, T.z - 2.5, 30)];
    c[3].kam = v.K.kamera(); h.muzik?.cal?.('kar', { gecis: 4, guc: 0.4 }); h.karart?.(false);
  },
  topla(d) { const v = d.v, h = d.hik; if (v.tram) v.tram.kal = 900; v.K?.boz(); v.D?.boz(); v.el?.kalk(); v.tram = v.K = v.D = v.el = null; h.isci.defterDoku?.(null); h.isci.elHedef('sag', null).elHedef('sol', null); if (v.A) { v.A.isikYeri = null; v.A.far = undefined; v.A.kar.kar?.(1, { yagis: 0.3 }); v.A.kar.guc = 1; } h.trafik.bos = null; sahneBitti(d); },
  cekim: [
    { sure: 5.5, yakin: 0.03, el: 0.2, kam: [[0, 0, 0, 0, 1, 0, 0], [5.5, 0, 0, 0, 1, 0, 0]],
      gir(d) { const i = d.hik.isci; i.durus('defter', { gecis: 0, yukseklik: 0.34 }); i.git(OTUR.x, d.v.yy, OTUR.z, YON); i.defterDoku?.(d.v.D.t, { sayfa: 'sag' }); const [lx, lz] = goz(1.0, 0.5); d.v.A.isikYeri = [lx, d.v.yy + 1.5, lz, 0.12]; },
      her(d, t, dt) { const v = d.v, i = d.hik.isci; if ((v.dk = (v.dk || 0) + dt) > 0.07) { v.dk = 0; if (v.D.ciz(0.1 + 0.9 * sik((t - 0.2) / 5))) i.defterDoku?.(v.D.t, { sayfa: 'sag' }); } if (Math.floor(t / 1.3) !== v.kl) { v.kl = Math.floor(t / 1.3); d.hik.ses1('kalem-cizgi'); } v.A.adim(dt); i.adim(dt); d.isciGor(i); } },
    { sure: 5.3, yakin: 0.03, el: 0.2, kam: [[0, 0, 0, 0, 1, 0, 0], [5.3, 0, 0, 0, 1, 0, 0]],
      gir(d) { const v = d.v, i = d.hik.isci; v.D.ciz(1); i.defterDoku?.(null); v.kag = v.D.kagit(); v.D.doku.needsUpdate = true; d.grup.add(v.kag); v.kag.rotation.set(-0.06, -YON, 0.03, 'YXZ'); const [lx, lz] = goz(-0.5, 0.5); v.A.isikYeri = [lx, v.yy + 1.6, lz, 0.17]; d.hik.ses1('defter-kapak'); },
      her(d, t, dt) {
        const v = d.v, i = d.hik.isci, K = v.kag, in_ = 0.16 * (1 - yum(-0.3, 0.9, t)) + 0.05 * yum(4.2, 5.4, t), [x, z] = goz(KAGIT[2], KAGIT[0]); K.position.set(x, v.yy + KAGIT[1] - in_ + 0.003 * Math.sin(t * 1.9), z); K.rotation.x = -0.06 + 0.02 * Math.sin(t * 2.7); K.updateMatrixWorld(true);
        i.elHedef('sol', P.set(-0.056, -0.108, -0.012).applyMatrix4(K.matrixWorld), { avuc: yone(V, 0.9, 0.1, -0.45), boru: yone(B, -0.35, 0.9, -0.3), sik: 0.3, r: 0.003 }); v.A.adim(dt); i.adim(dt); d.isciGor(i);
      }, cik(d) { d.v.A.isikYeri = null; d.hik.isci.elHedef('sol', null); d.v.kag.visible = false; } },
    { sure: 8.6, yakin: 0.05, el: 0.18, kam: [[0, 0, 0, 0, 1, 0, 0], [8.5, 0, 0, 0, 1, 0, 0]],
      gir(d) { d.hik.isci.grup.visible = false; const v = d.v; if (v.tram) v.tram.kal = 4.6; v.A.aracKoy(v.A.as); },
      her(d, t, dt) { const v = d.v, S = v.tram, A = v.A; if (S) { S.adim(dt); d.far(S); const u = S.uzak; if (u < 3 && !v.surt) { v.surt = true; A.sars = 1.6; d.hik.ses1('agac-catla'); for (const o of A.obek) if (o.t < 0 && !o.bit) { o.t = 0; o.vy = -0.1; o.vx = -0.8; o.vz = -0.3; } } if (v.surt && u > -34) A.sars = Math.max(A.sars, 0.7); } A.adim(dt); } },
    { sure: 15.4, yakin: 0.03, el: 0.05, kam: [[0, 0, 0, 0, 1, 0, 0], [15.4, 0, 0, 0, 1, 0, 0]],
      gir(d) { const v = d.v, i = d.hik.isci; v.A.kar.guc = 0; i.grup.visible = true; i.durus('dur', { gecis: 0 }); v.K.ac(); d.farBirak(); v.kag.visible = true; v.kag.rotation.order = 'XYZ'; v.K.grup.add(v.kag); },
      her(d, t, dt) {
        const v = d.v, K = v.K, i = d.hik.isci, e = v.el, uz = yum(0.5, 1.7, t), bir = yum(2.05, 2.38, t), cek = yum(2.45, 3.4, t), gid = yum(3.2, 4.9, t); v.A.kar.adim(dt); d.farBirak(); { const buro = yum(8.7, 9.2, t) * (1 - yum(13.7, 14.0, t)); if (t < 8.7) d.lambaKoy(...K.lamba, 0.58 * (1 - 0.78 * yum(6.2, 6.45, t))); else d.lambaKoy(K.lamba[0] + 0.55 * buro, K.lamba[1] - 0.1 * buro, K.lamba[2] - 0.3 * buro, 0.13 + 0.3 * buro); }
        // Acemi: omzu ve kolu; kâğıdı yarığa bırakır, geri çekilir
        i.git(K.x(0.13 + 0.9 * gid), K.y0, K.z(0.66 + 0.35 * gid), 0.05 + 1.1 * gid); if (t > 3.3) i.durus('yuru', { hiz: 0.9 }); K.yarik(P, 0.15 + 0.17 * (1 - uz) - 0.11 * bir + 0.22 * cek); P.y -= 0.35 * (1 - uz) + 0.4 * cek; if (t < 3.4) i.elHedef('sag', P, { avuc: V.set(-0.35, -0.8, -0.4).normalize(), boru: B.set(-1, 0.1, 0.1), sik: 0.4 - 0.28 * bir, r: 0.004 }); else i.elHedef('sag', null); i.grup.visible = t < 5.4; i.adim(dt); d.isciGor(i);
        K.kagitYol(v.kag, t, uz, bir); if (t > 2.66 && !v.dus) { v.dus = true; d.hik.ses1('defter-kapak'); }
        // ışık söner; büro yanında bir ışık yanar, bir gölge geçer. Kapak aralanır, camın arkasına bir el iner, kâğıt çıkar
        const w = yum(8.7, 9.3, t) * (1 - yum(13.7, 14.0, t)), gel = yum(9.0, 10.0, t), kp = yum(10.0, 10.7, t) * (1 - yum(12.8, 13.25, t)), in_ = yum(10.4, 11.3, t), al = yum(11.7, 12.7, t), don = yum(13.0, 14.0, t); K.kapakAc(kp); K.arka(w); if (t > 8.7 && !v.k0) { v.k0 = true; d.hik.ses1('catal'); } if (kp > 0.98) v.k1 = true; if (v.k1 && kp < 0.03 && !v.k2) { v.k2 = true; d.hik.ses1('konteyner-kapak'); }
        e.grup.visible = t > 9 && t < 14; if (e.grup.visible) { e.git(K.x(0.12 + 0.75 * (1 - gel) + 0.8 * don), K.y0, K.z(-0.62), Math.PI + 0.12); K.ic(P, 0.34 - 0.33 * in_ + 0.42 * al); if (t > 10.1 && t < 13) e.elHedef('sag', P, { avuc: V.set(-0.5, -0.2, 0.85).normalize(), boru: B.set(-0.7, 0.7, 0), sik: 0.2 + 0.45 * yum(11.25, 11.6, t), r: 0.003 }); else e.elHedef('sag', null); e.adim(dt); d.isciGor(e); } K.kagitAl(v.kag, al);
      }, cik(d) { d.v.el.grup.visible = false; } }
  ],
  yazi: [[0.6, 2.6, 'Dilekçe yazıyorum. Ağaç için.', 'Acemi'], [3.0, 4.6, 'Kime vereceksin onu?', 'Cemal Usta'], [4.9, 6.0, 'Müdür’e.', 'Acemi'], [6.9, 8.3, '…Eline geçer mi ki?', 'Cemal Usta'], [8.8, 10.3, 'Geçer herhalde.', 'Acemi'], [11.9, 14.6, 'Kâğıtları kutuya bırakın. Ben götürürüm.', 'Tuncay'], [15.8, 18.0, 'Yağmur yağmasın da.']],
  iz: { perde: [[0, 0], [18.9, 0], [19.4, 1], [19.9, 1], [20.9, 0], [33.4, 0], [34.8, 1]], serit: [[0, 1], [34.8, 1]], akis: [[0, 1], [34.8, 1]], ses: [[0, 0.3], [11, 0.8], [18, 0.6], [19.4, 0], [34.8, 0]], poz: [[0, 1.1], [19.3, 1.1], [19.4, 1.25], [34.8, 1.25]] }
};
