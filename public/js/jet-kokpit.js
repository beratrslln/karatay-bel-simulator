// NF-5A kokpitinin içi: gösterge paneli (canlı saatler), siperlik, nişangâh camı, kanopi çerçevesi, konsollar, koltuk kenarları, kollar.
// Yerleşim NF-5A kullanım kitabındaki kokpit şemasından ve panel fotoğrafından; ölçüler gövde kesitine oturtulmuş tahmindir.
// Saatler oyuncu okusun diye km/sa ve metre gösterir (gerçekte knot ve feet).
import { tuval } from './ortak.js';
import { evren, sisRenk } from './atmosfer.js';
import * as THREE from 'three';

const PI = Math.PI, S0 = 8.6, H0 = 1.42, sikis = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), kar = (a, b, t) => a + (b - a) * t;
const V3 = (x, h, s) => new THREE.Vector3(x, h - H0, s - S0);
/** Pilotun gözü */
export const GOZ = V3(0, 2.183, 5.66);

// ================= DURAN DOKU =================
const D = 1024, PX = 1400, PG = 0.73, PY = 0.56, PU = 1.985;           // panel: 0,73 x 0,56 m, üst kenarı h = 1,985
const KARE = { siyah: '#0d0e0f', kumas: '#141516', gri: '#33373a', koyu: '#1d2022', acik: '#565c60', metal: '#8d9296', sari: '#d9b21c', kirmizi: '#b81420', yesil: '#3b432f', beyaz: '#d8d8d2', mercek: '#20262d', kahve: '#4a3a2a', cerceve: '#24282b' }, AD = Object.keys(KARE);
const renk = ad => [((AD.indexOf(ad) * 60) + 30) / D, 1 - 1006 / D];
const panelUv = (x, h) => [((x + PG / 2) * PX + 1) / D, 1 - ((PU - h) * PX + 1) / D];
const KON = { y: 800, b: 184, s0: 4.96, s1: 5.98, x0: 0.185, x1: 0.372 };   // konsol üstü: her biri 510 x 184 piksel
const konsolUv = (yan, x, s) => [((yan ? 514 + 4 + (s - KON.s0) / (KON.s1 - KON.s0) * 502 : 4 + (KON.s1 - s) / (KON.s1 - KON.s0) * 502)) / D, 1 - (KON.y + 4 + (KON.x1 - x) / (KON.x1 - KON.x0) * (KON.b - 8)) / D];

function duranDoku() {
  const t = new THREE.CanvasTexture(tuval(D, D, g => {
    g.fillStyle = '#1d2022'; g.fillRect(0, 0, D, D); AD.forEach((a, i) => { g.fillStyle = KARE[a]; g.fillRect(i * 60, 988, 60, 36); });
    const X = x => (x + PG / 2) * PX, Y = h => (PU - h) * PX, vida = (x, y, r = 3.4) => { g.fillStyle = '#5d6265'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = '#121314'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - r * 0.7, y - r * 0.4); g.lineTo(x + r * 0.7, y + r * 0.4); g.stroke(); };
    const yazi = (m, x, y, b = 9, r = '#d6d6cc', al = 'center') => { g.fillStyle = r; g.font = `600 ${b}px "Bahnschrift", Arial, sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(m, x, y); };
    const levha = (x, y, w, h, r = '#26292c') => { g.fillStyle = r; g.fillRect(x, y, w, h); g.strokeStyle = '#0c0d0e'; g.lineWidth = 2; g.strokeRect(x, y, w, h); g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 1; g.strokeRect(x + 2, y + 2, w - 4, h - 4); for (const [a, b] of [[7, 7], [w - 7, 7], [7, h - 7], [w - 7, h - 7]]) vida(x + a, y + b); };
    /** Durağan küçük saat */
    const saat = (x, y, r, ad, n, a) => { g.fillStyle = '#5b6064'; g.beginPath(); g.arc(x, y, r + 5, 0, 7); g.fill(); g.fillStyle = '#17191a'; g.beginPath(); g.arc(x, y, r + 3, 0, 7); g.fill(); g.fillStyle = '#060707'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = '#e8e8e0'; for (let i = 0; i <= n; i++) { const q = 2.4 + i / n * 4.6; g.lineWidth = i % 2 ? 1 : 1.8; g.beginPath(); g.moveTo(x + Math.cos(q) * r * 0.92, y + Math.sin(q) * r * 0.92); g.lineTo(x + Math.cos(q) * r * (i % 2 ? 0.8 : 0.72), y + Math.sin(q) * r * (i % 2 ? 0.8 : 0.72)); g.stroke(); } g.strokeStyle = '#48a058'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r * 0.95, 4.2, 5.8); g.stroke(); const q = 2.4 + a * 4.6; g.strokeStyle = '#fff'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x - Math.cos(q) * r * 0.2, y - Math.sin(q) * r * 0.2); g.lineTo(x + Math.cos(q) * r * 0.75, y + Math.sin(q) * r * 0.75); g.stroke(); g.fillStyle = '#2c2f31'; g.beginPath(); g.arc(x, y, r * 0.13, 0, 7); g.fill(); yazi(ad, x, y + r * 0.5, Math.max(6, r * 0.24)); };
    // --- ana panel ---
    g.fillStyle = '#2b2f32'; g.fillRect(0, 0, D, 790); for (let i = 0; i < 1600; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.012)' : 'rgba(0,0,0,.05)'; g.fillRect((i * 397) % D, (i * 211) % 790, 3 + i % 9, 2); }
    levha(X(-0.205), Y(1.955), 0.41 * PX, 0.262 * PX, '#25282b');                       // uçuş saatleri levhası
    levha(X(0.213), Y(1.93), 0.13 * PX, 0.315 * PX, '#24272a'); levha(X(-0.345), Y(1.93), 0.133 * PX, 0.315 * PX, '#24272a');
    // sağ: motor saatleri (devirler canlı, altındakiler durağan)
    saat(X(0.249), Y(1.7), 30, 'EGT', 10, 0.6); saat(X(0.31), Y(1.7), 30, 'EGT', 10, 0.61); saat(X(0.249), Y(1.64), 26, 'YAĞ', 8, 0.5); saat(X(0.31), Y(1.64), 26, 'LÜLE', 8, 0.35);
    // sol: takım lambaları, flap, saat, ana ikaz
    yazi('İNİŞ TAKIMI', X(-0.279), Y(1.905), 11); for (const [x, h] of [[-0.279, 1.88], [-0.305, 1.857], [-0.253, 1.857]]) { g.fillStyle = '#0a0b0b'; g.beginPath(); g.arc(X(x), Y(h), 13, 0, 7); g.fill(); g.fillStyle = '#1d5a34'; g.beginPath(); g.arc(X(x), Y(h), 9.5, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.arc(X(x) - 3, Y(h) - 3, 3, 0, 7); g.fill(); }
    saat(X(-0.312), Y(1.79), 28, 'FLAP', 6, 0.1); saat(X(-0.25), Y(1.79), 28, 'ÇARPMA', 10, 0.35); saat(X(-0.312), Y(1.72), 28, 'SAAT', 12, 0.8); saat(X(-0.25), Y(1.72), 28, 'YAKIT', 8, 0.75);
    for (let i = 0; i < 3; i++) { const x = X(-0.32 + i * 0.041); g.fillStyle = '#0c0d0e'; g.beginPath(); g.arc(x, Y(1.655), 11, 0, 7); g.fill(); g.fillStyle = '#9ba0a3'; g.fillRect(x - 3, Y(1.655) - 14, 6, 17); yazi(['DUMAN', 'BEYAZ', 'KIRMIZI'][i], x, Y(1.655) + 18, 8); }
    // orta alt: telsiz, seyrüsefer, ikaz lambaları
    levha(X(-0.1), Y(1.67), 0.2 * PX, 0.1 * PX); yazi('TELSİZ', X(0), Y(1.66), 9); g.fillStyle = '#090a0a'; g.fillRect(X(-0.055), Y(1.65), 0.11 * PX, 30); yazi('251.300', X(0), Y(1.639), 24, '#e2b04a'); for (const x of [-0.08, 0.08]) { g.fillStyle = '#0b0c0d'; g.beginPath(); g.arc(X(x), Y(1.61), 17, 0, 7); g.fill(); g.fillStyle = '#c9c9c0'; g.fillRect(X(x) - 1.5, Y(1.61) - 16, 3, 12); } for (let i = 0; i < 4; i++) { g.fillStyle = '#0c0d0e'; g.beginPath(); g.arc(X(-0.04 + i * 0.027), Y(1.6), 9, 0, 7); g.fill(); g.fillStyle = '#7d8285'; g.beginPath(); g.arc(X(-0.04 + i * 0.027), Y(1.6), 5, 0, 7); g.fill(); }
    levha(X(-0.1), Y(1.56), 0.2 * PX, 0.12 * PX); ['YAKIT', 'HİDROLİK', 'YAĞ', 'JENERATÖR', 'OKSİJEN', 'KANOPİ', 'SOL MOTOR', 'SAĞ MOTOR', 'BUZ', 'SİGORTA'].forEach((m, i) => { const x = X(-0.092) + (i % 2) * 130, y = Y(1.55) + (i / 2 | 0) * 29; g.fillStyle = '#0a0b0b'; g.fillRect(x, y, 122, 24); yazi(m, x + 61, y + 13, 12, '#6b5a2a'); });
    yazi('TÜRK YILDIZLARI', X(0), Y(1.977), 11, '#c9c6b8');
    // --- konsollar ---
    for (const k of [0, 1]) { const x0 = k ? 514 : 0; g.fillStyle = '#25282a'; g.fillRect(x0, KON.y, 510, KON.b); const L = k ? [[8, 'IŞIK', 90], [104, 'SİGORTALAR', 150], [260, 'OKSİJEN', 110], [376, 'PUSULA', 122]] : [[8, 'TELSİZ 2', 112], [126, 'DENGE', 92], [224, 'GAZ', 190], [420, 'FLAP', 82]];
      for (const [x, m, w] of L) { levha(x0 + x, KON.y + 8, w, KON.b - 16); yazi(m, x0 + x + w / 2, KON.y + 20, 10); for (let i = 0; i < Math.floor((w - 18) / 26); i++) for (let j = 0; j < 4; j++) { const X1 = x0 + x + 22 + i * 26, Y1 = KON.y + 46 + j * 32; if (m === 'GAZ') continue; g.fillStyle = '#0a0b0c'; g.beginPath(); g.arc(X1, Y1, 8, 0, 7); g.fill(); g.fillStyle = (i * 3 + j + k) % 5 ? '#6f7477' : '#b8a13a'; g.beginPath(); g.arc(X1, Y1, 4.4, 0, 7); g.fill(); g.fillStyle = 'rgba(214,214,204,.65)'; g.fillRect(X1 - 7, Y1 + 11, 14, 2); } }
      if (!k) { g.fillStyle = '#060707'; g.fillRect(234, KON.y + 55, 170, 12); g.fillRect(234, KON.y + 102, 170, 12); yazi('RÖLANTİ', 262, KON.y + 142, 10); yazi('ART YAKICI', 372, KON.y + 142, 10, '#d8b04a'); } }
  }));
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// ================= CANLI SAATLER =================
const T = 512, H = 170, AC = -PI / 2;
const HUCRE = { surat: [0, 0], ufuk: [1, 0], irtifa: [2, 0], g: [0, 1], pusula: [1, 1], varyo: [2, 1], devirSol: [0, 2], devirSag: [1, 2], nisan: [2, 2] };
const orta = ad => [HUCRE[ad][0] * H + H / 2, HUCRE[ad][1] * H + H / 2], R = 82;
class Saatler {
  constructor() {
    this.arka = tuval(T, T, g => this.zemin(g)); this.c = tuval(T, T, () => {}); this.g = this.c.getContext('2d'); this.doku = new THREE.CanvasTexture(this.c); this.doku.userData.canli = true; this.doku.colorSpace = THREE.SRGBColorSpace; this.doku.anisotropy = 4;
    this.v = { hiz: 0, irt: 0, bas: 0, yunus: 0, yatis: 0, tir: 0, g: 1, enG: 1, d1: 50, d2: 50 }; this.sayac = 1; this.ciz();
  }
  yazi(g, m, x, y, b, r = '#f0efe6') { g.fillStyle = r; g.font = `600 ${b}px "Bahnschrift", Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(m, x, y); }
  zemin(g) {
    g.fillStyle = '#070808'; g.fillRect(0, 0, T, T);
    const kad = (ad, a0, a1, n, buyuk, etiket, br = 20) => { const [x, y] = orta(ad); g.strokeStyle = '#eeede4'; for (let i = 0; i <= n; i++) { const a = kar(a0, a1, i / n), k = i % buyuk === 0; g.lineWidth = k ? 3 : 1.5; g.beginPath(); g.moveTo(x + Math.cos(a) * 79, y + Math.sin(a) * 79); g.lineTo(x + Math.cos(a) * (k ? 65 : 71), y + Math.sin(a) * (k ? 65 : 71)); g.stroke(); if (k) { const m = etiket(i / buyuk); if (m !== '') this.yazi(g, m, x + Math.cos(a) * 51, y + Math.sin(a) * 51, br); } } };
    const yay = (ad, a0, a1, r, w = 4, q = 77) => { const [x, y] = orta(ad); g.strokeStyle = r; g.lineWidth = w; g.beginPath(); g.arc(x, y, q, a0, a1); g.stroke(); };
    // sürat 0-1400 km/sa
    this.sA = v => AC + 0.35 + sikis(v / 1400) * 5.6; yay('surat', this.sA(270), this.sA(700), '#3e9a55'); yay('surat', this.sA(1300), this.sA(1400), '#d1212b'); kad('surat', this.sA(0), this.sA(1400), 28, 4, i => i * 2, 19); { const [x, y] = orta('surat'); g.fillStyle = '#000'; g.fillRect(x - 27, y - 36, 54, 22); g.strokeStyle = '#777'; g.lineWidth = 1; g.strokeRect(x - 27, y - 36, 54, 22); this.yazi(g, 'km/sa', x, y + 25, 14); }
    // irtifa: uzun ibre 1000 m, kısa ibre 10 000 m
    kad('irtifa', AC, AC + 2 * PI, 50, 5, i => i % 10 === 0 && i ? '' : i, 22); { const [x, y] = orta('irtifa'); this.yazi(g, 'İRTİFA', x, y - 25, 12); g.fillStyle = '#000'; g.fillRect(x - 31, y + 14, 62, 22); g.strokeStyle = '#777'; g.lineWidth = 1; g.strokeRect(x - 31, y + 14, 62, 22); }
    // g ölçer -4..+10
    this.gA = v => AC - 2.35 + (sikis(v, -4, 10) + 4) / 14 * 4.7; yay('g', this.gA(7.33), this.gA(10), '#d1212b'); kad('g', this.gA(-4), this.gA(10), 28, 4, i => i * 2 - 4, 19); { const [x, y] = orta('g'); this.yazi(g, 'G', x, y + 40, 20); }
    // varyometre: 0 solda, ±100 m/sn
    this.vA = v => PI + Math.sign(v) * Math.sqrt(sikis(Math.abs(v) / 100)) * 2.75; { const [x, y] = orta('varyo'); g.strokeStyle = '#eeede4'; for (const v of [0, 2, 5, 10, 20, 30, 50, 75, 100]) for (const e of [-1, 1]) { const a = this.vA(v * e), k = [0, 5, 20, 50, 100].includes(v); g.lineWidth = k ? 3 : 1.5; g.beginPath(); g.moveTo(x + Math.cos(a) * 79, y + Math.sin(a) * 79); g.lineTo(x + Math.cos(a) * (k ? 65 : 71), y + Math.sin(a) * (k ? 65 : 71)); g.stroke(); if (k && (v < 100 || e > 0)) this.yazi(g, v, x + Math.cos(a) * 50 + (v === 100 ? 0 : 0), y + Math.sin(a) * 50 + (v === 100 ? 9 : 0), 17); } this.yazi(g, 'm/sn', x + 6, y - 20, 12); this.yazi(g, 'TIRMANIŞ', x + 6, y + 20, 10, '#a9a99f'); }
    // devir
    this.dA = v => AC - 2.2 + sikis(v / 110) * 4.9; for (const [ad, m] of [['devirSol', 'SOL'], ['devirSag', 'SAĞ']]) { yay(ad, this.dA(50), this.dA(100), '#3e9a55', 6); yay(ad, this.dA(103), this.dA(110), '#d1212b', 6); kad(ad, this.dA(0), this.dA(110), 22, 4, i => i * 2, 24); const [x, y] = orta(ad); this.yazi(g, m, x, y + 34, 17); this.yazi(g, '% DEVİR ×10', x, y + 54, 11, '#a9a99f'); }
    // nişangâh halkası (cama toplamalı yansır)
    { const [x, y] = orta('nisan'); g.fillStyle = '#000'; g.fillRect(x - 85, y - 85, 172, 172); g.strokeStyle = '#ff9a2e'; g.lineWidth = 2.6; g.beginPath(); g.arc(x, y, 50, 0, 7); g.stroke(); for (let i = 0; i < 12; i++) { const a = i * PI / 6; g.beginPath(); g.moveTo(x + Math.cos(a) * 50, y + Math.sin(a) * 50); g.lineTo(x + Math.cos(a) * (i % 3 ? 56 : 62), y + Math.sin(a) * (i % 3 ? 56 : 62)); g.stroke(); } g.fillStyle = '#ffb050'; g.beginPath(); g.arc(x, y, 3.4, 0, 7); g.fill(); }
  }
  ibre(ad, a, boy, w, r = '#fff', kuy = 14) { const g = this.g, [x, y] = orta(ad); g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = r; g.beginPath(); g.moveTo(-kuy, -w * 0.6); g.lineTo(boy * 0.72, -w); g.lineTo(boy, 0); g.lineTo(boy * 0.72, w); g.lineTo(-kuy, w * 0.6); g.fill(); g.restore(); }
  gobek(ad, r = 9) { const g = this.g, [x, y] = orta(ad); g.fillStyle = '#2a2d2f'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  ciz() {
    const g = this.g, v = this.v; g.drawImage(this.arka, 0, 0);
    { const [x, y] = orta('surat'); this.yazi(g, Math.round(v.hiz), x, y - 24, 19); } this.ibre('surat', this.sA(v.hiz), 70, 4); this.gobek('surat');
    { const [x, y] = orta('irtifa'); this.yazi(g, String(Math.max(0, Math.round(v.irt / 10) * 10)), x, y + 26, 19); this.ibre('irtifa', AC + v.irt / 10000 * 2 * PI, 42, 6, '#e8e6da'); this.ibre('irtifa', AC + (v.irt % 1000) / 1000 * 2 * PI, 72, 3.6); this.gobek('irtifa'); }
    this.ibre('g', this.gA(v.enG), 72, 2, '#e07a20', 0); this.ibre('g', this.gA(v.g), 68, 4); this.gobek('g');
    this.ibre('varyo', this.vA(v.tir), 70, 4); this.gobek('varyo'); this.ibre('devirSol', this.dA(v.d1), 66, 5); this.gobek('devirSol', 11); this.ibre('devirSag', this.dA(v.d2), 66, 5); this.gobek('devirSag', 11);
    // yapay ufuk
    { const [x, y] = orta('ufuk'), k = 1.55; g.save(); g.beginPath(); g.arc(x, y, R, 0, 7); g.clip(); g.translate(x, y); g.save(); g.rotate(-v.yatis * PI / 180); const o = sikis(v.yunus, -80, 80) * k; g.fillStyle = '#3f86c4'; g.fillRect(-120, -260 + o, 240, 260); g.fillStyle = '#6a4526'; g.fillRect(-120, o, 240, 260); g.fillStyle = '#fff'; g.fillRect(-120, o - 1.5, 240, 3);
      for (let q = -60; q <= 60; q += 10) if (q) { const yy = o - q * k * 1, w = q % 20 ? 13 : 24; if (Math.abs(yy) > 62) continue; g.fillStyle = '#fff'; g.fillRect(-w, yy - 1, w * 2, 2); if (q % 20 === 0) { this.yazi(g, Math.abs(q), -w - 11, yy, 11); this.yazi(g, Math.abs(q), w + 11, yy, 11); } }
      g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -80); g.lineTo(-7, -68); g.lineTo(7, -68); g.fill(); g.restore();
      g.strokeStyle = '#fff'; for (const a of [-60, -45, -30, -20, -10, 0, 10, 20, 30, 45, 60]) { const q = AC + a * PI / 180; g.lineWidth = a % 30 ? 1.5 : 3; g.beginPath(); g.moveTo(Math.cos(q) * 82, Math.sin(q) * 82); g.lineTo(Math.cos(q) * 74, Math.sin(q) * 74); g.stroke(); }
      g.strokeStyle = '#111'; g.lineWidth = 8; const kn = () => { g.beginPath(); g.moveTo(-52, 0); g.lineTo(-20, 0); g.lineTo(-10, 10); g.lineTo(0, 0); g.lineTo(10, 10); g.lineTo(20, 0); g.lineTo(52, 0); g.stroke(); }; kn(); g.strokeStyle = '#ff8a1e'; g.lineWidth = 4.5; kn(); g.restore(); }
    // pusula kartı: K D G B
    { const [x, y] = orta('pusula'); g.save(); g.translate(x, y); g.save(); g.rotate(-v.bas * PI / 180); g.strokeStyle = '#eeede4'; for (let i = 0; i < 72; i++) { const a = AC + i * PI / 36; g.lineWidth = i % 2 ? 1 : 2; g.beginPath(); g.moveTo(Math.cos(a) * 74, Math.sin(a) * 74); g.lineTo(Math.cos(a) * (i % 2 ? 69 : 64), Math.sin(a) * (i % 2 ? 69 : 64)); g.stroke(); } for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * PI / 6); this.yazi(g, ['K', 3, 6, 'D', 12, 15, 'G', 21, 24, 'B', 30, 33][i], 0, -52, i % 3 ? 15 : 21, i % 3 ? '#f0efe6' : '#ffb640'); g.restore(); } g.restore();
      g.fillStyle = '#ff8a1e'; g.beginPath(); g.moveTo(0, -66); g.lineTo(-6, -82); g.lineTo(6, -82); g.fill(); g.fillStyle = '#fff'; g.beginPath(); for (const p of [[0, -24], [4, -10], [4, -2], [24, 9], [24, 13], [4, 9], [3, 19], [10, 25], [10, 28], [0, 25]]) g.lineTo(...p); for (const p of [[-10, 28], [-10, 25], [-3, 19], [-4, 9], [-24, 13], [-24, 9], [-4, -2], [-4, -10]]) g.lineTo(...p); g.fill(); g.restore(); }
    this.doku.needsUpdate = true;
  }
  guncelle(d, dt) {
    const v = this.v, y = (a, h, k) => { if (Number.isFinite(h)) v[a] += (h - v[a]) * (1 - Math.exp(-dt * k)); }; y('hiz', d.hizKmh, 6); y('irt', d.irtifaM, 8); y('tir', d.tirmanisMs, 4); y('g', d.g, 9); v.enG = Math.max(v.enG - dt * 0.05, v.g); const dv = 48 + 52 * sikis(d.gaz) + (d.artYakici || 0) * 2.2; y('d1', dv, 2.2); y('d2', dv - 0.6, 2); v.yunus = d.yunus; v.yatis = d.yatisAci; v.bas = d.basCevre;
    this.sayac += dt; if (this.sayac < 1 / 12) return; this.sayac = 0; this.ciz();
  }
}

// ================= AYNALAR =================
/** Dışbükey dikiz aynası: gök geçişi, ufuk ve yer uçağın duruşuna göre; kuyruk ve kambur ışın kesişimiyle çizilir */
const aynaMalzeme = () => new THREE.ShaderMaterial({ name: 'kokpit-ayna', uniforms: { evren: { value: evren }, sisRenk: { value: sisRenk } },
  vertexShader: /* glsl */`varying vec2 vU; varying vec3 vP, vX, vY, vZ; void main() { vU = uv; vP = position; vX = normalize(modelMatrix[0].xyz); vY = normalize(modelMatrix[1].xyz); vZ = normalize(modelMatrix[2].xyz); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`varying vec2 vU; varying vec3 vP, vX, vY, vZ; uniform float evren[8], sisRenk[6];
    void main() { float yan = sign(vP.x), gece = evren[3]; vec3 r = normalize(vec3(yan * 0.085 + vU.x * 0.33, 0.075 + vU.y * 0.19, 1.0)), d = vX * r.x + vY * r.y + vZ * r.z;
      vec3 ufuk = vec3(sisRenk[0], sisRenk[1], sisRenk[2]), tepe = mix(vec3(0.035, 0.12, 0.38), vec3(0.004, 0.011, 0.046), gece), yer = mix(vec3(0.15, 0.13, 0.1), vec3(0.003, 0.005, 0.013), gece); ufuk = mix(ufuk, ufuk + vec3(0.006, 0.014, 0.04), gece);
      vec3 gun = vec3(evren[0], evren[1], evren[2]); float g = max(dot(d, gun), 0.0);
      vec3 gok = mix(ufuk, tepe, smoothstep(-0.02, 0.3, d.y)); gok += vec3(sisRenk[3], sisRenk[4], sisRenk[5]) * (pow(g, 24.0) * 0.5 + pow(g, 900.0) * 6.0) * (1.0 - gece);
      vec3 c = mix(mix(yer, ufuk, smoothstep(-0.16, 0.0, d.y) * 0.75), gok, smoothstep(-0.006, 0.006, d.y));
      float isik = mix(0.34 + 0.62 * max(gun.y, 0.0), 0.012, gece);
      // dikey kuyruk: x = 0 düzlemi (z geriye, y yukarı; model metresi)
      { float t = -vP.x / r.x; vec3 k = vP + r * t; float on = mix(${(11.23 - S0).toFixed(2)}, ${(12.4 - S0).toFixed(2)}, (k.y - ${(2.41 - H0).toFixed(2)}) / 1.63), ar = mix(${(13.69 - S0).toFixed(2)}, ${(13.14 - S0).toFixed(2)}, (k.y - ${(1.98 - H0).toFixed(2)}) / 2.06);
        vec3 kk = vP + r * (4.0 - vP.z); if (abs(kk.x) < 0.09) { k = kk; t = 1.0; }
        if (t > 0.0 && k.y < ${(4.04 - H0).toFixed(2)} && k.z > on && k.z < ar) c = mix(vec3(0.62, 0.012, 0.022) * isik * 1.3, vec3(0.03, 0.002, 0.004), gece); }
      // kanopinin arkasındaki beyaz kambur
      { vec3 k = vP + r * ((${(6.6 - S0).toFixed(2)} - vP.z) / r.z); float q = pow(abs(k.x) / 0.43, 2.25) + pow(max(k.y - ${(1.93 - H0).toFixed(2)}, 0.0) / 0.488, 2.25); c = mix(mix(vec3(0.8, 0.79, 0.76) * isik, vec3(0.011, 0.015, 0.028), gece) * (0.55 + 0.45 * smoothstep(0.35, 1.0, q)), c, smoothstep(0.985, 1.0, q)); }
      // camın tonu, kenar kararması ve ince parlama
      vec2 e = abs(vU); c *= vec3(0.78, 0.84, 0.92) * (1.0 - 0.45 * smoothstep(0.8, 1.0, max(e.x, e.y))); c += (0.05 * (1.0 - gece) + 0.001) * smoothstep(0.12, 0.0, abs(vU.x * 0.9 + vU.y * 0.35 + 0.45 * yan));
      gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });

// ================= İÇ MEKÂN =================
/** arac: jet.js'ten gelen { Orgu, KANOPI, GOVDE, nokta } */
export function kokpitKur({ Orgu, KANOPI: C, GOVDE: A, nokta }) {
  const grup = new THREE.Group(); grup.name = 'kokpit'; const saatler = new Saatler(), o = new Orgu(), ayna = new Orgu(), uv = ad => { const q = renk(ad); return () => q; };
  const pz = h => 4.945 + (PU - h) * 0.1, P = (x, h, d = 0) => V3(x, h, pz(h) + d);                      // panel düzlemi hafif geriye yatık
  const ust = x => 1.965 - 0.075 * Math.pow(Math.abs(x) / 0.35, 2.6);
  // gösterge paneli
  { const xs = Array.from({ length: 15 }, (_, i) => -0.35 + i * 0.05), hs = [1, 0.66, 0.33, 0]; o.izgara(hs.map(k => xs.map(x => P(x, kar(1.43, ust(x), k)))), { uv: (i, j) => panelUv(xs[j], kar(1.43, ust(xs[j]), hs[i])) }); }
  // siperlik: kumaş kaplı, panelin üstüne 6 cm taşar
  { const ss = [4.5, 4.62, 4.76, 4.88, 4.99], hc = [1.908, 1.926, 1.945, 1.957, 1.964], n = 18, W = s => Math.min(0.372, C.w(s) - 0.012), Y = (i, t) => { const s = ss[i], h = A.ust(s, Math.min(W(s), A.w(s) * 0.97)) + 0.012; return kar(hc[i], Math.min(h, hc[i] - 0.03), Math.pow(Math.abs(t), 2.8)); }, L = ss.map((s, i) => Array.from({ length: n + 1 }, (_, j) => { const t = j / n * 2 - 1; return V3(t * W(s), Y(i, t), s); }));
    o.izgara(L, { uv: uv('kumas') }); const alt = L[4].map(p => new THREE.Vector3(p.x * 0.985, p.y - 0.011, p.z + 0.003)); o.izgara([L[4], alt], { uv: uv('siyah') }); o.izgara([alt, L[3].map(p => new THREE.Vector3(p.x, p.y - 0.018, p.z))], { uv: uv('siyah') }); }
  for (const x of [-1, 1]) {
    // eşik, iç duvar, konsol, konsol yanı, taban
    const ss = [4.5, 4.65, 4.8, 5.0, 5.2, 5.4, 5.6, 5.8, 6.0, 6.12], sir = ss.map(s => { const w = C.w(s), dh = A.ust(s, w), e = sikis((s - 4.5) / 0.3); return [V3(x * (w + 0.004), dh + 0.01 * e, s), V3(x * (w - 0.03), kar(dh, Math.max(dh + 0.034, A.ust(s, w - 0.03) + 0.014), e), s), V3(x * Math.min(0.345, w - 0.035), Math.max(dh + 0.036 * e, s < 4.9 ? 0 : 1.931), s), V3(x * Math.min(0.34, w - 0.04), Math.min(1.9, dh), s), V3(x * Math.min(0.372, w - 0.01), 1.72, s)]; }), sr = ['cerceve', 'cerceve', 'acik', 'koyu'];
    for (let j = 0; j < 4; j++) o.izgara(sir.map(r => [r[j], r[j + 1]]), { uv: uv(sr[j]) });
    const ks = [4.96, 5.3, 5.64, 5.98]; o.izgara(ks.map(s => [V3(x * KON.x1, 1.722, s), V3(x * KON.x0, 1.705, s)]), { uv: (i, j) => konsolUv(x > 0, j ? KON.x0 : KON.x1, ks[i]) }); o.izgara([4.96, 5.98].map(s => [V3(x * KON.x0, 1.705, s), V3(x * KON.x0, 1.2, s)]), { uv: uv('koyu') });
    o.izgara([4.5, 6.0].map(s => [V3(x * 0.372, 1.2, s), V3(0, 1.2, s)]), { uv: uv('siyah') }); o.izgara([4.5, 4.98].map(s => [V3(x * Math.min(0.372, C.w(s) - 0.01), 1.725, s), V3(x * 0.33, 1.2, s)]), { uv: uv('siyah') }); o.yuz([V3(0, 1.2, 4.52), V3(x * 0.33, 1.2, 4.52), V3(x * 0.25, 1.89, 4.52), V3(0, 1.9, 4.52)], renk('siyah'));
    // konsol düğmeleri ve anahtarları
    for (let i = 0; i < 9; i++) { const s = 5.06 + ((i * 0.37) % 0.86), q = 0.215 + ((i * 0.61) % 0.12); if (x < 0 && s < 5.56) continue; o.boru(V3(x * q, 1.71, s), V3(x * q, 1.735, s), 0.011, 0.009, 7, renk(i % 3 ? 'siyah' : 'acik')); }
    for (let i = 0; i < 7; i++) { const s = 5.14 + i * 0.075; o.boru(V3(x * 0.355, 1.8, s), V3(x * 0.33, 1.81, s), 0.004, 0.006, 5, renk('metal')); } o.kutu(V3(x * 0.366, 1.8, 5.36), 0.016, 0.075, 0.56, renk('siyah'));
    // kanopi alt çerçevesi (kalın kenar) ve ön camın ince kenarı
    const kenar = (sl, t0, d, ad) => { const Q = sl.map(s => { const k = C.kesit(s), a = nokta(k, t0), b = nokta(k, 1); return [V3(x * (a[0] - 0.004), a[1], s), V3(x * (a[0] - d), a[1] - 0.006, s), V3(x * (b[0] - d - 0.006), b[1] + 0.03, s)]; }); o.izgara(Q, { uv: uv(ad) }); };
    kenar([5.17, 5.35, 5.55, 5.75, 5.95, 6.1], 0.885, 0.026, 'cerceve'); kenar([4.24, 4.4, 4.6, 4.8, 5.0, 5.08], 0.92, 0.012, 'cerceve');
    // ön cam yayı ve arka yay
    for (const [s0, s1, d, n] of [[5.1, 5.15, 0.02, 18], [6.02, 6.09, 0.03, 14]]) { const h = (s, e) => { const k = C.kesit(s); return Array.from({ length: n + 1 }, (_, j) => { const p = nokta(k, j / n); return V3(x * p[0] * (1 - e / 0.42), p[1] - e * Math.cos(j / n * PI / 2), s); }); }; o.izgara([h(s0, 0.004), h(s0, d), h(s1, d), h(s1, 0.004)], { uv: uv('cerceve') }); }
    // aynalar yayın üstünde
    { const k = C.kesit(5.1), p = nokta(k, 0.42), m = V3(x * (p[0] - 0.045), p[1] - 0.05, 5.155); o.kutu(m, 0.09, 0.043, 0.014, renk('siyah')); const kd = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; ayna.yuz(kd.map(([a, b]) => new THREE.Vector3(m.x + a * 0.041, m.y + b * 0.0175, m.z + 0.0095)), (q, i) => kd[i]); }
    // koltuk: yan levhalar, sarı-siyah kollar, baş desteği, raylar
    o.kutu(V3(x * 0.165, 1.46, 5.62), 0.02, 0.3, 0.56, renk('gri')); o.boru(V3(x * 0.165, 1.6, 5.38), V3(x * 0.165, 1.62, 5.5), 0.016, 0.016, 8, renk('sari')); o.boru(V3(x * 0.165, 1.62, 5.5), V3(x * 0.165, 1.61, 5.6), 0.016, 0.016, 8, renk('siyah')); o.boru(V3(x * 0.19, 1.3, 6.0), V3(x * 0.17, 2.3, 6.04), 0.03, 0.026, 7, renk('acik'));
    o.kutu(V3(x * 0.13, 2.12, 5.86), 0.05, 0.24, 0.12, renk('kumas')); o.boru(V3(x * 0.07, 1.25, 5.33), V3(x * 0.035, 1.36, 5.31), 0.011, 0.011, 6, renk('sari')); o.boru(V3(x * 0.035, 1.36, 5.31), V3(0, 1.37, 5.31), 0.011, 0.011, 6, renk('siyah'));
    // pedallar
    o.kutu(V3(x * 0.12, 1.38, 4.86), 0.1, 0.12, 0.02, renk('metal')); o.boru(V3(x * 0.12, 1.33, 4.86), V3(x * 0.12, 1.33, 4.6), 0.012, 0.012, 5, renk('gri'));
  }
  o.kutu(V3(0, 1.4, 5.62), 0.31, 0.12, 0.5, renk('yesil')); o.kutu(V3(0, 1.78, 5.95), 0.36, 0.72, 0.1, renk('kumas')); o.kutu(V3(0, 2.14, 5.93), 0.24, 0.24, 0.09, renk('siyah'));
  // arka perde duvarı
  { const k = C.kesit(6.09), n = 12, l = []; for (let j = -n; j <= n; j++) { const p = nokta(k, Math.abs(j) / n); l.push(V3(Math.sign(j) * p[0], p[1], 6.095)); } o.izgara([l, l.map(p => new THREE.Vector3(p.x * 0.9, V3(0, 1.6, 0).y, p.z))], { uv: uv('koyu') }); }
  // saat çerçeveleri, canlı saat yüzleri
  const yuzler = new Orgu(), YER = [['surat', -0.133, 1.876, 0.047], ['ufuk', 0, 1.876, 0.055], ['irtifa', 0.133, 1.876, 0.047], ['g', -0.133, 1.765, 0.045], ['pusula', 0, 1.756, 0.055], ['varyo', 0.133, 1.765, 0.045], ['devirSol', 0.278, 1.875, 0.036], ['devirSag', 0.278, 1.787, 0.036]];
  for (const [ad, x, h, r] of YER) {
    const n = 26, hal = (q, d) => Array.from({ length: n + 1 }, (_, j) => { const a = j / n * 2 * PI; return P(x + Math.sin(a) * q, h + Math.cos(a) * q, d); }); o.izgara([hal(r + 0.0075, 0.001), hal(r + 0.006, 0.008), hal(r + 0.001, 0.0095), hal(r, 0.004)], { uv: (i, j, bl) => renk(+bl < 2 ? 'gri' : 'siyah'), kapali: true, bolge: i => String(i) });
    const [cx, cy] = orta(ad), m = P(x, h, 0.004), k = [yuzler.kose(m, new THREE.Vector3(0, 0, 1), [cx / T, 1 - cy / T])]; for (let j = 0; j <= n; j++) { const a = j / n * 2 * PI; k.push(yuzler.kose(P(x + Math.sin(a) * r, h + Math.cos(a) * r, 0.004), new THREE.Vector3(0, 0, 1), [(cx + Math.sin(a) * R) / T, 1 - (cy - Math.cos(a) * R) / T])); } for (let j = 1; j <= n; j++) yuzler.i.push(k[0], k[j + 1], k[j]);
    if (r < 0.05 && x) for (const e of [-1, 1]) o.boru(P(x + e * r * 0.86, h - r * 0.86, 0.004), P(x + e * r * 0.86, h - r * 0.86, 0.014), 0.0055, 0.0045, 8, renk('acik'));
  }
  // nişangâh: gövde, iki direk, cam çerçevesi
  const cam = { a: 0.062, b: 2.03, u: 2.185, s0: 4.93, s1: 4.985 }; o.kutu(V3(0, 1.972, 4.875), 0.115, 0.05, 0.15, renk('siyah')); o.kutu(V3(0, 2.004, 4.86), 0.08, 0.024, 0.09, renk('koyu')); o.boru(V3(0, 2.0, 4.87), V3(0, 2.022, 4.875), 0.034, 0.03, 14, renk('mercek'));
  for (const e of [-1, 1]) { o.boru(V3(e * (cam.a + 0.004), 1.985, cam.s0 - 0.02), V3(e * (cam.a + 0.004), cam.b, cam.s0), 0.006, 0.0045, 6, renk('siyah')); o.boru(V3(e * (cam.a + 0.002), cam.b, cam.s0), V3(e * (cam.a - 0.004), cam.u, cam.s1), 0.0038, 0.003, 6, renk('siyah')); } o.boru(V3(-cam.a, cam.b, cam.s0), V3(cam.a, cam.b, cam.s0), 0.003, 0.003, 5, renk('siyah'));
  // yedek pusula (sağda), iniş takımı kolu, orta ayak
  { const m = V3(0.215, 1.988, 5.0); o.boru(V3(0.215, 1.94, 4.98), V3(0.215, 1.972, 4.99), 0.012, 0.012, 7, renk('siyah')); o.boru(new THREE.Vector3(m.x, m.y, m.z - 0.045), new THREE.Vector3(m.x, m.y, m.z + 0.012), 0.029, 0.031, 14, renk('siyah')); const [cx, cy] = orta('pusula'); yuzler.yuz(Array.from({ length: 18 }, (_, j) => { const a = -j / 18 * 2 * PI; return new THREE.Vector3(m.x + Math.sin(a) * 0.025, m.y + Math.cos(a) * 0.025, m.z + 0.0135); }), (p, j) => { const a = -j / 18 * 2 * PI; return [(cx + Math.sin(a) * R) / T, 1 - (cy - Math.cos(a) * R) / T]; }); }
  o.boru(P(-0.338, 1.74, 0), P(-0.338, 1.77, 0.075), 0.007, 0.006, 6, renk('metal')); o.boru(new THREE.Vector3(-0.35, P(0, 1.772).y, P(0, 1.772).z + 0.08), new THREE.Vector3(-0.326, P(0, 1.772).y, P(0, 1.772).z + 0.08), 0.019, 0.019, 14, renk('kirmizi'));
  o.kutu(V3(0, 1.36, 4.99), 0.2, 0.18, 0.1, renk('gri')); o.boru(V3(-0.17, 1.55, 5.72), V3(-0.25, 1.72, 5.6), 0.016, 0.016, 7, renk('yesil'));
  // kuşlukta görünen kablo ve boru
  o.boru(V3(0.33, 1.87, 5.2), V3(0.335, 1.87, 5.95), 0.008, 0.008, 5, renk('siyah'));

  const m = new THREE.MeshStandardMaterial({ map: duranDoku(), roughness: 0.82, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.75 }); m.name = 'kokpit';
  // iç aydınlatma: geceleyin kırmızımsı sel ışığı ve yazıların parlaması
  // yalnızca siperliğin altı aydınlanır: çerçeve, ayna kutusu ve nişangâh karanlık kalır
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n varying float vYer;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vYer = position.y;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n varying float vYer;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n { float yz = smoothstep(0.3, 0.62, min(diffuseColor.r, diffuseColor.g)), alt = 1.0 - smoothstep(${(1.9 - H0).toFixed(3)}, ${(1.945 - H0).toFixed(3)}, vYer); totalEmissiveRadiance += (diffuseColor.rgb * vec3(1.0, 0.42, 0.26) * 0.24 + vec3(1.0, 0.55, 0.3) * yz * 0.2) * evren[3] * alt; }`); };
  const ek = (g, mt, ad, sira = 0) => { const a = new THREE.Mesh(g, mt); a.name = ad; a.renderOrder = sira; a.frustumCulled = false; grup.add(a); return a; };
  ek(o.geometri(false), m, 'kabin').matrixAutoUpdate = false; const yuzM = new THREE.MeshBasicMaterial({ map: saatler.doku }); ek(yuzler.geometri(false), yuzM, 'saatler').matrixAutoUpdate = false; ek(ayna.geometri(false), aynaMalzeme(), 'aynalar').matrixAutoUpdate = false;
  // kumanda kolu (taban mili çevresinde) ve gaz kolları
  const kol = new Orgu(), K0 = new THREE.Vector3(); kol.boru(K0, new THREE.Vector3(0, 0.26, 0.02), 0.014, 0.012, 9, renk('metal')); kol.boru(new THREE.Vector3(0, 0.0, 0), new THREE.Vector3(0, 0.05, 0), 0.045, 0.022, 10, renk('kumas')); kol.boru(new THREE.Vector3(0, 0.25, 0.02), new THREE.Vector3(0, 0.33, 0.012), 0.018, 0.021, 10, renk('siyah')); kol.boru(new THREE.Vector3(0, 0.33, 0.012), new THREE.Vector3(0, 0.385, -0.006), 0.021, 0.024, 10, renk('siyah')); kol.boru(new THREE.Vector3(0, 0.385, -0.006), new THREE.Vector3(0, 0.392, -0.008), 0.02, 0.012, 10, renk('koyu')); kol.boru(new THREE.Vector3(-0.011, 0.386, 0.008), new THREE.Vector3(-0.011, 0.4, 0.008), 0.006, 0.006, 8, renk('kirmizi')); kol.boru(new THREE.Vector3(0.01, 0.386, -0.004), new THREE.Vector3(0.01, 0.4, -0.006), 0.007, 0.005, 8, renk('acik')); kol.kutu(new THREE.Vector3(0, 0.35, -0.026), 0.012, 0.03, 0.014, renk('kirmizi'));
  const kolAg = ek(kol.geometri(false), m, 'kol'); kolAg.position.copy(V3(0, 1.3, 5.24));
  const gaz = new Orgu(); for (const [i, x] of [[0, 0.262], [1, 0.31]]) { const X = -x; gaz.boru(new THREE.Vector3(X, 0, 0), new THREE.Vector3(X, 0.1, 0), 0.006, 0.006, 6, renk('metal')); gaz.boru(new THREE.Vector3(X - 0.021, 0.108, 0), new THREE.Vector3(X + 0.021, 0.108, 0), 0.02, 0.02, 12, renk(i ? 'siyah' : 'siyah')); gaz.boru(new THREE.Vector3(X + 0.0205, 0.108, 0), new THREE.Vector3(X + 0.0225, 0.108, 0), 0.013, 0.013, 10, renk(i ? 'acik' : 'kirmizi')); }
  const gazAg = ek(gaz.geometri(false), m, 'gaz'); gazAg.position.copy(V3(0, 1.69, 5.32));
  // nişangâh camı: halka toplamalı yansır
  { const [cx, cy] = orta('nisan'), g = new Orgu(), q = (a, b) => [(cx + a * 62) / T, 1 - (cy - b * 78) / T]; const k = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; g.yuz(k.map(([a, b]) => V3(a * (cam.a - 0.002), b > 0 ? cam.u : cam.b, b > 0 ? cam.s1 : cam.s0)), (p, i) => q(...k[i]));
    ek(g.geometri(false), new THREE.MeshBasicMaterial({ map: saatler.doku, color: '#ffffff', transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }), 'nisangah', 28).matrixAutoUpdate = false; }
  // camların içten görünen ince parıltısı
  { const p = [], c = [], ix = [], ss = [4.24, 4.5, 4.8, 5.06, 5.12, 5.4, 5.7, 6.02], n = 12; for (const x of [-1, 1]) { const b = p.length / 3; ss.forEach((s, i) => { const k = C.kesit(s); for (let j = 0; j <= n; j++) { const q = nokta(k, j / n * 0.92); p.push(...V3(x * Math.max(0, q[0] - 0.003), q[1] - 0.003, s).toArray()); const ke = Math.max(Math.pow(j / n, 6) * 0.1, i === 3 || i === 4 ? 0.035 : 0, i > 4 ? 0.018 + 0.03 * Math.pow(Math.max(0, Math.sin(j / n * 9 + i * 0.5)), 8) : 0.008); c.push(0.86, 0.92, 1, ke); } }); for (let i = 0; i < ss.length - 1; i++) for (let j = 0; j < n; j++) { if (i === 3) continue; const a = b + i * (n + 1) + j; ix.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); g.setIndex(ix); const a = ek(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }), 'ic-cam', 27); a.matrixAutoUpdate = false; a.userData.m = a.material; }
  const icCam = grup.children[grup.children.length - 1];
  let ucgen = 0; grup.traverse(a => { if (a.isMesh) ucgen += a.geometry.index.count / 3; }); grup.userData.ucgen = ucgen; grup.userData.ag = grup.children.length;

  function guncelle(d, dt, y) {
    saatler.guncelle(d, dt); const gece = evren[3]; yuzM.color.setScalar(kar(0.8, 0.42, gece)); icCam.material.opacity = kar(1, 0.25, gece);
    kolAg.rotation.set(y.burun * 0.17, 0, -y.yatis * 0.2); const h = sikis(d.gaz) * 0.13 + (d.artYakici > 0.05 ? 0.035 : 0); gazAg.position.z += (V3(0, 0, 5.34).z - h - gazAg.position.z) * Math.min(1, dt * 8);
  }
  return { grup, guncelle };
}
