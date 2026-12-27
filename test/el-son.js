// Sınama eli: 8. ve 9. görevi, serbest oyunu makul bir oyuncu gibi baştan sona oynar. Node sınamaları da tarayıcıdaki deneme de bunu kullanır; oyunun kendisi yüklemez.
//   const el = el8({ tepki: 1.5 }); her karede h.adim(dt, el(h, dt, t))
const { sin, cos, hypot, atan2, max, min, abs, PI } = Math, sik = (v, a = -1, b = 1) => min(b, max(a, v)), fark = (a, b) => atan2(sin(a - b), cos(a - b)), bos = () => ({ ileri: 0, yan: 0, kos: false, bakX: 0, bakY: 0 });
/** Yol bulucu: 0,7 m'lik gözlerde genişlik öncelikli arama; h.dolu'yu sorar. Dönüş: (h, x, z) → [ara x, ara z] */
export function yolcu() {
  let son = null; const A = 0.7; return (h, x, z, sn) => {
    const o = h.oyuncu, u = hypot(x - o.x, z - o.z); if (u < 0.9) return [x, z]; if (!son || son.t < sn - 1.2 || hypot(son.hx - x, son.hz - z) > 0.8 || !son.yol.length) {
      const P = 14, x0 = min(o.x, x) - P, z0 = min(o.z, z) - P, W = Math.ceil((abs(o.x - x) + 2 * P) / A), H = Math.ceil((abs(o.z - z) + 2 * P) / A), g = new Int32Array(W * H).fill(-2), id = (a, b) => max(0, min(H - 1, Math.round((b - z0) / A))) * W + max(0, min(W - 1, Math.round((a - x0) / A))), kes = id(o.x, o.z), he = id(x, z), q = [kes]; g[kes] = -1; let en = kes, eu = 1e9;
      for (let i = 0; i < q.length && i < 26000; i++) { const n = q[i], a = n % W, b = (n / W) | 0, uz = hypot(a - he % W, b - ((he / W) | 0)); if (uz < eu) { eu = uz; en = n; } if (n === he) break; for (const [p, r] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const c = a + p, e = b + r, m = e * W + c; if (c < 0 || e < 0 || c >= W || e >= H || g[m] !== -2) continue; if (h.dolu(x0 + c * A, z0 + e * A, 0.36)) { g[m] = -3; continue; } if (p && r && (h.dolu(x0 + c * A, z0 + b * A, 0.34) || h.dolu(x0 + a * A, z0 + e * A, 0.34))) continue; g[m] = n; q.push(m); } }
      const yol = []; for (let n = en; n >= 0 && n !== kes; n = g[n]) yol.unshift([x0 + n % W * A, z0 + ((n / W) | 0) * A]); if (eu < 1.5) yol.push([x, z]); son = { t: sn, hx: x, hz: z, yol };
    }
    while (son.yol.length > 1 && hypot(son.yol[0][0] - o.x, son.yol[0][1] - o.z) < 0.75) son.yol.shift(); return son.yol[0] || [x, z];
  };
}
/** Ortak hareketler: git, bas, tut */
export function eller() {
  const yol = yolcu(); let sonBas = -9, takT = 0, ox = 0, oz = 0, kac = 0; return {
    git(h, g, x, z, t, y = 0.3, kos = true) { const o = h.oyuncu, u = hypot(x - o.x, z - o.z); if (u > y) { const [a, b] = yol(h, x, z, t); o.ky = atan2(a - o.x, -(b - o.z)); g.ileri = u < 0.8 ? 0.45 : 1; g.kos = kos && u > 4; if (hypot(o.x - ox, o.z - oz) < 0.012) { takT += 1 / 30; if (takT > 1.2) { kac = t + 0.9; takT = 0; } } else takT = 0; if (kac > t) { o.ky += (Math.floor(t) % 2 ? 1 : -1) * 1.4; g.ileri = 1; } ox = o.x; oz = o.z; } return u; },
    tik(h, t, ara = 0.3) { if (t - sonBas < ara) { h._bas(false); return false; } sonBas = t; h._bas(false); h._bas(true); h._bas(false); return true; }, tut(h) { h._bas(true); }, sal(h) { h._bas(false); }
  };
}
/** Konteyneri çatalın hizasına getirip oturtur, kolu çeker (KonteynerIsi) */
export function kapEli(h, K, g, t, E) {
  const o = h.oyuncu; if (K.tut_) { const c = K.tut_.c; if (K.tut_.biten === 'geri' || K.tut_.biten === 'cek') { const q = K.tut_.q, dx = q.x - c.x, dz = q.z - c.z, u = hypot(dx, dz); if (K.tut_.biten === 'geri' && (K.tut_.geri_ = (K.tut_.geri_ || 0) + 1) < 60) { g.ileri = -1; return; } const f = fark(atan2(dx, -dz), c.bas); g.yan = sik(f * 1.6); g.ileri = u < 1.3 ? 0 : abs(f) < 0.7 ? 1 : 0.35; if ((h.dugme === 'Yerine bırak' || h.dugme === 'Kenara bırak') && c.hiz < 0.6) E.tik(h, t); return; } if (!K.arac) return; const y = K.catalYeri(), b = y.bas, X = sin(b), Z = -cos(b), dx = y.x - c.x, dz = y.z - c.z, yanal = dx * cos(b) + dz * sin(b), ger = dx * X + dz * Z; let a; if (abs(yanal) > 0.3 && ger < 2.8 && !K.tut_.gir) { a = atan2(y.x - X * 3.6 - c.x, -(y.z - Z * 3.6 - c.z)); } else { K.tut_.gir = ger < 4 ? 1 : 0; const w = max(0, ger - 1.2); a = atan2(y.x - X * w - c.x, -(y.z - Z * w - c.z)); } const f = fark(a, c.bas); g.yan = sik(f * 1.7); g.ileri = abs(f) < 0.6 ? 0.85 : 0.25; if (ger < 0.9 && K.tut_.gir) { g.yan = sik(fark(b, c.bas) * 2); g.ileri = 0.65; } if (ger < -0.6) K.tut_.gir = 0; return; }
  if (K.catalda) { const i = h.isler[0]; if (K.is || h.dugme.includes('Kolu')) E.tut(h); else { E.sal(h); if (i) E.git(h, g, i.x, i.z, t, 0.2, false); } return; }
  E.sal(h); const l = h.isler.filter(i => i.ad === 'Konteyneri tut'); if (!l.length || !K.arac && !K.l.some(k => k.biten === 'cek')) return; const i = l.sort((p, q) => hypot(p.x - o.x, p.z - o.z) - hypot(q.x - o.x, q.z - o.z))[0]; if (E.git(h, g, i.x, i.z, t, 0.35) < 1 && h.dugme === 'Konteyneri tut') E.tik(h, t);
}
/** Haritadaki işler: bekleyenleri sıcaklığına göre yollar. once: aynı araca iki iş varsa öne alınacak yer adı */
export function haritaEli(C, t, S, { ara = 0.7, once = '', enCok = 9 } = {}) { const e = C.ekran, c = C.canli; if (t - (S.son || -9) < ara) return false; const l = c.acik.filter(i => i.durum === 'bekliyor' && !i.el).sort((a, b) => (b.yer.startsWith(once) ? 9 : 0) - (a.yer.startsWith(once) ? 9 : 0) || c.sicak(b) - c.sicak(a)); if (!l.length || S.n >= enCok) return true; S.son = t; S.n = (S.n || 0) + 1; e.isSecme(l[0].no); e.gonder(); return false; }

/** 8. görev. tepki: yeni işi görmesi (sn), ilk: önce hangi su baskınına gider, haritasiz: haritaya hiç bakmaz */
export function el8({ tepki = 2, once = 'Mevlana', birakmaz = true } = {}) {
  const E = eller(), S = {}, M = { n: 0 }; let bek = 0, gecT = 0, onceki = ''; return (h, dt, t) => {
    const g = bos(), G = h.G, a = h.g?.simdi, ad = a?.ad, v = h.g?.v, o = h.oyuncu; if (!G || !a || a.sahne) return g; if (ad !== onceki) { onceki = ad; gecT = t; E.sal(h); S.y = 0; } const C = G.C, e = C.ekran;
    if (h.defterE.acik && !e?.acik) { const f = h.kokE?.querySelector('form') || document.querySelector?.('.cAd form'); if (f && t - gecT > 1) { const q = h.kokE?.querySelector('input') || document.querySelector('.cAd input'); if (q && !q.value) q.value = S.ad ?? 'deniz'; f.bas ? f.bas('submit') : f.requestSubmit(); } return g; }
    if (e?.acik) { E.sal(h); if (C.aciliyor) return g; if (e.donuyor || ad === 'isik' && G.z < 1.4) return g; const tamam = haritaEli(C, t, M, { once: ad === 'su' ? once : '' }); if (ad === 'isik' ? G.giden >= 3 : ad === 'sonu' ? G.cay : tamam) { M.n = 0; bek = 0; if (e.kilit) return g; e.istekKapat(); } return g; }
    if (C.hazir && C.acilir && !C.oto && ad !== 'isik') { const w = C.canli.is.some(i => i.durum === 'bekliyor' && !i.el), mesgul = birakmaz && (G.kap?.tut_ || G.kap?.catalda || G.isik); bek = w ? bek + dt : 0; if (bek > tepki && !mesgul && !C.aciliyor) { E.sal(h); bek = 0; C.ac(); return g; } }
    if (C.aciliyor) return g;
    if (ad === 'kar') { const Y = G.m.yol; if (!Y.it) { const [x, z] = Y.yatik; if (E.git(h, g, x, z, t, 1.2, false) < 2 && h.dugme === 'Küreği al') { E.tik(h, t); S.y = S.yon = 0; } return g; } const I = Y.it, B = Y.S.boy, p = Y.S.bul(Y.uc.x, Y.uc.z); S.s ??= 1; S.yan ??= -0.42; if (S.s > 0 && p.s > B - 0.3 || S.s < 0 && p.s < 0.4) { S.s = -S.s; S.yan = -S.yan; } const ile = Y.S.yer(sik(p.s + S.s * 2.2, -3, B + 3), S.yan * 1), f = fark(atan2(ile.x - I.x, -(ile.z - I.z)), I.bas); g.yan = sik(f * 2); g.ileri = abs(f) < 1.1 ? 1 : 0.15; return g; }
    if (ad === 'plan') { if (h.dugme) E.tik(h, t, 0.8); return g; } if (ad === 'tuncay') { const i = h.isler[0]; if (i && E.git(h, g, i.x, i.z, t, 1.6) < 3.4 && h.dugme) E.tik(h, t, 0.6); return g; }
    if (ad === 'cokus') { if (h.dugme.includes('Defteri')) E.tik(h, t, 0.8); return g; }
    if (ad === 'kap') { const i = h.isler[0]; if (i?.ad === 'Kamyonu yolla') { E.sal(h); if (E.git(h, g, i.x, i.z, t, 0.8) < 2 && h.dugme === i.ad) E.tik(h, t); return g; } kapEli(h, G.kap, g, t, E); return g; }
    if (ad === 'su') { const i = h.isler[0]; if (i && E.git(h, g, i.x, i.z, t, 1.0) < 1.6 && h.dugme) E.tik(h, t); return g; }
    if (ad === 'onden') { if (!G.isik) { const i = h.isler[0]; if (i && E.git(h, g, i.x, i.z, t, 0.8) < 3 && h.dugme) E.tik(h, t); return g; } const T = G.tk, y = T.r.yol(min(T.r.boy + 3, T.s + 9.5)); E.git(h, g, y.x, y.z, t, 0.8, false); return g; }
    if (ad === 'mazgal') { const M8 = G.maz; if (M8.asama === 2 && M8.nerede === 'yer') { const i = h.isler[0]; if (i && E.git(h, g, i.x, i.z, t, 0.8) < 1.5) E.tik(h, t); return g; } if (M8.asama > 2) { E.sal(h); return g; } if (M8.is || E.git(h, g, M8.x - 0.8, M8.z - 0.2, t, 0.6) < 1) { if (M8.at) E.sal(h); else E.tut(h); } return g; }
    if (ad === 'sonu') { if (!G.cay) { if (h.dugme) E.tik(h, t, 0.8); return g; } const i = h.isler[0]; if (i && E.git(h, g, i.x, i.z, t, 1.2, false) < 1.6 && h.dugme) E.tik(h, t); return g; }
    return g;
  };
}
/** 9. görev. secim: 'masa' | 'saha' */
export function el9({ secim = 'masa', tuncay = 'soylesin' } = {}) {
  const E = eller(), S = {}; let onceki = '', gecT = 0; return (h, dt, t) => {
    const g = bos(), G = h.G, a = h.g?.simdi, ad = a?.ad, o = h.oyuncu; if (!G || !a || a.sahne) return g; if (ad !== onceki) { onceki = ad; gecT = t; E.sal(h); } const yer = h.g.yer, git = (y, u) => { if (y) E.git(h, g, y[0], y[1], t, u, false); };
    if (ad === 'sokak' || ad === 'cicek') { if (h.dugme) E.tik(h, t, 0.6); else if (!G.mes && !G.tamam) git(yer, 1.2); return g; }
    if (ad === 'kasa') { if (h.dugme) E.tik(h, t, 0.8); else if (!G.mes && !G.acildi) git(yer, 0.8); return g; }
    if (ad === 'hizala') { const H = G.b.h; if (G.z > 3.2 && !H.oturdu) { const [x, y, q] = H.kay; g.yan = sik(-x * 14); g.ileri = sik(-y * 14); g.bakX = sik(q * 0.12, -0.02, 0.02); } return g; }
    if (ad === 'karar') { const q = h._iz; if (q?.acik) { S.kt ??= t; if (t - S.kt > 1.2) { const l = [], ara = o => { for (const c of o.children || []) { if (c.classList?.contains('izAd') || c.classList?.contains('dKapat')) l.push(c); ara(c); } }; ara(q.e); l[tuncay === 'soylesin' ? 0 : 1].click(); l.at(-1).click(); S.kt = undefined; } } else if (h.dugme) E.tik(h, t, 0.6); return g; }
    if (ad === 'yelek') { if (G.secti || G.mes) return g; const n = !G.asili ? 'Yeleği as' : secim === 'masa' ? 'Masaya otur' : 'Yeleği geri al', i = h.isler.find(q => q.ad === n); if (!i) return g; if (h.dugme === n) { if (!G.asili || t - gecT > 6) E.tik(h, t, 0.8); } else E.git(h, g, i.x, i.z, t, 0.4, false); return g; }
    void S; void o; return g;
  };
}
/** Serbest oyun: bekleyenleri yollar, sürekli dolaşır; her üçüncü konteynere kendi gider */
export function el10({ kendin = 3 } = {}) {
  const E = eller(), M = { n: 0 }; let say = 0, bek = 0; return (h, dt, t) => {
    const g = bos(), G = h.G; if (!G?.C.hazir) return g; const C = G.C, e = C.ekran; if (e.acik) { E.sal(h); const c = C.canli, d = c.is.find(i => i.durum === 'bekliyor' && i.kendin); if (d && !G.kapi && !c.arac.cop.kilit && c.arac.cop.is === null && ++say % kendin === 1 % kendin) { const f = e.elle; e.istekKapat(); f(d); return g; } if (haritaEli(C, t, M, { ara: 0.4 })) { M.n = 0; e.istekKapat(); } return g; }
    if (C.aciliyor) return g; if (G.kapi) { kapEli(h, G.kapi.K, g, t, E); return g; } const w = C.canli.is.some(i => i.durum === 'bekliyor'); bek = w ? bek + dt : 0; if (bek > 3) { bek = 0; C.ac(); } return g;
  };
}
export { bos, sik, fark };
