// Buruşuk dağ: önceki dünyanın görüntüsü buruşur, kırışıklıkları sıradağa dönüşür
import * as THREE from 'three';
import { ara, kis, yum } from '../olcu.js';
import { Dunya, GURULTU, Kule, isikKur, kagitMat, kesik, rastgele, renk } from '../temel.js';

const X = 520;
const Z = 380;
const EN = 60; // km
const BOY = 44;

// Kâğıt kırışığı: rastgele yönlerde keskin katların toplamı
function kirisik() {
  const r = rastgele(233);
  const kat = Array.from({ length: 9 }, (_, i) => {
    const a = r() * Math.PI * 2;
    const f = 0.042 * 1.36 ** i;
    return [Math.cos(a) * f, Math.sin(a) * f, r(), 1 / 1.5 ** i];
  });
  return (x, z) => {
    let h = 0;
    let kx = x;
    let kz = z;
    for (const [a, b, c, g] of kat) {
      const q = kx * a + kz * b + c;
      const w = Math.abs(q - Math.floor(q + 0.5)) * 2;
      h += w * g;
      kx += w * 1.7;
      kz -= w * 1.3;
    }
    return h / 2.7;
  };
}

// [x, z, yükseklik (km), yarıçap]
const TEPELER = [
  [3.2, -9, 8.849, 8.4],
  [-6, -11, 7.3, 8],
  [11.5, -12, 7.6, 8.4],
  [-14, -14, 6.4, 9],
  [20, -13, 5.8, 9],
  [-2.5, -15, 7.9, 5.5],
  [7.5, -4.5, 3.4, 5.4],
  [-10, -4, 2.9, 6],
  [15, -4, 3.1, 6.4],
  [-20, -7, 4.6, 6],
  [26, -8, 4.4, 6],
];

const VERT = /* glsl */ `
  attribute vec2 aH; // [dağ, düz kırışık]
  uniform float uBur, uDag;
  uniform vec2 uKare;
  attribute vec3 aN, aM;
  varying vec2 vEk;
  varying vec3 vD, vN;
  varying float vH;
  void main() {
    vN = mix(vec3(aM.x * 2.6 * uBur, 1., aM.z * 2.6 * uBur), aN, uDag);
    vEk = position.xz / uKare + .5;
    vEk.y = 1. - vEk.y;
    vec3 p = position;
    p.y = mix((aH.y - .5) * 2.6 * uBur, aH.x, uDag);
    vH = aH.x;
    vec4 d = modelMatrix * vec4(p, 1.);
    vD = d.xyz;
    gl_Position = projectionMatrix * viewMatrix * d;
  }
`;

const FRAG = /* glsl */ `
  uniform sampler2D tA;
  uniform float uBur, uDag, uSol;
  uniform vec3 uSis;
  varying vec2 vEk;
  varying vec3 vD, vN;
  varying float vH;
  ${GURULTU}
  float cizgi(float h, float ara) {
    float q = h / ara;
    return 1. - smoothstep(.6, 1.7, abs(fract(q + .5) - .5) / fwidth(q));
  }
  void main() {
    vec3 n = normalize(cross(dFdx(vD), dFdy(vD)));
    if (n.y < 0.) n = -n;
    n = normalize(mix(n, normalize(vN), mix(.62, .8, uDag)));
    vec3 L = normalize(vec3(-.62, .62, .34));
    float k = dot(n, L);
    float duz = L.y;
    float isik = clamp(1. + (k - duz) * mix(.95, 1.15, uDag), .16, 1.35);
    vec3 kagit = vec3(.93, .955, .95);
    // Fiziki harita renkleri
    vec3 h = mix(vec3(.50, .74, .60), vec3(.93, .86, .62), smoothstep(.3, 2., vH));
    h = mix(h, vec3(.93, .64, .42), smoothstep(2., 4.2, vH));
    h = mix(h, vec3(.97, .965, .95), smoothstep(4.6, 6.2, vH));
    float c1 = cizgi(vH, .25) * .3 * smoothstep(60., 24., length(vD - cameraPosition));
    float c2 = cizgi(vH, 1.) * .6;
    h = mix(h, vec3(.42, .19, .1), max(c1, c2) * step(.05, vH));
    // Harita ızgarası
    vec2 g = abs(fract(vD.xz / 6. + .5) - .5) / fwidth(vD.xz / 6.);
    h = mix(h, vec3(.13, .3, .52), (1. - smoothstep(.5, 1.5, min(g.x, g.y))) * .4);
    vec3 c = mix(kagit, h, uDag);
    vec2 e = step(vec2(0.), vEk) * step(vEk, vec2(1.));
    vec3 a = texture2D(tA, clamp(vEk, 0., 1.)).rgb;
    c = mix(c, a, uSol * e.x * e.y);
    vec3 golge = mix(vec3(1.), vec3(.55, .66, .86), clamp(1. - isik, 0., 1.) * uDag);
    c *= mix(1., isik, max(uBur, uDag)) * golge;
    float s = smoothstep(26., 56., length(vD - cameraPosition)) * uDag;
    gl_FragColor = vec4(mix(c, uSis, s), 1.);
  }
`;

function ucak() {
  const g = new THREE.BufferGeometry();
  const P = [0.9, 0, 0, -0.6, 0.1, 0.55, -0.6, 0.06, 0.07, 0.9, 0, 0, -0.6, 0.06, -0.07, -0.6, 0.1, -0.55];
  P.push(0.9, 0, 0, -0.6, 0.06, 0.07, -0.55, -0.24, 0, 0.9, 0, 0, -0.55, -0.24, 0, -0.6, 0.06, -0.07);
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.computeVertexNormals();
  return new THREE.Mesh(
    g,
    kagitMat({ color: '#ffffff', emissive: '#8fa9c4', emissiveIntensity: 0.25, flatShading: true }),
  );
}

export class Dag extends Dunya {
  constructor() {
    super({ fov: 30, zemin: '#cfe6ea', uzak: 260 });
    const s = this.sahne;
    isikKur(s, { yon: [-10, 11, 6], alan: 12, guc: 2.6, dolgu: 2.7, yer: '#d5e6ee' });
    const k = kirisik();
    const yuk = (this.yuk = (x, z) => {
      let zarf = 0;
      for (const [a, b, h, r] of TEPELER) {
        // Zirveden aşağı inen keskin sırtlar
        const f = (Math.atan2(z - b, x - a) / Math.PI) * 3.5 + a;
        const sirt = Math.abs(f - Math.floor(f + 0.5)) * 2;
        const u = Math.hypot(x - a, z - b) / r;
        const d = u * (0.8 + sirt * 0.75 * Math.min(1, u * 1.6)) * (0.8 + k(x * 1.7 + b, z * 1.7) * 0.45);
        zarf = Math.max(zarf, h * Math.max(0, 1 - d) ** 1.25);
      }
      const q = k(x, z);
      return zarf * (0.6 + q * 0.62) + q * 0.9 * kis(zarf + 0.35);
    });
    // En yüksek nokta gerçekten 8.849 metre olsun
    const g = new THREE.PlaneGeometry(EN, BOY, X, Z).rotateX(-Math.PI / 2);
    const P = g.attributes.position;
    const H = new Float32Array(P.count * 2);
    let ust = 0;
    let zirve = [0, 0];
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i) + Math.sin(i * 12.9) * 0.03;
      const z = P.getZ(i) + Math.sin(i * 78.2) * 0.03;
      P.setX(i, x);
      P.setZ(i, z);
      H[i * 2] = yuk(x, z - 6);
      H[i * 2 + 1] = k(x * 1.5, z * 1.5);
      if (H[i * 2] > ust) {
        ust = H[i * 2];
        zirve = [x, z];
      }
    }
    for (let i = 0; i < P.count; i++) {
      H[i * 2] *= 8.849 / ust;
    }
    g.setAttribute('aH', new THREE.BufferAttribute(H, 2));
    // Komşu noktalardan eğim: sırtlar ızgaranın dişlerini göstermesin
    for (const [ad, k] of [
      ['aN', 0],
      ['aM', 1],
    ]) {
      const N = new Float32Array(P.count * 3);
      const al = (i, j) => H[(Math.min(Z, Math.max(0, j)) * (X + 1) + Math.min(X, Math.max(0, i))) * 2 + k];
      for (let j = 0; j <= Z; j++) {
        for (let i = 0; i <= X; i++) {
          const nx = ((al(i - 1, j) - al(i + 1, j)) * X) / (2 * EN);
          const nz = ((al(i, j - 1) - al(i, j + 1)) * Z) / (2 * BOY);
          N.set([nx, 1, nz], (j * (X + 1) + i) * 3);
        }
      }
      g.setAttribute(ad, new THREE.BufferAttribute(N, 3));
    }
    this.zirve = new THREE.Vector3(zirve[0], 8.849, zirve[1]);
    this.u = {
      tA: { value: null },
      uBur: { value: 1 },
      uDag: { value: 1 },
      uSol: { value: 0 },
      uKare: { value: new THREE.Vector2(16, 10) },
      uSis: { value: renk('#cfe6ea') },
    };
    this.yer = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        uniforms: this.u,
        vertexShader: VERT,
        fragmentShader: FRAG,
        side: THREE.DoubleSide,
      }),
    );
    this.yer.frustumCulled = false;
    s.add(this.yer);

    this.kule = new Kule({ birim: 1000, en: 1.0, cizgi: 9 });
    this.kule.grup.position.set(-1.6, 0.1, 2.2);
    s.add(this.kule.grup);

    const r = rastgele(3);
    this.bulutlar = Array.from({ length: 9 }, (_, i) => {
      const e = 3.4 + r() * 4;
      const b = kesik(
        e,
        e * 0.3,
        (c, w, h) => {
          // Elle yırtılmış bulut
          c.fillStyle = '#fff';
          c.beginPath();
          for (let j = 0; j <= 90; j++) {
            const a = (j / 90) * Math.PI * 2;
            const q = 0.8 + 0.13 * Math.sin(a * 3 + i) + 0.05 * r();
            c.lineTo(
              w / 2 + Math.cos(a) * w * 0.49 * q,
              h / 2 + Math.sin(a) * h * 0.47 * q * (Math.sin(a) > 0 ? 0.75 : 1),
            );
          }
          c.fill();
        },
        { temel: true },
      );
      b.position.set((r() - 0.5) * 40, 3.4 + r() * 3.6, -13 + r() * 10);
      s.add(b);
      return b;
    });
    this.ucaklar = [];
    this.at(-0.5, 0.2, 0);
  }

  at(x, y) {
    const m = ucak();
    this.sahne.add(m);
    this.ucaklar.push({ m, y: 0, x0: x * 5, h: 4 + y * 3, yon: x > 0 ? -1 : 1 });
    if (this.ucaklar.length > 14) {
      this.sahne.remove(this.ucaklar.shift().m);
    }
  }

  dokun(x, y) {
    this.at(x, y);
    return 'ucak';
  }

  ustunde() {
    return true;
  }

  kare(s) {
    const { p, gir, t, kat } = s;
    const u = this.u;
    const bur = yum(0, 0.4, gir);
    const dag = yum(0.38, 1, gir);
    u.uBur.value = bur;
    u.uDag.value = dag;
    u.uSol.value = gir < 1 ? 1 - yum(0.45, 0.85, gir) : 0;
    this.kule.kur(kat);
    this.kule.grup.visible = gir > 0.72;
    const cik = yum(0.72, 1, gir);
    this.kule.grup.scale.y = Math.max(0.001, cik);
    this.bulutlar.forEach((b, i) => {
      b.visible = gir > 0.72;
      b.scale.setScalar(Math.max(0.001, cik));
      b.position.x += s.dt * (0.12 + (i % 3) * 0.05);
      if (b.position.x > 24) {
        b.position.x = -24;
      }
    });

    // Başta tam tepeden: kâğıt ekranı birebir kaplar
    const D0 = 22;
    const tan = Math.tan((this.kamera.fov * Math.PI) / 360);
    u.uKare.value.set(2 * D0 * tan * this.en, 2 * D0 * tan);
    const e = yum(0.3, 1, gir);
    const f = yum(0.05, 0.9, p);
    const son = new THREE.Vector3(
      ara(-5, 6, p) + s.fare.x * 0.6,
      ara(4.2, 9.5, f) - s.fare.y * 0.4,
      ara(23, 27, f),
    );
    const bak = new THREE.Vector3(ara(0.2, 1.4, f), ara(5, 6.4, f), -3);
    const bas = new THREE.Vector3(0, D0, 0);
    this.kamera.position.lerpVectors(bas, son, e);
    this.kamera.position.y += Math.sin(e * Math.PI) * 5;
    const q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
    const m = new THREE.Matrix4().lookAt(this.kamera.position, bak, new THREE.Vector3(0, 1, 0));
    this.kamera.quaternion.slerpQuaternions(
      q0,
      new THREE.Quaternion().setFromRotationMatrix(m),
      yum(0.3, 0.95, gir),
    );

    for (const a of this.ucaklar) {
      a.y += s.dt;
      const q = (a.y * 0.09) % 1.15;
      const x = a.x0 + a.yon * (q * 46 - 10);
      a.m.position.set(x, a.h + Math.sin(a.y * 1.1) * 0.9 + 1.5, 7 - q * 15);
      a.m.rotation.set(
        Math.sin(a.y * 0.9) * 0.45,
        a.yon > 0 ? 0.32 : Math.PI - 0.32,
        Math.cos(a.y * 1.1) * 0.22 * a.yon,
      );
      a.m.visible = gir > 0.8;
    }
    this.yerles(s, 0.13, 0.13, e);
  }
}
