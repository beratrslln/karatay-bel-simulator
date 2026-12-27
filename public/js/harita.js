// Ayrı harita ekranı: koyu, nötr zeminde (uydu görüntüsü yalnız sezilir) yollar, binalar, cadde adları, simge yapılar ve uçağın yeri. Kuzey yukarıdadır.
import { paketAc } from './paket.js'; import { eskenar, AILE, CINI, TAS, TABELA, IZ, KOYU, jetYol, jetBasi, odaRengi } from './ekran.js';
const sin = (v, a, b) => Math.min(b, Math.max(a, v)), KENAR = 'rgba(14,16,18,.9)', HUCRE = 1000;
// sınıf: 0 ana yol, 1 cadde, 2 ara cadde, 3 sokak, 4 servis yolu. [en az px, renk, hangi yakınlıktan sonra (px/m)]
const YOLS = [[2.8, '#d8d6cf', 0], [2, '#a6a8a8', 0], [1.4, '#7b7f82', 0.075], [1.1, '#5d6165', 0.2], [0.8, '#4a4e52', 0.55]];
// yol.bin sınıfı → harita sınıfı (yaya, bisiklet ve şantiye yolları çizilmez)
const SINIF = [0, 0, 1, 2, 3, 4, 1, 3, -1, -1, -1];
const ADO = [0.035, 0.085, 0.24, 0.62], ADB = [14, 13.5, 13, 12.5];

export class HaritaEkrani {
  /** kok: #haritaArayuz; al: veri okuyucu; resim ve sinir: şehir görüntüsü; yapilar: simge yapı listesi; otobus: otobüs hatları (otobus.js) ya da null */
  constructor(kok, { al, resim, sinir, pistler, yapilar, otobus = null }) {
    Object.assign(this, { kok, al, resim, sinir, pistler, yapilar, otobus }); this.hat = null; this.otoKutu = []; this.t = kok.querySelector('canvas'); this.g = this.t.getContext('2d'); this.x = 0; this.z = 0; this.o = 0.1; this.secili = null; this.kirli = true; this.kutular = []; this.nokta = null; this.sec = () => {}; this.dog = () => {}; this.oyuncular = null; this.oyuncuSec = null; this._son = []; this._olaylar();
  }
  /** Yol, bina ve ad verisi ilk açılışta okunur */
  async _oku() {
    if (this.soz) return this.soz; return this.soz = (async () => {
      const [y, r, a] = await Promise.all([this.al('yol.bin'), this.al('ray.bin'), this.al('adlar.json', 'json')]); this.yollar = this._cizgi(paketAc(y), s => SINIF[s] ?? -1); this.raylar = this._cizgi(paketAc(r), s => s === 1 ? 1 : 0); this.adlar = a; this.kirli = true;
      const b = paketAc(await this.al('bina.bin')); await new Promise(c => setTimeout(c, 30)); this.binalar = this._bina(b); this.kirli = true;
    })().catch(h => { console.warn('harita verisi:', h.message); this.soz = null; });
  }
  _hucre(m, x, z) { const k = Math.floor(x / HUCRE) * 1000 + Math.floor(z / HUCRE); let c = m.get(k); if (!c) m.set(k, c = { yol: [], x0: 1e9, z0: 1e9, x1: -1e9, z1: -1e9 }); return c; }
  _sar(c, x, z) { if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x; if (z < c.z0) c.z0 = z; if (z > c.z1) c.z1 = z; }
  _cizgi(P, sinif) { const m = new Map(); for (let i = 0; i < P.sinif.length; i++) { let x = P.ilk[i * 2], z = P.ilk[i * 2 + 1], c = null, p = null; const s = sinif(P.sinif[i]); if (s < 0) continue; for (let k = P.bas[i]; k < P.bas[i + 1]; k++) { x += P.fark[k * 2]; z += P.fark[k * 2 + 1]; const X = x / 10, Z = z / 10; if (!c) { c = this._hucre(m, X, Z); p = c.yol[s] ||= new Path2D(); p.moveTo(X, Z); (c.gen ||= [])[s] = Math.max(c.gen[s] || 0, P.gen[i] / 4); } else p.lineTo(X, Z); this._sar(c, X, Z); } } return [...m.values()]; }
  _bina(D) { const m = new Map(); for (let i = 0; i < D.tur.length; i++) { const x = D.mer[i * 2] / 10, z = D.mer[i * 2 + 1] / 10, c = this._hucre(m, x, z), p = c.yol[0] ||= new Path2D(); for (let k = D.bas[i]; k < D.bas[i + 1]; k++) { const X = x + D.kos[k * 2] / 10, Z = z + D.kos[k * 2 + 1] / 10; p[k === D.bas[i] ? 'moveTo' : 'lineTo'](X, Z); this._sar(c, X, Z); } p.closePath(); } return [...m.values()]; }

  /** ucak: {x, z, bas}; hedef: {v, ad} ya da null */
  ac({ ucak, yaya = null, hedef = null, secili = null }) { this.ucak = ucak; this.yaya = yaya; this.hedef = hedef; this.kok.hidden = false; this.boyut(); this.secili = this.hat = null; const y = secili && this.yapilar.find(q => q.ad === secili); if (y) this._sec(y, true); else if (yaya) { this.x = yaya.x; this.z = yaya.z; this.o = 1; this._sec(null); } else if (ucak) { this.x = ucak.x; this.z = ucak.z; this.o = Math.max(0.12, Math.min(this.w, this.h) / 5200); this._sec(null); } else { this.x = 700; this.z = -400; this.o = Math.max(0.12, Math.min(this.w, this.h) / 5200); this._sec(null); } this._kis(); this.kirli = true; this._oku(); this.t.focus({ preventScroll: true }); }
  kapat() { this.kok.hidden = true; if (this.at) { this.at.width = this.at.height = 0; this.kirli = true; } }
  boyut() { const d = this.d = Math.min(2, devicePixelRatio || 1); this.w = innerWidth; this.h = innerHeight; this.t.width = this.w * d; this.t.height = this.h * d; this.kirli = true; }
  _enAz() { const [a, b, c, e] = this.sinir; return Math.max(this.w / (c - a), this.h / (e - b)); }
  _kis() { const [a, b, c, e] = this.sinir; this.o = sin(this.o, this._enAz(), 2.4); const X = this.w / 2 / this.o, Z = this.h / 2 / this.o; this.x = sin(this.x, a + X, c - X); this.z = sin(this.z, b + Z, e - Z); this.kirli = true; }
  yakinlas(k, px = this.w / 2, py = this.h / 2) { const X = this.x + (px - this.w / 2) / this.o, Z = this.z + (py - this.h / 2) / this.o; this.o = sin(this.o * k, this._enAz(), 2.4); this.x = X - (px - this.w / 2) / this.o; this.z = Z - (py - this.h / 2) / this.o; this._kis(); }
  /** Haritada boş bir yere dokunuldu: iğne dikilir. Aynı yere arka arkaya iki kez dokunmak hemen orada başlatır */
  _dokun(px, py) { const s = performance.now(), i = this._ilk; if (i && this.nokta && s - i.s < 450 && Math.hypot(px - i.x, py - i.y) < 24) { this._ilk = null; this.dog(this.nokta); return; } this._ilk = { s, x: px, y: py }; this._sec(null); this.nokta = { x: this.x + (px - this.w / 2) / this.o, z: this.z + (py - this.h / 2) / this.o }; this.sec(null, this.nokta); }
  /** Noktanın adı: en yakın cadde ya da önemli yer */
  adBul(x, z) { const { adlar, yer } = this.adlar || {}; let en = 1e9, ad = null; const Y = [...this.yapilar].map(y => [Math.hypot(y.x - x, y.z - z) - y.r, y]).sort((a, b) => a[0] - b[0])[0]; if (Y && Y[0] < 15) return Y[1].isim; if (yer) for (let i = 0; i < yer.length; i += 6) { const c = yer[i + 4] * Math.PI / 180, dx = x - yer[i + 2], dz = z - yer[i + 3], u = dx * Math.cos(c) + dz * Math.sin(c), v = -dx * Math.sin(c) + dz * Math.cos(c), d = Math.hypot(Math.max(0, Math.abs(u) - yer[i + 5] / 2), v); if (d < en) { en = d; ad = adlar[yer[i]]; } } if (en < 90) return ad; return Y && Y[0] < 900 ? `${Y[1].isim} yakını` : 'Seçtiğin yer'; }
  _sec(y, git) { this.secili = y; this.nokta = null; if (y && git) { this.o = Math.max(this.o, 0.3); this.x = y.x; this.z = y.z; this._kis(); } this.kirli = true; this.sec(y); }

  _olaylar() {
    const t = this.t, p = new Map(); let yol = 0, ara = 0; t.addEventListener('pointerdown', e => { p.set(e.pointerId, [e.clientX, e.clientY]); try { t.setPointerCapture(e.pointerId); } catch { /* imleç bırakılmış */ } if (p.size === 1) yol = 0; ara = 0; });
    t.addEventListener('pointermove', e => { const o = p.get(e.pointerId); if (!o) { const u = this._oyuncuBul(e.clientX, e.clientY) || this._otobusBul(e.clientX, e.clientY, 0) || this._bul(e.clientX, e.clientY); t.style.cursor = u ? 'pointer' : 'crosshair'; return; } const dx = e.clientX - o[0], dy = e.clientY - o[1]; p.set(e.pointerId, [e.clientX, e.clientY]); yol += Math.hypot(dx, dy); this.x -= dx / this.o / p.size; this.z -= dy / this.o / p.size; if (p.size === 2) { const [a, b] = [...p.values()], u = Math.hypot(a[0] - b[0], a[1] - b[1]); if (ara) this.yakinlas(u / ara, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); ara = u; yol = 99; } this._kis(); });
    for (const o of ['pointerup', 'pointercancel']) t.addEventListener(o, e => { const tek = p.size === 1; p.delete(e.pointerId); ara = 0; if (o === 'pointerup' && tek && yol < 8) { const oy = this._oyuncuBul(e.clientX, e.clientY, e.pointerType === 'touch' ? 24 : 15); if (oy) { this.oyuncuSec?.(oy.no); return; } const ot = this._otobusBul(e.clientX, e.clientY, e.pointerType === 'touch' ? 12 : 3); if (ot) { this._hatSec(ot); return; } const y = this._bul(e.clientX, e.clientY, e.pointerType === 'touch' ? 14 : 4); if (y) this._sec(y); else this._dokun(e.clientX, e.clientY); } });
    t.addEventListener('wheel', e => { e.preventDefault(); this.yakinlas(Math.exp(-e.deltaY * 0.0014), e.clientX, e.clientY); }, { passive: false }); t.addEventListener('contextmenu', e => e.preventDefault());
    t.addEventListener('keydown', e => { const a = 90 / this.o, y = { ArrowLeft: [-a, 0], ArrowRight: [a, 0], ArrowUp: [0, -a], ArrowDown: [0, a] }[e.key]; if (y) { this.x += y[0]; this.z += y[1]; this._kis(); e.preventDefault(); } else if (e.key === '+' || e.key === '=') this.yakinlas(1.35); else if (e.key === '-') this.yakinlas(1 / 1.35); });
  }
  _bul(x, y, pay = 4) { let en = null, u = 1e9; for (const k of this.kutular) { if (x < k.x0 - pay || x > k.x1 + pay || y < k.y0 - pay || y > k.y1 + pay) continue; const d = Math.hypot(x - k.px, y - k.py); if (this.o > 0.55 && d > 14 + pay) continue; /* yakında yalnız yıldız seçilir, adın altındaki yere dokunulabilir */ if (d < u) { u = d; en = k.yapi; } } return en; }

  /** Dokunulan otobüsün hattı */
  _otobusBul(x, y, pay) { let en = null, u = 1e9; for (const k of this.otoKutu) { if (x < k.x0 - pay || x > k.x1 + pay || y < k.y0 - pay || y > k.y1 + pay) continue; const d = Math.hypot(x - (k.x0 + k.x1) / 2, y - (k.y0 + k.y1) / 2); if (d < u) { u = d; en = k.hat; } } return en; }
  /** Hattın güzergâhı çizilir; aynı otobüse yeniden dokununca kalkar. Yakından bakılıyorsa harita, hattın tamamı görünecek kadar uzaklaşır */
  _hatSec(h) {
    this.hat = this.hat === h ? null : h; this._sec(null); if (!this.hat) return; const c = this.otobus.cizgi(h), k = h.kutu ||= c.reduce((k, v, i) => { const e = i & 1; k[e] = Math.min(k[e], v); k[e + 2] = Math.max(k[e + 2], v); return k; }, [1e9, 1e9, -1e9, -1e9]), o = Math.min((this.w - 90) / (k[2] - k[0]), (this.h - 120) / (k[3] - k[1]));
    if (this.o > o * 1.4) { this.o = o; this.x = (k[0] + k[2]) / 2; this.z = (k[1] + k[3]) / 2; this._kis(); }
  }
  /** Seçili hattın çizgisi: altındaki harita kararır, oklar gidiş yönünü gösterir */
  _hatCiz(px) {
    const { g, w, h, o } = this, c = this.otobus.cizgi(this.hat); if (!this.hat.yol) { const p = this.hat.yol = new Path2D(); for (let i = 0; i < c.length; i += 2) p[i ? 'lineTo' : 'moveTo'](c[i], c[i + 1]); p.closePath(); }
    g.setTransform(this.d, 0, 0, this.d, 0, 0); g.fillStyle = 'rgba(14,16,18,.5)'; g.fillRect(0, 0, w, h); g.setTransform(this.d * o, 0, 0, this.d * o, (w / 2 - this.x * o) * this.d, (h / 2 - this.z * o) * this.d); g.lineJoin = g.lineCap = 'round'; for (const [r, k] of [['rgba(14,16,18,.95)', 8], [IZ, 4.6]]) { g.strokeStyle = r; g.lineWidth = Math.max(k, k * o * 2.2) / o; g.stroke(this.hat.yol); }
    g.setTransform(this.d, 0, 0, this.d, 0, 0); g.fillStyle = '#fff'; g.strokeStyle = KENAR; g.lineWidth = 1.8; let kal = 40, [a, b] = px(c[0], c[1]); for (let i = 2; i < c.length; i += 2) { const [x, y] = px(c[i], c[i + 1]), l = Math.hypot(x - a, y - b); while (kal < l) { const t = kal / l, X = a + (x - a) * t, Y = b + (y - b) * t; kal += 84; if (X < -9 || Y < -9 || X > w + 9 || Y > h + 9) continue; g.save(); g.translate(X, Y); g.rotate(Math.atan2(y - b, x - a)); g.beginPath(); g.moveTo(8, 0); g.lineTo(-4.5, -5.5); g.lineTo(-2, 0); g.lineTo(-4.5, 5.5); g.closePath(); g.stroke(); g.fill(); g.restore(); } kal -= l; a = x; b = y; }
  }
  /** Otobüsler: numaralı küçük tabela; seçili hattınkinde adı da yazar */
  _otobusCiz() {
    this.otoKutu.length = 0; if (!this.otobus) return; const { g, w, h, o } = this, Y = [...this.otobus.yerler()].sort((a, b) => (a.hat === this.hat) - (b.hat === this.hat)); g.setTransform(this.d, 0, 0, this.d, 0, 0); g.textBaseline = 'middle'; g.textAlign = 'left';
    for (const y of Y) { const X = (y.x - this.x) * o + w / 2, Z = (y.z - this.z) * o + h / 2, s = y.hat === this.hat; if (X < -40 || X > w + 40 || Z < -14 || Z > h + 14) continue; g.font = `700 13px ${AILE}`; const n = g.measureText(y.hat.no).width + 11; g.font = `600 14px ${AILE}`; const en = n + (s ? g.measureText(y.hat.ad).width + 15 : 0), a = s ? sin(X - n / 2, 4, Math.max(4, w - en - 4)) : X - n / 2, b = Z - 10; g.globalAlpha = this.hat && !s ? 0.6 : 1;
      g.fillStyle = 'rgba(14,16,18,.94)'; g.beginPath(); g.roundRect(a - 2, b - 2, en + 4, 24, 4); g.fill(); g.fillStyle = TABELA; g.beginPath(); g.roundRect(a, b, n, 20, 3); g.fill(); g.font = `700 13px ${AILE}`; g.fillStyle = KOYU; g.fillText(y.hat.no, a + 5.5, b + 10.5); if (s) { g.font = `600 14px ${AILE}`; g.fillStyle = '#fff'; g.fillText(y.hat.ad, a + n + 6, b + 10.5); } this.otoKutu.push({ hat: y.hat, x0: a, x1: a + en, y0: b, y1: b + 20 }); }
    g.globalAlpha = 1;
  }

  /** Oyuncunun haritadaki yeri: uçan jetin yönü duruşundan, yürüyenin yönü baktığı yerden */
  _oyuncuYeri(p) { const q = p.yaya || p.jet; return !q || !p.yaya && q.kaza ? null : q; }
  _oyuncuBul(x, y, pay = 14) { if (!this.oyuncular?.length || !this.oyuncuSec) return null; let en = null, u = pay; for (const p of this.oyuncular) { const q = this._oyuncuYeri(p); if (!q) continue; const d = Math.hypot((q.x - this.x) * this.o + this.w / 2 - x, (q.z - this.z) * this.o + this.h / 2 - y); if (d < u) { u = d; en = p; } } return en; }
  /** Oyuncular haritada oynar; durağan harita (yollar, binalar, adlar) ara tuvalden kopyalanır, yalnız değişen kare yeniden çizilir */
  ciz() {
    const l = this.oyuncular; if (!l?.length) { if (this._onceki) { this._onceki = false; this.kirli = true; } this._durgun(); return; } this._onceki = true; if (this.kirli) { this._durgun(); if (this._ara()) { this.at.width = this.t.width; this.at.height = this.t.height; this.ag.setTransform(1, 0, 0, 1, 0, 0); this.ag.drawImage(this.t, 0, 0); } this._son.length = 0; } const S = this._son; let n = 0, ayni = S.length === l.length * 4;
    for (const p of l) { const q = this._oyuncuYeri(p), x = q ? Math.round((q.x - this.x) * this.o * 1.5) : 1e6, z = q ? Math.round((q.z - this.z) * this.o * 1.5) : 1e6, b = q ? Math.round((p.yaya ? p.yaya.bas : jetBasi(p.jet.q)) * 20) : 0, r = p.renk + (p.bekliyor ? 100 : 0) + (p.yaya ? 1000 : 0); if (S[n] !== x || S[n + 1] !== z || S[n + 2] !== b || S[n + 3] !== r) { ayni = false; S[n] = x; S[n + 1] = z; S[n + 2] = b; S[n + 3] = r; } n += 4; } S.length = n; if (this.otobus && (this._tur = (this._tur || 0) + 1) % 30 === 0) ayni = false;   // odada dünya durmaz: otobüsler haritada da ilerler
    if (ayni) return;
    if (this.at) { this.g.setTransform(1, 0, 0, 1, 0, 0); this.g.drawImage(this.at, 0, 0); } else { this.kirli = true; this._durgun(); } this._otobusCiz(); this._oyuncularCiz();
  }
  _ara() { if (!this.at && typeof document !== 'undefined' && document.createElement) { const t = document.createElement('canvas'), g = t?.getContext?.('2d'); if (g) { this.at = t; this.ag = g; } } return this.at; }
  _oyuncularCiz() {
    const { g, w, h, o, d } = this, yaz = []; g.setTransform(d, 0, 0, d, 0, 0); g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const p of this.oyuncular) {
      const q = this._oyuncuYeri(p); if (!q) continue; const x = (q.x - this.x) * o + w / 2, y = (q.z - this.z) * o + h / 2, renk = odaRengi(p.renk); g.globalAlpha = p.bekliyor ? 0.55 : 1;
      if (x < 12 || x > w - 12 || y < 12 || y > h - 12) { const a = Math.atan2(y - h / 2, x - w / 2), ex = w / 2 - 20, ey = h / 2 - 20, s = 1 / Math.max(Math.abs(Math.cos(a)) / ex, Math.abs(Math.sin(a)) / ey); g.save(); g.translate(w / 2 + Math.cos(a) * s, h / 2 + Math.sin(a) * s); g.rotate(a); g.beginPath(); g.moveTo(11, 0); g.lineTo(-6, -8); g.lineTo(-6, 8); g.closePath(); g.lineWidth = 3; g.strokeStyle = 'rgba(14,16,18,.85)'; g.stroke(); g.fillStyle = renk; g.fill(); g.restore(); g.globalAlpha = 1; continue; }
      if (p.yaya) { const a = p.yaya.bas - Math.PI / 2; g.beginPath(); g.moveTo(x, y); g.arc(x, y, 30, a - 0.45, a + 0.45); g.closePath(); g.fillStyle = renk + '55'; g.fill(); g.beginPath(); g.arc(x, y, 7.5, 0, 6.29); g.fillStyle = renk; g.fill(); g.lineWidth = 2.4; g.strokeStyle = '#fff'; g.stroke(); }
      else { g.save(); g.translate(x, y); g.rotate(jetBasi(p.jet.q)); g.scale(13, 13); jetYol(g); g.lineWidth = 0.36; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = renk; g.fill(); g.restore(); }
      yaz.push([p.ad, x, y - 23, renk]);
    }
    g.font = `600 14px ${AILE}`; for (const [m, x, y] of yaz) { const en = g.measureText(m).width / 2; let X = sin(x, en + 6, w - en - 6), Y = y < 12 ? y + 46 : y; g.lineWidth = 4; g.strokeStyle = 'rgba(14,16,18,.92)'; g.strokeText(m, X, Y); g.fillStyle = '#fff'; g.fillText(m, X, Y); } g.globalAlpha = 1;
  }
  _durgun() {
    if (!this.kirli) return; this.kirli = false; const { g, w, h, o, d } = this, [x0, z0, x1, z1] = this.sinir, X0 = this.x - w / 2 / o, Z0 = this.z - h / 2 / o, X1 = X0 + w / o, Z1 = Z0 + h / o, gor = c => c.x1 > X0 && c.x0 < X1 && c.z1 > Z0 && c.z0 < Z1, px = (x, z) => [(x - X0) * o, (z - Z0) * o];
    g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = '#16181a'; g.fillRect(0, 0, w, h); g.setTransform(d * o, 0, 0, d * o, -X0 * o * d, -Z0 * o * d); g.imageSmoothingQuality = 'high'; g.globalAlpha = 0.34; g.drawImage(this.resim, x0, z0, x1 - x0, z1 - z0); g.globalAlpha = 1;
    g.fillStyle = `rgba(24,27,30,${sin(0.42 + o * 0.6, 0.45, 0.86).toFixed(2)})`; g.fillRect(x0, z0, x1 - x0, z1 - z0); g.lineJoin = g.lineCap = 'round';
    if (this.binalar && o > 0.17) { g.fillStyle = `rgba(62,67,71,${sin((o - 0.17) * 6, 0.3, 0.95).toFixed(2)})`; for (const c of this.binalar) if (gor(c)) g.fill(c.yol[0]); }
    if (this.yollar) { const l = this.yollar.filter(gor); for (const kenar of o > 0.12 ? [1, 0] : [0]) for (let s = 4; s >= 0; s--) { const [en, renk, ne] = YOLS[s]; if (o < ne) continue; g.strokeStyle = kenar ? 'rgba(18,20,22,.8)' : renk; for (const c of l) if (c.yol[s]) { g.lineWidth = Math.max(en / o, Math.min(c.gen[s], [16, 12, 9, 7, 4][s]) * 0.8) + (kenar ? 2 / o : 0); g.stroke(c.yol[s]); } } }
    if (this.raylar) { g.strokeStyle = 'rgba(166,168,168,.6)'; g.lineWidth = 1.2 / o; for (const c of this.raylar) if (gor(c) && c.yol[0]) g.stroke(c.yol[0]); g.strokeStyle = IZ; g.globalAlpha = 0.7; g.lineWidth = Math.max(1.4 / o, 1.8); g.setLineDash([]); for (const c of this.raylar) if (gor(c) && c.yol[1]) g.stroke(c.yol[1]); g.globalAlpha = 1; }
    g.strokeStyle = '#a6a8a8'; g.lineCap = 'butt'; for (const p of this.pistler) { g.lineWidth = Math.max(45, 3 / o); g.beginPath(); g.moveTo(...p.a); g.lineTo(...p.b); g.stroke(); }
    if (this.hat) this._hatCiz(px);
    g.setTransform(d, 0, 0, d, 0, 0); g.textBaseline = 'middle'; g.textAlign = 'center'; const dolu = [[w / 2 - 80, h - 48, w / 2 + 80, h], [0, 0, 290, 40]], bos = (a, b, c, e) => !dolu.some(k => k[0] < c && k[2] > a && k[1] < e && k[3] > b);
    // uçak ve hedef
    const U = this.ucak && px(this.ucak.x, this.ucak.z), B = this.yaya && px(this.yaya.x, this.yaya.z), H = this.hedef && px(this.hedef.v.x, this.hedef.v.z); if (U) dolu.push([U[0] - 20, U[1] - 20, U[0] + 20, U[1] + 20]); if (B) dolu.push([B[0] - 16, B[1] - 16, B[0] + 16, B[1] + 16]); if (U && H) { const U = B || px(this.ucak.x, this.ucak.z); g.strokeStyle = IZ; g.lineWidth = 2; g.setLineDash([7, 7]); g.beginPath(); g.moveTo(...U); g.lineTo(...H); g.stroke(); g.setLineDash([]); }
    // simge yapılar: seçili olan önce, sığmayan ad yazılmaz ama yıldızı kalır
    this.kutular = []; const Y = [...this.yapilar].sort((a, b) => (b === this.secili) - (a === this.secili)), yaz = []; for (const y of Y) { const [a, b] = px(y.x, y.z); if (a < -60 || a > w + 60 || b < -20 || b > h + 20) continue; const s = y === this.secili, B = s ? 17 : 15; g.font = `600 ${B}px ${AILE}`; const en = g.measureText(y.isim).width / 2 + 5; let ust = null; for (const [k, ty] of [[-1, b - 20], [1, b + 20]]) if (bos(a - en, ty - 10, a + en, ty + 10)) { ust = ty; break; } dolu.push([a - 9, b - 9, a + 9, b + 9]); if (ust !== null) dolu.push([a - en, ust - 10, a + en, ust + 10]); yaz.push([y, a, b, ust, s, B]); this.kutular.push({ yapi: y, px: a, py: b, x0: a - (ust === null ? 11 : en), x1: a + (ust === null ? 11 : en), y0: Math.min(b - 11, (ust ?? b) - 10), y1: Math.max(b + 11, (ust ?? b) + 10) }); }
    // cadde ve sokak adları: yolun yönünde
    if (this.adlar) { const { adlar, yer } = this.adlar; let n = 0; for (let i = 0; i < yer.length && n < 110; i += 6) { const s = yer[i + 1]; if (o < ADO[s]) break; const x = yer[i + 2], z = yer[i + 3]; if (x < X0 || x > X1 || z < Z0 || z > Z1) continue; const m = adlar[yer[i]], [a, b] = px(x, z); g.font = `500 ${ADB[s]}px ${AILE}`; const en = g.measureText(m).width; if (en > yer[i + 5] * o * (s < 2 ? 2.2 : 1.4) + 24) continue; const c = yer[i + 4] * Math.PI / 180, ex = Math.abs(Math.cos(c)) * en / 2 + 8, ey = Math.abs(Math.sin(c)) * en / 2 + 8; if (!bos(a - ex, b - ey, a + ex, b + ey)) continue; dolu.push([a - ex, b - ey, a + ex, b + ey]); n++; g.save(); g.translate(a, b); g.rotate(c); g.lineJoin = 'round'; g.lineWidth = 3.5; g.strokeStyle = 'rgba(18,20,22,.9)'; g.strokeText(m, 0, 0.5); g.fillStyle = s < 2 ? TAS : '#bfc0be'; g.fillText(m, 0, 0.5); g.restore(); } }
    for (const [y, a, b, ust, s, B] of yaz) { if (s) eskenar(g, a, b, 9); else { g.beginPath(); g.arc(a, b, 4.2, 0, 6.29); } g.strokeStyle = KENAR; g.lineWidth = 3.4; g.stroke(); g.fillStyle = s ? IZ : TAS; g.fill(); if (ust === null) continue; g.font = `600 ${B}px ${AILE}`; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = KENAR; g.strokeText(y.isim, a, ust); g.fillStyle = s ? IZ : TAS; g.fillText(y.isim, a, ust); }
    if (H) { eskenar(g, ...H, 10); g.strokeStyle = KENAR; g.lineWidth = 4; g.stroke(); g.fillStyle = IZ; g.fill(); }
    if (U) { g.save(); g.translate(...U); g.rotate(this.ucak.bas * Math.PI / 180); g.beginPath(); g.moveTo(0, -17); g.lineTo(3.4, -5); g.lineTo(13, 6); g.lineTo(3.2, 5); g.lineTo(5.5, 13); g.lineTo(0, 10.5); g.lineTo(-5.5, 13); g.lineTo(-3.2, 5); g.lineTo(-13, 6); g.lineTo(-3.4, -5); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = KENAR; g.stroke(); g.fillStyle = '#fff'; g.fill(); g.restore(); }
    if (B) { const a = this.yaya.bas * Math.PI / 180 - Math.PI / 2; g.beginPath(); g.moveTo(...B); g.arc(B[0], B[1], 46, a - 0.5, a + 0.5); g.closePath(); g.fillStyle = 'rgba(243,241,236,.24)'; g.fill(); g.beginPath(); g.arc(B[0], B[1], 9, 0, 6.29); g.lineWidth = 5; g.strokeStyle = KENAR; g.stroke(); g.fillStyle = '#fff'; g.fill(); }
    if (this.nokta) { const [a, b] = px(this.nokta.x, this.nokta.z); g.fillStyle = 'rgba(8,9,10,.5)'; g.beginPath(); g.ellipse(a, b, 9, 4, 0, 0, 6.29); g.fill(); g.beginPath(); g.moveTo(a, b); g.bezierCurveTo(a - 4, b - 13, a - 14, b - 18, a - 14, b - 29); g.arc(a, b - 29, 14, Math.PI, 0); g.bezierCurveTo(a + 14, b - 18, a + 4, b - 13, a, b); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = KENAR; g.stroke(); g.fillStyle = IZ; g.fill(); g.beginPath(); g.arc(a, b - 29, 5, 0, 6.29); g.fillStyle = KOYU; g.fill(); }
    if (!this._onceki) { this._otobusCiz(); g.textAlign = 'center'; }
    // ölçek çubuğu
    const L = [50, 100, 200, 500, 1000, 2000, 5000].find(m => m * o > 70) || 5000, ox = w / 2 - L * o / 2, oy = h - 22; g.lineCap = 'butt'; for (const [r, k] of [['rgba(14,16,18,.8)', 5], [CINI, 2]]) { g.strokeStyle = r; g.lineWidth = k; g.beginPath(); g.moveTo(ox, oy - 6); g.lineTo(ox, oy); g.lineTo(ox + L * o, oy); g.lineTo(ox + L * o, oy - 6); g.stroke(); } g.font = `600 13px ${AILE}`; g.lineWidth = 3.5; g.strokeStyle = 'rgba(14,16,18,.85)'; const m = L < 1000 ? `${L} m` : `${L / 1000} km`; g.strokeText(m, w / 2, oy - 13); g.fillStyle = TAS; g.fillText(m, w / 2, oy - 13);
  }
}
