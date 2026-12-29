// Görünmeyeni çizmeme: gözün ve ufkun durumu, kümelere bölünmüş ağın (kume.js) her karede yalnız görünen parçalarını çizen sınıf.
// Seçim, çizici sahneyi gezerken yapılır; kamera ne kadar hızlı dönerse dönsün geç beliren bir şey olmaz.
import { isik } from './atmosfer.js';
import * as THREE from 'three';
import { KS, HS, Ufuk, disarida, sirtPayi, isigaBakar, isiktanDonuk } from './kume.js';

const DUZ = new Float64Array(24), KON = new THREE.Vector3();
/** Üç boyutlu ışık kutusu mu (gölge aşaması), yoksa kameranın görüş kutusu mu */
export const golgeMi = f => f.planes[0].normal.dot(f.planes[1].normal) < -0.999;
export const duzle = f => { for (let q = 0; q < 6; q++) { const p = f.planes[q], n = p.normal; DUZ[q * 4] = n.x; DUZ[q * 4 + 1] = n.y; DUZ[q * 4 + 2] = n.z; DUZ[q * 4 + 3] = p.constant; } return DUZ; };

// Örtücü binalar 100 m'lik karelerde durur. Ufuk, uzaklığı artan halkalar hâlinde saklanır: bir şey ancak kendisinden yakındaki binaların arkasında kalabilir.
const KARE = 100, HALKA = [40, 70, 110, 160, 230, 320, 450, 640], HALKA2 = HALKA.map(h => h * h), OTESI = HALKA.at(-1);
const GM = new THREE.Matrix4(), GF = new THREE.Frustum();
/** Örtülen açı her iki yandan iki dilim daralır: göz yarım metre kıpırdayınca kenardan görünecek şey elenmiş olmasın */
const daralt = e => { const n = e.length, a = e[n - 2], b = e[n - 1]; let p = a, q = b; for (let i = 0, s0 = e[0], s1 = e[1]; i < n; i++) { const x = e[i], m = Math.min(p, q, x, i + 1 < n ? e[i + 1] : s0, i + 2 < n ? e[i + 2] : i + 2 === n ? s0 : s1); p = q; q = x; e[i] = m; } };
class Goz {
  constructor() { this.x = NaN; this.y = this.z = 0; this.ufuk = new Ufuk(); this.halka = HALKA.map(() => { const u = new Ufuk(); return u; }); this.dolu = 0; this.kare = new Map(); this.o = null; this.ac = true; this.yuk = 1080; this.yarim = 0; this.esik = 0.25; this.ana = true; this.no = 0; this.adim = 0; this.menzil = OTESI; this.sec = 0; this.sN = 99; }   // adim, menzil: hafif düzeylerde (hafif-dunya.js) ufuk her karede değil, göz bu kadar (m) kıpırdayınca ve yalnız bu yakınlıktaki binalarla çıkarılır
  /** o: { t: [x, z, yarıçap, tepe, ilk köşe, köşe sayısı] * bina, n: köşeler } (sehir-isci.js, ufukVeri) */
  ortucu(o) { this.o = o; this.kare.clear(); this.x = NaN; for (let i = 0; i < o.t.length; i += 6) { const k = Math.floor(o.t[i] / KARE) * 4096 + Math.floor(o.t[i + 1] / KARE); let l = this.kare.get(k); if (!l) this.kare.set(k, l = { tepe: -1e9, l: [] }); l.l.push(i); l.tepe = Math.max(l.tepe, o.t[i + 3]); } }
  /** Kameranın yeri değiştiyse ufku yeniden çıkarır; yalnız dönen kamerada iş yoktur */
  basla(kam) {
    this.ana = (kam.layers.mask & 1) === 1;   // asıl görüntü; su birikintisinin ayna kamerası değil
    this.yarim = this.esik * 2 / (kam.projectionMatrix.elements[5] * this.yuk);   // 1 m ötede çeyrek pikselin boyu: bütünü bundan küçük parça (korkuluk topuzu, kiremit ucu) görülmez. Yarım pikselde uzaktaki beyaz binaların ışığı değişiyordu
    const { x, y, z } = KON.setFromMatrixPosition(kam.matrixWorld); if (x === this.x && y === this.y && z === this.z || this.adim && Math.abs(x - this.x) < this.adim && Math.abs(z - this.z) < this.adim && Math.abs(y - this.y) < this.adim * 0.4) return; this.no++; this.x = x; this.y = y; this.z = z; const { ufuk: u, halka, o } = this; this.dolu = 0; u.temizle(x, y, z); if (!o || !this.ac) return;
    const K = this.kova ||= HALKA.map(() => []); for (const k of K) k.length = 0; const T = o.t, SON = this.menzil, R = SON + KARE; let n = 0;
    for (let a = Math.floor((x - R) / KARE), a1 = Math.floor((x + R) / KARE); a <= a1; a++) for (let b = Math.floor((z - R) / KARE), b1 = Math.floor((z + R) / KARE); b <= b1; b++) {
      const l = this.kare.get(a * 4096 + b); if (!l || l.tepe < y + 0.5) continue; for (const i of l.l) { if (T[i + 3] < y + 0.5) continue; const d = Math.hypot(T[i] - x, T[i + 1] - z) + T[i + 2]; if (d > SON || d < T[i + 2] * 2) continue; let q = 0; while (d > HALKA[q]) q++; K[q].push(i); n++; }
    }
    if (!n) return; for (let q = 0; q < HALKA.length; q++) { for (const i of K[q]) u.ekle(o.n, T[i + 4], T[i + 4] + T[i + 5], T[i + 3]); const h = halka[q]; h.x = x; h.y = y; h.z = z; h.e.set(u.e); if (this.adim) daralt(h.e); h.kirli = true; } this.dolu = n;
  }
  /** Hafif düzeylerin seçimi (HucreAg, ağaçlar): bakış ~2,5 derece ya da 3 m değişince, en geç 6 karede bir yenilenir; düzlemler o kadar geniş tutulur. sec değişince herkes yeniden seçer */
  secim(kam) {
    const e = kam.matrixWorld.elements, b = this.sE ||= new Float64Array(17), p = kam.projectionMatrix.elements; if (++this.sN < 6 && p[5] === b[16] && e[8] * b[8] + e[9] * b[9] + e[10] * b[10] > 0.9991 && e[4] * b[4] + e[5] * b[5] + e[6] * b[6] > 0.9991 && (() => { const x = e[12] - b[12], y = e[13] - b[13], z = e[14] - b[14], on = -(x * e[8] + y * e[9] + z * e[10]); return on > -1 && on < 14 && x * x + y * y + z * z - on * on < 9; })()) return;   /* ileri giderken kenardan yeni bir şey girmez: yana 3 m, ileri 14 m */
    this.sN = 0; b.set(e); b[16] = p[5]; this.sec++; GM.copy(kam.projectionMatrix); GM.elements[0] *= 0.9; GM.elements[5] *= 0.9; GF.setFromProjectionMatrix(GM.multiply(kam.matrixWorldInverse), kam.coordinateSystem, kam.reversedDepth); this.genis = GF; this.duz ||= new Float64Array(24); for (let q = 0; q < 6; q++) { const d = GF.planes[q], n = d.normal; this.duz[q * 4] = n.x; this.duz[q * 4 + 1] = n.y; this.duz[q * 4 + 2] = n.z; this.duz[q * 4 + 3] = d.constant; }
  }
  /** Açılıp kapanan hücre var: seçim bir sonraki çizimde yenilenir */
  bayat() { this.sN = 99; }
  /** Kutu, öndeki binaların tamamen arkasında mı (yalnız kamera için; gölge aşamasında kullanılmaz) */
  gizli(x0, y0, z0, x1, y1, z1) {
    if (!this.dolu) return false; const dx = x0 > this.x ? x0 - this.x : this.x > x1 ? this.x - x1 : 0, dz = z0 > this.z ? z0 - this.z : this.z > z1 ? this.z - z1 : 0, d2 = dx * dx + dz * dz; if (d2 < HALKA2[0]) return false; let q = HALKA.length - 1; while (HALKA2[q] > d2) q--; return this.halka[q].gizli(x0, y0, z0, x1, y1, z1);
  }
}
/** Bütün modüllerin ortak gözü; şehir ve simge yapıların ilk düğümü her çizimde tazeler */
export const goz = new Goz();
/** Grubun ilk çocuğu olarak konur: çizici onu görünce gerçek kamerayla goz.basla çağrılır. Bütün katmanlardadır: su birikintisinin ayna kamerası (hikâye) yalnız kendi katmanını görür, onun da gözü tazelenmeli */
export class GozDugumu extends THREE.LOD { constructor() { super(); this.name = 'goz'; this.layers.enableAll(); this.matrixAutoUpdate = this.matrixWorldAutoUpdate = false; } update(kam) { goz.basla(kam); if (goz.adim && goz.ana) goz.secim(kam); } }

// Aralık listesi: aradaki boşluk küçükse iki aralık birleşir. Aralıklar tek çoklu çağrıyla gittiği için ayrı aralık ucuzdur, aradaki gereksiz üçgen ise köşe işler: 3000'den 150'ye inince çarşı üstünde 180 bin üçgen eksilir, işlemci süresi değişmez
let BOSLUK = 150;
/* kes(): sonraki aralık öncekine eklenmez. Birleşik ağda (yapi-ag.js) yapılar uzaklık sırasıyla gelir, aradaki boşluk da kapalı bir yapının parçası olabilir */
class Aralik { constructor(n) { this.bas = new Int32Array(n); this.say = new Int32Array(n); this.n = this.top = this.kok = 0; } bosalt() { this.n = this.top = this.kok = 0; } kes() { this.kok = this.n; } ekle(b, s) { const n = this.n; if (n > this.kok && b - this.bas[n - 1] - this.say[n - 1] <= BOSLUK) { const y = b + s - this.bas[n - 1]; this.top += y - this.say[n - 1]; this.say[n - 1] = y; return; } this.bas[n] = b; this.say[n] = s; this.top += s; this.n = n + 1; } }

/** Hücre hücre saklanan seçim. Göz (ya da güneş) hücrenin payından az kıpırdadıysa kümeler yeniden sınanmaz. Seçim o pay kadar temkinli yapılır: listede görünmesi gereken hiçbir küme eksik olmaz, birkaç fazlası olabilir */
class Sakli { constructor(m, n) { this.bas = new Int32Array(n); this.say = new Int32Array(n); this.adet = new Int32Array(m).fill(-1); this.g = new Float64Array(m * 6); this.no = new Int32Array(m); this.gizli = new Uint8Array(m); } }
// göz payı yatayda: 0,3 m + uzaklığın yüzde 1,2'si (100 m'deki binada 1,5 m), yüksekten uçarken yüzde 3,2'si; düşeyde çok küçüktür, yoksa yerden bakarken uzaktaki bütün damlar listeye girer. Işık payı radyandır
const PAY = 0.3, PAY_UZ = 0.012, PAY_Y = 0.08, PAY_YUZ = 0.0004, ISIK_PAY = 0.004;
/** Göz yatayda p, düşeyde q metre kıpırdarsa kümenin payı en çok ne kadar değişir */
const oynar = (K, a, p, q) => { const n = Math.min(1, Math.abs(K[a + 9])), y = Math.sqrt(1 - n * n), c = Math.max(0, K[a + 11]), s = c ? K[a + 12] : 1; return p * (s > n ? 1 : y * c + n * s) + q * (c < n ? 1 : n * c + y * s); };   // eksen yataydan ya da düşeyden koninin yarı açısından az sapıyorsa tam pay
const doldur = (l, ilk, no, S) => { const n = S.adet[no]; for (let i = ilk; i < ilk + n; i++) l.ekle(S.bas[i], S.say[i]); };

/**
 * Kümelere bölünmüş ağ. k, h: kume.js'teki küme ve hücre satırları, dünya konumunda (metre).
 * ayrintiUzak: bu uzaklıktan ötede ayrıntı kümeleri çizilmez (cephe.js'in köşe gölgelendiricisi de aynı ölçüyle atar). arka: gölge haritasına yalnız arka yüzler giriyor (ışığa bakan kümeler atlanır); değilse iki yüz de giriyor (ışıktan kaçanlar atlanır)
 */
export class KumeAg extends THREE.Mesh {
  constructor(geo, malz, { k, h }, { ayrintiUzak = Infinity, arka = false } = {}) {
    super(geo, malz); this.K = k; this.H = h; this.ayrintiUzak = ayrintiUzak; this.arka = arka; this.kapali = null; this.tam = false; this.sakli = [null, null, null]; const n = k.length / KS; this.ana = new Aralik(n); this.golge = new Aralik(n); this.boy = geo.index.array instanceof Uint16Array ? 2 : 4; this.adet = geo.index.count;
    this.onBeforeRender = (c, s, kam, g) => { if (kam.layers.mask & 1) goz.yuk = c.getRenderTarget()?.height || c.domElement.height || 1080; /* küçük ayna resmi ana görüntünün ölçüsünü bozmasın */ this._ilk(g, this.ana); }; this.onAfterRender = (c, s, kam, g) => this._gerisi(c, g, this.ana); this.onBeforeShadow = (c, o, kam, gk, g) => this._ilk(g, this.golge); this.onAfterShadow = (c, o, kam, gk, g) => this._gerisi(c, g, this.golge);
  }
  /* tam: ısıtmada (oyun.js) ağın bütünü çizilir, görüş alanına bakılmaz */
  intersectsFrustum(f) { if (this.tam) return this._hepsi(golgeMi(f) ? this.golge : this.ana); if (KumeAg.hepsi) return super.intersectsFrustum(f) && this._hepsi(golgeMi(f) ? this.golge : this.ana); return golgeMi(f) ? this._golgeSec(f) : this._sec(f); }
  _kutu() { const { H } = this, b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let h = 0; h < H.length; h += HS) for (let e = 0; e < 3; e++) { if (H[h + 3 + e] < b[e]) b[e] = H[h + 3 + e]; if (H[h + 6 + e] > b[e + 3]) b[e + 3] = H[h + 6 + e]; } return b; }
  _hepsi(l) { const { K, H, kapali } = this; l.bosalt(); for (let h = 0, no = 0; h < H.length; h += HS, no++) if (!kapali?.[no]) for (let a = H[h] * KS, b = a + H[h + 1] * KS; a < b; a += KS) l.ekle(K[a], K[a + 1]); return l.n > 0; }
  _sec(f) {
    const pl = duzle(f), B = this.kutu ||= this._kutu(); this.ana.bosalt(); if (disarida(pl, B[0], B[1], B[2], B[3], B[4], B[5]) || goz.gizli(B[0], B[1], B[2], B[3], B[4], B[5])) return false;   // önce bütünü: ağ toptan görünmüyorsa hücrelerine bakılmaz
    this._hucreSec(pl, 0, this.H.length); return this.ana.n > 0;
  }
  /** h0'dan h1'e kadar hücre satırlarının görünen kümelerini ana listesine ekler */
  _hucreSec(pl, h0, h1) {
    const { K, H, kapali, ana } = this, { x, y, z } = goz, AU = this.ayrintiUzak, S = goz.ana && KumeAg.sakla ? this.sakli[0] ||= new Sakli(H.length / HS, K.length / KS) : null, G = S?.g;
    for (let h = h0, no = h0 / HS; h < h1; h += HS, no++) {
      if (kapali?.[no]) continue; const x0 = H[h + 3], y0 = H[h + 4], z0 = H[h + 5], x1 = H[h + 6], y1 = H[h + 7], z1 = H[h + 8]; if (disarida(pl, x0, y0, z0, x1, y1, z1)) continue; if (S) { if (S.no[no] !== goz.no) { S.no[no] = goz.no; S.gizli[no] = goz.gizli(x0, y0, z0, x1, y1, z1) ? 1 : 0; } if (S.gizli[no]) continue; } else if (goz.gizli(x0, y0, z0, x1, y1, z1)) continue;
      const g = no * 6; if (S && S.adet[no] >= 0 && Math.abs(y - G[g + 1]) <= G[g + 5] && Math.hypot(x - G[g], z - G[g + 2]) <= G[g + 3] && goz.yarim >= G[g + 4] && goz.yarim <= G[g + 4] * 1.1) { doldur(ana, H[h], no, S); continue; }
      const uz = Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1), Math.max(z0 - z, 0, z - z1)), yuk = Math.max(0, y - y1), yat = S ? PAY + (PAY_UZ + 0.0002 * Math.min(100, yuk)) * uz : 0, dus = S ? PAY_Y + PAY_YUZ * uz + 0.03 * yuk : 0, pay = yat + dus, yarim = S ? goz.yarim * 0.96 : goz.yarim, q = 1 + pay, ic = x > x0 - q && x < x1 + q && y > y0 - q && y < y1 + q && z > z0 - q && z < z1 + q;
      const son = AU < Infinity && Math.hypot(Math.max(Math.abs(H[h + 9] - x) - 125, 0), H[h + 10] - y, Math.max(Math.abs(H[h + 11] - z) - 125, 0)) > AU + pay ? H[h + 2] : H[h] + H[h + 1], enaz = yarim * Math.max(0, uz - pay); let b0 = -1, s0 = 0, n = 0; const ilk = H[h];
      for (let a = ilk * KS, b = son * KS; a < b; a += KS) if (ic || K[a + 13] >= enaz && sirtPayi(K, a, x, y, z) >= (S ? -oynar(K, a, yat, dus) : 0)) { if (!S) { ana.ekle(K[a], K[a + 1]); continue; } if (b0 >= 0 && K[a] - b0 - s0 <= BOSLUK) { s0 = K[a] + K[a + 1] - b0; continue; } if (b0 >= 0) { S.bas[ilk + n] = b0; S.say[ilk + n++] = s0; } b0 = K[a]; s0 = K[a + 1]; }
      if (!S) continue; if (b0 >= 0) { S.bas[ilk + n] = b0; S.say[ilk + n++] = s0; } S.adet[no] = n; G[g] = x; G[g + 1] = y; G[g + 2] = z; G[g + 3] = yat; G[g + 4] = yarim; G[g + 5] = dus; doldur(ana, ilk, no, S);
    }
  }
  _golgeSec(f) { this.golge.bosalt(); this._golgeHucre(duzle(f), 0, this.H.length); return this.golge.n > 0; }
  _golgeHucre(pl, h0, h1) {
    const { K, H, kapali, golge } = this, L = isik.yon.value, genis = Math.abs(pl[3] + pl[7]) > 500, S = KumeAg.sakla ? this.sakli[genis ? 2 : 1] ||= new Sakli(H.length / HS, K.length / KS) : null, G = S?.g, pay = S ? ISIK_PAY : 0, donuk = this.arka ? isigaBakar : isiktanDonuk;
    for (let h = h0, no = h0 / HS; h < h1; h += HS, no++) {
      if (kapali?.[no] || disarida(pl, H[h + 3], H[h + 4], H[h + 5], H[h + 6], H[h + 7], H[h + 8])) continue;   // geniş haritanın bir gözü yarım metreden büyüktür: mahya, çanak ayağı gibi ayrıntı oraya düşmez
      const g = no * 6; if (S && S.adet[no] >= 0 && Math.hypot(L.x - G[g], L.y - G[g + 1], L.z - G[g + 2]) <= pay) { doldur(golge, H[h], no, S); continue; } let b0 = -1, s0 = 0, n = 0; const ilk = H[h];
      for (let a = ilk * KS, b = (genis ? H[h + 2] : ilk + H[h + 1]) * KS; a < b; a += KS) if (!donuk(K, a, L.x, L.y, L.z, pay)) { if (!S) { golge.ekle(K[a], K[a + 1]); continue; } if (b0 >= 0 && K[a] - b0 - s0 <= BOSLUK) { s0 = K[a] + K[a + 1] - b0; continue; } if (b0 >= 0) { S.bas[ilk + n] = b0; S.say[ilk + n++] = s0; } b0 = K[a]; s0 = K[a + 1]; }
      if (!S) continue; if (b0 >= 0) { S.bas[ilk + n] = b0; S.say[ilk + n++] = s0; } S.adet[no] = n; G[g] = L.x; G[g + 1] = L.y; G[g + 2] = L.z; doldur(golge, ilk, no, S);
    }
  }
  // İlk aralığı three.js çizer (program, köşe düzeni ve malzeme onun işidir); gerisi aynı bağlarla tek çoklu çağrıda gider
  _ilk(g, a) { g.drawRange.start = a.bas[0]; g.drawRange.count = a.say[0]; }
  _gerisi(cizer, g, a) {
    g.drawRange.start = 0; g.drawRange.count = Infinity; const n = a.n - 1; if (n < 1) return; const gl = cizer.getContext(), cok = cizer.extensions.get('WEBGL_multi_draw'), tip = this.boy === 2 ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT;
    if (cok) { const { bas, say } = a, boy = this.boy; for (let i = 1; i <= n; i++) bas[i] *= boy; cok.multiDrawElementsWEBGL(gl.TRIANGLES, say, 1, tip, bas, 1, n); } else for (let i = 1; i <= n; i++) gl.drawElements(gl.TRIANGLES, a.say[i], tip, a.bas[i] * this.boy);
    cizer.info.update(a.top - a.say[0], gl.TRIANGLES, 1);
  }
}
/** Ölçüm anahtarları (konsoldan eski/yeni karşılaştırması): hepsi true iken eleme yapılmaz; goz.ac = false ufku, goz.esik = 0 çeyrek piksel kuralını, KumeAg.sakla = false saklanan seçimi kapatır */
KumeAg.hepsi = false; KumeAg.sakla = true; KumeAg.goz = goz; KumeAg.bosluk = v => { BOSLUK = v; };
