// 5. görevin dönüşü: Mevlana Caddesi, 04.40. Kar yükünden raylara eğilmiş ağaç, kürenmiş tek şerit, farları ağaca bakan kar aracı. İki ara sahne ve oyun aynı dünyayı kullanır.
// Ağaç 6. görevde devrilecek olanın kendisidir: yeri firtina.js'ten, gövdesi ve tebeşir üçgeni kutuk.js'ten gelir.
//   const A = agacDunya(d);  A.silkele(dt), A.birakti(), A.ciz(n), A.adim(dt);  A.birak()
import * as THREE from 'three'; import { AGAC, KAMYON, RAY, RAY_YON } from './firtina.js'; import { BUYUK, eksen, yuzey, dalDurusu, Tebesir } from './alet/kutuk.js'; import { hatYeri, SonTramvay } from './alet/tram.js'; import { Serit, yuvarla, kaydir } from './yuzey/serit.js'; import { KarAlani, EN, sutunY } from './yuzey/kar-alani.js'; import { KarOrtu } from './yuzey/kar-ortu.js'; import { Direkler } from './alet/direk.js'; import { Serpinti } from './alet/serpinti.js'; import { karAc } from './hava/kar.js'; import { karsiz } from './kar-dunya.js'; import { ekli } from './yuzey/ham-zemin.js'; import { Alet } from './alet/el.js'; import { mergeVertices } from '../../vendor/three/addons/utils/BufferGeometryUtils.js';
const sik = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), yum = (a, b, v) => { const t = sik((v - a) / (b - a)); return t * t * (3 - 2 * t); }, kars = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const V = new THREE.Vector3(), W = new THREE.Vector3(), H1 = new THREE.Vector3(), H2 = new THREE.Vector3(), H3 = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), BIR = new THREE.Vector3(BUYUK, BUYUK, BUYUK), YE = new THREE.Vector3(0, 1, 0);
/** Gövdenin yerden açısı (rad): karla yüklüyken, silkelenince. 6. görevde 1,36'da durur, sonra devrilir */
export const EGIK = 0.98, DOGRU = 1.18;
/** Ağacın dibi; oyunun başladığı yer ve ağacın başında durulan yer */
export const DIP = { x: AGAC.x + Math.sin(AGAC.yon) * 2.45 * BUYUK, z: AGAC.z + Math.cos(AGAC.yon) * 2.45 * BUYUK }, BASLA = { x: 129.6, z: 41.4, bas: -1.17 }, ARAC = { x: 132.6, y: 0 };
const PAY = 3.6, BOY = 132;                                                    // şerit raydan bu kadar güneyde uzanır: ray da ağacın dibi de içinde kalır
/** Dallar: 6. görevin açılışındaki ağaçla aynı tepe [dal, dönüş, boy] + karla ağırlaşan üç dal */
const TEPE = [[0, 0.7, 1.1], [1, 1.3, 0.9], [2, -0.8, 1.15], [3, 2.3, 1], [1, -1.5, 0.95], [2, 3.4, 0.85], [3, -2.4, 0.9], [0, -0.2, 1.05], [2, 1.9, 0.95], [1, 0.3, 0.9]];

function seritAl(d) {
  const T = d.trafik?.tram, h = T?.t?.find?.(t => t.h.ad === 'adliye')?.h, l = []; if (h) { const s0 = hatYeri(h, AGAC.x, RAY(AGAC.x)), c = [0, 0, 0]; for (let s = s0 - BOY / 2; s <= s0 + BOY / 2; s += 3) { h.nokta(s, c); l.push([c[0], c[2]]); } if (l[0][0] < l.at(-1)[0]) l.reverse(); } else for (let x = AGAC.x + BOY / 2; x >= AGAC.x - BOY / 2; x -= 3) l.push([x, RAY(x)]);
  return new Serit(yuvarla(kaydir(l, -PAY), 12));   // batıya gider: ray sağda (+PAY), ağaç solda
}
export class AgacDunya {
  constructor(d) {
    this.d = d; this.t = 0; const g = this.grup = new THREE.Group(); g.name = 'agac-dunya'; d.grup.add(g); d.trafikAz(0); d.saat(4.7, 'bulutlu'); this.kar = karAc(d).kar(1, { yagis: 0.3 }); karsiz(d.isci?.grup, true); const S = this.S = seritAl(d), asil = d.yaya.zemin; this.eskiZemin = { yaya: d.yaya.zemin, oyuncu: d.oyuncu.zemin }; this.taban = (s, y) => { const p = S.yer(s, y, this._t ||= {}); return d.zemin(p.x, p.z); };
    const A = this.alan = new KarAlani(S, () => 0.17); for (let i = 0; i < A.n; i++) for (let j = 0; j < EN; j++) { const y = sutunY(j), r = Math.abs(Math.abs(y - PAY) - 0.72); if (r < 0.13) { A.h[i * EN + j] = 0.006; A.iz[i * EN + j] = 1; } else if (Math.abs(y - PAY) < 0.62) A.h[i * EN + j] *= 0.72; }   // tramvayın temiz tuttuğu iki ince çizgi
    // araç: kürediği şeridin ucunda durur, farları ağaca bakar
    const o = S.bul(ARAC.x, KAMYON.z + 0.5), k = this.arac = d.arac('kar'); this.as = o.s; this.ay = -0.7; A.acik(4, o.s + 3.4, this.ay); k.kir(0.6); k.hareket('bicak', 1); k.hareket('aci', 0.5 + 8 / 60); k.hareket('tuz', 0.12); this.aracKoy(o.s);
    const dl = []; for (let s = o.s % 30; s < S.boy; s += 30) { const p = S.yer(s + 9, -7.4); if (Math.hypot(p.x - DIP.x, p.z - DIP.z) > 9) dl.push([p.x, p.z, p.bas + Math.PI / 2, 0.8]); } this.direk = new Direkler(d, dl); g.add(this.direk.grup); this.ortu = new KarOrtu(d, A, this.taban, this.direk.l); g.add(this.ortu.grup); this.ser = new Serpinti(d, { n: 700 }); g.add(this.ser.ag);
    // ağaç
    const X = this.E = d.esyalar(AGAC.x, AGAC.z); this.agac = X.agac({ yer: [AGAC.x, d.zemin(AGAC.x, AGAC.z), AGAC.z], yon: AGAC.yon }); const gv = this.govAg = X.tekil?.('agac'); if (gv?.isMesh) { this.agac.govde.sil(); karsiz(gv, true); gv.matrixAutoUpdate = false; gv.frustumCulled = false; g.add(gv); } else this.govAg = null; this.gov = new THREE.Group(); this.gov.name = 'kutuk'; this.gov.scale.setScalar(BUYUK); d.isle?.(this.gov); g.add(this.gov); this.dallar = this.agac.dal.map((e, i) => ({ e, m: dalDurusu(i) }));
    this.dallar.push(...TEPE.map(([no, a, b], n) => { const m = dalDurusu(no), y = new THREE.Vector3().setFromMatrixPosition(m); return { e: X.ekle(n & 1 ? 'dal1' : 'dal0'), m: new THREE.Matrix4().makeTranslation(0, 0.3, y.z - 0.25 - (n % 7) * 0.12).multiply(new THREE.Matrix4().makeRotationZ(a)).multiply(new THREE.Matrix4().makeScale(b, b, b)).multiply(new THREE.Matrix4().makeRotationY(0.4)) }; }));
    this.teb = new Tebesir(); d.isle?.(this.teb.ag); karsiz(this.teb.ag, true); this.gov.add(this.teb.ag); this.teb.ag.visible = false; this._yuk(); this._kok(); d.isle?.(g);
    this.tram = d.trafik?.tram?.t ? new SonTramvay(d.trafik.tram, { x: AGAC.x, z: RAY(AGAC.x) }) : null; if (this.tram) this.tram.kal = 900;   // ilk tramvay 05.30'dadır: o ana kadar hat boştur
    this.kurek = d.E?.tekil ? new Alet(d, 'kurek') : null; this.kurek?.goster(false); this.egim = EGIK; this.dogrul = 0; this.guc = 0; this.sars = 0; this.don = 0; this.agacKoy(); const kt = ekli((x, z) => this.ayak(x, z), d.zemin); d.yaya.zemin = kt; d.oyuncu.zemin = kt; void asil; this.bosalt = d.parkBosalt?.([[112, 38], [120, 41], [128, 42], [136, 42], [144, 43], [152, 44], [124, 33], [134, 34]], 7); this.adim(0);
  }
  /** Dallardaki kar yükü: her öbek kendi dalına bağlıdır, sırası gelince düşer */
  _yuk() {
    const ham = new THREE.IcosahedronGeometry(1, 4); ham.deleteAttribute('normal'); ham.deleteAttribute('uv'); const q = mergeVertices(ham, 1e-4), p = q.attributes.position; for (let i = 0; i < p.count; i++) { V.fromBufferAttribute(p, i); const n = 1 + 0.13 * Math.sin(V.x * 3.1 + V.z * 2.3) + 0.08 * Math.sin(V.y * 4 + V.x * 5.1) + 0.05 * Math.sin(V.x * 9 + V.z * 7); p.setXYZ(i, V.x * n, V.y * n * (V.y < 0 ? 0.22 : 0.62), V.z * n); } q.computeVertexNormals(); const l = this.obek = []; this.dallar.forEach((D, i) => { for (let k = 0; k < 9; k++) { const u = 0.28 + k * 0.165, r = kars(i * 7 + k), a = new THREE.Vector3(u * (0.95 + 0.1 * r), 0.26 + 0.1 * r, (r - 0.5) * 0.5 - u * 0.2); l.push({ D, a, b: 0.065 + 0.075 * kars(i * 13 + k * 3) ** 1.5, sira: kars(i * 31 + k * 17), t: -1, y: 0, vy: 0 }); } });
    const m = new THREE.MeshStandardMaterial({ color: '#dfe6ee', roughness: 0.86 }); m.defines = { ...m.defines, KARSIZ: 1 }; const I = this.obekAg = new THREE.InstancedMesh(q, m, l.length); I.castShadow = I.receiveShadow = true; I.frustumCulled = false; I.name = 'kar-obek'; this.grup.add(I);
  }
  /** Kökün kalkan yanı: karın içinden çıkan kara toprak ve yarık */
  _kok() {
    const n = 40, r = 9, P = [], I = []; for (let j = 0; j <= r; j++) for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, q = j / r, ku = (0.5 + 0.5 * Math.cos(a)) * (1 - 0.62 * Math.max(0, Math.sin(a)) ** 1.5), R = (0.95 + 0.22 * Math.sin(a * 3 + 1) + 0.1 * Math.sin(a * 7)) * q, h = q < 1 ? (0.05 + 0.4 * ku * yum(1.02, 0.72, q) + 0.07 * Math.sin(a * 9 + q * 11) * q + 0.05 * Math.sin(a * 17 - q * 23)) * yum(1, 0.86, q) : -0.05; P.push(Math.sin(a) * R, h, Math.cos(a) * R); } for (let j = 0; j < r; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; I.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setIndex(I); q.computeVertexNormals(); const m = new THREE.MeshStandardMaterial({ color: '#2a1d13', roughness: 0.96 }); m.defines = { ...m.defines, KARSIZ: 1 }; const o = this.kok = new THREE.Mesh(q, m); o.position.set(DIP.x, this.d.zemin(DIP.x, DIP.z) + 0.05, DIP.z); o.rotation.y = AGAC.yon; o.receiveShadow = o.castShadow = true; this.grup.add(o);
  }
  /** Aracı şeritte s metresine koyar */
  aracKoy(s) { const k = this.arac, p = this.S.yer(s, this.ay), d = this.d, sn = Math.sin(p.bas), cs = Math.cos(p.bas), y = q => { const a = this.S.bul(p.x + sn * q, p.z - cs * q, s, this._k ||= {}); return this.taban(a.s, a.y) + 0.03; }, on = y(2), ar = y(-2), g = k.grup; g.position.set(p.x, (on + ar) / 2, p.z); g.rotation.set(0, 0, 0); g.rotateY(-p.bas); g.rotateX(Math.atan2(on - ar, 4)); k.teker(k.tekerler.map(() => s / (k.olcu.yaricap || 0.5)), 0); g.updateMatrixWorld(true); this.aS = s; this.aBas = p.bas; void d; return this; }
  /** Gövdeyi eğimine göre diker: dip yerinde kalır (g6acilis.js ile aynı bağıntı) */
  agacKoy() {
    const d = this.d, y = d.zemin(AGAC.x, AGAC.z), k = 2.45 * BUYUK, a = this.egim + this.sallan(), g = this.gov; V.set(0, 0, k * (1 - Math.cos(a))).applyAxisAngle(YE, AGAC.yon); g.position.set(AGAC.x + V.x, y + k * Math.sin(a), AGAC.z + V.z); g.quaternion.setFromEuler(E.set(a, AGAC.yon, this.yan || 0)); g.updateMatrixWorld(true); if (this.govAg) { this.govAg.matrix.copy(g.matrixWorld); this.govAg.matrixWorldNeedsUpdate = true; } else this.agac.govde.koy(g.matrixWorld); for (const D of this.dallar) { D.w = (D.w ||= new THREE.Matrix4()).multiplyMatrices(g.matrixWorld, D.m); D.e.koy(D.w); }
    this.obek.forEach((o, i) => { if (o.t < 0) { V.copy(o.a).applyMatrix4(o.D.w); o.x = V.x; o.y = V.y; o.z = V.z; } const b = o.bit ? 0 : o.b * (o.t < 0 ? 1 : 0.85) * BUYUK; const we = o.D.w.elements; Q.setFromAxisAngle(YE, Math.atan2(-we[2], we[0]) + (kars(i * 5) - 0.5) * 0.7); M.compose(V.set(o.x, o.y, o.z), Q, W.set(b * (1.7 + 0.9 * kars(i * 3)), b, b * 1.05)); this.obekAg.setMatrixAt(i, M); }); this.obekAg.instanceMatrix.needsUpdate = true;
  }
  sallan() { return 0.007 * Math.sin(this.t * 1.1) + 0.004 * Math.sin(this.t * 2.3) + this.sars * 0.02 * Math.sin(this.t * 15); }
  /** Kabuktaki yerin dünyadaki yeri. s: gövdenin çevresi (0 üst, + doğu), t: 0 kök … 5 uç */
  kabuk(s, t, pay = 0, o = new THREE.Vector3()) { return o.set(...yuzey(s, t, pay)).applyMatrix4(this.gov.matrixWorld); }
  uc(no, u, pay = 0, o = new THREE.Vector3()) { return o.set(...this.teb.uc(no, u, pay)).applyMatrix4(this.gov.matrixWorld); }
  /** Yakınına gelen kişinin karı ezmesi ve bastığı kot */
  ayak(x, z) { const o = this.S.bul(x, z, null, this._a ||= {}), h = this.d.zemin(x, z); return h + (Math.abs(o.y) < 5.4 && o.s > 0 && o.s < this.S.boy ? this.alan.oku(o.s, o.y) * 0.55 : 0.05) + 0.015; }
  izBirak(x, z) { if (Math.hypot(x - (this.ix ?? 1e9), z - (this.iz ?? 1e9)) < 0.36) return; const bas = Math.atan2(x - (this.ix ?? x), -(z - (this.iz ?? z))); this.ix = x; this.iz = z; this.ayakNo = -(this.ayakNo || 1); this.alan.ez(x + Math.cos(bas) * 0.11 * this.ayakNo, z + Math.sin(bas) * 0.11 * this.ayakNo, null, 0.22, 0.3); }
  /** p: düşen karın oranı 0…1. Gövde her an yerinde titrer, yük azaldıkça doğrulur */
  silkele(p) { for (const o of this.obek) if (o.t < 0 && o.sira < p) { o.t = 0; o.vy = -0.2; o.vx = (kars(o.sira * 99) - 0.5) * 0.7; o.vz = (kars(o.sira * 57) - 0.5) * 0.7; } this.guc = p; this.dogrul = yum(0.1, 1, p); }
  /** Silkelenmiş ağaç: kayıttan ya da sahneden */
  bitir() { for (const o of this.obek) { o.t = 9; o.bit = o.sira < 0.86; if (!o.bit) o.t = -1; } this.guc = this.dogrul = 1; this.egim = DOGRU; this.agacKoy(); return this; }
  ciz(n, ak = 0) { this.teb.ag.visible = n > 0.01; this.teb.ciz(ak, n); }
  _dus(dt) {
    for (const o of this.obek) { if (o.t < 0 || o.bit) continue; o.t += dt; o.vy -= 9.81 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; if (Math.random() < dt * 22) this.ser.at(o.x, o.y + 0.1, o.z, o.vx, o.vy * 0.3, o.vz, 0.1 + Math.random() * 0.16, 1.2, { a: 0.22, buyu: 0.5, sur: 3.4 }); const h = this.d.zemin(o.x, o.z) + 0.1; if (o.y > h) continue; o.bit = true; const s = this.S.bul(o.x, o.z); if (Math.abs(s.y) < 4.8) for (let k = 0; k < 5; k++) this.alan._ekle(s.s + (kars(k + o.sira) - 0.5) * 0.7, s.y + (kars(k * 3 + o.sira) - 0.5) * 0.7, 0.0035); this.dustu = (this.dustu || 0) + 1; for (let k = 0; k < 9; k++) { const a = Math.random() * 6.28, q = 0.7 + Math.random() * 1.6; this.ser.at(o.x, h, o.z, Math.cos(a) * q, 0.5 + Math.random() * 1.5, Math.sin(a) * q, k < 5 ? 0.035 + Math.random() * 0.05 : 0.22 + Math.random() * 0.2, 0.9, k < 5 ? { a: 0.9, sur: 0.8 } : { a: 0.12, buyu: 0.7, sur: 3.4 }); } }
  }
  adim(dt) {
    this.t += dt; this.sars *= Math.exp(-dt * 2.4); this.egim += (EGIK + (DOGRU - EGIK) * this.dogrul - this.egim) * (1 - Math.exp(-dt * 1.6)); this._dus(dt); this.agacKoy(); this.kar.adim(dt); this.direk.adim(); this.ser.ruzgar[0] = this.kar.akis?.x || 0; this.ser.ruzgar[1] = this.kar.akis?.z || 0; this.ser.adim(dt); this.ortu.adim(this.bakS ?? this.S.bul(this.d.kam?.position.x ?? AGAC.x, this.d.kam?.position.z ?? AGAC.z).s + 12); if ((this.bos = (this.bos ?? 0) - dt) < 0) { this.bos = 1.2; this.bosalt?.(); }
    const N = this.d.yonet, k = this.arac; k.isik({ far: this.far ?? 0.7, park: 1, tepe: 1, calisma: 0.3, fren: this.fren ? 1 : 0 }); N.far(k); N.tepe(k, 0.24); if (this.isikYeri) N.lambaKoy(...this.isikYeri); else N.calisma(k, 0.3);
  }
  /** Ağacın dibi ve araç: içinden geçilmez */
  /** Silkeleyenin yeri: en alçak dalın altı */
  get silkYer() { const D = this.dallar[0]; V.set(1.1, 0.22, 0).applyMatrix4(D.w); return { x: V.x + 0.42, z: V.z + 0.5, bas: Math.atan2(-0.42, 0.5), dal: V.clone() }; }
  /** Küreği dala dayar: ağzı dalda, sapı kişinin ellerinde. w: 0 omuzda … 1 dalda; t: sallama */
  kurekDala(w, t) { const K = this.kurek, i = this.d.isci, y = this.silkYer; if (!K) return; const c = Math.cos(i.bas), s = Math.sin(i.bas), sa = Math.sin(t * 13) * 0.07 * w; H1.set(i.x + s * 0.3 + c * 0.1 + s * sa, i.y + 1.02, i.z - c * 0.3 + s * 0.1 - c * sa); y.dal.x += s * sa * 1.6; y.dal.z -= c * sa * 1.6; y.dal.y += sa * 0.8; H2.set(H1.x - s * 0.1, H1.y + 1.5, H1.z + c * 0.1).lerp(y.dal, w); W.subVectors(H1, H2).normalize(); K.goster(true).koy(H2, W, H3.set(s, 0.2, -c)); K.eller(i, i.bas, { sag: 1.42, sol: 1.02 }); }
  /** Kürek kara saplı durur */
  kurekSapla(x = DIP.x + 1.75, z = DIP.z + 0.75) { const y = this.ayak(x, z); this.kurek?.goster(true).koy(H2.set(x, y - 0.16, z), H1.set(0.12, 1, 0.08), H3.set(1, 0, 0.3)); this.d.isci.elHedef('sag', null).elHedef('sol', null); }
  /** Tebeşiri çizenin yeri ve kabuktan dışarı bakan yön */
  get cizYer() { const T = this.uc(3, 0, 0, H1), q = this.uc(3, 0, 0.5, H2).sub(T).setY(0).normalize(); return { x: T.x + q.x * 0.62 + q.z * 0.1, z: T.z + q.z * 0.62 - q.x * 0.1, bas: Math.atan2(-q.x, q.z), T: T.clone(), n: q.clone() }; }
  engeller() { return [...this.d.aracKutu(this.arac), { x: DIP.x - 0.05, z: DIP.z - 0.35, cs: 1, sn: 0, a: 0.34, b: 0.5, h: this.d.zemin(DIP.x, DIP.z) + 2, y0: this.d.zemin(DIP.x, DIP.z) - 0.2 }]; }
  birak() { const d = this.d; karsiz(d.isci?.grup, false); d.yaya.zemin = this.eskiZemin.yaya; d.oyuncu.zemin = this.eskiZemin.oyuncu; this.kar.birak(); this.direk.birak(); this.ser.birak(); this.ortu.birak(); this.teb.boz(); this.tram?.boz(); this.kurek?.boz(); this.E.grup.removeFromParent(); this.grup.removeFromParent(); this.grup.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); }
}
/** Kurulu olanı ya da yenisini verir; hikâyenin temizliğine bağlanır */
export function agacDunya(d) { if (d.AG && d.AG.grup.parent) return d.AG; const A = d.AG = new AgacDunya(d), eski = d.temizlik; d.temizlik = () => { eski?.(); if (d.AG !== A) return; d.AG = null; A.birak(); d.arac('kar').grup.visible = false; }; return A; }
export { AGAC, RAY, RAY_YON, eksen };
