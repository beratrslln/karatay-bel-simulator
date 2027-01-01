// Kariyerin oyun içindeki yanı: görevin işaretleri (halka, ışık, çöp, saksı, paket, konteyner), yanına gelince yapılan iş, kazanç yazısı, oyuncuların kişileri ve taksi bağı. Kurallar kariyer-kural.js'te, para sunucudadır.
import { ADIM } from './is-kural.js'; import * as THREE from 'three'; import { KariyerKisi } from './kariyer-kisi.js'; import { HatRota } from './otobus-durak.js'; import { ILK, ILK_TAMAM, ILK_TL, MESLEK, engel, lira } from './kariyer-kural.js'; import { MekanOyun } from './mekan-oyun.js'; import { IsOyun } from './is-oyun.js'; import { CAMI, FIRIN } from './mekan-kural.js'; import { sureKisa } from './taksi.js';
const IS = { al: ['Paketi al', 0.8, 'uzat'], birak: ['Paketi teslim et', 0.8, 'uzat'], cop: ['Çöpü topla', 1.1, 'uzat'], konteyner: ['Çöpü konteynere at', 1.4, 'uzat'], sula: ['Çiçekleri sula', 2.6, 'uzat'], un: ['Un çuvalını al', 1.4, 'egil'], unBirak: ['Unu tezgâhın yanına bırak', 1.4, 'egil'], odunAl: ['Odun al', 1.4, 'egil'], odun: ['Fırına odun at', 1.6, 'odunAt'], tahta: ['Tahtayı al', 1.1, 'servis'], siparis: ['Masaya koy', 1.1, 'servis'] };
const YAPILAN = { al: 'Paketi al', birak: 'Paketi adrese götür', cop: 'Çöpleri topla', konteyner: 'Çöpleri konteynere at', sula: 'Çiçekleri sula', un: 'Depodan un çuvalı al', unBirak: 'Unu hamur tezgâhına götür', odunAl: 'Odunluktan odun al', odun: 'Odunu fırına at', tahta: 'Tezgâhtan tahtayı al', siparis: 'Tahtayı masaya götür' }, YAYA = 2.8, ARABA = 12, LOKANTADA = 1.5;
const malz = (color, r = 0.85) => new THREE.MeshStandardMaterial({ color, roughness: r, metalness: 0 });
/** Görev eşyaları: küçük, az üçgenli */
function esyalar() {
  const M = { karton: malz('#a87b4a'), bant: malz('#d9c08e'), kagit: malz('#dcd8cc'), kutu: malz('#b5372e', 0.45), sise: malz('#4f8f5d', 0.3), yesil: malz('#2f6b45'), kapak: malz('#24523a'), lastik: malz('#1c1d1f'), tas: malz('#b9ad98'), toprak: malz('#4a3626'), yaprak: malz('#4c7a3a'), c1: malz('#d8434e'), c2: malz('#e9b93c'), c3: malz('#c86bb0') }, B = (x, y, z) => new THREE.BoxGeometry(x, y, z);
  const kur = l => { const g = new THREE.Group(); for (const [geo, m, x, y, z, a = 0, b = 0] of l) { const n = new THREE.Mesh(geo, M[m]); n.position.set(x, y, z); n.rotation.set(b, a, 0); n.castShadow = n.receiveShadow = true; g.add(n); } return g; };
  const paket = () => kur([[B(0.46, 0.34, 0.36), 'karton', 0, 0.17, 0], [B(0.47, 0.345, 0.07), 'bant', 0, 0.172, 0]]), top = new THREE.IcosahedronGeometry(0.1, 0), silindir = new THREE.CylinderGeometry(0.033, 0.033, 0.12, 10), sise = new THREE.CylinderGeometry(0.02, 0.04, 0.24, 9);
  const cop = i => kur([[top, 'kagit', 0.12, 0.08, 0.05, i], [top, 'kagit', -0.17, 0.07, 0.13, i * 2], [silindir, 'kutu', -0.06, 0.035, -0.14, i * 1.7, Math.PI / 2], [sise, 'sise', 0.2, 0.04, -0.1, i + 1, Math.PI / 2], [B(0.24, 0.015, 0.17), 'karton', -0.02, 0.012, 0.05, i * 0.8]]);
  const saksi = i => { const l = [[B(1.1, 0.42, 0.5), 'tas', 0, 0.21, 0], [B(1, 0.03, 0.4), 'toprak', 0, 0.425, 0]], c = new THREE.IcosahedronGeometry(0.06, 0), y = new THREE.IcosahedronGeometry(0.13, 0); for (let k = 0; k < 7; k++) { const x = -0.42 + k * 0.14, z = (k % 2 ? 1 : -1) * 0.08; l.push([y, 'yaprak', x, 0.5, z, k], [c, 'c' + ((k + i) % 3 + 1), x, 0.64, z, k]); } return kur(l); };
  const konteyner = () => kur([[B(1.15, 0.95, 0.75), 'yesil', 0, 0.62, 0], [B(1.22, 0.09, 0.82), 'kapak', 0, 1.14, 0, 0, -0.05], ...[-0.45, 0.45].flatMap(x => [-0.28, 0.28].map(z => [B(0.09, 0.15, 0.15), 'lastik', x, 0.08, z]))]);
  return { al: [paket()], cop: [0, 1, 2, 3, 4, 5].map(cop), sula: [0, 1, 2, 3, 4].map(saksi), konteyner: [konteyner()], birak: [] };
}

export class KariyerOyun {
  /** o: { k: Kariyer, oda, sahne, meydan, isle, zemin(x, z), bul(): YolBul | null, mesaj, basari(), tik(), yaya(), binek(), serbest(), telefon() } */
  constructor(o) { this.o = o; this.k = o.k; this.mekan = new MekanOyun(o.mekan); this.is = new IsOyun(o); this.is.bilet = this.mekan.bilet; this.no = 0; this.yapiyor = 0; this.bekle = 0; this.durus = null; this.hd = { v: new THREE.Vector3(), ad: '' }; this.rota = null; this.k.on((ne, v) => { if (ne === 'profil') { if (v?.bitti) { const m = this.is.bekleme; if (m) setTimeout(() => this._odendi(v.bitti), m); else this._odendi(v.bitti); } this._ilkBak(!!v?.bitti); } else if (ne === 'cagri') o.mesaj(`${v.ad} taksi çağırdı. Yeri haritada işaretli.`, 4); }); }
  get acik() { return !!this.k.p && this.o.oda.ag.durum === 'bagli' && this.o.serbest(); }
  get gorev() { return this.acik ? this.k.p.gorev : null; }
  /** Taksi: profili olan, odadayken yalnız taksiciyse yolcu alır */
  get taksiKapali() { return this.acik && (this.k.p.meslek !== 'taksi' || !!engel('taksi', this.k.p)); }
  // ---- ilk gün (kariyer-kural.js ILK) ----
  /** Sıradaki ilk gün görevinin adı; bittiyse ya da ortak şehirde değilse boş */
  get ilkGorev() { const p = this.acik && this.o.sehirde() && this.k.p; return p && !(p.ilk & ILK_TAMAM) ? ILK.find((_, i) => !(p.ilk >> i & 1))?.[0] || '' : ''; }
  _ilkBak(gec) { const p = this.k.p, e = this.ilk; this.ilk = p ? p.ilk : null; if (p && e != null && p.ilk & ILK_TAMAM && !(e & ILK_TAMAM)) setTimeout(() => { this.o.basari(); this.o.mesaj(`İlk günün tamam, ${lira(ILK_TL)} kazandın`, 5, true); }, gec ? 4300 : 300); }
  telefonAcildi() { const p = this.acik && this.o.sehirde() && this.k.p; if (p && !(p.ilk & 1)) this.k.iste('ilk', { ne: 'telefon' }).catch(() => {}); }
  /** Bir camiye ya da başka bir oyuncuya yaklaşınca keşif görevi biter */
  _kesif(dt, y) { const p = this.k.p; if (p.ilk >> 3 & 1 || !this.o.sehirde() || (this.kesT = (this.kesT || 0) - dt) > 0) return; this.kesT = 1; const yakin = (l, m) => l.some(c => Math.hypot(c.x - y.x, c.z - y.z) < m); if (yakin(CAMI, 40) || yakin(this.o.oda.liste.filter(o => o.yaya && !o.bekliyor).map(o => o.yaya), 15)) { this.kesT = 5; this.k.iste('ilk', { ne: 'kesif' }).then(() => this.o.basari(), () => {}); } }
  /** Yemek ve cami görevinde en yakın yer işaretlenir */
  get ilkHedef() {
    const g = this.gorev ? '' : this.ilkGorev, y = this.o.yaya(), l = g === 'yemek' ? FIRIN : g === 'kesif' ? CAMI : null; if (!l || !y) return null; const H = this.ih ||= { v: new THREE.Vector3(), ad: '' }; if (this.ihG === g && performance.now() < this.ihAn) return H;
    this.ihG = g; this.ihAn = performance.now() + 2000; const m = l.reduce((a, c) => Math.hypot(c.x - y.x, c.z - y.z) < Math.hypot(a.x - y.x, a.z - y.z) ? c : a); H.v.set(m.x, this.o.zemin(m.x, m.z) + 2.4, m.z); H.ad = l === FIRIN ? 'Etliekmek' : m.ad; return H;
  }
  _odendi(b) { const o = this.o; o.basari(); if (b.yemek) o.mesaj(`Eline sağlık. ${b.yemek} ustadan${this.mekan.firin.ikram(b.yemek) ? ', boş bir masaya otur' : ', afiyet olsun'}. 10 dakika boyunca işlerden fazla kazanırsın.`, 5); else o.mesaj(`+${lira(b.tl)}, ${b.xp} deneyim.${b.birlikte ? ' Arkadaşınla çalıştığın için fazladan kazandın.' : b.hizli ? ' Zamanında bitirdin.' : ''}`, 4); if (b.atladi) setTimeout(() => { o.basari(); o.mesaj(`${b.atladi}. seviye oldun`, 4, true); }, 4200); }
  /** Yanına gelinen iş: { ad } ya da null */
  _yakin() {
    const g = this.gorev, y = this.o.yaya(), b = this.o.binek(); if (!g || !y || IsOyun.bilir(g)) return null; const a = g.adim[g.asama], A = MESLEK[g.meslek].araba; if (!a || b && (!A || b.tur !== 'araba' || b.yolcu || b.surat > 1.5)) return null; return Math.hypot(a.x - y.x, a.z - y.z) < (b ? ARABA : A ? 5 : g.meslek === 'firin' ? LOKANTADA : YAYA) ? a : null;
  }
  get dugme() { return this.yapiyor || this.bekle > 0 || this.mekan.namazda ? '' : this.mekan.halayda ? this.mekan.dugme : this.yakin ? IS[this.yakin.tur][0] : this.is.dugme || (this.is.suruyor ? '' : this.mekan.dugme); }
  /** Kişinin arkadan görünmesi gereken anlar */
  get mesgul() { return this.mekan.mesgul || this.is.mesgul; }
  /** Süren işin biten payı (0…1); iş yoksa -1 */
  get oran() { const i = this.is.oran; return this.yapiyor > 0 ? 1 - this.yapiyor / this.sure : i >= 0 ? i : this.mekan.oran; }
  /** E ya da ekrandaki düğme */
  yap() { if (this.yapiyor || this.bekle > 0 || this.mekan.namazda) return false; if (!this.mekan.halayda && (this.is.suruyor || this.is.dugme && this.is.yap())) return true; if (!this.yakin || this.mekan.halayda) return this.mekan.yap(); const [, sn, d] = IS[this.yakin.tur]; this.yapiyor = this.sure = sn; this.durus = d; const f = this.gorev.meslek === 'firin' ? this.mekan.firin.isYonu(this.yakin) : null, y = this.o.yaya(); if (f !== null && y) y.govde = f; this.o.tik(); return true; }
  async _bitir() { const g = this.gorev; if (!g) return; this.bekle = 1.2; try { await this.k.iste('adim', { no: g.no, asama: g.asama }); this.o.tik(); this.bekle = 0; } catch (h) { this.o.mesaj(h.message, 3); } }
  adim(dt) {
    this.mekan.firin.is_(this.gorev); this.mekan.adim(dt); this.is.adim(dt, this.gorev, this.acik); this.bekle -= dt; const y = this.o.yaya(); if (!this.acik || !y) { this.yakin = null; this.yapiyor = 0; if (y && this.is.acik) this._rota(dt, y); else this.rota?.birak(); return; } this._kesif(dt, y); this.yakin = this._yakin(); if (this.yapiyor) { if (!this.yakin) { this.yapiyor = 0; this.durus = null; } else if ((this.yapiyor -= dt) <= 0) { this.yapiyor = 0; this.durus = null; this._bitir(); } }
    const c = this.k.cagri; if (c && Math.hypot(c.x - y.x, c.z - y.z) < 14) this.k.cagri = null;
    this._rota(dt, y);
  }
  /** Araçla gidilecek yerin yol çizgisi; hat otobüsünde güzergâhın kendisi */
  _rota(dt, y) {
    const g = this.gorev, a = this.is.acik ? this.is.rota : g && MESLEK[g.meslek].araba && this.o.binek()?.tur === 'araba' ? g.adim[g.asama] : this.k.cagri && this.o.binek()?.tur === 'araba' ? this.k.cagri : null, bul = a && this.o.bul(); if (!a) this.rota?.birak(); else if (bul) { this.rota ||= new HatRota(bul); if (this.rotaA !== a || !this.rota.n) { if (this.rotaA !== a || (this.rotaT = (this.rotaT || 0) - dt) < 0) { this.rotaA = a; this.rotaT = 3; const n = this.is.acik && this.is.hatYol(a, y); if (n) this.rota.hat(n); else this.rota.kur(y.x, y.z, a.x, a.z); } } else this.rota.adim(dt, y.x, y.z); }
  }
  get yol() { return this.rota?.n || null; }
  get hedef() { if (this.is.acik) return this.is.hedef; const g = this.gorev, a = g ? g.adim[g.asama] : this.acik ? this.k.cagri : null; if (!a) return this.mekan.bilet.yer; const v = this.hd.v; if (this.hdA !== a) { this.hdA = a; v.set(a.x, this.o.zemin(a.x, a.z) + 1.4, a.z); } this.hd.ad = g ? { al: 'Paket', birak: 'Teslim', cop: 'Çöp', konteyner: 'Konteyner', sula: 'Çiçek', un: 'Un', unBirak: 'Tezgâh', odunAl: 'Odun', odun: 'Fırın', tahta: 'Tahta', siparis: 'Masa' }[a.tur] || ADIM[a.tur]?.ad || 'İş' : a.ad; return this.hd; }
  ust() { const g = this.gorev, mk = this.mekan.ust(); if (mk) return mk; if (this.is.acik) return this.is.ust(); if (!g) { const i = ILK.findIndex(q => q[0] === this.ilkGorev); return i < 0 ? '' : `İlk gün ${i + 1}/${ILK.length}\n${ILK[i][1]}${ILK[i][0] === 'is' ? '. Telefonda Kariyer’den iş al' : ''}`; } const a = g.adim[g.asama], n = g.adim.filter(q => q.tur === a.tur).length, kac = g.adim.slice(0, g.asama).filter(q => q.tur === a.tur).length, s = this.k.kalan(); return `${MESLEK[g.meslek].ad}: ${YAPILAN[a.tur] || ADIM[a.tur]?.ust || ''}${n > 1 ? ` ${kac + 1}/${n}` : ''}\n${s > 0 ? 'Süre ' + sureKisa(s) : 'Süre bitti, işi yine de bitirebilirsin'}`; }
  _kur() {
    const o = this.o, G = this.grup = new THREE.Group(); G.name = 'kariyer-gorev'; const e = this.e = esyalar(); for (const l of Object.values(e)) for (const n of l) { n.visible = false; G.add(n); }
    const halka = this.halka = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#e9b765', transparent: true, opacity: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })); halka.renderOrder = 7;
    const isik = this.isik = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 28, 1, true).translate(0, 0.5, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { u: { value: 0.35 } }, vertexShader: 'varying float h; void main() { h = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float u; varying float h; void main() { gl_FragColor = vec4(0.91, 0.66, 0.31, u * pow(1.0 - h, 2.2)); }' })); isik.renderOrder = 8; G.add(halka, isik); G.visible = false; o.isle(G); o.sahne.add(G);
  }
  /** Oyuncular çizildikten sonra, sahne çizilmeden önce. dur: oyun duraklatıldı */
  ciz(kam, zaman, dur) { const dt = Math.min(0.1, Math.max(0, zaman - (this.zaman ?? zaman))); this.zaman = zaman; this.mekan.firin.ciz(kam, zaman, dt); this.mekan.dukkan.ciz(kam, zaman, dt); this.mekan.cami.ciz(zaman); this._kisiler(zaman, dur); this.is.ciz(kam, zaman, dt); this._esya(kam, zaman); }
  _esya(kam, zaman) {
    const g = this.gorev; if (!g || IsOyun.bilir(g) || !this.o.yaya()) { if (this.grup) this.grup.visible = false; return; } if (!this.grup) this._kur(); this.grup.visible = true; const Z = g.meslek === 'firin' ? (x, z) => this.mekan.firin.zemin(x, z) : this.o.zemin;
    if (this.gorevNo !== g.no || this.asama !== g.asama) { this.gorevNo = g.no; this.asama = g.asama; const say = {}; for (const l of Object.values(this.e)) for (const n of l) n.visible = false; g.adim.forEach((a, i) => { const j = say[a.tur] = (say[a.tur] ?? -1) + 1, n = this.e[a.tur]?.[j]; if (!n) return; n.position.set(a.x, Z(a.x, a.z), a.z); n.rotation.y = i * 1.3; if (a.tur === 'cop') n.scale.setScalar(1.5); n.visible = i >= g.asama || a.tur === 'sula'; }); }
    const a = g.adim[g.asama], y = Z(a.x, a.z), r = MESLEK[g.meslek].araba ? 3.2 : a.tur === 'cop' ? 0.75 : g.meslek === 'firin' ? 0.5 : 1.2, u = Math.hypot(a.x - kam.position.x, a.z - kam.position.z); this.halka.position.set(a.x, y + 0.04, a.z); this.halka.scale.setScalar(r * (1 + Math.sin(zaman * 3) * 0.05)); this.isik.position.set(a.x, y, a.z); this.isik.scale.set(r * 0.9, 3 + Math.min(26, u * 0.08), r * 0.9); this.isik.material.uniforms.u.value = Math.min(0.42, Math.max(0, u - 6) / 45); this.isik.visible = u > 6;
  }
  /** Şehre girişte profil ve kişi modeli gelene kadar (en çok 12 sn) pilot kıyafetli gövde gösterilmez */
  _bekle(oda, zaman) {
    const k = this.k, P = this.o.arkadan()?.pilot; if (!oda.acik || !k.p && !k.jeton || k.p && this.kisi?.hazir) { this.bekle0 = null; return; }
    this.bekle0 ??= zaman; if (P && zaman - this.bekle0 < 12) P.grup.visible = this.o.arkadan().leke.visible = false;
  }
  _kisiler(zaman, dur) {
    const O = this.o, k = this.k, oda = O.oda; this._bekle(oda, zaman); if (!oda.acik || !k.kartlar.size && !k.p) { if (this.kisi && this.var_) { this.var_ = false; this.kisi.bitir(zaman); } return; } if (dur && this.var_) { this.kisi.K.zaman.value = zaman; } this.var_ = true;
    const K = this.kisi ||= new KariyerKisi({ sahne: O.sahne, meydan: O.meydan, isle: O.isle, zemin: O.zemin }); if (!K.hazir) { K.bitir(zaman); return; } K.corap = !!this.mekan.cami.icinde;
    const ark = O.arkadan(), y = O.yaya(), P = ark?.pilot; if (k.p && y && P) { if (P.grup.visible) { const M = this.mekan; let F; if (F = M.cami.benim) K.koy(0, { ...ark.o, bas: F.bas ?? ark.o.bas, surat: 0 }, k.p.gorunum, F.ad, F.faz); else if (M.poz) K.koy(0, { ...ark.o, x: M.poz.x, z: M.poz.z, bas: M.poz.bas, surat: 0 }, k.p.gorunum, M.poz.ad, M.poz.faz); else if (!this.durus && (F = M.firin.benim(ark.o) || M.dukkan.benim() || this.is.benim(ark.o))) K.koy(0, { ...ark.o, ...F }, k.p.gorunum, F.ad, F.faz); else K.koy(0, ark.o, k.p.gorunum, this.durus || (O.telefon() ? 'telefon' : null), this.sure - this.yapiyor || 0); P.grup.visible = ark.leke.visible = false; this.kendi = true; } else if (dur && this.kendi) K.koy(0, ark.o, k.p.gorunum); else this.kendi = false; }
    for (const o of oda.liste) { const kart = k.kartlar.get(o.no), Y = kart && oda.oyuncular.olan.get(o.no); if (!Y || !o.yaya || !Y.pilot.grup.visible) continue; const q = this.mekan.cami.digerPoz(o.no, o.yaya) || this.mekan.firin.digerPoz(o.no, o.yaya) || this.mekan.digerPoz(o.no, o.yaya) || this.is.digerPoz(o.no, o.yaya); if (q ? K.koy(o.no, { x: o.yaya.x, y: o.yaya.y, z: o.yaya.z, bas: q.bas, surat: 0 }, kart.gorunum, q.ad, q.faz) : K.koy(o.no, o.yaya, kart.gorunum)) Y.pilot.grup.visible = Y.leke.visible = false; } K.bitir(zaman);
  }
  // ---- taksi (taksi.js) ----
  bindi(is) { if (!this.acik) return; this.k.iste('taksiBin', { x: is.p.yx, z: is.p.yz, acele: is.son !== null }).catch(h => this.o.mesaj(h.message, 3)); }
  /** Ücreti sunucu yazdıysa true: taksinin kendi kazanç yazısı çıkmaz */
  vardi(s) { if (!this.acik) return false; this.k.iste('taksiVar', { puan: s.puan, gec: s.gec }).catch(h => this.o.mesaj(h.message, 3)); return true; }
}
