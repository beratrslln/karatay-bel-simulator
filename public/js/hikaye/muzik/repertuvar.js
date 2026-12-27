// Bütün parçaların listesi. beste.js'teki çekirdeğe ara sahneler, görevler, serbest dolaşma ve radyo eklenir; muzik.js ve Worker yalnız burayı tanır.
import { PARCA, VURGU } from './beste.js'; import { yum } from './calgi.js'; import { CANLI, SUPHE } from './ezgi.js'; import { Orkestra } from './orkestra.js'; import { SAHNE1 } from './parca-sahne1.js'; import { SAHNE2 } from './parca-sahne2.js'; import { GOREV } from './parca-gorev.js'; import { KANAL, SERBEST } from './parca-serbest.js';
export * from './beste.js'; export { BIP_HIZ, CANLI } from './ezgi.js';
/** Ara sahne parçaları 's-' ile başlar; süreleri sahnenin çizelgesinden gelir */
const SAHNE = { ...SAHNE1, ...SAHNE2 }; for (const [ad, p] of Object.entries(SAHNE)) PARCA['s-' + ad] = { u: 0.25, ...p, sahne: ad, sure: 0 };
Object.assign(PARCA, GOREV, SERBEST); for (const ad in PARCA) { const p = PARCA[ad]; p.ad = ad; p.olcu ||= 7 * p.u; if (!p.sahne) p.sure ||= p.boy * p.olcu; p.esik ||= [0]; }
/** Parçaların düzeyi: ölçülmüştür (arac/duzey.mjs), hepsi birbirine ve açılış filmine göre dengelidir */
const DUZEY = { 's-ben': 1.94, 's-g1son': 2.03, 's-g2ac': 1.4, 's-g2iz': 2.25, 's-g2son': 2.05, 's-g3ac': 2.54, 's-g3cay': 2.74, 's-hurda-ac': 2.33, 's-hurda-kurgu': 2.12, 's-g4acilis': 2.58, 's-g4son': 1.94, 's-kar-gecesi': 2.18, 's-kar-sonu': 1.57, 's-g6acilis': 1.78, 's-g6isaret': 2.42, 's-g6son': 2.29, 's-g6gec': 2.34, 's-surgun': 1.38, 's-birlik': 1.79, 's-g8ac': 2, 's-cekmece': 2.01, 's-kar-donus': 2.86, 's-kar-agac': 1.63, 's-sema': 1.38, 's-g9yol': 1.49, 's-perde': 1.28, 's-son-masa': 1.22, 's-son-saha': 1.23, isbasi: 1.37, mahalle: 1.56, santiye: 1.45, hurda: 1.57, gece: 1.42, suphe: 2.56, bekleyis: 2.29, kar: 1.3, gerilim: 1.01, firtina: 1.11, surgun: 1.48, birlik: 1.04, itiraf: 1.49, buyukgece: 1.26, kalabalik: 0.97, sabah: 1.49, 'uc-kagit': 1.1, menu: 1.69, ucus: 1.2, yuruyus: 1.43, tramvay: 1.25, 'r-bozkir': 1.89, 'r-uzunhava': 2.04, 'r-kasik': 1.53, 'r-dugun': 1.17, 'r-ney': 1.69, 'r-sehir': 1.79, 'r-rock': 1.16, 'r-yol': 1.7 };
for (const ad in DUZEY) PARCA[ad].g = DUZEY[ad];
/** Katmanın açıklığı, 0…1. e: girdiği güç ya da [girdiği, çıktığı] */
export const katAc = (e, g) => { const [a, b] = Array.isArray(e) ? e : [e, 9]; return (a <= 0.02 ? 1 : yum(a - 0.05, a + 0.05, g + 0.001)) * (1 - yum(b - 0.05, b + 0.05, g + 0.001)); };
/** Henüz yazılmamış sahnelerin adı kesin değil: adında geçen kök yeter */
const KOK = [[/uc-?kagit/, 'cekmece']];
/** Sahnenin parçası ya da null (o sahne kendi müziğini eskisi gibi çalar) */
export const sahneParca = ad => { const a = SAHNE[ad] ? ad : KOK.find(([d]) => d.test(ad || ''))?.[1]; return a ? 's-' + a : null; };

// ---------------------------------------------------------------- yeni işaretler
const orkestra = (n, f) => y => { const o = new Orkestra(2100 + n); f(o); for (const e of o.L) y.L.push(e); }, isik = (o, i, t, g) => o.damla(CANLI[i], t, g, 2.4).vurTel('isik', CANLI[i] < 1000 ? CANLI[i] + 1200 : CANLI[i], t, 1.4, g * 0.6, { tin: 0.4 });
Object.assign(VURGU, {
  /** İpucu deftere yazıldı: yalan beşli, üç ses, çok alçak */
  iz: (n, y) => y.saz(-1200, 0.02, 0.5, 0.42, { tin: 0.2 }).saz(-590, 0.34, 0.5, 0.36, { tin: 0.2 }).saz(-702, 0.72, 1.6, 0.4, { tin: 0.7 }),
  /** Ölçer uyandı (i: 0…6). Yedincisinde cümle bir kez baştan, hep birlikte söylenir */
  olcer: (n, y) => { const i = n % 7; orkestra(n, o => { isik(o, i, 0, 0.5); if (i === 6) CANLI.forEach((c, q) => isik(o, q, 0.75 + [0, 0.42, 0.7, 0.98, 1.26, 1.4, 1.96][q], 0.3 + 0.03 * q)); })(y); },
  /** Ölçer söndü (i: 0…6): cümle sondan eksilerek yinelenir, sonuncusunda hiçbir şey kalmaz */
  'olcer-son': (n, y) => { const i = n % 7; orkestra(n, o => { for (let q = 0; q < 6 - i; q++) o.damla(CANLI[q], 0.12 + q * 0.17, 0.34 - 0.03 * i, 1.6); })(y); },
  /** Kanal yeniden açıldı: aynı cümle, tam ve kalabalık */
  canli: (n, y) => { orkestra(n, o => CANLI.forEach((c, q) => { const t = [0, 0.42, 0.7, 0.98, 1.26, 1.4, 1.96][q]; isik(o, q, t, 0.52); isik(o, (q + 2) % 7, t + 0.14, 0.16); }))(y); CANLI.forEach((c, q) => y.saz(c - 1200, [0, 0.42, 0.7, 0.98, 1.26, 1.4, 1.96][q], q === 6 ? 2.4 : 0.4, 0.5, { tin: 0.3 })); y.vur('dum', 1.96, 0.6, 0.72).saz(-1200, 1.96, 2.4, 0.5, { tin: 0.6 }); }
});
/** Vuruşu beklemeden, çağrıldığı an çalan işaretler: ekranda aynı anda bir şey olur */
export const HEMEN = new Set(['iz', 'olcer', 'olcer-son', 'canli']);
export { KANAL, SUPHE };
