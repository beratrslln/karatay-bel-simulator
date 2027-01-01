// Her simge yapının çevresindeki OSM çizimlerini yerel metreye çevirir: public/veri/referans/<yapi>.json
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { xz } from '../public/js/cografya.js';
export const YAPILAR = {   // ad: [enlem, boylam, yarıçap m]
  mevlana: [37.87070, 32.50499, 230], selimiye: [37.87052, 32.50345, 110], aziziye: [37.86998, 32.50080, 90], kapucami: [37.86988, 32.49928, 90],
  karatay: [37.86687, 32.50224, 120], hukumet: [37.87150, 32.49897, 130], alaeddin: [37.87320, 32.49255, 330], karataymed: [37.87498, 32.49294, 70], inceminare: [37.87289, 32.49001, 70],
  kulesite: [37.88920, 32.49400, 260], stadyum: [37.94613, 32.48807, 260], mkm: [37.86940, 32.51599, 200], panorama: [37.86975, 32.51197, 160], spor: [37.87094, 32.53223, 180],
  bilim: [37.98735, 32.59403, 230], terminal: [37.98460, 32.57620, 330], serafettin: [37.8723565, 32.4986255, 120], gar: [37.86688, 32.47631, 260], irfan: [37.87012, 32.51130, 120],
  sehirhast: [37.85824, 32.54979, 340],
  numune: [37.87943, 32.49010, 230],
  meramtip: [37.88532, 32.43216, 260], meramdevlet: [37.86099, 32.44586, 210], meramtipeski: [37.8763, 32.4313, 230],
  beyhekim: [37.98845, 32.48380, 230], beyhekim2: [37.99150, 32.47975, 210], beyhekim3: [37.99085, 32.48650, 230], beyhekim4: [37.99397, 32.48505, 170],
  ozelhast1: [37.88406, 32.45634, 160], ozelhast2: [37.89373, 32.49605, 140],
  ozelhast9: [37.97928, 32.52287, 130], ozelhast10: [37.94513, 32.50212, 140], ozelhast11: [37.96546, 32.51707, 140], ozelhast12: [37.898674, 32.485064, 110],
  agizdis1: [37.94948, 32.49224, 130], agizdis2: [37.87245, 32.48637, 110],
  ozelhast3: [37.865746, 32.491132, 90], ozelhast4: [37.87949, 32.44871, 110], ozelhast5: [37.86655, 32.48728, 90], ozelhast13: [37.866825, 32.499338, 100],
  ozelhast6: [37.878122, 32.488908, 90], ozelhast7: [37.877864, 32.489117, 90], ozelhast8: [37.87698, 32.49426, 90], karataypol: [37.866735, 32.503805, 100],
  kadindogum: [37.91041, 32.50084, 180],
  m1avm: [37.95106, 32.49621, 330], otogar: [37.95049, 32.50946, 240], selcuker: [37.94874, 32.49158, 170], kelebek: [37.94858, 32.46187, 170], kelebekpark: [37.949436, 32.463349, 230],
  // kuzey (ham/osm-kuzey): Bosna Hersek merkezi, Osmanlı Caddesi, Selçuk Üniversitesi
  bosna: [38.01025, 32.52578, 260], osmanli: [38.01039, 32.52157, 330], sumerkez: [38.02426, 32.51271, 330], sutip: [38.02102, 32.51191, 280], subati: [38.02560, 32.50770, 480]
};
const oku = a => JSON.parse(readFileSync(new URL('../ham/' + a, import.meta.url), 'utf8')).elements, YALNIZ = process.argv.slice(2);   // ad verilirse yalnız onlar yazılır
const hepsi = []; for (const k of ['osm/', 'osm-kuzey/']) for (const d of readdirSync(new URL('../ham/' + k, import.meta.url))) if (/^(bina|alanlar|parcalar|ulasim)/.test(d)) hepsi.push(...oku(k + d));
mkdirSync(new URL('../public/veri/referans/', import.meta.url), { recursive: true });
for (const [ad, [e, b, R]] of Object.entries(YAPILAR)) { if (YALNIZ.length && !YALNIZ.includes(ad)) continue;
  const [ox, oz] = xz(e, b), sekiller = [], gor = new Set();
  const cevir = g => g.map(p => { const [x, z] = xz(p.lat, p.lon); return [+(x - ox).toFixed(2), +(z - oz).toFixed(2)]; });
  const yakin = n => n.some(p => Math.hypot(...p) < R);
  for (const o of hepsi) {
    if (gor.has(o.type + o.id)) continue; gor.add(o.type + o.id);
    // özel hastanelerde gerçek ad ve iletişim bilgisi dosyaya yazılmaz
    const t = /^ozelhast/.test(ad) && o.tags && (o.tags.amenity || o.tags.healthcare || !o.tags.highway && /hastane|hospital/i.test(o.tags.name + o.tags.building)) ? Object.fromEntries(Object.entries(o.tags).filter(([k]) => !/name|operator|brand|website|contact|phone|email|wiki/.test(k))) : { ...o.tags }; for (const k of Object.keys(t)) if (/website|contact|phone|email|fax|^url$|mobile|facebook|instagram|twitter/i.test(k)) delete t[k];   // iletişim bilgisi hiçbir yapının dosyasına yazılmaz
    if (o.geometry) { const n = cevir(o.geometry); if (yakin(n)) sekiller.push({ id: o.type[0] + o.id, t, n }); }
    else if (o.members) for (const m of o.members) if (m.geometry) { const n = cevir(m.geometry); if (yakin(n)) sekiller.push({ id: 'r' + o.id, rol: m.role, t, n }); }
  }
  writeFileSync(new URL(`../public/veri/referans/${ad}.json`, import.meta.url), JSON.stringify({ ad, enlem: e, boylam: b, sekiller }));
  console.log(ad, sekiller.length, 'şekil;', sekiller.filter(s => s.t.building).length, 'bina');
}
