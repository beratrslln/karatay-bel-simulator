// Aynı anda birden çok parmak. Tarayıcı 'click' olayını yalnız tek başına basan parmak için üretir: sol başparmak çubuktayken sağdaki tuşlar ölü kalırdı.
const TUS = 'button, [role=button], a[href]';
/** Çubuk ya da başka bir tuş tutulurken basılan tuşlar da tıklanır. Tarayıcı yine de kendi tıklamasını yollarsa ikincisi yutulur */
export function parmakKur(kok = document) {
  const P = new Map(); let son = null; const o = { capture: true };
  kok.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') return; if (e.isPrimary) P.clear(); /* ekranda başka parmak yok: kaçan bırakış unutulur */ for (const p of P.values()) p.cok = true; P.set(e.pointerId, { b: e.target.closest?.(TUS) || null, cok: P.size > 0 }); }, o);
  kok.addEventListener('pointercancel', e => { P.delete(e.pointerId); }, o);
  kok.addEventListener('pointerup', e => { const p = P.get(e.pointerId); P.delete(e.pointerId); if (!p?.cok || !p.b || p.b.disabled || !p.b.isConnected) return; const k = p.b.getBoundingClientRect(), T = 12; if (e.clientX < k.left - T || e.clientX > k.right + T || e.clientY < k.top - T || e.clientY > k.bottom + T) return; son = { b: p.b, an: e.timeStamp }; p.b.click(); });
  kok.addEventListener('click', e => { if (son && e.isTrusted && e.timeStamp - son.an < 500 && son.b.contains(e.target)) { e.preventDefault(); e.stopImmediatePropagation(); son = null; } }, o);
}
/** Basılı tutulan tuş. ver(true/false): basıldı, bırakıldı. bak(dx, dy): parmak tuşun üstünden kayarsa kamera da döner; ESIK kadar titreme sayılmaz */
export function basiliTus(b, ver, bak) {
  const ESIK = 9; let id = null, x = 0, y = 0, kay = false; const bitir = e => { if (e.pointerId !== id) return; id = null; ver(false); };
  b.addEventListener('pointerdown', e => { if (id !== null || e.button > 0) return; id = e.pointerId; x = e.clientX; y = e.clientY; kay = false; try { b.setPointerCapture(id); } catch { /* parmak kalkmış */ } ver(true); });
  b.addEventListener('pointermove', e => { if (e.pointerId !== id || !bak) return; const dx = e.clientX - x, dy = e.clientY - y; if (!kay && Math.hypot(dx, dy) < ESIK) return; if (kay) bak(dx, dy); kay = true; x = e.clientX; y = e.clientY; });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, bitir); b.addEventListener('contextmenu', e => e.preventDefault());
}
