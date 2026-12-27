// Canlı Karatay'ı oyuna bağlayan kol: yol ağı, benzetim, harita ekranı, sokaktaki araçlar, "Harita" düğmesi ve doğan işler. 8. görev ve terfiden sonraki serbest oyun kullanır.
import { YolAgi, Canli, SIRA, IS, saatYaz } from './canli.js'; import { CanliEkran } from './canli-ekran.js'; import { CanliSokak } from './canli-sokak.js'; import { paketAc } from '../paket.js'; import { EKIP, sesRengi } from './ekip.js'; import { olcerler, SAHA, OVA } from './canli-yer.js';
const kalem = (e, s, ...c) => { const o = document.createElement(e); if (s) o.className = s; o.append(...c); return o; };
export class CanliOyun {
  /** o: { arac, kar, yagis, saat, cay: [x, z, r], hava(): yazı, saatYazi(): yazı, olay(o): benzetimin olayı, elle(iş), kayitli: canli.sakla() çıktısı, tani: adını söylemiş ekipler { cop: 1 }, tanis: ilk çağrıda söyledikleri, suskun(): bu işe söz gelmez, rampa: rampadaki ölçerin yazısı, ova: yanan ova mahalleleri { ad: 1 } */
  constructor(d, o) { this.d = d; Object.assign(this, { hava: () => '', saatYazi: null, olay: null, elle: null, hizi: 1, oto: false, tani: {}, tanis: {} }, o); this.hazir = false; this.sicakT = 0; this.bekleyen = []; this.otoT = 0; this.acikti = 0; this.soz = this._kur(); }
  async _kur() {
    const d = this.d; try { const ham = await d.al('yol.bin'); if (this.bitti) return; const Y = ham instanceof ArrayBuffer ? paketAc(ham) : ham; this.ag = new YolAgi(Y); this.canli = this.kayitli ? Canli.yukle(this.ag, this.kayitli) : new Canli(this.ag, { arac: this.arac, kar: this.kar ?? 0.5, yagis: this.yagis ?? 0, saat: this.saat ?? 20 }); this.ekran = await new CanliEkran({ kok: d.kok || document.body, al: d.al, ses: (ad, a) => d.ses1(ad, a) }).hazirla(); if (this.bitti) return; Object.assign(this.ekran, { olcer: olcerler(d.kayit), saha: SAHA, rampa: this.rampa ?? '', ova: this.ovaL = OVA.map(([ad, yon]) => ({ ad, yon, yan: !this.ova || this.ova[ad] ? -99 : null })), ovaT: () => this.t, adlar: this.tani, gonderildi: (i, tur, s) => this._gitti(i, tur, s), yanlis: tur => this._soz('yanlis-' + tur, tur), vazgecildi: tur => this._soz('vazgec', tur), kapaliydi: tur => this._soz('kapali', tur) }); this.sokak = new CanliSokak(d, this.canli); this._dugme(); for (const o of this.bekleyen.splice(0)) this.canli.dogur(o); this.hazir = true; } catch (h) { console.error('Canlı Karatay açılamadı:', h); this.hata = h; }
  }
  /** Ekrandaki küçük düğme: açık iş sayısı; ivedi iş varsa kızarır. Klavyede M */
  _dugme() {
    const b = this.b = kalem('button', 'cDugme'); b.type = 'button'; b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5.5 9 3l6 2.5L21 3v15.5l-6 2.5-6-2.5-6 2.5zM9 3v15.5M15 5.5V21"/></svg><b></b><kbd>M</kbd>'; b.setAttribute('aria-label', 'Haritayı aç'); b.onclick = () => this.ac(); (this.d.kok || document.body).append(b); b.hidden = !this.acilir;
    this.tus = q => { if (q.code === 'KeyM' && !q.repeat && this.acilir && !this.ekran.acik && !this.d.defterE.acik && this.d.oynanir?.() !== false) { q.preventDefault(); q.stopImmediatePropagation(); this.ac(); } }; addEventListener('keydown', this.tus, true); this.harita = document.getElementById('harita'); this.haritaTik = q => { if (this.acilir) { q.stopImmediatePropagation(); this.ac(); } }; this.harita?.addEventListener('click', this.haritaTik, true);
  }
  /** Harita düğmesi görünsün mü */
  izin(v) { this.acilir = v; if (this.b) this.b.hidden = !v; }
  dogur(o) { if (!this.canli) { this.bekleyen.push(o); return null; } return this.canli.dogur(o); }
  /** Ovanın bir mahallesi yanar */
  ovaYak(ad) { const q = this.ovaL?.find(o => o.ad === ad); if (!q || q.yan !== null) return false; q.yan = this.t; q.isim = 1; if (this.ova) this.ova[ad] = 1; return true; }
  /** Haritayı açar: kişi defterine eğilir, kamera sayfaya iner, sayfa ışığa döner. ilk: kâğıttan ışığa geçiş oynar. telefon: Telefon; geçiş onun yüzünden başlar */
  ac(o = {}) {
    const d = this.d, e = this.ekran; if (!this.hazir || e.acik || this.aciliyor) return false; const y = d.oyuncu, bos = !y.mod; this.aciliyor = true; if (bos) { const V = d.kam.position.clone(), kx = y.x, kz = y.z, b = y.don; void V; y.is({ durus: 'defter', gecis: 0.25, yer: () => ({ x: kx, y: d.yaya.zemin(kx, kz), z: kz, bas: b }), kamera: (kam, dt, oy) => { const q = d.isci.kemik('defter'); q.getWorldPosition(oy.p0 ||= kam.position.clone()); const sx = Math.cos(b), sz = Math.sin(b); return { p: (oy.p1 ||= kam.position.clone()).set(oy.p0.x - Math.sin(b) * 0.24 + sx * 0.03, oy.p0.y + 0.34, oy.p0.z + Math.cos(b) * 0.24 + sz * 0.03), h: oy.p0, fov: 44 }; } }); }
    const git = () => { this.aciliyor = false; if (this.bitti || d.defterE.acik) return; this.eskiD = d.defterE; d.defterE = e; d.imlec?.(false); this.acikti++; if (!this.sus) d.duzeldi?.('haritaya-bak'); const T = o.telefon, K = T?.kap?.getBoundingClientRect?.(); if (T) { o = { ...o, telefon: K?.width ? { kutu: [K.left, K.top, K.width, K.height], tuval: T.c, mer: T.mer, ol: T.ol } : null }; this.telGizle = [0.35, T]; } e.ac({ canli: this.canli, ben: () => ({ x: d.oyuncu.x, z: d.oyuncu.z, bas: d.oyuncu.don }), cay: this.cay, ustYazi: () => [this.saatYazi?.() ?? saatYaz(this.canli.saat0 + this.canli.t / 60), this.hava()], elle: this.elle, kapaninca: () => { d.defterE = this.eskiD; d.imlec?.(true); if (bos) d.oyuncu.birak(0.3); this.kapandi?.(); }, ...o }); }; if (o.hemen) git(); else { this.gecikme = { t: bos ? 0.5 : 0.05, git }; } return true;
  }
  get acik() { return !!this.ekran?.acik || !!this.aciliyor; }
  /** Telsizde söyler; harita açıksa aynı söz haritanın üstünde görünür (adim) */
  soyle(kim, metin, bekle = 0) { if (kim) this.d.telsiz(kim, metin, bekle); else if (this.ekran?.acik) this.ekran.haber(metin); else this.d.ic(metin, bekle); }

  // ---- ekiplerin sesi (soz/g8.js, soz/g10.js) ----
  /** Telsizde görünen ad: kendini tanıtana dek aracın adı */
  kimlik(tur) { return this.tani[tur] ? EKIP[tur].ad : EKIP[tur].is; }
  /** Ekip konuşur; ilk sözü adıdır */
  ekipSoyle(tur, metin, bekle = 0) { if (!this.tani[tur] && this.tanis[tur]) { this.soyle(EKIP[tur].is, this.tanis[tur], bekle); this.tani[tur] = 1; return; } this.soyle(this.kimlik(tur), metin, bekle); }
  /** Oyuncunun yaptığına ekip hemen karşılık verir: sıradaki tepkiyi ve sohbeti keser */
  _soz(ad, tur) { if (!this.sus) this.d.tepki?.(ad, { kim: this.kimlik(tur), acil: true }); }
  _gitti(i, tur, s) { this.gonderildi?.(i, tur, s); if (this.sus) return; if (!this.tani[tur] && this.tanis[tur]) { this.ekipSoyle(tur, '', 0.2); return; } if (s === 'sirada') this._soz('mesgul-' + tur, tur); else { this.d.duzeldi?.('yanlis-' + tur); this.d.an?.('yola-' + tur, { kim: this.kimlik(tur) }); } if (!this._sicaklar().length) this.d.duzeldi?.('bekletme'); }
  _sicaklar() { const c = this.canli; return c.is.filter(i => i.durum === 'bekliyor' && !i.el && !i.elde && !c.arac[IS[i.tur].arac].kilit && (i.tasti || c.sicak(i) > 0.55) && !this.suskun?.(i)); }
  /** Bekletme, haritada boş durma, kızaran haritaya bakmama. Harita açıkken oyun sözleri dinlemediği için saat burada yürür */
  _dinle(dt) {
    const d = this.d, e = this.ekran, c = this.canli; if (this.sus || !d.tepki) return; if (e.acik) d.T?.adim(dt, { oynar: true, hedef: d.T.hedef }); const s = this.oto ? [] : this._sicaklar(); if (!s.length) { this.sicakT = 0; return; } this.sicakT += dt; const enSicak = Math.max(...s.map(i => c.sicak(i)));
    if (e.acik) { if (e.kilit) return; if (e.t - e.elT > 7) d.tepki('haritada-bos'); this.bakildi = 1; } else if (this.sicakT > 7 && this.acilir) { if (this.bakT > 0) { this.bakT -= dt; return; } this.bakT = 5; if (enSicak > 0.72) d.tepki('bekletme'); else d.tepki('haritaya-bak'); }
  }
  /** Bekleyen işleri kendiliğinden uygun araca verir (saha ekipleri haritayı kendileri kullanıyor) */
  _oto(dt) { this.otoT -= dt; if (this.otoT > 0) return; this.otoT = this.otoAra ?? 2.4; const i = this.canli.acik.filter(q => q.durum === 'bekliyor' && !q.el && !q.elde).sort((a, b) => this.canli.sicak(b) - this.canli.sicak(a))[0]; if (i) this.canli.yolla(IS[i.tur].arac, i.no); }
  adim(dt) {
    if (this.gecikme && (this.gecikme.t -= dt) <= 0) { const g = this.gecikme.git; this.gecikme = null; g(); } if (this.telGizle && (this.telGizle[0] -= dt) <= 0) { this.telGizle[1].gor(false); this.telGizle = null; } if (!this.hazir) return; this.t = (this.t || 0) + dt; const c = this.canli; if (!this.dur) c.adim(dt * this.hizi); if (this.oto) this._oto(dt); for (const o of c.olaylar()) this.olay?.(o); this.sokak.adim(dt); this._dinle(dt); const k = this.d.konusma || null; if (k !== this.konus) { this.konus = k; const b = k?.kim && sesRengi(k.kim) ? this.d.e?.telsiz?.firstChild : null; if (b?.style) b.style.color = sesRengi(k.kim); } if (this.ekran.acik) { this.ekran.konusan = k; this.ekran.ciz(dt); } if (this.b && this.acilir) { let n = 0, a = 0; for (const i of c.is) if (i.durum === 'bekliyor') { n++; if (i.tasti || c.sicak(i) > 0.72) a = 1; } const y = n + '|' + a; if (y !== this.bSon) { this.bSon = y; this.b.lastElementChild.previousElementSibling.textContent = n || ''; this.b.classList.toggle('ivedi', !!a); } this.b.classList.toggle('ortulu', this.d.defterE.acik); }
  }
  sakla() { return this.canli ? this.canli.sakla() : this.kayitli || null; }
  birak() { this.bitti = true; this.b?.remove(); if (this.tus) removeEventListener('keydown', this.tus, true); this.harita?.removeEventListener('click', this.haritaTik, true); if (this.ekran?.acik) { this.ekran.kapaninca = null; this.ekran.kapat(); if (this.eskiD) this.d.defterE = this.eskiD; this.d.imlec?.(true); } this.sokak?.gizle(); void SIRA; }
}
