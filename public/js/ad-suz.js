// Takma ad süzgeci: küfür ve hakaret içeren adı tanır. Sunucu (kariyer.mjs, oda.mjs) kullanır; DOM ve three bilmez.
// Harf yerine rakam ya da işaret (s1k, @mk), aralama (a.m.k), uzatma (piiiç) ve benzer Kiril harfleri de yakalanır. Masum adlara çarpmasın diye kısa kökler yalnız sözcük başında ya da tek başına aranır.
const BENZER = { ı: 'i', ş: 's', ç: 'c', ğ: 'g', ö: 'o', ü: 'u', а: 'a', е: 'e', о: 'o', р: 'p', с: 'c', у: 'y', х: 'x', к: 'k', м: 'm', т: 't', і: 'i', ѕ: 's' }, RAKAM = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's', '!': 'i' };
/** Her yerde, sözcükler bitişik okunarak */
const ICINDE = ['orospu', 'orosbu', 'orspu', 'siktir', 'pezevenk', 'yarrak', 'gotveren', 'gotlek', 'fuck', 'bitch', 'nigger', 'nigga', 'whore', 'asshole', 'motherf'];
/** Sözcüğün başında */
const BASTA = ['ibne', 'yarak', 'amcik', 'gavat', 'kahpe', 'kaltak(?!k*iran)', 'surtuk', 'yavsak', 'pezeven', 'serefsiz', 'porno', 'tecavuz', 'hitler'];
/** Sözcüğün başında; ı ile yazılmışsa (sıkı, sık) aranan söz değildir */
const NOKTALI = ['sikik', 'sikis', 'sikici', 'siker', 'sikey', 'sikim', 'siktig'];
/** Sözcüğün kendisi */
const TEK = ['amk', 'amq', 'aq', 'oc', 'pic', 'picler', 'got', 'gotu', 'dalyarak', 'sex', 'seks', 'porn', 'penis', 'vajina', 'pussy', 'cunt', 'dick', 'cock', 'nazi'], TEKNOKTALI = ['sik', 'siki', 'sikin'];
/** "Amina" gerçek bir addır: Amina Koç, Amina Koyuncu, Amina Şık geçer. Bu yüzden yalnız küfrün çekimli biçimleri aranır; ı ile yazılan "amına ko…" ise ad olamaz */
const R_AMINA = /a+m+i+n+a+(?:k+o+(?:i+m|y+(?:$|a+(?:[yrcmln]|$)|[dicm]|u+[mryz])|d+u+(?:m+(?!a)|g|$)|r+u+[mz])|s+o+k+(?:a+[yrcm]|t+u|u+[my]|i+m))/, R_AMINA_NOKTALI = /a+m+ı+n+a+(?:k+o|s+[iı]+k|s+o+k)|a+m+i+n+a+s+i+k+(?:$|[eimt])/;
/** Aileye sövgü: "Canan İnamı" gibi adlara çarpmasın diye ilk söz tam sözcük olmalı */
const R_AILE = /(?:^| )(?:a+n+a+n+i+|a+n+a+s+i+n+i+|b+a+c+i+n+i+|a+v+r+a+d+i+n+i+)n* *(?:a+m+i+(?: |$|n)|s+i+k+(?:e|i|m|t)|a+v+r+a+d)/;
const uzar = s => s.replace(/^\p{L}+/u, k => [...k].map(h => h + '+').join('')), desen = (l, bas, son) => new RegExp(bas + '(?:' + l.map(uzar).join('|') + ')' + son);
const R_ICINDE = desen(ICINDE, '', ''), R_SOZ = new RegExp(desen(BASTA, '^', '').source + '|' + desen(TEK, '^', '$').source), R_NOKTALI = new RegExp(desen(NOKTALI, '^', '').source + '|' + desen(TEKNOKTALI, '^', '$').source);
/** Küçük harfli sade yazılış; nokta: true ise ı ayrı kalır */
const sade = (s, nokta) => [...s.normalize('NFKC').replace(/İ/g, 'i').toLowerCase().normalize('NFC')].map(h => nokta && h === 'ı' ? h : BENZER[h] || h).join('').normalize('NFD').replace(/\p{M}/gu, '');
const sozler = s => { const l = s.split(/[^\p{L}]+/u).filter(Boolean), y = []; let b = ''; for (const k of [...l, null]) { if (k?.length === 1) { b += k; continue; } if (b.length > 1) y.push(b); b = ''; if (k) y.push(k); } return y; };   // tek tek yazılmış harfler (a m k) bir sözcüktür
export function kotuAd(ad) {
  const s = String(ad ?? ''); for (const h of [s, s.replace(/[013457@$!]/g, r => RAKAM[r])]) { const a = sade(h, false); const bitisik = a.replace(/[^\p{L}]/gu, ''), l = sozler(a); if (R_ICINDE.test(bitisik) || R_AMINA.test(bitisik) || l.some(k => /^a+m+i+n+a+k+o+$/.test(k)) || R_AMINA_NOKTALI.test(sade(h, true).replace(/[^\p{L}]/gu, '')) || R_AILE.test(l.join(' ')) || l.some(k => R_SOZ.test(k)) || sozler(sade(h, true)).some(k => R_NOKTALI.test(k))) return true; }
  return false;
}
