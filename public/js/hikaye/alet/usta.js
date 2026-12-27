// Hikâyenin ikinci kişisi: Cemal Usta ve yalnız eli görünenler. Baş kişiyle aynı beden, başka bere, atkı, eldiven. Yüzü hiç gösterilmez.
//   const u = ikinci(d, 'usta'); u.git(x, y, z, bas); u.durus('dur'); her karede u.adim(dt); gor(u); u.kalk();
import { bedenEk } from './beden.js'; import { hareketli } from '../../hareket.js';
const KILIK = { usta: { bere: '#23262a', atki: '#6a4a2c', eldiven: '#3a2a1d', kir: 0.75 }, buro: { bere: '#1d2024', atki: '#2a2e36', eldiven: '#17181c', kir: 0 } };
export function ikinci(d, kim = 'usta', { ayrinti = 1 } = {}) {
  const i = new d.M.I.Isci({ ayrinti, esya: false, ...KILIK[kim], yeniAg: q => { d.isle?.(q); hareketli(q); } }); d.isle?.(i.grup); hareketli(i.grup); i.grup.name = 'ikinci-' + kim; (d.grup || d.sahne).add(i.grup); i.B = bedenEk(i); i.kalk = () => i.boz(); return i;
}
