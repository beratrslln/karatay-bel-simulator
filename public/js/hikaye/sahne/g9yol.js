// 9. görevin arası, 15 saniye: kovadaki sardunyadan karlı damlara, oradan belediyenin önüne. Kahraman bu kez yürüyerek gelir.
import { sokak, SOKAK, SABAH, sokakKur, onKur, yurut, KASA } from '../gorev/g9.js';
import { orada } from '../meydan/gece.js';
const yum = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, kar = (a, b, t) => a + (b - a) * t;
const [CX, CZ] = sokak(...SOKAK.kova), GELIS = [316.5, 629.2, Math.PI / 2 + 0.12], A = 8.5, HIZ = 1.28;
// 1. çekim: çiçeğin yanından giden kahramanın ardına bakar, damları aşana dek sokağı bırakmaz, sonra çarşıya döner
const birim = v => { const u = Math.hypot(...v); return v.map(q => q / u); };
const kam1 = (() => { const l = []; for (let t = 0; t <= A + 1e-6; t += 0.5) { const w = yum(1.6, 9.6, t), c = [CX + 0.92 - 6 * w, 0.52 + 0.04 * t + 74 * Math.pow(w, 1.9), CZ - 0.66 - 3 * w], g = yum(1.0, 3.0, t), h = yum(4.0, 8.3, t), [ix, iz] = sokak(-9.6 - HIZ * t, 1.7), y = [kar(CX - 0.9, ix, g), kar(0.44, 1.15, g), kar(CZ - 0.42, iz, g)], a = birim(y.map((q, i) => q - c[i])), b = birim([330 - c[0], 2 - c[1], 80 - c[2]]), n = birim(a.map((q, i) => kar(q, b[i], h))); l.push([t, ...c, ...n.map((q, i) => c[i] + q * 30), kar(39, 30, yum(3, 8.3, t))]); } return l; })();
export default {
  ad: 'g9yol', muzik: 'film',
  async kur(d) { const h = d.hik, v = d.v; await h.hazirla(9); v.kendi = !h.G; sokakKur(h.v || {}, h); onKur(h.v || {}, h); const i = h.isci; h.oyuncu.mod = null; i.grup.visible = true; i.elHedef('sag', null).elHedef('sol', null); i.durus('yuru', { gecis: 0, hiz: HIZ }); },
  topla(d) { const h = d.hik; if (d.v.kendi && !h.acik) { h.temizlik?.(); h.temizlik = null; h.isci.grup.visible = false; } h.isci?.durus('dur', { gecis: 0 }); },
  cekim: [
    { sure: A, zemin: true, yakin: 0.04, el: 0.12, kam: kam1, her(d, t, dt) { const h = d.hik, i = h.isci, [x, z] = sokak(-9.6 - HIZ * t, 1.7); i.git(x, d.zemin(x, z), z, -Math.PI / 2); i.adim(dt); d.isciGor(i); orada(h, x, z); yurut(h, dt); } },
    { sure: 6.5, zemin: true, yakin: 0.1, el: 0.12, kam: [[0, 297.2, 1.5, 641.8, 325, 6.4, 606, 26], [6.5, 298.8, 1.6, 640.6, 326, 5.2, 611, 27]], her(d, t, dt) { const h = d.hik, i = h.isci, u = HIZ * (6.5 - t), [gx, gz, b] = GELIS, x = gx - Math.sin(b) * u, z = gz + Math.cos(b) * u; i.git(x, d.zemin(x, z), z, b); i.adim(dt); d.isciGor(i); orada(h, x, z); yurut(h, dt); } }
  ],
  yazi: [[9.4, 12.2, 'Yolda hiç çukur saymadım.']],
  iz: { perde: [[0, 0], [8.1, 0], [8.5, 1], [8.9, 0], [15, 0]], serit: [[0, 0], [1, 1], [14, 1], [15, 0]], saat: [[0, SABAH], [15, SABAH + 0.35]], ses: [[0, 0.8], [15, 0.8]] }
};
export { KASA };
