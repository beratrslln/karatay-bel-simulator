// Motorlu testere: devir, bastırma, sıkışma. DOM ve sahne bilmez; testler doğrudan çağırır.
// Bastırınca zincir dalı yer, yük devri düşürür. Dalın ortası en geniş yerdir: orada durmadan bastıran boğulur, kısa bırakıp devri toplayan hızlı keser.
// Dal kendi ağırlığıyla eğildikçe kesik kapanır: levha kesiğin yönünde tutulmazsa sıkışır.
const sik = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const BOGUL = 0.2, TOPLA = 0.55, ACI_EN = 0.6;
export class Kesim {
  /** kalin: dalın çapı (m), agir: dalın kesiği kapatma eğilimi 0…1, tohum: kesik yönünün gidişi */
  constructor({ kalin = 0.1, agir = 0.3, tohum = 1 } = {}) { this.kalin = kalin; this.agir = agir; this.s = tohum * 2.1; this.d = 0; this.devir = 0.3; this.bas = 0; this.aci = 0; this.takili = false; this.bitti = false; this.t = 0; this.takilma = 0; }
  /** Kesiğin o andaki yönü: dal eğildikçe yavaşça döner, hamlede oynar */
  get yon() { return ACI_EN * this.agir * (Math.sin(this.d * 4.2 + this.s) * 0.75 + this.ruz * 0.25); }
  get sapma() { return this.aci - this.yon; }
  ruz = 0;
  /** basili: bastırıyor mu, yan: −1…1 levhayı yatırma, ruzgar 0…1. Dönüş: '' | 'takildi' | 'kurtuldu' | 'koptu' */
  adim(dt, basili, yan = 0, ruzgar = 0) {
    if (this.bitti) return ''; this.t += dt; this.ruz += (ruzgar * Math.sin(this.t * 1.9 + this.s) - this.ruz) * Math.min(1, dt * 3); this.aci = sik(this.aci + yan * dt * 0.95, -ACI_EN, ACI_EN); let s = '';
    if (this.takili) { this.bas = Math.max(0, this.bas - dt * 5); this.devir += ((basili ? 0.06 : 0.75) - this.devir) * Math.min(1, dt * (basili ? 6 : 2.6)); if (!basili && this.devir > TOPLA) { this.takili = false; s = 'kurtuldu'; } return s; }
    this.bas += ((basili ? 1 : 0) - this.bas) * Math.min(1, dt * 4.5); const en = 0.45 + 0.75 * Math.sin(Math.PI * sik(0.12 + this.d * 0.8)), k = sik(Math.abs(this.sapma) / 0.34), yuk = this.bas * (0.36 + 2.6 * this.kalin * en + 0.62 * k * k * (0.3 + 0.7 * sik(this.d * 3))), hedef = basili || this.bas > 0.1 ? 1.06 - yuk : 0.55;
    this.devir += (sik(hedef, 0.04, 1) - this.devir) * Math.min(1, dt * (hedef > this.devir ? 2.6 : 1.55)); this.d += dt * this.bas * this.devir * this.devir * (0.09 / Math.max(0.05, this.kalin)) * (1 - 0.7 * k) / (0.6 + 0.5 * en);
    if (this.d >= 1) { this.d = 1; this.bitti = true; return 'koptu'; } if (this.devir < BOGUL) { this.takili = true; this.takilma++; return 'takildi'; } return s;
  }
  /** Testere sesine giden güç: 0 rölanti, 1 tam gaz */
  get gaz() { return this.takili ? 0.02 : sik(0.12 + this.bas * 0.35 + this.devir * 0.55); }
}
