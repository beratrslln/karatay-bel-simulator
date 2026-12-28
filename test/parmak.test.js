import test from 'node:test'; import assert from 'node:assert/strict'; import { parmakKur, basiliTus } from '../public/js/parmak.js';
/** Küçük sahte sayfa: olaylar önce belgenin yakalama dinleyicilerine, sonra tuşa, sonra belgeye gider */
function sayfa() {
  const kur = () => { const l = []; return { l, addEventListener: (n, f, o) => l.push([n, f, !!o?.capture]), ver: (n, e, c) => { for (const [a, f, y] of l) if (a === n && (c === undefined || c === y) && !e.durdu) f(e); } }; }, kok = kur(), tus = ad => { const b = kur(); Object.assign(b, { ad, n: 0, isConnected: true, disabled: false, closest: () => b, contains: q => q === b, getBoundingClientRect: () => ({ left: 0, right: 80, top: 0, bottom: 80 }), setPointerCapture() {}, click() { yolla('click', b, { isTrusted: false }); } }); b.addEventListener('click', () => b.n++); return b; };
  let an = 0; const yolla = (n, b, x = {}) => { const e = { target: b, pointerType: 'touch', button: 0, clientX: 40, clientY: 40, timeStamp: an += 20, isTrusted: true, preventDefault() {}, stopImmediatePropagation() { this.durdu = true; }, ...x }; kok.ver(n, e, true); b.ver(n, e); kok.ver(n, e, false); }; return { kok, tus, yolla };
}
test('çubuk tutulurken basılan tuş bir kez tıklanır, tek parmakta tarayıcının tıklaması kalır', () => {
  const { kok, tus, yolla } = sayfa(), kol = tus('kol'), b = tus('b'); parmakKur(kok); kol.closest = () => null; yolla('pointerdown', kol, { pointerId: 1, isPrimary: true }); yolla('pointerdown', b, { pointerId: 2 }); yolla('pointerup', b, { pointerId: 2 }); assert.equal(b.n, 1);
  yolla('click', b); assert.equal(b.n, 1, 'tarayıcının gecikmiş tıklaması yutulur'); yolla('pointerup', kol, { pointerId: 1 }); yolla('pointerdown', b, { pointerId: 3, isPrimary: true }); yolla('pointerup', b, { pointerId: 3 }); assert.equal(b.n, 1); yolla('click', b, { timeStamp: 9999 }); assert.equal(b.n, 2);
});
test('parmak tuşun dışına kayıp kalkarsa tıklanmaz', () => { const { kok, tus, yolla } = sayfa(), kol = tus('kol'), b = tus('b'); parmakKur(kok); yolla('pointerdown', kol, { pointerId: 1, isPrimary: true }); yolla('pointerdown', b, { pointerId: 2 }); yolla('pointerup', b, { pointerId: 2, clientX: 200 }); assert.equal(b.n, 0); });
test('basılı tuş yalnız basılıyken açık; başka parmak onu bırakmaz, kayan parmak kamerayı çevirir', () => {
  const { tus, yolla } = sayfa(), b = tus('kos'), d = []; let bak = 0; basiliTus(b, v => d.push(v), x => { bak += x; }); yolla('pointerdown', b, { pointerId: 2 }); assert.deepEqual(d, [true]); yolla('pointerup', b, { pointerId: 1 }); assert.deepEqual(d, [true]);
  yolla('pointermove', b, { pointerId: 2, clientX: 44 }); assert.equal(bak, 0); yolla('pointermove', b, { pointerId: 2, clientX: 60 }); yolla('pointermove', b, { pointerId: 2, clientX: 75 }); assert.equal(bak, 15); yolla('pointerup', b, { pointerId: 2 }); yolla('lostpointercapture', b, { pointerId: 2 }); assert.deepEqual(d, [true, false]);
});
