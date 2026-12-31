// Takma ad süzgeci: küfür ve hakaret içeren adı tanır. Sunucu (kariyer.mjs, oda.mjs) kullanır; DOM ve three bilmez.
// Harf yerine rakam ya da işaret (s1k, @mk), aralama (a.m.k), uzatma (piiiç) ve benzer Kiril harfleri de yakalanır. Masum adlara çarpmasın diye kısa kökler yalnız sözcük başında ya da tek başına aranır.
const BENZER = { ı: 'i', ş: 's', ç: 'c', ğ: 'g', ö: 'o', ü: 'u', а: 'a', е: 'e', о: 'o', р: 'p', с: 'c', у: 'y', х: 'x', к: 'k', м: 'm', т: 't', і: 'i', ѕ: 's' }, RAKAM = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's', '!': 'i' };
/** Her yerde, sözcükler bitişik okunarak */
const ICINDE = ['orospu', 'orosbu', 'orspu', 'siktir', 'pezevenk', 'yarrak', 'aminako', 'aminakoy', 'aminasik', 'gotveren', 'gotlek', 'fuck', 'bitch', 'nigger', 'nigga', 'whore', 'asshole', 'motherf'];
/** Sözcüğün başında */
const BASTA = ['ibne', 'yarak', 'amcik', 'gavat', 'kahpe', 'kaltak', 'surtuk', 'yavsak', 'pezeven', 'serefsiz', 'porno', 'tecavuz', 'hitler'];
/** Sözcüğün başında; ı ile yazılmışsa (sıkı, sık) aranan söz değildir */
const NOKTALI = ['sikik', 'sikis', 'sikici', 'siker', 'sikey', 'sikim', 'siktig'];
/** Sözcüğün kendisi */
const TEK = ['amk', 'amq', 'aq', 'oc', 'pic', 'picler', 'got', 'gotu', 'dalyarak', 'sex', 'seks', 'porn', 'penis', 'vajina', 'pussy', 'cunt', 'dick', 'cock', 'nazi'], TEKNOKTALI = ['sik', 'siki', 'sikin'];
const uzar = s => [...s].map(h => h + '+').join(''), desen = (l, bas, son) => new RegExp(bas + '(?:' + l.map(uzar).join('|') + ')' + son);
const R_ICINDE = desen(ICINDE, '', ''), R_SOZ = new RegExp(desen(BASTA, '^', '').source + '|' + desen(TEK, '^', '$').source), R_NOKTALI = new RegExp(desen(NOKTALI, '^', '').source + '|' + desen(TEKNOKTALI, '^', '$').source);
/** Küçük harfli sade yazılış; nokta: true ise ı ayrı kalır */
const sade = (s, nokta) => [...s.normalize('NFKC').replace(/İ/g, 'i').toLowerCase().normalize('NFC')].map(h => nokta && h === 'ı' ? h : BENZER[h] || h).join('').normalize('NFD').replace(/\p{M}/gu, '');
const sozler = s => { const l = s.split(/[^\p{L}]+/u).filter(Boolean), y = []; let b = ''; for (const k of [...l, null]) { if (k?.length === 1) { b += k; continue; } if (b.length > 1) y.push(b); b = ''; if (k) y.push(k); } return y; };   // tek tek yazılmış harfler (a m k) bir sözcüktür
export function kotuAd(ad) {
  const s = String(ad ?? ''); for (const h of [s, s.replace(/[013457@$!]/g, r => RAKAM[r])]) { const a = sade(h, false); if (R_ICINDE.test(a.replace(/[^\p{L}]/gu, '')) || sozler(a).some(k => R_SOZ.test(k)) || sozler(sade(h, true)).some(k => R_NOKTALI.test(k))) return true; }
  return false;
}
