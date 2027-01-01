// Mesleklerin oynanışı: adımı başlatır, kişiyi işin başına yürütür, işi yaptırır, sunucuya bildirir; yerdeki işareti, eldeki eşyayı ve odadakilerin gördüğü hareketi yönetir. kariyer-oyun.js çağırır.
// Adımların anlamı is-kural.js'te, sokaktaki eşyalar ve kişiler is-sahne.js'te (yaya işleri), iş araçları is-arac.js ve is-yol.js'tedir. Parayı ve süreyi sunucu denetler.
import { ADIM, VARDIYA, bosYerler, kaldirma } from './is-kural.js'; import { MESLEK } from './kariyer-kural.js'; import { sureKisa } from './taksi.js'; import { KariyerKisi } from './kariyer-kisi.js'; import { IsSesi } from './is-sesi.js'; import { YerIsareti } from './hikaye/yer-isareti.js'; import { IsEsya, bedenNo } from './is-esya.js'; import { IS_DURUS, tasima } from './is-durus.js'; import { hatYolu } from './otobus-durak.js'; import * as THREE from 'three'; import { evren } from './atmosfer.js'; import { meydanIsik } from './insan.js';
const { sin, cos, atan2, hypot, max, min } = Math, sar = a => atan2(sin(a), cos(a)), KAL = 16, CATALDA = 6.4, GECE_ISI = 0.55, HAL = { paket: 'isPaket', cop: 'isCop', kap: 'isKap', supurge: 'isSap', kurek: 'isSap', tokmak: 'isSap', koni: 'isKap', kon: 'isIt', sedye: 'isIt' };
/** Yaya işlerinin sahneleri; ötekiler araç ister (is-yol.js). Hiçbiri iş alınmadan yüklenmez */
const SAHNE = { kurye: 'KuryeSahne', temizlik: 'TemizlikSahne', park: 'ParkSahne' };
/** Tek seferlik harekette son kare ilk kareyi yineler: faz ondan önce durur */
const fazi = (ad, t, don) => { const D = IS_DURUS[ad]; return !D ? t : don ? t % D[1] : min(t, D[1] * (1 - 1.01 / D[2])); };

export class IsOyun {
  /** o: { k: Kariyer, oda, sahne, meydan, isle, zemin(x, z), mesaj, basari(), tik(), yaya(), binek(), basili(): iş düğmesi basılı mı, binekler(): binek.js kaynakları } */
  constructor(o) {
    this.o = o; this.k = o.k; this.g = null; this.S = null; this.eski = []; this.i = -1; this.d = 'bos'; this.t = 0; this.git = null; this.yolM = 0; this.zaman = 0; this.hd = { v: new THREE.Vector3(), ad: '', yuvarlak: true }; this.oteki = new Map(); this.sozAn = 0; this.bP = null; this.yollanan = 'null'; this.hataT = 0; this.sesi = new IsSesi(() => o.mekan?.ses?.());
    const ag = o.oda.ag; ag.on('geldi', e => { const v = this._ben(); if (v) ag.olayYolla('poz', v, e.oyuncu.no); }); ag.on('olay', e => { if (e.ad === 'poz') this._gelen(e.kim, e.veri); }); ag.on('gitti', e => this.oteki.delete(e.oyuncu.no));
  }
  /** Bu işi bu dosya mı yönetiyor */
  static bilir(g) { return !!g && !!VARDIYA[g.meslek]; }
  get acik() { return !!this.S && this.canli; }
  get a() { return this.S?.g.adim[this.i] || null; }
  /** Kişinin arkadan görünmesi gereken anlar */
  get mesgul() { return this.acik && !this.o.binek() && (this.d === 'git' || this.d === 'is' || !!this._elde()); }
  get suruyor() { return this.d === 'git' || this.d === 'is'; }

  // ---- iş başlar, ilerler, biter ----
  _degis(g) {
    this.sesi.sus(); if (g) this.sesi.hazirla(g.meslek); if (this.S) { const S = this.S; S.kal = S.tamam ? KAL : 0; if (S.kal) this.eski.push(S); else S.boz(); this.S = null; } this.g = g; this.i = -1; this.d = 'bos'; this.t = 0; this.git = null; this.T?.o.trafik.isYeri?.(null); if (!g) { this._yolla(); return; }
    if (!SAHNE[g.meslek]) this.eski = this.eski.filter(S => SAHNE[S.g.meslek] || (S.boz(), false));   // yeni iş aracı gelirken biten işin aracı yolu kapatmasın
    this._hazirla(g);
  }
  /** Sahnenin dosyaları ilk işte yüklenir */
  async _hazirla(g, kez = 0) {
    try { const ad = SAHNE[g.meslek]; let K; if (ad) K = (await import('./is-sahne.js'))[ad]; else { const [y, m] = await Promise.all([import('./is-yol.js'), import('./is-arac.js')]); K = await y.sahneSinifi(g.meslek); const B = this.o.binekler(); if (!B) throw new Error('binekler hazır değil'); if (!this.T || this.B !== B) { this.B = B; this.T = new m.IsAraclar(B.kaynak[0]); B.kaynak.push(this.T); } } if (this.g?.no !== g.no || this.S) return; if (!ad) this.T.o.trafik.isYeri?.(bosYerler(g)); this.S = new K(this.ortak, this.g); this._asama(this.g.asama); }
    catch (h) { console.warn('iş sahnesi:', h); if (kez < 8) setTimeout(() => { if (this.g?.no === g.no && !this.S) this._hazirla(g, kez + 1); }, 2500); }
  }
  get ortak() { return this.ort ||= Object.assign(Object.create(this.o), { arac: () => this.T, soz: (m, sn = 3.4) => this.soz(m, sn), is: this, sesi: this.sesi }); }
  /** Kişinin sözü: kazanç yazısı bitmesini bekler */
  soz(m, sn = 3.4) { this.o.mesaj(`“${m}”`, sn); this.sozAn = performance.now() + sn * 1000; }
  /** Kazanç yazısı kaç ms sonra çıkmalı */
  get bekleme() { return max(0, this.sozAn - performance.now()); }
  _asama(i) { this.i = i; this.d = 'bos'; this.t = 0; this.git = null; this.kez = 0; this.S.asama?.(i); this._yolla(); }
  _yakin(y) { const a = this.a, A = a && ADIM[a.tur]; if (!A || A.arac || !y || this.o.binek()) return false; const h = this.S.hedef(a, this.i); return h.is !== false && hypot(h.x - y.x, h.z - y.z) < A.yakin && Math.abs(y.y - this.o.zemin(h.x, h.z)) < 2.2; }
  get dugme() {
    if (!this.acik || this.hataT > 0) return ''; const a = this.a, A = a && ADIM[a.tur]; if (!A) return ''; if (A.arac) return this.S.aracDugme?.(a, this.i) || ''; if (this.d === 'yolla') return ''; if (this.suruyor) return A.bas ? A.dugme : ''; return this.yakin ? this.S.dugme?.(a, this.i) || A.dugme || '' : '';
  }
  /** Süren işin biten payı (0…1); iş yoksa -1 */
  get oran() { if (!this.acik) return -1; const s = this.S.oran?.(this.i); if (s >= 0) return s; if (!this.suruyor && !(this.t > 0 && ADIM[this.a?.tur]?.bas && this.yakin)) return -1; const n = this.sn; return n > 0.3 ? min(1, this.t / n) : -1; }
  get sn() { const a = this.a; return a ? this.S.sn?.(a, this.i) ?? ADIM[a.tur].sn : 0; }
  yap() { if (!this.acik) return false; const a = this.a, A = a && ADIM[a.tur]; if (!A) return false; if (A.arac) return !!this.S.aracYap?.(a, this.i); if (this.d !== 'bos' || !this.yakin || this.hataT > 0) return false; return this._basla(); }
  _basla() { const y = this.o.yaya(), a = this.a, q = y && this.S.basla(a, this.i, y, this.beden); if (!q) return false; if (!this.t) this.o.tik(); this.git = { ...q, t: 0 }; this.d = 'git'; return true; }
  get beden() { return bedenNo(this.k.p?.gorunum); }
  /** Yürüme tuşları: iş yapılırken kişi yerindedir */
  kisit(k) { if (this.acik && k.kos && ['kon', 'sedye'].includes(this._elde()?.e)) k.kos = false; if (this.acik && this.suruyor) { k.ileri = k.yan = 0; k.kos = k.zipla = false; } return k; }

  /** g: süren görev ya da null; canli: oyuncu ortak şehirde ve serbest */
  adim(dt, g, canli) {
    if (this.yerel) { this.yokT = this.o.yaya() ? 0 : (this.yokT || 0) + dt; const d = this.S?.d, y = this.o.yaya(); if (g || !this.o.serbest() || this.yokT > 4 || y && d && !this.o.binek() && hypot(d.x - y.x, d.z - y.z) > 90) this.seferBitir(); else { g = this.yerel; canli = this.yokT === 0; } }
    this.zaman += dt; this.canli = canli; this.sesi.adim(dt); if (this.bilet && !this.bilet.sesi) this.bilet.sesi = this.sesi; const p = this.k.p; if (canli || !p?.gorev) { const G = canli && IsOyun.bilir(g) ? g : IsOyun.bilir(p?.gorev) ? this.g : null; if (G?.no !== this.g?.no) this._degis(G); else if (G) { this.g = G; if (this.S && G.asama > this.i) this._asama(G.asama); } }
    for (let i = this.eski.length; i--;) { const S = this.eski[i], y = this.o.yaya(); S.t += dt; S.adim?.(dt, y, 99); if ((S.kal -= dt) < 0 || y && S.g.adim.every(a => hypot(a.x - y.x, a.z - y.z) > 90)) { S.boz(); this.eski.splice(i, 1); } }
    const S = this.S, y = this.o.yaya(); if (!S) return; S.t += dt; this.hataT -= dt; if (!canli) return; const a = this.a, A = a && ADIM[a.tur]; if (y && !this.o.binek()) this.yolM += (y.surat || 0) * dt; if (!A) return; this.yakin = this._yakin(y);
    if ((this.agT = (this.agT || 0) - dt) < 0) { this.agT = 0.4; this._yolla(); }   // iş aracının yeri ve kapısı da değişince gider
    if (A.arac) { if (y && this.d !== 'yolla' && S.surAdim(dt, a, this.i, y) && !(this.hataT > 0)) this._bitir(); }
    else if (this.o.binek() || !y) { if (this.suruyor) this.d = 'bos'; }
    else if (this.d === 'git') this._git(dt, y, A);
    else if (this.d === 'is') { if (A.bas && !this.o.basili()) { this.d = 'bos'; this._yolla(); } else { this.t += dt; y.vx = y.vz = 0; y.govde = this.git.bas; const n = this.sn; S.yap?.(a, this.i, min(this.t, n), min(1, this.t / n), dt); if (this.t >= n) { if (S.parcaBitti && !S.parcaBitti(a, this.i)) { this.t = 0; this.d = 'bos'; this.o.tik(); this.parca = 0.25; } else this._bitir(); } } }
    else if (this.d === 'bos' && this.parca > 0) { if ((this.parca -= dt) <= 0 && this.o.basili() && this.yakin) this._basla(); }
    S.adim?.(dt, y, this.i);
  }
  /** Kişi işin başına yürür, yönünü döner */
  _git(dt, y, A) {
    const q = this.git, dx = q.x - y.x, dz = q.z - y.z, u = hypot(dx, dz); q.t += dt; if (u > 0.03 && q.t < 2.2) { const h = min(u, dt * min(2.4, 0.5 + u * 4)); y.x += dx / u * h; y.z += dz / u * h; y.vx = y.vz = 0; q.hiz = h / dt; if (u > 0.25) y.govde = atan2(dx, -dz); else y.govde += sar(q.bas - y.govde) * (1 - Math.exp(-dt * 12)); y.y = y.gozY = this.o.zemin(y.x, y.z); return; }
    y.vx = y.vz = 0; q.hiz = 0; const f = sar(q.bas - (y.govde ?? y.bas)); y.govde = (y.govde ?? y.bas) + f * (1 - Math.exp(-dt * 14)); if (Math.abs(f) > 0.08 && q.t < 3) return; y.govde = q.bas; if (A.bas && !this.o.basili()) { this.d = 'bos'; return; } this.d = 'is'; this._yolla();
  }
  async _bitir() {
    const S = this.S, g = this.g, i = this.i; this.d = 'yolla'; S.bitir?.(i); this._yolla(); if (i === S.g.adim.length - 1) S.tamam = true; if (g.yerel) { this.o.tik(); if (S.tamam) this.seferBitir(); else { g.asama = i + 1; this._asama(i + 1); } return; }
    try { await this.k.iste('adim', { no: g.no, asama: i, puan: S.puan?.() }); if (this.S === S && this.i > i || this.S !== S) { this.o.tik(); return; } if (this.S === S) this._asama(i + 1); }
    catch (h) {
      if (this.S !== S || this.i !== i) return; if (h.kod === 'hizli' && ++this.kez < 9) { this.hataT = 1.1; setTimeout(() => { if (this.S === S && this.i === i) this._bitir(); }, 1100); return; } if (h.kod === 'ag' && ++this.kez < 40) { if (this.kez === 1) this.o.mesaj('Bağlantı yok, iş kaydı bekliyor', 3); this.hataT = 3; setTimeout(() => { if (this.S === S && this.i === i) this._bitir(); }, 3000); return; }
      S.tamam = false; this.o.mesaj(h.message, 3); this.t = 0; this.d = 'bos'; this.hataT = 1.2; if (h.kod === 'sira') this.k.iste('al').catch(() => {});
    }
  }

  // ---- haritadan başlatılan hat seferi: iş değildir, para kazandırmaz; sunucuya gitmez, adımları burada ilerler (otobus-durak.js seferKur) ----
  seferAl(g) { this.yerel = g; this.yokT = 0; }
  /** Sefer biter: son durağa varıldıysa özetler */
  seferBitir() { const g = this.yerel, S = this.S; if (!g) return; this.yerel = null; if (S?.g !== g) return; if (S.tamam) { const n = S.Y?.sayac || 0; this.o.basari(); this.o.mesaj(`${g.hat} seferi bitti\n${g.adim.length - 1} durak, ${n} yolcu, ${S.puan()} yıldız`, 6); } else this.o.mesaj('Sefer bitti', 2); }
  /** Otobüste sıradaki durağa giden güzergâh ya da null: [x, z, …] */
  hatYol(a, y) { const g = this.S?.g, B = this.T?.o.trafik?.otobus, h = g?.hat && a.m >= 0 && B?.hat.find(q => q.no === g.hat), o = h && g.adim[this.i - 1]; if (!h) return null; return hatYolu(B, h, o?.m ?? a.m - 120, a.m, y); }

  // ---- ekranda ----
  /** İşaretin yeri: { x, z, r } */
  get yer() { const a = this.a; if (!a || !this.acik) return null; const A = ADIM[a.tur]; return A.arac ? this.S.aracHedef(a, this.i) : this.S.hedef(a, this.i); }
  get hedef() { const h = this.yer; if (!h) return null; this.hd.v.set(h.x, this.o.zemin(h.x, h.z) + 1.2, h.z); this.hd.ad = h.ad || ADIM[this.a.tur].ad; return this.hd; }
  /** Araçla gidilecek yer: haritada ve yolda rota çizilir */
  get rota() { const a = this.a; return this.acik && a && ADIM[a.tur].arac && this.o.binek()?.tur === 'araba' && a.tur !== 'silindir' ? a : null; }
  get yol() { return this.acik ? this.S.yol || null : null; }
  ust() {
    if (!this.acik) return ''; const g = this.S.g, a = this.a; if (!a) return ''; const n = g.adim.filter(q => q.tur === a.tur).length, kac = g.adim.slice(0, this.i).filter(q => q.tur === a.tur).length, s = this.k.kalan(), y = this.S.ust?.(a, this.i); if (y && y.includes('\n')) return y;
    return `${MESLEK[g.meslek].ad}: ${y || ADIM[a.tur].ust}${n > 1 ? ` ${kac + 1}/${n}` : ''}\n${s > 0 ? 'Süre ' + sureKisa(s) : 'Süre bitti, işi yine de bitirebilirsin'}`;
  }

  // ---- kişiler ve eldekiler ----
  _elde() { if (!this.acik || !this.a) return null; return this.S.elde?.(this.i, this.d === 'is', this.t) || null; }
  /** Kendi kişisinin duruşu (kariyer-oyun.js çizer): { bas, surat, ad, faz } ya da null */
  benim(y) {
    this.bP = null; if (!this.acik || this.o.binek()) return null; const e = this._elde(), a = this.a; let ad = null, faz = 0, sur = y.surat || 0; if (this.d === 'git') sur = this.git.hiz || 0;
    if (this.d === 'is' && a) { const q = this.S.poz?.(a, this.i, this.t) || [ADIM[a.tur].poz, this.t]; ad = q[0]; faz = fazi(q[0], q[1], ADIM[a.tur].bas); sur = 0; } else if (e) [ad, faz] = tasima(HAL[e.e], sur, this.yolM + (this.d === 'git' ? this.git.t * 1.8 : 0), this.zaman); else if (this.d !== 'git') return null;
    this.bP = { x: y.x, y: y.y, z: y.z, bas: y.bas, ad, faz, beden: this.beden, e }; return { surat: sur, ad, faz };
  }
  _ben() { const e = this._elde(), D = this.acik ? this.S.agArac?.() : null; if (!e && this.d !== 'is') return D ? { ad: 'is', ...D } : null; const a = this.a, p = this.d === 'is' && a ? (this.S.poz?.(a, this.i, 0) || [ADIM[a.tur].poz])[0] : 0; return { ad: 'is', e: e?.e || 0, v: Math.round((e?.v || 0) * 10) / 10, p, d: a && ADIM[a.tur].bas ? 1 : 0, ...D }; }
  _yolla() { if (this.o.oda.ag.durum !== 'bagli') return; const v = this._ben(), s = JSON.stringify(v); if (s === this.yollanan) return; this.yollanan = s; this.o.oda.ag.olayYolla('poz', v); }
  _gelen(no, v) { if (v?.ad !== 'is') { this.oteki.delete(no); return; } const q = this.oteki.get(no), h = ['kapi', 'serp', 'kaldir'].includes(v.h) ? v.h : null; this.oteki.set(no, { e: Object.hasOwn(HAL, v.e) ? v.e : null, v: Number.isFinite(v.v) ? max(0, min(1, v.v)) : 0, p: typeof v.p === 'string' && (Object.hasOwn(IS_DURUS, v.p) || v.p === 'egil' || v.p === 'uzat') ? v.p : null, don: !!v.d, an: this.zaman, yol: 0, D: Array.isArray(v.y) && v.y.length === 4 && v.y.every(Number.isFinite) && v.y[0] > 1 && v.y[0] < 8 ? v.y : null, h, n: Array.isArray(v.n) ? v.n.filter(k => Number.isInteger(k) && k >= 0).slice(0, 16) : null, hAn: q && q.h === h ? q.hAn : this.zaman, s: q?.s || 0 }); }
  /** Ötekilerin iş araçları: inilmiş araç yerinde durur; kapı, tuz diski ve çatal onlarda da oynar */
  _otekiArac(dt) {
    const A = this.oteki.size || this.arVar ? this.o.oda.arabalar : null; if (!A?.duran) return; A.duran.clear(); this.arVar = false; for (const [no, v] of this.oteki) {
      if (v.D) { const [b, x, z, bas] = v.D; A.duran.set(no, { b, x, y: this.o.zemin(x, z), z, bas }); this.arVar = true; } const m = A.olan.get(v.D ? 1000 + no : no)?.m; if (!m?.ek) continue; this.arVar = true; if (m.ad === 'otobus' || m.ad === 'ambulans') { m.hareket('kapi', v.h === 'kapi' ? 1 : 0); if (m.ad === 'ambulans') m.ek.tepe = 1; continue; } m.ek.tepe = 1;
      if (m.ad === 'kar') { v.s += ((v.h === 'serp' ? 1 : 0) - v.s) * min(1, dt * 4); m.hareket('serp', v.s); } else if (m.ad === 'cop') { const q = kaldirma(v.h === 'kaldir' ? min(1, (this.zaman - v.hAn) / ADIM.kaldir.sn) : 0); if (v.h === 'kaldir' || v.s) { m.hareket('catal', q.catal); m.hareket('sikistir', q.sikistir); v.s = v.h === 'kaldir' ? 1 : 0; if (v.s && v.D && q.catal < 0.75) { const [, x, z, b] = v.D; (this.oE ||= new IsEsya(this.o)).elde('kon', { x: x - Math.sin(b) * CATALDA, y: this.o.zemin(x, z) + 1.7 * q.catal, z: z + Math.cos(b) * CATALDA, bas: b, beden: 0, ad: null, faz: 0 }, 'c' + no, q.catal > 0.6 ? 0 : 1); } } }
    }
  }
  /** Öteki oyuncunun duruşu: { ad, bas, faz } ya da null */
  digerPoz(no, y) {
    const v = this.oteki.get(no); if (!v) return null; const d = v.x === undefined ? 0 : hypot(y.x - v.x, y.z - v.z); if (d < 2) v.yol += d; v.x = y.x; v.z = y.z; let ad = null, faz = 0; if (v.p) { ad = v.p; faz = fazi(ad, this.zaman - v.an, v.don); } else if (v.e) [ad, faz] = tasima(HAL[v.e], y.surat || 0, v.yol, this.zaman + no); else return null; v.P = { x: y.x, y: y.y, z: y.z, bas: y.bas, ad, faz, beden: bedenNo(this.k.kartlar.get(no)?.gorunum), kare: this.kare }; return { ad, bas: y.bas, faz };
  }
  /** Kişiler yerleştikten sonra, sahne çizilmeden önce */
  ciz(kam, zaman, dt) {
    const o = this.o, y = o.yaya(); this.kare = (this.kare || 0) + 1; const S = this.acik ? this.S : null, h = S && y && !(this.d === 'yolla') ? this.yer : !this.acik && y && this.bilet?.yer || null; this.T?.adim(dt); if (h || this.isa?.a > 0) { if (!this.isa) { this.isa = new YerIsareti(); o.isle(this.isa.grup); o.sahne.add(this.isa.grup); } this.isa.adim(dt, h?.r ? h : null, { zemin: o.zemin, son: this.suruyor || !!h?.gizli, bak: y?.bas || 0, uzak: h ? hypot(h.x - kam.position.x, h.z - kam.position.z) : 0 }); }
    let ben = null; if (this.bP) { const P = this.bP, r = P.e && S ? S.E.elde(P.e.e, P, 'ben', P.e.v) : null; ben = { P, e: P.e?.e, uc: r?.uc, kap: P.e?.e === 'kap' ? r?.p : null }; } this.bP = null; this._otekiArac(dt || 0);
    for (const [no, v] of this.oteki) if (v.e && v.P && v.P.kare === this.kare - 1) (this.oE ||= new IsEsya(o)).elde(v.e, v.P, no, v.v); this.oE?.bitir(); this._otekiSedye(zaman);
    for (const s of S ? [S, ...this.eski] : this.eski) { s.ciz?.(y, s.E, s === S ? ben : null, zaman, kam, dt); this._kisiler(s, zaman); s.E.bitir(); }
    this._otekiYolcu(kam, zaman); for (const s of this.o.dis?.() || []) this._kisiler(s, zaman); this.K?.bitir(zaman);
  }
  /** Başka oyuncunun otobüsünde şoför ve yolcular */
  _otekiYolcu(kam, zaman) {
    const M = this.o.oda.arabalar?.olan; if (M?.size) for (const [no, { m }] of M) { if (m?.ad !== 'otobus' && (m?.ad !== 'silindir' || no > 999) || !m.grup.visible || hypot(m.grup.position.x - kam.position.x, m.grup.position.z - kam.position.z) > 90) continue; if (!this.oM) { this.oM = {}; Promise.all([import('./is-otobus.js'), import('./is-arac.js')]).then(([q, a]) => { this.oM = { otekiKisiler: q.otekiKisiler, silindirci: a.silindirci }; }).catch(() => {}); } if (!this.oM.otekiKisiler) continue; if (m.ad === 'silindir') { const g = this.k.kartlar.get(no)?.gorunum; if (g) this._kisiler({ g: { no: 'o' + no }, kisiler: [this.oM.silindirci(m, g, zaman)] }, zaman); continue; } m.grup.updateMatrixWorld(true); this._kisiler({ g: { no: 'o' + no }, kisiler: this.oM.otekiKisiler(m, this.oteki.get(no % 1000)?.n, no < 1000 ? this.k.kartlar.get(no)?.gorunum : null, zaman) }, zaman); }
  }
  /** Başka oyuncunun ittiği sedye ve üstündeki hasta */
  _otekiSedye(zaman) {
    const L = this.sedL ||= new Map(), var_ = [...this.oteki].filter(([, v]) => v.e === 'sedye' && v.P && v.P.kare === this.kare - 1); if (var_.length && !this.sM) { this.sM = {}; import('./is-ambulans.js').then(m => { this.sM = m; }).catch(() => { this.sM = null; }); }
    if (this.sM?.Sedye) for (const [no, v] of var_) { const { Sedye, TUTMA, YUKSEK, hastaDur } = this.sM, P = v.P, x = P.x + sin(P.bas) * TUTMA, z = P.z - cos(P.bas) * TUTMA, y = this.o.zemin(x, z); let s = L.get(no); if (!s) { s = new Sedye(this.o.isle); this.o.sahne.add(s.grup); L.set(no, s); } s.yol = v.yol; s.ortu.visible = v.v > 0; s.koy(x, y, z, P.bas, YUKSEK); if (v.v > 0) hastaDur(this._kisi(), 's' + no, x, y, z, P.bas, YUKSEK, zaman); } for (const [no, s] of L) if (!var_.some(q => q[0] === no)) { s.temizle(); L.delete(no); }
  }
  /** Gece iş sürerken sokak lambasının ışığı oyuncuya, görevliye ve elindekine vurur; yoksa koyu yerde kapkara kalırlardı */
  isik(dt) { const h = this.acik || this.o.binek()?.tur === 'otobus' /* hat otobüsünün iç ışığı */ ? evren[3] * GECE_ISI : 0, v = this.isi = (this.isi || 0) + (h - (this.isi || 0)) * min(1, dt * 2); if (v > 0.01) { const e = meydanIsik.value; meydanIsik.value = this.sonIsi = e === this.sonIsi ? v : max(e, v); this.isikli = true; } else if (this.isikli) { this.isikli = false; meydanIsik.value = 0; } }
  _kisi() { const o = this.o; if (!this.K && !o.meydan?.ins) return null; const K = this.K ||= new KariyerKisi({ sahne: o.sahne, meydan: o.meydan, isle: o.isle, zemin: o.zemin, sayi: 16 }); return K.hazir ? K : null; }
  _kisiler(S, zaman) {
    const K = S.kisiler.length ? this._kisi() : null; if (!K) return;
    for (const q of S.kisiler) { K.koy(S.g.no + q.no, q, q.gorunum, q.ad, IS_DURUS[q.ad] ? fazi(q.ad, max(0, q.faz), false) : q.faz || 0); if (q.e) S.E.elde(q.e, { ...q, ad: IS_DURUS[q.ad] ? q.ad : 'isPaketDur', faz: IS_DURUS[q.ad] ? fazi(q.ad, max(0, q.faz), false) : 0, beden: bedenNo(q.gorunum) }, q.no); }
  }
  /** Sokağa konan eşyaların çarpışma kutuları */
  kutu(x, z, l) { let c = l; for (const S of this.S ? [this.S, ...this.eski] : this.eski) for (const k of S.kutular) if (Math.abs(k.x - x) < 9 && Math.abs(k.z - z) < 9) { if (c === l) c = l.slice(); c.push(k); } return c; }
}

