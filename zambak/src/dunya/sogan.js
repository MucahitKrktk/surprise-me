// Soğan: toprağın kesiti. Zambak aslında budur; kökleriyle kendini aşağı çeker, baharda yukarı yollanır
import * as THREE from 'three';
import { ara, kis, rastgele, yum } from '../hesap.js';
import { Dunya, GURULTU } from '../temel.js';
import { boru, boya, duzMat, isikU, yesil } from '../cicek.js';

const YUZEY = 6.6;

const TOPRAK = /* glsl */ `
  varying vec3 vP;
  uniform float uT;
  uniform vec2 uSogan;
  uniform vec4 uYazi; // yazının durduğu yer, piksel
  ${GURULTU}
  float yer(float x) { return ${YUZEY} + .35 * sin(x * .5) + .22 * (fbm(vec2(x * .9, 1.)) - .5) * 2. + .05 * gur(vec2(x * 14., 4.)); }
  void main() {
    vec2 q = vP.xy;
    float d = yer(q.x) - q.y;
    // Gökyüzü: bir sonraki dünyanın rengine açılır
    vec3 gok = mix(vec3(.80, .86, .70), vec3(.93, .93, .80), smoothstep(6., 14., q.y));
    if (d < 0.) {
      gl_FragColor = vec4(gok, 1.);
      return;
    }
    float kat = fbm(q * vec2(.6, 2.1) + 3.);
    vec3 c = mix(vec3(.155, .072, .036), vec3(.05, .02, .012), smoothstep(0., 9., d + kat * 2.5));
    c = mix(c, vec3(.20, .105, .045), smoothstep(.55, .75, kat) * .6);
    c = mix(vec3(.03, .014, .009), c, smoothstep(.0, .5, d));
    float ince = fbm(q * 9.);
    c *= .6 + .85 * ince;
    // Taşlar; yazının arkasında seyrelir
    vec2 yz = (gl_FragCoord.xy - uYazi.xy) / uYazi.zw;
    float sakin = mix(.1, 1., smoothstep(.75, 1.15, length(yz)));
    for (int k = 0; k < 2; k++) {
      float o = k == 0 ? 1.15 : 3.1;
      vec2 g = floor(q * o);
      for (int i = 0; i < 9; i++) {
        vec2 h = g + vec2(i % 3, i / 3) - 1.;
        if (has2(h + 5. + float(k)) < (k == 0 ? .7 : .78)) continue;
        vec2 m = (h + .25 + .5 * has22(h)) / o;
        vec2 e = (q - m) * o;
        float a = has2(h + 2.) * 6.28;
        e = mat2(cos(a), sin(a), -sin(a), cos(a)) * e * vec2(1., 1.45);
        float r = .2 + .16 * has2(h + 8.);
        float l = length(e) + (gur(e * 7. + h) - .5) * .05;
        float ic = sakin * smoothstep(r, r - .03, l) * step(.35, d) * smoothstep(1.7, 2.2, length((m - uSogan) * vec2(1., .85)));
        vec3 t = mix(vec3(.24, .2, .165), vec3(.42, .32, .22), has2(h + 4.));
        float is = .45 + .75 * clamp(dot(normalize(vec3(q - m, .28 / o)), vec3(-.45, .7, .5)), 0., 1.);
        c = mix(c * mix(1., .45, smoothstep(r + .1, r, l) * step(.35, d)), t * is * (.8 + .4 * ince), ic);
      }
    }
    // Yukarıdan sızan ışık ve soğanın çevresindeki sıcaklık
    c *= mix(.62, 1.7, smoothstep(5., 0., d));
    c += vec3(.12, .055, .022) * exp(-dot(q - uSogan, q - uSogan) * .16) * (.5 + ince);
    float cim = smoothstep(.0, .13, .13 - d) * .8;
    c = mix(c, vec3(.13, .25, .05) * (.6 + ince), cim);
    gl_FragColor = vec4(c, 1.);
  }
`;

export class Sogan extends Dunya {
  constructor() {
    super({ fov: 30, zemin: '#3a2317', uzak: 80 });
    const s = this.sahne;
    this.toprak = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 40).translate(0, 4, 0),
      new THREE.ShaderMaterial({
        vertexShader:
          'varying vec3 vP; void main() { vP = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }',
        fragmentShader: TOPRAK,
        uniforms: {
          uT: { value: 0 },
          uSogan: { value: new THREE.Vector2() },
          uYazi: { value: new THREE.Vector4(0, 0, 1, 1) },
        },
      }),
    );
    this.toprak.position.z = -1.4;
    s.add(this.toprak);
    const isik = isikU({ gunes: '#ffe2b8', yon: [-3, 6, 6], gok: '#7a6650', yer: '#2a140c', guc: 0.95 });
    const mat = duzMat(isik, { gecir: 0.5 });
    const r = rastgele(33);

    // Soğan: üst üste binmiş etli pullar
    this.sogan = new THREE.Group();
    for (let i = 0; i < 46; i++) {
      const u = i / 45;
      const R = 0.35 + 0.82 * Math.sqrt(u);
      const boy = ara(1.75, 1.0, u) + r() * 0.1;
      const en = ara(0.36, 0.5, u);
      const g = new THREE.PlaneGeometry(1, 1, 12, 14);
      const P = g.attributes.position;
      for (let k = 0; k < P.count; k++) {
        const v = P.getX(k) * 2;
        const h = P.getY(k) + 0.5;
        const w = en * Math.sin(Math.PI * Math.min(1, h * 0.86 + 0.13)) ** 0.7;
        const ac = (v * w) / Math.max(R, 0.3);
        const sis =
          R * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, h * 0.72 + 0.16))) +
          yum(0.75, 1, h) * u * 0.16 -
          v * v * 0.05;
        P.setXYZ(k, Math.sin(ac) * sis, (h - 0.35) * boy * 1.15 - u * 0.12, Math.cos(ac) * sis);
      }
      g.computeVertexNormals();
      const uv = g.attributes.uv;
      for (let k = 0; k < uv.count; k++) {
        uv.setXY(k, uv.getY(k), uv.getX(k));
      }
      const m = new THREE.Mesh(
        boya(g, r() > 0.5 ? '#f6e3b4' : '#fbeecb', r() > 0.6 ? '#c98a8e' : '#e2c07a'),
        mat,
      );
      m.rotation.y = i * 2.39996;
      this.sogan.add(m);
    }
    const dip = new THREE.Mesh(
      boya(new THREE.SphereGeometry(0.62, 24, 14).scale(1, 0.32, 1), '#a9824e'),
      mat,
    );
    dip.position.y = -0.62;
    this.sogan.add(dip);
    s.add(this.sogan);

    // Büzüşen kökler
    this.kokler = Array.from({ length: 17 }, (_, i) => {
      const a = (i / 17) * Math.PI * 2;
      const n = [];
      const L = 2.2 + r() * 2.2;
      for (let k = 0; k <= 9; k++) {
        const u = k / 9;
        n.push([
          Math.cos(a) * (0.35 + u * (0.5 + r() * 0.5)) + Math.sin(u * 7 + i) * 0.13,
          -u * L,
          Math.sin(a) * (0.35 + u * 0.5),
        ]);
      }
      const kalin = i % 3 === 0;
      const m = new THREE.Mesh(
        boru(
          n,
          (u) => (kalin ? 0.085 + 0.008 * Math.sin(u * 150) : 0.034) * (1 - u * 0.75),
          ['#f3dfb6', '#c99e63'],
          { n: kalin ? 130 : 40, m: 8 },
        ),
        mat,
      );
      m.position.y = -0.7;
      s.add(m);
      return { m, kalin };
    });

    // Filiz ve sapı
    this.sap = new THREE.Mesh(
      boru(
        [
          [0, 0, 0],
          [0.06, 0.35, 0],
          [-0.05, 0.7, 0],
          [0, 1, 0],
        ],
        (u) => 0.13 - u * 0.015,
        ['#e9ecc0', '#6fa544'],
        { n: 60 },
      ),
      mat,
    );
    s.add(this.sap);
    this.uc = new THREE.Group();
    for (let i = 0; i < 9; i++) {
      const g = yesil(1.05 - i * 0.05, 0.2, 0.05, ['#8dbb55', '#5f963c']);
      const m = new THREE.Mesh(g, mat);
      m.rotation.set(0, i * 2.4, 0.72);
      this.uc.add(m);
    }
    s.add(this.uc);
    this.yapraklar = Array.from({ length: 16 }, (_, i) => {
      const m = new THREE.Mesh(yesil(1.5 + r() * 0.5, 0.17, 1.2), mat);
      m.rotation.y = i * 2.4;
      m.userData.y = YUZEY + 0.5 + i * 0.42;
      s.add(m);
      return m;
    });

    // Bir solucan komşu
    this.solucan = new THREE.Mesh(
      boru(
        [
          [0, 0, 0],
          [0.5, 0.18, 0],
          [1, -0.1, 0],
          [1.6, 0.12, 0],
        ],
        (u) => 0.095 * Math.sin(Math.PI * (0.06 + u * 0.88)) ** 0.35,
        ['#c06a5c', '#e09a86'],
        { n: 60 },
      ),
      mat,
    );
    this.solucan.position.set(1.1, 3.6, -0.9);
    s.add(this.solucan);
    this.cekis = 0;
    this.cekH = 0;
  }

  boyut(w, h, pw, ph) {
    super.boyut(w, h, pw, ph);
    const y = this.dik ? [0.45, 0.8, 0.6, 0.17] : [0.17, 0.5, 0.25, 0.24];
    this.toprak.material.uniforms.uYazi.value.set(y[0] * pw, y[1] * ph, y[2] * pw, y[3] * ph);
  }

  dokun() {
    this.cekH = Math.min(3, this.cekH + 1);
    this.sars = 1;
    return 'kok';
  }

  merkez() {
    return [0, 0.6];
  }

  kare(s) {
    const { p, t, cik } = s;
    this.cekis += (this.cekH - this.cekis) * Math.min(1, s.dt * 2.6);
    this.sars = Math.max(0, (this.sars ?? 0) - s.dt * 1.4);
    if (s.gir < 0.5) {
      this.cekH = 0;
    }
    const sy = -this.cekis * 0.42;
    this.sogan.position.y = sy;
    this.sogan.rotation.z = Math.sin(t * 34) * 0.03 * this.sars;
    this.sogan.rotation.y = 0.4 + s.fare.x * 0.25 + p;
    for (const { m, kalin } of this.kokler) {
      m.position.y = -0.7 + sy;
      m.scale.set(
        1 + (kalin ? this.cekis * 0.12 : 0),
        1 - (kalin ? 0.14 : 0.09) * this.cekis,
        1 + (kalin ? this.cekis * 0.12 : 0),
      );
    }
    this.solucan.visible = !this.dik;
    this.solucan.position.x = 1.1 + Math.sin(t * 0.35) * 0.3;
    this.solucan.scale.x = 1 + Math.sin(t * 1.5) * 0.1;

    // Filiz: önce toprağın içinde uzar, sonra kamera onunla birlikte çıkar
    const f = yum(0.58, 1, p) * 0.62 + cik * 0.38;
    const ust = ara(0.9, YUZEY + 8.2, f) + sy * (1 - f);
    this.sap.position.y = sy + 0.5;
    this.sap.scale.set(1, Math.max(0.01, ust - sy - 0.5), 1);
    this.sap.visible = this.uc.visible = p > 0.57;
    this.uc.position.y = ust - 0.32;
    this.uc.scale.setScalar(ara(0.7, 1.5, f));
    for (const m of this.yapraklar) {
      const b = yum(m.userData.y, m.userData.y + 1.5, ust);
      m.visible = b > 0.01;
      m.position.y = Math.min(m.userData.y, ust);
      m.scale.setScalar(b);
      m.rotation.z = 0.5 * (1 - b);
    }
    this.toprak.material.uniforms.uSogan.value.set(0, sy);
    const g = yum(0.56, 1, p) * 0.6 + kis(cik) * 0.4;
    const y = ara(sy - 0.3, YUZEY + 7.4, g);
    const d = ara(ara(11.5, 10, yum(0, 0.4, p)), 13, g) * (this.dik ? 0.74 : 1);
    this.bak(s.fare.x * 0.5, y + 0.5 - s.fare.y * 0.2, d, 0, y, 0);
    this.yerles(s, 0.18, 0.13);
  }
}
