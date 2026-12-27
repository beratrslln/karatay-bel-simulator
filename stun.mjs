// Kendi STUN sunucumuz (RFC 5389, yalnız Binding): oyuncuya dışarıdan görünen adresini söyler, doğrudan bağlantı bununla kurulur. Kullanım: await stunAc({ kapi })
import { createSocket } from 'node:dgram';
import { isIPv4, isIPv6 } from 'node:net';

const CEREZ = 0x2112a442, BAS = 20, EN_COK = 548;                       // sihirli sayı, başlık boyu, kabul edilen en uzun istek
const BILINEN = new Set([0x0001, 0x0006, 0x0008, 0x0009, 0x000a, 0x0014, 0x0015, 0x0020]);   // anlaşılması zorunlu alanlardan bildiklerimiz

/** Adresin baytları: IPv4 için 4, IPv6 için 16; IPv6 içine sarılı IPv4 açılır */
export function adresBayt(adres) {
  const a = String(adres).replace(/%.*$/, '').replace(/^::ffff:(?=\d+\.\d+\.\d+\.\d+$)/i, '');
  if (isIPv4(a)) return Buffer.from(a.split('.').map(Number));
  if (!isIPv6(a)) return null;
  const s = a.replace(/(\d+)\.(\d+)\.(\d+)\.(\d+)$/, (_, p, q, r, t) => (p << 8 | q).toString(16) + ':' + (r << 8 | t).toString(16)).split('::').map(x => x ? x.split(':') : []);
  const h = s.length > 1 ? [...s[0], ...Array(8 - s[0].length - s[1].length).fill('0'), ...s[1]] : s[0], b = Buffer.alloc(16);
  h.forEach((x, i) => b.writeUInt16BE(parseInt(x, 16), i * 2)); return b;
}

/** İsteğin yanıtı; istek düzgün bir Binding Request değilse null. Yanıta gereksiz alan konmaz: 32 bayt (IPv4), 44 bayt (IPv6) */
export function stunYanit(i, adres, kapi) {
  if (i.length < BAS || i.length > EN_COK || i.length & 3 || i.readUInt16BE(0) !== 1 || i.readUInt32BE(4) !== CEREZ || i.readUInt16BE(2) !== i.length - BAS) return null;
  const yabanci = new Set(); for (let k = BAS; k < i.length;) { const tur = i.readUInt16BE(k); k += 4 + (i.readUInt16BE(k + 2) + 3 & ~3); if (k > i.length) return null; if (tur < 0x8000 && !BILINEN.has(tur)) yabanci.add(tur); }
  const basla = (tur, boy) => { const y = Buffer.alloc(BAS + boy); y.writeUInt16BE(tur, 0); y.writeUInt16BE(boy, 2); i.copy(y, 4, 4, BAS); return y; };
  if (yabanci.size) {                                                   // 420: anlaşılmayan zorunlu alan
    const l = [...yabanci].slice(0, 8), y = basla(0x0111, 12 + (l.length * 2 + 3 & ~3)); y.writeUInt32BE(0x00090004, 20); y.writeUInt32BE(0x00000414, 24); y.writeUInt16BE(0x000a, 28); y.writeUInt16BE(l.length * 2, 30); l.forEach((t, n) => y.writeUInt16BE(t, 32 + n * 2)); return y;
  }
  const a = adresBayt(adres); if (!a) return null;
  const y = basla(0x0101, 8 + a.length); y.writeUInt16BE(0x0020, 20); y.writeUInt16BE(4 + a.length, 22); y[25] = a.length === 4 ? 1 : 2; y.writeUInt16BE(kapi ^ CEREZ >>> 16, 26);
  for (let n = 0; n < a.length; n++) y[28 + n] = a[n] ^ i[4 + n];       // çerez, ardından işlem numarası
  return y;
}

/** UDP kapısını açar. kaynakSn, toplamSn: bir adrese ve herkese saniyede en çok yanıt */
export async function stunAc({ kapi = 0, adres = '::', kaynakSn = 100, toplamSn = 2000 } = {}) {
  const ac = (type, address) => new Promise((tamam, red) => { const s = createSocket({ type }); s.once('error', h => { try { s.close(); } catch { /* açılmamış */ } red(h); }); s.bind({ port: kapi, address, exclusive: true }, () => { s.removeAllListeners('error'); tamam(s); }); });
  let soket; if (isIPv4(adres)) soket = await ac('udp4', adres); else try { soket = await ac('udp6', adres); } catch (h) { if (adres !== '::') throw h; soket = await ac('udp4', '0.0.0.0'); }   // IPv6 kapalı bilgisayar
  soket.unref(); soket.on('error', () => {});
  let pencere = 0, toplam = 0; const kaynak = new Map();
  soket.on('message', (istek, { address, port }) => {
    const t = performance.now(); if (t - pencere >= 1000) { pencere = t; toplam = 0; kaynak.clear(); }
    if (toplam >= toplamSn || !port) return; const y = stunYanit(istek, address, port); if (!y) return;
    const a = adresBayt(address), kim = a.length === 4 ? address : a.toString('hex', 0, 8), n = (kaynak.get(kim) || 0) + 1; if (n > kaynakSn) return;   // IPv6'da bir ev bir /64'tür
    kaynak.set(kim, n); toplam++; try { soket.send(y, port, address, () => {}); } catch { /* kapanıyor */ }
  });
  let acik = true; return { kapi: soket.address().port, kapat() { if (acik) { acik = false; soket.close(); } } };
}
