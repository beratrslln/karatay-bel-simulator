// Osmanlı Caddesi'nin batı yarısı: Yeni İstanbul Caddesi bağlantısından Mesaj Caddesi kavşağının doğusuna kadar yolun bütünü, Yüzüncü Yıl Parkı ve D300 kıyısındaki meydan.
// Kaynak: 2026 uydu görüntüsü (0,198 m/nokta) ve Şubat 2026 Sokak Görünümü; ölçüler osmanli-plan.js'te. Caddenin doğu yarısı osmanlidogu.js, binalar osmanlicami, osmanliavm, osmanliforum ve osmanlicarsi dosyalarındadır.
import { Cadde, kurCadde } from './osmanli-ortak.js';
import { yolBati } from './osmanli-yol.js';
import { meydan, park } from './osmanli-park.js';
export { LAMBA_YOK, PARK_YOK, YOL_DUZ } from './osmanli-plan.js';

/** Oyunun kendi bisiklet yolları ve köşedeki asansör çevresi: gerçek yerleri burada yeniden çizilir. [ilk x, z, pay, son x, z] */
export const YOL_YOK = [[1988.6, -15748, 2085, -15339.8], [2085, -15339.8, 2047.6, -15319.3], [2085, -15339.8, 2098.7, -15332], [2141.7, -15340.6, 2153.3, -15304.2], [2467.8, -15370.7, 2148.3, -15350.7], [2153.3, -15304.2, 2161.8, -15297.2], [2109.9, -15294.1, 2104.5, -15283.3], [1856.7, -15183.8, 2104.5, -15283.3], [2161.8, -15297.2, 2492.1, -15314.1], [2109.9, -15294.1, 2098.7, -15332], [2098.7, -15332, 2141.7, -15340.6], [2153.3, -15304.2, 2109.9, -15294.1], [2104.5, -15283.3, 2147.3, -15202.2], [2148.3, -15350.7, 2141.7, -15340.6], [2157.2, -15291.1, 2161.8, -15297.2]].map(([a, b, c, d]) => [a, b, 1.2, c, d]);
export const AGAC_YOK = 1, DOSEME_R = 265;
export function kur() { return kurCadde(new Cadde(611, [38.01039, 32.52157], [-430, -330, -230, 1e9]), B => { yolBati(B); park(B); meydan(B); }); }
