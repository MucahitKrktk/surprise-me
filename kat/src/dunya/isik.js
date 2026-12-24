// Işık kutusu: arkadan aydınlatılmış kesme kâğıt katları. Kule uzayın sınırını, sonra istasyonu geçer
import * as THREE from 'three';
import { ara, yum } from '../olcu.js';
import { Dunya, GURULTU, Kule, doku, rastgele, tuval } from '../temel.js';

const BIRIM = 20000; // bir birim 20 km
const EN = 30;

// Kesilmiş kâğıt katı. Işık arkadan geldiği için kenarı parlar, altı koyudur.
function kat(boy, renk, isik, ciz, en = EN) {
  const px = 2048;
  const t = tuval(px, (px * boy) / en, (c, w, h) => {
    c.fillStyle = '#fff';
    ciz(c, w, h);
    c.globalCompositeOperation = 'source-in';
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, isik);
    g.addColorStop(0.45, renk);
    g.addColorStop(1, renk);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(en, boy).translate(0, boy / 2, 0),
    new THREE.MeshBasicMaterial({ map: doku(t), alphaTest: 0.5, alphaToCoverage: true }),
  );
  // Her katın önündekine düşürdüğü yumuşak karartı
  const g = tuval(512, (512 * boy) / en, (c, w, h) => {
    c.filter = 'blur(7px)';
    c.drawImage(t, 0, 0, w, h);
    c.globalCompositeOperation = 'source-in';
    c.filter = 'none';
    c.fillStyle = '#02040f';
    c.fillRect(0, 0, w, h);
  });
  const k = new THREE.Mesh(
    m.geometry,
    new THREE.MeshBasicMaterial({ map: doku(g), transparent: true, opacity: 0.6, depthWrite: false }),
  );
  k.position.set(0.05, 0.16, -0.05);
  return new THREE.Group().add(m, k);
}

function tepe(r, sert) {
  const f = [r() * 6, r() * 6, r() * 6];
  return (x) =>
    0.5 +
    0.28 * Math.sin(x * 5 * sert + f[0]) +
    0.14 * Math.sin(x * 11 * sert + f[1]) +
    0.08 * Math.sin(x * 23 * sert + f[2]);
}

function agac(c, x, y, b) {
  c.beginPath();
  c.moveTo(x, y - b);
  for (let i = 1; i <= 5; i++) {
    c.lineTo(x + b * 0.075 * i, y - b + b * 0.175 * i);
    c.lineTo(x + b * 0.035 * i, y - b + b * 0.165 * i);
  }
  c.lineTo(x + b * 0.03, y + 4);
  c.lineTo(x - b * 0.03, y + 4);
  for (let i = 5; i >= 1; i--) {
    c.lineTo(x - b * 0.035 * i, y - b + b * 0.165 * i);
    c.lineTo(x - b * 0.075 * i, y - b + b * 0.175 * i);
  }
  c.fill();
}

function geyik(c, x, y, b, yon = 1) {
  c.save();
  c.translate(x, y);
  c.scale(b * yon, b);
  c.beginPath();
  const p = [
    [-0.36, 0],
    [-0.33, -0.3],
    [-0.4, -0.5],
    [-0.3, -0.58],
    [0.12, -0.58],
    [0.26, -0.84],
    [0.24, -0.93],
    [0.34, -0.95],
    [0.52, -0.84],
    [0.5, -0.78],
    [0.38, -0.78],
    [0.28, -0.5],
    [0.24, -0.3],
    [0.26, 0],
    [0.2, 0],
    [0.16, -0.32],
    [-0.18, -0.34],
    [-0.27, -0.24],
    [-0.26, 0],
  ];
  p.forEach(([a, d]) => c.lineTo(a, d));
  c.fill();
  c.lineWidth = 0.026;
  c.strokeStyle = '#fff';
  c.lineCap = 'round';
  for (const s of [-1, 0.45]) {
    c.beginPath();
    c.moveTo(0.29, -0.93);
    c.quadraticCurveTo(0.29 + s * 0.26, -1.05, 0.29 + s * 0.2, -1.34);
    c.moveTo(0.29 + s * 0.17, -1.06);
    c.lineTo(0.29 + s * 0.04, -1.24);
    c.moveTo(0.29 + s * 0.22, -1.17);
    c.lineTo(0.29 + s * 0.38, -1.3);
    c.stroke();
  }
  c.restore();
}

const PERDE = /* glsl */ `
  uniform float uT, uF;
  uniform vec3 uA, uB;
  varying vec2 vUv;
  ${GURULTU}
  void main() {
    float x = vUv.x * 7. + uF * 13.;
    float alt = .2 + .15 * sin(x * .8 + uT * .13) + .07 * sin(x * 2.1 - uT * .2);
    float boy = .34 + .3 * gur(vec2(x * 1.7, uT * .1 + uF));
    float y = (vUv.y - alt) / boy;
    // Işık huzmeleri: yan yana dizilmiş ince kâğıt şeritler
    float s = floor(vUv.x * 210.);
    float tel = .45 + .55 * has2(vec2(s, uF)) * (.6 + .4 * sin(uT * .8 + s * .7));
    float a = smoothstep(0., .035, y) * exp(-max(y, 0.) * 2.3) * tel;
    a *= smoothstep(1., .7, vUv.y) * smoothstep(0., .12, vUv.x) * smoothstep(1., .88, vUv.x);
    vec3 c = mix(uA, uB, smoothstep(.1, 1.1, y));
    gl_FragColor = vec4(c * a * .85, 1.);
  }
`;

export class Isik extends Dunya {
  constructor() {
    super({ fov: 34, zemin: '#070a22', uzak: 120 });
    const s = this.sahne;
    const r = rastgele(88);
    // Arkadaki ışıklı kâğıt
    const gok = new THREE.Mesh(
      new THREE.PlaneGeometry(130, 66).translate(0, 33, 0),
      new THREE.ShaderMaterial({
        uniforms: {},
        vertexShader:
          'varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: /* glsl */ `
          varying vec3 vP;
          ${GURULTU}
          void main() {
            float y = vP.y;
            vec3 c = mix(vec3(1., .62, .24), vec3(.95, .23, .25), smoothstep(0., 2.6, y));
            c = mix(c, vec3(.28, .1, .42), smoothstep(2., 5., y));
            c = mix(c, vec3(.03, .045, .17), smoothstep(4.4, 8.5, y));
            c = mix(c, vec3(.0035, .004, .013), smoothstep(8., 14., y));
            c *= .9 + .2 * fbm(vP.xy * 1.4);
            gl_FragColor = vec4(c, 1.);
          }
        `,
      }),
    );
    gok.position.set(0, -4, -16);
    this.gok = gok;
    s.add(gok);

    // Uzak dağlardan yakın ormana: her kat biraz daha koyu
    const katlar = [
      [-11, 3.1, '#8e2c55', '#f5835d', 0.5, 0],
      [-8.6, 2.7, '#5f1f4f', '#c9486a', 0.7, 0],
      [-6.2, 2.3, '#3a1746', '#8d2f63', 1, 0.1],
      [-3.9, 2.0, '#3a1a55', '#7d2b6c', 1.2, 0.34],
      [-1.8, 1.7, '#2a1648', '#5b2460', 1.4, 0.55],
      [0.4, 1.75, '#07061a', '#1a0e30', 1.6, 0.85],
    ];
    this.katlar = katlar.map(([z, boy, a, b, sert, orman], i) => {
      const g = tepe(r, sert);
      const k = kat(
        boy,
        a,
        b,
        (c, w, h) => {
          const y = (x) => h * (1 - g(x / w) * (orman ? 0.34 : 0.72) - 0.06);
          c.beginPath();
          c.moveTo(0, h);
          for (let x = 0; x <= w; x += 6) {
            const kaya = orman
              ? 0
              : Math.abs((((x / w) * 37 + i * 0.3) % 1) - 0.5) * h * 0.09 +
                Math.abs((((x / w) * 91) % 1) - 0.5) * h * 0.03;
            c.lineTo(x, y(x) + kaya);
          }
          c.lineTo(w, h);
          c.fill();
          for (let j = 0; j < orman * 120; j++) {
            const x = r() * w;
            if (i === 5 && Math.abs(x / w - 0.47) < 0.075) {
              continue;
            }
            agac(c, x, y(x), h * (0.26 + r() * 0.34));
          }
          if (i === 4) {
            geyik(c, w * 0.56, y(w * 0.56) + 3, h * 0.36, -1);
          }
          if (i === 5) {
            geyik(c, w * 0.452, y(w * 0.452) + 3, h * 0.44);
          }
        },
        EN + (0.4 - z) * 1.6,
      );
      k.position.set(0, -1.1 + (i < 3 ? 0.7 - i * 0.2 : 0), z);
      s.add(k);
      return k;
    });

    this.perdeler = [
      [-14, 1.6, 0, '#38ffa1', '#1fb7ff'],
      [-12.6, 2.6, 1, '#7dffb0', '#a04bff'],
      [-9.8, 1.9, 2, '#2bf0c4', '#ff4f86'],
    ].map(([z, y, f, a, b]) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(46, 13).translate(0, 6.5, 0),
        new THREE.ShaderMaterial({
          uniforms: {
            uT: { value: 0 },
            uF: { value: f },
            uA: { value: new THREE.Color(a) },
            uB: { value: new THREE.Color(b) },
          },
          vertexShader:
            'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
          fragmentShader: PERDE,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      m.position.set(0, y, z);
      s.add(m);
      return m;
    });

    // İğne deliği yıldızlar
    this.adet = 900;
    const g = new THREE.BufferGeometry();
    const P = new Float32Array(this.adet * 3);
    const B = new Float32Array(this.adet);
    this.dolu = 620;
    for (let i = 0; i < this.dolu; i++) {
      P.set([(r() - 0.5) * 84, 7 + r() ** 0.8 * 50, -15.9], i * 3);
      B[i] = 0.5 + r() ** 5 * 2.2;
    }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    g.setAttribute('aB', new THREE.BufferAttribute(B, 1));
    g.setDrawRange(0, this.dolu);
    this.yildiz = new THREE.Points(
      g,
      new THREE.ShaderMaterial({
        uniforms: { uT: { value: 0 }, uH: { value: 900 } },
        vertexShader: /* glsl */ `
          attribute float aB;
          uniform float uT, uH;
          varying float vI;
          void main() {
            vI = .75 + .25 * sin(uT * (1. + fract(aB * 7.)) + position.x * 9.);
            vec4 v = modelViewMatrix * vec4(position, 1.);
            gl_PointSize = aB * uH * .42 / -v.z;
            gl_Position = projectionMatrix * v;
          }
        `,
        fragmentShader: /* glsl */ `
          varying float vI;
          void main() {
            float d = length(gl_PointCoord - .5) * 2.;
            float a = smoothstep(.2, .14, d) * 1.6 + exp(-d * 5.) * .55 * (1. - smoothstep(.7, 1., d));
            gl_FragColor = vec4(vec3(1., .86, .6) * a * vI, 1.);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.yildiz.frustumCulled = false;
    s.add(this.yildiz);

    // Uluslararası Uzay İstasyonu, tek parça kesilmiş
    this.ist = kat(
      1.5,
      '#fff0cf',
      '#ffd38a',
      (c, w, h) => {
        c.fillRect(w * 0.06, h * 0.47, w * 0.88, h * 0.06);
        for (const x of [0.06, 0.2, 0.7, 0.84]) {
          c.fillRect(w * x, h * 0.04, w * 0.1, h * 0.38);
          c.fillRect(w * x, h * 0.58, w * 0.1, h * 0.38);
        }
        c.beginPath();
        c.roundRect(w * 0.44, h * 0.24, w * 0.12, h * 0.54, 20);
        c.roundRect(w * 0.36, h * 0.38, w * 0.28, h * 0.17, 20);
        c.fill();
        c.globalCompositeOperation = 'destination-out';
        for (const x of [0.06, 0.2, 0.7, 0.84]) {
          for (let i = 1; i < 7; i++) {
            c.fillRect(w * x + 6, h * (0.04 + i * 0.054), w * 0.1 - 12, 3);
            c.fillRect(w * x + 6, h * (0.58 + i * 0.054), w * 0.1 - 12, 3);
          }
        }
      },
      3.6,
    );
    s.add(this.ist);

    this.kule = new Kule({ birim: BIRIM, en: 0.42, cizgi: 10, renk: '#ffe9c4' });
    this.kule.grup.position.set(0, -0.6, -1);
    s.add(this.kule.grup);
    const l = new THREE.DirectionalLight('#ffe3b0', 2.4);
    l.position.set(-3, 4, 8);
    s.add(l, new THREE.AmbientLight('#ffdca8', 1));

    // Uzayın sınırı: 100 km'de gerilmiş kesik çizgi
    const cizgi = kat(
      0.05,
      '#ffd38a',
      '#ffd38a',
      (c, w, h) => {
        for (let x = 0; x < w; x += 44) {
          c.fillRect(x, 0, 26, h);
        }
      },
      26,
    );
    cizgi.children[1].visible = false;
    cizgi.position.set(0, -0.6 + 100000 / BIRIM, -1.4);
    s.add(cizgi);
  }

  dokun(x, y) {
    // Kara kâğıda iğneyle delik aç
    const v = this.isinla(x, y).intersectObject(this.gok)[0];
    if (!v) {
      return null;
    }
    const g = this.yildiz.geometry;
    const i = this.dolu < this.adet ? this.dolu++ : 620 + Math.floor(Math.random() * 280);
    g.attributes.position.setXYZ(i, v.point.x, v.point.y, -15.9);
    g.attributes.aB.setX(i, 2 + Math.random() * 1.6);
    g.attributes.position.needsUpdate = g.attributes.aB.needsUpdate = true;
    g.setDrawRange(0, this.dolu);
    return 'igne';
  }

  ustunde() {
    return true;
  }

  boyut(w, h) {
    super.boyut(w, h);
    this.yildiz.material.uniforms.uH.value = h;
  }

  kare(s) {
    const { p, t, kat: n } = s;
    this.kule.kur(n);
    this.yildiz.material.uniforms.uT.value = t;
    this.perdeler.forEach((m) => (m.material.uniforms.uT.value = t));
    const e = yum(0.3, 0.84, p);
    const y = ara(ara(1.7, 3.1, yum(0, 0.3, p)), 18.6, e);
    this.ist.position.set(3 - Math.sin(t * 0.07) * 0.7 - p * 1.6, 408000 / BIRIM - 1.4, -2.2);
    this.ist.rotation.z = -0.16;
    const d = ara(13, 15, e);
    this.bak(s.fare.x * 0.8 + ara(-0.5, 0.5, p), y - s.fare.y * 0.3, d, 0, y + 0.3 * (1 - e), -4);
    this.yerles(s, 0.15, 0.13);
  }
}
