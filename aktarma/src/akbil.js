// Akbil: turuncu tekir, kırmızı fular. Oturur, bakınır, araçtan araca atlar.
import * as THREE from 'three';
import { Kalip, ag, V3 } from './sehir/malzeme.js';
import { kis, ara, kar } from './harita.js';

const TUR = '#ef8a2b';
const KOY = '#c8641a';
const AK = '#fff3e0';
const PEM = '#f29a8c';

const son = (a, b, k) => a + (b - a) * k;

export class Akbil {
  constructor() {
    const g = (this.g = new THREE.Group());
    const G = (...c) => {
      const q = new THREE.Group();
      c.forEach((x) => q.add(x));
      return q;
    };
    const k = () => new Kalip();

    this.govde = G(
      ag(
        k()
          .kure(TUR, 0, 0, 0.5, 0.56, 0.54, 0.95)
          .kure(AK, 0, -0.2, 0.72, 0.42, 0.38, 0.62)
          .kure(TUR, 0, -0.02, -0.12, 0.62, 0.58, 0.62)
          .kure(KOY, 0, 0.42, 0.2, 0.36, 0.16, 0.09)
          .kure(KOY, 0, 0.45, 0.5, 0.38, 0.14, 0.09)
          .kure(KOY, 0, 0.41, 0.8, 0.34, 0.16, 0.09),
      ),
    );

    this.govde.position.set(0, 0.6, -0.45);
    g.add(this.govde);
    // Kafa
    const kf = k()
      .kure(TUR, 0, 0, 0, 0.66, 0.58, 0.58)
      .kure(AK, 0, -0.18, 0.4, 0.34, 0.24, 0.26)
      .kure(PEM, 0, -0.06, 0.65, 0.085, 0.06, 0.05)
      .kure(KOY, 0, 0.5, 0.22, 0.07, 0.09, 0.26)
      .kure(KOY, 0.2, 0.46, 0.22, 0.06, 0.09, 0.22)
      .kure(KOY, -0.2, 0.46, 0.22, 0.06, 0.09, 0.22)
      .kure(KOY, 0.6, -0.02, 0.12, 0.09, 0.05, 0.2)
      .kure(KOY, -0.6, -0.02, 0.12, 0.09, 0.05, 0.2);
    for (const s of [-1, 1]) {
      for (const [a, b] of [
        [-0.16, 0.05],
        [-0.22, -0.08],
      ]) {
        kf.cizgi('#ffffff', V3(s * 0.26, a, 0.55), V3(s * 0.95, a + b, 0.42), 0.014);
      }
    }
    this.kafa = G(ag(kf));
    this.kulak = [-1, 1].map((s) => {
      const m = G(
        ag(k().koni(TUR, 0, 0.24, 0, 0.27, 0.56, {}, 4).koni(PEM, 0, 0.2, 0.09, 0.16, 0.38, {}, 4)),
      );
      m.position.set(s * 0.38, 0.38, 0.02);
      m.rotation.z = -s * 0.28;
      this.kafa.add(m);
      return m;
    });

    this.goz = [-1, 1].map((s) => {
      const m = G(
        ag(
          k()
            .kure('#1d2a1e', 0, 0, 0, 0.115, 0.15, 0.06)
            .kure('#7fc65a', 0, 0, -0.012, 0.145, 0.175, 0.055)
            .kure('#ffffff', 0.035, 0.06, 0.05, 0.035, 0.035, 0.02, { isik: 0.6 }),
          undefined,
          false,
        ),
      );

      m.position.set(s * 0.245, 0.06, 0.52);
      m.rotation.y = s * 0.36;
      this.kafa.add(m);
      return m;
    });

    this.govde.add(this.kafa);
    this.kafa.position.set(0, 0.42, 1.28);

    this.fular = G(
      ag(
        k()
          .silindir('#d3222e', 0, 0, 0, 0.44, 0.5, 0.22, { rx: 0.5 }, 18)
          .koni('#d3222e', 0, -0.32, 0.42, 0.36, 0.55, { rx: 2.9 }, 4)
          .kure('#f0c23a', 0, -0.12, 0.52, 0.12),
      ),
    );
    this.fular.position.set(0, 0.16, 1.1);
    this.govde.add(this.fular);

    const bac = (h, r, on) => {
      const p = G(
        ag(
          k()
            .silindir(TUR, 0, -h / 2, 0, r * 0.86, r, h, {}, 10)
            .kure(AK, 0, -h, 0.08, r * 1.12, r * 0.74, r * 1.5)
            .silindir(KOY, 0, -h * 0.42, 0, r * 0.97, r * 1.0, 0.09, {}, 10),
        ),
      );
      return p;
    };

    this.on = [-1, 1].map((s) => {
      const p = bac(1.22, 0.17);
      p.position.set(s * 0.26, -0.12, 0.98);
      this.govde.add(p);
      return p;
    });
    this.arka = [-1, 1].map((s) => {
      const p = G(ag(k().kure(TUR, 0, -0.04, 0.1, 0.24, 0.38, 0.46)), bac(0.62, 0.17));
      p.position.set(s * 0.42, -0.12, -0.05);
      this.govde.add(p);
      return p;
    });

    this.kuyruk = [];
    let ust = this.govde;
    for (let j = 0; j < 9; j++) {
      const p = G(
        ag(k().kure(j > 6 ? AK : j % 2 ? KOY : TUR, 0, 0, -0.13, 0.165 - j * 0.006, 0.165 - j * 0.006, 0.21)),
      );
      p.position.set(0, j ? 0 : 0.05, j ? -0.24 : -0.62);
      ust.add(p);
      this.kuyruk.push(p);
      ust = p;
    }

    this.h = 0;
    this.kirp = 0;
    this.bekle = 2;
    this.sev = 0;
    this.kafaY = 0;
    this.yonu = 0;
    this.sars = 0;
  }

  miyav() {
    this.sev = 1;
  }

  guncel(y, t, dt, kam) {
    const ho = y.hava ? kis(Math.min(y.q, 1 - y.q) * 7) : 0;
    this.h = ho;
    const h = ho;
    const q = y.q ?? 0;
    const f = 1 - Math.exp(-dt * 9);
    const c = Math.PI / 180;

    const ka0 = Math.atan2(kam.x - y.x, kam.z - y.z);
    let sa = y.yon - ka0;
    sa = Math.atan2(Math.sin(sa), Math.cos(sa));
    const otur = ka0 + kis(sa, -0.75, 0.75);
    let d = (y.hava ? y.yon : otur) - this.yonu;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    this.yonu += d * (1 - Math.exp(-dt * (y.hava ? 14 : 5)));
    this.g.position.set(y.x, y.y, y.z);
    this.g.rotation.y = this.yonu;

    const nef = Math.sin(t * 2.1) * 0.012;
    this.g.scale.setScalar(1.62);

    const egim = son(-58, kar(-34, 30, q), h) * c;
    this.govde.rotation.x = egim;
    this.govde.position.y = son(0.62, 0.78, h);
    this.govde.scale.set(1 + nef, 1 + nef, 1 + h * 0.14);

    // ön ve arka bacaklar
    this.on.forEach((b, i) => {
      b.rotation.x = son(-egim, kar(-1.75, -0.7, q) + i * 0.16, h);
      b.scale.y = son(1.08, 0.92, h);
    });
    this.arka.forEach((b, i) => {
      b.rotation.x = son(-egim - 0.12, kar(1.25, -0.9, q) + i * 0.18, h);
      b.scale.y = son(0.76, 1.25, h);
    });

    // kafa kameraya bakar
    const ha = Math.atan2(kam.x - y.x, kam.z - y.z);
    let ky = ha - this.yonu;
    ky = Math.atan2(Math.sin(ky), Math.cos(ky));
    ky = kis(ky, -1.25, 1.25) * (1 - h * 0.8) * (0.72 + 0.28 * Math.sin(t * 0.37));
    this.kafaY += (ky - this.kafaY) * (1 - Math.exp(-dt * 3.5));

    this.kafa.rotation.set(-egim * (1 - h * 0.35) - 0.04 + this.sev * -0.18, 0, 0);
    this.kafa.rotateY(this.kafaY);
    this.kafa.rotateZ(Math.sin(t * 0.7) * 0.05 + this.sev * Math.sin(t * 9) * 0.08);
    this.fular.rotation.x = -egim * 0.45 + Math.sin(t * 3) * 0.03;

    this.sev = Math.max(0, this.sev - dt * 0.7);
    this.bekle -= dt;
    if (this.bekle < 0) {
      this.kirp = 1;
      this.bekle = 1.8 + Math.random() * 3.6;
    }
    this.kirp = Math.max(0, this.kirp - dt * 6);
    const ka = Math.max(1 - Math.sin(this.kirp * Math.PI), 0.07) * (1 - this.sev * 0.55);
    this.goz.forEach((m) => m.scale.set(1, Math.max(0.07, ka), 1));

    this.kulak.forEach((m, i) => {
      m.rotation.x = h * -0.5 + Math.max(0, Math.sin(t * 0.9 + i * 2.4) - 0.96) * 9 * Math.sin(t * 40);
    });

    this.kuyruk.forEach((m, j) => {
      if (j === 0) {
        m.rotation.set(son(-egim - 0.1, -0.2, h), Math.sin(t * 1.3) * 0.3 * (1 - h), 0);
      } else {
        m.rotation.set(
          son(0.13 + j * 0.03, Math.sin(t * 6 - j * 0.6) * 0.1 - 0.05, h),
          Math.sin(t * 1.3 - j * 0.55) * 0.2 * (1 - h) + (1 - h) * 0.12,
          0,
        );
      }
    });
  }
}
