// Osmanlı Caddesi'nin doğu yarısı: x = 2255'ten Büyük Hizmet Caddesi dönel kavşağına kadar yalnız cadde (asfalt, refüj, kaldırım, bisiklet yolu, geri dönüşüm kulübesi, duraklar).
// İki yanındaki otoparklar ve çarşılar bosna.js ile bosnaguney.js'tedir. Ölçüler osmanli-plan.js'te, çizim osmanli-yol.js'te.
import { Cadde, kurCadde } from './osmanli-ortak.js';
import { yolDogu } from './osmanli-yol.js';

export const AGAC_YOK = 0.6, DOSEME_R = 135;
export function kur() { return kurCadde(new Cadde(617, [38.010145, 32.525459]), B => { yolDogu(B); }); }
