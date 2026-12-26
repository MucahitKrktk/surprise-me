// Süt: göğe sıçrayan damlalar yıldız, yere düşenler ak zambak olur. Sütü parmağınla karıştırabilirsin
import * as THREE from 'three';
import { ara, rastgele, yum } from '../hesap.js';
import { Dunya, GURULTU, Perde } from '../temel.js';
import { duzMat, isikU, saplar, tarla, yesil } from '../cicek.js';
import { Sivi } from './sivi.js';

const FRAG = /* glsl */ `
  uniform sampler2D tSut;
  uniform float uEn, uT, uP, uBant;
  varying vec2 vUv;
  ${GURULTU}
  void main() {
    vec2 q = (vUv - .5) * vec2(uEn, 1.);
    vec3 c = mix(vec3(.020, .024, .075), vec3(.004, .005, .022), smoothstep(-.4, .5, q.y));
    // Samanyolu: sıçrayan süt yükseldikçe yıldıza ayrışır
    float a = dot(q - vec2(.12 * uEn, uBant), normalize(vec2(-.5, 1.)));
    float b = dot(q, normalize(vec2(1., .5)));
    float n = fbm(vec2(b * 3.2, a * 6.) + 4.), t = fbm(vec2(b * 6., a * 11.) + 9.);
    float yol = exp(-pow(a / (.10 + .05 * n), 2.)) * (.35 + n) * smoothstep(.0, .6, uP);
    yol *= 1. - .75 * smoothstep(.46, .66, t) * exp(-pow(a / .055, 2.));
    float s = texture2D(tSut, vUv).x;
    vec2 e = vec2(.0024 / uEn, .0024);
    vec2 g = vec2(texture2D(tSut, vUv + vec2(e.x, 0.)).x - texture2D(tSut, vUv - vec2(e.x, 0.)).x, texture2D(tSut, vUv + vec2(0., e.y)).x - texture2D(tSut, vUv - vec2(0., e.y)).x);
    float gok = smoothstep(.02, .36, q.y);
    // Yıldızlar: üç boy
    float y = 0.;
    for (int i = 0; i < 3; i++) {
      float o = 70. + float(i) * 75.;
      vec2 k = q * o + float(i) * 17., h = floor(k), r = has22(h);
      float p = has2(h + 4.);
      float var = step(1. - .014 - yol * .5 - s * gok * .8, p) * smoothstep(-.42, .02, q.y);
      y += var * smoothstep(.32 * (.4 + p * .6), 0., length(k - h - .2 - r * .6)) * (.55 + .45 * sin(uT * (1. + r.x * 2.) + r.y * 6.)) * (1.2 - float(i) * .28);
    }
    c += vec3(.95, .95, 1.) * y * 1.1;
    c += mix(vec3(.30, .26, .42), vec3(.62, .54, .46), n) * yol * .34;
    // Sütün kendisi
    float kal = smoothstep(.05, .5, s);
    vec3 nn = normalize(vec3(-g * 3.2, 1.));
    float is = .62 + .5 * dot(nn, normalize(vec3(-.5, .75, .45)));
    vec3 sut = vec3(1., .955, .87) * is * mix(.72, 1., smoothstep(.2, 1.2, s));
    sut += pow(max(dot(nn, normalize(vec3(-.35, .6, .9))), 0.), 40.) * .25;
    c = mix(c, sut, kal * mix(1., .16, gok));
    c += vec3(.8, .78, .9) * s * gok * .16;
    // Ufuktaki sis
    c += vec3(.06, .07, .13) * smoothstep(-.12, -.5, q.y);
    gl_FragColor = vec4(c, 1.);
  }
`;

const DAMLA_V = /* glsl */ `
  attribute vec4 aD; // hedef x, y, z, evre
  uniform float uT, uP, uBoy;
  uniform vec3 uKay;
  varying float vA;
  void main() {
    float k = fract(uT * .42 + aD.w);
    vec3 p = mix(uKay, aD.xyz, k);
    p.y = mix(uKay.y, aD.y, k * k) + k * (1. - k) * (.4 + 3.6 * fract(aD.w * 7.3));
    vec4 v = viewMatrix * vec4(p, 1.);
    vA = step(aD.w, uP);
    gl_Position = projectionMatrix * v;
    gl_PointSize = uBoy * .085 / -v.z;
  }
`;
const DAMLA_F = /* glsl */ `
  varying float vA;
  void main() {
    vec2 q = (gl_PointCoord - .5) * 2.;
    float l = length(q);
    if (l > 1. || vA < .5) discard;
    float is = .75 + .35 * dot(vec3(q.x, -q.y, sqrt(1. - l * l)), vec3(-.45, .7, .5));
    gl_FragColor = vec4(vec3(1., .96, .88) * is, 1.);
  }
`;

export class Sut extends Dunya {
  constructor() {
    super({ fov: 36 });
    this.sahne.background = null;
    this.sivi = new Sivi();
    this.perde = new Perde(FRAG, { tSut: null, uEn: 1, uT: 0, uP: 0, uBant: 0.27 });
    const isik = isikU({
      gunes: '#fff3dc',
      yon: [-1.5, 6, 2],
      gok: '#6d74a4',
      yer: '#262a4c',
      guc: 1.0,
      sis: '#0a0d26',
      yogun: 0.045,
    });
    const r = rastgele(88);
    this.yer = Array.from({ length: 34 }, (_, i) => {
      const on = i / 33;
      const z = ara(-7, 2.2, on);
      return {
        yer: [((i * 0.618) % 1) * 15 - 7.5 + r() * 0.5, -2.75 + r() * 0.7 + (1 - on) * 1.15, z],
        olcek: 0.4 + r() * 0.12,
        egik: [0.35 + r() * 0.4, 0, (r() - 0.5) * 0.9],
        ac: 0,
        boy: 5,
        sira: r(),
      };
    });
    this.tarla = tarla(isik, this.yer, { ince: [34, 12] });
    this.sahne.add(this.tarla, saplar(isik, this.yer, ['#24402f', '#5d8a55']));
    const mat = duzMat(isik);
    const yap = new THREE.InstancedMesh(yesil(1.2, 0.13, 1.1, ['#2b5038', '#638f58']), mat, 340);
    const o = new THREE.Object3D();
    for (let i = 0; i < 340; i++) {
      const y = this.yer[i % 34].yer;
      o.position.set(y[0], y[1] - 0.5 - r() * 2, y[2]);
      o.rotation.set(0, r() * 6.28, 0);
      o.scale.setScalar(0.6 + r() * 0.4);
      o.updateMatrix();
      yap.setMatrixAt(i, o.matrix);
    }
    yap.frustumCulled = false;
    this.sahne.add(yap);
    const D = [];
    for (let i = 0; i < 40; i++) {
      const y = this.yer[i % 34].yer;
      D.push(y[0], y[1] + 0.3, y[2], r());
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(120), 3));
    g.setAttribute('aD', new THREE.Float32BufferAttribute(D, 4));
    this.damla = new THREE.Points(
      g,
      new THREE.ShaderMaterial({
        vertexShader: DAMLA_V,
        fragmentShader: DAMLA_F,
        uniforms: {
          uT: { value: 0 },
          uP: { value: 0 },
          uBoy: { value: 1 },
          uKay: { value: new THREE.Vector3() },
        },
      }),
    );
    this.damla.frustumCulled = false;
    this.sahne.add(this.damla);
    this.onceki = null;
  }

  boyut(w, h, pw, ph) {
    super.boyut(w, h, pw, ph);
    this.sivi.boyut(this.en);
    this.perde.u.uEn.value = this.en;
    this.perde.u.uBant.value = this.dik ? 0.1 : 0.27;
    this.damla.material.uniforms.uBoy.value = ph * 1.5;
    this.kay = this.dik ? [0, -0.05] : [this.en * 0.1, -0.02];
  }

  dokun(x, y) {
    const yer = [(x * this.en) / 2, y / 2];
    this.sivi.at('sut', yer, 0.0035, [1.6, 0, 0]);
    this.sivi.at('hiz', yer, 0.006, [(Math.random() - 0.5) * 0.8, 0.9, 0]);
    return 'damla';
  }

  merkez() {
    return [0, 0];
  }

  kare(s) {
    const { t, p } = s;
    this.dt = s.dt;
    const u = this.perde.u;
    u.uT.value = t;
    u.uP.value = p + s.cik * 0.2 + yum(0.5, 1, s.gir) * 0.12;
    const A = this.tarla.geometry.attributes.aAc;
    this.yer.forEach((y, i) => A.setX(i, 0.9 * yum(0.22 + y.sira * 0.4, 0.42 + y.sira * 0.4, p)));
    A.needsUpdate = true;
    this.tarla.material.uniforms.uT.value = t;
    // Kaynak: arada kesilen iki yönlü bir fışkırma
    const a = 0.75 + 0.25 * Math.sin(t * 1.7) * Math.sin(t * 0.63);
    const g = yum(0.4, 1, s.gir) * a;
    const [x, y] = this.kay;
    if (g > 0.01) {
      const k = Math.min(s.dt, 0.03) * 60;
      this.sivi.at('sut', [x + Math.sin(t * 2.1) * 0.012, y], 0.0009, [0.34 * g * k, 0, 0]);
      this.sivi.at('hiz', [x, y + 0.03], 0.0012, [(0.05 + Math.sin(t * 1.3) * 0.05) * k, 0.12 * g * k, 0]);
      this.sivi.at('hiz', [x, y - 0.04], 0.0012, [Math.sin(t * 0.9) * 0.05 * k, -0.07 * g * k, 0]);
    }
    if (s.fareVar && this.onceki) {
      const dx = ((s.fareHam.x - this.onceki[0]) * this.en) / 2;
      const dy = (s.fareHam.y - this.onceki[1]) / 2;
      const h = Math.hypot(dx, dy);
      if (h > 0.0005) {
        this.sivi.at('hiz', [(s.fareHam.x * this.en) / 2, s.fareHam.y / 2], 0.003, [dx * 9, dy * 9, 0]);
        this.sivi.at('sut', [(s.fareHam.x * this.en) / 2, s.fareHam.y / 2], 0.0009, [
          Math.min(0.12, h * 2.2),
          0,
          0,
        ]);
      }
    }
    this.onceki = s.fareVar ? [s.fareHam.x, s.fareHam.y] : null;
    this.bak(s.fare.x * 0.25, 0, 9, 0, 0, 0);
    const d = this.damla.material.uniforms;
    d.uT.value = t;
    d.uP.value = yum(0.12, 0.5, p) * yum(0.6, 1, s.gir);
    const T = Math.tan((this.kamera.fov * Math.PI) / 360) * 18;
    d.uKay.value.set(x * T, y * T, 0);
  }

  ciz(r, hedef) {
    this.sivi.adim(r, Math.min(this.dt || 0.016, 0.03), this.kay[1]);
    this.perde.u.tSut.value = this.sivi.sut[0].texture;
    this.perde.ciz(r, hedef);
    r.autoClear = false;
    r.clearDepth();
    r.render(this.sahne, this.kamera);
    r.autoClear = true;
  }
}
