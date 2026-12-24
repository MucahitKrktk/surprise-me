// Çini dünyası: sekiz köşeli yıldızlar ve haçlar
import * as THREE from 'three';
import { Dunya, rastgele } from './ortak.js';
import { kar, yumusak } from '../yolculuk.js';

const R = 1; // yıldızın dış yarıçapı; yıldızlar uç uca değer, aradan haç çıkar
const IC = Math.cos(Math.PI / 4) / Math.cos(Math.PI / 8);

export const SIR = {
  beyaz: '#f6faf8',
  kobalt: '#0a2f96',
  firuze: '#009aa6',
  mercan: '#d3290f',
  gece: '#0b1f57',
  yesil: '#2f8f6b',
};

function yildizNoktalari(r = R, cx = 0, cy = 0) {
  return Array.from({ length: 16 }, (_, i) => {
    const a = (i * Math.PI) / 8;
    const q = i % 2 ? r * IC : r;
    return [cx + Math.cos(a) * q, cy + Math.sin(a) * q];
  });
}

// Haç: çevresindeki dört yıldızın ona bakan kenarları.
function hacNoktalari() {
  const m = [
    [-1, -1, 0],
    [1, -1, 4],
    [1, 1, 8],
    [-1, 1, 12],
  ];
  const n = [];
  for (const [x, y, k] of m) {
    const y16 = yildizNoktalari(R, x * R, y * R);
    for (let i = 4; i > 0; i--) {
      n.push(y16[(k + i) % 16]);
    }
  }
  return n;
}

const kucult = (n, k) => n.map(([x, y]) => [x * k, y * k]);

function karoGeo(noktalar) {
  const s = new THREE.Shape(kucult(noktalar, 0.955).map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.13,
    bevelEnabled: true,
    bevelSize: 0.022,
    bevelThickness: 0.03,
    bevelSegments: 3,
  });
  g.translate(0, 0, -0.065);
  const p = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    uv.setXY(i, p.getX(i) / 2 + 0.5, p.getY(i) / 2 + 0.5);
  }
  return g;
}

// ---- El işi süslemeler, 2B tuvalde ----
const B = 1024;

function tuval(ciz) {
  const t = document.createElement('canvas');
  t.width = t.height = B;
  const c = t.getContext('2d');
  c.translate(B / 2, B / 2);
  c.scale(B / 2, -B / 2);
  c.lineJoin = c.lineCap = 'round';
  ciz(c);
  return t;
}

function doku(t) {
  const d = new THREE.CanvasTexture(t);
  d.colorSpace = THREE.SRGBColorSpace;
  d.anisotropy = 8;
  return d;
}

const yol = (c, n) => {
  c.beginPath();
  n.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
};

const don = (c, n, f, kay = 0) => {
  for (let i = 0; i < n; i++) {
    c.save();
    c.rotate((i / n) * Math.PI * 2 + kay);
    f(i);
    c.restore();
  }
};

function yaprak(c, x0, x1, en, dolgu, cizgi = SIR.kobalt, kal = 0.012) {
  c.beginPath();
  c.moveTo(x0, 0);
  c.bezierCurveTo(x0 + (x1 - x0) * 0.3, en, x0 + (x1 - x0) * 0.75, en * 0.9, x1, 0);
  c.bezierCurveTo(x0 + (x1 - x0) * 0.75, -en * 0.9, x0 + (x1 - x0) * 0.3, -en, x0, 0);
  c.fillStyle = dolgu;
  c.fill();
  if (cizgi) {
    c.strokeStyle = cizgi;
    c.lineWidth = kal;
    c.stroke();
  }
}

function lale(c, x, boy, dolgu) {
  c.save();
  c.translate(x, 0);
  c.beginPath();
  c.moveTo(0, 0);
  c.bezierCurveTo(boy * 0.1, boy * 0.42, boy * 0.55, boy * 0.4, boy, boy * 0.3);
  c.quadraticCurveTo(boy * 0.72, boy * 0.16, boy * 0.68, boy * 0.1);
  c.quadraticCurveTo(boy * 0.85, boy * 0.05, boy * 1.12, 0);
  c.quadraticCurveTo(boy * 0.85, -boy * 0.05, boy * 0.68, -boy * 0.1);
  c.quadraticCurveTo(boy * 0.72, -boy * 0.16, boy, -boy * 0.3);
  c.bezierCurveTo(boy * 0.55, -boy * 0.4, boy * 0.1, -boy * 0.42, 0, 0);
  c.fillStyle = dolgu;
  c.fill();
  c.strokeStyle = SIR.gece;
  c.lineWidth = 0.011;
  c.stroke();
  yaprak(c, boy * 0.14, boy * 0.55, boy * 0.09, SIR.beyaz, null);
  c.restore();
}

const daire = (c, x, y, r, renk) => {
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fillStyle = renk;
  c.fill();
};

function cerceve(c, n, zemin, serit, ince) {
  c.fillStyle = zemin;
  c.fillRect(-1, -1, 2, 2);

  yol(c, kucult(n, 0.915));
  c.strokeStyle = serit;
  c.lineWidth = 0.05;
  c.stroke();

  yol(c, kucult(n, 0.84));
  c.strokeStyle = ince;
  c.lineWidth = 0.011;
  c.stroke();
}

const Y = yildizNoktalari();
const H = hacNoktalari();

const suslemeler = {
  yildiz: [
    (c) => {
      // beyaz zemin, mercan lale
      cerceve(c, Y, SIR.beyaz, SIR.kobalt, SIR.kobalt);
      don(c, 8, () => {
        lale(c, 0.42, 0.29, SIR.mercan);
      });
      don(
        c,
        8,
        () => {
          yaprak(c, 0.2, 0.62, 0.055, SIR.firuze);
          daire(c, 0.67, 0, 0.018, SIR.kobalt);
        },
        Math.PI / 8,
      );
      don(c, 8, () => yaprak(c, 0.1, 0.4, 0.075, SIR.kobalt, SIR.gece));
      don(c, 16, () => daire(c, 0.215, 0, 0.012, SIR.beyaz));
      daire(c, 0, 0, 0.13, SIR.beyaz);
      daire(c, 0, 0, 0.1, SIR.mercan);
    },
    (c) => {
      // kobalt zemin
      cerceve(c, Y, SIR.kobalt, SIR.firuze, SIR.beyaz);
      don(c, 8, () => {
        yaprak(c, 0.24, 0.78, 0.11, SIR.beyaz, SIR.gece);
        yaprak(c, 0.34, 0.66, 0.045, SIR.firuze, null);
      });
      don(
        c,
        8,
        () => {
          yaprak(c, 0.3, 0.6, 0.06, SIR.firuze, SIR.gece);
          daire(c, 0.655, 0, 0.022, SIR.mercan);
        },
        Math.PI / 8,
      );
      daire(c, 0, 0, 0.27, SIR.beyaz);
      don(c, 12, () => yaprak(c, 0.06, 0.25, 0.04, SIR.mercan, null));
      daire(c, 0, 0, 0.07, SIR.kobalt);
    },
    (c) => {
      // firuze zemin, siyah-lacivert kıvrım dal (Kubadabad havası)
      cerceve(c, Y, SIR.firuze, SIR.gece, SIR.gece);
      c.strokeStyle = SIR.gece;
      c.lineWidth = 0.022;
      don(c, 8, () => {
        c.beginPath();
        c.moveTo(0.14, 0);
        c.bezierCurveTo(0.35, 0.2, 0.56, 0.17, 0.57, 0.02);

        c.bezierCurveTo(0.57, -0.08, 0.44, -0.08, 0.44, 0.01);
        c.stroke();
        yaprak(c, 0.58, 0.8, 0.05, SIR.gece, null);
      });
      don(c, 8, () => daire(c, 0.33, 0, 0.022, SIR.beyaz), Math.PI / 8);
      daire(c, 0, 0, 0.12, SIR.gece);
      daire(c, 0, 0, 0.075, SIR.beyaz);
    },
  ],
  hac: [
    (c) => {
      cerceve(c, H, SIR.firuze, SIR.kobalt, SIR.beyaz);
      don(c, 4, () => {
        yaprak(c, 0.12, 0.74, 0.12, SIR.beyaz);
        lale(c, 0.28, 0.24, SIR.mercan);
      });
      don(c, 4, () => yaprak(c, 0.05, 0.36, 0.05, SIR.kobalt, null), Math.PI / 4);
      daire(c, 0, 0, 0.1, SIR.kobalt);
      daire(c, 0, 0, 0.05, SIR.beyaz);
    },
    (c) => {
      cerceve(c, H, SIR.kobalt, SIR.beyaz, SIR.firuze);
      don(c, 4, () => {
        yaprak(c, 0.16, 0.78, 0.1, SIR.firuze, SIR.gece);
        yaprak(c, 0.3, 0.62, 0.035, SIR.beyaz, null);
      });
      don(c, 4, () => yaprak(c, 0.1, 0.38, 0.06, SIR.beyaz, null), Math.PI / 4);
      daire(c, 0, 0, 0.09, SIR.mercan);
    },
  ],
};

const SX = 21;
const SY = 15;

export class Cini extends Dunya {
  constructor(renderer) {
    super({ fov: 38, ton: 0, kenar: '#cf3a22', dalga: 0.0 });
    const pm = new THREE.PMREMGenerator(renderer);
    this.sahne.environment = pm.fromEquirectangular(ortamDokusu()).texture;
    pm.dispose();
    this.sahne.environmentIntensity = 0.5;
    const zemin = new THREE.Color('#e3ecec');
    this.sahne.background = zemin;
    this.sahne.fog = new THREE.Fog(zemin, 14, 34);
    this.gunes = new THREE.DirectionalLight('#fff4e2', 2.1);
    this.gunes.position.set(-6, 8, 9);
    this.sahne.add(this.gunes, new THREE.AmbientLight('#ffffff', 0.75));

    // Karoların arkasındaki harç
    const harc = new THREE.Mesh(
      new THREE.PlaneGeometry(90, 70),
      new THREE.MeshStandardMaterial({ color: '#b9c4c6', roughness: 1 }),
    );
    harc.position.z = -0.35;
    this.sahne.add(harc);

    const mat = (t) =>
      new THREE.MeshPhysicalMaterial({
        map: doku(t),
        roughness: 0.32,
        clearcoat: 0.8,
        clearcoatRoughness: 0.16,
      });
    const gY = karoGeo(Y);
    const gH = karoGeo(H);
    const cesit = [
      ...suslemeler.yildiz.map((f) => ({ tur: 'y', g: gY, m: mat(tuval(f)), yer: [] })),
      ...suslemeler.hac.map((f) => ({ tur: 'h', g: gH, m: mat(tuval(f)), yer: [] })),
    ];

    for (let j = -SY; j <= SY; j++) {
      for (let i = -SX; i <= SX; i++) {
        const k =
          i === 0 && j === 0
            ? 0
            : (Math.abs(i) + Math.abs(j)) % 2 === 0
              ? 0
              : Math.abs(i * j) % 3 === 1
                ? 2
                : 1;
        cesit[k].yer.push([i * 2, j * 2]);
        cesit[3 + ((i + j) & 1)].yer.push([i * 2 + 1, j * 2 + 1]);
      }
    }

    this.kumeler = cesit.map((c) => {
      const m = new THREE.InstancedMesh(c.g, c.m, c.yer.length);
      m.frustumCulled = false;
      m.userData = { yer: c.yer, tur: c.tur };
      this.sahne.add(m);
      return m;
    });
    this.dalgalar = [];
    this.fare3 = new THREE.Vector3(99, 99, 0);
    this.isin = new THREE.Raycaster();
    this.duzlem = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    this._m = new THREE.Matrix4();
    this._q = new THREE.Quaternion();
    this._e = new THREE.Vector3();
    this._p = new THREE.Vector3();
    this._s = new THREE.Vector3(1, 1, 1);
    this.t = 0;
  }

  // Ziyaretçinin çizdiği motif: verilen tuval bütün yıldızlara geçer.
  motifKur(t) {
    if (!this.motif) {
      this.motifTuval = t;
      this.motif = doku(t);
      this.kumeler
        .filter((k) => k.userData.tur === 'y')
        .forEach((k) => {
          k.userData.asil = k.material.map;
          k.material.map = this.motif;
        });
      this.dalga_(0, 0);
    }

    this.motif.needsUpdate = true;
  }

  motifSil() {
    if (!this.motif) return;
    this.kumeler.forEach((k) => {
      if (k.userData.asil) {
        k.material.map = k.userData.asil;
      }
    });
    this.motif.dispose();
    this.motif = null;
    this.dalga_(0, 0);
  }

  dalga_(x, y) {
    this.dalgalar.push({ x, y, t0: this.t });
    if (this.dalgalar.length > 4) {
      this.dalgalar.shift();
    }
  }

  tikla() {
    if (this.fare3.x < 90) {
      this.dalga_(this.fare3.x, this.fare3.y);
    }
  }

  guncelle({ t, dt, p, gir, cik, fare }) {
    this.t = t;
    const a = yumusak(0, 0.42, p);
    const b = yumusak(0.72, 1, p);
    const giris = 1 - yumusak(0, 1, gir);
    // Duvarı sıyırarak başla, sonra karşısına geç, sonunda ortadaki yıldıza yaklaş.
    const uzak = kar(kar(9, 13.5, a), 5.2, b) - 1.6 * yumusak(0, 0.7, cik) + giris * 5;
    const egim = kar(1.13, 0, a);
    const x = kar(-9, 0, a) + p * (1 - b) * 0.6;
    const y0 = kar(-5, 0, a);
    this.kamera.position.set(x + fare.x * 0.5 * (1 - b), y0 - Math.sin(egim) * uzak, Math.cos(egim) * uzak);
    this.kamera.up.set(kar(0.25, 0, a), 1, 0).normalize();
    this.kamera.lookAt(x * (1 - b * 0.99), y0 * (1 - b), 0);
    this.gunes.position.set(Math.sin(t * 0.25) * 9 + fare.x * 5, 8 + fare.y * 4, 9);

    this.isin.setFromCamera(fare, this.kamera);
    if (!this.isin.ray.intersectPlane(this.duzlem, this._p)) {
      this._p.set(99, 99, 0);
    }
    this.fare3.lerp(this._p, 1 - Math.exp(-dt * 9));
    this.dalgalar = this.dalgalar.filter((d) => t - d.t0 < 5);

    const { _m, _q, _e, _p, _s, fare3 } = this;
    const sakin = 1 - b * 0.9;

    for (const k of this.kumeler) {
      const yer = k.userData.yer;

      for (let i = 0; i < yer.length; i++) {
        const [px, py] = yer[i];
        const dx = px - fare3.x;
        const dy = py - fare3.y;
        const d2 = dx * dx + dy * dy;
        const kal = Math.exp(-d2 * 0.22) * sakin;
        let z =
          kal * 0.75 +
          (Math.sin(px * 0.31 + t * 0.7) + Math.cos(py * 0.27 - t * 0.55)) * 0.1 * sakin * (1 - a * 0.6);
        let aci = 0;
        let ex = 1;
        let ey = 0;

        for (const w of this.dalgalar) {
          const wx = px - w.x;
          const wy = py - w.y;
          const L = Math.hypot(wx, wy);
          const s = yumusak(0, 1, (t - w.t0) * 1.15 - L * 0.085);
          if (s > 0 && s < 1) {
            aci = s * Math.PI * 2;
            z += Math.sin(s * Math.PI) * 1.5;
            if (L > 0.01) {
              ex = -wy / L;
              ey = wx / L;
            }
          }
        }

        // Fareden uzağa doğru hafifçe yatır
        const L = Math.sqrt(d2) + 0.001;
        if (aci) {
          _e.set(ex, ey, 0);
          _q.setFromAxisAngle(_e, aci);
        } else {
          _e.set(-dy / L, dx / L, 0);
          _q.setFromAxisAngle(_e, kal * L * 0.42);
        }
        _m.compose(_p.set(px, py, z), _q, _s);
        k.setMatrixAt(i, _m);
      }

      k.instanceMatrix.needsUpdate = true;
    }
  }

  kapi() {
    return this.noktaEkranda(new THREE.Vector3(0, 0, 0.1), 0.098);
  }
}

// Sırın üstünde kayan yansımalar için küçük, elle çizilmiş bir stüdyo ortamı.
function ortamDokusu() {
  const t = document.createElement('canvas');
  t.width = 512;
  t.height = 256;
  const c = t.getContext('2d');
  const g = c.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#5d6d7c');
  g.addColorStop(0.5, '#46535f');
  g.addColorStop(1, '#2c353e');
  c.fillStyle = g;
  c.fillRect(0, 0, 512, 256);
  c.fillStyle = '#ffffff';
  for (let i = 0; i < 4; i++) {
    c.fillRect(20 + i * 128, 30, 46, 90);
  }
  c.fillStyle = 'rgba(30,50,90,.35)';
  for (let i = 0; i < 4; i++) {
    c.fillRect(80 + i * 128, 20, 18, 150);
  }
  const d = new THREE.CanvasTexture(t);
  d.mapping = THREE.EquirectangularReflectionMapping;
  d.colorSpace = THREE.SRGBColorSpace;
  return d;
}
