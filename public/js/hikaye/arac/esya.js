// Sokak eşyaları: konteyner, koni, levha, rögar, parke, yığın, ağaç, bank, el aletleri, termos… Hepsi (konteynerin oynayan parçaları dahil) tek BatchedMesh'tir: kaç eşya olursa olsun bir çizim.
// Eksen: +Y yukarı, birim metre, taban yerde. Kullanım: await esyaHazirla(); const E = new Esyalar({ kok: [x, y, z] }); sahne.add(E.grup); const k = E.ekle('koni', { yer: [x, y, z], yon });
import * as THREE from 'three'; import { Dilim } from './yapim.js'; import { dokularKur, dokuVar, yuzeyDegerleri, yuzeyMalzemesi, geometri, ORTAM } from './boya.js'; import { ordur } from './isarac.js'; import { KONTEYNER, DAL_YER, dalNoktasi } from './tur/esya-olcu.js';
export { KONTEYNER };

/** Gerçek ölçü ve kütleler. kutle: kg, merkez: ağırlık merkezi, kutular: [merkez x, y, z, yarı en, yarı yükseklik, yarı derinlik], tut: elle tutulan yerler (ana el önce). Yığında kutle tam yığındır */
export const ESYA = {
  konteyner: { kutle: KONTEYNER.kutle, merkez: [0, 0.68, 0.02], kutular: [[0, 0.75, 0, 0.62, 0.49, 0.39], [0, 0.13, 0, 0.5, 0.13, 0.29]], tut: [[-0.3, 0.98, 0.42], [0.3, 0.98, 0.42]] },
  koni: { kutle: 3.4, merkez: [0, 0.16, 0], kutular: [[0, 0.017, 0, 0.2, 0.017, 0.2], [0, 0.22, 0, 0.11, 0.19, 0.11], [0, 0.57, 0, 0.055, 0.18, 0.055]], tut: [[0, 0.72, 0]] },
  levha: { kutle: 9.5, merkez: [0, 0.42, 0.05], kutular: [[0, 0.72, -0.02, 0.36, 0.42, 0.06], [0, 0.03, 0.12, 0.36, 0.03, 0.32]], tut: [[0, 1.2, 0.03]] },
  cerceve: { kutle: 34, merkez: [0, -0.05, 0], kutular: [], tut: [] }, rogar: { kutle: 57, merkez: [0, -0.014, 0], kutular: [[0, -0.013, 0, 0.31, 0.025, 0.31]], tut: [[0, -0.008, 0.26], [0, -0.008, -0.26]] },
  izgara: { kutle: 31, merkez: [0, -0.013, 0], kutular: [[0, -0.013, 0, 0.245, 0.025, 0.245]], tut: [[-0.24, -0.008, 0], [0.24, -0.008, 0]] }, izgaraYuva: { kutle: 26, merkez: [0, -0.03, 0], kutular: [], tut: [] },
  parke: { kutle: 3.6, merkez: [0, 0.04, 0], kutular: [[0, 0.04, 0, 0.099, 0.04, 0.049]], tut: [[-0.099, 0.04, 0], [0.099, 0.04, 0]] }, parkeKirmizi: { kutle: 3.6, merkez: [0, 0.04, 0], kutular: [[0, 0.04, 0, 0.099, 0.04, 0.049]], tut: [[-0.099, 0.04, 0], [0.099, 0.04, 0]] },
  palet: { kutle: 1390, merkez: [0, 0.44, 0], kutular: [[0, 0.385, 0, 0.5, 0.385, 0.5]], tut: [] }, kum: { kutle: 1450, merkez: [0, 0.18, 0], kutular: [[0, 0.12, 0, 0.8, 0.12, 0.8], [0, 0.4, 0, 0.35, 0.16, 0.35]], tut: [] }, asfalt: { kutle: 1550, merkez: [0, 0.165, 0], kutular: [[0, 0.11, 0, 0.72, 0.11, 0.72], [0, 0.36, 0, 0.32, 0.14, 0.32]], tut: [] },
  agac: { kutle: 310, merkez: [0, 0.27, 0.35], kutular: [[0, 0.22, 1.4, 0.2, 0.22, 1.3], [0.02, 0.25, -0.5, 0.17, 0.17, 0.8], [-0.03, 0.37, -1.95, 0.13, 0.15, 0.7]], tut: [] }, dal0: { kutle: 9, merkez: [0.75, 0.2, -0.2], kutular: [[0.9, 0.25, -0.25, 0.9, 0.18, 0.4]], tut: [[0.1, 0, 0]] }, dal1: { kutle: 7, merkez: [0.62, 0.2, -0.18], kutular: [[0.75, 0.25, -0.22, 0.75, 0.18, 0.36]], tut: [[0.1, 0, 0]] },
  bankAyak: { kutle: 27, merkez: [0, 0.32, 0.03], kutular: [[0.72, 0.4, 0.03, 0.03, 0.4, 0.28], [-0.72, 0.4, 0.03, 0.03, 0.4, 0.28]], tut: [] }, lata: { kutle: 3.1, merkez: [0, 0, 0], kutular: [[0, 0, 0, 0.9, 0.019, 0.055]], tut: [[-0.4, 0, 0], [0.4, 0, 0]] }, lataYeni: { kutle: 3.1, merkez: [0, 0, 0], kutular: [[0, 0, 0, 0.9, 0.019, 0.055]], tut: [[-0.4, 0, 0], [0.4, 0, 0]] }, lataKirik: { kutle: 2.8, merkez: [0, -0.01, 0], kutular: [[0, 0, 0, 0.9, 0.019, 0.055]], tut: [[-0.6, 0, 0], [0.6, 0, 0]] },
  // el aletleri: başlangıç ana (alt) elin yeri, sap +Y, ağız -Y ucunda, alnı -Z. tut[1]: öteki el
  kurek: { kutle: 2.1, merkez: [0, -0.42, 0], uc: [0, -1.0, 0.04], kutular: [[0, -0.86, 0, 0.115, 0.14, 0.03], [0, -0.05, 0, 0.018, 0.62, 0.018]], tut: [[0, 0, 0], [0, 0.555, 0]] }, tirmik: { kutle: 1.7, merkez: [0, -0.4, 0], uc: [0, -0.87, -0.06], kutular: [[0, -0.86, -0.02, 0.2, 0.02, 0.05], [0, -0.1, 0, 0.016, 0.72, 0.016]], tut: [[0, 0, 0], [0, 0.48, 0]] }, supurge: { kutle: 1.1, merkez: [0, -0.35, 0], uc: [0, -0.83, 0], kutular: [[0, -0.76, 0, 0.21, 0.07, 0.045], [0, 0, 0, 0.015, 0.66, 0.015]], tut: [[0, 0, 0], [0, 0.5, 0]] }, levye: { kutle: 3.2, merkez: [0, -0.02, 0], uc: [0, -0.53, -0.095], kutular: [[0, 0, 0, 0.015, 0.52, 0.02]], tut: [[0, 0.05, 0], [0, 0.32, 0]] },
  termos: { kutle: 1.35, merkez: [0, 0.115, 0], kutular: [[0, 0.12, 0, 0.042, 0.12, 0.042]], tut: [[0.073, 0.13, 0]] }, termosKapak: { kutle: 0.09, merkez: [0, 0.04, 0], kutular: [[0, 0.036, 0, 0.04, 0.036, 0.04]], tut: [[0, 0.035, 0]] }, tabak: { kutle: 0.09, merkez: [0, 0.006, 0], kutular: [[0, 0.007, 0, 0.055, 0.007, 0.055]], tut: [[0.05, 0.01, 0]] }, kasik: { kutle: 0.012, merkez: [0, 0.002, 0], kutular: [[0, 0.002, 0, 0.055, 0.002, 0.008]], tut: [[0.05, 0.002, 0]] }, bardak: { kutle: 0.21, merkez: [0, 0.04, 0], kutular: [[0, 0.043, 0, 0.029, 0.043, 0.029]], tut: [[0, 0.072, 0]] },
  torba0: { kutle: 7, merkez: [0, 0.18, 0], kutular: [[0, 0.17, 0, 0.25, 0.17, 0.23]], tut: [[0, 0.36, 0]] }, torba1: { kutle: 6, merkez: [0, 0.18, 0], kutular: [[0, 0.17, 0, 0.25, 0.17, 0.23]], tut: [[0, 0.36, 0]] }, karton: { kutle: 0.8, merkez: [0, 0.15, 0], kutular: [[0, 0.15, 0, 0.24, 0.15, 0.17]], tut: [[-0.24, 0.2, 0], [0.24, 0.2, 0]] }, olcer: { kutle: 0.21, merkez: [0, 0.017, 0], kutular: [[0, 0.017, 0, 0.055, 0.017, 0.04]], tut: [[0, 0.017, 0]] }, olcer8: { kutle: 0.21, merkez: [0, 0.017, 0], kutular: [[0, 0.017, 0, 0.055, 0.017, 0.04]], tut: [[0, 0.017, 0]] }
};
// kir hesabı eşyanın yere göre yüksekliğini ister: başlangıcı yerde olmayan parçalar için eklenen yükseklik
const YUKSEK = { konKapak: 1.25, konAyak: 0.2, konTeker: 0.1, konCop: 1.1, konTasan: 1.2, dal0: 0.5, dal1: 0.5, lata: 1, lataYeni: 3, lataKirik: 0.6, kurek: 1.1, tirmik: 1, supurge: 1, levye: 1.2, termos: 3, termosKapak: 3, tabak: 3.8, kasik: 3.8, olcer: 3, olcer8: 3 };

const MINI = new Set(['tabak', 'kasik', 'termosKapak', 'olcer', 'olcer8']);
let G = null, SOZ = null;
/** Ağları arka planda örer. Bir kez çalışır */
export function esyaHazirla({ dilim = 6 } = {}) {
  return SOZ ||= (async () => { const t0 = performance.now(), S = await ordur('./tur/esyalar.js', dilim, 'esya'), d = new Dilim(dilim); if (S.doku) dokularKur(S.doku); const g = {}; let kose = 0, sira = 0; for (const [ad, l] of Object.entries(S.esya)) { g[ad] = l.map(q => { if (!q) return null; q.kemikli = false; const b = geometri(q); b.computeBoundingSphere(); b.computeBoundingBox(); kose += q.P.length / 3; sira += b.index.count; return b; }); await d.nefes(); } G = { g, kose, sira }; return { cesit: Object.keys(g).length, kose, ucgen: Object.fromEntries(Object.entries(g).map(([k, v]) => [k, v[0].index.count / 3])), sure: Math.round(performance.now() - t0) }; })().catch(h => { SOZ = null; throw h; });
}
export const esyaHazirMi = () => !!G;

const V = new THREE.Vector3(), V2 = new THREE.Vector3(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), BIR = new THREE.Vector3(1, 1, 1), KM = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), P4 = new THREE.Vector4();
/** Listedeki tek eşya. mat: dünya yerleşimi. bagla(nesne): her karede o nesneyle taşınır (el kemiği gibi) */
class Esya {
  constructor(t, tur) { this.takim = t; this.tur = tur; this.mat = new THREE.Matrix4(); this.no = t.ag.addInstance(t.kim[tur][0]); this.uzak = false; this._gor = true; this.p = new THREE.Vector4(0, 1, (YUKSEK[tur] || 0) / 4, 1); t.ag.setColorAt(this.no, this.p); this.ust = null; this.r = G.g[tur][0].boundingSphere.radius; }
  get bilgi() { return ESYA[this.tur]; }
  /** Dünya dizeyi verir */
  koy(m) { this.mat.copy(m); this._yaz(); return this; }
  /** yon: y açısı (rad) ya da Quaternion */
  yerlestir(x, y, z, yon = 0, olcek = 1) { this.mat.compose(V.set(x, y, z), yon.isQuaternion ? yon : Q.setFromAxisAngle(Y, yon), V2.setScalar(olcek)); this._yaz(); return this; }
  _yaz() { const k = this.takim.kok; M.copy(this.mat); const e = M.elements; e[12] -= k.x; e[13] -= k.y; e[14] -= k.z; this.takim.ag.setMatrixAt(this.no, M); this.takim.kirli = true; }
  bagla(nesne, ek = null) { this.ust = nesne; this.ek = ek && ek.clone(); if (nesne) this.takim.bagli.add(this); else this.takim.bagli.delete(this); return this; }
  goster(v) { if (this._gor !== !!v) { this._gor = !!v; this.takim.ag.setVisibleAt(this.no, this._gor); } return this; }
  /** kir: 0..1,5 çarpan. isik: ölçer lambası 0..1. renk: 0 yeşil .. 1 kırmızı (yalnız ölçer). soluk: 0..1 görünürlük */
  deger({ kir, isik, renk, soluk } = {}) { if (kir !== undefined) this.p.y = kir; if (isik !== undefined) this.p.x = isik; if (renk !== undefined) this.p.z = renk; if (soluk !== undefined) this.p.w = soluk; this.takim.ag.setColorAt(this.no, this.p); return this; }
  sil() { if (this.no < 0) return; this.bagla(null); this.takim.hep.delete(this); this.takim.mini.delete(this); this.takim.ag.deleteInstance(this.no); this.no = -1; }
}
export class Esyalar {
  /** en: en çok kaç parça (bir konteyner 13 parçadır). kok: yakın bir dünya noktası; yerler buna göre saklanır (uzak koordinatta titremesin) */
  constructor({ en = 400, kok = [0, 0, 0], kir = 0.75, pas = 0.6 } = {}) {
    this.mal2 = new Map();
    if (!G) throw new Error('önce esyaHazirla()'); this.kok = new THREE.Vector3(...kok); this.grup = new THREE.Group(); this.grup.name = 'esyalar'; this.grup.position.copy(this.kok); this.u = yuzeyDegerleri({}); this.u.uKir.value = kir; this.u.uPas.value = pas; this.mal = yuzeyMalzemesi(this.u, { ornekli: true, ad: 'is-esya' }); const b = this.ag = new THREE.BatchedMesh(en, G.kose, G.sira, this.mal); b.name = 'esya'; b.castShadow = b.receiveShadow = true; b.sortObjects = false; b.frustumCulled = false; b.renderOrder = -3; this.kim = {}; for (const [ad, [a, c]] of Object.entries(G.g)) { const i = b.addGeometry(a); this.kim[ad] = [i, c ? b.addGeometry(c) : i]; }
    // avuç içi kadar eşya gölge vermez: güneş gölgesinin gözü ondan iridir, ince tabakta kendi gölgesi benek yapar
    this.mini = new Set(); const go = b.onBeforeShadow, sn = b.onAfterShadow; b.onBeforeShadow = (...q) => { for (const e of this.mini) if (e._gor) b.setVisibleAt(e.no, false); go.apply(b, q); }; b.onAfterShadow = (...q) => { for (const e of this.mini) if (e._gor) b.setVisibleAt(e.no, true); sn?.apply(b, q); };
    b.setColorAt(b.addInstance(0), new THREE.Vector4(1, 1, 1, 1)); b.deleteInstance(0); this.hep = new Set(); this.bagli = new Set(); this.kirli = true; const l = new THREE.LOD(); l.name = 'duzey'; l.update = k => this._sec(k); this.grup.add(l, b);
  }
  ekle(tur, { yer = [0, 0, 0], yon = 0, olcek = 1, kir } = {}) { if (!this.kim[tur]) throw new Error('eşya yok: ' + tur); const e = new Esya(this, tur); this.hep.add(e); if (MINI.has(tur)) this.mini.add(e); e.yerlestir(yer[0], yer[1], yer[2], yon, olcek); if (kir !== undefined) e.deger({ kir }); return e; }
  konteyner(s) { return new Konteyner(this, s); }
  bank(s) { return new Bank(this, s); }
  agac(s) { return new DevrikAgac(this, s); }
  /** Tek başına ağ (film yakın çekimi ya da başka sahne için); geometrisi paylaşılır */
  tekil(tur) { const y = YUKSEK[tur] || 0; let mal = this.mal2.get(y); if (!mal) this.mal2.set(y, mal = yuzeyMalzemesi({ ...this.u, uYuk: { value: y } }, { ad: 'is-tekil' })); /* yerden yükseklik malzemeye verilir: yoksa eldeki tabağa yol çamuru sıçramış görünür */ const m = new THREE.Mesh(G.g[tur][0], mal); m.castShadow = m.receiveShadow = true; m.name = tur; return m; }
  hiz(kod) { this.u.uHiz.value = kod; return this; }
  _sec(k) {
    for (const e of this.bagli) { e.ust.updateWorldMatrix(true, false); e.mat.copy(e.ust.matrixWorld); if (e.ek) e.mat.multiply(e.ek); e._yaz(); } KM.setFromMatrixPosition(k.matrixWorld); const mer = k.isPerspectiveCamera ? 1.92 / (k.projectionMatrix.elements[5] || 1.92) : 1; if (!this.kirli && this._km && this._km.distanceToSquared(KM) < 0.02 && Math.abs(this._mer - mer) < 0.01) return; (this._km ||= new THREE.Vector3()).copy(KM); this._mer = mer; this.kirli = false;
    for (const e of this.hep) { const m = e.mat.elements, d = Math.hypot(m[12] - KM.x, m[13] - KM.y, m[14] - KM.z) * mer, uz = d > (3 + e.r * 13) * (e.uzak ? 0.92 : 1); if (uz !== e.uzak) { e.uzak = uz; this.ag.setGeometryIdAt(e.no, this.kim[e.tur][uz ? 1 : 0]); } }
  }
  /** İki nokta arasına gerilen kırmızı-beyaz uyarı şeridi (kendi çizimi). noktalar: [[x, y, z], …]; sarkma: metre */
  serit(noktalar, { sarkma = 0.06, en = 0.08 } = {}) {
    const P = [], N = [], U = [], B = [], I = []; let u = 0; for (let i = 0; i < noktalar.length - 1; i++) { const a = noktalar[i], b = noktalar[i + 1], uz = Math.hypot(b[0] - a[0], b[2] - a[2]), n = 14, nx = -(b[2] - a[2]) / uz, nz = (b[0] - a[0]) / uz; for (const s of [1, -1]) { const k0 = P.length / 3; for (let j = 0; j <= n; j++) { const t = j / n, x = a[0] + (b[0] - a[0]) * t, z = a[2] + (b[2] - a[2]) * t, y = a[1] + (b[1] - a[1]) * t - sarkma * 4 * t * (1 - t), bur = Math.sin(t * 7 + i) * 0.35 * Math.sin(t * Math.PI); for (const w of [0, 1]) { const h = (w - 0.5) * en; P.push(x - this.kok.x + nx * Math.sin(bur) * h, y + Math.cos(bur) * h - this.kok.y, z - this.kok.z + nz * Math.sin(bur) * h); N.push(nx * s * 127 * Math.cos(bur), -Math.sin(bur) * 127 * s, nz * s * 127 * Math.cos(bur), 0); U.push(w * en * 2000, (u + uz * t) * 2000 % 32000, en * 2000, 32000); B.push(10, 1, 235, 0); } if (j) { const q = k0 + j * 2; if (s > 0) I.push(q - 2, q, q - 1, q - 1, q, q + 1); else I.push(q - 2, q - 1, q, q - 1, q + 1, q); } } } u += uz; }
    const m = new THREE.Mesh(geometri({ P: new Float32Array(P), N: new Int8Array(N), U: new Int16Array(U), B: new Uint8Array(B), T: new Uint16Array(P.length / 3 * 2), I: new Uint16Array(I), kemikli: false }), this.mal2 ||= yuzeyMalzemesi(this.u, { ad: 'is-tekil' })); m.name = 'uyari-seridi'; m.castShadow = true; this.grup.add(m); return m;
  }
  boz() { this.grup.removeFromParent(); for (const c of [...this.grup.children]) if (c.isMesh && c !== this.ag) c.geometry.dispose(); this.ag.dispose(); this.mal.dispose(); for (const m of this.mal2.values()) m.dispose(); this.hep.clear(); this.bagli.clear(); }
}

// ---------------------------------------------------------------- konteyner
const KAPAK_EN = 262 * Math.PI / 180, YASLI = 0.52, C = KONTEYNER;   // YASLI: taşan çöpe yaslanan kapağın açısı
/** 770 litrelik konteyner. -Z yüzü kamyona bakar, kapağın menteşesi +Z'dedir */
export class Konteyner {
  constructor(t, { yer = [0, 0, 0], yon = 0, doluluk = 0.6, kapak = 0, kir = 1, olcer = null } = {}) {
    this.takim = t; const e = ad => t.ekle(ad, { kir }); this.govde = e('konGovde'); this.kap = e('konKapak'); this.ayak = [0, 1, 2, 3].map(() => e('konAyak')); this.tek = [0, 1, 2, 3].map(() => e('konTeker')); this.cop = e('konCop'); this.tasan = e('konTasan'); this.olc = null; this.mat = new THREE.Matrix4(); this.aci = 0; this.hizK = 0; this.don = [0.4, -0.7, 0.2, 1.1]; this.yuv = 0; this.dolu = doluluk; this.serbest = false; this.yerlestir(...yer, yon); this.doluluk(doluluk); this.kapak(kapak); if (olcer !== null) this.olcer(olcer);
  }
  get olcu() { return KONTEYNER; }
  /** Doluya göre toplam kütle (kg) */
  get kutle() { return C.kutle + Math.min(1.3, this.dolu) * C.hacim * C.yogunluk; }
  yerlestir(x, y, z, yon = 0) { this.mat.compose(V.set(x, y, z), Q.setFromAxisAngle(Y, yon), BIR); return this._koy(); }
  koy(m) { this.mat.copy(m); return this._koy(); }
  /** Kapak: 0 kapalı, 1 arkaya devrilmiş. Yer çekimine bırakmak için serbest = true ve adim(dt) */
  kapak(v) { this.aci = v * KAPAK_EN; this.hizK = 0; return this._koy(); }
  get kapakDegeri() { return this.aci / KAPAK_EN; }
  /** 0 boş, 1 ağzına kadar, 1,3 taşmış (torba ve kartonlar kapağı aralar) */
  doluluk(v) { this.dolu = v; this.cop.goster(v > 0.04); this.tasan.goster(v > 1.02); return this._koy(); }
  /** Doluluk ölçeri: v ölçülen doluluk (yeşil → kırmızı), null söker. guc: lambanın gücü */
  olcer(v, guc = 1) { if (v === null) { this.olc?.sil(); this.olc = null; return this; } this.olc ||= this.takim.ekle('olcer'); this.olc.deger({ isik: guc, renk: Math.min(1, Math.max(0, v)) }); return this._koy(); }
  /** Tekerlerin döndüğü yol (m) ve gövdeye göre yönleri (rad) */
  tekerlek(yol, yonler = null) { this.yuv = yol / C.tekerlek; if (yonler) this.don = yonler; return this._koy(); }
  _koy() {
    const m = this.mat; this.govde.koy(m); const tas = this.dolu > 1.02 ? YASLI : 0, a = Math.max(this.aci, tas); this.kap.koy(M2.makeRotationX(a).setPosition(...C.mentese).premultiply(m)); if (this.olc) this.olc.koy(new THREE.Matrix4().makeTranslation(0.36, 1.3 - C.mentese[1], -0.33 - C.mentese[2]).premultiply(M2)); C.tekerYerleri.forEach(([x, y, z], i) => { const k = new THREE.Matrix4().makeRotationY(this.don[i]).setPosition(x, 0.21, z).premultiply(m); this.ayak[i].koy(k); this.tek[i].koy(new THREE.Matrix4().makeRotationX(-this.yuv).setPosition(0, y - 0.21, 0.03).premultiply(k)); });
    const d = Math.min(1, Math.max(0.05, this.dolu)), k = 0.9 + 0.1 * d; this.cop.koy(new THREE.Matrix4().makeScale(k, 1, k).setPosition(0, 0.36 + d * 0.78, 0).premultiply(m)); const t = Math.min(1, Math.max(0, (this.dolu - 1.02) / 0.28)); this.tasan.koy(new THREE.Matrix4().makeScale(1, 0.7 + 0.3 * t, 1).setPosition(0, 1.1 + 0.1 * t, 0).premultiply(m)); return this;
  }
  /** Kapak sarkaç gibi menteşesinden sallanır: devrilen konteynerde kendiliğinden açılır, bırakılınca çarpıp kapanır */
  adim(dt) {
    if (!this.serbest) return this; const e = this.mat.elements, gy = -9.81 * e[5], gz = -9.81 * e[9], alt = this.dolu > 1.02 ? YASLI : 0; let n = Math.max(1, Math.ceil(dt / 0.008)); const h = dt / n; while (n--) { this.hizK += (1.85 * (Math.cos(this.aci) * gy + Math.sin(this.aci) * gz) - 1.1 * this.hizK) * h; this.aci += this.hizK * h; if (this.aci < alt) { this.aci = alt; this.vurdu = Math.abs(this.hizK); this.hizK = Math.abs(this.hizK) > 0.6 ? -this.hizK * 0.22 : 0; } else if (this.aci > KAPAK_EN) { this.aci = KAPAK_EN; this.hizK *= -0.2; } } return this._koy();
  }
  /** Dünya noktası: 'pimSag', 'pimSol', 'kulpSag', 'kulpSol', 'kapakKulp', 'agiz' */
  nokta(ad, v = new THREE.Vector3()) { if (ad === 'kapakKulp') return v.set(0, 0.012, -0.85).applyMatrix4(this.kap.mat); const N = { pimSag: C.pim, pimSol: [-C.pim[0], C.pim[1], 0], kulpSag: [0.3, 0.98, 0.43], kulpSol: [-0.3, 0.98, 0.43], agiz: [0, 1.2, 0] }[ad]; return v.set(...N).applyMatrix4(this.mat); }
  sil() { for (const e of [this.govde, this.kap, ...this.ayak, ...this.tek, this.cop, this.tasan, this.olc]) e?.sil(); }
}
/** Konteyneri çöp kamyonunun çatalına bağlar: değer(v) çatalı ve konteyneri birlikte oynatır, adim(dt) kapağı sallar, dökülen torbaları tekneye düşürür */
export class CatalIsi {
  constructor(arac, kon) { this.arac = arac; this.kon = kon; this.v = 0; this.dok = []; this.tutuk = false; this.ilkDolu = kon.dolu; this.zem = kon.mat.clone(); this.akan = 0; }
  /** Konteynerin çatalın önünde durması gereken yer (dünya dizeyi); yer yüksekliği aracınki kabul edilir */
  static yer(arac, m = new THREE.Matrix4()) { const [y, z] = arac.olcu.catalYeri; return m.makeTranslation(0, y - C.pim[1], z).premultiply(arac.grup.matrixWorld); }
  deger(v) {
    const a = this.arac, k = this.kon; this.v = v; a.hareket('catal', v); a.iskelet.zincirle(); const n = a.nokta('catalOrta'); n.updateMatrix(); const f = M.copy(a.iskelet.zincir[a.H.A.no.get('catal')]).multiply(n.matrix).premultiply(a.grup.matrixWorld); if (v >= 0.1) { if (!this.tutuk) { this.tutuk = true; k.serbest = true; } k.koy(M2.makeTranslation(0, -C.pim[1], 0).premultiply(f)); } else if (this.tutuk) { this.tutuk = false; k.koy(CatalIsi.yer(a, M2)); k.serbest = k.aci > 0.02; } return this;
  }
  adim(dt) {
    const k = this.kon; k.adim(dt); const e = k.mat.elements, eg = Math.acos(Math.min(1, Math.max(-1, e[5]))); if (this.tutuk && eg > 1.75 && k.dolu > 0.02) { const once = k.dolu; k.doluluk(Math.max(0, k.dolu - dt * 0.75)); this.akan += once - k.dolu; while (this.akan > 0.075) { this.akan -= 0.075; const s = this.dok.length, r = i => (Math.sin(s * 12.9898 + i * 78.233) * 43758.5453 % 1 + 1) % 1, t = s % 4 === 3 ? 'karton' : s % 3 === 1 ? 'torba1' : 'torba0', p = V.set((r(1) - 0.5) * 0.9, 1.02, (r(2) - 0.4) * 0.45).applyMatrix4(k.mat).clone(); this.dok.push({ e: k.takim.ekle(t, { yer: [p.x, p.y, p.z], olcek: 0.75 }), p, h: V2.set(0, -0.4, 0).add(V.set(0, 0, -0.9 - r(3) * 0.5).transformDirection(this.arac.grup.matrixWorld)).clone(), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(r(4) * 6, r(5) * 6, r(6) * 6)), w: new THREE.Vector3(r(7) - 0.5, r(8) - 0.5, r(9) - 0.5).multiplyScalar(5), t: 0 }); } }
    for (const d of this.dok) { if (!d.e) continue; d.h.y -= 9.81 * dt; d.p.addScaledVector(d.h, dt); d.q.premultiply(Q.setFromAxisAngle(V.copy(d.w).normalize(), d.w.length() * dt)); d.t += dt; const y0 = this.arac.grup.matrixWorld.elements[13]; V.copy(d.p).applyMatrix4(M.copy(this.arac.grup.matrixWorld).invert()); if (d.p.y < y0 + 0.95 || (V.z < 3.6 && d.p.y < y0 + 1.5)) { d.e.sil(); d.e = null; this.arac.hareket('dolu', Math.min(1, (this.arac.deger.dolu || 0) + 0.035)); } else d.e.yerlestir(d.p.x, d.p.y, d.p.z, d.q, 0.75); } return this;
  }
  bitir() { for (const d of this.dok) d.e?.sil(); this.dok = []; }
}

// ---------------------------------------------------------------- bank ve ağaç
const LATA = [[0.432, -0.13, 0], [0.427, -0.005, 0], [0.424, 0.12, 0], [0.56, 0.232, 1.42], [0.72, 0.262, 1.42]];   // y, z, eğim
export class Bank {
  /** kirik: kırık lataların sıra numaraları (0-2 oturak, 3-4 arkalık) */
  constructor(t, { yer = [0, 0, 0], yon = 0, kirik = [1] } = {}) { this.takim = t; this.mat = new THREE.Matrix4().compose(new THREE.Vector3(...yer), new THREE.Quaternion().setFromAxisAngle(Y, yon), BIR); this.ayak = t.ekle('bankAyak'); this.ayak.koy(this.mat); this.lata = LATA.map((l, i) => { const e = t.ekle(kirik.includes(i) ? 'lataKirik' : 'lata'); e.koy(this.lataYeri(i)); return e; }); }
  lataYeri(i, m = new THREE.Matrix4()) { const [y, z, a] = LATA[i]; return m.makeRotationX(-a).setPosition(0, y + (a ? 0 : 0.012), z).premultiply(this.mat); }
  /** Latayı söker; dönen eşya taşınabilir (yere konur ya da elde tutulur) */
  sok(i) { const e = this.lata[i]; this.lata[i] = null; return e; }
  /** Yeni lata takar */
  tak(i, e = this.takim.ekle('lataYeni')) { this.lata[i]?.sil(); e.bagla(null); e.koy(this.lataYeri(i)); this.lata[i] = e; return e; }
  sil() { this.ayak.sil(); for (const e of this.lata) e?.sil(); }
}
export class DevrikAgac {
  constructor(t, { yer = [0, 0, 0], yon = 0 } = {}) { this.mat = new THREE.Matrix4().compose(new THREE.Vector3(...yer), new THREE.Quaternion().setFromAxisAngle(Y, yon), BIR); this.govde = t.ekle('agac'); this.govde.koy(this.mat); this.dal = DAL_YER.map(([, s], i) => { const p = dalNoktasi(i), e = t.ekle(i & 1 ? 'dal1' : 'dal0'), k = 1 - i * 0.07; e.koy(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, (s > 0 ? 0.35 : Math.PI - 0.35) + i * 0.13 * s, 0.12)), new THREE.Vector3(k, k, k)).premultiply(this.mat)); return e; }); }
  /** Dalın kesileceği yer (dünya) */
  kesimYeri(i, v = new THREE.Vector3()) { return v.set(...dalNoktasi(i)).applyMatrix4(this.mat); }
  /** Dalı ayırır; dönen eşya bundan sonra serbesttir (düşürmek, taşımak çağırana kalır) */
  kes(i) { const e = this.dal[i]; this.dal[i] = null; return e; }
  sil() { this.govde.sil(); for (const e of this.dal) e?.sil(); }
}

// ---------------------------------------------------------------- çay bardağı ve buhar
/** İnce belli bardak: cam + çay. seviye 0..1. tabak ve kaşık istenirse eklenir (E: Esyalar) */
export function cayBardagi({ seviye = 0.86, E = null } = {}) {
  const g = new THREE.Group(); g.name = 'cay-bardagi'; const dis = [[0.0001, 0], [0.017, 0], [0.0195, 0.0015], [0.0212, 0.006], [0.0222, 0.014], [0.0222, 0.021], [0.0202, 0.031], [0.0187, 0.039], [0.0186, 0.045], [0.0203, 0.056], [0.0232, 0.068], [0.0262, 0.079], [0.0274, 0.0845]], ic = y => { for (let i = 1; i < dis.length; i++) if (y <= dis[i][1]) { const a = dis[i - 1], b = dis[i], t = (y - a[1]) / Math.max(1e-6, b[1] - a[1]); return a[0] + (b[0] - a[0]) * t - 0.0013; } return 0.026; }, L2 = l => l.map(p => new THREE.Vector2(p[0], p[1])), hy = []; for (let y = 0.0845; y > 0.0075; y -= 0.0055) hy.push([ic(y), y]); hy.push([ic(0.0075) * 0.9, 0.0068], [0.0001, 0.0062]);
  const cam = new THREE.Mesh(new THREE.LatheGeometry(L2([...dis, [0.0272, 0.0855], [0.0263, 0.0855], ...hy]), 48), new THREE.MeshStandardMaterial({ color: '#dfeae6', roughness: 0.03, metalness: 0, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor })); cam.material.onBeforeCompile = s => { s.vertexShader = 'varying float vBy;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vBy = position.y;'); s.fragmentShader = 'varying float vBy;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'float dp = smoothstep( 0.0105, 0.004, vBy ), kn = 1.0 - abs( dot( normalize( vNormal ), normalize( vViewPosition ) ) ); diffuseColor.a = clamp( 0.02 + 0.2 * kn * kn * kn * kn, 0.0, 0.3 ) + dp * 0.17; outgoingLight = ( 1.0 - 0.75 * dp ) * ( reflectedLight.directSpecular + reflectedLight.indirectSpecular * mix( 0.6, 0.1, kn ) ) + totalDiffuse * diffuseColor.a * 0.35 * ( 1.0 - 0.6 * dp );   // kalın dip ışığı yutar, yoksa tabağın üstünde beyaz halka olur; cam dört kat üst üste biner: katların yansıması toplanıp süt gibi görünmesin\n#include <opaque_fragment>'); }; cam.renderOrder = 4; cam.name = 'cam';
  const ust = 0.009 + seviye * 0.068, cp = [[0.0001, 0.0078], [ic(0.0085) * 0.93, 0.0082]]; for (let y = 0.0095; y < ust; y += 0.003) cp.push([ic(y) - 0.0004, y]); cp.push([ic(ust) - 0.0004, ust], [ic(ust) - 0.0012, ust - 0.0006], [0.0001, ust - 0.0008]);
  // çay: ince yerde kızıl, kalın yerde koyu; arkadan gelen ışığı süzer
  const cay = new THREE.Mesh(new THREE.LatheGeometry(L2(cp), 40), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.08, metalness: 0 })); cay.material.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float kn = 1.0 - abs( dot( normalize( vNormal ), normalize( vViewPosition ) ) ), us = smoothstep( 0.7, 0.95, inverseTransformDirection( normal, viewMatrix ).y ); vec3 cr = mix( mix( vec3( 0.12, 0.011, 0.002 ), vec3( 0.72, 0.13, 0.012 ), kn * kn ), vec3( 0.2, 0.028, 0.004 ), us ); outgoingLight = cr * dot( totalDiffuse, vec3( 0.34, 0.46, 0.2 ) ) + totalSpecular * mix( 0.1, 0.32, us );   // renk gelen ışığın renginden değil çaydan gelir: mavi gök altında morarmaz\n#include <opaque_fragment>'); }; cay.name = 'cay'; cay.castShadow = true; g.add(cay, cam); if (E) { const t = E.tekil('tabak'), k = E.tekil('kasik'); t.position.y = -0.0035; k.position.set(0.006, 0.0095, 0.031); k.rotation.y = 0.35; g.add(t, k); g.tabak = t; g.kasik = k; }
  g.boz = () => { g.removeFromParent(); for (const m of [cam, cay]) { m.geometry.dispose(); m.material.dispose(); } }; return g;
}
/** Buhar (çay, termos, sıcak asfalt): ayrı ağ, tek dörtgen, kameraya döner. adim(dt); guc 0..1; boy metre */
export function buhar({ boy = 0.16, en = 0.07, guc = 0.5, renk = '#dfe6ea' } = {}) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, guc: { value: guc }, renk: { value: new THREE.Color(renk) }, olc: { value: new THREE.Vector2(en, boy) }, uGece: ORTAM.gece }, vertexShader: 'uniform vec2 olc; varying vec2 u; void main() { u = uv; vec4 m = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ); vec3 yk = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz ), sg = normalize( cross( yk, normalize( -m.xyz ) ) ); m.xyz += sg * ( uv.x - 0.5 ) * olc.x * ( 0.75 + uv.y * 0.9 ) + yk * uv.y * olc.y; gl_Position = projectionMatrix * m; }',
    fragmentShader: 'uniform float t, guc, uGece; uniform vec3 renk; varying vec2 u; float h( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); } float g( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( h( i ), h( i + vec2( 1, 0 ) ), f.x ), mix( h( i + vec2( 0, 1 ) ), h( i + vec2( 1, 1 ) ), f.x ), f.y ); } void main() { vec2 p = u; float y = p.y; p.x += ( g( vec2( y * 2.2 - t * 0.55, t * 0.17 ) ) - 0.5 ) * 0.55 * y; float a = g( vec2( p.x * 5.0, y * 3.2 - t * 0.9 ) ) * 0.6 + g( vec2( p.x * 11.0 + 3.0, y * 6.5 - t * 1.5 ) ) * 0.4; float k = smoothstep( 0.5, 0.05, abs( p.x - 0.5 ) * ( 1.35 - y * 0.4 ) ) * smoothstep( 0.0, 0.12, y ) * smoothstep( 1.0, 0.35, y ); gl_FragColor = vec4( renk * mix( 0.85, 0.16, uGece ), smoothstep( 0.36, 0.85, a ) * k * guc );\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }' });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); o.name = 'buhar'; o.frustumCulled = false; o.renderOrder = 6; o.adim = dt => { m.uniforms.t.value += dt; return o; }; o.guc = v => { m.uniforms.guc.value = v; return o; }; o.boz = () => { o.removeFromParent(); o.geometry.dispose(); m.dispose(); }; return o;
}
