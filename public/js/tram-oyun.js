// Tramvaya binme: durakta kapıdan biniş, içeride gezinme ve oturma, durakta iniş; raydaki yürüyeni uyarma ve kenara itme. Sözleşme binek.js başındadır.
// Hareket tram-tarife.js'ten, içerideki yürüyüş yaya.js'ten (tram-plan.js bağıyla), görünüş tram-ic.js'ten gelir.
import * as THREE from 'three';
import { Yaya } from './yaya.js'; import { YON, YARIM, gelis } from './tram-tarife.js'; import { TramIc, bolumDonus, icGeoAdim } from './tram-ic.js'; import { ondenDerle, nefes } from './arac.js';
import { TABAN, GOZ_OTUR, KOLTUK, KAPILAR, KUTU, EN, Yol, cikisYolu, dunya, icYaya, gecis, pusula, kapiYani, enYakinKapi, icKapi, inisler, yakinKoltuk, yolcular } from './tram-plan.js';

const ACIK = 0.85, BIN_UZAK = 2.6, GOZ = 1.66, sin = (v, a, b) => Math.min(b, Math.max(a, v)), P = [0, 0, 0], L = [0, 0, 0], Q = new THREE.Quaternion(), QB = new THREE.Quaternion(), E = new THREE.Euler();
const sure = s => { s = Math.max(1, Math.round(s / 5) * 5); const d = Math.floor(s / 60), k = s % 60; return `${d ? d + ' dk' : ''}${d && k ? ' ' : ''}${k ? k + ' sn' : ''}`; };

export function tramKur(o) { return o.trafik?.tram?.t.length ? new TramKaynak(o, o.trafik.tram) : null; }

class TramKaynak {
  constructor(o, tram) {
    this.o = o; this.tram = tram; this.ic = null; this.binek = null; this.zilBek = this.itBek = 0; this.kutu = []; this.liste = []; this.durak = [];
    // tramvay yürüyen için katıdır: yakındakilerin bölümleri de çarpışma kutularına eklenir
    const eski = o.yaya.kutular; o.yaya.kutular = (x, z) => { const a = eski(x, z); if (!this.kutu.length) return a; const l = this.liste; l.length = 0; for (const k of a) l.push(k); for (const k of this.kutu) l.push(k); return l; };
    this.kutuDepo = Array.from({ length: 15 }, () => ({ x: 0, z: 0, a: EN, b: 0, h: 0, y0: 0, cs: 1, sn: 0 }));
    for (const h of tram.hat) for (const d of h.durak) { const a = h.nokta(d.s, [0, 0, 0]), b = h.nokta(d.s + 1, [0, 0, 0]), l = Math.hypot(b[0] - a[0], b[2] - a[2]); this.durak.push({ h, d, x: a[0], z: a[2], dx: (b[0] - a[0]) / l, dz: (b[2] - a[2]) / l }); }
    tram.icYok = () => this.ic?.birak(); if (o.cizer?.compileAsync) this._hazirla().catch(h => console.warn('tramvay içi:', h));
  }
  /** İç mekân yürüyüşün başında arka planda kurulur: geometri bölüm bölüm, gölgelendiriciler sürücünün kendi iş parçacıklarında. Oyun ne yürüyüşe başlarken ne tramvaya binerken durur */
  async _hazirla() {
    const geo = []; for (const cam of [false, true]) { const a = icGeoAdim(cam); let s; while (!(s = a.next()).done) await nefes(); geo.push(s.value); await nefes(); } if (this.ic) return;
    const ic = new TramIc(this.tram, this.o.isle, geo); await ondenDerle(ic.grup, this.o); if (!this.ic) { this.ic = ic; this.o.sahne.add(ic.grup); }
  }
  /** Hazırlık bitmeden binilirse hemen kurulur */
  _ic() { if (!this.ic) { this.ic = new TramIc(this.tram, this.o.isle); this.o.sahne.add(this.ic.grup); } return this.ic; }
  /** Yürürken her karede, kameradan önce */
  guncelle(dt) {
    const y = this.o.yaya, T = this.tram; T.adim(dt); this.zilBek -= dt; this.itBek -= dt; this.kutu.length = 0; let ici = this.binek?.t || null, en = 16;
    if (!this.binek) for (const t of T.t) { const u = Math.hypot(t.x - y.x, t.z - y.z); if (u > 60) continue; this._yaninda(t, dt); if (t.kapi > 0 && u < en) { en = u; ici = t; } }
    if (this.binek) this.binek._ic(); else if (ici && (this.ic || !this.o.cizer?.compileAsync)) { const i = this._ic(); i.goster(ici); i.guncelle(ici); } else this.ic?.birak();
  }
  /** Yakındaki tramvay: katı kutular, raydaki yürüyene çan, değerse kenara itme */
  _yaninda(t) {
    const y = this.o.yaya; for (let k = 0; k < 5 && this.kutu.length < 15; k++) { const q = this.kutuDepo[this.kutu.length], j = k * 5, a = t.b[j + 3], [yb, o] = KUTU[k]; q.sn = Math.sin(a); q.cs = Math.cos(a); q.x = t.b[j] + q.sn * o; q.z = t.b[j + 2] + q.cs * o; q.b = yb; q.y0 = t.b[j + 1]; q.h = q.y0 + 3.5; this.kutu.push(q);
      if (t.v > 0.3 && y.y < q.h && y.y + 1.7 > q.y0 - 0.5) { const dx = y.x - q.x, dz = y.z - q.z, u = dx * q.cs - dz * q.sn, v = dx * q.sn + dz * q.cs; const A = EN + y.yaricap, B = yb + y.yaricap; if (Math.abs(v) < B && Math.abs(u) < A) { const s = Math.sign(u) || 1, on = (k === 0 && t.yon > 0 || k === 4 && t.yon < 0) && v * t.yon > 0 && B - Math.abs(v) < 1.2;
        // önden: tramvayın önünde sürüklenir ve yana savrulur; yandan: kenara itilir
        if (on) { const d = t.yon * (B + 0.02) - v; y.x += q.sn * d; y.z += q.cs * d; if (this.itBek < 0.35) { this.itBek = 0.7; const w = t.yon * t.v * 0.9; y.savrul(q.cs * s * 5 + q.sn * w, 0.6, -q.sn * s * 5 + q.cs * w); } } else { const d = s * (A + 0.02) - u; y.x += q.cs * d; y.z -= q.sn * d; if (this.itBek < 0) { this.itBek = 0.7; y.savrul(q.cs * s * 2.2, 0.5, -q.sn * s * 2.2); } } } } }
    if (t.v < 0.3 || y.y > t.y + 3) return; const h = t.h; for (let u = 0.5; u < 6 + t.v * 3; u += 1.5) { h.nokta(t.s + u, P); const dx = y.x - P[0], dz = y.z - P[2]; if (dx * dx + dz * dz > 3.2) continue;
      if (this.zilBek < 0) { this.zilBek = 1.1; this.o.ses.sehir?.cal('tram-zil', sin(1.2 - u / 50, 0.3, 1)); } if (u < 1 + t.v * 0.5 && this.itBek < 0) { h.nokta(t.s + u + 1, L); const ex = L[0] - P[0], ez = L[2] - P[2], l = Math.hypot(ex, ez) || 1, s = ex * dz - ez * dx > 0 ? 1 : -1; this.itBek = 0.7; y.savrul(-ez / l * s * 4.6, 0.6, ex / l * s * 4.6); } return; }
  }
  yakin(y) {
    if (this.binek) return null; let en = null, tr = null; for (const t of this.tram.t) { if (t.kapi < ACIK || Math.abs(t.x - y.x) > 22 || Math.abs(t.z - y.z) > 22 || Math.abs(t.y - y.y) > 2.5) continue; const e = enYakinKapi(t, y.x, y.z); if (e.uzak < BIN_UZAK && (!en || e.uzak < en.uzak)) { en = e; tr = t; } } if (!en) return null;
    return { ad: 'Tramvaya bin', uzak: en.uzak, bin: () => { if (tr.kapi < ACIK) return null; const k = KAPILAR[en.kapi]; return new TramBinek(this, tr, { bol: k.bol, lx: kapiYani(tr) * 0.45, lz: k.z, bas: y.bas - Math.PI + tr.b[k.bol * 5 + 3], egim: y.egim }).gir(y.goz, en.kapi); } };
  }
  /** Durakta beklerken: durağın adı ve gelecek tramvaylar */
  ust() {
    if (this.binek) return ''; const y = this.o.yaya, T = this.tram; let en = 15, d0 = null; for (const q of this.durak) { const X = y.x - q.x, Z = y.z - q.z; if (Math.abs(X) > 34 || Math.abs(Z) > 34) continue; const u = Math.max(0, Math.abs(X * q.dx + Z * q.dz) - YARIM), v = q.dx * Z - q.dz * X, d = Math.hypot(u, v - 2.5); if (d < en - 0.3) { en = d; d0 = q; } } if (!d0) return '';
    let s = `${d0.d.ad} durağı`; for (const q of this.durak) { if (q.d.ad !== d0.d.ad || Math.hypot(q.x - d0.x, q.z - d0.z) > 3 || q.dx * d0.dx + q.dz * d0.dz < 0) continue; const g = gelis(q.h, q.d.no, T.zaman); s += `\n${YON[q.h.ad][q.d.s >= q.h.tepe - 1 ? 1 : 0]} tramvayı ${g > 0 ? sure(g) + ' sonra' : 'durakta'}`; } return s;
  }
  geri(k) {
    if (k?.tur !== 'tram') return null; const t = this.tram.t[k.no], s = v => Number.isFinite(v); if (!t || !(k.bol >= 0 && k.bol < 5) || !s(k.lx) || !s(k.lz)) return null;
    if (s(k.zaman) && (this.o.odaSaat?.() ?? null) === null) { this.tram.zaman = k.zaman; this.tram._yerles(0); } return new TramBinek(this, t, k);
  }
  /** Odadaki bir yolcunun yeri: tramvay no, bölüm ve bölüm içindeki yeri → { x, y, z, bas } (bas: bölümün baktığı pusula yönü, rad) */
  yer(no, bol, lx, lz, c) { return this.tram.yer(no, bol, lx, lz, c); }
}

const DUR = { ileri: 0, yan: 0, zipla: false };
class TramBinek {
  constructor(kaynak, t, k) {
    this.tur = 'tram'; this.k = kaynak; this.t = t; kaynak.binek = this; const y = this.yu = icYaya(Yaya, k.bol | 0, k.lx, k.lz, yolcular(t.no)); y.bas = Number.isFinite(k.bas) ? k.bas : 0; y.egim = sin(+k.egim || 0, -1.4, 1.4); y.adimAt = () => kaynak.o.ses.adim(false, true);
    this.koltuk = KOLTUK[k.koltuk] && KOLTUK[k.koltuk].bol === y.bol ? k.koltuk : -1; this.otur = this.koltuk >= 0 ? 1 : 0; this.zip = true; this.x = this.y = this.z = this.bas = this.surat = 0; this.neden = 'Durakta inebilirsin'; this.gosterge = null; this.hiz = t.v; this.kapi = t.kapi; this.viraj = 0; this.ivme = this.yanal = this.zaman = 0; this.anons = -1;
    this.yol = this.cik = null; this.yolT = this.yolSure = 1; this.cikti = false; this.goz = [0, 0, 0];   // yol: binerken ve inerken gözün kapıdan geçişi (yolT 0-1); cik: inilecek yer
    this.parcalar = kaynak._ic().parca; this.sakin = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 1; this._yer(); this._ic();
  }
  get dugme() { return this.t.kapi >= ACIK && !this.cik ? 'Tramvaydan in' : ''; }
  _ic() { this.k.ic.goster(this.t); this.k.ic.guncelle(this.t, this.ivme * this.t.yon, this.yanal * this.t.yon); }
  _yer() { const y = this.yu; dunya(this.t, y.bol, -y.x, TABAN, -y.z, P); this.x = P[0]; this.y = P[1]; this.z = P[2]; this.bas = pusula(this.t, y); this.surat = this.t.v + (y.surat || 0); }
  /** Dışarıdaki göz yerinden kapıya, oradan içeriye yürünür */
  gir(g, kapi) {
    const t = this.t, y = this.yu, s = kapiYani(t), q = KAPILAR[kapi], e = dunya(t, q.bol, s * 1.55, TABAN + GOZ, q.z), i = dunya(t, y.bol, -y.x, TABAN + GOZ, -y.z);
    this.yol = new Yol([[g.x, g.y, g.z], [e[0], g.y + (e[1] - g.y) * 0.35, e[2]], i]); this.yolT = 0; this.yolSure = sin(this.yol.boy / 2.4, 0.5, 1.4); return this;
  }
  adim(dt, g) {
    const t = this.t, y = this.yu, cal = (a, s) => this.k.o.ses.sehir?.cal(a, s), oh = this.hiz, ok = this.kapi; y.bak(g.bakX, g.bakY);
    if (this.yolT < 1) { const o = this.yolT; this.yolT = Math.min(1, o + dt / this.yolSure); for (const e of [0.3, 0.7]) if (o < e && this.yolT >= e) this.k.o.ses.adim(false, true); }
    if (this.cik) { const c = this.cik, u = this.yolT, e = u * u * (3 - 2 * u); y.bas = c.b0 + c.don * e; y.egim = c.e0 * (1 - e); if (u >= 1) this.cikti = true; g = DUR; }   // inerken yüz yavaşça dışarı döner
    const basti = g.zipla && !this.zip; this.zip = !!g.zipla;
    if (this.koltuk >= 0) { if (basti || Math.hypot(g.ileri, g.yan) > 0.3) { this.koltuk = -1; y.vx = y.vz = 0; } }
    else if (basti) { const k = yakinKoltuk(y); if (k >= 0) { this.koltuk = this.son = k; const d = -KOLTUK[k].a - y.bas; this.don = Math.atan2(Math.sin(d), Math.cos(d)); } }
    if (this.koltuk >= 0) { y.vx = y.vz = y.surat = 0; this.otur = Math.min(1, this.otur + dt * 1.7); if (this.don) { const d = this.don * (1 - Math.exp(-dt * 5)); y.bas += d; this.don -= d; if (Math.abs(this.don) < 1e-3) this.don = 0; } }
    else { this.otur = Math.max(0, this.otur - dt * 1.9); this.don = 0; if (!this.cik) { y.adim(dt, { ileri: g.ileri, yan: g.yan, kos: false, zipla: false }); gecis(t, y); } }
    // ses bunları okur; kapı ve anons sesleri
    this.hiz = t.v; this.kapi = t.kapi; const e = t.h.egri[Math.round((t.s - YARIM) / t.h.adim)] || 0; this.viraj = sin(Math.abs(e) * 30, 0, 1); if (ok === 0 && t.kapi > 0) cal('tram-kapi-ac', 1); if (ok === 1 && t.kapi < 1) cal('tram-kapi-kapa', 1); if (t.durak < 0 && t.v > 3 && this.anons !== t.sonra) { cal('anons', 0.8); this.anons = t.sonra; }
    // hafif sallanma: kalkışta geri, frende öne, virajda dışa. Bölüm ekseninde: tramvay geri uçtan gidiyorsa (yon -1) işaret döner
    const f = 1 - Math.exp(-dt * 2.5); this.ivme += (sin((t.v - oh) / Math.max(dt, 1e-3), -1.5, 1.5) - this.ivme) * f; this.yanal += (sin(t.v * t.v * e, -1.2, 1.2) - this.yanal) * f; this.zaman += dt * (0.4 + t.v * 0.12); this._yer();
  }
  /** Gözün dünyadaki yeri: ayakta, otururken ya da arasında; giderken çok hafif sallanır */
  _goz() { const t = this.t, y = this.yu, g = y.goz, s = this.otur * this.otur * (3 - 2 * this.otur), q = KOLTUK[this.koltuk >= 0 ? this.koltuk : this.son ?? 0], a = this.sakin * sin(t.v / 9, 0, 1), z = this.zaman, sx = Math.sin(z * 2.1) * 0.006 * a, sy = (Math.sin(z * 7.3) + Math.sin(z * 4.9)) * 0.0016 * a; return dunya(t, y.bol, -g.x + (q.x + g.x) * s + sx, g.y + (TABAN + GOZ_OTUR - g.y) * s + sy, -g.z + (q.z - 0.04 * Math.cos(q.a) + g.z) * s, this.goz); }
  kamera(dt, kam) {
    const t = this.t, y = this.yu, a = this.sakin * sin(t.v / 9, 0, 1), z = this.zaman, G = this.goz, p = kam.position; void dt; if (!this.cik) this._goz();
    if (this.yolT < 1 || this.cik) { const u = this.yolT, e = u * u * (3 - 2 * u); this.yol.nokta(e, L); if (this.cik) p.set(L[0], L[1], L[2]); else { const n = this.yol.n.at(-1); p.set(L[0] + (G[0] - n[0]) * e, L[1] + (G[1] - n[1]) * e, L[2] + (G[2] - n[2]) * e); } } else p.set(G[0], G[1], G[2]);   // binerken içeride atılan adım da eklenir
    // bölümün dönüşü, sallanma, bakış
    bolumDonus(t, y.bol, QB); QB.multiply(Q.setFromEuler(E.set(this.sakin * this.ivme * t.yon * -0.008, 0, this.sakin * (this.yanal * t.yon * 0.012 + Math.sin(z * 1.7) * 0.0016 * a), 'YXZ'))); kam.quaternion.copy(QB).multiply(Q.setFromEuler(E.set(y.egim, Math.PI - y.bas, 0, 'YXZ')));
    const w = this.cik ? this.yolT : this.yolT < 1 ? 1 - this.yolT : 0; if (w > 0) kam.quaternion.slerp(Q.setFromEuler(E.set(y.egim, -pusula(t, y), 0, 'YXZ')), w); return { fov: 68, yakin: 0.07 };   // kapıda dışarının düzlüğüyle buluşur
  }
  /** İlk çağrı iniş yürüyüşünü başlatır ve null döner; yürüyüş bitince (cikti) inilen yeri verir */
  in() {
    const t = this.t, y = this.yu, D = this.k.o.yaya, K = this.k; if (this.cik) return this.cikti ? this.cik : null; if (t.kapi < ACIK) return null; const e = icKapi(t, y.bol, -y.x, -y.z), boy = this.koltuk >= 0 ? GOZ_OTUR : GOZ;
    K.binek = null; K.kutu.length = 0; K._yaninda(t); K.binek = this; let yer = null; for (const kapi of [e.kapi, ...KAPILAR.keys()]) { for (const [x, z] of inisler(t, kapi)) if (!D._dolu(x, z, 0.38)) { yer = [x, z, kapi]; break; } if (yer) break; }   // indiği yer tramvayın kendisine de çarpmasın
    yer ||= [...D.bosNokta(...inisler(t, e.kapi)[0], 8), e.kapi]; K.kutu.length = 0; const [x, z, kapi] = yer, n = cikisYolu(t, y.bol, -y.x, -y.z, kapi), s = n.at(-1); n.forEach((q, i) => { q[1] += i ? GOZ : boy; }); n[0] = [...this._goz()]; n.push([x, D.zemin(x, z) + GOZ, z]);
    const bas = Math.atan2(x - s[0], -(z - s[2])), d = bas - pusula(t, y), don = Math.atan2(Math.sin(d), Math.cos(d)); this.cik = { x, z, bas, b0: y.bas, e0: y.egim, don }; this.koltuk = -1; this.yol = new Yol(n); this.yolT = 0; this.yolSure = Math.min(sin(Math.max(this.yol.boy / 2.4, Math.abs(don) / 2), 0.7, 2.6), Math.max(0.7, t.bek - 0.4)); this.neden = ''; return null;   // süre: tramvay kalkmadan inmiş olur
  }
  bitir() { this.k.binek = null; }
  ust() { const t = this.t, D = t.h.durak; return t.durak >= 0 ? `${D[t.durak].ad} durağı` : `Sonraki durak: ${(D[t.sonra] || D[0]).ad}`; }
  sakla() { const y = this.yu; return { tur: 'tram', no: this.t.no, bol: y.bol, lx: -y.x, lz: -y.z, bas: y.bas, egim: y.egim, koltuk: this.koltuk, zaman: this.k.tram.zaman }; }
  ag() { const y = this.yu, a = this._ag ||= { tur: 'tram', no: 0, bol: 0, lx: 0, lz: 0 }, k = this.koltuk >= 0 ? KOLTUK[this.koltuk] : null; a.no = this.t.no; a.bol = y.bol; a.lx = k ? k.x : -y.x; a.lz = k ? k.z : -y.z; return a; }
}
