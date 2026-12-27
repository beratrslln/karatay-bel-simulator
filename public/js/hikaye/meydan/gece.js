// Şeb-i Arus gecesi Mevlana Meydanı: kar, lambalar, büyük perde, kalabalık, elle açılan yol, ortadaki göl ve ana mazgal. 8. görev, "Sema" sahnesi ve final aynı dünyayı kurar; geçişte hiçbir şey yer değiştirmez.
import * as THREE from 'three'; import { karAc } from '../hava/kar.js'; import { Direkler } from '../alet/direk.js'; import { Perde } from './perde.js'; import { Gol } from './gol.js'; import { KarYolu } from './kar-yolu.js'; import { Kalabalik, siralar } from '../kalabalik.js'; import { azKar } from '../canli-sokak.js';
const yum = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, V = new THREE.Vector3();
/** Çay izinin ortası: meydanın ana mazgalı */
export const DUGUM = [488, 146], IZ_R = 118, PERDE = { x: 508.5, z: 146, bas: -Math.PI / 2, en: 12.8, boy: 7.2, alt: 2.3, proj: 35, projY: 5.2 };
/** Meydanın taş döşemesi yükseklik haritasının üstündedir (meydan.js → MEVLANA): görünen kot burada bulunur */
const TAS = [[403, 116], [430, 106], [456, 98], [497, 78], [521, 80], [585, 86], [630, 92], [663, 102], [674, 150], [669, 161], [600, 181], [540, 202], [500, 214.5], [472, 217], [450, 209], [432, 176]], TAS_KOT = 0.064;
export const icinde = (L, x, z) => { let c = 0; for (let i = 0, j = L.length - 1; i < L.length; j = i++) { const [a, b] = L[i], [p, q] = L[j]; if ((b > z) !== (q > z) && x < (p - a) * (z - b) / (q - b) + a) c ^= 1; } return !!c; };
export const tas = (x, z) => icinde(TAS, x, z) ? TAS_KOT : 0;
/** Filmde kişinin yeri: kalabalık ve kamera onu orada bilir */
export const orada = (h, x, z) => { const y = h.oyuncu.yaya; y.x = x; y.z = z; };
/** Elle açılan yol: kuzeydeki caddeden kalabalığa */
export const YOL = [[471.5, 96], [472.6, 104], [475.5, 114], [479.5, 124]], KUYRUK = [470.6, 90.5];
export const LAMBA = [[459, 105, 2.2], [484, 92, 3.2], [462, 121, 1.2], [470, 168, 0.5], [494, 176, -0.4], [503, 116, 3.7], [452, 88, 2.8], [452, 142, 1.5]];
/** Tankerin durduğu yer ve kişinin çayı */
export const TANKER_DUR = [481.5, 135.2], CAY = { x: 477.8, z: 152.6, bas: 1.38 };

export class GeceMeydan {
  /** yol: elle açılan yol 0 kapalı, 1 açık, null yok; gol: göl derinliği (m) ya da null; dizi: 'bekler' kuyruk kuzeyde, 'oturmus'; sema: perdede salonun ışığı; temiz: ızgara açılmış, su gitmiş */
  constructor(d, { kar = 1, yol = null, gol = null, dizi = 'oturmus', perde = {}, kalabalik = true, sema = 1, temiz = false, ek = 220, yagis } = {}) {
    this.d = d; this.t = 0; const ham = this.ham = d.zemin, ar = ham.ham || ham; d.zemin = Object.assign((x, z) => Math.max(ham(x, z), ar(x, z) + tas(x, z)), { yol: ham.yol, ham: ham.ham, yuzey: ham.yuzey, yumusak: ham.yumusak }); const g = this.grup = new THREE.Group(); g.name = 'gece-meydan'; d.grup.add(g); d.trafikAz?.(0); this.kar = karAc(d).kar(kar, yagis === undefined ? {} : { yagis }); if (d.isci) azKar(d.isci.grup); this.direk = new Direkler(d, LAMBA); g.add(this.direk.grup); this.perde = new Perde(d, { ...PERDE, ...perde }); this.perde.isik({ guc: 1.15, sema, huzme: 1 }); this.direk.l.push(...this.perde.lam);
    this.yol = yol === null ? null : new KarYolu(d, YOL, { acik: yol, lamba: this.direk.l }); this.gol = null; if (gol !== null || temiz) this.golKur(gol ?? 0, temiz);
    if (kalabalik) { const bos = (x, z) => !d.dolu(x, z, 0.35) && Math.hypot(x - PERDE.x + PERDE.proj, z - PERDE.z) > 2.2, L = siralar({ x: PERDE.x, z: PERDE.z, bas: PERDE.bas, yakin: dizi === 'oturmus' ? 8.8 : 6.5, uzak: 33, /* oturulmuşken ön sıra geride: perdenin dibinde tek başına kalan olmaz */ acik: 0.92, n: 420, tohum: 11, bos }); this.dizi = L; this.kisi = new Kalabalik(d, { yerler: L, ek }); this.kuyruk = this.kisi.k.filter((k, i) => k.yakin && i % 7 === 3).slice(0, 26); if (dizi === 'bekler') this.kuyruk.forEach((k, i) => { k.x = k.hx = KUYRUK[0] - 1.6 + (i % 4) * 0.95 + (i * 7 % 3) * 0.15; k.z = k.hz = KUYRUK[1] - 1 - Math.floor(i / 4) * 0.85; k.a = k.ha = 0.1; this.kisi._yaz(k); }); }
    const eski = this.eski = { yaya: d.yaya?.zemin, oyuncu: d.oyuncu?.zemin }, kot = (x, z) => this.kotu(x, z); if (d.yaya) d.yaya.zemin = kot; if (d.oyuncu) d.oyuncu.zemin = kot; this.ayak = 0; void eski; this.engel = this.perde.engeller(); this.yansiHep = temiz; // yıkanmış ıslak taş perdenin ışığını yansıtır
  }
  /** Basılan kot: göl yatağı, yoldaki kar, meydan */
  kotu(x, z) { const g = this.gol?.kotu(x, z); if (g !== null && g !== undefined) return g; return this.d.zemin(x, z) + (this.yol ? this.yol.kotu(x, z) : 0); }
  golKur(h, temiz = false) { if (this.gol) return this.gol; const G = this.gol = new Gol(this.d, DUGUM); G.d_zemin = this.d.zemin; G.yansi([this.perde.grup, ...(this.d.isci ? [this.d.isci.grup] : [])]); this.grup.add(G.ag); if (temiz) { G.ac(1); G.u.erime.value = 1; for (let k = 0; k < G.alan.nem.length; k++) G.alan.nem[k] = G.uz[k] < 7.8 ? 0.95 - 0.62 * (G.uz[k] / 7.8) ** 1.6 : 0; /* ortası ıslak taş, kıyıya doğru yeni kar tutar */ G.yaz(true); } else if (h > 0) G.koy(h); return G; }
  /** Kuyruktakiler açılan yoldan geçip yerlerini alır */
  gecsin() { if (!this.kisi) return; this.kisi.yolla(this.kuyruk, this.kuyruk.map(k => this.dizi[k.no]), [[471.6, 95], ...YOL.slice(1)], 0.62); }
  adim(dt, ben = this.d.oyuncu) {
    this.t += dt; this.kar.adim(dt); this._lamba(); this.direk.adim(); this.perde.adim(dt); if (this.kisi) { const P = this.perde; this.kisi.perde.value.set(PERDE.x, P.lam[0].y, PERDE.z, 0.9 * P.u.pGuc.value * P.ini); this.kisi.adim(dt, ben); } this.yol?.adim(dt); if (this.gol) { this.gol.adim(dt); if (this.gol.alan.su > 0.4 || this.yansiHep) this.gol.yansit(); }
  }
  /** Gücü değişen lamba (perde, masa, sönenler) ışık haritasına yeniden yazılır */
  _lamba() { const l = this.direk.l, s = this.sonG ||= []; let k = l.length !== s.length; for (let i = 0; i < l.length && !k; i++) k = Math.abs(l[i].guc - s[i]) > 0.004 + 0.05 * s[i]; if (!k) return; s.length = l.length; for (let i = 0; i < l.length; i++) s[i] = l[i].guc; if (this.direk.harita) this.direk.harita.kirli = true; }
  /** Yürürken su sesi ve yavaşlama */
  suda(dt) { const o = this.d.oyuncu; if (!this.gol || o.mod) return 0; const h = this.gol.derin(o.x, o.z), v = Math.hypot(this.d.yaya.vx || 0, this.d.yaya.vz || 0); o.yavas = 1 - 0.42 * yum(0.02, 0.09, h); if (h > 0.015 && v > 0.3) { this.ayak += v * dt; if (this.ayak > 0.72) { this.ayak = 0; this.d.ses1('bot-su', { g: 0.5 + h * 5, ayar: { guc: 0.7 } }); this.gol.alan.vur(o.x - this.gol.x, o.z - this.gol.z, Math.sin(o.don), -Math.cos(o.don), 0.0, 0.5, 0.03); } } return h; }
  birak() { const d = this.d; d.zemin = this.ham; if (d.yaya) d.yaya.zemin = this.eski.yaya; if (d.oyuncu) { d.oyuncu.zemin = this.eski.oyuncu; d.oyuncu.yavas = 1; } this.kisi?.birak(); this.gol?.birak(); this.yol?.birak(); this.perde.birak(); this.direk.birak(); this.kar.birak(); this.grup.removeFromParent(); void V; }
}
