// Verilen noktaya kendiliğinden uçar: şehir turu, menü arkası ve denemeler kullanır.
const sin = (v, a, b) => Math.min(b, Math.max(a, v));
/** hiz jet için verilir (m/s); öteki uçaklarda kendi sürat aralığına çekilir */
export function otopilot(u, h, hiz, k = {}) {
  const o = u.o, ol = o?.ol ?? 1, ot = o?.oto ?? { yat: 74, g: 3.4, w: 0.5, tir: 37.8, dal: 32 }, bak = o?.bak ?? 1, pay = o?.pay ?? 1, sd = o?.sade ?? { v0: 32, vK: 98 }; hiz *= ol;
  const dx = h.x - u.konum.x, dz = h.z - u.konum.z, yat = Math.hypot(dx, dz), a = u.acilar, V = Math.max(60 * ol, u.surat); let e = Math.atan2(dx, -dz) * 57.2958 - Math.atan2(u.hiz.x, -u.hiz.z) * 57.2958; e = ((e + 540) % 360) - 180;
  // hedef dönüş çemberinin içindeyse dönerek varılamaz: önce düz uzaklaş, sonra dön
  if (Math.hypot(h.x - (k.hx ?? 1e9), h.z - k.hz) > 250) k.uzaklas = false; k.hx = h.x; k.hz = h.z;
  const R = k.rahat ? V / ot.w : V * V / (9.81 * ot.g), f = yat * Math.cos(e / 57.3), l = Math.abs(yat * Math.sin(e / 57.3)); if (Math.hypot(f, l - R) < R && Math.abs(e) > 40) k.uzaklas = true; else if (Math.hypot(f, l - R) > R * 1.35 || Math.abs(e) < 25) k.uzaklas = false;
  const yd = k.uzaklas ? 0 : sin(e * 5, -ot.yat, ot.yat);
  let onde = 1e9; for (const s of [1.2, 2.6, 4.2]) { const t = s * bak; onde = Math.min(onde, u.konum.y + u.hiz.y * t - u.zemin(u.konum.x + u.hiz.x * t, u.konum.z + u.hiz.z * t)); } let gd = sin(Math.atan2(h.y - u.konum.y, Math.max(yat, V * 2.2)) * 57.3, -13, 17); if (onde < 75 * pay) gd = Math.max(gd, 9);
  // sade uçuşta komutlar doğrudan dönüş ve tırmanma demektir
  if (k.rahat) { k.yatis = k.uzaklas ? 0 : sin(e / 20, -1, 1); k.burun = gd > 0 ? sin(gd / ot.tir, 0, 1) : sin(gd / ot.dal, -1, 0); k.sapma = 0; k.hizIste = hiz; k.gaz = sin((hiz - sd.v0) / sd.vK, 0.2, 0.5); k.artYakici = false; k.fren = false; k.takim = false; return k; }
  const g = Math.asin(sin(u.hiz.y / V, -1, 1)) * 57.3; k.yatis = sin((yd - a.yatis) / 26, -1, 1); k.burun = sin((gd - g) * 0.16 + Math.max(0, Math.abs(a.yatis) - 35) * 0.004, -0.55, 0.9); if (Math.abs(k.burun) < 0.05) k.burun = 0.05 * (Math.sign(k.burun) || 1); k.sapma = 0; k.gaz = sin(0.58 + (hiz - V) * 0.02, 0.05, 1); k.artYakici = hiz - V > 45; k.fren = V - hiz > 25; k.kolay = true; k.takim = false; k.flap = V < 105 * ol; return k;
}
