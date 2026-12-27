// Hurda işlerinin hesabı: kanırtma (paslı tırnak), oturtma (parçayı yuvasına çevirme) ve ölçerin bip aralığı. DOM ve sahne bilmez; testler doğrudan çağırır.
const sik = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), don = a => Math.atan2(Math.sin(a), Math.cos(a));

/** Paslı bir parça: çevresinde tırnaklar vardır. Tornavidanın ucu tırnağın üstüne getirilir (çevir), basılıp kanırtılır: gerilim aralıktayken pas çözülür, aralığı aşarsa parça kırılır.
 *  Bırakınca gerilim düşer; bas–bırak ile aralıkta tutulur. */
export class Kanirt {
  /** tirnak: açılar (rad); aralik: [alt, üst] 0…1; sert: gerilimin çıkış hızı; pas: çözülmesi için gereken süre (sn); saglam: kırılmaz, yalnız kayar */
  constructor({ tirnak = [0.6, 3.6], aralik = [0.45, 0.78], sert = 1, pas = 1.1, aci = 0, tut = 0.24, saglam = false } = {}) { Object.assign(this, { tirnak: [...tirnak], aralik, sert, pas, aci, tut, saglam }); this.no = 0; this.ger = 0; this.is = 0; this.bitti = ''; this.kac = 0; this.basti = false; }
  /** Ucun altındaki tırnak: −1 yok */
  get uc() { let k = -1, u = this.tut; for (let i = 0; i < this.tirnak.length; i++) { if (this.tirnak[i] === null) continue; const f = Math.abs(don(this.aci - this.tirnak[i])); if (f < u) { u = f; k = i; } } return k; }
  get kalan() { return this.tirnak.filter(t => t !== null).length; }
  /** cevir: −1…1. Dönüş: '' | 'oturdu' (uç tırnağa girdi) | 'kaydi' (boşa basıldı) | 'gicir' (pas çözülüyor) | 'catirdi' (sınırda) | 'atti' (tırnak attı) | 'cikti' | 'kirildi' */
  adim(dt, { cevir = 0, basili = false } = {}) {
    if (this.bitti) { this.ger = Math.max(0, this.ger - dt * 5); return ''; } const u0 = this.uc; let s = '';
    if (!basili) { this.ger = Math.max(0, this.ger - dt * 1.9); if (this.ger < 0.08) { this.aci = don(this.aci + cevir * dt * 1.9); const u = this.uc; if (u >= 0 && !cevir) this.aci += don(this.tirnak[u] - this.aci) * Math.min(1, dt * 8); if (u >= 0 && u !== u0) s = 'oturdu'; } this.basti = false; return s; }
    const u = u0; if (u < 0) { if (!this.basti) { this.basti = true; this.kac++; return 'kaydi'; } return ''; } this.basti = true;
    this.ger = Math.min(1, this.ger + dt * (0.34 + 0.52 * this.ger) * this.sert); const [a, b] = this.aralik;
    if (this.ger >= 1) { if (this.saglam) { this.ger = 0.25; this.basti = false; return 'kaydi'; } this.bitti = 'kirildi'; return 'kirildi'; }
    if (this.ger >= a) { const e = this.is; this.is += dt / this.pas * (this.ger <= b ? 1 : 1.25); if (this.is >= 1) { this.tirnak[u] = null; this.is = 0; this.ger *= 0.25; this.basti = false; if (!this.kalan) { this.bitti = 'cikti'; return 'cikti'; } return 'atti'; } if (this.ger > b) return 'catirdi'; if (Math.floor(e * 5) !== Math.floor(this.is * 5)) return 'gicir'; }
    return '';
  }
}

/** Parçayı yuvasına oturtma: çevrilir, hizaya gelince bastırılır */
export class Oturt {
  constructor({ aci = 1.4, tut = 0.17, hiz = 1.7, tekrar = Math.PI * 2 } = {}) { Object.assign(this, { aci, tut, hiz, tekrar }); this.in = 0; this.bitti = false; this.once = false; }
  /** Hizadan sapma (rad) */
  get sapma() { const t = this.tekrar, a = ((this.aci % t) + t) % t; return a > t / 2 ? a - t : a; }
  get hizada() { return Math.abs(this.sapma) < this.tut; }
  /** Dönüş: '' | 'hizada' (hizaya girdi) | 'ters' (hizasız bastırıldı) | 'oturdu' */
  adim(dt, { cevir = 0, basili = false } = {}) { if (this.bitti) return ''; const h0 = this.hizada; let s = ''; if (!basili) { this.in = Math.max(0, this.in - dt * 4); this.aci += cevir * dt * this.hiz; if (this.hizada && !cevir) this.aci -= this.sapma * Math.min(1, dt * 9); if (this.hizada && !h0) s = 'hizada'; } else if (this.hizada) { this.in = Math.min(1, this.in + dt * 2.2); if (this.in >= 1) { this.bitti = true; s = 'oturdu'; } } else if (!this.once) s = 'ters'; this.once = basili; return s; }
}

/** Ölçerin iki bipi arasındaki süre (sn). u: önündeki şeye uzaklık (m). Kamyonun geri sensörüyle aynı huy: yaklaştıkça sık */
export const bipAra = u => u > 1.2 ? 2.2 : sik(0.10 + 1.15 * u ** 1.25, 0.10, 1.6);
/** Konteynerin boşluğu: kapaktaki ölçerin gördüğü uzaklık (m). doluluk 0…1 */
export const bosluk = d => sik(1.12 - 1.02 * d, 0.08, 1.12);
/** Saat başı yoklama: tek, kısa, alçak bip. Oyunda sıkıştırılmış saat (sn) */
export const YOKLAMA = 9;

/** Paslanmış, sıkışmış parça: sağa sola oynatıldıkça açılır (kilitteki anahtar, borudaki tapa). Yön her değiştiğinde pay büyür; aynı yana dayanmak işe yaramaz */
export class Oynat {
  /** hedef: sonunda döneceği açı (rad, işaretli); ilk: baştaki pay, pay: her dönüşte açılan pay; hiz: rad/sn */
  constructor({ hedef = -1.5, ilk = 0.22, pay = 0.2, kez = 4, hiz = 2.2 } = {}) { Object.assign(this, { hedef, ilk, pay, kez, hiz }); this.aci = 0; this.n = 0; this.son = 0; this.bitti = false; this.day = 0; }
  get sinir() { return this.ilk + this.pay * this.n; }
  get dolum() { return this.bitti ? 1 : Math.min(1, this.n / this.kez); }
  /** cevir −1…1. Dönüş: '' | 'dayandi' (sınıra geldi) | 'gicir' (yön değişti, pay açıldı) | 'acildi' */
  adim(dt, cevir = 0) {
    if (this.bitti) { this.aci += (this.hedef - this.aci) * Math.min(1, dt * 7); return ''; } const y = Math.sign(cevir), a0 = this.aci; let s = ''; if (!y) { this.aci -= this.aci * Math.min(1, dt * 1.5); this.day = 0; return ''; }
    this.aci = sik(this.aci + cevir * dt * this.hiz, -this.sinir, this.sinir); if (Math.abs(this.aci) >= this.sinir - 1e-6) { if (this.son !== y) { this.son = y; this.n++; s = this.n >= this.kez ? 'acildi' : 'gicir'; if (s === 'acildi') this.bitti = true; } else if (!this.day && Math.abs(a0) >= this.sinir - 1e-6) { this.day = 1; s = 'dayandi'; } } return s;
  }
}
