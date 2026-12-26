// Yazı: zambağın portresi yalnızca A, C, G ve T ile çizilir. Bir harfi bozarsan çiçek değişir
import * as THREE from 'three';
import { ara, yum } from '../hesap.js';
import { Dunya, GURULTU, Perde, renk } from '../temel.js';
import { Cicek, boru, duzMat, isikU, yesil } from '../cicek.js';
import { HARF, HUCRE } from '../gecis.js';

const FRAG = /* glsl */ `
  uniform sampler2D tBir;
  uniform float uEn, uT, uD;
  uniform vec2 uC;
  varying vec2 vUv;
  ${GURULTU}
  ${HARF}
  void main() {
    vec2 q = (vUv - .5) * vec2(uEn, 1.);
    vec2 g = floor(q * ${HUCRE}.), f = fract(q * ${HUCRE}.);
    vec2 o = (g + .5) / ${HUCRE}.;
    vec4 s = texture2D(tBir, o / vec2(uEn, 1.) + .5);
    float L = sqrt(dot(max(s.rgb, 0.), vec3(.3, .6, .1)));
    // Dokunulan yerden yayılan bozulma dalgası
    float d = length(o - uC);
    float w = exp(-pow((d - uD * 1.9) * 7., 2.)) * step(.001, uD) * step(uD, .999);
    float dolu = s.a * clamp(1.5 - L * .85, .5, 1.) + (1. - s.a) * .026;
    dolu = max(dolu, w * .75);
    float tohum = floor(uT * (.35 + w * 22.) + has2(g) * 17.);
    float h = harf(g, f, dolu, tohum);
    vec3 kagit = vec3(1., .655, .735);
    vec3 m = mix(vec3(.30, .0, .05), pow(max(s.rgb, 0.), vec3(1.5)) * .72, s.a * .94);
    m = mix(m, vec3(.02, .0, .12), w);
    gl_FragColor = vec4(mix(kagit, m, h), 1.);
  }
`;

const TON = [
  ['#d81b66', '#ffd9e4', '#7a0730'],
  ['#f26a1b', '#ffc27a', '#7a1f00'],
  ['#f2b50c', '#ffe58a', '#8a3a00'],
  ['#8a2fc4', '#d9b2f5', '#35086a'],
  ['#c40f1c', '#f58a7a', '#3c0008'],
  ['#e86aa0', '#fff0e8', '#a01048'],
];

export class Yazi extends Dunya {
  constructor(harfler) {
    super({ fov: 28 });
    this.sahne.background = null;
    const isik = isikU({ gunes: '#ffffff', yon: [-3, 4, 4], gok: '#7f7f8c', yer: '#3c3444', guc: 0.95 });
    this.cicek = new Cicek(isik, { ince: [60, 24] });
    this.kok = new THREE.Group();
    const mat = duzMat(isik);
    this.kok.add(
      this.cicek.grup,
      new THREE.Mesh(
        boru(
          [
            [0, 0.12, 0],
            [0.05, -1.5, 0],
            [-0.1, -7, 0],
          ],
          0.1,
          ['#6fa544', '#3f7a35'],
        ),
        mat,
      ),
    );
    for (let i = 0; i < 12; i++) {
      const m = new THREE.Mesh(yesil(2.1, 0.24, 1.2, ['#4f8a35', '#7cb04a']), mat);
      m.position.y = -1.2 - i * 0.42;
      m.rotation.y = i * 2.4;
      this.kok.add(m);
    }
    this.sahne.add(this.kok);
    this.ic = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
    this.perde = new Perde(FRAG, {
      tBir: this.ic.texture,
      tHarf: harfler,
      uEn: 1,
      uT: 0,
      uD: 1,
      uC: new THREE.Vector2(),
    });
    this.sira = 0;
    this.hedef = TON[0].map(renk);
    this.d = 1;
  }

  boyut(w, h, pw, ph) {
    super.boyut(w, h, pw, ph);
    this.ic.setSize(Math.round(pw / 3), Math.round(ph / 3));
    this.perde.u.uEn.value = this.en;
  }

  dokun(x, y) {
    this.sira = (this.sira + 1) % TON.length;
    this.hedef = TON[this.sira].map(renk);
    this.d = 0;
    this.perde.u.uC.value.set((x * this.en) / 2, y / 2);
    return 'harf';
  }

  merkez() {
    this.kok.updateMatrixWorld();
    return this.ekran(new THREE.Vector3(0, 1.2, 0));
  }

  kare(s) {
    this.d = Math.min(1, this.d + s.dt * 0.75);
    const u = this.cicek.mat.uniforms;
    const f = (1 - Math.exp(-s.dt * 4)) * yum(0.1, 0.3, this.d);
    [u.uRenk, u.uKenar, u.uBenek].forEach((q, i) => q.value.lerp(this.hedef[i], f));
    this.cicek.ac(0.78 + Math.sin(s.t * 0.5) * 0.04, s.t);
    this.kok.rotation.set(0.62, s.t * 0.1 + s.p * 1.4 + s.fare.x * 0.3, -0.1);
    this.bak(0, 2.2, ara(9.6, 7.9, s.p), 0, 0.85, 0);
    this.yerles(s, 0.17, 0.14);
    this.perde.u.uT.value = s.t;
    this.perde.u.uD.value = this.d;
  }

  ciz(r, hedef) {
    r.setClearColor(0x000000, 0);
    r.setRenderTarget(this.ic);
    r.clear();
    r.render(this.sahne, this.kamera);
    this.perde.ciz(r, hedef);
  }
}
