// Coğrafi konum <-> oyun dünyası. Dünya: x doğu, z güney, y yukarı, birim metre.
// Merkez, Alaeddin Tepesi ile Mevlana Müzesi arasındadır.
export const ENLEM0 = 37.8720, BOYLAM0 = 32.4985;
export const TABAN = 1016;                       // şehir merkezinin deniz seviyesinden yüksekliği (m); y = rakım - TABAN
const M_ENLEM = 110992.0;                        // 37,87° enleminde bir enlem derecesi (m)
const M_BOYLAM = 111412.84 * Math.cos(ENLEM0 * Math.PI / 180) - 93.5 * Math.cos(3 * ENLEM0 * Math.PI / 180);
export const xz = (enlem, boylam) => [(boylam - BOYLAM0) * M_BOYLAM, -(enlem - ENLEM0) * M_ENLEM];
export const enlemBoylam = (x, z) => [ENLEM0 - z / M_ENLEM, BOYLAM0 + x / M_BOYLAM];
