// Bosna Hersek Meydanı'nın güney yakası: Atlantis, Oval Çarşı, akaryakıt, sürücü kursu, kütüphane, öğrenci yurdu, iki park ve otoparklar.
// Ölçüler meydanın ekseninde yazılıdır (0, 0 = 38.01025, 32.52578; bosna.js ile ortak); yapının kendi merkezi parkın kuzeyindedir. Kaynaklar bosna.js'in başındadır.
import { kurYapi, Yer } from './bosna-ortak.js';
import { akaryakit, atlantis, oval, surucu } from './bosna-guney.js';
import { guneyi } from './bosna-cevre.js';
import { kutuphane, yurt } from './bosna-dogu.js';

export const OSM = ['w526561861', 'w526561862', 'w526561863', 'w529655516', 'w529655513', 'w1073882300'];
export const AGAC_YOK = 1, DOSEME_R = 210;
export function kur() { return kurYapi(new Yer(421, [38.00930, 32.52606]), B => { atlantis(B); oval(B); akaryakit(B); surucu(B); kutuphane(B); yurt(B); guneyi(B); }, [-145, 210, 24, 200]); }
