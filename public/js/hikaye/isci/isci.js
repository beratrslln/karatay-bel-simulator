// Hikâyenin baş kişisi: sahada çalışan belediye işçisi. Yüzü gösterilmez; bere, boyunluk ve kalkık yaka başı kapatır.
//
//   await isciHazirla({ dilim: 6 });                    // isci.bin açılır, dokular boyanır (8 ms'yi aşmayan dilimlerle)
//   const isci = new Isci({ ayrinti: 0 }); sahne.add(isci.grup); isle(isci.grup);
//   isci.durus('yuru', { hiz: 1.1 }); her karede: isci.git(x, y, z, bas); isci.adim(dt);
//
// Yön: 0 kuzey (-Z), saat yönünde artar. Zaman yalnız adim(dt) ile ilerler: aynı süre aynı duruşu verir.
import * as THREE from 'three'; import { ayrinti } from '../../ortak.js'; import { iskeletKur, K, Durus, Yuruyus, durusHesapla, kalipDurus, kalemUcu, coz, elNokta, AVUC_U, AVUC_M, TABAK_U, P, Q, S, GIDEN, DURUSLAR, sikis, yum, sar, PI } from './isci-durus.js'; import { ElCozumu, dirsekYon, uzan } from './isci-el.js'; import { dokuBoya } from './isci-doku.js'; import { isciMalzeme, isciGolge } from './isci-malzeme.js'; import { cayKur, defterKur, sayfaHazirla, esyaBirak } from './isci-esya.js';
export { DURUSLAR };
let soz = null, AG = null, DOKU = null; const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ---- hazırlık ----
/** Kumaşlar ayrı iş parçacığında boyanır: oyunun karesi hiç takılmaz. İş parçacığı açılmazsa null döner, aynı iş burada dilim dilim yapılır */
const ayriBoya = is => new Promise(tamam => { let w = null; const bit = r => { w?.terminate(); tamam(r); }; try { w = new Worker(new URL('./isci-doku.js', import.meta.url), { type: 'module' }); w.onmessage = e => bit(e.data.hata ? null : e.data); w.onerror = e => { e.preventDefault?.(); bit(null); }; w.postMessage(is); } catch { bit(null); } });

/** dilim: bir seferde çalışılacak en uzun süre (ms); olcek: doku boyu (telefonda 0.5); yol: isci.bin'in adresi; veri: dosyanın içeriği elde ise; boya: false ise doku üretilmez, { renk, kabartma, ince } ise bunlar kullanılır (testler); olc(ms): her dilimin süresini alır */
export function isciHazirla({ dilim = 6, olcek = 1, yol = new URL('./isci.bin', import.meta.url), veri = null, boya = true, olc = null } = {}) {
  return soz ||= (async () => {
    let t = performance.now(); const bekle = async () => { const g = performance.now() - t; if (g < dilim) return; olc?.(g); await new Promise(c => setTimeout(c, 0)); t = performance.now(); };
    let b = veri; if (!b) { const c = await fetch(yol); if (!c.ok) throw new Error('isci.bin açılmadı: ' + c.status); b = await c.arrayBuffer(); } t = performance.now(); const n = new DataView(b).getUint32(0, true), bas = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), al = ad => { const [tur, yer, boy] = bas.alan[ad]; return new { Uint8Array, Int8Array, Uint16Array, Int16Array }[tur](b, 4 + n + yer, boy); }, N = bas.kose, g = new THREE.BufferGeometry(), oz = (ad, d, k, nor = true) => g.setAttribute(ad, new THREE.BufferAttribute(d, k, nor));
    // konum: 16 bitten metreye; normal: sekizyüzlü sıkıştırmadan açılır
    const kn = al('konum'), nr = al('normal'), kp = new Float32Array(N * 3), nm = new Int8Array(N * 4), n12 = new Int8Array(N * 4), f1 = new Int16Array(N * 4), f2 = new Int16Array(N * 4), a1 = al('fark1'), a2 = al('fark2'); for (let i = 0; i < N; i++) { for (let j = 0; j < 3; j++) { kp[i * 3 + j] = kn[i * 3 + j] / 65535 * 3 - 1; f1[i * 4 + j] = a1[i * 3 + j]; f2[i * 4 + j] = a2[i * 3 + j]; } let x = nr[i * 6] / 127, y = nr[i * 6 + 1] / 127; const z = 1 - Math.abs(x) - Math.abs(y), u = Math.max(-z, 0); x += x >= 0 ? -u : u; y += y >= 0 ? -u : u; const l = 127 / (Math.hypot(x, y, z) || 1); nm[i * 4] = Math.round(x * l); nm[i * 4 + 1] = Math.round(y * l); nm[i * 4 + 2] = Math.round(z * l); for (let j = 0; j < 4; j++) n12[i * 4 + j] = nr[i * 6 + 2 + j]; if (!(i & 4095)) await bekle(); }
    oz('position', kp, 3, false); oz('normal', nm, 4); oz('uv', al('uv').slice(), 2); oz('skinIndex', al('sk').slice(), 4, false); oz('skinWeight', al('sg').slice(), 4); oz('fark1', f1, 4); oz('fark2', f2, 4); oz('norm12', n12, 4); oz('bol', al('bol').slice(), 4); oz('ek', al('ek').slice(), 4);
    g.boundingSphere = new THREE.Sphere(V(0, 0.9, 0), 1.6); g.boundingBox = new THREE.Box3(V(-1.2, -0.4, -1.4), V(1.2, 2.2, 1.2)); await bekle();
    const ag = [0, 1, 2].map(i => { const q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(new THREE.BufferAttribute(al('i' + i).slice(), 1)); q.boundingSphere = g.boundingSphere; q.boundingBox = g.boundingBox; return q; }); ag.fark = bas.fark; await bekle();
    if (boya !== true) { DOKU = { renk: null, kabartma: null, ince: null, ...boya }; AG = ag; return ag; }
    const r = await ayriBoya({ olcek, kenar: bas.kenar }) || (t = performance.now(), await dokuBoya({ olcek, kenar: bas.kenar, bekle })), doku = (im, ad, renk) => { const d = new THREE.Texture(im); d.name = 'isci-' + ad; d.flipY = false; d.colorSpace = renk ? THREE.SRGBColorSpace : THREE.NoColorSpace; d.generateMipmaps = true; d.minFilter = THREE.LinearMipmapLinearFilter; d.anisotropy = 8; d.needsUpdate = true; return d; }, ince = new THREE.DataTexture(r.ince.veri, r.ince.n, r.ince.n); ince.wrapS = ince.wrapT = THREE.RepeatWrapping; ince.generateMipmaps = true; ince.minFilter = THREE.LinearMipmapLinearFilter; ince.magFilter = THREE.LinearFilter; ince.anisotropy = 4; ince.needsUpdate = true; ince.name = 'isci-ince';
    DOKU = { renk: doku(r.renk, 'renk', true), kabartma: doku(r.kabartma, 'kabartma', false), ince }; DOKU.kabartma.userData.kabartma = true; t = performance.now(); await sayfaHazirla(bekle); AG = ag; return ag;
  })();
}

/** Oyun dokuyu sıkıştırınca (sikistir.js) malzemeye yenisini takar ve asıl resmi kapatır; kapalı resim siyah okunur. Bu yüzden asıl doku bir daha takılmaz: sıkıştırılmışını ilk gören malzeme onu öbürlerine de verir */
function dokuEs(m) { if (!m || m.map === DOKU.renk) return; if (m.map?.isCompressedTexture) { DOKU.renk = m.map; DOKU.kabartma = m.roughnessMap; } else if (DOKU.renk?.isCompressedTexture) { m.map = DOKU.renk; m.roughnessMap = DOKU.kabartma; } }

// ---- kırışık: üç kalıp duruşuna yakınlık ----
const olcuBos = () => ({ dirsek: [0, 0], kolKalk: [0, 0], diz: [0, 0], kalca: [0, 0], govde: 0 }), KALIP = [0, 1, 2].map(n => coz(kalipDurus(new Durus(), n), iskeletKur().bones, olcuBos()));
/** Uzaklığın tersiyle ağırlık; kalıbın kendisinde tam o biçim çıkar. o: (oturan, kollar kalkık) payı */
function yakin(a, b, al, o) { let t = 0; const w = yakin.w; for (let n = 0; n < 3; n++) { const [p, q] = al(KALIP[n]), d = (a - p) ** 2 + (b - q) ** 2; w[n] = 1 / (d * d + 0.0009); t += w[n]; } o.set(w[1] / t, w[2] / t); } yakin.w = [0, 0, 0];

/** Avuç takımı: başlangıç tutulan borunun ekseni, +Y başparmağa, +Z avucun baktığı yöne */
const AVUC = [0, 1].map(i => { const s = i ? 1 : -1, o = V(...elNokta(s, 0, 0, 0)), a = V(...elNokta(s, AVUC_U, AVUC_M + 0.016, 0)).sub(o), m = V(...elNokta(s, 0, 1, 0)).sub(o).normalize(), y = V(0, 0, -1), x = V().crossVectors(y, m); return { yer: a, don: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, m)) }; });
/** Sol avuçta tabağın yeri (el kemiğinin takımında) ve kalemin dayandığı yer: başparmakla işaret parmağının arası */
const TABAK = V(...elNokta(-1, AVUC_U + TABAK_U, AVUC_M + 0.0025, 0)).sub(V(...elNokta(-1, 0, 0, 0))), KALEM = V(...elNokta(1, 0.064, 0.012, 0.047)).sub(V(...elNokta(1, 0, 0, 0))), YUK = V(0, 1, 0), YATIK = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), PI / 2);
/** Kavrayan duruşlar: hedefe yalnız yer verilmişse el, duruşun kendi tutuşunu korur */
const KAVRAR = new Set(['it', 'cek', 'tutun']), ELM = [-1, 1].map(s => V(...elNokta(s, 0, 1, 0)).sub(V(...elNokta(s, 0, 0, 0)))), BASP = V(0, 0, -1), DY = V(), DP = V();
const YAN = { sol: 0, sag: 1 }, T = V(), T2 = V(), T3 = V(), T4 = V(), QT = new THREE.Quaternion(), QE = new THREE.Quaternion();

export class Isci {
  /** ayrinti: 0 yakın (66 bin üçgen), 1 orta (15 bin), 2 uzak (3 bin). bere, atki, eldiven: örgü renkleri; yeniAg(ag): sonradan açılan ayrıntı düzeyi için (oyunda isle); esya: çay bardağı ve defter duruşuyla birlikte görünür (false: takılmaz) */
  constructor({ ayrinti = 0, bere = '#5a1714', atki = '#23262b', eldiven = '#54524c', kir = 0.4, geri = 1, yeniAg = null, kaynak = 0, esya = true } = {}) {
    if (!AG) throw new Error('önce isciHazirla() beklenmeli'); const grup = this.grup = new THREE.Group(); grup.name = 'isci'; this.iskelet = iskeletKur(); this.k = this.iskelet.bones; const D = value => ({ value });
    this.u = { oAg: D(Array.from({ length: 5 }, () => new THREE.Vector2())), oFark: D(AG.fark), oInce: D(DOKU.ince), oKir: D(kir), oIslak: D(0), oSoluk: D(1), oHiz: D(0), oGeri: D(geri), oBere: D(new THREE.Color(bere)), oAtki: D(new THREE.Color(atki)), oEldiven: D(new THREE.Color(eldiven)) };
    this.m = [null, null]; this.golge = isciGolge(this.u); this.ag = [null, null, null]; this.duzey = -1; this.yeniAg = yeniAg; this.olcu = olcuBos(); this.alet = new THREE.Object3D(); this.alet.name = 'isci-alet'; grup.add(this.k[0], this.alet); this.ozel = {}; this.avuc = AVUC.map(({ yer, don }, i) => { const o = new THREE.Object3D(); o.name = i ? 'avuc-sag' : 'avuc-sol'; o.position.copy(yer); o.quaternion.copy(don); this.k[K.el[i]].add(o); return o; });
    this.cay = esya ? cayKur() : null; this.defter = esya ? defterKur() : null; if (esya) { this.alet.add(this.cay.bardak, this.defter.grup); this.cay.tabak.position.copy(TABAK); this.cay.tabak.quaternion.copy(AVUC[0].don).multiply(YATIK); this.k[K.el[0]].add(this.cay.tabak); }
    this.yr = new Yuruyus(); this.D = new Durus(); this.Da = new Durus(); this.Db = new Durus(); this.Dk = new Durus(); this.simdi = { ad: 'dur', o: {}, t: kaynak }; this.once = null; this.gt = 1; this.gs = 0; this.hedef = [0, 1].map(() => ({ w: 0, var: false, yer: V(), avuc: null, boru: null, sik: 0.7, r: 0.016, cift: false, yas: 0, uzak: false, tur: 'poz', son: V(), kay: V(), kt: 0, izli: false })); this.elCoz = [0, 1].map(i => new ElCozumu(i)); this.egim = [0, 0]; this.x = this.y = this.z = this.bas = 0; this.ilk = true; this.hx = this.hz = 0; this.gorunum(ayrinti); this.adim(0);
  }
  /** Ayrıntı düzeyi: 0 yakın, 1 orta, 2 uzak. Bağlama dizeyi birimdir (kemikler zaten grubun ekseninde); ışın sorgusu kapalı: 66 bin üçgeni gezerdi ve three onu dünya eksenli kemikle hesaplar */
  gorunum(i) {
    i = sikis(i | 0, 0, 2); for (const m of this.m) dokuEs(m); if (i === this.duzey) return this; this.duzey = i; const um = i === 2 ? 1 : 0; let a = this.ag[i];
    if (!a) { const m = this.m[um] ||= isciMalzeme(this.u, DOKU, !!um || !!ayrinti.hafif); a = this.ag[i] = new THREE.SkinnedMesh(AG[i], m); a.name = 'isci-' + i; a.bindMode = THREE.DetachedBindMode; a.bind(this.iskelet, new THREE.Matrix4()); a.raycast = () => {}; a.castShadow = a.receiveShadow = true; a.matrixAutoUpdate = false; a.customDepthMaterial = this.golge; a.boundingSphere = AG[i].boundingSphere; a.boundingBox = AG[i].boundingBox; this.grup.add(a); this.yeniAg?.(a); }
    this.ag.forEach((q, j) => { if (q) q.visible = j === i; }); return this;
  }
  /** Ekrandaki boya göre düzey seçer. boy: işçinin ekrandaki yüksekliği (piksel) */
  boyaGore(boy) { const s = this.duzey; return this.gorunum(boy > (s === 0 ? 330 : 400) ? 0 : boy > (s === 2 ? 110 : 90) ? 1 : 2); }
  /** Duruş değiştirir. gecis: saniye; hiz: yürüyüş hızı (m/s, verilmezse git() ile ölçülür); evre: hareketin başladığı an (0…1 ya da saniye), film kesmesinde gecis: 0 ile birlikte */
  durus(ad, { gecis = 0.4, hiz, evre, ...o } = {}) {
    if (!DURUSLAR.includes(ad)) throw new Error('işçi duruşu yok: ' + ad); if (hiz != null) o.hiz = hiz; if (this.simdi.ad === ad && evre == null) { Object.assign(this.simdi.o, o); return this; }
    if (gecis > 0) { if (this.gt < 1) { this.Dk.kopya(this.D); this.once = { ad: null }; } else this.once = this.simdi; this.gt = 0; this.gs = gecis; } else { this.once = null; this.gt = 1; }
    this.simdi = { ad, o, t: 0 }; if (evre != null) { if (GIDEN.has(ad)) { this.evre = [hiz ?? 1.1, evre]; this.yr.koy(this.x, this.z, this.bas); this.yr.kur(...this.evre); this.ilk = false; } else this.simdi.t = evre * (o.sure ?? { kurek: 2.9, supur: 2.1 }[ad] ?? 1); } return this;
  }
  /** Yer ve yön. Ayaklar yere kilitli kalır; 3 metreden uzağa taşınınca (kesme) baştan basar */
  git(x, y, z, bas = this.bas) { this.x = x; this.y = y; this.z = z; this.bas = bas; return this; }
  /** Eli dünyadaki bir noktaya götürür; null bırakır. yon: avucun baktığı yön (Vector3) ya da { avuc, boru, sik, r }: boru tutulan sapın başparmağa bakan yönü, sik kavrama (0…1), r sapın yarıçapı */
  elHedef(yan, nokta, yon = null) { const h = this.hedef[YAN[yan]]; if (!nokta) { h.var = false; return this; } h.var = true; h.yas = 0; h.yer.copy(nokta); const o = yon?.isVector3 ? { avuc: yon } : yon || {}; h.avuc = o.avuc ? (h.avuc || V()).copy(o.avuc) : null; h.boru = o.boru ? (h.boru || V()).copy(o.boru) : null; h.sik = o.sik ?? 0.7; h.r = o.r ?? 0.016; h.cift = !!o.cift; return this; }
  kir(v) { this.u.oKir.value = sikis(v); return this; } islak(v) { this.u.oIslak.value = sikis(v); return this; } soluk(v) { this.u.oSoluk.value = v; return this; } geriYansit(v) { this.u.oGeri.value = v; return this; }
  /** Alet takılacak yer: 'avuc-sag', 'avuc-sol' (+Y başparmağa, +Z avuçtan dışarı), 'el-…', 'onkol-…', 'omuz-…', 'ayak-…', 'bas', 'gogus', 'sirt', 'bel', 'kok', 'alet' (kürek, süpürge, su tabancası bunun altına), 'bardak' (beli, ağzın 5 cm altı), 'bardak-agiz' (ağzının ortası: buhar), 'tabak', 'defter' (ortası, +Y sayfadan yukarı), 'kalem' (ucu) */
  kemik(ad) {
    if (ad === 'alet' || ad === 'defter' || ad === 'bardak' && !this.cay) return this.alet; const es = { bardak: this.cay?.orta, 'bardak-agiz': this.cay?.agiz, tabak: this.cay?.tabak, kalem: this.defter?.kalem }[ad]; if (es) return es; const [a, y] = ad.split('-'), i = YAN[y]; if (a === 'avuc') return this.avuc[i]; const n = { el: K.el, onkol: K.onkol, dirsek: K.dirsek, omuz: K.omuz, kalca: K.kalca, diz: K.diz, ayak: K.bilek }[a]?.[i] ?? K[a]; if (typeof n !== 'number') throw new Error('işçide böyle bir yer yok: ' + ad); return this.k[n];
  }
  /** O anda duruşun kullandığı alet yeri geçerli mi (kürek, süpürge, tabanca, bardak, defter) */
  get aletVar() { return this.D.s[S.alet] > 0.5; }
  /** Defterin sayfasına resim basar: tuval ya da resim. sayfa: 'sag' | 'sol' | 'cift'; yer: sayfanın içinde [x, y, en, boy], 0…1. null: baştaki kroki */
  defterDoku(tuval, secenek) { this.defter?.doku(tuval, secenek); return this; }
  /** Bardak ve defter duruşuyla gelir gider; geçişte yarı yolda. Kalem ucu sayfada, gövdesi başparmakla işaret parmağının arasında */
  _esya() {
    if (!this.defter) return; const y = this.gt >= 0.5 || !this.once?.ad ? this.simdi : this.once, c = y.ad === 'cay', d = y.ad === 'defter'; this.cay.bardak.visible = this.cay.tabak.visible = c; this.defter.grup.visible = d; if (!d) return;
    const k = this.defter.kalem; kalemUcu(y.t, k.position); T.copy(KALEM).applyQuaternion(this.D.q[Q.el[1]]).add(this.D.p[P.el[1]]).sub(this.alet.position).applyQuaternion(QT.copy(this.alet.quaternion).invert()).sub(k.position).normalize(); k.quaternion.setFromUnitVectors(YUK, T);
  }
  adim(dt) {
    for (const m of this.m) dokuEs(m);
    dt = Math.max(0, dt); const s = this.simdi, g = GIDEN.has(s.ad), y = this.yr; if (this.ilk || Math.hypot(this.x - y.x, this.z - y.z) > 3) { y.koy(this.x, this.z, this.bas); if (this.evre) y.kur(...this.evre); this.ilk = false; this.kes = true; } this.evre = null; const ox = y.x, oz = y.z; s.t += dt; y.ilerle(this.x, this.z, this.bas, dt, { yuru: g, hiz: s.o.hiz, yan: s.ad === 'it' || s.ad === 'cek' ? 0.1 : undefined, one: s.ad === 'it' ? -0.06 : 0 }); s.o.yuruyus = y;
    durusHesapla(s.ad, this.Da, s.t, s.o, y); if (this.gt < 1) { this.gt = Math.min(1, this.gt + dt / this.gs); const w = yum(0, 1, this.gt); let A = this.Dk; if (this.once.ad) { this.once.t += dt; this.once.o.yuruyus = y; A = durusHesapla(this.once.ad, this.Db, this.once.t, this.once.o, y); } this.D.karis(A, this.Da, w); if (A.s[S.alet] > 0.5 !== this.Da.s[S.alet] > 0.5) { const b = A.s[S.alet] > 0.5 ? A : this.Da; this.D.p[P.alet].copy(b.p[P.alet]); this.D.q[Q.alet].copy(b.q[Q.alet]); } if (this.gt >= 1) this.once = null; } else this.D.kopya(this.Da);
    const G = this.grup; G.position.set(this.x, this.y, this.z); G.rotation.set(0, -this.bas, 0); this._eller(dt); this._sinirla(dt); coz(this.D, this.k, this.olcu); this.alet.position.copy(this.D.p[P.alet]); this.alet.quaternion.copy(this.D.q[Q.alet]); this._esya();
    const o = this.olcu, A = this.u.oAg.value; for (let i = 0; i < 2; i++) { yakin(o.dirsek[i] * 0.8, o.kolKalk[i], q => [q.dirsek[i] * 0.8, q.kolKalk[i]], A[i]); yakin(o.diz[i], o.kalca[i], q => [q.diz[i], q.kalca[i]], A[2 + i]); } A[4].set((A[2].x + A[3].x) * 0.35 + (A[0].x + A[1].x) * 0.15, (A[2].y + A[3].y) * 0.35 + (A[0].y + A[1].y) * 0.15);
    // birikimli kenar yumuşatma için hareketin yönü ve hızı (goruntu.js)
    if (dt > 0) { const kh = 1 - Math.exp(-dt * 11), vx = (this.x - ox) / dt, vz = (this.z - oz) / dt; this.hx += (vx - this.hx) * kh; this.hz += (vz - this.hz) * kh; const hv = Math.hypot(this.hx, this.hz); this.u.oHiz.value = hv < 0.1 || this.kes ? 0 : 2 + (Math.round(Math.atan2(this.hz, this.hx) / 0.10471976) + 60) % 60 * 32 + Math.min(31, Math.round(hv / 1.25)); } this.kes = false; return this;
  }
  /** Eller hedefe gider: yer ve istenen yön. Yönün insana yakışanı _sinirla'da bulunur */
  _eller(dt) {
    // unutulan ya da kolun hiç yetişmeyeceği hedef bırakılır: kişi yürüyüp gidince kolu geride asılı kalmaz
    for (const [i, h] of this.hedef.entries()) { h.yas++; if (h.var) { const u = T.copy(h.yer).sub(this.grup.position).applyQuaternion(QT.copy(this.grup.quaternion).invert()).distanceTo(this.D.om[i]); h.uzak = u > 1.35 || h.yas > 4 && u > 0.8; } else h.uzak = false; }
    if (this.hedef[0].var || this.hedef[1].var || this.egim[0] || this.egim[1]) { QT.copy(this.grup.quaternion).invert(); this.D.govde(); uzan(this.D, this.hedef, (h, o) => o.copy(h.yer).sub(this.grup.position).applyQuaternion(QT), this.egim, this.kes ? 0 : dt); if (Math.abs(this.egim[0]) + Math.abs(this.egim[1]) < 1e-4) this.egim[0] = this.egim[1] = 0; }
    for (let i = 0; i < 2; i++) {
      const h = this.hedef[i]; h.w = sikis(h.w + (h.var && !h.uzak ? dt : -dt) / 0.35); if (h.w <= 0) { h.izli = false; h.kt = 0; continue; } const D = this.D, w = yum(0, 1, h.w), g = this.grup, s = i ? 1 : -1; D.govde(); T.copy(h.yer).sub(g.position).applyQuaternion(QT.copy(g.quaternion).invert());
      // tutulan yer birden değişirse (el bırakıp başka yerden kavrar) el oraya bir anda atlamaz, kısa sürede varır
      if (h.izli && dt > 0 && !this.kes) { const u = T.distanceTo(h.son); if (h.var && u > Math.max(0.1, 6.5 * dt)) { h.kay.multiplyScalar(yum(0, 1, h.kt)).add(h.son).sub(T); h.kt = 1; h.ks = Math.min(0.46, 0.2 + 0.3 * h.kay.length()); } } else h.kt = 0; h.son.copy(T); h.izli = true; if (h.kt > 0) { h.kt = Math.max(0, h.kt - dt / h.ks); T.addScaledVector(h.kay, yum(0, 1, h.kt)); }
      const a = T2, b = T3, tutan = !h.avuc && !h.boru && KAVRAR.has(this.simdi.ad); h.tur = h.boru || tutan ? 'boru' : h.avuc ? 'avuc' : 'yalin';
      if (tutan) { a.copy(ELM[i]).applyQuaternion(D.q[Q.el[i]]); b.copy(BASP).applyQuaternion(D.q[Q.el[i]]); } else { if (h.avuc) a.copy(h.avuc).applyQuaternion(QT); else a.subVectors(T, D.om[i]).setY(a.y * 0.3).normalize().multiplyScalar(0.45).add(T4.set(-s * 0.9, -0.12, 0)); if (h.boru) b.copy(h.boru).applyQuaternion(QT); else b.set(-s * 0.2, 1, -0.3); if (Math.abs(b.clone().normalize().dot(T4.copy(a).normalize())) > 0.95) b.set(-s, 0.1, 0); }
      const p0 = T4.copy(D.p[P.el[i]]), d0 = D.p[P.dirsek[i]].clone(); QE.copy(D.q[Q.el[i]]); D.tutus(i, T, b, a, h.r, dirsekYon(s, DY.subVectors(T, D.om[i]).normalize(), DP)); D.p[P.el[i]].lerpVectors(p0, D.p[P.el[i]], w); D.p[P.dirsek[i]].lerpVectors(d0, D.p[P.dirsek[i]], w).normalize(); D.q[Q.el[i]].slerpQuaternions(QE, D.q[Q.el[i]].clone(), w); for (let j = 0; j < 5; j++) { const n = S.parmak[i] + j; D.s[n] += (h.sik * (1 + j * 0.03) - D.s[n]) * w; }
    }
  }
  /** Bilek ve ön kol insanın dönebildiği açıda kalır, bir karede fazla dönmez; tutulan nokta yerinden oynamaz (isci-el.js) */
  _sinirla(dt) { this.D.govde(); for (let i = 0; i < 2; i++) { const e = this.elCoz[i]; if (this.kes) e.sifirla(); e.coz(this.D, this.hedef[i], yum(0, 1, this.hedef[i].w), dt); } }
  boz() { this.grup.removeFromParent(); for (const m of this.m) m?.dispose(); this.golge.dispose(); this.iskelet.dispose(); this.cay?.boz(); this.defter?.boz(); }
}
/** Bütün işçiler gittikten sonra ortak ağ ve dokular da bırakılır */
export function isciBirak() { if (!AG) return; for (const g of AG) g.dispose(); for (const k in DOKU) DOKU[k]?.dispose(); esyaBirak(); AG = DOKU = soz = null; }
