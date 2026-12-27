// Vida, parke taşı: gece tamirinin hesabı. DOM ve sahne bilmez; testler doğrudan çağırır.
const sik = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** Bir vida. boy 0…1: tahtaya gömülme; tork 0…1: sıkılık. Baş tahtaya değince tork hızla çıkar: TAM aralığında bırakılan tam oturur, CATLAK'ı geçen latayı çatlatır */
export const TAM = [0.56, 0.88], CATLAK = 1;
export class Vida {
  /** sert: torkun çıkış hızı (kuru, eski delikte hızlı). ters: sökülüyor */
  constructor({ sert = 1, ters = false } = {}) { this.sert = sert; this.ters = ters; this.boy = ters ? 1 : 0; this.tork = ters ? 0.8 : 0; this.devir = 0; this.donus = 0; this.bitti = ''; this.once = false; }
  /** Dönüş: '' | 'dayandi' (baş tahtaya değdi) | 'tam' | 'gevsek' | 'catladi' | 'cikti' */
  adim(dt, basili) {
    if (this.bitti) { this.devir = Math.max(0, this.devir - dt * 6); return ''; }
    const yuk = this.boy >= 1 && !this.ters ? this.tork : 0.12 * this.boy; this.devir += ((basili ? 1 - 0.72 * yuk : 0) - this.devir) * Math.min(1, dt * (basili ? 9 : 14)); this.donus += (this.ters ? -1 : 1) * this.devir * dt * 26; let s = '';
    if (this.ters) { if (basili) { this.tork = Math.max(0, this.tork - dt * 2.4); if (!this.tork) this.boy = Math.max(0, this.boy - dt * this.devir * 0.8); if (this.boy <= 0) { this.bitti = 'cikti'; s = 'cikti'; } } this.once = basili; return s; }
    if (basili) { if (this.boy < 1) { this.boy = Math.min(1, this.boy + dt * this.devir * 0.92); if (this.boy >= 1) s = 'dayandi'; } else { this.tork += dt * (0.36 + 0.8 * this.tork) * this.sert; if (this.tork >= CATLAK) { this.tork = CATLAK; this.bitti = 'catladi'; s = 'catladi'; } } }
    else if (this.once && this.boy >= 1) { if (this.tork >= TAM[0] && this.tork <= TAM[1]) { this.bitti = 'tam'; s = 'tam'; } else if (this.tork > TAM[1]) { this.bitti = 'tam'; this.siki = true; s = 'tam'; } else s = 'gevsek'; }   // aralığı biraz aşan da tutar, ama lata inler
    this.once = basili; return s;
  }
  /** Ekrandaki doluluk: gömülme ile sıkılığın birlikte görünüşü */
  get dolum() { return this.ters ? 1 - this.boy : this.boy < 1 ? this.boy * 0.55 : 0.55 + 0.45 * this.tork; }
}

/** Parke taşı ve yuvası (m). Taş uzunlamasına ya da enlemesine oturur; kum azsa çöker, vurulan köşe iner */
export const TAS = { en: 0.198, boy: 0.098, kal: 0.08 };
export class Tas {
  /** yon: yuvanın yönü (0 ya da 1: çeyrek tur), kum: yatağın kotu (m, 0 tam), egri: [u, v] ilk eğikliği (rad) */
  constructor({ yon = 0, kum = 0, egri = [0.05, -0.03], yuksek = 0.012 } = {}) { this.yuva = yon; this.kum = kum; this.aci = 0; this.hedefAci = 0; this.indi = false; this.kot = 0.16; this.ex = 0; this.ez = 0; this.egri = egri; this.yuksek = yuksek; this.vurus = 0; this.bitti = false; }
  /** Taşı çeyrek tur çevirir */
  cevir(s = 1) { if (!this.indi) this.hedefAci += s; }
  get uyar() { return Math.abs(Math.round(this.hedefAci)) % 2 === this.yuva; }
  get kumTam() { return this.kum > -0.004; }
  /** Yatağa kum eler */
  kumDok(dt) { this.kum = Math.min(0.0015, this.kum + dt * 0.026); return this.kumTam; }
  /** Yerine bırakır. Dönüş: 'oturdu' | 'sigmaz' | 'cokuk' */
  birak() { if (this.indi) return 'oturdu'; if (!this.uyar) return 'sigmaz'; if (!this.kumTam) return 'cokuk'; this.indi = true; [this.ex, this.ez] = this.egri; return 'oturdu'; }
  /** Tokmak: (u, v) −1…1 taşın yüzünde vurulan yer. O köşe iner, karşı köşe biraz kalkar. Dönüş: inen miktar (m) */
  vur(u, v, guc = 1) {
    if (!this.indi || this.bitti) return 0; this.vurus++; u = sik(u, -1, 1); v = sik(v, -1, 1); const once = this.kot, merkez = 1 - 0.5 * Math.max(Math.abs(u), Math.abs(v)); this.hedef = Math.max(0, (this.hedef ?? this.yuksek) - 0.0042 * guc * merkez); this.ez = sik(this.ez - u * 0.026 * guc, -0.09, 0.09); this.ex = sik(this.ex + v * 0.026 * guc, -0.09, 0.09); this.ez *= 0.94; this.ex *= 0.94; return once - this.hedef;
  }
  get duz() { return Math.abs(this.ex) < 0.0135 && Math.abs(this.ez) < 0.0135; }
  adim(dt) { this.aci += (this.hedefAci - this.aci) * Math.min(1, dt * 12); const h = this.indi ? (this.hedef ?? this.yuksek) : 0.16; this.kot += (h - this.kot) * Math.min(1, dt * (this.indi ? 26 : 9)); if (this.indi && this.duz && (this.hedef ?? this.yuksek) <= 0.0022) this.bitti = true; return this.bitti; }
}
