// İşe yanaşma: kişi işin başına ışınlanmaz, son bir iki adımı kendi atar ve döner. Eller ve alet ancak yerine varınca işe başlar.
//   const y = yaklas(d, { durus, yer, her, kamera, … }, { varinca() { … } });   y.vardi olana dek görev düğmeyi işe saymaz
const don = a => Math.atan2(Math.sin(a), Math.cos(a)), sik = (v, a, b) => Math.min(b, Math.max(a, v));
/** m: Oyuncu.is() ayarı; m.yer işin yeridir. hiz: yürüyüş (m/sn), sure: en geç varış (sn) */
export function yaklas(d, m, { varinca = null, hiz = 1.5, sure = 2.2 } = {}) {
  const o = d.oyuncu, s = { x: o.x, z: o.z, bas: o.don ?? 0, t: 0, v: 0, vardi: false, yuru: null }, { yer, her, durus, secenek } = m, uz = h => Math.hypot(h.x - s.x, h.z - s.z);
  const var_ = () => { s.vardi = true; varinca?.(); }, ilk = yer(0); if (uz(ilk) < 0.05 && Math.abs(don(ilk.bas - s.bas)) < 0.08) { o.is(m); var_(); return s; }
  o.is({ ...m, durus: uz(ilk) > 0.14 ? 'yuru' : 'dur', gecis: 0.25, secenek: undefined, her: (dt, g) => { if (s.vardi) her?.(dt, g); },
    yer: dt => {
      if (s.vardi) return yer(dt); const h = yer(0); if (!dt) return { x: s.x, y: d.zemin(s.x, s.z), z: s.z, bas: s.bas }; s.t += dt;
      const u = uz(h), a = don(h.bas - s.bas); s.v = Math.min(hiz, s.v + dt * 6, u * 4 + 0.2); const k = Math.min(1, s.v * dt / Math.max(u, 1e-6)); s.x += (h.x - s.x) * k; s.z += (h.z - s.z) * k; s.bas += sik(a, -dt * 4.2, dt * 4.2);
      const y = u > 0.1; if (y !== s.yuru) { s.yuru = y; d.isci.durus(y ? 'yuru' : 'dur', { gecis: 0.25 }); }
      if (u * (1 - k) < 0.02 && Math.abs(a) < 0.05 || s.t > sure) { d.isci.durus(durus, { gecis: m.gecis ?? 0.4, ...secenek }); var_(); return yer(dt); }
      return { x: s.x, y: d.zemin(s.x, s.z), z: s.z, bas: s.bas };
    } });
  return s;
}
