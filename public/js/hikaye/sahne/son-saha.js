// Son, saha: 05.30. Aynı kamyon, aynı basamak; ama artık yalnız dolu olanda dururlar. Sonra ortak kapanış.
import { araciKoy } from '../yonetmen.js'; import { rota } from '../gorev/g1.js'; import { tutun } from './acilis.js'; import { yelekli } from '../meydan/secim-yeri.js'; import { yurut } from '../gorev/g9.js'; import { AN, ANLATI, IZ, kapan, sonKur, sonTopla, yum } from './kapanis.js';
import { KON as KTN } from '../cisim.js'; import { orada } from '../meydan/gece.js'; import { CayYeri } from '../meydan/cay-yeri.js';
const sik = v => Math.min(1, Math.max(0, v)), yolda = (s, yan = 0) => { const y = rota.yol(s); return { x: y.x + Math.cos(y.bas) * yan, z: y.z + Math.sin(y.bas) * yan, bas: y.bas }; };
export const DUR = 612, KON = 604.6, HIZ = 7.2, YAZI = [[2.4, 5.0, 'Saat beş buçuk. Aynı kamyon.'], [11.2, 13.2, 'Harita ne diyor?', 'Cemal Usta'], [14.0, 15.2, 'Dolu.'], [16.6, 19.0, 'Tut o zaman şu konteyneri.', 'Cemal Usta'], ...ANLATI, [63.0, 65.8, 'Günaydın Karatay. Saat beş buçuk.', 'Nermin']];
/** Kamyonun yolu: 9 saniyede yaklaşır ve durur; 24.'de yeniden kalkar */
export const yer = T => { const f = 9.2, y = 4.2; let s = DUR; if (T < f) { const k = f - T; s = DUR - (k < y ? HIZ * k * k / (2 * y) : HIZ * (k - y / 2)); } if (T > 24) { const k = T - 24; s = DUR + (k < 4 ? HIZ * k * k / 8 : HIZ * (k - 2)); } return s; };
function her(d, T, dt) {
  const h = d.hik, k = d.v.kamyon, i = h.isci, s = yer(T), v = Math.abs(yer(T + 0.05) - yer(T - 0.05)) / 0.1; araciKoy(d, k, rota, s, {}); k.isik({ park: 1, far: 1, tepe: 1, calisma: 1, fren: T > 5 && T < 9.6 ? 1 : 0 }); k.adim(dt); d.far(k); d.tepe(k); d.calisma(k); void v; const e = d.v.kon, p0 = yolda(KON, 4.5), p1 = yolda(KON + 1.0, 1.4);
  if (T < 10.4 || T > 23.4) { if (d.v.dr !== 't') { d.v.dr = 't'; i.durus('tutun', { gecis: 0 }); } tutun(d, dt); } else {
    const u = yum(16.4, 22.6, T), x = p0.x + (p1.x - p0.x) * u, z = p0.z + (p1.z - p0.z) * u, b = Math.atan2(p1.x - p0.x, -(p1.z - p0.z)); e.yerlestir(x, d.zemin(x, z), z, -b); const o = KTN.boy / 2 + 0.5, X = x - Math.sin(b) * o, Z = z + Math.cos(b) * o, d1 = u > 0.001 && u < 0.999 ? 'it' : 'dur'; if (d.v.dr !== d1) { d.v.dr = d1; i.durus(d1, { gecis: 0.3, hiz: 0.5 }); } i.git(X, d.zemin(X, Z), Z, b); i.elHedef('sag', e.nokta('kulpSag', d.v.a ||= p0v())); i.elHedef('sol', e.nokta('kulpSol', d.v.b ||= p0v())); i.adim(dt); d.isciGor(i);
  }
  if (T > 23.4 && !d.v.bos) { d.v.bos = 1; const q = yolda(KON, 4.5); e.doluluk(0); e.yerlestir(q.x, d.zemin(q.x, q.z), q.z, -q.bas); } d.v.bosPark?.(); orada(h, i.x ?? 0, i.z ?? 0); yurut(h, dt);
}
import { Vector3 } from 'three'; const p0v = () => new Vector3();
const cek = (bas, sure, kam, o) => ({ sure, zemin: true, yakin: 0.06, el: 0.2, kam, her: (d, t, dt) => her(d, bas + t, dt), ...o }), P = (s, yan, y) => { const q = yolda(s, yan); return [q.x, y, q.z]; };
export default {
  ad: 'son-saha', muzik: 'final',
  async kur(d) { const G = await sonKur(d, 'saha'), h = d.hik; yelekli(h.isci, 1); G.S?.as(false); d.v.isci = h.isci; const k = d.v.kamyon = h.arac('cop'); k.kir?.(0.4); k.hareket('catal', 0); k.hareket('dolu', 0.4); k.grup.visible = true; k.sus = true; G.E ||= h.esyalar(...P(KON, 4.5, 0).filter((q, i) => i !== 1)); const p = yolda(KON, 4.5); d.v.kon = G.E.konteyner({ yer: [p.x, d.zemin(p.x, p.z), p.z], yon: 0, doluluk: 1.12 }); /* kaldırımda, kasanın üstünde içilmiş iki çay */ { const q = yolda(DUR - 3.1, 5.25); d.v.cay = new CayYeri(h, { x: q.x, z: q.z, bas: q.bas - Math.PI / 2, bos: true, eld: false, halka: 0.9 }); } d.v.dr = null; d.v.bosPark = h.parkBosalt?.([597, 602, 607, 612, 617].map(s => { const q = yolda(s, 3); return [q.x, q.z]; }), 4.6); d.saatAk?.(5.5); d.sokak(0); },
  topla(d) { if (d.v.kamyon) { d.v.kamyon.sus = false; d.v.kamyon.grup.visible = false; } d.v.cay?.birak(); d.farBirak(); d.sokak(null); sonTopla(d); },
  cekim: [
    // kaldırımdan: kamyon gelir, arkasında biri
    cek(0, 10.4, [[0, ...P(DUR - 1, 5.2, 1.25), ...P(DUR - 26, 1.2, 1.7), 33], [6, ...P(DUR - 1, 5.2, 1.3), ...P(DUR - 14, 0.8, 1.7), 33], [10.4, ...P(DUR - 0.4, 5.1, 1.35), ...P(DUR - 6.2, 0.6, 1.5), 32]]),
    // konteyner: omzunun üstünden iki el kulpta, ötede kamyonun ışığı
    cek(10.4, 7.6, [[0, ...P(KON - 1.75, 7.0, 1.72), ...P(KON + 1.7, 2.6, 1.08), 36], [7.6, ...P(KON - 1.6, 6.7, 1.68), ...P(KON + 2.0, 2.2, 1.06), 34]]),
    // çatala doğru iter, iş ışığının altında
    cek(18, 5.4, [[0, ...P(KON - 4.8, 3.6, 1.5), ...P(DUR - 5, 1.6, 1.25), 33], [5.4, ...P(KON - 4.2, 3.2, 1.5), ...P(DUR - 5, 1.2, 1.25), 35]]),
    // kamyon kalkar, kahraman basamakta
    cek(23.4, AN.kalkis - 23.4, [[0, ...P(DUR - 10.5, -0.3, 1.7), ...P(DUR - 1, 0.4, 1.75), 34], [AN.kalkis - 23.4, ...P(DUR - 8.2, -0.2, 1.8), ...P(DUR + 6, 0.3, 1.75), 34]]),
    kapan((q => ({ x: q.x, y: 1.75, z: q.z, bas: q.bas, uz: 14.4, yan: -0.4, y0: 1.8, mercek: 34, bag: true }))(yolda(DUR + 6, 0.3)), her)
  ],
  yazi: YAZI, iz: { ...IZ, saat: [[0, 5.5], [67, 5.5]] }
};
void sik;
