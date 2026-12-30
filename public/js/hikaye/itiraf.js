// 7. görev, Cemal Usta'nın itirafı: farların ışığında, ıslak taşın üstünde. Yüz görünmez; yerdeki iki yansıma konuşur. Acemi öfkelenir, tabanca elinden düşer; Cemal sebebini söyler: elektrikçi kardeşi gece tek başına çalışırken yaralandı, aynısı Acemi'nin başına gelmesin istedi. Sonra denetim oyuncudadır: hortumu ona uzatır ya da yıkamaya devam eder. İkisi de barışmaya varır (secim.cemal: 'uzatdi' | 'susdu').
//   const I = new Itiraf(d); her karede I.adim(dt) → bitti mi;  es(d, dt): sonraki işte Cemal hortumun arkasını tutar
import * as THREE from 'three'; import { MERKEZ } from './yer-pazar.js';
const [MX, MZ] = MERKEZ, V = new THREE.Vector3(), W = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), sik = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), yum = (a, b, v) => { const t = sik((v - a) / (b - a)); return t * t * (3 - 2 * t); }, fark = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), C = 'Cemal Usta', BATI = -Math.PI / 2;
/** Acemi'nin duracağı, Cemal'in geleceği ve varacağı yer (yerel m): çöp kamyonunun farı bu çizginin arkasındadır */
export const YER = [-0.6, 1.6], VAR = [-2.4, 1.5], GEL = [-12.2, 1.4];
/** Cemal'in elindeki defter: "Kim söyledi?" sayfası, kendi adı daire içinde */
export function acikDefter(kim = 2) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 720; const g = c.getContext('2d'); g.fillStyle = '#d9d2bd'; g.fillRect(0, 0, 1024, 720); g.strokeStyle = 'rgba(70,95,120,.2)'; g.lineWidth = 1; for (let i = 24; i < 1024; i += 24) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 720); g.moveTo(0, i); g.lineTo(1024, i); g.stroke(); } const s = g.createLinearGradient(440, 0, 584, 0); s.addColorStop(0, 'rgba(60,45,25,0)'); s.addColorStop(0.5, 'rgba(60,45,25,.55)'); s.addColorStop(1, 'rgba(60,45,25,0)'); g.fillStyle = s; g.fillRect(440, 0, 144, 720);
  g.fillStyle = g.strokeStyle = '#2d3036'; g.textBaseline = 'alphabetic'; g.font = 'italic 34px "Segoe Print","Comic Sans MS",cursive'; for (const [i, m] of ['Yedi tane ölçer.', 'Büro sayısını biliyor.', 'Bir kişiye dedim.', '…Bir kişiye mi?'].entries()) { g.save(); g.translate(56, 130 + i * 92); g.rotate(-0.02 + 0.012 * i); g.fillText(m, 0, 0, 400); g.restore(); } g.font = 'italic 46px "Segoe Print","Comic Sans MS",cursive'; g.fillText('Kim söyledi?', 590, 140); g.lineWidth = 3; g.beginPath(); g.moveTo(590, 156); g.quadraticCurveTo(740, 166, 880, 152); g.stroke(); g.font = 'italic 40px "Segoe Print","Comic Sans MS",cursive'; const ad = ['Nermin', 'Tuncay', 'Cemal Usta']; ad.forEach((m, i) => g.fillText(m, 630, 270 + i * 116)); g.lineWidth = 5; for (let t = 0; t < 2; t++) { g.beginPath(); for (let i = 0; i <= 44; i++) { const a = -2.5 + t * 0.4 + i / 44 * 6.8, r = 1 + 0.03 * Math.sin(a * 3 + t) + i * 0.0014; g[i ? 'lineTo' : 'moveTo'](738 + Math.cos(a) * 142 * r, 256 + kim * 116 + Math.sin(a) * 50 * r); } g.stroke(); }
  const dk = new THREE.CanvasTexture(c); dk.colorSpace = THREE.SRGBColorSpace; dk.anisotropy = 8; const q = new THREE.PlaneGeometry(0.29, 0.205, 24, 1).rotateX(-Math.PI / 2), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = Math.abs(p.getX(i)); p.setY(i, 0.014 * Math.exp(-((x - 0.05) ** 2) / 0.002) - 0.012 * Math.exp(-(x ** 2) / 0.0002)); } q.computeVertexNormals(); const G = new THREE.Group(), y = new THREE.Mesh(q, new THREE.MeshStandardMaterial({ map: dk, roughness: 0.92, side: THREE.DoubleSide })), k = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.004, 0.215).translate(0, -0.012, 0), new THREE.MeshStandardMaterial({ color: '#1d1a17', roughness: 0.7 })); y.castShadow = y.receiveShadow = k.castShadow = true; G.add(y, k); G.name = 'acik-defter'; G.boz = () => { G.removeFromParent(); dk.dispose(); for (const o of [y, k]) { o.geometry.dispose(); o.material.dispose(); } }; return G;
}
/** Çekimler: [süre, baştaki [x, y, z, hx, hy, hz, açı], sondaki], yerel m; y'ler yerden */
const CEK = {
  yaklas: [9, [0.62, 0.24, 2.42, -7, 0.95, 1.35, 30], [0.36, 0.2, 2.36, -7, 0.8, 1.4, 32]],
  // iki kişinin arasından yere: ayaklar üstte, gövdeler suda baş aşağı
  yansi: [30, [-1.95, 0.62, -1.7, -1.6, -0.12, 0.4, 41], [-1.2, 0.5, -1.35, -1.5, -0.1, 0.55, 38]],
  // tabanca ıslak taşa düşer
  dusen: [4, [-1.5, 0.2, 0.2, -0.72, 0.12, 1.3, 33], [-1.42, 0.17, 0.32, -0.72, 0.1, 1.3, 31]],
  // Acemi'nin omzunun arkasından: karşısında farların önünde Cemal'in karartısı
  karsi: [22, [0.95, 1.5, 2.55, -2.2, 1.25, 1.5, 33], [0.7, 1.48, 2.45, -2.2, 1.28, 1.5, 30]],
  // birbirine dönük iki sırt
  sirt: [12, [-1.5, 0.75, 5.6, -1.5, 0.85, 1.5, 34], [-1.5, 0.7, 5.2, -1.5, 0.85, 1.5, 32]],
  defter: [9, [-1.5, 1.62, 1.18, -1.94, 1.13, 1.56, 30], [-1.56, 1.56, 1.26, -1.96, 1.13, 1.55, 27]]
};
export class Itiraf {
  /** tasi: tabancayı nişandan indirip ele alır, birak: elinden yere düşürür (g7.js) */
  constructor(d, tasi, birak) {
    this.tasi = tasi; this.dusur = birak; this.d = d; const P = this.P = d.P, O = d.oyuncu, u = this.u = P.ustaGel(), s = this.suphe = d.kayit?.k?.secim?.suphe; this.y0 = P.kot(MX + YER[0], MZ + YER[1]); this.t = this.ct = 0; this.no = -1; this.bitti = false; this.p = { p: new THREE.Vector3(), h: new THREE.Vector3(), fov: 34 }; this.adimT = 0; this.kk = 0; this.tm = 0;
    const iki = l => l.map(([m, once = 0.5, ek]) => ({ soz: [C, m], once, ...ek }));
    this.l = [
      { ad: 'gel', cek: 'yaklas', sure: 8.2, gir: () => { u.grup.visible = true; this.yol = 0; u.git(MX + GEL[0], P.kot(MX + GEL[0], MZ + GEL[1]), MZ + GEL[1], -BATI); u.durus('yuru', { gecis: 0 }); } },
      ...(s === 'cemal' ? [{ cek: 'defter', sure: 0.1, gir: () => this.defterVer() }, ...iki([['Defterin tezgâhta kalmış.', 0.9], ['Doğru çizmişsin.', 3.6, { sonra: 1.4, cik: () => { this.D?.boz(); this.D = null; } }]])] : []),
      ...iki([['Ben söyledim.', s === 'cemal' ? 0.9 : 2.2, { cek: 'yansi' }], ['Ölçerleri de, geceleri de.', 1.3], ...(s === 'tuncay' ? [['Başkasını sandın, değil mi? Sanma. Bendim.', 1.5]] : s === 'nermin' ? [['Nermin’den bilme. O hiçbir şey demedi.', 1.5]] : []), ]),
      // Acemi'nin öfkesi: tabanca elinden düşer, sesi yükselir
      { soz: ['Acemi', '…Sen mi?'], once: 1.5, cek: 'dusen', gir: () => { this.dusT = 0.9; d.muzik?.sus?.(2); } }, { soz: ['Acemi', 'Her sabah yüzüme baktın usta! Bir kere demedin!'], once: 0.9, cek: 'karsi' }, { soz: ['Acemi', 'O harita bir bebeği yetiştirdi! Bir günde söndürdünüz!'], once: 0.5 },
      ...iki([['Sönsün diye gitmedim ben.', 1.1]]), { soz: ['Acemi', 'Niye gittin o zaman?'], once: 0.5 },
      // sebep: elektrikçi kardeşi
      ...iki([['Kardeşim elektrikçiydi. Bi gece tek başına direğe çıktı.', 2.2, { cek: 'yansi' }], ['Kimseye demedi. Sabah bulduk. Eli bi daha tutmadı.', 1.2], ['O gece kamyondan seni izledim. Yedi tane saydım.', 1.5, { cek: 'karsi' }], ['Kanaldaki da bendim. Kaşığım çınladı, bildin sandım.', 1.2], ['Elinde kablo, yanında kimse yok. Korktum.', 0.9], ['“Yanına adam verin” dedim Müdür’e. Kanalı kapattılar.', 1.3]]),
      { soz: ['Acemi', 'Bana deseydin ya! Bir bana deseydin!'], once: 0.7, sonra: 0.5, don2: 1 },
      { sure: 4.2, cek: 'sirt', gir: () => d.muzik?.sus?.(3) },   // uzun susma: yalnız damlayan su
      ...iki([['Seni sahadan alacaklardı.', 0], ['Pazar yerini ben istedim.', 1.2, { sonra: 2.6, don: 1 }]]),
      { ad: 'karar', gir: () => this.kararBasla() },
      { ad: 'son', gir: () => this.sonBasla() }
    ];
    this.ky = O.ky; O.is({ durus: 'dur', gecis: 0.3, yer: () => ({ x: MX + YER[0], y: P.kot(MX + YER[0], MZ + YER[1]), z: MZ + YER[1], bas: BATI - 2.5 * yum(0, 1, this.kus || 0) }), kamera: (k, dt) => this.kamera(dt) }); this.bak(true); P.tel.gor(false); P.fenerK = 0; d.muzik?.cal?.('surgun', { gecis: 3, guc: 0.4 }); this.gec();
  }
  /** İtiraf boyunca zemin ayna gibi, çok ayrıntılı yansır; biterken geri döner. Oyuncunun yürüyemediği bu sürede dokunmatik kol da saklanır */
  bak(v) { globalThis.document?.documentElement?.classList?.toggle('kolsuz', v); const o = this.P.ortu, kaba = globalThis.matchMedia?.('(pointer: coarse)').matches; o.her = v; o.boyut?.(kaba ? (v ? 512 : 384) : v ? 960 : 640); this.parlak = v ? 0.85 : 0; }
  gec() { const b = this.b = this.l[++this.no]; this.bt = 0; this.dedi = false; if (!b) return; if (b.cek) this.cekim(b.cek); b.gir?.(); }
  cekim(ad) { this.c = CEK[ad]; this.ct = 0; const O = this.d.oyuncu; O.gecis = 0; if (O.k) O.k.kes = true; }
  kamera(dt) { const [T, a, b] = this.c, w = yum(0, T, this.ct += dt || 0), q = this.p, y = this.y0, k = i => a[i] + (b[i] - a[i]) * w; q.p.set(MX + k(0), y + k(1), MZ + k(2)); q.h.set(MX + k(3), y + k(4), MZ + k(5)); q.fov = k(6); return q; }
  defterVer() { const D = this.D = acikDefter(), y = this.y0 + 1.13; D.position.set(MX - 1.94, y, MZ + 1.56); D.rotation.set(0, BATI, 0); D.rotateX(0.32); this.d.isle?.(D); this.P.grup.add(D); D.updateMatrixWorld(true); this.P.fenerK = 0.7; }
  adim(dt) {
    const { d, P, u, b } = this; this.t += dt; const pr = P.ortu.u.parlak; pr.value += (this.parlak - pr.value) * Math.min(1, dt * 1.6); if (!b) return true; this.bt += dt;
    if (b.ad === 'karar') return this.karar(dt), false; if (b.ad === 'son') return this.sonu(dt);
    if (b.ad === 'gel') this.yuru(dt, VAR, 1.32); else { if (b.don && this.dedi && !d.konusuyor && !this.don) d.muzik?.cal?.('itiraf', { hemen: true }); if (b.don && this.dedi && !d.konusuyor) this.don = Math.min(1, (this.don || 0) + dt / 1.7); u.durus('dur', { gecis: 0.5 }); this.yerlestir(VAR, -BATI + Math.PI * 0.97 * yum(0, 1, this.don || 0)); }   // son sözden sonra sırtını döner; yansıması da döner
    if (this.D) { const s = Math.sin(this.t * 1.1) * 0.003; this.D.position.y = this.y0 + 1.13 + s; for (const [yan, k] of [['sag', -1], ['sol', 1]]) u.elHedef(yan, V.set(0.15 * k, -0.012, 0.03).applyMatrix4(this.D.matrixWorld), { avuc: A.set(-k, 0.5, 0).transformDirection(this.D.matrixWorld), boru: B.set(0, 0.2, 1).transformDirection(this.D.matrixWorld), sik: 0.5, r: 0.008 }); } else { u.elHedef('sag', null); u.elHedef('sol', null); }
    if (this.dusT > 0 && (this.dusT -= dt) <= 0) { this.dusur?.(); d.ses1('kurek-sapla', { g: 0.7 }); d.titret?.(0.3); } if (this.kus !== undefined || b.don2 && this.dedi && !d.konusuyor) this.kus = Math.min(1, (this.kus || 0) + dt / 0.9);   // Acemi de sırtını döner
    if (b.soz && !this.dedi && this.bt >= b.once) { this.dedi = true; d.telsiz(...b.soz); this.sT = 0; return false; }
    if (b.soz ? this.dedi && (this.sT += dt) > 0.4 && !d.konusuyor && (this.kT = (this.kT || 0) + dt) > (b.sonra || 0) : this.bt >= b.sure) { this.kT = 0; b.cik?.(); this.gec(); } return false;
  }
  yerlestir([x, z], bas) { const P = this.P; this.u.git(MX + x, P.kot(MX + x, MZ + z), MZ + z, bas); }
  /** Yürüyüş: her adımda su sesi, yaklaştıkça yükselir */
  yuru(dt, h, hiz) { const { d, P, u } = this, x = u.x - MX, z = u.z - MZ, uz = Math.hypot(h[0] - x, h[1] - z); if (uz < 0.04) { u.durus('dur', { gecis: 0.4 }); return true; } const v = hiz * sik(uz / 0.9, 0.25), s = Math.min(uz, v * dt), X = x + (h[0] - x) / uz * s, Z = z + (h[1] - z) / uz * s; u.durus('yuru', { gecis: 0.3 }); u.git(MX + X, P.kot(MX + X, MZ + Z), MZ + Z, Math.atan2(h[0] - x, -(h[1] - z))); if ((this.adimT += s) > 0.68) { this.adimT = 0; d.ses1('bot-su', { g: 0.25 + 0.6 * sik(1 - uz / 10) }); } return false; }

  // ---- karar: Cemal sırtı dönük bekler; oyuncu serbesttir ----
  kararBasla() { const { d, P, u } = this, O = d.oyuncu; this.tasi?.(); if (P.tabG) P.tabG.t = 1; O.birak(0.3); O.bakYon?.(BATI + 0.16); u.elHedef('sag', null); u.elHedef('sol', null); P.tel.gor(true); P.fenerK = 0.55; this.bak(false); this.parlak = 0.5; this.kk = 0; this.yik = 0; }
  karar(dt) {
    const { d, P, u } = this, O = d.oyuncu; this.kk += dt; if (d.T) d.T.durgun = 0; this.yerlestir(VAR, -BATI + Math.PI * 0.97); u.durus('dur'); const dx = u.x - O.x, dz = u.z - O.z, uz = Math.hypot(dx, dz), on = uz < 2.9 && Math.abs(fark(Math.atan2(dx, -dz), O.ky)) < 0.62 && !P.istek && P.tab.basinc < 0.1;
    if (P.tab.basinc > 0.4) this.yik += dt; this.uzatilir = on; if (!on) this.tm = 0; if (this.yik > 2.6 || this.kk > 24 || uz > 7) { this.sec('susdu'); return; }
  }
  /** d.yap listesine: ona dönükse hortumu uzatma işi, değilse null (o zaman tetik suyu açar) */
  is() { const { d } = this; if (this.b?.ad !== 'karar') return null; if (!this.uzatilir) return undefined; return { x: d.oyuncu.x, z: d.oyuncu.z, r: 1e6, ad: 'Hortumu uzat', tut: true, is: q => { this.tm += q; d.dolum(this.tm / 1.1); if (this.tm > 1.1) { d.dolum(null); this.sec('uzatdi'); } } }; }
  sec(ad) { this.d.kayit.sec('cemal', ad); this.secim = ad; this.gec(); }

  // ---- son: iki el aynı hortumda ----
  sonBasla() {
    const { d, P, u } = this, O = d.oyuncu, uz = this.secim === 'uzatdi'; P.istek = false; O.birak(0); this.tasi?.(); P.tab.basinc = 0; /* yıkarken kesildiyse: nişan inmezse su bitince sahnenin kamerası düşer */ P.tel.gor(false); P.fenerK = 0.35; this.bak(true); this.kt = 0; this.sy = 0; this.sT = 0; this.kT = 0; d.basili = false; d.yap([]);
    if (uz) { this.kisi = [...YER, BATI]; this.usY = [-2.0, 1.55, -BATI]; } else { let [x, z] = [O.x - MX, O.z - MZ]; const m = Math.max(Math.abs(x), Math.abs(z)); if (m > 13) { x *= 13 / m; z *= 13 / m; } const b = O.ky ?? O.don; this.kisi = [x, z, b]; this.usY = null; }
    this.y0 = P.kot(MX + this.kisi[0], MZ + this.kisi[1]); const [x, z, b] = this.kisi, sn = Math.sin(b), cs = Math.cos(b); this.on = [sn, -cs]; this.sg = [cs, sn];
    // uzatdı: ellerin yanından yakın plan; sustu: ikisinin arkasından, yerden kalkan hortum. Sonunda iki sırt
    const q = (o, s, y) => [x + sn * o + cs * s, y, z - cs * o + sn * s], arka = [14, [...q(-3.5, 0.75, 0.42), ...q(2.2, -0.2, 0.62), 27], [...q(-3.9, 0.95, 0.36), ...q(2.2, -0.15, 0.66), 26]]; this.arka = arka; this.c = uz ? [16, [...q(0.62, 0.95, 1.2), ...q(0.68, 0, 0.98), 30], [...q(0.6, 0.72, 1.12), ...q(0.68, 0, 0.97), 28]] : [14, [...q(-2.35, 0.62, 0.2), ...q(-0.6, -0.5, 0.46), 42], [...q(-2.75, 0.7, 0.62), ...q(-0.5, -0.36, 0.88), 36]]; this.ct = 0;
    O.is({ durus: 'dur', gecis: 0, yer: () => ({ x: MX + x, y: P.kot(MX + x, MZ + z), z: MZ + z, bas: b }), kamera: (k, dt) => this.kamera(dt), her: () => this.eller() }); O.gecis = 0; if (O.k) O.k.kes = true; if (!uz) { const [ux, uz2] = es0(this.kisi); this.usY = [ux, uz2, b]; } u.grup.visible = true; this.yerlestir(this.usY, this.usY[2]); u.durus('dur', { gecis: 0 });
    this.s = (uz ? [['Acemi', 'Kızgınım hâlâ. …Tut ucundan, ağır.', 0.6], [C, 'Tuttum.', 1.2], ['Acemi', 'Bir daha korkarsan önce bana söyle.', 1.2], [C, 'Söz. İlk sana.', 1], [C, 'Bir kere daha susmuştum ben.', 3.2], [C, 'Onda da iyi olmadı.', 1.5], ['Acemi', 'Ne zaman?', 1.3], [C, 'Topla şunları.', 4.4, 1]] : [['Acemi', 'Konuşmak istemiyorum usta.', 1], [C, 'Konuşma. Hakkındır.', 1.2], [C, 'Hortum yerde sürünüyor. Arkasını ben tutuyom.', 1.4], [C, 'Kız bana. Ama tek başına kızma.', 1.6], [C, 'Bir kere daha susmuştum ben.', 3.4], [C, 'Onda da iyi olmadı.', 1.5], ['', 'Kime susmuş? Sormadım. O da demedi.', 1.6], [C, 'Topla şunları.', 2.6, 1]]);
  }
  /** Hortum Cemal'in elindedir; ucu Acemi'nin */
  eller() {
    const { d, P, u } = this, y = this.y0, k = yum(0.9, 2.6, this.kt), [x, z] = this.kisi, [ox, oz] = this.on, [sx, sz] = this.sg;
    // tabanca Acemi'nin elinde, namlusu yere sarkar; hortum yumruğunun üstünden çıkar, Cemal'in aşağıdan kalkan eline uzanır
    if (this.secim === 'uzatdi' && !this.iki) { const w = yum(0, 0.9, this.kt), N = (o, s, h, v) => v.set(MX + x + ox * o + sx * s, y + h, MZ + z + oz * o + sz * s), T = P.tab.tutan ||= new THREE.Vector3(); d.isci.elHedef('sag', N(0.34 + 0.12 * w, 0.05, 1.0 + 0.012 * Math.sin(this.t * 1.3), V), { avuc: A.set(-sx, -0.1, -sz), boru: B.set(ox * 0.3, 1, oz * 0.3), sik: 0.8, r: 0.026 }); N(1.16 - 0.3 * k, 0.04, 0.5 + 0.47 * k + 0.008 * Math.sin(this.t), T); u.elHedef('sag', T, { avuc: A.set(sx, -0.3, sz), boru: B.set(-ox, 0.3, -oz), sik: 0.82, r: 0.022 }); u.elHedef('sol', N(1.4 - 0.3 * k, -0.02, 0.36 + 0.55 * k, W), { avuc: A.set(-sx, -0.4, -sz), boru: B.set(-ox, 0.3, -oz), sik: 0.3 + 0.5 * yum(2.4, 3.2, this.kt), r: 0.022 }); } else { d.isci.elHedef('sag', null); tut(P, u, this.secim === 'uzatdi' ? 1 : k); }
  }
  sonu(dt) {
    const { d, P } = this; this.kt += dt; const s = this.s[this.sy]; if (!s) { if ((this.kT += dt) < 0.7) return false; P.fenerK = 1; this.bak(false); P.tel.gor(true); d.oyuncu.birak(0.4); d.oyuncu.bakYon?.(this.kisi[2]); this.gec(); return true; }
    if (!this.dedi) { if ((this.sT += dt) < s[2]) return false; this.dedi = true; this.sT = 0; if (s[3]) { /* son söz: iki sırt, bir hortum; müzik burada açılır */ this.c = this.arka; this.ct = 0; this.iki = true; const [x, z] = es0(this.kisi); this.usY = [x, z, this.kisi[2]]; this.yerlestir(this.usY, this.kisi[2]); this.u.durus('dur', { gecis: 0 }); this.u.elHedef('sol', null); if (d.oyuncu.k) d.oyuncu.k.kes = true; d.muzik?.cal?.('birlik', { gecis: 5, guc: 0.75 }); } d.telsiz(s[0], s[1], s[3] ? 0.9 : 0); return false; }
    if ((this.sT += dt) > 0.4 + (s[3] ? 0.9 : 0) && !d.konusuyor) { this.dedi = false; this.sT = 0; this.sy++; } return false;
  }
}
/** Hortumu arkadan tutanın yeri: sol geride, kameranın önünü kapamaz. k: [x, z, yön] */
export const es0 = ([x, z, b], geri = 1.15, yan = -0.72) => [x - Math.sin(b) * geri + Math.cos(b) * yan, z + Math.cos(b) * geri + Math.sin(b) * yan];
/** Cemal'in iki eli hortumda. k: yerden kalkış 0…1 */
export function tut(P, u, k = 1) { const s = Math.sin(u.bas), c = Math.cos(u.bas), T = P.tab.tutan ||= new THREE.Vector3(), N = (o, y, v, g = 0.21) => v.set(u.x + s * o + c * g, u.y + y, u.z - c * o + s * g); N(0.3, 0.12 + 0.76 * k, T); u.elHedef('sag', N(0.3, 0.12 + 0.76 * k, V), { avuc: A.set(-c, -0.3, -s), boru: B.set(s, 0.05, -c), sik: 0.8, r: 0.022 }); u.elHedef('sol', N(0.52, 0.12 + 0.74 * k, W, 0.15), { avuc: A.set(c * 0.8, -0.6, s * 0.8), boru: B.set(s, 0.05, -c), sik: 0.8, r: 0.022 }); }
/** Sonraki işte Cemal hortumun arkasındadır: oyuncunun bakışına göre sol geride durur, uzaklaşınca yürür. Eşyaya girmez; bakış dönünce kadrajın ortasında kalmaz, yana çekilir */
export function es(d, dt) {
  const P = d.P, u = P.ustaGel(), O = d.oyuncu, b = O.ky ?? O.don, yan = (u.x - O.x) * Math.cos(b) + (u.z - O.z) * Math.sin(b); if (!P.esKur) { P.esKur = true; const [x, z] = es0([O.x, O.z, b]); u.git(x, P.kot(x, z), z, b); P.esB = b; P.esY = null; }
  const dolu = (x, z) => P.engel.some(k => { const dx = x - k.x, dz = z - k.z; return Math.abs(dx * k.cs - dz * k.sn) < k.a + 0.35 && Math.abs(dx * k.sn + dz * k.cs) < k.b + 0.35; }), sec = () => { for (const [g, y] of [[1.15, -0.72], [1.5, -0.3], [1.0, -1.25], [1.7, 0.2], [0.3, -1.4]]) { const q = es0([O.x, O.z, b], g, y); if (!dolu(...q)) return q; } return [u.x, u.z]; }, uz0 = Math.hypot(u.x - O.x, u.z - O.z), h = sec(), sap = Math.hypot(h[0] - u.x, h[1] - u.z);
  if (P.esY ? sap > 0.12 : sap > 0.85 || uz0 > 2.3 || uz0 < 0.75 || yan > -0.42 && sap > 0.3) { P.esY = h; const v = Math.min(3.4, 0.5 + sap * 1.7), s = Math.min(sap, v * dt), x = u.x + (h[0] - u.x) / (sap || 1) * s, z = u.z + (h[1] - u.z) / (sap || 1) * s, yon = Math.atan2(h[0] - u.x, -(h[1] - u.z)); u.durus(v > 2.6 ? 'kos' : 'yuru', { gecis: 0.28 }); P.esB += fark(sap > 0.5 ? yon : b, P.esB) * Math.min(1, dt * 6); u.git(x, P.kot(x, z), z, P.esB); } else { P.esY = null; P.esB += fark(b, P.esB) * Math.min(1, dt * 4); u.durus('dur', { gecis: 0.35 }); u.git(u.x, P.kot(u.x, u.z), u.z, P.esB); }
  tut(P, u); u.grup.visible = !d.kam || Math.hypot(d.kam.position.x - u.x, d.kam.position.z - u.z) > 0.55; const pr = P.ortu.u.parlak; pr.value = Math.max(0, pr.value - dt * 0.3);
}
