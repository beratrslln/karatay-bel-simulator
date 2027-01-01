// Bosna Hersek Meydanı'nda içine girilen üç dükkânın kabuğu: dürümcü ve simitçi (Site Bosna'nın alt katı), kafe (Kıvılcım'ın batısı). bosna.js çağırır.
// Burada yalnız açıklık, doğrama, döşeme, duvar ve çarpışma vardır. Uzaktan delik görünmesin diye dip duvarda vitrin resmi durur; yaklaşınca ../bosna-dukkan.js'in ayrıntılı içi onun önüne kurulur.
import { cepheYol, kut, serit, teget, V } from './bosna-ortak.js';
import { DUKKAN } from './bosna-yer.js';
const RENK = { durum: ['#6b675f', '#8f8878', '#3a3836', V.lokanta, '#17181a'], kahve: ['#4b3626', '#8a7b64', '#1a1a1b', V.kahve, '#121315'], cay: ['#6f5a46', '#927f5f', '#4a4339', V.kahve, '#3c2a1c'] };

export function icler(B) {
  for (const d of DUKKAN) {
    const [yer, duvar, tavan, resim, dog] = RENK[d.ad], { x0, x1, z0, z1, y, tavan: T } = d, G = B.K, g = d.on === 'g', dip = y + 0.02, ust = y + d.ust, N = g ? [0, 1] : [-1, 0], on = g ? cepheYol([x0, z1], [x1, z1], N) : cepheYol([x0, z0], [x0, z1], N), ark = g ? cepheYol([x0, z0 + 0.03], [x1, z0 + 0.03], N) : cepheYol([x1 - 0.03, z0], [x1 - 0.03, z1], N);
    // koyu kutu: döşeme, tavan, yan duvarlar, dipte resim
    G.g('duz', yer).dort([x0, y - 0.03, z0], [x1, y - 0.03, z0], [x1, y - 0.03, z1], [x0, y - 0.03, z1], [0, 1, 0]); G.g('duz', tavan).dort([x0, T + 0.03, z0], [x1, T + 0.03, z0], [x1, T + 0.03, z1], [x0, T + 0.03, z1], [0, -1, 0]); const D = G.g('duz', duvar); if (g) { D.dort([x0 - 0.02, y, z0], [x0 - 0.02, y, z1], [x0 - 0.02, T, z1], [x0 - 0.02, T, z0], [1, 0, 0]); D.dort([x1 + 0.02, y, z0], [x1 + 0.02, y, z1], [x1 + 0.02, T, z1], [x1 + 0.02, T, z0], [-1, 0, 0]); } else { D.dort([x0, y, z0 - 0.02], [x1, y, z0 - 0.02], [x1, T, z0 - 0.02], [x0, T, z0 - 0.02], [0, 0, 1]); D.dort([x0, y, z1 + 0.02], [x1, y, z1 + 0.02], [x1, T, z1 + 0.02], [x0, T, z1 + 0.02], [0, 0, -1]); }
    { const L = ark.L, n = Math.round(L / 3.2); for (let i = 0; i < n; i++) B.vit(ark, L * i / n, L * (i + 1) / n, y, T, resim, -0.04, [0, 1, 0, 1], '#d8cdbd'); }
    // ön cephe: eşik, doğrama; camın üstünden tabelaya kadar koyu alın
    const u = v => Math.abs(v - (g ? on.k(0)[0] : on.k(0)[1])), L = on.L, ka = u(d.kapi[0]) - d.kapi[1] / 2, kb = ka + d.kapi[1], M = B.K.g('metal', dog), t = teget(on), dik = (a, h0, h1, w = 0.08, e = 0.12) => { const p = on.k(a, -0.02); kut(M, [p[0], h0, p[1]], t, w, h1 - h0, e, true); }, yat = (a, b, h, k = 0.08, e = 0.12) => { const p = on.k((a + b) / 2, -0.02); kut(M, [p[0], h, p[1]], t, b - a, k, e, true); };
    serit(B, on, 0, L, ust + 0.02, (g ? 5.4 : 4.5), 0.02, '#1b1b1d', { alt: true, ic: 0.14 }); serit(B, on, 0, L, y - 0.6, y - 0.005, 0.02, '#5b564d', { ic: 0.14 });
    for (const [a, b] of [[0.05, ka], [kb, L - 0.05]]) { if (b - a < 0.3) continue; const n = Math.max(1, Math.round((b - a) / (g ? 1.7 : 2.2))); if (d.cam) serit(B, on, a, b, y, y + d.cam, 0.02, d.ad === 'durum' ? '#23211f' : '#6a4a30', { ic: 0.1 }); yat(a, b, y + d.cam, 0.07); yat(a, b, ust - 0.06); if (!g) yat(a, b, y + 2.5, 0.06); for (let i = 0; i <= n; i++) dik(a + (b - a) * i / n, y + d.cam, ust); }
    // kapı: iki yana açık duran cam kanatlar
    yat(ka, kb, y + 2.35, 0.09); for (const [a, s] of [[ka, 1], [kb, -1]]) { dik(a, y, ust, 0.1); const w = d.kapi[1] / 2 - 0.05, q = e => { const p = on.k(a + s * 0.05, -0.08 - e * w); return p; }, C = B.I.g('metal', dog), p0 = q(0), p1 = q(1), n2 = [-(p1[1] - p0[1]) / w, (p1[0] - p0[0]) / w]; void n2; for (const e of [0.03, 0.97]) { const p = q(e); kut(C, [p[0], y + 0.02, p[1]], [N[0], N[1]], 0.06, 2.3, 0.05, true); } for (const h of [0.02, 2.24]) { const p = q(0.5); kut(C, [p[0], y + h, p[1]], [N[0], N[1]], w, 0.08, 0.05, true); } }
    B.lamba(...(() => { const p = on.k((ka + kb) / 2, 0.5); return [p[0], y + 2.6, p[1]]; })(), '#ffe0ae', 1.6); for (const s of [0.2, 0.8]) { const p = on.k(L * s, 1.6); B.leke(p[0], p[1], 2.6, '#7d6440', 0.36); }
    // çarpışma: döşeme, duvarlar, tavan ve eşya
    const cam = [[0, ka], [kb, L]].filter(([a, b]) => b - a > 0.2); B.oda(x0, x1, z0, z1, y, T, g ? 6.36 : 5.95, [[g ? 2 : 3, g ? x0 : z0, g ? x1 : z1]]); for (const [a, b] of cam) { const p = on.k(a), q = on.k(b); B.eng(Math.min(p[0], q[0]) - (g ? 0 : 0.05), Math.max(p[0], q[0]) + (g ? 0 : 0.05), Math.min(p[1], q[1]) - (g ? 0.05 : 0), Math.max(p[1], q[1]) + (g ? 0.05 : 0), ust, 0); } for (const [a, b, c, e, h] of d.kutu) B.eng(a, b, c, e, y + h, 0); void dip;
    d.masa.forEach((m, i) => { if (d.teras !== undefined && i >= d.teras) return; const [a, b] = m.yon === 'k' ? [0.38, 0.38] : m.kisi === 2 ? [0.36, 0.34] : m.yon === 'u' ? [0.62, 0.36] : [0.36, 0.62]; B.eng(m.u - a, m.u + a, m.v - b, m.v + b, y + 0.75, 0); });
    // kafenin terasındaki masalar ve gölgelikler dışarıdadır, ana yapıyla çizilir
    if (d.teras !== undefined) { const h = y - 0.03; d.masa.slice(d.teras).forEach((m, i) => { B.masa(m.u, m.v, h, { don: 0, renk: '#4a3322', san: i % 2 ? '#2a2c2f' : '#3a2f27' }); }); for (const v of [-86.3, -65.9]) for (const uu of [20.7]) B.semsiye(uu, v, h, 2.6, '#2b2d30', 2.6); }
  }
}
