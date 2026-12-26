// Zambağın kendisi: altı taç yaprağı, altı erkek organ, bir boyuncuk.
// Açılma ekran kartında hesaplanır: kenarlar uzadıkça yaprak geriye kıvrılır ve dalgalanır.
import * as THREE from 'three';
import { ara, rastgele, yum } from './hesap.js';
import { GURULTU, renk } from './temel.js';

const BOY = 2.35;

// Aynı eğri hem burada (polenin ve yıldızların yeri için) hem ekran kartında çözülür
const egim = (u, a, k) => {
  const kapali = 0.5 * Math.cos(Math.PI * u ** 0.85) * (1 - 0.12 * k);
  const acik = 0.3 + 1.95 * u ** 1.35 + 0.12 * k;
  return ara(kapali, acik, yum(u * 0.3, u * 0.3 + 0.7, a));
};

export function yaprakta(u, v, a, k, aci) {
  let r = 0.07;
  let y = 0;
  const n = 14;
  for (let i = 0; i < n; i++) {
    const f = egim(((i + 0.5) / n) * u, a, k);
    r += (Math.sin(f) * u * BOY) / n;
    y += (Math.cos(f) * u * BOY) / n;
  }
  const w = (k ? 0.3 : 0.46) * Math.max(0, Math.sin(Math.PI * u ** 0.7)) ** 0.75;
  const f = egim(u, a, k);
  const s = v * w;
  const x = r - Math.cos(f) * s * s * 0.25;
  const c = Math.cos(aci);
  const d = Math.sin(aci);
  return [x * c - s * d, y + Math.sin(f) * s * s * 0.25, x * d + s * c];
}

const YAPRAK = /* glsl */ `
  attribute vec2 aT; // boyunca 0..1, enine -1..1
  attribute vec3 aK; // açı, dış yaprak mı, tohum
  #ifdef COKLU
    attribute vec2 aAc; // açıklık, renk
  #endif
  uniform float uAc, uT;
  varying vec2 vT;
  varying vec3 vN, vP;
  varying float vK, vTo, vAc;
  float egim(float u, float a, float k) {
    float kapali = .5 * cos(3.14159 * pow(u, .85)) * (1. - .12 * k);
    float acik = .3 + 1.95 * pow(u, 1.35) + .12 * k;
    return mix(kapali, acik, smoothstep(u * .3, u * .3 + .7, a));
  }
  vec3 yer(float u, float v, float a, float k, float t) {
    u = clamp(u, 0., 1.);
    float r = .07, y = 0.;
    float du = u / 14.;
    for (int i = 0; i < 14; i++) {
      float f = egim((float(i) + .5) * du, a, k);
      r += sin(f) * du * ${BOY};
      y += cos(f) * du * ${BOY};
    }
    float f = egim(u, a, k);
    float w = (k > .5 ? .3 : .46) * pow(max(sin(3.14159 * pow(u, .7)), 0.), .75) + .05 * (1. - u);
    float kap = mix(1. / max(r * 1.03, .06), .5, smoothstep(.05, .85, a));
    float s = clamp(v * w * kap, -2.7, 2.7);
    float ic = (1. - cos(s)) / kap;
    float dal = a * a * .1 * pow(abs(v), 2.4) * sin(u * 15. + t * 6. + v * 1.4) * smoothstep(.12, .5, u);
    float oluk = -.035 * exp(-v * v * 26.) * smoothstep(0., .2, u) * smoothstep(1., .7, u);
    float n = ic + dal + oluk - k * .025 * (1. - a);
    n += a * .012 * sin(uT * 1.1 + t * 6. + u * 3.) * u;
    return vec3(r - cos(f) * n, y + sin(f) * n, sin(s) / kap);
  }
  void main() {
    float a = uAc;
    vTo = aK.z;
    #ifdef COKLU
      a = aAc.x;
      vTo += aAc.y * 9.;
    #endif
    vT = aT;
    vK = aK.y;
    vAc = a;
    float e = .012;
    vec3 p = yer(aT.x, aT.y, a, aK.y, aK.z);
    float du = aT.x > .97 ? -e : e;
    vec3 tu = (yer(aT.x + du, aT.y, a, aK.y, aK.z) - p) * sign(du);
    vec3 tv = yer(aT.x, aT.y + e * 3., a, aK.y, aK.z) - p;
    vec3 n = normalize(cross(tu, tv) + 1e-6);
    float c = cos(aK.x), s = sin(aK.x);
    mat3 d = mat3(c, 0., s, 0., 1., 0., -s, 0., c);
    mat4 M = modelMatrix;
    #ifdef COKLU
      M = M * instanceMatrix;
    #endif
    vec4 w = M * vec4(d * p, 1.);
    vP = w.xyz;
    vN = normalize(mat3(M) * (d * n));
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

export const ISIK = /* glsl */ `
  uniform vec3 uGunes, uYon, uGok, uYer;
  uniform vec4 uSis; // rgb: uzağın rengi, a: yoğunluk
  vec3 sisle(vec3 c, vec3 p) {
    float d = distance(cameraPosition, p) * uSis.a;
    return mix(uSis.rgb, c, exp(-d * d));
  }
  // Işığı arkadan da geçiren ince doku
  vec3 aydinlat(vec3 c, vec3 n, vec3 v, float gecir, float parlak) {
    vec3 L = normalize(uYon);
    float k = dot(n, L);
    float on = max(k * .8 + .2, 0.);
    float arka = pow(max(-k * .8 + .2, 0.), 1.1) * gecir;
    vec3 cevre = mix(uYer, uGok, n.y * .5 + .5);
    vec3 h = normalize(L + v);
    float sp = pow(max(dot(n, h), 0.), 42.) * parlak;
    return c * (cevre + uGunes * on) + c * c * uGunes * arka * 1.3 + uGunes * sp;
  }
`;

const RENKLI = /* glsl */ `
  varying vec2 vT;
  varying vec3 vN, vP;
  varying float vK, vTo, vAc;
  uniform vec3 uRenk, uKenar, uBogaz, uBenek;
  uniform float uBenekli;
  ${GURULTU}
  ${ISIK}
  void main() {
    vec3 n = normalize(vN);
    vec3 v = normalize(cameraPosition - vP);
    float u = vT.x, y = abs(vT.y);
    bool ic = gl_FrontFacing;
    if (!ic) n = -n;
    // Damarlar yaprak boyunca akar
    float w = .3 + sin(3.14159 * pow(u, .7));
    float damar = sin(vT.y * w * 34. + gur(vec2(u * 7., vT.y * 4. + vTo * 9.)) * 2.);
    float dal = gur(vec2(u * 9. + vTo * 30., vT.y * 5.));
    float pem = smoothstep(1.02, .28, y + dal * .16) * smoothstep(1.02, .72, u + y * .12);
    vec3 c = mix(uKenar, uRenk, pem * (ic ? 1. : .42));
    c *= 1. + damar * .035;
    float orta = exp(-vT.y * vT.y * 190.) * smoothstep(1., .3, u);
    c = mix(c, uBogaz, orta * .55);
    c = mix(c, uBogaz, smoothstep(.24, .02, u) * .9);
    float cig = .0;
    if (ic && uBenekli > 0.) {
      vec2 q = vec2(u * 27., vT.y * w * 7.);
      vec2 i = floor(q);
      for (int k = 0; k < 9; k++) {
        vec2 g = i + vec2(k % 3, k / 3) - 1.;
        vec2 o = g + .2 + .6 * has22(g + floor(vTo * 40.));
        float r = .13 + .2 * has2(g + 9.);
        float var = step(has2(g + 3.), .78) * smoothstep(.72, .5, o.x / 27.) * smoothstep(.08, .16, o.x / 27.) * smoothstep(.95, .6, abs(o.y / 7. / w));
        vec2 d = (q - o) * vec2(1., 1.25);
        float l = length(d);
        float b = smoothstep(r, r * .55, l) * var * uBenekli;
        c = mix(c, uBenek, b * .92);
        cig = max(cig, b * smoothstep(r, 0., length(d + vec2(.05, .04))));
      }
    }
    // Yukarıdan bakınca boğaz loş kalır
    float golge = mix(1., .5 + .5 * smoothstep(0., .42, u), ic ? .85 : .35);
    vec3 s = aydinlat(c, n, v, .75, .12 + cig * .4) * golge;
    float kenar = pow(1. - abs(dot(n, v)), 3.);
    s += uKenar * kenar * .12;
    gl_FragColor = vec4(sisle(s, vP), 1.);
  }
`;

// İp gibi parçalar (sap, ercik) ve yeşil yapraklar için ortak boya
const DUZ_V = /* glsl */ `
  attribute vec3 aC;
  varying vec3 vN, vP, vC;
  varying vec2 vU;
  void main() {
    mat4 M = modelMatrix;
    #ifdef USE_INSTANCING
      M = M * instanceMatrix;
    #endif
    vec4 w = M * vec4(position, 1.);
    vP = w.xyz;
    vN = normalize(mat3(M) * normal);
    vC = aC;
    vU = uv;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;
const DUZ_F = /* glsl */ `
  varying vec3 vN, vP, vC;
  varying vec2 vU;
  uniform float uToz, uGecir;
  ${GURULTU}
  ${ISIK}
  void main() {
    vec3 n = normalize(vN);
    if (!gl_FrontFacing) n = -n;
    vec3 v = normalize(cameraPosition - vP);
    vec3 c = vC;
    float g = gur(vU * vec2(160., 60.));
    c *= mix(1. + .07 * sin(vU.x * 90.), .55 + .9 * g, uToz);
    n = normalize(n + uToz * (vec3(gur(vU * 190.), gur(vU * 170. + 9.), gur(vU * 150. + 4.)) - .5) * .9);
    gl_FragColor = vec4(sisle(aydinlat(c, n, v, uGecir, .25 * (1. - uToz)), vP), 1.);
  }
`;

export function isikU({
  gunes = '#fff3e2',
  yon = [-3, 5, 4],
  gok = '#8fa6b8',
  yer = '#5b5a4a',
  guc = 0.85,
  sis = '#000000',
  yogun = 0,
} = {}) {
  return {
    uGunes: { value: renk(gunes).multiplyScalar(guc) },
    uYon: { value: new THREE.Vector3(...yon) },
    uGok: { value: renk(gok) },
    uYer: { value: renk(yer) },
    uSis: { value: new THREE.Vector4(...renk(sis).toArray(), yogun) },
  };
}

export const duzMat = (isik, { toz = 0, gecir = 0.4 } = {}) =>
  new THREE.ShaderMaterial({
    vertexShader: DUZ_V,
    fragmentShader: DUZ_F,
    uniforms: { ...isik, uToz: { value: toz }, uGecir: { value: gecir } },
    side: THREE.DoubleSide,
  });

export function boya(g, a, b = a) {
  const uv = g.attributes.uv;
  const C = new Float32Array(uv.count * 3);
  const [x, y] = [renk(a), renk(b)];
  const c = new THREE.Color();
  for (let i = 0; i < uv.count; i++) {
    c.copy(x)
      .lerp(y, uv.getX(i))
      .toArray(C, i * 3);
  }
  g.setAttribute('aC', new THREE.BufferAttribute(C, 3));
  return g;
}

// Kalınlığı değişen boru
export function boru(noktalar, yaricap, renkler, { n = 40, m = 10 } = {}) {
  const e = new THREE.CatmullRomCurve3(noktalar.map((q) => new THREE.Vector3(...q)));
  const g = new THREE.TubeGeometry(e, n, 1, m);
  const P = g.attributes.position;
  const c = new THREE.Vector3();
  const v = new THREE.Vector3();
  for (let i = 0; i <= n; i++) {
    e.getPointAt(i / n, c);
    const r = typeof yaricap === 'function' ? yaricap(i / n) : yaricap;
    for (let j = 0; j <= m; j++) {
      const k = i * (m + 1) + j;
      v.fromBufferAttribute(P, k).sub(c).multiplyScalar(r).add(c);
      P.setXYZ(k, v.x, v.y, v.z);
    }
  }
  return boya(g, ...renkler);
}

// Mızrak biçimli yeşil yaprak: kökten çıkar, ucu sarkar
export function yesil(boy, en, sark, renkler = ['#5f9a3c', '#9cc457']) {
  const N = 24;
  const g = new THREE.PlaneGeometry(1, 1, N, 6);
  const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const u = P.getX(i) + 0.5;
    const v = P.getY(i) * 2;
    const w = en * Math.sin(Math.PI * u ** 0.75) ** 0.8;
    const a = 0.75 - sark * u;
    P.setXYZ(i, boy * u * Math.cos(a * 0.8), boy * u * Math.sin(a) + Math.abs(v) * w * 0.35, v * w);
  }
  g.computeVertexNormals();
  return boya(g, ...renkler);
}

export function tepalGeo(nu, nv) {
  const T = [];
  const K = [];
  const I = [];
  const r = rastgele(71);
  for (let y = 0; y < 6; y++) {
    const dis = y % 2;
    const aci = (y / 6) * Math.PI * 2;
    const to = r();
    const b = T.length / 2;
    for (let i = 0; i <= nu; i++) {
      for (let j = 0; j <= nv; j++) {
        T.push(i / nu, (j / nv) * 2 - 1);
        K.push(aci, dis, to);
      }
    }
    for (let i = 0; i < nu; i++) {
      for (let j = 0; j < nv; j++) {
        const q = b + i * (nv + 1) + j;
        I.push(q, q + 1, q + nv + 1, q + 1, q + nv + 2, q + nv + 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('aT', new THREE.Float32BufferAttribute(T, 2));
  g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 3));
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array((T.length / 2) * 3), 3));
  g.setIndex(I);
  return g;
}

export const RENKLER = {
  yildiz: { uRenk: '#d81b66', uKenar: '#fff2f2', uBogaz: '#cfe08a', uBenek: '#7a0730', uBenekli: 1 },
  ak: { uRenk: '#fffaf2', uKenar: '#ffffff', uBogaz: '#dfe89a', uBenek: '#ffffff', uBenekli: 0 },
};

export function tepalMat(isik, ad = 'yildiz', coklu = false) {
  const u = { ...isik, uAc: { value: 0 }, uT: { value: 0 } };
  for (const [k, v] of Object.entries(RENKLER[ad])) {
    u[k] = { value: typeof v === 'string' ? renk(v) : v };
  }
  return new THREE.ShaderMaterial({
    vertexShader: YAPRAK,
    fragmentShader: RENKLI,
    uniforms: u,
    side: THREE.DoubleSide,
    defines: coklu ? { COKLU: 1 } : {},
  });
}

export class Cicek {
  constructor(isik, { ad = 'yildiz', ince = [72, 28] } = {}) {
    this.grup = new THREE.Group();
    this.mat = tepalMat(isik, ad);
    this.tac = new THREE.Mesh(tepalGeo(...ince), this.mat);
    this.tac.frustumCulled = false;
    this.grup.add(this.tac);
    const duz = duzMat(isik);
    const toz = duzMat(isik, { toz: 1, gecir: 0 });
    this.ercik = Array.from({ length: 6 }, (_, i) => {
      const g = new THREE.Group();
      g.rotation.y = -((i + 0.5) / 6) * Math.PI * 2;
      const ip = new THREE.Mesh(
        boru(
          [
            [0.05, 0.05, 0],
            [0.13, 0.6, 0],
            [0.36, 1.15, 0],
            [0.72, 1.58, 0],
          ],
          (u) => 0.026 - u * 0.013,
          ['#d8e8a0', '#f6d7dc'],
        ),
        duz,
      );
      const bas = new THREE.SphereGeometry(1, 28, 20);
      const P = bas.attributes.position;
      for (let k = 0; k < P.count; k++) {
        // Ortası boğumlu, yarık torba
        const z = P.getZ(k);
        P.setX(k, P.getX(k) * (1 - 0.35 * Math.exp(-(P.getY(k) ** 2) * 14) * 0.6) * 0.075);
        P.setY(k, P.getY(k) * 0.07);
        P.setZ(k, z * 0.26 * (1 - 0.06 * z * z));
      }
      bas.computeVertexNormals();
      const m = new THREE.Mesh(boya(bas, '#8a3208', '#c4560e'), toz);
      m.position.set(0.72, 1.6, 0);
      m.rotation.set(0.25 - (i % 3) * 0.22, 0.2 * (i % 2), -0.6);
      m.userData.polen = true;
      g.add(ip, m);
      g.userData = { m };
      this.grup.add(g);
      return g;
    });
    const boyun = new THREE.Mesh(
      boru(
        [
          [0, 0.05, 0],
          [0.03, 0.8, 0.02],
          [0.1, 1.55, 0.08],
          [0.2, 1.92, 0.13],
        ],
        (u) => 0.035 + 0.02 * u ** 8,
        ['#cfe39a', '#e9c9c4'],
      ),
      duz,
    );
    const tepe = new THREE.SphereGeometry(0.1, 24, 14);
    const Q = tepe.attributes.position;
    for (let k = 0; k < Q.count; k++) {
      const a = Math.atan2(Q.getZ(k), Q.getX(k));
      const s = 1 + 0.28 * Math.cos(a * 3);
      Q.setXYZ(k, Q.getX(k) * s, Q.getY(k) * 0.6, Q.getZ(k) * s);
    }
    tepe.computeVertexNormals();
    const t = new THREE.Mesh(boya(tepe, '#8a4a6e', '#b86a86'), duz);
    t.position.set(0.21, 1.95, 0.135);
    t.rotation.z = -0.35;
    this.boyun = new THREE.Group().add(boyun, t);
    this.grup.add(this.boyun);
  }

  ac(a, t) {
    this.mat.uniforms.uAc.value = a;
    this.mat.uniforms.uT.value = t;
    const k = yum(0.2, 0.85, a);
    this.ercik.forEach((g, i) => {
      g.scale.set(0.14 + 0.86 * k, 0.86 + 0.14 * k, 0.14 + 0.86 * k);
      const s = g.scale;
      g.userData.m.scale.set(0.8 / Math.max(s.x, 0.5), 1, 0.8 / Math.max(s.z, 0.5) + 0.2);
      g.userData.m.rotation.x = 0.25 - (i % 3) * 0.22 + Math.sin(t * 1.3 + i) * 0.05 * k;
      g.visible = a > 0.12;
    });
    this.boyun.scale.set(0.3 + 0.7 * k, 0.88 + 0.12 * k, 0.3 + 0.7 * k);
    this.boyun.visible = a > 0.12;
  }

  boyaKendini(ton) {
    this.mat.uniforms.uRenk.value.copy(ton);
  }
}

// Bir tarla dolusu zambak: hepsi tek çizimde
export function tarla(isik, yerler, { ad = 'ak', ince = [22, 8] } = {}) {
  const g = tepalGeo(...ince);
  const m = new THREE.InstancedMesh(g, tepalMat(isik, ad, true), yerler.length);
  const o = new THREE.Object3D();
  const A = new Float32Array(yerler.length * 2);
  yerler.forEach(({ yer, olcek = 1, egik = [0, 0, 0], ac = 0.8 }, i) => {
    o.position.set(...yer);
    o.rotation.set(...egik);
    o.scale.setScalar(olcek);
    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
    A.set([ac, i * 0.013], i * 2);
  });
  g.setAttribute('aAc', new THREE.InstancedBufferAttribute(A, 2));
  m.frustumCulled = false;
  return m;
}

// Tarladaki zambakların sapları
export function saplar(isik, yerler, renkler = ['#2f5a36', '#6d9a4e']) {
  const g = new THREE.CylinderGeometry(0.045, 0.07, 1, 7, 1, true).translate(0, -0.5, 0);
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getY(i), uv.getX(i));
  }
  const m = new THREE.InstancedMesh(boya(g, ...renkler), duzMat(isik), yerler.length);
  const o = new THREE.Object3D();
  yerler.forEach(({ yer, olcek = 1, boy = 6 }, i) => {
    o.position.set(...yer);
    o.scale.set(olcek, boy, olcek);
    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
  });
  m.frustumCulled = false;
  return m;
}
