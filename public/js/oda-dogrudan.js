// Oyuncular arası doğrudan yol: WebRTC veri kanalı (UDP gibi; kaybolan paket sıradakini bekletmez). Kurulamazsa ya da koparsa sessizce yeniden dener, oyun o sırada sunucu yolundan sürer. DOM bilmez.
// Teklifi hep bir taraf yapar, öteki yalnız ister; böylece iki teklif çakışmaz. Her kuruluşun kimliği k, içindeki pazarlık turu n'dir (ağ değişince tur artar, ICE yenilenir).
// İşaretler: { k, n, o: teklif } · { k, n, c: cevap } · { k, n, a: [aday] } · { i: yenilenecek kuruluş ya da 0 }
import { durumBoyu } from './oda-paket.js';

const TIK = 250, PING = 500, OLU = 3000, KUR = 6000;            // denetim ve ping aralığı, sessizlik sınırı, kurulma süresi (ms)
const ISTE = 1200, ARALIK = 1500, UZUN = 60000;                 // teklif beklenen süre, iki deneme arası en az, denemeler arası en çok
const DOLU = 16384, SEL = 60, ADAY = 40, ADAY_BEKLE = 30;       // kanalda birikme sınırı, bir denetim arasında kabul edilen paket, tur başına aday, adayların toplandığı süre
const PING_BOY = 9, SOR = 1, YANIT = 2;                         // ping paketi: u8 tür + f64 gönderenin saati; durum 34, 52, 59 ya da 69 bayttır
const bekleme = n => Math.min(UZUN, 1000 * 2 ** Math.min(n, 9)) * (0.85 + Math.random() * 0.3);

/** Oyunu sunan bilgisayardaki STUN sunucusu; `oda` iletisindeki kapı ile */
export const buzListesi = (konak, kapi) => konak && kapi ? [{ urls: `stun:${konak}:${kapi}` }] : [];

export class OdaDogrudan {
  /** isaret: karşı oyuncuya sunucudan iletilecek veri; durumGeldi: kanaldan gelen durum; buz: ICE sunucuları. simdi, zamanla, birak testte sahte saat içindir */
  constructor({ isaret = () => {}, durumGeldi = () => {}, buz = () => [], RTC = globalThis.RTCPeerConnection, simdi = () => performance.now(), zamanla = (f, ms) => setTimeout(f, ms), birak = z => clearTimeout(z) } = {}) {
    Object.assign(this, { isaret, durumGeldi, buz, RTC, simdi, zamanla, birak }); this._es = new Map(); this._dongu = null; this._son = 0; this._basladi = -1e9;
  }

  /** Yeni oyuncu ya da sunucuya yeniden bağlanınca odadaki herkes için; açık kanala dokunmaz */
  oyuncu(no, baslat) {
    if (typeof this.RTC !== 'function') return; const an = this.simdi(); baslat = !!baslat; let e = this._es.get(no);
    if (e && e.baslat !== baslat) { this._kapa(e); e = null; }
    if (e) { if (this.acik(no) || an - e.an < ISTE) return; e.sayac = 0; if (!e.b || an - e.b.tur >= ARALIK) this._dene(e, an); return; }
    e = { no, baslat, an, b: null, sayac: 0, sonra: baslat ? an : an + ISTE, gelen: 0, gelenAn: an }; this._es.set(no, e);
    if (baslat && an - this._basladi > 100) this._dene(e, an);                    // kalabalık odada kuruluşlar denetime dağılır, kare takılmaz
    if (!this._dongu) { this._son = an; this._dongule(); }
  }
  gitti(no) { const e = this._es.get(no); if (!e) return; this._kapa(e); this._es.delete(no); if (!this._es.size) { this.birak(this._dongu); this._dongu = null; } }
  kapat() { for (const no of [...this._es.keys()]) this.gitti(no); }

  /** Durumu açık kanallardan yollar; kaç oyuncuya gittiğini döndürür */
  yolla(tampon) { let n = 0; for (const { b } of this._es.values()) if (b?.acildi && !b.olu && this._ver(b, tampon)) n++; return n; }
  acik(no) { const b = this._es.get(no)?.b; return !!b && b.acildi && !b.olu && b.kanal.readyState === 'open'; }
  /** Doğrudan yolun gidiş dönüş süresi (ms) */
  gecikme(no) { const g = this.acik(no) ? this._es.get(no).b.gecikme : null; return g === null ? null : Math.round(g * 10) / 10; }

  isaretGeldi(kim, veri) {
    const e = this._es.get(kim); if (!e || !veri || typeof veri !== 'object') return; const { k, n, o, c, a, i } = veri; let b = e.b;
    if (i !== undefined) {                                                         // karşı taraf teklif istiyor
      if (b && (this.simdi() - b.tur < ARALIK || !b.acildi && b.cevap)) return;
      if (b?.acildi && b.bizden && b.k === i) this._yenile(e); else this._teklif(e); return;
    }
    if (typeof k !== 'string' || !k || k.length > 16 || !Number.isInteger(n)) return;
    if (typeof o === 'string') {
      if (!b || b.k !== k) { if (b?.bizden && !b.cevap && b.k > k || !this._yerVar(e)) return; b = this._ac(e, k, false); if (!b) return; }   // iki taraf birden teklif ettiyse kimliği büyük olan kalır
      else if (b.bizden || n <= b.n) return;
      this._tur(b, n); this._sirala(e, b, async () => {
        await b.pc.setRemoteDescription({ type: 'offer', sdp: o }); const y = await b.pc.createAnswer(); await b.pc.setLocalDescription(y);
        if (e.b === b && b.n === n) this._bildir(e, b, { k, n, c: y.sdp });
      });
    } else if (b && b.k === k && b.n === n) {
      if (typeof c === 'string') { if (!b.bizden) return; this._sirala(e, b, async () => { if (b.n !== n || b.pc.signalingState !== 'have-local-offer') return; b.cevap = true; await b.pc.setRemoteDescription({ type: 'answer', sdp: c }); }); }
      else if (Array.isArray(a)) for (const x of a) { if (typeof x !== 'string' || x.length > 400 || ++b.alinan > ADAY) return; this._sirala(e, b, () => b.pc.addIceCandidate({ candidate: x, sdpMid: '0', sdpMLineIndex: 0 }).catch(() => {})); }
    }
  }

  // ---- kuruluş ----
  /** Bağlantı kapısını açar; öncekini kapatır */
  _ac(e, k, bizden) {
    this._birak(e); const an = this._basladi = this.simdi(); let pc = null;
    try {
      let l = []; try { l = this.buz() || []; } catch (h) { console.error(h); } try { pc = new this.RTC({ iceServers: l }); } catch { pc = new this.RTC({}); }   // bozuk STUN adresi kuruluşu engellemesin
      const kanal = pc.createDataChannel('durum', { negotiated: true, id: 0, ordered: false, maxRetransmits: 0 }); kanal.binaryType = 'arraybuffer';
      const b = e.b = { pc, kanal, k, n: 0, bizden, an, tur: an, cevap: false, hazir: false, acildi: false, olu: false, oluAn: 0, veriAn: an, pingAn: 0, gecikme: null, sel: 0, alinan: 0, giden: [], z: null, sira: Promise.resolve() };
      kanal.onopen = () => { b.acildi = true; b.veriAn = this.simdi(); this._ping(b, b.veriAn); };
      kanal.onmessage = m => this._geldi(e, b, m.data);
      kanal.onclose = () => { if (e.b === b) this._koptu(e); };
      pc.onconnectionstatechange = () => { if (e.b === b && (pc.connectionState === 'failed' || pc.connectionState === 'closed')) this._koptu(e); };
      pc.onicecandidate = m => { const x = m.candidate?.candidate; if (!x || / tcp /i.test(x)) return; b.giden.push(x); if (b.hazir) this._adaylar(e, b); };   // iki tarayıcı arasında TCP adayı işe yaramaz
      return b;
    } catch { try { pc?.close(); } catch { /* yarım kaldı */ } e.b = null; e.sonra = an + bekleme(e.sayac++); return null; }
  }
  /** Karşı taraf teklif yağdırıp bağlantı açtıramasın: 10 saniyede en çok 8 */
  _yerVar(e) { const an = this.simdi(); if (an - e.gelenAn > 10000) { e.gelenAn = an; e.gelen = 0; } return ++e.gelen <= 8; }
  _tur(b, n) { b.n = n; b.tur = this.simdi(); b.hazir = false; b.alinan = 0; b.giden.length = 0; }
  /** Bir kuruluşun işleri sırayla yapılır: aday, tarif işlenmeden eklenmez. Kapanan bağlantının sözü hiç çözülmeyebilir, bu yüzden sıra kuruluşa özeldir */
  _sirala(e, b, f) { b.sira = b.sira.then(() => e.b === b ? f() : undefined).catch(() => { if (e.b === b) this._koptu(e); }); }
  _teklifYap(e, b, n, ayar) {
    this._tur(b, n); b.cevap = false;
    this._sirala(e, b, async () => { if (b.n !== n) return; const t = await b.pc.createOffer(ayar); if (e.b !== b || b.n !== n) return; await b.pc.setLocalDescription(t); if (e.b === b && b.n === n) this._bildir(e, b, { k: b.k, n, o: t.sdp }); });
  }
  _teklif(e) { const b = this._ac(e, Math.random().toString(36).slice(2, 12) || '0', true); if (b) this._teklifYap(e, b, 1); }
  _yenile(e) { this._teklifYap(e, e.b, e.b.n + 1, { iceRestart: true }); }
  /** Sırası gelen deneme: açılmış kuruluş yenilenir, yoksa baştan kurulur; teklif etmeyen taraf ister */
  _dene(e, an) { const b = e.b; if (b?.acildi && b.bizden) this._yenile(e); else if (e.baslat && !b?.acildi) this._teklif(e); else { e.sonra = an + bekleme(e.sayac++); if (b) b.tur = an; this._yolla(e, { i: b?.acildi ? b.k : 0 }); } }
  _bildir(e, b, veri) { this._yolla(e, veri); b.hazir = true; if (b.giden.length) this._adaylar(e, b); }
  _adaylar(e, b) { if (!b.z) b.z = this.zamanla(() => { b.z = null; if (b.hazir) while (e.b === b && b.giden.length) this._yolla(e, { k: b.k, n: b.n, a: b.giden.splice(0, 12) }); }, ADAY_BEKLE); }
  _yolla(e, veri) { try { this.isaret(e.no, veri); } catch (h) { console.error(h); } }
  _koptu(e) { this._birak(e); e.sonra = this.simdi() + bekleme(e.sayac++) + (e.baslat ? 0 : ISTE); }
  _kapa(e) { this._birak(e); this._es.delete(e.no); }
  _birak(e) {
    const b = e.b; e.b = null; if (!b) return; this.birak(b.z); b.z = null; b.giden.length = 0; const { pc, kanal } = b;
    kanal.onopen = kanal.onmessage = kanal.onclose = pc.onicecandidate = pc.onconnectionstatechange = null; try { kanal.close(); } catch { /* zaten kapalı */ } try { pc.close(); } catch { /* zaten kapalı */ }
  }

  // ---- kanal ----
  /** Birikmiş kanala yazılmaz: eski durum göndermektense atlamak iyidir */
  _ver(b, v) { const k = b.kanal; if (k.readyState !== 'open' || k.bufferedAmount > DOLU) return false; try { k.send(v); return true; } catch { return false; } }
  _ping(b, an) { b.pingAn = an; const g = new DataView(new ArrayBuffer(PING_BOY)); g.setUint8(0, SOR); g.setFloat64(1, an); this._ver(b, g.buffer); }
  _geldi(e, b, v) {
    if (e.b !== b || !(v instanceof ArrayBuffer) || ++b.sel > SEL) return; const an = this.simdi(), g = new DataView(v); b.veriAn = an; b.olu = false; e.sayac = 0;
    if (v.byteLength === PING_BOY) {
      const tur = g.getUint8(0); if (tur === SOR) { g.setUint8(0, YANIT); this._ver(b, v); } else if (tur === YANIT) { const s = an - g.getFloat64(1); if (s >= 0 && s < 10000) b.gecikme = b.gecikme === null ? s : b.gecikme + (s - b.gecikme) * 0.2; } return;
    }
    if (v.byteLength && durumBoyu(g) === v.byteLength) try { this.durumGeldi(e.no, v); } catch (h) { console.error(h); }
  }
  _dongule() { this._dongu = this.zamanla(() => { this._dongu = null; try { this._denetle(this.simdi()); } catch (h) { console.error(h); } if (this._es.size && !this._dongu) this._dongule(); }, TIK); }
  _denetle(an) {
    let uyku = an - this._son - TIK, kuruldu = false; if (uyku < 1000) uyku = 0; this._son = an;                              // sekme uyuduysa geçen süre sessizlik sayılmaz
    for (const e of [...this._es.values()]) {
      const b = e.b; if (!b) { if (an >= e.sonra && !(e.baslat && kuruldu)) { kuruldu ||= e.baslat; this._dene(e, an); } continue; }
      b.sel = 0; if (uyku) { b.an += uyku; b.veriAn += uyku; b.oluAn += uyku; }
      if (!b.acildi) { if (an - b.an > KUR) this._koptu(e); continue; }
      if (an - b.pingAn > PING - 50) this._ping(b, an);
      if (!b.olu) { if (an - b.veriAn > OLU) { b.olu = true; b.oluAn = an; if (an - b.tur >= ARALIK) this._dene(e, an); } } else if (an - b.oluAn > KUR) this._koptu(e);
    }
  }
}
