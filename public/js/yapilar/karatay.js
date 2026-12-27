// Karatay Belediyesi hizmet binası (Konya, Karatay) — OSM w265382883
//
// ÖLÇÜLERİN KAYNAĞI
// - Taban: OSM çizimi. Bina bir eksene göre aynalıdır (taban noktalarında sapma ortalama 1,1 m); iki yarının ortalaması alındı.
// - Çatı planı: Esri World Imagery, 19 Mart 2024 (çatı bugün koyu gri, piramitler ve ön kanatlar açık renk).
// - Yükseklikler: hiçbir yerde yazılı ölçü yok. Beş fotoğraftan kamera yeri çözülerek hesaplandı (fotogrametri):
//   Commons 3845 (ön), 3844 (sağ ön), memleket.com.tr 599536 (havadan sol ön), Commons 3989 (Selçuklu Kulesi'nden, arka),
//   mau.com.tr 1293052715-543 (batı). Aynı nokta farklı fotoğraflarda 0,1-0,5 m farkla aynı çıktı. Kat yüksekliği 3,4 m.
// - Tabela ve logo: haberdairesi.com, Temmuz 2023 cephe fotoğrafı (yeşil harf, beyaz kenar, yeni logo).
// - Tahmin olan yerler: K ve Ö yüzlerinin zemin katı, bahçe ve direklerin tam yeri, çatıdaki klimaların yeri.
//
// YEREL EKSEN: a = ön cepheye bakınca sağ, b = ön (giriş), y = yukarı. Bütün noktalar (a, b) olarak yazıldı.
import { Yapici, THREE, ozelMalzeme } from '../ortak.js';

export const OSM = ['w265382883'];

const DOSE = 10.2;                 // cephe dokusunun kapladığı metre: 3 kat x 3,4 m, 9 sütun x 1,133 m
const SIRA = [1.5, 0.95, 0.95];    // bir kattaki levha sıraları (alttan üste)
const UST = 26.2, BANT = 23.4, RAF_U = 17.8, RAF_A = 16.7, CATI = 25.9; // ana kütle kotları
const TB = 11.83;                  // ön yuvarlak gövdenin merkezi (b)

// ---------- dokular (3 özel doku + bayrak) ----------
function siralar(h) { const s = []; let y = 0; for (let k = 0; k < 3; k++) for (const b of SIRA) { s.push([y / DOSE * h, b / DOSE * h]); y += b; } return s; }

const pano = () => ozelMalzeme('karatay-pano', 1024, 1024, (g, w, h, r) => {
  const n = 9, s = w / n;
  for (const [y0, b] of siralar(h)) for (let i = 0; i < n; i++) {
    const y = h - y0 - b, v = 226 + r() * 16, d = g.createLinearGradient(i * s, y, i * s + s, y + b);
    d.addColorStop(0, `rgb(${v + 6},${v + 7},${v + 9})`); d.addColorStop(1, `rgb(${v - 7},${v - 5},${v - 1})`);
    g.fillStyle = d; g.fillRect(i * s, y, s + 1, b + 1);
  }
  g.fillStyle = 'rgba(52,58,68,.62)';
  for (let i = 0; i < n; i++) g.fillRect(i * s - 1.2, 0, 2.4, h);
  for (const [y0] of siralar(h)) g.fillRect(0, h - y0 - 1.2, w, 2.4);
}, { olcek: DOSE, puruz: 0.42, metal: 0.22, aydinlatma: 0.62, tohum: 11 });

const cephe = () => ozelMalzeme('karatay-cam', 1024, 1024, (g, w, h, r) => {
  const n = 9, s = w / n;
  for (const [y0, b] of siralar(h)) for (let i = 0; i < n; i++) {
    const y = h - y0 - b, t = r(), d = g.createLinearGradient(i * s, y, i * s + s * 0.5, y + b);
    const kr = 44 + t * 28, ky = 96 + t * 34, km = 122 + t * 38;
    d.addColorStop(0, `rgb(${kr + 34},${ky + 36},${km + 34})`); d.addColorStop(0.5, `rgb(${kr + 8},${ky + 10},${km + 10})`); d.addColorStop(1, `rgb(${kr},${ky},${km})`);
    g.fillStyle = d; g.fillRect(i * s, y, s + 1, b + 1);
    if (r() < 0.3) { g.fillStyle = 'rgba(210,232,244,.16)'; g.beginPath(); g.moveTo(i * s, y + b); g.lineTo(i * s + s * 0.7, y); g.lineTo(i * s + s, y); g.lineTo(i * s + s * 0.3, y + b); g.fill(); }
  }
  g.fillStyle = 'rgba(12,26,38,.85)';
  for (let i = 0; i < n; i++) g.fillRect(i * s - 1.6, 0, 3.2, h);
  for (const [y0] of siralar(h)) g.fillRect(0, h - y0 - 1.6, w, 3.2);
}, { olcek: DOSE, puruz: 0.14, metal: 0.3, aydinlatma: 0.34, camIsik: 0.04, tohum: 23 });

// Yazı ve logo levhası. Bölgeler [x, y, gen, yuk] piksel (sol üstten)
const BOLGE = { karatay: [0, 0, 1024, 150], belediyesi: [0, 156, 1024, 170], tc: [0, 336, 420, 150], hos: [440, 336, 584, 110], logo: [0, 500, 512, 524], kapi: [540, 470, 484, 150] };
const YESIL = '#0b4a2c', BEYAZ = '#f3f6f3';
const levha = () => ozelMalzeme('karatay-yazi', 1024, 1024, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  const harf = (metin, [x, y, gen, yuk], taban, boy) => {
    g.save(); g.font = `900 ${boy}px "Arial Black", Arial, sans-serif`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    const en = g.measureText(metin).width, k = (gen - 22) / en; g.translate(x + 11, y + taban); g.scale(k, 1);
    g.strokeStyle = BEYAZ; g.lineWidth = 15; g.strokeText(metin, 0, 0); g.fillStyle = YESIL; g.fillText(metin, 0, 0); g.restore();
  };
  harf('KARATAY', BOLGE.karatay, 138, 176);
  harf('BELEDİYESİ', BOLGE.belediyesi, 158, 156);
  harf('T.C.', BOLGE.tc, 138, 176);
  { const [x, y, a, b] = BOLGE.hos; g.fillStyle = '#0d6a3c'; g.fillRect(x, y, a, b); g.fillStyle = '#fff'; g.font = '700 74px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HOŞ GELDİNİZ', x + a / 2, y + b / 2 + 4, a - 40); }
  { const [x, y, a, b] = BOLGE.kapi; g.fillStyle = '#26313a'; g.fillRect(x, y, a, b); g.fillStyle = '#8fb4c4'; for (let i = 0; i < 4; i++) g.fillRect(x + 8 + i * a / 4, y + 8, a / 4 - 14, b - 14); }
  // logo: iki karenin kesiştiği sekiz köşeli yıldız, sivri kemer, kümbet
  const [lx, ly] = BOLGE.logo; g.save(); g.translate(lx + 256, ly + 250);
  const kare = (y, a, renk) => { g.save(); g.rotate(a); g.fillStyle = renk; g.fillRect(-y, -y, 2 * y, 2 * y); g.restore(); };
  kare(180, 0, BEYAZ); kare(180, Math.PI / 4, BEYAZ); kare(168, 0, YESIL); kare(167, Math.PI / 4, YESIL);
  g.fillStyle = BEYAZ; for (const a of [0, 1, 3]) { g.save(); g.rotate(a * Math.PI / 2 + (a === 3 ? 0 : 0)); g.beginPath(); g.moveTo(0, -205); g.lineTo(31, -174); g.lineTo(-31, -174); g.fill(); g.restore(); }
  g.fillStyle = BEYAZ; g.fillRect(-145, -140, 290, 292);
  g.fillStyle = '#5f9f84'; g.fillRect(-131, -128, 262, 120);
  const kemer = (w2, ust, alt) => { g.beginPath(); g.moveTo(-w2, alt); g.lineTo(-w2, ust + w2 * 0.9); g.bezierCurveTo(-w2, ust + w2 * 0.35, -w2 * 0.42, ust + 6, 0, ust); g.bezierCurveTo(w2 * 0.42, ust + 6, w2, ust + w2 * 0.35, w2, ust + w2 * 0.9); g.lineTo(w2, alt); g.closePath(); };
  g.fillStyle = BEYAZ; kemer(143, -136, 152); g.fill(); g.fillStyle = YESIL; kemer(130, -124, 152); g.fill(); g.fillStyle = BEYAZ; kemer(100, -94, 152); g.fill(); g.fillStyle = '#101a16'; kemer(89, -82, 152); g.fill();
  g.fillStyle = BEYAZ; g.beginPath(); g.moveTo(-9, -88); g.lineTo(9, -88); g.lineTo(12, -40); g.lineTo(96, 100); g.lineTo(88, 252); g.lineTo(-88, 252); g.lineTo(-96, 100); g.lineTo(-12, -40); g.fill();
  g.fillStyle = YESIL; g.beginPath(); g.moveTo(0, -36); g.lineTo(82, 98); g.lineTo(-82, 98); g.fill(); g.fillRect(-76, 126, 152, 114);
  g.fillStyle = '#5f9f84'; g.fillRect(-79, 106, 158, 14);
  g.strokeStyle = BEYAZ; g.lineWidth = 3; for (const k of [-50, -25, 0, 25, 50]) { g.beginPath(); g.moveTo(k * 0.06, -30); g.lineTo(k, 98); g.moveTo(k, 124); g.lineTo(k, 240); g.stroke(); }
  g.restore();
}, { puruz: 0.5, aydinlatma: 0.95, saydam: true });

// ---------- taban noktaları: sağ yarı (sol yarı aynası), arkadan öne ----------
const C1 = [11.5, -28.5], N2 = [13.5, -27], N3 = [15.3, -28.2], N4 = [17.4, -28.4], C5 = [19.5, -30.7];
const C6 = [32.3, -18.2], M4 = [30.1, -16], M3 = [29.9, -13.9], M2 = [28.6, -12.05], C7 = [30.2, -10.1];
const C0 = [2.5, -19.3], C8 = [21.3, 0.3], C9 = [31, 10.6];
const TEPE = [23.85, 18.43], J = [7.6, 14.6];                          // ön duvarın dış ve iç ucu
const P0 = [31.4, 13.1], P1 = [36.5, 16.1], P2 = [36.7, 19.4], P3 = [33.7, 22.9], P4 = [29.6, 24.1]; // dış alçak kanat
const F2 = [30.2, 24], F1 = [27.1, 28.3], CD = [23.2, 28.35], CI = [19.3, 24.35], BI = [17.6, 16.95]; // ön alçak kanat
const ZK = 2.95;                                                        // kanatların zemin kat üstündeki taşma kotu

export function kur() {
  const y = new Yapici(37), PANO = pano(), CAM = cephe(), YAZI = levha();
  const BEYAZ_PANO = '#d6dadf', GRI_PANO = '#c6ccd3';

  // --- yardımcılar ---
  const ayna = (s, p) => [s * p[0], p[1]];
  /** Arkadan öne giden A-B duvar parçasının dışarıdan bakınca sol ve sağ ucu */
  const uclar = (s, A, B) => s > 0 ? [B, A] : [ayna(-1, A), ayna(-1, B)];
  const ara = (A, B, t) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
  const uzun = (A, B) => Math.hypot(B[0] - A[0], B[1] - A[1]);

  /** Üstü eğik olabilen duvar; k: korkuluk kalınlığı (üst kapak ve iç yüz) */
  const duvar = (s, A, B, y0, hA, hB = hA, { k = 0.35, ic = 0.6, renk = GRI_PANO, mal = PANO } = {}) => {
    const [P, Q] = uclar(s, A, B), hp = s > 0 ? hB : hA, hq = s > 0 ? hA : hB, L = uzun(P, Q), nx = -(Q[1] - P[1]) / L, nz = (Q[0] - P[0]) / L;
    const Pi = [P[0] - nx * k, P[1] - nz * k], Qi = [Q[0] - nx * k, Q[1] - nz * k];
    const yz = [[[P[0], y0, P[1]], [Q[0], y0, Q[1]], [Q[0], hq, Q[1]], [P[0], hp, P[1]]]];
    if (k) yz.push([[P[0], hp, P[1]], [Q[0], hq, Q[1]], [Qi[0], hq, Qi[1]], [Pi[0], hp, Pi[1]]], [[Qi[0], hq - ic, Qi[1]], [Pi[0], hp - ic, Pi[1]], [Pi[0], hp, Pi[1]], [Qi[0], hq, Qi[1]]]);
    y.yuzler(mal, yz, { renk });
  };
  /** Yüzün kendi ekseni: x = 0 A ucunda, L B ucunda; z dışarı. fn(kutu, camlik, L) */
  const yuz = (s, A, B, fn, sondan = false) => {
    const [P, Q] = uclar(s, A, B), L = uzun(P, Q), ters = (s > 0) !== sondan; // sağ yarıda A ucu sağda kalır; sondan: x, B ucundan ölçülür
    const cev = (x0, x1) => ters ? [L - x1, L - x0] : [x0, x1];
    const kutu = (x0, x1, y0, y1, z0, z1, o = {}) => { const [a, b] = cev(x0, x1), g = new THREE.BoxGeometry(b - a, y1 - y0, z1 - z0); g.translate((a + b) / 2, (y0 + y1) / 2, (z0 + z1) / 2); y.ekle(o.mal || PANO, g, { renk: BEYAZ_PANO, ...o }); };
    const camlik = (x0, x1, y0, y1, z, n, o = {}) => {
      const [a, b] = cev(x0, x1), g = new THREE.PlaneGeometry(b - a, y1 - y0), u = g.attributes.uv, k = Math.floor(y.r() * 9), v0 = (o.v0 ?? y0) / DOSE;
      g.translate((a + b) / 2, (y0 + y1) / 2, z); for (let i = 0; i < 4; i++) u.setXY(i, (k + u.getX(i) * n) / 9, v0 + u.getY(i) * (y1 - y0) / DOSE);
      y.ekle(o.mal || CAM, g, { uv: 'aynen', ...o });
      // geceleyin ışığı yanan odalar: gündüz hafif farklı tonda cam
      const gen = (b - a) / n; for (let kat = 0; kat < 8; kat++) for (let i = 0; i < n; i++) { const yy = kat * 3.4; if (yy < y0 - 0.1 || yy + 1.5 > y1 || y.r() > 0.2) continue; const q = new THREE.PlaneGeometry(gen - 0.08, 1.42); q.translate(a + (i + 0.5) * gen, yy + 0.75, z + 0.04); y.ekle('cam', q, { renk: y.r() < 0.5 ? '#3f7f97' : '#2f6880' }); }
    };
    /** Dışa açılmış pencere kanadı */
    const kanat = (x, yy, z) => { const [a] = cev(x, x); const g = new THREE.BoxGeometry(1.0, 1.4, 0.06); g.translate(0, -0.7, 0); g.rotateX(-0.5); g.translate(a, yy, z + 0.05); y.ekle(CAM, g, { renk: '#5a6c78' }); };
    y.it(P[0], 0, P[1], Math.atan2(-(Q[1] - P[1]), Q[0] - P[0]), () => fn(kutu, camlik, L, kanat, cev));
  };
  /** Yuvarlak yüzey parçası: merkez (0, b0), açı 0 = ön, dereceyle. bolge verilirse yazı levhasından alır */
  const yay = (mal, b0, r0, y0, r1, y1, t0, t1, n, o = {}) => {
    const p = [], nn = [], u = [], ix = [], R = Math.max(r0, r1), eg = Math.atan2(r0 - r1, y1 - y0), bl = o.bolge;
    for (let i = 0; i <= n; i++) {
      const t = (t0 + (t1 - t0) * i / n) * Math.PI / 180, sn = Math.sin(t), cs = Math.cos(t);
      for (const [r, yy, v] of [[r0, y0, 0], [r1, y1, 1]]) {
        p.push(sn * r, yy, b0 + cs * r); nn.push(sn * Math.cos(eg), Math.sin(eg), cs * Math.cos(eg));
        if (bl) u.push((bl[0] + bl[2] * i / n) / 1024, 1 - (bl[1] + bl[3] * (1 - v)) / 1024); else u.push(t * R, y1 > y0 + 1e-3 || y1 < y0 - 1e-3 ? (o.v0 ?? y0) + v * Math.hypot(y1 - y0, r1 - r0) : r);
      }
      if (i < n) { const a = i * 2; ix.push(a, a + 2, a + 3, a, a + 3, a + 1); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix);
    y.ekle(mal, g, { uv: bl ? 'aynen' : 'metre', ...o });
  };
  const cokgen = (mal, nk, yy, o) => y.ekle(mal, (() => { const s = new THREE.Shape(nk.map(a => new THREE.Vector2(a[0], -a[1]))), g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); g.translate(0, yy, 0); return g; })(), o);
  /** Levhadan düz parça (logo, yazı): +z'ye bakar */
  const levhaDuz = (bl, gen, yuk, o) => { const g = new THREE.PlaneGeometry(gen, yuk), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, (bl[0] + bl[2] * u.getX(i)) / 1024, 1 - (bl[1] + bl[3] * (1 - u.getY(i))) / 1024); y.ekle(YAZI, g, { uv: 'aynen', ...o }); };

  y.it(2.563, 0, 0.997, -0.3709, () => {
    // ================= ANA KÜTLE =================
    const sag = [C0, C1, N2, N3, N4, C5, C6, M4, M3, M2, C7, C8, C9, TEPE, J, [0, 13.7]];
    cokgen('kursun', [...sag, ...sag.map(p => ayna(-1, p)).reverse()], CATI, { renk: '#4a5058' });

    /**
     * Büyük cephe: üstte taşan bant, iki katlı cam, ortasında U çerçeve, raf, altta beş katlı cam ve dikmeler.
     * dis: dış uçtaki ayak genişliği, ic: iç uçtaki ayak, U: [bas, son], ayak: dikme yerleri
     */
    const buyukYuz = (s, A, B, { dis = 0.55, ic = 0.85, U, ayak, bas = 0, uzat = 0, sutun, sondan, direk }) => yuz(s, A, B, (kutu, camlik, L, kanat) => {
      kutu(0, L, BANT, UST, -0.6, 0);
      kutu(0, L, RAF_A, RAF_U, -1, 0);
      if (dis) kutu(-0.2, dis, 0, BANT, -1.2, -0.35, { renk: GRI_PANO });
      if (ic) kutu(L - ic, L + 0.2, 0, BANT, -1.2, -0.35, { renk: GRI_PANO });
      camlik(dis - bas, L - ic + uzat, RAF_U, BANT, -0.6, sutun);
      camlik(dis - bas, L - ic + uzat, 1.1, RAF_A, -0.8, sutun);
      kutu(dis - bas, L - ic + uzat, 0, 1.1, -1, -0.5, { mal: 'duz', renk: '#a9a39a' });
      for (const x of ayak) kutu(x - 0.19, x + 0.19, 0.4, RAF_A, -0.85, -0.3);
      if (direk) kutu(direk - 0.25, direk + 0.25, RAF_U, BANT, -0.62, -0.12);
      // U çerçeve
      const [u0, u1] = U; kutu(u0, u0 + 0.4, 19.94, BANT, -0.6, -0.02); kutu(u1 - 0.4, u1, 19.94, BANT, -0.6, -0.02); kutu(u0 + 0.4, u1 - 0.4, 19.94, 21.1, -0.6, -0.02);
      camlik(u0 + 0.4, u1 - 0.4, 21.1, BANT, -0.22, Math.round((u1 - u0 - 0.8) / 1.13));
      y.ince(() => {
        for (let i = 0; i < 7; i++) { const alt = y.r() < 0.72, k = Math.floor(y.r() * 4), x = dis + 0.6 + Math.floor(y.r() * (L - dis - ic - 1)) * 1.1; if (ayak.some(a => Math.abs(a - x) < 0.75) || x > L - ic - 0.7) continue; kanat(x, (alt ? k * 3.4 + 4.9 : 19.4), alt ? -0.8 : -0.6); }
        for (let i = 0; i < ayak.length + 1; i++) { const a = i ? ayak[i - 1] : dis, b = i < ayak.length ? ayak[i] : L - ic; kutu((a + b) / 2 - 1.1, (a + b) / 2 + 1.1, 0.28, 0.82, -0.52, -0.46, { mal: 'metal', renk: '#d9dcdd' }); kutu((a + b) / 2 - 1, (a + b) / 2 + 1, 0.36, 0.74, -0.5, -0.43, { mal: 'cam' }); }
      });
    }, sondan);
    /** Dış köşe: bandın yan duvara dönüşü ve bandın altında içeride kalan yan duvar */
    const donus = (s, C, E, yuzUcu, onde) => {
      const a = uzun(C, E), b = uzun(C, yuzUcu), d = 0.35, W = [C[0] + d * ((E[0] - C[0]) / a + (yuzUcu[0] - C[0]) / b), C[1] + d * ((E[1] - C[1]) / a + (yuzUcu[1] - C[1]) / b)];
      const E2 = [W[0] + (E[0] - C[0]), W[1] + (E[1] - C[1])];
      if (onde) { duvar(s, W, E2, 0, BANT + 0.1, BANT + 0.1, { k: 0 }); yuz(s, C, E, (kutu, c, L) => kutu(0, L, BANT, UST, -0.6, 0)); }
      else { duvar(s, E2, W, 0, BANT + 0.1, BANT + 0.1, { k: 0 }); yuz(s, E, C, (kutu, c, L) => kutu(0, L, BANT, UST, -0.6, 0)); }
    };
    for (const s of [1, -1]) {
      // Arka girintiye bakan yüz (N), kanat ucu (K), yan girintinin arka yüzü (Y) ve ön yüzü (Ö)
      buyukYuz(s, C0, C1, { U: [4.39, 8.76], ayak: [4.28, 8.28], sutun: 10, sondan: true });
      buyukYuz(s, C5, C6, { U: [4.55, 13.2], ayak: [2.9, 6.95, 10.95, 15], ic: 0.55, sutun: 15 });
      buyukYuz(s, C7, C8, { U: [4.3, 8.8], ayak: [4.1, 8.1, 12], ic: 0, uzat: 1, sutun: 12, direk: 12 });
      buyukYuz(s, C8, C9, { U: [5.28, 9.88], ayak: [2.4, 6.9, 10.7], dis: 0, ic: 0.6, bas: 1, sutun: 12, direk: 2.4 });
      donus(s, C1, N2, C0, true); donus(s, C5, N4, C6, false); donus(s, C6, M4, C5, true); donus(s, C7, M2, C8, false);
      // Kanat köşelerindeki kırık panel yüzeyler
      duvar(s, ara(N3, N2, 1.25), N3, 0, UST + 0.05, UST + 0.35, { renk: BEYAZ_PANO }); duvar(s, N3, ara(N3, N4, 1.25), 0, UST + 0.35, UST + 0.05, { renk: '#c2cad6' });
      duvar(s, ara(M3, M4, 1.25), M3, 0, UST + 0.05, UST + 0.35, { renk: '#c2cad6' }); duvar(s, M3, ara(M3, M2, 1.25), 0, UST + 0.35, UST + 0.05, { renk: BEYAZ_PANO });
      // Yan girintinin dibindeki dar cam çıkma
      const g0 = ara(C8, C7, 0.085), g1 = ara(C8, C9, 0.085);
      yuz(s, g0, g1, (kutu, camlik, L) => { kutu(-0.1, L + 0.1, BANT, UST + 0.02, -0.5, 0.03); kutu(-0.1, L + 0.1, RAF_A, RAF_U, -0.5, 0.03); camlik(0, L, RAF_U, BANT, -0.03, 2); });
      for (const [A, B, t] of [[C7, C8, 0.895], [C8, C9, 0.105]]) yuz(s, A, B, (kutu, c, L) => kutu(t < 0.5 ? 0.9 : 12.2, t < 0.5 ? 2.2 : L - 0.9, RAF_U, BANT, -0.58, -0.5, { mal: 'cam', renk: '#1d2a34' }));
      // Ön kanat üstünde kalan yan duvar, Tepe ve ön duvar
      duvar(s, C9, TEPE, 17, UST, 29.6, { k: 0.45, ic: 3.8, renk: BEYAZ_PANO });
      yuz(s, C9, ara(C9, TEPE, 0.22), (kutu, c, L) => kutu(0, L, BANT, UST, -0.1, 0.38));
      const t1 = ara(TEPE, J, 0.271), t2 = ara(TEPE, J, 0.391), h = t => 29.6 + (26.45 - 29.6) * t;
      duvar(s, TEPE, t1, 20.6, 29.6, h(0.271), { k: 0.45, ic: 3.8 });
      { const L = uzun(TEPE, J), n = [-(J[1] - TEPE[1]) / L, (J[0] - TEPE[0]) / L], ice = p => [p[0] + n[0] * 0.9, p[1] + n[1] * 0.9]; // ön duvardan içeri
        const i1 = ice(t1), i2 = ice(t2); duvar(s, i1, i2, 12, h(0.271), h(0.391), { k: 0.4, ic: 3, renk: '#b9c1cb' }); duvar(s, t1, i1, 12, h(0.271), h(0.271), { k: 0 }); duvar(s, i2, t2, 12, h(0.391), h(0.391), { k: 0 }); }
      duvar(s, t2, J, 12, h(0.391), 26.45, { k: 0.45, ic: 2.6 });
      duvar(s, J, [0, 13.6], 12, 26.3, 26.3, { k: 0.3 });
      // Ön duvardaki küçük pencereler: 3 sıra x 2
      yuz(s, TEPE, J, (kutu, c, L) => {
        for (const yy of [22.77, 19.35, 15.94]) for (const x of [L - 6.16, L - 3.28]) { kutu(x - 0.62, x + 0.62, yy - 0.74, yy + 0.74, -0.1, 0.05, { mal: 'metal', renk: '#7d868f' }); kutu(x - 0.54, x + 0.54, yy - 0.66, yy + 0.66, -0.05, 0.09, { mal: 'cam', renk: '#22303c' }); }
        kutu(L - 7.1, L - 2.35, 21.86, 21.98, 0, 0.14, { mal: 'metal', renk: '#e4e8eb' });
      });
    }
    // Arka girinti: içeride kalan beyaz duvar, yan şeritte kat pencereleri, üstte taşan kutu
    y.yuzler(PANO, [[[2.2, 0, -17.3], [-2.2, 0, -17.3], [-2.2, 20.2, -17.3], [2.2, 20.2, -17.3]]], { renk: '#e6e8ea' });
    for (const s of [1, -1]) {
      const A = [2.95, -19.5], B = [2.15, -17.2];
      duvar(-s, ayna(-1, A), ayna(-1, B), 0, 20.2, 20.2, { k: 0 });
      yuz(-s, ayna(-1, A), ayna(-1, B), (kutu) => { for (const yy of [18.1, 14.7, 11.3, 7.9, 4.5]) kutu(0.75, 1.6, yy, yy + 1.15, -0.1, 0.07, { mal: 'cam', renk: '#26323c' }); });
    }
    for (const [y0, y1, m] of [[19.93, 21.04, PANO], [21.04, 23.34, CAM], [23.34, 26.4, PANO]]) {
      const k = [[2.55, -19.25], [1.75, -19.95], [-1.75, -19.95], [-2.55, -19.25]], ic = m === CAM ? 0.06 : 0;
      y.yuzler(m, [0, 1, 2].map(i => [[k[i][0], y0, k[i][1] + ic], [k[i + 1][0], y0, k[i + 1][1] + ic], [k[i + 1][0], y1, k[i + 1][1] + ic], [k[i][0], y1, k[i][1] + ic]]), { renk: m === CAM ? '#ffffff' : BEYAZ_PANO });
    }
    y.prizma(PANO, [[2.55, -19.25], [1.75, -19.9], [-1.75, -19.9], [-2.55, -19.25], [-2.3, -17], [2.3, -17]], 19.9, 19.98, { renk: '#aeb6bf' });
    y.prizma(PANO, [[2.55, -19.25], [1.75, -19.95], [-1.75, -19.95], [-2.55, -19.25], [-2.5, -18.9], [2.5, -18.9]], 26, 26.42, { renk: BEYAZ_PANO });

    // ================= ALÇAK KANATLAR =================
    for (const s of [1, -1]) {
      const n = (p, h) => [s * p[0], h, p[1]], cat = (T, ...k) => y.yuzler('metal', k.slice(0, -1).map((p, i) => s > 0 ? [T, k[i + 1], p] : [T, p, k[i + 1]]), T.o);
      // dış kanat (A): çatısı içeriden dışarı alçalır
      const TA = n(TEPE, 24.95); TA.o = { renk: '#d9cfb6' };
      cat(TA, n(C9, 22.1), n(P0, 22.15), n(P1, 21.6), n(P2, 22.3), n(P3, 23.6), n(P4, 24.95));
      const TB2 = n(TEPE, 21.25); TB2.o = { renk: '#dedacd' };
      cat(TB2, n(P4, 21.25), n(F2, 21.2), n(F1, 19.2), n(CD, 18.2), n(CI, 18.2), n(BI, 21.25));
      duvar(s, C9, P0, 0, 22.4, 22.3);
      const camYuz = (A, B, hA, hB, sut) => { duvar(s, A, B, 20.3, hA, hB, { renk: BEYAZ_PANO }); yuz(s, A, B, (kutu, camlik, L, kanat) => { camlik(0.2, L - 0.2, ZK, 20.4, -0.12, sut); kutu(-0.02, 0.24, ZK, 20.32, -0.4, 0.02); kutu(L - 0.24, L + 0.02, ZK, 20.32, -0.4, 0.02); y.ince(() => { for (let i = 0; i < 3; i++) kanat(0.2 + (Math.floor(y.r() * sut) + 0.5) * (L - 0.4) / sut, 8.3 + 3.4 * Math.floor(y.r() * 4), -0.12); }); }); };
      camYuz(P0, P1, 22.3, 21.8, 5); camYuz(P1, P2, 21.8, 22.5, 4); camYuz(P2, P3, 22.5, 23.8, 4);
      duvar(s, P3, P4, ZK, 23.8, 25.1, { renk: BEYAZ_PANO });
      duvar(s, P4, TEPE, 18, 25.1, 25.1);
      // ön kanat (B)
      duvar(s, F2, F1, ZK, 21.4, 19.4, { renk: BEYAZ_PANO }); duvar(s, F1, CD, ZK, 19.4, 18.4, { renk: BEYAZ_PANO });
      duvar(s, CI, BI, 0, 18.4, 21.4);
      yuz(s, CD, CI, (kutu, camlik, L, kanat) => {
        kutu(-0.05, L + 0.05, 16.5, 18.42, -0.5, 0.3); kutu(-0.05, 0.55, ZK, 16.5, -0.5, 0.3); kutu(L - 0.55, L + 0.05, ZK, 16.5, -0.5, 0.3);
        camlik(0.55, L - 0.55, ZK, 16.5, -0.1, 5);
        y.ince(() => { for (const [k, yy] of [[1, 14.9], [3, 11.5], [2, 8.1], [4, 4.7]]) kanat(0.55 + (k - 0.5) * (L - 1.1) / 5, yy, -0.1); });
      });
      // zemin kat: içeride kalan koyu cam, köşelerde ayaklar
      const zk = [[31.32, 12.4], [34.7, 15.4], [34.9, 18.9], [32.4, 21.5], [28.7, 23.2], [25.9, 26.5], [23.7, 26.6], [18.95, 22.8]];
      for (let i = 0; i < zk.length - 1; i++) yuz(s, zk[i], zk[i + 1], (kutu, camlik, L) => { camlik(0, L, 0.35, ZK, 0, Math.max(2, Math.round(L / 1.2)), { renk: '#6f8290' }); kutu(0, L, 0, 0.35, -0.2, 0.06, { mal: 'duz', renk: '#a9a39a' }); kutu(-0.2, 0.2, 0, ZK, -0.3, 0.1); });
      const alt = [C9, P0, P1, P2, P3, F2, F1, CD, CI, BI].map(p => ayna(s, p)); cokgen('metal', alt, ZK + 0.01, { renk: '#c9ced3' });
      for (const p of [P1, P2, P3, F1, CD, CI]) { const q = ara(p, [26, 18], 0.05); y.kutu(PANO, 0.7, ZK, 0.7, { x: s * q[0], z: q[1], don: s * 0.8, renk: BEYAZ_PANO }); }
    }
    // Sol ön kanattaki logo
    yuz(-1, F2, F1, (kutu, c, L) => { y.it(L * 0.5, 16.3, 0.12, 0, () => levhaDuz(BOLGE.logo, 2.6, 2.66)); });

    // ================= YUVARLAK GİRİŞ GÖVDESİ =================
    const ac = 76, jamb = 60;
    yay(PANO, TB, 18.9, 10.55, 18.9, 12.1, -ac, ac, 60, { renk: BEYAZ_PANO, v0: 3.4 });
    yay(CAM, TB, 18.66, 9.1, 18.66, 10.55, -ac, ac, 60, { v0: 0, renk: '#8fa6b2' });
    yay(PANO, TB, 18.9, 5.35, 18.9, 9.1, -ac, ac, 60, { renk: BEYAZ_PANO, v0: 3.8 });
    yay(PANO, TB, 18.6, 9.1, 18.9, 9.1, -ac, ac, 60, { renk: '#b9c0c8' });
    yay('duz', TB, 16.9, 5.35, 18.9, 5.35, -ac, ac, 60, { renk: '#8e959c' });
    yay('kursun', TB, 18.95, 12.1, 15, 12.95, -ac, ac, 60, { renk: '#aeb4ba' });
    { const k = [[17.4, 16.8]]; for (let i = 0; i <= 32; i++) { const t = (62 - i * 124 / 32) * Math.PI / 180; k.push([Math.sin(t) * 15.02, TB + Math.cos(t) * 15.02]); } k.push([-17.4, 16.8], [-7.6, 14.4], [0, 13.4], [7.6, 14.4]); cokgen('kursun', k, 12.93, { renk: '#5f4c4b' }); }
    // zemin kat camı ve dolu uçlar
    yay('cam', TB, 17.6, 0.12, 17.6, 5.35, -jamb, jamb, 48, { renk: '#33434d' });
    for (const s of [1, -1]) { yay(PANO, TB, 18.55, 0, 18.55, 5.35, s > 0 ? jamb : -ac, s > 0 ? ac : -jamb, 8, { renk: GRI_PANO }); y.it(0, 0, TB, s * jamb * Math.PI / 180, () => { const g = new THREE.BoxGeometry(0.3, 5.35, 1.3); g.translate(0, 2.68, 17.95); y.ekle(PANO, g, { renk: GRI_PANO }); }); }
    for (const s of [1, -1]) y.govde('metal', 0.78, 0.78, 5.4, 20, { x: s * 8, z: 28.5, renk: '#c9ced4', duz: false });
    // tabela ve logo
    yay(YAZI, TB, 19.04, 6.38, 19.04, 7.4, -23.6, -3.6, 14, { bolge: BOLGE.karatay });
    yay(YAZI, TB, 19.04, 6.38, 19.04, 7.55, -1.9, 23.6, 16, { bolge: BOLGE.belediyesi });
    yay(YAZI, TB, 19.04, 7.55, 19.04, 8.35, -3.2, 3.5, 5, { bolge: BOLGE.tc });
    y.it(0, 10.13, TB + 19.12, 0, () => levhaDuz(BOLGE.logo, 3.1, 3.18));
    // giriş saçağı: gergili cam
    yay('cam', TB, 17.6, 3.72, 21.6, 3.62, -22, 22, 16, { renk: '#a9cbbd' });
    yay('cam', TB, 21.6, 3.5, 21.6, 3.72, -22, 22, 16, { renk: '#cfe3da' });

    // ================= YUVARLAK KULE =================
    yay(PANO, 11.8, 7.05, 23.9, 7.05, 25.65, -90, 90, 28, { renk: BEYAZ_PANO, v0: 0 });
    yay(CAM, 11.8, 6.95, 21.6, 6.95, 23.9, -90, 90, 28, { v0: 0 });
    yay(PANO, 11.8, 7.05, 20.3, 7.05, 21.6, -90, 90, 28, { renk: BEYAZ_PANO, v0: 0 });
    yay(PANO, 11.8, 4.7, 19.35, 7.05, 20.3, -90, 90, 28, { renk: '#434a52' });
    yay('duz', 11.8, 0.01, 19.35, 4.7, 19.35, -90, 90, 12, { renk: '#4d545c' });
    yay('zemin', 11.8, 6.8, 25.5, 0.01, 25.52, -90, 90, 24, { renk: '#8a8468' });
    yay(PANO, 11.8, 6.7, 25.65, 7.05, 25.65, -90, 90, 28, { renk: BEYAZ_PANO }); yay('duz', 11.8, 2.6, 25.62, 3.1, 25.62, -90, 90, 16, { renk: '#e8e8e2' });
    for (const s of [1, -1]) { const g = new THREE.BoxGeometry(2.3, 8, 3.4); g.translate(s * 3.25, 16, 14.4); y.ekle(PANO, g, { renk: GRI_PANO }); }

    // ================= ÇATI =================
    // Ortadaki sekizgen cam piramit
    const S8 = Math.PI / 8;
    y.it(0, 0, 0.4, 0, () => {
      const kat = (r0, y0, r1, y1, mal, renk) => { const yz = []; for (let i = 0; i < 8; i++) { const a = S8 + i * S8 * 2, b = a + S8 * 2, p = (r, t, h) => [Math.sin(t) * r, h, Math.cos(t) * r]; yz.push([p(r0, a, y0), p(r0, b, y0), p(r1, b, y1), p(r1, a, y1)]); } y.yuzler(mal, yz, { renk }); };
      kat(8.75, CATI, 5.6, 30.2, 'metal', '#cdd3d8'); kat(5.6, 30.2, 1.0, 35.4, 'cam', '#6b98a0'); kat(1.12, 35.35, 0.05, 36.8, 'metal', '#cfd6da');
      for (let i = 0; i < 8; i++) { const a = S8 + i * S8 * 2, b0 = new THREE.Vector3(Math.sin(a) * 5.62, 30.2, Math.cos(a) * 5.62), b1 = new THREE.Vector3(Math.sin(a) * 1.02, 35.4, Math.cos(a) * 1.02), g = new THREE.BoxGeometry(0.22, b0.distanceTo(b1), 0.22); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b1.clone().sub(b0).normalize())); g.translate((b0.x + b1.x) / 2, (b0.y + b1.y) / 2, (b0.z + b1.z) / 2); y.ekle('metal', g, { renk: '#e6eaec' }); }
      y.govde('metal', 0.05, 0.03, 2.4, 5, { y: 36.7, renk: '#c8ccd0' });
    });
    for (const s of [1, -1]) {
      // Kanatlardaki kare piramitler
      y.it(s * 16.7, 0, -15.4, Math.PI / 4, () => {
        const kat = (a0, y0, a1, y1, mal, renk) => { const yz = []; for (let i = 0; i < 4; i++) { const d = i * Math.PI / 2, p = (x, z, h) => [x * Math.cos(d) + z * Math.sin(d), h, -x * Math.sin(d) + z * Math.cos(d)]; yz.push([p(-a0, a0, y0), p(a0, a0, y0), p(a1, a1, y1), p(-a1, a1, y1)]); } y.yuzler(mal, yz, { renk }); };
        kat(4.5, CATI, 3.15, 29.7, 'metal', '#c3ccd4'); kat(3.15, 29.7, 0.72, 32.4, 'cam', '#6b98a0'); kat(0.82, 32.35, 0.03, 33.2, 'metal', '#b9c4cc');
        kat(3.3, 29.62, 3.12, 29.8, 'metal', '#e9edef');
      });
      // Havalandırma çıkıntıları: yuvarlak uçlu, basık külahlı
      y.it(s * 12.6, 0, 7.2, s * -0.5, () => { y.govde('duz', 2.3, 2.3, 28.1 - CATI, 14, { y: CATI, renk: '#e3e1d9', duz: false }); y.govde('metal', 2.55, 0.05, 1.7, 14, { y: 28.1, renk: '#d8dcde', duz: true }); y.kutu('duz', 3.4, 2.5, 3.6, { x: s * -2.4, y: CATI, renk: '#dcdad2' }); y.kutu('metal', 3.6, 0.12, 3.8, { x: s * -2.4, y: 28.4, renk: '#d8dcde' }); });
      // Beyaz çatı kirişleri
      { const A = [s * 11, -13], B = [s * 8.4, -3.6]; y.it((A[0] + B[0]) / 2, CATI, (A[1] + B[1]) / 2, Math.atan2(B[0] - A[0], B[1] - A[1]), () => y.kutu('duz', 1, 0.7, uzun(A, B), { renk: '#eceae2' })); }
    }
    // Piramit camlarının ince kayıtları
    y.ince(() => {
      const cubuk = (p, q, k) => { const a = new THREE.Vector3(...p), b = new THREE.Vector3(...q), g = new THREE.BoxGeometry(k, a.distanceTo(b), k); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); y.ekle('metal', g, { renk: '#e3e8ea' }); };
      const yuzey = (n, aci0, r0, y0, r1, y1, dik, yat) => { for (let i = 0; i < n; i++) { const a = aci0 + i * 2 * Math.PI / n, b = a + 2 * Math.PI / n, p = (t, h) => { const r = r0 + (r1 - r0) * h + 0.03; return [Math.sin(a) * r * (1 - t) + Math.sin(b) * r * t, y0 + (y1 - y0) * h, Math.cos(a) * r * (1 - t) + Math.cos(b) * r * t]; }; for (let k = 1; k < dik; k++) cubuk(p(k / dik, 0), p(k / dik, 1), 0.07); for (const h of yat) cubuk(p(0, h), p(1, h), 0.07); } };
      y.it(0, 0, 0.4, 0, () => yuzey(8, S8, 5.6, 30.2, 1, 35.4, 4, [0.25, 0.5, 0.75]));
      for (const s of [1, -1]) y.it(s * 16.7, 0, -15.4, 0, () => yuzey(4, 0, 3.15 * Math.SQRT2, 29.7, 0.72 * Math.SQRT2, 32.4, 6, [0.33, 0.66]));
    });
    // Makine dairesi ve baca
    y.kutu('duz', 8, 28.4 - CATI, 5, { x: 1.2, y: CATI, z: -9.4, renk: '#dcd9cf' }); y.kutu('kursun', 7.6, 0.06, 4.6, { x: 1.2, y: 28.4, z: -9.4, renk: '#4a5058' });
    y.kutu('duz', 1.7, 30 - CATI, 1.2, { x: -1.4, y: CATI, z: -11.6, renk: '#e3e0d6' });

    // ================= ZEMİN =================
    y.prizma('zemin', [[-24, -34], [24, -34], [36, -21], [36, -8], [40, 12], [40, 20], [31, 32], [27, 42], [-27, 42], [-31, 32], [-40, 20], [-40, 12], [-36, -8], [-36, -21]], 0.02, 0.1, { renk: '#b9b4ab' });

    // ================= YAKIN AYRINTILAR =================
    y.ince(() => {
      // tabelanın önünde gergi çubukları, saçak kirişleri, cam dikmeleri
      for (let i = 0; i < 8; i++) {
        const t = (-19.6 + i * 5.6) * Math.PI / 180;
        y.it(0, 0, TB, t, () => {
          const k = new THREE.BoxGeometry(0.12, 0.2, 4); k.translate(0, 3.5, 19.6); y.ekle('metal', k, { renk: '#8d979e' });
          const g = new THREE.BoxGeometry(0.05, 0.05, 3.1); g.rotateX(0.62); g.translate(0, 4.55, 19.85); y.ekle('metal', g, { renk: '#e4e8ea' });
        });
      }
      for (let i = 0; i <= 26; i++) { const t = (-jamb + i * 2 * jamb / 26) * Math.PI / 180; y.it(0, 0, TB, t, () => { const g = new THREE.BoxGeometry(0.07, 5.2, 0.22); g.translate(0, 2.7, 17.7); y.ekle('metal', g, { renk: '#aab2b8' }); }); }
      for (const h of [2.6, 3.9]) yay('metal', TB, 17.66, h, 17.66, h + 0.07, -jamb, jamb, 40, { renk: '#aab2b8' });
      // döner kapı
      y.govde('metal', 1.75, 1.75, 0.45, 20, { y: 2.55, z: 29.6, renk: '#c9ced2', duz: false }); y.govde('cam', 1.6, 1.6, 2.5, 20, { y: 0.1, z: 29.6, renk: '#6d8892', duz: false });
      y.it(0, 2.78, 31.42, 0, () => levhaDuz(BOLGE.hos, 2.1, 0.4));
      for (const s of [1, -1]) { y.it(s * 3.4, 0, 29.35, s * 0.19, () => { y.kutu('metal', 2.3, 2.6, 0.1, { y: 0.1, renk: '#c9ced2' }); y.kutu('cam', 2.05, 2.35, 0.14, { y: 0.15, renk: '#4a5f6a' }); }); }
      // korkuluk projektörleri
      for (const t of [-52, -31, 31, 52]) y.it(0, 0, TB, t * Math.PI / 180, () => { const g = new THREE.BoxGeometry(0.45, 0.35, 0.3); g.rotateX(0.5); g.translate(0, 12.45, 18.7); y.ekle('metal', g, { renk: '#30363c' }); });
      for (const s of [1, -1]) for (const [A, B, t, h] of [[C5, C6, 0.25, UST], [C5, C6, 0.75, UST], [C1, C0, 0.35, UST], [C7, C8, 0.35, UST], [C8, C9, 0.65, UST], [P0, P1, 0.5, 22.1], [P2, P3, 0.5, 23.2], [F1, CD, 0.5, 18.9], [CD, CI, 0.5, 18.4]])
        yuz(s, A, B, (kutu, c, L) => { kutu(L * t - 0.04, L * t + 0.04, h, h + 0.12, -0.3, 1.5, { mal: 'metal', renk: '#9aa2a8' }); kutu(L * t - 0.28, L * t + 0.28, h - 0.02, h + 0.22, 1.3, 1.75, { mal: 'metal', renk: '#3a4046' }); });
      // çatı klimaları (uydu görüntüsünde arka sağda toplu)
      for (const [a, b] of [[8.2, -13.6], [10.6, -16.2], [12.8, -18.4], [9.4, -10.8], [14.6, -20.4], [12, -12.8], [22.6, -8.6], [-9.3, -13], [-24.5, -6]]) { y.kutu('duz', 1.3, 1.1, 0.8, { x: a, y: CATI, z: b, don: a * 0.3, renk: '#e4e3dc' }); }
      // arka giriş: rampa, merdiven, korkuluk
      y.prizma('duz', [[1, -17.4], [1, -20.6], [7.6, -24], [8.4, -22.4], [3.6, -19]], 0, 1.05, { renk: '#a9a39a' });
      for (let i = 0; i < 6; i++) y.kutu('duz', 1.8, 1.05 - i * 0.17, 0.34, { x: 8.2 + i * 0.26, z: -23.4 - i * 0.2, don: -1.05, renk: '#b3ada3' });
      for (let i = 0; i <= 6; i++) y.govde('metal', 0.03, 0.03, 1, 5, { x: 1.1 + i * 1.08, y: 1.05, z: -20.6 - i * 0.56, renk: '#cfd4d8' });
      { const g = new THREE.BoxGeometry(7.4, 0.06, 0.06); y.ekle('metal', g, { x: 4.3, y: 2.05, z: -22.25, don: 0.478, renk: '#cfd4d8' }); y.ekle('metal', g, { x: 4.3, y: 1.6, z: -22.25, don: 0.478, renk: '#cfd4d8' }); }
      y.kutu('metal', 1.15, 2.3, 0.12, { x: 1.2, y: 1.05, z: -17.34, renk: '#e2e6e8' }); y.kutu('cam', 0.9, 2, 0.16, { x: 1.2, y: 1.12, z: -17.34, renk: '#3a5566' });
    });

    // Bayrak direkleri: ön soldaki parkın içinde üçlü (yeri havadan fotoğraftan hesaplandı)
    for (let i = 0; i < 3; i++) y.bayrak(-28.4 - i * 1.3, 55.6 - i * 0.7, 10, { don: 0.4, boy: 1.25 });
    // Sol kanadın önündeki bahçe adası, demir parmaklık, top ağaçlar
    const ada = [[-44.2, 11], [-40.8, 8.2], [-39.6, 11.5], [-39.2, 20], [-36.6, 24], [-31, 28.4], [-32.1, 30.2], [-37.1, 28.8], [-40.7, 22.1]];
    y.prizma('duz', ada, 0.02, 0.2, { renk: '#b4afa6' });
    cokgen('cim', ada.map(p => [p[0] + (-38.8 - p[0]) * 0.06, p[1] + (19.5 - p[1]) * 0.06]), 0.24);
    for (const [a, b, h] of [[-37.3, 26.4, 4.2], [-41.6, 13.2, 3.4], [-40.3, 18, 3], [-33.6, 28.6, 2]]) { y.govde('ahsap', 0.1, 0.08, h * 0.5, 5, { x: a, y: 0.2, z: b, renk: '#5b4632' }); const g = new THREE.IcosahedronGeometry(h * 0.33, 1); g.scale(1.1, 0.85, 1.1); y.ekle('yaprak', g, { x: a, y: h * 0.68, z: b, renk: '#4f7a35' }); }
    y.ince(() => {
      for (let i = 0; i < ada.length; i++) { const A = ada[i], B = ada[(i + 1) % ada.length], L = uzun(A, B), n = Math.max(1, Math.round(L / 1.6)); y.it(A[0], 0.2, A[1], Math.atan2(-(B[1] - A[1]), B[0] - A[0]), () => { for (const h of [0.25, 0.75]) { const g = new THREE.BoxGeometry(L, 0.04, 0.03); g.translate(L / 2, h, 0); y.ekle('metal', g, { renk: '#23272b' }); } for (let k = 0; k < n; k++) y.kutu('metal', 0.07, 0.95, 0.07, { x: k * L / n, renk: '#23272b' }); }); }
      for (const [a, b] of [[-29, 33.5], [-40, 32.5], [25, 37]]) { y.govde('metal', 0.09, 0.06, 3.4, 6, { x: a, z: b, y: 0.05, renk: '#23272b' }); for (const k of [-0.35, 0.35]) y.govde('duz', 0.12, 0.2, 0.42, 6, { x: a + k, z: b, y: 3.3, renk: '#e8e2cf' }); y.kutu('metal', 0.8, 0.06, 0.06, { x: a, y: 3.25, z: b, renk: '#23272b' }); }
      // sol ön kanadın altındaki beyaz kapı
      yuz(-1, [25.9, 26.5], [23.7, 26.6], (kutu, c, L) => { kutu(L * 0.5 - 0.95, L * 0.5 + 0.95, 0.12, 2.6, -0.05, 0.12, { mal: 'metal', renk: '#eceff0' }); kutu(L * 0.5 - 0.82, L * 0.5 - 0.06, 0.25, 2.45, 0, 0.17, { mal: 'cam' }); kutu(L * 0.5 + 0.06, L * 0.5 + 0.82, 0.25, 2.45, 0, 0.17, { mal: 'cam' }); });
    });

    // ================= ÇARPIŞMA VE GECE IŞIKLARI =================
    y.engel(0, -2, 42, 33, 26.3); y.engel(0, 0.4, 11, 11, 35); y.engel(0, 15, 14, 8, 25.7); y.engel(0, 22, 34, 18, 12.6);
    for (const s of [1, -1]) { y.engel(s * 21.5, -17.5, 18, 20, 26.4, s > 0 ? -Math.PI / 4 : Math.PI / 4); y.engel(s * 16.7, -15.4, 6, 6, 32.5, Math.PI / 4); y.engel(s * 23, 9, 14, 16, 27.5); y.engel(s * 28.5, 19, 14, 15, 24); }
    y.lamba(0, 39.1, 0.4, '#ff3a2a', 3.2);
    for (const s of [1, -1]) { y.lamba(s * 23.85, 30.1, 18.4, '#ff3a2a', 2.2); y.lamba(s * 25, 27, -25.2, '#cfe2ff', 3); y.lamba(s * 21, 19, 27, '#cfe2ff', 3); y.lamba(s * 8, 4.6, 30.2, '#ffd9a0', 2.6); y.lamba(s * 14, 12.8, 25.4, '#ffe2b8', 2.4); y.lamba(s * 34.5, 23.6, 21.4, '#cfe2ff', 2.6); }
    y.lamba(0, 3.4, 32.4, '#ffe2b8', 3); for (const [a, b] of [[-29, 33.5], [-40, 32.5], [25, 37]]) y.lamba(a, 3.6, b, '#ffd9a0', 1.8);
  });
  return y.bitir();
}
