// 5. görevin dönüşü, 15 saniye: bebek yetişti, kanal soğuk. Kamera iki rayın arasında, karın dizindedir: önde ağaç raylara eğilmiş, arkada turuncu lambasıyla kamyon gelir. Son kare oyunun ilk karesidir.
import * as THREE from 'three'; import { agacDunya, DIP, BASLA, AGAC, RAY } from '../agac-dunya.js'; import { kareyeBitir, sahneHazir, sahneBitti } from '../alet/kare.js'; import { mutlak } from '../yuzey/ham-zemin.js';
const sik = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), yum = (a, b, v) => { const t = sik((v - a) / (b - a)); return t * t * (3 - 2 * t); }, V = new THREE.Vector3(), KAPI = [-1.62, 0, -2.15];   // kabin kapısının altı (aracın yerel ekseni)
export default {
  ad: 'kar-donus', muzik: false,
  async kur(d) {
    const h = d.hik; await sahneHazir(d, 5, { ...BASLA, ky: BASLA.bas }, { s: 0 }); if (d.v.tek) h.arac('kar'); const A = d.v.A = agacDunya(h); d.hava = 'bulutlu'; d.saatAk(4.7, 'bulutlu'); h.trafik.bos = [AGAC.x, AGAC.z, 90 * 90]; A.egim = 0.98; A.dogrul = 0; A.ciz(0); A.kurek?.goster(false); A.isikYeri = null; h.isci.grup.visible = false;
    const y = (x, z) => d.zemin(x, z), k = (t, x, z, u, hx, hz, hu, m) => [t, x, y(x, z) + u, z, hx, y(hx, hz) + hu, hz, m, 0], c = d.simdi.cekim, rx = AGAC.x - 6.4;
    // raylar kadrajın dibinden ağacın altına gider; ağaç sağdan eğilir, kamyonun ışığı arkasından açılır
    c[0].kam = [k(0, rx, RAY(rx) + 0.1, 0.34, AGAC.x + 7, RAY(AGAC.x + 7) + 2.6, 2.5, 25), k(7, rx + 1.5, RAY(rx + 1.5) + 0.1, 0.42, AGAC.x + 7, RAY(AGAC.x + 7) + 3.0, 2.25, 26)];
    // kamyonun camından değil, bıçağının üstünden: far ağaca değer, gölgesi raylara düşer
    { const p = A.S.yer(A.as + 1.5, A.ay + 2.7), q = A.S.yer(A.as + 2.6, A.ay + 2.3); c[1].kam = [k(0, p.x, p.z, 1.55, DIP.x + 0.1, DIP.z - 1.5, 2.3, 30), k(4, q.x, q.z, 1.5, DIP.x - 0.2, DIP.z - 1.7, 3.0, 33)]; }
    // kapının dibi: bot kara iner, kamera onunla doğrulur ve omzunun arkasına yerleşir
    { const q = V.set(...KAPI).applyMatrix4(A.arac.grup.matrixWorld), qx = q.x, qz = q.z; c[2].kam = [k(0, qx + 1.35, qz + 1.75, 0.3, qx, qz + 0.1, 0.24, 34), k(1.0, qx + 1.5, qz + 1.95, 0.42, qx - 0.1, qz + 0.5, 0.4, 34), [4.4, 0, 0, 0, 0, 0, 0, 40, 0]]; } kareyeBitir(d, BASLA);
    h.muzik?.cal?.('kar', { gecis: 3, guc: 0.45 }); h.karart?.(false); void mutlak;
  },
  topla(d) { const h = d.hik; h.trafik.bos = null; h.isci.grup.visible = true; if (d.v.A) d.v.A.fren = false; sahneBitti(d); },
  cekim: [
    { sure: 6.6, yakin: 0.05, el: 0.1, kam: [[0, 0, 0, 0, 1, 0, 0], [6.6, 0, 0, 0, 1, 0, 0]], her(d, t, dt) { const A = d.v.A, u = 46 * Math.pow(1 - sik(t / 7.4), 1.35); A.aracKoy(A.as - u); A.adim(dt); const m = d.hik.suren?.('silindir'); m?.guc(0.12 + 0.4 * yum(0, 5, t)); m?.hiz(0.8 - 0.2 * yum(4, 7, t)); } },
    { sure: 4, yakin: 0.05, el: 0.35, kam: [[0, 0, 0, 0, 1, 0, 0], [4, 0, 0, 0, 1, 0, 0]], gir(d) { d.hik.ses1('hidrolik-dur'); }, her(d, t, dt) { const A = d.v.A; A.fren = t < 1.2; A.aracKoy(A.as - 0.5 * (1 - yum(0, 0.9, t))); if (t > 1.0 && t < 1.2) A.sars = 0.5; A.adim(dt); d.hik.suren?.('silindir')?.guc(0.3 - 0.16 * yum(0.5, 1.5, t)); } },
    { sure: 4.4, uc: 'dur', yakin: 0.05, el: 0.2, kam: [[0, 0, 0, 0, 1, 0, 0], [1.7, 0, 0, 0, 1, 0, 0], [4.4, 0, 0, 0, 1, 0, 0]],
      gir(d) { const i = d.hik.isci, A = d.v.A; i.grup.visible = true; i.durus('dur', { gecis: 0 }); A.aracKoy(A.as); V.set(...KAPI).applyMatrix4(A.arac.grup.matrixWorld); d.v.b = [V.x, V.z]; d.v.bot = false; },
      her(d, t, dt) { const v = d.v, i = d.hik.isci, A = v.A, w = yum(0.75, 2.9, t), [bx, bz] = v.b, x = bx + (BASLA.x - bx) * w, z = bz + (BASLA.z - bz) * w, yon = Math.atan2(BASLA.x - bx, -(BASLA.z - bz)), ilk = yon - 0.9, b0 = ilk + 0.9 * yum(0.35, 1.0, t), b = b0 + Math.atan2(Math.sin(BASLA.bas - b0), Math.cos(BASLA.bas - b0)) * yum(2.1, 3.3, t), in_ = 0.44 * (1 - Math.min(1, t / 0.32) ** 2); if (t > 0.3 && !v.bot) { v.bot = true; d.hik.ses1('bot-su'); A.izBirak(x, z); } if (t > 0.7 && t < 2.8 && !v.yur) { v.yur = true; i.durus('yuru', { gecis: 0.25, hiz: 0.95 }); } if (t > 2.8 && v.yur) { v.yur = false; i.durus('dur', { gecis: 0.45 }); } i.git(x, A.ayak(x, z) + in_, z, b); if (t > 0.7) A.izBirak(x, z); A.adim(dt); i.adim(dt); d.isciGor(i); d.hik.suren?.('silindir')?.guc(0.14); } }
  ],
  yazi: [[1.0, 3.0, 'Üç Yedi. Bittiyse depoya dön.', 'Nermin'], [3.4, 4.6, 'Dönüyorum.', 'Acemi'], [7.2, 9.0, 'Dur hele. Bu ne?'], [10.8, 13.0, 'Kar yüklenmiş. Raylara yatıyor.']],
  iz: { perde: [[0, 1], [0.4, 1], [2.0, 0], [15, 0]], serit: [[0, 1], [13.6, 1], [15, 0]], akis: [[0, 1], [15, 1]], ses: [[0, 0.1], [15, 0.6]], poz: [[0, 1.15], [15, 1]] }
};
