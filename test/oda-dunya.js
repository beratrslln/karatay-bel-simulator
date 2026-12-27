// Oda ağı denemelerinin sahte dünyası: saat, hat ve sunucu. Aynı tohumla hep aynı sonucu verir. Testler buradan alır; kendisi test değildir.
import assert from 'node:assert/strict'; import { OdaAg } from '../public/js/oda-ag.js'; import { durumOku, paketYaz, KISI } from '../public/js/oda-paket.js';

export const rasgele = t => () => { t = t + 0x6D2B79F5 | 0; let r = Math.imul(t ^ t >>> 15, 1 | t); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; };
export const sukunet = async () => { for (let i = 0; i < 6; i++) await null; };
/** Sahte dünya: saat, hat ve sözleşmedeki kadar oda sunucusu. gec: tek yön gecikme (ms), kayip: ikili paketin düşme olasılığı, toplu: sunucunun dağıtım aralığı (0: hemen).
 *  yayin: gerçek sunucudaki gibi, bu kadar ms'de bir oyuncu başına en yeni durum. tcp: { gec, titreme, donma, ara } ag-bozucu.mjs'deki hat: sıra bozulmaz, hiçbir şey düşmez; donunca iki yön de tutulur, birikenler sonra birden gelir */
export function dunya({ gec = () => 20, kayip = 0, toplu = 0, saat0 = 5000, tohum = 7, dog = null, tcp = null, yayin = 0 } = {}) {
  const r = rasgele(tohum), D = { t: 0, kuyruk: [], no: 0, sessiz: false, acilmaz: false, odalar: new Map(), soketler: [], giden: [], r };
  const zamanla = (f, ms) => { const id = ++D.no; D.kuyruk.push({ id, t: D.t + Math.max(0, ms), f }); return id; }, birak = id => { const i = D.kuyruk.findIndex(k => k.id === id); if (i >= 0) D.kuyruk.splice(i, 1); };
  D.ilerlet = async ms => { const son = D.t + ms; for (;;) { let k = null; for (const x of D.kuyruk) if (x.t <= son && (!k || x.t < k.t || x.t === k.t && x.id < k.id)) k = x; if (!k) break; D.kuyruk.splice(D.kuyruk.indexOf(k), 1); D.t = Math.max(D.t, k.t); k.f(); await sukunet(); } D.t = son; };
  const hat = (ws, yon) => {
    const h = ws.hat ||= { an: [0, 0], don: [] }; let an = Math.max(h.an[yon], D.t + Math.max(0, tcp.gec + (r() * 2 - 1) * tcp.titreme)); if (tcp.donma) { const l = h.don; if (!l.length) { const b = D.t + tcp.ara * (0.4 + r() * 0.8); l.push([b, b + tcp.donma]); } while (l.at(-1)[1] <= an) { const b = l.at(-1)[1] + Math.max(20, (tcp.ara - tcp.donma) * (0.6 + r() * 0.8)); l.push([b, b + tcp.donma * (0.7 + r() * 0.6)]); } for (const [b, e] of l) if (an >= b && an < e) an = e; } return h.an[yon] = an;
  };
  D.saat = () => Math.round(D.t + saat0);
  const yolla = (ws, v) => { const sira = typeof v === 'string'; if (!sira && (D.kes || r() < kayip)) return; let an = tcp ? hat(ws, 1) : D.t + gec(r); if (sira) an = ws.gelis = Math.max(an, ws.gelis); zamanla(() => { if (ws.readyState === 1 && !D.sessiz) ws.onmessage?.({ data: v }); }, an - D.t); }, json = (ws, o) => yolla(ws, JSON.stringify(o));
  const kimlik = ({ no, ad, renk }) => ({ no, ad, renk }), herkese = (o, m, haric) => { for (const p of o.kisi.values()) if (p !== haric && p.ws) json(p.ws, m); };
  const bagla = (ws, o, p) => { p.ws = ws; ws.oda = o; ws.kisi = p; p.anahtar = 'a' + ++D.no; json(ws, { t: 'oda', kod: o.kod, no: p.no, anahtar: p.anahtar, kurucu: o.kurucu, dunya: o.dunya, zaman: D.saat(), oyuncular: [...o.kisi.values()].map(kimlik) }); };
  D.ayril = (o, p) => { o.kisi.delete(p.no); herkese(o, { t: 'gitti', no: p.no }); if (o.kurucu === p.no && o.kisi.size) { o.kurucu = [...o.kisi.keys()][0]; herkese(o, { t: 'kurucu', no: o.kurucu }); } };
  const al = (ws, v) => {
    if (D.sessiz) return; const o = ws.oda, p = ws.kisi; D.giden.push({ t: D.t, v, p }); if (typeof v !== 'string') { if (!p) return; const { d } = durumOku(new DataView(v)); p.son = d; if (toplu) p.tampon = v; else if (yayin) { p.tampon = v; if (!o.sirada) { o.sirada = true; zamanla(() => { o.sirada = false; o.sonD = D.t; dagit(o); }, Math.max(0, (o.sonD ?? -1e9) + yayin - D.t)); } } else for (const x of o.kisi.values()) if (x !== p && x.ws) yolla(x.ws, paketYaz([{ no: p.no, tampon: v }])); return; }
    const m = JSON.parse(v); if (m.t === 'ping') json(ws, { t: 'pong', a: m.a, z: D.saat() });
    else if (m.t === 'kur') { const o = { kod: 'KNYA', kurucu: 1, dunya: m.dunya, kisi: new Map() }, p = { no: 1, ad: m.ad, renk: m.renk }; o.kisi.set(1, p); D.odalar.set(o.kod, o); bagla(ws, o, p); }
    else if (m.t === 'gir') { const o = D.odalar.get(m.kod); if (!o) return json(ws, { t: 'hata', kod: 'yok', metin: 'Bu kodla oda bulunamadı.' }); const e = m.anahtar && [...o.kisi.values()].find(x => x.anahtar === m.anahtar); if (e) { bagla(ws, o, e); return herkese(o, { t: 'geldi', oyuncu: kimlik(e), dondu: true }, e); } if (o.kisi.size >= KISI) return json(ws, { t: 'hata', kod: 'dolu', metin: 'Oda dolu.' }); let no = 1; while (o.kisi.has(no)) no++; const p = { no, ad: m.ad, renk: m.renk }; o.kisi.set(no, p); bagla(ws, o, p); herkese(o, { t: 'geldi', oyuncu: kimlik(p) }, p); }
    else if (m.t === 'isaret') { const h = o.kisi.get(m.kime); if (h?.ws) json(h.ws, { t: 'isaret', kim: p.no, veri: m.veri }); }
    else if (m.t === 'cik') D.ayril(o, p); else if (m.t === 'dunya') { o.dunya = { saat: m.saat, hava: m.hava }; herkese(o, { t: 'dunya', ...o.dunya }, p); } else if (m.t === 'olay') { const y = { t: 'olay', kim: p.no, ad: m.ad, veri: m.veri }; if (m.kime == null) herkese(o, y, p); else json(o.kisi.get(m.kime).ws, y); }
  };
  const dagit = o => { const l = [...o.kisi.values()]; for (const p of l) { const s = l.filter(x => x !== p && x.tampon).map(x => ({ no: x.no, tampon: x.tampon })); if (s.length && p.ws) yolla(p.ws, paketYaz(s)); } for (const p of l) p.tampon = null; };
  if (toplu) { const hepsi = () => { for (const o of D.odalar.values()) dagit(o); zamanla(hepsi, toplu); }; zamanla(hepsi, toplu); }
  D.WS = class { constructor(adres) { this.adres = adres; this.readyState = 0; this.gelis = this.gidis = 0; D.soketler.push(this); if (D.sessiz) return; zamanla(() => { if (this.readyState) return; if (D.acilmaz) { this.readyState = 3; this.onerror?.({}); this.onclose?.({ code: 1006 }); return; } this.readyState = 1; this.onopen?.(); }, gec(r) * 2); }
    send(v) { if (this.readyState !== 1) throw new Error('kapalı'); const sira = typeof v === 'string'; if (!sira && r() < kayip) return; let an = tcp ? hat(this, 0) : D.t + gec(r); if (sira) an = this.gidis = Math.max(an, this.gidis); zamanla(() => { if (!this.kesik) al(this, v); }, an - D.t); }
    close() { if (this.readyState > 1) return; this.readyState = 3; if (this.kisi?.ws === this) { this.kisi.ws = null; this.kisi.tampon = null; if (this.oda.kisi.has(this.kisi.no)) herkese(this.oda, { t: 'bekle', no: this.kisi.no }); } zamanla(() => this.onclose?.({ code: 1000 }), 1); }
    kes(code = 1006) { this.readyState = 3; this.kesik = true; if (this.kisi?.ws === this) { this.kisi.ws = null; this.kisi.tampon = null; if (this.oda.kisi.has(this.kisi.no)) herkese(this.oda, { t: 'bekle', no: this.kisi.no }); } this.onclose?.({ code }); } };
  // sahte doğrudan yol: sunucudan geçen işaretlerle eşleşir, sonra paketler sunucuya uğramadan gider. D.kanal(false) hepsini kapatır, D.kes true iken iki yol da susar
  D.kanallar = []; D.kapali = false; D.kes = false; D.kanal = v => { D.kapali = !v; if (v) for (const k of D.kanallar) for (const [no, x] of k.kisi) if (x.baslat) k.isaret(no, { teklif: k.id }); };
  D.Dog = class { constructor({ isaret, durumGeldi, buz }) { Object.assign(this, { isaret, durumGeldi, buz, id: D.kanallar.length, kisi: new Map(), bitti: false }); D.kanallar.push(this); } oyuncu(no, baslat) { if (this.acik(no)) return; this.kisi.set(no, { baslat, es: null }); if (baslat) this.isaret(no, { teklif: this.id }); } gitti(no) { this.kisi.delete(no); } kapat() { this.bitti = true; this.kisi.clear(); }
    isaretGeldi(kim, v) { const k = this.kisi.get(kim); if (!k) return; k.es = D.kanallar[v.teklif ?? v.yanit]; if ('teklif' in v) this.isaret(kim, { yanit: this.id }); } acik(no) { const k = this.kisi.get(no); return !!k?.es && !k.es.bitti && !D.kapali; } gecikme(no) { return this.acik(no) ? 12.4 : null; }
    yolla(t) { let n = 0; for (const [no, k] of this.kisi) { if (!this.acik(no)) continue; n++; if (D.kes || r() < dog.kayip) continue; const ben = [...k.es.kisi].find(([, x]) => x.es === this)?.[0]; zamanla(() => { if (!k.es.bitti && !D.kapali) k.es.durumGeldi(ben, t.slice(0)); }, dog.gec(r)); } return n; } };
  D.ag = (ek = {}) => new OdaAg({ adres: 'ws://sahte/oda', WS: D.WS, simdi: () => D.t, zamanla, birak, Dogrudan: dog ? D.Dog : null, ...ek }); D.bekle = async (soz, ms = 1000) => { let s = null; soz.then(v => { s = { v }; }, h => { s = { h }; }); const son = D.t + ms; while (!s && D.t < son) { await D.ilerlet(10); await sukunet(); } assert.ok(s, 'yanıt gelmedi'); if (s.h) throw s.h; return s.v; };
  D.ikili = async () => { const a = D.ag(), b = D.ag(); await D.bekle(a.kur({ ad: 'Ali', renk: 0, dunya: { saat: 10, hava: 'acik' } })); await D.bekle(b.gir('KNYA', { ad: 'Ece', renk: 3 })); await D.ilerlet(1500); return [a, b]; };
  return D;
}
export const jet = o => ({ x: 0, y: 500, z: 0, q: [0, 0, 0, 1], hx: 0, hy: 0, hz: 0, devir: 0.7, ay: 0, takim: 0, duman: false, yerde: false, askida: false, kaza: false, ...o }), durum = (j, yaya = null, ek) => ({ z: 0, bekliyor: false, jet: jet(j), yaya, ...ek });
/** Dönen, hızlanan, tırmanan jet: 1 ms adımla sayısal yol. 6 g'ye kadar dönüş */
export function yolYap(sn) {
  const l = []; let x = 3000, y = 900, z = -2000, b = 0.4; for (let i = 0; i <= sn * 1000; i++) { const t = i / 1000, V = 170 + 80 * Math.sin(t * 0.35), a = 58 * Math.sin(t * 0.9), g = 0.3 * Math.sin(t * 0.5), c = Math.cos(g), hx = V * Math.sin(b) * c, hy = V * Math.sin(g), hz = -V * Math.cos(b) * c, r = -Math.atan(a / 9.81), B = -b; l.push({ x, y, z, hx, hy, hz, q: [Math.sin(g / 2) * Math.cos(B / 2) * Math.cos(r / 2) + Math.cos(g / 2) * Math.sin(B / 2) * Math.sin(r / 2), Math.cos(g / 2) * Math.sin(B / 2) * Math.cos(r / 2) - Math.sin(g / 2) * Math.cos(B / 2) * Math.sin(r / 2), Math.cos(g / 2) * Math.cos(B / 2) * Math.sin(r / 2) - Math.sin(g / 2) * Math.sin(B / 2) * Math.cos(r / 2), Math.cos(g / 2) * Math.cos(B / 2) * Math.cos(r / 2) + Math.sin(g / 2) * Math.sin(B / 2) * Math.sin(r / 2)] }); x += hx / 1000; y += hy / 1000; z += hz / 1000; b += a / (V * c) / 1000; }
  return t => { const i = Math.max(0, Math.min(l.length - 2, Math.floor(t))), u = t - i, p = l[i], n = l[i + 1]; return { ...p, x: p.x + (n.x - p.x) * u, y: p.y + (n.y - p.y) * u, z: p.z + (n.z - p.z) * u }; };
}
export const aci = (a, b) => 2 * Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3])));
/** a yolu uçar, b izler: gösterilen yerin gerçek yoldan sapması ve kareden kareye hız değişimi */
export async function izle(D, a, b, sn, kareA = 1000 / 60, her = null) {
  const yol = yolYap(sn + 3), t0 = D.t, saatler = [], O = { sapma: 0, sicrama: 0, don: 0, hiz: 0, yas: 0, n: 0, sapmalar: [] }; let once = null, v0 = null, sonA = -1e9;
  while (D.t < t0 + sn * 1000) {
    await D.ilerlet(1000 / 60); her?.((D.t - t0) / 1000); if (D.t - sonA >= kareA - 1) { sonA = D.t; a.yolla(durum(yol(D.t - t0)), D.t); } saatler.push([a.saat(D.t), D.t]); const [o] = b.oku(D.t); if (!o || D.t < t0 + 3000) continue;
    const z = b.saat(D.t) - o.yas; let i = saatler.length - 1; while (i > 0 && saatler[i - 1][0] > z) i--; const [z1, t1] = saatler[i], [z0, tt] = saatler[Math.max(0, i - 1)], t = z1 > z0 ? tt + (z - z0) / (z1 - z0) * (t1 - tt) : t1, g = yol(t - t0), s = Math.hypot(o.jet.x - g.x, o.jet.y - g.y, o.jet.z - g.z);
    O.sapmalar.push(s); O.sapma = Math.max(O.sapma, s); O.don = Math.max(O.don, aci(o.jet.q, g.q)); O.hiz = Math.max(O.hiz, Math.hypot(o.jet.hx - g.hx, o.jet.hy - g.hy, o.jet.hz - g.hz)); O.yas += o.yas; O.n++;
    if (once) { const dt = (D.t - once[3]) / 1000, v = [(o.jet.x - once[0]) / dt, (o.jet.y - once[1]) / dt, (o.jet.z - once[2]) / dt]; if (v0) O.sicrama = Math.max(O.sicrama, Math.hypot(v[0] - v0[0], v[1] - v0[1], v[2] - v0[2])); v0 = v; } once = [o.jet.x, o.jet.y, o.jet.z, D.t];
  } O.yas /= O.n; O.sapmalar.sort((x, y) => x - y); O.p95 = O.sapmalar[Math.floor(O.sapmalar.length * 0.95)]; delete O.sapmalar; return O;
}

// ---- araba: hızlanma, viraj, fren ----
export const ARABA = { tur: 'araba', b: 1, r1: [200, 10, 10], r2: [200, 10, 10], egim: 0, yatis: 0, hiz: 0, direksiyon: 0, fren: false, far: false, geri: false, el: false, taksi: false, kayma: 0, devir: 0.5 };
/** Sürüş: bolumler [süre sn, ivme m/s², eğrilik 1/m] (eğrilik + sağa döner), v0: ilk hız. 1 ms adımla sayısal yol; direksiyon 0,25 sn'de kırılır. Dönüş: t (ms) → { x, y, z, bas, hiz } */
export function surYap(bolumler, v0 = 0) {
  const l = []; let x = 400, z = 200, b = 0.7, v = v0, k = 0; for (const [sn, ivme, egri] of bolumler) { const y = Math.sign(v); for (let i = 0; i < sn * 1000; i++) {   // hız sıfırlanınca bölüm bitene kadar durur
    l.push({ x, y: 3, z, bas: b, hiz: v, vx: v * Math.sin(b), vz: -v * Math.cos(b) }); v += ivme / 1000; if (y && v * y <= 0) v = 0; k += Math.max(-0.0004, Math.min(0.0004, egri - k)); b += v * k / 1000; x += v * Math.sin(b) / 1000; z -= v * Math.cos(b) / 1000; } }
  return t => { const i = Math.max(0, Math.min(l.length - 2, Math.floor(t))), u = Math.max(0, Math.min(1, t - i)), p = l[i], n = l[i + 1], c = q => p[q] + (n[q] - p[q]) * u; return { x: c('x'), y: 3, z: c('z'), bas: c('bas'), hiz: c('hiz'), vx: c('vx'), vz: c('vz') }; };
}
/** a sürer, b izler. Dönüş: yaşa göre sapma (m), yön sapması (rad), kareden kareye hız sıçraması (m/sn), gecikme (ms), gerçek yere uzaklık (m); hepsi [orta, yüzde 95, en çok]. geri: ters yöne giden kare; yavas: görüntünün gerçeğin yarısından yavaş aktığı süre (ms) */
export async function surusOlc(D, a, b, yol, sn, { bas = 0, her = null, kare = 1000 / 60 } = {}) {
  const t0 = D.t, saat = [], S = [], Y = [], J = [], G = [], U = []; let once = null, v0 = null, geri = 0, yavas = 0, yok = 0; const sar = c => Math.atan2(Math.sin(c), Math.cos(c));
  while (D.t < t0 + sn * 1000) {
    await D.ilerlet(kare); her?.((D.t - t0) / 1000); const y = yol(D.t - t0); a.yolla(durum({ yerde: true }, { x: y.x, y: y.y, z: y.z, bas: y.bas, surat: Math.abs(y.hiz), egim: 0, kos: false, yerde: true, binek: { ...ARABA, hiz: y.hiz } }), D.t); saat.push([a.saat(D.t), D.t]); const [o] = b.oku(D.t); if (D.t < t0 + bas * 1000) continue; if (!o?.yaya) { yok++; continue; }
    const z = b.saat(D.t) - o.yas; let i = saat.length - 1; while (i > 0 && saat[i - 1][0] > z) i--; const [z1, t1] = saat[i], [z2, t2] = saat[Math.max(0, i - 1)], t = z1 > z2 ? t2 + (z - z2) / (z1 - z2) * (t1 - t2) : t1, g = yol(t - t0), q = o.yaya; S.push(Math.hypot(q.x - g.x, q.z - g.z)); Y.push(Math.abs(sar(q.bas - g.bas))); G.push(D.t - t); U.push(Math.hypot(q.x - y.x, q.z - y.z));
    if (once) { const dt = (D.t - once[2]) / 1000, v = [(q.x - once[0]) / dt, (q.z - once[1]) / dt], h = Math.hypot(g.vx, g.vz); if (v0) J.push(Math.hypot(v[0] - v0[0], v[1] - v0[1])); v0 = v; if (h > 2) { if (v[0] * g.vx + v[1] * g.vz < -0.5) geri++; if (Math.hypot(...v) < h / 2) yavas += dt * 1000; } } once = [q.x, q.z, D.t];
  }
  const f = l => { l.sort((p, q) => p - q); return [0.5, 0.95, 1].map(k => +(l[Math.min(l.length - 1, Math.floor(l.length * k))] ?? NaN).toFixed(3)); }; return { n: S.length, sapma: f(S), yon: f(Y), sicrama: f(J), gecikme: f(G), uzak: f(U), geri, yavas: Math.round(yavas), yok };
}
