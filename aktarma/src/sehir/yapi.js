// Hatların yapıları: raylar, tüneller, köprüler, duraklar, anıtlar ve trafik
import * as THREE from 'three';
import { YOL, HATLAR, yuk, BANK, kis } from '../harita.js';
import { vapur } from '../arac.js';
import { U, Kalip, DUZ, DUZ2, KESIK, KESIK2, ORNEK, golgeYama, ag, rs, V3 } from './malzeme.js';

// Bir hat boyunca kesit süpür. prof: [yana, yukarı, renk, ışık?]; yana artı = hattın sağı (yan verilirse arka duvar yönü)
export function serit(
  i,
  prof,
  { sec = () => true, malzeme = DUZ2, yan = 1, a = 0, b = 1e9, kapali = false } = {},
) {
  const y = YOL[i];
  const P = [];
  const R = [];
  const S = [];
  const I = [];
  const c = new THREE.Color();
  let on = null;

  const halka = (k) => {
    const s = k * y.d;
    const q = y.p[k];
    const d = y.yon(s);
    const L = Math.hypot(d[0], d[2]) || 1;
    const nx = (-d[2] / L) * yan;
    const nz = (d[0] / L) * yan;
    return prof.map(([u, v]) => [q[0] + nx * u, q[1] + v, q[2] + nz * u]);
  };

  for (let k = 0; k <= y.n; k++) {
    const s = k * y.d;
    if (s < a || s > b || !sec(y.tur?.[k], k, s)) {
      on = null;
      continue;
    }
    const h = halka(k);

    if (on) {
      for (let j = 0; j < prof.length - (kapali ? 0 : 1); j++) {
        const m = (j + 1) % prof.length;
        const n = P.length / 3;
        for (const q of [on[j], on[m], h[j], h[m]]) {
          P.push(...q);
        }
        c.set(prof[j][2]);
        for (let t = 0; t < 4; t++) {
          R.push(c.r, c.g, c.b);
          S.push(prof[j][3] ?? 0);
        }
        I.push(n, n + 1, n + 2, n + 2, n + 1, n + 3);
      }
    }

    on = h;
  }

  const g = new THREE.BufferGeometry();
  if (!P.length) return new THREE.Group();

  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(R, 3));
  g.setAttribute('isik', new THREE.Float32BufferAttribute(S, 1));
  g.setIndex(I);
  g.computeVertexNormals();

  const m = new THREE.Mesh(g, malzeme);
  m.receiveShadow = true;
  return m;
}

const cer = (i, s) => {
  const p = YOL[i].yer(s);
  const d = YOL[i].yon(s);
  const L = Math.hypot(d[0], d[2]) || 1;
  return { p, d, nx: -d[2] / L, nz: d[0] / L, ry: Math.atan2(d[0], d[2]) };
};

const yerde = (t) => t === 'yer';
const tunelde = (t) => t === 'tunel';
const koprude = (t) => t === 'kopru';

export function anit(kalip, x, z, { ry = 0, s = 1, y } = {}) {
  const m = new THREE.InstancedMesh(kalip.bitir(), ORNEK, 1);
  const o = new THREE.Object3D();
  o.position.set(x, y ?? yuk(x, z) - 0.3, z);
  o.rotation.y = ry;
  o.scale.setScalar(s);
  o.updateMatrix();
  m.setMatrixAt(0, o.matrix);
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = false;
  m.customDepthMaterial = golgeYama();
  return m;
}

// Tabela
export function tabela(yazi, renk, yaziR = '#fff', w = 512, h = 96, font = 'Overpass Variable') {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  x.fillStyle = renk;
  x.fillRect(0, 0, w, h);
  x.fillStyle = yaziR;
  let p = h * 0.62;
  do {
    x.font = `800 ${p}px "${font}"`;
    p -= 2;
  } while (x.measureText(yazi).width > w * 0.9);
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(yazi, w / 2, h * 0.55);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return new THREE.MeshBasicMaterial({ map: t });
}

const insanlar = [];
const kisi = (x, y, z, s = 1) => insanlar.push([x, y, z, s]);

export function insanKur() {
  const k = new Kalip()
    .silindir('#ffffff', 0, 0.62, 0, 0.2, 0.34, 1.0, {}, 8)
    .top('#e8b48c', 0, 1.38, 0, 0.27)
    .silindir('#2b2f3d', 0, 0.12, 0, 0.24, 0.24, 0.3, {}, 8);
  const g = k.bitir();
  const m = new THREE.InstancedMesh(g, DUZ, insanlar.length);
  const o = new THREE.Object3D();
  const c = new THREE.Color();

  const R = [
    '#d8432f',
    '#2f6fb8',
    '#f0b429',
    '#2f8f5b',
    '#f4efe6',
    '#7a4fb5',
    '#e87aa4',
    '#38424f',
    '#ef7f3a',
  ];

  insanlar.forEach(([x, y, z, s], i) => {
    o.position.set(x, y, z);
    o.rotation.y = rs() * 6;
    o.scale.setScalar(s * (0.9 + rs() * 0.25));
    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
    m.setColorAt(i, c.set(R[Math.floor(rs() * R.length)]));
  });
  m.castShadow = true;
  m.frustumCulled = false;
  return m;
}

export function hatlar() {
  const g = new THREE.Group();
  const ASF = '#55565c';
  const CIZ = '#efe9da';
  const RAY = '#a9adb3';
  const TAS = '#a79c8c';
  const BET = '#cfc8bc';

  const yolProf = (w) => [
    [-w - 0.8, -0.3, BET],
    [-w - 0.8, 0.2, BET],
    [-w, 0.2, ASF],
    [-w, 0.05, ASF],
    [w, 0.05, BET],
    [w, 0.2, BET],
    [w + 0.8, 0.2, BET],
    [w + 0.8, -0.3, BET],
  ];

  const ray = (i, o = {}) => {
    for (const u of [-0.78, 0.78]) {
      g.add(
        serit(
          i,
          [
            [u - 0.09, 0.06, RAY],
            [u - 0.09, 0.2, RAY],
            [u + 0.09, 0.2, RAY],
            [u + 0.09, 0.06, RAY],
          ],
          o,
        ),
      );
    }
  };

  const kesik = (i, u, w, o = {}) =>
    g.add(
      serit(
        i,
        [
          [u - w, 0.09, CIZ],
          [u + w, 0.09, CIZ],
        ],
        { malzeme: KESIK2, ...o, sec: (t, k, s) => (o.sec?.(t) ?? true) && k % 5 < 3 },
      ),
    );

  // Otobüs yolu ve metrobüs yolu
  g.add(serit(0, yolProf(4.6), { malzeme: KESIK2 }));
  kesik(0, 0, 0.1);

  const mt = yolProf(6.2);
  g.add(serit(1, mt, { sec: yerde, malzeme: KESIK2 }));
  kesik(1, 3.1, 0.08);
  kesik(1, -3.1, 0.08);

  for (const u of [-2.4, 2.4]) {
    g.add(
      serit(
        1,
        [
          [u - 0.12, 0.05, '#e4571b'],
          [u - 0.12, 0.45, '#e4571b'],
          [u + 0.12, 0.45, '#e4571b'],
          [u + 0.12, 0.05, '#e4571b'],
        ],
        { malzeme: KESIK2, sec: (t, k) => k % 2 === 0 || true },
      ),
    );
  }

  // Boğaz köprüsü tabliyesi
  const tab = [
    [-6.4, 0.9, '#d8dde0'],
    [-6.4, -0.9, '#b9c2c8'],
    [-3, -1.7, '#aeb8bf'],
    [3, -1.7, '#b9c2c8'],
    [6.4, -0.9, '#d8dde0'],
    [6.4, 0.9, '#d8dde0'],
    [6, 0.9, '#d8dde0'],
    [6, 0.05, ASF],
    [-6, 0.05, '#d8dde0'],
    [-6, 0.9, '#d8dde0'],
  ];

  g.add(serit(1, tab, { sec: koprude }));

  {
    const k = new Kalip();
    const Y = YOL[1];
    const ku = [Y.bul(-82, -226), Y.bul(82, -226)];
    const [A, B] = ku.map((s) => cer(1, s));
    const T = 33;
    const M = '#8d9aa5';

    for (const q of [A, B]) {
      for (const n of [-6.9, 6.9]) {
        k.kutu(M, q.p[0], q.p[1] / 2 + T / 2 - 4, q.p[2] + n, 2.4, q.p[1] + T + 8, 1.5);
      }
      for (const h of [8, T * 0.55, T - 0.8]) {
        k.kutu(M, q.p[0], q.p[1] + h, q.p[2], 1.7, 1.8, 13);
      }
      for (const n of [-6.9, 6.9]) {
        k.kure('#ff4030', q.p[0], q.p[1] + T + 0.8, q.p[2] + n, 0.55, 0.55, 0.55, { isik: 1 });
      }
    }

    const bas = Y.bul(-150, -225);
    const son = Y.bul(134, -216);

    for (const n of [-6.6, 6.6]) {
      let on = null;

      for (let s = bas; s <= son + 0.1; s += 3) {
        const q = cer(1, s);
        const sa = ku[0];
        const sb = ku[1];
        let h;
        if (s < sa) {
          h = T * ((s - bas) / (sa - bas)) ** 1.25;
        } else if (s > sb) {
          h = T * ((son - s) / (son - sb)) ** 1.25;
        } else {
          const t = ((s - sa) / (sb - sa)) * 2 - 1;
          h = 3 + (T - 3) * t * t;
        }
        const v = V3(q.p[0] + q.nx * n, q.p[1] + Math.max(0.5, h), q.p[2] + q.nz * n);
        if (on) {
          k.cizgi('#c9d1d6', on, v, 0.24);
        }
        if ((s > sa && s < sb) || true) {
          k.cizgi('#c9d1d6', V3(v.x, q.p[1] + 0.5, v.z), v, 0.06);
        }

        if (Math.round((s - bas) / 3) % 2 === 0) {
          k.top(
            Math.round((s - bas) / 6) % 2 ? '#ff5a4d' : '#7db4ff',
            v.x,
            v.y + 0.2,
            v.z,
            0.22,
            0.22,
            0.22,
            { isik: 0.9 },
          );
        }

        on = v;
      }
    }

    for (const [x, z] of [
      [-140, -225],
      [-118, -226],
      [116, -222],
      [132, -217],
    ]) {
      const h = 28;
      const y0 = yuk(x, z);
      if (h > y0) {
        k.kutu('#c4c9cb', x, (h + y0) / 2, z, 3, h - y0, 9);
      }
    }

    g.add(ag(k));
  }

  // Raylı hatlar, yer üstü: balast + ray
  for (const i of [2, 3, 6, 7]) {
    const w = 2.3;

    g.add(
      serit(
        i,
        [
          [-w - 0.9, -0.35, TAS],
          [-w, 0.05, i > 5 ? '#8fae63' : TAS],
          [w, 0.05, TAS],
          [w + 0.9, -0.35, TAS],
        ],
        { sec: yerde, malzeme: KESIK2 },
      ),
    );

    ray(i, { sec: (t) => t !== 'kopru' || true });
  }

  g.add(
    serit(
      4,
      [
        [-6.4, 0.02, '#b9aa96'],
        [-1.6, 0.05, '#8f8478'],
        [1.6, 0.05, '#b9aa96'],
        [6.4, 0.02, '#b9aa96'],
        [6.4, -0.9, '#8f8478'],
        [-6.4, -0.9, '#8f8478'],
        [-6.4, 0.02, '#8f8478'],
      ],
      { malzeme: DUZ2, b: 121 },
    ),
  );

  ray(4, { b: 121 });

  // Tüneller: taban, arka kemer
  const kemer = (r, h, r1, r2) => {
    const l = [
      [-4.6, -0.6, '#6b6660'],
      [-4.6, 0.05, '#7a746d'],
      [4.2, 0.05, r1],
    ];
    for (let a = 0; a <= 7; a++) {
      const t = (a / 7) * Math.PI * 0.62;
      l.push([
        4.2 - (1 - Math.cos(t)) * 3.0 + Math.sin(t) * 0.5,
        0.4 + Math.sin(t * 0.8) * h,
        a % 2 ? r1 : r2,
      ]);
    }
    return l;
  };

  g.add(serit(2, kemer(4, 6.4, '#c9d3d6', '#aebbc0'), { sec: tunelde }));
  g.add(serit(3, kemer(4, 6.2, '#d9d4c8', '#c3bcac'), { sec: tunelde, yan: -1 }));
  g.add(serit(5, kemer(4, 6, '#c08a63', '#a8744f'), { sec: tunelde, yan: -1 }));
  ray(5);

  // Tüp geçit: deniz altındaki halkalar
  {
    const y = YOL[2];
    const k = new Kalip();
    for (let s = 250; s < 520; s += 13.5) {
      const q = cer(2, s);
      k.kutu('#e9c46a', q.p[0] + q.nx * 4.3, q.p[1] + 3.2, q.p[2] + q.nz * 4.3, 0.35, 6.4, 0.5, { ry: q.ry });
      k.kure('#fff2c4', q.p[0] + q.nx * 3.6, q.p[1] + 6, q.p[2] + q.nz * 3.6, 0.28, 0.28, 0.28, { isik: 1 });
    }

    for (const [i, a, b, yn] of [
      [2, 165, 250, 1],
      [2, 520, 720, 1],
      [3, 20, 170, -1],
      [3, 305, 440, -1],
      [5, 2, 70, -1],
    ]) {
      for (let s = a; s < b; s += 9) {
        const q = cer(i, s);

        k.kure(
          '#ffe9b8',
          q.p[0] + q.nx * 3.5 * yn,
          q.p[1] + 5.9,
          q.p[2] + q.nz * 3.5 * yn,
          0.26,
          0.26,
          0.26,
          { isik: 1 },
        );
      }
    }

    g.add(ag(k, DUZ, false));
  }

  // Haliç Metro Köprüsü
  g.add(
    serit(
      3,
      [
        [-3.6, 0.7, '#e8ecee'],
        [-3.6, -1.1, '#cfd6da'],
        [0, -1.9, '#cfd6da'],
        [3.6, -1.1, '#e8ecee'],
        [3.6, 0.7, '#e8ecee'],
        [3.3, 0.7, '#e8ecee'],
        [3.3, 0.02, '#a7adb2'],
        [-3.3, 0.02, '#e8ecee'],
        [-3.3, 0.7, '#e8ecee'],
      ],
      { sec: koprude },
    ),
  );

  {
    const k = new Kalip();
    const x = -235;

    for (const z of [79, 109]) {
      k.silindir('#dfe5e8', x, 11, z, 0.5, 1.1, 46);
      k.kure('#ff4030', x, 34.6, z, 0.4, 0.4, 0.4, { isik: 1 });
      for (const y of [-1, 1]) {
        for (let j = 1; j <= 7; j++) {
          for (const n of [-3.4, 3.4]) {
            k.cizgi('#eef2f3', V3(x, 33 - j * 1.6, z), V3(x + n, 15, z + y * (3 + j * 3.1)), 0.07);
          }
        }
      }
    }

    k.kutu('#dfe5e8', x - 4.6, 15.3, 94, 2, 0.4, 26);
    k.kutu('#dfe5e8', x + 4.6, 15.3, 94, 2, 0.4, 26);
    for (const n of [-5.4, 5.4]) {
      for (let j = 0; j < 5; j++) {
        kisi(x + (n > 0 ? 4.6 : -4.6), 15.5, 84 + j * 5 + rs());
      }
    }
    for (const z of [60, 134, 146]) {
      k.kutu('#cfd6da', x, 6, z, 2.4, 14, 2);
    }
    g.add(ag(k));
  }

  // Galata Köprüsü: üstte tramvay, altta balıkçılar
  {
    const s0 = YOL[6].bul(-125, 62);
    const s1 = YOL[6].bul(-125, 126);

    g.add(
      serit(
        6,
        [
          [-7, 1, '#d5dde2'],
          [-7, -1.0, '#93a5b3'],
          [7, -1.0, '#93a5b3'],
          [7, 1, '#d5dde2'],
          [6.7, 1, '#d5dde2'],
          [6.7, 0.22, '#c8bfae'],
          [4.4, 0.22, '#c8bfae'],
          [4.4, 0.04, ASF],
          [-4.4, 0.04, '#c8bfae'],
          [-4.4, 0.22, '#c8bfae'],
          [-6.7, 0.22, '#d5dde2'],
          [-6.7, 1, '#d5dde2'],
        ],
        { a: s0 - 4, b: s1 + 4 },
      ),
    );

    const k = new Kalip();

    for (let s = s0; s < s1; s += 2.5) {
      const q = cer(6, s);
      if (Math.abs(q.p[2] - 94) > 12 && Math.round((s - s0) / 2.5) % 3 === 0) {
        for (const n of [-5, 5]) {
          k.silindir('#7f8f9c', q.p[0] + n, q.p[1] / 2 - 4, q.p[2], 0.7, 0.8, q.p[1] + 6);
        }
      }

      for (const n of [-6.2, 6.2]) {
        if (rs() < 0.72) {
          kisi(q.p[0] + n, q.p[1] + 0.22, q.p[2]);
          k.cizgi(
            '#3a3128',
            V3(q.p[0] + n, q.p[1] + 1.2, q.p[2]),
            V3(q.p[0] + n * 1.65, q.p[1] + 3.4, q.p[2] + 0.3),
            0.045,
          );
          k.cizgi(
            '#f2f2ee',
            V3(q.p[0] + n * 1.65, q.p[1] + 3.4, q.p[2] + 0.3),
            V3(q.p[0] + n * 1.75, 0, q.p[2] + 0.3),
            0.015,
          );
        }
      }
    }

    g.add(ag(k));
  }

  // Katener: T1 ve T2'de var, T5'te yok
  {
    const k = new Kalip();

    for (const [i, ad, u] of [
      [6, 17, 3.4],
      [4, 16, 5.2],
    ]) {
      let on = null;

      for (let s = 6; s < YOL[i].L; s += ad) {
        const q = cer(i, s);
        const h = q.p[1] + 5.6;
        const v = V3(q.p[0], h, q.p[2]);
        const d = V3(q.p[0] - q.nx * u, q.p[1], q.p[2] - q.nz * u);
        k.cizgi('#5b646c', d, V3(d.x, h + 0.3, d.z), 0.12);
        k.cizgi('#5b646c', V3(d.x, h + 0.2, d.z), v, 0.06);
        if (on) {
          k.cizgi('#4a5258', on, v, 0.035);
        }
        on = v;
      }
    }

    g.add(ag(k));
  }

  // Teleferik halatı ve direkler
  {
    const k = new Kalip();
    const Y = YOL[8];
    let on = null;
    for (let s = 0; s <= Y.L; s += 3) {
      const p = Y.yer(s);
      const v = V3(p[0], p[1] + 5.3, p[2]);
      if (on) {
        k.cizgi('#39434a', on, v, 0.09);
        k.cizgi('#39434a', on.clone().add(V3(-4, 0, 1.8)), v.clone().add(V3(-4, 0, 1.8)), 0.09);
      }
      on = v;
    }
    const a = Y.yer(0);
    const b = Y.yer(Y.L);

    for (const p of [a, b]) {
      const y0 = yuk(p[0], p[2]);

      {
        const e = p === a ? 1 : -1;
        const d = Y.yon(p === a ? 0 : Y.L, 2);
        const bx = p[0] - d[0] * 6 * e;
        const bz = p[2] - d[2] * 6 * e;
        k.silindir('#dfe3e2', bx, p[1] + 5.3, bz, 2.6, 2.6, 0.5, {}, 22)
          .silindir('#e4571b', bx, p[1] + 5.3, bz, 2.7, 2.7, 0.2, {}, 22)
          .kutu('#9aa6a8', bx, (y0 + p[1] + 5) / 2, bz, 1.4, p[1] + 5 - y0 + 1, 1.4);
        k.cizgi('#39434a', V3(p[0], p[1] + 5.3, p[2]), V3(bx, p[1] + 5.3, bz), 0.09);
      }

      k.kutu('#c9c2b2', p[0], p[1] - 0.5, p[2] + 3.4, 9, 0.7, 4);
      k.kutu('#c9c2b2', p[0], (y0 + p[1] - 0.7) / 2, p[2] + 4.4, 8, Math.max(0.6, p[1] - y0), 2.4);
      for (let j = 0; j < 4; j++) {
        kisi(p[0] - 3 + j * 2, p[1] - 0.15, p[2] + 3.2);
      }
    }

    g.add(ag(k));
  }

  // Duraklar: peron, tabela, bekleyenler
  HATLAR.forEach((h, i) => {
    if (h.su || h.tepe) return;
    const k = new Kalip();
    let son = [];

    h.durak.forEach(([ad, f], j) => {
      if (!i && !j) return;
      const s = h.s0 + (h.s1 - h.s0) * f;
      const q = cer(i, s);
      const t = YOL[i].tur[Math.round(s / YOL[i].d)];
      if (t === 'kopru' || ad.includes('Köprü')) return;
      const alt = t === 'tunel';
      const yan = h.yan ?? 1;
      const uz = i === 0 ? 9 : i === 4 ? 8 : 24;
      const u = alt ? 3.4 : i === 1 ? 7.6 : i === 0 ? -6.8 : 4.0;
      const e = alt ? yan : 1;
      const w = alt ? 1.6 : 2.4;

      const X = (a, b) => [q.p[0] + q.nx * a * e + q.d[0] * b, q.p[2] + q.nz * a * e + q.d[2] * b];

      const [px, pz] = X(u, 0);
      const y = q.p[1];
      if (i !== 4) {
        k.kutu('#d9d2c5', px, y + 0.2, pz, w, 0.7, uz, { ry: q.ry });
      }

      if (i !== 4) {
        k.kutu(
          '#f2c230',
          ...[X(u - Math.sign(u) * w * 0.44, 0)].flatMap(([a, b]) => [a, y + 0.57, b]),
          0.2,
          0.05,
          uz,
          { ry: q.ry },
        );
      }

      for (let n = 0; n < uz / 2.6; n++) {
        const [a, b] = X(u + (rs() - 0.3) * 0.7, (n + rs() * 0.6) * 2.6 - uz / 2 + 0.8);
        kisi(a, y + (i === 4 ? 0.05 : 0.55), b);
      }
      if (!alt && i !== 4) {
        for (const m of [-1, 1]) {
          const [a, b] = X(u + Math.sign(u) * 0.9, m * uz * 0.3);
          k.kutu('#5d6a72', a, y + 2, b, 0.2, 3.6, 0.2);
        }
        const [a, b] = X(u + Math.sign(u) * 0.3, 0);
        k.kutu(h.renk, a, y + 3.9, b, 2.6, 0.25, uz * 0.8, { ry: q.ry });
      }

      const lev = new THREE.Mesh(
        new THREE.PlaneGeometry(alt ? 14 : 8, alt ? 2.62 : 1.5),
        tabela(ad.toLocaleUpperCase('tr'), h.renk, h.yazi),
      );
      const [a, b] = X(alt ? 4.6 : u, 0);
      lev.position.set(a, y + (alt ? 9.4 : 4.9), b);
      lev.rotation.y = Math.atan2(-q.nx * (alt ? yan : -1), -q.nz * (alt ? yan : -1));
      if (i === 4) return;
      lev.material.side = alt ? THREE.FrontSide : THREE.FrontSide;
      g.add(lev);
    });

    if (k.g.length) {
      g.add(ag(k));
    }
  });

  // Taksim aktarması: yürüyen merdiven kesitte
  {
    const k = new Kalip();
    const l = [
      [-172, 4.6, -60],
      [-166, 8, -66],
      [-157, 14, -62],
      [-156, yuk(-156, -54), -54],
    ];

    for (let j = 0; j < 3; j++) {
      const a = l[j];
      const b = l[j + 1];

      for (let n = 0; n < 12; n++) {
        const t = n / 12;
        k.kutu(
          n % 2 ? '#4b525a' : '#59616a',
          a[0] + (b[0] - a[0]) * t,
          a[1] + (b[1] - a[1]) * t - 0.4,
          a[2] + (b[2] - a[2]) * t,
          2.2,
          0.35,
          2.2,
        );
      }
    }

    g.add(ag(k));
  }

  // Batıklar: Yenikapı katmanlarında
  {
    const k = new Kalip();
    const Y = YOL[2];

    for (const [s, dy, b] of [
      [556, 9.5, 1.5],
      [598, -8.5, 1.5],
      [622, 10.5, 1.2],
      [580, -14, 1.1],
    ]) {
      const q = cer(2, s);
      const o = 4.7;

      for (let j = -5; j <= 5; j++) {
        const h = 2.6 * (1 - (j / 6) ** 2) * b;

        k.kutu(
          '#d8a468',
          q.p[0] + q.nx * o + q.d[0] * j * b,
          q.p[1] + dy + h / 2 + Math.abs(j) * 0.12,
          q.p[2] + q.nz * o + q.d[2] * j * b,
          0.35,
          h,
          0.28,
          { ry: q.ry, rx: j * 0.07 },
        );
      }

      k.kutu('#c08a50', q.p[0] + q.nx * o, q.p[1] + dy, q.p[2] + q.nz * o, 0.5, 0.4, 11 * b, { ry: q.ry });

      for (let j = 0; j < 4; j++) {
        k.kure(
          '#c98a5b',
          q.p[0] + q.nx * o + q.d[0] * (7 + j * 0.9) * b,
          q.p[1] + dy + 0.4,
          q.p[2] + q.nz * o + q.d[2] * (7 + j * 0.9) * b,
          0.35,
          0.6,
          0.35,
        );
      }
    }

    g.add(ag(k, DUZ, false));
  }

  return g;
}

function cami(k, { minare = 2, r = 5, yuksek = 15, renk = '#e9e2d3', kub = '#7f97a3' } = {}) {
  k.kutu(renk, 0, r * 0.45, 0, r * 2.3, r * 0.9 + 1, r * 2.3)
    .kutu(renk, 0, r * 1.05, 0, r * 1.75, r * 0.5, r * 1.75)
    .silindir(renk, 0, r * 1.4, 0, r * 0.86, r * 0.9, r * 0.35, {}, 20)
    .kubbe(kub, 0, r * 1.55, 0, r * 0.84, r * 0.74);
  for (const [a, b] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    k.kubbe(kub, a * r * 0.86, r * 1.0, b * r * 0.86, r * 0.56, r * 0.5);
  }
  for (const [a, b] of [
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ]) {
    k.kubbe(kub, a * r * 0.92, r * 0.92, b * r * 0.92, r * 0.28);
  }
  k.cizgi('#e5bd4a', V3(0, r * 2.2, 0), V3(0, r * 2.6, 0), 0.09);
  const yer = [
    [1, 1],
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 0.0],
    [-1, 0.0],
  ];
  for (let j = 0; j < minare; j++) {
    const [a, b] = yer[j];
    const x = a * r * 1.32;
    const z = b * r * 1.32;
    k.silindir(renk, x, yuksek * 0.5, z, 0.42, 0.55, yuksek, {}, 10)
      .silindir(renk, x, yuksek * 0.7, z, 0.85, 0.5, 0.5, {}, 10)
      .koni('#5f7884', x, yuksek + 1.5, z, 0.5, 3, {}, 10)
      .kure('#ffd98a', x, yuksek * 0.7 + 0.5, z, 0.3, 0.3, 0.3, { isik: 0.6 });
  }
  for (let j = -2; j <= 2; j++) {
    for (const y of [-1, 1]) {
      k.kutu('#40505a', j * r * 0.4, r * 0.5, y * r * 1.16, r * 0.16, r * 0.4, 0.1, { isik: -1 });
      k.kutu('#40505a', y * r * 1.16, r * 0.5, j * r * 0.4, 0.1, r * 0.4, r * 0.16, { isik: -1 });
    }
  }
  return k;
}

export function anitlar() {
  const g = new THREE.Group();
  const K = () => new Kalip();

  {
    const k = K()
      .silindir('#d9c9a8', 0, 7.5, 0, 3.4, 3.8, 15, {}, 20)
      .silindir('#e6d8ba', 0, 15.6, 0, 3.9, 3.7, 1.2, {}, 20)
      .silindir('#d9c9a8', 0, 18, 0, 2.9, 3.0, 4, {}, 20)
      .silindir('#e6d8ba', 0, 20.3, 0, 3.3, 3.1, 0.6, {}, 20)
      .koni('#6d7f8c', 0, 24.4, 0, 3.4, 7.8, {}, 20)
      .cizgi('#e5bd4a', V3(0, 28, 0), V3(0, 30, 0), 0.1);

    for (let j = 0; j < 14; j++) {
      const a = (j / 14) * 6.283;
      k.kutu('#40505a', Math.cos(a) * 2.98, 18, Math.sin(a) * 2.98, 0.8, 2, 0.3, { ry: -a + 1.57, isik: -1 });
      if (j % 2) {
        k.kutu('#40505a', Math.cos(a) * 3.62, 10, Math.sin(a) * 3.62, 0.5, 1.3, 0.3, {
          ry: -a + 1.57,
          isik: -1,
        });
      }
    }

    g.add(anit(k, -154, 38, { s: 1.15 }));
  }

  g.add(
    anit(cami(K(), { minare: 6, r: 6, yuksek: 22 }), -168, 236),
    anit(cami(K(), { minare: 4, r: 6.2, yuksek: 18, renk: '#d99a80', kub: '#93a3a6' }), -148, 206),
    anit(cami(K(), { minare: 4, r: 6.6, yuksek: 21 }), -196, 163),
    anit(cami(K(), { r: 4.3, yuksek: 15 }), -138, 158),
    anit(cami(K(), { r: 2.8, yuksek: 11, renk: '#f4eee2' }), -88, -203),
    anit(cami(K(), { r: 4.6, yuksek: 15 }), -446, 63, { s: 0.5 }),
    anit(cami(K(), { r: 4, yuksek: 14 }), 105, 22),
    anit(cami(K(), { r: 3.6, yuksek: 13, renk: '#efe7da' }), -172, -88),
    anit(cami(K(), { r: 4.6, yuksek: 16 }), -300, 175),
  );

  // Kız Kulesi
  {
    const k = K()
      .silindir('#a89f90', 0, 0.6, 0, 5.4, 6.6, 2.2, {}, 18)
      .kutu('#efe6d2', 0, 3.2, 0, 7, 3.2, 5)
      .kutu('#efe6d2', 1.4, 6.5, 0, 3, 7.5, 3)
      .kutu('#c9b48a', 1.4, 10.4, 0, 3.6, 0.4, 3.6)
      .silindir('#6d7f8c', 1.4, 11.4, 0, 1.0, 1.3, 1.6)
      .kubbe('#5f7480', 1.4, 12.2, 0, 1.2, 1.6)
      .cizgi('#d8dde0', V3(1.4, 13.6, 0), V3(1.4, 17, 0), 0.07)
      .kutu('#d8342a', 2.2, 16.3, 0, 1.6, 1, 0.06);
    for (const x of [-2.2, -1, 1.4]) {
      k.kutu('#40505a', x, 3.6, 2.52, 0.6, 1.2, 0.1, { isik: -1 });
    }

    k.kutu('#40505a', 1.4, 8, 1.52, 0.7, 1.3, 0.1, { isik: -1 }).kure(
      '#ffe6a0',
      1.4,
      11.4,
      0,
      0.7,
      0.7,
      0.7,
      { isik: 1 },
    );

    g.add(anit(k, 51, 64, { y: 0, s: 1.15 }));
  }

  // Haydarpaşa
  {
    const k = K().kutu('#d8bd8d', 0, 5, 0, 24, 11, 9).kutu('#5d6d78', 0, 11.6, 0, 24.6, 2.4, 9.4);
    for (const x of [-11, 11]) {
      k.silindir('#d8bd8d', x, 7, 4, 2.3, 2.3, 15).koni('#5d6d78', x, 17.4, 4, 2.6, 6);
    }
    for (let j = -4; j <= 4; j++) {
      for (const y of [3, 6.4]) {
        k.kutu('#40505a', j * 2.2, y + 0.6, 4.55, 1, 2, 0.1, { isik: -1 });
      }
    }
    k.kutu('#eadfc4', 0, 12, 4.4, 5, 5, 0.6).silindir('#fff6df', 0, 12.4, 4.75, 1.4, 1.4, 0.2, {
      rx: 1.5708,
      isik: 0.4,
    });
    g.add(anit(k, 150, 102, { ry: -1.0 }));
  }

  // Dolmabahçe
  {
    const k = K()
      .kutu('#f3ecdc', 0, 3.2, 0, 34, 6.4, 7)
      .kutu('#f8f2e4', 0, 5, 0, 9, 10, 8.4)
      .kutu('#dccfb4', 0, 6.7, 0, 34.6, 0.5, 7.6)
      .kutu('#dccfb4', 0, 10.2, 0, 9.6, 0.5, 9);

    for (let j = -8; j <= 8; j++) {
      k.kutu('#40505a', j * 2, 3.4, 3.55, 0.8, 2.6, 0.1, { isik: -1 }).kutu(
        '#40505a',
        j * 2,
        3.4,
        -3.55,
        0.8,
        2.6,
        0.1,
        { isik: -1 },
      );
    }

    g.add(anit(k, -86, -22, { ry: 1.62 }));
  }

  // Taksim Anıtı
  {
    const k = K()
      .silindir('#cfc7b8', 0, 0.25, 0, 5, 5, 0.5, {}, 24)
      .kutu('#d9cdbb', 0, 3.6, 0, 3, 6.4, 3)
      .kutu('#c25f49', 0, 7, 0, 3.4, 0.6, 3.4)
      .kubbe('#d9cdbb', 0, 7.2, 0, 1.3, 1);
    for (let j = 0; j < 6; j++) {
      k.silindir('#5c5348', Math.cos(j) * 1.9, 1.6, Math.sin(j) * 1.9, 0.25, 0.35, 2.2);
    }
    g.add(anit(k, -149, -66));
    for (let j = 0; j < 26; j++) {
      const a = rs() * 6.3;
      const r = 5.5 + rs() * 7;
      kisi(-152 + Math.cos(a) * r, yuk(-152 + Math.cos(a) * r, -64 + Math.sin(a) * r), -64 + Math.sin(a) * r);
    }
  }

  // Çamlıca Kulesi ve Levent
  g.add(
    anit(
      K()
        .silindir('#e6e9ea', 0, 20, 0, 1.6, 3.4, 40)
        .kure('#f4f6f6', 0, 38, 0, 5, 9, 5)
        .silindir('#e6e9ea', 0, 54, 0, 0.3, 0.9, 20)
        .kure('#ff4030', 0, 64.4, 0, 0.6, 0.6, 0.6, { isik: 1 }),
      226,
      -112,
    ),
  );

  // Piyer Loti kahvesi
  {
    const k = K()
      .kutu('#f0dcc0', -7, 2, -2, 5, 4, 9)
      .kutu('#c5603c', -7, 4.2, -2, 6, 0.5, 10)
      .kutu('#7a4a30', -4.4, 1.6, -2, 0.2, 2.4, 6)
      .kutu('#d6c7a6', 5, 0.2, 0, 12, 0.4, 14);
    for (let j = 0; j < 9; j++) {
      const x = 1.5 + (j % 3) * 3.6;
      const z = -4.5 + Math.floor(j / 3) * 4.4;
      k.silindir('#f6efe2', x, 1.1, z, 0.9, 0.9, 0.14)
        .silindir('#6b4a33', x, 0.6, z, 0.1, 0.1, 1)
        .kure('#c0341f', x + 0.2, 1.35, z, 0.16, 0.24, 0.16)
        .kutu('#2f7f77', x + 1.2, 0.7, z, 0.7, 0.8, 0.7);
    }
    const x = -500;
    const z = -96;
    const y = yuk(x, z);
    g.add(anit(k, x, z, { ry: 0.3 }));
    for (let j = 0; j < 9; j++) {
      kisi(x + 2 + (j % 3) * 3.2, y + 0.5, z - 3 + Math.floor(j / 3) * 4);
    }
  }

  // Beşiktaş durağı: yolculuğun başı ve sonu
  {
    const k = K().kutu('#d6cfc2', 0, -0.6, 0, 10.4, 2, 19).kutu('#b9b0a0', 0, 0.42, 0, 9.4, 0.06, 18);
    g.add(anit(k, -90.6, -57, { y: 2.85 }));
    const d = K();
    const [x, y, z] = BANK;
    d.kutu('#4b5a63', x, y - 0.12, z, 2.1, 0.24, 6.4)
      .kutu('#4b5a63', x - 0.0, y - 0.7, z - 2.6, 1.6, 1.2, 0.3)
      .kutu('#4b5a63', x, y - 0.7, z + 2.6, 1.6, 1.2, 0.3);

    for (const b of [-4.2, 4.2]) {
      d.kutu('#2f3b43', x + 1.7, y + 1.6, z + b, 0.25, 6.4, 0.25);
    }
    d.kutu('#f5b800', x + 0.3, y + 4.9, z, 4.8, 0.35, 9.6)
      .kutu('#fff2c4', x + 0.3, y + 4.68, z, 3.6, 0.12, 8, { isik: 0.8 })
      .kutu('#9fc3cc', x + 0.6, y + 1.4, z - 4.1, 2, 4, 0.1, { isik: -0.35 })
      .kutu('#9fc3cc', x + 0.6, y + 1.4, z + 4.1, 2, 4, 0.1, { isik: -0.35 });
    d.silindir('#39434a', x - 2.6, y + 1.6, z + 6.2, 0.13, 0.13, 6.6);
    g.add(ag(d));

    const t = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 1.4), tabela('BEŞİKTAŞ', '#1c1a14', '#f5b800'));
    t.position.set(x + 0.4, y + 5.85, z + 0);
    t.rotation.y = 1.1;
    t.material.side = THREE.DoubleSide;
    g.add(t);

    const l = new THREE.Mesh(new THREE.CircleGeometry(1.15, 28), tabela('D', '#1f6fd0', '#fff', 128, 128));
    l.position.set(x - 2.6, y + 5.4, z + 6.4);
    l.rotation.y = 1.1;
    g.add(l);
    kisi(x + 0.6, 3.28, z + 5.6, 1.15);
    kisi(x + 1.6, 3.28, z + 7.4, 1.15);
    kisi(x + 0.4, 3.28, z - 6, 1.15);
  }

  // İskeleler
  {
    const k = K();
    k.kutu('#8b6b4c', -80, 1.1, -63, 14, 0.5, 9);
    for (const a of [-86, -80, -74]) {
      for (const b of [-66.5, -59.5]) {
        k.silindir('#5b4632', a, -1, b, 0.3, 0.3, 5);
      }
    }
    k.kutu('#8b6b4c', -431, 1.1, 12, 9, 0.5, 10).kutu('#8b6b4c', -116, 1.1, 73, 10, 0.5, 9);
    g.add(ag(k));
    for (let j = 0; j < 9; j++) {
      kisi(-85 + rs() * 11, 1.35, -66 + rs() * 7);
    }
  }

  for (let j = 0; j < 46; j++) {
    const s = 44 + rs() * 72;
    const q = cer(4, s);
    const n = (rs() < 0.5 ? -1 : 1) * (2.6 + rs() * 3.2);
    kisi(q.p[0] + q.nx * n, q.p[1] + 0.05, q.p[2] + q.nz * n);
  }
  return g;
}

// Kendi hâlinde gezenler: tekneler, martılar, köprüdeki arabalar, balıklar
export class Trafik {
  constructor() {
    this.g = new THREE.Group();
    const govde = (r) =>
      new Kalip()
        .kutu(r, 0, 0.5, 0, 2.4, 1.6, 8)
        .koni(r, 0, 0.5, 5.2, 1.2, 2.6, { rx: 1.5708 }, 4)
        .kutu('#ffffff', 0, 1.9, -0.8, 2, 1.4, 5)
        .kutu('#3a4a55', 0, 2.1, -0.8, 2.06, 0.6, 4.6, { isik: -0.9 })
        .kutu('#ffffff', 0, 2.9, 0.2, 1.4, 0.8, 1.6)
        .kure('#ffe6a0', 0, 3.7, 0, 0.16, 0.16, 0.16, { isik: 1 });

    this.tekne = [
      ['#d8432f', 74, 40, 9, 1],
      ['#2a6db0', 72, -120, 7, -1],
      ['#ffffff', -46, -20, 8, 1],
      ['#f0b429', 76, 180, 8, -1],
      ['#17335c', -44, 210, 6, 1],
      ['#ffffff', -50, -300, 7, -1],
      ['#d8432f', -48, 118, 6.5, -1],
    ].map(([r, x, z, h, y]) => {
      const m = ag(govde(r));
      this.g.add(m);
      return { m, x, z, h, y };
    });

    this.alt = vapur();
    this.alt.scale.setScalar(1.25);
    this.g.add(this.alt);

    const kan = new THREE.BufferGeometry();

    kan.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(
        [
          0, 0, 0.35, 0, 0, -0.3, 1.5, 0, -0.25, 0, 0, -0.3, 0, 0, 0.35, -1.5, 0, -0.25, 0, 0.12, 0.8, -0.16,
          0, -0.1, 0.16, 0, -0.1, 0, 0.1, 0, -0.14, 0, -0.9, 0.14, 0, -0.9,
        ],
        3,
      ),
    );

    kan.computeVertexNormals();

    const mm = new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide });
    mm.onBeforeCompile = (s) => {
      s.uniforms.uT = this.uT;
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uT;')
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n transformed.y+=abs(position.x)*sin(uT*7.+instanceMatrix[3].x*.3)*.55;',
        );
    };
    this.uT = { value: 0 };

    this.nm = 46;
    this.marti = new THREE.InstancedMesh(kan, mm, this.nm);
    this.marti.frustumCulled = false;
    this.g.add(this.marti);
    this.mr = Array.from({ length: this.nm }, () => [rs(), rs(), rs(), rs()]);
    this.konmus = V3(0, 0, 0);
    this.simit = null;

    const bg = new THREE.SphereGeometry(1, 8, 6).scale(0.16, 0.32, 0.8);
    const kuy = new THREE.ConeGeometry(0.36, 0.6, 4).rotateX(1.57).scale(0.3, 1, 1).translate(0, 0, -0.95);
    const bgg = new Kalip();
    bgg.g.push();
    const bk = new Kalip()
      .kure('#ffffff', 0, 0, 0, 0.16, 0.34, 0.85)
      .koni('#ffffff', 0, 0, -0.95, 0.34, 0.6, { rx: 1.5708 }, 4);
    bg.dispose();
    kuy.dispose();

    this.nb = 90;
    this.balik = new THREE.InstancedMesh(
      bk.bitir(),
      new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#3b7f86', emissiveIntensity: 0.5 }),
      this.nb,
    );
    this.balik.frustumCulled = false;
    const c = new THREE.Color();
    this.br = Array.from({ length: this.nb }, (_, i) => {
      this.balik.setColorAt(i, c.set(['#cfe3e6', '#f2a65a', '#9fd0d6', '#f4e3a0', '#7fb6c8'][i % 5]));
      return [rs(), rs(), rs(), rs()];
    });
    this.g.add(this.balik);
    this.toplan = 0;
    this.o = new THREE.Object3D();

    const ak = new Kalip()
      .yumusak('#ffffff', 0, 0.75, 0, 1.7, 0.9, 3.8, 0.25)
      .yumusak('#2b3640', 0, 1.35, -0.2, 1.5, 0.8, 2, 0.25)
      .kure('#fff2c4', 0.5, 0.7, 1.9, 0.16, 0.16, 0.16, { isik: 1 })
      .kure('#fff2c4', -0.5, 0.7, 1.9, 0.16, 0.16, 0.16, { isik: 1 })
      .kure('#ff3b2e', 0.5, 0.7, -1.9, 0.14, 0.14, 0.14, { isik: 1 })
      .kure('#ff3b2e', -0.5, 0.7, -1.9, 0.14, 0.14, 0.14, { isik: 1 });

    this.na = 34;
    this.araba = new THREE.InstancedMesh(ak.bitir(), DUZ, this.na);
    this.araba.frustumCulled = false;
    this.araba.castShadow = true;
    for (let i = 0; i < this.na; i++) {
      this.araba.setColorAt(
        i,
        c.set(['#f5b800', '#f5b800', '#e8ecee', '#c9302a', '#3f6fa8', '#38424f', '#e8ecee'][i % 7]),
      );
    }
    this.g.add(this.araba);
  }

  guncel(t, dt, yolcu, bak, arac) {
    this.uT.value = t;
    const o = this.o;

    for (const k of this.tekne) {
      k.z += k.y * k.h * dt;
      if (k.z > 330) {
        k.z = -520;
      }
      if (k.z < -520) {
        k.z = 330;
      }
      let x = k.x + Math.sin(k.z * 0.01) * 5;
      let z = k.z;
      {
        const dx = x - U.uVapur.value.x;
        const dz = z - U.uVapur.value.y;
        const d = Math.hypot(dx, dz) || 1;
        const it = Math.max(0, 34 - d);
        x += (dx / d) * it;
        z += (dz / d) * it;
      }
      k.m.position.set(x, 0.1 + Math.sin(t * 1.3 + k.x) * 0.15, z);
      k.m.rotation.set(Math.sin(t + k.x) * 0.02, k.y > 0 ? 0 : Math.PI, Math.sin(t * 1.1 + k.z * 0.1) * 0.03);
    }

    {
      const q = cer(2, 325 + ((t * 6) % 170));
      this.alt.position.set(q.p[0] - q.nx * 0.5, 0.2 + Math.sin(t) * 0.15, q.p[2] - q.nz * 0.5);
      this.alt.visible = arac === 2;
      this.alt.rotation.set(0, q.ry, Math.sin(t * 0.9) * 0.025);
    }
    this.toplan = Math.max(0, this.toplan - dt * 0.12);

    this.br.forEach(([a, b, c, d], i) => {
      const s = 262 + ((a * 250 + t * (2 + d * 4)) % 250);
      const q = cer(2, s);
      const yy = -2.5 - b * 16;
      const u = 0.5 + c * 3.6;
      let x = q.p[0] + q.nx * u;
      let y = Math.max(q.p[1] + 9, yy);
      let z = q.p[2] + q.nz * u;
      const w = kis(this.toplan * 1.6) * (arac === 2 ? 1 : 0);
      if (w) {
        const e = (i / this.nb) * 6.28 * 3 + t * 1.6;
        const r = 6 + (i % 7);
        x += (yolcu.x + Math.cos(e) * r * 1.6 * 0.7 - x) * w;
        y += (Math.min(-1, yolcu.y + 5 + Math.sin(e) * r * 0.6) - y) * w;
        z += (yolcu.z + Math.cos(e) * r * 1.6 * -0.7 - z) * w;
      }
      o.position.set(x, y + Math.sin(t * 2 + a * 20) * 0.3, z);
      o.rotation.set(0, q.ry + Math.sin(t * 5 + d * 20) * 0.25, 0);
      o.scale.setScalar(0.7 + d * 0.9);
      o.updateMatrix();
      this.balik.setMatrixAt(i, o.matrix);
    });

    this.balik.instanceMatrix.needsUpdate = true;
    if (this.simit) {
      this.simit.t += dt;
      if (this.simit.t > 3.2) {
        this.simit = null;
      }
    }

    this.mr.forEach(([a, b, c, d], i) => {
      const yakin = i < 20 && arac !== 2 && arac !== 3 && arac !== 5;
      const R = yakin ? 14 + a * 26 : 30 + a * 60;
      const e = t * (0.25 + b * 0.3) * (c > 0.5 ? 1 : -1) + d * 6.28;
      const cx = yakin ? this.konmus.x : -330 + i * 13;
      const cz = yakin ? this.konmus.z : Math.sin(i) * 60 + 90;
      const cy = yakin ? this.konmus.y : 14;
      let x = cx + Math.cos(e) * R;
      let y = cy + 6 + d * 16 + Math.sin(t + a * 9) * 1.5;
      let z = cz + Math.sin(e) * R;
      const f = this.simit && yakin ? Math.sin(kis(this.simit.t / 3.2) * Math.PI) ** 0.7 : 0;
      if (f) {
        x += (this.simit.x + Math.cos(e * 3) * (1.5 + a * 4) - x) * f;
        y += (this.simit.y + b * 4 - y) * f;
        z += (this.simit.z + Math.sin(e * 3) * (1.5 + a * 4) - z) * f;
      }

      {
        const ax = yolcu.x - bak.x;
        const ay = yolcu.y - bak.y;
        const az = yolcu.z - bak.z;
        const q = kis(
          ((x - bak.x) * ax + (y - bak.y) * ay + (z - bak.z) * az) / (ax * ax + ay * ay + az * az),
          0,
          0.97,
        );
        const cy1 = bak.y + ay * q;
        const d = Math.hypot(x - bak.x - ax * q, z - bak.z - az * q);
        const bos = 11 * kis((14 - d) / 6);
        if (!f && q > 0 && Math.abs(y - cy1) < bos) {
          y = cy1 + bos;
        }
      }

      o.position.set(x, y, z);
      o.rotation.set(0, -e + (c > 0.5 ? 0 : Math.PI), 0);
      o.scale.setScalar(1);
      o.updateMatrix();
      this.marti.setMatrixAt(i, o.matrix);
    });

    this.marti.instanceMatrix.needsUpdate = true;
    this.konmus.lerp(yolcu, 1 - Math.exp(-dt * 1.2));

    const Y = YOL[1];
    const L = Y.L;

    for (let i = 0; i < this.na; i++) {
      const y = i % 2 ? 1 : -1;
      const s = (((i * 53.7 + y * t * (13 + (i % 5))) % L) + L) % L;
      const q = cer(1, s);
      const n = 4.6;
      o.position.set(q.p[0] + q.nx * n * y, q.p[1] + 0.05, q.p[2] + q.nz * n * y);
      o.rotation.set(-Math.asin(q.d[1]) * y, q.ry + (y > 0 ? 0 : Math.PI), 0, 'YXZ');
      o.scale.setScalar(s < 6 || s > L - 6 ? 0.001 : 1);
      o.updateMatrix();
      this.araba.setMatrixAt(i, o.matrix);
    }

    this.araba.instanceMatrix.needsUpdate = true;
    o.rotation.order = 'XYZ';
  }
}
