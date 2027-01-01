// Yürüyerek yapılan üç işin sokaktaki sahnesi: kurye (iki kapı, görevli ve ev sahibi), temizlik (çöpler, süpürge, konteyner), park bahçe (musluk, saksılar). Yönetimi is-oyun.js yapar: hangi adım, ne kadar sürdü.
// Sahne yalnız iş sürerken yaşar; iş bitince kısa süre kalır, uzaklaşınca silinir.
import { sivil } from './sivil.js'; import { Cicekler, Dokuntu, GUL, IsEsya, Kapi, MASA_BOY, SU_AGZI, Su, COP_SAYI } from './is-esya.js'; import { CAL_SN, VER_SN, calPaket, elYeri, govdeOlcu, masaDurus } from './is-durus.js'; import { kay } from './is-kural.js'; import { Esyalar, esyaHazirla } from './hikaye/arac/esya.js'; import { ortamBagla } from './hikaye/arac/isarac.js'; import { evren } from './atmosfer.js'; import { anlar } from './is-sesi.js';
const { PI, sin, cos, atan2, hypot, max, min, floor } = Math, kir = u => max(0, min(1, u)), yum = u => { u = kir(u); return u * u * (3 - 2 * u); }, rast = i => { const v = sin(i * 91.7 + 7.31) * 43758.5453; return v - floor(v); };
const yonu = (a, b) => atan2(b.x - a.x, a.z - b.z);   // a'dan b'ye bakış

/** Ortak yan: eşyalar, çarpışma kutuları, kişiler. o: { sahne, isle, zemin } */
export class Sahne {
  constructor(o, g) { this.o = o; this.g = g; this.E = new IsEsya(o); this.kutular = []; this.kisiler = []; this.t = 0; this.bitti = 0; }
  kutu(x, z, a, b, bas, h, y = this.o.zemin(x, z)) { const t = PI - bas; this.kutular.push({ x, z, cs: cos(t), sn: sin(t), a, b, h: y + h, y0: y - 0.3 }); }
  ekle(n) { this.o.isle(n); this.o.sahne.add(n); return n; }
  /** Hikâyenin eşya kitaplığı (konteyner, koni, asfalt): arka planda örülür */
  async esyalar(x, z, en = 120) { ortamBagla(evren); await esyaHazirla(); if (this.bozuk) return null; const E = this.kit = new Esyalar({ kok: [x, this.o.zemin(x, z), z], en }); this.ekle(E.grup); return E; }
  /** Hareketin sesleri: t o anı geçince bir kez çalınır */
  sesler(t, L) { anlar(this.o.sesi, this.sesAn ||= {}, t, L); }
  boz() { this.bozuk = true; this.E.boz(); this.kit?.boz(); }
}

// ---------------------------------------------------------------- kurye
const GOREVLI = { cins: 'kadin', kiyafet: 'kotCeketli', renk: 1, ten: 1, sac: 1 }, EV = [{ cins: 'kadin', kiyafet: 'teyzeIlik', renk: 2, ten: 1, sac: 1 }, { cins: 'erkek', kiyafet: 'hirkali', renk: 3, ten: 1, sac: 0 }, { cins: 'kadin', kiyafet: 'tunikli', renk: 4, ten: 0, sac: 1 }, { cins: 'erkek', kiyafet: 'ceketli', renk: 5, ten: 1, sac: 4 }, { cins: 'kadin', kiyafet: 'kotCeketli', renk: 0, ten: 0, sac: 2 }];
const SOZ = ['Benim paketim mi? Teşekkür ederim, kolay gelsin.', 'Tam vaktinde geldin, eline sağlık.', 'Ne çabuk getirdin, sağ ol. Kolay gelsin.', 'Bekliyordum ben de. Allah razı olsun.', 'Sağ ol, zahmet oldu. İyi günler.'];
export class KuryeSahne extends Sahne {
  constructor(o, g) { super(o, g); const [a, b] = g.adim; this.al = new Kapi(a, { zemin: o.zemin, dukkan: true, isle: o.isle }); this.ver = new Kapi(b, { zemin: o.zemin, no: 1 + g.no % 48, isle: o.isle }); for (const k of [this.al, this.ver]) { o.sahne.add(k.grup); const [x, z] = k.o(0.36); this.kutu(x, z, 0.72, 0.42, k.b, 2.6, k.y); } this.kim = g.no % EV.length; this.verT = -1; this.alT = -1; this.gT = 0; }
  hedef(a, i) { const [x, z] = (i ? this.ver : this.al).o(1.72); return { x, z, r: 0.95 }; }
  basla(a, i) { const k = i ? this.ver : this.al, [x, z] = k.o(1.74); if (i) { this.ver.soylendi = false; } else k.hedef = 1; return { x, z, bas: k.b + PI }; }
  sn(a, i) { return i ? CAL_SN : VER_SN; }
  poz(a, i, t) { return i ? ['isKapiCal', t] : ['isVer', t]; }
  elde(i, calisiyor, t) { return i === 0 ? calisiyor && t > 0.72 ? { e: 'paket' } : null : calisiyor && !calPaket(t) ? null : { e: 'paket' }; }
  yap(a, i, t) { if (!i) { this.alT = t; this.sesler(t, [[0.72, 'torba', 0.9]]); } else { this.verT = t; this.sesler(t, [[0.42, 'vur'], [0.72, 'vur', 0.9], [1.01, 'vur', 1.1], [1.36, 'kilit'], [2.85, 'torba', 0.8]]); if (t > 1.35) this.ver.hedef = 1; if (t > 1.7 && !this.ver.soylendi) { this.ver.soylendi = true; this.o.soz(SOZ[this.kim], 3.4); } } }
  bitir(i) { if (i) this.verT = CAL_SN; else { this.alT = VER_SN; this.al.kapan = 2.2; } }
  adim(dt, y, i) {
    const u = y && i === 0 ? hypot(y.x - this.g.adim[0].x, y.z - this.g.adim[0].z) : 1e9; if (i === 0 && this.alT < 0) this.al.hedef = u < 9 ? 1 : 0; if (this.al.kapan > 0 && (this.al.kapan -= dt) <= 0) this.al.hedef = 0; if (this.verT >= CAL_SN) { this.verT += dt; if (this.verT > CAL_SN + 2.4) this.ver.hedef = 0; } this.al.adim(dt); this.ver.adim(dt); const L = this.kisiler; L.length = 0;
    // görevli: paketi elinde bekler, uzatır, içeri çekilir
    if (this.al.ac > 0.25 || u < 14) { const t = this.alT, k = this.al.kisiYeri(t > VER_SN - 0.01 ? 0.55 : 0.72), once = t < 0; L.push({ no: 'g', ...k, surat: 0, ad: t >= 0 && t < VER_SN - 0.1 ? 'isVer' : once ? 'isPaketDur' : 'bekle', faz: once ? this.t % 3 : t, gorunum: GOREVLI, e: once || t < 0.72 ? 'paket' : null }); }
    // ev sahibi: kapı açılınca eşiğe gelir, paketi alır
    if (this.verT > 1.35 && this.ver.ac > 0.02) { const t = this.verT, s = t - 1.85, geri = kir((t - CAL_SN - 1.4) / 0.9), k = this.ver.kisiYeri(0.72 * yum((t - 1.35) / 0.7) - 0.5 * geri), al = s > 0 && s < VER_SN - 0.1; L.push({ no: 'e', ...k, surat: t < 2.05 || geri > 0 && geri < 1 ? 0.7 : 0, ad: al ? 'isVer' : s >= VER_SN - 0.1 ? 'isPaketDur' : null, faz: al ? s : this.t % 3, gorunum: EV[this.kim], e: calPaket(t) ? null : 'paket' }); }
  }
  boz() { super.boz(); this.al.boz(); this.ver.boz(); }
}

// ---------------------------------------------------------------- temizlik
const PARCA = 3;
export class TemizlikSahne extends Sahne {
  constructor(o, g) {
    super(o, g); const A = g.adim; this.parca = []; this.top = 0; this.dolu = 0.12;
    A.forEach((a, i) => {
      const gel = i ? yonu(A[i - 1], a) : A[1] ? yonu(A[0], A[1]) : 0; if (a.tur === 'cop') { const l = []; for (let j = 0; j < PARCA; j++) { const s = g.no * 13 + i * 5 + j, c = j / PARCA * 2 * PI + rast(s) * 1.4, r = 0.3 + 0.5 * rast(s + 3); l.push({ x: a.x + sin(c) * r, z: a.z - cos(c) * r, tur: 'cop' + floor(rast(s + 7) * COP_SAYI), a: rast(s + 9) * 6.28, al: 0 }); } this.parca[i] = l; }
      if (a.tur === 'supur') { this.sup = { x: a.x, z: a.z, b: gel }; this.dok = new Dokuntu(g.no % 97 + 1); this.ekle(this.dok.ag); this.dokK = 0; } if (a.tur === 'konteyner') this.kon = { x: a.x, z: a.z, b: gel, kapak: 0 };
    }); const K = this.kon; if (K) { this.kutu(K.x, K.z, 0.64, 0.42, K.b, 1.35); this.esyalar(K.x, K.z, 40).then(E => { if (E) { this.K = E.konteyner({ yer: [K.x, this.o.zemin(K.x, K.z), K.z], yon: -K.b, doluluk: 0.45 }); this.K.kapak(0); } }).catch(h => console.warn('konteyner:', h.message)); }
    this.toplam = A.filter(a => a.tur === 'cop').length * PARCA + 1;
  }
  hedef(a) { return { x: a.x, z: a.z, r: a.tur === 'cop' ? 1.05 : a.tur === 'supur' ? 1.35 : 1.15 }; }
  _on(a) { const K = this.kon; return kay(K.x, K.z, K.b, -1.02); }
  /** Sıradaki çöp parçası */
  _siradaki(i, y) { let en = null, u = 1e9; for (const p of this.parca[i]) if (!p.al) { const d = hypot(p.x - y.x, p.z - y.z); if (d < u) { u = d; en = p; } } return en; }
  dugme(a, i) { if (a.tur !== 'cop') return ''; const n = this.parca[i].filter(p => p.al).length; return `Çöpü al ${n + 1}/${PARCA}`; }
  basla(a, i, y, beden) {
    if (a.tur === 'cop') { const p = this.sec = this._siradaki(i, y); if (!p) return null; const b = yonu(y, p), B = govdeOlcu(sivil.bas?.bedenler?.[beden]?.P), S = elYeri(masaDurus(0.55), true, B), l = hypot(0.02, 0.98, 0.24), ux = S.p[0] + S.d[0] * 0.08 - 0.02 / l * MASA_BOY, uz = S.p[2] + S.d[2] * 0.08 + 0.24 / l * MASA_BOY, s = sin(b), c = cos(b); return { x: p.x + c * ux - s * uz, z: p.z + s * ux + c * uz, bas: b }; }
    if (a.tur === 'supur') { const q = kay(a.x, a.z, this.sup.b, -0.72); return { ...q, bas: this.sup.b }; } return { ...this._on(a), bas: this.kon.b };
  }
  elde(i, calisiyor, t) { const a = this.g.adim[i]; if (!a) return null; if (a.tur === 'supur' && calisiyor) return { e: 'supurge' }; if (a.tur === 'konteyner' && calisiyor && t > 0.84) return null; return { e: 'cop', v: this.dolu }; }
  yap(a, i, t) { if (a.tur === 'cop') { this.copT = t; this.sesler(t, [[0.55, 'kagit'], [1.18, 'torba', 0.8]]); } else if (a.tur === 'supur') { this.dokK = t < 4.1 ? t / 4.1 : 1 + kir((t - 4.1) / 0.8); this.sesler(t, [[0.02, 'supur'], [1.32, 'supur', 0.9], [2.62, 'supur'], [4.5, 'torba']]); } else { this.atT = t; this.sesler(t, [[0.16, 'gicir'], [1.34, 'cuval']]); } }
  /** Bir parça bitti; true: adım tamam */
  parcaBitti(a, i) { this.top++; this.dolu = 0.12 + 0.88 * this.top / this.toplam; if (a.tur !== 'cop') return true; if (this.sec) this.sec.al = 1; this.sec = null; this.copT = 0; return this.parca[i].every(p => p.al); }
  bitir(i) { const t = this.g.adim[i].tur; if (t === 'supur') this.dokK = 2; if (t === 'konteyner') this.atT = 2; }
  adim(dt, y, i) { if (this.K) { const K = this.kon, h = this.atT > 0.15 && this.atT < 1.55 ? 1 : 0, once = K.kapak; K.kapak += max(-dt * 1.6, min(dt * 2.4, h * 0.42 - K.kapak)); if (once > 0.001 && K.kapak <= 0.001) this.o.sesi?.cal('kapak'); this.K.kapak(K.kapak); if (this.atT > 1.3 && !K.oldu) { K.oldu = true; this.K.doluluk(0.72); } if (this.atT >= 2 && this.atT < 4) this.atT += dt; } }
  ciz(y, E, ben) {
    const Z = this.o.zemin; for (const l of this.parca) if (l) for (const p of l) { if (p.al) continue; if (y && hypot(p.x - y.x, p.z - y.z) > 70) continue; const n = E.al(p.tur, p.k ??= this.sayac = (this.sayac || 0) + 1); if (p === this.sec && ben?.uc && this.copT > 0.5) { if (this.copT > 1.18) { n.visible = false; continue; } const q = E.dunya(ben.P, ben.uc); E.koy(n, q[0], max(q[1] - 0.05, Z(q[0], q[2]) + 0.002), q[2], p.a); } else E.koy(n, p.x, Z(p.x, p.z) + 0.004, p.z, p.a); }
    const S = this.sup; if (S) { this.dok.ag.visible = this.dokK < 2 && (!y || hypot(S.x - y.x, S.z - y.z) < 80); if (this.dok.ag.visible) this.dok.kur(S, Z, this.dokK); if (ben?.e === 'supurge') { const q = kay(ben.P.x, ben.P.z, ben.P.bas, 0.05, 0.62), n = E.al('torba', 'yer'), w = 0.62 + 0.42 * this.dolu; E.koy(n, q.x, Z(q.x, q.z) + 0.6 * (0.78 + 0.26 * this.dolu), q.z, 1); n.scale.set(w, 0.78 + 0.26 * this.dolu, w); } else { const q = kay(S.x, S.z, S.b, 0.2, 1.25), n = E.al('supurge', 'yer'); n.matrixAutoUpdate = true; n.position.set(q.x, Z(q.x, q.z) + 0.05, q.z); n.rotation.set(PI / 2, -S.b + 0.5, 0, 'YXZ'); n.scale.setScalar(1); } }
    if (this.atT > 0.84 && this.atT < 1.5 && ben?.P) { const u = (this.atT - 0.84) / 0.5, K = this.kon; if (u < 1) { const p = E.dunya(ben.P, [0, 0.42, 0.52]), n = E.al('torba', 'at'), yk = Z(K.x, K.z); E.koy(n, p[0] + (K.x - p[0]) * u, p[1] + (yk + 1.35 - p[1]) * u + 0.55 * u * (1 - u) * 2, p[2] + (K.z - p[2]) * u, 1); n.scale.set(1.04, 1.04, 1.04); n.rotation.x = u * 1.2; } }
  }
  boz() { super.boz(); this.dok?.boz(); }
}

// ---------------------------------------------------------------- park bahçe
export class ParkSahne extends Sahne {
  constructor(o, g) {
    super(o, g); const A = g.adim; this.su = 0; this.damla = new Su(); this.ekle(this.damla.ag); this.cicek = []; A.forEach((a, i) => { const gel = i ? yonu(A[i - 1], a) : A[1] ? yonu(A[1], A[0]) : 0; a.b2 = a.tur === 'doldur' ? gel + PI : gel + PI / 2 * (i % 2 ? 1 : -1); if (a.tur === 'sula') { const c = new Cicekler(g.no * 3 + i); c.ag.position.set(a.x, o.zemin(a.x, a.z), a.z); c.ag.rotation.y = PI - a.b2; this.ekle(c.ag); this.cicek[i] = c; this.kutu(a.x, a.z, 0.6, 0.29, a.b2, 0.62); } else this.kutu(a.x, a.z, 0.15, 0.15, a.b2, 1.1); });
  }
  hedef(a) { return { x: a.x, z: a.z, r: a.tur === 'sula' ? 1.35 : 1.2 }; }
  basla(a, i, y) { if (a.tur === 'doldur') return { ...kay(a.x, a.z, a.b2, 0.63), bas: a.b2 + PI }; const s = (y.x - a.x) * sin(a.b2) - (y.z - a.z) * cos(a.b2) >= 0 ? 1 : -1; return { ...kay(a.x, a.z, a.b2, 0.84 * s), bas: s > 0 ? a.b2 + PI : a.b2 }; }
  elde() { return { e: 'kap', v: this.su }; }
  yap(a, i, t, u) { if (a.tur === 'doldur') this.su = max(this.su, u); else { const n = this.g.adim.length - 1; this.su = 1 - (i - 1 + u) / n * 0.92; this.cicek[i].kur(yum(u)); } this.akan = i; }
  bitir(i) { this.cicek[i]?.kur(1); if (!i) this.su = 1; }
  adim() { this.akti = this.akan; this.akan = -1; if (this.akti >= 0) this.o.sesi?.suren('su', this.akti ? 0.32 : 0.6, this.akti ? 1.4 : 1.1); }
  ciz(y, E, ben, zaman) {
    const Z = this.o.zemin; this.g.adim.forEach((a, i) => { const yak = !y || hypot(a.x - y.x, a.z - y.z) < 90; if (this.cicek[i]) this.cicek[i].ag.visible = yak; if (yak) E.koy(E.al(a.tur === 'doldur' ? 'musluk' : 'saksi', i), a.x, Z(a.x, a.z), a.z, PI - a.b2); });
    const i = this.akti, a = i >= 0 && this.g.adim[i]; if (!a || !ben?.kap) { this.damla.dur(); return; } if (a.tur === 'doldur') { const q = kay(a.x, a.z, a.b2, SU_AGZI[2]), h = Z(a.x, a.z); this.damla.akit(zaman, [q.x, h + SU_AGZI[1], q.z], [0, -0.5, 0], h + SU_AGZI[1] - 0.42 + 0.1 * this.su, 0.05, 0.008); } else { const s = sin(0.86), c = cos(0.86), p = ben.kap, P = ben.P, g = [p[0], p[1] + GUL[1] * c - GUL[2] * s, p[2] + GUL[1] * s + GUL[2] * c], q = E.dunya(P, g), v = 1.05; this.damla.akit(zaman, q, [sin(P.bas) * c * v, -s * v, -cos(P.bas) * c * v], Z(a.x, a.z) + 0.42, 0.3, 0.0045); }
  }
  boz() { super.boz(); this.damla.boz(); for (const c of this.cicek) c?.boz(); }
}
