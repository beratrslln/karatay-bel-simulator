// Hikâye kipi: görevleri (gorev/g1.js…), sahneleri (sahne/*.js), işçiyi, araçları, eşyayı, müziği ve ekrandaki yazıları bir araya getirir.
// Oyun döngüsü yalnız şunları bilir: hazirla(), basla(no) / surdur(), adim(dt, g), kamera(dt, kam), dugme, etkilesim(), hedef, birak(), acik.
//
// Görevlere verilen dünya (d) bu nesnedir:
//   d.oyuncu, d.isci, d.E (sokak eşyaları), d.arac(tur) (hazirla ile yüklenmiş iş aracı), d.engel(kutu listesi)
//   d.telsiz(kim, metin), d.ic(metin)              sıraya girer, okunacak kadar kalır
//   d.yap(liste)                                    yanına gelince çıkan işler: [{ x, z, r, ad, is(), tut?: true }]
//   d.tepki(olay, { acil }), d.duzeldi(olay), d.an(olay)   olaya göre söz: soz/gN.js (tepki.js, tasarim/agiz.md)
//   d.iz(ad), d.supheAc(), d.kararAc(ad, { soru, satir, secenek }) → d.kararBitti   entrika: ipucu yazar, defterde seçtirir (iz.js, tasarim/entrika.md)
//   d.basili                                        iş düğmesi basılı mı (tut: basılı tutulan iş)
//   d.saat(saat, hava), d.trafikAz(oran), d.ses(ad, ayar), d.suren(ad), d.defter.nokta({ x, z, tur })
import * as THREE from 'three'; import { Ilerleme, Gorevler } from './is.js'; import { Oyuncu } from './oyuncu.js'; import { etiket } from './konusan.js'; import { sik } from './yonetmen.js'; import { DefterEkran } from './defter-ekran.js'; import { hareketli } from '../hareket.js'; import { evren } from '../atmosfer.js'; import { Tepki, okuma, kisalt } from './tepki.js'; import ORTAK from './soz/ortak.js'; import { IzEkran, IZ, KISILER, izler } from './iz.js'; import { YerIsareti, yerlestir, vardi } from './yer-isareti.js';

const ORTAK_KISA = kisalt(ORTAK), V = new THREE.Vector3(), kalem = (e, s, ...c) => { const o = document.createElement(e); if (s) o.className = s; o.append(...c); return o; };
/** Hikâye ekranındaki liste. Dosyası olmayan görev henüz oynanmaz */
export const LISTE = [[1, 'İlk sabah', 'Mevlana Caddesi, 05.30', 1], [2, 'Aynı çukur', 'Mahalle yolu, 10.00', 1], [3, 'Çay molası', 'Şantiye, 15.00', 1], [4, 'Mesai sonrası', 'Çarşı, 23.00', 1], [5, 'Kar gecesi', 'Karatay mahalleleri, 02.30', 1], [6, 'Fırtına', 'Tramvay yolu, 18.40', 1], [7, 'Boş pazar', 'Pazar yeri, 20.00', 1], [8, 'En kalabalık gece', 'Mevlana Meydanı', 1], [9, 'Yeni âdet', 'Belediyenin önü ve meydan', 1], [10, 'Canlı Karatay', 'Bütün şehir', 1]].map(([no, ad, yer, hazir]) => ({ no, ad, yer, hazir: !!hazir }));

export class Hikaye {
  /** o: yonetmen'in aldıkları + { yaya, kum, yonet, sahneOyna(ad) → söz, bitti(no), oku, yaz, titret } */
  constructor(o) {
    Object.assign(this, o); this.kayit = new Ilerleme({ oku: o.oku, yaz: o.yaz }); this.araclar = {}; this.isler = []; this.sira = []; this.konusma = null; this.basili = false; this.kutular = []; this.T = new Tepki({ soyle: (kim, metin, o) => this._sirala(kim, metin, o.bekle, o.tur, o.sert), sus: l => this._sus(l), mesgul: () => this.sira.some(s => s.tur === 'soz') ? 'soz' : this.konusma?.tur || this.sira[0]?.tur || null }); this.dugme = ''; this.t = 0; this.surenler = new Map(); this.grup = new THREE.Group(); this.grup.name = 'hikaye-oyun'; o.sahne.add(this.grup);
    const e = this.e = {}; e.kok = kalem('div', 'hEkran', kalem('div', 'hGorev', e.ad = kalem('h2'), e.hedef = kalem('p'), e.say = kalem('div', 'hSay')), e.telsiz = kalem('p', 'hTelsiz'), e.tut = kalem('div', 'hTut')); e.kok.hidden = true; e.tut.hidden = true; e.telsiz.setAttribute('role', 'status'); o.kok.append(e.kok); this.defterE = new DefterEkran({ kok: o.kok, al: o.al, ses: ad => this.ses1(ad) }); this.defterE.cay = () => this.kayit.k.secim.cay;
    addEventListener('keydown', q => { if (this.acik && !this.sayfaAcik && this.oynanir() && !q.repeat && (q.code === 'KeyE' || q.code === 'Enter' || q.code === 'NumpadEnter')) this._bas(true); }); addEventListener('keyup', q => { if (q.code === 'KeyE' || q.code === 'Enter' || q.code === 'NumpadEnter') this._bas(false); }); addEventListener('blur', () => this._bas(false));
  }
  get acik() { return !!this.g?.acik; }
  /** Defter sayfasını açar; kapanınca yazılanlar d.defterBitti'ye düşer */
  defterAc(o) { this.defterBitti = null; this.imlec?.(false); this.defterE.ac(o).then(s => { this.imlec?.(true); this.defterBitti = s; }).catch(h => { console.warn('defter:', h.message); this.defterE.acik = false; this.defterBitti = {}; }); }

  /** Defterin herhangi bir sayfası açık mı: oyuncu durur, imleç serbesttir */
  get sayfaAcik() { return this.defterE.acik || !!this.izE?.acik; }
  get _iz() { return this.izE ||= new IzEkran({ kok: this.defterE.kok, ses: ad => this.ses1(ad) }); }
  /** Entrika ipucu (iz.js, tasarim/entrika.md): bir kez yazılır, köşede görünür */
  iz(ad) { if (!IZ[ad]) throw new Error('iz yok: ' + ad); if (this.kayit.k.secim['iz-' + ad]) return false; this.kayit.sec('iz-' + ad, 1); this.muzik?.vurgu?.('iz'); this._iz.bildir(IZ[ad]); return true; }
  /** Defterde bir karar: secenek [[ad, yazı], …]. Seçilen d.kararBitti'ye düşer ve secim[ad] olarak saklanır */
  kararAc(ad, o) { this.kararBitti = null; this.imlec?.(false); this._iz.ac(o).then(v => { this.imlec?.(true); if (v) this.kayit.sec(ad, v); this.kararBitti = v; }); }
  /** "Kim söyledi?" sayfası: toplanan ipuçları ve üç ad. Sonuç secim.suphe */
  supheAc() { this.muzik?.cal?.('bekleyis', { gecis: 2 }); this.kararAc('suphe', { soru: 'Kim söyledi?', satir: izler(this.kayit.k.secim).map(a => IZ[a]), secenek: KISILER }); }

  // ---- hazırlık ----
  async hazirla(no) {
    this.is ||= Promise.all([import('./isci/isci.js'), import('./arac/isarac.js'), import('./arac/esya.js'), import('./muzik/is-ses.js').catch(() => null), import('./muzik/muzik.js').catch(() => null)]); const [I, A, S, W, Z] = await this.is; this.M = { I, A, S, W, Z }; A.ortamBagla(evren); const g = this.gorevDosya = (await import(`./gorev/g${no}.js`)).default; (this.sozler ||= {})[no] ||= await import(`./soz/g${no}.js`).then(m => m.default, () => ({})); this.soyle?.hazirla('g' + no, 'sahne'); await Promise.all([I.isciHazirla({}), S.esyaHazirla(), ...(g.araclar || []).map(t => A.isAraciHazirla(t))]);
    if (!this.yerI) { this.yerI = new YerIsareti(); this.isle?.(this.yerI.grup); this.grup.add(this.yerI.grup); }
    if (!this.isci) { this.isci = new I.Isci({ ayrinti: 0, yeniAg: q => { this.isle?.(q, true); hareketli(q); } }); this.isle?.(this.isci.grup, true); hareketli(this.isci.grup); this.grup.add(this.isci.grup); this.oyuncu = new Oyuncu({ yaya: this.yaya, isci: this.isci, zemin: this.zemin }); }
    for (const t of g.araclar || []) if (!this.araclar[t]) { this.arac(t).grup.visible = false; await new Promise(r => setTimeout(r, 0)); }   // bölümün araçları baştan kurulur: adımın ortasında kurulunca oyun takılıyordu
    if (W && this.ses.k && !this.ss) { this.ss = new W.IsSes({ k: this.ses.k, cikis: this.ses.ana }); } if (this.ss && g.sesler) this.ss.hazirla?.(g.sesler, { hal: 3 }); if (Z && this.ses.k && !this.muzik) this.muzik = this.ses.muzikAl?.(Z.Muzik) || new Z.Muzik({ k: this.ses.k, cikis: this.ses.muzKz }); this.dosyalar ||= new Map(); this.dosyalar.set(no, g); await g.hazirla?.(this); /* görevin kendi ön hazırlığı: gölgelendiriciler önden derlenir */ return g;
  }
  arac(tur) { let a = this.araclar[tur]; if (!a) { a = this.araclar[tur] = new this.M.A.IsAraci(tur); this.isle?.(a.grup); hareketli(a.grup); this.grup.add(a.grup); } a.grup.visible = true; return a; }
  /** Sokak eşyaları görev başına kurulur: ortası görev yeridir (uzak koordinatta titremesin) */
  esyalar(x, z) { this.E?.grup.removeFromParent(); this.E = new this.M.S.Esyalar({ kok: [x, this.zemin(x, z), z] }); this.isle?.(this.E.grup); this.grup.add(this.E.grup); return this.E; }

  // ---- görev ----
  async basla(no, secenek) { const g = await this.hazirla(no); this._motor(g); if (!this.g.basla(no, secenek)) return false; this._ac(); return true; }
  async surdur() { const a = this.kayit.k.acik; if (!a) return false; const g = await this.hazirla(a.no); this._motor(g); if (!this.g.surdur()) return false; this._ac(); return true; }
  _motor(g) { this.g?.birak(); this.topla(); this.g = new Gorevler({ gorevler: [g], kayit: this.kayit, dunya: this, sahneOyna: async ad => { const s = await this.sahneOyna(ad); if (this.acik) this.isci.grup.visible = true; return s; }, bitince: no => { this._kapat(); this.bitti(no); }, degisti: () => this._yaz() }); this.gorev = g; this.T.yukle(kisalt(this.sozler?.[g.no]), ORTAK_KISA); }
  _ac() { this.e.kok.hidden = false; this.isci.grup.visible = true; }
  _kapat() { this.e.kok.hidden = true; this.topla(); }
  /** Görevin kurduğu her şeyi kaldırır */
  topla() { this.izE?.kapat(); for (const a of Object.values(this.araclar)) { a.grup.visible = false; a.sus = false; } this.trafik.sesli = null; this.trafik.isArac = []; this.E?.grup.removeFromParent(); this.E = null; if (this.isci) { this.isci.grup.visible = false; } this.isler = []; this.sira = []; this.konusma?.ses?.dur(0.2); this.konusma = null; this.kutular = []; this.yaya.ucaklar = []; this.oyuncu?.birak(0); for (const s of this.surenler.values()) s.dur?.(0.2); this.surenler.clear(); if (this.trafikEski !== undefined) { this.trafik.yogun = this.trafikEski; this.trafikEski = undefined; } this.yonet.farBirak(); this.saatBirak(); this.defterE.kapat(); this.temizlik?.(); this.temizlik = null; this.sayac(0); this.e.telsiz.style.opacity = 0; this.dolum(null); this.yerI?.gizle(); this.varan = null; }
  birak() { this.g?.birak(); this._kapat(); }

  // ---- her kare ----
  /** g: { ileri, yan, kos, bakX, bakY } */
  adim(dt, g) {
    if (!this.acik) return; this.t += dt; this.sonDt = dt; this.M.A.ortamGuncelle(dt); this.trafik.isArac = Object.values(this.araclar).filter(a => a.grup.visible); if (this.g.simdi?.sahne) { this.yerI?.gizle(); return; } if (this.sayfaAcik) g = { ileri: 0, yan: 0, kos: false, bakX: 0, bakY: 0 }; this.giris = g; const o = this.oyuncu; this.yaya.ucaklar = this.kutular; const bagli = !!o.mod?.yer; /* basamaktaki, direksiyondaki ve konteyner iten kişi, tuttuğu şey o karede yürüdükten sonra yerine konur: önce konunca bir kare geriden gelir, kare süresi değiştikçe kamyon ileri geri titrerdi */ const surer = this.gorev.sur?.(dt, g, this); if (!bagli) { o.adim(dt, g); this.g.adim(dt); } else { this.g.adim(dt); if (this.acik && !this.g.simdi?.sahne) o.adim(dt, surer ? { ...g, ileri: 0, yan: 0 } : g); } if (!this.acik) return; this._isler(); this._konus(dt); if (!this.sayfaAcik) this._dinle(dt, g); for (const a of Object.values(this.araclar)) if (a.grup.visible) a.adim(dt); this.motorlar(dt); this.E && this.gorev.esya?.(dt, this);
    this.boyaGor(); this._isaret(dt); if (this.gorevHedef !== this.g.hedef) this._yaz();
  }
  /** İş araçlarının motoru şehrin araç sesleriyle birlikte duyulur. Susturmak için arac.sus = true */
  motorlar(dt) { const l = this.trafik.sesli = []; for (const a of Object.values(this.araclar)) { if (!a.grup.visible || a.sus) { a.mot = null; continue; } const p = a.grup.position, m = a.mot ||= { x: p.x, y: p.y, z: p.z, v: 0, b: 4, o: 1 }, v = Math.min(20, Math.hypot(p.x - m.x, p.z - m.z) / Math.max(dt, 1e-3)); m.v += (v - m.v) * Math.min(1, dt * 6); m.x = p.x; m.y = p.y; m.z = p.z; l.push(m); } }
  boyaGor() { const i = this.isci, k = this.kam; i.boyaGore(1.78 / Math.max(0.3, V.set(i.x, i.y + 0.9, i.z).distanceTo(k.position)) / (2 * Math.tan(k.fov * Math.PI / 360)) * this.boy()); }
  kamera(dt, kam) { return this.oyuncu.kamera(dt, kam); }
  /** Haritada ve ekranda gösterilecek yer. Adımın yer'i: [x, z, kaç metreden yakında gizlensin (3,2), yerden yüksekliği (1,4)] */
  get hedefYer() { const y = this.g?.yer; return y && Math.hypot(y[0] - this.oyuncu.x, y[1] - this.oyuncu.z) > (y[2] ?? 3.2) ? (this.hv ||= new THREE.Vector3()).set(y[0], this.zemin(y[0], y[1]) + (y[3] ?? 1.4), y[1]) : null; }

  /** Gidilecek yerin yerdeki yuvarlağı (yer-isareti.js). Bütün bölümler için tek yerden: adımın yer'i neresiyse orada belirir, varınca söner */
  _isaret(dt) {
    const I = this.yerI, o = this.oyuncu, y = this.g?.yer; if (!I) return; if (!y || this.sayfaAcik || !Number.isFinite(y[0] + y[1])) { this.varan = null; I.adim(dt, null); return; }
    const u = Math.hypot(y[0] - o.x, y[1] - o.z), arac = o.mod?.durus === 'otur' && !!o.mod.yer, q = yerlestir(y[0], y[1], this.kutular, arac), is = !!this.yakin && Math.hypot(this.yakin.x - y[0], this.yakin.z - y[1]) < 2.2, v = this.varan, ayni = v && Math.hypot(v[0] - y[0], v[1] - y[1]) < 0.8;
    if (vardi({ u, r: q.r, is, mod: !!o.mod, arac, yakin: y[2] })) this.varan = [y[0], y[1]]; else if (!ayni || u > (arac ? y[2] ?? 3.2 : q.r) + 1.2) this.varan = null; /* sınırda yanıp sönmesin: biraz uzaklaşmadan yeniden belirmez */
    I.adim(dt, q, { zemin: o.zemin, son: !!this.varan, bak: o.ky, uzak: u });
  }

  // ---- yapılacak işler ----
  yap(l) { this.isler = l; }
  _isler() { let en = null, u0 = 1e9; const o = this.oyuncu; for (const i of this.isler) { if (i.kosul && !i.kosul()) continue; const u = Math.hypot(i.x - o.x, i.z - o.z); if (u < (i.r || 1.5) && u < u0) { u0 = u; en = i; } } this.yakin = en; this.dugme = en ? (en.tut ? 'Basılı tut: ' : '') + en.ad : ''; if (this.basili && en?.tut) en.is(this.sonDt || 1 / 60); }
  _bas(v) { if (v && !this.basili && this.yakin && !this.yakin.tut) { const y = this.yakin; this.basili = true; y.is(); return; } this.basili = v; }
  etkilesim(v = true) { this._bas(v); }

  // ---- yazı ----
  _yaz() { const s = this.g?.simdi, h = this.g?.hedef || ''; this.gorevHedef = h; this.e.ad.textContent = this.gorev?.ad || ''; this.e.hedef.textContent = h; this.e.kok.classList.toggle('bos', !h || !!s?.sahne); }
  /** Üstte küçük sayaç: kaç işin kaçı bitti */
  sayac(n, dolu = 0) { this.e.say.replaceChildren(...Array.from({ length: n }, (_, i) => kalem('i', i < dolu ? 'dolu' : ''))); }
  /** Basılı tutulan işin doluluğu 0…1; null gizler */
  dolum(v) { this.e.tut.hidden = v === null; if (v !== null) this.e.tut.style.setProperty('--d', sik(v)); }
  telsiz(kim, metin, bekle = 0) { this._sus(['sohbet']); this._sirala(kim, metin, bekle); }
  ic(metin, bekle = 0) { this.telsiz('', metin, bekle); }
  _sirala(kim, metin, bekle = 0, tur = 'soz', sert = 0) { this.sira.push({ kim, metin, sn: okuma(metin, kim), bekle, tur, sert }); }
  /** O türden sözleri keser: süren söz çabuk söner, sıradakiler düşer */
  _sus(l) { this.sira = this.sira.filter(s => !l.includes(s.tur)); const k = this.konusma; if (k && l.includes(k.tur)) { k.sn = Math.min(k.sn, k.t + 0.25); k.ses?.dur(0.2); } }
  /** Olaya göre söz: soz/gN.js'teki ad. Hata tepki, aynı işi düzeltince duzeldi, iyi ya da ilginç an an */
  tepki(ad, o) { return this.T.tepki(ad, o); }
  duzeldi(ad) { return this.T.duzeldi(ad); }
  an(ad, o) { return this.T.an(ad, o); }
  /** Boş duranı, işten uzaklaşanı duyar; uzun işte sohbeti açar */
  _dinle(dt, g) { const o = this.oyuncu, y = this.g.yer, is = !!o.mod || !!this.gorev.sur; this.T.adim(dt, { oynar: is || !!(g.ileri || g.yan || g.bakX || g.bakY) || this.basili || !this.g.hedef, uzak: y && !is ? Math.hypot(y[0] - o.x, y[1] - o.z) : null, hedef: this.g.hedef || '' }); }
  get konusuyor() { return !!this.konusma || this.sira.length > 0; }
  _konus(dt) {
    let k = this.konusma; if (!k) { const s = this.sira[0]; if (!s) return; s.bekle -= dt; if (s.bekle > 0) return; this.sira.shift(); k = this.konusma = { ...s, t: 0 }; const ses = k.ses = this.soyle?.cal(k.kim, k.metin, { bekle: k.kim ? 0.14 : 0 }); if (ses) k.sn = ses.sure + (k.kim ? 0.5 : 0.35); this.e.telsiz.className = 'hTelsiz' + (k.kim ? '' : ' ic') + (k.sert > 1 ? ' sert' + k.sert : ''); this.e.telsiz.replaceChildren(...(k.kim ? [etiket(kalem, k.kim), k.metin] : [k.metin])); if (k.kim) this.ses1('telsiz-ac'); }
    k.t += dt; this.e.telsiz.style.opacity = sik(Math.min(k.t / 0.15, (k.sn - k.t) / 0.25)); if (k.t >= k.sn) { if (k.kim) this.ses1('telsiz-kapa'); this.konusma = null; this.e.telsiz.style.opacity = 0; }
  }

  // ---- dünya ----
  /** Çevredeki hareketli kutular: kişi, konteyner ve kamera bunlara çarpar */
  engel(l) { this.kutular = l; }
  /** Aracın katı kutuları (yaya.js biçimi) */
  aracKutu(a, cikar = null) { const e = a.grup.matrixWorld.elements, cs = e[0], sn = -e[2], L = Math.hypot(cs, sn) || 1; return a.olcu.kutular.filter((_, i) => i !== cikar).map(([x, y, z, p, q, r]) => ({ x: e[12] + e[0] * x + e[8] * z, z: e[14] + e[2] * x + e[10] * z, cs: cs / L, sn: sn / L, a: p, b: r, h: e[13] + y + q, y0: e[13] + y - q })); }
  dolu(x, z, r) { const Y = this.yaya; if (Y.tabanlar?.it(x, z, r)) return true; const h = this.zemin(x, z); for (const l of [Y.kutular(x, z), this.kutular]) for (const k of l) { if (k.h < h + 0.25 || k.y0 > h + 1.3 || k.kendi) continue; const dx = x - k.x, dz = z - k.z; if (Math.abs(dx * k.cs - dz * k.sn) < k.a + r && Math.abs(dx * k.sn + dz * k.cs) < k.b + r) return true; } return false; }
  trafikAz(v) { this.trafikEski ??= this.trafik.yogun; this.trafik.yogun = this.trafikEski * v; }
  saat(saat, hava = 'acik') { this.kendiSaat = true; this.yonet.saatAk(saat, hava); }
  saatBirak() { if (!this.kendiSaat) return; this.kendiSaat = false; this.yonet.saat = null; this.yonet.saatKur(this.ayar.saat, this.ayar.hava); }
  /** Kenardaki park arabalarını iş yerinden uzaklaştırır */
  parkBosalt(l, r = 6) { const T = this.trafik, eski = []; const bak = () => { for (let i = 0; i < T.parkSay; i++) { const p = T.parkli[i]; if (!T.alinan.has(p.no) && l.some(([x, z]) => Math.hypot(p.x - x, p.z - z) < r)) { T.alinan.add(p.no); eski.push(p.no); T.parkYer[0] = 1e9; } } }; bak(); const o = this.temizlik; this.temizlik = () => { o?.(); for (const n of eski) T.alinan.delete(n); T.parkYer[0] = 1e9; }; return bak; }
  ses1(ad, ayar) { try { this.ss?.cal?.(ad, ayar); } catch { /* ses yok */ } }
  suren(ad, ayar) { if (!this.M?.W || !this.ses.k) return null; let s = this.surenler.get(ad); if (!s) { s = new this.M.W.SurenSes({ k: this.ses.k, cikis: this.ses.ana, ad, ayar }); this.surenler.set(ad, s); } return s; }
}
