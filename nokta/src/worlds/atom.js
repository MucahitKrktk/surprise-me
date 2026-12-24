// Atom dünyası: hidrojenin elektron bulutu
import * as THREE from 'three';
import { Dunya, rastgele } from './ortak.js';
import { kar, kis, yumusak } from '../yolculuk.js';

// Hidrojen yörüngeleri: (n, l, açısal biçim). |ψ|² dağılımından gerçek örnekler.
export const YORUNGELER = [
  { ad: '1s', n: 1, l: 0, Y: () => 1, max: 1, olcek: 0.52 },
  { ad: '2p', n: 2, l: 1, Y: (x, y) => y, max: 1, olcek: 0.2 },
  { ad: '3d', n: 3, l: 2, Y: (x, y) => 3 * y * y - 1, max: 4, olcek: 0.112 },
  { ad: '3d', n: 3, l: 2, Y: (x, y) => x * y * 2, max: 1, olcek: 0.112 },
  { ad: '4f', n: 4, l: 3, Y: (x, y, z) => x * x * x - 3 * x * z * z, max: 1, olcek: 0.07 },
  { ad: '4d', n: 4, l: 2, Y: (x, y) => 3 * y * y - 1, max: 4, olcek: 0.066 },
];

const N = 42000;

function radyal(n, l, r) {
  const x = (2 * r) / n;
  const e = Math.exp(-x / 2) * Math.pow(x, l);
  const k = n - l - 1;
  const al = 2 * l + 1;
  if (k === 0) return e;
  if (k === 1) return e * (1 + al - x);
  if (k === 2) return e * (0.5 * x * x - (al + 2) * x + ((al + 1) * (al + 2)) / 2);
  return e;
}

export function ornekle({ n, l, Y, max, olcek }, adet, tohum) {
  const r = rastgele(tohum);
  // Yarıçap için ters birikimli dağılım
  const M = 1200;
  const rm = n * n * 3.4 + 5;
  const b = new Float32Array(M + 1);
  for (let i = 1; i <= M; i++) {
    const q = ((i - 0.5) / M) * rm;
    b[i] = b[i - 1] + (q * radyal(n, l, q)) ** 2;
  }
  const out = new Float32Array(adet * 4);

  for (let i = 0; i < adet; i++) {
    const h = r() * b[M];
    let a = 0;
    let c = M;
    while (c - a > 1) {
      const o = (a + c) >> 1;
      if (b[o] < h) {
        a = o;
      } else {
        c = o;
      }
    }
    const q = ((a + r()) / M) * rm;

    let x;
    let y;
    let z;
    let f;

    do {
      y = 2 * r() - 1;
      const t = r() * Math.PI * 2;
      const s = Math.sqrt(1 - y * y);
      x = Math.cos(t) * s;
      z = Math.sin(t) * s;
      f = Y(x, y, z);
    } while (r() * max > f * f);
    out.set([x * q * olcek, y * q * olcek, z * q * olcek, Math.sign(f * radyal(n, l, q)) || 1], i * 4);
  }

  return out;
}

export class Atom extends Dunya {
  constructor() {
    super({ fov: 38, ton: 0, kenar: '#17150f', dalga: 0.04 });
    this.sahne.background = new THREE.Color('#ffffff');
    this.veri = YORUNGELER.map((y, i) => new THREE.BufferAttribute(ornekle(y, N, i + 7), 4));
    const g = new THREE.BufferGeometry();
    const tohum = new Float32Array(N * 3);
    for (let i = 0; i < tohum.length; i++) {
      tohum[i] = Math.random();
    }
    g.setAttribute('position', new THREE.BufferAttribute(tohum, 3));
    g.setAttribute('aA', this.veri[0]);
    g.setAttribute('aB', this.veri[1]);
    this.g = g;
    this.u = {
      uT: { value: 0 },
      uK: { value: 0 },
      uPx: { value: 1 },
      uOlc: { value: 0 },
      uYer: { value: new THREE.Vector3() },
      uSik: { value: 0 },
    };

    this.bulut = new THREE.Points(
      g,
      new THREE.ShaderMaterial({
        uniforms: this.u,
        transparent: true,
        depthWrite: false,
        vertexShader: /* glsl */ `
          attribute vec4 aA, aB;
          uniform float uT,uK,uPx,uOlc,uSik;
          uniform vec3 uYer;
          varying vec4 vC;
          void main() {
            float s = position.x;
            float k = smoothstep(s*.5,s*.5+.5,uK);
            vec3 a = aA.xyz, b = aB.xyz;
            vec3 p = mix(a,b,k);
            p += sin(k*3.1416)*(position-.5)*.9;
            p += vec3(sin(uT*2.1+s*50.),sin(uT*1.7+position.y*50.),sin(uT*1.9+position.z*50.))*.012;
            float o = smoothstep(position.y*.35,position.y*.35+.65,uOlc);
            p = mix(p,uYer,o);
            p *= 1.-uSik*.9;
            vec4 mv = modelViewMatrix*vec4(p,1.);
            float isr = mix(aA.w,aB.w,step(.5,k));
            float der = smoothstep(9.,3.5,-mv.z);
            vec3 siyah = vec3(.0086,.0075,.0048), kirmizi = vec3(.6,.028,.0065);
            vC = vec4(mix(isr>0.?siyah:kirmizi, siyah, max(uSik,o*.0)), mix(.5,1.,der));
            gl_PointSize = max(1.,uPx*(.55+.7*position.z)*(1.+5.*smoothstep(.85,1.,uOlc))/-mv.z);
            gl_Position = projectionMatrix*mv;
          }
        `,
        fragmentShader:
          'varying vec4 vC; void main(){ float r=length(gl_PointCoord-.5); gl_FragColor=vec4(vC.rgb,vC.a*smoothstep(.5,.32,r)); }',
      }),
    );

    this.bulut.frustumCulled = false;
    this.sahne.add(this.bulut);
    this.cekirdek = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 16, 16),
      new THREE.MeshBasicMaterial({ color: '#cc2f13' }),
    );
    this.sahne.add(this.cekirdek);
    this.olcum = 0;
    this.olcHedef = 0;
    this.i = 0;
    this.k = 0;
    this.fareD = new THREE.Vector2();
  }

  boyutla(w, h, px) {
    super.boyutla(w, h);
    this.u.uPx.value = px * h * 0.0185;
  }

  // Ölçüm: bulut çöker, elektron tek bir yerde bulunur. Yer, dağılıma göre rastgele.
  olc(sure = 2.6) {
    const a = this.veri[Math.round(this.k)].array;
    const i = Math.floor(Math.random() * N) * 4;
    this.u.uYer.value.set(a[i], a[i + 1], a[i + 2]);
    this.olcHedef = 1;
    clearTimeout(this.zam);
    this.zam = setTimeout(() => {
      this.olcHedef = 0;
    }, sure * 1000);
  }

  tikla() {
    this.olc();
  }

  guncelle({ t, dt, p, cik, gir, fare, bitis }) {
    this.u.uT.value = t;
    const M = YORUNGELER.length - 1;
    const x = kis((p - 0.12) / 0.74) * M;
    const i0 = Math.min(M - 1, Math.floor(x));
    this.k = i0 + yumusak(0.25, 0.75, x - i0);
    if (i0 !== this.i) {
      this.i = i0;
      this.g.setAttribute('aA', this.veri[i0]);
      this.g.setAttribute('aB', this.veri[i0 + 1]);
    }
    this.u.uK.value = this.k - i0;
    this.olcum += (this.olcHedef - this.olcum) * (1 - Math.exp(-dt * (this.olcHedef ? 5 : 2.4)));
    this.u.uOlc.value = this.olcum;
    this.u.uSik.value = yumusak(0.35, 0.95, bitis ?? 0);
    this.fareD.lerp(fare, 1 - Math.exp(-dt * 3));
    const d = t * 0.16 + p * 2.4;
    const uzak = kar(1.6, 5.6, yumusak(0, 0.26, p)) + (1 - yumusak(0, 1, gir)) * 0.6;
    const e = 0.32 + this.fareD.y * 0.3;
    this.kamera.position
      .set(
        Math.sin(d + this.fareD.x * 0.6) * Math.cos(e),
        Math.sin(e),
        Math.cos(d + this.fareD.x * 0.6) * Math.cos(e),
      )
      .multiplyScalar(uzak);
    this.kamera.lookAt(0, 0, 0);
    this.cekirdek.visible = (bitis ?? 0) < 0.3;
  }
}
