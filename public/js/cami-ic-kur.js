// Camilerin içini sahneye kurar: yapıyı ve dokuları işçiye (cami-isci.js) yaptırır, gelen dizileri ağa, resimleri dokuya çevirir. İşçi açılamazsa aynı iş burada adım adım yapılır.
// Üreteçler ic-mekan.js'in kurulum sırasında yürür: yield kareye yer verir, 'bekle' işçinin beklendiğini söyler.
import * as THREE from 'three'; import { agYap, icMalzeme } from './ic-malzeme.js'; import { camiOr } from './cami-ic.js'; import { CamiDoku } from './cami-ic-doku.js';
const UYKU = 20000, is = new Map(); let isci = null, no = 0, uyku = 0;   // ms: bu kadar iş gelmezse işçi kapanır
/** İşçi hiç çalışmıyor: bekleyenler ve sonrakiler sayfada kurulur */
const dus = h => { if (isci === false) return; console.warn('camilerin işçisi açılamadı, içerisi sayfada kuruluyor:', h); isci?.terminate?.(); isci = false; for (const f of [...is.values()]) f({ hata: h }); is.clear(); };
function ac() { if (isci !== null) return isci; if (typeof Worker === 'undefined' || typeof document === 'undefined' || typeof OffscreenCanvas === 'undefined') return isci = false; try { isci = new Worker(new URL('./cami-isci.js', import.meta.url), { type: 'module' }); isci.onmessage = e => is.get(e.data.no)?.(e.data); isci.onerror = e => { e.preventDefault?.(); dus(e.message || 'yüklenemedi'); }; } catch (h) { isci = false; } return isci; }
/** İşi gönderir; f her haberde çağrılır. Dönüş: işin numarası, işçi yoksa 0 */
const iste = (q, f) => { const w = ac(); if (!w) return 0; clearTimeout(uyku); is.set(++no, f); w.postMessage({ ...q, no }); return no; };
const bitti = n => { if (!is.delete(n) || is.size || !isci) return; clearTimeout(uyku); uyku = setTimeout(() => { if (isci && !is.size) { isci.terminate(); isci = null; } }, UYKU); };

/** Bekleyen dokuları doldurur. duz: işçisiz */
export function* dokuDoldur(D, duz = false) {
  if (!duz && D.istek.length) { let hata = null; const n = iste({ l: D.istek.map(q => [...q]), k: D.k }, e => { if (e.hata) hata = e.hata; else D.koy(e.doku, e.w, e.h, e.d); }); if (n) try { while (D.istek.length && !hata) yield 'bekle'; } finally { if (D.istek.length && isci) isci.postMessage({ birak: n }); bitti(n); } if (hata) console.warn('caminin dokuları:', hata); }
  while (!D.birer()) yield;
}
function* yapi(ad, hafif) { let v = null, hata = null; const n = iste({ ad, hafif }, e => { if (e.hata) hata = e.hata; else v = e.yapi; }); if (!n) return null; try { while (!v && !hata) yield 'bekle'; } finally { if (!v && !hata && isci) isci.postMessage({ birak: n }); bitti(n); } if (hata) console.warn(ad + ':', hata); return v; }
/** ic-mekan.js'in kur'u */
export const camiKur = (ad, duz = false) => function* (D, hafif) {
  const v = (duz ? null : yield* yapi(ad, hafif)) || (yield* camiOr(ad, hafif)), doku = new CamiDoku({ hafif, bekle: true }); let tamam = false; try {
    const boya = v.boya.map(b => { const t = doku.al(b.desen, b.o); return icMalzeme(D, t, { ...b.z, delik: b.z.delik ?? t.userData.delik }); }); yield; yield* dokuDoldur(doku, duz);
    const grup = new THREE.Group(); grup.name = 'ic-mekan'; for (const [i, a] of v.ag.entries()) { grup.add(agYap(a, boya[i])); if (i % 6 === 5) yield; } tamam = true; return { grup, isik: v.isik, alan: v.alan, gunes: v.gunes, ucgen: v.ucgen, yik: () => doku.yik() };
  } finally { if (!tamam) doku.yik(); }
};
