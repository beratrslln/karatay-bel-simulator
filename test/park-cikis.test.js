// Park yerinden çıkış: sıkışık yerden yalnız gazla çıkılır, önü açık araba yerinden oynatılmaz, trafik yol verir, dayanıp itilen araba ağır ağır kayar.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { registerHooks } from 'node:module';
registerHooks({ resolve(ad, b, s) { return ad === 'three' ? { url: new URL('../public/vendor/three/three.module.js', import.meta.url).href, shortCircuit: true } : ad === './araba-model.js' ? { url: new URL('./kutu-araba.js', import.meta.url).href, shortCircuit: true } : s(ad, b); } });
const g2 = () => new Proxy({}, { get: (h, a) => a in h ? h[a] : a === 'getImageData' || a === 'createImageData' ? (x, y, w, q) => ({ data: new Uint8ClampedArray(((w || x) * (q || y) || 1) * 4) }) : a === 'measureText' ? () => ({ width: 9 }) : typeof a === 'string' && /^create/.test(a) ? () => ({ addColorStop() {} }) : () => {}, set: (h, a, v) => { h[a] = v; return true; } }); globalThis.document = { createElement: () => ({ width: 1, height: 1, style: {}, getContext: () => g2() }) };
const agAl = globalThis.fetch; globalThis.fetch = async u => { if (!String(u).startsWith('file:')) return agAl(u); const b = fs.readFileSync(new URL(u)); return { ok: true, arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.length), json: async () => JSON.parse(b), text: async () => b.toString(), blob: async () => new Blob([b]) }; };
const THREE = await import('three'), { arabaKur } = await import('../public/js/araba-oyun.js'), { Trafik } = await import('../public/js/trafik.js'), { paketAc } = await import('../public/js/paket.js'), { Yaya, Tabanlar } = await import('../public/js/yaya.js'), { yukseklikci } = await import('../public/js/izgara.js'), oku = ad => { const b = fs.readFileSync(new URL('../public/veri/' + ad, import.meta.url)); return paketAc(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const Y = oku('yol.bin'), zemin = yukseklikci(oku('arazi.bin')), cizgiler = []; for (let i = 0; i < Y.sinif.length; i++) { if (Y.sinif[i] > 3) continue; let x = Y.ilk[i * 2], z = Y.ilk[i * 2 + 1]; const n = []; for (let k = Y.bas[i]; k < Y.bas[i + 1]; k++) { x += Y.fark[k * 2]; z += Y.fark[k * 2 + 1]; n.push(x / 10, Y.yk[k] / 10, z / 10); } cizgiler.push({ s: Y.sinif[i], gen: Y.gen[i] / 4, tek: !!(Y.bayrak[i] & 1), n: Float32Array.from(n) }); }
const SINIR = [-8000, -15000, 10000, 5600], yaya = new Yaya({ zemin, tabanlar: new Tabanlar(oku('bina.bin')), kutular: () => [], sinir: SINIR }), kam = new THREE.PerspectiveCamera(), t = new Trafik({ cizgiler, tramlar: [] }, zemin, { sayi: 300, park: 180, ince: false }), K = arabaKur({ trafik: t, zemin, yaya, simgeler: { yolYok: [] }, kam, sahne: new THREE.Scene(), cizer: null, gok: { g: null }, g: {}, sinir: SINIR, isle() {}, titret() {}, mesaj() {}, ses: {} });
await K.hazirla(); while (!K.havuz[0].length) await new Promise(r => setTimeout(r, 5));
const G = o => ({ ileri: 0, yan: 0, fren: false, kos: false, zipla: false, t: new Set(), bakX: 0, bakY: 0, ...o }), yollar = [...new Set([...t.kare.values()].flat().map(e => e.o))].filter(o => o.kenar && Math.hypot(o.n[0], o.n[2]) < 2600);
let tohum = 7; const rs = () => (tohum = tohum * 16807 % 2147483647) / 2147483647;
/** Çevreyi (X, Z) için kurar, yakındaki park arabalarını verir */
const git = (X, Z) => { kam.position.set(X, zemin(X, Z) + 2, Z); t.parkYer[0] = 1e9; t.surulen.length = 0; t.alinan.clear(); t.kaydir.clear(); for (let k = 0; k < 90; k++) t.guncelle(kam.position, 1 / 15); return t.parkli.slice(0, t.parkSay).filter(p => Math.hypot(p.x - X, p.z - Z) < 70); };
const rastgeleYer = () => { const o = yollar[rs() * yollar.length | 0], i = (rs() * o.m | 0) * 3; return git(o.n[i], o.n[i + 2]); }, bin = p => { kam.position.set(p.x, p.y + 2, p.z); yaya.koy(p.x + Math.cos(p.aci) * 1.8, p.z - Math.sin(p.aci) * 1.8, 0); return K._bin(p, 'park'); };
const sur = (b, n, f, her) => { for (let k = 0; k < n; k++) { K.guncelle(1 / 60); b.adim(1 / 60, G(f)); t.guncelle(kam.position, 1 / 60); her?.(k); } }, kapat = b => { b.bitir(); K.duran.length = 0; K.havuz[0].push(b.kasa); K.promo.clear(); t.ayrinti.clear(); };
/** Önündeki (yön 1) ya da arkasındaki (−1) en yakın park arabası ve tampondan tampona uzaklık */
const komsu = (p, yon) => { let en = null, u = 1e9; const s = Math.sin(p.aci), c = Math.cos(p.aci); for (const q of t.parkli.slice(0, t.parkSay)) { if (q === p) continue; const dx = q.x - p.x, dz = q.z - p.z, il = (dx * s + dz * c) * yon; if (il > 1 && il < u && Math.abs(dx * c - dz * s) < 1.2) { u = il; en = q; } } return [en, u]; };

test('rastgele 40 park arabasından yalnız gazla 6 sn içinde 25 km/sa hıza çıkılır, hiçbiri olduğu yerde kalmaz', () => {
  let n = 0, cikan = 0, temiz = 0, tepe = 0; const kalan = []; for (let d = 0; d < 400 && n < 40; d++) {
    const ad = d ? rastgeleYer() : git(1200, 600); if (!ad.length) continue; n++; const p = ad[rs() * ad.length | 0], b = bin(p), x = b.x, z = b.z; let en = 0, vur = 0; sur(b, 360, { ileri: 1 }, () => { en = Math.max(en, b.a.kmh); if (!vur && b.a.vurus > 0.5) vur = Math.hypot(b.x - x, b.z - z); }); const yol = Math.hypot(b.x - x, b.z - z); tepe = Math.max(tepe, en); if (en >= 25) cikan++; else { kalan.push([p.x | 0, p.z | 0, en | 0]); assert.ok(yol > 1, 'yerinde kaldı ' + kalan.at(-1)); } if (!vur || vur > 14) temiz++; kapat(b);
  }
  assert.equal(n, 40); assert.ok(cikan >= 37, `çıkan ${cikan}/40, kalan ${JSON.stringify(kalan)}`); assert.ok(temiz >= 34, 'ilk 14 metrede çarpmayan ' + temiz); assert.ok(tepe < 110, 'araçlar birbirini fırlattı: ' + tepe);
});
test('önü açık araba yerinden oynatılmaz; sıkışık araba az kaydırılır ve hiçbir şeyin içine konmaz', () => {
  let acik = 0, sikisik = 0; const D = K.dunya; for (let d = 0; d < 120 && (acik < 4 || sikisik < 8); d++) {
    const ad = rastgeleYer(), a = ad.find(p => komsu(p, 1)[1] > 40), s = ad.find(p => komsu(p, 1)[1] < 6.2 && komsu(p, -1)[1] < 6.2); for (const p of [a, s]) {
      if (!p || (p === a ? acik >= 4 : sikisik >= 8) || p !== t.parkli.slice(0, t.parkSay).find(q => q === p)) continue; const { x, z, aci } = p, b = bin(p), k = Math.hypot(b.a.x - x, b.a.z - z), q = Math.abs(Math.atan2(Math.sin(b.a.bas - Math.PI + aci), Math.cos(b.a.bas - Math.PI + aci)));
      if (p === a) { if (!b.cik) { acik++; assert.ok(k < 0.01 && q < 0.01, 'önü açıkken oynadı ' + k); } } else if (b.cik) { sikisik++; assert.ok(k < 2.6 && q < 0.54, `çok oynadı ${k} ${q}`); D.hazirla(b.a.x, b.a.z, K.cevreBul(b.a.x, b.a.z)); assert.ok(!D.deger(b.a.x, b.a.y, b.a.z, b.a.bas, b.a.T.W, b.a.T.L / 2), 'bir şeyin içine kondu'); } kapat(b); break;
    }
  }
  assert.ok(acik >= 3, 'önü açık ' + acik); assert.ok(sikisik >= 8, 'sıkışık ' + sikisik);
});
test('oyuncu direksiyona dokununca araba kendiliğinden dönmez', () => {
  let b = null; for (let d = 0; d < 60 && !b; d++) for (const p of rastgeleYer()) if (komsu(p, 1)[1] < 6.2) { b = bin(p); if (b.cik) break; kapat(b); b = null; } assert.ok(b); sur(b, 1, { ileri: 1 }); assert.ok(Math.abs(b.k0.yon) > 0 && b.cik.yar); sur(b, 1, { ileri: 1, yan: -0.5 }); assert.equal(b.cik.yar, false); sur(b, 1, { ileri: 1 }); assert.equal(b.k0.yon, 0); kapat(b);
});
test('yanında ve arkasında duran trafik çıkışı kapatmaz, arkadan gelen çarpmaz', () => {
  let n = 0; for (let d = 0; d < 200 && n < 6; d++) {
    const p = rastgeleYer().find(q => q.o && !q.o.uzak && komsu(q, 1)[1] < 6.2 && Math.min(q.s, q.o.boy - q.s) > 45); if (!p) continue; const o = p.o, ser = (p.yon > 0 ? o.sag : o.sol)[0], ar = t.a.filter(a => a.o && a.b < 3 && !a.gec).slice(0, 3), P = {}; for (const a of o.a.slice()) t._yolaKoy(a, null);
    ar.forEach((a, i) => { t._yolaKoy(a, o); a.yon = p.yon; a.ser = ser; a.s = p.s + p.yon * [0.5, -6, -24][i]; a.v = [0, 0, 9][i]; a.sonra = null; t._nokta(o, a.s, ser, a.yon, P); a.x = P.x; a.y = P.y; a.z = P.z; a.dx = P.dx; a.dz = P.dz; a.aci = Math.atan2(P.dx, P.dz); }); const b = bin(p); if (!b.cik) { kapat(b); continue; } n++; const x = b.x, z = b.z; let en = 0, vur = 0; sur(b, 240, { ileri: 1 }, () => { const u = Math.hypot(b.x - x, b.z - z); if (u < 14) { vur = Math.max(vur, b.a.vurus); en = Math.max(en, b.a.kmh); } }); assert.ok(en > 25, `çıkamadı ${p.x | 0},${p.z | 0} ${en}`); assert.ok(vur < 1.5, 'çarptı ' + vur); kapat(b);
  }
  assert.ok(n >= 6, 'yer ' + n);
});
test('hafif dokunuş park arabasını oynatmaz, sürekli itiş ağır ağır kaydırır', () => {
  let n = 0; for (let d = 0; d < 80 && n < 3; d++) {
    const p = rastgeleYer().find(q => komsu(q, 1)[1] > 14 && komsu(q, -1)[1] > 14); if (!p) continue; const S = Math.sin(p.aci), C = Math.cos(p.aci), uz = (4.5 + 4.62) / 2 + 0.35, x0 = p.x, z0 = p.z, bul = () => t.kaydir.get(p.no) || p, oyna = () => Math.hypot(bul().x - x0, bul().z - z0); const X = p.x - S * uz, Z = p.z - C * uz; if (yaya._dolu(X, Z, 1.6)) continue; n++;
    const b = K._basla({ tip: 0, x: X, y: p.y + 0.1, z: Z, bas: Math.PI - p.aci, r1: [9, 9, 9], r2: [9, 9, 9], spor: -1, no: -1 }, K._kasa(0)); sur(b, 60, {}); for (let i = 0; i < 4; i++) { sur(b, 10, { ileri: 0.35 }); sur(b, 50, {}); } assert.ok(oyna() < 0.03, 'hafif dokunuşta oynadı ' + oyna());
    let en = 0, son = oyna(); sur(b, 240, { ileri: 1 }, k => { if (k % 6 === 5) { const u = oyna(); en = Math.max(en, (u - son) * 10); son = u; } }); assert.ok(oyna() > 0.8, 'itince kaymadı ' + oyna()); assert.ok(en < 4, 'fırladı ' + en); sur(b, 90, { fren: true }); const u = oyna(); sur(b, 60, { fren: true }); assert.ok(Math.abs(oyna() - u) < 0.05, 'durmadı'); kapat(b);
  }
  assert.ok(n >= 3, 'yer ' + n);
});
