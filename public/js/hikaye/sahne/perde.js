// Final, birinci yarı, 47 saniye: meydanda perde iner, kahraman ışığın önünden geçer; önce dev gölgesi düşer, sonra bütün Konya ilk kez ışır.
import * as THREE from 'three'; import { aksam, perdeCiz, yurut } from '../gorev/g9.js'; import { PERDE, orada } from '../meydan/gece.js';
const { min, max, PI } = Math, sik = v => min(1, max(0, v)), yum = (a, b, v) => { const t = sik((v - a) / (b - a)); return t * t * (3 - 2 * t); }, kar = (a, b, t) => a + (b - a) * t;
export const YAZI = ['Akıllı Şehir Birimi', 'Sorumlu'], INIS = [2.2, 7.4], YURU = [10, 24.6], DALGA = [20.5, 31];
/** Yürüyüş: projektörün önünden perdeye. Yürüdükçe gölge devden insana iner */
export const yol = t => { const u = sik((t - YURU[0]) / (YURU[1] - YURU[0])), h = u - Math.sin(u * PI * 2) / (PI * 2) * 0.25; return { x: kar(485.0, 500.6, h), z: PERDE.z + kar(1.5, -0.15, yum(0, 0.24, u)), hiz: u <= 0 || u >= 1 ? 0 : 15.6 / (YURU[1] - YURU[0]) }; };
const baslik = d => d.e.baslik.replaceChildren(Object.assign(document.createElement('h2'), { textContent: YAZI[0], style: 'font-size:clamp(30px,6vh + 1.6vw,92px);transform:none;letter-spacing:-.02em' }), Object.assign(document.createElement('p'), { textContent: YAZI[1], style: 'margin:.5em 0 0;font-size:clamp(18px,2.6vh + .8vw,40px);color:#ffb347;font-weight:600;text-shadow:0 0 30px rgb(0 0 0/.7)' }));
/** Kâğıdın iki elde yırtılması: dosya yok, üretilir */
function yirt(h) { const s = h.ses, k = s?.k; if (!k || k.state !== 'running') return; try { const L = 0.85, n = Math.floor(k.sampleRate * L), b = k.createBuffer(1, n, k.sampleRate), v = b.getChannelData(0); let r = 9137; for (let i = 0; i < n; i++) { r = r * 16807 % 2147483647; const u = i / n, lif = 0.35 + 0.65 * Math.abs(Math.sin(u * 190 + 9 * Math.sin(u * 31))); v[i] = (r / 1073741823 - 1) * lif * Math.min(1, u * 14) * Math.pow(1 - u, 0.8); } const q = k.createBufferSource(), f = k.createBiquadFilter(), g = k.createGain(); q.buffer = b; f.type = 'highpass'; f.frequency.setValueAtTime(900, k.currentTime); f.frequency.linearRampToValueAtTime(2400, k.currentTime + L); g.gain.value = 0.22; q.connect(f).connect(g).connect(s.ana || k.destination); q.start(); } catch { /* ses yok */ } }
function her(d, T, dt) {
  const h = d.hik, m = h.G.m, i = h.isci, q = yol(T), y = m.kotu ? m.kotu(q.x, q.z) : d.zemin(q.x, q.z); m.perde.inik(yum(...INIS, T)); m.perde.isik({ guc: yum(8.2, 10, T), sema: 0, huzme: 0.8 * yum(8.2, 9.6, T), isil: 1 - 0.965 * yum(19.6, 24.5, T) }); if (h.G.I) h.G.I.dalga(T < DALGA[0] ? -900 : kar(-300, 8200, Math.pow(sik((T - DALGA[0]) / (DALGA[1] - DALGA[0])), 1.7)));
  const yr = q.hiz > 0; if (yr !== d.v.yr) { d.v.yr = yr; i.durus(yr ? 'yuru' : 'dur', { gecis: T < 1 ? 0 : 0.5, hiz: q.hiz || 1 }); } if (d.v.yirt && T > 2.5 && !d.v.s2) { d.v.s2 = 1; yirt(h); } if (T > INIS[0] && !d.v.s1) { d.v.s1 = 1; h.ses1?.('defter-kapak', { g: 0.7, hiz: 0.5 }); } i.git(q.x, y, q.z, PI / 2); orada(h, q.x, q.z); i.adim(dt); d.isciGor(i); yurut(h, dt); perdeCiz(h, dt);
}
const cek = (bas, sure, kam, o = {}, ac = 4.2) => ({ sure, zemin: true, yakin: 0.1, el: 0.1, kam, gir(d) { const a = kam[0], b = kam.at(-1); d.hik.G.m.kisi?.kameraYolu(a[1], a[3], b[1], b[3], ac); }, her: (d, t, dt) => her(d, bas + t, dt), ...o });
export default {
  ad: 'perde', muzik: 'birlik',
  async kur(d) { const h = d.hik; await h.hazirla(9); d.v.kendi = !h.G; d.v.yr = null; h.oyuncu.mod = null; const G = aksam(h.v || {}, h); d.saatAk?.(21.2); await G.isikS; G.I?.dalga(-900); h.isci.grup.visible = true; h.isci.elHedef('sag', null).elHedef('sol', null); d.v.eskiB = [...d.e.baslik.childNodes]; baslik(d); /* karar (secim.tuncay): ya kendi söyler ya dosyayı kendi eliyle yırtar */ d.v.yirt = h.kayit?.k.secim.tuncay === 'sus'; if (d.v.yirt) this.yazi?.forEach(y => { if (y.kim === 'Tuncay') y.metin = 'Yırttım onu. Kendi elimle.'; }); },
  topla(d) { const h = d.hik; d.e.baslik.replaceChildren(...(d.v.eskiB || [])); h.G?.I?.dalga(1e5); h.G?.m?.perde.inik(1).isik({ guc: 1, sema: 0, huzme: 0.8, isil: 0.035 }); if (d.v.kendi && !h.acik) { h.temizlik?.(); h.temizlik = null; h.isci.grup.visible = false; } },
  cekim: [
    // meydan dolu, perde iner
    cek(0, 9, [[0, 470.5, 2.5, 152.8, 507, 4.1, 145.2, 29], [9, 473.0, 2.7, 151.6, 507, 4.0, 145.6, 31]]),
    // ışığa giren biri: gölgesi bütün perdeyi kaplar
    cek(9, 10, [[0, 482.4, 1.35, 143.4, 508, 3.9, 147.2, 28], [10, 484.6, 1.5, 143.2, 508, 3.9, 146.6, 30]], {}, 8.5),
    // gölge insan boyuna iner; şehir gölgenin ayağından başlayıp yanar
    cek(19, 13, [[0, 489.0, 1.62, 147.5, 508, 3.4, 145.7, 31], [6, 490.6, 1.62, 147.1, 508, 3.6, 145.8, 29], [13, 492.4, 1.6, 146.8, 508, 3.9, 145.9, 27]]),
    // bütünü: ışıktan Konya, önünde küçücük biri
    cek(32, 15, [[0, 487.0, 2.2, 149.0, 508.4, 4.1, 146, 34], [15, 477.0, 3.6, 149.8, 508.4, 4.0, 146, 34]])
  ],
  yazi: [[3.4, 5.8, 'Bu benim değil. Şu arkadaşın.', 'Tuncay'], [9.6, 12.8, 'Bu âdeti bu arkadaşımız getirdi.', 'Müdür'], [13.8, 17.2, 'Boş bir kanalda doğdu. Sekiz ölçer, bir defter.', 'Müdür'], [25.4, 27.6, 'Bütün Konya.'], [33.0, 36.0, 'Her nokta birinin sokağı.']],
  iz: { perde: [[0, 1], [1.6, 0], [44.6, 0], [47, 1]], serit: [[0, 1], [47, 1]], akis: [[0, 1], [47, 1]], ses: [[0, 0.5], [10, 0.25], [20, 0.08], [47, 0.08]], baslik: [[0, 0], [37.2, 0], [38.6, 1], [43.6, 1], [44.8, 0]] }
};
void THREE;
