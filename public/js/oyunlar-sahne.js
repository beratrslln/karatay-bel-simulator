// Yarış ve saklambacın görünen yanı: yol kapıları, saklambaç alanının çizgisi, çağrı şeridi, seçim ve sonuç penceresi. Kurallar oyunlar.js'tedir.
import * as THREE from 'three'; import { Oyunlar, PARKUR, SAKLA_YER, parkurKur, sureYazi } from './oyunlar.js';
const BEZ_EN = 0.9, BEZ_BOY = 2.2, DIREK = 3.1;

function bezDoku(ad, zemin, yazi) {   // kapı bayrağı: ad boşsa damalı bitiş bayrağı
  const t = document.createElement('canvas'); t.width = 128; t.height = 312; const g = t.getContext('2d'); if (ad) { g.fillStyle = zemin; g.fillRect(0, 0, 128, 312); g.fillStyle = yazi; g.save(); g.translate(64, 156); g.rotate(-Math.PI / 2); g.font = '700 64px "Sofia Sans", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ad, 0, 4); g.restore(); } else for (let y = 0; y < 10; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#15171a' : '#e9e6de'; g.fillRect(x * 32, y * 32, 32, 32); }
  const d = new THREE.CanvasTexture(t); d.colorSpace = THREE.SRGBColorSpace; d.anisotropy = 4; return d;
}

export class OyunlarSahne {
  /** o: Oyunlar'ın istedikleri ve { sahne, isle, zemin(x, z), pencere(ad), kapat(), fareBirak(), tik(), acilir() → açılamıyorsa nedeni } */
  constructor(o) {
    this.o = o; this.k = new Oyunlar({ ...o, bitti: s => this._sonuc(s) }); this.grup = null; const $ = this.$ = s => document.querySelector(s); this.cagriE = $('#oyunCagri'); this.gozE = $('#oyunGoz');
    $('#oyunKatil').addEventListener('click', e => { e.currentTarget.blur(); this.katil(); }); $('#oyunBirak').addEventListener('click', () => { o.tik(); this.k.birak(); o.kapat(); }); this.hd = { v: new THREE.Vector3(), ad: '' };
  }
  katil() { if (!this.k.cagri) return false; const n = this.o.acilir(); if (n) { this.o.soyle(n, 2.5); return false; } this.o.tik(); return this.k.katil(); }
  // ---------------------------------------------------------------- pencere
  ac() { this._liste(); this.o.pencere('oyunlar'); }
  _dugme(ad, alt, sag, is, kapali) { const b = document.createElement('button'); b.type = 'button'; const m = document.createElement('span'), a = document.createElement('b'), i = document.createElement('small'), s = document.createElement('em'); a.textContent = ad; i.textContent = alt; s.textContent = sag; m.append(a, i); b.append(m, s); b.disabled = !!kapali; b.addEventListener('click', () => { this.o.tik(); is(); }); return b; }
  _liste() {
    const $ = this.$, ic = this.k.icinde, oda = this.o.odada(), sec = is => () => { const n = this.o.acilir(); if (n) { this.o.kapat(); this.o.soyle(n, 2.5); return; } this.o.kapat(); if (!is()) this.o.soyle(this.k.acik ? 'Odada açılmış bir oyun var' : 'Oyun açılamadı', 2.5); }; $('#oyunBaslik').textContent = 'Yarış ve saklambaç'; $('#oyunSonuc').hidden = true; $('#oyunSec').hidden = ic; $('#oyunBirak').hidden = !ic; $('#oyunBirak').textContent = this.k.tur === 'yaris' ? 'Yarışı bırak' : 'Saklambacı bırak'; if (ic) return;
    $('#oyunYaris').replaceChildren(...PARKUR.map((p, r) => { const P = parkurKur(p, this.o.bul()), en = +this.o.oku('yaris-' + p.ad) || 0; return this._dugme(p.isim, `${p.not}, ${((P?.boy || 0) / 1000).toFixed(1).replace('.', ',')} km`, en ? `En iyi ${sureYazi(en)}` : '', sec(() => this.k.yaris(r)), !P); }));
    $('#oyunSaklaNot').hidden = oda; $('#oyunSakla').replaceChildren(...SAKLA_YER.map((y, i) => this._dugme(y.isim, '', '', sec(() => this.k.sakla(i)), !oda)));
  }
  _sonuc(s) { this.bekleyen = { s, z: 1.6 }; }
  _sonucAc(s) {
    const $ = this.$; $('#oyunBaslik').textContent = s.baslik; $('#oyunSec').hidden = $('#oyunBirak').hidden = true; const k = $('#oyunSonuc'); k.hidden = false; k.replaceChildren(); if (s.metin || s.rekor) { const p = document.createElement('p'); p.textContent = s.metin || 'Bu parkurda en iyi süren'; k.append(p); }
    const l = document.createElement('ol'); for (const q of s.satir) { const e = document.createElement('li'), a = document.createElement('b'), d = document.createElement('span'); if (q.ben) e.className = 'ben'; a.textContent = (q.sira ? q.sira + '  ' : '') + (q.ben ? 'Sen' : q.ad); d.textContent = q.deger; e.append(a, d); l.append(e); } k.append(l); this.o.fareBirak(); this.o.pencere('oyunlar');
  }
  // ---------------------------------------------------------------- sahne
  _kur() {
    const G = this.grup = new THREE.Group(); G.name = 'oyun-kapi'; this.dk = [bezDoku('KONYA', '#d9a521', '#17181a'), bezDoku('', '', '')]; const direk = new THREE.CylinderGeometry(0.035, 0.045, DIREK, 8).translate(0, DIREK / 2, 0), taban = new THREE.CylinderGeometry(0.26, 0.32, 0.12, 14).translate(0, 0.06, 0), bez = new THREE.PlaneGeometry(BEZ_EN, BEZ_BOY, 4, 6).translate(BEZ_EN / 2 + 0.03, DIREK - BEZ_BOY / 2 - 0.05, 0), mk = new THREE.MeshStandardMaterial({ color: '#2b2e31', roughness: 0.6, metalness: 0.4 }); { const p = bez.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 5) * 0.05 * (p.getX(i) / BEZ_EN)); bez.computeVertexNormals(); }
    this.kapi = [0, 1].map(() => { const g = new THREE.Group(), mb = new THREE.MeshStandardMaterial({ map: this.dk[0], roughness: 0.85, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: this.dk[0], emissiveIntensity: 0.18 }); g.userData.m = mb; g.userData.yan = [-1, 1].map(y => { const q = new THREE.Group(), b = new THREE.Mesh(bez, mb); q.add(new THREE.Mesh(direk, mk), new THREE.Mesh(taban, mk), b); q.traverse(o => { o.castShadow = o.isMesh; }); g.add(q); return q; }); g.visible = false; G.add(g); return g; });
    const N = 180, n = new Float32Array((N + 1) * 6), ix = []; for (let i = 0; i < N; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.BufferAttribute(n, 3)); h.setIndex(ix); this.cit = new THREE.Mesh(h, new THREE.MeshBasicMaterial({ color: '#d9a521', transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false })); this.cit.frustumCulled = false; this.cit.visible = false; this.cit.renderOrder = 7; G.add(this.cit); this.o.isle(this.cit); this.o.sahne.add(G); this.hazir = !this.o.hazirla; this.o.hazirla?.(G).catch(h => console.warn('kapılar hazırlanamadı:', h)).then(() => { this.hazir = true; });   // gölgelendiriciler geri sayım sürerken derlenir, ekran donmaz
  }
  _kapilar() {
    const l = this.k.kapilar, son = this.k.g?.P?.kapi.at(-1); this.kapi.forEach((g, i) => { const q = l?.[i]; g.visible = !!q; if (!q || g.userData.q === q) return; g.userData.q = q; const d = q === son ? 1 : 0, m = g.userData.m; if (m.map !== this.dk[d]) m.map = m.emissiveMap = this.dk[d]; const aci = Math.atan2(q.dx, q.dz) + Math.PI, yar = q.gen / 2 + 0.7; g.userData.yan.forEach((e, k) => { const y = k ? 1 : -1, x = q.x - q.dz * yar * y, z = q.z + q.dx * yar * y; e.position.set(x, this.o.zemin(x, z), z); e.rotation.y = aci + (k ? 0 : Math.PI); }); });
  }
  _alan() { const a = this.k.alan, c = this.cit; c.visible = !!a; if (!a || c.userData.a === a.x) return; c.userData.a = a.x; const p = c.geometry.attributes.position, N = p.count / 2 - 1; for (let i = 0; i <= N; i++) { const t = i / N * Math.PI * 2, x = a.x + Math.cos(t) * a.r, z = a.z + Math.sin(t) * a.r, y = this.o.zemin(x, z); p.setXYZ(i * 2, x, y + 0.15, z); p.setXYZ(i * 2 + 1, x, y + 0.75, z); } p.needsUpdate = true; }
  /** Her kare, oda.adim ardından */
  adim(dt) {
    const K = this.k; K.adim(dt); if (this.bekleyen && (this.bekleyen.z -= dt) < 0) { const s = this.bekleyen.s; this.bekleyen = null; if (this.o.acilirMi()) this._sonucAc(s); }
    const c = K.cagri, m = c ? `${c.metin}. ${c.kal}` : ''; if (this.cy !== m) { this.cy = m; this.cagriE.hidden = !c; if (c) this.$('#oyunCagriYazi').textContent = m; } const gz = K.gozKapali; if (this.gz !== gz) { this.gz = gz; this.gozE.hidden = !gz; } if (gz) { const s = K.ust().split('\n')[1]; if (this.gy !== s) this.$('#oyunGoz b').textContent = this.gy = s; }
    if (K.icinde) { if (!this.grup) this._kur(); this.grup.visible = this.hazir; this._kapilar(); this._alan(); } else if (this.grup) { this.grup.visible = false; this.cit.userData.a = null; }
  }
  get hedef() { const h = this.k.hedef; if (!h) return null; if (this.hq !== h.x) { this.hq = h.x; this.hd.v.set(h.x, this.o.zemin(h.x, h.z) + 2.4, h.z); } this.hd.ad = h.ad; return this.hd; }
}
