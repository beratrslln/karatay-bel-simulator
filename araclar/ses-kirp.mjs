// Gerçek ses kayıtlarını oyuna hazırlar: ham/ses içindeki dosyaların seçilen bölümünü keser, public/ses altına Türkçe adla yazar.
// Ogg yeniden sıkıştırılmaz: başlık sayfaları ile seçilen aralığın sayfaları kopyalanır; örnek sayacı, sıra numarası ve denetim toplamı yeniden yazılır. MP3 olduğu gibi alınır.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url';

/** [yeni ad, kaynak, başlangıç, bitiş (sn)]. Aralık yoksa dosyanın tamamı */
export const KESIM = [
  ['sehir.ogg', '0608', 42, 61], ['meydan.ogg', '0526', 14, 42], ['pazar.ogg', '2728', 76.5, 104.5], ['kuslar.ogg', '3575', 44, 72], ['kirlangic.ogg', '3572', 5.5, 29.5], ['agac-ruzgar.ogg', '0659', 69, 97], ['circir.ogg', '1020', 0, 14.2],
  ['araba-gecis-1.ogg', '0388', 13, 16.4], ['araba-gecis-2.ogg', '2986', 7.5, 10.8], ['kamyon-gecis.ogg', '1255', 3.2, 5.8], ['dizel.ogg', '0967', 15.5, 24.5], ['tram-gecis.ogg', '3372', 3, 8.6], ['tram-kalkis.ogg', '3538', 4.4, 12.4], ['tram-ici.ogg', '3525', 105, 131], ['kapi-zili.ogg', '2153', 0, 1.6],
  ['kabin.ogg', '0505', 28.5, 48.5], ['mars.ogg', '0189', 0, 3.8], ['araba-kapi-1.ogg', '0655', 6.6, 11], ['araba-kapi-2.ogg', '1524', 2, 2.85], ['lastik-1.ogg', '2368'], ['lastik-2.ogg', '2369'], ['korna-1.ogg', '0257'], ['korna-2.ogg', '0850', 0, 2.5], ['korna-3.ogg', '0968', 0, 4.4],
  ['kanat-1.ogg', '0476'], ['kanat-2.ogg', '0840', 0, 1.3], ['adim-tas.ogg', '0514'], ['adim-cim.ogg', '1253', 10.6, 17.2],
  ['motor.mp3', 'engine.mp3'], ['gaz.mp3', 'accelerate.mp3'], ['korna-araba.mp3', 'honk.mp3'], ['fren.mp3', 'tire-brake.mp3'], ['carpma.mp3', 'crash.mp3']
];
const T = new Uint32Array(256).map((_, i) => { let r = i << 24; for (let k = 0; k < 8; k++) r = r & 0x80000000 ? r << 1 ^ 0x04c11db7 : r << 1; return r >>> 0; });
/** Ogg sayfasının denetim toplamı (toplam alanı sıfır sayılır) */
export const toplam = s => { let c = 0; for (let i = 0; i < s.length; i++) c = (c << 8 ^ T[c >>> 24 & 255 ^ (i >= 22 && i < 26 ? 0 : s[i])]) >>> 0; return c; };
/** Sayfalara ayırır: { bayrak, sayac (o sayfada biten son örnek, bitmiyorsa -1), sira, bolum: [uzunluk], veri } */
export function sayfalar(b) { const L = []; let p = 0; while (p < b.length) { if (b.toString('latin1', p, p + 4) !== 'OggS') throw new Error('Ogg sayfası bozuk: ' + p); const n = b[p + 26], bolum = [...b.subarray(p + 27, p + 27 + n)], v = p + 27 + n, s = bolum.reduce((a, c) => a + c, 0); L.push({ bayrak: b[p + 5], sayac: Number(b.readBigInt64LE(p + 6)), seri: b.readUInt32LE(p + 14), sira: b.readUInt32LE(p + 18), bolum, veri: b.subarray(v, v + s), ham: b.subarray(p, v + s) }); p = v + s; } return L; }
const yaz = s => { const b = Buffer.alloc(27 + s.bolum.length + s.veri.length); b.write('OggS', 0, 'latin1'); b[5] = s.bayrak; b.writeBigInt64LE(BigInt(s.sayac), 6); b.writeUInt32LE(s.seri, 14); b.writeUInt32LE(s.sira, 18); b[26] = s.bolum.length; b.set(s.bolum, 27); s.veri.copy(b, 27 + s.bolum.length); b.writeUInt32LE(toplam(b), 22); return b; };
export function kirp(b, t0 = 0, t1 = 1e9) {
  const L = sayfalar(b), hz = L[0].veri.readUInt32LE(12); let bas = 1; for (let paket = 1; paket < 3; bas++) paket += L[bas].bolum.filter(v => v < 255).length; // tanıtım, açıklama ve kurulum paketleri
  const ses = L.slice(bas).filter(s => s.sayac >= 0); let i = ses.findIndex(s => s.sayac / hz > t0), j = ses.findIndex(s => s.sayac / hz >= t1); if (i < 0) throw new Error('başlangıç kaydın dışında'); if (j < 0) j = ses.length - 1; if (i === 0 && j === ses.length - 1 && t0 <= 0) return b;
  const once = i ? ses[i - 1].sayac + 1024 : 0, C = L.slice(0, bas).map(s => ({ ...s })); /* kesimin ilk paketi yalnız sonrakini hazırlar, ses vermez: yarım blok düşülür */ for (let k = i; k <= j; k++) { const s = { ...ses[k], bolum: [...ses[k].bolum] }; if (k === i && s.bayrak & 1) { const n = s.bolum.findIndex(v => v < 255) + 1; s.veri = s.veri.subarray(s.bolum.slice(0, n).reduce((a, c) => a + c, 0)); s.bolum.splice(0, n); s.bayrak &= ~1; } if (k === j) { while (s.bolum.at(-1) === 255) { s.bolum.pop(); s.veri = s.veri.subarray(0, s.veri.length - 255); } s.bayrak |= 4; } s.sayac -= once; C.push(s); }
  return Buffer.concat(C.map((s, k) => yaz({ ...s, sira: k })));
}
/** Dosyanın süresi (sn) */
export const sure = b => { const L = sayfalar(b); return L.at(-1).sayac / L[0].veri.readUInt32LE(12); };
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const KOK = new URL('../', import.meta.url), H = new URL('ham/ses/', KOK), C = new URL('public/ses/', KOK); mkdirSync(C, { recursive: true }); let t = 0;
  for (const [ad, k, a, z] of KESIM) { if (k.endsWith('.mp3')) { copyFileSync(new URL(k, H), new URL(ad, C)); const n = readFileSync(new URL(ad, C)).length; t += n; console.log(ad.padEnd(20), (n / 1024 | 0) + ' KB'); continue; } const b = kirp(readFileSync(new URL(k + '.ogg', H)), a, z); writeFileSync(new URL(ad, C), b); t += b.length; console.log(ad.padEnd(20), (b.length / 1024 | 0) + ' KB', sure(b).toFixed(2) + ' sn'); } console.log('toplam', (t / 1048576).toFixed(2) + ' MB');
}
