// Araçlar: +z ön. Tavanları harita.js'teki "tavan" yüksekliğinde, Akbil orada oturur.
import * as THREE from 'three';
import { YOL, HATLAR, aracYeri } from './harita.js';
import { Kalip, DUZ, ag, rs } from './sehir/malzeme.js';

const CAM = '#33454f';
const TEN = ['#e8b48c', '#c98f68', '#f1c9a5', '#a87350'];
const GIY = ['#d8432f', '#2f6fb8', '#f0b429', '#2f8f5b', '#f4efe6', '#e87aa4'];

const baslar = (k, x, y, L, n) => {
  for (let j = 0; j < n; j++) {
    for (const s of [-1, 1]) {
      if (rs() < 0.7) {
        const z = -L / 2 + ((j + 0.5) / n) * L;
        k.top(TEN[Math.floor(rs() * 4)], s * (x - 0.1), y, z, 0.16, 0.26, 0.24).kutu(
          GIY[Math.floor(rs() * 6)],
          s * (x - 0.1),
          y - 0.42,
          z,
          0.3,
          0.36,
          0.5,
        );
      }
    }
  }
};

function vagon({
  L,
  W = 2.9,
  T,
  alt = 0.75,
  renk,
  serit,
  tavanR = '#e9ecec',
  cat = 0.45,
  on = 0,
  arka = 0,
  teker = false,
  kapi = 2,
  kas = 0,
}) {
  const k = new Kalip();
  const g = T - 0.12 - alt;
  const p = alt + g * 0.62;
  const ph = g * 0.36;
  k.yumusak(renk, 0, alt + g / 2, 0, W, g, L - 0.12, cat).kutu(
    tavanR,
    0,
    T - 0.09,
    0,
    W * 0.8,
    0.18,
    L * 0.94,
  );
  if (serit) {
    k.kutu(serit, 0, alt + g * 0.22, 0, W + 0.05, g * 0.14, L - cat * 2);
  }
  k.kutu(CAM, 0, p, 0, W + 0.04, ph, L - 1, { isik: -0.95 });
  baslar(k, W / 2 + 0.05, p - 0.12, L - 1.4, Math.round(L / 1.5));
  const n = Math.round(L / 2.4);
  for (let j = 1; j < n; j++) {
    k.kutu(renk, 0, p, -L / 2 + (j / n) * L, W + 0.08, ph, 0.14);
  }
  for (let j = 0; j < kapi; j++) {
    const z = ((j + 0.5) / kapi - 0.5) * L;
    k.kutu(kas || '#dfe5e6', 0, alt + g * 0.46, z, W + 0.1, g * 0.8, 1.3)
      .kutu(CAM, 0, p - 0.05, z, W + 0.14, ph * 1.05, 1.0, { isik: -0.95 })
      .kutu('#39434a', 0, alt + g * 0.46, z, W + 0.16, g * 0.8, 0.06);
  }

  k.kutu('#3a4045', 0, alt * 0.62, 0, W * 0.78, alt * 0.7, L * 0.9);
  const tk = teker ? [L * 0.32, -L * 0.3] : [L * 0.34, L * 0.24, -L * 0.24, -L * 0.34];

  for (const z of tk) {
    for (const x of [-1, 1]) {
      k.silindir(
        '#23282c',
        x * W * 0.42,
        teker ? 0.55 : 0.42,
        z,
        teker ? 0.55 : 0.36,
        teker ? 0.55 : 0.36,
        0.34,
        { rz: 1.5708 },
      ).silindir('#aab2b6', x * W * 0.49, teker ? 0.55 : 0.42, z, 0.2, 0.2, 0.2, { rz: 1.5708 });
    }
  }

  for (const [v, y] of [
    [on, 1],
    [arka, -1],
  ]) {
    if (v) {
      const z = (y * L) / 2;
      k.kutu(CAM, 0, p - 0.05, z - y * 0.04, W * 0.84, ph * 1.25, 0.14, { isik: -0.5 });
      for (const x of [-1, 1]) {
        k.kure(y > 0 ? '#fff4d0' : '#ff3528', x * W * 0.34, alt + g * 0.16, z - y * 0.02, 0.2, 0.16, 0.12, {
          isik: 1,
        });
      }

      if (y > 0) {
        k.kutu('#1b1d1c', 0, T - 0.42, z - 0.02, W * 0.62, 0.36, 0.12).kutu(
          '#ffa31a',
          0,
          T - 0.42,
          z + 0.05,
          W * 0.5,
          0.17,
          0.02,
          { isik: 1 },
        );
      }
    }
  }

  return ag(k);
}

const koruk = (W, T) => {
  const k = new Kalip();
  for (let j = -2; j <= 2; j++) {
    k.kutu('#4b5358', 0, T / 2 + 0.15, j * 0.24, W * (j % 2 ? 0.86 : 0.92), T - 0.7, 0.2);
  }
  return ag(k);
};

function dizi(ad, L, adet, o) {
  return Array.from({ length: adet }, (_, i) => ({
    m: vagon({ L, ...o, on: i === 0, arka: i === adet - 1 }),
    of: ((adet - 1) / 2 - i) * (L + (o.ara ?? 0.5)),
  })).concat(
    Array.from({ length: adet - 1 }, (_, i) => ({
      m: koruk(o.W ?? 2.9, o.T),
      of: ((adet - 2) / 2 - i) * (L + (o.ara ?? 0.5)),
    })),
  );
}

export function vapur() {
  const k = new Kalip();

  const B = (L, W) => {
    const s = new THREE.Shape();
    s.moveTo(-W / 2, -L * 0.3);
    s.quadraticCurveTo(-W / 2, -L * 0.5, 0, -L * 0.5);
    s.quadraticCurveTo(W / 2, -L * 0.5, W / 2, -L * 0.3);
    s.lineTo(W / 2, L * 0.2);
    s.quadraticCurveTo(W * 0.42, L * 0.42, 0, L * 0.5);
    s.quadraticCurveTo(-W * 0.42, L * 0.42, -W / 2, L * 0.2);
    return s;
  };

  const kat = (L, W, h, y, r, z = 0) => {
    const g = new THREE.ExtrudeGeometry(B(L, W), { depth: h, bevelEnabled: false, curveSegments: 8 })
      .rotateX(Math.PI / 2)
      .scale(1, 1, 1);
    g.deleteAttribute('uv');
    k.ekle(g.index ? g.toNonIndexed() : g, r, 0, y + h, z);
  };

  kat(29.5, 6.4, 1.6, -2.9, '#8f2f22');
  kat(31, 7.4, 1.8, -1.3, '#1f2a33');
  kat(31.2, 7.6, 1.5, 0.5, '#f7f5ef');
  kat(31.4, 7.8, 0.3, 1.9, '#c0341f');
  kat(26, 6.8, 2.1, 2.1, '#f7f5ef', -0.6);
  kat(28, 7.6, 0.25, 4.15, '#e9e4d8', -0.4);
  kat(19, 5.6, 2.15, 4.4, '#f7f5ef', -1.6);
  kat(21, 6.8, 0.25, 6.45, '#e9e4d8', -1.4);

  for (let j = -8; j <= 7; j++) {
    for (const s of [-1, 1]) {
      const z = j * 1.35 - 0.6;
      k.kutu(CAM, s * (Math.abs(z) > 7 ? 3.1 : 3.4), 3.2, z, 0.1, 1.05, 0.9, { isik: -1 });
      if (Math.abs(j) < 5) {
        k.kutu(CAM, s * 2.8, 5.55, z - 1, 0.1, 1.05, 0.9, { isik: -1 });
      }

      if (j % 2) {
        k.silindir('#d8342a', s * 3.75, 2.75, z, 0.34, 0.34, 0.12, { rz: 1.5708 }).silindir(
          '#ffffff',
          s * 3.78,
          2.75,
          z,
          0.17,
          0.17,
          0.13,
          { rz: 1.5708 },
        );
      }
    }
  }

  for (let j = 0; j < 13; j++) {
    for (const s of [-1, 1]) {
      const z = 8.6 - j * 1.5;
      k.silindir('#ffffff', s * 3.55, 4.9, z, 0.05, 0.05, 1.1, {}, 5);
    }
  }
  for (const s of [-1, 1]) {
    k.kutu('#ffffff', s * 3.55, 5.4, -0.4, 0.08, 0.08, 18.5);
  }

  for (let j = 0; j < 9; j++) {
    const z = 8.2 - j * 2;
    k.top(TEN[j % 4], (j % 2 ? 1 : -1) * 3.1, 5.6, z, 0.24).kutu(
      GIY[j % 6],
      (j % 2 ? 1 : -1) * 3.1,
      4.95,
      z,
      0.45,
      0.9,
      0.45,
    );
  }

  k.kutu('#f7f5ef', 0, 7.5, 5.2, 3.4, 1.8, 2.6)
    .kutu(CAM, 0, 7.75, 5.25, 3.5, 0.8, 2.5, { isik: -0.7 })
    .kutu('#c0341f', 0, 8.5, 5.2, 3.8, 0.2, 3)
    .kutu('#8b6b4c', 0, 6.76, -8, 1.2, 0.35, 3);
  k.kure('#37d67a', 3.3, 6.2, 6.4, 0.2, 0.2, 0.2, { isik: 1 })
    .kure('#ff3528', -3.3, 6.2, 6.4, 0.2, 0.2, 0.2, { isik: 1 })
    .kutu('#d8342a', 0, 5.6, -13.4, 0.06, 1.2, 1.9)
    .silindir('#ffffff', 0, 5.4, -12.4, 0.05, 0.05, 2.6);

  const baca = new THREE.Group();
  baca.add(
    ag(
      new Kalip()
        .silindir('#f0b429', 0, 1.4, 0, 0.92, 1.05, 2.8)
        .silindir('#1b1d1c', 0, 3.1, 0, 0.92, 0.92, 0.7)
        .silindir('#c0341f', 0, 2.2, 0, 1.0, 1.0, 0.5),
    ),
  );
  baca.position.set(0, 6.6, -5);
  const m = ag(k);
  m.add(baca);
  m.userData.baca = baca;
  return m;
}

function kabin() {
  const k = new Kalip()
    .yumusak('#0f9d94', 0, 1.6, 0, 2.7, 2.9, 3.1, 0.5)
    .kutu(CAM, 0, 1.85, 0, 2.76, 1.25, 2.3, { isik: -0.9 })
    .kutu(CAM, 0, 1.85, 0, 1.9, 1.25, 3.16, { isik: -0.9 })
    .kutu('#f4f6f5', 0, 0.85, 0, 2.78, 0.2, 2.6)
    .kutu('#e6ecea', 0, 3.1, 0, 2.1, 0.2, 2.5)
    .kutu('#39434a', -1.5, 3.6, 0, 0.18, 2, 0.3)
    .kutu('#39434a', -0.8, 4.6, 0, 1.6, 0.2, 0.3)
    .kutu('#39434a', 0, 5, 0, 0.25, 0.9, 0.9);
  baslar(k, 1.42, 1.65, 2, 2);
  const g = new THREE.Group();
  const m = ag(k);
  m.position.y = -5.3;
  const ic = new THREE.Group();
  ic.add(m);
  ic.position.y = 5.3;
  g.add(ic);
  g.userData.ic = ic;
  return g;
}

export class Araclar {
  constructor() {
    const tek = (m, of = 0) => ({ m, of });

    this.l = [
      [
        tek(
          vagon({
            L: 12,
            W: 3,
            T: 3.55,
            alt: 0.6,
            renk: '#f5b800',
            serit: '#fff3cf',
            teker: true,
            on: 1,
            arka: 1,
            kas: '#d99f00',
            tavanR: '#fff3cf',
          }),
        ),
      ],
      dizi('mb', 8.4, 3, {
        W: 3.1,
        T: 3.65,
        alt: 0.6,
        renk: '#eceff0',
        serit: '#e4571b',
        teker: true,
        ara: 0.9,
        kas: '#d9dedf',
      }),
      dizi('mr', 15, 5, { W: 3.2, T: 3.7, renk: '#f4f7f8', serit: '#2f6f8f', kapi: 3, kas: '#2f6f8f' }),
      dizi('m2', 13, 4, { W: 3, T: 3.6, renk: '#e9eef0', serit: '#0b8a4b', kapi: 3, kas: '#0b8a4b' }),
      [tek(this.nostalji())],
      dizi('f2', 8, 2, {
        W: 2.9,
        T: 3.4,
        renk: '#f1e2c4',
        serit: '#7d5038',
        kapi: 2,
        kas: '#7d5038',
        tavanR: '#c9a27a',
      }),
      dizi('t1', 6.6, 5, {
        W: 2.8,
        T: 3.6,
        alt: 0.45,
        renk: '#f3f5f6',
        serit: '#1f6fd0',
        kapi: 1,
        kas: '#1f6fd0',
      }),
      dizi('t5', 6.6, 5, {
        W: 2.8,
        T: 3.6,
        alt: 0.45,
        renk: '#efe9f7',
        serit: '#7a4fb5',
        kapi: 1,
        kas: '#7a4fb5',
      }),
      [tek(kabin()), tek(kabin(), -4.6)],
      [tek(vapur())],
    ];

    this.g = new THREE.Group();
    this.l.flat().forEach((v) => {
      this.g.add(v.m);
    });
    this.yay = this.l.map(() => ({ y: 0, h: 0 }));
    this.salla = 0;
    this.sallaH = 0;
    this.kalabalik = [];

    this.karsi = this.l[5].map((v) => {
      const m = v.m.clone();
      this.g.add(m);
      return { m, of: v.of };
    });

    // Metrobüse sıkışan yolcular
    const k = new Kalip()
      .silindir('#ffffff', 0, 0.62, 0, 0.2, 0.34, 1.0, {}, 8)
      .top('#e8b48c', 0, 1.38, 0, 0.27);
    this.yig = new THREE.InstancedMesh(k.bitir(), DUZ, 60);
    this.yig.count = 0;
    this.yig.frustumCulled = false;
    this.yig.castShadow = true;
    const c = new THREE.Color();
    for (let i = 0; i < 60; i++) {
      this.yig.setColorAt(i, c.set(GIY[i % 6]));
    }
    this.g.add(this.yig);
  }

  nostalji() {
    const k = new Kalip();
    k.yumusak('#c4142b', 0, 1.75, 0, 2.5, 1.7, 7, 0.3)
      .kutu('#f4e7c8', 0, 2.75, 0, 2.4, 0.95, 6.2)
      .kutu(CAM, 0, 2.7, 0, 2.46, 0.72, 5.9, { isik: -1 })
      .yumusak('#f4e7c8', 0, 3.42, 0, 2.7, 0.5, 7.6, 0.2)
      .kutu('#e2cfa2', 0, 3.62, 0, 1.6, 0.16, 6)
      .kutu('#e5bd4a', 0, 1.9, 0, 2.54, 0.1, 6.6)
      .kutu('#3a2c24', 0, 0.72, 0, 1.9, 0.5, 6);
    for (let j = -3; j <= 3; j++) {
      k.kutu('#f4e7c8', 0, 2.7, j * 0.98, 2.5, 0.8, 0.13);
    }
    for (const z of [-1.7, 1.7]) {
      for (const x of [-1, 1]) {
        k.silindir('#23282c', x * 1.05, 0.45, z, 0.42, 0.42, 0.25, { rz: 1.5708 });
      }
    }

    for (const y of [-1, 1]) {
      k.kure('#fff4d0', 0, 1.7, y * 3.52, 0.28, 0.28, 0.14, { isik: 1 }).kutu(
        CAM,
        0,
        2.7,
        y * 3.13,
        1.9,
        0.7,
        0.08,
        { isik: -1 },
      );
    }

    baslar(k, 1.3, 2.62, 5, 5);
    k.cizgi('#39434a', new THREE.Vector3(0, 3.6, -1), new THREE.Vector3(0, 5.6, -2.6), 0.06).kutu(
      '#39434a',
      0,
      5.6,
      -2.6,
      1.4,
      0.08,
      0.12,
    );
    k.silindir('#e5bd4a', 0, 3.35, 3.9, 0.12, 0.24, 0.3);
    return ag(k);
  }

  zipla(i) {
    this.yay[i].h += 3.2;
  }

  guncel(u, t, dt, hiz) {
    this.l.forEach((d, i) => {
      const s = aracYeri(i, u);
      const h = HATLAR[i];
      const y = this.yay[i];
      y.h += (-y.y * 160 - y.h * 11) * dt;
      y.y += y.h * dt;

      d.forEach(({ m, of }) => {
        m.visible = s !== null;
        if (s === null) return;
        const p = YOL[i].yer(s + of);
        const v = YOL[i].yon(s + of, h.id === 'teleferik' ? 2 : 3);
        m.position.set(p[0], p[1] + y.y * 0.12, p[2]);
        m.rotation.set(h.tepe ? 0 : -Math.asin(v[1]), Math.atan2(v[0], v[2]), 0, 'YXZ');
      });
    });

    const k = this.l[8];
    this.sallaH += (-this.salla * 7 - this.sallaH * 0.6) * dt;
    this.salla = Math.max(-0.38, Math.min(0.38, this.salla + this.sallaH * dt));
    k.forEach(({ m }, j) => {
      m.userData.ic.rotation.set(
        this.salla * (j ? 0.8 : 1),
        0,
        Math.sin(t * 1.1 + j) * 0.02 + this.salla * 0.4,
      );
    });

    const v = this.l[9][0].m;
    v.position.y += Math.sin(t * 1.2) * 0.12;
    v.rotation.z = Math.sin(t * 0.9) * 0.018;
    const yat = Math.abs(v.position.x + 125) < 24 && v.position.z > 60 ? 1 : 0;
    const b = v.userData.baca;
    b.rotation.x += (-yat * 1.45 - b.rotation.x) * (1 - Math.exp(-dt * 4));

    const s5 = aracYeri(5, u);
    const Y = YOL[5];
    this.karsi.forEach(({ m, of }) => {
      const s = HATLAR[5].s0 + HATLAR[5].s1 - s5 + of;
      const p = Y.yer(s);
      const d = Y.yon(s, 3);
      const L = Math.hypot(d[0], d[2]);
      m.position.set(p[0] + (d[2] / L) * -0.0, p[1], p[2]);
      m.visible = false;
    });

    const o = (this.o ??= new THREE.Object3D());

    if (this.yig.count) {
      const s = aracYeri(1, u);
      this.yig.visible = s !== null;

      if (s !== null) {
        for (let i = 0; i < this.yig.count; i++) {
          const of = ((i * 7.3) % 25) - 12.5;
          const uz = Math.abs(of) < 1.6 ? of + 3 : of;
          const p = YOL[1].yer(s + uz);
          const d = YOL[1].yon(s + uz);
          const L = Math.hypot(d[0], d[2]);
          const n = (((i * 0.618) % 1) - 0.5) * 2.4;
          o.position.set(
            p[0] - (d[2] / L) * n,
            p[1] + 3.6 + Math.abs(Math.sin(t * 3 + i)) * 0.08,
            p[2] + (d[0] / L) * n,
          );
          o.rotation.y = i;
          o.updateMatrix();
          this.yig.setMatrixAt(i, o.matrix);
        }
      }

      this.yig.instanceMatrix.needsUpdate = true;
    }
  }
}
