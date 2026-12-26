// Gece: bir şahin güvesinin ardından ak zambakların arasında uçuş. Koku görünür olsaydı
import * as THREE from 'three';
import { ara, kis, rastgele, yum } from '../hesap.js';
import { Dunya, GURULTU, Perde } from '../temel.js';
import { boru, boya, duzMat, isikU, saplar, tarla, yesil } from '../cicek.js';

const GOK = /* glsl */ `
  uniform float uEn, uT, uUfuk;
  uniform vec2 uKay;
  varying vec2 vUv;
  ${GURULTU}
  void main() {
    vec2 q = (vUv - .5) * vec2(uEn, 1.);
    float y = q.y - uUfuk;
    vec3 c = mix(vec3(.060, .055, .22), vec3(.006, .008, .05), smoothstep(0., .75, y));
    c = mix(c, vec3(.13, .075, .27), exp(-max(y, 0.) * 7.) * .75);
    vec2 s = (q + uKay * .1) * 55.;
    vec2 g = floor(s), m = g + .2 + .6 * has22(g);
    float p = has2(g + 3.);
    c += vec3(.8, .85, 1.) * smoothstep(.09 * p + .02, 0., length(s - m)) * step(.72, p) * (.6 + .4 * sin(uT * 2. + p * 60.)) * smoothstep(.02, .3, y);
    // Uzak ağaç sırtları
    for (int i = 0; i < 3; i++) {
      float k = float(i);
      float h = .075 - k * .035 + .09 * (fbm(vec2(q.x * (2.4 + k) + uKay.x * (.3 + k * .3) + k * 9., k)) - .4);
      c = mix(c, mix(vec3(.045, .04, .15), vec3(.014, .016, .06), k * .5), smoothstep(.004, -.004, y - h));
    }
    c = mix(c, vec3(.010, .013, .045), smoothstep(-.02, -.3, y));
    gl_FragColor = vec4(c, 1.);
  }
`;

const KOKU_V = /* glsl */ `
  attribute vec3 aM; // çiçeğin ağzı
  attribute vec4 aR; // evre, sapma, boy, ton
  uniform float uT, uBoy;
  uniform vec3 uGuve;
  varying float vA, vTon;
  void main() {
    float k = fract(uT * .09 + aR.x);
    // Koku ağızdan çıkar, esintiyle kıvrılarak dağılır
    vec3 p = aM + vec3(0., .1, .35);
    p.x += sin(k * 7. + aM.z * 2. + uT * .35) * k * 1.0 + (aR.y - .5) * k * 1.1;
    p.y += k * 1.7 + cos(k * 9. + aM.x) * k * .3 + (aR.z - .5) * k * .8;
    p.z += k * 2.4 + (aR.w - .5) * k;
    float d = distance(p, uGuve);
    p += normalize(p - uGuve + 1e-4) * exp(-d * d * 1.6) * .55;
    vec4 v = viewMatrix * vec4(p, 1.);
    vA = smoothstep(0., .12, k) * smoothstep(1., .35, k) * smoothstep(28., 9., -v.z) * smoothstep(.6, 2.2, -v.z);
    vTon = aR.w;
    gl_Position = projectionMatrix * v;
    gl_PointSize = uBoy * (.018 + .05 * k * aR.z) / -v.z;
  }
`;
const KOKU_F = /* glsl */ `
  varying float vA, vTon;
  void main() {
    float l = length(gl_PointCoord - .5) * 2.;
    vec3 c = mix(vec3(1., .42, .75), vec3(.55, .62, 1.), smoothstep(.35, .7, vTon));
    c = mix(c, vec3(1., .86, .5), step(.9, vTon));
    gl_FragColor = vec4(c * vA * smoothstep(1., 0., l) * .5, 1.);
  }
`;

// Kanat: u uç doğrultusu, v ön kenardan arkaya
function kanat(on, isikMat) {
  const g = new THREE.PlaneGeometry(1, 1, 30, 16);
  const P = g.attributes.position;
  const C = new Float32Array(P.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < P.count; i++) {
    const u = P.getX(i) + 0.5;
    const v = 0.5 - P.getY(i);
    const L = on ? 1.5 : 0.78;
    const kok = on ? 0.3 : 0.34;
    const en =
      (on ? 0.62 : 0.6) * Math.sin(Math.PI * (0.16 + u * 0.78)) ** 0.8 * (1 - 0.35 * u) + kok * (1 - u) * 0.3;
    const x = u * L;
    const z = (on ? u * u * 0.52 : 0.12 + u * 0.3) + v * en - (on ? 0.12 : 0);
    P.setXYZ(i, x, 0.03 * Math.sin(v * 3.1), z);
    // Kurşuni zemin, koyu zikzaklar; arka kanatta pembe
    const zik = Math.sin(u * 26 + Math.sin(v * 15) * 1.7);
    const ben = Math.sin(u * 61 + v * 37) * Math.sin(v * 53 - u * 21);
    c.set(on ? '#8f8a9c' : '#a88496').lerp(
      new THREE.Color('#2f2a3a'),
      yum(0.25, 0.8, zik) * (on ? 0.75 : 0.6) + ben * 0.12,
    );
    c.lerp(new THREE.Color('#d8d2dc'), yum(0.93, 1, v) * 0.7 + yum(0.96, 1, u) * 0.5);
    c.toArray(C, i * 3);
  }
  g.computeVertexNormals();
  g.setAttribute('aC', new THREE.BufferAttribute(C, 3));
  return new THREE.Mesh(g, isikMat);
}

const YAKIN = 26; // yolun iki yanındaki, uğranabilen zambaklar
const PAY = 2; // güvenin ortası ile çiçeğin ortası arasında kalması gereken yer

export class Gece extends Dunya {
  constructor() {
    super({ fov: 44, uzak: 90 });
    this.sahne.background = null;
    this.gok = new Perde(GOK, { uEn: 1, uT: 0, uUfuk: 0, uKay: new THREE.Vector2() });
    const isik = isikU({
      gunes: '#c3ccff',
      yon: [-3, 5, 3.5],
      gok: '#5d64a8',
      yer: '#241c4c',
      guc: 0.75,
      sis: '#0c0b30',
      yogun: 0.034,
    });
    const r = rastgele(404);
    this.yer = [];
    while (this.yer.length < 74) {
      const i = this.yer.length;
      const yakin = i < YAKIN;
      const yan = yakin ? (i % 2 ? 1 : -1) : r() > 0.5 ? 1 : -1;
      const z = yakin ? -4 - i * 2.05 : -r() * 66;
      const x = yan * (yakin ? 2.05 + r() * 0.6 : 4.3 + r() * 8);
      // Zambaklar birbirinin içine girmesin
      if (this.yer.some(({ yer }) => Math.hypot(yer[0] - x, yer[2] - z) < 2)) {
        continue;
      }
      this.yer.push({
        yer: [x, yakin ? 0.5 + r() * 0.8 : -0.6 + r() * 1.4, z],
        olcek: 0.48 + r() * 0.08,
        egik: [0.95 + r() * 0.35, 0, -yan * (0.1 + r() * 0.3)],
        ac: 0.62 + r() * 0.22,
        boy: 7,
      });
    }
    this.tarla = tarla(isik, this.yer, { ince: [30, 10] });
    this.sahne.add(this.tarla, saplar(isik, this.yer, ['#1f3a33', '#4e7a56']));
    // Alttaki yaprak kalabalığı
    const yap = new THREE.InstancedMesh(yesil(1.7, 0.2, 1.1, ['#234a3a', '#4f8058']), duzMat(isik), 900);
    const o = new THREE.Object3D();
    for (let i = 0; i < 900; i++) {
      const y = this.yer[i % this.yer.length];
      o.position.set(y.yer[0], y.yer[1] - 1.4 - r() * 2.8, y.yer[2]);
      o.rotation.set(0, r() * 6.28, 0);
      o.scale.setScalar(0.55 + r() * 0.35);
      o.updateMatrix();
      yap.setMatrixAt(i, o.matrix);
    }
    yap.frustumCulled = false;
    this.sahne.add(yap);

    const M = [];
    const K = [];
    for (let i = 0; i < 7400; i++) {
      M.push(...this.yer[i % 40].yer);
      K.push(r(), r(), r(), r());
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(M, 3));
    g.setAttribute('aM', new THREE.Float32BufferAttribute(M, 3));
    g.setAttribute('aR', new THREE.Float32BufferAttribute(K, 4));
    this.koku = new THREE.Points(
      g,
      new THREE.ShaderMaterial({
        vertexShader: KOKU_V,
        fragmentShader: KOKU_F,
        uniforms: { uT: { value: 0 }, uBoy: { value: 1 }, uGuve: { value: new THREE.Vector3() } },
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    );
    this.koku.frustumCulled = false;
    this.sahne.add(this.koku);

    // Güve: iğ gibi gövde, pembe çizgili karın, uzun hortum
    const mat = duzMat(
      isikU({ gunes: '#e6e2ff', yon: [-3, 5, 3.5], gok: '#8a8fc4', yer: '#4a3f78', guc: 0.95 }),
      { gecir: 0.5 },
    );
    this.guve = new THREE.Group();
    const govde = new THREE.SphereGeometry(1, 28, 40).rotateX(Math.PI / 2);
    const P = govde.attributes.position;
    const C = new Float32Array(P.count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < P.count; i++) {
      const z = P.getZ(i); // +1 kuyruk, -1 baş
      const k = 0.21 * (1 - 0.35 * yum(0, 1, z)) * (1 - 0.3 * Math.exp(-((z + 0.55) ** 2) * 90));
      const yanal = Math.abs(P.getX(i)) / Math.sqrt(1.0001 - z * z);
      c.set('#77708a');
      if (z > -0.2 && z < 0.95) {
        const cizgi = Math.sin((z + 0.2) * 24);
        c.lerp(
          new THREE.Color(cizgi > 0 ? '#f07a9a' : '#241c2c'),
          yum(0.25, 0.6, yanal) * (cizgi > 0.75 ? 0.6 : 1),
        );
      }
      c.toArray(C, i * 3);
      P.setXYZ(i, P.getX(i) * k, P.getY(i) * k, z * 0.72 + 0.2);
    }
    govde.computeVertexNormals();
    govde.setAttribute('aC', new THREE.BufferAttribute(C, 3));
    this.guve.add(new THREE.Mesh(govde, mat));
    for (const y of [-1, 1]) {
      const goz = new THREE.Mesh(boya(new THREE.SphereGeometry(0.07, 14, 10), '#ffb35c', '#ff8a3c'), mat);
      goz.position.set(y * 0.11, 0.02, -0.45);
      const anten = new THREE.Mesh(
        boru(
          [
            [y * 0.05, 0.08, -0.48],
            [y * 0.26, 0.22, -0.72],
            [y * 0.5, 0.24, -0.72],
          ],
          (u) => 0.012 + 0.012 * Math.sin(u * 3.1),
          ['#d8cfe0', '#a89cb8'],
          { n: 16, m: 6 },
        ),
        mat,
      );
      this.guve.add(goz, anten);
    }
    this.hortum = new THREE.Mesh(
      boru(
        [
          [0, -0.03, -0.5],
          [0, -0.1, -0.85],
          [0, -0.02, -1.25],
          [0, 0.02, -1.7],
        ],
        (u) => 0.014 - u * 0.006,
        ['#3c3044', '#c79a62'],
        { n: 30, m: 6 },
      ),
      mat,
    );
    this.guve.add(this.hortum);
    this.kanatlar = [-1, 1].map((y) => {
      const k = new THREE.Group();
      const on = kanat(true, mat);
      const arka = kanat(false, mat);
      arka.position.set(0, -0.03, 0.06);
      on.position.z = -0.18;
      k.add(on, arka);
      k.scale.x = y;
      k.position.set(y * 0.12, 0.08, 0);
      this.guve.add(k);
      return k;
    });
    // Sırtına yapışan tozlar
    const T = [];
    for (let i = 0; i < 260; i++) {
      const a = r() * 6.28;
      const z = r() * 1.1 - 0.4;
      const k = 0.2 * Math.sqrt(Math.max(0, 1 - ((z - 0.2) / 0.74) ** 2)) + 0.01;
      T.push(Math.cos(a) * k, Math.sin(a) * k, z);
    }
    const tg = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(T, 3));
    this.toz = new THREE.Points(tg, new THREE.PointsMaterial({ color: '#ff9a2e', size: 0.035 }));
    this.guve.add(this.toz);
    this.sahne.add(this.guve);
    this.k = { x: 0, y: 1.2, vx: 0, vy: 0 };
    this.ugranan = new Set();
    this.guve.scale.setScalar(0.52);
  }

  boyut(w, h, pw, ph) {
    super.boyut(w, h, pw, ph);
    this.gok.u.uEn.value = this.en;
    this.koku.material.uniforms.uBoy.value = ph * 1.3;
  }

  dokun() {
    this.atil = 1;
    return 'kanat';
  }

  merkez() {
    this.guve.updateMatrixWorld(true);
    return this.ekran(this.guve.position);
  }

  kare(s) {
    const { t, dt, k = this.k } = { ...s, k: this.k };
    if (s.gir < 0.2) {
      this.ugranan.clear();
    }
    this.atil = Math.max(0, (this.atil ?? 0) - dt * 1.2);
    const z = ara(4, -48, s.p) - s.cik * 2;
    const gz = z - this.atil * 0.9;
    // İmleci izler; yaklaştığı zambak onu önüne çeker
    let hx = s.fare.x * 2.4 * (this.dik ? 0.7 : 1);
    let hy = 1.65 + s.fare.y * 1.2;
    if (!s.fareVar && !this.dik && s.fare.x === 0) {
      hx = Math.sin(t * 0.5) * 0.9;
      hy = 1.6 + Math.sin(t * 0.8) * 0.3;
    }
    const i = this.yer.findIndex(({ yer }, n) => {
      const d = gz - yer[2];
      return n < YAKIN && d > 1.7 && d < 4 && yer[0] * hx > 0 && Math.abs(hx) > 0.5;
    });
    let ic = 0;
    if (i >= 0) {
      const { yer } = this.yer[i];
      const d = gz - yer[2];
      ic = yum(4, 3.1, d) * yum(1.8, 2.5, d);
      hx = ara(hx, yer[0], ic);
      hy = ara(hy, yer[1] + 0.4, ic);
      if (d < 3 && Math.abs(k.x - yer[0]) < 1.1 && !this.ugranan.has(i)) {
        this.ugranan.add(i);
        this.yeni = true;
      }
    }
    const [x0, y0] = [k.x, k.y];
    k.vx += ((hx - k.x) * 26 - k.vx * 9) * dt;
    k.vy += ((hy - k.y) * 26 - k.vy * 9) * dt;
    k.x += k.vx * dt;
    k.y = Math.max(1, k.y + k.vy * dt);
    this.dolas(k, gz);
    // Yatış gerçek yer değişiminden gelir, böylece çiçeğin yanından süzülürken de döner
    const f = 1 - Math.exp(-dt * 9);
    const hiz = (a, b) => kis((a - b) / Math.max(dt, 1e-3), -4, 4);
    k.yx = ara(k.yx ?? 0, hiz(k.x, x0), f);
    k.yy = ara(k.yy ?? 0, hiz(k.y, y0), f);
    const G = this.guve;
    G.position.set(k.x, k.y + Math.sin(t * 5) * 0.025, gz);
    G.rotation.set(0.12 + k.yy * 0.12, -k.yx * 0.1, -k.yx * 0.16);
    this.kanatlar.forEach((q, i) => {
      const y = i ? 1 : -1;
      const a = Math.sin(t * 38);
      q.rotation.z = y * (0.16 + a * 0.75);
      q.rotation.y = y * (0.14 + 0.1 * Math.cos(t * 38));
    });
    this.hortum.scale.z = this.hortum.scale.y = ara(this.hortum.scale.z, ic > 0.1 ? 1.15 : 0.62, 0.1);
    this.toz.geometry.setDrawRange(0, Math.min(260, this.ugranan.size * 45));
    const u = this.koku.material.uniforms;
    u.uT.value = t;
    u.uGuve.value.copy(G.position);
    this.tarla.material.uniforms.uT.value = t;
    // Kamera iki sıra zambağın arasındaki yoldan çıkmaz
    this.bak(kis(k.x * 0.4, -0.6, 0.6), 1.75 + k.y * 0.2, z + 4.3, k.x * 0.62, 1.15 + k.y * 0.2, z - 6);
    this.yerles(s, 0.1, 0.12);
    const g = this.gok.u;
    g.uT.value = t;
    g.uKay.value.set(k.x * 0.12, -z * 0.002);
    const uf = this.ekran(new THREE.Vector3(this.kamera.position.x, 0.6, z - 80));
    g.uUfuk.value = kis(uf[1], -1, 1) / 2;
  }

  // Çiçeğin önünde durabilir ama hizasından geçerken yanından ya da üstünden dolaşır
  dolas(k, gz) {
    for (let n = 0; n < 8; n++) {
      for (const { yer } of this.yer) {
        const d = gz - yer[2];
        const pay = PAY * yum(2.7, 1.75, d) * yum(-1.3, -0.6, d);
        const [x, y] = [k.x - yer[0], k.y - yer[1] - 0.2];
        const l = Math.hypot(x, y) || 1e-3;
        if (l < pay) {
          k.x += (x / l) * (pay - l);
          k.y = Math.max(1, k.y + (y / l) * (pay - l));
        }
      }
    }
  }

  ciz(r, hedef) {
    this.gok.ciz(r, hedef);
    r.autoClear = false;
    r.clearDepth();
    r.render(this.sahne, this.kamera);
    r.autoClear = true;
  }
}
