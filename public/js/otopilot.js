// Verilen noktaya kendiliğinden uçar: şehir turu, menü arkası ve denemeler kullanır.
const sin = (v, a, b) => Math.min(b, Math.max(a, v));
export function otopilot(u, h, hiz, k = {}) {
  const dx = h.x - u.konum.x, dz = h.z - u.konum.z, yat = Math.hypot(dx, dz), a = u.acilar, V = Math.max(60, u.surat); let e = Math.atan2(dx, -dz) * 57.2958 - Math.atan2(u.hiz.x, -u.hiz.z) * 57.2958; e = ((e + 540) % 360) - 180;
  // hedef dönüş çemberinin içindeyse dönerek varılamaz: önce düz uzaklaş, sonra dön
  if (Math.hypot(h.x - (k.hx ?? 1e9), h.z - k.hz) > 250) k.uzaklas = false; k.hx = h.x; k.hz = h.z;
  const R = k.rahat ? V / 0.5 : V * V / (9.81 * 3.4), f = yat * Math.cos(e / 57.3), l = Math.abs(yat * Math.sin(e / 57.3)); if (Math.hypot(f, l - R) < R && Math.abs(e) > 40) k.uzaklas = true; else if (Math.hypot(f, l - R) > R * 1.35 || Math.abs(e) < 25) k.uzaklas = false;
  const yd = k.uzaklas ? 0 : sin(e * 5, -74, 74);
  let onde = 1e9; for (const t of [1.2, 2.6, 4.2]) onde = Math.min(onde, u.konum.y + u.hiz.y * t - u.zemin(u.konum.x + u.hiz.x * t, u.konum.z + u.hiz.z * t)); let gd = sin(Math.atan2(h.y - u.konum.y, Math.max(yat, V * 2.2)) * 57.3, -13, 17); if (onde < 75) gd = Math.max(gd, 9);
  // sade uçuşta komutlar doğrudan dönüş ve tırmanma demektir
  if (k.rahat) { k.yatis = k.uzaklas ? 0 : sin(e / 20, -1, 1); k.burun = gd > 0 ? sin(gd / 37.8, 0, 1) : sin(gd / 32, -1, 0); k.sapma = 0; k.hizIste = hiz; k.gaz = sin((hiz - 32) / 98, 0.2, 0.5); k.artYakici = false; k.fren = false; k.takim = false; return k; }
  const g = Math.asin(sin(u.hiz.y / V, -1, 1)) * 57.3; k.yatis = sin((yd - a.yatis) / 26, -1, 1); k.burun = sin((gd - g) * 0.16 + Math.max(0, Math.abs(a.yatis) - 35) * 0.004, -0.55, 0.9); if (Math.abs(k.burun) < 0.05) k.burun = 0.05 * (Math.sign(k.burun) || 1); k.sapma = 0; k.gaz = sin(0.58 + (hiz - V) * 0.02, 0.05, 1); k.artYakici = hiz - V > 45; k.fren = V - hiz > 25; k.kolay = true; k.takim = false; k.flap = V < 105; return k;
}
