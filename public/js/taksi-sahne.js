// Taksi yolcularının görünen yanı: kaldırımda bekleyen, el eden, arabaya yürüyen kişiler ve inilecek yerin yerdeki halkası. Kurallar taksi.js'tedir.
import * as THREE from 'three'; import { insanlar } from './insan.js'; import { Kalabalik } from './kalabalik.js'; import { rastgele } from './ortak.js'; import { Taksi, lira } from './taksi.js';
const TUR = ['mantolu', 'kabanli', 'ogrenci', 'dede'], HALKA = 3.4;

export class TaksiSahne {
  /** o: Taksi'nin istedikleri ve { sahne, meydan, isle } */
  constructor(o) {
    this.o = o; this.t = new Taksi({ ...o, kazan: (s, top) => { if (o.vardi?.(s)) return; /* online kariyer: ücreti sunucu yazar */ o.kazandi?.(`${lira(s.tl)}, ${s.puan} yıldız`, lira(top)); } }); const ins = insanlar(this.t.k.length, rastgele(91)), M = o.meydan.ins.material; ins.material.dispose(); ins.material = M; const K = this.K = new Kalabalik(ins); K.zemin = (x, z) => o.yaya.zemin(x, z); K.grup.name = 'taksi-yolcu'; TUR.forEach((ad, i) => K.tur(i, ad)); for (let i = 0; i < TUR.length; i++) K.koy(i, 1e5, 0, 0, 0); K.grup.visible = false;
    const h = this.halka = new THREE.Mesh(new THREE.RingGeometry(HALKA - 0.28, HALKA, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#52cdbf', transparent: true, opacity: 0.75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })); h.name = 'taksi-halka'; h.renderOrder = 7; h.visible = false; o.isle(K.grup); o.isle(h); o.sahne.add(K.grup, h); this.hd = { v: new THREE.Vector3(), ad: '' };
  }
  adim(dt, araba) { this.t.adim(dt, araba); }
  get hedef() { const h = this.t.hedef; if (!h) return null; const v = this.hd.v; if (this.son !== h) { this.son = h; v.set(h.v.x, this.o.yaya.zemin(h.v.x, h.v.z) + 1.6, h.v.z); this.hd.ad = h.ad; } return this.hd; }
  ust() { return this.t.ust(); }
  get yol() { return this.t.yol; }
  get bekleyen() { return this.t.bekleyen; }
  /** Çizimden önce: kişilerin yeri ve hareketi */
  guncelle(kam, zaman) {
    const K = this.K; let var_ = false; for (const k of this.t.k) { const u = k.var ? Math.hypot(k.x - kam.x, k.z - kam.z) : 1e9; if (u > 380) { K.koy(k.no, 1e5, 0, 0, 0); continue; } var_ = true; K.k[k.no * 3 + 1] = k.hiz; K.hareket(k.no, k.el ? 'selam' : k.no % 2 ? 'telefon' : 'bekle'); K.koy(k.no, k.x, this.o.yaya.zemin(k.x, k.z) + 0.02, k.z, k.a); }
    K.grup.visible = var_ && kam.y < this.o.yaya.zemin(kam.x, kam.z) + 260; K.zaman.value = zaman; K.olcek = Math.max(0.6, innerHeight * Math.min(2, devicePixelRatio || 1) / 1080); const h = this.hedef, H = this.halka; H.visible = !!h && Math.hypot(h.v.x - kam.x, h.v.z - kam.z) < 260; if (H.visible) { H.position.set(h.v.x, h.v.y - 1.52, h.v.z); H.material.opacity = 0.55 + Math.sin(zaman * 3) * 0.2; }
  }
  temizle() { this.t.temizle(); this.K.grup.visible = this.halka.visible = false; }
}
