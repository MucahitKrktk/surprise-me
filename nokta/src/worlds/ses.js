// Ses dünyası: titreşen plakada desen kuran kum taneleri
import * as THREE from 'three';
import { Dunya } from './ortak.js';
import { kar, kis, yumusak } from '../yolculuk.js';

// Kare bir plakanın titreşim biçimleri (n, m).
export const KIPLER = [
  [1, 2],
  [1, 3],
  [2, 3],
  [2, 4],
  [1, 5],
  [3, 5],
  [4, 5],
  [2, 7],
  [5, 6],
  [3, 8],
  [5, 8],
  [7, 9],
];

export const kipBul = (k) => {
  const x = kis(k) * (KIPLER.length - 1);
  const i = Math.min(KIPLER.length - 2, Math.floor(x));
  // Kiplerin üstünde biraz oyalan ki desen otursun.
  const f = yumusak(0.3, 0.7, x - i);
  return { n: kar(KIPLER[i][0], KIPLER[i + 1][0], f), m: kar(KIPLER[i][1], KIPLER[i + 1][1], f) };
};

export const frekans = (k) => {
  const { n, m } = kipBul(k);
  return 24 * Math.pow(n * n + m * m, 0.82) + 40;
};

const P = Math.PI;

export function titresim(x, y, n, m) {
  const a = (x + 1) * 0.5 * P;
  const b = (y + 1) * 0.5 * P;
  return Math.cos(n * a) * Math.cos(m * b) - Math.cos(m * a) * Math.cos(n * b);
}

const N = 30000;

export class Ses extends Dunya {
  constructor() {
    super({ fov: 38, ton: 0, kenar: '#f3c94a', dalga: 0.05 });
    const zemin = new THREE.Color('#0a3f3b');
    this.sahne.background = zemin;
    this.sahne.fog = new THREE.Fog(zemin, 6, 13);
    const isik = new THREE.DirectionalLight('#fff3d8', 2.6);
    isik.position.set(-3, 5, 3);
    this.sahne.add(isik, new THREE.HemisphereLight('#8fe0d2', '#04211f', 1.1));

    this.plaka = new THREE.Group();
    this.sahne.add(this.plaka);
    const govde = new THREE.Mesh(
      new THREE.BoxGeometry(2.12, 0.035, 2.12),
      new THREE.MeshStandardMaterial({ color: '#0b1413', roughness: 0.42, metalness: 0.5 }),
    );
    govde.position.y = -0.019;
    const kenar = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 0.02, 2.15),
      new THREE.MeshStandardMaterial({ color: '#d9a62e', roughness: 0.35, metalness: 0.4 }),
    );
    kenar.position.y = -0.034;
    const ayak = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.1, 3, 24),
      new THREE.MeshStandardMaterial({ color: '#d9a62e', roughness: 0.4, metalness: 0.4 }),
    );
    ayak.position.y = -1.54;
    this.plaka.add(govde, kenar, ayak);

    this.x = new Float32Array(N);
    this.y = new Float32Array(N);
    this.pos = new Float32Array(N * 3);
    const tohum = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      this.x[i] = Math.random() * 2 - 1;
      this.y[i] = Math.random() * 2 - 1;
      tohum[i] = Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    g.setAttribute('aT', new THREE.BufferAttribute(tohum, 1));
    this.ku = { uPx: { value: 1 } };

    this.kum = new THREE.Points(
      g,
      new THREE.ShaderMaterial({
        uniforms: this.ku,
        transparent: true,
        depthWrite: false,
        vertexShader: `
          attribute float aT;
          uniform float uPx;
          varying float vT;
          varying float vH;
          void main() {
            vec4 mv=modelViewMatrix*vec4(position,1.);
            vT=aT;
            vH=position.y;
            gl_PointSize=max(1.2,uPx*(.75+.6*aT)/-mv.z);
            gl_Position=projectionMatrix*mv;
          }
        `,
        fragmentShader: `
          varying float vT;
          varying float vH;
          void main() {
            vec2 d=gl_PointCoord-.5;
            float r=length(d);
            if(r>.5) discard;
            float i=.72+.5*dot(normalize(vec3(d.x,-d.y,.35)),normalize(vec3(-.5,.6,.6)));
            vec3 c=mix(vec3(.93,.80,.48),vec3(1.,.95,.78),vT);
            gl_FragColor=vec4(c*c*i,smoothstep(.5,.4,r));
          }
        `,
      }),
    );

    this.kum.frustumCulled = false;
    this.plaka.add(this.kum);
    this.elle = null;
    this.k = 0;
    this.kip = kipBul(0);
    this.hz = frekans(0);
    this.guc = 1;
    this.vurus = 0;
    this.fareD = new THREE.Vector2();
    this.tane = new THREE.Vector3(0, 0.012, 0);
  }

  boyutla(w, h, px) {
    super.boyutla(w, h);
    this.ku.uPx.value = px * h * 0.0155;
  }

  tikla() {
    this.vurus = 1;
  }

  guncelle({ t, dt, p, gir, cik, fare }) {
    const hedef = this.elle ?? kis((p - 0.04) / 0.8);
    this.k += (hedef - this.k) * (1 - Math.exp(-dt * 5));
    if (p > 0.95) {
      this.elle = null;
    }
    const { n, m } = kipBul(this.k);
    this.kip = { n, m };
    this.hz = frekans(this.k);
    this.vurus *= Math.exp(-dt * 2.2);
    const d = Math.min(dt, 0.033) * 60;
    const guc = 0.021 * this.guc;
    const { x, y, pos } = this;
    const a = P / 2;

    for (let i = 0; i < N; i++) {
      let px = x[i];
      let py = y[i];
      const u = (px + 1) * a;
      const v = (py + 1) * a;

      const cnu = Math.cos(n * u);
      const cmv = Math.cos(m * v);
      const cmu = Math.cos(m * u);
      const cnv = Math.cos(n * v);

      const f = cnu * cmv - cmu * cnv;
      const g = Math.abs(f);
      // Titreyen yerde zıpla, titreşimin azaldığı yöne biraz daha çok git.
      const s = (g * guc + this.vurus * 0.03) * d;
      const gx = (-n * Math.sin(n * u) * cmv + m * Math.sin(m * u) * cnv) * f;
      const gy = (-m * cnu * Math.sin(m * v) + n * cmu * Math.sin(n * v)) * f;
      px += (Math.random() - 0.5) * s * 2 - gx * 0.0011 * d * this.guc;
      py += (Math.random() - 0.5) * s * 2 - gy * 0.0011 * d * this.guc;
      if (px > 1 || px < -1 || py > 1 || py < -1) {
        px = Math.random() * 2 - 1;
        py = Math.random() * 2 - 1;
      }
      x[i] = px;
      y[i] = py;
      const k = i * 3;
      pos[k] = px;
      pos[k + 1] = 0.006 + Math.random() * (g * 0.05 * this.guc + this.vurus * 0.35);
      pos[k + 2] = py;
    }

    this.kum.geometry.attributes.position.needsUpdate = true;

    this.fareD.lerp(fare, 1 - Math.exp(-dt * 3));
    const b = yumusak(0.05, 0.45, p);
    const c = yumusak(0.82, 1, p);
    this.plaka.rotation.y = kar(0.75, 0, b) + this.fareD.x * 0.16 * (1 - c);
    const eg = kar(0.42, 1.18, b) + this.fareD.y * 0.1 * (1 - c) + c * 0.3;
    const uzak = kar(kar(3.3, 4.1, b), 1.0, c) - 0.55 * yumusak(0, 0.8, cik) + (1 - yumusak(0, 1, gir)) * 2.6;
    // Son yaklaşmada tek bir kum tanesine
    this.tane.set(0, 0.012, 0);
    this.kamera.position.set(0, Math.sin(eg) * uzak, Math.cos(eg) * uzak);
    this.kamera.lookAt(0, kar(-0.12, 0, b), 0);
  }

  kapi() {
    return this.noktaEkranda(this.tane, 0.0075);
  }
}
