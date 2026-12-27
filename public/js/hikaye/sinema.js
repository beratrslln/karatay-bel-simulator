// Sahne oynatıcı: açılış filmi ve ara sahneler. DOM ve three bilmez, yalnız sayı üretir; testler doğrudan çağırır.
// Her şey zamana bağlıdır: kare hızı değişse de aynı saniyede aynı görüntü çıkar.
//
// Sahne: {
//   ad, baslik,
//   cekim: [{ sure, kam: [[t, x, y, z, hx, hy, hz, mercek?, yatis?], …], uc?: 'ak' | 'dur', el?: 0…1, yakin?, odak?, zemin?: true, bag?: true }]
//            t çekimin başından saniye; (x, y, z) kamera, (hx, hy, hz) bakılan yer. zemin: y'ler yerden yüksekliktir.
//            uc 'dur': yavaşça kalkar ve durur, 'ak': hareketin ortasından keser. el: omuz kamerası titremesi.
//            bag: önceki çekime kesmeden bağlanır (görüntü geçmişi silinmez)
//   yazi:  [[bas, son, metin, kim?]]      kim varsa telsiz konuşmasıdır
//   iz:    { ad: [[t, değer], …] }        sürekli değişenler: saat, perde, müzik…
//   olay:  [[t, is(dunya), 'kur'?]]       'kur': sahne atlansa da çalışır; dünya sonunda hep aynı durumda kalır
// }

const KAM = 9, MERCEK = 40;
const yumus = u => u * u * (3 - 2 * u);

/** Anahtarlar arasında kırılmadan geçen eğri. l: [[t, …değerler]], k: değer sırası. dur: iki uçta hız sıfır */
export function egri(l, t, k = 1, dur = false) {
  const n = l.length - 1; if (n < 0) return 0; if (n === 0 || t <= l[0][0]) return l[0][k]; if (t >= l[n][0]) return l[n][k];
  let i = 0; while (t > l[i + 1][0]) i++;
  const a = l[i], b = l[i + 1], h = b[0] - a[0], u = (t - a[0]) / h;
  if (n === 1) return a[k] + (b[k] - a[k]) * (dur ? yumus(u) : u);
  // iç anahtarlarda komşu eğimlerin süreye göre ağırlıklı ortalaması: aralıklar eşit değilken hız sıçramaz
  const egim = j => { if (j === 0) return dur ? 0 : (l[1][k] - l[0][k]) / (l[1][0] - l[0][0]); if (j === n) return dur ? 0 : (l[n][k] - l[n - 1][k]) / (l[n][0] - l[n - 1][0]); const p = l[j][0] - l[j - 1][0], q = l[j + 1][0] - l[j][0]; return ((l[j][k] - l[j - 1][k]) / p * q + (l[j + 1][k] - l[j][k]) / q * p) / (p + q); };
  const m0 = egim(i) * h, m1 = egim(i + 1) * h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * a[k] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * b[k] + (u3 - u2) * m1;
}

/** Düz geçiş: perde ve ses gibi hedefini aşmaması gereken değerler */
export function dogru(l, t) { const n = l.length - 1; if (t <= l[0][0]) return l[0][1]; if (t >= l[n][0]) return l[n][1]; let i = 0; while (t > l[i + 1][0]) i++; const [a, x] = l[i], [b, y] = l[i + 1]; return x + (y - x) * (t - a) / (b - a); }

/** Omuzda taşınan kameranın titremesi: tekrar ettiği anlaşılmayan, hep aynı çıkan dalga */
const salin = (t, s) => (Math.sin(t * 1.13 + s) + 0.6 * Math.sin(t * 2.37 + s * 1.7) + 0.28 * Math.sin(t * 4.91 + s * 2.9)) / 1.88;

/** Yazılan sahneyi denetler ve süreleri hesaplar. Hatalı sahne oyunda değil burada yakalanır */
export function sahneKur(s) {
  const hata = m => { throw new Error(`${s.ad || 'adsız sahne'}: ${m}`); }, artan = (l, ne) => { for (let i = 1; i < l.length; i++) if (!(l[i][0] > l[i - 1][0])) hata(`${ne} ${i + 1}. anahtarın zamanı ilerlemiyor`); };
  if (!s.cekim?.length) hata('çekim yok'); let t = 0;
  const cekim = s.cekim.map((c, i) => {
    if (!(c.sure > 0)) hata(`${i + 1}. çekimin süresi yok`); if (!c.kam?.length) hata(`${i + 1}. çekimin kamerası yok`);
    const kam = c.kam.map(k => { if (k.length < 7 || k.some(v => !Number.isFinite(v))) hata(`${i + 1}. çekimde eksik kamera anahtarı`); const y = k.slice(0, KAM); if (y.length < 8) y.push(MERCEK); if (y.length < 9) y.push(0); return y; });
    artan(kam, `${i + 1}. çekimde`); const o = { ...c, kam, bas: t, no: i }; t += c.sure; return o;
  });
  const sure = t, yazi = (s.yazi || []).map(([a, b, metin, kim = '']) => ({ a, b, metin, kim })), olay = (s.olay || []).map(([a, is, tur = '']) => ({ t: a, is, kur: tur === 'kur' })).sort((a, b) => a.t - b.t);
  yazi.forEach((y, i) => { if (!(y.b > y.a) || y.a < 0 || y.b > sure + 0.01) hata(`"${y.metin}" yazısı sahnenin dışına taşıyor`); if (i && y.a < yazi[i - 1].b) hata(`"${y.metin}" yazısı öncekiyle çakışıyor`); if (y.metin.length / (y.b - y.a) > 21) hata(`"${y.metin}" okunamayacak kadar kısa kalıyor`); });
  for (const o of olay) if (o.t < 0 || o.t > sure) hata('olay sahnenin dışında');
  for (const [ad, l] of Object.entries(s.iz || {})) artan(l, `${ad} izinde`);
  return { ...s, baslik: s.baslik || '', sure, cekim, yazi, olay, iz: s.iz || {} };
}

export class Sinema {
  /** zemin(x, z): arazi kotu */
  constructor({ zemin = () => 0 } = {}) { this.zemin = zemin; this.sahne = null; this.k = { x: 0, y: 0, z: 0, hx: 0, hy: 0, hz: 0, mercek: MERCEK, yatis: 0, yakin: 0, odak: 0, kesildi: false }; }

  /** dunya: olaylara verilen nesne. Dönüş: sahne bitince ya da atlanınca çözülür → 'bitti' | 'atlandi' */
  oynat(sahne, dunya = {}) {
    this.birak(); this.sahne = sahne.cekim[0].bas === undefined ? sahneKur(sahne) : sahne; this.dunya = dunya; this.t = 0; this.son = -1; this.oi = 0; this._olay(0);
    return new Promise(r => { this._bitti = r; });
  }
  get acik() { return !!this.sahne; }
  _olay(t) { const s = this.sahne; while (s && this.sahne === s && this.oi < s.olay.length && s.olay[this.oi].t <= t) s.olay[this.oi++].is(this.dunya); } // olay yeni sahne açtıysa eskisi burada bırakılır
  _kapat(nasil) { const r = this._bitti; this.sahne = null; this._bitti = null; r?.(nasil); }

  adim(dt) { const s = this.sahne; if (!s) return; this.t = Math.min(s.sure, this.t + dt); this._olay(this.t); if (this.sahne === s && this.t >= s.sure) this._kapat('bitti'); }

  /** Kalanı geçer; dünyayı kuran olaylar sırayla yine çalışır */
  atla() { const s = this.sahne; if (!s) return; while (this.sahne === s && this.oi < s.olay.length) { const o = s.olay[this.oi++]; if (o.kur) o.is(this.dunya); } if (this.sahne !== s) return; this.t = s.sure; this._kapat('atlandi'); }
  /** Menüye dönüş gibi durumlarda: hiçbir olay çalışmadan bırakır */
  birak() { if (this.sahne) this._kapat('birakildi'); }

  /** O an oynayan çekim */
  cekim() { const s = this.sahne; if (!s) return null; let c = s.cekim[0]; for (const q of s.cekim) if (q.bas <= this.t + 1e-6) c = q; else break; return c; }
  /** O andaki kamera. Dönen nesne her karede aynıdır */
  kamera() {
    const s = this.sahne, k = this.k, c = this.cekim(); if (!s) return null;
    const t = Math.min(c.sure, this.t - c.bas), dur = c.uc === 'dur', o = i => egri(c.kam, t, i, dur);
    k.x = o(1); k.y = o(2); k.z = o(3); k.hx = o(4); k.hy = o(5); k.hz = o(6); k.mercek = o(7); k.yatis = o(8); k.yakin = c.yakin || 0; k.odak = c.odak || 0;
    if (c.zemin) { k.y += this.zemin(k.x, k.z); k.hy += this.zemin(k.hx, k.hz); }
    if (c.el) { const u = Math.hypot(k.hx - k.x, k.hy - k.y, k.hz - k.z), e = c.el, a = e * 0.011 * u; k.x += salin(this.t, 1) * 0.035 * e; k.y += salin(this.t * 1.2, 4) * 0.028 * e; k.hx += salin(this.t, 7) * a; k.hy += salin(this.t * 0.9, 11) * a * 0.8; k.hz += salin(this.t, 17) * a; k.yatis += salin(this.t * 0.7, 23) * 0.006 * e; }
    k.kesildi = c.no !== this.son && !(c.bag && this.son === c.no - 1); this.son = c.no; return k;
  }
  /** Sürekli değişen değer: saat, perde, müzik */
  iz(ad, yok = null) { const l = this.sahne?.iz[ad]; return l ? dogru(l, this.t) : yok; }
  /** O an görünen yazı ya da null. kat: 0…1, girişte ve çıkışta yumuşar */
  yazi() { const s = this.sahne; if (!s) return null; for (const y of s.yazi) if (this.t >= y.a && this.t < y.b) { const g = y.kim ? 0.12 : 0.5; y.kat = Math.min(1, (this.t - y.a) / g, (y.b - this.t) / g); return y; } return null; }
}
