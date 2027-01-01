// Odadaki arkadaşın sürdüğü arabaya ya da uçurduğu uçağa yolcu olarak binme. Sözleşme binek.js başındadır.
// Ağda yalnız "kimin aracında, kaçıncı koltukta" yollanır (oda-paket.js, tür 3); yeri herkes sürücünün çizilen yerinden bulur, yolcu araçtan hiç kopmaz.
import * as THREE from 'three'; import { UCAK } from './ucaklar.js'; import { OLCU } from './araba-model.js';
const ERIM = 2.6, UCAK_ERIM = 8, KAYIP = 6, kir = (v, a, b) => Math.min(b, Math.max(a, v)), sar = a => Math.atan2(Math.sin(a), Math.cos(a)), V = new THREE.Vector3(), V2 = new THREE.Vector3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), Z1 = new THREE.Vector3(0, 0, 1);
const KAMAD = { takip: 'Arkadan', koltuk: 'Koltuktan', kanat: 'Kanattan' }, ARABA_KOLTUK = [3, 1], UCAK_KOLTUK = [1, 7, 1, 1];

/** Oyuncunun kullandığı ve yolcu alabilen araç: 'araba', 'ucak' ya da null. Uçağından inmiş oyuncunun uçağı sayılmaz */
export const aracOf = o => !o ? null : o.yaya ? o.yaya.binek?.tur === 'araba' ? 'araba' : null : o.jet ? 'ucak' : null;
const biciminde = o => o.yaya.binek.b === 1 ? 1 : 0;
/** Yolcu koltuğu sayısı */
export const koltukSay = o => aracOf(o) === 'araba' ? o.yaya.binek.b > 1 ? 0 : ARABA_KOLTUK[biciminde(o)] : aracOf(o) === 'ucak' ? UCAK_KOLTUK[o.jet.ucak] || 1 : 0;
export const yolcusu = (p, no) => p.yaya?.binek?.tur === 'yolcu' && p.yaya.binek.no === no;
/** Boş koltuk (1…): istenen boşsa o, değilse en küçüğü; yer yoksa 0. Aynı koltuğa iki kişi oturduysa numarası küçük olan kalır */
export function bosKoltuk(liste, o, ben, istek = 0) {
  const n = koltukSay(o), dolu = k => liste.some(p => p.no !== ben && yolcusu(p, o.no) && p.yaya.binek.koltuk === k && !(k === istek && p.no > ben)); if (istek > 0 && istek <= n && !dolu(istek)) return istek; for (let k = 1; k <= n; k++) if (!dolu(k)) return k; return 0;
}
const jetHizi = j => Math.hypot(j.hx, j.hy, j.hz);
/** Yürüyenin yanında duran, yolcu alacak araç: { o, arac, uzak } ya da null */
export function yakinArac(liste, y) {
  let en = null; for (const o of liste) {
    const a = aracOf(o); if (!a || o.bekliyor || !koltukSay(o)) continue; let u;   // iş aracına yolcu binmez
    if (a === 'araba') { const q = o.yaya, b = OLCU[biciminde(o) ? 'spor' : 'prius']; if (Math.abs(q.binek.hiz) > 1.4 || Math.abs(q.y - y.y) > 1.8) continue; const s = Math.sin(q.bas), c = -Math.cos(q.bas), dx = y.x - q.x, dz = y.z - q.z; u = Math.hypot(Math.max(0, Math.abs(dx * s + dz * c) - b.boy / 2), Math.max(0, Math.abs(dx * c - dz * s) - b.en / 2)); if (u > ERIM) continue; }
    else { const j = o.jet; if (!j.yerde || j.kaza || jetHizi(j) > 1.5) continue; u = Math.max(0, Math.hypot(y.x - j.x, y.z - j.z) - (UCAK[j.ucak] || UCAK[0]).pay); if (u > UCAK_ERIM || Math.abs(j.y - y.y) > 6) continue; }
    if (!en || u < en.uzak) en = { o, arac: a, uzak: u };
  } return en;
}

/** Yolcu uçağının cam kenarı: iç duvar ve pencere boşluğu. Uçağın kendi ağında iç mekân yoktur */
let duvar = null; function duvarKur(h) {
  if (duvar) return duvar; const kose = (g, x, y, w, b, r) => { g.moveTo(x - w + r, y - b); g.lineTo(x + w - r, y - b); g.absarc(x + w - r, y - b + r, r, -Math.PI / 2, 0); g.lineTo(x + w, y + b - r); g.absarc(x + w - r, y + b - r, r, 0, Math.PI / 2); g.lineTo(x - w + r, y + b); g.absarc(x - w + r, y + b - r, r, Math.PI / 2, Math.PI); g.lineTo(x - w, y - b + r); g.absarc(x - w + r, y - b + r, r, Math.PI, Math.PI * 1.5); return g; };
  const s = new THREE.Shape(); s.moveTo(-3, -1.5); s.lineTo(3, -1.5); s.lineTo(3, 1.5); s.lineTo(-3, 1.5); s.closePath(); for (let i = -3; i <= 3; i++) s.holes.push(kose(new THREE.Path(), i * 0.72, 0, 0.17, 0.235, 0.12)); const cer = new THREE.Shape(); kose(cer, 0, 0, 0.215, 0.28, 0.16); cer.holes.push(kose(new THREE.Path(), 0, 0, 0.165, 0.23, 0.115));
  const mal = r => new THREE.MeshLambertMaterial({ color: r }), g = duvar = new THREE.Group(); g.name = 'yolcu-ici'; g.add(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false, curveSegments: 10 }), mal('#8d8b86'))); const c = new THREE.ExtrudeGeometry(cer, { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3, curveSegments: 12 }), cm = mal('#a3a19b'); for (let i = -3; i <= 3; i++) { const m = new THREE.Mesh(c, cm); m.position.set(i * 0.72, 0, 0.04); g.add(m); } g.visible = false; h.isle?.(g); h.sahne.add(g); return g;
}

export class Yolcu {
  /** h: OdaOyun'un oyun araçları; oda: OdaOyun; o: sürücünün oda-ag.js çıktısı */
  constructor(h, oda, o, koltuk) {
    this.h = h; this.oda = oda; this.no = o.no; this.ad = o.ad; this.tur = aracOf(o); this.yolcu = true; this.koltuk = koltuk; this.x = this.y = this.z = this.bas = this.surat = 0; this.kamera_ = 'koltuk'; this.bakY = this.bakE = 0; this.bakT = 9; this.yok = 0; this.cikti = false; this.neden = ''; this.kes = true; this.kP = new THREE.Vector3(); this.kQ = new THREE.Quaternion(); this.kYon = NaN; this.kUz = 1; this.gaz = 0; this.onHiz = 0;
    this.gosterge = { hiz: 0, vites: null, devir: 0 }; this.ses = { devir: 0, gaz: 0, kayma: 0, hiz: 0 }; this.paket = { tur: 'yolcu', arac: this.tur, no: this.no, koltuk }; this.kF = { fov: 66, yakin: 0.06, kes: false }; this.son = { no: o.no, ad: o.ad, yaya: null, jet: { q: [0, 0, 0, 1] } }; if (this.tur === 'ucak' && o.jet.ucak === 1) duvarKur(h); this._al(o);
  }
  get o() { return this.oda.bul(this.no); }
  get tip() { return UCAK[this.son.jet.ucak] || UCAK[0]; }
  /** Sürücünün o anki yeri; son bilinen uçuş, sürücü odadan çıkarsa gereken yerdir */
  _al(o) {
    if (this.tur === 'araba') { const y = o.yaya, b = y.binek; this.x = y.x; this.y = y.y; this.z = y.z; this.bas = y.bas; this.surat = Math.abs(b.hiz); return; }
    const j = o.jet, s = this.son.jet, q = s.q; Object.assign(s, j); s.q = q; for (let i = 0; i < 4; i++) q[i] = j.q[i]; this.x = j.x; this.y = j.y; this.z = j.z; this.bas = -E.setFromQuaternion(Q.set(...q)).y; this.surat = jetHizi(j);
  }
  adim(dt, g) {
    const o = this.o, var1 = aracOf(o) === this.tur; if (!var1) { this.yok += dt; if (o || this.yok > KAYIP) this._cikar(o ? `${this.ad} indi` : `${this.ad} odadan ayrıldı`); this.surat = this.gosterge.hiz = 0; return; } this.yok = 0; this._al(o); this.ad = o.ad;
    const k = bosKoltuk(this.oda.liste, o, this.oda.ag.no, this.koltuk); if (!k) return this._cikar('Koltuk doldu'); if (k !== this.koltuk) { this.koltuk = this.paket.koltuk = k; this.kes = true; }
    const S = this.ses, G = this.gosterge, iv = (this.surat - this.onHiz) / Math.max(dt, 1e-3); this.onHiz = this.surat; this.gaz += (kir(iv / 3 + (this.surat > 3 ? 0.25 : 0), 0, 1) - this.gaz) * Math.min(1, dt * 4); G.hiz = Math.round(this.surat * 3.6);
    if (this.tur === 'araba') { const b = o.yaya.binek; G.devir = S.devir = b.devir; S.gaz = this.gaz; S.kayma = b.kayma; S.hiz = this.surat; } else G.devir = o.jet.devir;
    if (g.bakX || g.bakY) { this.bakY = kir(this.bakY + g.bakX, -2.8, 2.8); this.bakE = kir(this.bakE - g.bakY, -0.9, 0.9); this.bakT = 0; } else if ((this.bakT += dt) > 2.5 && this.kamera_ === 'takip' && this.surat > 2) { const q = Math.exp(-dt * 2.6); this.bakY *= q; this.bakE *= q; }
  }
  _cikar(m) { if (this.cikti) return; this.cikti = true; if (m) this.h.mesaj(m, 2.5); }
  /** Çizilen kare için yer: oda.adim() bu karede listeyi tazelemiştir, kamera ile araç aynı yerdedir */
  kamera(dt, kam) {
    const o = this.o, F = this.kF, ex = this.x, ey = this.y, ez = this.z; F.kes = this.kes; if (aracOf(o) === this.tur) this._al(o); if (Math.hypot(this.x - ex, this.y - ey, this.z - ez) > 60 + this.surat * dt * 4) F.kes = true; if (F.kes) this.kYon = NaN; this.kes = false; if (this.tur === 'araba') this._araba(o, dt, kam); else this._ucak(o, dt, kam); if (o) o.icinde = this.kamera_ === 'koltuk'; return F;
  }
  _araba(o, dt, kam) {
    const F = this.kF, b = o?.yaya?.binek, spor = b?.b === 1, O = OLCU[spor ? 'spor' : 'prius'], ic = this.kamera_ === 'koltuk', hz = this.surat; this._ic(ic);
    if (ic) {
      const sag = this.koltuk === 3 ? -1 : 1, arka = this.koltuk > 1; Q2.setFromEuler(E.set(kir(b?.egim || 0, -0.7, 0.7), -this.bas, 0)).multiply(Q.setFromAxisAngle(Z1, kir(b?.yatis || 0, -0.7, 0.7))); V.set(sag * (spor ? 0.36 : arka ? 0.4 : 0.36), O.goz[1] - (arka ? 0.02 : 0), O.goz[2] + (arka ? 0.86 : 0.04)).applyQuaternion(Q2); kam.position.set(this.x, this.y, this.z).add(V); kam.quaternion.copy(Q2).multiply(Q.setFromEuler(E.set(this.bakE - 0.03, -this.bakY, 0))); F.fov = 68 + 6 * kir(hz / 45, 0, 1); F.yakin = 0.04; return;
    }
    if (this.kYon !== this.kYon) { this.kYon = this.bas; this.kUz = 1; } this.kYon += sar(this.bas - this.kYon) * (1 - Math.exp(-dt * (2.6 + Math.min(4, hz * 0.22)))); const y = this.kYon + this.bakY, uz = O.boy / 2 + 3.5 + Math.min(1.1, hz * 0.03), e = kir(0.2 - this.bakE, -0.05, 1.25), s = Math.sin(y), c = Math.cos(y), T = this.h.yaya()?.tabanlar, Y = this.y + 1.7;
    let ist = 1; if (T) for (let u = O.boy / 2; u < uz * Math.cos(e); u += 0.35) if (T.it(this.x - s * u, this.z + c * u, 0.25)) { ist = Math.max(0.35, (u - 0.5) / uz); break; } this.kUz += (ist - this.kUz) * (ist < this.kUz ? 1 : 1 - Math.exp(-dt * 2.4)); const L = uz * this.kUz;
    V.set(this.x - s * Math.cos(e) * L, Y + Math.sin(e) * L - 0.25, this.z + c * Math.cos(e) * L); V.y = Math.max(V.y, this.h.ucus.zemin(V.x, V.z) + 0.5); kam.position.copy(V); kam.up.set(0, 1, 0); kam.lookAt(V2.set(this.x + s * 2.2, Y - 0.6, this.z - c * 2.2)); F.fov = 60 + 13 * kir(hz / 45, 0, 1); F.yakin = 0.12;
  }
  _ucak(o, dt, kam) {
    const F = this.kF, U = this.tip, K = U.kam, j = this.son.jet; Q2.set(...j.q); const pencere = this.kamera_ === 'koltuk' && U.ad === 'yolcu'; if (duvar) duvar.visible = pencere;
    if (pencere) {   // cam kenarı: tek koltuklar solda, çiftler sağda, sırayla arkaya
      const sag = this.koltuk % 2 ? -1 : 1, z = CAM.z + (this.koltuk - 1 >> 1) * CAM.ara; duvar.position.set(sag * CAM.x, CAM.y, z).applyQuaternion(Q2).add(this); duvar.quaternion.copy(Q2).multiply(Q.setFromAxisAngle(V.set(0, 1, 0), -sag * Math.PI / 2)); V.set(sag * (CAM.x - CAM.pay), CAM.y + 0.03, z + 0.02).applyQuaternion(Q2); kam.position.set(this.x, this.y, this.z).add(V); this.bakY = kir(this.bakY, -1.5, 1.5); kam.quaternion.copy(Q2).multiply(Q.setFromEuler(E.set(this.bakE - 0.1, -(this.bakY + sag * CAM.bak), 0))); F.fov = 62; F.yakin = 0.05; return;
    }
    if (this.kamera_ === 'koltuk') { V.copy(this._goz()).applyQuaternion(Q2); kam.position.set(this.x, this.y, this.z).add(V); kam.quaternion.copy(Q2).multiply(Q.setFromEuler(E.set(this.bakE, -this.bakY, 0))); F.fov = 66; F.yakin = U.ic === 'kokpit' ? 0.06 : 0.12; return; }
    // dışarıdan: kendi uçağının kameraları gibi, ufuk az yatar
    E.setFromQuaternion(Q2); if (Math.abs(E.x) < 1.1) Q2.setFromEuler(E.set(E.x * 0.7, E.y, E.z * 0.3)); const kanat = this.kamera_ === 'kanat'; if (this.kYon !== this.kYon) { this.kYon = 0; this.kQ.copy(Q2); } else this.kQ.slerp(Q2, 1 - Math.exp(-dt * (kanat ? 9 : 5.2))); Q.setFromEuler(E.set(this.bakE, -this.bakY, 0)).premultiply(this.kQ);
    if (kanat) V.set(...K.kanat).applyQuaternion(Q); else V.set(0, K.yuk, (K.geri + Math.min(4, this.surat * 0.007) + j.ay * 1.6) * (kam.aspect < 0.8 ? 1.35 : 1)).applyQuaternion(Q); kam.quaternion.copy(Q).multiply(Q2.setFromEuler(kanat ? E.set(-0.05, 0.42, 0) : E.set(-0.09, 0, 0))); kam.position.set(this.x, this.y, this.z).add(V); kam.position.y = Math.max(kam.position.y, this.h.ucus.zemin(kam.position.x, kam.position.z) + 1.6); F.fov = 60 + kir((this.surat - 120) / 260, 0, 1) * 14 + j.ay * 3; F.yakin = 0.8;
  }
  _goz() { const a = this.tip.ad; return a === 'egitim' ? ARKA : this.h.jetGoz || JETGOZ; }
  /** Jetin gösterge paneli gerekiyor mu: oyun kendi kokpit modelini bu uçağa taşır */
  get jetIci() { return this.tur === 'ucak' && this.kamera_ === 'koltuk' && this.tip.ic === 'kokpit' && !this.son.jet.kaza; }
  /** Araba içten bakışta camını ve iç aydınlığını değiştirir */
  _ic(v) { const m = v ? this.oda.arabalar?.olan.get(this.no)?.m : null; if (this.icM && this.icM !== m) this.icM.ic?.(false); this.icM = m; m?.ic?.(true); }
  get havada() { return this.tur === 'ucak' && !this.son.jet.yerde; }
  get dugme() { return this.son.jet.kaza ? '' : this.havada ? 'Kendi uçağına geç' : this.surat < 1.4 ? this.tur === 'araba' ? 'Arabadan in' : 'Uçaktan in' : ''; }
  /** İnilen yer; havadaysa { hava: sürücünün son hâli }: oyuncu kendi uçağıyla onun yanında uçar */
  in() {
    this.neden = ''; const zorla = this.cikti, y = this.h.yaya(), Z = this.h.ucus.zemin; if (this.tur === 'ucak' && this.son.jet.kaza && !zorla) { this.neden = 'Birazdan yeniden havadasınız'; return null; } if (this.havada) return { hava: this.son };
    if (!zorla && this.surat > 1.5) { this.neden = this.tur === 'araba' ? 'Araba durunca inebilirsin' : 'Uçak durunca inebilirsin'; return null; }
    const s = Math.sin(this.bas), c = Math.cos(this.bas), araba = this.tur === 'araba', O = OLCU.prius, Y = this.tip.yaya, yan = araba ? O.en / 2 + 0.7 : Y.yan, yer = (q, f) => [this.x + s * f + c * q * yan, this.z - c * f + s * q * yan], sag = this.koltuk % 2 ? 1 : -1; let dun = null;
    for (const [q, f] of araba ? [[sag, 0.2], [sag, -0.9], [-sag, 0.2], [-sag, -0.9]] : [[sag, Y.ileri], [-sag, Y.ileri], [sag, Y.ileri - 3]]) { const [a, b] = yer(q, f); if (Math.abs(Z(a, b) - (araba ? this.y : Z(this.x, this.z))) < 1.5 && !y._dolu(a, b, 0.38)) { dun = [a, b]; break; } }
    if (!dun) { if (!zorla && araba && Math.abs(Z(this.x, this.z) - this.y) > 1.6) { this.neden = 'Burada inilmez'; return null; } dun = y.bosNokta(...yer(sag, araba ? 0 : Y.ileri)); } return { x: dun[0], z: dun[1], bas: this.bas };
  }
  bitir() { this._ic(false); if (duvar) duvar.visible = false; const o = this.o; if (o) o.icinde = false; }
  ust() { return this.tur === 'araba' ? '' : `${this.ad} uçuruyor, ${Math.max(0, Math.round(this.y - this.h.ucus.zemin(this.x, this.z)))} m`; }
  kameraDegis() { const l = this.tur === 'araba' ? ['koltuk', 'takip'] : ['koltuk', 'takip', 'kanat']; this.kamera_ = l[(l.indexOf(this.kamera_) + 1) % l.length]; this.bakY = this.bakE = 0; this.kes = true; this.h.mesaj(KAMAD[this.kamera_], 1.2); }
  sakla() { return { tur: 'yolcu', no: this.no, arac: this.tur }; }
  ag() { return this.paket; }
}
const CAM = { x: 1.8, y: 0.97, z: 4.4, ara: 0.9, pay: 0.4, bak: 1.25 }, ARKA = new THREE.Vector3(0, 2.675 - 1.6 + 0.12, 4.36 - 4.5 + 1.32), JETGOZ = new THREE.Vector3(0, 1, -3.4);
