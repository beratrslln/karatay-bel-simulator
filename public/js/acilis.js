// Açılış ekranı. three ve şehir inmeden başlar: index.html bunu oyun.js'ten önce yükler, oyun.js aynı modülü içe aktarır.
// Kareler ağır ağır kayar ve birbirine karışır; hareket tarayıcının birleştiricisinde yürür, yükleme ana işi tutsa da takılmaz.
import { RESIM, kareYap } from './resimler.js'; import { akisYukle } from './akis.js';
const $ = s => document.querySelector(s), yer = $('#yukle'), kutu = $('#kareler'), cizgi = $('#yukleCizgi'), yazi = $('#yukleYazi');
const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches, dokunmatik = matchMedia('(pointer: coarse)').matches, dar = dokunmatik && Math.min(screen.width, screen.height) < 600;
// yapılar ve hikâye sahneleri nöbetleşe; telefonda çift sıradakiler gösterilir (en iyileri orada)
const SIRA = ['sabah', 'kapu', 'mevlana', 'su', 'firtina', 'hukumet', 'aziziye', 'oturan', 'perde', 'bilim', 'kultur', 'kamyon', 'gece-cadde', 'medrese', 'ince', 'tramvay', 'belediye', 'carsi', 'stad', 'serafettin', 'hadra', 'sema'], DURUR = 6800, KARISIR = 2200, KAYAR = 17000;
const bek = ms => new Promise(r => setTimeout(r, ms)), don = ([x, y, s], k = 1) => `translate3d(${(x * k).toFixed(3)}%, ${(y * k).toFixed(3)}%, 0) scale(${1 + (s - 1) * k})`;
let acik = !!yer && !yer.classList.contains('donus'), oran = 0, coz = null;

function yerlestir(e, ilk) {
  const r = RESIM[e.dataset.ad], [a, b] = r.kay; kutu.append(e); e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ilk ? 1100 : KARISIR, easing: 'cubic-bezier(.45, 0, .4, 1)', fill: 'both' });
  if (!sakin) { const o = { duration: KAYAR, easing: 'linear', fill: 'both' }; e.querySelector('.arka').animate([{ transform: don(a) }, { transform: don(b) }], o); e.querySelector('.on')?.animate([{ transform: don([a[0] * 1.9, a[1] * 1.6, 1.03]) }, { transform: don([b[0] * 1.9, b[1] * 1.6, 1.12]) }], o); }
  setTimeout(() => { while (kutu.firstChild !== e && kutu.contains(e)) kutu.firstChild.remove(); }, KARISIR + 60);
}
async function don2() {
  let no = 0; try { no = (+localStorage.getItem('konya-acilis-2') || 0) % SIRA.length; localStorage.setItem('konya-acilis-2', (no + 3) % SIRA.length); } catch { /* depo kapalı */ }
  const l = dar ? SIRA.filter((_, i) => i % 2 === 0) : SIRA; let ilk = true, hata = 0; no %= l.length;
  while (acik && hata < l.length) { const t = performance.now(), e = await kareYap(l[no++ % l.length]).catch(() => null); if (!acik) return; if (!e) { hata++; continue; } if (!ilk) await bek(Math.max(0, DURUR - (performance.now() - t))); if (!acik) return; yerlestir(e, ilk); if (ilk) { await bek(600); akisYukle(); } ilk = false; }
}
if (acik) don2();
/** Kaldığın yere dönüş bozulmuşsa (eski kayıt, yeni davet) açılış sonradan başlar */
export function basla() { if (acik || yer.hidden) return; acik = true; don2(); }

/** Yükleme payı 0…1. Çizgi geri gitmez */
export function ilerle(v) { oran = Math.max(oran, Math.min(1, v)); if (cizgi) cizgi.style.transform = `scaleX(${oran.toFixed(4)})`; }
export const acikMi = () => acik && !yer.hidden;
/** Yükleme bitti: bir tuşa, fareye, dokunuşa ya da oyun koluna basılınca döner. Basış oyuna gitmez */
export function bekle() {
  if (!acik) return Promise.resolve(false); ilerle(1); yer.classList.add('hazir'); yazi.textContent = dokunmatik ? 'Başlamak için dokun' : 'Başlamak için bir tuşa bas'; yer.tabIndex = -1; yer.focus({ preventScroll: true });
  return new Promise(r => {
    const bas = e => { if (e?.type === 'keydown' && (e.repeat || e.ctrlKey || e.altKey || e.metaKey || /^(Tab|Shift|Control|Alt|Meta|CapsLock|F\d+)$/.test(e.key))) return; if (e && e.type === 'click' && e.target.closest?.('#cevir')) return; e?.preventDefault(); e?.stopImmediatePropagation(); bitir(true); };
    const kol = setInterval(() => { if ([...navigator.getGamepads?.() || []].some(g => g?.buttons.some(b => b.pressed))) bas(null); }, 80), bitir = v => { if (!coz) return; coz = null; clearInterval(kol); removeEventListener('keydown', bas, true); removeEventListener('click', bas, true); r(v); };
    coz = bitir; addEventListener('keydown', bas, true); addEventListener('click', bas, true);
  });
}
/** Açılışı kaldırır. Bekleyen basış varsa 'basılmadı' diye döner */
export function kapat() { akisYukle(); if (!acik && yer.hidden) return; acik = false; yer.hidden = true; kutu.replaceChildren(); coz?.(false); }
/** Hata: kareler kalır, yazı okunur boyda durur */
export function hata(m) { yer.hidden = false; yer.classList.remove('hazir'); yer.classList.add('hata'); yazi.textContent = m; }
