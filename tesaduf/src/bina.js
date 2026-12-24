// Kesiti açık apartman: daireler ve eşyalar
import * as THREE from 'three';
import { Yapi, golgeler } from './yapi.js';
import { KH, OE, ME, DR, DV, KAT, ortaX } from './yer.js';
import { DAIRE } from './sakinler.js';

const PI = Math.PI;
export const SIVA = '#f2ede4';
export const KESIK = '#e8563f';
const EN = ME / 2 + DV * 2 + OE; // yarım bina eni

// ---- eşyalar (oda koordinatında) ----
const E = {
  yatak(y, x, z, ortu, { cift = false, bas = -1, h = 0.32 } = {}) {
    const d = cift ? 1.55 : 1.05;
    y.kutu(x, 0.06, z, 2.15, h, d, '#7a4f35', { golge: true })
      .kutu(x, 0.06 + h, z, 2.05, 0.16, d - 0.06, '#f5efe4', { yay: 0.07 })
      .kutu(x + bas * 1.08, 0, z, 0.09, 1.05, d + 0.04, '#6b4129')
      .kutu(x - bas * 0.32, 0.2 + h, z + 0.01, 1.42, 0.1, d + 0.03, ortu, { yay: 0.05, desen: 4 });
    for (const q of cift ? [-0.36, 0.36] : [0]) {
      y.kutu(x + bas * 0.76, 0.19 + h, z + q, 0.4, 0.13, 0.55, '#fff8ea', { yay: 0.06 });
    }
  },

  tezgah(y, x, w, renk, { fayans = '#dfe9e6' } = {}) {
    y.kutu(x, 0, 0.36, w, 0.86, 0.6, renk, { golge: true })
      .kutu(x, 0.86, 0.37, w + 0.06, 0.06, 0.66, '#efe9dd')
      .kutu(x, 0.92, 0.03, w, 0.72, 0.04, fayans, { desen: 8, keskin: true });
    y.kutu(x, 1.85, 0.2, w, 0.62, 0.36, renk);
    for (let i = 0; i < 3; i++) {
      const q = x - w / 2 + (i + 0.5) * (w / 3);
      y.kutu(q, 0.12, 0.665, w / 3 - 0.06, 0.62, 0.02, '#ffffff', { keskin: true })
        .kutu(q, 0.66, 0.69, 0.16, 0.03, 0.03, '#b9a27a')
        .kutu(q, 1.92, 0.385, w / 3 - 0.06, 0.48, 0.02, '#ffffff', { keskin: true });
    }
    y.kutu(x - w * 0.22, 0.915, 0.4, 0.5, 0.03, 0.42, '#24262b')
      .sil(x - w * 0.22, 0.94, 0.4, 0.15, 0.17, '#c7452f')
      .sil(x - w * 0.22, 1.11, 0.4, 0.155, 0.02, '#a33524')
      .sil(x + w * 0.24, 0.92, 0.35, 0.02, 0.26, '#aeb6bb')
      .kutu(x + w * 0.24, 1.16, 0.43, 0.035, 0.03, 0.2, '#aeb6bb');
  },

  buzdolabi(y, x, renk) {
    y.kutu(x, 0, 0.42, 0.78, 1.75, 0.7, renk, { yay: 0.09, golge: true })
      .kutu(x, 1.15, 0.775, 0.7, 0.012, 0.012, '#889')
      .kutu(x - 0.29, 1.28, 0.8, 0.03, 0.28, 0.04, '#d8d8d8')
      .kutu(x - 0.29, 0.75, 0.8, 0.03, 0.32, 0.04, '#d8d8d8');
  },

  masa(y, x, z, renk, { w = 1.0, d = 0.8, h = 0.74, ortu } = {}) {
    y.kutu(x, h - 0.06, z, w, 0.06, d, renk, { golge: true });
    for (const a of [-1, 1]) {
      for (const b of [-1, 1]) {
        y.kutu(x + a * (w / 2 - 0.07), 0, z + b * (d / 2 - 0.07), 0.06, h - 0.06, 0.06, renk);
      }
    }

    if (ortu) {
      y.kutu(x, h, z, w + 0.08, 0.015, d + 0.08, ortu, { desen: 5, keskin: true }).kutu(
        x,
        h - 0.2,
        z + d / 2 + 0.045,
        w + 0.08,
        0.21,
        0.01,
        ortu,
        { desen: 5, keskin: true },
      );
    }
  },

  sandalye(y, x, z, r, renk) {
    const s = Math.sin(r);
    const c = Math.cos(r);
    y.kutu(x, 0.44, z, 0.42, 0.06, 0.42, renk, { r, golge: true });
    for (const a of [-1, 1]) {
      for (const b of [-1, 1]) {
        y.kutu(x + (a * c + b * s) * 0.17, 0, z + (-a * s + b * c) * 0.17, 0.045, 0.45, 0.045, renk, { r });
      }
    }
    y.kutu(x - s * 0.2, 0.5, z - c * 0.2, 0.42, 0.5, 0.05, renk, { r });
  },

  koltuk(y, x, z, r, renk, w = 1.0) {
    const s = Math.sin(r);
    const c = Math.cos(r);
    const yap = (dx, dy, dz, W, H, D, k, yay = 0.09) =>
      y.kutu(x + dx * c + dz * s, dy, z - dx * s + dz * c, W, H, D, k, { r, yay });

    y.kutu(x, 0.08, z, w, 0.3, 0.82, renk, { r, golge: true, yay: 0.08 });
    yap(0, 0.3, 0.05, w - 0.3, 0.2, 0.7, renk);
    yap(0, 0.2, -0.34, w, 0.85, 0.2, renk);
    for (const a of [-1, 1]) {
      yap(a * (w / 2 - 0.08), 0.1, 0.02, 0.18, 0.58, 0.84, renk);
    }
  },

  lambader(y, x, z, renk) {
    y.sil(x, 0, z, 0.17, 0.04, '#3b3b42')
      .sil(x, 0, z, 0.02, 1.45, '#3b3b42')
      .sil(x, 1.38, z, 0.26, 0.32, renk, { ust: 0.16, isik: 1 });
  },

  sarkit(y, x, z, renk, boy = 0.55) {
    const T = KH - DV;
    y.sil(x, T - boy, z, 0.012, boy, '#26262c').sil(x, T - boy - 0.2, z, 0.3, 0.22, renk, {
      ust: 0.07,
      isik: 1,
    });
  },

  pencere(y, x, { w = 1.1, h = 1.35, alt = 0.95, perde } = {}) {
    y.kutu(x, alt, 0.015, w, h, 0.03, '#ffffff', { isik: 2, keskin: true });
    const k = '#fbf6ea';
    y.kutu(x, alt - 0.08, 0.06, w + 0.24, 0.08, 0.18, k).kutu(x, alt + h, 0.04, w + 0.16, 0.08, 0.09, k);
    for (const a of [-1, 0, 1]) {
      y.kutu(x + a * (w / 2 + (a ? 0.03 : 0)), alt, 0.04, a ? 0.08 : 0.04, h, 0.08, k);
    }
    y.kutu(x, alt + h * 0.62, 0.04, w, 0.04, 0.06, k);

    if (perde) {
      for (const a of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          y.kutu(
            x + a * (w / 2 + 0.17 - i * 0.12),
            alt - 0.12,
            0.13 + (i % 2) * 0.035,
            0.13,
            h + 0.3,
            0.06,
            perde,
            { yay: 0.028 },
          );
        }
      }
    }
  },

  tablo(y, x, h, w, b, renk, ic = '#f4efe4') {
    y.kutu(x, h, 0.03, w, b, 0.05, renk).kutu(x, h + 0.05, 0.052, w - 0.1, b - 0.1, 0.012, ic, {
      keskin: true,
    });
  },

  hali(y, x, z, w, d, renk, renk2) {
    y.kutu(x, 0.0, z, w, 0.025, d, renk, { keskin: true })
      .kutu(x, 0.005, z, w - 0.22, 0.026, d - 0.22, renk2, { desen: 3, keskin: true })
      .kutu(x, 0.01, z, w - 0.9, 0.026, d - 0.7, renk, { keskin: true });
  },

  tv(y, x, z, r) {
    const s = Math.sin(r);
    const c = Math.cos(r);
    y.kutu(x, 0, z, 0.95, 0.5, 0.42, '#5b4636', { r, golge: true })
      .kutu(x, 0.52, z, 0.86, 0.62, 0.36, '#2a2b30', { r, yay: 0.07 })
      .kutu(x + s * 0.185, 0.6, z + c * 0.185, 0.66, 0.46, 0.02, '#8fb7c9', { r, isik: 3, keskin: true });
  },

  bitki(y, x, z, b = 1, saksi = '#d9683c', h0 = 0) {
    y.sil(x, h0, z, 0.13 * b, 0.24 * b, saksi, { ust: 0.17 * b });

    for (let i = 0; i < 9; i++) {
      const a = i * 2.4;
      const e = 0.35 + (i % 3) * 0.2;
      const g = new THREE.SphereGeometry(0.1 * b, 8, 6);
      g.scale(0.6, 2.1, 0.25);
      y.ekle(
        g,
        x + Math.sin(a) * 0.13 * b * e * 2,
        h0 + (0.36 + (i % 4) * 0.08) * b,
        z + Math.cos(a) * 0.1 * b,
        i % 2 ? '#2e7d4f' : '#4a9a57',
        { r: a, rx: 0.5 * e },
      );
    }
  },

  kitaplik(y, x, w, h, renk, tohum = 1) {
    y.kutu(x, 0, 0.19, w, h, 0.05, renk, { golge: true });
    for (const a of [-1, 1]) {
      y.kutu(x + a * (w / 2 - 0.025), 0, 0.2, 0.05, h, 0.36, renk);
    }
    const n = Math.round(h / 0.42);
    const K = ['#d8452e', '#2b6f8f', '#f0b429', '#3b7a57', '#f4ead7', '#6d3f7f', '#e88b6a', '#23304a'];
    let t = tohum;
    const r = () => (t = (t * 16807) % 2147483647) / 2147483647;

    for (let i = 0; i <= n; i++) {
      const yy = (i * (h - 0.05)) / n;
      y.kutu(x, yy, 0.2, w, 0.04, 0.36, renk);

      if (i < n) {
        for (let q = x - w / 2 + 0.08; q < x + w / 2 - 0.12;) {
          const e = 0.045 + r() * 0.05;
          const b = 0.22 + r() * 0.1;
          if (r() > 0.1) {
            y.kutu(q + e / 2, yy + 0.04, 0.24, e, b, 0.22, K[Math.floor(r() * K.length)], { keskin: true });
          }
          q += e + 0.006;
        }
      }
    }
  },

  dolap(y, x, w, h, renk) {
    y.kutu(x, 0, 0.32, w, h, 0.6, renk, { golge: true });

    for (const a of [-1, 1]) {
      y.kutu(x + a * w * 0.245, 0.08, 0.63, w * 0.46, h - 0.16, 0.02, renk).sil(
        x + a * 0.06,
        h * 0.5,
        0.65,
        0.025,
        0.05,
        '#e8c26a',
      );
    }
  },
};

// ---- daireler ----
export const LAMBA = {}; // oda → lamba konumu (oda koordinatı) ve rengi

const ODALAR = {
  Z(y) {
    LAMBA.Z = [0.4, 2.35, 2.2, '#ffd9a0'];
    E.yatak(y, -3.0, 0.7, '#4c7a68');
    y.kutu(-1.75, 0, 0.75, 0.06, 2.2, 1.5, '#b8402c', { desen: 1 });
    y.kutu(1.2, 0, 0.22, 5.2, 0.12, 0.4, '#7c4a2c', { golge: true });
    const K = ['#e4572e', '#f2b134', '#2b8a78', '#f6efe0', '#3d6fb0', '#d9405f'];

    for (let r = 0; r < 5; r++) {
      y.kutu(1.2, 0.35 + r * 0.46, 0.2, 5.2, 0.04, 0.36, '#a5673d');

      for (let i = 0; i < 24; i++) {
        const t = (i * 7 + r * 11) % 5;
        const x = -1.25 + i * 0.212;
        if (t < 2) {
          y.sil(x, 0.39 + r * 0.46, 0.24, 0.075, 0.2, K[(i + r * 2) % 6], { n: 12 });
        } else if (t < 4) {
          y.kutu(x, 0.39 + r * 0.46, 0.24, 0.15, 0.27, 0.15, K[(i * 3 + r) % 6], { keskin: true });
        } else {
          y.sil(x, 0.39 + r * 0.46, 0.24, 0.05, 0.3, '#3f7d4e', { ust: 0.03, n: 10 });
        }
      }
    }

    y.kutu(0.2, 0, 2.3, 2.5, 0.95, 0.62, '#2f7d5b', { golge: true })
      .kutu(0.2, 0.95, 2.3, 2.62, 0.06, 0.72, '#efe4cf')
      .kutu(-0.6, 1.01, 2.3, 0.42, 0.28, 0.36, '#3a3d44')
      .kutu(-0.6, 1.29, 2.2, 0.3, 0.14, 0.05, '#cfe3c8');
    for (let i = 0; i < 3; i++) {
      y.sil(0.1 + i * 0.2, 1.01, 2.42, 0.075, 0.2, ['#f6d365', '#e4572e', '#9ed2c6'][i], { n: 12 });
    }

    for (let j = 0; j < 3; j++) {
      const x = -3.4 + j * 0.85;
      y.kutu(x, 0, 3.0, 0.72, 0.34, 0.6, '#b98148', { golge: true });
      for (let i = 0; i < 12; i++) {
        y.kure(
          x - 0.24 + (i % 4) * 0.16,
          0.37,
          2.82 + Math.floor(i / 4) * 0.17,
          0.085,
          ['#f08a24', '#c9302c', '#7fb043'][j],
        );
      }
    }

    y.sil(2.1, 0.47, 2.2, 0.2, 0.05, '#c7452f');
    for (let a = 0; a < 3; a++) {
      y.sil(2.1 + Math.sin(a * 2.1) * 0.13, 0, 2.2 + Math.cos(a * 2.1) * 0.13, 0.02, 0.48, '#888');
    }
    for (const x of [-0.6, 1.4]) {
      E.sarkit(y, x, 2.3, '#f6d9a0', 0.4);
    }
  },

  K(y) {
    LAMBA.K = [0.4, 2.2, 1.9, '#ffc987'];
    E.hali(y, 0.2, 2.4, 3.4, 1.9, '#a3293d', '#e0a43b');
    E.yatak(y, -3.0, 0.7, '#e08a3c');
    E.pencere(y, -0.9, { w: 1.3, h: 0.75, alt: 1.55, perde: '#f7e3c0' });
    E.koltuk(y, -0.7, 0.95, 0, '#7b4b94', 1.9);
    E.tezgah(y, 2.75, 1.9, '#5f9e8f');
    E.masa(y, 1.4, 2.5, '#8a5a3a', { ortu: '#d64550' });
    E.sandalye(y, 0.7, 2.5, PI / 2, '#8a5a3a');
    E.sandalye(y, 2.1, 2.5, -PI / 2, '#8a5a3a');
    y.kutu(1.4, 0.76, 2.45, 0.34, 0.02, 0.26, '#fffbe8', { r: 0.2 });
    y.kutu(1.0, 1.5, 0.03, 0.8, 0.5, 0.05, '#6b4129');

    for (let i = 0; i < 10; i++) {
      y.kutu(
        0.7 + (i % 5) * 0.15,
        1.78 - Math.floor(i / 5) * 0.22,
        0.07,
        0.04,
        0.13,
        0.02,
        i % 3 ? '#e9c46a' : '#c0c6ca',
      );
    }

    E.sarkit(y, 1.4, 2.3, '#f2b857');
  },

  1(y) {
    LAMBA[1] = [-0.2, 1.75, 1.6, '#ffc27a'];
    E.hali(y, -1.0, 2.2, 3.2, 1.8, '#31407a', '#d9a441');
    // Duvar piyanosu
    y.kutu(-3.75, 0, 1.9, 0.5, 1.25, 1.65, '#5a2a1c', { golge: true })
      .kutu(-3.4, 0.7, 1.9, 0.36, 0.1, 1.6, '#4a2016')
      .kutu(-3.35, 0.8, 1.9, 0.26, 0.03, 1.45, '#fbf7ec', { keskin: true });
    for (let i = 0; i < 14; i++) {
      if (i % 7 !== 2 && i % 7 !== 6) {
        y.kutu(-3.4, 0.83, 1.24 + i * 0.1, 0.15, 0.025, 0.045, '#16131a', { keskin: true });
      }
    }

    y.kutu(-3.49, 0.95, 1.9, 0.03, 0.3, 0.42, '#fffaf0', { rz: 0.18 }).kutu(
      -2.72,
      0.42,
      1.9,
      0.4,
      0.1,
      0.62,
      '#7c2f3e',
      { golge: true, yay: 0.04 },
    );

    for (const a of [-1, 1]) {
      y.kutu(-2.72, 0, 1.9 + a * 0.24, 0.3, 0.43, 0.05, '#4a2016');
    }
    E.tablo(y, -3.3, 1.55, 0.5, 0.65, '#d8a63c', '#6d8fa8');
    E.pencere(y, -1.9, { perde: '#e7b7c8' });
    E.tablo(y, -0.75, 1.65, 0.42, 0.42, '#3b2f5c', '#e9c9a0');

    E.koltuk(y, -0.8, 0.95, 0.25, '#2e7d74');
    E.lambader(y, 0.0, 0.7, '#ffdf9e');
    y.kutu(0.6, 0.78, 0.2, 0.7, 0.05, 0.3, '#7c4a2c');
    for (let i = 0; i < 3; i++) {
      E.bitki(y, 0.36 + i * 0.24, 0.2, 0.62, ['#e4572e', '#3d6fb0', '#f2b134'][i], 0.83);
    }
    E.tezgah(y, 1.5, 1.0, '#c98aa0');
    E.masa(y, 1.45, 2.6, '#6b4129', { w: 0.85, ortu: '#5b7fb8' });
    E.sandalye(y, 0.75, 2.6, PI / 2, '#6b4129');
    y.sil(1.5, 0.76, 2.55, 0.11, 0.1, '#f7f1e2', { ust: 0.2 });
    for (let i = 0; i < 6; i++) {
      y.kure(1.43 + (i % 3) * 0.09, 0.88 + (i > 2 ? 0.06 : 0), 2.5 + (i % 2) * 0.09, 0.06, '#f08a24');
    }
    E.yatak(y, 3.0, 0.7, '#b06fa8', { bas: 1 });
  },

  2(y) {
    LAMBA[2] = [0.6, 2.2, 1.7, '#ffb066'];
    E.yatak(y, -3.0, 0.7, '#35516e');
    E.pencere(y, -2.9, { w: 1.2, h: 1.15, alt: 1.3, perde: '#28333f' });
    y.kutu(-2.9, 1.3, 0.12, 1.2, 1.15, 0.03, '#31404e', { keskin: true });
    E.tv(y, -1.15, 0.75, 0.75);
    E.koltuk(y, 0.45, 0.95, -0.35, '#c4682f', 1.3);
    E.tablo(y, 0.4, 1.6, 0.9, 0.55, '#1f1f24', '#f2c230');

    y.kutu(0.2, 1.72, 0.07, 0.4, 0.14, 0.012, '#1f1f24', { keskin: true }).kutu(
      0.6,
      1.72,
      0.07,
      0.2,
      0.3,
      0.012,
      '#1f1f24',
      { keskin: true },
    );

    E.tezgah(y, 2.2, 1.3, '#48708c');
    y.kutu(3.55, 0.45, 0.04, 0.66, 1.6, 0.05, '#c89b4a').kutu(3.55, 0.5, 0.07, 0.56, 1.5, 0.01, '#cfe4ea', {
      keskin: true,
    });
    E.masa(y, 1.6, 2.6, '#a8743f', { w: 0.9 });
    E.sandalye(y, 0.9, 2.6, PI / 2, '#d98a1f');
    y.sil(1.6, 0.74, 2.6, 0.13, 0.04, '#d3d7d9').sil(1.88, 0.74, 2.5, 0.04, 0.1, '#b9512f');
    E.sarkit(y, 1.5, 2.2, '#f0a24a');
  },

  3(y) {
    LAMBA[3] = [0.6, 2.25, 1.9, '#ffd08a'];
    // Ranza
    E.yatak(y, -3.0, 0.7, '#e76f51', { h: 0.22 });
    for (const a of [-1, 1]) {
      for (const b of [-1, 1]) {
        y.kutu(-3.0 + a * 1.06, 0, 0.7 + b * 0.5, 0.07, 1.95, 0.07, '#2c8c99');
      }
    }
    y.kutu(-3.0, 1.28, 0.7, 2.15, 0.1, 1.05, '#2c8c99')
      .kutu(-3.0, 1.38, 0.7, 2.05, 0.14, 0.98, '#f5efe4')
      .kutu(-2.7, 1.5, 0.7, 1.4, 0.09, 1.02, '#f0c430', { desen: 2 })
      .kutu(-3.75, 1.5, 0.7, 0.38, 0.12, 0.5, '#fff8ea')
      .kutu(-3.0, 1.62, 1.2, 1.3, 0.05, 0.05, '#2c8c99');
    for (let i = 0; i < 5; i++) {
      y.kutu(-1.85, 0.2 + i * 0.27, 1.22, 0.3, 0.04, 0.05, '#2c8c99');
    }
    for (const a of [-1, 1]) {
      y.kutu(-1.85 + a * 0.16, 0, 1.22, 0.04, 1.5, 0.05, '#2c8c99');
    }
    // Can'ın şehri
    y.kutu(-0.9, 0, 2.5, 2.4, 0.02, 1.7, '#5aa469', { keskin: true, desen: 2 })
      .kutu(-0.9, 0.012, 2.5, 2.4, 0.02, 0.24, '#5a5f6b', { keskin: true })
      .kutu(-0.4, 0.013, 2.5, 0.24, 0.02, 1.7, '#5a5f6b', { keskin: true });
    const K = ['#e4572e', '#f2b134', '#3d6fb0', '#f6efe0', '#d9405f', '#2b8a78'];
    for (let i = 0; i < 13; i++) {
      const x = -1.95 + ((i * 0.61) % 2.2);
      const z = (i % 2 ? 3.0 : 2.0) + ((i * 0.37) % 0.24);
      if (Math.abs(x + 0.4) > 0.2) {
        y.kutu(x, 0.02, z, 0.17, 0.14 + ((i * 7) % 5) * 0.07, 0.17, K[i % 6]);
      }
    }
    y.kutu(-1.3, 0.03, 2.46, 0.15, 0.07, 0.08, '#e4572e').kutu(-0.4, 0.03, 2.95, 0.08, 0.07, 0.15, '#f2b134');

    E.pencere(y, -1.0, { perde: '#f2b134' });
    E.koltuk(y, 0.0, 0.95, 0, '#e9835b', 1.2);
    E.tablo(y, 0.45, 1.6, 0.5, 0.4, '#e4572e', '#bfe3ee');
    E.tablo(y, 1.05, 1.75, 0.36, 0.5, '#3d6fb0', '#ffe9a8');

    E.tezgah(y, 2.8, 1.7, '#f2c14e');
    E.masa(y, 1.7, 2.5, '#efe4cf', { ortu: '#4aa3a2' });
    E.sandalye(y, 1.0, 2.5, PI / 2, '#e4572e');
    E.sandalye(y, 2.4, 2.5, -PI / 2, '#3d6fb0');

    y.sil(1.55, 0.76, 2.5, 0.15, 0.03, '#fff').sil(1.9, 0.76, 2.4, 0.045, 0.13, '#fff');
    E.sarkit(y, 1.7, 2.4, '#ee6c4d');
  },

  4(y) {
    LAMBA[4] = [0.2, 2.1, 1.8, '#ffbe78'];
    E.hali(y, -0.2, 2.2, 3.0, 1.8, '#6b2d2d', '#caa56a');
    E.yatak(y, -3.0, 0.8, '#66785f', { cift: true });
    // Duvar saati
    y.kutu(-1.7, 1.45, 0.1, 0.36, 0.9, 0.18, '#5a3420')
      .sil(-1.7, 2.12, 0.18, 0.14, 0.03, '#fbf3df', { rx: PI / 2 })
      .kutu(-1.7, 1.55, 0.2, 0.2, 0.36, 0.01, '#2a1a12', { keskin: true })
      .sil(-1.7, 1.6, 0.21, 0.05, 0.02, '#e3b23c', { rx: PI / 2 });

    E.koltuk(y, -0.7, 0.95, 0.4, '#7d5a3c');
    E.tv(y, 0.7, 0.7, -0.6);
    E.pencere(y, 0.35, { w: 1.0, perde: '#cdbf8f' });

    y.kutu(1.55, 1.2, 0.03, 0.36, 0.46, 0.05, '#1f1f24')
      .kutu(1.55, 1.26, 0.06, 0.26, 0.34, 0.01, '#e9d5b8', { keskin: true })
      .kure(1.55, 1.46, 0.07, 0.06, '#c98f68')
      .kutu(1.55, 1.27, 0.07, 0.16, 0.12, 0.02, '#a8455d');
    E.tezgah(y, 2.9, 1.5, '#8a9a5b');

    E.masa(y, 1.8, 2.4, '#5a3420', { ortu: '#efe4cf' });
    E.sandalye(y, 1.1, 2.4, PI / 2, '#5a3420');
    E.sandalye(y, 2.5, 2.4, -PI / 2, '#5a3420');

    for (const x of [1.58, 2.05]) {
      y.sil(x, 0.76, 2.4, 0.07, 0.015, '#fff').sil(x, 0.775, 2.4, 0.035, 0.11, '#c2481f', { ust: 0.045 });
    }
    y.sil(1.82, 0.76, 2.2, 0.09, 0.13, '#c9ced1').kure(1.82, 0.97, 2.2, 0.07, '#c9ced1');
    E.sarkit(y, 1.8, 2.4, '#e9b15e');
  },

  5(y) {
    LAMBA[5] = [0.15, 1.6, 1.6, '#ffe0a6'];
    E.yatak(y, -3.0, 0.7, '#8ec6c0');
    E.pencere(y, -1.1, { perde: '#f7f0df' });
    E.masa(y, 0.05, 1.5, '#d9b382', { w: 1.1, d: 1.0 });
    E.sandalye(y, -0.8, 1.5, PI / 2, '#e4572e');
    y.sil(0.4, 0.74, 1.85, 0.09, 0.03, '#2b2b30')
      .sil(0.4, 0.74, 1.85, 0.015, 0.42, '#2b2b30')
      .sil(0.3, 1.1, 1.8, 0.13, 0.13, '#f2b134', { ust: 0.06, isik: 1, rz: -0.3 });
    y.kutu(-0.25, 0.745, 1.5, 0.3, 0.03, 0.4, '#fffdf4', { r: 0.1 });

    for (let i = 0; i < 5; i++) {
      y.kutu(
        0.38,
        0.745 + i * 0.05,
        1.55 - 0.02,
        0.26,
        0.05,
        0.2,
        ['#d8452e', '#2b6f8f', '#3b7a57', '#f0b429', '#6d3f7f'][i],
        { r: i * 0.12, keskin: true },
      );
    }

    for (let i = 0; i < 9; i++) {
      y.kutu(
        0.15 + (i % 3) * 0.22,
        1.35 + Math.floor(i / 3) * 0.24,
        0.02,
        0.17,
        0.17,
        0.02,
        ['#ffd84d', '#ff8f6b', '#9be0c8'][(i * 2) % 3],
        { rz: (((i * 5) % 3) - 1) * 0.08, keskin: true },
      );
    }

    E.kitaplik(y, 1.35, 0.8, 1.7, '#c99a66', 77);
    E.tezgah(y, 2.8, 1.5, '#e9ecef');
    E.bitki(y, -1.75, 1.6, 1.3, '#f6efe0');

    y.kutu(-1.9, 1.75, 0.03, 0.55, 0.75, 0.02, '#2e4057', { keskin: true }).kure(
      -1.9,
      2.15,
      0.05,
      0.14,
      '#f2b134',
      { olc: [1, 1, 0.1] },
    );
  },

  6(y) {
    LAMBA[6] = [0.0, 2.15, 1.7, '#ffb48a'];
    E.hali(y, -0.6, 2.2, 2.6, 1.5, '#f2a0b0', '#fff1e2');
    E.yatak(y, -3.0, 0.82, '#d9405f', { cift: true });
    E.tablo(y, -3.0, 1.6, 0.95, 0.6, '#f6efe0', '#f2a07b');
    E.koltuk(y, -0.6, 0.95, 0, '#3e8f86', 1.55);
    E.pencere(y, 0.75, { perde: '#f4b8c0' });
    y.kutu(-1.75, 0, 0.35, 0.45, 0.55, 0.4, '#a5673d');
    E.lambader(y, 0.4, 0.6, '#ffc9a8');
    E.tezgah(y, 2.05, 1.5, '#d97a5b');
    E.buzdolabi(y, 3.45, '#bfe3dc');

    for (let i = 0; i < 6; i++) {
      y.kutu(
        3.3 + (i % 3) * 0.16,
        1.22 + Math.floor(i / 3) * 0.17,
        0.785,
        0.11,
        0.12,
        0.01,
        ['#ffd84d', '#ff9fb2', '#fff'][i % 3],
        { rz: ((i % 2) - 0.5) * 0.2, keskin: true },
      );
    }

    E.masa(y, 0.9, 2.7, '#b98148', { w: 0.9, d: 0.75 });
    E.sandalye(y, 0.2, 2.7, PI / 2, '#d97a5b');
    E.sandalye(y, 1.62, 2.7, -PI / 2, '#3e8f86');

    y.sil(0.9, 0.74, 2.7, 0.06, 0.18, '#9fd0e0', { ust: 0.045 });
    for (let i = 0; i < 3; i++) {
      y.kure(0.86 + i * 0.05, 1.0 + (i % 2) * 0.05, 2.7, 0.05, '#d9405f');
    }
    E.sarkit(y, 0.9, 2.5, '#ff9f86', 0.7);
  },

  7(y) {
    LAMBA[7] = [0.2, 1.65, 1.8, '#ffc56e'];
    E.hali(y, -0.2, 2.2, 3.4, 1.7, '#23304a', '#8f3b3b');
    E.yatak(y, -3.0, 0.7, '#7c8794');
    E.pencere(y, -1.4, { perde: '#7a3b2e' });
    E.masa(y, 0.05, 1.6, '#5a3420', { w: 1.15, d: 0.95 });
    E.sandalye(y, -0.8, 1.7, PI / 2, '#3a2417');
    // Daktilo
    y.kutu(-0.15, 0.74, 1.7, 0.36, 0.14, 0.42, '#1f6b63', { yay: 0.05 })
      .sil(-0.08, 0.9, 1.7, 0.04, 0.46, '#1b1b20', { rx: PI / 2 })
      .kutu(-0.05, 0.9, 1.7, 0.012, 0.3, 0.27, '#fffdf4', { rz: -0.15, keskin: true });
    y.sil(0.42, 0.74, 1.95, 0.08, 0.03, '#2b2b30')
      .sil(0.42, 0.74, 1.95, 0.014, 0.45, '#2b2b30')
      .sil(0.34, 1.13, 1.9, 0.14, 0.14, '#2f7d5b', { ust: 0.07, isik: 1, rz: -0.25 });
    for (let i = 0; i < 26; i++) {
      const a = i * 2.399;
      const r = 0.25 + Math.sqrt(i) * 0.24;
      const x = -0.1 + Math.cos(a) * r * 1.2;
      const z = 2.75 + Math.sin(a) * r * 0.55;
      if (z < 3.9 && z > 2.1 && Math.abs(x) < 2.0) {
        y.kutu(x, 0.028, z, 0.2, 0.008, 0.28, i % 3 ? '#fffdf4' : '#f1e9d6', { r: a * 1.7, keskin: true });
      }
    }
    for (let i = 0; i < 6; i++) {
      y.kure(-1.55 + ((i * 0.37) % 0.6), 0.08, 1.7 + ((i * 0.53) % 0.8), 0.075, '#fff8e8');
    }
    E.kitaplik(y, 1.35, 1.5, 2.3, '#4b3123', 1234);
    E.tezgah(y, 3.0, 1.3, '#5f7d8c');
    E.masa(y, 1.95, 2.8, '#7c4a2c', { w: 0.75, d: 0.65 });
    E.sandalye(y, 1.35, 2.8, PI / 2, '#7c4a2c');
    E.sandalye(y, 2.55, 2.8, -PI / 2, '#7c4a2c');

    for (let i = 0; i < 7; i++) {
      y.sil(
        2.6 + (i % 4) * 0.13,
        0.92,
        0.42 + Math.floor(i / 4) * 0.13,
        0.045,
        0.08,
        ['#e4572e', '#f2b134', '#fff', '#3d6fb0'][i % 4],
        { n: 10 },
      );
    }
  },

  8(y) {
    LAMBA[8] = [0.0, 2.0, 2.0, '#ffd9a6'];
    E.pencere(y, -0.9, {});
    E.pencere(y, 1.2, {});
    y.sil(0, KH - DV - 0.7, 2, 0.012, 0.7, '#26262c').kure(0, KH - DV - 0.74, 2, 0.07, '#fff3cf', {
      isik: 1,
    });
    y.kutu(-3.45, 0, 0.3, 0.06, 2.0, 1.1, '#e6dccb', { rz: 0.12 });
  },
};

// Taşınınca gelenler ve boşken duranlar ayrı parçalar
export function sekiz(mat) {
  const s = DAIRE[8].yan === 'sag' ? -1 : 1;
  const ox = ortaX[DAIRE[8].yan];
  const oy = DAIRE[8].kat * KH;

  const p = {};
  const kur = (ad, f) => {
    const y = new Yapi().yer(ox, oy, 0, s);
    f(y);
    p[ad] = y.bitir(mat);
    p[ad].visible = false;
  };

  kur('esya', (y) => {
    y.kutu(-2.7, 0.02, 0.75, 2.05, 0.2, 1.05, '#f5efe4', { yay: 0.08 })
      .kutu(-2.4, 0.2, 0.76, 1.4, 0.08, 1.07, '#3d6fb0', { yay: 0.04, desen: 2 })
      .kutu(-3.45, 0.2, 0.75, 0.4, 0.12, 0.55, '#fff8ea', { yay: 0.05 });

    for (const [x, z, w, h, r] of [
      [-1.6, 0.6, 0.6, 0.5, 0.2],
      [-1.65, 0.6, 0.45, 0.35, -0.1],
      [2.5, 0.7, 0.75, 0.55, 0.1],
      [2.45, 0.7, 0.55, 0.42, 0.4],
      [3.2, 1.0, 0.5, 0.5, -0.3],
    ]) {
      const u = x === -1.65 ? 0.5 : x === 2.45 ? 0.55 : 0;
      y.kutu(x, u, z, w, h, 0.5, '#c79257', { r, golge: !u }).kutu(x, u + h, z, 0.09, 0.012, 0.5, '#e9d3a8', {
        r,
        keskin: true,
      });
    }

    y.kutu(0.6, 0, 1.2, 0.75, 0.5, 0.55, '#c79257', { golge: true });
  });

  kur('asure', (y) =>
    y
      .sil(0.5, 0.51, 1.25, 0.09, 0.09, '#f7f1e2', { ust: 0.16 })
      .sil(0.5, 0.58, 1.25, 0.14, 0.02, '#c98a4b')
      .kure(0.5, 0.6, 1.25, 0.03, '#b3202c')
      .kure(0.56, 0.6, 1.2, 0.025, '#b3202c'),
  );
  kur('cicek', (y) => {
    E.bitki(y, -0.35, 0.65, 1.5, '#3d6fb0');
  });
  kur('ekmek', (y) => {
    const g = new THREE.CapsuleGeometry(0.09, 0.32, 4, 10);
    y.ekle(g, 0.78, 0.6, 1.1, '#d08a3e', { rz: PI / 2, r: 0.5 });
  });
  return p;
}

const DUVAR = {
  Z: ['#e9c98f', 0],
  K: ['#e98b5a', 9],
  1: ['#3f7f86', 4],
  2: ['#c7a13c', 1],
  3: ['#8fc7d6', 2],
  4: ['#7f8f58', 3],
  5: ['#e8927c', 0],
  6: ['#b9d8c2', 9],
  7: ['#a8443a', 1],
  8: ['#dcd6cc', 0],
};

const ZEMIN = {
  Z: ['#c9c2b4', 5],
  K: ['#b9896a', 8],
  1: ['#a5673d', 6],
  2: ['#8a6a4a', 6],
  3: ['#d2a067', 6],
  4: ['#7f5234', 6],
  5: ['#d9b382', 6],
  6: ['#c98f5e', 6],
  7: ['#6b4530', 6],
  8: ['#b58a5e', 6],
};

export function binaKur(mat) {
  const y = new Yapi();

  for (const [d, { kat, yan }] of Object.entries(DAIRE)) {
    const s = yan === 'sag' ? -1 : 1;
    const ox = ortaX[yan];
    const oy = kat * KH;
    const T = KH - DV;

    y.yer(ox, oy, 0, s);
    y.kutu(0, 0, -0.06, OE, T, 0.12, DUVAR[d][0], { desen: DUVAR[d][1], keskin: true }); // arka duvar
    y.kutu(-OE / 2 - 0.01, 0, DR / 2, 0.02, T, DR, DUVAR[d][0], { desen: DUVAR[d][1], keskin: true });
    y.kutu(OE / 2 + 0.01, 0, DR / 2, 0.02, T, DR, DUVAR[d][0], { desen: DUVAR[d][1], keskin: true });
    y.kutu(0, -0.02, DR / 2, OE, 0.022, DR, ZEMIN[d][0], { desen: ZEMIN[d][1], keskin: true });
    y.kutu(0, T - 0.02, DR / 2, OE, 0.02, DR, '#f3ece0', { keskin: true });
    if (d !== 'Z') {
      y.kutu(0, 0, 0.02, OE, 0.12, 0.05, '#fbf6ea', { keskin: true });
    }
    // Kapı
    y.kutu(OE / 2 - 0.02, 0, 2.95, 0.05, 2.15, 1.05, '#fbf6ea')
      .kutu(OE / 2 - 0.05, 0, 2.95, 0.04, 2.05, 0.9, ['#7b3f2a', '#2f5d62', '#8f3b3b'][kat % 3])
      .kure(OE / 2 - 0.09, 1.0, 2.62, 0.045, '#e8c26a');
    ODALAR[d](y);
  }

  y.yer(0, 0, 0, 1);

  // Döşemeler ve kesit yüzleri: binanın kesildiği yer tek renk
  for (let k = 0; k <= KAT; k++) {
    y.kutu(
      -(ME / 2 + DV + OE / 2) - DV / 2 + 0.05,
      k * KH - DV,
      DR / 2 - 0.1,
      OE + DV + 0.1,
      DV - 0.02,
      DR + 0.2,
      SIVA,
      { keskin: true },
    );

    y.kutu(
      ME / 2 + DV + OE / 2 + DV / 2 - 0.05,
      k * KH - DV,
      DR / 2 - 0.1,
      OE + DV + 0.1,
      DV - 0.02,
      DR + 0.2,
      SIVA,
      { keskin: true },
    );

    y.kutu(0, k * KH - DV, 3.25, ME, DV - 0.02, 1.9, '#d8d0c2', { keskin: true, desen: 0 });
    y.kutu(0, k * KH - DV, DR + 0.015, EN * 2, DV, 0.03, KESIK, { keskin: true });
  }

  for (const x of [-EN + DV / 2, -ME / 2 - DV / 2, ME / 2 + DV / 2, EN - DV / 2]) {
    y.kutu(x, 0, DR / 2 - 0.1, DV - 0.03, KAT * KH, DR + 0.2, Math.abs(x) > 3 ? '#d9e4d3' : SIVA, {
      keskin: true,
    });
    y.kutu(x, -DV, DR + 0.015, DV, KAT * KH + DV, 0.034, KESIK, { keskin: true });
  }

  // Merdiven
  y.kutu(0, 0, -0.06, ME, KAT * KH, 0.12, '#e6d9b8', { keskin: true }).kutu(
    0,
    0,
    0.012,
    ME,
    KAT * KH,
    0.02,
    '#e6d9b8',
    { keskin: true },
  );

  for (let k = 0; k < KAT; k++) {
    y.kutu(0, k * KH, 0.03, ME, 1.15, 0.03, '#3f8f7f', { keskin: true }).kutu(
      0,
      k * KH + 1.15,
      0.03,
      ME,
      0.05,
      0.05,
      '#2c6d60',
      { keskin: true },
    );

    const n = 8;

    for (let i = 0; i < n; i++) {
      const h = KH / 2 / n;
      const e = 2.3 / n;
      y.kutu(-1.15 + (i + 0.5) * e, k * KH + i * h, 0.7, e, h + 0.02, 0.95, i % 2 ? '#cfc6b6' : '#d9d1c3', {
        keskin: true,
      });

      y.kutu(
        1.15 - (i + 0.5) * e,
        k * KH + KH / 2 + i * h,
        1.85,
        e,
        h + 0.02,
        0.95,
        i % 2 ? '#cfc6b6' : '#d9d1c3',
        { keskin: true },
      );

      y.kutu(1.15 - (i + 0.5) * e, k * KH + KH / 2 + i * h, 2.3, 0.025, 0.85, 0.025, '#2b2b30', {
        keskin: true,
      });
    }

    const L = Math.hypot(2.3, KH / 2);
    const A = Math.atan2(KH / 2, 2.3);
    y.kutu(0, k * KH + KH * 0.75 + 0.75, 2.3, L, 0.06, 0.07, '#8a4b2c', { rz: -A });
    y.kutu(1.4, k * KH + KH / 2 - 0.08, 1.28, 0.6, 0.09, 2.1, '#d9d1c3', { keskin: true });

    y.kutu(-0.05, k * KH + 1.75, 0.05, 0.4, 0.34, 0.03, '#fbf6ea').kutu(
      -0.05,
      k * KH + 1.8,
      0.07,
      0.05 + 0.02 * k,
      0.24,
      0.01,
      KESIK,
      { keskin: true },
    );

    y.kure(0, (k + 1) * KH - DV - 0.1, 3.0, 0.13, '#fff0cc', { isik: 1 });
  }

  // Şalter
  y.kutu(1.3, 1.25, 0.12, 0.42, 0.56, 0.14, '#7d8790').kutu(1.3, 1.45, 0.21, 0.1, 0.2, 0.08, '#d8352a');
  // Çatı
  const C = KAT * KH;
  y.kutu(0, C - 0.02, DR / 2 - 0.1, EN * 2, 0.03, DR + 0.2, '#b9b2a6', { keskin: true, desen: 8 });
  y.kutu(0, C, -0.12, EN * 2, 0.5, 0.16, '#d9e4d3', { keskin: true });
  for (const a of [-1, 1]) {
    y.kutu(a * (EN - 0.08), C, DR / 2 - 0.1, 0.16, 0.5, DR + 0.2, '#d9e4d3', { keskin: true });
  }
  y.kutu(0, C, 1.25, ME + 0.4, 2.35, 2.5, '#d9e4d3', { golge: true })
    .kutu(0, C + 2.35, 1.3, ME + 0.8, 0.12, 2.9, KESIK)
    .kutu(-0.6, C, 2.52, 0.85, 1.9, 0.05, '#2f5d62');
  // Çamaşır ipi, kümes, depo, anten
  for (const x of [-8.2, -2.9]) {
    y.sil(x, C, 1.5, 0.04, 2.0, '#8a8f96');
  }
  y.kutu(-5.55, C + 1.93, 1.5, 5.3, 0.015, 0.015, '#f5f5f5', { keskin: true });

  [
    ['#f4f1ea', 1.0],
    ['#e4572e', 0.5],
    ['#3d6fb0', 0.55],
    ['#fff', 0.9],
    ['#f2b134', 0.45],
    ['#f2a0b0', 0.5],
  ].reduce((x, [r, w], i) => {
    y.kutu(x + w / 2, C + 1.93 - (0.6 + (i % 3) * 0.16), 1.5, w, 0.6 + (i % 3) * 0.16, 0.03, r, {
      keskin: true,
      desen: i % 2 ? 0 : 1,
    });
    return x + w + 0.16;
  }, -7.95);

  y.kutu(8.6, C, 1.0, 1.4, 1.1, 0.9, '#b98148', { golge: C }).kutu(
    8.6,
    C + 1.1,
    1.0,
    1.6,
    0.08,
    1.1,
    '#7b3f2a',
  );
  for (let i = 0; i < 4; i++) {
    y.kutu(8.15 + i * 0.3, C + 0.6, 1.46, 0.2, 0.26, 0.02, '#2a1a12', { keskin: true });
  }

  for (let i = 0; i < 5; i++) {
    const x = 7.0 + ((i * 0.77) % 1.6);
    const z = 1.9 + ((i * 0.43) % 1.2);
    y.kure(x, C + 0.11, z, 0.09, i % 2 ? '#8e98a6' : '#c9ced6', { olc: [1.3, 0.9, 0.9] }).kure(
      x + 0.1,
      C + 0.22,
      z,
      0.05,
      '#5d6b7e',
    );
  }

  y.sil(5.4, C, 0.7, 0.55, 1.1, '#5b7fb8').sil(5.4, C + 1.1, 0.7, 0.58, 0.08, '#46679b');
  // Kaldırım ve yol
  y.kutu(0, -0.32, 5.4, 160, 0.3, 2.4, '#a9a59d', { keskin: true, desen: 8 })
    .kutu(0, -0.32, 2, 160, 0.12, 5, '#8c887f', { keskin: true })
    .kutu(0, -0.45, 10.6, 160, 0.3, 8, '#4b4d57', { keskin: true });
  y.kutu(0, -30.45, 10.6, 160, 30, 8, '#3a3354', { keskin: true });
  for (let i = -9; i < 10; i++) {
    y.kutu(i * 3.2, -0.15, 10, 1.5, 0.012, 0.14, '#e9e4d8', { keskin: true });
  }
  y.sil(-12.6, -0.02, 6.1, 0.09, 4.4, '#2b3038')
    .kutu(-12.25, 4.36, 6.1, 0.9, 0.08, 0.1, '#2b3038')
    .kure(-11.85, 4.28, 6.1, 0.17, '#fff1cf', { isik: 4 });
  // Tente
  y.kutu(-6.0, 2.45, DR + 0.42, 7.4, 0.05, 0.95, '#f6efe0', { rx: 0.32, desen: 0 });
  for (let i = 0; i < 8; i++) {
    y.kutu(-9.25 + i * 0.93, 2.46, DR + 0.42, 0.46, 0.055, 0.96, KESIK, { rx: 0.32 });
  }
  // Ağaç
  y.sil(12.6, 0, 5.2, 0.17, 2.4, '#6b4a33', { ust: 0.11 });
  for (const [x, h, z, r] of [
    [12.6, 3.3, 5.2, 1.15],
    [11.9, 2.9, 5.5, 0.75],
    [13.3, 2.8, 5.0, 0.8],
    [12.8, 4.1, 5.3, 0.75],
  ]) {
    y.kure(x, h, z, r, r > 1 ? '#3f7d4e' : '#4f9159');
  }
  const bina = y.bitir(mat);
  const g = golgeler(y.golge);
  // Taksi
  const t = new Yapi();
  t.kutu(0, 0.28, 0, 3.4, 0.55, 1.4, '#f4b81c', { yay: 0.16 })
    .kutu(-0.1, 0.78, 0, 1.9, 0.5, 1.25, '#f4b81c', { yay: 0.18 })
    .kutu(-0.1, 0.84, 0.6, 1.55, 0.34, 0.08, '#26323d')
    .kutu(-0.1, 1.27, 0, 0.5, 0.15, 0.2, '#fff6da')
    .kutu(0, 0.5, 0.71, 3.3, 0.09, 0.01, '#1d1d22', { keskin: true, desen: 5 });

  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) {
      t.sil(a * 1.05, 0.12, b * 0.62, 0.3, 0.2, '#1d1d22', { rx: PI / 2 }).sil(
        a * 1.05,
        0.12,
        b * 0.66,
        0.14,
        0.2,
        '#c9ced1',
        { rx: PI / 2 },
      );
    }
  }

  t.kutu(1.7, 0.5, 0, 0.05, 0.14, 1.1, '#fff1cf').kutu(-1.7, 0.5, 0, 0.05, 0.14, 1.1, '#c9302c');
  const taksi = t.bitir(mat);
  return { bina, golge: g.m, taksi, parca: sekiz(mat) };
}
