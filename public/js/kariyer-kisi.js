// Kariyer yapan oyuncuların yürürken görünen kişisi: pilotun yerine, meydandaki insanların modelleri (kalabalik.js) oyuncunun seçtiği giysi ve renklerle çizilir.
// Kişilerin dosyası açılana dek pilot görünür. Zayıf telefonda o dosya hiç açılmaz: sade kişiler (insan.js) seçilen renk ve cinsiyetle çizilir.
import * as THREE from 'three'; import { insanlar } from './insan.js'; import { Kalabalik } from './kalabalik.js'; import { rastgele } from './ortak.js'; import { sivil } from './sivil.js'; import { KIYAFET, RENK, SAC, TEN } from './kariyer-kural.js'; import { FIRIN_HAREKET } from './firin-durus.js'; import { BOSNA_HAREKET } from './bosna-durus.js'; import { IS_HAREKET } from './is-durus.js'; import { SADE_DURUS, SadeDurus } from './sade-durus.js';
const boya = new THREE.Color(), TON = [0.7, 0.55, 0.4, 0.2, 0.05];   // insan.js teni fract(x * 7,13) ile seçer
const FAZLI = new Set(['namaz', 'halay', 'abdest', 'abdestAyak', ...FIRIN_HAREKET.map(h => h[0]), ...BOSNA_HAREKET.map(h => h[0]), ...IS_HAREKET.map(h => h[0])]);   // evresi dışarıdan verilen hareketler
const ORTU = new WeakMap(), ortulu = g => { if (g.cins !== 'kadin' || g.kiyafet !== 'kotCeketli') return g; let y = ORTU.get(g); if (!y) ORTU.set(g, y = { ...g, kiyafet: 'tunikli' }); return y; };   // camide kadının başı örtülüdür: başı açık tek kıyafet yerine örtülü olan giyilir
const CORAP = ['#8f9094', '#5d6470', '#a59e90', '#454c5a'].map(h => parseInt(h.slice(1), 16)), OYUNCU = 8, UZAK = 1e5, sayi = h => parseInt(h.slice(1), 16);
export class KariyerKisi {
  /** corap: caminin içi; ayakkabılar çıkarılmış, kadınların başı örtülü. g.kiyafet dizi olabilir: mevsimde hangisi varsa o giyilir */
  /** o: { sahne, meydan, isle, zemin(x, z), sayi: en çok kaç kişi (oyuncular 8) } */
  constructor(o) {
    const SAYI = this.sayi = o.sayi || OYUNCU, ins = insanlar(SAYI, rastgele(47)), M = o.meydan.ins.material; ins.material.dispose(); ins.material = M; const K = this.K = new Kalabalik(ins); K.zemin = o.zemin; K.grup.name = 'kariyer-kisi'; this.yer = new Map(); this.g = Array(SAYI).fill(null); this.adim = new Float64Array(SAYI); this.kare = 0; for (let i = 0; i < SAYI; i++) K.koy(i, UZAK, 0, 0, 0); this.isle = o.isle; o.isle(K.grup); o.sahne.add(K.grup);
  }
  get hazir() { return sivil.kapali || !!this.K.canli && sivil.hazirMi(); }
  /** no: oyuncu (0: ben) */
  _yer(no) { let i = this.yer.get(no); if (i === undefined) { const dolu = new Set(this.yer.values()); i = 0; while (dolu.has(i)) i++; if (i >= this.sayi) return -1; this.yer.set(no, i); this.g[i] = null; } return i; }
  _giydir(i, g) { const K = this.K, s = K.dav.s[i]; if (this.g[i] !== g || s.zorla !== g.kiyafet) { this.g[i] = g; K.tur(i, g.kiyafet); this.adim[i] = 0; } if (s.renk[0] !== sayi(RENK[g.renk][1])) { s.renk[0] = sayi(RENK[g.renk][1]); K.kirli = true; } s.renk[4] = sayi(SAC[g.sac]); s.renk[5] = sayi(TEN[g.ten]); if (s.renk[3] !== s.ayS) s.ayk = s.renk[3]; s.renk[3] = s.ayS = this.corap ? CORAP[i % CORAP.length] : s.ayk; /* 3: ayakkabı, 4: saç */ if (s.olcek !== 1) { s.olcek = 1; } }
  _sade(i, g, v) { const K = this.K, o = i * 3; if (this.sadeG?.[i] !== g || this.sadeC !== this.corap) { if (this.sadeC !== this.corap) { this.sadeC = this.corap; this.sadeG = []; } (this.sadeG ||= [])[i] = g; boya.set(RENK[g.renk][1]).toArray(K.c, o); K.k[o] = (TON[g.ten] + 7) / 7.13; K.k[o + 2] = [g.kiyafet].flat()[0] === 'teyzeIlik' || this.corap && g.cins === 'kadin' ? 1.2 : g.cins === 'kadin' ? 0.5 : 0; } K.k[o + 1] = v / 1.4; }
  /** y: { x, y, z, bas, surat }; hareket: duruş adı ya da null; faz: hareketin kaçıncı saniyesi (namazda herkes birlikte eğilir) */
  koy(no, y, g, hareket = null, faz = 0) {
    const i = this._yer(no); if (i < 0) return false; if (this.corap) g = ortulu(g); this._giydir(i, g); const K = this.K, s = K.dav.s[i], v = y.surat || 0; this.adim[i] ||= s.adim; s.adim = this.adim[i] * Math.max(1, v / 2) ** 0.75;   // koşu klibi yoktur: hızlanınca adım uzar
    K.k[i * 3 + 1] = v; if (sivil.kapali) { this._sade(i, g, v); if (SADE_DURUS[hareket]) { (this.sade ||= new SadeDurus(K.yakin.geometry, K.grup, this.isle)).koy(i, y, K.k.subarray(i * 3, i * 3 + 3), K.c.subarray(i * 3, i * 3 + 3), hareket, faz); K.koy(i, UZAK, 0, 0, 0); (this.son ||= new Map()).set(no, this.kare); return true; } } K.hareket(i, hareket); if (FAZLI.has(hareket) && s.d1 === hareket) s.k1 = faz - (K.dav.t || 0); K.koy(i, y.x, y.y + 0.02, y.z, Math.PI - y.bas); this.son ||= new Map(); this.son.set(no, this.kare); return true;
  }
  bitir(zaman) { const K = this.K; let var_ = false; for (const [no, i] of this.yer) if (this.son?.get(no) === this.kare) var_ = true; else { K.koy(i, UZAK, 0, 0, 0); this.yer.delete(no); } this.kare++; this.sade?.bitir(); K.grup.visible = var_ || !this.hazir; /* hazırlanırken ağ görünür kalmalı: dosyayı ve gölgelendiriciyi çizici yükler */ K.zaman.value = zaman; K.olcek = Math.max(0.6, innerHeight * Math.min(2, devicePixelRatio || 1) / 1080); }
}
