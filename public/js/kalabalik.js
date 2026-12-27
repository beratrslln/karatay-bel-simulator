// Meydandaki kalabalığın çizimi: insan.js'in tam ve yalın biçimleri, kişi kişi seçilerek.
// Görüş dışındaki ya da binanın arkasındaki kişi çizilmez; ekranda birkaç noktaya inen kişi yalın biçimle çizilir.
import * as THREE from 'three';
import { goz, golgeMi } from './eleme.js';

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
/** Seçilen kişileri kendi örnek dizisine toplayan ağ. sec(düzlemler) → seçilen sayısı */
class SecmeAg extends THREE.InstancedMesh {
  constructor(geo, malz, sayi, sec) { super(geo, malz, sayi); this.sec = sec; this.count = 0; this.kisi = new THREE.InstancedBufferAttribute(new Float32Array(sayi * 3), 3); geo.setAttribute('kisi', this.kisi); this.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(sayi * 3), 3); for (const a of [this.instanceMatrix, this.instanceColor, this.kisi]) a.setUsage(THREE.DynamicDrawUsage); this.matrixAutoUpdate = false; this.boundingSphere = new THREE.Sphere(); }
  intersectsFrustum(f) { this.sec(this, f); return this.count > 0; }
  computeBoundingSphere() {} // kişi kişi seçilir, topluca elenmez
  ekle(K, i) { const n = this.count++, m = this.instanceMatrix.array, c = this.instanceColor.array, k = this.kisi.array; for (let e = 0; e < 16; e++) m[n * 16 + e] = K.m[i * 16 + e]; for (let e = 0; e < 3; e++) { c[n * 3 + e] = K.c[i * 3 + e]; k[n * 3 + e] = K.k[i * 3 + e]; } }
  bitir() { for (const a of [this.instanceMatrix, this.instanceColor, this.kisi]) { a.clearUpdateRanges(); a.addUpdateRange(0, this.count * a.itemSize); a.needsUpdate = true; } }
}
/** ins: insanlar() çıktısı; kendisi çizilmez ama hâlâ kumandasıdır: ins.count kaç kişinin görüneceğini, userData.kisi adımlarını, material görünüşünü değiştirir (hikâye buradan yönetir). m: kişilerin dünya matrisleri (16 sayı); renk ve kisi verisi ins'ten alınır */
export class Kalabalik {
  constructor(ins) {
    const n = ins.count; this.ins = ins; this.m = new Float32Array(n * 16); this.c = Float32Array.from(ins.instanceColor.array); this.k = ins.userData.kisi; this.zaman = ins.userData.zaman; this.grup = new THREE.Group(); this.grup.name = 'kalabalik'; this.olcek = 1;
    const tam = sirala(ins.geometry), az = sirala(ins.userData.uzak.geometry), yap = (g, ad, sec) => { const a = new SecmeAg(g, ins.material, n, sec); a.name = ad; a.receiveShadow = true; this.grup.add(a); return a; }, ikiz = g => { const y = new THREE.BufferGeometry(); for (const ad in g.attributes) y.setAttribute(ad, g.attributes[ad]); y.setIndex(g.index); return y; };
    const tamG = ikiz(tam), azG = ikiz(az); this.yakin = yap(tam, 'kalabalik', (a, f) => this._sec(f)); this.uzak = yap(az, 'kalabalik-uzak', (a, f) => { if (golgeMi(f)) { a.count = 0; return; } a.count = this.uz; });
    // gölge ağları: ana çizimde görünmez, yakın gölge haritasına tam biçim, geniş haritalara yalın biçim düşer (orada bir göz yarım metreye yakındır)
    this.gYakin = yap(tamG, 'kalabalik-golge', (a, f) => this._golge(a, f, false)); this.gUzak = yap(azG, 'kalabalik-golge-uzak', (a, f) => this._golge(a, f, true)); this.gYakin.castShadow = this.gUzak.castShadow = true; this.uz = 0; ins.geometry.dispose(); ins.userData.uzak.geometry.dispose();
  }
  get n() { return Math.min(this.m.length / 16, this.ins.count); }
  /** kisi i'nin yeri ve yönü */
  koy(i, x, y, z, a) { const m = this.m, o = i * 16, c = Math.cos(a), s = Math.sin(a); m[o] = c; m[o + 2] = -s; m[o + 5] = 1; m[o + 8] = s; m[o + 10] = c; m[o + 12] = x; m[o + 13] = y; m[o + 14] = z; m[o + 15] = 1; }
  _duz(f) { for (let q = 0; q < 6; q++) { const p = f.planes[q]; d4[q * 4] = p.normal.x; d4[q * 4 + 1] = p.normal.y; d4[q * 4 + 2] = p.normal.z; d4[q * 4 + 3] = p.constant; } }
  _icinde(x, y, z) { for (let q = 0; q < 24; q += 4) if (d4[q] * x + d4[q + 1] * (y + 0.9) + d4[q + 2] * z + d4[q + 3] < -1.25) return false; return true; }
  _sec(f) {
    const Y = this.yakin, U = this.uzak; Y.count = 0; if (golgeMi(f)) return; U.count = 0; this._duz(f); const { m, n } = this, sinir = YAKIN * this.olcek;
    for (let i = 0, o = 0; i < n; i++, o += 16) { const x = m[o + 12], y = m[o + 13], z = m[o + 14]; if (!this._icinde(x, y, z) || goz.gizli(x - 0.8, y - 0.1, z - 0.8, x + 0.8, y + 2.1, z + 0.8)) continue; const d = Math.hypot(x - goz.x, y - goz.y, z - goz.z); (d < sinir ? Y : U).ekle(this, i); }
    this.uz = U.count; if (Y.count) Y.bitir(); if (U.count) U.bitir();
  }
  // aynı karede birkaç geniş gölge haritası çizilebilir ve örnek dizisi karede bir kez yüklenir: geniş haritada kişi elenmez
  _golge(a, f, genis) { if (!golgeMi(f)) { a.count = 0; return; } const en = Math.abs(f.planes[0].constant + f.planes[1].constant); if (en > 500 !== genis) { a.count = 0; return; } this._duz(f); a.count = 0; for (let i = 0, o = 0, n = this.n; i < n; i++, o += 16) if (genis || this._icinde(this.m[o + 12], this.m[o + 13], this.m[o + 14])) a.ekle(this, i); if (a.count) a.bitir(); }
}
