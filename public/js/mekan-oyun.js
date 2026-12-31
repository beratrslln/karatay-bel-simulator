// Online şehrin mekânları oyunda: cami avlusundaki seccadeler, vakit gelince toplanan cemaat ve namaz; etliekmek fırını, ustası ve menüsü. Yalnız oyuncuya en yakın mekân çizilir.
import * as THREE from 'three'; import { evren } from './atmosfer.js'; import { KariyerKisi } from './kariyer-kisi.js'; import { CAMI, CEMAAT, DURAK_YER, FIRIN, HALAY, HALAY_KISI, HALAY_SN, KIBLE, MASA, MEKAN, SAF, VAKIT_AD, halayVar, halayYeri, namazVakti, safYeri, sandalye } from './mekan-kural.js'; import { HALAY_SURE, halayYol } from './halay-durus.js'; import { GUN_MS } from './gun-akis.js'; import { SURE, durus } from './namaz-durus.js';
const CIZILEN = MEKAN.filter(m => m.tur === 'namaz' || m.tur === 'firin'), YAKINLIK = { namaz: 5.5, firin: 3.4, bufe: 3.4, durak: 6, halay: 8.5 };   // m: düğmenin çıktığı uzaklık. Büfeyi, masaları ve halayı bosna.js çizer
const SAAT_SN = GUN_MS / 24000, GOR = 260, KISI = 85, BEKLE = 45, KATIL = 14, YOL = 11;   // sn: bir oyun saati; m: mekânın, kişilerin görünmesi; sn: cemaat bu kadar yakınsa beklenir, namaza bu kadar geç katılınır; m: cemaatin yürüyerek geldiği yol
const CEMAAT_KISI = [['hirkali', 4, 1, 4], ['montlu', 3, 0, 0], ['kapusonlu', 0, 1, 1], ['hirkali', 2, 2, 4], ['ogrenci', 1, 0, 0], ['montlu', 4, 1, 2]].map(([kiyafet, renk, ten, sac]) => ({ cins: 'erkek', kiyafet, renk, ten, sac })), USTA = { cins: 'erkek', kiyafet: 'hirkali', renk: 9, ten: 1, sac: 0 };
/** Gece kendi lambasıyla aydınlanır: ayrı ışık bütün şehrin gölgelendiricisini ağırlaştırırdı, malzemenin kendisi parlar. gece: 0–1 */
const lamba = (M, gece) => { for (const m of M) m.emissiveIntensity = gece * (m.userData.lamba ?? 0.42); };
const malz = (color, r = 0.85) => new THREE.MeshStandardMaterial({ color, roughness: r, metalness: 0, emissive: new THREE.Color(color).multiply(new THREE.Color(1, 0.8, 0.55)), emissiveIntensity: 0 });
const tuval = (w, h, ciz) => { const t = document.createElement('canvas'); t.width = w; t.height = h; ciz(t.getContext('2d'), w, h); const d = new THREE.CanvasTexture(t); d.colorSpace = THREE.SRGBColorSpace; d.anisotropy = 4; return d; };

/** Avluya serilen halı: üç saf, her kişiye bir mihrap deseni */
function haliDoku() {
  return tuval(1024, 704, (g, w, h) => {
    g.fillStyle = '#7d1f2b'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d9b36a'; g.lineWidth = 10; g.strokeRect(16, 16, w - 32, h - 32); g.lineWidth = 3; g.strokeRect(32, 32, w - 64, h - 64); const en = (w - 90) / 7, by = (h - 90) / 3;
    for (let s = 0; s < 3; s++) for (let i = 0; i < 7; i++) { const x = 45 + i * en, y = 45 + s * by; g.fillStyle = (i + s) % 2 ? '#1f5a57' : '#23415f'; g.beginPath(); g.moveTo(x + 10, y + by - 8); g.lineTo(x + 10, y + 74); g.quadraticCurveTo(x + 16, y + 42, x + en / 2, y + 16); g.quadraticCurveTo(x + en - 16, y + 42, x + en - 10, y + 74); g.lineTo(x + en - 10, y + by - 8); g.closePath(); g.fill(); g.strokeStyle = '#d9b36a'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#d9b36a'; g.beginPath(); g.arc(x + en / 2, y + 62, 7, 0, 6.3); g.fill(); for (const u of [100, 134, 168]) { g.save(); g.translate(x + en / 2, y + u); g.rotate(Math.PI / 4); g.fillRect(-7, -7, 14, 14); g.restore(); } }
  });
}
function seccadeKur() {
  const G = new THREE.Group(), geo = new THREE.PlaneGeometry(7.4, 5, 14, 10).rotateX(-Math.PI / 2), hd = haliDoku(), hali = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: hd, emissiveMap: hd, emissive: '#ffd9a0', emissiveIntensity: 0, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 })); hali.receiveShadow = true; const t = document.createElement('canvas'); t.width = 512; t.height = 256; const doku = new THREE.CanvasTexture(t); doku.colorSpace = THREE.SRGBColorSpace;
  const levha = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 0.04), [0, 0, 0, 0, 1, 1].map(i => i ? new THREE.MeshBasicMaterial({ map: doku }) : malz('#20332d'))), direk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 1.7, 10), malz('#3b3f42', 0.5)); levha.castShadow = direk.castShadow = true; G.add(hali, levha, direk); hali.material.userData.lamba = 0.3; return { G, M: [hali.material, direk.material],  geo, hali, levha, direk, t, doku };
}
/** Taş fırınlı küçük etliekmek tezgâhı; önü +z */
function tezgahKur() {
  const M = { tugla: malz('#8f4a34', 0.95), ahsap: malz('#6d4527'), tahta: malz('#b98a57', 0.7), siva: malz('#d8cdb8', 0.95), demir: malz('#33373a', 0.5), hamur: malz('#d9a860', 0.75), kiyma: malz('#7a2f1c', 0.8), kirmizi: malz('#b3262e', 0.9), beyaz: malz('#ece6d8', 0.9), odun: malz('#5d4128'), ates: new THREE.MeshBasicMaterial({ color: '#ff9a3c' }), karanlik: new THREE.MeshBasicMaterial({ color: '#140a06' }) }, G = new THREE.Group(), B = (x, y, z) => new THREE.BoxGeometry(x, y, z);
  const ek = (geo, m, x, y, z, ry = 0, rx = 0, rz = 0, olc) => { const n = new THREE.Mesh(geo, m); n.position.set(x, y, z); n.rotation.set(rx, ry, rz); if (olc) n.scale.set(...olc); n.castShadow = n.receiveShadow = true; G.add(n); return n; };
  ek(B(3.3, 2.5, 0.12), M.siva, 0, 1.25, -0.92); for (const x of [-1.62, 1.62]) { ek(B(0.1, 2.6, 0.1), M.ahsap, x, 1.3, 0.92); ek(B(0.1, 1.1, 1.75), M.ahsap, x, 0.55, 0); } ek(B(3.3, 0.95, 0.5), M.ahsap, 0, 0.475, 0.7); ek(B(3.44, 0.06, 0.62), M.tahta, 0, 0.98, 0.72);
  ek(B(1.35, 0.95, 1.05), M.tugla, 0.9, 0.475, -0.33); ek(new THREE.SphereGeometry(0.68, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.tugla, 0.9, 0.95, -0.36, 0, 0, 0, [1, 0.95, 0.8]); ek(new THREE.CylinderGeometry(0.1, 0.12, 1.5, 12), M.demir, 0.9, 2.2, -0.55); const agiz = new THREE.CircleGeometry(0.27, 20, 0, Math.PI); ek(agiz, M.karanlik, 0.9, 1.02, 0.185); ek(agiz, M.ates, 0.9, 1.02, 0.19, 0, 0, 0, [0.72, 0.5, 1]);
  const kutuk = new THREE.CylinderGeometry(0.055, 0.06, 0.5, 8); for (let i = 0; i < 9; i++) ek(kutuk, M.odun, -1.3 + (i % 3) * 0.13 + (i > 5 ? 0.03 : 0), 0.06 + Math.floor(i / 3) * 0.11, -0.5, 0, Math.PI / 2);
  for (let i = 0; i < 4; i++) { const z = 0.62 + (i % 2) * 0.2, x = -1.02 + Math.floor(i / 2) * 1.12; ek(new THREE.SphereGeometry(1, 18, 8), M.hamur, x, 1.025, z, 0.04 * (i - 1), 0, 0, [0.5, 0.018, 0.085]); ek(new THREE.SphereGeometry(1, 18, 8), M.kiyma, x, 1.032, z, 0.04 * (i - 1), 0, 0, [0.45, 0.02, 0.06]); }
  ek(B(0.32, 0.02, 0.24), M.tahta, 1.35, 1.02, 0.72); ek(new THREE.CylinderGeometry(0.045, 0.04, 0.13, 12), M.beyaz, 1.3, 1.09, 0.72); ek(new THREE.CylinderGeometry(0.045, 0.04, 0.13, 12), M.beyaz, 1.42, 1.09, 0.76);
  for (let i = 0; i < 8; i++) ek(B(0.44, 0.035, 2.3), i % 2 ? M.beyaz : M.kirmizi, -1.54 + i * 0.44, 2.62, 0.12, 0, 0.13);
  const doku = tuval(1024, 192, (g, w, h) => { g.fillStyle = '#6e1a1f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e7c987'; g.lineWidth = 8; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = '#fbf3df'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 108px Bahnschrift, "Roboto Condensed", "Arial Narrow", sans-serif'; g.fillText('ETLİEKMEK', w / 2, h / 2 + 6); }), tabela = new THREE.Mesh(B(2.7, 0.5, 0.06), [0, 0, 0, 0, 1, 1].map(i => i ? new THREE.MeshBasicMaterial({ map: doku, color: '#dcdcdc' }) : M.ahsap)); tabela.position.set(0, 2.86, 1.22); tabela.castShadow = true; G.add(tabela); const ampul = new THREE.SphereGeometry(0.045, 10, 8), am = new THREE.MeshBasicMaterial({ color: '#6b6250' }); for (let i = 0; i < 6; i++) { const n = new THREE.Mesh(ampul, am); n.position.set(-1.35 + i * 0.54, 2.38, 0.98); G.add(n); }
  return { G, ates: M.ates, am, M: Object.values(M).filter(m => m.emissive) };
}

export class MekanOyun {
  /** o: { k: Kariyer, oda, sahne, meydan, isle, zemin(x, z), yaya(), binek(), serbest(), saat(), vakitler, ezanVar(), mesaj, tik(), basari(), menu: YemekMenu } */
  constructor(o) { this.o = o; this.yakin = null; this.n = null; this.kildi = ''; this.vakit = undefined; this.yer = 0; this.yapiyor = 0; this.durus = null; this.duran = new Map(); this.pozlar = new Map(); this.t = 0; this.poz = null;
    o.oda.ag.on('geldi', e => { const no = e.oyuncu.no; if (this.poz) o.oda.ag.olayYolla('poz', { ad: this.poz.ad }, no); if (this.n) o.oda.ag.olayYolla('namaz', { f: this.n.faz }, no); });   // sonradan giren de oturanı, oynayanı, namazdakini görür
    o.oda.ag.on('olay', e => { if (e.ad === 'namaz') { const f = e.veri?.f; if (Number.isFinite(f) && f > -BEKLE - 5 && f < SURE) this.duran.set(e.kim, this.t - f); else this.duran.delete(e.kim); } else if (e.ad === 'poz') { const a = e.veri?.ad; if (a === 'halay' || a === 'sandalye') this.pozlar.set(e.kim, a); else this.pozlar.delete(e.kim); } }); o.oda.ag.on('gitti', e => { this.duran.delete(e.oyuncu.no); this.pozlar.delete(e.oyuncu.no); }); }
  get acik() { return this.o.oda.ag.durum === 'bagli' && this.o.serbest(); }
  get namazda() { return !!this.n; }
  get halayda() { return this.poz?.ad === 'halay'; }
  /** Kişinin arkadan görünmesi gereken anlar */
  get mesgul() { return !!this.n || this.yapiyor > 0 || !!this.poz; }
  /** Halayda, masada ya da namazda mı (0: ben) */
  duruyor(no) { return no ? this.pozlar.has(no) || this.fazi(no) !== null : !!this.poz || !!this.n; }
  /** Oturan ya da halay oynayan öteki oyuncu: duruş ve yön */
  digerPoz(no, y) { const ad = this.pozlar.get(no); if (!ad) return null; if (ad === 'halay') { const u = Math.hypot(y.x - HALAY.x, y.z - HALAY.z); return u > 0.5 && u < HALAY.r + 1.5 ? { ad, bas: Math.atan2(HALAY.x - y.x, y.z - HALAY.z), faz: this.o.ortak() % HALAY_SURE } : null; } const m = MASA.reduce((a, b) => Math.hypot(a.x - y.x, a.z - y.z) < Math.hypot(b.x - y.x, b.z - y.z) ? a : b); return Math.hypot(m.x - y.x, m.z - y.z) < 1.3 ? { ad, bas: Math.atan2(m.x - y.x, y.z - m.z), faz: 0 } : null; }
  _pozKoy(p) { this.poz = p; this.o.oda.ag.olayYolla('poz', p && { ad: p.ad }); }
  /** Namazdaki öteki oyuncunun hareketinin kaçıncı saniyesi; namazda değilse null */
  fazi(no) { const t = this.duran.get(no); if (t === undefined) return null; if (this.t - t > SURE) { this.duran.delete(no); return null; } return Math.max(0, this.t - t); }
  _enYakin(y, L = CIZILEN) { let en = null, u = GOR; for (const m of L) { const d = Math.hypot(m.x - y.x, m.z - y.z); if (d < u) { u = d; en = m; } } if (L === CIZILEN) this.uzak = u; return en; }
  get dugme() {
    if (this.halayda) return 'Halaydan çık'; const m = this.yakin; if (!m || this.poz || this.n || this.yapiyor || this.o.menu.acik) return ''; if (m.tur === 'firin') return 'Etliekmek ye'; if (m.tur === 'bufe') return m.dugme; if (m.tur === 'durak') return 'Tramvayla git'; if (m.tur === 'halay') return halayVar(this.o.saat(), this.o.vakitler) ? 'Halaya katıl' : ''; const v = this.v; return v && this.kildi !== v.ad ? this._cemaat() === null ? `${VAKIT_AD[v.ad]} namazını kıl` : 'Cemaate katıl' : '';
  }
  /** Cemaatle kılınacaksa namazın şu anki saniyesi (eksi: başlamasına kalan); tek başına kılınacaksa null */
  _cemaat() { const f = (this.v.gecen - CEMAAT) * SAAT_SN; return f > -BEKLE && f < KATIL ? f : null; }
  get oran() { return this.yapiyor > 0 ? 1 - this.yapiyor / this.sure : this.n && this.n.faz > 0 ? Math.min(1, this.n.faz / SURE) : -1; }
  yap() {
    if (!this.dugme) return false; const o = this.o, m = this.yakin; if (this.halayda) { o.tik(); this._pozKoy(null); return true; } if (!o.k.p) { o.mesaj('Önce telefondan Karataylı kartını çıkar', 3); return true; } o.tik(); if (m.tur === 'halay') { this._pozKoy({ ad: 'halay', i: HALAY_KISI + (o.oda.ag.no - 1) % 8, sn: 0, x: NaN, z: NaN, bas: 0, faz: 0 }); return true; } if (m.tur !== 'namaz') { o.menu.ac(m); return true; }
    const f = this._cemaat(), y = o.yaya(), i = 6 + (o.oda.ag.no - 1) % 6, q = safYeri(m, i); y.koy(q.x, q.z, KIBLE); y.govde = KIBLE; this.n = { c: m, vakit: this.v.ad, faz: f ?? 0, x: y.x, z: y.z }; o.oda.ag.olayYolla('namaz', { f: this.n.faz }); return true;
  }
  _birak(bitti) { const n = this.n; this.n = null; this.o.oda.ag.olayYolla('namaz', null); if (bitti) { this.kildi = n.vakit; this.o.basari(); this.o.mesaj('Allah kabul etsin', 3.5); } }
  /** Yemek alındı: tezgâhın önünde yenir. Kahve ve çay masada içilir, oyuncu yürüyünce kalkar */
  ye(ad, tok = 10) { const m = this.yakin, y = this.o.yaya(); if (m?.menu === 'cay' || m?.menu === 'kahve') { const s = sandalye(MASA[(this.o.oda.ag.no - 1) % 8], 0); y.koy(s.x, s.z, s.bas); y.govde = s.bas; this._pozKoy({ ad: 'sandalye', x: y.x, z: y.z, bas: s.bas, faz: 0 }); this.o.basari(); this.o.mesaj(`${ad} geldi, afiyet olsun. Yürüyünce kalkarsın.`, 4); return; } this.yapiyor = this.sure = 5; this.durus = 'bardak'; this.yenen = ad; this.tok = tok; }
  /** Bileti alınan durağa iner */
  git(i) { const d = DURAK_YER[i], y = this.o.yaya(); y.koy(d.x, d.z, y.bas); this.m = null; this.yakin = null; this.o.basari(); this.o.mesaj(`${d.kisa} durağında indin`, 3.5); }
  _pozAdim(dt, y) {
    const p = this.poz, o = this.o; if (o.binek() || Math.hypot(y.x - p.x, y.z - p.z) > (p.ad === 'halay' ? 0.03 : 0.3)) return this._pozKoy(null); if (p.ad !== 'halay') return; if (!halayVar(o.saat(), o.vakitler)) { this._pozKoy(null); o.mesaj('Halay bitti', 3); return; }
    const T = o.ortak(), q = halayYeri(p.i, halayYol(T)); Object.assign(p, q); p.faz = T % HALAY_SURE; y.x = q.x; y.z = q.z; y.y = Math.max(y.y, o.zemin(q.x, q.z)); y.govde = q.bas; const e = p.sn; p.sn += dt; if (e < HALAY_SN && p.sn >= HALAY_SN) o.k.iste('halay').then(v => { if (v.halay) { o.basari(); o.mesaj(`Halay oynadın, ${v.halay} deneyim kazandın`, 4); } }).catch(() => {});
  }
  adim(dt) {
    this.t += dt; const o = this.o, y = o.yaya(); if (!this.acik) { if (this.n) this.n = null; this.poz = null; this.yakin = this.m = null; this.yapiyor = 0; this.durus = null; this.vakit = undefined; o.menu.kapat(true); return; }
    const v = this.v = namazVakti(o.saat(), o.vakitler); if ((v?.ad || '') !== this.vakit) { const ilk = this.vakit === undefined; this.vakit = v?.ad || ''; this.kildi = ''; if (v && !ilk && v.gecen < 0.2) o.mesaj(o.ezanVar() ? `${VAKIT_AD[v.ad]} ezanı okunuyor` : `${VAKIT_AD[v.ad]} vakti girdi`, 5); }
    if (!y) { if (this.n) this._birak(false); if (this.poz) this._pozKoy(null); this.m = this.yakin = null; return; } if (!this.m || (this.yer -= dt) < 0) { this.yer = 0.5; this.m = this._enYakin(y); this.e = this._enYakin(y, MEKAN); } const m = this.m, e = this.e, u = e ? Math.hypot(e.x - y.x, e.z - y.z) : 1e9; if (this.poz) { if (Number.isNaN(this.poz.x)) { this.poz.x = y.x; this.poz.z = y.z; } this._pozAdim(dt, y); }
    if (m?.tur === 'firin') y.ucaklar.push(this._kutu(m)); this.yakin = e && !o.binek() && u < YAKINLIK[e.tur] ? e : null; if (o.menu.acik && !this.yakin) o.menu.kapat();
    if (this.n) { const n = this.n; n.faz += dt; if (o.binek() || Math.hypot(y.x - n.x, y.z - n.z) > 0.35) this._birak(false); else if (n.faz >= SURE) this._birak(true); }
    if (this.yapiyor && (this.yapiyor -= dt) <= 0) { this.yapiyor = 0; this.durus = null; o.basari(); o.mesaj(`${this.yenen} yedin, afiyet olsun. ${this.tok} dakika boyunca işlerden fazla kazanırsın.`, 4.5); }
  }
  _kutu(m) { const a = Math.PI - m.a, h = this.o.zemin(m.x, m.z); return this.k_?.m === m ? this.k_ : this.k_ = { m, x: m.x, z: m.z, cs: Math.cos(a), sn: Math.sin(a), a: 1.68, b: 1, h: h + 2.4, y0: h - 0.5 }; }
  ust() { const n = this.n; if (!n) return ''; return n.faz < 0 ? `${VAKIT_AD[n.vakit]} namazı\nCemaat ${Math.ceil(-n.faz)} sn sonra başlıyor` : `${VAKIT_AD[n.vakit]} namazı\n${durus(n.faz).ad}`; }

  // ---- çizim ----
  /** Meydandakiler halının ve tezgâhın çevresinden dolaşır. Yer ilk seçilince üstünde kalan kişi kenara alınır, yürüyenler yeni hedef seçer */
  _yolVer(m) {
    const E = this.o.meydan, G = E?.gez; if (!G || this.yolM === m) return; this.yolM = m; if (!this.uygun) { const eski = this.uygun = G.uygun; G.uygun = (x, z, k) => eski(x, z, k) && !(this.acik && this.m && this._ustunde(x, z)); }
    const a = Math.PI - (m.tur === 'namaz' ? KIBLE : m.a), c = Math.cos(a), s = Math.sin(a); for (const k of E.k) { if (!k.m || k.dis) continue; k.tx = k.tz = NaN; if (!this._ustunde(k.x, k.z)) continue; const u = (k.x - m.x) * c - (k.z - m.z) * s, d = (u < 0 ? -1 : 1) * (5.2 - Math.abs(u)); k.x += c * d; k.z -= s * d; k.sx = k.x; k.sz = k.z; }
  }
  _ustunde(x, z) { const m = this.m, n = m.tur === 'namaz', a = Math.PI - (n ? KIBLE : m.a), dx = x - m.x, dz = z - m.z; return Math.abs(dx * Math.cos(a) - dz * Math.sin(a)) < (n ? 4.5 : 2.6) && Math.abs(dx * Math.sin(a) + dz * Math.cos(a)) < (n ? 3.3 : 2.4); }
  _seccade(m) { if (this.sec) lamba(this.sec.M, evren[3]);
    const S = this.sec ||= this._ekle(seccadeKur()), Z = this.o.zemin; S.G.visible = true; if (S.m === m) return; S.m = m; const a = Math.PI - KIBLE, c = Math.cos(a), s = Math.sin(a), P = S.geo.attributes.position; S.hali.position.set(m.x, 0, m.z); S.hali.rotation.y = a + Math.PI; for (let i = 0; i < P.count; i++) { const x = -P.getX(i), z = -P.getZ(i); P.setY(i, Z(m.x + c * x + s * z, m.z - s * x + c * z) + 0.025); } P.needsUpdate = true; S.geo.computeVertexNormals(); S.geo.computeBoundingSphere();
    const lx = m.x + c * 4.1 - s * 2.3, lz = m.z - s * 4.1 - c * 2.3, y = Z(lx, lz); S.direk.position.set(lx, y + 0.85, lz); S.levha.position.set(lx, y + 1.75, lz); S.levha.rotation.y = a + Math.PI; const g = S.t.getContext('2d'); g.fillStyle = '#1f5a4a'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#e7d7a8'; g.lineWidth = 8; g.strokeRect(12, 12, 488, 232); g.fillStyle = '#fbf6e6'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 64px Bahnschrift, "Roboto Condensed", "Arial Narrow", sans-serif'; g.fillText('Namaz yeri', 256, 96); g.font = '500 38px Bahnschrift, "Roboto Condensed", "Arial Narrow", sans-serif'; g.fillText(m.ad, 256, 172, 460); S.doku.needsUpdate = true;
  }
  _ekle(S) { S.G.name = 'mekan'; this.o.isle(S.G); this.o.sahne.add(S.G); return S; }
  _tezgah(m) { const S = this.tez ||= this._ekle(tezgahKur()); S.G.visible = true; if (S.m !== m) { S.m = m; S.G.position.set(m.x, this.o.zemin(m.x, m.z), m.z); S.G.rotation.y = Math.PI - m.a; } const g = evren[3]; lamba(S.M, g); S.am.color.setRGB(0.42 + 2.2 * g, 0.38 + 1.5 * g, 0.31 + 0.7 * g); S.ates.color.setRGB(1, 0.42 + 0.1 * Math.sin(this.t * 9) + 0.05 * Math.sin(this.t * 23), 0.12); }
  ciz(zaman) {
    const m = this.acik ? this.m : null; if (this.sec) this.sec.G.visible = false; if (this.tez) this.tez.G.visible = false; if (m?.tur === 'namaz') this._seccade(m); else if (m) this._tezgah(m); if (m) this._yolVer(m); if (!m || this.uzak > KISI) { if (this.kisi && this.var_) { this.var_ = false; this.kisi.bitir(zaman); } return; }
    const O = this.o, K = this.kisi ||= new KariyerKisi({ sahne: O.sahne, meydan: O.meydan, isle: O.isle, zemin: O.zemin }); this.var_ = true; if (!K.hazir) { K.bitir(zaman); return; } const y = this.y_ ||= { x: 0, y: 0, z: 0, bas: 0, surat: 0 };
    if (m.tur === 'firin') { y.x = m.x - Math.sin(m.a) * 0.15; y.z = m.z + Math.cos(m.a) * 0.15; y.y = O.zemin(y.x, y.z); y.bas = m.a; K.koy(1, y, USTA, this.yapiyor ? 'uzat' : 'bekle'); }
    else if (this.v) {   // ezanla birlikte birer birer gelirler, namazdan sonra dağılırlar
      const f = (this.v.gecen - CEMAAT) * SAAT_SN, g = this.v.gecen * SAAT_SN, X = Math.sin(KIBLE), Z = -Math.cos(KIBLE); for (let i = 0; i < 6; i++) { const gel = g - 4 - i * 7, git = f - SURE - 3 - i * 2.5, d = Math.max(0, YOL - Math.max(0, gel) * 1.25, Math.max(0, git) * 1.25); if (gel < 0 || git > 0 && d >= YOL) continue; const q = safYeri(m, i); y.x = q.x - X * d; y.z = q.z - Z * d; y.y = O.zemin(y.x, y.z); y.bas = git > 0 ? KIBLE + Math.PI : KIBLE; y.surat = d > 0 ? 1.25 : 0; K.koy(i + 1, y, CEMAAT_KISI[i], d > 0 ? null : f >= 0 && f < SURE ? 'namaz' : 'onde', Math.max(0, f)); } }
    K.bitir(zaman);
  }
}
export { CAMI, FIRIN };
