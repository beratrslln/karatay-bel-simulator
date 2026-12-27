// Çalgıları ayrı iş parçacığında üretir: oyunun kareleri hiç beklemez. Gelen: { ad: parça, C: sahnenin çizelgesi, var: [elde olan örnekler], hz: yankı istenirse örnekleme hızı }; dönen: önce { a: 'nota', G: gereken örnekler, N: tek seferlik parçanın notaları, M: cümlelerin bilgisi }, ardından ad ad { a, x }.
import { ORNEK, PARCA, gereken, vurguGereken } from './repertuvar.js'; import { avlu, sikistir, uret } from './calgi.js';
onmessage = e => {
  const { ad, C, var: V, hz } = e.data, elde = new Set(V), N = PARCA[ad].dongu ? null : PARCA[ad].tur(0, C), G = [...new Set([...gereken(ad, C), ...vurguGereken()])], L = G.filter(a => !elde.has(a)), M = {}; for (const a of G) { const { uret: _, ...o } = ORNEK[a]; if (o.cumle) M[a] = o; }
  postMessage({ a: 'nota', G, N, M, n: L.length + (hz ? 1 : 0) }); if (hz) { const [x, y] = uret(avlu({ hz })); postMessage({ a: 'avlu', x, y }, [x.buffer, y.buffer]); } for (const a of L) { const x = sikistir(uret(ORNEK[a].uret())); postMessage({ a, x }, [x.buffer]); }
};
