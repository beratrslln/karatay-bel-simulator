// 4. görevin açılışı, 31 saniye. Karanlık bir kutu: atölyede yapılan ölçerler sırayla uyanır, sekizincisi ayrı durur, yanmaz. Telsizden bir ses: "Ne ötüyo orda?" Kutu susar.
// Sonra Türbe Caddesi: önde kırık bank, ortada kutunun başında diz çökmüş biri, arkada minareler. Bankı görmek için geri çekilir ve oyun oradan sürer.
// Yakın planla açılmasının ikinci nedeni: şehrin ayrıntısı ilk on saniyede yüklenir, geniş çekim başladığında bütün cepheler tamamdır.
import * as THREE from 'three'; import { sik } from '../yonetmen.js'; import { gece, BASLA, KUTU } from '../gece-tamiri.js'; import { kareyeBitir, sahneHazir, sahneBitti } from '../alet/kare.js'; import { IsikNokta } from '../alet/isik-nokta.js'; import { YESIL, BUZ } from '../alet/canli.js';
import { BIP_HIZ } from '../muzik/ezgi.js';
const yum = (a, b, v) => { const t = sik((v - a) / (b - a)); return t * t * (3 - 2 * t); }, kar = (a, b, t) => a + (b - a) * t, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), V = new THREE.Vector3(), ASAGI = new THREE.Vector3(0, -1, 0), BIR = new THREE.Vector3(0.92, 0.92, 0.92), T1 = 10.5, T2 = 10.5, T3 = 10, SUS = 10.35;
/** Kutunun içi: iki sıra. Sekizinci sıranın ucunda, ötekilerden ayrı ve çapraz durur */
const KY = 0.5, KC = Math.cos(KY), KS = Math.sin(KY), DIZI = [[-0.155, -0.048, 0.04], [-0.052, -0.05, -0.05], [0.051, -0.047, 0.06], [0.154, -0.05, -0.03], [-0.15, 0.05, -0.06], [-0.047, 0.052, 0.03], [0.055, 0.048, -0.04], [0.172, 0.052, 0.5]], ic = (x, y, z) => [KUTU.x + x * KC + z * KS, y, KUTU.z - x * KS + z * KC];
/** Kaçıncı saniyede uyanır; sekizinci yalnız bir kez, buz renginde göz kırpar */
const AN = n => n < 7 ? 1.5 + n * 0.62 : 7.6;
/** Kutunun başında diz çöktüğü yer: yüzü kutuya ve minarelere dönük, sırtı kameraya */
const DIZ = { x: 182.95, z: 202.05, bas: 1.32 };

export default {
  ad: 'g4acilis', muzik: false, an: { isik: AN(0), isikAra: 0.62, sekiz: AN(7), sus: SUS },
  async kur(d) {
    const h = d.hik, v = await sahneHazir(d, 4, BASLA, { l: { 1: { h: 'eski', s: [] }, 3: { h: 'eski', s: [] } }, takili: [], tas: 0 }), f = d.v.f = (h.trafik.bos = [182, 202, 55 * 55], gece)(h, v); f.copPark?.(); d.saatAk(23, 'acik'); f.harita.goster(false); f.gos.gizle(); f.gos.saat(null); f.kutuYere(); const y = d.v.y = d.zemin(KUTU.x, KUTU.z), i = h.isci; i.grup.visible = false; i.elHedef('sag', null).elHedef('sol', null);
    d.v.olcer = DIZI.map(([x, z, a], n) => { const e = f.E.ekle(n === 7 ? 'olcer8' : 'olcer'), [X, , Z] = ic(x, 0, z); e.koy(M.compose(V.set(X, y + 0.083, Z), Q.setFromEuler(E.set(0, KY + a, 0)), BIR)); e.deger({ isik: 0, renk: 0 }); return e; });
    d.v.isik = new IsikNokta(d, DIZI.map(([x, z, a], n) => { const [X, , Z] = ic(x - 0.022 * Math.sin(a), 0, z - 0.022 * Math.cos(a)); return { x: X, y: y + 0.083 + 0.032, z: Z, renk: n < 7 ? YESIL : BUZ, guc: 0 }; }), { olcek: 112, enAz: 60, enCok: 620, cekirdek: 210 }); d.v.bip = 0; const k = (t, a, b, m) => { const [x, , z] = ic(a[0], 0, a[2]), [hx, , hz] = ic(b[0], 0, b[2]); return [t, x, y + a[1], z, hx, y + b[1], hz, m, 0]; };
    d.simdi.cekim[0].kam = [k(0, [-0.215, 0.205, -0.185], [-0.150, 0.124, -0.03], 48), k(5.2, [-0.135, 0.265, -0.285], [-0.03, 0.105, 0.0], 36), k(T1, [0.135, 0.225, -0.165], [0.158, 0.108, 0.045], 44)]; kareyeBitir(d, BASLA);
  },
  topla(d) { for (const e of d.v.olcer || []) e.sil(); d.v.isik?.boz(); d.v.isik = null; const i = d.hik.isci; i.grup.visible = true; const f = d.v.f; if (f) { f.B.sil(); f.isikYeri = null; f.harita.goster(true); } sahneBitti(d); },
  cekim: [
    // 1: kutunun içi. Kamera uyanan ışıkları izler, sonra yanmayanın üstünde durur
    { sure: T1, el: 0.04, yakin: 0.02, kam: [[0, 0, 0, 0, 1, 0, 0], [T1, 0, 0, 0, 1, 0, 0]],
      her(d, t) { d.v.olcer.forEach((e, n) => { const a = AN(n), w = t < a || t > SUS ? 0 : n < 7 ? 0.42 + 0.58 * Math.exp(-(t - a) * 1.8) + 0.14 * Math.sin((t - a) * 2.6) : Math.exp(-((t - a - 0.12) ** 2) * 26) * 0.55; e.deger({ isik: n < 7 ? w : 0, renk: 0 }); d.v.isik.guc(n, w * (n < 7 ? 0.75 : 1)); if (t >= a && d.v.bip <= n && t < SUS) { d.v.bip = n + 1; if (n < 7) d.v.f.hava.ses.cal('olcer-bip', { g: 0.3, hiz: BIP_HIZ[n] || 0.88, pan: -0.5 + n * 0.16 }); } }); d.v.isik.adim(); } },
    // 2: kırık bankın arkasından, yere yakın. Bank önde, kişi ortada, minareler arkada
    { sure: T2, zemin: true, el: 0.16, yakin: 0.05, kam: [[0, 181.15, 0.46, 205.2, 187.6, 1.22, 202.35, 28], [T2, 181.75, 0.62, 205.05, 187.6, 1.34, 202.3, 31]],
      gir(d) { const i = d.hik.isci; d.v.isik.ag.visible = false; for (const e of d.v.olcer) e.deger({ isik: 0 }); i.grup.visible = true; i.durus('dur', { gecis: 0 }); i.git(DIZ.x, d.zemin(DIZ.x, DIZ.z), DIZ.z, DIZ.bas); d.v.f.B.sil().iste('diz', 1, { a: 0.55, bak: 0.6, don: 0 }).hemen(); },
      her(d, t, dt) { const i = d.hik.isci, y = i.y; /* iki el kutunun ağzını örter: içeridekiler ötmesin */ for (const s of [-1, 1]) { const [x, , z] = ic(s * 0.1, 0, -0.06); i.elHedef(s > 0 ? 'sag' : 'sol', V.set(x, y + 0.2, z), { avuc: ASAGI, sik: 0.12 }); } d.v.f.B.iste('diz', 1, t > 4.4 && t < 7 ? { a: 0.42, bak: 0.1, don: -0.25 } : { a: 0.55, bak: 0.6, don: 0 }, 0.6); i.adim(dt); d.isciGor(i); } },
    // 3: ayağa kalkar, bankı görmek için iki adım geri çekilir; kamera onunla yükselir ve oyunun karesine oturur
    { sure: T3, uc: 'dur', el: 0.18, yakin: 0.05, kam: [[0, 0, 0, 0, 1, 0, 0, 34], [1.5, 0, 0, 0, 1, 0, 0, 32], [4.2, 0, 0, 0, 1, 0, 0, 34], [T3, 0, 0, 0, 1, 0, 0, 40]],
      gir(d) { const c = d.simdi.cekim[2], Y = (x, z, h) => d.zemin(x, z) + h; Object.assign(c.kam[0], [0, 180.75, Y(180.75, 203.35, 0.72), 203.35, 183.6, Y(183.6, 201.9, 0.72), 201.9, 34, 0]); Object.assign(c.kam[1], [1.5, 180.4, Y(180.4, 203.5, 1.12), 203.5, 183.8, Y(183.8, 201.9, 1.32), 201.9, 32, 0]); Object.assign(c.kam[2], [4.2, 179.9, Y(179.9, 203.7, 1.42), 203.7, 184.2, Y(184.2, 201.9, 1.02), 201.9, 34, 0]); d.hik.isci.elHedef('sag', null).elHedef('sol', null); },
      her(d, t, dt) { const i = d.hik.isci, w = yum(2.2, 4.6, t); if (t > 0.5) d.v.f.B.birak(1.0); const x = kar(DIZ.x, BASLA.x, w), z = kar(DIZ.z, BASLA.z, w); i.durus(w > 0.001 && w < 0.999 ? 'yuru' : 'dur', { gecis: 0.35, hiz: 0.8 }); i.git(x, d.zemin(x, z), z, kar(DIZ.bas, BASLA.bas, yum(1.6, 5.2, t))); i.adim(dt); d.isciGor(i); } }
  ],
  her(d, t, dt) { d.v.f.adim(dt); if (t < T1) { const [x, , z] = ic(-0.5, 0, -0.55); d.lambaKoy(x, d.v.y + 0.75, z, 0.085 + 0.06 * yum(2, 7, t)); } },
  yazi: [[0.8, 3.6, 'Yaptığım yedi ölçer. Yedi konteynere yedi tane.'], [7.0, 9.3, 'Sekizinci ayrı dursun. O soğuğu bekliyor.'], [10.0, 11.7, 'Acemi! Ne ötüyor orda?', 'Cemal Usta'], [12.7, 14.1, 'Cırcır böceği usta.', 'Acemi'], [15.3, 16.8, '…Bu ayazda mı?', 'Cemal Usta'], [17.7, 19.3, 'Söyle ona, usul ötsün.', 'Cemal Usta'], [21.4, 24.8, 'Türbe Caddesi’nde bank kırık, dört taş sökük. Bitir, doğru eve.', 'Cemal Usta'], [26.0, 27.5, 'Doğru eve usta.', 'Acemi']],
  iz: { perde: [[0, 1], [0.9, 0.55], [2.2, 0], [31, 0]], serit: [[0, 1], [29, 1], [31, 0]], akis: [[0, 1], [31, 1]], ses: [[0, 0.1], [10, 0.12], [11.5, 0.7], [22, 0.9], [31, 1]], poz: [[0, 0.95], [T1, 0.95], [T1 + 0.01, 1.25], [21, 1.25], [27, 1], [31, 1]] }
};
