// Yenileyince kaldığın yerden: son durum bu sekmede saklanır, sayfa yeniden açılınca menüye uğramadan oraya, odadaysan odaya dönülür.
const AD = 'konya-devam', RESIM = 'konya-devam-resim', SURE = 45 * 60e3, SAYI = ['x', 'y', 'z', 'bas', 'yunus', 'kmh', 'gaz'];
const sayi = v => typeof v === 'number' && Number.isFinite(v);
/** Saklanan son durum; yoksa, bozuksa ya da 45 dakikayı geçtiyse null. Biçimi: { an, durum: 'ucus'|'yaya'|'gez'|'hikaye'|'menu' (yalnız odadayken), film: saniye, gorev, gez, kaza, tur: {i,gor,oto}|null, u: {x,y,z,bas,yunus,kmh,gaz,takim,askida,yerde}, y: {x,z,bas,egim}|null, kamera, oda: {kod,anahtar}|null } */
export function devamOku(depo = sessionStorage, simdi = Date.now()) {
  try {
    const d = JSON.parse(depo.getItem(AD)); if (!d || !(simdi - d.an >= -5000 && simdi - d.an < SURE)) return null;
    if (!(typeof d.oda?.kod === 'string' && typeof d.oda.anahtar === 'string')) d.oda = null; if (d.durum === 'menu') return d.oda ? d : null;
    if (d.durum === 'hikaye') { d.film = sayi(d.film) && d.film > 0 ? d.film : 0; return d; }   // görevin kaldığı yer hikâyenin kendi kaydındadır, burada yalnız filmin saniyesi durur
    if (d.durum === 'gez') return typeof d.gez === 'string' ? d : null;
    if (!['ucus', 'yaya'].includes(d.durum) || typeof d.gorev !== 'string' || !d.u || SAYI.some(a => !sayi(d.u[a]))) return null;
    if (d.durum === 'yaya' && !(d.y && ['x', 'z', 'bas', 'egim'].every(a => sayi(d.y[a])))) return null; return d;
  } catch { return null; }
}
export function devamYaz(d, depo = sessionStorage) { try { if (d) depo.setItem(AD, JSON.stringify({ an: Date.now(), ...d })); else { depo.removeItem(AD); depo.removeItem(RESIM); } } catch { /* depo kapalı ya da dolu: yenileyince menüden başlar */ } }
/** Son kare, yeniden açılırken yükleme ekranının arkasında durur. Çizimden hemen sonra, aynı işin içinde çağrılmalı */
export function resimYaz(tuval, depo = sessionStorage) { try { const c = document.createElement('canvas'), en = 960, k = Math.min(1, en / tuval.width); c.width = Math.round(tuval.width * k); c.height = Math.round(tuval.height * k); c.getContext('2d').drawImage(tuval, 0, 0, c.width, c.height); depo.setItem(RESIM, c.toDataURL('image/jpeg', 0.72)); } catch { /* resim olmadan da sürer */ } }
export const resimOku = (depo = sessionStorage) => { try { const r = depo.getItem(RESIM); return r?.startsWith('data:image/jpeg;base64,') ? r : null; } catch { return null; } };
/** F5 ya da Ctrl+R mi. Ctrl+Shift+R ve Ctrl+F5 her zaman sayfayı baştan açar */
export const yenileTusu = e => !e.altKey && !e.shiftKey && (e.code === 'F5' && !e.ctrlKey && !e.metaKey || e.code === 'KeyR' && (e.ctrlKey || e.metaKey));
/** Sunucuda yeni sürüm var mı. Bağlantı yoksa yok sayılır */
export async function yeniSurum(surum = self.SURUM, getir = fetch) { try { const y = await getir('./dosyalar.js', { cache: 'no-cache' }); if (!y.ok) return false; const m = (await y.text()).match(/SURUM = '([^']+)'/); return !!m && m[1] !== surum; } catch { return false; } }
