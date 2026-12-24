// Ağaçlar: yaprak kümeli kartlardan taç, gerçek boylarında
import * as THREE from 'three';
import { malzeme, golgeMalzeme } from './malzeme.js';

const zar = (s) => () => {
  s = (Math.imul(s ^ (s >>> 15), 1 | s) + 0x6d2b79f5) | 0;
  let t = s ^ (s + Math.imul(s ^ (s >>> 7), 61 | s));
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const dokular = {};

function doku(tur) {
  // solda yaprak kümesi, sağ altta kabuk
  if (dokular[tur]) return dokular[tur];
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const x = c.getContext('2d');
  const r = zar(tur.length * 991 + 3);
  const R = {
    genis: ['#5d7434', '#47602a', '#73863f', '#384d22'],
    igne: ['#3f5a30', '#2f4726', '#4d6a38', '#263a1f'],
    sonbahar: ['#a5642a', '#8a4a22', '#b98336', '#6f5a2b', '#93682c'],
    palm: ['#5f7a36', '#4a642a'],
  }[tur];

  const yap = (px, py, a, l, w, renk) => {
    x.save();
    x.translate(px, py);
    x.rotate(a);
    x.fillStyle = renk;
    x.beginPath();
    x.moveTo(0, 0);
    x.quadraticCurveTo(w, l * 0.45, 0, l);
    x.quadraticCurveTo(-w, l * 0.45, 0, 0);
    x.fill();
    x.restore();
  };

  const n = tur === 'igne' ? 1500 : 620;

  for (let i = 0; i < n; i++) {
    const a = r() * 6.283;
    const d = Math.pow(r(), 0.6) * 205;
    const px = 256 + Math.cos(a) * d;
    const py = 256 + Math.sin(a) * d;
    const k = i / n;
    x.globalAlpha = 1;
    const s = R[Math.floor(r() * R.length)];
    const L = 0.55 + 0.5 * k;
    const rgb = [1, 3, 5].map((q) => Math.min(255, parseInt(s.slice(q, q + 2), 16) * L * (0.85 + r() * 0.3)));
    yap(
      px,
      py,
      a - 1.57 + (r() - 0.5) * 2,
      tur === 'igne' ? 34 + r() * 16 : 24 + r() * 20,
      tur === 'igne' ? 2.6 : 11 + r() * 5,
      `rgb(${rgb.map(Math.round)})`,
    );
  }

  for (let i = 0; i < 900; i++) {
    const g = 60 + r() * 60;
    x.fillStyle = `rgb(${g},${(g * 0.85) | 0},${(g * 0.7) | 0})`;
    x.fillRect(r() * 40, 472 + r() * 40, 3, 12);
  }
  x.fillStyle = 'rgb(78,66,54)';
  x.globalCompositeOperation = 'destination-over';
  x.fillRect(0, 468, 44, 44);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return (dokular[tur] = t);
}

function agac({ govde, gr, taclar, kart, boy, tohum = 1, dik = 0.3, renk = [1, 1, 1] }) {
  // taclar: [x,y,z,rx,ry,rz]
  const r = zar(tohum * 77 + 13);
  const p = [];
  const n = [];
  const u = [];
  const c = [];
  const ix = [];
  const S = 6;

  for (let j = 0; j <= 3; j++) {
    for (let i = 0; i <= S; i++) {
      const a = (i / S) * 6.283;
      const t = j / 3;
      const R = gr * (1 - t * 0.6) * (j ? 1 : 1.4);
      p.push(Math.cos(a) * R, govde * t, Math.sin(a) * R);
      n.push(Math.cos(a), 0, Math.sin(a));
      u.push(0.01 + (0.06 * i) / S, 0.005 + 0.07 * t);
      c.push(0.4, 0.4, 0.4, 1);
    }
  }

  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < S; i++) {
      const a = j * (S + 1) + i;
      ix.push(a, a + S + 1, a + 1, a + 1, a + S + 1, a + S + 2);
    }
  }
  const V = taclar.map((t) => t[3] * t[4] * t[5]);
  const TV = V.reduce((a, b) => a + b);

  taclar.forEach((t, k) => {
    const m = Math.max(3, Math.round((kart * V[k]) / TV));

    for (let i = 0; i < m; i++) {
      const y = 1 - ((i + 0.5) * 2) / m;
      const a = i * 2.39996 + k;
      const q = Math.sqrt(1 - y * y);
      const rr = 0.62 + r() * 0.38;
      const d = [Math.cos(a) * q, y, Math.sin(a) * q];
      const o = [t[0] + d[0] * t[3] * rr, t[1] + d[1] * t[4] * rr, t[2] + d[2] * t[5] * rr];
      const s = boy * (0.8 + r() * 0.5);
      const N = new THREE.Vector3(d[0] / t[3], d[1] / t[4] + 0.12, d[2] / t[5]).normalize();
      const e = new THREE.Vector3(r() - 0.5, (r() - 0.5) * dik, r() - 0.5).cross(N).normalize();
      const f = new THREE.Vector3().crossVectors(N, e);
      const eg = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.9);
      e.addScaledVector(N, eg.x).normalize();
      f.addScaledVector(N, eg.y).normalize();

      const ao =
        0.5 * (0.42 + 0.58 * Math.min(1, Math.max(0, (d[1] * rr + 0.75) / 1.35))) * (0.55 + 0.45 * rr);
      const b = p.length / 3;

      for (const [x, z, U, W] of [
        [-1, -1, 0.06, 0.06],
        [1, -1, 0.94, 0.06],
        [1, 1, 0.94, 0.94],
        [-1, 1, 0.06, 0.94],
      ]) {
        p.push(
          o[0] + (e.x * x + f.x * z) * s,
          o[1] + (e.y * x + f.y * z) * s,
          o[2] + (e.z * x + f.z * z) * s,
        );
        n.push(N.x, N.y, N.z);
        u.push(U, W);
        c.push(ao * renk[0], ao * renk[1], ao * renk[2], 1);
      }

      ix.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
  });

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
  g.setAttribute('renk', new THREE.Float32BufferAttribute(c, 4));
  g.setAttribute('uvm', new THREE.Float32BufferAttribute(new Float32Array(u.length), 2));
  g.setIndex(ix);
  return g;
}

const TIP = {
  orman: {
    d: 'genis',
    g: () =>
      agac({
        govde: 6,
        gr: 0.22,
        kart: 70,
        boy: 1.35,
        taclar: [
          [0, 7.6, 0, 3.4, 2.6, 3.4],
          [1.9, 6.2, 0.8, 2.3, 1.7, 2.3],
          [-1.7, 6.6, -1, 2.4, 1.8, 2.4],
        ],
        renk: [0.85, 0.9, 0.8],
      }),
  },
  uzak: {
    d: 'genis',
    g: () =>
      agac({
        govde: 4,
        gr: 0.25,
        kart: 16,
        boy: 2.6,
        taclar: [[0, 6, 0, 3.4, 3, 3.4]],
        renk: [0.8, 0.9, 0.75],
      }),
  },
  fistik: {
    d: 'igne',
    g: () =>
      agac({
        govde: 12.5,
        gr: 0.42,
        kart: 150,
        boy: 1.25,
        taclar: [
          [0, 13.8, 0, 5.6, 1.7, 5.6],
          [2.6, 13, 1.5, 3, 1.2, 3],
          [-2.4, 13.2, -1.6, 3, 1.2, 3],
        ],
      }),
  },
  servi: {
    d: 'igne',
    g: () => agac({ govde: 2, gr: 0.2, kart: 150, boy: 0.62, dik: 2, taclar: [[0, 6.6, 0, 1.0, 6, 1.0]] }),
  },
  bodurservi: {
    d: 'igne',
    g: () =>
      agac({
        govde: 0.8,
        gr: 0.12,
        kart: 170,
        boy: 0.42,
        dik: 2,
        taclar: [[0, 2.6, 0, 0.72, 2.3, 0.72]],
        renk: [0.85, 0.9, 0.85],
      }),
  },
  uzakson: {
    d: 'sonbahar',
    son: 1,
    g: () => agac({ govde: 3, gr: 0.16, kart: 11, boy: 2.1, taclar: [[0, 4.4, 0, 2.3, 2.1, 2.3]] }),
  },
  calison: {
    d: 'sonbahar',
    son: 1,
    g: () => agac({ govde: 0.3, gr: 0.05, kart: 20, boy: 0.5, taclar: [[0, 0.8, 0, 1.0, 0.8, 1.0]] }),
  },
  sonbahar: {
    d: 'sonbahar',
    son: 1,
    g: () =>
      agac({
        govde: 3.2,
        gr: 0.13,
        kart: 34,
        boy: 1.0,
        taclar: [
          [0, 4.3, 0, 1.9, 1.9, 1.9],
          [0.9, 3.5, 0.4, 1.3, 1.1, 1.3],
        ],
      }),
  },
  cam: {
    d: 'igne',
    g: () =>
      agac({
        govde: 3.4,
        gr: 0.14,
        kart: 40,
        boy: 0.95,
        taclar: [
          [0, 5.6, 0, 1.3, 1.6, 1.3],
          [0, 3.8, 0, 2.0, 1.2, 2.0],
        ],
      }),
  },
  cali: {
    d: 'genis',
    g: () => agac({ govde: 0.3, gr: 0.05, kart: 26, boy: 0.55, taclar: [[0, 0.8, 0, 1.0, 0.8, 1.0]] }),
  },
};

const geo = {};

export function bitkiEkle(d, tur, l) {
  const t = TIP[tur];
  geo[tur] ??= t.g();
  const k = doku(t.d);
  const m = malzeme(d.u, 'yaprak', {
    cift: true,
    u: { uDoku: { value: k } },
    d: { ORNEK: 1, YAPRAK: 1, ALFA: 1, CIFT: 1, DUZ: 1, ...(t.son ? { SON: 1 } : {}) },
  });
  return d.ornek(geo[tur], m, l, { golge: golgeMalzeme({ doku: k, d: { ORNEK: 1, YAPRAK: 1 } }) });
}

// Uzaktaki şehir: üç apartman tipi
export function binaEkle(d, tur, l) {
  const [w, h, e] = [
    [24, 34, 15],
    [16, 27, 14],
    [24, 17, 18],
  ][+tur.at(-1)];
  geo[tur] ??= (() => {
    const g = new THREE.BoxGeometry(w, h, e).translate(0, h / 2, 0);
    const n = g.attributes.position.count;
    g.setAttribute('uvm', new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2));
    g.setAttribute('renk', new THREE.Float32BufferAttribute(new Float32Array(n * 4).fill(0.5), 4));
    return g;
  })();
  return d.ornek(geo[tur], malzeme(d.u, 'sehir', { d: { ORNEK: 1, DUZ: 1 } }), l, {
    golgesiz: true,
    grup: 'bina',
  });
}
