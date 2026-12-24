// Ayçiçeği dünyası: altın açıyla dizilen çekirdekler
import * as THREE from 'three';
import { Dunya, rastgele } from './ortak.js';
import { kar, yumusak } from '../yolculuk.js';

export const ALTIN_ACI = 180 * (3 - Math.sqrt(5)); // 137,5077…°
const N = 1100;
const C = 0.128;

function cekirdekGeo() {
  const g = new THREE.SphereGeometry(1, 14, 12);
  const p = g.attributes.position;
  const renk = [];

  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i);
    const y = p.getY(i);
    let z = p.getZ(i);
    // Damla biçimi: ucu sivri, yanları basık
    const u = (z + 1) / 2;
    const k = 1 - 0.62 * Math.pow(u, 2.2);
    x *= k;
    p.setXYZ(i, x * 0.72, y * k * 0.5, z);
    const cizgi = Math.pow(Math.abs(Math.cos(Math.atan2(y, x) * 3)), 6);
    const v = 0.62 + 0.5 * cizgi * (0.3 + u);
    renk.push(v, v, v);
  }

  g.setAttribute('color', new THREE.Float32BufferAttribute(renk, 3));
  g.computeVertexNormals();
  return g;
}

function tacGeo(boy, en, kivrim) {
  const g = new THREE.PlaneGeometry(1, 1, 8, 22);
  const p = g.attributes.position;
  const renk = [];
  const dip = new THREE.Color('#f07c00');
  const uc = new THREE.Color('#ffc800');
  const c = new THREE.Color();

  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const u = p.getY(i) + 0.5;
    const w = Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.13)), 0.75) * (1 - Math.pow(u, 9));
    const damar = Math.cos(x * 26) * 0.012;
    p.setXYZ(
      i,
      x * en * w,
      u * boy,
      x * x * en * 1.1 * w + Math.sin(u * 2.4) * kivrim - u * u * kivrim * 1.5 + damar,
    );
    c.copy(dip)
      .lerp(uc, yumusak(0, 0.62, u))
      .multiplyScalar(1 - 0.1 * Math.pow(Math.abs(Math.sin(x * 13)), 8));
    renk.push(c.r, c.g, c.b);
  }

  g.setAttribute('color', new THREE.Float32BufferAttribute(renk, 3));
  g.computeVertexNormals();
  return g;
}

export class Aycicegi extends Dunya {
  constructor() {
    super({ fov: 36, ton: 0, kenar: '#fff3b0', dalga: 0.05 });
    const gok = new THREE.Color('#ffd23e');
    this.sahne.background = gok;
    this.gunes = new THREE.DirectionalLight('#fff0cf', 3.1);
    this.gunes.position.set(-5, 6.5, 8);
    this.gunes.castShadow = true;
    this.gunes.shadow.mapSize.set(2048, 2048);
    Object.assign(this.gunes.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 26 });
    this.gunes.shadow.bias = -0.0006;
    this.gunes.shadow.normalBias = 0.02;
    this.gunes.shadow.radius = 5;
    this.sahne.add(this.gunes, new THREE.HemisphereLight('#fff3c4', '#d9640a', 1.5));

    this.bas = new THREE.Group();
    this.sahne.add(this.bas);
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 });
    this.cekirdek = new THREE.InstancedMesh(cekirdekGeo(), mat, N);
    this.cekirdek.castShadow = this.cekirdek.receiveShadow = true;
    this.cekirdek.frustumCulled = false;
    const r = rastgele(5);
    const renkler = ['#c9d24a', '#e9b21f', '#d9760f', '#8a3a0c', '#4a1c10', '#2b1110'].map(
      (h) => new THREE.Color(h),
    );
    const c = new THREE.Color();
    for (let i = 0; i < N; i++) {
      const u = Math.sqrt(i / N) * (renkler.length - 1);
      const k = Math.min(renkler.length - 2, Math.floor(u));
      c.copy(renkler[k])
        .lerp(renkler[k + 1], u - k)
        .multiplyScalar(0.88 + r() * 0.24);
      this.cekirdek.setColorAt(i, c);
    }
    this.bas.add(this.cekirdek);

    const RD = C * Math.sqrt(N);
    const taban = new THREE.Mesh(
      new THREE.SphereGeometry(RD * 1.03, 64, 24),
      new THREE.MeshStandardMaterial({ color: '#3a1a0a', roughness: 1 }),
    );
    taban.scale.z = 0.19;
    taban.position.z = -1.16;
    taban.receiveShadow = true;
    this.bas.add(taban);

    const tacMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.7,
      side: THREE.DoubleSide,
    });
    this.taclar = [];

    [
      [34, 2.9, 1.15, 0.32, -0.42, 0],
      [34, 3.25, 1.2, 0.18, -0.62, 0.5],
      [21, 3.5, 1.25, 0.05, -0.8, 0.25],
    ].forEach(([adet, boy, en, kiv, z, kay], h) => {
      const m = new THREE.InstancedMesh(tacGeo(boy, en, kiv), tacMat, adet);
      m.castShadow = m.receiveShadow = true;
      m.frustumCulled = false;
      m.userData = {
        adet,
        z,
        kay,
        h,
        sap: Array.from({ length: adet }, () => [r() - 0.5, r() - 0.5, r() - 0.5]),
      };
      this.bas.add(m);
      this.taclar.push(m);
    });

    this.aci = 90;
    this.hedefAci = 90;
    this.elle = null; // ziyaretçi sürgüyü tutarsa burası dolar
    this.cizilen = null;
    this._o = new THREE.Object3D();
    this.fareD = new THREE.Vector2();
    this.tacDiz(0);
  }

  tacDiz(t) {
    const o = this._o;
    const RD = C * Math.sqrt(N);

    for (const m of this.taclar) {
      const { adet, z, kay, sap, h } = m.userData;

      for (let i = 0; i < adet; i++) {
        const s = sap[i];
        const a = ((i + kay + s[0] * 0.35) / adet) * Math.PI * 2;
        o.position.set(Math.cos(a) * RD * 0.9, Math.sin(a) * RD * 0.9, z + s[2] * 0.08);
        o.rotation.set(0, 0, a - Math.PI / 2 + s[1] * 0.1);
        o.rotateX(0.14 + s[2] * 0.3 - h * 0.1 + Math.sin(t * 1.1 + a * 3 + h) * 0.035);
        const k = 0.9 + s[1] * 0.24;
        o.scale.set(k, k, k);
        o.updateMatrix();
        m.setMatrixAt(i, o.matrix);
      }

      m.instanceMatrix.needsUpdate = true;
    }
  }

  diz() {
    const o = this._o;
    const a = (this.aci * Math.PI) / 180;
    const RD = C * Math.sqrt(N);

    for (let i = 0; i < N; i++) {
      const r = C * Math.sqrt(i + 0.5);
      const f = i * a;
      const u = r / RD;
      const x = Math.cos(f) * r;
      const y = Math.sin(f) * r;
      const z = -0.62 * u * u + 0.22 * Math.sin(u * Math.PI) - 0.12;
      const b = kar(0.085, 0.15, yumusak(0.1, 0.75, u));
      o.position.set(x, y, z);
      o.rotation.set(0, 0, f);
      o.rotateY(u * 0.62 - 0.12);
      o.scale.set(b * 0.95, b * 1.08, b * kar(1.5, 1.75, u));
      o.updateMatrix();
      this.cekirdek.setMatrixAt(i, o.matrix);
    }

    this.cekirdek.instanceMatrix.needsUpdate = true;
    this.cizilen = this.aci;
  }

  guncelle({ t, dt, p, gir, cik, fare }) {
    // Yanlış açılardan altın açıya: çekirdekler gözünün önünde yerini bulur.
    const yol = [
      [0, 90],
      [0.16, 120],
      [0.26, 144.2],
      [0.36, ALTIN_ACI],
      [1, ALTIN_ACI],
    ];
    let h = ALTIN_ACI;
    for (let i = 0; i < yol.length - 1; i++) {
      if (p >= yol[i][0] && p <= yol[i + 1][0]) {
        h = kar(yol[i][1], yol[i + 1][1], yumusak(yol[i][0], yol[i + 1][0], p));
      }
    }
    this.hedefAci = this.elle ?? h;
    const fark = this.hedefAci - this.aci;
    this.aci = Math.abs(fark) < 0.0004 ? this.hedefAci : this.aci + fark * (1 - Math.exp(-dt * 7));
    if (p > 0.92) {
      this.elle = null;
    }
    if (this.cizilen !== this.aci) {
      this.diz();
    }
    this.tacDiz(t);

    this.fareD.lerp(fare, 1 - Math.exp(-dt * 3));
    const a = yumusak(0, 0.4, p);
    const b = yumusak(0.76, 1, p);
    // Yüzünü fareye, yani "güneşe" döner.
    this.bas.rotation.set(
      -this.fareD.y * 0.3 * (1 - b),
      this.fareD.x * 0.36 * (1 - b),
      t * 0.02 * 0 + p * 0.5,
    );
    const uzak = kar(kar(10.5, 20.5, a), 3.4, b) - 1.1 * yumusak(0, 0.7, cik) + (1 - yumusak(0, 1, gir)) * 4;
    const eg = kar(1.02, 0.06, a) * (1 - b);
    this.kamera.position.set(kar(-1.6, 0, a), -Math.sin(eg) * uzak, Math.cos(eg) * uzak);
    this.kamera.lookAt(kar(-0.6, 0, a) * (1 - b), kar(2.1, 0, a), kar(0.5, 0, a));
  }

  kapi() {
    this.bas.updateMatrixWorld();
    const v = new THREE.Vector3(0, 0, 0.0).applyMatrix4(this.bas.matrixWorld);
    return this.noktaEkranda(v, 0.075);
  }
}
