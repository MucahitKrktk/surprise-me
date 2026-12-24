// Suda yüzen katı şeyler: harfler, kâğıttan gemiler, tıpa
import * as THREE from 'three';
import { Font } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import Matter from 'matter-js';
import harfler from './harfler.json';

const { Engine, Bodies, Body, Composite, Query } = Matter;
const RENK = ['#ffcf1f', '#f4f1e8', '#e8173a', '#2341d8', '#12a05a'];
const font = new Font(harfler);
export const harfVar = (c) => c in harfler.glyphs;

export class Cisimler {
  constructor(sahne) {
    this.sahne = sahne;
    this.motor = Engine.create({ gravity: { x: 0, y: 0 }, positionIterations: 8 });
    this.l = [];
    this.duvar = [];
    this.o = {};
    this.tut = null;
    this.bellek = {};
  }

  boyutla(W, H, W0, H0) {
    Composite.remove(this.motor.world, this.duvar);
    const s = { isStatic: true, friction: 0.3 };
    this.duvar = [
      Bodies.rectangle(W / 2, H + 100, W + 800, 200, s),
      Bodies.rectangle(-100, H - 2000, 200, 4400, s),
      Bodies.rectangle(W + 100, H - 2000, 200, 4400, s),
    ];
    Composite.add(this.motor.world, this.duvar);
    if (W0) {
      for (const c of this.l) {
        Body.setPosition(c.b, {
          x: Math.min(W - c.r * 0.6, c.b.position.x * Math.min(1, W / W0)),
          y: c.b.position.y + H - H0,
        });
      }
    }
  }

  #koy(mesh, x, y, w, h, o) {
    const b = Bodies.rectangle(x, y, w, h, {
      chamfer: { radius: Math.min(w, h) * 0.2 },
      density: 0.001,
      friction: 0.25,
      restitution: 0.15,
      frictionAir: 0.002,
      ...o.g,
    });

    const c = {
      m: mesh,
      b,
      w,
      h,
      r: Math.max(w, h) / 2,
      yuzer: 1.45,
      dik: 0,
      olc: 1,
      yas: 0,
      sal: Math.random() * 9,
      ...o,
    };

    this.l.push(c);
    this.sahne.add(mesh);
    Composite.add(this.motor.world, b);
    return c;
  }

  harf(ch, x, y, boy) {
    const g = (this.bellek[ch] ??= (() => {
      const q = new TextGeometry(ch, {
        font,
        size: 1,
        depth: 0.2,
        curveSegments: 7,
        bevelEnabled: true,
        bevelThickness: 0.045,
        bevelSize: 0.03,
        bevelSegments: 4,
      });

      q.center();
      q.computeBoundingBox();
      return q;
    })());

    const s = g.boundingBox.getSize(new THREE.Vector3());
    const m = new THREE.Mesh(
      g,
      new THREE.MeshPhysicalMaterial({
        color: RENK[(this.sayac = (this.sayac ?? -1) + 1) % RENK.length],
        roughness: 0.28,
        clearcoat: 0.7,
        clearcoatRoughness: 0.15,
      }),
    );
    const c = this.#koy(m, x, y, s.x * boy, s.y * boy, { tur: 'harf', ch, boy });
    Body.setAngularVelocity(c.b, (Math.random() - 0.5) * 0.04);
    return c;
  }

  gemi(ad, x, y, boy) {
    const v = (...p) => new Float32Array(p.flat());

    const A = [-0.62, 0.3, 0];
    const B = [0.62, 0.3, 0];
    const C = [-0.36, -0.04, 0];
    const D = [0.36, -0.04, 0];
    const O = [0, 0.2, 0.2];
    const P = [0, 0.2, -0.2];
    const K = [0, -0.04, 0.1];
    const L = [0, -0.04, -0.1];

    const g = new THREE.BufferGeometry();

    g.setAttribute(
      'position',
      new THREE.BufferAttribute(
        v(
          A,
          C,
          K,
          A,
          K,
          O,
          O,
          K,
          D,
          O,
          D,
          B,
          A,
          L,
          C,
          A,
          P,
          L,
          P,
          D,
          L,
          P,
          B,
          D,
          [-0.3, 0.1, 0],
          [0.3, 0.1, 0],
          [0, 0.66, 0.0],
        ),
        3,
      ),
    );

    g.computeVertexNormals();
    const m = new THREE.Mesh(
      g,
      new THREE.MeshStandardMaterial({
        color: '#fffdf6',
        roughness: 0.8,
        side: THREE.DoubleSide,
        flatShading: true,
      }),
    );

    const cv = document.createElement('canvas');
    cv.width = 512;
    cv.height = 96;

    const q = cv.getContext('2d');
    q.font = '600 52px "Rubik Variable"';
    q.textAlign = 'center';
    q.textBaseline = 'middle';
    q.fillStyle = '#1b1464';

    q.fillText(ad.length > 18 ? `${ad.slice(0, 9)}…${ad.slice(-7)}` : ad, 256, 50, 500);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    const e = new THREE.Mesh(
      new THREE.PlaneGeometry(0.66, 0.124),
      new THREE.MeshBasicMaterial({ map: t, transparent: true }),
    );
    e.position.set(0, 0.11, 0.215);
    m.add(e);
    return this.#koy(m, x, y, boy * 0.95, boy * 0.3, { tur: 'gemi', boy, yuzer: 2.6, dik: 1, kay: -0.12 });
  }

  tipa(x, y, boy) {
    const m = new THREE.Group();
    const k = new THREE.MeshPhysicalMaterial({ color: '#e8173a', roughness: 0.45, clearcoat: 0.4 });
    const a = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.4, 0.36, 40), k);
    const b = new THREE.Mesh(
      new THREE.TorusGeometry(0.17, 0.045, 12, 28),
      new THREE.MeshStandardMaterial({ color: '#dfe6ea', metalness: 1, roughness: 0.18 }),
    );
    b.position.y = 0.32;
    m.add(a, b);
    return this.#koy(m, x, y, boy, boy * 0.36, { tur: 'tipa', boy, yuzer: 1.7 });
  }

  cikar(c) {
    const i = this.l.indexOf(c);
    if (i < 0) return;
    this.l.splice(i, 1);
    this.sahne.remove(c.m);
    Composite.remove(this.motor.world, c.b);
  }

  bul(x, y) {
    const b = Query.point(
      this.l.map((c) => c.b),
      { x, y },
    )[0];
    return this.l.find((c) => c.b === b) ?? null;
  }

  sars(dvx, dvy) {
    for (const c of this.l) {
      Body.setVelocity(c.b, { x: c.b.velocity.x - dvx * 0.0135, y: c.b.velocity.y - dvy * 0.0135 });
    }
  }

  guncelle(dt, sivi, gx, gy) {
    const o = this.o;

    for (const c of this.l) {
      const { b, w, h } = c;
      const ca = Math.cos(b.angle);
      const sa = Math.sin(b.angle);

      let ort = 0;
      c.yas += dt;

      for (const [i, j] of [
        [-0.38, -0.34],
        [0.38, -0.34],
        [-0.38, 0.34],
        [0.38, 0.34],
        [0, 0],
      ]) {
        const X = i * w;
        const Y = j * h;
        const x = b.position.x + X * ca - Y * sa;
        const y = b.position.y + X * sa + Y * ca;

        sivi.ornek(x, y, o);
        const s = o.su;
        ort += s / 5;
        const vx = b.velocity.x * 60 - b.angularVelocity * 60 * (y - b.position.y);
        const vy = b.velocity.y * 60 + b.angularVelocity * 60 * (x - b.position.x);
        const k = (b.mass / 5) * 1e-6;
        Body.applyForce(
          b,
          { x, y },
          {
            x: k * (gx * (1 - s * c.yuzer) + (o.vx - vx) * 5 * s),
            y: k * (gy * (1 - s * c.yuzer) + (o.vy - vy) * 5 * s),
          },
        );
      }

      c.su = ort;
      if (ort > 0.1) {
        Body.setAngularVelocity(b, b.angularVelocity * (1 - 0.05 * ort));
      }
      if (c.dik) {
        Body.setAngularVelocity(b, b.angularVelocity * 0.94 - Math.sin(b.angle) * 0.012);
      }
      if (this.tut?.c === c) {
        const t = this.tut;
        Body.setVelocity(b, { x: (t.x - b.position.x) * 0.22, y: (t.y - b.position.y) * 0.22 });
        Body.setAngularVelocity(b, b.angularVelocity * 0.9);
      }

      if (ort > 0.05 || b.speed > 2) {
        sivi.itme.push({
          x: b.position.x,
          y: b.position.y,
          r: Math.min(w, h) * 0.55,
          vx: b.velocity.x * 60,
          vy: b.velocity.y * 60,
          k: 0.45,
        });
      }
    }

    Engine.update(this.motor, Math.min(16.666, dt * 1000));

    for (const c of this.l) {
      const { b, m } = c;
      m.position.set(
        b.position.x + Math.sin(b.angle) * (c.kay ?? 0) * -c.boy,
        -b.position.y + Math.cos(b.angle) * (c.kay ?? 0) * c.boy,
        0,
      );
      m.rotation.set(Math.sin(c.yas * 1.1 + c.sal) * 0.16, Math.sin(c.yas * 0.8 + c.sal) * 0.24, -b.angle);
      m.scale.setScalar(c.boy * c.olc);
    }
  }
}
