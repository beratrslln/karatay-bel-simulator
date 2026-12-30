// Görüntü düzeyinin seçimi: ekran kartının adından kaba sınıf, açılışta gerçek ölçüm, oynarken kademeli hafifleme. Tarayıcıya dokunmaz, sınanabilir (test/duzey.test.js).
// Düzey açılışta kurulur, oyun sürerken değişmez: ölçümün önerisi saklanır, bir sonraki açılışta geçerli olur. Oyun içindeki yavaşlamayı kademeler (Uyarla) karşılar.
export const SIRA = ['hafif', 'dusuk', 'orta'];
/** Ekran kartının kaba gücü; Mali-G57 MC2 = 2. Tanınmayan kartta null, güçlü masaüstü kartında 99 */
export function kartGucu(ad = '') {
  let m; const a = String(ad);
  if ((m = /Mali-T\d+/i.exec(a)) || /Mali-4\d\d|Mali-G31|Mali-G51|Adreno \(TM\) [2-5]\d\d|PowerVR (Rogue )?G[EX]?\d|PowerVR SGX|VideoCore|Tegra/i.test(a)) return 1;
  if (m = /Mali-G(\d+)(?:[ -]?(?:MC|MP)(\d+))?/i.exec(a)) { const n = +m[1], [k, c] = n >= 900 ? [3.2, 7] : n >= 720 ? [2.8, 7] : n >= 710 ? [2.2, 7] : n >= 600 ? [1.8, 4] : n >= 500 ? [1.5, 2] : n >= 300 ? [0.8, 2] : { 52: [0.7, 2], 57: [1, 2], 68: [1, 4], 71: [0.45, 8], 72: [0.6, 12], 76: [1.2, 10], 77: [1.4, 9], 78: [1.4, 14] }[n] || [1, 2]; return k * (+m[2] || c); }
  if (/Immortalis/i.test(a)) return 25;
  if (m = /Adreno (?:\(TM\) )?(\d+)/i.exec(a)) { const n = +m[1]; return n >= 800 ? 40 : n >= 730 ? 25 : n >= 725 ? 15 : n >= 720 ? 9 : n >= 700 ? 5 : n >= 680 ? 14 : n >= 650 ? 13 : n >= 640 ? 8 : n >= 630 ? 5 : n >= 619 ? 2.6 : 1.5; }
  if (m = /Xclipse (\d+)/i.exec(a)) return +m[1] >= 900 ? 22 : +m[1] >= 540 ? 7 : 4;
  if (m = /Apple (?:A(\d+)|M\d)/i.exec(a)) return m[1] ? +m[1] >= 14 ? 20 : +m[1] >= 12 ? 9 : 4 : 40;
  if (/PowerVR|BXM|DXT/i.test(a)) return 3; if (/SwiftShader|llvmpipe|Basic Render/i.test(a)) return 0.5;
  if (/Apple GPU/i.test(a)) return null;   // iPhone kartının adını vermez: Hızlı açılır, ölçüm iyiyse bir sonraki açılışta Dengeli olur
  return /NVIDIA|GeForce|Radeon|AMD|Intel/i.test(a) ? 99 : null;
}
/** Hiç ölçüm yokken düzey. kart: adı, bellek: navigator.deviceMemory (iPhone'da yok) */
export function ilkDuzey(kart, bellek) {
  const g = kartGucu(kart), i = g === null ? 1 : g < 3 ? 0 : g < 6 ? 1 : 2; return SIRA[Math.min(i, bellek === undefined ? 2 : bellek <= 2 ? 0 : bellek < 8 ? 1 : 2)];
}
// Aynı sahne bir üst düzeyde yaklaşık kaç kat uzun sürer (telefon boyunda ölçüldü: 10,4 / 14,3 / 26 ms); üst düzeye ancak bu payla 60 kareye yetişecekse çıkılır.
// Ölçüm işlemci ve ekran kartı süresinin toplamıdır; oyunda ikisi yan yana çalıştığı için 18 ms hâlâ 60 kare demektir
const KAT = { hafif: 1.4, dusuk: 1.85 }, YETER = 18, COK = { dusuk: 26, orta: 24 }, HAFTA = 7 * 864e5;
/** Açılış ölçümünden sonraki düzey. ms: ortanca kare süresi (işlemci ve ekran kartı birlikte), enCok: oynarken yetişemediği için bir daha çıkılmayacak düzeyin bir altı */
export function olcumDuzeyi(duzey, ms, enCok = 'orta') {
  const i = SIRA.indexOf(duzey), u = Math.max(0, SIRA.indexOf(enCok)); if (i < 0) return duzey; if (!(ms > 0)) return SIRA[Math.min(i, u)]; if (i > 0 && ms > COK[duzey]) return SIRA[i - 1]; return SIRA[Math.min(u, i < 2 && ms * KAT[duzey] < YETER ? i + 1 : i)];
}
/**
 * Saklanan sonuç bu cihaza aitse düzeyi, değilse ilk tahmin. kayit: JSON metni { kart, duzey, enCok, enAn, yarim }. an: bugün (ms)
 * enCok bir hafta geçerlidir: ısınmış ya da pil tasarrufundaki telefon sonsuza dek düşükte kalmaz. yarim: bitmeden kapanan açılış sayısı; ikincisinde (bellek yetmiyor olabilir) düzey iner
 */
export function acilisDuzeyi(kayit, kart, bellek, an = 0) {
  let k = null; try { k = JSON.parse(kayit || 'null'); } catch { /* bozuk kayıt */ } if (!k || k.kart !== kart || k.surum !== 1 || !SIRA.includes(k.duzey)) return { duzey: ilkDuzey(kart, bellek), enCok: 'orta', enAn: 0, yarim: 0 };
  const taze = SIRA.includes(k.enCok) && an - (+k.enAn || 0) < HAFTA, i = SIRA.indexOf(k.duzey), yarim = +k.yarim || 0; if (yarim >= 2 && i > 0) return { duzey: SIRA[i - 1], enCok: SIRA[i - 1], enAn: an, yarim: 0 }; return { duzey: k.duzey, enCok: taze ? k.enCok : 'orta', enAn: taze ? +k.enAn || 0 : 0, yarim };
}

/** Düzenli aralık: ekran kaç Hz olursa olsun saniyede ~hedef kare, hep aynı sayıda ekran tazelemesinde bir (90 Hz: üçte bir, 60 Hz: ikide bir, 120 Hz: dörtte bir) */
export class Tempo {
  constructor() { this.ara = 16.7; this.l = []; this.once = 0; this.son = -1e9; }
  /** t: tarayıcının kare zamanı (ms); bu tazelemede çizilecekse true. hedef 0: her tazelemede */
  gec(t, hedef) {
    const d = t - this.once; this.once = t; if (d > 3 && d < 60) { this.l.push(d); if (this.l.length >= 24) { this.ara = this.l.sort((a, b) => a - b)[9]; this.l = []; } }
    if (!hedef) { this.son = t; return true; } const k = Math.max(1, Math.round(1000 / hedef / this.ara)); if (t - this.son < (k - 0.5) * this.ara) return false; this.son = t; return true;
  }
}

/**
 * Oynarken kademeli uyum. İki basamak dizisi vardır: kart (çözünürlük) ve is (uzaklıklar, ağaç, trafik). Kare geç kalıyorsa darboğaza göre biri iner;
 * uzun süre rahatsa son inen geri çıkar. Çıkınca yine kasılırsa bekleme iki katına çıkar: aynı yerde git-gel yapılmaz.
 */
export const COZUNURLUK = [1, 0.85, 0.72, 0.6], YUK = [1, 0.82, 0.66, 0.5];
export class Uyarla {
  /** otuz: baştan 30 kareye sabit; elle: düzeyi kullanıcı seçti, yalnız çözünürlük en çok iki basamak iner */
  constructor({ otuz = false, elle = false } = {}) { this.kart = this.is = 0; this.sabit = this.otuz = otuz; this.elle = elle; this.kartUst = elle ? 2 : COZUNURLUK.length - 1; this.isUst = elle ? 0 : YUK.length - 1; this.sira = []; this.ara = []; this.js = []; this.bas = 0; this.rahat = 0; this.bekle = 8000; this.cikis = -1e9; this.dipte = 0; this.onceKi = null; }
  get hedef() { return this.otuz ? 33.4 : 16.7; }
  get cozunurluk() { return COZUNURLUK[this.kart]; }
  get yuk() { return YUK[this.is]; }
  /** Sahne değişti, yükleme oldu: yarım kalan ölçü atılır */
  sifirla() { this.ara.length = this.js.length = 0; this.bas = 0; this.rahat = 0; }
  /** ara: önceki kareden beri geçen süre, js: karenin ana iş parçacığı süresi (ms), t: an. Basamak değiştiyse true */
  al(ara, js, t) {
    if (ara > 1000) { this.sifirla(); return false; }   /* sekme arkadaydı ya da yükleme oldu */ this.bas ||= t; this.ara.push(ara); this.js.push(js); if (t - this.bas < 1500 || this.ara.length < 12) return false;
    const s = l => l.sort((a, b) => a - b), A = s(this.ara), J = s(this.js), o = A[A.length >> 1], gec = A.filter(v => v > this.hedef * 1.35).length / A.length, j = J[Math.floor(J.length * 0.75)], sure = t - this.bas; this.ara = []; this.js = []; this.bas = 0;
    if (o > this.hedef * 1.35 || gec > 0.25) { this.rahat = 0; return this._in(j, t, o); } this.dipte = 0;
    if (gec > 0.06 || j > this.hedef * 0.5) { this.rahat = Math.max(0, this.rahat - sure); return false; } this.rahat += sure; return this.rahat >= this.bekle && this._cik(t);
  }
  _in(j, t, o) {
    if (t - this.cikis < 20000) this.bekle = Math.min(this.bekle * 2, 300000); this.cikis = -1e9; const isci = j > this.hedef * 0.7; if (isci && this.elle) return false;   /* işlemci boğuluyor: çözünürlük inse de hızlanmaz */ const L = isci ? ['is', 'kart'] : this.onceKi === 'kart' && this.is < this.kart ? ['is', 'kart'] : ['kart', 'is'];
    if (!this.otuz && !this.elle && this.kart + this.is >= 2) { this.otuz = true; this.sira.push('otuz'); return true; }   // 60'a yetişemiyor: titreyen 40 yerine düzenli 30
    for (const k of L) if (this[k] < this[k + 'Ust']) { this[k]++; this.sira.push(k); this.onceKi = k; return true; } this.dipte += o > this.hedef * 1.4 ? 1 : 0; return false;
  }
  _cik(t) { this.rahat = 0; const k = this.sira.at(-1); if (!k) return false; if (k === 'otuz') { if (this.bekle < 60000) { this.bekle = 60000; return false; } this.otuz = false; } else this[k]--; this.sira.pop(); this.cikis = t; return true; }
  /** En alt basamakta da yetişemiyor: bir sonraki açılışta düzey inmeli */
  get yetmiyor() { return this.dipte >= 6; }
}

/** Oyun açıkken değişebilen düzeyler. Şehir bir kez kurulur; aynı kuruluşu paylaşan düzeyler arasında yalnız çözünürlük, gölge boyu, görüş uzaklığı, ağaç ve trafik değişir.
 *  "En gerçekçi" kuruluş ötekilerin üstündedir: ondan aşağı ve geri anında geçilir. Birleşik hafif dünya (dusuk, hafif) ayrı kurulur. */
export const canliMi = (dunya, yeni) => dunya === yeni || ['orta', 'yuksek'].includes(yeni) && ['orta', 'yuksek', 'gercek'].includes(dunya);
/** Görüntü işlemesi açık kurulmuş dünyada alt düzeylerin yükü */
export const EFEKT_YUKU = { yuksek: { pikselButce: 8.2e5, karartma: 1, bulutOlcek: 0.4 }, orta: { pikselButce: 5.6e5, karartma: 0, bulutOlcek: 0.33 } };
/** Kuruluşa ait alanlar: açıkken değişmez */
const KURULUS = ['hafif', 'efekt', 'kenar', 'filo', 'golgeYakinR', 'aoDilim', 'aoAdim', 'bulutAdim', 'bulutSayi'];
/** Çalışan ayarın (g) yeni düzeydeki hâli */
export function canliAyar(g, tablo, yeni) { const k = { ...tablo[yeni], ...(g.efekt && yeni !== 'gercek' ? EFEKT_YUKU[yeni] : null) }; for (const a of KURULUS) delete k[a]; if (g.golgeYakin && !k.golgeYakin) k.golgeYakin = yeni === 'orta' ? 1024 : 1536; return k; }
/** Şehrin hangi düzeyle kurulacağı: bilgisayarda "Yüksek" bilerek seçildiyse En gerçekçi'ye hazır kurulur, ikisi arasında beklenmez. Kare hızı aynıdır (30-32 ms). Kendiliğinden seçimde zayıf kartlar için düzeyin kendi kuruluşu kalır */
export const kurulus = (secim, duzey, telefon) => secim === 'yuksek' && !telefon ? 'gercek' : duzey;
