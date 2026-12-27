// Filmin kâğıdı: defter sayfası ekranı kaplar, kurşun kalem bir nokta koyar, çizgiler noktadan şehre yayılır, kâğıt kararır ve altından gerçek Konya çıkar.
// Sayfa şehirle aynı izdüşümdedir: kamera f piksellik odakla H metre yukarıdan bakarken 1 metre f/H piksel tutar; geçişte sayfa bu orana oturur.
import { DefterVeri, DefterSayfa, KAGIT, KURSUN } from '../defter.js';
const sik = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), yum = (a, b, v) => { const t = sik((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const tuval = (w, h) => { const t = document.createElement('canvas'); t.width = w; t.height = h; return t; };

export class FilmKagit {
  /** kok: .sKagit; x, z: sayfanın ortasındaki yer; olcek: piksel / metre */
  constructor(veri, kok, { x, z, w = 2240, h = 968, olcek = 1.5 }) {
    this.w = w; this.h = h; const s = this.s = new DefterSayfa(veri, w, h, { x, z, olcek, tohum: 5 }); this.nokta = s.noktaKoy({ x, z, tur: 'dolu', v: 0, isik: 0, boy: 0.9 }); this.isik = tuval(w, h); this.kalem = tuval(w, h); this.u = -1; this.isikVar = false;
    this.kok = kok; this.kap = document.createElement('div'); this.kap.className = 'sSayfa'; this.yakin = this._yakinCiz(); this.kap.append(s.t, this.yakin, this.isik, this.kalem); this.isik.className = 'isik'; this._kalemCiz(); kok.replaceChildren(this.kap); s.ilerlet(0); s.birlestir();
  }
  /** Kamera kâğıda değecek kadar yakınken gösterilen yüzey: lif, kabartma, keskin kareler. Sayfanın ortadaki dörtte biri, dört kat ayrıntıyla */
  _yakinCiz() {
    const { w, h } = this, B = 3, t = tuval(w, h), g = t.getContext('2d'), r = i => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); }, k = this.s.kare * B; this.yakinB = B; g.fillStyle = KAGIT; g.fillRect(0, 0, w, h);
    const N = 512, p = tuval(N, N), q = p.getContext('2d'), d = q.createImageData(N, N), H = new Float32Array(N * N), n = (x, y, s, o) => { const m = N / s, X = x / s, Y = y / s, i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j, e = (a, b) => r(((a % m + m) % m) * 57 + ((b % m + m) % m) * 3571 + o * 917); return (e(i, j) * (1 - u) + e(i + 1, j) * u) * (1 - v) + (e(i, j + 1) * (1 - u) + e(i + 1, j + 1) * u) * v; };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) H[y * N + x] = n(x, y, 2, 1) * 0.42 + n(x, y, 4, 2) * 0.36 + n(x, y, 16, 3) * 0.3; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const e = (H[y * N + x] - H[((y + 1) % N) * N + (x + 1) % N]) * 150, i = (y * N + x) * 4, z = e > 0; d.data[i] = z ? 255 : 74; d.data[i + 1] = z ? 252 : 62; d.data[i + 2] = z ? 240 : 40; d.data[i + 3] = Math.min(46, Math.abs(e) * (z ? 0.8 : 0.62)); } q.putImageData(d, 0, 0); g.fillStyle = g.createPattern(p, 'repeat'); g.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) { const x = r(i) * w, y = r(i + 500) * h, a = r(i + 900) * 6.28, l = 7 + r(i + 1300) * 26; g.strokeStyle = r(i + 40) < 0.5 ? 'rgba(120,98,64,.17)' : 'rgba(255,253,244,.30)'; g.lineWidth = 0.6 + r(i + 77) * 0.8; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + (r(i + 3) - 0.5) * 9, y + Math.sin(a) * l * 0.5 + (r(i + 8) - 0.5) * 9, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    g.strokeStyle = 'rgba(88,122,160,.42)'; g.lineWidth = 2.6; g.beginPath(); const X0 = w / 2 + ((w / 2) % this.s.kare - w / 2) * B, Y0 = h / 2 + ((h / 2) % this.s.kare - h / 2) * B; for (let x = X0; x < w; x += k) if (x > 0) { g.moveTo(x, 0); g.lineTo(x, h); } for (let y = Y0; y < h; y += k) if (y > 0) { g.moveTo(0, y); g.lineTo(w, y); } g.stroke();
    const kv = g.createLinearGradient(w / 2 - w * 0.048, 0, w / 2 + w * 0.048, 0); kv.addColorStop(0, 'rgba(70,58,40,0)'); kv.addColorStop(0.48, 'rgba(70,58,40,.15)'); kv.addColorStop(0.53, 'rgba(255,252,240,.34)'); kv.addColorStop(1, 'rgba(255,252,240,0)'); g.fillStyle = kv; g.fillRect(w / 2 - w * 0.048, 0, w * 0.096, h); const is = g.createLinearGradient(0, 0, w, h); is.addColorStop(0, 'rgba(255,244,214,.26)'); is.addColorStop(0.5, 'rgba(255,244,214,0)'); is.addColorStop(1, 'rgba(48,38,24,.30)'); g.fillStyle = is; g.fillRect(0, 0, w, h);
    t.style.transform = `scale(${1 / B})`; this.yakinU = -1; return t;
  }
  /** Yakın yüzeydeki kurşun nokta: v kadar basılmış, kâğıdın dokusuna takılan sarmal çizgi */
  _yakinNokta(v) {
    if (v === this.yakinU) return; const g = this.yakin.getContext('2d'), B = this.yakinB, R = this.w / 96 * 0.9 * B, x = this.w / 2, y = this.h / 2; if (v <= 0) return; const a0 = Math.max(0, this.yakinU) * 46, a1 = v * 46; this.yakinU = v; g.lineCap = 'round'; for (let i = a0; i < a1; i += 0.12) { const a = i * 0.62, q = 0.12 + i / 46 * 0.62, r = n => { const s = Math.sin(n * 91.7 + 1.3) * 9973.1; return s - Math.floor(s); }; for (let j = 0; j < 9; j++) { const e = (r(i * 7 + j) - 0.5) * R * 0.34, f = (r(i * 13 + j * 3) - 0.5) * R * 0.34; g.fillStyle = `rgba(38,39,44,${0.16 + r(i * 3 + j) * 0.34})`; g.beginPath(); g.ellipse(x + Math.cos(a) * q * R + e, y + Math.sin(a) * q * R + f, 1.2 + r(j + i) * 3.4, 0.9 + r(j * 5 + i) * 1.6, a + 1.57, 0, 7); g.fill(); } }
  }
  static async hazirla(al, kok, o) { return new FilmKagit(await DefterVeri.oku(al), kok, o); }
  /** Kalem: altıgen gövde, açılmış tahta, kurşun uç. Ucu (0, 0), gövdesi sağ aşağı uzanır; bir kez çizilir */
  _kalemCiz() {
    const t = this.kalemR = tuval(900, 560), g = t.getContext('2d'); g.translate(26, 22); g.rotate(0.56); const R = 38, uc = 26, ac = 128;
    const golge = g.createLinearGradient(0, 0, 0, 90); void golge; const yuz = [['#7a1f16', -R, -R * 0.38], ['#b23324', -R * 0.38, R * 0.36], ['#8d271b', R * 0.36, R]];
    for (const [c, a, b] of yuz) { const l = g.createLinearGradient(0, a, 0, b); l.addColorStop(0, c); l.addColorStop(0.5, c === '#b23324' ? '#c9503c' : c); l.addColorStop(1, c); g.fillStyle = l; g.fillRect(ac, a, 900, b - a + 0.7); }
    g.fillStyle = 'rgba(255,236,214,.30)'; g.fillRect(ac + 8, -R * 0.2, 860, 4.5); g.fillStyle = 'rgba(20,6,4,.35)'; g.fillRect(ac, R * 0.72, 900, R * 0.3);
    const tahta = g.createLinearGradient(0, -R, 0, R); tahta.addColorStop(0, '#a87a4a'); tahta.addColorStop(0.42, '#e2bd8c'); tahta.addColorStop(1, '#8f6236'); g.fillStyle = tahta; g.beginPath(); g.moveTo(uc, -uc / ac * R); g.lineTo(ac, -R); for (let i = 0; i < 3; i++) { const a = -R + i * R * 2 / 3, b = a + R * 2 / 3; g.quadraticCurveTo(ac + 17, (a + b) / 2, ac, b); } g.lineTo(uc, uc / ac * R); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(96,60,28,.28)'; g.lineWidth = 1; for (let i = -5; i < 6; i++) { g.beginPath(); g.moveTo(uc + 6, i * 1.3); g.lineTo(ac - 4, i * 6.4); g.stroke(); }
    const k = g.createLinearGradient(0, -8, 0, 8); k.addColorStop(0, '#3c3d42'); k.addColorStop(0.4, '#77787e'); k.addColorStop(1, '#1d1e21'); g.fillStyle = k; g.beginPath(); g.moveTo(0, 0); g.lineTo(uc + 3, -uc / ac * R - 1); g.quadraticCurveTo(uc + 9, 0, uc + 3, uc / ac * R + 1); g.closePath(); g.fill();
  }
  /** t: çekimin başından saniye (0…16), pxm: şehirde 1 metrenin ekrandaki pikseli */
  kare(t, pxm) {
    const s = this.s, bas = yum(0.55, 1.75, t), cizim = Math.pow(sik((t - 1.9) / 6.6), 1.55), gece = yum(8.3, 11.4, t), sil = yum(10.4, 13.2, t); if (t > 14.6) { this.kap.hidden = true; return; } this.kap.hidden = false;
    if (bas !== this.nokta.v || cizim !== this.u) { this.nokta.v = bas; this.u = cizim; if (t < 9.2) { s.ilerlet(cizim); s.birlestir(); } }
    // yakından başlar: noktanın çevresi ekranı doldurur, sonra sayfa geri çekilip şehrin ölçüsüne oturur
    const hedef = pxm / s.olcek, k = hedef * (1 + 2.6 * (1 - yum(1.6, 8.4, t)) ** 1.6); this.kap.style.transform = `translate(-50%, -50%) scale(${k.toFixed(4)}) rotate(${((1 - yum(1.5, 8, t)) * -3.2).toFixed(3)}deg)`; this._yakinNokta(bas); const yk = 1 - yum(1.7, 2.7, t); this.yakin.style.opacity = yk; this.yakin.hidden = yk <= 0; s.t.style.opacity = 1 - sil; s.t.style.filter = gece > 0 ? `brightness(${(1 - gece * 0.97).toFixed(3)})` : '';
    if (t > 7.9 && !this.isikVar) { this.isikVar = true; const g = this.isik.getContext('2d'); this.nokta.isik = 1; s.isik(g, { yol: 0.95, nokta: 0, renk: '#ffbf73' }); } this.isik.style.opacity = this.isikVar ? gece * (1 - yum(11.6, 14.4, t)) : 0;
    this._kalem(t);
  }
  _kalem(t) {
    const g = this.kalem.getContext('2d'); if (t > 2.9) { if (this.kalemVar) { this.kalemVar = false; g.clearRect(0, 0, this.w, this.h); } return; } this.kalemVar = true; g.clearRect(0, 0, this.w, this.h); const in_ = yum(0, 0.55, t), cik = yum(1.8, 2.75, t), v = this.nokta.v, a = v * 46 * 0.62, r = this.w / 96 * 0.9 * (0.12 + v * 0.62), kalk = (1 - in_) + cik * 1.25, x = this.w / 2 + Math.cos(a) * r * (v < 1 ? 1 : 0.4) + kalk * 210, y = this.h / 2 + Math.sin(a) * r * (v < 1 ? 1 : 0.4) + kalk * 96, boy = 0.62;
    g.save(); g.globalAlpha = 0.30 / (1 + kalk * 1.4); g.filter = `blur(${(3 + kalk * 16).toFixed(1)}px) brightness(0)`; g.drawImage(this.kalemR, x - 16 + kalk * 34, y - 12 + 15 + kalk * 46, 900 * boy, 560 * boy); g.restore(); g.save(); g.shadowColor = 'transparent'; g.drawImage(this.kalemR, x - 26 * boy, y - 22 * boy, 900 * boy, 560 * boy); g.restore();
  }
  boz() { this.s.boz(); this.isik.width = this.yakin.width = this.kalem.width = this.kalemR.width = 0; this.kap.remove(); }
}
void KURSUN;
