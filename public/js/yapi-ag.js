// Simge yapıların ortak ağları: aynı malzemeyi kullanan parçalar bütün yapılarda tek ağda toplanır. Her yapının metali, betonu ayrı ağken çarşının ortasında yalnız yapılar için
// yüzlerce çizim çağrısı gidiyordu; işlemci ekran kartını bekletiyordu. Görüntü değişmez: köşeler yapının kendi ekseninde kalır (duyarlık, desen ve gece ışığı ona bağlıdır),
// hangi yapının köşesi olduğu renginin dördüncü değerinde durur, yapının yerini köşe gölgelendiricisi çizelgeden okur (yapi-isik.js, YAPI_TABLO).
import * as THREE from 'three'; import { KumeAg, duzle, goz } from './eleme.js'; import { KS, HS, kaydir, disarida } from './kume.js'; import { YAPI_ISIK, TABLO_YER } from './yapi-isik.js';

/** Çizelgedeki yerler göze yakın bir noktadan ölçülür: uzaktaki yapının koordinatı büyüktür, köşesi kamera kıpırdadıkça titrerdi */
const KOK_ADIM = 64;
/** Bir yapının birleşik ağdaki payı. b: { yp: yapı, ince: ayrıntı grubundan mı, h0, h1: hücre satırları, kutu, say: dizin sayısı } */
const acik = b => b.yp.g.visible && (!b.ince || b.yp.ince.visible), uzaklik = b => { const K = b.kutu, dx = Math.max(K[0] - goz.x, 0, goz.x - K[3]), dz = Math.max(K[2] - goz.z, 0, goz.z - K[5]); return dx * dx + dz * dz; };

export class BirlesikAg extends KumeAg {
  constructor(geo, malz, veri, paylar) { super(geo, malz, veri); this.paylar = paylar; this.name = 'birlesik:' + malz.name; this.matrixAutoUpdate = this.matrixWorldAutoUpdate = false; }
  /** Yapılar yakından uzağa sıralanır: öndeki önce çizilir, arkasında kalan boyanmaz (ayrı ağlarda bunu three.js yapıyordu) */
  _sec(f) {
    const pl = duzle(f), { ana, paylar: P } = this; ana.bosalt(); for (const b of P) b.d = uzaklik(b); for (let i = 1; i < P.length; i++) { const b = P[i]; let j = i; while (j && P[j - 1].d > b.d) { P[j] = P[j - 1]; j--; } P[j] = b; }
    for (const b of P) { const K = b.kutu; if (!acik(b) || disarida(pl, K[0], K[1], K[2], K[3], K[4], K[5]) || goz.gizli(K[0], K[1], K[2], K[3], K[4], K[5])) continue; ana.kes(); this._hucreSec(pl, b.h0, b.h1); } return ana.n > 0;
  }
  _golgeSec(f) { const pl = duzle(f), { golge } = this; golge.bosalt(); this.golgeYuk = 0; for (const b of this.paylar) { const K = b.kutu; if (!acik(b) || disarida(pl, K[0], K[1], K[2], K[3], K[4], K[5])) continue; golge.kes(); this.golgeYuk += b.say / 3; this._golgeHucre(pl, b.h0, b.h1); } return golge.n > 0; }
  _hepsi(l) { const { K, H } = this; l.bosalt(); for (const b of this.paylar) { if (!acik(b)) continue; l.kes(); for (let h = b.h0; h < b.h1; h += HS) for (let a = H[h] * KS, s = a + H[h + 1] * KS; a < s; a += KS) l.ekle(K[a], K[a + 1]); } return l.n > 0; }
}

/** Gölge haritasına yalnız derinlik çizen malzeme de yapının yerini çizelgeden okur */
const derinlik = m => { const d = new THREE.MeshDepthMaterial(); d.defines = { YAPI_TABLO: 1, USE_COLOR_ALPHA: 1 }; d.name = 'yapi-golge'; if (m) { d.map = m.map; d.alphaTest = m.alphaTest; } return d; };
let ortakDerin = null; const derin = m => m.alphaTest > 0 ? derinlik(m) : ortakDerin ||= derinlik(null);
const uygun = o => o instanceof KumeAg && !!o.material.defines?.YAPI_TABLO && o.material.visible && !o.material.transparent && !o.children.length && !o.customDepthMaterial && !!o.geometry.attributes.position?.array && !!o.geometry.index?.array && o.geometry.attributes.color?.itemSize === 4;

export class YapiAglari {
  constructor() { this.grup = new THREE.Group(); this.grup.name = 'birlesik'; this.yapilar = [null]; this.yer = new THREE.Matrix4(); this.kok = new THREE.Vector3(NaN); this.eksilen = 0; }
  /** Yapıların birleşebilen ağlarını gruplarından alır, malzeme malzeme birleştirir. liste: simgeler.liste; satir(yapı): gece ışığı çizelgesindeki sırası ya da -1. Köşe verisi karta geçmeden çağrılır: geçince bellekten silinir */
  kur(liste, satir) {
    const kume = new Map(); for (const yp of liste) {
      const u = yp.g?.userData; if (!u?.kaba || this.yapilar.length >= TABLO_YER) continue; let no = 0; const ortak = new Map(); yp.g.traverse(o => { const i = o.geometry?.index; if (i) ortak.set(i, (ortak.get(i) || 0) + 1); });   // köşeleri iki ağın paylaştığı parça (yapraklarda önce derinlik, sonra renk) ayrı kalır: ikisi aynı derinliğe düşmeli
      for (const [grup, ince] of [[u.kaba, false], [yp.ince, true]]) for (const o of grup?.parent === yp.g ? grup.children.slice() : []) {
        if (!uygun(o) || ortak.get(o.geometry.index) > 1) continue; if (!no) { no = this.yapilar.length; this.yapilar.push({ yp, satir: satir(yp) }); }
        const a = [o.material.uuid, +o.castShadow, +o.receiveShadow, o.renderOrder, o.layers.mask, o.geometry.attributes.color.array.constructor.name].join(); let k = kume.get(a); if (!k) kume.set(a, k = []); k.push({ o, no, yp, ince });
      }
    }
    for (const l of kume.values()) if (l.length > 1) { this.grup.add(this._birlestir(l)); this.eksilen += l.length - 1; } else this._yerinde(l[0]); this.yerles(0, 0, 0); return this;
  }
  /** Malzemesi yalnız bir yapıda olan parça kendi ağında kalır ama yerini o da çizelgeden okur: aynı düzlemde üst üste duran iki yüzey (zemin ile üstündeki döşeme) ayrı hesapla farklı derinliğe düşer, titrerdi */
  _yerinde({ o, no }) { const c = o.geometry.attributes.color.array, v = isaret(c, no); for (let q = 3; q < c.length; q += 4) c[q] = v; o.matrixWorld = this.yer; if (o.castShadow) o.customDepthMaterial = derin(o.material); }
  _birlestir(l) {
    const ilk = l[0].o, R = ilk.geometry.attributes.color.array.constructor, tam = R === Float32Array; let v = 0, n = 0, ks = 0, hs = 0; for (const { o } of l) { v += o.geometry.attributes.position.count; n += o.geometry.index.count; ks += o.K.length; hs += o.H.length; }
    const p = new Float32Array(v * 3), nr = new Int8Array(v * 4), u = new Float32Array(v * 2), c = new R(v * 4), i = new Uint32Array(n), k = new Float32Array(ks), h = new Float32Array(hs), paylar = []; v = n = ks = hs = 0;
    for (const { o, no, yp, ince } of l) {
      const g = o.geometry, a = g.attributes, m = a.position.count, ix = g.index.array, sira = isaret(c, no); p.set(a.position.array, v * 3); nr.set(a.normal.array, v * 4); u.set(a.uv.array, v * 2); c.set(a.color.array, v * 4); for (let q = v * 4 + 3, s = (v + m) * 4; q < s; q += 4) c[q] = sira; for (let q = 0; q < ix.length; q++) i[n + q] = ix[q] + v;
      const T = kaydir({ k: o.K, h: o.H }, 0, 0, 0, n, ks / KS), kutu = o._kutu(); k.set(T.k, ks); h.set(T.h, hs); paylar.push({ yp, ince, h0: hs, h1: hs + T.h.length, kutu, say: ix.length, d: 0 }); v += m; n += ix.length; ks += T.k.length; hs += T.h.length; o.parent.remove(o); o.geometry = null;
    }
    const g = new THREE.BufferGeometry(), koy = (ad, d, e, b) => { const a = new THREE.BufferAttribute(d, e, b); a.onUpload(birak); g.setAttribute(ad, a); }; koy('position', p, 3); koy('normal', nr, 4, true); koy('uv', u, 2); koy('color', c, 4, !tam); const ia = new THREE.BufferAttribute(i, 1); ia.onUpload(birak); g.setIndex(ia); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
    const a = new BirlesikAg(g, ilk.material, { k, h }, paylar); a.castShadow = ilk.castShadow; a.receiveShadow = ilk.receiveShadow; a.renderOrder = ilk.renderOrder; a.layers.mask = ilk.layers.mask; a.matrixWorld = this.yer; if (a.castShadow) a.customDepthMaterial = derin(ilk.material); return a;
  }
  /** Çizelgenin ölçüldüğü nokta gözü 64 metrelik adımlarla izler */
  yerles(x, y, z) {
    const K = this.kok, X = Math.round(x / KOK_ADIM) * KOK_ADIM, Y = Math.round(y / KOK_ADIM) * KOK_ADIM, Z = Math.round(z / KOK_ADIM) * KOK_ADIM; if (K.x === X && K.y === Y && K.z === Z) return; K.set(X, Y, Z); this.yer.makeTranslation(X, Y, Z);
    const t = YAPI_ISIK.yapiTablo.value, d = t.image.data; for (let i = 1; i < this.yapilar.length; i++) { const { yp, satir } = this.yapilar[i]; d[i * 4] = yp.x - X; d[i * 4 + 1] = yp.y - Y; d[i * 4 + 2] = yp.z - Z; d[i * 4 + 3] = satir; } t.needsUpdate = true;
  }
}
/** Yapının çizelgedeki sırası, rengin dördüncü değeri olarak */
function isaret(c, no) { return c instanceof Float32Array ? 1 - no / 65535 : 65535 - no; }
function birak() { this.array = null; }
