// Kıvrım: her yıldız kümesi kalemin ucuna sarılmış bir kâğıt şerit (kâğıt telkâri)
import * as THREE from 'three';
import { ara, metre, yum, ISIK_YILI } from '../olcu.js';
import { Dunya, Kule, isikKur, rastgele } from '../temel.js';

const R = 7; // gökadanın yarıçapı: 50 bin ışık yılı
const BIRIM = (50e3 * ISIK_YILI) / R;
const TUR = 4.6;

const ORTAK = /* glsl */ `
  attribute vec3 aP; // [şerit boyunca 0..1, kenar -1..1, yükseklik 0..1]
  attribute vec4 aY; // yer x, y, yarıçap, açı
  attribute vec4 aR; // renk, biçim
  uniform float uT, uDon, uKal;
  uniform vec3 uFare;
  uniform float uGir;
  varying vec3 vN, vR;
  varying float vU, vH;
  vec2 don2(vec2 p, float a) {
    float c = cos(a), s = sin(a);
    return mat2(c, s, -s, c) * p;
  }
  // Gevşeyen sarmal: g=0 sıkı bobin, g=1 açılmış şerit
  vec2 serit(float s, float g, float bic) {
    float a = s * 6.28318 * ${TUR.toFixed(1)} * (1. - g * .62);
    float r = (.1 + .9 * s) * (1. + g * .75);
    vec2 q = vec2(cos(a), sin(a)) * r;
    // Gözyaşı biçimi: bir ucu çekiştirilmiş bobin
    float u = max(q.x, 0.);
    q.x += bic * u * u * .9;
    q.y *= 1. - bic * .55 * smoothstep(.0, 1.5, q.x);
    return q;
  }
`;

const VERT = /* glsl */ `
  ${ORTAK}
  void main() {
    vec2 m = don2(aY.xy, uDon * (1.25 - .35 * smoothstep(0., 7., length(aY.xy))));
    float yakin = exp(-dot(m - uFare.xy, m - uFare.xy) * .55) * uFare.z;
    float nefes = .06 + .06 * sin(uT * .8 + aY.x * 3. + aY.y);
    float g = clamp(yakin * 1.05 + nefes + (1. - uGir) * .8, 0., 1.);
    float s = aP.x;
    vec2 q = serit(s, g, aR.w);
    vec2 t = normalize(serit(s + .004, g, aR.w) - q);
    vec2 n = vec2(t.y, -t.x);
    float aci = aY.w + uDon + yakin * 2.5;
    float r = aY.z * (.35 + .65 * uGir);
    vec2 k = don2(q * r + n * aP.y * uKal, aci) + m;
    float h = aP.z * (.2 + .16 * fract(aY.w * 7.)) * (1. + yakin * 1.6);
    vN = normalize(mix(vec3(don2(n, aci) * aP.y, 0.), vec3(0., 0., 1.), step(1.5, abs(aP.y) + aP.z * .6)));
    vR = aR.rgb;
    vU = s;
    vH = aP.z;
    #ifdef GOLGE
      gl_Position = projectionMatrix * modelViewMatrix * vec4(k + vec2(.1, -.13) * (.5 + h * 1.8), .012, 1.);
    #else
      gl_Position = projectionMatrix * modelViewMatrix * vec4(k, .02 + h, 1.);
    #endif
  }
`;

const FRAG = /* glsl */ `
  uniform float uUst;
  varying vec3 vN, vR;
  varying float vU, vH;
  void main() {
    #ifdef GOLGE
      gl_FragColor = vec4(.0025, .0045, .022, 1.);
    #else
      vec3 L = normalize(vec3(-.5, .65, .75));
      float k = .5 + .62 * max(dot(normalize(vN), L), 0.);
      float ic = mix(.42, 1., vH);
      vec3 c = vR * k * ic;
      c = mix(c, min(vR * 1.15 + .16, vec3(1.)), smoothstep(.93, 1., vH) * .8);
      gl_FragColor = vec4(c, 1.);
    #endif
  }
`;

function bobin() {
  const n = 104;
  const P = [];
  const I = [];
  // Kesit: iç duvar, üst kenar, dış duvar
  const kesit = [
    [-1, 0],
    [-1, 1],
    [1, 1],
    [1, 0],
  ];
  for (let i = 0; i <= n; i++) {
    for (const [k, h] of kesit) {
      P.push(i / n, k, h);
    }
  }
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < 3; j++) {
      const a = i * 4 + j;
      I.push(a, a + 1, a + 4, a + 1, a + 5, a + 4);
    }
  }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('aP', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setIndex(I);
  return g;
}

export class Galaksi extends Dunya {
  constructor() {
    super({ fov: 32, zemin: '#101a44', uzak: 90 });
    const s = this.sahne;
    isikKur(s, { yon: [-6, 8, 12], alan: 11, guc: 2.1, dolgu: 1.5, yer: '#8892d8' });
    this.tabla = new THREE.Group();
    s.add(this.tabla);
    const fon = new THREE.Mesh(
      new THREE.PlaneGeometry(120, 120),
      new THREE.MeshBasicMaterial({ color: '#101a44' }),
    );
    this.tabla.add(fon);

    const r = rastgele(2024);
    const Y = [];
    const C = [];
    const koy = [];
    const c = new THREE.Color();
    const palet = [
      '#fff3cf',
      '#ffdf94',
      '#ffb85c',
      '#ff8a6b',
      '#f0609a',
      '#a86be0',
      '#5b8cf0',
      '#49c6e5',
    ].map((q) => new THREE.Color(q));
    const ekle = (x, y, b, d) => {
      for (const [a, e, q] of koy) {
        const z = b + q;
        if ((a - x) ** 2 + (e - y) ** 2 < z * z * 0.86) {
          return false;
        }
      }
      koy.push([x, y, b]);
      Y.push(x, y, b * 0.97, r() * 6.28);
      const k = Math.min(palet.length - 1.001, Math.max(0, d * 7.6 + (r() - 0.5) * 1.9));
      c.copy(palet[Math.floor(k)]).lerp(palet[Math.floor(k) + 1], k % 1);
      C.push(c.r, c.g, c.b, r() > 0.6 ? 0.5 + r() * 0.5 : 0);
      return true;
    };
    // Samanyolu: ortada çubuk, iki ana kol, iki ince kol. Güneş, merkezden 26 bin ışık yılı uzakta.
    const aci = 2.55;
    const rg = (26 / 50) * R;
    this.gunes = [Math.cos(aci) * rg, Math.sin(aci) * rg];
    koy.push([...this.gunes, 0.2]);
    for (let i = 0; i < 26000 && koy.length < 1250; i++) {
      const u = r();
      let x;
      let y;
      if (u < 0.13) {
        const a = r() * 6.28;
        const q = r() ** 0.6;
        x = Math.cos(a) * q * 1.9;
        y = Math.sin(a) * q * 0.95;
      } else {
        const kol = Math.floor(r() * 4);
        const q = 1.35 + (R - 1.5) * r() ** 0.75;
        const a = (kol % 2) * Math.PI + (kol > 1 ? 1.45 : 0) + Math.log(q / 1.2) * 2.05 + 0.15;
        // Kolun sırtı sık, kenarları dağınık; aralarda tek tük bobinler
        const k = r() * 2 - 1;
        const sac = Math.sign(k) * Math.abs(k) ** 2.6 * (kol > 1 ? 1.15 : 1.55) * (0.5 + q * 0.12);
        x = Math.cos(a) * q + Math.cos(a + 0.5) * sac + (r() - 0.5) * 0.25;
        y = Math.sin(a) * q + Math.sin(a + 0.5) * sac + (r() - 0.5) * 0.25;
      }
      const d = Math.hypot(x, y) / R;
      const b = (0.075 + r() ** 3.4 * 0.42) * (d < 0.25 ? 0.9 : 1.1 - d * 0.3) * (i > 9000 ? 0.62 : 1);
      ekle(x, y, b, d);
    }
    Y.push(...this.gunes, 0.17, 0.3);
    C.push(1, 0.09, 0.04, 0);
    this.adet = Y.length / 4;

    this.u = {
      uT: { value: 0 },
      uDon: { value: 0 },
      uKal: { value: 0.0095 },
      uFare: { value: new THREE.Vector3(99, 99, 0) },
      uGir: { value: 1 },
    };
    const g = bobin();
    g.setAttribute('aY', new THREE.InstancedBufferAttribute(new Float32Array(Y), 4));
    g.setAttribute('aR', new THREE.InstancedBufferAttribute(new Float32Array(C), 4));
    g.instanceCount = this.adet;
    const mat = (defines) =>
      new THREE.ShaderMaterial({
        uniforms: this.u,
        vertexShader: VERT,
        fragmentShader: FRAG,
        side: THREE.DoubleSide,
        defines,
      });
    for (const d of [{ GOLGE: 1 }, {}]) {
      const m = new THREE.Mesh(g, mat(d));
      m.frustumCulled = false;
      this.tabla.add(m);
    }

    // Kulenin kendisi: gökadanın altına uzatılmış şerit
    this.kule = new Kule({ birim: BIRIM, en: 0.34, cizgi: 9, renk: '#fff3d8' });
    this.kule.grup.rotation.z = -Math.PI / 2;
    this.kule.grup.position.set(-R, -R * 0.93, 0.3);
    this.tabla.add(this.kule.grup);
    this.fareG = 0;
    this.duzlem = new THREE.Plane();
    this.vur = new THREE.Vector3();
  }

  ustunde() {
    return false;
  }

  dokun() {
    this.sav = 1;
    return 'hisir';
  }

  // "Sen buradasın" etiketinin ekrandaki yeri
  buradasin() {
    const [x, y] = this.gunes;
    const a = this.u.uDon.value * (1.25 - 0.35 * 0.55);
    return this.ekran(
      this.tabla.localToWorld(
        this.vur.set(x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), 0.4),
      ),
    );
  }

  kare(s) {
    const { p, t, kat, gir, cik } = s;
    const u = this.u;
    u.uT.value = t;
    u.uGir.value = yum(0.25, 0.95, gir);
    this.kule.kur(kat);
    this.kule.grup.visible = metre(kat) > 0.2 * ISIK_YILI;
    const e = yum(0.08, 0.8, p);
    this.tabla.rotation.x = ara(-0.72, -0.18, e) * (1 - yum(0, 0.4, cik));
    const d = ara(17.5, 26.5, e) * (1 + yum(0, 1, cik) * 0.12);
    this.bak(s.fare.x * 0.5, ara(-0.2, -0.5, e), d, 0, ara(-0.2, -0.5, e), 0);
    this.yerles(s, ara(0.25, 0.2, e), 0.13, 1 - yum(0, 0.35, cik));
    // Güneş'in açısı sabit kalsın diye dönüş salınır
    u.uDon.value = Math.sin(t * 0.05) * 0.22 + p * 0.35;
    this.tabla.updateMatrixWorld();
    this.kamera.updateMatrixWorld();
    this.duzlem.setFromNormalAndCoplanarPoint(
      this.vur.set(0, 0, 1).applyQuaternion(this.tabla.quaternion),
      this.tabla.position,
    );
    const v = this.isinla(s.fareHam.x, s.fareHam.y).ray.intersectPlane(this.duzlem, this.vur);
    this.sav = Math.max(0, (this.sav ?? 0) - s.dt * 0.7);
    this.fareG += ((s.fareVar && v ? 0.62 + this.sav * 0.5 : 0) - this.fareG) * Math.min(1, s.dt * 4);
    if (v) {
      this.tabla.worldToLocal(v);
      const k = Math.min(1, s.dt * 7);
      u.uFare.value.x = Math.abs(u.uFare.value.x) > 50 ? v.x : ara(u.uFare.value.x, v.x, k);
      u.uFare.value.y = Math.abs(u.uFare.value.y) > 50 ? v.y : ara(u.uFare.value.y, v.y, k);
    }
    u.uFare.value.z = this.fareG;
  }
}
