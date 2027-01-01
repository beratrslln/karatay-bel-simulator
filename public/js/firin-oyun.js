// Etliekmek lokantasında oyun: içeri girilir, masaya oturulur, sipariş verilir; usta açar, pişirir, garson tahtayla getirir, dilim dilim yenir. Odadakiler birbirini masada yerken görür.
// Yer ve düzen firin-kural.js'te, zaman akışı firin-akis.js'te, iç mekânın çizimi firin-ic.js'tedir. Para ve tokluk sunucudadır (kariyer.mjs); burada yalnız gösterilir.
import * as THREE from 'three'; import { evren } from './atmosfer.js'; import { meydanIsik } from './insan.js'; import { KariyerKisi } from './kariyer-kisi.js'; import { sivil } from './sivil.js'; import { SADE_DIK, SADE_M, sadeHesap, sadeSag } from './sade-durus.js'; import { iskelet } from './namaz-durus.js'; import { YEMEK, FIRIN } from './mekan-kural.js';
import { DILIM, DOLU, DUZEN, LOKANTA, PISME, cerceve, dunya, enYakin, icinde, sandalyeYer, yerel, yonu } from './firin-kural.js'; import { ADIM_YOL, FIRIN_HAREKET, YE_SN, hamurYol, yeEl, yeElde } from './firin-durus.js'; import { asamaAdi, bostaAni, garsonAni, garsonBos, itme, kacis, tezgahta, ustaAni, ustaYer, varis, yemeAni } from './firin-akis.js'; import { FirinIc, cuval, ekmek, kurek, odun, tahta } from './firin-ic.js'; import { Orgu } from './firin-orgu.js'; import { FirinSes } from './firin-ses.js';
const { PI, abs, atan2, cos, hypot, max, min, sin } = Math, kir = u => max(0, min(1, u)), yum = u => { u = kir(u); return u * u * (3 - 2 * u); }, sar = a => atan2(sin(a), cos(a));
const OTUR_YAKIN = 1.25, KASA_YAKIN = 1.7, KISI = 42, BOS = 0.45;   // m: sandalyeye ve kasaya yakınlık, içerideki kişilerin çizildiği uzaklık; kullanılmayan kürek fırının yanına dayanır (DIK: eğimi)
const DURUS = Object.fromEntries(FIRIN_HAREKET.map(h => [h[0], h[3]]));
const USTA = { cins: 'erkek', kiyafet: 'hirkali', renk: 9, ten: 1, sac: 0 }, GARSON = { cins: 'erkek', kiyafet: 'hirkali', renk: 3, ten: 2, sac: 1 }, KASIYER = { cins: 'kadin', kiyafet: 'kotCeketli', renk: 0, ten: 0, sac: 1 };
const MUSTERI = [{ cins: 'erkek', kiyafet: 'montlu', renk: 1, ten: 1, sac: 0 }, { cins: 'kadin', kiyafet: 'tunikli', renk: 2, ten: 0, sac: 1 }, { cins: 'erkek', kiyafet: 'kapusonlu', renk: 0, ten: 2, sac: 0 }, { cins: 'kadin', kiyafet: 'mantolu', renk: 4, ten: 1, sac: 1 }, { cins: 'erkek', kiyafet: 'ceketli', renk: 3, ten: 1, sac: 4 }], MISAFIR = { cins: 'erkek', kiyafet: 'kapusonlu', renk: 2, ten: 1, sac: 0 };
const ELDE = { un: 'cuval', odunAl: 'odun', tahta: 'tahta' }, ONLUK = '#6e1f22';

export class FirinOyun {
  /** o: { k: Kariyer, oda, sahne, meydan, isle, zemin(x, z), arazi(x, z), hafif(), yaya(), binek(), serbest(), arkadan(), ses(), mesaj, tik(), basari(), menu } */
  constructor(o) {
    this.o = o; this.ic = null; this.ses = null; this.t = 0; this.i = -1; this.otur = null; this.sip = null; this.elde = null; this.oteki = new Map(); this.bt = 0; this.gt = 0; this.kisiler = {}; this.havuz = new Map(); this.birakilan = []; this.dugme = ''; this.yer = null; this.yolE = 0; this.pay = 0;
    const ag = o.oda.ag; ag.on('geldi', e => { const v = this._ben(); if (v) ag.olayYolla('poz', v, e.oyuncu.no); }); ag.on('olay', e => { if (e.ad === 'poz') this._gelen(e.kim, e.veri); }); ag.on('gitti', e => this.oteki.delete(e.oyuncu.no));
  }
  get cevrimici() { return this.o.oda.ag.durum === 'bagli'; }
  /** Kişinin arkadan görünmesi gereken anlar */
  get mesgul() { return !!this.otur || !!this.elde; }
  duruyor(no) { return no ? !!this.oteki.get(no)?.o : !!this.otur; }

  // ---- odadakilerle paylaşılan: nerede oturuyor, ne ısmarladı, elinde ne var ----
  _ben() { const { otur: q, sip: s, elde: e } = this; return q || s || e ? { ad: 'firin', i: (q || s)?.i ?? this.i, o: q ? [q.m, q.k] : 0, s: s ? [s.m ?? -1, s.k, s.tur, Math.round(s.T * 10) / 10] : 0, e: e || 0 } : null; }
  _yolla() { if (this.cevrimici) this.o.oda.ag.olayYolla('poz', this._ben()); }
  _gelen(no, v) {
    const d = v?.ad === 'firin' && Number.isInteger(v.i) && LOKANTA[v.i] && DUZEN[LOKANTA[v.i].duzen]; if (!d) { this.oteki.delete(no); return; } const tam = (n, u) => Number.isInteger(n) && n >= 0 && n < u, y = { i: v.i, o: null, s: null, e: ['cuval', 'odun', 'tahta'].includes(v.e) ? v.e : null, yol: 0 }; if (Array.isArray(v.o) && tam(v.o[0], d.masa.length) && tam(v.o[1], 4)) y.o = { i: v.i, m: v.o[0], k: v.o[1] };
    if (Array.isArray(v.s) && Object.hasOwn(YEMEK, String(v.s[2])) && Number.isFinite(v.s[3]) && v.s[3] >= 0) y.s = { i: v.i, m: tam(v.s[0], d.masa.length) ? v.s[0] : null, k: tam(v.s[1], 4) ? v.s[1] : 0, tur: v.s[2], T: v.s[3], el: no }; this.oteki.set(no, y);
  }
  /** Öteki oyuncunun duruşu: { ad, bas, faz } ya da null */
  digerPoz(no, y) {
    const v = this.oteki.get(no); if (!v) return null; if (v.o) { const L = LOKANTA[v.i], q = this._sandalye(v.i, v.o.m, v.o.k); return hypot(q.x - y.x, q.z - y.z) < 1 ? { ...this._oturan(L, v.s && v.s.m === v.o.m ? v.s : null, no), bas: q.bas } : null; } if (!v.e) return null; const d = v.x === undefined ? 0 : hypot(y.x - v.x, y.z - v.z); if (d < 2) v.yol += d; v.x = y.x; v.z = y.z; return { ...this._tasiyan(v.e, (y.surat || 0) > 0.25, v.yol), bas: y.bas };
  }
  _oturan(L, s, tohum) { const y = s && s.m !== null && yemeAni(L, s.m, s.T); return y && !y.bekle && !y.bitti ? { ad: 'yeDilim', faz: y.faz } : { ad: 'masada', faz: this.t + tohum * 1.7 + 0.01 }; }
  _tasiyan(e, yuru, yol) { return { ad: (e === 'cuval' ? 'cuval' : 'tasi') + (yuru ? 'Yuru' : 'Dur'), faz: yuru ? yol / ADIM_YOL + 0.001 : this.t }; }
  _sandalye(i, m, k) { const L = LOKANTA[i], q = sandalyeYer(DUZEN[L.duzen].masa[m], k); return { ...dunya(L, q.u, q.v), bas: yonu(L, q.bu, q.bv) }; }
  /** Oturulmuş sandalye mi: müşteri ya da başka oyuncu */
  _dolu(i, m, k) { for (const [a, l] of DOLU[LOKANTA[i].duzen]) if (a === m && l.includes(k)) return true; for (const v of this.oteki.values()) if (v.o && v.i === i && v.o.m === m && v.o.k === k) return true; return false; }

  // ---- oyuncunun yaptıkları ----
  /** Kendi kişisinin duruşu (kariyer-oyun.js çizer): { x, z, bas, ad, faz } ya da null */
  benim(y) { const q = this.otur; if (q) return { x: q.x, z: q.z, bas: q.bas, surat: 0, ...this._oturan(LOKANTA[q.i], this.sip?.m === q.m ? this.sip : null, 0) }; return this.elde && y ? { surat: 0, ...this._tasiyan(this.elde, (y.surat || 0) > 0.25, this.yolE) } : null; }
  _oturt(y, i, m, k) { const q = this._sandalye(i, m, k), h = this.taban(i); y.x = q.x; y.z = q.z; y.y = y.gozY = h; y.vx = y.vz = y.vy = 0; y.yerde = true; y.bas = y.govde = q.bas; this.otur = { i, m, k, ...q }; const s = this.sip; if (s) { if (s.i !== i || s.m !== null && s.m !== m) { if (!s.bitti && s.m === null) { s.m = m; s.k = k; } } else { if (s.m === null) s.T = min(s.T, PISME); s.m = m; s.k = k; } } this._yolla(); }
  _kalk() { this.otur = null; this._yolla(); }
  _birak(mesaj) { const s = this.sip; this.sip = null; if (s && !s.bitti && mesaj) { this.o.basari(); this.o.mesaj('Kalan etliekmeğini paket yaptılar, afiyet olsun', 4); } this._yolla(); }
  /** Yemek alındı (menüden): ad menüdeki adıdır, tok kaç dakika tok tuttuğu */
  siparis(ad, tok) {
    const tur = Object.keys(YEMEK).find(k => YEMEK[k].ad === ad) || 'etli', q = this.otur; this.sip = { i: this.i, m: q ? q.m : null, k: q ? q.k : 0, tur, T: 0, ad, tok, el: 0, bitti: false }; this._yolla(); this.o.mesaj(q ? `${ad} söylendi. Usta hamuru açıyor.` : `${ad} söylendi. Boş bir masaya otur, garson getirir.`, 4);
  }
  /** Çalışmanın karşılığı: ustanın pişirdiği tahta masaya gelir. Lokantadan çıkılmışsa false */
  ikram(ad) { if (this.i < 0) return false; const tur = Object.keys(YEMEK).find(k => YEMEK[k].ad === ad) || 'etli'; this.sip = { i: this.i, m: null, k: 0, tur, T: PISME - 4, ad, tok: 0, el: 0, bitti: false }; this._yolla(); return true; }
  yap() { const f = this.is; if (!this.dugme || !f) return false; f(); return true; }
  _ismarla() { const o = this.o; if (!this.cevrimici) { o.tik(); this.siparis(YEMEK.etli.ad, 0); return; } if (!o.k.p) { o.mesaj('Önce telefondan Karataylı kartını çıkar', 3); return; } o.tik(); o.menu.ac(FIRIN[this.i]); }
  _gec() { const s = this.sip; s.T = max(s.T, varis(LOKANTA[s.i], s.m) - 0.35); this.o.tik(); this._yolla(); }
  /** g: süren iş (kariyer): elde ne taşındığı oradan bilinir */
  is_(g) { const e = g?.meslek === 'firin' ? ELDE[g.adim[g.asama - 1]?.tur] || null : null, once = this.isA; if (g?.meslek === 'firin') { if (once && once.no === g.no && once.asama !== g.asama) this._yapildi(g.adim[once.asama]); this.isA = { no: g.no, asama: g.asama, n: g.adim.length, son: g.adim.at(-1) }; } else if (once) { if (once.asama === once.n - 1) this._yapildi(once.son); this.isA = null; } if (e !== this.elde) { this.elde = e; this.yolE = 0; this._yolla(); } }
  _yapildi(a) { const i = this.i; if (!a || i < 0) return; if (a.tur === 'siparis' && a.masa >= 0) this.birakilan.push({ i, tur: 'tahta', m: a.masa, t: 90 }); else if (a.tur === 'unBirak') this.birakilan.push({ i, tur: 'cuval', x: a.x, z: a.z, t: 60 }); else if (a.tur === 'odun') this.guclu = 9; this.ses?.tok(0.4); }
  /** İşin adımında dönülecek yön */
  isYonu(a) { const L = LOKANTA[this.i], d = L && DUZEN[L.duzen]; if (!d) return null; const p = { un: [(d.depo.u0 + d.depo.u1) / 2, (d.depo.v0 + d.depo.v1) / 2], unBirak: [d.usta.u + 0.95, d.hamur.v0], odunAl: [(d.odun.u0 + d.odun.u1) / 2, (d.odun.v0 + d.odun.v1) / 2], odun: [d.agiz.u, d.agiz.v], tahta: [d.pay.u, d.pay.v] }[a.tur] || (a.masa >= 0 ? [d.masa[a.masa].u, d.masa[a.masa].v] : null); if (!p) return null; const q = dunya(L, ...p); return atan2(q.x - a.x, a.z - q.z); }
  /** Döşemenin kotu */
  taban(i) { return this.ic ? this.ic.y0(i) : this.o.arazi(LOKANTA[i].x, LOKANTA[i].z) + 0.39; }
  /** Kişi lokantanın içinde mi */
  iceride(y) { const e = enYakin(y.x, y.z); return e.u < 30 && icinde(e.L, y.x, y.z) && Math.abs(y.y - this.taban(e.i)) < 2.5; }
  zemin(x, z) { const e = enYakin(x, z); return e.u < 30 && icinde(e.L, x, z, 0.4) ? this.taban(e.i) : this.o.zemin(x, z); }

  /** Her karede, çevrimdışıyken de çağrılır */
  adim(dt) {
    this.t += dt; const o = this.o, y = o.yaya(), s = this.sip; this.dugme = ''; this.is = null; this.yer = null; for (const v of this.oteki.values()) if (v.s) v.s.T = this._ilerle(v.s, dt, !!v.o && v.o.m === v.s.m); if (!y || !o.serbest() || o.binek()) { if (this.otur || s) { this.otur = null; this.sip = null; this._yolla(); } return; }
    const e = enYakin(y.x, y.z); this.i = e.u < 45 ? e.i : -1; if (this.i < 0) { if (this.otur) this._kalk(); if (s) this._birak(true); return; } const L = e.L, d = DUZEN[L.duzen], ic = icinde(L, y.x, y.z, 0.05); if (this.elde) { if (this.x_ !== undefined) this.yolE += min(1, hypot(y.x - this.x_, y.z - this.z_)); } this.x_ = y.x; this.z_ = y.z;
    if (this.otur && hypot(y.x - this.otur.x, y.z - this.otur.z) > 0.3) this._kalk(); if (s) { s.T = this._ilerle(s, dt, !!this.otur && this.otur.m === s.m); if (s.m !== null && !s.bitti && yemeAni(LOKANTA[s.i], s.m, s.T).bitti) { s.bitti = true; o.basari(); o.mesaj(`${s.ad} bitti, afiyet olsun.${s.tok ? ` ${s.tok} dakika boyunca işlerden fazla kazanırsın.` : ''}`, 4.5); } if (!icinde(LOKANTA[s.i], y.x, y.z, 1.6)) this._birak(true); }
    if (!ic || o.menu.acik) { if (ic) this.yer = FIRIN[this.i]; return; } const p = yerel(L, y.x, y.z), kasada = hypot(p.u - d.musteri.u, p.v - d.musteri.v) < KASA_YAKIN, S = this.sip; if (this.otur || kasada) this.yer = FIRIN[this.i];
    if (this.otur) { if (!S || S.bitti) { this.dugme = 'Sipariş ver'; this.is = () => this._ismarla(); } else if (S.m === this.otur.m && S.T < varis(L, S.m) - 0.6) { this.dugme = 'Beklemeden getir'; this.is = () => this._gec(); } return; }
    let en = OTUR_YAKIN, q = null; if (!this.elde) d.masa.forEach((m, a) => { for (let k = 0; k < 4; k++) { const c = sandalyeYer(m, k), u = hypot(c.u - p.u, c.v - p.v); if (u < en && !this._dolu(this.i, a, k)) { en = u; q = [a, k]; } } }); if (q) { this.dugme = 'Masaya otur'; this.is = () => { o.tik(); this._oturt(y, this.i, ...q); }; } else if (kasada && !this.elde && (!S || S.bitti)) { this.dugme = 'Sipariş ver'; this.is = () => this._ismarla(); }
  }
  /** Siparişin saati: masasında oturan yoksa tahta tezgâhta ya da masada bekler */
  _ilerle(s, dt, oturan) { if (s.m === null) return min(PISME, s.T + dt); const v = varis(LOKANTA[s.i], s.m) + 0.3; return !oturan && s.T >= v ? s.T : s.T + dt; }
  ust() { const s = this.sip; if (!s || s.bitti) return ''; const L = LOKANTA[s.i]; if (s.m === null || s.T < varis(L, s.m)) return `${s.ad}\n${asamaAdi(L, s.m, s.T)}`; const n = yemeAni(L, s.m, s.T); return this.otur ? `Afiyet olsun\n${Math.min(DILIM, n.yenen)}/${DILIM} dilim` : `${s.ad}\nMasada seni bekliyor`; }
  get oran() { const s = this.sip; return s && s.m !== null && !s.bitti && s.T < varis(LOKANTA[s.i], s.m) ? s.T / varis(LOKANTA[s.i], s.m) : -1; }

  // ---- çizim ----
  _ses() { return this.ses ||= new FirinSes(this.o.ses()); }
  /** Havuzdan eşya: aynı anahtarla istenen aynı ağdır, bu karede istenmeyen gizlenir */
  _al(tur, no = 0) {
    const a = tur + ':' + no; let n = this.havuz.get(a); if (!n) { const G = this.geo ||= {}; let g = G[tur]; if (!g) { const O = new Orgu({ sabit: tur === 'kurek' ? [0.6, 0.05, 0.25] : [0.85, 0.12, 0.08] }); this._cizEsya(O, tur); g = G[tur] = O.geo(); g.userData.say = g.index.count; } n = new THREE.Mesh(tur.startsWith('ye:') || tur === 'ham' ? this._dilimli(g) : g, this.ic.mal); n.name = 'firin-esya'; n.castShadow = n.receiveShadow = false; this.kok.add(n); this.havuz.set(a, n); } n.visible = true; n.userData.kare = this.kare; return n;
  }
  _dilimli(g) { const k = new THREE.BufferGeometry(); for (const a in g.attributes) k.setAttribute(a, g.attributes[a]); k.setIndex(g.index); k.boundingSphere = g.boundingSphere; k.userData.say = g.userData.say; return k; }
  _cizEsya(O, tur) {
    if (tur === 'tahta') tahta(O); else if (tur.startsWith('ye:')) ekmek(O, tur.slice(3)); else if (tur === 'ham') ekmek(O, 'ham'); else if (tur.startsWith('dilim:')) O.at(EK, 0, 0, 0, () => ekmek(O, tur.slice(6), 0, 1)); else if (tur === 'kurek') kurek(O); else if (tur === 'cuval') cuval(O); else if (tur === 'odun') for (const [y, z] of [[0, -0.07], [0.01, 0.06], [0.1, 0]]) O.at(0, y, z, 0.04 * y, () => odun(O, 0.44)); else if (tur === 'merdane') { O.cevir(p => [p[1], p[0], p[2]], n => [n[1], n[0], n[2]], () => { O.silindir(0, 0, -0.22, 0.22, 0.02, 0.02, 'ahsap', '#c9b096', { n: 8, kapak: 'ua' }); O.silindir(0, 0, -0.29, -0.22, 0.011, 0.011, 'ahsap', '#a8917c', { n: 6 }); O.silindir(0, 0, 0.22, 0.29, 0.011, 0.011, 'ahsap', '#a8917c', { n: 6 }); }); }
    else if (tur === 'hamur') { O.kutu(-0.46, 0.46, 0, 0.012, -0.075, 0.075, 'siva', '#e6dcc4', { yok: 'a', bol: 0.12 }); } else if (tur === 'bicak') { O.kutu(-0.004, 0.004, -0.11, -0.03, -0.2, 0, 'celik', '#c9cbca', { yok: '', bol: 9 }); O.kutu(-0.01, 0.01, -0.06, -0.03, 0, 0.11, 'ahsap', '#5d4130', { yok: '', bol: 9 }); }
    else if (tur === 'yan') { O.silindir(0, 0, 0, 0.12, 0.031, 0.037, 'celik', '#c08a5c', { n: 9, kapak: '' }); O.disk(0, 0.108, 0, 0.035, 1, 'yemek', '#ffffff', 9, 'ayran'); O.silindir(0.17, 0.01, 0, 0.014, 0.05, 0.08, 'mermer', '#d8d5cc', { n: 12, kapak: '' }); O.disk(0.17, 0.016, 0.01, 0.077, 1, 'yemek', '#ffffff', 12, 'salata'); }
    else if (tur === 'kep') { O.silindir(0, 0, 0, 0.075, 0.1, 0.106, 'siva', '#e9e4d8', { n: 12, kapak: '' }); O.silindir(0, 0, 0.075, 0.095, 0.106, 0.05, 'siva', '#e9e4d8', { n: 12, kapak: 'u' }); } else if (tur === 'gogus' || tur === 'etek') { const u = tur === 'gogus', n = 6, W = u ? 0.13 : 0.2, y0 = u ? -0.12 : -0.5, y1 = u ? 0.2 : 0.06, Z = u ? 0.18 : 0.2, f = (i, y) => { const s = i / n * 2 - 1; return [s * W, y, s * s * (u ? 0.03 : 0.085) - Z]; } /* tezgâhın çizim ekseni z = -v: ön taraf eksi */; for (let i = 0; i < n; i++) { const m = ((i + 0.5) / n * 2 - 1) * 0.7; O.dort(f(i, y0), f(i + 1, y0), f(i + 1, y1), f(i, y1), [m, 0, -0.8], 'siva', ONLUK, [[i / 12, 0], [(i + 1) / 12, 0], [(i + 1) / 12, 0.3], [i / 12, 0.3]]); } }
  }
  _koy(n, x, y, z, ry, sx = 1, sy = 1, sz = 1) { n.position.set(x, y, z); n.rotation.set(0, ry, 0); n.scale.set(sx, sy, sz); return n; }
  /** Yerel yönün ağ dönüşü: ağın +x ekseni oraya bakar */
  _don(L, bu, bv) { const c = cerceve(L), U = bu * L.ayna; return atan2(-(c.s[1] * U + c.d[1] * bv), c.s[0] * U + c.d[0] * bv); }
  /** Dilimleri ucundan eksilen etliekmek. ters: öbür uçtan */
  _ekmek(tur, no, yenen, ters) { const n = this._al(tur === 'ham' ? 'ham' : 'ye:' + tur, no), t = n.geometry.userData.say, b = t / 8, k = kir(yenen / 8) * 8 | 0; n.geometry.setDrawRange(ters ? 0 : k * b, (8 - k) * b); n.visible = k < 8; return n; }
  /** Kişinin önüne eşya: x sol, z ileri (m) */
  _onune(P, x, z) { const fx = sin(P.bas), fz = -cos(P.bas); return [P.x + fz * x + fx * z, P.z - fx * x + fz * z]; }
  /** Garson ayaktaki oyuncunun içinden değil yanından geçer */
  _yanindan(L, g, dt) { const y = this.o.yaya(), K = this.kc ||= { u: 0, v: 0, yan: 1 }, k = y && !this.otur && (!g.ad || g.ad === 'tasiYuru') ? kacis(g, yerel(L, y.x, y.z), K.yan) : null, a = 1 - Math.exp(-dt * 9); if (k) K.yan = k.yan; K.u += ((k ? k.u : 0) - K.u) * a; K.v += ((k ? k.v : 0) - K.v) * a; return abs(K.u) + abs(K.v) < 0.004 ? g : { ...g, u: g.u + K.u, v: g.v + K.v }; }
  /** Kişi hedefine yürür, oraya varınca onu birebir izler */
  _kisi(no, L, i, q, dt) {
    const P = this.kisiler[no] ||= { i: -1, x: 0, z: 0, bas: 0, es: false }, w = dunya(L, q.u, q.v), b = yonu(L, q.bu, q.bv), dx = w.x - P.x, dz = w.z - P.z, u = hypot(dx, dz); if (P.i !== i || u > 5) { P.i = i; P.x = w.x; P.z = w.z; P.bas = b; P.es = true; } else { if (P.es && u > 0.45) P.es = false; if (!P.es) { const a = min(u, 2.4 * dt); if (u > 0.02) { P.x += dx / u * a; P.z += dz / u * a; } if (u - a < 0.06) P.es = true; } else { P.x = w.x; P.z = w.z; } P.bas += sar((P.es ? b : atan2(dx, -dz)) - P.bas) * (1 - Math.exp(-dt * 10)); } P.y = this.taban(i); P.ad = P.es ? q.ad : null; P.faz = q.faz; return P;
  }
  /** Beyaz kep ve bordo önlük: kişinin iskeletine takılır */
  _kiyafet(no, P, kep = true) {
    const B = sivil.bas?.bedenler?.[0]; const sd = sivil.kapali, k0 = sd ? SADE_M : 1; if (!B && !sd) return; const f = DURUS[P.ad], I = sd ? f ? sadeHesap(P.ad, P.faz) : SADE_DIK : iskelet(B.P, f ? f(P.faz) : { ...DURUS.tasiDur(0), egim: [0, 0, 0.02, 0.02, 0.03], el: [0.23, -0.12, 0.03], yuz: 0 }), M4 = this.m4 ||= new THREE.Matrix4(), T4 = this.t4 ||= new THREE.Matrix4(), tak = (n, k, dy, dz) => { const [R, J] = I[k]; T4.makeRotationY(PI - P.bas).setPosition(P.x, P.y + 0.02 + k0, P.z).multiply(M4.makeScale(k0, k0, k0)); M4.set(R[0], R[1], R[2], J[0], R[3], R[4], R[5], J[1], R[6], R[7], R[8], J[2], 0, 0, 0, 1); T4.multiply(M4).multiply(M4.makeTranslation(0, dy, dz)); n.matrixAutoUpdate = false; n.matrix.copy(T4); n.matrixWorldNeedsUpdate = true; };
    if (kep) tak(this._al('kep', no), 4, 0.135, 0.005); tak(this._al('gogus', no), 2, 0, 0); tak(this._al('etek', no), 0, 0, sd ? 0.06 : 0);
  }
  _masaYeri(m, x, z) { return m.yon === 'u' ? [m.u + x, m.v + z] : [m.u + z, m.v - x]; }
  /** Masadaki sipariş: tahta, kalan dilimler, ayran ve salata */
  _masada(L, i, s, no, k = 1, el = null) {
    const m = DUZEN[L.duzen].masa[s.m], y = this.taban(i) + 0.757, yan = s.k < 2 ? 1 : -1, boyda = (s.k % 2 ? 0.33 : -0.33) * (m.yon === 'u' ? 1 : -1), z = yan * 0.21, [u, v] = this._masaYeri(m, -0.14, z), w = dunya(L, u, v), r = this._don(L, m.yon === 'u' ? 1 : 0, m.yon === 'u' ? 0 : -1), Y = yemeAni(L, s.m, s.T), x0 = el ? el[0] : w.x, z0 = el ? el[1] : w.z, X = x0 + (w.x - x0) * k, Z = z0 + (w.z - z0) * k, H = (el ? el[2] : y) + (y - (el ? el[2] : y)) * k, R = el ? el[3] + sar2(r - el[3]) * k : r, ters = boyda * (m.yon === 'u' ? L.ayna : 1) > 0; this._koy(this._al('tahta', no), X, H, Z, R); this._koy(this._ekmek(s.tur, no, Y.yenen, ters), X, H + 0.023, Z, R);
    if (k >= 1) { const [a, b] = this._masaYeri(m, boyda * 0.55, yan * 0.02), q = dunya(L, a, b); this._koy(this._al('yan', no), q.x, y, q.z, r); }
  }
  /** Oturanın elindeki dilim */
  _dilim(q, h, faz, tur, no) { if (!yeElde(faz)) return; const e = sivil.kapali ? sadeSag('yeDilim', faz) : yeEl(faz), P = { x: q.x, z: q.z, bas: q.bas }, [x, z] = this._onune(P, -e[0], e[2] + 0.09); this._koy(this._al('dilim:' + tur, no), x, h + 1 + e[1] + 0.045, z, PI - q.bas); }
  _yapilar(L, i, kam, dt) {
    const d = DUZEN[L.duzen], Y = ustaYer(L), h = this.taban(i), S = []; if (this.sip?.i === i) S.push(this.sip); for (const v of this.oteki.values()) if (v.s && v.s.i === i) S.push(v.s); let P = null, G = null; for (const s of S) { if (s.T < PISME) { if (!P || s.T > P.T) P = s; } else if (s.m !== null && s.T - PISME < 24 && (!G || s.T < G.T)) G = s; }
    // usta
    if (P) this.bt = PISME; else { this.bt += dt; if (this.isA) this.bt = tezgahta(this.bt); } const a = P ? ustaAni(L, P.T) : bostaAni(L, this.bt), tur = P ? P.tur : ['etli', 'mevlana', 'bicak'][Math.floor(this.bt / 20) % 3], U = this._kisi('usta', L, i, a, dt), pay = dunya(L, d.pay.u, d.pay.v), payR = this._don(L, d.al.bv ? 1 : 0, d.al.bv ? 0 : 1), TY = h + 0.925; this.kurekK = this.kurekK === undefined ? BOS : this.kurekK; const kh = a.ad === 'kurek' ? a.kurek : a.yer === 'el' && !a.pismis ? 0 : BOS; this.kurekK += (a.ad === 'kurek' ? 1 : min(1, dt * 7)) * (kh - this.kurekK);
    const c = cerceve(L), pal = v => dunya(L, d.agiz.u, v), pv = d.agiz.v - 0.62 + 1.34 * this.kurekK, po = pal(pv - 0.675), kr = atan2(c.d[1], -c.d[0]); { const al = a.ad === 'kurek' || a.yer === 'el' && !a.pismis && hypot(U.x - pal(d.agiz.v - 0.95).x, U.z - pal(d.agiz.v - 0.95).z) < 1.1; this.kw = kir((this.kw || 0) + (al ? 1 : -1) * dt * 2.4); const w = yum(this.kw), n = this._al('kurek'), D = dunya(L, d.raf.u1 + 0.19, d.firin.v0 - 0.4), e = 1.5 * cos(DIK); this._koy(n, D.x + c.d[0] * e + (po.x - D.x - c.d[0] * e) * w, h + 0.02 + 1.5 * sin(DIK) + (1.01 - 1.5 * sin(DIK)) * w, D.z + c.d[1] * e + (po.z - D.z - c.d[1] * e) * w, kr); n.rotation.z = -DIK * (1 - w); } const el = (z, y) => [...this._onune(U, 0, z), y, PI - U.bas];
    if (a.yer !== 'yok') { let q, r = PI - U.bas, y = h; if (a.yer === 'tezgah') { q = dunya(L, Y.hamurU, Y.hamurV); y = TY; r = this._don(L, 1, 0); } else if (a.yer === 'el') { const e = el(0.42, 0); q = { x: e[0], z: e[1] }; y = h + 1.13; } else if (a.yer === 'kurek') { q = pal(pv); y = h + 1.046; r = kr; } else if (a.yer === 'firin') { q = pal(d.agiz.v + 0.72); y = h + 1.028; r = kr; } else { q = pay; y = h + 1.085; r = payR; }
      if (a.yer === 'tahta') this._koy(this._al('tahta', 'pay'), q.x, h + 1.062, q.z, r); if (a.pismis) this._koy(this._ekmek(tur, 'usta', 0), q.x, y, q.z, r); else { this._koy(this._al('hamur'), q.x, y, q.z, r, 0.2 + 0.8 * a.hamur, 1 + 2.5 * (1 - a.hamur), 0.7 + 0.3 * a.hamur); if (a.harc > 0) { const n = this._al('ham', 'usta'), b = n.geometry.userData.say / 8; n.geometry.setDrawRange(0, Math.ceil(a.harc * 8) * b); this._koy(n, q.x, y + 0.004, q.z, r); } } }
    if (P === null && this.bt < PISME + 5 && !G && a.yer === 'yok') { this._koy(this._al('tahta', 'pay'), pay.x, h + 1.062, pay.z, payR); this._koy(this._ekmek(tur, 'usta', 0), pay.x, h + 1.085, pay.z, payR); } for (const s of S) if (s.m === null && s.T >= PISME) { this._koy(this._al('tahta', 'pay'), pay.x, h + 1.062, pay.z, payR); this._koy(this._ekmek(s.tur, 'usta', 0), pay.x, h + 1.085, pay.z, payR); }
    if (U.ad === 'hamurAc') { const e = el(hamurYol(U.faz) + 0.06, 0); this._koy(this._al('merdane'), e[0], TY + 0.035, e[1], PI - U.bas); } if (U.ad === 'kes') { const e = this._onune(U, -0.05, 0.5); this._koy(this._al('bicak'), e[0], h + 1.1 + 0.1 * abs(sin(U.faz / 0.4 * PI)) + 0.1, e[1], PI - U.bas); }
    // garson ve masalar
    if (!G) this.gt += dt; else this.gt = 0; const g = G ? garsonAni(L, G.m, G.T - PISME) : garsonBos(L, this.gt), W = this._kisi('garson', L, i, this._yanindan(L, g, dt), dt); let no = 0; for (const s of S) { no++; if (s.m === null || s.T < PISME) continue; const elde = s === G && g.elde; if (elde) { const e = [...this._onune(W, 0, 0.42), h + 1.13, PI - W.bas], yk = g.ad === 'servis' && g.faz < 0.6 && s.T - PISME > 1 ? yum(g.faz / 0.55) : 0; this._masada(L, i, s, no, yk, e); } else if (s.T >= varis(L, s.m)) this._masada(L, i, s, no); else if (s.T < PISME + 0.4) { this._koy(this._al('tahta', no), pay.x, h + 1.062, pay.z, payR); this._koy(this._ekmek(s.tur, no, 0), pay.x, h + 1.085, pay.z, payR); } }
    return { U, W, h, S };
  }
  _icerdekiler(L, i, kam, zaman, dt, u) {
    const O = this.o, K = this.K ||= new KariyerKisi({ sahne: O.sahne, meydan: O.meydan, isle: O.isle, zemin: (x, z) => this.zemin(x, z) }), d = DUZEN[L.duzen], { U, W, h } = this._yapilar(L, i, kam, dt); this.kVar = true; if (!K.hazir) { K.bitir(zaman); return; } const y = this.y_ ||= { x: 0, y: 0, z: 0, bas: 0, surat: 0 }, koy = (no, P, g, ad, faz) => { y.x = P.x; y.z = P.z; y.y = h; y.bas = P.bas; y.surat = P.surat || 0; K.koy(no, y, g, ad, faz); };
    koy(1, U, USTA, U.ad, U.faz); koy(2, W, GARSON, W.ad, W.faz); if (u < 24) { this._kiyafet(1, U); this._kiyafet(2, W, false); } const kq = { ...dunya(L, d.kasiyer.u, d.kasiyer.v), bas: yonu(L, d.kasiyer.bu, d.kasiyer.bv) }; koy(3, kq, KASIYER, 'onde', 0); let n = 0; const yalniz = !this.cevrimici && this.otur?.i === i;
    for (const [m, l] of DOLU[L.duzen]) for (const k of l) { const e = n++; if (yalniz && e === 4) continue; const q = this._sandalye(i, m, k), ye = e % 2 === 0 || this.t % 40 > 24, f = this.t + e * 2.3 + 1; koy(4 + e, q, MUSTERI[(e + i) % 5], ye ? 'yeDilim' : 'masada', f); if (ye && u < 16) this._dilim(q, h, f, ['etli', 'mevlana', 'peynirli'][e % 3], 'm' + e); }
    if (yalniz) { const A = O.arkadan?.(), P = A?.pilot, b = this.benim(null); if (P?.grup.visible) { K.koy(8, { x: b.x, y: h, z: b.z, bas: b.bas, surat: 0 }, O.k.p?.gorunum || MISAFIR, b.ad, b.faz); P.grup.visible = A.leke.visible = false; } } K.bitir(zaman);
  }
  /** Kameradan sonra, sahne çizilmeden önce */
  ciz(kam, zaman, dt) {
    const O = this.o, p = kam.position; if (!this.ic) { this.ic = new FirinIc({ sahne: O.sahne, isle: O.isle, arazi: O.arazi, hafif: O.hafif(), yonlu: 8 }); this.kok = new THREE.Group(); this.kok.name = 'firin-esyalar'; O.sahne.add(this.kok); } this.kare = (this.kare || 0) + 1; const y = O.yaya(), l = this.yk_ ||= []; l.length = 0; if (y) l.push(y); if (O.oda.acik) for (const o of O.oda.liste) if (o.yaya) l.push(o.yaya); for (const no of ['garson']) if (this.kisiler[no]) l.push(this.kisiler[no]);
    this.guclu = max(0, (this.guclu || 0) - dt); this.ic.guclu = min(1, this.guclu / 3); this.ic.guncelle(p, dt, l); const i = this.ic.no, L = LOKANTA[i], hz = !!this.ic.oda && this.ic.oda.visible, u = L ? hypot(L.x - p.x, L.z - p.z) : 1e9; for (const b of this.birakilan) b.t -= dt; if (this.birakilan.length && this.birakilan[0].t < 0) this.birakilan.shift(); const icte = L && u < 40 && icinde(L, p.x, p.z, 0.3); this.pay += ((icte ? 1 : L && hz ? kir((16 - u) / 10) * 0.55 : 0) - this.pay) * min(1, dt * 5);
    if (hz && u < KISI) { this._icerdekiler(L, i, kam, zaman, dt, u); this._elde(L, i, u); if (y && !this.otur && !O.binek() && O.serbest()) for (const no of ['usta', 'garson']) { const e = itme(y, this.kisiler[no], dt); if (e) { y.x += e.x; y.z += e.z; } } /* duvarı ve tezgâhı yürüyüşün kendi çarpışması tutar */ } else if (this.kVar) { this.kVar = false; this.K.bitir(zaman); } for (const n of this.havuz.values()) if (n.userData.kare !== this.kare) n.visible = false; if (L || this.ses) { const d = L && DUZEN[L.duzen], a = L ? dunya(L, d.agiz.u, d.agiz.v) : null, yakin = L && y ? y : p; this._ses().guncelle(dt, L && u < 60 ? icte || y && icinde(L, y.x, y.z) ? 1 : kir((12 - u) / 10) * 0.3 : 0, a ? kir(1.15 - hypot(a.x - yakin.x, a.z - yakin.z) / 9) : 0); }
  }
  _elde(L, i, u) {
    const h = this.taban(i), ben = this.o.yaya(), l = this.eL ||= []; l.length = 0; if (this.elde && ben) l.push([this.elde, { x: ben.x, y: ben.gozY, z: ben.z, bas: ben.govde ?? ben.bas }, 'b']); if (this.oteki.size) for (const o of this.o.oda.liste) { const v = this.oteki.get(o.no); if (v?.e && o.yaya) l.push([v.e, o.yaya, 'o' + o.no]); if (v?.o && v.s && v.i === i) { const y = yemeAni(L, v.s.m ?? 0, v.s.T); if (v.s.m === v.o.m && !y.bekle && !y.bitti) this._dilim(this._sandalye(i, v.o.m, v.o.k), h, y.faz, v.s.tur, 'o' + o.no); } }
    const s = this.sip, q = this.otur; if (q && s && s.m === q.m && q.i === i) { const y = yemeAni(L, s.m, s.T); if (!y.bekle && !y.bitti) this._dilim(q, h, y.faz, s.tur, 'b'); const f = y.bekle || y.bitti ? 0 : Math.floor(y.faz / YE_SN); if (f !== this.catalF) { this.catalF = f; if (f) this.ses?.catal(); } }
    for (const [e, P, no] of l) { const [x, z] = e === 'cuval' ? this._onune(P, -0.2, 0.02) : this._onune(P, 0, 0.42), r = PI - P.bas; if (e === 'cuval') { const n = this._al('cuval', no); n.position.set(x + 0.28 * -sin(P.bas), P.y + 1.62, z + 0.28 * cos(P.bas)); n.rotation.set(PI / 2, r, 0, 'YXZ'); } else if (e === 'odun') this._koy(this._al('odun', no), x, P.y + 1.17, z, r); else { this._koy(this._al('tahta', no), x, P.y + 1.13, z, r); this._koy(this._ekmek('etli', no, 0), x, P.y + 1.153, z, r); } }
    for (const [j, b] of this.birakilan.entries()) if (b.i === i) { if (b.tur === 'cuval') this._koy(this._al('cuval', 'y' + j), b.x, h, b.z, j); else this._masada(L, i, { m: b.m, k: 3, tur: 'etli', T: 0 }, 'y' + j); }
  }
  /** Gök ışığı yazıldıktan sonra: içerideki kişiler lambayla aydınlanır */
  isik() { if (this.pay > 0.01) { meydanIsik.value = max(meydanIsik.value, this.pay * ISIK / (sivil.kapali ? 1 : max(0.3, evren[3]))); this.isikli = true; } else if (this.isikli) { this.isikli = false; meydanIsik.value = 0; } }
}
const DIK = 1.43, EK = 0.45 - 0.05625, ISIK = 1, sar2 = a => { a = sar(a); return abs(a) > PI / 2 ? a - PI * Math.sign(a) : a; };   // tahtanın iki ucu aynıdır: kısa yoldan döner

