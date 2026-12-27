// Son, masa: ekranın başında gece. Kapıdan bir ses gelir: "Bir fikrim var ama…" Bu kez onu dinleyen biri vardır. Sonra ortak kapanış.
import { SecimYeri, yelekli } from '../meydan/secim-yeri.js'; import { YERI } from '../gorev/g9.js'; import { AN, ANLATI, IZ, kapan, sonKur, sonTopla, yum, perdeCiz } from './kapanis.js'; import { yurut } from '../gorev/g9.js';
import { orada } from '../meydan/gece.js'; import { dosyaKoy } from '../gorev/g9.js'; import { cayBardagi } from '../arac/esya.js'; import * as THREE from 'three';
const MX = -1.62, OT = 0.58, S = Math.sin(YERI.bas), C = Math.cos(YERI.bas), y3 = (a, o, y) => [YERI.x + S * o + C * a, y, YERI.z - C * o + S * a];       // a sağa, o ileri (perdeye)
/** Son söz açılıştakinin aynısıdır: Cemal'in "Acemi"si artık yeni gelendir */
export const YAZI = [[10.2, 13.4, 'Bir fikrim var ama… olmaz herhalde.', 'Yeni gelen'], [16.0, 17.8, 'Anlat hele.'], [21.4, 24.4, 'Kapağın içine bir ip bağlasak…', 'Yeni gelen'], ...ANLATI, [63.0, 66.0, 'Acemi! Uyudun mu len? Tut şu konteyneri!', 'Cemal Usta']];
const otur = d => { const h = d.hik, i = h.isci, [x, , z] = y3(MX, OT, 0); i.durus('otur', { gecis: 0, yukseklik: 0.47 }); i.git(x, h.G.m.kotu(x, z), z, YERI.bas); orada(h, x, z); const S = h.G.S, k = (a, o, yy) => { const [px, pz] = S.dunya(a, o); return new THREE.Vector3(px, S.grup.position.y + yy, pz); }; for (const [y, a, o] of [['sag', 0.03, 0.985], ['sol', -0.24, 1.0]]) i.elHedef(y, k(MX + a, o, 0.768), { avuc: new THREE.Vector3(0, -1, 0), sik: 0.25 }); /* iki el masada, ekranın önünde */ };
const her = (d, T, dt) => { const h = d.hik; h.isci.adim(dt); yelekli(h.isci, 0); /* uzak gövde sonradan açılır */ d.isciGor(h.isci); yurut(h, dt); if (T < AN.kalkis) perdeCiz(h, dt, { golge: 0 }); /* kalkıştan sonra ekranlar son görüntüde kalır: ışık dalgası sokaklarda yürürken sönmesinler */ d.v.def.visible = T > 18.6; /* çay iki kişilikmiş: ikisi de içilmiş */ const S = h.G.S; for (const b of d.v.bos) b.visible = T > 18.4; S.bardak.visible = S.buhar.ag.visible = T <= 18.4; };
const cek = (bas, sure, kam, o) => ({ sure, zemin: true, yakin: 0.03, el: 0.1, kam, her: (d, t, dt) => her(d, bas + t, dt), ...o });
export default {
  ad: 'son-masa', muzik: 'final',
  async kur(d) { const G = await sonKur(d, 'masa'), h = d.hik; yelekli(h.isci, 0); if (!G.S) { G.S = new SecimYeri(h, { ...YERI, doku: G.I?.rt.texture, kot: (x, z) => G.m.kotu(x, z) }); G.m.direk.l.push(G.S.lam); } G.S.isik(1.5).as(true); G.m.perde.inik(1).isik({ guc: 1, sema: 0, huzme: 0.8 }); dosyaKoy(h); d.v.bos = [[0.14, 0.20], [0.225, 0.155]].map(([a, b]) => { const q = cayBardagi({ seviye: 0.03 }); q.position.set(G.S.MX + a, 0.753, -1.2 + b); q.visible = false; q.traverse(o => { if (o.material && !o.material.transparent) o.material.defines = { ...o.material.defines, KARSIZ: 1 }; }); G.S.grup.add(q); h.isle?.(q); return q; }); d.v.def = G.S.konukDefter(); d.v.def.visible = false; d.saatAk?.(22.4); otur(d); },
  topla(d) { d.hik.isci?.elHedef('sag', null).elHedef('sol', null); if (d.v.def) d.v.def.visible = false; for (const b of d.v.bos || []) { b.removeFromParent(); b.boz?.(); } const S = d.hik.G?.S; if (S) S.bardak.visible = S.buhar.ag.visible = true; sonTopla(d); },
  cekim: [
    // masa: ekranda şehir, buhar, defter
    cek(0, 9, [[0, ...y3(MX + 0.98, 0.42, 1.22), ...y3(MX + 0.02, 1.26, 0.90), 36], [9, ...y3(MX + 0.82, 0.36, 1.20), ...y3(MX + 0.02, 1.26, 0.90), 38]]),
    // arkadan: solda masadaki, sağda askıdaki yelek, ortada perdede şehir. Ses arkadan, kapıdan gelir
    cek(9, 9.4, [[0, ...y3(0.86, -3.55, 1.62), ...y3(-0.06, 1.1, 1.24), 37], [9.4, ...y3(0.70, -3.10, 1.55), ...y3(-0.10, 1.1, 1.22), 36]]),
    // ikinci defter masaya konmuştur
    cek(18.4, AN.kalkis - 18.4, [[0, ...y3(MX + 0.95, 0.60, 1.10), ...y3(MX + 0.36, 1.12, 0.76), 42], [AN.kalkis - 18.4, ...y3(MX + 0.80, 0.52, 1.16), ...y3(MX + 0.22, 1.16, 0.82), 38]]),
    kapan({ x: y3(MX, 1.30, 0)[0], y: 0.97, z: y3(MX, 1.30, 0)[2], bas: YERI.bas, uz: 0.92, yan: 0.42, y0: 1.24, mercek: 40 }, her)
  ],
  yazi: YAZI, iz: { ...IZ }
};
void yum;
