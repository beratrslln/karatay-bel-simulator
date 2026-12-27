// Meydandaki kalabalığın çizimi, kişi kişi seçilerek: görüş dışındaki ya da binanın arkasındaki kişi çizilmez, ekrandaki boyu küçüldükçe daha yalın biçimle çizilir.
// Asıl görünüş yüzü, giysisi ve hareketi olan sivillerdir (sivil.js, davranışı sivil-davranis.js). Onların dosyası açılana dek, ya da açılamazsa, insan.js'in yalın kişileri çizilir.
import * as THREE from 'three';
import { goz, golgeMi } from './eleme.js'; import { sivil, sivilAc, sivilBirak, sivilAdim, sivilBekler, sivilEmanet, sivilMalzeme, uzakMalzeme, SivilAg, EN, SIVIL_DEGER } from './sivil.js'; import { SivilGolge, GOLGE_KISI } from './sivil-golge.js'; import { Davranis } from './sivil-davranis.js'; import { kartBitsin } from './arac.js';

/** Üçgenleri ayrı ayrı köşe taşıyan geometriyi ortak köşeli yapar: görüntü aynı, işlenen köşe beşte bire iner */
export function sirala(g) {
  const A = Object.entries(g.attributes).filter(([, a]) => !a.isInstancedBufferAttribute), n = g.attributes.position.count, no = new Map(), ix = [], sec = [];
  for (let i = 0; i < n; i++) { let k = ''; for (const [, a] of A) for (let e = 0; e < a.itemSize; e++) k += Math.round(a.array[i * a.itemSize + e] * 1e5) + ','; let q = no.get(k); if (q === undefined) { no.set(k, q = sec.length); sec.push(i); } ix.push(q); }
  const y = new THREE.BufferGeometry(); for (const [ad, a] of A) { const d = new a.array.constructor(sec.length * a.itemSize); sec.forEach((i, q) => { for (let e = 0; e < a.itemSize; e++) d[q * a.itemSize + e] = a.array[i * a.itemSize + e]; }); y.setAttribute(ad, new THREE.BufferAttribute(d, a.itemSize, a.normalized)); }
  // bozuk (alanı sıfır) üçgenler atılır
  const son = []; for (let i = 0; i < ix.length; i += 3) if (ix[i] !== ix[i + 1] && ix[i + 1] !== ix[i + 2] && ix[i] !== ix[i + 2]) son.push(ix[i], ix[i + 1], ix[i + 2]); y.setIndex(son); return y;
}
// metre, 1080 satırda: bu uzaklıkta kişi 8 piksel boyundadır, biçim değişimi seçilmez
const YAKIN = 200, d4 = new Float64Array(24);
const KUCUK = new THREE.OrthographicCamera();
/** Sivillerin ayrıntı katı. Katlar: 0 ve 1 tam ayrıntı (13000 ve 4700 üçgen), 2 orta (1500), 3 dokulu sade (560), 4 en sade (300; başı ve saçı dokusuz). 2, 3 ve 4 uzak malzemeyle çizilir.
 *  ESIK: 1 m'nin ekrandaki boyu (piksel) bunun altına inince bir alt kata geçilir; 1080 satırda yaklaşık 4, 6, 11 ve 26 m. SIRA: o katta kameraya en yakın bu kadar kişi çizilir, kalabalığın gerisi sadeleşir. Üçgen küçüldükçe kartın boşuna boyadığı piksel ve doku okuması artar: yükün çoğu oradaydı */
export const ESIK = [320, 200, 105, 45], SIRA = [4, 7, 18, 50]; const PAY = 1.1, SIRA_PAY = 1.3, ARKA = 70;
/** s: 1 m kaç piksel, sira: yakınlık sırası (0 en yakın), once: önceki kat. Eşikte ve sırada pay vardır, kişi iki kat arasında gidip gelmez */
export function katSec(s, sira, once) {
  let q = once; while (q < 4 && s < ESIK[q] / PAY) q++; while (q > 0 && s > ESIK[q - 1] * PAY) q--; while (q < 3 && sira >= SIRA[q] * (q === once ? SIRA_PAY : 1)) q++;
  return q === 3 && s < ARKA * (once === 4 ? PAY : 1) && sira >= SIRA[3] * (once === 3 ? SIRA_PAY : 1) ? 4 : q;
}
// kalabalıkların ortak saati: ikinci takımın saatini kimse kurmaz (hikâye), meydanınki sürer
let SAAT = 0, TAKIM = 0;
// gölgelendiricisi ısınmış malzemeler: aynı malzemeyle sonradan kurulan takım (hikâyenin arka sıraları) beklemeden, eski görünüş hiç çizilmeden girer
const SICAK = new WeakSet();
/** Seçilen kişileri kendi örnek dizisine toplayan ağ. sec(düzlemler) → seçilen sayısı */
class SecmeAg extends THREE.InstancedMesh {
  constructor(geo, malz, sayi, sec) { super(geo, malz, sayi); this.sec = sec; this.count = 0; this.kisi = new THREE.InstancedBufferAttribute(new Float32Array(sayi * 3), 3); geo.setAttribute('kisi', this.kisi); this.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(sayi * 3), 3); for (const a of [this.instanceMatrix, this.instanceColor, this.kisi]) a.setUsage(THREE.DynamicDrawUsage); this.matrixAutoUpdate = false; this.boundingSphere = new THREE.Sphere(); }
  intersectsFrustum(f) { this.sec(this, f); return this.count > 0; }
  computeBoundingSphere() {} // kişi kişi seçilir, topluca elenmez
  ekle(K, i) { const n = this.count++, m = this.instanceMatrix.array, c = this.instanceColor.array, k = this.kisi.array; for (let e = 0; e < 16; e++) m[n * 16 + e] = K.m[i * 16 + e]; for (let e = 0; e < 3; e++) { c[n * 3 + e] = K.c[i * 3 + e]; k[n * 3 + e] = K.k[i * 3 + e]; } }
  dispose() { super.dispose(); this.birak?.(); }
  bitir() { for (const a of [this.instanceMatrix, this.instanceColor, this.kisi]) { a.clearUpdateRanges(); a.addUpdateRange(0, this.count * a.itemSize); a.needsUpdate = true; } }
}
/** Siviller yüklenirken her karede bir kez çizer eline geçsin diye duran boş ağ: dokular karta kare kare gider, gölgelendirici takılmadan derlenir */
function yukcu(is) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3)); g.setDrawRange(0, 0); const o = new THREE.Points(g, new THREE.ShaderMaterial({ vertexShader: 'void main() { gl_Position = vec4(2.0); }', fragmentShader: 'void main() { gl_FragColor = vec4(0.0); discard; }', depthWrite: false })); /* renk yazmayan gölgelendiriciyi kart reddeder */ o.name = 'sivil-yukcu'; o.frustumCulled = false; o.matrixAutoUpdate = false; o.onBeforeRender = is; o.dispose = () => o.material.dispose(); return o; }
/** ins: insanlar() çıktısı; kendisi çizilmez ama hâlâ kumandasıdır: ins.count kaç kişinin görüneceğini, userData.kisi adımlarını, material görünüşünü değiştirir (hikâye buradan yönetir). m: kişilerin dünya matrisleri (16 sayı); renk ve kisi verisi ins'ten alınır */
export class Kalabalik {
  constructor(ins) {
    const n = ins.count; this.ins = ins; this.m = new Float32Array(n * 16); this.c = Float32Array.from(ins.instanceColor.array); this.k = ins.userData.kisi; this.zaman = ins.userData.zaman; this.grup = new THREE.Group(); this.grup.name = 'kalabalik'; this.olcek = 1;
    const tam = sirala(ins.geometry), az = sirala(ins.userData.uzak.geometry), yap = (g, ad, sec) => { const a = new SecmeAg(g, ins.material, n, sec); a.name = ad; a.receiveShadow = true; this.grup.add(a); return a; }, ikiz = g => { const y = new THREE.BufferGeometry(); for (const ad in g.attributes) y.setAttribute(ad, g.attributes[ad]); y.setIndex(g.index); return y; };
    const tamG = ikiz(tam), azG = ikiz(az); this.yakin = yap(tam, 'kalabalik', (a, f) => this._sec(f)); this.uzak = yap(az, 'kalabalik-uzak', (a, f) => { if (golgeMi(f)) { a.count = 0; return; } a.count = this.uz; });
    // gölge ağları: ana çizimde görünmez, yakın gölge haritasına tam biçim, geniş haritalara yalın biçim düşer (orada bir göz yarım metreye yakındır)
    this.gYakin = yap(tamG, 'kalabalik-golge', (a, f) => this._golge(a, f, false)); this.gUzak = yap(azG, 'kalabalik-golge-uzak', (a, f) => this._golge(a, f, true)); this.gYakin.castShadow = this.gUzak.castShadow = true; this.uz = 0; ins.geometry.dispose(); ins.userData.uzak.geometry.dispose();
    // siviller: malzeme şimdi sarılır, sonradan eklenen yamalar (hikâyenin karı) iki çizimde de geçerli olur
    sivilMalzeme(ins.material); this.dav = new Davranis(n, TAKIM++ * 1000); this.kat = new Uint8Array(n).fill(4); this.kirli = true; this.canli = null; this.bakan = null; /** yerin yüksekliği (x, z): verilirse yerdeki gölge eğime oturur */ this.zemin = null; this._hazir = () => this._sivilKur(); this.yakin.birak = () => this.birak(); this._yukle = (c, s, k) => { if (!this.basla) { this.basla = 1; sivilAc(this._hazir, c); } sivilAdim(c, this.yuk); if (this.isin) this._isit(c); if (this.derle) this._derle(c, s, k); }; this.grup.add(this.yuk = yukcu(this._yukle)); this.basla = this.isin = 0; this.aday = null; if (sivil.hazirMi() && SICAK.has(ins.material)) { this.basla = 1; sivilAc(this._hazir); this.aday = this.derle; this.derle = null; this._gir(); this._eskiAt(); }
  }
  // ---- siviller ----
  /** Menüde her karede çağrılır (orada sahne çizilmez): dosya açılır, diziler ve dokular karta birer birer gider. Oyun meydanda başlasa bile yalnız gölgelendiricinin derlenmesi kalır; o bitene dek eski kişiler görünür. Bitince iş yapmaz */
  hazirla(c) {
    if (this.canli || !this.grup) return; if (!this.basla) { this.basla = 1; sivilAc(this._hazir, c); } if (sivil.durum === 2 || !sivilBekler() || (this.sus = (this.sus || 0) + 1) % 3) return;   // üç karede bir: menünün geçişleri takılmasın
    const y = this.yuk, e = c.getRenderTarget(), h = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false }), is = y.onBeforeRender; sivilAdim(c, y); y.onBeforeRender = () => {}; try { c.setRenderTarget(h); c.render(y, KUCUK); } finally { c.setRenderTarget(e); y.onBeforeRender = is; h.dispose(); }
  }
  /** Dosya hazır (ya da mevsim değişti): ağlar kurulur ama gölgelendiricileri derlenene dek sahneye girmez */
  _sivilKur() {
    this.dav.kur(sivil.bas, sivil.sat, sivil.secili.no); this.kirli = true; if (this.canli) return; const n = this.m.length / 16, D = new Float32Array(n * EN * 4), v = new THREE.DataTexture(D, EN, n, THREE.RGBAFormat, THREE.FloatType); v.needsUpdate = true; const yap = (ad, malz, sec) => { const a = new SivilAg(v, malz, n, sec); a.name = ad; a.layers.mask = this.yakin.layers.mask; return a; };
    this.veri = v; this.derle = { ana: yap('kalabalik', this.ins.material, (a, f) => this._sivilSec(a, f)), uzak: yap('kalabalik-sade', uzakMalzeme(this.ins.material), (a, f) => this._sadeSec(a, f)) }; this.yer = new SivilGolge(v, n, this.grup); this.yer.ag.layers.mask = this.yakin.layers.mask;
  }
  /** Gölgelendiriciler arka planda birer birer derlenir. three'nin compileAsync'i burada yetmez: malzemeyi eski kişiler de her karede kullanır, o da onların hazır olan gölgelendiricisine bakıp beklemeden döner */
  async _derle(c, sahne, kam) {
    const y = this.derle, rt = c.getRenderTarget(), P = []; this.derle = null; const yap = async (ag, m, hedef, k, s) => {
      await new Promise(r => setTimeout(r, 0)); if (!this.grup) return; const e = c.getRenderTarget(); c.setRenderTarget(hedef); try { c.compile(ag, k, s); } finally { c.setRenderTarget(e); } const p = c.properties.get(m).currentProgram; if (p) P.push(p); while (p && this.grup && !p.isReady()) await new Promise(r => setTimeout(r, 12)); };
    try {
      await yap(y.ana, this.ins.material, rt, kam, sahne); await yap(y.uzak, y.uzak.material, rt, kam, sahne);
      await yap(this.yer.ag, this.yer.ag.material, rt, kam, sahne); await yap(this.yer.siluet, this.yer.siluet.material, this.yer.hedef(), this.yer.kam, this.yer.sahne);
      if (this.grup) { await kartBitsin(c); for (const p of P) { p.getUniforms(); p.getAttributes(); } }   // değişkenleri karta şimdi, kart boşken sorulur
    } catch (h) { console.warn('siviller derlenemedi:', h); } if (this.grup) { this.aday = y; this.isin = 1; }
  }
  /** Oyuna giriş kare kare: her gölgelendirici önce tek ve görünmeyen bir üçgenle çizilir (kişilerin verisi daha boştur), sonra eski kişiler çıkar, siviller girer */
  _isit(c) {
    const y = this.aday, L = this.yakin.layers.mask, ekle = a => { a.layers.mask = L; this.grup.add(a); }; switch (this.isin++) {
      case 1: this.yer.isit(c, this._ucgen()); break; case 2: ekle(this.yer.ag); break; case 3: ekle(y.uzak); break; case 4: ekle(y.ana); break; case 5: break;
      case 6: this._gir(); break; default: this._eskiAt(); this.isin = 0; }
  }
  /** Eski kişiler çıkar, siviller girer */
  _gir() { const y = this.canli = this.aday, L = this.yakin.layers.mask; this.aday = null; this.kirli = true; SICAK.add(this.ins.material); for (const a of [this.yakin, this.uzak, this.gYakin, this.gUzak]) { a.birak = null; a.removeFromParent(); } for (const a of [this.yer.ag, y.ana, y.uzak]) { a.layers.mask = L; this.grup.add(a); } y.ana.birak = () => this.birak(); }
  _eskiAt() { for (const a of [this.yakin, this.uzak, this.gYakin, this.gUzak]) { a.geometry.dispose(); a.dispose(); } }
  _ucgen() { return [sivil.kat[this.dav.s[0].tur][4][0], 3]; }
  /** Kare başına bir kez: davranış ilerler, kişilerin verisi karta gider */
  _ilerle() {
    const z = this.zaman.value; if (z) SAAT = z; if (SAAT === this.dav.t && !this.kirli) return; const n = this.n; this.dav.ilerle(SAAT, this.m, n, this.bakan); const D = this.veri.image.data; for (let i = 0; i < n; i++) if (this.m[i * 16 + 12] < 9e4) this.dav.yaz(D, i, this.m, EN); this.veri.needsUpdate = true; this.kirli = false;
  }
  /** Görünen kişiler önden arkaya sıralanır, katları seçilir; yakındakiler bu ağa, ötekiler sade ağa yazılır (o, sırası gelince hazır listeyi çizer) */
  _sivilSec(a, f) {
    this.yuk.visible = sivilBekler() || this.isin > 0; a.bosalt(); if (golgeMi(f)) return; if (!this.canli) { a.ekle(0, this._ucgen()); a.bitir(); return; } const U = this.canli.uzak; U.bosalt(); this._ilerle(); this._duz(f); const { m, n, kat } = this, kl = sivil.kat, piks = goz.yarim > 0 ? goz.esik / goz.yarim : 1158, ana = goz.ana, tur = this.dav.s, S = this.sira ||= new Float64Array(this.m.length / 16); let c = 0;
    for (let i = 0, o = 0; i < n; i++, o += 16) { const x = m[o + 12], y = m[o + 13], z = m[o + 14]; if (!this._icinde(x, y, z) || goz.gizli(x - 0.8, y - 0.1, z - 0.8, x + 0.8, y + 2.1, z + 0.8)) continue; S[c++] = Math.round(Math.max(0.3, Math.hypot(x - goz.x, y + 0.9 - goz.y, z - goz.z)) * 100) * 65536 + i; }
    // önden arkaya: öndekinin örttüğü yer ekran kartında boşuna boyanmaz. Yansıma gibi yan görünüşlerde kat biraz daha yalındır ve hatırlanmaz
    if (c > 1) S.subarray(0, c).sort(); for (let j = 0; j < c; j++) { const i = S[j] % 65536, s = piks / Math.floor(S[j] / 65536) * 100, q = ana ? (kat[i] = katSec(s, j, kat[i])) : Math.max(2, katSec(s * 0.7, j, 2)); (q < 2 ? a : U).ekle(i, kl[tur[i].tur][q]); } a.bitir(); U.bitir();
    if (ana) { SIVIL_DEGER.sPiks.value = piks; const ic = (x, y, z) => this._icinde(x, y, z, 3.6), k = (i, u) => kl[tur[i].tur][u < 16 ? 3 : 4]; this.yerde = this.yer.sec(goz, m, n, ic, k, this.zemin, Math.round(Math.max(14, Math.min(GOLGE_KISI, GOLGE_KISI - (c - 60) * 0.18)))); }   // sık kalabalıkta arkadakilerin gölgesi öndekilerin arkasında kalır
  }
  _sadeSec(a, f) { if (golgeMi(f)) a.bosalt(); else if (!this.canli) { a.bosalt(); a.ekle(0, this._ucgen()); a.bitir(); } }
  /** Kişi i'nin yaptığı hareket (sivil-davranis.js); null: kendi hâline döner. hemen: geçişsiz */
  hareket(i, ad, hemen) { this.dav.hareket(i, ad, hemen); }
  /** Kişi i'nin başını döndüreceği yer; x null ise bırakır */
  bak(i, x, z) { this.dav.bak(i, x, z); }
  /** Kişi i'nin kim olduğu: ad ya da adlar ('dede', ['montlu', 'kabanli']); bu mevsimde yoksa kendiliğinden seçilir */
  tur(i, ad) { this.dav.tur(i, ad); this.kirli = true; }
  birak() { if (!this.grup) return; sivilBirak(this._hazir); sivilEmanet(this.yuk); for (const a of [this.aday, this.derle, this.canli]) for (const b of a ? [a.ana, a.uzak] : []) b._indirectTexture.dispose(); this.veri?.dispose(); this.yer?.dispose(); this.yuk.geometry.dispose(); this.yuk.material.dispose(); this.grup = null; }
  get n() { return Math.min(this.m.length / 16, this.ins.count); }
  /** kisi i'nin yeri ve yönü */
  koy(i, x, y, z, a) { const m = this.m, o = i * 16, c = Math.cos(a), s = Math.sin(a); m[o] = c; m[o + 2] = -s; m[o + 5] = 1; m[o + 8] = s; m[o + 10] = c; m[o + 12] = x; m[o + 13] = y; m[o + 14] = z; m[o + 15] = 1; this.kirli = true; }
  _duz(f) { for (let q = 0; q < 6; q++) { const p = f.planes[q]; d4[q * 4] = p.normal.x; d4[q * 4 + 1] = p.normal.y; d4[q * 4 + 2] = p.normal.z; d4[q * 4 + 3] = p.constant; } }
  _icinde(x, y, z, pay = 1.25) { for (let q = 0; q < 24; q += 4) if (d4[q] * x + d4[q + 1] * (y + 0.9) + d4[q + 2] * z + d4[q + 3] < -pay) return false; return true; }
  _sec(f) {
    const Y = this.yakin, U = this.uzak; Y.count = 0; if (golgeMi(f)) return; U.count = 0; this._duz(f); const { m, n } = this, sinir = YAKIN * this.olcek;
    for (let i = 0, o = 0; i < n; i++, o += 16) { const x = m[o + 12], y = m[o + 13], z = m[o + 14]; if (!this._icinde(x, y, z) || goz.gizli(x - 0.8, y - 0.1, z - 0.8, x + 0.8, y + 2.1, z + 0.8)) continue; const d = Math.hypot(x - goz.x, y - goz.y, z - goz.z); (d < sinir ? Y : U).ekle(this, i); }
    this.uz = U.count; if (Y.count) Y.bitir(); if (U.count) U.bitir();
  }
  // aynı karede birkaç geniş gölge haritası çizilebilir ve örnek dizisi karede bir kez yüklenir: geniş haritada kişi elenmez
  _golge(a, f, genis) { if (!golgeMi(f)) { a.count = 0; return; } const en = Math.abs(f.planes[0].constant + f.planes[1].constant); if (en > 500 !== genis) { a.count = 0; return; } this._duz(f); a.count = 0; for (let i = 0, o = 0, n = this.n; i < n; i++, o += 16) if (genis || this._icinde(this.m[o + 12], this.m[o + 13], this.m[o + 14])) a.ekle(this, i); if (a.count) a.bitir(); }
}
