// Hikâyenin ezgileri. Hepsi bu oyun için yazıldı; bir türküden, ilahiden ya da film müziğinden alınmadı.
// KALKIŞ (beste.js TEMA): karardan beşliye üç kez kalkmayı deneyen ezgi, Acemi'nindir. TERS: aynı ezginin aynası. Kalkış'ın çıktığı yerden iner, indiği yerden çıkar: Müdür'ün yirmi sekiz yıl önce kapatılan haritasıdır.
// İkisi ayrı ayrı yarımdır; 9. görevde iki harita üst üste konunca birlikte çalınır ve her sesi ötekinin beşlisine, üçlüsüne oturur (test/muzik-ezgi.test.js).
import { TEMA } from './beste.js'; export { TEMA };
export const TERS = { a: 'H3 D2 D2* | r2 D1 S4', b: 'H3 S2 S2* | D2 r1 D4', c: 'H3 D2 r2 | R2 D1 S2 D2', d: 'N3 H1 N1 N2 | D7' };
/** Müdür'ün ağıdı: TERS'in sabaya düşmüş, yarım kalmış hâli */
export const AGIT = { a: 'H3~ N2 Ç2 | S2 Ç1 N4~', b: "N3 Ç2 S2* | Ç2 S1 D4", c: "D2 S1 Ç2 N2' | Ç2 S1 r4~", d: 'S3~ Ç1 S1 r2 | D7' };
/** Mahalle: Zehra Teyze'nin sokağı. Hüseyni, curcuna (3+2+2+3) */
export const MAHALLE = { a: 'H3 E2 H2 G3 | H2 E1 H2* N2 H3', b: 'N3 H2 N2 Ç3 | S2 Ç1 N2 Ç2 S3', c: 'H3 E2 G2 H3 | N2 H1 N2* Ç2 S3', d: 'Ç3 S2 r2 S3 | D10', e: 'M3 G2 E2 H3 | G2 E1 H2 N2 H3', f: 'E2 H1 N2 H2 Ç3 | N2 Ç1 S2 Ç2 D3' };
/** Cemal Usta: kısa, tok, lafı uzatmaz. Divan sazında, dört vuruşlu */
export const CEMAL = { a: 'D2 D1 r1 D2 I2 | D2 S1 Ç1 S2 D2', b: 'r2 r1 D1 S2 r2 | D5 -3', c: 'N2 N1 Ç1 S2 Ç2 | S2 D1 r1 D4' };
/** Ninni: Kalkış'ın rastta, altı vuruşta sallanan hâli. Kar gecesi doğan kız ve şehrin uykusu */
export const NINNI = { a: 'D2 H1 H2 A1 | H3 N3', b: 'D2 N1 N2 H1 | N3 Ç3', c: 'D2 H1 G2 A1 | H2 N1 Ç2 S1', d: 'Ç2 S1 S2 R1 | D6' };
/** Kaşık havası: Konya düğününden değil, bu oyunun kendi şantiyesinden. Uşşak, sekiz vuruş */
export const KASIK = { a: 'H2 H1 A1 H1 N1 Ç2 | N2 N1 H1 N1 Ç1 S2', b: 'Ç1 N1 Ç1 S1 r1 S1 Ç2 | S1 Ç1 S1 r1 D4', c: 'M2 G1 A1 G1 H1 A2 | H1 A1 H1 N1 Ç1 N1 H2', d: 'N1 H1 N1 Ç1 S1 Ç1 N2 | Ç1 S1 r1 S1 D4' };
/** ŞÜPHE, "Kim söyledi?": Kalkış'ın ilk sıçrayışı, ama beşlisi yalandır (karcığarda 702 değil 610 sent) ve cümle ikinci perdede asılı kalır. Tek çalgı, alçak, seyrek. coz: 9. görevde beşli yerine oturur; Kalkış ile aynasının altına üçüncü ses olur, ikisinin eksik bıraktığı perdeleri tamamlar */
export const SUPHE = { kisa: 'D1 H1 N3', a: 'D3 H2 N2 | S7', b: 'Ç3 N2 S2 | r7', c: 'D2 H3 Ç2 | N4 S3', coz: 'D3 H2 D2 | N2 D1 r4', coz2: 'D3 r2 r2 | D2 r1 D4', coz3: 'D3 H2 r2 | Ç2 D1 S2 D2', coz4: 'r3 Ç1 N1 r2 | D7' };
/** İtiraf: Cemal'in homurtusu (CEMAL.a) sekiz vuruşta uzar, hüseynide ağıt olur. Dört kıta */
export const ITIRAF = ["H5~ E1 H2* | N3 Ç2 S3' / Ç3 N2 H3~ | N2 Ç1 S2* D3", "D3 S1 Ç2 N2 | H6~ N2 / H2 G2 E1 H3' | N3 Ç2 S3", "M5<~ G1 E2* | H4 N1 H3' / N3 H2 Ç3 | S2 Ç2 S1 D3~", "D2 S2 Ç1 S3' | r3 S1 Ç4~ / S2 Ç1 S1 r2 S2 | D8~"];
/** CANLI: haritanın imzası. Yedi ölçer, yedi ses: Kalkış'ın ilk cümlesi, yedincisi oktavda açılır. Işıklar sönerken cümle sondan eksilir; kanal yeniden açılınca bütün çalgılarla döner (sent) */
export const CANLI = [0, 702, 702, 792, 702, 498, 1200];
/** 2340 Hz'lik ölçer bipinin (is-ses.js 'bip') bu seslere akortlu hızı: karar re6'ya (1174,7 Hz) iner, yedincisi re7'dir */
export const BIP_HIZ = CANLI.map(c => +(1174.66 * 2 ** (c / 1200) / 2340).toFixed(4));
