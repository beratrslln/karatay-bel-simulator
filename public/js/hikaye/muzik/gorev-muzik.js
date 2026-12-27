// Hangi görevde, hangi adımda ne çalar. Görev dosyaları genel adı söyler (cal('gerilim')); takma o görevin kendi parçasına çevirir. adim: o adım başlarken çalınacak [parça, güç]; yazılmayan adımda müziği görevin kendisi yönetir ya da çalan sürer.
const M = 'mahalle', S = 'santiye', G = 'gece', K = 'buyukgece';
const GOREV = {
  2: { adim: { duba: [M, 0.12], supur: [M, 0.3], asfalt: [M, 0.55], tirmik: [M, 0.55], silindir: [M, 0.85], mastar: [M, 0.3], foto: ['suphe', 0.3], mazgal: [M, 0.12], temizle: [M, 0.55], kova: [M, 0.85] } },
  3: { adim: { yukle: [S, 0.3], rampa: [S, 0.55], yanas: [S, 0.55], bosalt: [S, 0.85], cagri: [S, 0.12], kurek: ['suphe', 0.2] } },
  // hurdalık, açılış sahnesinden önceki adımlardır
  4: { once: ['acilis', 'hurda'], adim: { tak: [G, 0.7], kutu: [G, 0.55], dagit1: [G, 0.7], dagit2: [G, 0.9], defter: [G, 0.2], kanal7: ['bekleyis', 0], ad: ['bekleyis', 0], dinleyen: [G, 0.35], sekiz: [G, 0.6], otur: [G, 0.1] } },
  6: { takma: { gerilim: 'firtina' } },
  7: { adim: { kim: ['suphe', 0.7] } },
  8: { takma: { gece: K, gerilim: K } },
  9: { takma: { isbasi: 'sabah', film: 'uc-kagit' }, adim: { cicek: ['sabah', 0.55], karar: ['bekleyis', 0] } }
};
/** Görevin i. adımı → { cal: [parça, güç] ya da null, takma, sahne: yaklaşan sahnenin adı } */
export function gorevMuzik(g, i) {
  const q = GOREV[g.no] || {}, a = g.adim[i], n = q.once ? g.adim.findIndex(x => x.ad === q.once[0]) : -1, k = g.adim.slice(i + 1, i + 3).find(x => x.sahne);
  const cal = !a || a.sahne ? null : i < n ? [q.once[1], 0.25 + 0.6 * i / Math.max(1, n - 1)] : q.adim?.[a.ad] || null; return { cal, takma: { ...q.takma, ...cal && a.ad === 'karar' ? { film: cal[0] } : null }, sahne: a?.sahne ? null : k?.sahne || null };
}
