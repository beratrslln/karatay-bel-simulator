// Kurulmuş sahneden (sinema.js sahneKur) müziğin çizelgesi: yalnız sayı, Worker'a da böyle gider. Müzik saniye bilmez; kesmeyi, sözü ve sessizliği buradan okur, sahnenin süresi değişince onunla kayar.
/** Konuşanın harfi: parça "Müdür'ün son sözü"nü sırasıyla değil sahibiyle arar, araya yeni söz girince şaşmaz */
const KIM = [[/müdür|saffet/i, 'm'], [/cemal/i, 'c'], [/nermin/i, 'n'], [/tuncay/i, 't'], [/zehra/i, 'z'], [/^$/, 'a'], [/acemi/i, 'a']], kimHarf = k => KIM.find(([d]) => d.test(k || ''))?.[1] || 'x';
/** Müziğin beklediği sözler, metinden bulunur (ağız değişse de kökü tutar). Sahne kendisi `an: { ad: sn }` verirse o geçer */
const ANLAR = {
  ben: { cik: /yukarı çı[kg][dt]/i, giril: /c[ıi]k [gk]ırıl/i, defter: /defteri al/i },
  g3cay: { soru: /^bu ne/i, kurek: /küre[gğ]ine bak/i, deklansor: /deklan/i }, g6son: { saydim: /say(dı|mış)/i, kagat: /[kg][aâ][gğ][aı][td].*gelme/i, yazdim: /yazdım/i, kapanacak: /[kg]apa(n|t)/i, kim: /[kg]im (dedi|didi|söyle)/i }, g6gec: { saydim: /say(dı|mış)/i, kagat: /[kg][aâ][gğ][aı][td].*gelme/i, yazdim: /yazdım/i, kapanacak: /[kg]apa(n|t)/i, kim: /[kg]im (dedi|didi|söyle)/i },
  'kar-sonu': { goster: /g[öo]s[td]er/i }, surgun: { benim: /bura(sı|m)/i }, birlik: { kac: /[kg]aç [kg]i[şs]i/i }
};
export const cizelge = (s, ad = s.ad) => {
  const an = {}, soz = s.yazi.map(y => [y.a, y.b, kimHarf(y.kim)]), A = Object.entries(ANLAR).find(([k]) => (ad || '').includes(k))?.[1] || {}; for (const k in A) { const y = s.yazi.find(q => A[k].test(q.metin.trim())); if (y) { an[k] = y.a; an[k + 'Son'] = y.b; } }
  const S = s.iz?.ses || [], sessiz = []; for (let i = 0; i < S.length; i++) if (S[i][1] === 0) { const a = S[i][0]; while (i + 1 < S.length && S[i + 1][1] === 0) i++; if (S[i][0] - a > 0.3) sessiz.push([a, S[i][0]]); }
  const Lb = s.iz?.lamba || []; for (let i = Lb.length - 1; i > 0; i--) if (Lb[i][1] < Lb[i - 1][1]) { an.yan = Lb[i - 1][0]; an.yanSon = Lb[i][0]; break; } // sokak ışıklarının yayıldığı aralık
  return { sure: +s.sure.toFixed(3), kes: s.cekim.map(c => +c.bas.toFixed(3)), soz, sessiz, an: { ...an, ...s.an } };
};
/** Aynı sahnenin aynı çizelgesi mi? */
export const imza = c => c ? JSON.stringify(c) : '';
