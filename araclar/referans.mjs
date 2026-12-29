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
  kadindogum: [37.91041, 32.50084, 180],
  m1avm: [37.95106, 32.49621, 330], otogar: [37.95049, 32.50946, 240], selcuker: [37.94874, 32.49158, 170], kelebek: [37.94858, 32.46187, 170], kelebekpark: [37.949436, 32.463349, 230]
};
const oku = a => JSON.parse(readFileSync(new URL('../ham/osm/' + a, import.meta.url), 'utf8')).elements;
const hepsi = []; for (const d of readdirSync(new URL('../ham/osm/', import.meta.url))) if (/^(bina_|alanlar|parcalar|ulasim)/.test(d)) hepsi.push(...oku(d));
mkdirSync(new URL('../public/veri/referans/', import.meta.url), { recursive: true });
for (const [ad, [e, b, R]] of Object.entries(YAPILAR)) {
  const [ox, oz] = xz(e, b), sekiller = [], gor = new Set();
  const cevir = g => g.map(p => { const [x, z] = xz(p.lat, p.lon); return [+(x - ox).toFixed(2), +(z - oz).toFixed(2)]; });
  const yakin = n => n.some(p => Math.hypot(...p) < R);
  for (const o of hepsi) {
    if (gor.has(o.type + o.id)) continue; gor.add(o.type + o.id);
    // özel hastanelerde gerçek ad ve iletişim bilgisi dosyaya yazılmaz
    const t = /^ozelhast/.test(ad) && o.tags && (o.tags.amenity || o.tags.healthcare) ? Object.fromEntries(Object.entries(o.tags).filter(([k]) => !/name|operator|brand|website|contact|phone|email|wiki/.test(k))) : o.tags || {};
    if (o.geometry) { const n = cevir(o.geometry); if (yakin(n)) sekiller.push({ id: o.type[0] + o.id, t, n }); }
    else if (o.members) for (const m of o.members) if (m.geometry) { const n = cevir(m.geometry); if (yakin(n)) sekiller.push({ id: 'r' + o.id, rol: m.role, t, n }); }
  }
  writeFileSync(new URL(`../public/veri/referans/${ad}.json`, import.meta.url), JSON.stringify({ ad, enlem: e, boylam: b, sekiller }));
  console.log(ad, sekiller.length, 'şekil;', sekiller.filter(s => s.t.building).length, 'bina');
}
