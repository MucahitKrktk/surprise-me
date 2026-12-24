// Bir dünyadan öbürüne geçiş: ekrandaki görüntü bir kâğıttır; katlanır, yırtılır, yanar ya da şeritlere kesilir
import * as THREE from 'three';
import { KATLA, katPlani } from './kagit.js';
import { ara, kis, yum } from './olcu.js';
import { GURULTU, rastgele } from './temel.js';

const EKRAN = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';

const ISIK = /* glsl */ `
  float aydinlik(vec3 g) {
    vec3 n = normalize(cross(dFdx(g), dFdy(g)));
    vec3 L = normalize(vec3(-.4, .55, 1.2));
    return mix(.42, 1., clamp(dot(n, L) / L.z, 0., 1.12));
  }
`;

const KATLI = {
  vert: /* glsl */ `
    ${KATLA}
    varying vec2 vUv;
    varying vec3 vG;
    void main() {
      vUv = uv;
      vec4 v = modelViewMatrix * vec4(katla(position.xy), 1.);
      vG = v.xyz;
      gl_Position = projectionMatrix * v;
    }
  `,
  frag: /* glsl */ `
    uniform sampler2D tA;
    uniform vec3 uArka;
    varying vec2 vUv;
    varying vec3 vG;
    ${GURULTU}
    ${ISIK}
    void main() {
      vec3 c = gl_FrontFacing ? texture2D(tA, vUv).rgb : uArka * (.97 + .05 * gur(vUv * vec2(420., 300.)));
      gl_FragColor = vec4(c * aydinlik(vG), 1.);
    }
  `,
};

const YIRTIK = /* glsl */ `
  uniform sampler2D tA;
  uniform float uM, uEn;
  varying vec2 vUv;
  ${GURULTU}
  float cizgi(float x) {
    return (gur(vec2(x * 1.7, 3.)) - .5) * .34 + (gur(vec2(x * 7., 9.)) - .5) * .07 + (gur(vec2(x * 38., 2.)) - .5) * .016;
  }
  float lif(float x) {
    return .012 + .05 * gur(vec2(x * 5., 21.)) * gur(vec2(x * 27., 5.));
  }
  void main() {
    vec2 q = (vUv - .5) * vec2(uEn, 1.);
    // Yırtık sağdan sola ilerler, iki yarı kıvrılarak ayrılır
    float uc = mix(uEn * .5 + .05, -uEn * .5 - 1.3, uM);
    float d = max(q.x - uc, 0.);
    float g = d * d * (.32 + .5 * uM) + d * .06;
    vec4 son = vec4(0.);
    for (int i = 0; i < 2; i++) {
      float s = i == 0 ? 1. : -1.;
      vec2 k = q - vec2(0., s * g);
      float L = cizgi(k.x);
      float ic = (k.y - L) * s;
      float bant = lif(k.x + s * 9.) * (s < 0. ? 1.4 : .5) * step(1e-4, d);
      if (ic < -bant || abs(k.y) > .5) continue;
      vec3 c = texture2D(tA, k / vec2(uEn, 1.) + .5).rgb;
      float beyaz = 1. - smoothstep(-.001, .002, ic);
      c = mix(c, vec3(.93, .9, .85) * (.75 + .35 * gur(k * 210.)), beyaz);
      c *= 1. - .5 * smoothstep(0., .5, g) * smoothstep(.4, .0, ic) - .12 * smoothstep(.0, .05, g) * smoothstep(.12, 0., ic);
      son = vec4(c, smoothstep(-bant - .0015, -bant, ic));
    }
    gl_FragColor = vec4(son.rgb * son.a, son.a);
  }
`;

const YANIK = /* glsl */ `
  uniform sampler2D tA;
  uniform float uM, uEn, uT;
  uniform vec2 uOda;
  varying vec2 vUv;
  ${GURULTU}
  void main() {
    vec2 q = (vUv - .5) * vec2(uEn, 1.);
    float f = length(q - uOda) * .62 + (fbm(q * 3.1 + 4.) - .5) * .62 + (gur(q * 26.) - .5) * .05;
    float esik = mix(-.36, .62 * (uEn * .5 + .75) + .34, uM);
    float d = f - esik;
    vec2 kay = normalize(q - uOda + .001) * .012 * exp(-max(d, 0.) * 14.);
    vec3 c = texture2D(tA, vUv - kay).rgb;
    float is = fbm(q * 9.) * .06;
    c = mix(c, c * vec3(.62, .36, .16), smoothstep(.26, .06, d + is));
    c = mix(c, vec3(.012, .008, .006), smoothstep(.1, .018, d + is));
    float kor = exp(-abs(d - .006) * 190.);
    float titre = .6 + .8 * gur(vec2(q.x * 30. + uT * 2., q.y * 30. - uT * 3.));
    c += vec3(5.5, 1.25, .12) * kor * titre;
    float a = smoothstep(-.002, .002, d);
    vec3 hale = vec3(1.5, .34, .03) * exp(-max(-d, 0.) * 22.) * (1. - a) * titre * smoothstep(0., .04, uM);
    gl_FragColor = vec4(c * a + hale, a);
  }
`;

const SERIT = {
  vert: /* glsl */ `
    attribute vec4 aS; // sıra, gecikme, tohum, yarı en
    uniform float uM, uEn;
    varying vec2 vUv;
    varying vec3 vG;
    varying float vD;
    void main() {
      vUv = uv;
      float g = clamp(uM * 1.75 - aS.y * .75, 0., 1.);
      float bas = smoothstep(0., .22, g);
      float sar = smoothstep(.12, .78, g);
      float dus = smoothstep(.62, 1., g);
      // Şerit aşağıdan yukarı doğru kendi üstüne sarılır
      float y = uv.y;
      float R = .045 + .035 * aS.z;
      float yer = sar * 1.02;
      vec3 p = vec3(0., y - .5, 0.);
      if (y < yer) {
        float b = yer - y;
        float r = R * sqrt(max(.12, 1. - b * .62));
        float f = b / R;
        p.y = yer - .5 - sin(f) * r;
        p.z = R - cos(f) * r;
      }
      float cx = (aS.x + .5) * uEn;
      p.x = position.x;
      p.y -= bas * (1. - bas) * .02;
      p.z += bas * .02 * (fract(aS.z * 7.) - .3);
      // Bobin döner, düşer
      float a = dus * (2.2 + aS.z * 3.);
      vec3 o = vec3(0., yer - .5, R);
      p -= o * dus;
      p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz;
      p += o * dus;
      p.x += cx * (1. + dus * .12);
      p.y -= dus * dus * (1.25 + aS.z * .4);
      vec4 v = modelViewMatrix * vec4(p, 1.);
      vG = v.xyz;
      vD = dus;
      gl_Position = projectionMatrix * v;
    }
  `,
  frag: /* glsl */ `
    uniform sampler2D tA;
    uniform float uM;
    varying vec2 vUv;
    varying vec3 vG;
    varying float vD;
    ${ISIK}
    void main() {
      vec3 c = gl_FrontFacing ? texture2D(tA, vUv).rgb : vec3(.86, .72, .5);
      gl_FragColor = vec4(c * mix(1., aydinlik(vG), smoothstep(0., .06, uM)), 1.);
    }
  `,
};

const BULANIK = /* glsl */ `
  uniform sampler2D t;
  uniform vec2 uY;
  varying vec2 vUv;
  void main() {
    float s = 0., w = 0.;
    for (int i = -7; i <= 7; i++) {
      float k = exp(-float(i * i) / 18.);
      s += texture2D(t, vUv + uY * float(i)).a * k;
      w += k;
    }
    gl_FragColor = vec4(0., 0., 0., s / w);
  }
`;

const SON = /* glsl */ `
  uniform sampler2D tB, tK, tG;
  uniform float uK, uGolge, uT, uEn, uDoku;
  uniform vec2 uKay;
  varying vec2 vUv;
  ${GURULTU}
  vec3 srgb(vec3 c) {
    return mix(c * 12.92, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031308, c));
  }
  void main() {
    vec3 c = texture2D(tB, vUv).rgb;
    if (uK > .5) {
      c *= 1. - uGolge * texture2D(tG, vUv + uKay).a;
      vec4 k = texture2D(tK, vUv);
      c = c * (1. - k.a) + k.rgb;
    }
    c = srgb(min(c, vec3(1.)));
    // Bütün ekran kâğıt: ince lif dokusu
    vec2 q = vUv * vec2(uEn, 1.) * 620.;
    float lif = gur(q) * .5 + gur(q * vec2(.17, 1.3) + 40.) * .3 + gur(q * vec2(1.2, .2)) * .2;
    c *= 1. + (lif - .5) * uDoku;
    c += (has2(gl_FragCoord.xy + fract(uT)) - .5) / 255.;
    gl_FragColor = vec4(c, 1.);
  }
`;

export class Gecis {
  constructor(r) {
    this.r = r;
    const rt = (o) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, ...o });
    this.A = rt({ samples: 4 });
    this.B = rt({ samples: 4 });
    this.K = rt({ samples: 4 });
    this.g1 = rt({ depthBuffer: false });
    this.g2 = rt({ depthBuffer: false });
    this.kare = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    this.kare.frustumCulled = false;
    this.ekran = new THREE.Scene().add(this.kare);
    this.duz = new THREE.Camera();
    const u = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: v }]));
    const m = (frag, un, ek) =>
      new THREE.ShaderMaterial({
        vertexShader: EKRAN,
        fragmentShader: frag,
        uniforms: u(un),
        depthTest: false,
        depthWrite: false,
        blending: THREE.NoBlending,
        ...ek,
      });
    this.yirt = m(YIRTIK, { tA: null, uM: 0, uEn: 1 });
    this.yak = m(YANIK, { tA: null, uM: 0, uEn: 1, uT: 0, uOda: new THREE.Vector2(0.05, 0.06) });
    this.bulan = m(BULANIK, { t: null, uY: new THREE.Vector2() });
    this.son = m(SON, {
      tB: null,
      tK: null,
      tG: null,
      uK: 0,
      uGolge: 0.5,
      uT: 0,
      uEn: 1,
      uDoku: 0.05,
      uKay: new THREE.Vector2(),
    });

    this.kam = new THREE.PerspectiveCamera(30, 1, 0.01, 20);
    this.kam.position.z = 0.5 / Math.tan((15 * Math.PI) / 180);
    this.katli = new THREE.Mesh(
      undefined,
      new THREE.ShaderMaterial({
        vertexShader: KATLI.vert,
        fragmentShader: KATLI.frag,
        side: THREE.DoubleSide,
        uniforms: u({
          uKat: Array.from({ length: 8 }, () => new THREE.Vector4()),
          uKal: 0.0011,
          uBant: 0.012,
          tA: null,
          uArka: new THREE.Color('#f6efe2'),
        }),
      }),
    );
    this.katli.frustumCulled = false;
    this.katSahne = new THREE.Scene().add(this.katli);
    this.serit = new THREE.Mesh(
      undefined,
      new THREE.ShaderMaterial({
        vertexShader: SERIT.vert,
        fragmentShader: SERIT.frag,
        side: THREE.DoubleSide,
        uniforms: u({ tA: null, uM: 0, uEn: 1 }),
      }),
    );
    this.serit.frustumCulled = false;
    this.serSahne = new THREE.Scene().add(this.serit);
  }

  boyut(w, h) {
    this.en = w / h;
    for (const t of [this.A, this.B, this.K]) {
      t.setSize(w, h);
    }
    for (const t of [this.g1, this.g2]) {
      t.setSize(Math.ceil(w / 6), Math.ceil(h / 6));
    }
    this.kam.aspect = this.en;
    this.kam.updateProjectionMatrix();
    for (const m of [this.yirt, this.yak, this.son, this.serit.material]) {
      m.uniforms.uEn.value = this.en;
    }
    this.katli.geometry?.dispose();
    this.katli.geometry = new THREE.PlaneGeometry(this.en, 1, 96, 96);
    this.seritKur();
  }

  seritKur() {
    const n = Math.round(Math.max(14, 22 * this.en));
    const P = [];
    const U = [];
    const S = [];
    const I = [];
    const r = rastgele(77);
    const en = this.en / n;
    const D = 70;
    for (let i = 0; i < n; i++) {
      const z = r();
      const sira = (i + 0.5) / n - 0.5 - 0.5;
      const gec = Math.min(1, Math.abs((i + 0.5) / n - 0.5) * 1.5 + r() * 0.25);
      const b = P.length / 3;
      for (let j = 0; j <= D; j++) {
        for (const x of [-0.5, 0.5]) {
          P.push(x * en, 0, 0);
          U.push((i + 0.5 + x) / n, j / D);
          S.push(sira, gec, z, en / 2);
        }
      }
      for (let j = 0; j < D; j++) {
        const k = b + j * 2;
        I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    g.setAttribute('aS', new THREE.Float32BufferAttribute(S, 4));
    g.setIndex(I);
    this.serit.geometry?.dispose();
    this.serit.geometry = g;
  }

  tam(m, hedef) {
    this.kare.material = m;
    this.r.setRenderTarget(hedef);
    this.r.render(this.ekran, this.duz);
  }

  // tur: geçişin adı, m: 0..1, inis: katlanan paketin düşeceği yer (ekranda -1..1)
  kagit(tur, m, t, inis) {
    const r = this.r;
    r.setClearColor(0x000000, 0);
    r.setRenderTarget(this.K);
    r.clear();
    if (tur === 'katla') {
      this.katlaKur(m, inis);
      r.render(this.katSahne, this.kam);
    } else if (tur === 'kes') {
      const u = this.serit.material.uniforms;
      u.tA.value = this.A.texture;
      u.uM.value = m;
      r.render(this.serSahne, this.kam);
    } else {
      const k = tur === 'yirt' ? this.yirt : this.yak;
      k.uniforms.tA.value = this.A.texture;
      k.uniforms.uM.value = tur === 'yirt' ? yum(0, 1, m) * 0.6 + m * 0.4 : m;
      if (tur === 'yak') {
        k.uniforms.uT.value = t;
      }
      this.tam(k, this.K);
    }
    const y = this.bulan.uniforms;
    y.t.value = this.K.texture;
    y.uY.value.set(1.4 / this.g1.width, 0);
    this.tam(this.bulan, this.g1);
    y.t.value = this.g1.texture;
    y.uY.value.set(0, 1.4 / this.g1.height);
    this.tam(this.bulan, this.g2);
  }

  katlaKur(m, inis = [0, 0]) {
    const N = 6;
    const u = this.katli.material.uniforms;
    u.tA.value = this.A.texture;
    if (this.planEn !== this.en) {
      this.planEn = this.en;
      this.plan = katPlani(this.en, 1, N, [0.13, 0.08]);
    }
    const kat = kis(m / 0.8) * N;
    this.plan.plan.forEach((q, i) => {
      // İlk katlar ağır, sonrakiler hızlı
      const x = [0, 1.9, 3.2, 4.2, 5, 5.55, 6];
      u.uKat.value[i].set(q.eksen, q.yer, q.yon, yum(x[i], x[i + 1] + 0.15, kat) * Math.PI);
    });
    const [[a, b], [c, d]] = this.plan.paket;
    const g = yum(1.4, 5.6, kat);
    const uc = yum(0.74, 1, m);
    const k = this.katli;
    const hx = (inis[0] * this.en) / 2;
    const hy = inis[1] / 2;
    const s = ara(1, 0.3, uc);
    k.scale.setScalar(s);
    k.position.set(
      -((a + b) / 2) * g * s + hx * uc,
      -((c + d) / 2) * g * s + hy * uc + Math.sin(uc * Math.PI) * 0.09,
      Math.sin(uc * Math.PI) * 0.25,
    );
    k.rotation.set(-0.95 * uc, 0, 0);
    this.sonum = 1 - yum(0.95, 1, m);
    k.visible = m < 0.995;
  }

  // Ekrana son birleşim
  bitir(taban, tur, t, golge = 0.5) {
    const u = this.son.uniforms;
    u.tB.value = taban.texture;
    u.tK.value = this.K.texture;
    u.tG.value = this.g2.texture;
    u.uK.value = tur ? 1 : 0;
    u.uGolge.value = tur === 'yak' ? 0 : golge;
    u.uKay.value.set(-0.012 / this.en, 0.02);
    u.uT.value = t;
    this.tam(this.son, null);
  }
}
