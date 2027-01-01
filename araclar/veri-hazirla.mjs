// OSM ham verisini oyunun okuduğu küçük ikili dosyalara çevirir: public/veri/bina.bin, yol.bin, hat.bin, cami.json ve ham/ara/boya.json
import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { xz } from '../public/js/cografya.js';
import { paketle, paketAc } from '../public/js/paket.js';
import { yukseklikci } from '../public/js/izgara.js';
import { YAPILAR } from '../public/js/yapi-liste.js';
const U = y => new URL('../' + y, import.meta.url), ham1 = y => existsSync(U(y)) ? JSON.parse(readFileSync(U(y), 'utf8')).elements : [];
// ham/osm: ilk şehir; ham/osm-kuzey: Bosna Hersek Mahallesi ve Selçuk Üniversitesi (osm-indir.mjs kuzey)
const oku = a => { const l = ham1('ham/osm/' + a), v = new Set(l.map(e => e.type + e.id)); return l.concat(ham1('ham/osm-kuzey/' + a).filter(e => !v.has(e.type + e.id))); };
mkdirSync(U('ham/ara/'), { recursive: true }); mkdirSync(U('public/veri/'), { recursive: true });
const SINIR = { x0: -8000, x1: 10000, z0: -18000, z1: 5600 };
const nk = g => g.map(p => xz(p.lat, p.lon));
const alan = n => { let a = 0; for (let i = 0, j = n.length - 1; i < n.length; j = i++) a += n[j][0] * n[i][1] - n[i][0] * n[j][1]; return a / 2; };
const orta = n => { const s = [0, 0]; for (const p of n) { s[0] += p[0]; s[1] += p[1]; } return [s[0] / n.length, s[1] / n.length]; };
const icinde = (x, z, n) => { let ic = false; for (let i = 0, j = n.length - 1; i < n.length; j = i++) if ((n[i][1] > z) !== (n[j][1] > z) && x < (n[j][0] - n[i][0]) * (z - n[i][1]) / (n[j][1] - n[i][1]) + n[i][0]) ic = !ic; return ic; };
const karma = (a, b = 0) => { let h = Math.imul(a ^ 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(b + 0x7F4A7C15, 0xC2B2AE35); h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
// çok parçalı ilişkilerin dış halkalarını uç uca ekler
function halkalar(uyeler, rol) {
  const p = uyeler.filter(m => m.geometry && (m.role || 'outer') === rol).map(m => nk(m.geometry)), son = [];
  const ayni = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.05;
  while (p.length) { let h = p.shift(), dur = false; while (!ayni(h[0], h.at(-1)) && !dur) { dur = true; for (let i = 0; i < p.length; i++) { const q = p[i]; if (ayni(h.at(-1), q[0])) h = h.concat(q.slice(1)); else if (ayni(h.at(-1), q.at(-1))) h = h.concat(q.slice(0, -1).reverse()); else continue; p.splice(i, 1); dur = false; break; } } if (h.length > 3) son.push(h); }
  return son;
}
function sadelestir(n) {   // kapanış noktasını, çok yakın ve aynı doğrultudaki noktaları at
  n = n.slice(); if (Math.hypot(n[0][0] - n.at(-1)[0], n[0][1] - n.at(-1)[1]) < 0.05) n.pop();
  for (let t = 0; t < 2; t++) for (let i = n.length - 1; i >= 0 && n.length > 3; i--) {
    const a = n[(i + n.length - 1) % n.length], b = n[i], c = n[(i + 1) % n.length], u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]], lu = Math.hypot(...u), lv = Math.hypot(...v);
    if (lu < 0.3 || Math.abs(u[0] * v[1] - u[1] * v[0]) / Math.max(lu * lv, 1e-6) < 0.03 && u[0] * v[0] + u[1] * v[1] > 0) n.splice(i, 1);
  }
  return n;
}

// ---------- alanlar ----------
const alanlar = oku('alanlar.json'), boya = [], sanayi = [];
const TUR = t => t.natural === 'water' || t.landuse === 'basin' ? 'su' : t.landuse === 'cemetery' ? 'mezarlik' : t.landuse === 'forest' || t.natural === 'wood' ? 'orman' : t.leisure === 'park' || t.leisure === 'garden' ? 'park' : t.leisure === 'pitch' || t.leisure === 'track' ? 'saha:' + (t.sport || '') + ':' + (t.surface || '')
  : ['grass', 'village_green', 'meadow', 'flowerbed', 'recreation_ground', 'orchard'].includes(t.landuse) || ['grassland', 'scrub', 'heath'].includes(t.natural) ? 'cim' : t.amenity === 'parking' || t.amenity === 'bus_station' ? 'otopark' : t.landuse === 'industrial' || t.landuse === 'railway' ? 'sanayi' : t.landuse === 'commercial' || t.landuse === 'retail' || t.amenity === 'marketplace' ? 'ticaret'
  : t.landuse === 'residential' ? 'konut' : ['school', 'university', 'hospital', 'place_of_worship', 'courthouse', 'townhall'].includes(t.amenity) ? 'bahce' : t.landuse === 'construction' || t.landuse === 'quarry' || t.landuse === 'greenfield' ? 'toprak' : t.landuse === 'farmland' ? 'tarla' : t.leisure === 'playground' ? 'oyun' : t.landuse === 'military' ? 'askeri' : null;
const cizgiler = [], TERMINAL = (y => xz(y.enlem, y.boylam))(YAPILAR.find(y => y.ad === 'terminal')), USLER = alanlar.filter(e => e.geometry && e.tags?.aeroway === 'aerodrome').map(e => nk(e.geometry));
for (const e of alanlar) {
  const t = e.tags || {}, tur = TUR(t);
  if (e.geometry && t.natural === 'tree_row') { cizgiler.push({ tur: 'agacsirasi', n: nk(e.geometry) }); continue; }
  if (e.geometry && /stream|canal|ditch|drain|river/.test(t.waterway || '')) { cizgiler.push({ tur: 'dere', n: nk(e.geometry) }); continue; }
  if (!tur || t.building) continue;
  const h = e.geometry ? [nk(e.geometry)] : halkalar(e.members || [], 'outer'), d = e.geometry ? [] : halkalar(e.members || [], 'inner');
  for (const n of h) { if (n.length < 4) continue; if (tur === 'su') { const [ox, oz] = orta(n), y = YAPILAR.find(y => { const [sx, sz] = xz(y.enlem, y.boylam); return Math.hypot(ox - sx, oz - sz) < y.r * 0.9; }); if (y) { console.log('havuz yapının kendisinde', y.ad); continue; } }   // simge yapının havuzu kendi modelindedir, zemine ayrıca boyanmaz
    boya.push({ tur, n, d: d.length ? d : undefined, a: Math.abs(alan(n)) }); if (tur === 'sanayi') sanayi.push(n); }
}

// ---------- binalar ----------
const ham = new Map(); for (const d of readdirSync(U('ham/osm/'))) if (d.startsWith('bina_')) for (const e of oku(d)) ham.set(e.type[0] + e.id, e);
for (const e of ham1('ham/osm-kuzey/bina.json')) ham.set(e.type[0] + e.id, e);
const bilinen = [], ON = [];
for (const [id, e] of ham) {
  const t = e.tags || {}, h = e.geometry ? [nk(e.geometry)] : halkalar(e.members || [], 'outer');
  for (const g of h) { if (g.length < 4) continue; let n = sadelestir(g); if (n.length < 3) continue; let a = alan(n); if (Math.abs(a) < 9) continue; if (a < 0) { n.reverse(); a = -a; } const [cx, cz] = orta(n); const kat = Math.max(0, ...String(t['building:levels'] || '').split(/[,;]/).map(parseFloat).filter(k => k > 0)), yk = parseFloat(t.height) || 0, b = { /* 2,5 m altı yükseklik ve "1,2,3" gibi kat listesi haritadaki yazım hatasıdır */ id, t, n, a, cx, cz, kat: kat > 0 ? kat : 0, yuk: yk >= 2.5 ? yk : 0 }; ON.push(b); if (b.kat && a > 80) bilinen.push(b); }
}
const kara = new Map(); for (const b of bilinen) { const k = Math.floor(b.cx / 500) + ',' + Math.floor(b.cz / 500); if (!kara.has(k)) kara.set(k, []); kara.get(k).push(b); }
const komsuKat = (x, z) => { let w = 0, s = 0; const i = Math.floor(x / 500), j = Math.floor(z / 500); for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) for (const b of kara.get((i + a) + ',' + (j + c)) || []) { const d = Math.hypot(b.cx - x, b.cz - z); if (d < 550) { const g = 1 / (40 + d); w += g; s += g * b.kat; } } return w > 0.012 ? s / w : 0; };
const [mx, mz] = xz(37.8707, 32.50499), [ax, az] = xz(37.8732, 32.49255);
const CESIT = { konut: 0, apartman: 1, ticaret: 2, sanayi: 3, kamu: 4, sera: 5, saglam: 6, otopark: 7 };
// Haritada türü yalnız etiketinden ya da adından anlaşılan kamu yapıları (building=yes yazılmış olanlar)
const KAMU_AD = /Müdürlüğü|Başkanlığı|Hizmet Binası|Kaymakamlığı|Belediye(si)? B|Taş Bina|Müzesi|Kütüphane|Kültür Merkezi|Lisesi|Ortaokulu|İlkokulu|Anaokulu|Öğretmenevi|Tiyatrosu|Ticaret Odası|Mahkemesi/;
const kamuMu = t => /community_centre|arts_centre|theatre|post_office|public_building|events_venue|conference_centre|kindergarten|clinic/.test(t.amenity || '') || t.office === 'government' || t.tourism === 'museum' || t.building === 'civic' || KAMU_AD.test(t.name || '');
const sayim = {};
const camiler = [], B = [];
let tahmin = 0;
for (const b of ON) {
  const { t, a, cx, cz, n } = b, y = t.building, r = karma(+b.id.slice(1), 1), r2 = karma(+b.id.slice(1), 2);
  let tur, kat = b.kat, kh = 3.05;
  const sanayide = ['industrial', 'warehouse', 'hangar', 'greenhouse'].includes(y) || (['yes', 'commercial', 'retail', 'roof'].includes(y) && a > 350 && sanayi.some(s => icinde(cx, cz, s)));
  if (y === 'mosque' || t.amenity === 'place_of_worship') { camiler.push({ id: b.id, ad: t.name || '', x: +cx.toFixed(1), z: +cz.toFixed(1), a: Math.round(a), n: n.map(p => [+(p[0] - cx).toFixed(1), +(p[1] - cz).toFixed(1)]) }); continue; }
  const dm = Math.hypot(cx - mx, cz - mz), da = Math.hypot(cx - ax, cz - az);
  if (y === 'greenhouse') { tur = CESIT.sera; kat = 1; kh = 4; }
  else if (t.amenity === 'parking' && t.parking !== 'underground' && a > 300) { tur = CESIT.otopark; kat = kat || (a > 900 ? 4 : 2); kh = 3; sayim.otopark = (sayim.otopark || 0) + 1; }
  else if (t.amenity === 'marketplace' && a > 300) { tur = CESIT.ticaret; kat = kat || 1.8; kh = 3.6; sayim.pazar = (sayim.pazar || 0) + 1; }
  else if (/sports_hall|sports_centre/.test(t.leisure || t.building || '') && a > 300) { tur = CESIT.kamu; kat = 2; kh = 4.6; sayim.salon = (sayim.salon || 0) + 1; }
  else if (y === 'yes' && !kat && a > 60 && (USLER.some(s => icinde(cx, cz, s)) || Math.hypot(cx - TERMINAL[0], cz - TERMINAL[1]) < 650)) { tur = a > 900 ? CESIT.sanayi : CESIT.kamu; kat = a > 900 ? 2.2 : a > 160 ? 2 : 1; kh = a > 900 ? 3.7 : 3.4; }   // jet üssü ve havaalanı: alçak hizmet binası ya da hangar, apartman değil
  else if (sanayide && !kamuMu(t)) { tur = CESIT.sanayi; const k = kat || (a > 1500 ? 2.6 : a > 500 ? 2.1 : 1.7); kat = k; kh = 3.7; }
  else if (['school', 'kindergarten', 'university', 'hospital', 'public', 'dormitory', 'fire_station', 'government', 'train_station'].includes(y) || /townhall|courthouse|school|hospital|university|police|library/.test(t.amenity || '') || kamuMu(t)) { tur = CESIT.kamu; kh = 3.5; sayim.kamu = (sayim.kamu || 0) + 1; if (!kat) kat = y === 'hospital' ? 5 : t.tourism === 'museum' ? 2 : a > 500 ? 4 : 3; }
  else {
    if (!kat) {
      tahmin++;
      const k = komsuKat(cx, cz);
      kat = a < 60 ? 1 : a < 130 ? (r < 0.4 ? 2 : 1) : a < 200 ? 2 + (r < 0.45) : a < 300 ? 3 + (r < 0.55) : a < 420 ? 4 + (r < 0.6) : a < 650 ? 5 + (r < 0.6) : a < 1100 ? 6 + Math.floor(r * 2.4) : a < 2600 ? 5 : 3;
      if (y === 'apartments' && kat < 3) kat = 3;
      if (k && a > 190 && a < 2600) kat = Math.round(kat * 0.42 + k * 0.58 + (r - 0.5) * 1.2);
      if (dm < 330) kat = Math.min(kat, 1 + Math.floor(r * 2.6)); else if (dm < 620) kat = Math.min(kat, 3 + (r < 0.3)); else if (da < 900) kat = Math.min(kat, 6);
      if (y === 'roof') kat = 1.4;
      kat = Math.max(1, kat);
    }
    tur = y === 'commercial' || y === 'retail' || y === 'office' || t.shop === 'mall' || (da < 900 && a > 120 && r2 < 0.65) || a > 2600 ? CESIT.ticaret : kat >= 4 || y === 'apartments' ? CESIT.apartman : CESIT.konut;
    if (y === 'hotel' || t.tourism === 'hotel') tur = CESIT.ticaret;
  }
  const yuk = b.yuk || (kat * kh + (tur === CESIT.ticaret ? 1.3 : tur === CESIT.apartman ? 0.9 : 0.5));
  // dikdörtgene yakın mı? (en iyi yönlü sınır kutusunu doldurma oranı)
  let en = null; for (let i = 0; i < n.length; i++) { const p = n[i], q = n[(i + 1) % n.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 2) continue; const u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L]; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const s of n) { const A = s[0] * u[0] + s[1] * u[1], C = -s[0] * u[1] + s[1] * u[0]; a0 = Math.min(a0, A); a1 = Math.max(a1, A); b0 = Math.min(b0, C); b1 = Math.max(b1, C); } const al = (a1 - a0) * (b1 - b0); if (!en || al < en.al) en = { al, u, a0, a1, b0, b1 }; }
  const dolu = en ? a / en.al : 0; const c0 = en ? [(en.a0 + en.a1) / 2, (en.b0 + en.b1) / 2] : [0, 0];
  // çatı: 0 düz, 1 kırma (dikdörtgen), 2 içe çekilmiş kırma (çokgen), 3 sanayi beşik
  let cati = 0; const ince = en ? Math.min(en.a1 - en.a0, en.b1 - en.b0) : 0;
  if (t['roof:shape'] === 'flat') cati = 0;
  else if (tur === CESIT.sanayi) cati = dolu > 0.86 && ince < 70 ? 3 : 0;
  else if (tur === CESIT.sera || (t.amenity === 'marketplace' && dolu > 0.8 && ince < 60)) cati = 3;
  else if (tur === CESIT.otopark) cati = 0;
  else if (y !== 'roof' && kat <= 14) { const ol = tur === CESIT.ticaret ? 0.42 : tur === CESIT.kamu ? 0.6 : kat > 8 ? 0.45 : kat > 1 ? 0.84 : 0.7; if (r2 < ol && ince > 4.5) cati = dolu > 0.9 && ince < 26 ? 1 : ince < 45 ? 2 : 0; }
  B.push({ ...b, tur, kat, yuk, cati, r, kutu: en && [c0[0] * en.u[0] - c0[1] * en.u[1], c0[0] * en.u[1] + c0[1] * en.u[0], en.a1 - en.a0, en.b1 - en.b0, Math.atan2(en.u[1], en.u[0])] });
}
// OSM'de çizilmemiş ama uyduda yapılı görünen sokaklar: sıradan evler (gerçek bina kaydı değil, kimliği 'd' ile başlar)
const SIMGE = YAPILAR.map(y => [...xz(y.enlem, y.boylam), y.r]); // simge yapıların önüne temsilî ev konmaz
let dolgu = 0; for (const [dosya, bas] of [['ham/ara/dolgu.json', 0], ['ham/ara/dolgu_dis.json', 200000]]) if (existsSync(U(dosya)) && !process.argv.includes('--dolgusuz')) JSON.parse(readFileSync(U(dosya), 'utf8')).forEach(([x, z, g, d, u, kat], i) => { i += bas; if (SIMGE.some(q => Math.hypot(x - q[0], z - q[1]) < q[2] + 8)) return; if (z < -14190 && x > -3820 && x < 5840) return;   /* kuzeyde gerçek bina kaydı var */ const c = Math.cos(u), s = Math.sin(u), r = karma(i, 9); dolgu++; B.push({ id: 'd' + i, t: {}, n: [[-g / 2, -d / 2], [g / 2, -d / 2], [g / 2, d / 2], [-g / 2, d / 2]].map(([p, q]) => [x + p * c - q * s, z + p * s + q * c]), a: g * d, cx: x, cz: z, kat, yuk: kat * 3.05 + 0.4, tur: bas ? CESIT.apartman : 0, cati: r < 0.8 ? 1 : 0, r, kutu: [x, z, g, d, u] }); });
// Tarihi Bedesten ve yaya sokaklarındaki sıra dükkânlar (carsi-dolgu.mjs, temsilî)
if (existsSync(U('ham/ara/carsi.json')) && !process.argv.includes('--dolgusuz')) JSON.parse(readFileSync(U('ham/ara/carsi.json'), 'utf8')).forEach(([x, z, g, d, u, kat], i) => { const c = Math.cos(u), s = Math.sin(u), r = karma(i, 21); dolgu++; B.push({ id: 'd' + (100000 + i), t: {}, n: [[-g / 2, -d / 2], [g / 2, -d / 2], [g / 2, d / 2], [-g / 2, d / 2]].map(([p, q]) => [x + p * c - q * s, z + p * s + q * c]), a: g * d, cx: x, cz: z, kat, yuk: kat * 3.05 + 1.1, tur: CESIT.ticaret, cati: r < 0.9 ? 1 : 0, r, kutu: [x, z, g, d, u] }); });
const PARCA = 500; for (const b of B) { b.pi = Math.floor((b.cx - SINIR.x0) / PARCA); b.pj = Math.floor((b.cz - SINIR.z0) / PARCA); }
B.sort((p, q) => p.pj - q.pj || p.pi - q.pi);
{
  const N = B.length, top = B.reduce((s, b) => s + Math.min(b.n.length, 250), 0);
  const mer = new Int32Array(N * 2), bas = new Uint32Array(N + 1), yuk = new Uint16Array(N), tur = new Uint8Array(N), cati = new Uint8Array(N), tohum = new Uint8Array(N), kos = new Int16Array(top * 2), kutu = new Int16Array(N * 5);
  let k = 0; const parcalar = []; let son = '';
  B.forEach((b, i) => {
    const pk = b.pi + ',' + b.pj; if (pk !== son) { parcalar.push([b.pi, b.pj, i, 0]); son = pk; } parcalar.at(-1)[3]++;
    const X = Math.round(b.cx * 10), Z = Math.round(b.cz * 10); mer[i * 2] = X; mer[i * 2 + 1] = Z; bas[i] = k; yuk[i] = Math.round(b.yuk * 10); tur[i] = b.tur; cati[i] = b.cati; tohum[i] = Math.floor(b.r * 256);
    for (const p of b.n.slice(0, 250)) { kos[k * 2] = Math.round(p[0] * 10) - X; kos[k * 2 + 1] = Math.round(p[1] * 10) - Z; k++; }
    if (b.kutu) { kutu[i * 5] = Math.round(b.kutu[0] * 10) - X; kutu[i * 5 + 1] = Math.round(b.kutu[1] * 10) - Z; kutu[i * 5 + 2] = Math.round(b.kutu[2] * 10); kutu[i * 5 + 3] = Math.round(b.kutu[3] * 10); kutu[i * 5 + 4] = Math.round(b.kutu[4] * 10000); }
  }); bas[N] = k;
  const kimlik = B.map(b => b.id), kaynak = Uint8Array.from(B, b => b.id[0] === 'd' ? 2 : b.t['building:levels'] ? 1 : 0);
  const d = paketle({ PARCA, ...SINIR, parcalar, kimlik }, { mer, bas, yuk, tur, cati, tohum, kos, kutu, kaynak });
  writeFileSync(U('public/veri/bina.bin'), d); console.log('bina', N, 'parça', parcalar.length, (d.length / 1e6).toFixed(2) + ' MB', 'kat tahmini', tahmin, 'cami', camiler.length, 'dolgu evi', dolgu, 'türü etiketten', JSON.stringify(sayim));
}
writeFileSync(U('public/veri/cami.json'), JSON.stringify(camiler).replaceAll('İsmail Hakkı Konyalı', 'İbrahim Hakkı Konyalı'));   // haritadaki ad yanlış, levhada İbrahim yazıyor

// ---------- yollar, raylar, pistler ----------
const ul = oku('ulasim.json'), kentte = new Set(ul.map(e => e.id)); if (existsSync(U('ham/osm/anayol.json'))) for (const e of oku('anayol.json')) if (!kentte.has(e.id)) ul.push(e);   // şehir dışı ana yollar
const SINIF = { trunk: 0, primary: 1, secondary: 2, tertiary: 3, residential: 4, unclassified: 4, living_street: 4, service: 5, trunk_link: 6, primary_link: 6, secondary_link: 6, tertiary_link: 6, pedestrian: 7, footway: 8, path: 8, cycleway: 9, track: 10, steps: 8 };
const GEN = [11, 10, 9, 8.5, 7, 4.6, 5.6, 7, 2.4, 2.4, 3.4], anahtar = p => p.lat.toFixed(7) + ',' + p.lon.toFixed(7);
const ic = p => p[0] > SINIR.x0 && p[0] < SINIR.x1 && p[1] > SINIR.z0 && p[1] < SINIR.z1, uzunluk = n => { let L = 0; for (let i = 1; i < n.length; i++) L += Math.hypot(n[i][0] - n[i - 1][0], n[i][1] - n[i - 1][1]); return L; };
const yollar = [], tuneller = [], graf = new Map(), SANTIYE = 11, bagli = s => s <= 7 || s === SANTIYE;
for (const e of ul) {
  const t = e.tags, yapim = t.highway === 'construction' && t.construction in SINIF && SINIF[t.construction] <= 6; if (!t.highway || !(t.highway in SINIF || yapim) || t.area === 'yes' || t.covered === 'yes') continue;
  let altgecit = t.tunnel && t.tunnel !== 'no' && t.tunnel !== 'building_passage'; if (altgecit && (yapim || SINIF[t.highway] > 6)) continue;
  if (altgecit && !nk(e.geometry).every(ic)) { if (uzunluk(nk(e.geometry)) > 250) continue; altgecit = false; }   // şehir dışındaki kısa alt geçit yer düzeyinde çizilir
  if (yapim) t.highway = t.construction;   // yapımı süren yol: şantiye sınıfı
  const s = yapim ? SANTIYE : SINIF[t.highway], tek = t.oneway === 'yes' || t.junction === 'roundabout', L = parseInt(t.lanes); let g = yapim ? (SINIF[t.construction] === 0 ? 14 : 8) : L ? L * 3.4 + 0.6 : GEN[s]; if (!L && !tek && s <= 2) g *= 1.35; if (s === 7 && /Sokak|Sokağı|Çıkmaz/.test(t.name || '')) g = 4.4;
  const y = { s, g, tek, kopru: t.bridge && t.bridge !== 'no', kat: parseInt(t.layer) || 0, n: nk(e.geometry), a: e.geometry.map(anahtar), ad: t.name || '' }; if (altgecit) { tuneller.push(y); continue; } yollar.push(y);
  if (bagli(s) && !y.kopru) y.a.forEach((k, i) => { for (const j of [i - 1, i + 1]) if (j >= 0 && j < y.a.length) { if (!graf.has(k)) graf.set(k, []); graf.get(k).push([y.a[j], Math.hypot(y.n[i][0] - y.n[j][0], y.n[i][1] - y.n[j][1])]); } });
}
// köprü uçlarından rampa: yükseklik uzaklıkla düşer
const YK = 6.2, RAMPA = 130, yukseklik = new Map(), kuyruk = [];
for (const y of yollar) if (y.kopru && bagli(y.s)) for (const k of [y.a[0], y.a.at(-1)]) { yukseklik.set(k, YK); kuyruk.push([k, YK]); }
while (kuyruk.length) { const [k, h] = kuyruk.shift(); if (h < (yukseklik.get(k) || 0)) continue; for (const [m, d] of graf.get(k) || []) { const h2 = h - d * YK / RAMPA; if (h2 > (yukseklik.get(m) || 0) + 0.05) { yukseklik.set(m, h2); kuyruk.push([m, h2]); } } }
function cizgiPaketi(liste, dosya, ek = {}) {
  const N = liste.length, bas = new Uint32Array(N + 1), sinif = new Uint8Array(N), gen = new Uint8Array(N), bayrak = new Uint8Array(N), ilk = new Int32Array(N * 2); let top = 0; liste.forEach(y => top += y.n.length);
  const fark = new Int16Array(top * 2), yk = new Uint8Array(top); let k = 0;
  liste.forEach((y, i) => { bas[i] = k; sinif[i] = y.s; gen[i] = Math.min(255, Math.round(y.g * 4)); bayrak[i] = (y.tek ? 1 : 0) | (y.kopru ? 2 : 0) | (y.ters ? 4 : 0) | (y.dolgu ? 8 : 0); let X = Math.round(y.n[0][0] * 10), Z = Math.round(y.n[0][1] * 10); ilk[i * 2] = X; ilk[i * 2 + 1] = Z; y.n.forEach((p, j) => { const a = Math.round(p[0] * 10), b = Math.round(p[1] * 10); fark[k * 2] = a - X; fark[k * 2 + 1] = b - Z; X = a; Z = b; yk[k] = y.h ? Math.round(y.h[j] * 10) : 0; k++; }); }); bas[N] = k;
  const d = paketle(ek, { bas, sinif, gen, bayrak, ilk, fark, yk }); writeFileSync(U(dosya), d); console.log(dosya, N, 'çizgi', k, 'nokta', (d.length / 1e6).toFixed(2) + ' MB');
}
// Dalış alt geçitleri: tünel parçasının iki ucundan yol boyunca yürüyüp açık rampayı çıkarır; rampa yer düzeyindeki yoldan kesilir
const dugum = new Map(), kesik = new Map(), altgecitler = [];
{
  const RAMPA_A = 105, ENAZ = 48, ARA = 150, ekle = (k, d) => { if (!dugum.has(k)) dugum.set(k, []); dugum.get(k).push(d); };
  yollar.forEach((y, w) => { if (y.s <= 6 && !y.kopru) y.a.forEach((k, i) => { if (i) ekle(k, { w, i, j: i - 1 }); if (i < y.a.length - 1) ekle(k, { w, i, j: i + 1 }); }); });
  const tunelUcu = new Map(); tuneller.forEach((y, w) => { for (const k of [y.a[0], y.a.at(-1)]) tunelUcu.set(k, w); });
  // yan yana iki yönün arası dardır: genişlik, ortada 0,8 m duvar kalacak kadar
  const ortaN = y => y.n[y.n.length >> 1], yonN = y => { const a = y.n[0], b = y.n.at(-1), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  for (const y of tuneller) { y.tg = y.g; const d = yonN(y), m = y.n[0]; for (const q of tuneller) { if (q === y) continue; const e = yonN(q); if (Math.abs(d[0] * e[0] + d[1] * e[1]) < 0.97) continue; for (const p of q.n) { const r = [p[0] - m[0], p[1] - m[1]], boy = r[0] * d[0] + r[1] * d[1], yan = Math.abs(-r[0] * d[1] + r[1] * d[0]); if (boy > -20 && boy < 220 && yan > 4 && yan < y.g + 0.8) y.tg = Math.min(y.tg, yan - 0.8); } } y.tg = Math.max(4.4, y.tg); }
  const yuru = (k, yon) => {   // k düğümünden yon doğrultusunda: geçilen parçalar, uzunluk ve varsa sonraki tünel
    const n = [], iz = []; let L = 0, once = null, dur = false, kavsak = null;
    while (!dur && L < ARA) {
      let iyi = null, en = 0.72; for (const c of dugum.get(k) || []) { if (once && c.w === once.w && c.j === once.i) continue; const y = yollar[c.w], a = y.n[c.i], b = y.n[c.j], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.05) continue; const p = ((b[0] - a[0]) * yon[0] + (b[1] - a[1]) * yon[1]) / l; if (p > en) { en = p; iyi = { ...c, l, d: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }; } }
      if (!iyi) break; const y = yollar[iyi.w], a = y.n[iyi.i], b = y.n[iyi.j]; if (!n.length) n.push(a); n.push(b); iz.push({ ...iyi, bas: L }); L += iyi.l; yon = iyi.d; once = iyi; k = y.a[iyi.j];
      if (tunelUcu.has(k)) return { n, iz, L, tunel: k }; if (kavsak === null && (dugum.get(k) || []).length > 2) kavsak = L;
    }
    return { n, iz, L, boy: Math.min(L, Math.max(ENAZ, Math.min(RAMPA_A, kavsak ?? 1e9))) };
  };
  const kes = (iz, L) => { for (const p of iz) { if (p.bas >= L) break; const u = Math.min(1, (L - p.bas) / p.l), i = Math.min(p.i, p.j), t0 = p.i < p.j ? 0 : 1 - u, t1 = p.i < p.j ? u : 1; if (!kesik.has(p.w)) kesik.set(p.w, []); kesik.get(p.w).push([i, t0, t1]); } };
  const kisalt = (n, L) => { const s = [n[0]]; for (let i = 1; i < n.length; i++) { const a = n[i - 1], b = n[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l >= L) { s.push([a[0] + (b[0] - a[0]) * L / l, a[1] + (b[1] - a[1]) * L / l]); break; } s.push(b); L -= l; } return s; };
  const bitti = new Set(); let rampa = 0;
  for (const y of tuneller) {
    altgecitler.push({ tip: 0, s: y.s, g: y.tg, n: y.n });
    for (const son of [false, true]) {
      const k = son ? y.a.at(-1) : y.a[0], n = son ? y.n : [...y.n].reverse(), a = n.at(-2), b = n.at(-1), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; if (bitti.has(k)) continue;
      const r = yuru(k, [(b[0] - a[0]) / l, (b[1] - a[1]) / l]); if (r.n.length < 2) continue; bitti.add(k);
      if (r.tunel && r.tunel !== k) { bitti.add(r.tunel); kes(r.iz, r.L); altgecitler.push({ tip: 2, s: y.s, g: y.tg, n: r.n }); } else { kes(r.iz, r.boy); altgecitler.push({ tip: 1, s: y.s, g: y.tg, n: kisalt(r.n, r.boy) }); rampa++; }
    }
  }
  console.log('alt geçit', tuneller.length, 'rampa', rampa, 'iki tünel arası', altgecitler.filter(a => a.tip === 2).length);
}
// kesilen parçaları yoldan çıkarır, yolu gerekirse böler
const kesikYollar = yollar.flatMap((y, w) => { const K = kesik.get(w); if (!K) return [y]; const s = []; let c = null; const nokta = (i, t) => t <= 0 ? [y.n[i], y.a[i]] : t >= 1 ? [y.n[i + 1], y.a[i + 1]] : [[y.n[i][0] + (y.n[i + 1][0] - y.n[i][0]) * t, y.n[i][1] + (y.n[i + 1][1] - y.n[i][1]) * t], null]; for (let i = 0; i < y.n.length - 1; i++) { let t = 0; const ekle = (u, v) => { if (v - u < 1e-4) return; const p = nokta(i, u), q = nokta(i, v); if (!c || u > 0) s.push(c = { ...y, n: [p[0]], a: [p[1]] }); c.n.push(q[0]); c.a.push(q[1]); if (v < 1) c = null; }; for (const [, u, v] of K.filter(k => k[0] === i).sort((p, q) => p[1] - q[1])) { ekle(t, u); if (v > t) t = v; c = null; } ekle(t, 1); } return s; });
const sinirda = (a, b) => { let u = 0, v = 1; for (let i = 0; i < 24; i++) { const m = (u + v) / 2; ic([a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m]) ? u = m : v = m; } return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; };   // a içeride, b dışarıda: sınırı kestiği yer
const kirp = l => l.flatMap(y => { const s = []; let c = null; y.n.forEach((p, i) => { const once = y.n[i - 1], h = y.kopru ? YK : yukseklik.get(y.a?.[i]) || 0; if (ic(p)) { if (!c) { s.push(c = { ...y, n: [], h: [] }); if (once) { c.n.push(sinirda(p, once)); c.h.push(h); } } c.n.push(p); c.h.push(h); } else { if (c) { c.n.push(sinirda(once, p)); c.h.push(c.h.at(-1)); } c = null; } }); return s.filter(q => q.n.length > 1); });
const yolK = kirp(kesikYollar).sort((p, q) => q.s - p.s); cizgiPaketi(yolK, 'public/veri/yol.bin');
// Şehir dışındaki ana yollar: arazi üstünde pürüzsüz boy kesiti, çukur yerde toprak dolgu, kavşakta köprü
{
  const Y = yukseklikci(paketAc((b => b.buffer.slice(b.byteOffset, b.byteOffset + b.length))(readFileSync(U('public/veri/arazi.bin'))))), DIS = 36000, dista = p => !ic(p) && Math.abs(p[0]) < DIS && Math.abs(p[1]) < DIS;
  const uz = []; for (const y of yollar) { if (y.s > 6 && y.s !== SANTIYE || !y.n.some(p => !ic(p))) continue;
    // sık noktala, sonra dışta kalan parçaları ayır
    const n = [y.n[0]], a = [y.a[0]], adim = y.s === 0 || y.s === SANTIYE || y.s === 6 ? 22 : 34; for (let i = 1; i < y.n.length; i++) { const p = y.n[i - 1], q = y.n[i], m = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / adim)); for (let k = 1; k <= m; k++) { n.push([p[0] + (q[0] - p[0]) * k / m, p[1] + (q[1] - p[1]) * k / m]); a.push(k === m ? y.a[i] : null); } }
    let c = null; for (let i = 0; i < n.length; i++) { if (dista(n[i])) { if (!c) { uz.push(c = { ...y, n: [], a: [] }); if (i && ic(n[i - 1])) { let u = n[i], v = n[i - 1]; for (let k = 0; k < 24; k++) { const m = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2]; ic(m) ? v = m : u = m; } c.n.push(u); c.a.push('sinir'); } } c.n.push(n[i]); c.a.push(a[i]); } else { if (c && ic(n[i])) { let u = n[i - 1], v = n[i]; for (let k = 0; k < 24; k++) { const m = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2]; ic(m) ? v = m : u = m; } c.n.push(u); c.a.push('sinir'); } c = null; } } }
  const U2 = uz.filter(y => y.n.length > 1), D = [], ad = new Map();   // düğümler: x, z, zemin, alt sınır, yükseklik, komşular
  for (const y of U2) { y.d = y.n.map((p, i) => { const k = y.a[i]; if (k && k !== 'sinir' && ad.has(k)) { const q = D[ad.get(k)]; if (y.kopru) q.kopru = true; return ad.get(k); } const a = y.n[Math.max(0, i - 1)], b = y.n[Math.min(y.n.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * (y.g / 2 + 1), nz = (b[0] - a[0]) / l * (y.g / 2 + 1), z = Y(...p); D.push({ p, z, en: Math.max(z, Y(p[0] + nx, p[1] + nz), Y(p[0] - nx, p[1] - nz)), h: 0, k: [], sabit: k === 'sinir', kopru: !!y.kopru }); if (k && k !== 'sinir') ad.set(k, D.length - 1); return D.length - 1; }); for (let i = 1; i < y.d.length; i++) { D[y.d[i]].k.push(y.d[i - 1]); D[y.d[i - 1]].k.push(y.d[i]); } }
  for (const d of D) { d.alt = d.sabit ? d.z : d.en; d.h = d.alt; }
  const gev = n => { for (let t = 0; t < n; t++) for (let r = 0; r < 2; r++) for (let i = r ? D.length - 1 : 0; r ? i >= 0 : i < D.length; r ? i-- : i++) { const d = D[i]; if (d.sabit || !d.k.length) continue; let s = 0; for (const k of d.k) s += D[k].h; d.h = Math.min(d.z + 24, Math.max(d.alt, s / d.k.length)); } };
  gev(24);
  const hucre = new Map(); D.forEach((d, i) => { if (d.kopru) return; const k = Math.floor(d.p[0] / 25) + ',' + Math.floor(d.p[1] / 25); if (!hucre.has(k)) hucre.set(k, []); hucre.get(k).push(i); });
  for (const y of U2) if (y.kopru) for (const i of y.d) { const d = D[i], a = Math.floor(d.p[0] / 25), b = Math.floor(d.p[1] / 25); let ust = d.z; for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) for (const j of hucre.get((a + u) + ',' + (b + v)) || []) if (!D[j].k.includes(i)) ust = Math.max(ust, D[j].h); d.alt = Math.max(d.alt, Math.min(d.z + 22, ust + 6.6)); d.h = d.alt; }
  gev(60);
  for (const y of U2) { y.h = y.d.map((i, k) => Math.max(0, Math.min(25.4, D[i].h - Y(...y.n[k])))); y.dolgu = !y.kopru; }
  U2.sort((p, q) => q.s - p.s); cizgiPaketi(U2, 'public/veri/yol_uzak.bin'); const H = U2.flatMap(y => y.h); console.log('şehir dışı yol km', (U2.reduce((s, y) => s + uzunluk(y.n), 0) / 1000).toFixed(0), 'en yüksek dolgu', Math.max(...H).toFixed(1), 'ortalama', (H.reduce((a, b) => a + b) / H.length).toFixed(2), 'köprü', U2.filter(y => y.kopru).length);
}
writeFileSync(U('public/veri/altgecit.json'), JSON.stringify(altgecitler.filter(a => a.n.every(ic)).map(a => ({ t: a.tip, s: a.s, g: +a.g.toFixed(2), n: a.n.flatMap(p => [+p[0].toFixed(2), +p[1].toFixed(2)]) }))));
const RAY = { rail: 0, tram: 1, construction: 2 }, raylar = ul.filter(e => e.tags.railway in RAY && !(e.tags.tunnel)).map(e => ({ s: RAY[e.tags.railway], g: e.tags.railway === 'rail' ? 3.2 : 3, tek: true, kopru: e.tags.bridge === 'yes', n: nk(e.geometry), a: e.geometry.map(anahtar) }));
cizgiPaketi(kirp(raylar), 'public/veri/ray.bin');
const pist = { cizgi: [], alan: [] };
for (const e of ul) { const a = e.tags.aeroway; if (!a) continue; const n = nk(e.geometry).map(p => p.map(v => +v.toFixed(1))); if (a === 'runway' || a === 'taxiway' || a === 'stopway') pist.cizgi.push({ tur: a, gen: parseFloat(e.tags.width) || (a === 'taxiway' ? 20 : 45), ref: e.tags.ref || '', n }); else if (a === 'apron' || a === 'helipad') pist.alan.push({ tur: a, n }); }
writeFileSync(U('public/veri/pist.json'), JSON.stringify(pist));
boya.sort((p, q) => q.a - p.a); const yuv = n => n.map(p => [+p[0].toFixed(1), +p[1].toFixed(1)]);
writeFileSync(U('ham/ara/boya.json'), JSON.stringify({ SINIR, alanlar: boya.map(b => ({ tur: b.tur, n: yuv(b.n), d: b.d?.map(yuv) })), cizgiler: cizgiler.map(c => ({ tur: c.tur, n: yuv(c.n) })), yollar: yolK.map(y => ({ s: y.s, g: y.g, n: yuv(y.n) })), raylar: raylar.map(y => ({ s: y.s, n: yuv(y.n) })), pist, binalar: [...B, ...ON.filter(b => b.t.building === 'mosque')].map(b => yuv(b.n)), agaclar: oku('agaclar.json').map(e => xz(e.lat, e.lon).map(v => +v.toFixed(1))) }));
