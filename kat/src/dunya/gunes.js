// Ateş: üst üste konmuş kâğıt alevlerden Güneş. Yaklaşan kâğıt tutuşur
import * as THREE from 'three';
import { ara, yum } from '../olcu.js';
import { Dunya, GURULTU, Kule, isikKur, kagitMat, rastgele, renk } from '../temel.js';

const BIRIM = 30e9; // bir birim 30 milyon km
const MERKEZ = new THREE.Vector3(1.1, 149.6e9 / BIRIM, -2);

function alev(R, dil, boy, egim, tohum) {
  const s = new THREE.Shape();
  const r = rastgele(tohum);
  const n = dil * 14;
  const g = Array.from({ length: dil }, () => 0.55 + r() * 0.8);
  for (let i = 0; i <= n; i++) {
    const q = (i % n) / 14;
    const k = Math.floor(q);
    const f = q - k;
    // Kıvrılan alev dili: hızlı yükselir, geriye yatar
    const h = Math.pow(Math.sin(Math.PI * Math.pow(f, 0.72)), 1.7) * g[k];
    const a = ((k + f + h * egim) / dil) * Math.PI * 2;
    const c = R * (1 + boy * h);
    s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * c, Math.sin(a) * c);
  }
  return new THREE.ShapeGeometry(s, 1);
}

const YANAN = {
  vert: /* glsl */ `
    uniform float uO;
    varying vec2 vUv;
    varying vec3 vG;
    void main() {
      vUv = uv;
      vec3 p = position;
      float b = uO * 2.4;
      p.z += (p.x * p.x + p.y * p.y * .4) * b * .8;
      vec4 v = modelViewMatrix * vec4(p, 1.);
      vG = v.xyz;
      gl_Position = projectionMatrix * v;
    }
  `,
  frag: /* glsl */ `
    uniform float uO, uF;
    varying vec2 vUv;
    varying vec3 vG;
    ${GURULTU}
    void main() {
      float d = fbm(vUv * 4. + uF) * .8 + min(min(vUv.x, 1. - vUv.x), min(vUv.y, 1. - vUv.y)) * .9;
      float e = d - uO * 1.25 + .12;
      if (e < 0.) discard;
      vec3 n = normalize(cross(dFdx(vG), dFdy(vG)));
      vec3 c = vec3(1., .96, .86) * (.62 + .38 * abs(n.z));
      float satir = step(.5, fract(vUv.y * 13.)) * step(.12, vUv.x) * step(vUv.x, .5 + .38 * has2(vec2(floor(vUv.y * 13.), uF)));
      c *= 1. - .3 * satir;
      c = mix(c, c * vec3(.5, .25, .1), smoothstep(.22, .06, e));
      c = mix(c, vec3(.02, .01, .008), smoothstep(.1, .03, e));
      c += vec3(4., 1.1, .1) * smoothstep(.03, 0., e);
      gl_FragColor = vec4(c, 1.);
    }
  `,
};

export class Gunes extends Dunya {
  constructor() {
    super({ fov: 32, zemin: '#a31c02', uzak: 120 });
    const s = this.sahne;
    isikKur(s, { yon: [-6, 11, 13], alan: 11, guc: 2.2, dolgu: 1.6, gok: '#ffe2bd', yer: '#ff5a1f' });
    const fon = new THREE.Mesh(new THREE.PlaneGeometry(120, 90), kagitMat({ color: '#a81f04' }));
    fon.position.set(0, 5, -7);
    fon.receiveShadow = true;
    s.add(fon);
    const kat = [
      [6.4, 21, 0.34, 0.9, '#8d1602'],
      [5.5, 19, 0.34, -0.9, '#b32504'],
      [4.7, 18, 0.33, 0.9, '#d63a06'],
      [4.0, 17, 0.32, -0.8, '#ee560c'],
      [3.35, 15, 0.3, 0.8, '#fb7716'],
      [2.75, 14, 0.29, -0.7, '#ff9a26'],
      [2.2, 13, 0.27, 0.7, '#ffbb3f'],
      [1.7, 12, 0.25, -0.6, '#ffd766'],
      [1.22, 11, 0.22, 0.5, '#ffec9f'],
      [0.78, 10, 0.18, 0, '#fffbe0'],
    ];
    this.gunes = new THREE.Group();
    this.gunes.position.copy(MERKEZ);
    this.halka = kat.map(([R, dil, boy, egim, c], i) => {
      const m = new THREE.Mesh(
        alev(R, dil, boy, egim, 40 + i),
        kagitMat({ color: c, emissive: c, emissiveIntensity: 0.05 + i * 0.035 }),
      );
      m.castShadow = m.receiveShadow = true;
      m.position.z = -4 + i * 0.36;
      this.gunes.add(m);
      return m;
    });
    s.add(this.gunes);

    this.kule = new Kule({ birim: BIRIM, en: 0.34, cizgi: 11, renk: '#fff6e2' });
    this.kule.grup.position.set(-2.55, 0, 0.6);
    s.add(this.kule.grup);
    // Dünya: buruşturulmuş küçük kâğıt top
    const g = new THREE.IcosahedronGeometry(0.42, 3);
    const P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const [x, y, z] = [P.getX(i), P.getY(i), P.getZ(i)];
      const k = 1 + 0.09 * Math.sin(x * 19 + y * 7) * Math.sin(z * 17 + y * 11);
      P.setXYZ(i, x * k, y * k, z * k);
    }
    g.computeVertexNormals();
    this.top = new THREE.Mesh(g, kagitMat({ color: '#4fa3e0', flatShading: true }));
    this.top.castShadow = true;
    this.top.position.set(-2.55, -0.36, 0.6);
    s.add(this.top);

    // Uçuşan kül ve kor
    this.kul = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(0.07, 0.05),
      new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }),
      260,
    );
    this.kul.frustumCulled = false;
    const r = rastgele(8);
    this.kulV = Array.from({ length: 260 }, (_, i) => {
      this.kul.setColorAt(i, r() > 0.45 ? new THREE.Color(3.2, 0.9, 0.12) : renk('#2a0803'));
      return [r() * 22 - 11, r() * 14, r() * 7 - 1, 0.3 + r() * 0.9, r() * 6];
    });
    s.add(this.kul);
    this.nesne = new THREE.Object3D();
    this.atilan = [];
    this.sonra = 0.4;
  }

  at(x, y) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(0.9, 1.25, 14, 18),
      new THREE.ShaderMaterial({
        uniforms: { uO: { value: 0 }, uF: { value: Math.random() * 40 } },
        vertexShader: YANAN.vert,
        fragmentShader: YANAN.frag,
        side: THREE.DoubleSide,
      }),
    );
    const b = this.isinla(x, y).ray.at(9, new THREE.Vector3());
    this.sahne.add(m);
    this.atilan.push({ m, b, y: 0, d: Math.random() * 6 });
    if (this.atilan.length > 10) {
      this.sil(0);
    }
  }

  sil(i) {
    const [a] = this.atilan.splice(i, 1);
    this.sahne.remove(a.m);
    a.m.geometry.dispose();
    a.m.material.dispose();
  }

  dokun(x, y) {
    this.at(x, y);
    return 'alev';
  }

  ustunde() {
    return true;
  }

  kare(s) {
    const { p, t, kat } = s;
    this.kule.kur(kat);
    this.halka.forEach((m, i) => {
      m.rotation.z = t * (i % 2 ? -1 : 1) * (0.03 + i * 0.009) + i;
      m.scale.setScalar(1 + Math.sin(t * 1.3 - i * 0.7) * 0.014);
    });
    const o = this.nesne;
    this.kulV.forEach(([x, y, z, h, f], i) => {
      const yy = ((y + t * h) % 14) - 2;
      o.position.set(x + Math.sin(t * 0.7 + f) * 0.5, yy, z);
      o.rotation.set(t * h * 2 + f, t * h, f);
      o.updateMatrix();
      this.kul.setMatrixAt(i, o.matrix);
    });
    this.kul.instanceMatrix.needsUpdate = true;
    if (s.simdi) {
      this.sonra -= s.dt;
      if (this.sonra < 0) {
        this.sonra = 3.4;
        this.at(Math.random() * 1.2 - 0.6, -0.9);
      }
    }
    for (let i = this.atilan.length - 1; i >= 0; i--) {
      const a = this.atilan[i];
      a.y += s.dt / 3.6;
      if (a.y > 1) {
        this.sil(i);
        continue;
      }
      a.m.position.lerpVectors(a.b, MERKEZ, a.y * 0.82);
      a.m.position.y += Math.sin(a.y * Math.PI) * 0.9;
      a.m.position.z += (1 - a.y) * 1.2;
      a.m.rotation.set(Math.sin(a.y * 7 + a.d) * 0.7, Math.sin(a.y * 5 + a.d) * 0.8, a.d + a.y * 2.4);
      a.m.material.uniforms.uO.value = yum(0.32, 1, a.y);
    }
    const e = yum(0.08, 0.85, p);
    const y = ara(2.7, 4.2, e);
    const d = ara(14, 18, e) * (this.en < 0.9 ? 0.8 : 1);
    const x = this.en < 0.9 ? -0.7 : 0;
    this.bak(x + s.fare.x * 0.7 + ara(-0.8, 0.8, p), y - s.fare.y * 0.4, d, x, y, -1);
    this.yerles(s, 0.13, 0.15);
  }
}
