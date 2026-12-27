// Tek lambanın gerçek gölgesi. Şehrin yakın gölge haritası (güneş çoktan battı, ona iş yok) ödünç alınır; lambadan dik aşağı bakan çok geniş açılı bir kamerayla her karede çizilir.
// Dik bakan kamerada yerdeki bir nokta hep aynı boydadır: masadaki anahtarın da on metre ötedeki çitin de gölgesi keskindir. Lambadan yüksekte kalan yer gölgesizdir (atmosfer.js, lambaGolgesi).
//   const g = new LambaGolge(d.gok);  her karede g.koy(x, y, z)  …  g.birak()          d: hikâye ya da yönetmen. Yakın haritası olmayan düzeyde sessizce hiçbir şey yapmaz
import * as THREE from 'three'; import { tepeD } from '../../atmosfer.js';
const DURAGAN = new Set(['zemin', 'sehir', 'simgeler', 'havaalani', 'mezarlik', 'uzakyol', 'altgecitler']), KAT0 = new THREE.Layers(), topla = (o, l) => { if (!o.visible) return l; if (o.isMesh && o.castShadow && o.layers.test(KAT0)) l.push(o); for (const c of o.children) topla(c, l); return l; };
const ciplak = new WeakMap(), tekBasi = o => { if (!o.children.length) return o; let k = ciplak.get(o); if (!k) ciplak.set(o, k = Object.create(o, { children: { value: [] } })); return k; };   // çizici çocukları da gezer: her ağ listede bir kez
/** AC: haritanın açısı (derece). Lamba 1,9 m yüksekteyken yerde 14 m'yi kaplar */
const AC = 164, YAKIN = 0.05, UZAK = 9, MENZIL = 15;
export class LambaGolge {
  constructor(gok) {
    const y = gok?.yakin, D = gok?.duzen; this.var = !!(y && D && gok.ayar?.golge); if (!this.var) return; if (gok.lambaGolge) gok.lambaGolge.birak(); gok.lambaGolge = this; this.gok = gok; this.y = y; this.D = D; const e = this.eski = { kam: y.shadow.camera }, c = this.kam = new THREE.PerspectiveCamera(AC, 1, YAKIN, UZAK); c.up.set(0, 0, -1); c.layers.mask = e.kam.layers.mask; c._reversedDepth = e.kam._reversedDepth; c.updateProjectionMatrix(); y.shadow.camera = c; e.kam2 = D.durgun.shadow.camera; D.durgun.shadow.camera = c; this.sp = new THREE.Vector3(1e9, 0, 0); this.anahtar = 0; this.im = new WeakMap();
    // durağan şehir bu haritaya girmez; yakın haritanın kendi düzeni lamba yanarken bekler
    this.l = []; D._hareket = (q, kam) => { q.shadow.needsUpdate = false; const l = []; for (const k of gok.sahne.children) if (!DURAGAN.has(k.name)) topla(k, l); const p = q.position; this.l = l.filter(o => { if (o.isInstancedMesh || o.isBatchedMesh || o.isSkinnedMesh) return true; const s = o.geometry.boundingSphere || (o.geometry.computeBoundingSphere(), o.geometry.boundingSphere); S.copy(s).applyMatrix4(o.matrixWorld); return S.center.distanceTo(p) - S.radius < MENZIL; }); this._ciz(q, kam); };
    const esas = Object.getPrototypeOf(gok).guncelle; gok.guncelle = (z, odak, zorla) => { gok.merkezY.set(0, 0, 0); D.yakin.surer = false; esas.call(gok, z, odak, zorla, null); };
  }
  /**
   * Lamba duruyorsa kıpırdamayan ağlar (kamyon, çit, masa…) ayrı haritaya bir kez çizilir; her karede onun kopyasının üstüne yalnız kıpırdayanlar (el, çuval, kapak) eklenir. Neyin kıpırdadığına yer ve kemik matrislerinden bakılır.
   * Elde taşınan ya da sallanan lambada her şey yeniden çizilir: gölgelerin hepsi oynar
   */
  _ciz(q, kam) {
    const { D, l } = this, p = q.position; if (this.sp.distanceToSquared(p) > 2e-6) { this.sp.copy(p); this.anahtar = 0; D.ciz(q, l.map(tekBasi), kam, true); return; }
    const dur = [], oyn = []; let a = 7; for (const o of l) { const v = imza(o); let k = this.im.get(o); if (!k) this.im.set(o, k = { v, n: 0 }); if (k.v !== v) { k.v = v; k.n = 0; } else k.n++; if (k.n > 8) { dur.push(o); a = (Math.imul(a, 31) + o.id) | 0; } else oyn.push(o); }
    if (!dur.length) { this.anahtar = 0; D.ciz(q, l.map(tekBasi), kam, true); return; }
    if (a !== this.anahtar) { const g = D.durgun; this.anahtar = a; g.position.copy(p); g.target.position.copy(q.target.position); g.updateMatrixWorld(true); g.target.updateMatrixWorld(true); D.ciz(g, dur.map(tekBasi), kam, true); this.taban = (this.taban || 0) + 1; }
    this.oyn = oyn; D.kopya.customDepthMaterial.uniforms.d.value = D.durgun.shadow.map.depthTexture; D.ciz(q, [D.kopya, ...oyn.map(tekBasi)], kam, false);
  }
  /** guc: gölgenin koyuluğu 0…1 */
  koy(x, y, z, guc = 1) { if (!this.var) return this; const l = this.y; l.position.set(x, y, z); l.target.position.set(x, y - 1, z); l.updateMatrixWorld(true); l.target.updateMatrixWorld(true); l.shadow.updateMatrices(l); l.shadow.needsUpdate = true; tepeD[7] = guc; return this; }
  birak() { if (!this.var) return; this.var = false; tepeD[7] = 0; const { gok, D, y } = this; if (gok.lambaGolge === this) gok.lambaGolge = null; delete D._hareket; delete gok.guncelle; y.shadow.camera = this.eski.kam; D.durgun.shadow.camera = this.eski.kam2; gok.merkezY.x = 1e9; D.yakin.on.x = 1e9; D.yakin.surer = false; D.sayi = -1; }
}
const S = new THREE.Sphere();
/** Ağın duruşu tek sayıda: yeri, kemikleri, topluluktaki parçaları. Aynı kaldıkça gölgesi de aynıdır */
const topMat = (e, i = 0) => e[i] * 1.31 + e[i + 1] * 2.17 + e[i + 2] * 3.71 + e[i + 4] * 5.33 + e[i + 5] * 7.19 + e[i + 6] * 11.9 + e[i + 8] * 13.7 + e[i + 9] * 17.3 + e[i + 10] * 19.1 + e[i + 12] * 23.9 + e[i + 13] * 29.3 + e[i + 14] * 31.7;
const imza = o => { let v = topMat(o.matrixWorld.elements); if (o.isSkinnedMesh) { const b = o.skeleton?.boneMatrices; if (b) for (let i = 0; i < b.length; i += 16) v += topMat(b, i) * (1 + i * 0.013); } else if (o.isBatchedMesh) { const I = o._instanceInfo || []; let n = 0; for (let i = 0; i < I.length; i++) if (I[i].visible && I[i].active) n += 1 + i * 0.7; v += n * 41.3 + (o._matricesTexture?.version || 0) * 0.77; } else if (o.isInstancedMesh) v += o.count + o.instanceMatrix.version * 0.77; return v; };
