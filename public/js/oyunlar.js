// Birlikte oynanan oyunlar: araba yarışı (odada ya da tek başına süreye karşı) ve saklambaç. Yalnız kurallar; sahne ve DOM bilmez, testler doğrudan çağırır. Görünen yanı oyunlar-sahne.js'tedir.
// Odada hakem yoktur: herkes aynı iletileri alır, süre oda saatindendir (ms). Geçilen kapıyı süren, yakalamayı ebe bildirir.
import { YAPILAR } from './yapi-liste.js'; import { xz } from './cografya.js';
export const KAPI_ARA = 210, SAY = 20000, SAY_TEK = 5000, SON_SURE = 90000, SAKLAN = 40000, ARAMA = 240000, ALAN = 130, YAKALA = 2.1;
const yer = ad => { const y = YAPILAR.find(q => q.ad === ad); return xz(y.enlem, y.boylam); }, TEPE = yer('alaeddin'), tepe = (aci, r) => [TEPE[0] + Math.sin(aci * Math.PI / 180) * r, TEPE[1] - Math.cos(aci * Math.PI / 180) * r], TUR = [tepe(130, 168), tepe(60, 150), tepe(0, 150), tepe(317, 158), tepe(270, 188), tepe(206, 296)];
/** Parkurlar: uğranacak yerler ana yola oturtulur, arası yol ağından bulunur. Sıra değişmez: odada numarası gider */
export const PARKUR = [
  { ad: 'tepe', isim: 'Alaeddin turu', not: 'Tepenin çevresinde iki tur', yer: [tepe(200, 291), ...TUR, ...TUR] },
  { ad: 'kule', isim: 'Kule Site - Alaeddin', not: 'Kule Site’den tepeye', yer: [yer('kulesite'), tepe(0, 150), tepe(270, 188), tepe(200, 291)] },
  { ad: 'karatay', isim: 'Karatay turu', not: 'Belediyeden Mevlana önünden Spor Merkezi’ne', yer: ['karatay', 'mevlana', 'mkm', 'spor'].map(yer) },
  { ad: 'stad', isim: 'Otogar - Stadyum', not: 'Otogardan stadyuma', yer: ['otogar', 'stadyum'].map(yer) },
  { ad: 'gar', isim: 'Gar ve Kule Site', not: 'Tepeden gara, oradan Kule Site’ye', yer: [tepe(200, 291), yer('gar'), yer('kombassan'), yer('kulesite')] }
];
/** Saklambaç yerleri. Türbe ve hazire çevresi bilerek yoktur */
export const SAKLA_YER = [['karatay', 'Karatay Belediyesi'], ['alaeddin', 'Alaeddin Tepesi'], ['kulesite', 'Kule Site'], ['gar', 'Konya Garı'], ['kelebekpark', 'Kelebekler Vadisi']].map(([ad, isim]) => ({ ad, isim, x: yer(ad)[0], z: yer(ad)[1] })); { const t = SAKLA_YER.find(y => y.ad === 'alaeddin'); [t.x, t.z] = tepe(235, 120); }
const u2 = (a, b, c, d) => Math.hypot(a - c, b - d);
export const sureYazi = ms => { const s = Math.max(0, ms) / 1000, d = Math.floor(s / 60); return `${d}.${(Math.floor((s - d * 60) * 10) / 10).toFixed(1).padStart(4, '0').replace('.', ',')}`; }, dkYazi = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}.${String(s % 60).padStart(2, '0')}`; };

/** Parkurun yolu ve kapıları: { n: [x, z, …], L, boy, kapi: [{ x, z, dx, dz, gen, s, i }] } ya da null. bul: YolBul */
export function parkurKur(p, bul) {
  if (p.kurulu) return p.kurulu; const ana = p.yer.map(([x, z]) => { let b = null, en = 600; for (const o of bul.yol) { if (o.s > 2) continue; const n = o.n; for (let i = 0; i < n.length; i += 3) { const u = u2(n[i], n[i + 2], x, z); if (u < en) { en = u; b = [n[i], n[i + 2]]; } } } return b; }); if (ana.includes(null)) return null;
  const n = []; for (let i = 1; i < ana.length; i++) { const y = bul.bul(...ana[i - 1], ...ana[i]); if (!y) return null; for (let k = 0; k < y.n.length; k += 2) if (!n.length || u2(y.n[k], y.n[k + 1], n.at(-2), n.at(-1)) > 0.3) n.push(y.n[k], y.n[k + 1]); }
  const L = [0]; for (let i = 2; i < n.length; i += 2) L.push(L.at(-1) + u2(n[i], n[i + 1], n[i - 2], n[i - 1])); const boy = L.at(-1), adet = Math.max(2, Math.round((boy - 40) / KAPI_ARA)), P = { n, L, boy, kapi: [] };
  for (let k = 1; k <= adet; k++) { const s = 40 + (boy - 40) * k / adet - (k === adet ? 2 : 0), q = yolda(P, s), o = bul.yakin(q.x, q.z, 30); P.kapi.push({ ...q, s, gen: o ? o.o.gen : 10 }); } return p.kurulu = P;
}
/** Yolun s. metresi: { x, z, dx, dz, i } */
export function yolda(P, s) { let i = 1; while (i < P.L.length - 1 && P.L[i] < s) i++; const n = P.n, a = i * 2 - 2, l = P.L[i] - P.L[i - 1] || 1, t = Math.min(1, Math.max(0, (s - P.L[i - 1]) / l)), dx = (n[a + 2] - n[a]) / l, dz = (n[a + 3] - n[a + 1]) / l; return { x: n[a] + (n[a + 2] - n[a]) * t, z: n[a + 1] + (n[a + 3] - n[a + 1]) * t, dx, dz, i }; }
/** Başlangıç yeri: ikişerli sıra, odadaki numaraya göre */
export function gridYeri(P, sira) { const q = yolda(P, 30 - (sira >> 1) * 8), yan = sira % 2 ? 1.7 : -1.7; return { x: q.x - q.dz * yan, z: q.z + q.dx * yan, bas: Math.atan2(q.dx, -q.dz) }; }

export class Oyunlar {
  /** o: { no() → odadaki numaram (yalnızken 0), ad(no), kisiler() → [{ no, x, y, z, binek, sakli, … }], ben() → { x, y, z, arac } | null, yolla(veri), saat() → ms, odada(), bul() → YolBul, soyle(metin, sn), ses(ad), yerles(kip, veri), hazir() → araba yüklendi (tek başına sayım bunu bekler), birak(), oku(ad), yaz(ad, deger), rast() } */
  constructor(o) { this.o = o; this.g = null; this.sira = 0; this.sonuc = null; this.kare = 0; }
  get acik() { return !!this.g; }
  get icinde() { return !!this.g?.ben; }
  get tur() { return this.icinde ? this.g.tur : null; }
  // ---------------------------------------------------------------- açma, katılma, bırakma
  /** Yarış açar: odadaysa çağrı gider, değilse tek başına */
  yaris(r) { const P = PARKUR[r] && parkurKur(PARKUR[r], this.o.bul()); if (this.g || !P) return false; const oda = this.o.odada(), t0 = this.o.saat() + (oda ? SAY : SAY_TEK); this._ac({ id: this._id(), tur: 'yaris', r, P, t0, kuran: this.o.no(), tek: !oda }); if (oda) this.o.yolla({ k: 'yaris', id: this.g.id, r, t0: Math.round(t0) }); this.katil(); return true; }
  sakla(y) { if (this.g || !SAKLA_YER[y] || !this.o.odada()) return false; const t0 = this.o.saat() + SAY; this._ac({ id: this._id(), tur: 'saklambac', y, yer: SAKLA_YER[y], t0, kuran: this.o.no() }); this.o.yolla({ k: 'sakla', id: this.g.id, y, t0: Math.round(t0) }); this.katil(); return true; }
  katil() { const g = this.g; if (!g || g.ben || g.durum !== 'cagri') return false; g.ben = this._ekle(this.o.no()); if (!g.tek) this.o.yolla({ k: 'gel', id: g.id }); this.o.yerles(g.tur, g.tur === 'yaris' ? gridYeri(g.P, Math.max(0, this.o.no() - 1)) : g.yer); return true; }
  /** Oyuncu bırakır; açan kişi çağrı sırasında bırakırsa oyun kapanır */
  birak() { const g = this.g; if (!g) return; const kapat = g.kuran === this.o.no() && g.durum === 'cagri'; if (!g.tek) this.o.yolla({ k: kapat ? 'dur' : 'git', id: g.id }); this._kapat(); }
  /** Odadan çıkınca ya da oyun modu değişince: ileti gitmeden biter */
  temizle() { if (this.g) this._kapat(); }
  _id() { return ((this.o.no() || 0) * 1000 + ++this.sira % 1000) >>> 0; }
  _ac(g) { this.sonuc = null; this.g = Object.assign(g, { durum: 'cagri', k: new Map(), ben: null, ebe: 0, son: 0, say: 0, disT: 0 }); }
  _ekle(no) { const g = this.g; let k = g.k.get(no); if (!k) g.k.set(no, k = { no, n: 0, an: 0, sure: 0, yakalandi: false }); return k; }
  _kapat() { const g = this.g, ic = g.ben; this.g = null; if (ic) this.o.birak?.(g.tur); }
  // ---------------------------------------------------------------- odadan gelenler
  gelen(no, v) {
    if (!v || typeof v !== 'object') return; const g = this.g, bu = g && !g.tek && v.id === g.id, sa = this.o.saat();
    if (v.k === 'yaris' || v.k === 'sakla') { if (!Number.isInteger(v.id) || !Number.isFinite(v.t0) || v.t0 - sa > SAY + 5000 || v.t0 < sa - 2000) return; if (g) { const eski = g.durum === 'cagri' && !g.tek && (v.t0 < g.t0 || v.t0 === g.t0 && no < g.kuran); if (!eski) return; this._kapat(); }   // iki kişi aynı anda açtıysa ilk açılan kalır
      if (v.k === 'yaris') { const P = PARKUR[v.r] && parkurKur(PARKUR[v.r], this.o.bul()); if (!P) return; this._ac({ id: v.id, tur: 'yaris', r: v.r, P, t0: v.t0, kuran: no }); } else { if (!SAKLA_YER[v.y]) return; this._ac({ id: v.id, tur: 'saklambac', y: v.y, yer: SAKLA_YER[v.y], t0: v.t0, kuran: no }); } this._ekle(no); this.o.ses('cagri'); return; }
    if (!bu) return;
    switch (v.k) {
      case 'gel': if (g.durum === 'cagri') this._ekle(no); break;
      case 'git': this._gitti(no); break;
      case 'dur': if (no === g.kuran) { if (g.ben) this.o.soyle(v.az ? 'Saklambaç için en az iki kişi gerekir' : `${this.o.ad(no)} oyunu kapattı`, 3); this._kapat(); } break;
      case 'ebe': if (no === g.kuran && g.tur === 'saklambac' && g.durum === 'cagri' && g.k.has(v.no)) this._ebe(v.no); break;
      case 'kapi': { const k = g.k.get(no); if (k && g.tur === 'yaris' && Number.isInteger(v.n) && v.n > k.n && v.n <= g.P.kapi.length && Number.isFinite(v.t)) this._kapiGecti(k, v.n, v.t); break; }
      case 'yakala': if (no === g.ebe) this._yakalandi(v.no); break;
    }
  }
  _gitti(no) { const g = this.g; if (!g || !g.k.has(no)) return; g.k.get(no).gitti = true; if (g.durum === 'cagri') { g.k.delete(no); if (no === g.kuran) { if (g.ben) this.o.soyle('Oyunu açan ayrıldı', 3); this._kapat(); } return; } if (g.tur === 'saklambac') { if (no === g.ebe) this._bitir('Ebe ayrıldı, saklananlar kazandı'); else this._saklananBak(); } }
  // ---------------------------------------------------------------- her kare
  adim(dt) {
    const g = this.g; if (!g) return; const sa = this.o.saat(), var_ = this.o.kisiler(); if (!g.tek) { if (!this.o.odada()) { this._kapat(); return; } for (const no of [...g.k.keys()]) if (no !== this.o.no() && !this.o.odadaMi(no)) this._gitti(no); if (!this.g) return; }
    if (g.durum === 'cagri') { if (g.tek && g.ben && this.o.hazir && !this.o.hazir()) g.t0 = Math.max(g.t0, sa + 3300); this._geriSay(g.t0 - sa); if (sa < g.t0) return; if (!g.ben) { g.durum = 'oyna'; } else if (g.tur === 'yaris') { g.durum = 'oyna'; this.o.soyle('Başla!', 1.4); this.o.ses('basla'); } else if (g.kuran === this.o.no()) { const l = [...g.k.keys()]; if (l.length < 2) { this.o.yolla({ k: 'dur', id: g.id, az: 1 }); this.o.soyle('Saklambaç için en az iki kişi gerekir', 3); this._kapat(); return; } const ebe = l[Math.floor(this.o.rast() * l.length) % l.length]; this.o.yolla({ k: 'ebe', id: g.id, no: ebe }); this._ebe(ebe); } else if (sa > g.t0 + 6000) { this._kapat(); return; } }
    if (g.durum !== 'oyna') return; if (!g.ben) { if (sa > g.t0 + (g.tur === 'yaris' ? 900000 : SAKLAN + ARAMA)) this._kapat(); return; }   // katılmayan yalnız yeni oyun açılmasını bekler
    if (g.tur === 'yaris') this._yarisAdim(sa); else this._saklaAdim(sa, dt, var_);
  }
  _geriSay(kal) { const g = this.g; if (!g.ben) return; const s = Math.ceil(kal / 1000); if (s !== g.say && s > 0 && s <= 3) { this.o.soyle(String(s), 0.9, true); this.o.ses('say'); } g.say = s; }
  // ---- yarış
  _yarisAdim(sa) {
    const g = this.g, k = g.ben, K = g.P.kapi, b = this.o.ben(); if (!k.sure && b && b.arac === 'araba') { const q = K[k.n]; if (u2(b.x, b.z, q.x, q.z) < q.gen / 2 + 7) { const t = Math.round(sa - g.t0); if (!g.tek) this.o.yolla({ k: 'kapi', id: g.id, n: k.n + 1, t }); this._kapiGecti(k, k.n + 1, t); if (!k.sure) this.o.ses('kapi'); } }
    const l = [...g.k.values()].filter(q => !q.gitti); if (l.every(q => q.sure) || g.son && sa > g.son) this._yarisBitti();
  }
  _kapiGecti(k, n, t) { const g = this.g; k.n = n; k.an = t; if (n < g.P.kapi.length) return; k.sure = t; g.son ||= g.t0 + t + SON_SURE; if (g.ben === k) { const r = 'yaris-' + PARKUR[g.r].ad, eski = +this.o.oku(r) || 0; k.rekor = !eski || t < eski; if (k.rekor) this.o.yaz(r, String(t)); this.o.ses('bitti'); this.o.soyle(k.rekor && eski ? `Yeni rekor: ${sureYazi(t)}` : `Bitirdin: ${sureYazi(t)}`, 3); } else if (g.ben) this.o.soyle(`${this.o.ad(k.no)} bitirdi: ${sureYazi(t)}`, 2.5); }
  /** Sıralama: bitirenler süreye, yoldakiler kapıya ve kapıya uzaklığa göre */
  siralama() { const g = this.g; if (g?.tur !== 'yaris') return []; const yer = new Map(this.o.kisiler().map(q => [q.no, q])), b = this.o.ben(); if (b) yer.set(this.o.no(), b); const kal = k => { const q = yer.get(k.no), a = g.P.kapi[k.n]; return q && a ? u2(q.x, q.z, a.x, a.z) : 1e6; }; return [...g.k.values()].filter(k => !k.gitti || k.sure).sort((a, c) => a.sure && c.sure ? a.sure - c.sure : a.sure ? -1 : c.sure ? 1 : c.n - a.n || kal(a) - kal(c)); }
  _yarisBitti() { const g = this.g, l = this.siralama(); this.sonuc = { baslik: PARKUR[g.r].isim, satir: l.map((k, i) => ({ sira: i + 1, no: k.no, ad: this.o.ad(k.no), deger: k.sure ? sureYazi(k.sure) : 'Bitiremedi', ben: k === g.ben })), rekor: !!g.ben.rekor }; this._kapat(); this.o.bitti?.(this.sonuc); }
  // ---- saklambaç
  _ebe(no) { const g = this.g; g.ebe = no; g.durum = 'oyna'; if (!g.ben) return; this.o.ses('basla'); this.o.soyle(no === this.o.no() ? 'Ebe sensin. Gözlerin kapalı' : `Ebe ${this.o.ad(no)}. Saklan!`, 4); }
  get gozKapali() { const g = this.g; return !!g?.ben && g.tur === 'saklambac' && g.durum === 'oyna' && g.ebe === this.o.no() && this.o.saat() < g.t0 + SAKLAN; }
  /** Kıpırdamadan beklenen anlar: yarışta sayım, ebenin gözü kapalıyken */
  get bekle() { const g = this.g; return !!g?.ben && (g.tur === 'yaris' ? g.durum === 'cagri' : this.gozKapali); }
  _saklaAdim(sa, dt, var_) {
    const g = this.g, ben = this.o.no(), ara = g.t0 + SAKLAN, b = this.o.ben(); if (sa < ara) return; if (!g.arandi) { g.arandi = true; this.o.ses('basla'); this.o.soyle(g.ebe === ben ? 'Ara!' : 'Ebe aramaya başladı', 2.5); }
    if (sa > ara + ARAMA) { this._bitir('Süre doldu, saklananlar kazandı'); return; }
    const dis = b && u2(b.x, b.z, g.yer.x, g.yer.z) > ALAN; g.disT = dis && !g.ben.yakalandi ? g.disT + dt * 1000 : 0; if (dis && !g.disSoz) { g.disSoz = true; this.o.soyle('Alanın dışındasın, geri dön', 3); } if (!dis) g.disSoz = false;
    if (g.ebe !== ben || !b || b.arac) return; for (const q of var_) { const k = g.k.get(q.no); if (!k || k.yakalandi || k.gitti || q.bekliyor || Math.abs(q.y - b.y) > 2.4 || u2(q.x, q.z, b.x, b.z) > YAKALA) continue; this.o.yolla({ k: 'yakala', id: g.id, no: q.no }); this._yakalandi(q.no); if (!this.g) return; }
  }
  _yakalandi(no) { const g = this.g, k = g?.k.get(no); if (!k || k.yakalandi || no === g.ebe || g.tur !== 'saklambac') return; k.yakalandi = true; k.an = this.o.saat() - g.t0 - SAKLAN; if (g.ben) { this.o.ses('kapi'); this.o.soyle(no === this.o.no() ? 'Yakalandın' : `${this.o.ad(no)} yakalandı`, 2.5); } this._saklananBak(); }
  get saklanan() { const g = this.g; return g ? [...g.k.values()].filter(k => k.no !== g.ebe && !k.yakalandi && !k.gitti) : []; }
  _saklananBak() { if (!this.saklanan.length) this._bitir('Ebe herkesi buldu'); }
  _bitir(metin) { const g = this.g; if (g.ben) { const l = [...g.k.values()].sort((a, b) => (a.no === g.ebe) - (b.no === g.ebe) || a.yakalandi - b.yakalandi || b.an - a.an); this.sonuc = { baslik: 'Saklambaç', metin, satir: l.map(k => ({ sira: 0, no: k.no, ad: this.o.ad(k.no), deger: k.no === g.ebe ? 'Ebe' : k.yakalandi ? `${dkYazi(k.an)} dayandı` : 'Bulunmadı', ben: k === g.ben })) }; this.o.ses('bitti'); } this._kapat(); if (this.sonuc) this.o.bitti?.(this.sonuc); }
  /** Adı ve haritadaki yeri gizlenecek mi. Alanın dışına kaçanın ve yakalananın yeri görünür */
  gizli(q) { const g = this.g; if (!g?.ben || g.tur !== 'saklambac' || g.durum !== 'oyna') return false; const k = g.k.get(q.no); if (!k || k.yakalandi) return false; const son = this.o.saat(); if (q.no !== g.ebe && u2(q.x, q.z, g.yer.x, g.yer.z) > ALAN + 6 && son > g.t0 + SAKLAN) return false; return true; }
  // ---------------------------------------------------------------- ekrana yazılacaklar
  /** Katılmamış oyuncuya çağrı: { metin, kal (sn) } ya da null */
  get cagri() { const g = this.g; if (!g || g.ben || g.durum !== 'cagri') return null; const kal = Math.ceil((g.t0 - this.o.saat()) / 1000); return kal > 1 ? { metin: `${this.o.ad(g.kuran)} ${g.tur === 'yaris' ? 'yarış' : 'saklambaç'} açtı: ${g.tur === 'yaris' ? PARKUR[g.r].isim : g.yer.isim}`, kal } : null; }
  ust() {
    const g = this.g; if (!g?.ben) return ''; const sa = this.o.saat(); if (g.durum === 'cagri') { const n = g.k.size; return `${g.tur === 'yaris' ? PARKUR[g.r].isim : 'Saklambaç'}\n${g.tek ? '' : `${n} kişi, `}${Math.max(0, Math.ceil((g.t0 - sa) / 1000))} sn`; }
    if (g.tur === 'yaris') { const k = g.ben, l = this.siralama(), t = k.sure || sa - g.t0; return `${sureYazi(t)}\n${k.sure ? 'Bitirdin' : `Kapı ${k.n + 1}/${g.P.kapi.length}`}${l.length > 1 ? `\n${l.indexOf(k) + 1}. sıra, ${l.length} kişi` : ''}`; }
    const ara = g.t0 + SAKLAN, ebe = g.ebe === this.o.no(), n = this.saklanan.length; if (sa < ara) return `${ebe ? 'Gözlerin kapalı' : 'Saklan'}\n${dkYazi(ara - sa)}`; let s = `${ebe ? `Aranan ${n} kişi` : g.ben.yakalandi ? 'Yakalandın' : 'Saklanıyorsun'}\n${dkYazi(ara + ARAMA - sa)}`;
    if (ebe && ara + ARAMA - sa < 60000) { const b = this.o.ben(); let en = 1e9; for (const q of this.o.kisiler()) { const k = g.k.get(q.no); if (b && k && !k.yakalandi && !k.gitti) en = Math.min(en, u2(q.x, q.z, b.x, b.z)); } if (en < 1e8) s += `\nEn yakını ${Math.round(en / 5) * 5} m`; } return s;   // son dakikada ipucu
  }
  /** Sıradaki kapı ve sonrakiler */
  get kapilar() { const g = this.g; return g?.ben && g.tur === 'yaris' && !g.ben.sure ? g.P.kapi.slice(g.ben.n, g.ben.n + 2) : null; }
  get hedef() { const q = this.kapilar?.[0]; return q ? { x: q.x, z: q.z, ad: q === this.g.P.kapi.at(-1) ? 'Bitiş' : 'Kapı' } : null; }
  /** Haritaya çizilecek yol: geçilen kapıdan sonrası */
  get yol() { const g = this.g; if (!this.kapilar) return null; if (g.yn !== g.ben.n) { g.yn = g.ben.n; const i = g.yn ? g.P.kapi[g.yn - 1].i : 1; g.yy = g.P.n.slice((i - 1) * 2); } return g.yy; }
  get alan() { const g = this.g; return g?.ben && g.tur === 'saklambac' ? { x: g.yer.x, z: g.yer.z, r: ALAN } : null; }
}
