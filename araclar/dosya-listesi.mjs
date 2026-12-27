// İnternetsiz açılış için oyunun dosya listesini yazar: public/dosyalar.js. public/ içindeki bir dosya değişince çalıştırılır: SURUM damgası dosyaların içeriğinden çıkar, saklanan hazır dokular ve yenileme denetimi ona bakar.
import { createHash } from 'node:crypto'; import { readFileSync, readdirSync, writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const KOK = new URL('../public/', import.meta.url), YOK = /^(index\.html|inceleme\.html|js\/inceleme\.js|cevrimdisi\.js|dosyalar\.js|veri\/referans\/)/;
export const dosyalar = () => { const gez = d => readdirSync(new URL(d, KOK), { withFileTypes: true }).flatMap(f => f.isDirectory() ? gez(d + f.name + '/') : [d + f.name]); return ['./', ...gez('').filter(d => !YOK.test(d)).sort()]; };
// satır sonu farkı (Windows, git) damgayı değiştirmesin
export const surum = () => { const h = createHash('sha1'); for (const f of ['index.html', ...dosyalar().slice(1)]) { const b = readFileSync(new URL(f, KOK)); h.update(f + '\0').update(/\.(js|css|html|json|webmanifest|svg|txt|md)$/.test(f) ? b.toString('utf8').replaceAll('\r\n', '\n') : b); } return h.digest('hex').slice(0, 12); };
export const metin = () => `// "npm run liste" üretir, elle değiştirme.\nself.SURUM = '${surum()}';\nself.DOSYALAR = ${JSON.stringify(dosyalar(), null, 1)};\n`;
if (process.argv[1] === fileURLToPath(import.meta.url)) { writeFileSync(new URL('dosyalar.js', KOK), metin()); console.log(dosyalar().length + ' dosya yazıldı'); }
