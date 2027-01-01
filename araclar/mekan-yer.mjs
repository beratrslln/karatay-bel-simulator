// Cami kapılarının önünü denetler: kapıya sokaktan yürünür mü, eşik yerle aynı yükseklikte mi. Planlar public/js/cami-ic-plan.js'tedir; etliekmek lokantalarının yeri binadadır (firin-kural.js).
//   node araclar/mekan-yer.mjs      yol, bina ya da yapı değişince yeniden bakılır
// Çıktı: cami, kapı, eşiğin kotu, önündeki yerin kotu ve kapıdan bu kadar uzakta başlayıp kapıya yürüyen kişinin sonucu (batıdan doğuya beş yön)
import { dunyaKur } from '../test/doseme-dunya.mjs'; import { CAMI_PLAN, camiPlan } from '../public/js/cami-ic-plan.js';
const Y = (await dunyaKur()).kisi(), K0 = Y.kutular; let P = null; Y.kutular = (x, z) => { const g = P.gecit(x, z); return g || (P.disKutu ? [...K0(x, z), ...P.disKutu] : K0(x, z)); };
/** Kapının önündeki basamakların başladığı uzaklık */
const on = k => 1 + Math.max(0, ...(k.gecit?.alan || []).map(p => -P.kapida(k, ...p)[0]));
/** Kapıya s metre uzaktan, a açısıyla yaklaşıp yürüyen kişi kapıya varıyor mu; takılırsa yana kayarak dener */
function vardi(k, s, a) {
  const b = k.bas + Math.PI + a; Y.koy(k.X + Math.sin(b) * s, k.Z - Math.cos(b) * s, k.bas); const [x, z] = Y.bosNokta(Y.x, Y.z, 8); Y.koy(x, z, k.bas); const o = on(k); let yan = 1, dur = 0; for (let i = 0; i < 30 * 40; i++) { const [t, u] = P.kapida(k, Y.x, Y.z); if (t > -0.6 && Math.abs(u) < k.en / 2) return true; const d = Math.abs(u) > 0.8 && t < -o + 0.5 ? o : 0, hx = k.X - Math.sin(k.bas) * d, hz = k.Z + Math.cos(k.bas) * d; Y.bas = Math.atan2(hx - Y.x, -(hz - Y.z)) + (dur > 0 ? yan * 1.3 : 0); const px = Y.x, pz = Y.z; Y.adim(1 / 30, { ileri: 1, yan: 0, kos: false, zipla: false }); if (dur > 0) { if (--dur === 0) yan = -yan; } else if (Math.hypot(Y.x - px, Y.z - pz) < 0.02 && i > 8) dur = 34; } return false;
}
/** Basamağı yana inen kapı: planın verdiği yol sokaktan başlanıp izlenir */
function yoldan(k) {
  const n = [...k.yol].reverse(); Y.koy(...P.dunya(...n[0]), 0); for (const q of [...n.slice(1), [k.x, k.z]]) { const [X, Z] = P.dunya(...q); let i = 0; for (; i < 900; i++) { const [t, u] = P.kapida(k, Y.x, Y.z); if (t > -0.6 && Math.abs(u) < k.en / 2) return true; if (Math.hypot(X - Y.x, Z - Y.z) < 0.35) break; Y.bas = Math.atan2(X - Y.x, -(Z - Y.z)); Y.adim(1 / 30, { ileri: 1, yan: 0, kos: false, zipla: false }); } if (i === 900) return false; } return false;
}
for (const t of CAMI_PLAN) { P = camiPlan(t.ad); for (const [i, k] of P.kapi.entries()) { const kot = P.kot + (k.disKot ?? 0), d = P.gecit(k.onX, k.onZ) ? 5 : 0, yer = Y.zemin(k.onX - Math.sin(k.bas) * d, k.onZ + Math.cos(k.bas) * d); if (k.yol) { console.log(t.ad.padEnd(28), i + 1, 'eşik', kot.toFixed(2), 'yanından inen yol', yoldan(k) ? 'E' : '.'); continue; } console.log(t.ad.padEnd(28), i + 1, 'eşik', kot.toFixed(2), 'yer', yer.toFixed(2), 'yol', [-0.9, -0.45, 0, 0.45, 0.9].map(a => [on(k) + 5, on(k) + 14].map(s => vardi(k, s, a) ? 'E' : '.').join('')).join(' ')); } }
