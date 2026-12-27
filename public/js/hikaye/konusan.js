// Konuşan kim: altyazının üstündeki ad. Her kişinin rengi ve işi hep aynıdır; oyuncu sesi görmeden de kimin konuştuğunu bilir. Renkler gece ve gündüz okunur, pembe ve mor yoktur.
import { EKIP, sesRengi } from './ekip.js';
const KISI = [
  [/^Cemal/, '#f2b25c', 'ustan'], [/^Zehra/, '#aed08c', 'mahalleden'], [/^Nermin/, '#8ac4e6', 'santral'], [/^Tuncay/, '#ddd37c', 'büro'], [/^Müdür/, '#ea8468', ''], [/^Acemi/, '#ffffff', 'sen'],
  [/^Ambulans/, '#74d3c6', '']
];
export const konusan = kim => { const k = KISI.find(([d]) => d.test(kim)); return { ad: kim, renk: k?.[1] || sesRengi(kim) || '#cfcbc0', is: k ? k[2] : (Object.values(EKIP).find(e => e.ad === kim)?.is || '').toLocaleLowerCase('tr') }; };
/** Ad etiketi; kalem(etiket, sınıf, …çocuk) çağıranın kendi eleman kurucusudur */
export const etiket = (kalem, kim) => { const k = konusan(kim), b = kalem('b', '', k.ad, ...(k.is ? [kalem('small', '', k.is)] : [])); if (b.style) b.style.color = k.renk; return b; };
