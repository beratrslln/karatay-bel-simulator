// Menünün arkasındaki büyük resim: aynı kameradan çekilmiş gece, şafak ve gündüz kareleri üst üste durur, sırayla belirir.
// Uçaklar ayrı saydam katmandır, arkadan bağımsız süzülür. Bütün hareket opaklık ve dönüşümdür: tarayıcının birleştiricisinde yürür, ana iş tutulsa da takılmaz.
import { SAHNE_RESMI, RESIM, sahneYol, kareYap } from './resimler.js';
const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches, bek = ms => new Promise(r => setTimeout(r, ms));
/** Süreler (ms): gecede bekleme, her saat geçişi, gündüzde bekleme, iki yer arası karışma */
export const SURE = { gece: 1500, gecis: 1500, gunduz: 5200, yer: 1500 };
/** Hangi saat kareleri kullanılır. az: telefonda yalnız ilk, orta ve son; duz: yalnız son kare */
export const saatSec = (n, duzey) => duzey === 'duz' || n < 2 ? [n - 1] : duzey === 'az' && n > 3 ? [0, n >> 1, n - 1] : Array.from({ length: n }, (_, i) => i);
/** Uçağın salınımı: her uçak ayrı hızda, küçük genlikle. i: kaçıncı uçak */
export const salinim = i => ({ sure: 7200 + i * 1900, kare: i % 2 ? [[-1.1, 0.9, -0.7, 1], [1.2, -1.3, 0.8, 1.025]] : [[1.3, -1, 0.9, 1.03], [-1.4, 1.2, -0.8, 1]] });

const resimAc = async (yol, kap) => { const i = new Image(); i.decoding = 'async'; i.alt = ''; i.draggable = false; i.src = yol; await i.decode(); kap?.append(i); return i; };
/** Bir yerin bütün katmanlarını indirir ve çözer. Dönüş: { e: kutu, saat: [[o saatin resimleri]…] } */
export async function sahneYap(ad, { duzey = 'tam', kucuk = false } = {}) {
  const s = SAHNE_RESMI[ad]; if (!s) { const e = await kareYap(RESIM[ad] ? ad : RESIM[ad.slice(2)] ? ad.slice(2) : ad.startsWith('u-') ? 'safak' : 'iki'); return { e, ad, saat: [[...e.querySelectorAll('img')]] }; }
  const L = saatSec(s.n, duzey), e = document.createElement('div'); e.className = 'kare'; e.dataset.ad = ad; e.style.setProperty('--ox', s.odak[0] / 100); e.style.setProperty('--oy', s.odak[1] / 100);
  const kap = document.createElement('div'); kap.className = 'arka'; e.append(kap); const uc = (s.ucak || []).map(([x, y, w, h]) => { const u = document.createElement('div'); u.className = 'ucak'; u.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${h}%`; e.append(u); return u; });
  const al = i => Promise.all([resimAc(sahneYol(ad, i, -1, kucuk)), ...uc.map((_, k) => resimAc(sahneYol(ad, i, k, kucuk)))]), saat = L.map(() => []), koy = (n, l) => { saat[n] = l; l.forEach((im, k) => { const y = k ? uc[k - 1] : kap; im.dataset.n = n; const son = [...y.children].find(q => +q.dataset.n > n); son ? son.before(im) : y.append(im); }); };
  koy(0, await al(L[0])); const kalan = (async () => { for (let n = 1; n < L.length; n++) koy(n, (await al(L[n])).map(im => { im.style.opacity = 0; return im; })); return true; })().catch(() => false);
  return { e, ad, saat, kalan, uc, kap };
}
/** Hareketi başlatır: arka ağır kayar, uçaklar süzülür */
function canlandir(q) {
  if (sakin || !q.uc) return; q.kap.animate([{ transform: 'scale(1.045) translate3d(.7%, .3%, 0)' }, { transform: 'scale(1.045) translate3d(-.7%, -.3%, 0)' }], { duration: 26000, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' });
  q.uc.forEach((u, i) => { const s = salinim(i), T = ([x, y, d, b]) => ({ transform: `translate3d(${x * 2.4}%, ${y * 3}%, 0) rotate(${d}deg) scale(${b})` }); u.animate(s.kare.map(T), { duration: s.sure, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out', iterationStart: 0.3 + i * 0.25 }); });
}
/** Saatleri sırayla belirtir. Alttaki kare dolu kalır, üstteki belirir: arada karanlık ya da saydam an olmaz */
async function gunDogsun(q, surer) {
  if (q.saat.length < 2) return; const t0 = performance.now(); if (!await q.kalan || !surer()) return; await bek(Math.max(0, SURE.gece - (performance.now() - t0)));
  for (let n = 1; n < q.saat.length && surer(); n++) { const l = q.saat[n], son = n === q.saat.length - 1; await Promise.all(l.map(im => im.animate([{ opacity: 0 }, { opacity: 1 }], { duration: SURE.gecis * (son ? 1.25 : 1), easing: son ? 'ease-out' : 'linear', fill: 'forwards' }).finished.catch(() => {}))); for (const im of l) im.style.opacity = 1; for (const im of q.saat[n - 1]) im.remove(); }
}

/**
 * Büyük resmi yöneten nesne. yer: kutu; ayar(): { duzey, kucuk }; degisti(ad): ekrandaki yer değişti
 * goster(liste): tek ad ya da sırayla dönecek adlar; aynı liste sürüyorsa dokunmaz
 */
export function sahneKur(yer, { ayar = () => ({}), degisti } = {}) {
  let no = 0, simdi = '', sonraki = null, duzeyAz = false; const secenek = () => { const a = ayar(); return duzeyAz ? { ...a, duzey: 'duz' } : a; };
  function yerlestir(q, hemen, sure) { const eski = [...yer.children]; yer.append(q.e); canlandir(q); const at = () => eski.forEach(e => e.remove()); if (hemen || !eski.length) { at(); return Promise.resolve(); } return q.e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: sure || SURE.yer, easing: 'cubic-bezier(.4, 0, .3, 1)' }).finished.catch(() => {}).then(at); }
  /** Geçiş sırasında kareler takılıyorsa (peş peşe uzun kare) bu oturumda gece-gündüz geçişi kapanır */
  function olc(sure) { let s = performance.now(), uzun = 0, say = 0; const b = s, f = t => { if (t - s > 55) uzun++; say++; s = t; if (t - b < sure) requestAnimationFrame(f); else if (say > 20 && uzun > say * 0.25 && !document.hidden) duzeyAz = true; }; requestAnimationFrame(f); }
  async function goster(liste, { hemen = false, duz = false, sure = 0 } = {}) {
    const l = [].concat(liste), im = l.join() + (duz ? '|duz' : ''), sc = () => duz ? { ...secenek(), duzey: 'duz' } : secenek(); if (im === simdi && yer.childElementCount) return; simdi = im; const benim = ++no, surer = () => benim === no; let i = 0, ilk = true; sonraki = null;
    while (surer()) {
      const ad = l[i % l.length], q = await (sonraki || sahneYap(ad, sc())).catch(() => null); sonraki = null; i++; if (!surer()) return; if (!q) { if (i >= l.length * 2) return; await bek(400); continue; }
      while (document.hidden && surer() && !ilk) await bek(500); if (!surer()) return; const oturdu = yerlestir(q, hemen && ilk, sure); degisti?.(ad); const t0 = performance.now(); if (ilk) { ilk = false; bitti?.(); } await oturdu; if (!surer()) return; if (q.saat.length > 1) olc(SURE.gece + SURE.gecis * q.saat.length); await gunDogsun(q, surer); if (l.length < 2 || !surer()) return;
      const s = sahneYap(l[i % l.length], sc()); s.catch(() => {}); sonraki = s; await bek(Math.max(SURE.gunduz, 7000 - (performance.now() - t0)));
    }
  }
  let bitti = null; return {
    /** İlk kare ekrana gelince döner */
    goster(l, o) { const im = [].concat(l).join() + (o?.duz ? '|duz' : ''); if (im === simdi && yer.childElementCount) return Promise.resolve(); const s = new Promise(r => { bitti = r; }); goster(l, o); return Promise.race([s, bek(2500)]); },
    dur() { no++; simdi = ''; }, bosalt() { no++; simdi = ''; sonraki = null; yer.replaceChildren(); }, get ad() { return simdi; }, get az() { return duzeyAz; }
  };
}
