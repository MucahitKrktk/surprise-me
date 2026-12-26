// Açılış: tek bir zambak, kaydırdıkça açılır. Tozuna dokunursan ekranını boyar
import * as THREE from 'three';
import { ara, rastgele, yum } from '../hesap.js';
import { Dunya, GURULTU, Perde } from '../temel.js';
import { Cicek, boru, duzMat, isikU, yesil } from '../cicek.js';

const BAHCE = /* glsl */ `
  uniform float uEn, uT, uP;
  uniform vec2 uKay;
  varying vec2 vUv;
  ${GURULTU}
  void main() {
    vec2 q = (vUv - .5) * vec2(uEn, 1.);
    vec3 c = mix(vec3(.72, .80, .60), vec3(.90, .91, .78), smoothstep(-.5, .45, q.y + .15 * fbm(q * 1.5)));
    c = mix(c, vec3(.42, .60, .33), smoothstep(.1, -.6, q.y + .3 * (fbm(q * 2. + 5.) - .5)) * .75);
    // Odak dışında kalan bahçe
    for (int k = 0; k < 3; k++) {
      float o = 2.2 + float(k) * 1.5;
      vec2 s = q * o + uKay * (1. + float(k) * .6) + vec2(0., uP * .5 * float(k + 1)) + float(k) * 7.;
      vec2 g = floor(s);
      for (int i = 0; i < 9; i++) {
        vec2 h = g + vec2(i % 3, i / 3) - 1.;
        vec2 m = h + .2 + .6 * has22(h + 3.);
        float r = .26 + .3 * has2(h + 9.);
        float a = smoothstep(r, r - .07, length(s - m)) * step(.38, has2(h + 2.));
        float t = has2(h + 6.);
        vec3 b = t < .4 ? vec3(.62, .76, .42) : t < .68 ? vec3(.96, .95, .84) : t < .88 ? vec3(.93, .60, .70) : vec3(.98, .82, .48);
        a *= .30 * (.7 + .3 * smoothstep(r - .14, r - .05, length(s - m)));
        c = mix(c, b, a * (t > .68 ? smoothstep(.55, -.2, q.y) : 1.));
      }
    }
    gl_FragColor = vec4(c, 1.);
  }
`;

export class Acilis extends Dunya {
  constructor() {
    super({ fov: 28 });
    this.sahne.background = null;
    this.fon = new Perde(BAHCE, { uEn: 1, uT: 0, uP: 0, uKay: new THREE.Vector2() });
    const isik = isikU({ gunes: '#fff1da', yon: [-3.5, 4.5, 3], gok: '#93a2a0', yer: '#5c6a44', guc: 0.88 });
    this.cicek = new Cicek(isik);
    this.kok = new THREE.Group();
    this.kok.add(this.cicek.grup);
    this.cicek.grup.position.y = 0;
    const mat = duzMat(isik, { gecir: 0.6 });
    this.kok.add(
      new THREE.Mesh(
        boru(
          [
            [0, 0.12, 0],
            [0, -0.6, 0],
            [0.12, -2.4, 0.05],
            [0, -9, 0],
          ],
          (u) => 0.085 + u * 0.08,
          ['#8fb85a', '#5f963c'],
          { n: 70 },
        ),
        mat,
      ),
    );
    const r = rastgele(6);
    for (let i = 0; i < 20; i++) {
      const m = new THREE.Mesh(yesil(1.9 + r() * 0.7, 0.2, 1.1 + r() * 0.5), mat);
      m.position.y = -1.7 - i * 0.36;
      m.rotation.y = i * 2.4;
      this.kok.add(m);
    }
    // İki kapalı tomurcuk
    this.tomurcuk = [
      [1.05, -0.75, 0.35, -0.75],
      [-0.95, -1.05, -0.2, 0.85],
    ].map(([x, y, z, a], i) => {
      const c = new Cicek(isik, { ince: [36, 14] });
      c.ac(0.02 + i * 0.04, 0);
      c.grup.scale.setScalar(0.72 - i * 0.14);
      c.grup.position.set(x, y, z);
      c.grup.rotation.z = a * 0.6;
      this.kok.add(
        c.grup,
        new THREE.Mesh(
          boru(
            [
              [0.05, -2.3 - i * 0.3, 0],
              [x * 0.5, -1.7 - i * 0.2, z * 0.5],
              [x, y + 0.1, z],
            ],
            0.05,
            ['#7fae50', '#8fb85a'],
          ),
          mat,
        ),
      );
      return c;
    });
    this.sahne.add(this.kok);
    this.hedefler = this.cicek.ercik.map((g) => g.userData.m);
    this.v = new THREE.Vector3();
  }

  boyut(w, h, pw, ph) {
    super.boyut(w, h, pw, ph);
    this.fon.u.uEn.value = this.en;
  }

  // Erkek organın tozlu başına ne kadar yakınız (ekranda)
  toz(x, y) {
    if (this.ac < 0.7) {
      return false;
    }
    return this.hedefler.some((m) => {
      const [a, b] = this.ekran(m.getWorldPosition(this.v));
      return Math.hypot(((a - x) * this.en) / 2, (b - y) / 2) < 0.045;
    });
  }

  ustunde(x, y) {
    return this.toz(x, y);
  }

  dokun(x, y) {
    return this.toz(x, y) ? 'toz' : null;
  }

  merkez() {
    this.kok.updateMatrixWorld(true);
    return this.ekran(this.hedefler[this.enYakin()].getWorldPosition(this.v));
  }

  // Kameraya bakan erkek organ
  enYakin() {
    let i = 0;
    let en = 1e9;
    this.hedefler.forEach((m, j) => {
      const d = m.getWorldPosition(this.v).distanceTo(this.kamera.position);
      if (d < en) {
        [en, i] = [d, j];
      }
    });
    return i;
  }

  kare(s) {
    const { p, t } = s;
    this.ac = yum(0.03, 0.62, p) * 0.97 + 0.02;
    this.cicek.ac(this.ac, t);
    const e = yum(0.3, 0.8, p);
    this.kok.rotation.set(
      ara(0.12, 0.42, e),
      0.3 + p * 0.9 + s.fare.x * 0.12,
      ara(0.05, -0.1, e) + Math.sin(t * 0.7) * 0.012,
    );
    const f = ara(0.12, 0.62, e);
    const d = ara(10.5, 9.6, e) * (this.dik ? 0.92 : 1) - s.cik * 1.2;
    const y = ara(1.0, 1.15, e);
    this.bak(0, y + Math.sin(f) * d, Math.cos(f) * d, 0, y - s.fare.y * 0.1, 0);
    this.yerles(s, 0.18, 0.13);
    const u = this.fon.u;
    u.uT.value = t;
    u.uP.value = p;
    u.uKay.value.set(-s.fare.x * 0.06, -s.fare.y * 0.04);
  }

  ciz(r, hedef) {
    const oto = r.autoClear;
    this.fon.ciz(r, hedef);
    r.autoClear = false;
    r.clearDepth();
    r.render(this.sahne, this.kamera);
    r.autoClear = oto;
  }
}
