// Arayüz hareketleri. Motion (vendor/motion) varsa yay hareketiyle, yoksa ya da inmediyse tarayıcının kendi hareketiyle oynar.
// Motion açılışı geciktirmez: ilk kare göründükten sonra arkadan yüklenir.
const sakin = matchMedia('(prefers-reduced-motion: reduce)'); let istendi = false;
/** Motion'ı arkadan yükler */
export function akisYukle() { if (istendi || sakin.matches || window.Motion) return; istendi = true; const s = document.createElement('script'); s.src = new URL('../vendor/motion/motion.js', import.meta.url).href; s.async = true; s.onerror = () => console.warn('Motion yüklenemedi, düz geçişle sürüyor'); document.head.append(s); }
/** Öğeler sırayla yerine oturur. l: öğeler, dx/dy: geldiği yer (piksel), ara: iki öğe arası (sn), bekle: baştaki gecikme (sn) */
export function otur(l, { dx = 0, dy = 0, ara = 0.03, bekle = 0, sure = 0.5, sek = 0 } = {}) {
  l = [...l].filter(e => e && e.isConnected); if (!l.length || sakin.matches || document.hidden) return; const M = window.Motion, kf = { opacity: [0, 1], transform: [`translate3d(${dx}px, ${dy}px, 0)`, 'translate3d(0px, 0px, 0)'] }, bit = () => { for (const e of l) { e.style.transform = ''; e.style.opacity = ''; } };
  if (M) { M.animate(l, kf, { delay: M.stagger(ara, { startDelay: bekle }), type: 'spring', visualDuration: sure, bounce: sek, opacity: { duration: sure * 0.6, ease: 'easeOut' } }).finished.then(bit, bit); return; }
  l.forEach((e, i) => e.animate({ opacity: kf.opacity, transform: kf.transform }, { duration: sure * 1000, delay: (bekle + ara * i) * 1000, easing: 'cubic-bezier(.2, .8, .2, 1)', fill: 'backwards' }));
}
/** Boydan boya bant ortadan açılır */
export function bantAc(e) { if (sakin.matches || document.hidden) return; const kf = { clipPath: ['inset(50% 0% 50% 0%)', 'inset(0% 0% 0% 0%)'] }, bit = () => { e.style.clipPath = ''; }; if (window.Motion) window.Motion.animate(e, kf, { duration: 0.62, ease: [0.2, 0.8, 0.2, 1] }).finished.then(bit, bit); else e.animate(kf, { duration: 620, easing: 'cubic-bezier(.2, .8, .2, 1)' }); }
