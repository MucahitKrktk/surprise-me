// Polen: elektron mikroskobu gibi gri bir manzara. Taneler üst üste yığılı; dokununca savrulur
import * as THREE from 'three';
import { ara, kis, rastgele, yum } from '../hesap.js';
import { Dunya, GURULTU, Perde } from '../temel.js';

const N = 84;
const R = 0.68;
// Bir tanenin uzunluğu bu dünyada 2 birim, gerçekte 0,1 milimetreye yakın
export const MIKRON = 95 / 2;

// Tanenin ağ deseni bir kez kürenin üstüne çizilir, sonra bütün taneler onu kullanır
const AG = /* glsl */ `
  varying vec2 vUv;
  ${GURULTU}
  vec3 has33(vec3 p) {
    p = fract(p * vec3(.1031, .1030, .0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.xxy + p.yxx) * p.zyx);
  }
  void main() {
    float a = (vUv.x - .5) * 6.28318, b = (1. - vUv.y) * 3.14159;
    vec3 d = vec3(sin(b) * cos(a), cos(b), sin(b) * sin(a));
    vec3 p = d * vec3(5.6, 6.8, 5.6) + 20.;
    vec3 g = floor(p);
    float f1 = 9., f2 = 9.;
    for (int i = 0; i < 27; i++) {
      vec3 h = g + vec3(i % 3, (i / 3) % 3, i / 9) - 1.;
      float l = distance(p, h + .12 + .76 * has33(h));
      if (l < f1) { f2 = f1; f1 = l; } else if (l < f2) f2 = l;
    }
    float e = f2 - f1;
    float ag = smoothstep(.2, .07, e);
    float cukur = .22 * gur(vUv * vec2(260., 130.));
    // Boyuna yarık
    float yar = smoothstep(.3, .13, length(vec2(d.z, max(d.y, 0.) - 1.) * vec2(1., .55)));
    float h = mix(ag * .8 + cukur * (1. - ag), .1 + .2 * gur(vUv * 90.), yar) - yar * .5;
    gl_FragColor = vec4(h, ag, yar, 1.);
  }
`;

const ORTAK = /* glsl */ `
  uniform sampler2D tAg;
  vec2 kure(vec3 d) { return vec2(atan(d.z, d.x) / 6.28318 + .5, 1. - acos(clamp(d.y, -1., 1.)) / 3.14159); }
  float yuk(vec3 d) { return texture2D(tAg, kure(d)).r; }
`;

const TANE_V = /* glsl */ `
  varying vec3 vD, vP;
  varying mat3 vM;
  ${ORTAK}
  void main() {
    vD = normalize(position);
    vec3 p = vD * vec3(1., .62, .64) * (1. + .055 * yuk(vD));
    vec4 w = modelMatrix * instanceMatrix * vec4(p, 1.);
    vP = w.xyz;
    vM = mat3(instanceMatrix);
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

const TANE_F = /* glsl */ `
  varying vec3 vD, vP;
  varying mat3 vM;
  uniform float uT;
  ${ORTAK}
  void main() {
    vec3 d = normalize(vD);
    vec3 a = normalize(cross(d, abs(d.y) > .9 ? vec3(1., 0., 0.) : vec3(0., 1., 0.)));
    vec3 b = cross(d, a);
    float e = .006, h = yuk(d);
    vec3 k = d - ((yuk(normalize(d + a * e)) - h) * a + (yuk(normalize(d + b * e)) - h) * b) / e * .055;
    vec3 n = normalize(vM * (k / vec3(1., .62, .64)));
    vec3 v = normalize(cameraPosition - vP);
    float ken = 1. - max(dot(n, v), 0.);
    // Elektronlar kenarlardan daha çok kaçar: kenar parlak, çukur karanlık
    vec4 g = texture2D(tAg, kure(d));
    float c = .10 + .52 * pow(ken, 1.7) + .30 * max(dot(n, normalize(vec3(-.7, .75, .3))), 0.);
    c *= mix(.30, 1.12, smoothstep(.0, .75, h));
    c *= mix(.32, 1., smoothstep(-.1, 1.1, vP.y + n.y * .4));
    c *= exp(-pow(distance(cameraPosition, vP) * .034, 3.));
    gl_FragColor = vec4(vec3(pow(c, 1.35) * 1.15), 1.);
  }
`;

const ZEMIN_F = /* glsl */ `
  varying vec3 vP;
  ${GURULTU}
  void main() {
    vec2 q = vP.xz;
    float a = fbm(q * .9), b = fbm(vec2(q.x * 3. + a * 4., q.y * 3.));
    float k = fbm(q * 9. + b * 3.);
    vec2 e = vec2(dFdx(b + k * .3), dFdy(b + k * .3));
    float c = .02 + .05 * b + .05 * smoothstep(.55, .75, k) + clamp(dot(e, vec2(-1., 1.)) * .9, -.03, .08);
    c *= exp(-pow(distance(cameraPosition, vP) * .034, 3.));
    gl_FragColor = vec4(vec3(c), 1.);
  }
`;

const SON = /* glsl */ `
  uniform sampler2D t;
  uniform float uT, uEn, uTara;
  varying vec2 vUv;
  ${GURULTU}
  void main() {
    // Tarama satırları hafifçe kayar
    vec2 q = vUv;
    q.x += (has2(vec2(floor(vUv.y * 420.), floor(uT * 9.))) - .5) * .0009;
    float c = texture2D(t, q).r;
    c += (has2(gl_FragCoord.xy + fract(uT) * 91.) - .5) * .045 * sqrt(c + .02);
    c *= 1. + .03 * sin(vUv.y * 900.);
    // Işın ekranı yukarıdan aşağı yeniden çizer
    float d = vUv.y - (1. - uTara);
    c += exp(-abs(d) * 160.) * .22 * step(.001, uTara) * step(uTara, .999);
    gl_FragColor = vec4(vec3(c), 1.);
  }
`;

export class Polen extends Dunya {
  constructor() {
    super({ fov: 34, zemin: '#020202', uzak: 60 });
    this.ag = new THREE.WebGLRenderTarget(2048, 1024, {
      type: THREE.HalfFloatType,
      wrapS: THREE.RepeatWrapping,
      depthBuffer: false,
    });
    this.cizAg = new Perde(AG, {});
    const u = { tAg: { value: this.ag.texture }, uT: { value: 0 } };
    this.tane = new THREE.InstancedMesh(
      new THREE.SphereGeometry(1, 96, 56),
      new THREE.ShaderMaterial({ vertexShader: TANE_V, fragmentShader: TANE_F, uniforms: u }),
      N,
    );
    this.tane.frustumCulled = false;
    const zemin = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 80).rotateX(-Math.PI / 2),
      new THREE.ShaderMaterial({
        vertexShader:
          'varying vec3 vP; void main() { vP = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }',
        fragmentShader: ZEMIN_F,
      }),
    );
    // Tanelerin altındaki koyuluk
    this.golge = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(3.6, 3.6).rotateX(-Math.PI / 2),
      new THREE.ShaderMaterial({
        vertexShader:
          'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.); }',
        fragmentShader:
          'varying vec2 vUv; void main() { float l = length(vUv - .5) * 2.; gl_FragColor = vec4(0., 0., 0., .8 * smoothstep(1., .2, l)); }',
        transparent: true,
        depthWrite: false,
      }),
      N,
    );
    this.golge.frustumCulled = false;
    this.sahne.add(zemin, this.golge, this.tane);

    const r = rastgele(77);
    this.t = Array.from({ length: N }, (_, i) => {
      const a = i * 2.39996;
      const d = Math.sqrt(i / N) * 7.6;
      return {
        p: new THREE.Vector3(Math.cos(a) * d, R + r() * 3 + (i % 5), Math.sin(a) * d - 1),
        v: new THREE.Vector3(),
        q: new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 6, r() * 6, (r() - 0.5) * 0.7, 'YXZ')),
        w: new THREE.Vector3(),
        b: 0.92 + r() * 0.16,
      };
    });
    for (let i = 0; i < 260; i++) {
      this.adim(1 / 60);
    }
    for (const t of this.t) {
      t.v.setScalar(0);
      t.w.setScalar(0);
      t.p0 = t.p.clone();
      t.q0 = t.q.clone();
    }
    this.uyku = true;
    this.o = new THREE.Object3D();
    this.yaz();
    this.ic = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
    this.son = new Perde(SON, { t: this.ic.texture, uT: 0, uEn: 1, uTara: 0 });
    this.tara = 1;
  }

  // Basit çarpışma: her tane bir küre sayılır
  adim(dt) {
    const f = new THREE.Vector3();
    const dq = new THREE.Quaternion();
    for (const a of this.t) {
      a.v.y -= 9 * dt;
      a.p.addScaledVector(a.v, dt);
      if (a.p.y < R * 0.9) {
        a.p.y = R * 0.9;
        a.v.y *= -0.25;
        a.v.x *= 0.93;
        a.v.z *= 0.93;
        a.w.set(a.v.z / R, a.w.y * 0.9, -a.v.x / R);
      }
      const l = a.w.length();
      if (l > 0.01) {
        a.q.premultiply(dq.setFromAxisAngle(f.copy(a.w).divideScalar(l), l * dt)).normalize();
      }
    }
    for (let i = 0; i < N; i++) {
      for (let j = i + 1; j < N; j++) {
        const [a, b] = [this.t[i], this.t[j]];
        f.subVectors(b.p, a.p);
        const d = f.length();
        if (d < R * 2 && d > 1e-4) {
          f.divideScalar(d);
          const it = (R * 2 - d) * 0.5;
          a.p.addScaledVector(f, -it);
          b.p.addScaledVector(f, it);
          const h = b.v.dot(f) - a.v.dot(f);
          if (h < 0) {
            a.v.addScaledVector(f, h * 0.55);
            b.v.addScaledVector(f, -h * 0.55);
          }
        }
      }
    }
  }

  yaz() {
    const { o } = this;
    this.t.forEach((t, i) => {
      o.position.copy(t.p);
      o.quaternion.copy(t.q);
      o.scale.setScalar(t.b);
      o.updateMatrix();
      this.tane.setMatrixAt(i, o.matrix);
      o.position.y = 0.01 + i * 1e-4;
      o.quaternion.identity();
      o.scale.setScalar(kis(1.2 - (t.p.y - R) * 0.35, 0.01, 1.2));
      o.updateMatrix();
      this.golge.setMatrixAt(i, o.matrix);
    });
    this.tane.instanceMatrix.needsUpdate = this.golge.instanceMatrix.needsUpdate = true;
  }

  boyut(w, h, pw, ph) {
    super.boyut(w, h, pw, ph);
    this.ic.setSize(pw, ph);
    this.son.u.uEn.value = this.en;
  }

  dokun(x, y) {
    const is = this.isinla(x, y).ray;
    const m = is.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.4), new THREE.Vector3());
    if (!m) {
      return null;
    }
    for (const t of this.t) {
      const d = t.p.clone().sub(m);
      const g = 11 * Math.exp(-d.lengthSq() * 0.16);
      d.y = 0;
      d.normalize();
      t.v.addScaledVector(d, g).setY(t.v.y + g * 0.75);
      t.w.set(d.z, Math.random() - 0.5, -d.x).multiplyScalar(g * 0.9);
    }
    this.uyku = false;
    this.tara = 0;
    return 'savur';
  }

  merkez() {
    return [0, 0];
  }

  // 50 mikronun ekrandaki genişliği (piksel)
  cubuk() {
    const d = this.kamera.position.distanceTo(this.odak);
    const tam = 2 * d * Math.tan((this.kamera.fov * Math.PI) / 360);
    return (50 / MIKRON / tam) * this.h;
  }

  kare(s) {
    if (s.gir < 1 && !this.uyku && s.gir < 0.3) {
      for (const t of this.t) {
        t.p.copy(t.p0);
        t.q.copy(t.q0);
        t.v.setScalar(0);
        t.w.setScalar(0);
      }
      this.uyku = true;
      this.yaz();
    }
    if (!this.uyku) {
      this.adim(Math.min(s.dt, 1 / 50));
      this.yaz();
    }
    this.tara = Math.min(1, this.tara + s.dt * 0.8);
    const e = yum(0, 1, s.p);
    const d = ara(5.2, 12.5, e) * (this.dik ? 0.85 : 1);
    const f = ara(0.95, 0.62, e);
    const a = ara(-0.3, 0.35, s.p) + s.fare.x * 0.06;
    this.odak = this.odak ?? new THREE.Vector3(0, 0.7, 0);
    this.bak(Math.sin(a) * Math.cos(f) * d, 0.7 + Math.sin(f) * d, Math.cos(a) * Math.cos(f) * d, 0, 0.7, 0);
    this.yerles(s, 0.1, 0.08);
    this.son.u.uT.value = s.t;
    this.son.u.uTara.value = this.tara;
  }

  ciz(r, hedef) {
    if (!this.hazir) {
      this.cizAg.ciz(r, this.ag);
      this.hazir = true;
    }
    r.setRenderTarget(this.ic);
    r.render(this.sahne, this.kamera);
    this.son.ciz(r, hedef);
  }
}
