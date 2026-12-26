// Müge: eski bir kitabın gravürü. Üç boyutlu çanlar çizgilerle taranır
import * as THREE from 'three';
import { ara, rastgele, yum } from '../hesap.js';
import { Dunya, GURULTU, Perde, renk } from '../temel.js';
import { boru, boya, duzMat, isikU } from '../cicek.js';
import { GRAVUR } from '../gecis.js';

const FRAG = /* glsl */ `
  uniform sampler2D t;
  uniform float uEn, uT;
  varying vec2 vUv;
  ${GURULTU}
  ${GRAVUR}
  void main() {
    vec2 q = (vUv - .5) * vec2(uEn, 1.);
    vec4 s = texture2D(t, vUv);
    float ton = sqrt(clamp(s.g, 0., 1.));
    vec3 kagit = vec3(.84, .745, .565) * (.93 + .1 * fbm(q * 30.) + .05 * gur(q * vec2(420., 90.)));
    // Kenarlarda yılların sararttığı kâğıt
    vec2 k = abs(vUv - .5) * 2.;
    kagit *= mix(vec3(1.), vec3(.8, .62, .4), smoothstep(.72, 1.15, max(k.x, k.y) + (fbm(q * 4.) - .5) * .3) * .7);
    float leke = smoothstep(.74, .8, fbm(q * 5. + 9.));
    kagit *= mix(vec3(1.), vec3(.86, .7, .48), leke * .4);
    float m = gravur(q, ton, 0.) * step(.01, s.a);
    // Dış çizgi: tonun aniden değiştiği yer
    vec2 e = vec2(.0014 / uEn, .0014);
    float g = 0.;
    for (int i = 0; i < 4; i++) {
      vec2 o = vec2(i % 2 * 2 - 1, i / 2 * 2 - 1) * e;
      vec4 n = texture2D(t, vUv + o);
      g += abs(sqrt(max(n.g, 0.)) - ton) * .8 + abs(n.a - s.a) * 1.6;
    }
    m = max(m, smoothstep(.35, .75, g));
    m *= .82 + .3 * gur(q * 260.);
    gl_FragColor = vec4(mix(kagit, vec3(.023, .010, .005), clamp(m, 0., 1.)), 1.);
  }
`;

function can(r) {
  const p = [];
  for (let i = 0; i <= 22; i++) {
    const u = i / 22;
    // Omuzdan şişer, ağızda dışa kıvrılır
    const x =
      0.05 +
      0.46 * Math.sin(Math.min(1, u * 1.35) * Math.PI * 0.5) -
      0.1 * yum(0.55, 0.82, u) +
      0.24 * yum(0.8, 1, u);
    p.push(new THREE.Vector2(x, -u * 0.86 + 0.1 * yum(0.86, 1, u)));
  }
  const g = new THREE.LatheGeometry(p, 48);
  const P = g.attributes.position;
  for (let k = 0; k < P.count; k++) {
    const u = (k % 23) / 22;
    const a = Math.atan2(P.getZ(k), P.getX(k));
    const d = yum(0.72, 1, u) * (Math.cos(a * 6) * 0.5 - 0.3);
    P.setX(k, P.getX(k) * (1 + d * 0.28));
    P.setZ(k, P.getZ(k) * (1 + d * 0.28));
    P.setY(k, P.getY(k) - d * 0.06);
  }
  g.scale(r, r, r);
  g.computeVertexNormals();
  return boya(g, '#ffffff');
}

function genis(boy, en, don) {
  const g = new THREE.PlaneGeometry(1, 1, 40, 16);
  const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const u = P.getX(i) + 0.5;
    const v = P.getY(i) * 2;
    const w = en * Math.sin(Math.PI * u ** 0.86) ** 0.72;
    P.setXYZ(
      i,
      Math.sin(u * 1.1) * boy * 0.42 * don + v * w,
      u * boy * (1 - 0.13 * u),
      Math.abs(v) * w * 0.42 - u * u * 0.5 + 0.05 * Math.sin(v * 16),
    );
  }
  g.computeVertexNormals();
  return boya(g, '#8f8f8f', '#c4c4c4');
}

export class Muge extends Dunya {
  constructor() {
    super({ fov: 28 });
    this.sahne.background = null;
    const isik = isikU({ gunes: '#ffffff', yon: [-4, 5, 5], gok: '#6a6a6a', yer: '#0c0c0c', guc: 0.92 });
    const mat = duzMat(isik, { gecir: 0.1 });
    this.kok = new THREE.Group();
    this.sahne.add(this.kok);
    const ekle = (g) => {
      const m = new THREE.Mesh(g, mat);
      this.kok.add(m);
      return m;
    };
    const s = [
      [0, -2.9, 0],
      [-0.1, -1.2, 0.1],
      [0.05, 0.6, 0.2],
      [0.55, 2.1, 0.3],
      [1.35, 2.75, 0.35],
    ];
    ekle(boru(s, (u) => 0.055 - u * 0.03, ['#7a7a7a', '#b0b0b0'], { n: 70 }));
    ekle(genis(5.4, 0.86, -1)).position.set(-0.15, -3, -0.55);
    const y = ekle(genis(4.5, 0.78, 1));
    y.position.set(0.25, -3, -0.25);
    y.rotation.y = -0.35;
    const e = new THREE.CatmullRomCurve3(s.map((q) => new THREE.Vector3(...q)));
    const r = rastgele(12);
    this.canlar = Array.from({ length: 11 }, (_, i) => {
      const u = 0.5 + (i / 10) * 0.49;
      const p = e.getPointAt(u);
      const b = ara(0.62, 0.25, i / 10);
      const g = new THREE.Group();
      g.position.copy(p);
      const yon = i % 2 ? 1 : -1;
      const uz = ara(0.5, 0.2, i / 10);
      const sap = boru(
        [
          [0, 0, 0],
          [yon * uz * 0.6, 0.1, 0.12],
          [yon * uz, -0.12, 0.2],
        ],
        0.017,
        ['#8c8c8c', '#b5b5b5'],
        { n: 12, m: 6 },
      );
      const c = new THREE.Group();
      c.position.set(yon * uz, -0.1, 0.2);
      const t = new THREE.Mesh(can(b), mat);
      const dil = new THREE.Mesh(boya(new THREE.SphereGeometry(b * 0.1, 12, 8), '#777777'), mat);
      dil.position.y = -b * 0.7;
      c.add(t, dil);
      c.rotation.z = yon * (0.12 + r() * 0.12);
      g.add(new THREE.Mesh(sap, mat), c);
      this.kok.add(g);
      t.userData.can = i;
      return { c, t, a: 0, v: 0, bas: c.rotation.z };
    });
    this.ic = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
    this.perde = new Perde(FRAG, { t: this.ic.texture, uEn: 1, uT: 0 });
  }

  boyut(w, h, pw, ph) {
    super.boyut(w, h, pw, ph);
    this.ic.setSize(pw, ph);
    this.perde.u.uEn.value = this.en;
  }

  dokun(x, y) {
    const v = this.isinla(x, y).intersectObjects(this.canlar.map((q) => q.t));
    const i = v.length ? v[0].object.userData.can : Math.floor(Math.random() * 11);
    // Dokunduğun çan komşularını da sallar
    this.canlar.forEach((q, j) => (q.v += (4.5 / (1 + Math.abs(i - j) * 1.6)) * (j % 2 ? 1 : -1)));
    return ['can', i];
  }

  merkez() {
    this.kok.updateMatrixWorld();
    return this.ekran(new THREE.Vector3(0.2, 0.6, 0.2));
  }

  kare(s) {
    for (const q of this.canlar) {
      q.v += (-q.a * 60 - q.v * 1.7) * s.dt;
      q.a += q.v * s.dt;
      q.c.rotation.z = q.bas + q.a + Math.sin(s.t * 0.9 + q.bas * 30) * 0.025;
      q.c.rotation.x = q.a * 0.4;
    }
    this.kok.rotation.y = ara(-0.35, 0.3, s.p) + s.fare.x * 0.1;
    this.bak(0, 0.4, ara(13.4, 11.4, s.p) * (this.dik ? 0.9 : 1), 0.25, 0, 0);
    this.yerles(s, 0.17, 0.13);
  }

  ciz(r, hedef) {
    r.setClearColor(renk('#ffffff'), 0);
    r.setRenderTarget(this.ic);
    r.clear();
    r.render(this.sahne, this.kamera);
    this.perde.ciz(r, hedef);
  }
}
