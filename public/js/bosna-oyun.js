// Bosna'daki dürümcü, kafe ve çay evinde oyun: içeri girilir, masaya oturulur, sipariş verilir; çalışan hazırlar, garson tepsiyle getirir, yudum yudum içilir ya da ısıra ısıra yenir. Odadakiler birbirini masada görür.
// Yer ve düzen yapilar/bosna-yer.js'te, zaman akışı bosna-akis.js'te, iç mekânın çizimi bosna-dukkan.js'tedir. Para ve tokluk sunucudadır (kariyer.mjs); burada yalnız gösterilir. Arayüzü firin-oyun.js ile aynıdır.
import * as THREE from 'three'; import { evren, karD } from './atmosfer.js'; import { meydanIsik } from './insan.js'; import { KariyerKisi } from './kariyer-kisi.js'; import { sivil } from './sivil.js'; import { SADE_DIK, SADE_M, sadeHesap, sadeSag } from './sade-durus.js'; import { iskelet } from './namaz-durus.js'; import { BUFE, MENU } from './mekan-kural.js'; import { Orgu } from './firin-orgu.js'; import { FirinSes } from './firin-ses.js'; import { FIRIN_HAREKET, yeEl } from './firin-durus.js'; import { kacis } from './firin-akis.js';
import { DUKKAN, OX, OZ, iceride, sandalyeYeri, terasta } from './yapilar/bosna-yer.js'; import { CIZ, DukkanIc, TUR } from './bosna-dukkan.js'; import { BOSNA_HAREKET, LOKMA_SN, YUDUM_SN, lokmaEl, yudumEgim, yudumEl, yudumElde } from './bosna-durus.js'; import { KOY, asamaAdi, bostaAni, garsonAni, garsonBos, hazir, ustaAni, varis, yemeAni } from './bosna-akis.js';
const { PI, abs, atan2, cos, floor, hypot, max, min, sin } = Math, kir = u => max(0, min(1, u)), yum = u => { u = kir(u); return u * u * (3 - 2 * u); }, sar = a => atan2(sin(a), cos(a));
const OTUR_YAKIN = 1.25, KASA_YAKIN = 1.7, KISI = 46, AYRINTI = 18, DURUS = Object.fromEntries([...FIRIN_HAREKET, ...BOSNA_HAREKET].map(h => [h[0], h[3]]));   // m: sandalyeye ve kasaya yakınlık; içerideki kişilerin ve ellerindekilerin çizildiği uzaklık
const E = (kiyafet, renk, ten, sac) => ({ cins: 'erkek', kiyafet, renk, ten, sac }), K = (kiyafet, renk, ten, sac) => ({ cins: 'kadin', kiyafet, renk, ten, sac });
const CALISAN = { durum: [E('hirkali', 9, 1, 0), E('hirkali', 3, 2, 1), K('kotCeketli', 0, 0, 1)], kahve: [K('tunikli', 3, 1, 1), E('hirkali', 0, 1, 1), K('tunikli', 9, 0, 2)], cay: [E('ceketli', 3, 1, 4), E('hirkali', 4, 2, 0), null] }, ONLUK = { durum: '#7d1f1a', kahve: '#2a2521', cay: '#33513c' };
const MUSTERI = [E('kapusonlu', 0, 1, 0), K('kotCeketli', 2, 0, 1), E('ogrenci', 1, 2, 0), K('tunikli', 4, 1, 1), E('montlu', 3, 1, 1), K('teyzeIlik', 3, 0, 4), E('ceketli', 0, 1, 4)], MISAFIR = E('kapusonlu', 2, 1, 0);
/** Müşteriler: [masa, sandalye, önündeki]. Masaların çoğu boştur, oyunculara yer kalır */
export const DOLU = { durum: [[1, 0, 'et'], [1, 3, 'ayran'], [3, 1, 'tavuk'], [5, 0, 'corba'], [5, 2, 'et']], kahve: [[2, 0, 'sutlu'], [2, 1, 'turk'], [5, 2, 'waffle'], [5, 3, 'sutlu'], [9, 0, 'turk'], [9, 1, 'salep'], [12, 3, 'sutlu'], [15, 1, 'turk'], [15, 2, 'sutlu'], [16, 0, 'salep']], cay: [[1, 0, 'cay'], [1, 1, 'cay'], [4, 0, 'oralet'], [4, 3, 'cay']] };
/** Günün saatine göre dolu yerlerin payı */
const kalabalik = s => s < 2 || s >= 23 ? 0.5 : s < 7.5 ? 0 : s < 11 ? 0.5 : 1;
const dunya = (u, v) => ({ x: OX + u, z: OZ + v }), yonu = (bu, bv) => atan2(bu, -bv);
/** Tezgâhta tepsinin beklediği yer: servis edilen yerin önü */
const TEZGAH_Y = { durum: 1.03, kahve: 1.115, cay: 1.03 }, tezgahta = d => ({ ...dunya(d.ver.u + d.ver.bu * 0.92, d.ver.v), y: TEZGAH_Y[d.ad] });

export class BosnaOyun {
  /** o: FirinOyun'un aldığı nesne; ayrıca saat() ve takim(): etliekmek lokantasının iç mekân dokusu */
  constructor(o) {
    this.o = o; this.ic = null; this.t = 0; this.i = -1; this.otur = null; this.sip = null; this.oteki = new Map(); this.bt = [40, 9, 23]; this.kisiler = {}; this.havuz = new Map(); this.geo = {}; this.dugme = ''; this.yer = null; this.pay = 0; this.kare = 0;
    const ag = o.oda.ag; ag.on('geldi', e => { const v = this._ben(); if (v) ag.olayYolla('poz', v, e.oyuncu.no); }); ag.on('olay', e => { if (e.ad === 'poz') this._gelen(e.kim, e.veri); }); ag.on('gitti', e => this.oteki.delete(e.oyuncu.no));
  }
  get cevrimici() { return this.o.oda.ag.durum === 'bagli'; }
  get mesgul() { return !!this.otur; }
  duruyor(no) { return no ? !!this.oteki.get(no)?.o : !!this.otur; }

  // ---- odadakilerle paylaşılan: nerede oturuyor, ne ısmarladı, siparişin kaçıncı saniyesi ----
  _ben() { const { otur: q, sip: s } = this; return q || s ? { ad: 'dukkan', i: (q || s).i, o: q ? [q.m, q.k] : 0, s: s ? [s.m ?? -1, s.k, s.tur, Math.round(s.T * 10) / 10] : 0 } : null; }
  _yolla() { if (this.cevrimici) this.o.oda.ag.olayYolla('poz', this._ben()); }
  _gelen(no, v) {
    const d = v?.ad === 'dukkan' && Number.isInteger(v.i) && DUKKAN[v.i]; if (!d) { this.oteki.delete(no); return; } const tam = (n, u) => Number.isInteger(n) && n >= 0 && n < u, y = { i: v.i, o: null, s: null }; if (Array.isArray(v.o) && tam(v.o[0], d.masa.length) && tam(v.o[1], d.masa[v.o[0]].kisi)) y.o = { m: v.o[0], k: v.o[1] };
    if (Array.isArray(v.s) && Object.hasOwn(MENU[d.ad], String(v.s[2])) && Number.isFinite(v.s[3]) && v.s[3] >= 0) { const m = tam(v.s[0], d.masa.length) ? v.s[0] : null; y.s = { i: v.i, m, k: tam(v.s[1], m === null ? 4 : d.masa[m].kisi) ? v.s[1] : 0, tur: v.s[2], T: v.s[3], el: no }; } this.oteki.set(no, y);
  }
  /** Öteki oyuncunun duruşu: { ad, bas, faz } ya da null */
  digerPoz(no, y) { const v = this.oteki.get(no); if (!v?.o) return null; const q = this._sandalye(v.i, v.o.m, v.o.k); return hypot(q.x - y.x, q.z - y.z) < 1 ? { ...this._oturan(v.i, v.s && v.s.m === v.o.m ? v.s : null, no), bas: q.bas } : null; }
  _oturan(i, s, tohum) { const y = s && s.m !== null && yemeAni(i, s.tur, TUR[s.tur][0], s.m, s.T); return y && !y.bekle && !y.bitti ? { ad: y.ad, faz: y.faz } : { ad: 'masada', faz: this.t + tohum * 1.7 + 0.01 }; }
  _sandalye(i, m, k) { const q = sandalyeYeri(DUKKAN[i].masa[m], k); return { ...dunya(q.u, q.v), bas: yonu(q.bu, q.bv) }; }
  /** O sandalyede müşteri ya da başka oyuncu var mı */
  /** Sandalyede oyuncu var mı: kalabalık saatte gelen müşteri onun yerine oturmaz */
  _oyuncuda(i, m, k) { const o = this.otur; if (o && o.i === i && o.m === m && o.k === k) return true; for (const v of this.oteki.values()) if (v.o && v.i === i && v.o.m === m && v.o.k === k) return true; return false; }
  _dolu(i, m, k) { const l = DOLU[DUKKAN[i].ad], n = this._musteri(i); for (let e = 0; e < n; e++) if (l[e][0] === m && l[e][1] === k) return true; for (const v of this.oteki.values()) if (v.o && v.i === i && v.o.m === m && v.o.k === k) return true; return false; }
  /** Şu an dolu olan müşteri yerleri: sıranın başından bu kadarı. Zayıf telefonda en çok altı kişi: her duruş işlemcide hesaplanır */
  _musteri(i) { const n = Math.ceil(DOLU[DUKKAN[i].ad].length * kalabalik(this.o.saat())); return sivil.kapali ? min(6, n) : n; }

  // ---- oyuncunun yaptıkları ----
  /** Kendi kişisinin duruşu (kariyer-oyun.js çizer) */
  benim() { const q = this.otur; return q ? { x: q.x, z: q.z, bas: q.bas, surat: 0, ...this._oturan(q.i, this.sip?.m === q.m ? this.sip : null, 0) } : null; }
  _oturt(y, i, m, k) { const q = this._sandalye(i, m, k), h = this.zemin(q.x, q.z), s = this.sip, d = DUKKAN[i]; y.x = q.x; y.z = q.z; y.y = y.gozY = h; y.vx = y.vz = y.vy = 0; y.yerde = true; y.bas = y.govde = q.bas; this.otur = { i, m, k, ...q }; if (s && !s.bitti && s.i === i) { if (s.m === null) { s.T = min(s.T, hazir(d.ad, s.tur)); s.m = m; s.k = k; } else if (s.m === m) s.k = k; } this._yolla(); }
  _kalk() { this.otur = null; this._yolla(); }
  _birak(mesaj) { const s = this.sip; this.sip = null; if (s && !s.bitti && mesaj) { this.o.basari(); this.o.mesaj(`${s.ad} paket yapıldı, afiyet olsun`, 4); } this._yolla(); }
  /** Yemek alındı (menüden): ad menüdeki adıdır, tok kaç dakika tok tuttuğu */
  siparis(ad, tok) {
    const i = max(0, this.i), M = MENU[DUKKAN[i].ad], tur = Object.keys(M).find(k => M[k].ad === ad) || Object.keys(M)[0], q = this.otur; this.sip = { i, m: q ? q.m : null, k: q ? q.k : 0, tur, T: 0, ad, tok, bitti: false }; this._yolla(); this.o.mesaj(q ? `${ad} söylendi, masana gelecek.` : `${ad} söylendi. Boş bir masaya otur, garson getirir.`, 4);
  }
  yap() { const f = this.is; if (!this.dugme || !f) return false; f(); return true; }
  _ismarla() { const o = this.o, B = BUFE[this.i], M = MENU[B.menu]; if (!this.cevrimici) { o.tik(); const l = Object.values(M); this.siparis(l[(this.sira_ = (this.sira_ ?? -1) + 1) % l.length].ad, 0); return; } if (!o.k.p) { o.mesaj('Önce telefondan Karataylı kartını çıkar', 3); return; } o.tik(); o.menu.ac(B); }
  _gec() { const s = this.sip; s.T = max(s.T, varis(s.i, s.tur, s.m) - KOY - 0.1); this.o.tik(); this._yolla(); }
  /** Dükkânın döşemesi; terasınki 3 cm alçaktır */
  taban(i) { return this.ic ? this.ic.y0(i) : this.o.arazi(OX, OZ) + 0.05 + DUKKAN[i].y; }
  zemin(x, z) { const u = x - OX, v = z - OZ; if (abs(u) < 80 && v < -40 && v > -95) for (const [i, d] of DUKKAN.entries()) { if (iceride(d, u, v, 0.1)) return this.taban(i); if (d.teras !== undefined && terasta(u, v)) return this.taban(i) - 0.03; } return this.o.zemin(x, z); }

  /** Her karede, çevrimdışıyken de çağrılır */
  adim(dt) {
    this.t += dt; const o = this.o, y = o.yaya(), s = this.sip; this.dugme = ''; this.is = null; this.yer = null; for (const v of this.oteki.values()) if (v.s) v.s.T = this._ilerle(v.s, dt, !!v.o && v.o.m === v.s.m); if (!y || !o.serbest() || o.binek()) { if (this.otur || s) { this.otur = null; this.sip = null; this._yolla(); } return; }
    let e = -1, uz = 25; DUKKAN.forEach((d, i) => { const q = DukkanIc.yer(d, y.x, y.z), w = d.teras !== undefined && terasta(q.u, q.v) ? 0 : q.uz; if (w < uz) { uz = w; e = i; } }); this.i = e; if (e < 0) { if (this.otur) this._kalk(); if (s) this._birak(true); return; } const d = DUKKAN[e], u = y.x - OX, v = y.z - OZ, kat = abs(y.y - this.taban(e)) < 1.2, ic = kat && (iceride(d, u, v, 0.05) || d.teras !== undefined && terasta(u, v));
    if (this.otur && hypot(y.x - this.otur.x, y.z - this.otur.z) > 0.3) this._kalk(); if (s) { s.T = this._ilerle(s, dt, !!this.otur && this.otur.m === s.m); if (s.m !== null && !s.bitti && yemeAni(s.i, s.tur, TUR[s.tur][0], s.m, s.T).bitti) { s.bitti = true; o.basari(); o.mesaj(`${s.ad} bitti, afiyet olsun.${s.tok ? ` ${s.tok} dakika boyunca işlerden fazla kazanırsın.` : ''}`, 4.5); this._yolla(); } if (s.i !== e || uz > 5) this._birak(true); }
    if (!ic || o.menu.acik) { if (ic) this.yer = BUFE[e]; return; } const kasada = hypot(u - d.al.u, v - d.al.v) < KASA_YAKIN, S = this.sip; if (this.otur || kasada) this.yer = BUFE[e];
    if (this.otur) { if (!S || S.bitti) { this.dugme = 'Sipariş ver'; this.is = () => this._ismarla(); } else if (S.m === this.otur.m && S.T < varis(S.i, S.tur, S.m) - KOY - 0.4) { this.dugme = 'Beklemeden getir'; this.is = () => this._gec(); } return; }
    let en = OTUR_YAKIN, q = null; d.masa.forEach((m, a) => { for (let k = 0; k < m.kisi; k++) { const c = sandalyeYeri(m, k), w = hypot(c.u - u, c.v - v); if (w < en && !this._dolu(e, a, k)) { en = w; q = [a, k]; } } }); if (q) { this.dugme = 'Masaya otur'; this.is = () => { o.tik(); this._oturt(y, e, ...q); }; } else if (kasada && (!S || S.bitti)) { this.dugme = 'Sipariş ver'; this.is = () => this._ismarla(); }
  }
  /** Siparişin saati: masasında oturan yoksa tezgâhta ya da masada bekler */
  _ilerle(s, dt, oturan) { const h = hazir(DUKKAN[s.i].ad, s.tur); if (s.m === null) return min(h, s.T + dt); const v = varis(s.i, s.tur, s.m) + 0.3; return !oturan && s.T >= v ? s.T : s.T + dt; }
  ust() { const s = this.sip; if (!s || s.bitti) return ''; const c = TUR[s.tur][0]; if (s.m === null || s.T < varis(s.i, s.tur, s.m)) return `${s.ad}\n${asamaAdi(DUKKAN[s.i].ad, s.tur, s.m, s.T)}`; const n = yemeAni(s.i, s.tur, c, s.m, s.T); return this.otur ? `Afiyet olsun\n${min(n.adet, n.kac + 1)}/${n.adet} ${c === 'icecek' ? 'yudum' : c === 'el' ? 'lokma' : c === 'kasik' ? 'kaşık' : 'çatal'}` : `${s.ad}\nMasada seni bekliyor`; }
  get oran() { const s = this.sip; if (!s || s.m === null || s.bitti) return -1; const v = varis(s.i, s.tur, s.m); return s.T < v ? s.T / v : -1; }

  // ---- çizim ----
  /** Havuzdan eşya: aynı anahtarla istenen aynı ağdır, bu karede istenmeyen gizlenir. tur: CIZ'deki ad, @: ne kadarı duruyor (0–4) */
  _al(tur, no) {
    const a = tur + ':' + no; let n = this.havuz.get(a); if (!n) { let g = this.geo[tur]; if (!g) { const O = new Orgu({ sabit: [0.85, 0.14, 0.05] }), [ad, k] = tur.split('@'); if (CIZ[ad]) CIZ[ad](O, k === undefined ? 1 : k / 4); else this._takim(O, ad, k); g = this.geo[tur] = O.geo(); } n = new THREE.Mesh(g, this.ic.mal); n.name = 'dukkan-esya'; n.castShadow = n.receiveShadow = false; this.kok.add(n); this.havuz.set(a, n); } n.visible = true; n.userData.kare = this.kare; return n;
  }
  /** Çalışanın üstündekiler ve elindeki bıçak */
  _takim(O, ad, k) {
    if (ad === 'kep') { O.silindir(0, 0, 0, 0.06, 0.1, 0.105, 'siva', '#26282b', { n: 12, kapak: '' }); O.silindir(0, 0, 0.06, 0.09, 0.105, 0.07, 'siva', '#26282b', { n: 12, kapak: 'u' }); return; } if (ad === 'bicak') { O.kutu(-0.004, 0.004, -0.02, 0.03, -0.42, 0, 'celik', '#c9cbca', { yok: '', bol: 9 }); O.kutu(-0.012, 0.012, -0.015, 0.02, 0, 0.12, 'ahsap', '#2b1c12', { yok: '', bol: 9 }); return; }
    const u = ad === 'gogus', n = 6, W = u ? 0.13 : 0.2, y0 = u ? -0.12 : -0.5, y1 = u ? 0.2 : 0.06, Z = u ? 0.18 : 0.2, f = (i, y) => { const s = i / n * 2 - 1; return [s * W, y, s * s * (u ? 0.03 : 0.085) - Z]; }; for (let i = 0; i < n; i++) { const m = ((i + 0.5) / n * 2 - 1) * 0.7; O.dort(f(i, y0), f(i + 1, y0), f(i + 1, y1), f(i, y1), [m, 0, -0.8], 'siva', ONLUK[k], [[i / 12, 0], [(i + 1) / 12, 0], [(i + 1) / 12, 0.3], [i / 12, 0.3]]); }
  }
  _koy(n, x, y, z, ry, rx = 0, rz = 0) { n.rotation.order = 'YXZ'; n.position.set(x, y, z); n.rotation.set(rx, ry, rz); return n; }
  /** Kişinin önü: x sol, z ileri (m) */
  _onune(P, x, z) { const fx = sin(P.bas), fz = -cos(P.bas); return [P.x + fz * x + fx * z, P.z - fx * x + fz * z]; }
  /** Kişi hedefine yürür, oraya varınca onu birebir izler */
  _kisi(no, i, q, dt) {
    const P = this.kisiler[no] ||= { i: -1, x: 0, z: 0, bas: 0, es: false }, w = dunya(q.u, q.v), b = yonu(q.bu, q.bv), dx = w.x - P.x, dz = w.z - P.z, u = hypot(dx, dz); if (P.i !== i || u > 5) { P.i = i; P.x = w.x; P.z = w.z; P.bas = b; P.es = true; P.surat = 0; } else { const x = P.x, z = P.z; if (P.es && u > 0.45) P.es = false; if (!P.es) { const a = min(u, 2.4 * dt); if (u > 0.02) { P.x += dx / u * a; P.z += dz / u * a; } if (u - a < 0.06) P.es = true; } else { P.x = w.x; P.z = w.z; } P.surat += ((dt > 0 ? hypot(P.x - x, P.z - z) / dt : 0) - P.surat) * min(1, dt * 9); P.bas += sar((P.es ? b : atan2(dx, -dz)) - P.bas) * (1 - Math.exp(-dt * 10)); } P.y = this.taban(i); P.ad = P.es ? q.ad : null; P.faz = q.faz; if (!P.ad && P.surat < 0.12) P.ad = 'onde'; return P;
  }
  /** Garson, yolunda duran oyuncunun yanından geçer */
  _yanindan(i, g, dt) { const y = this.o.yaya(), K = (this.kc ||= [])[i] ||= { u: 0, v: 0, yan: 1 }, k = y && !this.otur && (!g.ad || g.ad === 'tasiYuru') ? kacis(g, { u: y.x - OX, v: y.z - OZ }, K.yan) : null, a = 1 - Math.exp(-dt * 9); if (k) K.yan = k.yan; K.u += ((k ? k.u : 0) - K.u) * a; K.v += ((k ? k.v : 0) - K.v) * a; return abs(K.u) + abs(K.v) < 0.004 ? g : { ...g, u: g.u + K.u, v: g.v + K.v }; }
  /** Önlük ve kep: kişinin iskeletine takılır */
  _kiyafet(no, P, d, kep) {
    const B = sivil.bas?.bedenler?.[0]; const sd = sivil.kapali, k0 = sd ? SADE_M : 1; if (!B && !sd) return; const f = DURUS[P.ad], I = sd ? f ? sadeHesap(P.ad, P.faz) : SADE_DIK : iskelet(B.P, f ? f(P.faz) : { ...DURUS.tasiDur(0), egim: [0, 0, 0.02, 0.02, 0.03], el: [0.23, -0.12, 0.03], yuz: 0 }), M4 = this.m4 ||= new THREE.Matrix4(), T4 = this.t4 ||= new THREE.Matrix4(), tak = (n, k, dy, dz) => { const [R, J] = I[k]; T4.makeRotationY(PI - P.bas).setPosition(P.x, P.y + 0.02 + k0, P.z).multiply(M4.makeScale(k0, k0, k0)); M4.set(R[0], R[1], R[2], J[0], R[3], R[4], R[5], J[1], R[6], R[7], R[8], J[2], 0, 0, 0, 1); T4.multiply(M4).multiply(M4.makeTranslation(0, dy, dz)); n.matrixAutoUpdate = false; n.matrix.copy(T4); n.matrixWorldNeedsUpdate = true; };
    if (kep) tak(this._al('kep', no), 4, 0.135, 0.005); tak(this._al('gogus@' + d.ad, no), 2, 0, 0); tak(this._al('etek@' + d.ad, no), 0, 0, sd ? 0.06 : 0);
  }
  /** Masadaki yiyecek içecek. P: oturanın yeri ve yönü; h: masanın üstü; kalan 0–1; a: yeme anı (yoksa elde değil); el: tepsiden inerken [x, z, y] ve oranı */
  _onunde(P, h, tur, kalan, a, no, el = null) {
    const [cesit, altlik] = TUR[tur], ice = cesit === 'icecek', n = Math.ceil(kir(kalan) * 4), ad = `${tur === 'tavuk' || tur === 'et' ? 'durum' : tur}@${n}`, g = -P.bas, [X, Z] = this._onune(P, ice ? -0.1 : 0, 0.53), k = el ? el[3] : 1, x = el ? el[0] + (X - el[0]) * k : X, z = el ? el[1] + (Z - el[1]) * k : Z, y = el ? el[2] + (h - el[2]) * k + 0.1 * sin(PI * k) : h, alt = altlik === 'altlikTabak' ? 0.012 : altlik ? 0.006 : 0; if (altlik) this._koy(this._al(altlik, no), x, y, z, g);
    if (ad.startsWith('durum') && k >= 1) { const [a1, b1] = this._onune(P, -0.2, 0.62); this._koy(this._al('tursu', no), a1, h, b1, g); } const f = a?.faz;
    if (ice) { if (a && yudumElde(f)) { const e = sivil.kapali ? sadeSag('yudum', f) : yudumEl(f), q = this._onune(P, -e[0], e[2] + 0.07); this._koy(this._al(ad, no), q[0], h - 0.755 + 1 + e[1] - 0.075, q[1], g, yudumEgim(f) * 0.95); } else this._koy(this._al(ad, no), x, y + alt, z, g); return; }
    if (cesit === 'el') { if (a) { const e = sivil.kapali ? sadeSag('lokma', f) : lokmaEl(f), q = this._onune(P, 0, e[2] + 0.02), o = kir((0.37 - e[2]) / 0.1); this._koy(this._al(ad, no), q[0], h - 0.755 + 1 + e[1] + 0.02, q[1], PI - P.bas + PI / 2, 0, 0.12 + 0.3 * o); } else this._koy(this._al(ad, no), x, y + alt, z, PI - P.bas + 0.35); return; }
    this._koy(this._al(ad, no), x, y + alt, z, g); const alet = cesit; if (a) { const e = sivil.kapali ? sadeSag('yeDilim', f) : yeEl(f), q = this._onune(P, -e[0], e[2] + 0.06), t = kir((0.44 - e[2]) / 0.2); this._koy(this._al(alet, no), q[0], h - 0.755 + 1 + e[1] + 0.02, q[1], PI - P.bas + 2.5 * t); } else if (!el) { const q = this._onune(P, -0.2, 0.5); this._koy(this._al(alet, no), q[0], h + 0.004, q[1], PI - P.bas); }
  }
  _masaUstu(i, m) { const d = DUKKAN[i]; return this.taban(i) + 0.757 - (m >= (d.teras ?? 99) ? 0.03 : 0); }
  _dukkanda(i, uz, dt) {
    const d = DUKKAN[i], h = this.taban(i), Q = this.K, yakin = uz < AYRINTI, S = this.S_ ||= []; S.length = 0; if (this.sip?.i === i) S.push(this.sip); for (const v of this.oteki.values()) if (v.s && v.i === i) S.push(v.s); let P = null, G = null; for (const s of S) { const H = hazir(d.ad, s.tur); if (s.T < H) { if (!P || s.T > P.T) P = s; } else if (s.m !== null && !garsonAni(i, s.m, s.T - H).bitti && (!G || s.T < G.T)) G = s; } this.bt[i] = P ? 0 : this.bt[i] + dt;
    const [ug, gg, kg] = CALISAN[d.ad], U = this._kisi(i * 40, i, P ? ustaAni(d.ad, P.tur, P.T) : bostaAni(d.ad, this.bt[i]), dt), g = G ? garsonAni(i, G.m, G.T - hazir(d.ad, G.tur)) : garsonBos(i), W = this._kisi(i * 40 + 1, i, this._yanindan(i, g, dt), dt), y = this.y_ ||= {}, koy = (no, q, H, gor, ad, faz) => { y.x = q.x; y.z = q.z; y.y = H; y.bas = q.bas; y.surat = q.surat || 0; Q.koy(no, y, gor, ad, faz); };
    koy(i * 40, U, h, ug, U.ad, U.faz); koy(i * 40 + 1, W, h, gg, W.ad, W.faz); if (kg) koy(i * 40 + 2, { ...dunya(d.kasiyer.u, d.kasiyer.v), bas: yonu(d.kasiyer.bu, d.kasiyer.bv) }, h, kg, 'onde', 0); if (yakin) { this._kiyafet(i * 40, U, d, d.ad === 'durum'); this._kiyafet(i * 40 + 1, W, d, false); if (U.ad === 'kes') { const q = this._onune(U, -0.06, 0.48); this._koy(this._al('bicak', i), q[0], h + 1.12 + 0.1 * abs(sin(U.faz / 0.4 * PI)), q[1], -U.bas, 0.25); } }
    // tepsi ve siparişler
    const T = tezgahta(d); let no = 0; for (const s of S) { const a = 's' + i + '_' + no++, H = hazir(d.ad, s.tur); if (s.T < H - 1.1) continue; if (s.m === null || s.T < H + 0.35) { this._koy(this._al('tepsi', a), T.x, h + T.y, T.z, 0); this._onunde({ x: T.x, z: T.z + 0.53, bas: 0 }, h + T.y + 0.006, s.tur, 1, null, a, [T.x, T.z, h + T.y + 0.006, 0]); continue; }
      const q = this._sandalye(i, s.m, s.k), ust = this._masaUstu(i, s.m), Y = yemeAni(i, s.tur, TUR[s.tur][0], s.m, s.T), v = varis(i, s.tur, s.m); if (s === G && g.elde || s.T < v) { const [ex, ez] = this._onune(W, 0, 0.42), ey = h + 1.13, k = g.ad === 'servis' && s.T > v - KOY ? yum((s.T - v + KOY) / KOY) : 0; if (s === G) this._koy(this._al('tepsi', a), ex, ey, ez, 0); this._onunde(q, ust, s.tur, 1, null, a, [ex, ez, ey + 0.006, k]); } else this._onunde(q, ust, s.tur, Y.kalan, Y.bekle || Y.bitti ? null : Y, a); if (s === G && !g.elde && !g.bitti) { const [ex, ez] = this._onune(W, 0, 0.42); if (g.ad === 'servis') this._koy(this._al('tepsi', a), ex, h + 1.1, ez, 0); }
    }
    // müşteriler
    const kis = karD[0] > 0.15, n = this._musteri(i), l = DOLU[d.ad]; for (let e = 0; e < n; e++) {
      const [m, k, tur] = l[e]; if (kis && m >= (d.teras ?? 99) || this._oyuncuda(i, m, k)) continue; const q = this._sandalye(i, m, k), c = TUR[tur][0], S1 = c === 'icecek' ? YUDUM_SN : c === 'el' ? LOKMA_SN : 1.7, f = this.t + e * 3.7 + i * 11, seg = floor(f / S1), yer = c === 'icecek' ? (seg + e) % 3 === 0 : (seg + e) % 5 < 3, faz = f - seg * S1 + 0.001, kalan = 1 - (this.t / 95 + e * 0.29) % 1, ye = yer && kalan > 0.06, H = m >= (d.teras ?? 99) ? h - 0.03 : h; koy(i * 40 + 4 + e, q, H, MUSTERI[(e * 3 + i) % 7], ye ? (c === 'icecek' ? 'yudum' : c === 'el' ? 'lokma' : 'yeDilim') : 'masada', ye ? faz : f); if (uz < AYRINTI * 1.4) this._onunde(q, this._masaUstu(i, m), tur, kalan, ye ? { faz } : null, 'm' + i + '_' + e);
    }
  }
  /** Kameradan sonra, sahne çizilmeden önce */
  ciz(kam, zaman, dt) {
    const O = this.o, p = kam.position; if (!this.ic) { if (hypot(p.x - OX, p.z - OZ) > 400) return; this.ic = new DukkanIc({ sahne: O.sahne, isle: O.isle, arazi: O.arazi, hafif: O.hafif(), yonlu: 8, takim: O.takim }); this.kok = new THREE.Group(); this.kok.name = 'dukkan-esyalar'; O.sahne.add(this.kok); } this.kare++; this.ic.guncelle(p, dt); let en = 1e9, icte = false, var_ = false;
    DUKKAN.forEach((d, i) => { const q = DukkanIc.yer(d, p.x, p.z), g = this.ic.oda[i]; if (!g?.visible || q.uz > KISI || abs(p.y - this.taban(i)) > 25) return; if (q.uz < en) { en = q.uz; icte = q.uz < 0.3; } const K = this.K ||= new KariyerKisi({ sahne: O.sahne, meydan: O.meydan, isle: O.isle, zemin: (x, z) => this.zemin(x, z), sayi: 24 }); var_ = true; if (K.hazir) this._dukkanda(i, q.uz, dt); });
    if (var_ && !this.cevrimici && this.otur) { const A = O.arkadan?.(), P = A?.pilot, b = this.benim(); if (P?.grup.visible) { this.K.koy(990, { x: b.x, y: this.zemin(b.x, b.z), z: b.z, bas: b.bas, surat: 0 }, O.k.p?.gorunum || MISAFIR, b.ad, b.faz); P.grup.visible = A.leke.visible = false; } }
    if (var_ || this.kVar) this.K.bitir(zaman); this.kVar = var_; for (const n of this.havuz.values()) if (n.userData.kare !== this.kare) n.visible = false; this.pay += ((icte ? 1 : var_ ? kir((16 - en) / 10) * 0.55 : 0) - this.pay) * min(1, dt * 5); const y = O.yaya(), ben = y && en < 60 ? icte || DUKKAN.some(d => iceride(d, y.x - OX, y.z - OZ)) ? 1 : kir((14 - en) / 10) * 0.35 : 0; if (ben || this.ses) { const s = this.ses ||= new FirinSes(O.ses()); s.cit = 9; /* ocak çıtırtısı yok */ s.guncelle(dt, ben, 0); }
  }
  /** Gök ışığı yazıldıktan sonra: içerideki kişiler lambayla aydınlanır */
  isik() { if (this.pay > 0.01) { meydanIsik.value = max(meydanIsik.value, this.pay / (sivil.kapali ? 1 : max(0.3, evren[3]))); this.isikli = true; } else if (this.isikli) { this.isikli = false; meydanIsik.value = 0; } }
}
