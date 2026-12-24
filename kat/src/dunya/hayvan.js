// Origami savana: 14. katta insan boyunda, 16. katta zürafadan uzun bir kâğıt kulesi
import * as THREE from 'three';
import { ara, kis, yum } from '../olcu.js';
import { Dunya, Kule, doku, isikKur, kagitMat, kesik, rastgele, tuval } from '../temel.js';

// Noktalar metre: [boy yönü, yükseklik, yarım en]. Yüzler tek taraf, öbürü aynalanır.
const HAYVANLAR = [
  {
    ad: 'Zürafa',
    yer: [5.3, -0.8],
    renkler: ['#e8641c', '#fff0d0'],
    desen: 'ucgen',
    n: {
      a: [-1.15, 2.75, 0],
      b: [0.65, 3.35, 0],
      c: [-0.95, 1.85, 0.42],
      d: [0.6, 1.85, 0.42],
      e: [1.05, 2.45, 0.1],
      f: [1.45, 4.95, 0.09],
      g: [1.75, 4.6, 0.09],
      h: [1.5, 5.25, 0],
      i: [2.5, 4.55, 0],
      j: [1.9, 4.5, 0.12],
      k: [1.2, 5.45, 0.3],
      l: [1.55, 5.62, 0.1],
      m: [-1.2, 2.3, 0.36],
      o: [-0.5, 1.95, 0.42],
      q: [-1.05, 0, 0.38],
      r: [0.2, 1.95, 0.42],
      s: [0.85, 2.2, 0.3],
      t: [0.72, 0, 0.36],
      u: [-1.5, 1.5, 0],
    },
    y: ['abd', 'adc', 'bed', 'bfe', 'feg', 'hij', 'hjf', 'fjg', 'hkf', 'hlf', 'moq', 'rst', 'auc'],
  },
  {
    ad: 'Fil',
    yer: [9.4, -2.6],
    renkler: ['#4b7fd6', '#e6f0ff'],
    desen: 'dalga',
    n: {
      a: [-1.7, 2.5, 0],
      b: [-0.3, 3.1, 0],
      c: [0.9, 2.9, 0],
      d: [-1.55, 1.05, 0.72],
      e: [0.8, 1.05, 0.72],
      f: [1.6, 3.25, 0],
      g: [2.25, 2.55, 0],
      h: [1.55, 1.75, 0.4],
      i: [2.5, 1.5, 0],
      j: [2.15, 0.35, 0],
      k: [2.75, 0.55, 0],
      l: [1.05, 2.95, 0.35],
      m: [0.35, 1.75, 1.05],
      o: [1.3, 1.45, 0.6],
      q: [2.95, 1.35, 0.4],
      r: [-1.6, 0, 0.62],
      s: [-0.95, 0, 0.62],
      t: [-0.8, 1.05, 0.72],
      u: [0.1, 1.05, 0.72],
      v: [0.15, 0, 0.62],
      w: [0.8, 0, 0.62],
      x: [-2.05, 1.5, 0],
    },
    y: [
      'abd',
      'bed',
      'bce',
      'cfh',
      'fgh',
      'gih',
      'hij',
      'ijk',
      'che',
      'lmo',
      'hoq',
      'dtr',
      'trs',
      'uev',
      'evw',
      'axd',
    ],
  },
  {
    ad: 'Tilki',
    yer: [3.9, 1.3],
    renkler: ['#d63a2a', '#fff3e6'],
    desen: 'nokta',
    n: {
      a: [0.1, 0.78, 0],
      b: [-0.3, 0.06, 0.16],
      c: [0.28, 0.04, 0.12],
      d: [0.24, 0.6, 0.02],
      e: [0.02, 0.98, 0.05],
      f: [0.02, 1.22, 0.17],
      g: [0.2, 1, 0.12],
      h: [0.52, 0.74, 0],
      i: [0.12, 0.7, 0.13],
      j: [-0.95, 0.52, 0],
      k: [-0.62, 0.02, 0.1],
      l: [-0.32, 0.32, 0.05],
    },
    y: ['abc', 'acd', 'efg', 'egi', 'ghi', 'gih', 'jkl', 'bkl', 'ail'],
  },
  {
    ad: 'Tavşan',
    yer: [1.5, 1.7],
    renkler: ['#ffffff', '#f7a8b8'],
    desen: 'nokta',
    n: {
      a: [-0.3, 0.32, 0],
      b: [0.08, 0.36, 0],
      c: [-0.34, 0, 0.12],
      d: [0.16, 0, 0.1],
      e: [0.02, 0.52, 0],
      f: [0.32, 0.4, 0],
      g: [0.12, 0.28, 0.09],
      h: [-0.22, 0.86, 0.12],
      i: [-0.02, 0.8, 0.07],
      j: [-0.42, 0.2, 0],
    },
    y: ['abc', 'bdc', 'bgd', 'efg', 'ebg', 'ehi', 'jac'],
  },
];

function washi(tur, [on, arka]) {
  return tuval(512, 512, (c, w) => {
    c.fillStyle = on;
    c.fillRect(0, 0, w, w);
    c.strokeStyle = c.fillStyle = arka;
    c.globalAlpha = 0.85;
    c.lineWidth = 3;
    const a = 64;
    for (let y = 0; y <= w / a + 1; y++) {
      for (let x = -1; x <= w / a + 1; x++) {
        const ox = x * a + (y % 2) * (a / 2);
        if (tur === 'dalga') {
          for (const r of [31, 21, 11]) {
            c.beginPath();
            c.arc(ox, y * a * 0.5, r, Math.PI, 0);
            c.stroke();
          }
        } else if (tur === 'ucgen') {
          c.beginPath();
          c.moveTo(ox + 8, y * a + 52);
          c.lineTo(ox + 32, y * a + 12);
          c.lineTo(ox + 56, y * a + 52);
          c.fill();
        } else {
          c.beginPath();
          c.arc(ox, y * a * 0.6, 7, 0, 7);
          c.fill();
        }
      }
    }
  });
}

// Üçgenlerden kurulu hayvan. Aynı üçgenler açılınca kare bir kâğıda dizilir.
class Origami {
  constructor({ n, y, yer, renkler, desen, ad }) {
    this.ad = ad;
    const yuz = [];
    for (const f of y) {
      const u = [...f].map((k) => n[k]);
      yuz.push(u);
      yuz.push(u.map(([a, b, z]) => [a, b, -z]));
    }
    const sutun = Math.ceil(Math.sqrt(yuz.length / 2));
    const satir = Math.ceil(yuz.length / 2 / sutun);
    for (let i = 0; yuz.length < sutun * satir * 2; i++) {
      yuz.push(yuz[i].map(([a, b, z]) => [a, b, z * 0.97]));
    }
    let alan = 0;
    const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    for (const f of yuz) {
      f.forEach((q, i) => v[i].set(...q));
      alan += v[1].sub(v[0]).cross(v[2].sub(v[0])).length() / 2;
    }
    const kenar = (this.kenar = Math.sqrt(alan) * 0.92);
    const kat = [];
    const duz = [];
    const uv = [];
    this.gec = [];
    const r = rastgele(17);
    yuz.forEach((f, i) => {
      const k = i >> 1;
      const cx = k % sutun;
      const cy = Math.floor(k / sutun);
      const kose =
        i % 2
          ? [
              [1, 0],
              [1, 1],
              [0, 1],
            ]
          : [
              [0, 0],
              [1, 0],
              [0, 1],
            ];
      f.forEach((q, j) => {
        kat.push(...q);
        const x = (cx + kose[j][0]) / sutun;
        const z = (cy + kose[j][1]) / satir;
        duz.push((x - 0.5) * kenar + 0.2, z * kenar + 0.12, 0.6);
        uv.push(x, z);
      });
      this.gec.push(r() * 0.45);
    });
    this.kat = kat;
    this.duz = duz;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(kat, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.computeVertexNormals();
    this.mesh = new THREE.Mesh(g, kagitMat({ map: doku(washi(desen, renkler)), flatShading: true }));
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
    this.mesh.position.set(yer[0], 0, yer[1]);
    this.mesh.userData.origami = this;
    this.ac = this.hedef = 0;
    this.bekle = 0;
  }

  dokun() {
    this.hedef = 1;
    this.bekle = 2.6;
  }

  kare(dt, t) {
    if (this.hedef && this.ac > 0.99) {
      this.bekle -= dt;
      if (this.bekle < 0) {
        this.hedef = 0;
      }
    }
    const once = this.ac;
    this.ac = kis(this.ac + Math.sign(this.hedef - this.ac) * dt * 0.75);
    this.mesh.rotation.y = Math.sin(t * 0.5 + this.kenar) * 0.05 * (1 - this.ac);
    if (once === this.ac) {
      return;
    }
    const p = this.mesh.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const g = this.gec[(i / 3) | 0];
      const e = yum(g, g + 0.55, this.ac);
      const yay = Math.sin(e * Math.PI) * this.kenar * 0.22;
      const j = i * 3;
      p.setXYZ(
        i,
        ara(this.kat[j], this.duz[j], e),
        ara(this.kat[j + 1], this.duz[j + 1], e) + yay * 0.4,
        ara(this.kat[j + 2], this.duz[j + 2], e) + yay,
      );
    }
    p.needsUpdate = true;
    this.mesh.geometry.computeVertexNormals();
  }
}

// Akordeon katlanıp daire yapılmış kâğıt: güneş
export function rozet(R, dilim, derinlik, renk) {
  const P = [];
  for (let i = 0; i < dilim * 2; i++) {
    const a = (i / (dilim * 2)) * Math.PI * 2;
    const b = ((i + 1) / (dilim * 2)) * Math.PI * 2;
    const [z0, z1] = i % 2 ? [derinlik, 0] : [0, derinlik];
    P.push(0, 0, derinlik / 2, Math.cos(a) * R, Math.sin(a) * R, z0, Math.cos(b) * R, Math.sin(b) * R, z1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, kagitMat({ color: renk, flatShading: true }));
  m.receiveShadow = true;
  return m;
}

function turna(renk) {
  const g = new THREE.Group();
  const mat = kagitMat({ color: renk, flatShading: true });
  const parca = (...p) => {
    const b = new THREE.BufferGeometry();
    b.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    b.computeVertexNormals();
    const m = new THREE.Mesh(b, mat);
    m.castShadow = true;
    return m;
  };
  g.add(
    parca(
      -0.3,
      0,
      0,
      0.3,
      0,
      0,
      0,
      -0.16,
      0,
      -0.3,
      0,
      0,
      0,
      0.1,
      0.06,
      0.3,
      0,
      0,
      -0.3,
      0,
      0,
      0,
      0.1,
      -0.06,
      0.3,
      0,
      0,
    ),
    parca(0.2, 0, 0.03, 0.2, 0, -0.03, 0.72, 0.42, 0, 0.72, 0.42, 0, 0.66, 0.36, 0.02, 0.92, 0.27, 0),
    parca(-0.2, 0, 0.03, -0.2, 0, -0.03, -0.85, 0.36, 0),
  );
  g.userData.kanat = [1, -1].map((y) => {
    const k = parca(-0.26, 0, 0, 0.26, 0, 0, 0.05, 0, y * 0.95);
    g.add(k);
    return k;
  });
  return g;
}

function insan(c, w, h) {
  // El ele tutuşan kâğıt bebekler
  const n = 4;
  const a = w / n;
  c.fillStyle = '#fff';
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * a;
    c.beginPath();
    c.arc(x, h * 0.095, h * 0.088, 0, 7);
    c.fill();
    c.fillRect(x - h * 0.03, h * 0.15, h * 0.06, h * 0.08);
    c.beginPath();
    const p = [
      [-0.5, 0.36],
      [-0.5, 0.43],
      [-0.27, 0.35],
      [-0.24, 0.56],
      [-0.34, 0.76],
      [-0.17, 0.76],
      [-0.19, 1],
      [-0.04, 1],
      [0, 0.78],
    ];
    const tam = [
      ...p,
      ...p
        .slice(0, -1)
        .reverse()
        .map(([q, y]) => [-q, y]),
      [0.16, 0.21],
      [-0.16, 0.21],
    ];
    tam.forEach(([q, y], j) => c[j ? 'lineTo' : 'moveTo'](x + q * a, y * h));
    c.fill();
  }
}

export class Hayvan extends Dunya {
  constructor() {
    super({ fov: 30, zemin: '#f7b92f', uzak: 120 });
    const s = this.sahne;
    s.fog = new THREE.Fog('#f7b92f', 18, 60);
    this.isik = isikKur(s, { yon: [-7, 11, 9], alan: 11, guc: 2.5, dolgu: 2, yer: '#ffd08a' });
    const yer = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), kagitMat({ color: '#f9b730' }));
    yer.rotation.x = -Math.PI / 2;
    yer.receiveShadow = true;
    s.add(yer);

    const r = rastgele(9);
    [
      ['#f08a24', -9, 2.6],
      ['#e36a1e', -14, 4.4],
      ['#c94a22', -21, 7],
    ].forEach(([renk, z, boy]) => {
      // Zikzak katlanmış tepeler
      const P = [];
      let x = -34;
      let y = boy * 0.5;
      let d = 0;
      while (x < 34) {
        const nx = x + 1.6 + r() * 2.6;
        const ny = boy * (0.35 + r() * 0.65);
        const nd = d ? 0 : 0.9;
        P.push(x, -0.1, z + d, nx, -0.1, z + nd, x, y, z + d, nx, -0.1, z + nd, nx, ny, z + nd, x, y, z + d);
        [x, y, d] = [nx, ny, nd];
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, kagitMat({ color: renk, flatShading: true }));
      m.castShadow = m.receiveShadow = true;
      s.add(m);
    });
    this.gunes = rozet(4.6, 26, 0.5, '#fff1c4');
    this.gunes.position.set(2, 8.6, -24);
    this.gunes.material.fog = false;
    s.add(this.gunes);

    this.kule = new Kule({ birim: 1, en: 0.62, cizgi: 26 });
    this.kule.grup.position.set(0, 0, 0);
    s.add(this.kule.grup);

    const bebek = kesik(3.0, 1.72, insan, { px: 1024, renk: '#fdf6ea' });
    const g = (bebek.geometry = new THREE.PlaneGeometry(3.0, 1.72, 16, 1).translate(0, 0.86, 0));
    for (let i = 0; i < g.attributes.position.count; i++) {
      const u = (g.attributes.position.getX(i) / 3 + 0.5) * 4;
      g.attributes.position.setZ(i, Math.abs(((((u + 0.5) % 1) + 1) % 1) - 0.5) * 0.5);
    }
    g.computeVertexNormals();
    bebek.position.set(2.15, 0, 0.1);
    s.add(bebek);

    this.surec = HAYVANLAR.map((h) => new Origami(h));
    s.add(...this.surec.map((o) => o.mesh));
    // Otlar
    const ot = new THREE.BufferGeometry();
    const P = [];
    for (let i = 0; i < 240; i++) {
      const x = (r() - 0.5) * 26;
      const z = 3 - r() * 11;
      if (Math.abs(x) < 0.8 && z > -1) {
        continue;
      }
      for (let j = 0; j < 3; j++) {
        const a = (j - 1) * 0.1;
        P.push(x + a - 0.03, 0, z, x + a + 0.03, 0, z, x + a * 2.6, 0.14 + r() * 0.24, z + 0.05);
      }
    }
    ot.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    ot.computeVertexNormals();
    const o = new THREE.Mesh(ot, kagitMat({ color: '#2f8f5b' }));
    o.castShadow = true;
    s.add(o);
    this.turnalar = ['#ffffff', '#ff6b5e', '#58b7c9', '#ffffff', '#ffdf6e'].map((q, i) => {
      const k = turna(q);
      k.scale.setScalar(0.75 + r() * 0.4);
      k.userData.f = i * 1.7;
      s.add(k);
      return k;
    });
  }

  dokun(x, y) {
    const v = this.isinla(x, y).intersectObjects(this.surec.map((o) => o.mesh));
    if (v.length) {
      v[0].object.userData.origami.dokun();
      return 'hisir';
    }
    return null;
  }

  ustunde(x, y) {
    return this.isinla(x, y).intersectObjects(this.surec.map((o) => o.mesh)).length > 0;
  }

  kare(s) {
    const { p, t, kat } = s;
    this.kule.kur(kat);
    this.surec.forEach((o) => o.kare(s.dt, t));
    this.turnalar.forEach((k, i) => {
      const a = t * 0.16 + k.userData.f;
      const x = ((a * 2.4) % 22) - 11;
      k.position.set(x, 3.9 + (i % 3) * 1.1 + Math.sin(a * 3) * 0.3, -3.5 - (i % 2) * 2.4);
      k.rotation.z = Math.cos(a * 3) * 0.08;
      const v = Math.sin(t * 4.5 + i * 2) * 0.55 - 0.2;
      k.userData.kanat[0].rotation.x = v;
      k.userData.kanat[1].rotation.x = -v;
    });
    const e = yum(0.1, 0.85, p);
    const h = ara(1.05, 3.1, e);
    const d =
      ara(8.6, 17.5, e) * (1 + 0.25 * (1 - yum(0, 1, s.gir))) * (this.en < 0.9 ? ara(0.82, 1.12, e) : 1);
    const a = ara(-0.16, 0.13, p) + s.fare.x * 0.04;
    const mx = ara(1.3, 3.6, e) * (this.en < 0.9 ? 0.8 : 1);
    this.bak(mx + Math.sin(a) * d, h + ara(0.75, 0.9, e) - s.fare.y * 0.15, Math.cos(a) * d, mx, h, 0);
    this.yerles(s, 0.19, 0.12);
  }
}
