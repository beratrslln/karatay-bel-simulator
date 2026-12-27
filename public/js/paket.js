// Küçük ikili paket: [u32 başlık boyu][JSON başlık][diziler]. Hem Node hem tarayıcı kullanır.
const TIP = { i8: Int8Array, u8: Uint8Array, i16: Int16Array, u16: Uint16Array, i32: Int32Array, u32: Uint32Array, f32: Float32Array };
const adiyla = d => Object.keys(TIP).find(k => TIP[k] === d.constructor);
export function paketle(meta, diziler) {
  const tablo = {}; let yer = 0;
  for (const [ad, d] of Object.entries(diziler)) { tablo[ad] = [adiyla(d), yer, d.length]; yer += Math.ceil(d.byteLength / 4) * 4; }
  let b = new TextEncoder().encode(JSON.stringify({ meta, tablo })); const pay = Math.ceil(b.length / 4) * 4, u = new Uint8Array(4 + pay + yer);
  new DataView(u.buffer).setUint32(0, pay, true); u.fill(32, 4, 4 + pay); u.set(b, 4);
  for (const [ad, d] of Object.entries(diziler)) u.set(new Uint8Array(d.buffer, d.byteOffset, d.byteLength), 4 + pay + tablo[ad][1]);
  return u;
}
export function paketAc(tampon) {
  const n = new DataView(tampon).getUint32(0, true), { meta, tablo } = JSON.parse(new TextDecoder().decode(new Uint8Array(tampon, 4, n)));
  const s = { meta }; for (const [ad, [t, yer, boy]] of Object.entries(tablo)) s[ad] = new TIP[t](tampon, 4 + n + yer, boy);
  return s;
}
