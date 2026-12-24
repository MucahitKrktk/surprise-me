// Açılır kitap: arka sayfa kalktıkça şehir ayağa kalkar, kapanınca dümdüz olur
import * as THREE from 'three';
import { ara, yum } from '../olcu.js';
import { Dunya, Kule, doku, isikKur, kagitMat, kesik, rastgele, tuval } from '../temel.js';

const G = 17; // sayfanın eni
const D = 11.5; // sayfanın derinliği (birim: 100 metre)

function cephe(renk, cam, yogun = 1) {
  return doku(
    tuval(256, 256, (c, w) => {
      c.fillStyle = renk;
      c.fillRect(0, 0, w, w);
      const n = 4 * yogun;
      const a = w / n;
      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          c.fillStyle = cam;
          c.fillRect((x + 0.27) * a, (y + 0.2) * a, a * 0.46, a * 0.56);
          c.fillStyle = 'rgba(0,0,0,.28)';
          c.fillRect((x + 0.27) * a, (y + 0.2) * a, a * 0.46, a * 0.09);
          c.fillStyle = 'rgba(255,255,255,.7)';
          c.fillRect((x + 0.27) * a, (y + 0.76) * a, a * 0.46, a * 0.04);
        }
      }
    }),
    { tekrar: true },
  );
}

function kutu(en, boy, derin, mat, ust) {
  const g = new THREE.BoxGeometry(en, boy, derin).translate(0, boy / 2, 0);
  const uv = g.attributes.uv;
  // Pencereler her binada aynı büyüklükte kalsın
  for (let i = 0; i < uv.count; i++) {
    const yan = i < 8;
    uv.setXY(
      i,
      uv.getX(i) * Math.max(1, Math.round((yan ? derin : en) / 0.28)) * 0.5,
      uv.getY(i) * Math.max(1, Math.round(boy / 0.28)) * 0.5,
    );
  }
  const m = new THREE.Mesh(g, [mat, mat, ust, ust, mat, mat]);
  m.castShadow = m.receiveShadow = true;
  return m;
}

function eyfel(c, w, h) {
  c.fillStyle = '#fff';
  const yari = (y) => 0.028 + 0.47 * Math.pow(1 - y, 3.1); // y: 0 tepe değil taban
  c.beginPath();
  for (let i = 0; i <= 60; i++) {
    c.lineTo(w * (0.5 - yari(i / 60)), h * (1 - (i / 60) * 0.93));
  }
  for (let i = 60; i >= 0; i--) {
    c.lineTo(w * (0.5 + yari(i / 60)), h * (1 - (i / 60) * 0.93));
  }
  c.fill();
  c.fillRect(w * 0.488, 0, w * 0.024, h * 0.1);
  c.globalCompositeOperation = 'destination-out';
  c.beginPath();
  c.ellipse(w / 2, h, w * 0.27, h * 0.135, 0, 0, 7);
  c.fill();
  const kes = (y0, y1, n) => {
    for (let i = 0; i < n; i++) {
      const a = y0 + ((y1 - y0) * i) / n;
      const b = y0 + ((y1 - y0) * (i + 0.8)) / n;
      const A = yari(a) * 0.72;
      const B = yari(b) * 0.72;
      const o = (a + b) / 2;
      for (const [p, q, r] of [
        [
          [-A, a],
          [A, a],
          [0, o - 0.006],
        ],
        [
          [-B, b],
          [B, b],
          [0, o + 0.006],
        ],
        [
          [-A, a + 0.008],
          [-B, b - 0.008],
          [-0.012, o],
        ],
        [
          [A, a + 0.008],
          [B, b - 0.008],
          [0.012, o],
        ],
      ]) {
        c.beginPath();
        for (const [x, y] of [p, q, r]) {
          c.lineTo(w * (0.5 + x), h * (1 - y * 0.93));
        }
        c.fill();
      }
    }
  };
  kes(0.2, 0.36, 2);
  kes(0.4, 0.86, 9);
  c.globalCompositeOperation = 'source-over';
  c.fillRect(w * 0.2, h * 0.815, w * 0.6, h * 0.022);
  c.fillRect(w * 0.33, h * 0.64, w * 0.34, h * 0.016);
}

function gokyuzu(c, w, h) {
  const r = rastgele(5);
  c.fillStyle = '#fff3df';
  c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(28,28,94,.16)';
  c.lineWidth = 2;
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * Math.PI * 2;
    c.beginPath();
    c.moveTo(w * 0.27, h * 0.36);
    c.lineTo(w * 0.27 + Math.cos(a) * w * 2, h * 0.36 + Math.sin(a) * w * 2);
    c.stroke();
  }
  c.fillStyle = '#ff5c4d';
  c.beginPath();
  c.arc(w * 0.27, h * 0.36, h * 0.15, 0, 7);
  c.fill();
  // Uzaktaki siluet
  for (const [renk, boy] of [
    ['#ffd2c9', 0.34],
    ['#ffb3b6', 0.22],
  ]) {
    c.fillStyle = renk;
    for (let x = 0; x < w;) {
      const en = w * (0.012 + r() * 0.03);
      const y = h * boy * (0.35 + r() * 0.65);
      c.fillRect(x, h - y, en + 1, y);
      if (r() > 0.8) {
        c.beginPath();
        c.moveTo(x, h - y);
        c.lineTo(x + en / 2, h - y - h * 0.05);
        c.lineTo(x + en, h - y);
        c.fill();
      }
      x += en;
    }
  }
}

function sokak(c, w, h) {
  c.fillStyle = '#fff3df';
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#7cc7cf';
  c.beginPath();
  c.moveTo(0, h * 0.8);
  c.bezierCurveTo(w * 0.3, h * 0.62, w * 0.55, h * 1.02, w, h * 0.76);
  c.lineTo(w, h);
  c.lineTo(0, h);
  c.fill();
  c.strokeStyle = '#1c1c5e';
  c.setLineDash([16, 14]);
  c.lineWidth = 4;
  for (const y of [0.22, 0.44, 0.64]) {
    c.beginPath();
    c.moveTo(0, h * y);
    c.lineTo(w, h * y);
    c.stroke();
  }
}

export class Sehir extends Dunya {
  constructor() {
    super({ fov: 28, zemin: '#ff8fa8', uzak: 160 });
    const s = this.sahne;
    isikKur(s, { yon: [-9, 13, 12], alan: 14, guc: 2.5, dolgu: 1.55, yer: '#ff9fb0' });
    const masa = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), kagitMat({ color: '#ff8fa8' }));
    masa.rotation.x = -Math.PI / 2;
    masa.position.y = -0.42;
    masa.receiveShadow = true;
    s.add(masa);
    const alt = new THREE.Mesh(new THREE.BoxGeometry(G + 0.5, 0.34, D + 0.5), kagitMat({ color: '#1c1c5e' }));
    alt.position.set(0, -0.22, D / 2);
    const sayfa = new THREE.Mesh(
      new THREE.PlaneGeometry(G, D),
      kagitMat({ map: doku(tuval(1400, 947, sokak)) }),
    );
    sayfa.rotation.x = -Math.PI / 2;
    sayfa.position.set(0, 0.001, D / 2);
    for (const m of [alt, sayfa]) {
      m.receiveShadow = m.castShadow = true;
    }
    this.kitap = new THREE.Group().add(alt, sayfa);
    s.add(this.kitap);

    // Ayağa kalkan her şey tek bir yamultma matrisine bağlı: gerçek açılır kitap da böyle çalışır
    this.dik = new THREE.Group();
    this.dik.matrixAutoUpdate = false;
    this.kitap.add(this.dik);
    const arka = new THREE.Mesh(
      new THREE.PlaneGeometry(G, D).translate(0, D / 2, 0),
      kagitMat({ map: doku(tuval(1400, 947, gokyuzu)) }),
    );
    const kapak = new THREE.Mesh(
      new THREE.BoxGeometry(G + 0.5, D + 0.25, 0.24).translate(0, D / 2, -0.14),
      kagitMat({ color: '#1c1c5e' }),
    );
    arka.receiveShadow = true;
    this.dik.add(arka, kapak);

    const renkler = [
      ['#fffaf0', '#1c1c5e'],
      ['#ff5c4d', '#fff3df'],
      ['#ffc23d', '#8a2f12'],
      ['#2b3fa8', '#ffd873'],
      ['#7cc7cf', '#15405f'],
      ['#fffaf0', '#ff5c4d'],
    ];
    const mat = renkler.map(([a, b], i) => [
      kagitMat({ map: cephe(a, b, 1 + (i % 2)) }),
      kagitMat({ color: a }),
    ]);
    const r = rastgele(31);
    [
      [1.6, 2.6, 16],
      [3.5, 1.7, 18],
      [5.7, 1.05, 20],
    ].forEach(([z, boy, n], sira) => {
      for (let i = 0; i < n; i++) {
        const x = ((i + 0.5) / n - 0.5) * (G - 1) + (r() - 0.5) * 0.2;
        // Kulenin, Burj Halife'nin ve Eyfel'in önü açık kalsın
        if (
          (sira === 0 && Math.abs(x - 2.6) < 1.1) ||
          (sira > 0 && Math.abs(x) < 1.25) ||
          (sira === 1 && Math.abs(x + 4) < 1.5)
        ) {
          continue;
        }
        const [m, u] = mat[Math.floor(r() * mat.length)];
        const k = kutu(0.5 + r() * 0.35, boy * (0.35 + r() * 0.65), 0.5 + r() * 0.4, m, u);
        k.position.set(x, 0, z);
        this.dik.add(k);
      }
    });

    // Burj Halife: 828 metre
    const [bm, bu] = [kagitMat({ map: cephe('#e9f1f7', '#5d7fb5', 2) }), kagitMat({ color: '#e9f1f7' })];
    const burj = new THREE.Group();
    [
      [1.3, 0, 2.2],
      [1.02, 2.2, 1.5],
      [0.76, 3.7, 1.25],
      [0.52, 4.95, 1.05],
      [0.3, 6, 0.9],
      [0.13, 6.9, 0.75],
      [0.05, 7.65, 0.63],
    ].forEach(([e, y, h]) => {
      const k = kutu(e, h, e * 0.8, bm, bu);
      k.position.y = y;
      burj.add(k);
    });
    burj.position.set(2.6, 0, 1.9);
    this.dik.add(burj);

    const ey = [0, Math.PI / 2].map((a) => {
      const k = kesik(1.7, 3.3, eyfel, { px: 1024, renk: '#c8553a' });
      k.rotation.y = a;
      return k;
    });
    const eyf = new THREE.Group().add(...ey);
    eyf.position.set(-4, 0, 3.9);
    this.dik.add(eyf);

    // Galata Kulesi: 63 metre
    const tas = kagitMat({ color: '#e8cda0', flatShading: true });
    const galata = new THREE.Group().add(
      new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.42, 12).translate(0, 0.21, 0), tas),
      new THREE.Mesh(
        new THREE.ConeGeometry(0.11, 0.21, 12).translate(0, 0.525, 0),
        kagitMat({ color: '#2b3fa8', flatShading: true }),
      ),
    );
    galata.children.forEach((k) => (k.castShadow = true));
    galata.position.set(-0.72, 0, 7.1);
    this.dik.add(galata);

    this.kule = new Kule({ birim: 100, en: 0.62, cizgi: 14 });
    this.kule.grup.position.set(0, 0, 2.7);
    this.dik.add(this.kule.grup);

    this.bulutlar = [
      [-6, 7.6, 0.9, 2.6],
      [5.6, 6.2, 1.5, 2.1],
      [-1.9, 9.4, 0.6, 2.2],
    ].map(([x, y, z, e]) => {
      const b = kesik(e, e * 0.42, (c, w, h) => {
        c.fillStyle = '#fff';
        for (const [a, q, k] of [
          [0.2, 0.7, 0.27],
          [0.42, 0.45, 0.42],
          [0.68, 0.58, 0.36],
          [0.85, 0.75, 0.22],
        ]) {
          c.beginPath();
          c.arc(a * w, q * h, k * h, 0, 7);
          c.fill();
        }
        c.fillRect(0.2 * w, 0.62 * h, 0.65 * w, 0.35 * h);
      });
      b.position.set(x, y, z);
      this.dik.add(b);
      return b;
    });
    this.aci = 0;
    this.acik = true;
  }

  dokun() {
    this.acik = !this.acik;
    return this.acik ? 'ac' : 'kapa';
  }

  ustunde() {
    return true;
  }

  kare(s) {
    const { p, t, kat } = s;
    this.kule.kur(kat);
    // Kitap geçiş sırasında açılır; tıklanınca yayla kapanıp açılır
    this.el = this.el ?? 1;
    this.hiz = this.hiz ?? 0;
    this.hiz += ((this.acik ? 1 : 0.05) - this.el) * 60 * s.dt - this.hiz * 9 * s.dt;
    this.el = Math.max(0.02, this.el + this.hiz * s.dt);
    if (p > 0.97 || s.gir < 0.2) {
      this.acik = true;
    }
    const a = (yum(0.28, 0.98, s.gir) * this.el * Math.PI) / 2;
    const [c, n] = [Math.cos(a), Math.max(0.004, Math.sin(a))];
    this.dik.matrix.set(1, 0, 0, 0, 0, n, 0, 0.01, 0, c, 1, 0.01, 0, 0, 0, 1);
    this.dik.matrixWorldNeedsUpdate = true;
    this.bulutlar.forEach((b, i) => (b.position.x += Math.cos(t * 0.3 + i * 2) * 0.0012));

    const e = yum(0.08, 0.85, p);
    const d = ara(21, 29, e) * (this.en < 0.9 ? 0.84 : 1);
    const y = ara(1.5, 4.5, e);
    const f = ara(0.42, 0.2, e);
    const ya = ara(-0.32, 0.24, p) + s.fare.x * 0.05;
    const mx = ara(-0.2, 0.5, e);
    this.bak(
      mx + Math.sin(ya) * d,
      y + Math.sin(f) * d - s.fare.y * 0.3,
      3.4 + Math.cos(ya) * Math.cos(f) * d,
      mx,
      y,
      3.4,
    );
    this.yerles(s, 0.2, 0.13);
  }
}
