// d.zemin çizilen yüzeyi verir (yol ve kaldırım payıyla; d.zemin.yol doğrudur), ham arazi d.zemin.ham'dır. Eski oyunda d.zemin arazinin kendisidir. İkisinde de aynı sonuç buradan alınır.
/** Ham arazi: (x, z) → kot */
export const ham = d => d.zemin.ham || d.zemin;
/** Basılan yer, ama başın üstündeki köprü sayılmaz: araziden 60 cm'den yüksek yüzey üst geçittir */
export const altta = d => { const y = d.zemin, a = ham(d); return a === y ? a : (x, z) => { const h = a(x, z), b = y(x, z); return b - h > 0.6 ? h : b; }; };
/** Yerine konan zemin, asıl zeminin eklerini de taşır */
export const ekli = (f, z) => Object.assign(f, { yol: z.yol, ham: z.ham, yuzey: z.yuzey });
/** Hazır yol yüzeyi (YolYuzey) ya da null */
export const hazirYuzey = z => z?.yuzey && z.yuzey.hazir !== false && typeof z.yuzey.kot === 'function' ? z.yuzey : null;
/** Derlenmiş sahnenin kameralarını (y'ler ham araziden) mutlak kota çevirir. Sinema zemini her karede okur; çizilen yüzeyde kamera kaldırım kenarından geçerken sıçrardı. d: yönetmen; degis: { çekim no: kam } derlemeden sonra belli olan kameralar */
export function mutlak(d, degis = {}) {
  const a = ham(d), l = d.simdi?.cekim; if (!l) return; for (const [no, kam] of Object.entries(degis)) l[no].kam = kam.map(k => { const y = k.slice(0, 9); while (y.length < 9) y.push(0); return y; });
  for (const c of l) if (c.zemin) { c.kam = c.kam.map(k => { const y = k.slice(); y[2] += a(k[1], k[3]); y[5] += a(k[4], k[6]); return y; }); c.zemin = false; }
}
