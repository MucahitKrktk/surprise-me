// Yönetmen: dünyaları yükler, kamerayı yolda yürütür, kapının arkasındaki dünyayı aynı karede çizer
import * as THREE from 'three';
import { Motor } from './motor/motor.js';
import { Dunya } from './motor/dunya.js';
import { TANIM, DIZI } from './tanim.js';
import { SIRA, UZ, BAS, TOPLAM, nerede, yolKur, gecisKur, HIZ } from './rota.js';
import { olayKur } from './olay.js';

const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

const yum = (a, b, x) => {
  const t = kis((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export class Gezi {
  constructor(tuval) {
    this.m = new Motor(tuval);
    this.d = {};
    this.yol = {};
    this.kam = new THREE.PerspectiveCamera(58, 1, 0.1, 3e4);
    this.kam2 = this.kam.clone();
    this.kam2.matrixAutoUpdate = false;
    this.fare = [0, 0];
    this.bak = [0, 0];
    this.olay = {};
    this.ust = null;
    this.fark = 0;
    this.simdi = false;
    this.zaman = 0;
    this.sekil = 1;
  }

  boy(w, h, k) {
    this.w = w;
    this.h = h;
    this.m.boy(w, h, k);
    this.kam.aspect = this.kam2.aspect = w / h;
  }

  async yukle(i) {
    const ad = SIRA[i];
    if (this.d[ad]?.hazir) return;

    if (ad === 'hepsi') {
      if (SIRA.slice(0, 7).some((a) => !this.d[a]?.hazir)) return;
      const d = new Dunya(this.m, TANIM.hepsi);
      d.ek = {};
      d.kumeler = [];
      for (const [a, ...q] of DIZI) {
        d.odunc(this.d[a], ...q);
      }
      d.zeminKur();
      d.insanlar = [
        [-43.2, 0, 13, 0.4],
        [-42.2, 0, 13.6, -1.9],
        [29, 0, 9, 3],
        [80, 0, 12, 2],
        [150, 0, 8, 1],
      ];
      d.insanEkle(this.insan);
      await this.bitti(d);
      return;
    }

    const d = new Dunya(this.m, TANIM[ad]);
    await d.yukle();
    if (!this.insan) {
      this.insan = new Dunya(this.m, { ad: 'insan', no: 0, malzeme: {} });
      await this.insan.yukle();
    }
    d.insanEkle(this.insan);
    this.olay[ad] = olayKur(ad, d, this);
    await this.bitti(d);
  }

  async bitti(d) {
    const ad = d.t.ad;
    this.yol[ad] = yolKur(ad, d.ek);
    if (d.ek.cikis) {
      d.portalKur(d.ek.cikis, this.m.c1.texture);
    }
    d.u.uGun.value.set(0.3, 0.8, 0.2);
    try {
      await this.m.r.compileAsync(d.sahne, this.kam);
    } catch {
      /* sürücü desteklemiyorsa ilk karede derlenir */
    }
    await this.m.isit(d, this.kam);
    d.hazir = true;
    this.d[ad] = d;
  }

  saatOf(d, s) {
    const t = d.t;
    let hedef = s;
    if (this.simdi && t.ad !== 'hepsi') {
      const n = new Date();
      const u = n.getUTCHours() + n.getUTCMinutes() / 60;
      hedef = (((u + t.dilim) % 24) + 24) % 24;
      return [hedef, Math.floor((Date.now() - Date.UTC(n.getUTCFullYear(), 0, 0)) / 864e5)];
    }
    const o = this.olay[t.ad];
    if (o?.saat !== undefined && o.gec > 0.0005) {
      const e = o.gec * o.gec * (3 - 2 * o.gec);
      hedef = s + (o.saat - s) * e;
    }
    return [Math.round(hedef * 200) / 200, undefined];
  }

  // Kameranın o andaki yeri
  yerlestir(ad, u, kam) {
    const q = this.yol[ad].at(u);
    const dik = this.w / this.h < 1;
    kam.position.set(...q.p);
    if (ad === 'hepsi' && dik) {
      const k = 1 + 1.45 * yum(0.8, 3, u);
      kam.position.set(440 + (q.p[0] - 440) * (u > 2 ? 1 : 1), q.p[1] * k, q.p[2] * k);
    }
    const sal = Math.sin(this.zaman * 0.9) * 0.0022;
    const sal2 = Math.sin(this.zaman * 1.31 + 1) * 0.0018;
    const ucta = Math.min(yum(0, 0.35, u) || 1, 1);
    kam.rotation.set(
      -0 + q.pit + sal2 - this.bak[1] * 0.1 * ucta,
      q.yaw + Math.PI + sal - this.bak[0] * 0.16 * ucta,
      0,
      'YXZ',
    );
    let f = q.f;
    if (dik) {
      f = (2 * Math.atan(Math.tan((f * Math.PI) / 360) * 1.34) * 180) / Math.PI;
    }
    kam.fov = Math.min(84, f);
    kam.near = ad === 'rio' ? (u > 2.4 ? 1.2 : 0.2) : ad === 'hepsi' ? 0.4 : 0.1;
    if (ad === 'cin' || ad === 'machu') {
      kam.near = 0.15;
    }
    kam.far = ad === 'rio' ? 4.2e4 : 1.6e4;
    kam.updateProjectionMatrix();
    kam.updateMatrixWorld();
    return q;
  }

  kare(s, dt) {
    this.zaman += dt;
    const [i0, u0] = nerede(s);
    let i = i0;
    let u = u0;
    const L = UZ[i];
    for (const j of [0, 1]) {
      this.bak[j] += (this.fare[j] - this.bak[j]) * Math.min(1, dt * 2.5);
    }
    const ad = SIRA[i];
    const sn = SIRA[i + 1];
    if (!this.d[ad]) return null;
    const A = this.d[ad];
    for (const k in this.olay) {
      this.olay[k]?.kare?.(dt, k === ad);
    }
    const q = this.yerlestir(ad, u, this.kam);
    const B = this.d[sn];
    const ka = this.yol[ad].cikis;
    const [sa, gA] = this.saatOf(A, q.s);
    let ana = A;
    let anaKam = this.kam;
    this.saat = sa;

    if (ka && B && this.yol[sn].giris) {
      const kb = this.yol[sn].giris;
      const g = gecisKur(ka, kb);
      const f = [ka.y[0], ka.y[1]];
      const uzk = (ka.p[0] - this.kam.position.x) * f[0] + (ka.p[2] - this.kam.position.z) * f[1];
      const isik = yum(L - 3.6, L - 2.8, u);
      A.portal.material.uniforms.uA.value = isik;

      if (isik > 0 && uzk > -2) {
        const M = new THREE.Matrix4()
          .makeTranslation(...kb.p)
          .multiply(new THREE.Matrix4().makeRotationY(g.aci))
          .multiply(new THREE.Matrix4().makeTranslation(-ka.p[0], -ka.p[1], -ka.p[2]));
        const k = this.kam2;
        k.fov = this.kam.fov;
        k.near = 0.1;
        k.far = sn === 'rio' ? 4.2e4 : 1.6e4;
        k.updateProjectionMatrix();
        k.matrixWorld.multiplyMatrices(M, this.kam.matrixWorld);
        k.matrix.copy(k.matrixWorld);
        k.matrixWorldInverse.copy(k.matrixWorld).invert();
        k.matrixWorld.decompose(k.position, k.quaternion, k.scale);
        const yb = this.yol[sn].at(0);
        const [sb, gB] = this.saatOf(B, yb.s);
        B.gunAyar(sb, gB);
        B.u.uKes.value.set(kb.y[0], 0, kb.y[1], -(kb.p[0] * kb.y[0] + kb.p[2] * kb.y[1]));

        if (uzk < 0.3) {
          ana = B;
          anaKam = k;
          this.saat = sb;
          i = i0 + 1;
        } else {
          const kt = this.kutu(ka, this.kam);
          if (kt) {
            this.m.dunya(B, k, this.m.c1, this.zaman, { kutu: kt });
          }
          B.u.uKes.value.set(0, 0, 0, 1);
          A.portal.material.uniforms.uT.value = this.m.c1.texture;
          A.portal.material.uniforms.uS.value.set(this.m.W, this.m.H);
        }
      }
    }

    if (ana === A) {
      A.gunAyar(sa, gA);
      A.u.uKes.value.set(0, 0, 0, 1);
    }
    this.m.dunya(ana, anaKam, this.m.c0, this.zaman);
    if (ana !== A) {
      ana.u.uKes.value.set(0, 0, 0, 1);
    }
    const T = s;
    const bR = BAS[7];
    const beyaz = kis(
      Math.max(
        yum(bR - 0.75, bR - 0.06, T) * (1 - yum(bR + 0.02, bR + 0.7, T)),
        yum(TOPLAM - 0.02, TOPLAM, T) * 0,
      ),
    );
    this.beyaz = beyaz;
    const e0 = ana.t.ev ?? 1;
    this.m.bitir({
      dt,
      ev: e0 * (1 + ana.u.uGece.value * (ana.t.geceEv ?? 0.6)),
      zaman: this.zaman,
      beyaz,
      kar: this.karart ?? 0,
    });
    this.i = i;
    this.u = i === i0 ? u : 0;
    this.anaKam = anaKam;
    return ana;
  }

  // Kapının ekranda kapladığı dikdörtgen (piksel). Görünmüyorsa null
  kutu(k, kam) {
    const yan = [-k.y[1], k.y[0]];
    const v = new THREE.Vector3();
    let x0 = 1;
    let x1 = -1;
    let y0 = 1;
    let y1 = -1;
    let arka = 0;

    for (const s of [-1, 1]) {
      for (const y of [0, k.h]) {
        v.set(k.p[0] + (yan[0] * s * k.w) / 2, k.p[1] + y, k.p[2] + (yan[1] * s * k.w) / 2).applyMatrix4(
          kam.matrixWorldInverse,
        );
        if (v.z > -0.12) {
          arka++;
          continue;
        }
        v.applyMatrix4(kam.projectionMatrix);
        x0 = Math.min(x0, v.x);
        x1 = Math.max(x1, v.x);
        y0 = Math.min(y0, v.y);
        y1 = Math.max(y1, v.y);
      }
    }

    const W = this.m.W;
    const H = this.m.H;
    if (arka === 4) return null;
    if (arka) return [0, 0, W, H];
    x0 = kis(x0, -1, 1);
    x1 = kis(x1, -1, 1);
    y0 = kis(y0, -1, 1);
    y1 = kis(y1, -1, 1);
    if (x1 - x0 < 0.002 || y1 - y0 < 0.002) return null;
    const a = Math.max(0, Math.floor((x0 * 0.5 + 0.5) * W) - 2);
    const b = Math.max(0, Math.floor((y0 * 0.5 + 0.5) * H) - 2);
    return [
      a,
      b,
      Math.min(W - a, Math.ceil((x1 - x0) * 0.5 * W) + 5),
      Math.min(H - b, Math.ceil((y1 - y0) * 0.5 * H) + 5),
    ];
  }

  // Dünya noktası → ekran (arkadaysa null)
  izdus(p) {
    const v = new THREE.Vector3(...p).applyMatrix4(this.anaKam.matrixWorldInverse);
    if (v.z > -0.2) return null;
    v.applyMatrix4(this.anaKam.projectionMatrix);
    return [(v.x * 0.5 + 0.5) * this.w, (0.5 - v.y * 0.5) * this.h];
  }
}

export { HIZ, SIRA, UZ, BAS, TOPLAM, nerede };
