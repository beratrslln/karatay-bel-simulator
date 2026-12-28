// Yönetmen: sahne oynatıcıyı (sinema.js) oyuna bağlar. Kamera, günün saati, sokak lambaları, oyuncular, altyazı, perde ve müzik buradan yürür.
// Hikâye açılana dek yüklenmez. Oyun döngüsü yalnız şunları bilir: adim(dt), kamera(kam) → { fov, yakin, kes }, akis (trafik ve kalabalığın hızı), golgeOdak(v), acik.
//
// Sahnelere verilen dünya (d) bu nesnenin kendisidir:
//   d.isci, d.arac(ad)…            hazirla() ile kurulanlar
//   d.v                            sahnenin kendi defteri: kurduklarını buraya koyar
// Çekimde `her(d, t, dt)`: her karede, t çekimin başından saniye. Yer ve açı yalnız t'den hesaplanır; böylece film her makinede aynı oynar.
import * as THREE from 'three'; import { Sinema, sahneKur } from './sinema.js'; import { etiket } from './konusan.js'; import { evren, farD, tepeD, sonme, SONME_GLSL, bulutKat } from '../atmosfer.js'; import { Birikinti, yansiyanYap } from './birikinti.js';

const V = new THREE.Vector3(), H = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), M = new THREE.Matrix4(), sik = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const kalem = (e, s, ...c) => { const o = document.createElement(e); if (s) o.className = s; o.append(...c); return o; };
/** Mercek (mm, 35 mm film) → dikey görüş açısı. Şeritli karenin eni 36 mm sayılır: her ekranda aynı genişlik görünür */
export const merceKtenAci = (mm, en, boy) => 2 * Math.atan(18 / mm * boy / en) * 180 / Math.PI;

export class Yonetmen {
  /** o: { sahne, kam, gok, bulut(), zemin(x, z), trafik, meydan, sehir, yolIsik, ses, al, isle(nesne), kok, ayar, boy() → çizilen satır } */
  constructor(o) {
    Object.assign(this, o); this.sin = new Sinema({ zemin: o.zemin.yumusak || o.zemin }); this.v = {}; this.grup = new THREE.Group(); this.grup.name = 'hikaye'; o.sahne.add(this.grup); this.akis = 1; this.saat = null; this.sonGolge = new THREE.Vector3(); this.k = { fov: 50, yakin: 0.1, kes: false }; this.odak = null; this.dt = 0; this.farlar = [];
    // ekran: şeritler, kâğıt, perde, yazı
    const e = this.e = {}; e.kok = kalem('div', 'sinema', e.kagit = kalem('div', 'sKagit'), e.perde = kalem('div', 'sPerde'), e.ust = kalem('i', 'sSerit'), e.alt = kalem('i', 'sSerit alt'), e.baslik = kalem('div', 'sBaslik'), e.yazi = kalem('p', 'sYazi'), e.atla = kalem('button', 'sAtla')); e.kok.hidden = true; e.yazi.setAttribute('role', 'status');
    e.atla.type = 'button'; e.atla.innerHTML = '<svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15"/><circle class="dol" cx="18" cy="18" r="15" pathLength="1"/><path d="M13 11l8 7-8 7zM23 11v14"/></svg><span>Geç</span>'; e.dol = e.atla.querySelector('.dol'); o.kok.append(e.kok); this.basili = 0; this.bas = false;
    const bas = v => q => { if (!this.acik) return; if (q.type === 'keydown') { if (!['Space', 'Enter', 'Escape'].includes(q.code)) return; q.preventDefault(); } this.bas = v; this.gorunAtla = 2.6; }; e.kok.addEventListener('pointerdown', bas(true)); for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, bas(false)); addEventListener('keydown', bas(true)); addEventListener('keyup', q => { if (this.acik && ['Space', 'Enter', 'Escape'].includes(q.code)) this.bas = false; }); this.gorunAtla = 0;
  }
  get acik() { return this.sin.acik; }

  // ---- oynatma ----
  /** Sahneyi açar; bitince ya da geçilince çözülür. ard: hemen ardından kesmeden oynayacak sahne; ilki bitince gecti(ad) çağrılır. muzik: hikâye müziği (muzik.js). bas: kaçıncı saniyeden (yenilenen sayfa kaldığı çekimin başından sürer) */
  async oynat(sahne, { gecilir = true, muzik = null, saatKalir = false, bas = 0, ard = null, gecti = null, ardil = false } = {}) {
    const s = sahne.cekim[0].bas === undefined ? sahneKur(sahne) : sahne; this.birak(); const no = this.no = (this.no || 0) + 1, eski = () => no !== this.no || this.vaz === no; /* hazırlanırken bırakıldı ya da yerine başka sahne açıldı */ this.gecilir = gecilir; this.muzik = muzik; this.saatKalir = saatKalir; this.simdi = s; this.once = { saat: this.ayar.saat, hava: this.ayar.hava }; this.e.kok.hidden = false; this.e.kok.classList.toggle('gecilmez', !gecilir); this.basili = 0; this.bas = false; this.cekimNo = -1; this.sonYazi = null; this.sonBaslik = null; this.e.yazi.replaceChildren(); this.e.yazi.classList.remove('telsiz'); /* önceki sahnenin sözü ekranda kalmasın */
    try { await this.kapa?.(ardil); this.siyah = false; muzik?.sahneBasla?.(s); await s.kur?.(this); await this.isit?.(); /* filmin programları ilk kareden önce derlenir, yoksa görüntü filmin ortasında donar */ if (eski()) { if (no === this.no) { s.topla?.(this, 'birakildi'); this._bitir('birakildi'); } return 'birakildi'; } const soz = this.sin.oynat(s, this); if (bas > 0) this.git(bas); this.basladi?.(); const nasil = await soz; this.siyah = this.sonPerde > 0.97; /* geçiş perdesi solmadan iner */ s.topla?.(this, nasil); if (ard && nasil !== 'birakildi') { gecti?.(s.ad); return this.oynat(ard, { gecilir, muzik, saatKalir, ardil: true }); } if (no === this.no) this._bitir(nasil); return nasil; } catch (h) { if (no !== this.no) throw h; this.birak(); try { s.topla?.(this, 'hata'); } catch { /* yarım kurulmuş sahne */ } this._bitir('hata'); throw h; }   // açılamayan sahne ekranı kilitlemez
  }
  birak() { this.vaz = this.no; if (this.acik) this.sin.birak(); }
  _bitir() { this.soyle?.sus(0.25); this.e.kok.hidden = true; this.akis = 1; this.odak = null; this.farBirak(); this.su(null); this.sokak(null); this.e.kagit.replaceChildren(); sonme.value = 0; bulutKat.value = 1; this._poz(1); if (this.hik) this.hik.trafik.bos = null; if (this.ses?.sehir) this.ses.sehir.kat = 1; this.muzik?.dur?.(); this.muzik = null; if (this.saat !== null && !this.saatKalir) { this.saat = null; this.saatKur(this.ayar.saat, this.ayar.hava); } }

  adim(dt) {
    if (!this.acik) return; if (this.tut) dt = 1e-4; /* geçiş perdesi inik: ilk kare çizilir, film ilerlemez */ this.dt = dt; if (this.gecilir) { this.basili = sik(this.basili + (this.bas ? dt / 1.1 : -dt * 2.5)); this.gorunAtla = Math.max(0, this.gorunAtla - dt); this.e.dol.style.strokeDashoffset = 1 - this.basili; this.e.atla.style.opacity = this.bas ? 1 : sik(this.gorunAtla); if (this.basili >= 1) { this.sin.atla(); return; } }
    this.sin.adim(dt); const s = this.sin; if (!s.acik) return; const c = s.cekim(); if (c.no !== this.cekimNo) { const e = this.simdi.cekim[this.cekimNo]; e?.cik?.(this); this.cekimNo = c.no; c.gir?.(this); } c.her?.(this, s.t - c.bas, dt); this._ekran(); const sa = s.iz('saat'); if (sa !== null) this.saatAk(sa); this.akis = s.iz('akis', 1); bulutKat.value = s.iz('bulut', 1); this._poz(s.iz('poz', 1)); if (this.ses?.sehir) this.ses.sehir.kat = s.iz('ses', 1); this.hik?.motorlar(dt); const l = s.iz('lamba'); if (l !== null) this.lamba(l); const so = s.iz('sokak'); if (so !== null) this.sokak(so); if (!this.tut) this.muzik?.film?.(this.simdi, s.t); this.simdi.her?.(this, s.t, dt);
  }
  /** Sınama ve resim için: filmi t. saniyeye götürür. Duruşlar otursun diye çekimin başından adım adım gelir */
  git(t, adim = 1 / 30) { const s = this.sin; if (!s.acik) return; this.tut = false; /* perde inikken de ilerler; kareIsle her karede yeniden kurar */ if (t < s.t) { s.t = 0; s.oi = 0; s.son = -1; this.cekimNo = -1; } const c = this.simdi.cekim.find(q => t < q.bas + q.sure) || this.simdi.cekim.at(-1), b = Math.max(s.t, c.bas); while (s.t < b - 1e-6 && s.acik) this.adim(Math.min(0.25, b - s.t)); while (s.t < t - 1e-6 && s.acik) this.adim(Math.min(adim, t - s.t)); }

  /** Oyun kamerasını kurar */
  kamera(kam) {
    const k = this.sin.kamera(), o = this.k; if (!k) return o; kam.position.set(k.x, k.y, k.z); kam.up.set(0, 1, 0); H.set(k.hx, k.hy, k.hz); if (Math.hypot(H.x - k.x, H.z - k.z) < (k.y - k.hy) * 0.002) kam.up.set(0, 0, -1); kam.lookAt(H); if (k.yatis) kam.rotateZ(k.yatis);
    const en = innerWidth, boy = innerHeight; o.fov = merceKtenAci(k.mercek, en, boy); o.yakin = k.yakin || sik(V.copy(kam.position).distanceTo(H) * 0.05, 0.03, 0.8); o.kes = k.kesildi; this.sonGolge.copy(H); return o;
  }
  /** En keskin gölgenin toplanacağı yer: bakılan nokta; çok uzaksa kameranın önü */
  golgeOdak(v) { if (this.odak) return v.copy(this.odak); v.copy(this.sonGolge); const u = v.distanceTo(this.kam.position); if (u > 150) v.sub(this.kam.position).multiplyScalar(110 / u).add(this.kam.position); v.y = this.zemin(v.x, v.z); return this.kam.position.y - v.y > 420 ? null : v; }

  // ---- ekran ----
  _ekran() {
    const s = this.sin, e = this.e, p = s.iz('perde', 0), b = s.iz('serit', 1); if (p !== this.sonPerde) { e.perde.style.opacity = this.sonPerde = p; e.perde.hidden = p <= 0; } const tam = Math.max(0, (innerHeight - innerWidth / 2.39) / 2), oran = tam * b; if (tam !== this.sonTam) { this.sonTam = tam; e.kok.classList.toggle('altta', tam >= 64); e.kok.style.setProperty('--tam', tam.toFixed(1) + 'px'); } if (oran !== this.sonSerit) { this.sonSerit = oran; e.kok.style.setProperty('--serit', oran.toFixed(1) + 'px'); }
    const y = s.yazi(); if (y !== this.sonYazi) { this.sonYazi = y; if (y) this.soyle?.cal(y.kim || '', y.metin); e.yazi.classList.toggle('telsiz', !!y?.kim); e.yazi.replaceChildren(...(y ? y.kim ? [etiket(kalem, y.kim), y.metin] : [y.metin] : [])); } if (y) e.yazi.style.opacity = y.kat; const g = s.iz('baslik', 0); if (g !== this.sonBaslik) { this.sonBaslik = g; e.baslik.hidden = g <= 0; e.baslik.style.opacity = sik(g); }
  }

  // ---- gün ----
  /** Saat akarken: ışık ve gökyüzü her karede, gölge güneş yeterince kayınca, yansıma küresi ve şehrin durağan gölgesi seyrek yenilenir */
  saatAk(saat, hava = this.hava || 'acik') {
    if (this.saat === saat && this.sonHava === hava) return; const g = this.gok, ilk = this.saat === null || Math.abs(saat - this.saat) > 0.6 || this.sonHava !== hava, bos = () => {}; this.saat = saat; this.sonHava = hava; if (ilk) return this.saatKur(saat, hava);
    const a = g.merkez.clone(), b = g.merkezY.clone(), y = V.copy(g.g.isik).clone(); g._yansima = g.sabitYenile = bos; g.saatKur(saat, hava); delete g._yansima; delete g.sabitYenile; this.bulut?.()?.saatKur(g.g, hava); const n = performance.now(), aci = y.angleTo(g.g.isik); this.golgeAci = (this.golgeAci || 0) + aci;
    if (this.golgeAci < 0.0035) { g.merkez.copy(a); g.merkezY.copy(b); } else this.golgeAci = 0;
    if (Math.abs(saat - (this.yanSaat ?? saat)) > 0.12 && n - (this.yanAn || 0) > 260) { this.yanSaat = saat; this.yanAn = n; g._yansima(g.g); } if (Math.abs(saat - (this.sabSaat ?? saat)) > 0.3 && n - (this.sabAn || 0) > 700) { this.sabSaat = saat; this.sabAn = n; g.sabitYenile(); }
  }
  saatKur(saat, hava) { this.gok.saatKur(saat, hava); this.bulut?.()?.saatKur(this.gok.g, hava); this.yanSaat = this.sabSaat = saat; this.golgeAci = 0; this.sehir.golgeYenile = 'hemen'; }

  // ---- sokak lambaları ----
  /** v: kaç mahallenin lambası söndü (0: hepsi yanıyor, LAMBA_KAT: hiçbiri). Sönme sırası uçtan ortaya, mahalle mahalledir */
  lamba(v) {
    const m = this.yolIsik.material; if (!m.uniforms.sonme) { m.uniforms.sonme = sonme; m.vertexShader = m.vertexShader.replace('attribute vec3 renk;', `attribute vec3 renk; ${SONME_GLSL}`).replace('vR = renk * g', 'float lk = yanik(position.xz); vR = renk * lk * (1.0 + 1.6 * lk * (1.0 - lk) * step(0.01, sonme)) * g'); m.needsUpdate = true; } sonme.value = v;
  }

  // ---- far ----
  /** Aracın kısa farını oyunun gece ışık dizisine yazar; en çok üç araç */
  far(arac) { let i = this.farlar.indexOf(arac); if (i < 0) { i = this.farlar.length < 3 ? this.farlar.push(arac) - 1 : 0; } if (evren[3] > 0.02) arac.farYaz(farD, i * 8); else farD[i * 8 + 3] = 0; }
  farBirak() { this.farlar.forEach((_, i) => { farD[i * 8 + 3] = 0; }); this.farlar.length = 0; tepeD[3] = tepeD[11] = 0; }
  /** Dönen tepe lambasının ışığını yola ve cephelere düşürür; guc 0…1 */
  tepe(arac, guc = 1) { const e = arac.grup.matrixWorld.elements, h = arac.olcu.yukseklik - 0.05, z = arac.olcu.tepeZ ?? -1.6; tepeD[0] = e[12] + e[4] * h + e[8] * z; tepeD[1] = e[13] + e[5] * h + e[9] * z; tepeD[2] = e[14] + e[6] * h + e[10] * z; tepeD[3] = evren[3] > 0.02 ? guc : 0; arac.tepeYonu(V, 1); const L = Math.hypot(V.x, V.z) || 1; tepeD[4] = V.x / L; tepeD[5] = V.z / L; }
  /** Aracın arkasındaki çalışma lambası */
  calisma(arac, guc = 1) { const e = arac.grup.matrixWorld.elements, y = 2.75, z = arac.olcu.arka + 0.55; tepeD[8] = e[12] + e[4] * y + e[8] * z; tepeD[9] = e[13] + e[5] * y + e[9] * z; tepeD[10] = e[14] + e[6] * y + e[10] * z; tepeD[11] = evren[3] > 0.02 ? guc : 0; }

  /** Tek bir sıcak ışık (sokak lambası, el feneri): x, y, z dünya yeri */
  lambaKoy(x, y, z, guc = 1) { tepeD[8] = x; tepeD[9] = y; tepeD[10] = z; tepeD[11] = guc; }

  // ---- sokak ----
  /** Pozlama katı: göz gölgeye alışır. 1 oyunun kendi pozlaması */
  _poz(k) { const c = this.cizer; if (!c) return; this.poz0 ??= c.toneMappingExposure; const v = this.poz0 * k; if (c.toneMappingExposure !== v) c.toneMappingExposure = v; }
  /** Sabahın köründe sokak boştur: giden araç ve otobüs kalkar, meydandaki insanlar gizlenir. canli 0…1: kaçı geri geldi; null eski hâline döner */
  sokak(canli) {
    const T = this.trafik, I = this.meydan.ins; if (!this.sokakEski) { if (canli === null) return; this.sokakEski = { yogun: T.yogun, a: T.a, n: I.count }; } const E = this.sokakEski; if (canli === null) { T.yogun = E.yogun; T.a = E.a; T.ilk = false; I.count = E.n; this.sokakEski = null; this.canli = undefined; return; }
    if (canli === this.canli) return; T.yogun = E.yogun * canli; I.count = Math.round(E.n * Math.min(1, canli)); if (!canli && this.canli !== 0) { T.yerAc(0, 0, 1e6); T.a = E.a.filter(a => !a.hat); T.ilk = false; } else if (canli && !this.canli) { T.a = E.a; T.ilk = false; } this.canli = canli;
  }

  // ---- su birikintisi ----
  /** Yansıması olan su birikintisi: gök kubbesi, ışıklar, sokak lambaları ve verilen nesneler yansır. null kaldırır */
  su(o, nesneler = []) { if (this.birikinti) { this.birikinti.boz(); this.birikinti = null; for (const q of this.yansiyan) yansiyanYap(q, false); this.yansiyan = null; } if (!o) return null; const b = this.birikinti = new Birikinti(o), g = this.gok; const isik = []; this.sahne.traverse(q => { if (q.isLight) isik.push(q); }); /* ışık sayısı iki çizimde aynı kalsın: yoksa bütün malzemeler ayna için yeniden derlenir, film saniyelerce donar */ this.yansiyan = [g.kubbe, this.yolIsik, ...isik, ...nesneler].filter(Boolean); for (const q of this.yansiyan) yansiyanYap(q); this.grup.add(b.ag); return b; }
  /** Oyun, sahneyi çizmeden hemen önce çağırır (kamera ve görüş açısı artık kesindir) */
  cizOnce() { this.hik?.M?.A.ortamGuncelle(this.dt || 0); /* iş araçlarının gece ışığı, tepe lambası */ this.birikinti?.yansit(this.cizer, this.sahne, this.kam); }

  // ---- yardımcılar ----
  ekle(o) { this.isle?.(o); this.grup.add(o); return o; }
  yer(x, z, y = 0) { return new THREE.Vector3(x, this.zemin(x, z) + y, z); }
  /** İşçinin ekrandaki boyuna göre ayrıntısı */
  isciGor(i) { const u = Math.max(0.2, V.set(i.x, i.y + 0.9, i.z).distanceTo(this.kam.position)); i.boyaGore(1.78 / u / (2 * Math.tan(this.kam.fov * Math.PI / 360)) * this.boy()); }
  bosalt() { for (const o of [...this.grup.children]) this.grup.remove(o); this.v = {}; }
}

/** Yol çizgisi üzerinde ilerleyen araç: l [[x, z], …]. yol(s) → { x, z, bas (rad, 0 kuzey, saat yönünde) } */
export class Rota {
  constructor(l) { this.l = l; this.u = [0]; for (let i = 1; i < l.length; i++) this.u.push(this.u[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])); this.boy = this.u.at(-1); }
  nokta(s, o = {}) { const { l, u } = this; let i = 1; while (i < l.length - 1 && u[i] < s) i++; const t = (s - u[i - 1]) / (u[i] - u[i - 1]); o.x = l[i - 1][0] + (l[i][0] - l[i - 1][0]) * t; o.z = l[i - 1][1] + (l[i][1] - l[i - 1][1]) * t; return o; }
  /** Araç iki dingiliyle yola basar: köşede gövde kiriş gibi döner */
  yol(s, dingil = 4.4) { const a = this.nokta(s + dingil / 2), b = this.nokta(s - dingil / 2, {}); return { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, bas: Math.atan2(a.x - b.x, -(a.z - b.z)), on: a, arka: b }; }
}
/** Aracı rotanın s. metresine koyar: yön, eğim, dönen teker */
export function araciKoy(d, arac, rota, s, { hiz = 0, dir = 0, yan = 0 } = {}) {
  const ding = arac.olcu.dingil || 4.4, y = rota.yol(s, ding), cs = Math.cos(y.bas), sn = Math.sin(y.bas), x = y.x + cs * yan, z = y.z + sn * yan, yo = d.zemin(x + sn * ding / 2, z - cs * ding / 2), ya = d.zemin(x - sn * ding / 2, z + cs * ding / 2), sa = d.zemin(x + cs, z + sn), so = d.zemin(x - cs, z - sn), g = arac.grup;
  g.position.set(x, (yo + ya) / 2, z); g.rotation.set(0, 0, 0); g.rotateY(-y.bas); g.rotateX(Math.atan2(yo - ya, ding)); g.rotateZ(Math.atan2(sa - so, 2)); g.updateMatrixWorld(true); const r = arac.olcu.yaricap || 0.5; arac.teker(arac.tekerler.map(() => s / r), dir); arac.hiz(0); void hiz; return y;
}
export { V, H, M, Y, sik };
