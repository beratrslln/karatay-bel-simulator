// Tramvay hatları ve tarifesi: hangi tramvay hangi anda nerede. Sahne ve DOM bilmez; testler doğrudan çağırır.
// Yer, geçen kareden değil saatten okunur: aynı odadaki herkes aynı saniyede tramvayı aynı yerde görür, kare hızı fark etmez.
// Ray parçaları, durakların yeri, peronların boyu ve eni, durak adları OpenStreetMap'tendir (railway=tram, platform, tram_stop; doğu x, güney z).
// Tramvayın ölçülerinin kaynağı tramvay.js başındadır. TAHMİN: sefer aralığı, durakta bekleme süresi, hızlanma ve viraj hızları.

export const UC = 6.85, KAPILI = 6.2, ORTA = 3.75, KORUK = 0.67, YARIM = ORTA / 2 + KORUK + KAPILI + KORUK + UC;   // tramvayın yarısı: 16,265 m
export const zB = ORTA / 2 + KORUK, zA = zB + KAPILI + KORUK, BOJI = 1.95;                                          // kapılı ve uç bölümün başladığı yer
export const MERKEZ = [zA + BOJI, zB + KAPILI / 2, 0, -zB - KAPILI / 2, -zA - BOJI], EKLEM = [zA - KORUK / 2, ORTA / 2 + KORUK / 2];

// hatlar: ray parçalarının iki ucu
const HAT = {
  // Şehir Hastanesi → Mevlana → Alaaddin çevresi → Mevlana → Adliye → Şehir Hastanesi
  adliye: [[4608.2, 1817.1, 4585.9, 1812.9], [4766.6, 1816.2, 4206.5, 1805.3], [4206.5, 1805.3, 4117.5, 1775.8], [4117.5, 1775.8, 3913, 1231], [3913, 1231, -397, -104], [-397, -104, -566, -263], [-566, -263, -652, -226], [-652, -226, -436, 41], [-436, 41, -405, -17], [-405, -17, 3910, 1230], [3910, 1230, 4116, 1778], [4116, 1778, 4207, 1809], [4207, 1809, 4767, 1820]],
  // Selçuk Üniversitesi → Bosna Hersek → Alaaddin çevresi → Bosna Hersek → Selçuk Üniversitesi. İlk altı parça güneye, son sekizi kuzeye gider; en sonuncusu kampüsü dolaşan halkadır
  selcuk: [[1326, -16260.9, 1612, -15888.5], [1612, -15888.5, 1631.7, -15802.3], [1631.7, -15802.3, 1664.9, -15662.6], [1664.9, -15662.6, 1688.9, -15570.7], [1688.9, -15570.7, 1855.5, -14479.6], [1855.5, -14479.6, 1853.7, -14463], [1854, -14463, -414, -2617], [-414, -2617, -373, -2592], [-373, -2592, -652, -226], [-652, -226, -436, 41], [-436, 41, -405, -17], [-405, -17, -397, -104], [-397, -104, -566, -263], [-566, -263, -370, -2595], [-370, -2595, -411, -2620], [-411, -2620, 1857, -14463], [1856.9, -14462.7, 1858.6, -14479.2], [1858.6, -14479.2, 1692.5, -15571.9], [1692.5, -15571.9, 1668.2, -15663.5], [1668.2, -15663.5, 1635.5, -15802.8], [1635.5, -15802.8, 1615.3, -15889.6], [1615.3, -15889.6, 1507.7, -16341.2], [1507.7, -16341.2, 1354.2, -16378.7], [1354.2, -16378.7, 1495, -16353.8]]
};
// durak: her peron için ortası x, z, boyu ve eni (m). Otogar'ın kuzeyindeki adsız iki peronun haritada durma noktası yok, orada durulmaz.
export const DURAK = {
  'Hükümet': [-72.2, -0.1, 93, 2.4, -68.3, -7.5, 88, 2.4],
  'Mevlana': [716.4, 164.3, 73, 3, 713, 155.5, 71, 3],
  'Mevlana Kültür Merkezi': [1359.4, 165.8, 71, 3.4, 1502.1, 160, 72, 3.3],
  'Fetih Caddesi': [2361.1, 214.8, 73, 2.9, 2491.9, 224.9, 73, 2.9],
  'Spor ve Kongre Merkezi': [3219.6, 346.8, 72, 3.4, 3339.8, 341.3, 72, 3.2],
  'Karşehir Caddesi': [3846.8, 356.7, 75, 3.3, 3846.3, 345.9, 75, 2.9],
  'Adliye': [3909.8, 1170.2, 86, 2.9, 3919.3, 1170.6, 86, 4],
  'Şehir Hastanesi': [4524.4, 1819, 80, 3.4, 4524.3, 1807.7, 79, 3.3],
  'Alaaddin': [-431.7, 40.5, 57, 3.9],
  'Zafer': [-729.7, -20, 73, 2.9],
  'Belediye': [-879.3, -514.8, 77, 2.6, -878.5, -522.8, 77, 2.6],
  'Nalçacı': [-766.4, -1137.6, 77, 3.1, -824.6, -1025.3, 77, 3.1],
  'Kule': [-278.8, -1822.4, 75, 4.2, -338.4, -1707.3, 75, 4.2],
  'Kunduracılar': [-90, -2409.9, 76, 2.4, -81.1, -2414.1, 77, 2.6],
  'Eski Sanayi': [-753.9, -3057.3, 71, 2.8, -744.1, -3060.1, 69, 3.1],
  'Aydınlıkevler': [-258.3, -3775.8, 91, 3.8, -249.2, -3773, 91, 3.8],
  'Şehitler Camii': [175.9, -4394, 89, 3.1, 182.8, -4387.4, 89, 3.1],
  'Sakarya': [647.9, -4909, 75, 3.3, 656.3, -4904.7, 74, 3.4],
  'Teknik Lise': [826.9, -5858.4, 65, 3, 835.3, -5857.2, 64, 3],
  '1. Organize Sanayi': [936, -6364.6, 94, 3, 944, -6363.1, 94, 2.4],
  'Eyüp Sultan': [1073.6, -7112.3, 83, 3.3, 1082.5, -7111.3, 83, 3.3],
  'Binkonutlar': [1135, -7626.8, 80, 3.5, 1143.5, -7626, 80, 2.4],
  'Erenkaya': [1178.8, -8004.9, 82, 3.3, 1188, -8004, 82, 2.6],
  'Otogar': [1223.4, -8425, 54, 2.9, 1257.2, -8670.2, 73, 3.1],
  'Medaş': [1281.1, -9086.2, 71, 3.2, 1290.3, -9085.6, 71, 3.2],
  'Elmalılı Hamdi': [1344.4, -9679.2, 71, 3.6, 1353.7, -9678.3, 71, 3.6],
  'MTA': [1419, -10381.2, 72, 3.4, 1428.6, -10380.6, 72, 3.4],
  'Yazır': [1491.2, -11091.2, 71, 3.1, 1500.4, -11090.2, 71, 3.2],
  'Japon Parkı': [1550.9, -11646, 72, 3.1, 1560, -11645.2, 73, 3],
  'Sancak': [1607.2, -12206.3, 70, 3.3, 1616.4, -12205.4, 70, 3.3],
  'Piri Reis': [1695.2, -13034.1, 75, 4, 1704.1, -13028.7, 66, 3.4],
  'Fırat Caddesi': [1766.5, -13704.7, 72, 3.3, 1775.7, -13703.1, 71, 3.5],
  'Buzlukbaşı Köprüsü': [1856.5, -14540.7, 72, 3.2, 1865.6, -14540.4, 72, 3.2],
  'Bosna Hersek': [1761.1, -15299.3, 72, 4, 1770.4, -15301.8, 72, 3.8],
  'Kayalar Camii': [1646, -15729.4, 73, 4, 1655.5, -15731.4, 73, 4],
  // Kampüsün içindeki duraklarda haritada peron yok; yeri durma noktasından, ölçüsü tahmindir
  'Kampüs Girişi': [1510.6, -16343.4, 66, 2.6],
  'Tıp Fakültesi': [1235.2, -16700.4, 46, 2.8, 1192, -16730.8, 46, 2.8],
  'Hukuk Fakültesi': [739, -16939.4, 46, 2.8],
  'Fen Fakültesi': [822.5, -17169.7, 46, 2.8],
  'Mühendislik Fakültesi': [1137.1, -17179, 46, 2.8],
  'Kampüs': [1352.1, -16380.8, 46, 2.8]
};
/** Hattın iki yönü: tramvayın önündeki yazı ve ekranlarda okunan ad. Sıra: tepeye (Alaaddin) varmadan önce, sonra */
export const YON = { adliye: ['Alaaddin', 'Şehir Hastanesi'], selcuk: ['Alaaddin', 'Selçuk Üniversitesi'] };

const YUMUSAK = 5;                                           // köşe yumuşatma sayısı (hat 2 m arayla örneklenir); kampüsün haritada seyrek noktalı rayı altı katı yumuşatılır
const HIZLAN = 1.0, YAVAS = 0.9, YANAL = 0.8, SARS = 1.8;    // m/s², m/s², virajda yanal ivme, kalkış ve duruşun yumuşama süresi (sn)
const sin = (v, a, b) => Math.min(b, Math.max(a, v));
/** Sefer aralığı (sn), hat başına tramvay sayısı ve iki hattın birbirine göre kayması. Ortak rayda çakışma olmasın diye aralık iki hatta aynıdır; sayılar test/tramvay.test.js ile denetlenir */
export const SEFER = { aralik: 350, adliye: { adet: 6, kay: 0 }, selcuk: { adet: 16, kay: 150 } };
export const BEKLE = 21, UCTA = 24;                          // durakta ve hattın ucunda en az bekleme (sn)

export class Hat {
  constructor(ad, tramlar, Y) {
    this.ad = ad; const P = []; this.eksik = 0;
    for (const [x0, z0, x1, z1] of HAT[ad]) { let en = null, h = 144; for (const n of tramlar) { const L = n.length, a = Math.hypot(n[0] - x0, n[2] - z0), b = Math.hypot(n[L - 3] - x1, n[L - 1] - z1), c = Math.hypot(n[0] - x1, n[2] - z1), d = Math.hypot(n[L - 3] - x0, n[L - 1] - z0); if (a * a + b * b < h) { h = a * a + b * b; en = [n, 0]; } if (c * c + d * d < h) { h = c * c + d * d; en = [n, 1]; } } if (!en) { this.eksik++; continue; } const l = []; for (let i = 0; i < en[0].length; i += 3) l.push([en[0][i], en[0][i + 2], en[0][i + 1]]); if (en[1]) l.reverse(); P.push(l); }
    if (this.eksik) { console.warn('tramvay hattında eksik ray parçası', ad, this.eksik); this.boy = 0; this.durak = []; return; }
    if (ad === 'adliye') { // son durağın ilerisindeki makastan geri dönülür: gelen ray → makas → giden ray
      const g = P.at(-1), t = []; for (let i = g.length - 1; i > 0; i--) if (g[i][0] > 4608.6 && g[i][0] < 4661) t.push(g[i]); const ug = kes(g, 4662); t.unshift(ug); P[1] = P[1].filter(p => p[0] < 4585); P.unshift(t); P[P.length - 1] = g.filter(p => p[0] < 4661).concat([ug]); }
    else { // kampüs halkası: son duraktan sonra makasla güneye giden raya geçilir. Tur, tramvayın kendi boyu kadar üst üste biner; turun sonunda ileri giderek başa döner
      this.halka = true; const g = P.at(-1), d = P[0], don = 62, bol = (l, s) => { let k = 1, t = 0; for (; k < l.length; k++) { const b = Math.hypot(l[k][0] - l[k - 1][0], l[k][1] - l[k - 1][1]); if (t + b >= s) { const u = (s - t) / b, p = [0, 1, 2].map(i => l[k - 1][i] + (l[k][i] - l[k - 1][i]) * u); return [[...l.slice(0, k), p], [p, ...l.slice(k)]]; } t += b; } return [l, []]; };
      const [once] = bol(g, 118), [, sonra] = bol(d, 34), [son] = bol(g, don), [, uc] = bol(once, don); P[P.length - 1] = son; P[0] = [...bol(son, don - 2 * YARIM - 2)[1], ...uc, ...sonra]; }
    // yol ağıyla aynı bölme (≤ 42 m) → aynı yükseklik
    const q = []; for (const l of P) for (let k = 0; k < l.length; k++) { const b = l[k], a = q.at(-1); if (a) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.05) continue; const m = k ? Math.ceil(L / 42) : 1; for (let t = 1; t <= m; t++) { const x = a[0] + (b[0] - a[0]) * t / m, z = a[1] + (b[1] - a[1]) * t / m, yk = a[3] + (b[2] - a[3]) * t / m; q.push([x, z, Y(x, z) + yk + 0.35, yk]); } if (m > 1) q.at(-1)[3] = b[2]; } else q.push([b[0], b[1], Y(b[0], b[1]) + b[2] + 0.35, b[2]]); }
    // 2 m arayla yeniden örnekle, köşeleri yumuşat: raydan sapma birkaç santimdir, tramvay savrulmadan döner
    const S = [0]; for (let i = 1; i < q.length; i++) S.push(S[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); const boy = S.at(-1), n = Math.round(boy / 2) + 1, ADIM = this.adim = boy / (n - 1); let h = new Float64Array(n * 3), j = 0; for (let i = 0; i < n; i++) { const s = i * ADIM; while (j < S.length - 2 && S[j + 1] < s) j++; const t = Math.min(1, (s - S[j]) / (S[j + 1] - S[j] || 1)); h[i * 3] = q[j][0] + (q[j + 1][0] - q[j][0]) * t; h[i * 3 + 1] = q[j][2] + (q[j + 1][2] - q[j][2]) * t; h[i * 3 + 2] = q[j][1] + (q[j + 1][1] - q[j][1]) * t; }
    for (let t = 0; t < YUMUSAK * 6; t++) { if (t >= YUMUSAK && !this.halka) break; const N = new Float64Array(n * 3); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) N[i * 3 + k] = i && i < n - 1 && (t < YUMUSAK || h[i * 3 + 2] < -15600) ? (h[i * 3 - 3 + k] + 2 * h[i * 3 + k] + h[i * 3 + 3 + k]) / 4 : h[i * 3 + k]; h = N; }
    const N = this.n = h; this.say = n; this.boy = boy;
    // duraklar: hattın yanından geçtiği peronlar; yakın çiftlerden raya yakın olanı kalır. yan: peron gidişin sağında 1, solunda -1
    const D = []; for (const [isim, V] of Object.entries(DURAK)) for (let k = 0; k < V.length; k += 4) { const [x, z, pb, pe] = V.slice(k, k + 4); let en = 5, s = -1, y = 1; const yaz = () => { if (s >= 0) D.push({ s, u: en, yan: y, ad: isim, boy: pb, en: pe, no: 0 }); en = 5; s = -1; }; for (let i = 1; i < n; i++) { const d = Math.hypot(N[i * 3] - x, N[i * 3 + 2] - z); if (d < en) { en = d; const dx = N[i * 3] - N[i * 3 - 3], dz = N[i * 3 + 2] - N[i * 3 - 1], l = Math.hypot(dx, dz); s = i * ADIM + sin(((x - N[i * 3]) * dx + (z - N[i * 3 + 2]) * dz) / l, -ADIM, ADIM); y = Math.sign(dx * (z - N[i * 3 + 2]) - dz * (x - N[i * 3])) || 1; } else if (d > 60) yaz(); } yaz(); }
    D.sort((a, b) => a.s - b.s); for (let i = 1; i < D.length;) if (D[i].s - D[i - 1].s < 130) D.splice(D[i].u < D[i - 1].u ? i - 1 : i, 1); else i++; this.durak = D.filter(d => d.s > 60 && d.s < this.boy - 20); this.durak.forEach((d, i) => { d.no = i; });
    this.tepe = this.durak.find(d => d.ad === 'Alaaddin')?.s ?? this.boy / 2;
    // hız sınırı: keskin dönüşte yavaş; tramvayın bütün boyu dönüşten çıkmadan hızlanmaz
    const V = new Float64Array(n), ust = ad === 'adliye' ? 11.5 : 13.9, kv = this.egri = new Float64Array(n); for (let i = 3; i < n - 3; i++) { const a = i * 3 - 9, b = i * 3, c = i * 3 + 9, t1 = Math.atan2(N[b] - N[a], N[b + 2] - N[a + 2]), t2 = Math.atan2(N[c] - N[b], N[c + 2] - N[b + 2]); kv[i] = Math.atan2(Math.sin(t2 - t1), Math.cos(t2 - t1)) / (3 * ADIM); }
    for (let i = 0; i < n; i++) V[i] = Math.min(Math.hypot(N[i * 3], N[i * 3 + 2]) < 1100 ? 8.3 : ust, Math.max(3.4, Math.sqrt(YANAL / Math.max(1e-4, Math.abs(kv[i])))));
    this._cizelge(V);
  }
  /** Bir turun çizelgesi: S yol (m), H hız (m/sn), T an (sn), I yolun zamanla toplamı. İki nokta arasında ivme sabittir */
  _cizelge(V) {
    const ADIM = this.adim, bas = 2 * YARIM + 1, son = this.boy - 1, dl = Math.ceil(2 * YARIM / ADIM), n = this.say, U = new Float64Array(n), S = [bas], dur = new Set([bas, son]);
    for (let i = 0; i < n; i++) { let v = V[i]; for (let k = Math.max(0, i - dl); k < i; k++) if (V[k] < v) v = V[k]; U[i] = v; }
    for (const d of this.durak) dur.add(d.s + YARIM); for (let s = Math.ceil(bas / ADIM) * ADIM; s < son; s += ADIM) S.push(s); for (const s of dur) if (!S.includes(s)) S.push(s); S.sort((a, b) => a - b);
    const m = S.length, H = S.map(s => dur.has(s) ? 0 : Math.min(U[Math.min(n - 1, Math.floor(s / ADIM))], U[Math.min(n - 1, Math.ceil(s / ADIM))])); for (let i = 1; i < m; i++) H[i] = Math.min(H[i], Math.sqrt(H[i - 1] ** 2 + 2 * HIZLAN * (S[i] - S[i - 1]))); for (let i = m - 2; i >= 0; i--) H[i] = Math.min(H[i], Math.sqrt(H[i + 1] ** 2 + 2 * YAVAS * (S[i + 1] - S[i])));
    this.ham = { S, H, dur }; let t = 0; for (let i = 1; i < m; i++) t += 2 * (S[i] - S[i - 1]) / (H[i] + H[i - 1]); this.yolSure = t;   // hiç durmadan
    this.tarifeKur(SEFER.aralik, SEFER[this.ad].adet, SEFER[this.ad].kay);
  }
  /** Turu tam aralik × adet saniyeye getirir: artan süre duraklara eşit dağıtılır */
  tarifeKur(aralik, adet, kay = 0) {
    const { S, H, dur } = this.ham, D = this.durak, m = S.length, artan = aralik * adet - this.yolSure - D.length * BEKLE - UCTA, ek = artan / (D.length + 1); this.artan = artan; this.aralik = aralik; this.adet = adet; this.kay = kay; this.sure = aralik * adet; this.bekle = BEKLE + ek; this.ucta = UCTA + ek;
    const Q = [], add = (t, s, v) => { const o = Q.at(-1); Q.push([t, s, v, o ? o[3] + (v === 0 && o[2] === 0 && s === o[1] ? s * (t - o[0]) : integ(o, t, s, v)) : 0]); }, integ = (o, t, s, v) => { const d = t - o[0], a = (v - o[2]) / d; return o[1] * d + o[2] * d * d / 2 + a * d * d * d / 6; };
    let t = 0; add(0, S[0], 0); t = this.ucta / 2; add(t, S[0], 0); let k = 0; for (let i = 1; i < m; i++) { t += 2 * (S[i] - S[i - 1]) / (H[i] + H[i - 1]); add(t, S[i], H[i]); if (dur.has(S[i]) && i < m - 1) { D[k].var = t; t += this.bekle; D[k].kalk = t; k++; add(t, S[i], 0); } } t += this.ucta / 2; add(t, S[m - 1], 0);
    this.T = Float64Array.from(Q, q => q[0]); this.S = Float64Array.from(Q, q => q[1]); this.H = Float64Array.from(Q, q => q[2]); this.I = Float64Array.from(Q, q => q[3]);
  }
  _bul(t) { const T = this.T; let a = 0, b = T.length - 1; while (b - a > 1) { const k = (a + b) >> 1; T[k] <= t ? a = k : b = k; } return a; }
  _oku(t, o) { t = sin(t, 0, this.sure); const i = this._bul(t), d = t - this.T[i], L = this.T[i + 1] - this.T[i], a = L > 0 ? (this.H[i + 1] - this.H[i]) / L : 0; o[0] = this.S[i] + this.H[i] * d + a * d * d / 2; o[1] = this.I[i] + this.S[i] * d + this.H[i] * d * d / 2 + a * d * d * d / 6; return o; }
  /** Turun t. saniyesinde tramvayın önü: c = [yol (m), hız (m/sn), ivme]. Kısa süreli ortalama alınır: kalkış ve duruş sarsmaz */
  konum(t, c) { const p = this._oku(t - SARS / 2, A), p0 = p[0], p1 = p[1] - (t < SARS / 2 ? this.S[0] * (SARS / 2 - t) : 0), q = this._oku(t + SARS / 2, B), q1 = q[1] + (t > this.sure - SARS / 2 ? this.S.at(-1) * (t + SARS / 2 - this.sure) : 0); c[0] = (q1 - p1) / SARS; c[1] = (q[0] - p0) / SARS; return c; }
  /** Hattın s metresindeki nokta: x, y, z (köşesiz eğri) */
  nokta(s, c) { const u = sin(s / this.adim, 0, this.say - 1.000001), i = u | 0, t = u - i, n = this.n, t2 = t * t, t3 = t2 * t, w0 = (-t3 + 2 * t2 - t) / 2, w1 = (3 * t3 - 5 * t2 + 2) / 2, w2 = (-3 * t3 + 4 * t2 + t) / 2, w3 = (t3 - t2) / 2, a = Math.max(0, i - 1) * 3, b = i * 3, d = b + 3, e = Math.min(this.say - 1, i + 2) * 3; for (let k = 0; k < 3; k++) c[k] = n[a + k] * w0 + n[b + k] * w1 + n[d + k] * w2 + n[e + k] * w3; return c; }
}
const A = [0, 0], B = [0, 0];
function kes(l, x) { for (let i = 1; i < l.length; i++) if (l[i][0] >= x) { const a = l[i - 1], b = l[i], t = (x - a[0]) / (b[0] - a[0] || 1); return [x, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; } return l.at(-1); }

export const hatlariKur = (tramlar, Y) => Object.keys(HAT).map(ad => new Hat(ad, tramlar, Y)).filter(h => h.boy > 2000);

// ---------------------------------------------------------------- tramvayın o andaki durumu
const KAPI_AC = 1.6, KAPI_SURE = 2.2, KAPI_KAPA = 1.9;       // durduktan sonra açılma anı, kanadın gidiş süresi, kalkıştan önce kapanmış olma payı (sn)
/** t: { h, sira } ve doldurulacak alanlar: s, v, yon, kapi, yan, durak (durakta ise numarası, yoksa -1), sonra (sıradaki durak), bek (kalkışa kalan sn), son (turun başından beri sn) */
export function tarifeden(t, zaman) {
  const h = t.h, e = zaman + h.kay + t.sira * h.aralik, tur = Math.floor(e / h.sure), u = e - tur * h.sure, D = h.durak; h.konum(u, C); t.s = C[0]; t.v = C[1] < 1e-6 ? 0 : C[1]; t.yon = tur & 1 && !h.halka ? -1 : 1; t.son = u; t.durak = -1; t.kapi = 0; t.bek = 0;
  let a = 0, b = D.length; while (a < b) { const k = (a + b) >> 1; D[k].kalk > u ? b = k : a = k + 1; } t.sonra = a; const d = D[a];   // kalkışı henüz gelmemiş ilk durak
  if (d && u >= d.var) { t.durak = a; t.bek = d.kalk - u; t.yan = d.yan; const g = u - d.var; t.kapi = sin(Math.min((g - KAPI_AC) / KAPI_SURE, (t.bek - KAPI_KAPA) / KAPI_SURE), 0, 1); }
  t.panto = pantoAl(h, u); return t;
}
const C = [0, 0];
/** Akım alıcı kalkık mı: Alaaddin – Mevlana Kültür Merkezi arası havai hatsızdır, orada bataryayla ve inik gidilir */
function pantoAl(h, u) {
  if (h.ad !== 'adliye') return 1; if (!h.pantoAn) { const c = [0, 0], p = [0, 0, 0], l = []; let e = -1; for (let t = 0; t <= h.sure; t += 0.5) { h.konum(t, c); h.nokta(c[0] - YARIM, p); const k = p[0] > (c[0] > h.tepe ? 1340 : 1500) || p[2] > 1000 ? 1 : 0; if (e >= 0 && k !== e) l.push([t, k]); e = k; } h.pantoAn = l; }
  let v = 1; for (const [t, k] of h.pantoAn) if (u >= t) v = k ? Math.min(1, (u - t) / 4) : Math.max(0, 1 - (u - t) / 5); return v;
}
/** Bölümleri rayın üstüne dizer: bojili bölümler iki dingilin kirişine, kapılı bölümler ek yerlerinin arasına oturur. t.b: bölüm başına x, y, z, yön, eğim */
export function diz(t) {
  const h = t.h, g = t.yon, m = t.s - YARIM, b = t.b;
  for (let i = 0; i < 3; i++) { const k = i * 2, z = MERKEZ[k], f = F[i]; h.nokta(m + g * (z + 0.925), P0); h.nokta(m + g * (z - 0.925), P1); let l = 0; for (let q = 0; q < 3; q++) { f[q] = P0[q] - P1[q]; l += f[q] * f[q]; } l = Math.sqrt(l) || 1; for (let q = 0; q < 3; q++) { f[q] /= l; b[k * 5 + q] = (P0[q] + P1[q]) / 2; } b[k * 5 + 3] = Math.atan2(f[0], f[2]); b[k * 5 + 4] = Math.asin(f[1]); }
  for (let i = 0; i < 2; i++) { const k = i * 2 + 1, A1 = F[i], B1 = F[i + 1], da = i ? -EKLEM[1] : EKLEM[0] - MERKEZ[0], db = i ? -EKLEM[0] - MERKEZ[4] : EKLEM[1]; let l = 0; for (let q = 0; q < 3; q++) { const a = b[(k - 1) * 5 + q] + A1[q] * da, c = b[(k + 1) * 5 + q] + B1[q] * db; DD[q] = a - c; l += DD[q] * DD[q]; b[k * 5 + q] = (a + c) / 2; } l = Math.sqrt(l) || 1; b[k * 5 + 3] = Math.atan2(DD[0], DD[2]); b[k * 5 + 4] = Math.asin(DD[1] / l); }
  t.x = b[10]; t.y = b[11]; t.z = b[12]; return t;
}
const P0 = [0, 0, 0], P1 = [0, 0, 0], F = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], DD = [0, 0, 0];
/** Bir durağa sıradaki tramvayın kapısını açmasına kalan süre (sn); o an kapısı açık tramvay varsa 0 */
export function gelis(h, durak, zaman) { const d = h.durak[durak], H = h.aralik, m = v => ((v % H) + H) % H, ac = d.var + KAPI_AC, kapa = d.kalk - KAPI_KAPA - KAPI_SURE, g = m(zaman + h.kay - ac); return g < kapa - ac ? 0 : H - g; }
/** Tramvayın önündeki yazı: 0 tepeye doğru, 1 tepeden dönüş */
export const yonNo = t => t.s > t.h.tepe + YARIM + 0.5 || t.s > t.h.tepe + YARIM - 0.5 && t.bek > 0 && t.bek < 12 ? 1 : 0;
