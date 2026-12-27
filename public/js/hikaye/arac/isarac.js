// Belediye iş araçları: çöp kamyonu, damperli kamyonet, asfalt silindiri, kar küreme, vinçli, sepetli, su tankeri.
// Eksen: ileri -Z, sağ +X, yukarı +Y; başlangıç yerde, dingillerin ortasında (araba-model.js ile aynı). Yalnız istenen aracın tanımı yüklenir (tur/<ad>.js).
// Bir aracın katı yüzeyi tek ağdır: oynayan parçalar kemiklere bağlıdır. Çizim: katı + cam + (lamba yanıyorsa) parıltı. Uzakta aynı tanımdan üretilen yalın ağ çizilir, gölgeyi hep o verir.
import * as THREE from 'three'; import { Dilim, L, pistonAcisi, kovanYeri } from './yapim.js'; import { dokularKur, dokuVar, yuzeyDegerleri, yuzeyMalzemesi, camMalzemesi, parilti, huzme, geometri, ortamGuncelle } from './boya.js';
import { ORTAM as ORT } from './boya.js'; export { ortamBagla, ORTAM } from './boya.js';

const TUR = { cop: () => import('./tur/cop.js'), kamyonet: () => import('./tur/kamyonet.js'), silindir: () => import('./tur/silindir.js'), kar: () => import('./tur/kar.js'), vinc: () => import('./tur/vinc.js'), sepet: () => import('./tur/sepet.js'), tanker: () => import('./tur/tanker.js') };
export const TURLER = Object.keys(TUR); const HAZIR = {}, SOZ = {}, UZ_YAKIN = 27;

// ---- örme işçisi: ağ, kapalılık ve dokular arka planda üretilir, oyun hiç durmaz. İşçi açılamazsa (eski tarayıcı) aynı iş burada dilim dilim yapılır
let isci = null, sayac = 0, bekleyen = new Map(), birak = 0;
function isciyeVer(is) { if (typeof Worker === 'undefined') return Promise.reject(new Error('işçi yok')); if (!isci) { isci = new Worker(new URL('./orgu-isci.js', import.meta.url), { type: 'module' }); isci.onmessage = e => { const b = bekleyen.get(e.data.no); bekleyen.delete(e.data.no); if (e.data.hata) b?.[1](new Error(e.data.hata)); else b?.[0](e.data.sonuc); if (!bekleyen.size) { clearTimeout(birak); birak = setTimeout(() => { if (!bekleyen.size) { isci?.terminate(); isci = null; } }, 4000); } }; isci.onerror = e => { e.preventDefault?.(); for (const b of bekleyen.values()) b[1](new Error('işçi: ' + (e.message || 'yüklenemedi'))); bekleyen.clear(); isci = null; }; } return new Promise((t, h) => { const no = ++sayac; bekleyen.set(no, [t, h]); isci.postMessage({ no, ...is }); }); }
/** ne: { tanim: './tur/cop.js' } → örülmüş ağlar; doku: true ise dokular da */
export async function ordur(tanim, dilim) { const doku = !dokuVar(); try { return await isciyeVer({ tanim, doku }); } catch (h) { if (typeof Worker !== 'undefined') console.warn('örme işçisi:', h.message); const m = await import('./orgu-isci.js'), d = new Dilim(dilim); return d.yurut(m.orNe({ T: (await import(tanim)).default, doku })); } }
async function kurTur(tur, ms) {
  const t0 = performance.now(), [T, S] = await Promise.all([TUR[tur]().then(m => m.default), ordur(`./tur/${tur}.js`, ms)]); if (S.doku) dokularKur(S.doku); const d = new Dilim(ms), ol = T.olcu; ol.tepeZ ??= T.noktalar[ol.tepeler[0]][1][2]; const kure = new THREE.Sphere(new THREE.Vector3(0, ol.yukseklik / 2, 0), T.kure || Math.hypot(ol.boy, ol.en, ol.yukseklik) / 2 + 1.2), geo = []; for (const g of S.ag) { const q = g && geometri(g); if (q) q.boundingSphere = kure; geo.push(q); await d.nefes(); }
  const A = { D: S.D.map(k => ({ ...k, dunya: new THREE.Matrix4().fromArray(k.dunya) })), no: new Map(S.no), piston: S.piston.map(p => ({ ...p, aY: new THREE.Vector3(...p.aY), bY: new THREE.Vector3(...p.bY) })) };
  return { T, A, geo, kure, bilgi: { yakin: geo[0].index.count / 3, uzak: geo[1].index.count / 3, cam: geo[2] ? geo[2].index.count / 3 : 0, kose: geo[0].attributes.position.count, sure: Math.round(performance.now() - t0), isciSuresi: Math.round(S.sure || 0), kemik: A.D.length, bayt: geo.reduce((s, g) => s + (g ? [...Object.values(g.attributes), g.index].reduce((a, b) => a + b.array.byteLength, 0) : 0), 0) } };
}
/** tur: TURLER'den biri. dilim: tek seferde en çok kaç ms çalışılacağı. Bitince new IsAraci(tur) çağrılabilir */
export function isAraciHazirla(tur, { dilim = 6 } = {}) { if (!TUR[tur]) throw new Error('iş aracı yok: ' + tur); return SOZ[tur] ||= kurTur(tur, dilim).then(h => (HAZIR[tur] = h).bilgi).catch(h => { SOZ[tur] = null; throw h; }); }

/** Kemik dizeyleri aracın kendi eksenindedir: harita kilometrelerce geniş, dünya koordinatı 32 bitte milimetre titrerdi */
class Iskelet extends THREE.Skeleton {
  constructor(kemikler, ust, ters) { super(kemikler, ters); this.ust = ust; this.zincir = kemikler.map(() => new THREE.Matrix4()); this.on = null; }
  zincirle() { const Z = this.zincir, b = this.bones; for (let i = 0; i < b.length; i++) { b[i].updateMatrix(); if (this.ust[i] < 0) Z[i].copy(b[i].matrix); else Z[i].multiplyMatrices(Z[this.ust[i]], b[i].matrix); } }
  update() { this.on?.(); const Z = this.zincir, m = this.boneMatrices; for (let i = 0; i < Z.length; i++) { TM.multiplyMatrices(Z[i], this.boneInverses[i]); TM.toArray(m, i * 16); } if (this.boneTexture) this.boneTexture.needsUpdate = true; }
}
const TM = new THREE.Matrix4(), TM2 = new THREE.Matrix4(), V = new THREE.Vector3(), V2 = new THREE.Vector3(), BIR = new THREE.Matrix4(), KM = new THREE.Vector3();
class Grup extends THREE.Group { constructor(a) { super(); this.isAraci = a; } }

export class IsAraci {
  constructor(tur) {
    const H = HAZIR[tur]; if (!H) throw new Error('önce isAraciHazirla: ' + tur); this.tur = tur; this.H = H; const { T, A, geo } = H, g = this.grup = new Grup(this); g.name = 'isaraci-' + tur; this.olcu = T.olcu; this.deger = {}; this.durum = { far: 0, park: 0, tepe: 0, fren: 0, sinyal: 0, geri: 0, calisma: 0, ic: 0 }; this.tepeAci = 0; this.sinyalT = 0; this.kirli = true; this.uzaklik = 1e9; this.zorla = null;
    const kem = A.D.map(k => { const b = new THREE.Bone(); b.name = k.ad; b.position.set(...k.yer); b.rotation.set(k.aci[0], k.aci[1], k.aci[2], 'YXZ'); return b; }); A.D.forEach((k, i) => (k.ust < 0 ? g : kem[k.ust]).add(kem[i])); this.kemikler = kem; const s = this.iskelet = new Iskelet(kem, A.D.map(k => k.ust), A.D.map(k => k.dunya.clone().invert())); s.on = () => this._pistonlar();
    const u = this.u = yuzeyDegerleri(T.boya); this.mal = [yuzeyMalzemesi(u), yuzeyMalzemesi(u, { sade: true, ad: 'is-yuzey-uzak' }), camMalzemesi(u)]; const ag = (q, m, ad, sira) => { const o = new THREE.SkinnedMesh(q, m); o.name = ad; o.bindMode = THREE.DetachedBindMode; o.bind(s, BIR); o.boundingSphere = H.kure; o.renderOrder = sira; g.add(o); return o; };
    const y = this.yakin = ag(geo[0], this.mal[0], 'yakin', -3), z = this.uzak = ag(geo[1], this.mal[1], 'govde', -3); y.receiveShadow = z.receiveShadow = true; this.cam = geo[2] && ag(geo[2], this.mal[2], 'cam', 1);
    // uzak ağ gölgeyi hep verir, kendisi yalnız uzaktayken çizilir; yakın ağ tersine
    z.castShadow = true; this.golgeler = [z]; z.material.shadowSide = THREE.DoubleSide; z.onBeforeRender = () => { z.geometry.drawRange.count = this.yakinda ? 0 : Infinity; }; z.onAfterRender = z.onAfterShadow = () => { z.geometry.drawRange.count = Infinity; }; z.onBeforeShadow = () => { z.geometry.drawRange.count = Infinity; }; y.visible = false; this.yakinda = false;
    const L0 = T.lambalar || [], d = this.isikD = new Float32Array(Math.max(1, L0.length) * 8), p = this.nokta0 = parilti(d); p.visible = false; g.add(p); L0.forEach((l, i) => { d[i * 8 + 6] = l.boy || 0.5; d[i * 8 + 7] = l.kanal === L.TEPE ? +(l.yer[0] < -0.01) : -1; }); this.huz = L0.some(l => l.kanal === L.TEPE) ? huzme(p.userData.tampon, L0.length, u) : null; if (this.huz) { this.huz.visible = false; g.add(this.huz); }
    const eski = g.updateMatrixWorld; g.updateMatrixWorld = z2 => { eski.call(g, z2); }; y.onBeforeRender = () => {}; const bak = new THREE.LOD(); bak.name = 'duzey'; bak.update = k => this._sec(k); g.add(bak); g.children.unshift(g.children.pop());   // three her karede LOD.update'i kamerayla çağırır; ağlardan önce gelmeli ki aynı karede etkisini göstersin
    const mt = s.zincirle.bind(s); mt(); this.noktalar = {}; for (const [ad, [k, yer, yon]] of Object.entries(T.noktalar || {})) { const n = new THREE.Object3D(), i = A.no.get(k); n.name = ad; n.position.set(...yer).applyMatrix4(TM.copy(A.D[i].dunya).invert()); if (yon) n.rotation.set(...yon); kem[i].add(n); this.noktalar[ad] = n; }
    this.tekerler = (T.tekerler || []).map(ad => kem[A.no.get(ad)]); this.tekY = this.tekerler.map(t => t.position.y); this.direksiyon = A.no.has('direksiyon') ? kem[A.no.get('direksiyon')] : new THREE.Object3D(); this.dir0 = this.direksiyon.rotation.clone(); for (const ad of Object.keys(T.hareketler || {})) this.hareket(ad, T.ilk?.[ad] ?? 0); this.kir(T.kir ?? 0.55); this.isik({});
  }
  kemik(ad) { const i = this.H.A.no.get(ad); if (i === undefined) throw new Error('kemik yok: ' + ad); return this.kemikler[i]; }
  /** Dinlenme duruşundaki yeri (üst kemiğe göre) */
  ilkYer(ad) { return this.H.A.D[this.H.A.no.get(ad)].yer; }
  /** Oynayan parça: ad'ın değeri 0..1 (vinçte ve sepette eksen değerleri de böyledir). Adlar: hareketAdlari */
  hareket(ad, v) { const h = this.H.T.hareketler?.[ad]; if (!h) throw new Error(`${this.tur} aracında hareket yok: ${ad}`); this.deger[ad] = v; h(this, v); this.kirli = true; return this; }
  get hareketAdlari() { return Object.keys(this.H.T.hareketler || {}); }
  /** Tekerler. donus: her tekerin döndüğü açı (rad, ileri +). direksiyon: ön tekerin açısı (rad, sağ +). yay: her tekerin gövdeye göre yükselmesi (m) */
  teker(donus, direksiyon = 0, yay = null) { const T = this.H.T, on = T.olcu.donen || [0, 1]; this.tekerler.forEach((t, i) => { t.rotation.x = -((donus?.[i] ?? 0) % (Math.PI * 2)); t.rotation.y = on.includes(i) ? -direksiyon : 0; if (yay) t.position.y = this.tekY[i] + (yay[i] || 0); }); this.direksiyon.rotation.set(this.dir0.x, this.dir0.y, this.dir0.z - direksiyon * (T.olcu.direksiyonOrani || 14)); T.donus?.(this, direksiyon); this.kirli = true; return this; }
  /** Lambalar ayrı ayrı: far, park, tepe, fren, geri, calisma, ic açık ya da 0..1 güç; sinyal -1 sol, 1 sağ, 2 dörtlü. Verilmeyen kapanır */
  isik({ far = 0, park = far, tepe = 0, fren = 0, sinyal = 0, geri = 0, calisma = 0, ic = 0 } = {}) { const s = this.durum; s.far = +far; s.park = +park; s.tepe = +tepe; s.fren = +fren; if (s.sinyal !== +sinyal) this.sinyalT = 0; s.sinyal = +sinyal; s.geri = +geri; s.calisma = +calisma; s.ic = +ic; this._lambalar(); return this; }
  _lambalar() {
    const s = this.durum, l = this.u.uLamba.value, y = s.sinyal && this.sinyalT % 0.72 < 0.38 ? 1 : 0; l[L.FAR] = s.far * 1.6; l[L.PARK] = s.park * 0.5; l[L.STOP] = Math.max(s.park * 0.3, s.fren); l[L.SOL] = y * (s.sinyal === -1 || s.sinyal === 2); l[L.SAG] = y * (s.sinyal === 1 || s.sinyal === 2); l[L.GERI] = s.geri; l[L.TEPE] = s.tepe; l[L.CALISMA] = s.calisma * 1.6; l[L.IC] = Math.max(s.park * 0.6, s.ic, 0.06); l[L.YAN] = s.park * 0.35; this.isikYak = y; this.isikDegis = true;
  }
  /** 0 temiz, 1 çok kirli. pas: verilmezse kire bağlıdır */
  kir(v, pas = 0.35 + v * 0.45) { this.u.uKir.value = v; this.u.uPas.value = pas; return this; }
  /** Adı verilen yer: tutunma, basamak, sürücü gözü, çatal ucu, kanca, egzoz... Object3D'dir, araçla birlikte taşınır */
  nokta(ad) { const n = this.noktalar[ad]; if (!n) throw new Error(`${this.tur} aracında nokta yok: ${ad}`); return n; }
  /** Sürücü gözünden bakış: camlar içeriden saydamdır */
  iceri(v) { this.u.uIceri.value = v ? 1 : 0; return this; }
  /** Oyunun hareket bulanıklığı için hız kodu (arac.js hizKodu); duranda 0 */
  hiz(kod) { this.u.uHiz.value = kod; return this; }
  /** Yakın ağı zorla ya da serbest bırak: true, false, null. Film çekiminde kesmede düzey atlamasın diye */
  ayrinti(v) { this.zorla = v; return this; }
  /** Tepe lambasının dönen ışığının o anki yönü (dünya, birim). no: olcu.tepeler dizisindeki sıra; yeri nokta(olcu.tepeler[no]). Soldaki lambalar sağdakinin tersine bakar */
  tepeYonu(v = new THREE.Vector3(), no = 0) { const T = this.olcu.tepeler; return this._tepeYon(v, +(this.H.T.noktalar[T[Math.min(no, T.length - 1)]][1][0] < -0.01)); }
  _tepeYon(v, faz) { const a = this.tepeAci + faz * Math.PI; return v.set(Math.sin(a), 0, -Math.cos(a)).transformDirection(this.grup.matrixWorld); }
  /** Oyunun gece far dizisine (atmosfer.js farD) yazılacak 8 sayı: yer, güç, yön, iki farın orta çizgiye uzaklığı */
  farYaz(dizi, o = 0) { const F = this.H.T.olcu.far, e = this.grup.matrixWorld.elements; V.set(0, F[1], F[2]).applyMatrix4(this.grup.matrixWorld); dizi[o] = V.x; dizi[o + 1] = V.y; dizi[o + 2] = V.z; dizi[o + 3] = this.durum.far; dizi[o + 4] = -e[8]; dizi[o + 5] = -e[9]; dizi[o + 6] = -e[10]; dizi[o + 7] = F[0]; return dizi; }
  /** Zaman: tepe lambası döner (sn'de 2,1 tur), sinyal yanıp söner, tanımda varsa kendi hareketi */
  adim(dt) { this.tepeAci = (this.tepeAci + dt * 13.2) % (Math.PI * 2); this.u.uTepe.value = this.tepeAci; if (this.durum.sinyal) { this.sinyalT += dt; const y = this.sinyalT % 0.72 < 0.38 ? 1 : 0; if (y !== this.isikYak) this._lambalar(); } if (this.durum.tepe) this.isikDegis = true; this.H.T.adim?.(this, dt); return this; }
  _pistonlar() {
    const s = this.iskelet, A = this.H.A; s.zincirle(); if (!A.piston.length) return; const Z = s.zincir; for (const p of A.piston) { V.copy(p.aY).applyMatrix4(Z[p.a]); V2.copy(p.bY).applyMatrix4(Z[p.b]); TM2.copy(Z[p.ust]).invert(); V.applyMatrix4(TM2); V2.applyMatrix4(TM2); const [th, tz] = pistonAcisi([V2.x - V.x, V2.y - V.y, V2.z - V.z]), g = this.kemikler[p.g], m = this.kemikler[p.m]; g.position.copy(V); g.rotation.set(th, 0, tz); m.position.copy(V2); m.rotation.set(th + Math.PI, 0, -tz); if (p.o >= 0) { const o = this.kemikler[p.o], l = V.distanceTo(V2); o.position.copy(V).lerp(V2, kovanYeri(p, l) / l); o.rotation.set(th, 0, tz); } for (const i of [p.g, p.m, p.o]) { if (i < 0) continue; const b = this.kemikler[i]; b.updateMatrix(); Z[i].multiplyMatrices(Z[p.ust], b.matrix); } }
  }
  /** Kameraya göre düzey seçimi: uzun mercek yaklaştırır */
  _sec(k) {
    const e = this.grup.matrixWorld.elements; KM.setFromMatrixPosition(k.matrixWorld); const uz = this.uzaklik = Math.hypot(KM.x - e[12], KM.y - e[13], KM.z - e[14]), et = uz * (k.isPerspectiveCamera ? 1.92 / (k.projectionMatrix.elements[5] || 1.92) : 1), r = this.olcu.boy / 2, yak = this.zorla ?? et - r < UZ_YAKIN + (this.yakinda ? 2 : 0); if (yak !== this.yakinda || this.yakin.visible !== yak) { this.yakinda = yak; this.yakin.visible = yak; }
    if (this.isikDegis) { this.isikDegis = false; const l = this.u.uLamba.value, d = this.isikD, Z = this.iskelet.zincir, T = this.H.T; let var_ = false; (T.lambalar || []).forEach((q, i) => { const o = i * 8; V.set(...q.yer).applyMatrix4(TM.copy(this.H.A.D[q.no ??= this.H.A.no.get(q.kemik || 'govde')].dunya).invert()).applyMatrix4(Z[q.no]); d[o] = V.x; d[o + 1] = V.y; d[o + 2] = V.z; let g = l[q.kanal] * (q.guc ?? 1); if (q.kanal === L.TEPE && g) { V.subVectors(KM, V2.set(d[o], d[o + 1], d[o + 2]).applyMatrix4(this.grup.matrixWorld)); V.y = 0; V.normalize(); this._tepeYon(V2, +(q.yer[0] < -0.01)); g *= 0.25 + 3.2 * Math.pow(Math.max(0, V.dot(V2)), 14); } const r = q.kanal === L.STOP ? [1, 0.05, 0.02] : q.kanal === L.FAR || q.kanal === L.GERI || q.kanal === L.CALISMA ? [1, 0.94, 0.82] : [1, 0.42, 0.04]; d[o + 3] = r[0] * g; d[o + 4] = r[1] * g; d[o + 5] = r[2] * g; if (g > 0.004) var_ = true; }); this.nokta0.userData.tampon.needsUpdate = true; this.nokta0.visible = var_; if (this.huz) { const ac = l[L.TEPE] > 0 && ORT.gece.value > 0.05; if (ac) { this.huz.userData.tampon.needsUpdate = true; this.huz.material.uniforms.guc.value = l[L.TEPE]; let n = 0; for (let i = 0; i < d.length / 8 && n < 4; i++) if (d[i * 8 + 7] > -0.5) this.u.uTepeY.value[n++].set(d[i * 8], d[i * 8 + 1], d[i * 8 + 2], d[i * 8 + 7]); } this.huz.visible = ac && this.huzmeli !== false; } }
  }
  boz() { this.grup.removeFromParent(); for (const m of this.mal) m.dispose(); this.iskelet.dispose(); this.nokta0.geometry.dispose(); this.nokta0.material.dispose(); this.huz?.geometry.dispose(); this.huz?.material.dispose(); }
}
/** Paylaşılan ağları da bırakır (hikâye kipinden çıkarken) */
export function isAraciBirak(tur) { const h = HAZIR[tur]; if (!h) return; for (const g of h.geo) g?.dispose(); delete HAZIR[tur]; delete SOZ[tur]; }
export { ortamGuncelle };
