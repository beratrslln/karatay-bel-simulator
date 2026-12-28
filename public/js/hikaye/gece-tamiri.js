// Gece tamirinin yeri: Türbe Caddesi'nin başında kırık bank, sökülmüş parke, kamyonet ve çarşıya dağılmış yedi konteyner. 4. görev ile ara sahneleri aynı nesneyi kullanır.
//   const f = gece(d, v)     kuruluysa onu, değilse v'den yenisini verir;  her karede f.adim(dt);  f.boz()
import { DIREK } from './alet/olcer-direk.js'; import * as THREE from 'three'; import { sik } from './yonetmen.js'; import { Hava } from './hava/hava.js'; import { Takim, MATKAP, TOKMAK } from './alet/takim.js'; import { govdeEk } from './alet/govde.js'; import { Gosterge } from './alet/gosterge.js'; import { GeceHarita } from './alet/gece-harita.js'; import { TAS, Tas } from './alet/vida.js'; import { Yuzey } from './alet/yuzey.js'; import { kosGizle } from './alet/hafif.js';

const V = new THREE.Vector3(), W = new THREE.Vector3(), N = new THREE.Vector3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), M3 = new THREE.Matrix4(), BIR = new THREE.Vector3(1, 1, 1), EU = new THREE.Euler(0, 0, 0, 'YXZ'), yum = t => t * t * (3 - 2 * t);
/** Bank: yüzü Selimiye'ye bakar. Kamyonet farlarını parkeye tutar */
export const BANK = { x: 184.5, z: 203.8, bas: 1.466 }, KAMYONET = { x: 178.4, z: 200.0, bas: 1.51 }, YERTAS = { x: 188.9, z: 200.9 }, BASLA = { x: 181.8, z: 202.4, bas: 1.1 };
/** Lata alınan yer: kasanın sağ yanı. Ölçer kutusunun durduğu yer */
export const KASA = { x: 177.6, z: 201.75, bas: 0.0 }, KUTU = { x: 183.6, z: 201.75 };
/** Konteynerler: rot.y duvara sırt verir (-Z sokağa bakar). dolu: ölçerin göreceği doluluk. kac: kaçınca durduğu uzaklık (m, sokağa doğru) */
export const KON = [[172.0, 206.78, 0, 0.05, 3.9], [146.88, 180.51, 1.484, 0.92, 2.3], [121.61, 204.4, 1.222, 0.06, 3.8], [95.35, 183.67, 2.793, 0.55, 3.8], [114.7, 154.07, 0.175, 0.04, 2.2], [146.78, 152.43, -3.054, 0.95, 3.9], [173.72, 158.43, -0.087, 0.07, 3.1]].map(([x, z, yon, dolu, kac], no) => ({ no, x, z, yon, dolu, kac, ox: -Math.sin(yon), oz: -Math.cos(yon) }));
/** Sekizinci ölçer: Karaman Caddesi, köprü rampasının başındaki direk. Tuzlama aracının şoförü asar (g4dogus.js); 5. görevin açılışı ve telefonu aynı yere bakar (alet/harita-telefon.js, RAMPA) */
export const RAMPA = { x: DIREK.x, z: DIREK.z };
/** Tevfikpaşa'nın kaldırımında duran çöp kamyonu: ışıkları sönük, burnu banka dönük. Görev boyunca oradadır, kimse sözünü etmez; g4son'un son karesi onun kabinidir */
export const PARK = { x: 160.0, z: 204.5, bas: Math.PI / 2 };
/** Diz çökülen işler: Koş düğmesi saklanır */
const DIZDE = new Set(['vida', 'tas', 'dogus']);
/** Kırık latalar ve vidaların bank üstündeki yeri (m) */
export const KIRIK = [1, 3], VIDAX = 0.72;
// Parke örgüsü: 20 cm'lik gözlerde ikişer taş, gözden göze yön değişir. Dördü sökülmüştür
const GOZ = []; for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const y = (i + j) % 2; GOZ.push({ x: (i - 1) * 0.2 + (y ? s * 0.05 : 0), z: (j - 0.5) * 0.2 + (y ? 0 : s * 0.05), yon: y, i, j, s }); }
export const ISTAS = [[1, 1, 1], [0, 1, 1], [2, 1, -1], [1, 0, 1]].map(([i, j, s], n) => ({ ...GOZ.find(q => q.i === i && q.j === j && q.s === s), kum: n === 3 ? -0.03 : 0, egri: [[0.045, -0.02], [-0.03, 0.055], [0.07, 0.05], [-0.06, -0.06]][n] }));

export class Gece {
  constructor(d, v) {
    this.d = d; this.v = v; this.t = 0; this.yuzey = new Yuzey(d, 138, 182, 62).bagla(d); const S = { Hava, Takim, Gosterge, Harita: GeceHarita, ...d.sinama }, y = d.yonet, E = this.E = d.esyalar(BANK.x, BANK.z), zem = (x, z) => d.zemin(x, z);
    d.trafikAz(0.12); this.bosPark = d.parkBosalt([[BANK.x, BANK.z], [KAMYONET.x, KAMYONET.z], [YERTAS.x, YERTAS.z], [PARK.x - 3, PARK.z], [PARK.x + 2, PARK.z], ...KON.map(k => [k.x, k.z])], 7); this.bosPark();
    const k = this.k = d.arac('kamyonet'); k.grup.position.set(KAMYONET.x, zem(KAMYONET.x, KAMYONET.z), KAMYONET.z); k.grup.rotation.set(0, -KAMYONET.bas, 0); k.teker([0, 0, 0, 0], 0); k.kir(0.5); k.isik({ far: 1, park: 1, tepe: 0.6, calisma: 1 }); k.grup.updateMatrixWorld(true); this.copPark();
    this.bank = E.bank({ yer: [BANK.x, zem(BANK.x, BANK.z), BANK.z], yon: -BANK.bas, kirik: KIRIK }); this.eski = []; this.yeni = [0, 1, 2].map(() => E.ekle('lataYeni')); this.omuz = 0;
    // parke yuvası: önce oyuk, sonra yolun yüzünde derinliği yazan görünmez kapak; yol oyuğun üstüne çizilemez
    const T = this.T = new S.Takim(d); this.yuva = T.al('yuva', { sira: -12, golge: false }); this.tasY = this._yuz(YERTAS.x, YERTAS.z); this.yuva.position.set(YERTAS.x, this.tasY + 0.004, YERTAS.z); const kap = this.kapak = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ colorWrite: false })); kap.position.copy(this.yuva.position); kap.renderOrder = -11; kap.name = 'yuva-kapak'; d.isle?.(kap); d.grup.add(kap);
    this.sabit = GOZ.filter(q => !ISTAS.some(p => p.x === q.x && p.z === q.z)).map((q, n) => { const e = E.ekle('parke'); this._tasKoy(e, q.x, 0, q.z, q.yon * Math.PI / 2, Math.sin(n * 7.1) * 0.004, Math.cos(n * 3.7) * 0.004); return e; }); this.taslar = ISTAS.map((q, n) => ({ q, n, e: E.ekle(n === 2 ? 'parkeKirmizi' : 'parke'), h: null })); this.kumY = E.ekle('kum', { yer: [YERTAS.x + 0.95, this.tasY, YERTAS.z - 0.35], olcek: 0.32, yon: 0.7 }); this.koni = [[YERTAS.x + 1.5, YERTAS.z - 1.1], [YERTAS.x - 1.2, YERTAS.z - 1.3], [YERTAS.x + 1.7, YERTAS.z + 0.9]].map(([x, z], i) => E.ekle('koni', { yer: [x, zem(x, z), z], yon: i }));
    this.matkap = T.al('matkap'); this.tokmak = T.al('tokmak'); this.vida = T.al('vida'); this.kutu = T.al('kutu'); this.matkap.visible = this.tokmak.visible = this.vida.visible = false; this.vidalar = {}; for (const i of KIRIK) for (const s of [-1, 1]) this.vidalar[i + ',' + s] = T.al('vida', { golge: false });
    this.kon = KON.map(q => { const e = E.konteyner({ yer: [q.x, zem(q.x, q.z), q.z], yon: q.yon, doluluk: q.dolu, kir: 0.6 + (q.no * 7 % 5) * 0.1 }); return { q, e, x: q.x, z: q.z, yon: q.yon, takili: false, isik: 0, tek: [0.3, -0.5, 0.2, 0.8], yol: 0 }; }); this.elOlcer = E.ekle('olcer'); this.elOlcer.goster(false);
    this.gos = new S.Gosterge(d.e.kok); this.harita = new S.Harita(d.e.kok, { dolu: (x, z) => !!d.yaya?.tabanlar?.it(x, z, 0) }); this.B = govdeEk(d.isci); this.elde = null; this.hava = new S.Hava(d, { yer: [150, 190], nem: 0.62, su: 0.22, r: 150, bina: 60 }); for (const o of [k.grup, this.cop.grup, E.grup, d.isci.grup]) this.hava.ekle(o); this.hava.ses.hazirla?.(['vida-otur', 'lata-catla', 'lata-birak', 'tokmak', 'tas-otur', 'miknatis', 'olcer-bip', 'cay-kasigi', 'cizirti']); this.nefes = null; this.durumdan(v); this.engelle();
    const eski = d.temizlik; d.temizlik = () => { eski?.(); this.boz(); y.sokak(null); };
  }
  _yuz(x, z) { return this.d.zemin(x, z); }
  /** Çöp kamyonu yerine konur (Hurda bölümü onu başka yerde kullanır). Motoru ve ışığı kapalıdır */
  copPark() { const c = this.cop = this.d.arac('cop'), p = c.grup.position; p.set(PARK.x, this.d.zemin(PARK.x, PARK.z), PARK.z); c.grup.rotation.set(0, -PARK.bas, 0); c.sus = true; c.teker?.([0, 0, 0, 0, 0, 0], 0); c.kir(0.7); c.isik({}); c.grup.updateMatrixWorld(true); return c; }
  _tasKoy(e, x, kot, z, aci, ex = 0, ez = 0) { Q.setFromEuler(EU.set(ex, 0, ez)).multiply(Q2.setFromAxisAngle(Y, aci)); e.koy(M.compose(V.set(YERTAS.x + x, this.tasY + 0.004 - TAS.kal + kot, YERTAS.z + z), Q, BIR)); }
  /** Kayıttan: latalar, vidalar, taşlar, ölçerler */
  durumdan(v) {
    for (const i of KIRIK) { const l = v.l[i]; if (l.h !== 'eski') this.eskiYere(i); if (l.h === 'yeni') this.bank.tak(i, this.yeniAl()); } this.vidaKoy(); this.yeniYerlestir(); this.taslar.forEach((q, n) => { q.h = null; if (n < v.tas) this._tasKoy(q.e, q.q.x, 0, q.q.z, q.q.yon * Math.PI / 2, 0.003, -0.002); else this._tasKoy(q.e, -0.92 + (n % 2) * 0.03, TAS.kal * (1 + (3 - n)) + 0.0, 0.12, 0.4 + n * 0.21); }); for (const k of this.kon) { k.takili = v.takili.includes(k.q.no); k.isik = k.takili ? 1 : 0; if (k.takili) k.e.olcer(k.q.dolu, 1); } this.kutuYere();
  }
  // ---- lata ve vida ----
  yeniAl() { return this.yeni.pop() || this.E.ekle('lataYeni'); }
  /** Kasadaki yeni latalar; omuzdakiler ayrı */
  yeniYerlestir() { this.k.nokta('kasaOrta').getWorldPosition(V); this.yeni.forEach((e, n) => { if (n >= this.yeni.length - this.omuz) return; EU.set(0, -KAMYONET.bas + Math.PI / 2, 0); e.koy(M.compose(W.set(V.x + 0.1, V.y + 0.03 + n * 0.042, V.z + 0.5 - n * 0.02), Q.setFromEuler(EU.set(0, -KAMYONET.bas + Math.PI / 2 + n * 0.02, 0)), BIR)); }); }
  eskiYere(i) { const e = this.bank.sok(i); if (!e) return; const n = this.eski.push(e) - 1; this.yereLata(e, n); }
  yereLata(e, n) { const x = BANK.x - 0.95 - (n % 3) * 0.17, z = BANK.z + 0.1 + (n % 3) * 0.07; e.koy(M.compose(V.set(x, this.d.zemin(x, z) + 0.02 + Math.floor(n / 3) * 0.04, z), Q.setFromEuler(EU.set(0, -BANK.bas + 0.1 + n * 0.13, 0)), BIR)); }
  /** Vidanın dünya yeri: baş, dışarı yön (N) ve latanın takımı */
  vidaYeri(i, s, o = V) { this.bank.lataYeri(i, M2); N.set(0, 1, 0).transformDirection(M2); return o.set(s * VIDAX, 0.0195, 0).applyMatrix4(M2); }
  /** Duran vidalar: eski latadakiler ve sıkılmış olanlar */
  vidaKoy() { for (const i of KIRIK) for (const s of [-1, 1]) { const m = this.vidalar[i + ',' + s], l = this.v.l[i]; m.visible = l.h === 'eski' ? !l.s.includes(s) : l.h === 'yeni' ? l.s.includes(s) : false; if (m.visible) this._vida(m, i, s, 1, 0); } }
  _vida(m, i, s, boy, donus) { this.vidaYeri(i, s); m.quaternion.setFromRotationMatrix(M2).multiply(Q.setFromAxisAngle(Y, -donus)); m.position.copy(V).addScaledVector(N, (1 - boy) * 0.05); }
  /** Matkap vidanın başında: boy 0…1 gömülme; kalk: baştan uzaklık. İki el de yerini bulur */
  matkapKoy(i, s, boy, donus, kalk = 0, titre = 0) {
    const m = this.matkap; m.visible = true; this._vida(this.vida, i, s, boy, donus); this.vida.visible = true; const X = W.setFromMatrixColumn(M2, 0).clone().negate(), Yy = new THREE.Vector3().setFromMatrixColumn(M2, 2), Zz = N; M3.makeBasis(X, Yy, Zz); m.quaternion.setFromRotationMatrix(M3); V.copy(this.vida.position).addScaledVector(N, 0.001 + kalk); const u = W.set(...MATKAP.uc).applyQuaternion(m.quaternion); m.position.copy(V).sub(u); if (titre) m.position.addScaledVector(Yy, (Math.random() - 0.5) * titre * 0.0025); m.updateMatrixWorld(true);
    this.isikYeri = [m.position.x + N.x * 0.05 - Yy.x * 0.05, m.position.y + N.y * 0.05 + 0.02, m.position.z + N.z * 0.05 - Yy.z * 0.05]; const el = this.d.isci; el.elHedef('sag', W.copy(m.position), { boru: Yy.clone().negate(), sik: 0.86, r: 0.02 }); this.bank.lataYeri(i, M2); el.elHedef('sol', new THREE.Vector3(s * 0.38, 0.03, i > 2 ? -0.02 : -0.035).applyMatrix4(M2), { avuc: N.clone().negate() });
  }
  matkapBirak() { this.matkap.visible = this.vida.visible = false; this.isikYeri = null; }
  /** Bankın önünde vidaya göre durulacak yer */
  dizYeri(i, s) { const c = Math.cos(BANK.bas), sn = Math.sin(BANK.bas), x = s * VIDAX - 0.13, on = i > 2 ? 0.5 : 0.62; return { x: BANK.x + c * x + sn * on, z: BANK.z + sn * x - c * on, bas: BANK.bas + Math.PI }; }
  /** Omuzdaki latalar kişiyle yürür */
  omuzKoy() { if (!this.omuz) return; const i = this.d.isci, sn = Math.sin(i.bas), c = -Math.cos(i.bas), rx = Math.cos(i.bas), rz = Math.sin(i.bas), h = Math.sin(this.evre || 0) * 0.012; Q.setFromEuler(EU.set(0.1, -i.bas, 0.18)).multiply(Q2.setFromAxisAngle(Y, Math.PI / 2)); for (let n = 0; n < this.omuz; n++) this.yeni[this.yeni.length - 1 - n].koy(M.compose(V.set(i.x + rx * 0.2 + sn * 0.1, i.y + 1.475 + n * 0.041 + h, i.z + rz * 0.2 + c * 0.1), Q, BIR)); i.elHedef('sag', V.set(i.x + rx * 0.22 + sn * 0.36, i.y + 1.41 + h, i.z + rz * 0.22 + c * 0.36), { avuc: W.set(-rx * 0.3, 0.9, -rz * 0.3).normalize() }); }

  // ---- parke ----
  /** Eldeki ya da yuvadaki taş: h Tas hesabı */
  tasCiz(n) { const q = this.taslar[n], h = q.h; if (h) this._tasKoy(q.e, q.q.x, h.kot + (h.salla || 0), q.q.z, h.aci * Math.PI / 2, h.ex, h.ez); return q; }
  tasYeni(n) { const q = this.taslar[n]; q.h = new Tas({ yon: q.q.yon, kum: q.q.kum, egri: q.q.egri, yuksek: [0.01, 0.013, 0.016, 0.014][n] }); return q; }
  /** İki el taşın iki ucunda */
  tasTut(n) { const q = this.taslar[n], u = q.h.aci * Math.PI / 2, a = u - Math.round(q.h.aci) * Math.PI / 2, t = Math.abs(Math.sin(a)), tek = Math.round(q.h.aci) & 1, yari = (tek ? TAS.boy : TAS.en) / 2 + 0.001, x = Math.cos(a) * yari, z = -Math.sin(a) * yari, m = q.e.mat.elements, y = m[13] + 0.045; const el = this.d.isci; el.elHedef('sag', V.set(m[12] + x + t * 0.05, y, m[14] + z + 0.0), { avuc: W.set(-Math.cos(a) - t * 0.4, -0.2, Math.sin(a)).normalize() }); el.elHedef('sol', N.set(m[12] - x - t * 0.05, y, m[14] - z), { avuc: Q3V.set(Math.cos(a) + t * 0.4, -0.2, -Math.sin(a)).normalize() }); }
  /** Tokmak: (u, v) vurulan yer, sal 0 değiyor … 1 havada */
  tokmakKoy(n, u, v, sal) {
    const q = this.taslar[n], m = this.tokmak, d = this.d.isci, a = q.q.yon, x = YERTAS.x + q.q.x + u * (a ? TAS.boy : TAS.en) * 0.36, z = YERTAS.z + q.q.z + v * (a ? TAS.en : TAS.boy) * 0.36, y = this.tasY + (q.h?.kot || 0) + 0.004; m.visible = true; m.quaternion.setFromEuler(EU.set(1.28 - sal * 0.95, -0.25, 0.1)); V.set(...TOKMAK.bas).applyQuaternion(m.quaternion); m.position.set(x - V.x, y - V.y + sal * 0.1, z - V.z); m.updateMatrixWorld(true); W.set(0, 1, 0).applyQuaternion(m.quaternion); d.elHedef('sag', V.copy(m.position), { boru: W.negate(), sik: 0.85, r: 0.0155 }); d.elHedef('sol', N.set(YERTAS.x + q.q.x * 0.6 - 0.17, this.tasY + 0.5, YERTAS.z + 0.4), { avuc: Q3V.set(0, -1, 0) });
  }
  // ---- konteyner ve ölçer ----
  kutuYere() { this.kutu.visible = true; this.kutu.position.set(KUTU.x, this.d.zemin(KUTU.x, KUTU.z), KUTU.z); this.kutu.rotation.set(0, 0.5, 0); }
  /** Konteynerin önünde durulacak yer */
  konYeri(k, uz = 0.93) { const ox = -Math.sin(k.yon), oz = -Math.cos(k.yon); return { x: k.x + ox * uz, z: k.z + oz * uz, bas: Math.atan2(-ox, oz) }; }
  konKoy(k) { k.e.koy(M.compose(V.set(k.x, this.d.zemin(k.x, k.z), k.z), Q.setFromAxisAngle(Y, k.yon), BIR)); }
  /** Kaçan konteyner sokağın ortasındadır */
  kacir(k) { k.x = k.q.x + k.q.ox * k.q.kac; k.z = k.q.z + k.q.oz * k.q.kac; k.yon = k.q.yon + 0.55; k.kacti = true; this.konKoy(k); }
  olcerElde(k, w) { const e = this.elOlcer; e.goster(w > 0); if (w <= 0) return; e.deger({ isik: 0.15, renk: 0 }); M.makeTranslation(0.36, 1.3 - 1.19, -0.6).premultiply(k.e.kap.mat); V.setFromMatrixPosition(M); return V; }
  engelle(haric = null) {
    const d = this.d, l = [...d.aracKutu(this.k), ...d.aracKutu(this.cop)], y = d.zemin(BANK.x, BANK.z); l.push({ x: BANK.x - Math.sin(BANK.bas) * 0.08, z: BANK.z + Math.cos(BANK.bas) * 0.08, cs: Math.cos(BANK.bas), sn: Math.sin(BANK.bas) * -1, a: 0.92, b: 0.2, h: y + 0.85, y0: y }); for (const k of this.kon) { const h = d.zemin(k.x, k.z); l.push({ x: k.x, z: k.z, cs: Math.cos(k.yon), sn: Math.sin(k.yon), a: 0.685, b: 0.535, h: h + 1.25, y0: h, kendi: k === haric }); } d.engel(l);
  }
  /** Bankın yönü yaya.js kutusuna çevrilir: yon = -bas */
  adim(dt) {
    const d = this.d, y = d.yonet, v = this.v; this.t += dt; kosGizle(!d.g?.simdi?.sahne && DIZDE.has(this.is?.tur)); this.bosPark(); this.evre = (this.evre || 0) + dt * 6 * Math.min(1.8, Math.hypot(d.oyuncu?.yaya?.vx || 0, d.oyuncu?.yaya?.vz || 0)); y.far(this.k); y.tepe(this.k, 0.35);
    if (this.isikYeri) y.lambaKoy(...this.isikYeri, (this.pil ?? 1) * 0.5); else if (this.is?.tur === 'uzat') { const W = this.is.W; y.lambaKoy(W.x + 0.42, W.y + 0.62, W.z + 0.3, 0.34); } else if (this.is?.tur === 'olcer') { const i = d.isci, s = Math.sin(i.bas), c = Math.cos(i.bas); y.lambaKoy(i.x + s * 0.1 - c * 0.6, i.y + 2.05, i.z - c * 0.1 - s * 0.6, 0.3); } else { const i = d.isci, u = Math.hypot(i.x - BANK.x, i.z - BANK.z); if (u < 16) y.calisma(this.k, 0.8); else y.lambaKoy(i.x + Math.sin(i.bas) * 0.5, i.y + 1.35, i.z - Math.cos(i.bas) * 0.5, 0.16); }
    for (const k of this.kon) { if (k.takili) { const n = this.nefes === null ? (Math.sin(this.t * 2.2 + k.q.no * 1.9) > 0.86 ? 1 : 0.55) : this.nefes; k.isik += (n - k.isik) * Math.min(1, dt * 9); k.e.olcer(k.q.dolu, k.isik); } if (k.e.serbest) { k.e.adim(dt); if (k.e.vurdu > 1.1 && !k.carp) { k.carp = true; d.ses1('konteyner-kapak', { g: 1.3 }); d.titret?.(0.4); } if (k.e.aci <= 0.001 && Math.abs(k.e.hizK) < 0.05) { k.e.serbest = false; k.carp = false; k.e.vurdu = 0; } } }
    this.omuzKoy(); this.hava.adim(dt); void v; void sik; void yum;
  }
  boz() { if (this.bozuk) return; this.bozuk = true; if (this.d.f === this) this.d.f = null; kosGizle(false); this.yuzey.birak(); this.d.isci.elHedef('sag', null).elHedef('sol', null); this.B.sil(); this.hava.boz(); this.T.boz(); this.gos.boz(); this.harita.boz(); this.kapak.removeFromParent(); this.kapak.geometry.dispose(); this.kapak.material.dispose(); }
}
const Y = new THREE.Vector3(0, 1, 0), Q3V = new THREE.Vector3();
/** Kurulu gece; yoksa kayıttan kurar */
export const gece = (d, v) => { if (d.f instanceof Gece && !d.f.bozuk && d.E === d.f.E) { d.f.v = v; return d.f; } d.f?.boz?.(); return d.f = new Gece(d, v); };
