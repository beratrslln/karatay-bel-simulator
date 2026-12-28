// Hikâye havası (kar, sokak lambası direkleri, ambulansın mavi ışığı, elektrik kesintisi) bütün malzemelerin gölgelendiricisine yalnız gerektiğinde girer.
// Nasıl: atmosfer.js'teki ek kod FOG_EXP2 tanımının içindedir. havaAc sahnenin sisini aynı değerleri okuyan, türü değişik bir eşiyle değiştirir; three her malzemenin o çeşidini kullanır. Kapanınca eski sis ve eski programlar geri gelir.
// Böylece hikâye dışında oyunun gölgelendiricileri tek satır bile uzamaz.
import * as THREE from 'three'; import { karD, havaG } from '../../atmosfer.js';
const acan = new Set(); let asil = null, sahne = null, soz = null;
const esi = f => Object.create(f, { isFogExp2: { value: true } });
/** kim: açan nesne; hepsi kapatınca hava kapanır */
export function havaAc(d, kim, v = true) {
  if (v) { gurultu(); acan.add(kim); } else acan.delete(kim);
  if (acan.size && !asil && d.sahne?.fog) { sahne = d.sahne; asil = sahne.fog; sahne.fog = esi(asil); } else if (!acan.size && asil) { sahne.fog = asil; asil = sahne = null; }
}
/** Hava açıkken kullanılacak programları önden, sürücünün iş parçacıklarında derletir; görev açılırken kare donmaz */
export function havaHazirla(d) {
  const c = d.cizer || d.yonet?.cizer, s = d.sahne, G = d.goruntu || d.yonet?.goruntu; if (!c?.compile || !s?.fog || asil) return Promise.resolve();
  if (d.hazirlik) { gurultu(); return d.hazirlik.derle({ sis: esi }).catch(h => { console.warn('hava:', h.message); }); }   // tek tek derlenir, perde ve köprü yazısı takılmaz
  return soz ||= (async () => {   // aynı anda bir kez; sonraki görev yeni gelen malzemeler için yeniden bakar
    gurultu(); const once = new Set(c.info.programs), e = c.getRenderTarget(), f = s.fog; s.fog = esi(f); try { c.setRenderTarget(G ? G.A : null); c.compile(s, d.kam); } finally { c.setRenderTarget(e); s.fog = f; }
    const yeni = c.info.programs.filter(p => !once.has(p)); for (let i = 0; i < 1200 && !yeni.every(p => p.isReady()); i++) await new Promise(r => setTimeout(r, 25)); return yeni.length;
  })().catch(h => { console.warn('hava:', h.message); }).finally(() => { soz = null; });
}

// ---- gürültü dokusu ----
// Bir kez hazırlanır, karşı kenarları birleşir. Göz başına değer gürültüsü: R 0,6·32 + 0,4·128 göz | G 32 göz | B, A 0,58·32 + 0,42·96 göz (yüzey eğimi). Uzakta kademeler ortalamaya iner, hesaplanan gürültü gibi titreşmez.
const B = 256, kir = t => t * t * (3 - 2 * t);
function deger(goz, tohum) { const h = new Float32Array(goz * goz); let k = tohum; for (let i = 0; i < h.length; i++) { k = k * 16807 % 2147483647; h[i] = k / 2147483647; } return (x, y) => { const u = x * goz / B, v = y * goz / B, i = Math.floor(u), j = Math.floor(v), a = kir(u - i), b = kir(v - j), i1 = (i + 1) % goz, j1 = (j + 1) % goz, p = h[j * goz + i], q = h[j * goz + i1], r = h[j1 * goz + i], s = h[j1 * goz + i1]; return p + (q - p) * a + (r + (s - r) * a - p - (q - p) * a) * b; }; }
export function gurultuVeri() { const v = new Uint8Array(B * B * 4), n = [deger(32, 91), deger(128, 733), deger(32, 1231), deger(32, 4001), deger(96, 5507), deger(32, 7919), deger(96, 9973)]; for (let y = 0, p = 0; y < B; y++) for (let x = 0; x < B; x++) { v[p++] = 255 * (0.6 * n[0](x, y) + 0.4 * n[1](x, y)) + 0.5; v[p++] = 255 * n[2](x, y) + 0.5; v[p++] = 255 * (0.58 * n[3](x, y) + 0.42 * n[4](x, y)) + 0.5; v[p++] = 255 * (0.58 * n[5](x, y) + 0.42 * n[6](x, y)) + 0.5; } return v; }
export function gurultu() { if (havaG[1]) return havaG[1]; const t = new THREE.DataTexture(gurultuVeri(), B, B); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true; return havaG[1] = t; }

// ---- lamba haritası ----
const KAY = 16, ERIM = 40, sik = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), yum = (a, b, v) => kir(sik((v - a) / (b - a)));
/** Direğin altında yatay yüzeyin aldığı ışığın açı payı (atmosfer.js'teki smoothstep ile aynı) */
const aciPay = c => yum(0.02, 0.75, c);
/**
 * Çevredeki bütün sokak lambalarının ışığı, kuş bakışı bir dokuda (sokakta 128×128 göz, 2 m; pazar yerinde 64×64 göz, 1,25 m). Göz, o noktayı aydınlatan lambaların tek bir eş lambasını tutar: x, z yatay uzaklığı, gücü, başlığının kotu.
 * Tek lambanın altında sonuç lambayı tek tek hesaplamakla aynıdır (uzaklık noktayla doğrusal değişir, dokunun kendi ara değeri bunu bozmaz); iki lambanın arasında ağırlıklı ortadır.
 * Piksel altı lambayı dolaşmak yerine bir doku okur; lamba sayısı da altıyla sınırlı kalmaz.
 */
export class LambaHarita {
  /** l: [{ x, y (başlık), z, guc, h: başlığın yerden yüksekliği }]. n: göz sayısı, goz: gözün eni (m), dar: gücü az lambanın erimi de kısadır (alçak ampuller), yuk: ışığın hesaplandığı yükseklik (m) */
  constructor(l, { n: N = 128, goz: HU = 2, dar = false, yuk = 0 } = {}) { this.l = l; this.yuk = yuk; this.N = N; this.HU = HU; this.dar = dar; this.en = N * HU; this.v = new Uint16Array(N * N * 4); this.t = new THREE.DataTexture(this.v, N, N, THREE.RGBAFormat, THREE.HalfFloatType); this.t.minFilter = this.t.magFilter = THREE.LinearFilter; this.a = new Float32Array(N * N * 5); this.x = this.z = 1e9; this.kirli = true; }
  /** Pencerenin ortası istenen yere yakın tutulur; 16 m'de bir yeniden pişer */
  adim(x, z) { const cx = Math.round(x / KAY) * KAY, cz = Math.round(z / KAY) * KAY; if (this.kirli || cx !== this.x || cz !== this.z) { this.x = cx; this.z = cz; this.kirli = false; this._pisir(); } havaG[0] = this.t; karD[16] = this.x; karD[17] = this.z; karD[18] = 1 / this.en; karD[20] = this.y0; }
  _pisir() {
    const { a, v, N, HU, en } = this, x0 = this.x - en / 2 + HU / 2, z0 = this.z - en / 2 + HU / 2; a.fill(0); v.fill(0); let y0 = 0, n = 0; const yakin = this.l.filter(l => l.guc > 0.005 && Math.abs(l.x - this.x) < en / 2 + ERIM && Math.abs(l.z - this.z) < en / 2 + ERIM); for (const l of yakin) { y0 += l.y; n++; } y0 = this.y0 = n ? y0 / n : 0;
    for (const l of yakin) { const H = Math.max(0.5, l.h - this.yuk), le = this.dar ? 120 + 1480 * Math.min(1, l.guc) : 1600, i0 = Math.max(0, Math.ceil((l.x - ERIM - x0) / HU)), i1 = Math.min(N - 1, Math.floor((l.x + ERIM - x0) / HU)), j0 = Math.max(0, Math.ceil((l.z - ERIM - z0) / HU)), j1 = Math.min(N - 1, Math.floor((l.z + ERIM - z0) / HU));
      for (let j = j0; j <= j1; j++) { const oz = l.z - (z0 + j * HU); for (let i = i0; i <= i1; i++) { const ox = l.x - (x0 + i * HU), r2 = ox * ox + oz * oz + H * H; if (r2 >= le) continue; const c = H / Math.sqrt(r2), E = 430 * l.guc * aciPay(c) * c / (r2 + 9) * yum(le, le * 0.3125, r2), k = (j * N + i) * 5; a[k] += E; a[k + 1] += E * ox; a[k + 2] += E * oz; a[k + 3] += E * (l.y - y0); a[k + 4] += E * H; } } }
    for (let k = 0, p = 0; k < N * N; k++, p += 4) { const q = k * 5, E = a[q]; if (E < 1e-5) continue; const ox = a[q + 1] / E, oz = a[q + 2] / E, H = a[q + 4] / E, r2 = ox * ox + oz * oz + H * H, c = H / Math.sqrt(r2), W = E * (r2 + 9) / Math.max(1e-3, aciPay(c) * c); v[p] = THREE.DataUtils.toHalfFloat(ox); v[p + 1] = THREE.DataUtils.toHalfFloat(oz); v[p + 2] = THREE.DataUtils.toHalfFloat(Math.min(W, 6e4)); v[p + 3] = THREE.DataUtils.toHalfFloat(a[q + 3] / E); }
    this.t.needsUpdate = true;
  }
  birak() { if (havaG[0] === this.t) { karD[18] = 0; havaG[0] = null; } this.t.dispose(); }
}
