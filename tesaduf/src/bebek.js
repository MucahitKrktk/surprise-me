// Apartman sakinleri: eklemli tahta bebekler ve kedi
import * as THREE from 'three';
import { Yapi } from './yapi.js';

const PI = Math.PI;

const parca = (mat, f) => {
  const y = new Yapi();
  f(y);
  return y.bitir(mat);
};

const kap = (r, l) => new THREE.CapsuleGeometry(r, l, 4, 12);

// Tahta bebek: gövde, baş, iki parçalı kollar ve bacaklar
export class Bebek {
  constructor(mat, g) {
    this.g = new THREE.Group();
    const s = g.cocuk ? 0.66 : 1;
    this.olcek = s;
    this.ic = new THREE.Group();
    this.ic.scale.setScalar(s);
    this.g.add(this.ic);
    this.govde = new THREE.Group();
    this.ic.add(this.govde);

    this.govde.add(
      parca(mat, (y) => {
        const w = new THREE.CylinderGeometry(0.17, 0.215, 0.56, 16);
        y.ekle(w, 0, 0.3, 0, g.ust);
        y.kure(0, 0.56, 0, 0.175, g.ust, { olc: [1.12, 0.6, 1] })
          .kure(0, 0.03, 0, 0.215, g.etek ? g.alt : g.ust, { olc: [1, 0.55, 1] })
          .sil(0, 0.6, 0, 0.07, 0.12, g.ten);
        if (g.yelek) {
          y.ekle(
            new THREE.CylinderGeometry(0.18, 0.225, 0.46, 16, 1, true, 0.35, PI * 2 - 0.7),
            0,
            0.3,
            0,
            g.yelek,
          );
        }
        if (g.onluk) {
          y.kutu(0, -0.12, 0.2, 0.3, 0.6, 0.03, g.onluk);
        }
      }),
    );

    this.bas = new THREE.Group();
    this.bas.position.y = 0.72;
    this.govde.add(this.bas);

    this.bas.add(
      parca(mat, (y) => {
        y.kure(0, 0.19, 0, 0.225, g.ten, { olc: [1, 1.08, 1] }).kure(0, 0.16, 0.225, 0.034, g.ten);
        for (const a of [-1, 1]) {
          y.kure(a * 0.082, 0.215, 0.2, 0.024, '#1a1418')
            .kure(a * 0.225, 0.18, 0, 0.045, g.ten)
            .kure(a * 0.13, 0.13, 0.178, 0.035, '#e88a78', { olc: [1, 0.7, 0.4] });
        }

        if (g.yazma) {
          y.kure(0, 0.215, -0.02, 0.25, g.yazma, { olc: [1.03, 1.05, 0.98] });
          y.l.pop();
          const q = new THREE.SphereGeometry(0.248, 18, 14, 0, PI * 2, 0, 1.45);
          q.rotateX(-0.62);
          y.ekle(q, 0, 0.2, -0.01, g.yazma);
          y.kure(0, 0.1, -0.2, 0.09, g.yazma);
        } else if (g.kel) {
          const q = new THREE.TorusGeometry(0.2, 0.05, 8, 20, PI * 1.15);
          q.rotateX(PI / 2);
          q.rotateY(PI * 0.075);
          y.ekle(q, 0, 0.18, -0.03, g.sac);
        } else {
          const q = new THREE.SphereGeometry(0.248, 18, 14, 0, PI * 2, 0, 1.5);
          q.rotateX(-0.55);
          y.ekle(q, 0, 0.21, -0.01, g.sac);

          y.kure(0, 0.38, 0.11, 0.11, g.sac, { olc: [1.5, 0.5, 0.9] });
          if (g.uzunsac) {
            y.kutu(0, -0.14, -0.13, 0.4, 0.42, 0.16, g.sac, { yay: 0.07 });
          }
          if (g.topuz) {
            y.kure(0, 0.46, -0.1, 0.1, g.sac);
          }

          if (g.dagini) {
            for (let i = 0; i < 7; i++) {
              y.kure(
                Math.sin(i * 0.9) * 0.18,
                0.38 + (i % 2) * 0.05,
                Math.cos(i * 0.9) * 0.12 - 0.02,
                0.075,
                g.sac,
              );
            }
          }
        }

        if (g.biyik) {
          y.kutu(0, 0.105, 0.222, 0.15, 0.04, 0.04, g.sac);
        }
        if (g.sakal) {
          y.kure(0, 0.075, 0.05, 0.19, g.sac, { olc: [1, 0.62, 0.98] });
        }
        if (g.gozluk) {
          for (const a of [-1, 1]) {
            y.ekle(new THREE.TorusGeometry(0.058, 0.011, 6, 16), a * 0.085, 0.215, 0.222, '#2a2430');
          }
        }
      }),
    );

    const uzuv = (r, l1, l2, r1, r2, uc) => {
      const a = new THREE.Group();
      const b = new THREE.Group();
      a.add(parca(mat, (y) => y.ekle(kap(r, l1 - r), 0, -l1 / 2, 0, r1)));
      b.position.y = -l1;
      b.add(
        parca(mat, (y) => {
          y.ekle(kap(r * 0.92, l2 - r), 0, -l2 / 2, 0, r2);
          uc(y, l2);
        }),
      );
      a.add(b);
      return [a, b];
    };

    this.kol = [-1, 1].map((s) => {
      const k = uzuv(0.058, 0.27, 0.25, g.ust, g.ust, (y, l) => y.kure(0, -l - 0.03, 0, 0.062, g.ten));
      k[0].position.set(s * 0.215, 0.56, 0);
      this.govde.add(k[0]);
      return k;
    });
    this.bacak = [-1, 1].map((s) => {
      const k = uzuv(g.etek ? 0.07 : 0.08, 0.34, 0.33, g.alt, g.etek ? g.ten : g.alt, (y, l) =>
        y.kutu(0, -l - 0.08, 0.05, 0.12, 0.09, 0.24, '#2b2226', { yay: 0.04 }),
      );
      k[0].position.set(s * 0.1, 0.02, 0);
      this.govde.add(k[0]);
      return k;
    });
    if (g.etek) {
      this.etek = parca(mat, (y) =>
        y.ekle(new THREE.CylinderGeometry(0.2, 0.3, 0.46, 18), 0, -0.2, 0, g.alt),
      );
      this.govde.add(this.etek);
    }
    this.elde = {};
    const el = (ad, f, k = 1) => {
      const m = parca(mat, f);
      m.visible = false;
      m.position.y = -0.28;
      this.kol[k][1].add(m);
      this.elde[ad] = m;
    };
    el('mum', (y) =>
      y
        .sil(0, -0.02, 0.05, 0.028, 0.17, '#fffbe8', { rx: 0 })
        .kure(0, 0.2, 0.05, 0.035, '#ffd27a', { olc: [0.8, 1.7, 0.8], isik: 6 }),
    );
    el('kitap', (y) =>
      y
        .kutu(-0.2, -0.02, 0.04, 0.34, 0.03, 0.24, '#b3402c')
        .kutu(-0.2, 0.01, 0.04, 0.31, 0.02, 0.21, '#fffdf4', { keskin: true }),
    );
    el('supurge', (y) =>
      y.sil(0, -0.78, 0.05, 0.018, 1.2, '#c79257').kutu(0, -0.92, 0.05, 0.3, 0.2, 0.09, '#e2b04a'),
    );
    el('telefon', (y) => y.kutu(0, -0.05, 0.02, 0.05, 0.17, 0.03, '#22252c'));
    this.p = {};
  }

  // Duruşa yumuşak geç. y0: kalça yüksekliği
  durus(poz, h, t, faz, dt, yurudu) {
    const S = Math.sin;
    const z = t + faz * 7;

    const o = {
      y: 0.75,
      rx: 0,
      rz: 0,
      bx: 0,
      by: S(z * 0.4) * 0.18,
      bz: 0,
      k: [
        [0.05, 0.1, -0.12],
        [0.05, 0.1, 0.12],
      ],
      b: [
        [0, 0],
        [0, 0],
      ],
      e: null,
    };

    const otur = () => {
      o.y = h + 0.12;
      o.b = [
        [-1.5, 1.45],
        [-1.5, 1.45],
      ];
      o.k = [
        [-0.55, -0.7, -0.05],
        [-0.55, -0.7, 0.05],
      ];
    };

    switch (poz) {
      case 'yuru': {
        const a = yurudu * 3.6;
        o.b = [
          [S(a) * 0.62, Math.max(0, -S(a + 0.7)) * 0.9],
          [-S(a) * 0.62, Math.max(0, S(a + 0.7)) * 0.9],
        ];
        o.k = [
          [-S(a) * 0.5, -0.35, -0.08],
          [S(a) * 0.5, -0.35, 0.08],
        ];
        o.y = 0.75 + Math.abs(S(a)) * 0.035;
        o.by = 0;
        break;
      }
      case 'oturur':
        otur();
        break;
      case 'uyuklar':
        otur();
        o.bx = 0.45 + S(z * 0.9) * 0.06;
        o.by = 0.2;
        o.k = [
          [-0.35, -0.9, 0.2],
          [-0.35, -0.9, -0.2],
        ];
        break;
      case 'okur':
      case 'okur2':
        if (poz === 'okur') {
          otur();
        }
        o.k = [
          [-0.75, -0.95, 0.2],
          [-0.75, -0.95, -0.2],
        ];
        o.bx = 0.35;
        o.by = S(z * 0.7) * 0.12;
        o.e = 'kitap';
        break;
      case 'telefon':
        otur();
        o.k = [
          [-0.5, -0.6, 0],
          [-0.5, -2.25, 0.5],
        ];
        o.bz = -0.18;
        o.by = S(z * 0.6) * 0.3;
        o.e = 'telefon';
        break;
      case 'yazar':
      case 'yazar2':
        if (h) {
          otur();
        }
        {
          const v = S(z * 13) > 0 ? 1 : 0;
          o.k = [
            [-0.95 - v * 0.08, -0.5, 0.12],
            [-0.95 - (1 - v) * 0.08, -0.5, -0.12],
          ];
        }
        o.bx = 0.25;
        if (poz === 'yazar2') {
          o.k = [
            [0.05, 0.1, -0.1],
            [-1.5 + S(z * 5) * 0.07, -0.4, 0],
          ];
        }
        break;
      case 'piyano':
        otur();
        o.k = [
          [-1.0 + S(z * 5.2) * 0.1, -0.45, -0.1 + S(z * 1.3) * 0.16],
          [-1.0 + S(z * 5.2 + 2) * 0.1, -0.45, 0.1 + S(z * 1.3) * 0.16],
        ];
        o.bx = 0.18 + S(z * 1.3) * 0.1;
        o.rz = S(z * 1.3) * 0.05;
        break;
      case 'calisir':
        o.k = [
          [-0.9 + S(z * 3.1) * 0.15, -0.6, 0.05],
          [-0.9 + S(z * 3.1 + 1.7) * 0.18, -0.6, -0.05],
        ];
        o.bx = 0.28;
        break;
      case 'supurur':
        o.k = [
          [-0.75 + S(z * 2.4) * 0.22, -0.55, 0.35],
          [-0.55 + S(z * 2.4) * 0.22, -0.35, -0.1],
        ];
        o.rz = S(z * 2.4) * 0.05;
        o.bx = 0.3;
        o.e = 'supurge';
        break;
      case 'bakar':
        o.k = [
          [0.25, -0.25, 0.1],
          [0.25, -0.25, -0.1],
        ];
        o.bx = -0.12;
        break;
      case 'sarilir':
        o.k = [
          [-1.35, -0.55, 0.35],
          [-1.35, -0.55, -0.35],
        ];
        o.bz = 0.2;
        o.bx = 0.15;
        break;
      case 'el':
        o.k = [
          [0.05, 0.1, -0.12],
          [-2.7, -0.3 + S(z * 9) * 0.35, 0.35],
        ];
        o.by = 0;
        break;
      case 'mum':
        o.k = [
          [0.05, 0.1, -0.12],
          [-0.95, -0.55, 0],
        ];
        o.e = 'mum';
        break;
      case 'yatar':
        o.y = h + 0.14;
        o.rx = -PI / 2;
        o.bx = 0.1;
        o.by = 0.25;
        o.k = [
          [0, 0.05, -0.1],
          [-0.2, -1.4, 0.1],
        ];
        break;
      case 'yerde':
        o.y = 0.15;
        o.rx = PI / 2;
        o.bx = -0.5;
        o.by = 0.3;
        o.k = [
          [-2.4, -1.2, 0.1],
          [-2.4, -1.2, -0.1],
        ];
        o.b = [
          [0, 0.5 + S(z * 1.7) * 0.45],
          [0, 0.5 + S(z * 1.7 + 2) * 0.45],
        ];
        break;
      default:
        break;
    }

    const k = 1 - Math.exp(-dt * 9);
    const P = this.p;
    const L = (a, v) => (P[a] = P[a] === undefined ? v : P[a] + (v - P[a]) * k);

    const s = this.olcek;
    this.ic.position.y =
      poz === 'yatar' || poz === 'yerde' || o.b[0][0] < -1.2 ? L('y', o.y) : L('y', o.y * s);
    const nef = S(z * 1.6) * 0.012;
    this.govde.rotation.set(L('rx', o.rx), 0, L('rz', o.rz));
    this.govde.scale.y = 1 + nef;
    this.bas.rotation.set(L('bx', o.bx), L('by', o.by), L('bz', o.bz));
    for (const i of [0, 1]) {
      this.kol[i][0].rotation.set(L(`k${i}a`, o.k[i][0]), 0, L(`k${i}c`, o.k[i][2]));
      this.kol[i][1].rotation.x = L(`k${i}b`, o.k[i][1]);
      this.bacak[i][0].rotation.x = L(`b${i}a`, o.b[i][0]);
      this.bacak[i][1].rotation.x = L(`b${i}b`, o.b[i][1]);
    }
    if (this.etek) {
      this.etek.rotation.x = L('b0a', o.b[0][0]) * 0.62;
      this.etek.position.z = -Math.min(0, this.etek.rotation.x) * 0.14;
    }
    for (const [a, m] of Object.entries(this.elde)) {
      m.visible = a === o.e;
    }
  }
}

export class Kedi {
  constructor(mat) {
    this.g = new THREE.Group();
    const K = '#17151c';
    const B = '#f7f1e6';
    this.govde = new THREE.Group();
    this.g.add(this.govde);
    this.govde.add(
      parca(mat, (y) =>
        y.ekle(kap(0.12, 0.26), 0, 0, -0.02, K, { rx: PI / 2 }).kure(0, -0.04, 0.17, 0.09, B),
      ),
    );
    this.bas = new THREE.Group();
    this.bas.position.set(0, 0.12, 0.24);
    this.govde.add(this.bas);

    this.bas.add(
      parca(mat, (y) => {
        y.kure(0, 0.05, 0, 0.125, K).kure(0, 0.015, 0.09, 0.055, B).kure(0, 0.035, 0.145, 0.014, '#e88a8a');
        for (const a of [-1, 1]) {
          y.ekle(new THREE.ConeGeometry(0.05, 0.1, 4), a * 0.075, 0.17, 0, K)
            .kure(a * 0.05, 0.07, 0.108, 0.022, '#f2c230')
            .kure(a * 0.05, 0.07, 0.126, 0.011, '#111');
        }
      }),
    );

    this.bacak = [
      [-1, 1],
      [1, 1],
      [-1, -1],
      [1, -1],
    ].map(([a, b]) => {
      const m = parca(mat, (y) => y.ekle(kap(0.035, 0.12), 0, -0.07, 0, K).kure(0, -0.15, 0.015, 0.042, B));
      m.position.set(a * 0.07, -0.05, b * 0.14);
      this.govde.add(m);
      return m;
    });

    this.kuyruk = [];
    let u = new THREE.Group();
    u.position.set(0, 0.04, -0.24);
    this.govde.add(u);
    for (let i = 0; i < 4; i++) {
      u.add(parca(mat, (y) => y.ekle(kap(0.026, 0.09), 0, 0.055, 0, i === 3 ? B : K)));
      this.kuyruk.push(u);
      const n = new THREE.Group();
      n.position.y = 0.11;
      u.add(n);
      u = n;
    }
    this.g.scale.setScalar(1.15);
  }

  durus(poz, t, dt, yurudu) {
    const S = Math.sin;
    const yat = poz === 'yat';
    const otur = poz === 'otur';
    const a = yurudu * 9;

    const k = 1 - Math.exp(-dt * 8);
    const P = (this.p ??= { y: 0.24, rx: 0 });
    P.y += ((yat ? 0.12 : otur ? 0.24 : 0.24) - P.y) * k;
    P.rx += ((otur ? -0.62 : 0) - P.rx) * k;
    this.govde.position.y = P.y;
    this.govde.rotation.x = P.rx;
    this.bas.rotation.set(-P.rx + (yat ? 0.25 : 0) + S(t * 0.5) * 0.06, S(t * 0.31) * 0.5, 0);

    this.bacak.forEach((b, i) => {
      b.rotation.x =
        poz === 'yuru'
          ? S(a + (i % 3 ? PI : 0)) * 0.7
          : yat
            ? i < 2
              ? -1.4
              : 1.4
            : otur
              ? i < 2
                ? 0.55
                : -0.9
              : 0;
    });

    this.kuyruk.forEach((q, i) => {
      q.rotation.set(
        i === 0 ? (yat ? -1.4 : -0.7) : 0.18 + S(t * 1.1 + i) * 0.16,
        0,
        S(t * 1.4 - i * 0.7) * 0.3,
      );
    });
  }
}
