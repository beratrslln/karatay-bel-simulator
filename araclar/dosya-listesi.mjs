// İnternetsiz açılış için oyunun dosya listesini yazar: public/dosyalar.js. public/ içindeki bir dosya değişince çalıştırılır: SURUM damgası bütün dosyaların içeriğinden çıkar, yenileme denetimi ona bakar.
// DUNYA damgası yalnız şehrin, yapıların ve jetin dosyalarından çıkar: tarayıcıda saklanan hazır yapılar (hazir.js) ona bağlıdır. Böylece hikâyesi ya da menüsü değişen sürüm, yapıları oyuncuya baştan kurdurmaz.
import { createHash } from 'node:crypto'; import { readFileSync, readdirSync, writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const KOK = new URL('../public/', import.meta.url), YOK = /^(index\.html|inceleme\.html|js\/inceleme\.js|cevrimdisi\.js|dosyalar\.js|veri\/referans\/)/;
export const dosyalar = () => { const gez = d => readdirSync(new URL(d, KOK), { withFileTypes: true }).flatMap(f => f.isDirectory() ? gez(d + f.name + '/') : [d + f.name]); return ['./', ...gez('').filter(d => !YOK.test(d)).sort()]; };
// satır sonu farkı (Windows, git) damgayı değiştirmesin
const oku = f => { const b = readFileSync(new URL(f, KOK)); return /\.(m?js|css|html|json|webmanifest|svg|txt|md)$|LICENSE$/.test(f) ? b.toString('utf8').replaceAll('\r\n', '\n') : b; }, damga = l => { const h = createHash('sha1'); for (const [ad, ic] of l) h.update(ad + '\0').update(ic); return h.digest('hex').slice(0, 12); };
export const surum = () => damga(['index.html', ...dosyalar().slice(1)].map(f => [f, oku(f)]));
/** Saklanan yapıları etkileyen dosyalar: yapıları kuran modüller ile onların çağırdığı her modül, bütün veri, modeller, three */
export const dunyaDosyalari = () => { const D = dosyalar(), var_ = new Set(D), l = new Set(D.filter(f => /^(js\/(simgeler|sehir|zemin|havaalani|meydan|hazir|birlestir|sikistir|jet)\.js|js\/yapilar\/|veri\/|model\/|vendor\/three\/)/.test(f))); for (const f of l) if (f.endsWith('.js') && f.startsWith('js/')) for (const m of oku(f).matchAll(/(?:from|import\(?|URL\()\s*['"`](\.{1,2}\/[^'"`$?]+\.js)/g)) { const y = new URL(m[1], new URL(f, KOK)).href.slice(KOK.href.length); if (var_.has(y)) l.add(y); } return [...l].sort(); };
/** Yüklemenin sırası da saklananları etkiler: oyun.js'in yalnız o bölümü damgaya girer */
export const yuklemeKodu = () => { const m = /\nasync function yukle\(\) \{[^]*?\n\}\n/.exec(oku('js/oyun.js')); if (!m) throw new Error('oyun.js: yukle() bulunamadı'); return m[0]; };
export const dunya = () => damga([...dunyaDosyalari().map(f => [f, oku(f)]), ['yukle', yuklemeKodu()]]);
export const metin = () => `// "npm run liste" üretir, elle değiştirme.\nself.SURUM = '${surum()}';\nself.DUNYA = '${dunya()}';\nself.DOSYALAR = ${JSON.stringify(dosyalar(), null, 1)};\n`;
if (process.argv[1] === fileURLToPath(import.meta.url)) { writeFileSync(new URL('dosyalar.js', KOK), metin()); console.log(dosyalar().length + ' dosya yazıldı'); }
