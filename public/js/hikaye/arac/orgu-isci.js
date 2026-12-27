// Örme işçisi: aracın ya da eşyaların tanımını ağ dizilerine çevirir, dokuları üretir. Yalnız hesap yapar; three yüklemez.
import { orgule, esyaOrgule } from './yapim.js'; import { kirDoku, dalgaDoku, damgaDoku } from './doku.js';
/** T: tanım (tur/*.js). doku: ortak dokular da istensin mi */
export function* orNe({ T, doku }) { const s = T ? yield* (T.esya ? esyaOrgule : orgule)(T) : {}; if (doku) { const kir = yield* kirDoku(), dalga = yield* dalgaDoku(); s.doku = { kir, dalga, damga: damgaDoku() }; } return s; }
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) self.onmessage = async e => {
  const { no, tanim, doku } = e.data; try { const t0 = performance.now(), T = tanim ? (await import(tanim)).default : null, u = orNe({ T, doku }); let r; do r = u.next(); while (!r.done); const s = r.value, tasi = []; for (const g of [...(s.ag || []), ...Object.values(s.esya || {}).flat()]) if (g) for (const d of Object.values(g)) if (d?.buffer) tasi.push(d.buffer); if (s.doku) for (const d of Object.values(s.doku)) tasi.push(d.d.buffer); s.sure = performance.now() - t0; self.postMessage({ no, sonuc: s }, tasi); } catch (h) { self.postMessage({ no, hata: h.stack || String(h) }); }
};
