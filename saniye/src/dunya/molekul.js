// Fotonun çarptığı retinal molekülü
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Tam, ara, duz } from './ortak.js';
import { retinal, bukul } from './retinal.js';

export class Molekul {
  constructor(cizici) {
    this.g = new Tam(
      'uniform float uSon,uIsik; void main(){ vec2 q=(v-.5)*vec2(uEn,1.)-uKay; vec3 c=mix(vec3(1.,.27,.47),vec3(1.,.50,.62),smoothstep(-.6,.6,q.y+.2*q.x)); c+=vec3(.0,.16,.14)*exp(-dot(q,q)*4.5); c=mix(c,vec3(1.,.88,.5),uIsik*exp(-dot(q,q)*3.)); vec3 k=dogru(vec3(.953,.914,.831)); gl_FragColor=vec4(srgb(mix(c,k,uSon))+(h21(gl_FragCoord.xy)-.5)*.01,1.); }',
      { uSon: { value: 0 }, uIsik: { value: 0 } },
    );
    this.sahne = this.g.sahne;
    this.kam = new THREE.PerspectiveCamera(28, 1, 0.1, 200);

    const pm = new THREE.PMREMGenerator(cizici);
    this.sahne.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture;
    pm.dispose();
    this.sahne.environmentIntensity = 0.75;

    const is = new THREE.DirectionalLight('#fff3e0', 2.2);
    is.position.set(-4, 7, 6);
    this.sahne.add(is);

    this.kok = new THREE.Group();
    this.sahne.add(this.kok);
    this.m = retinal();
    this.faz = this.m.atom.map(() => [Math.random() * 6.3, Math.random() * 6.3, Math.random() * 6.3]);
    const mal = (r) =>
      new THREE.MeshPhysicalMaterial({ color: r, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 });
    this.mal = { C: mal('#1b1a4e'), H: mal('#fff6ea'), O: mal('#ff5a1f'), b: mal('#f7c6cf') };
    const kr = new THREE.SphereGeometry(1, 40, 28);
    this.R = { C: 0.46, H: 0.3, O: 0.52 };
    this.top = this.m.atom.map((a) => {
      const t = new THREE.Mesh(kr, this.mal[a.e]);
      t.scale.setScalar(this.R[a.e]);
      this.kok.add(t);
      return t;
    });
    const sl = new THREE.CylinderGeometry(1, 1, 1, 18);
    this.cub = this.m.bag.flatMap(([a, b, c]) =>
      (c ? [-0.13, 0.13] : [0]).map((k) => {
        const t = new THREE.Mesh(sl, this.mal.b);
        this.kok.add(t);
        return { t, a, b, k, r: c ? 0.075 : 0.105 };
      }),
    );

    // Foton: ilerleyen dalga paketi
    const N = 260;
    this.fg = new THREE.BufferGeometry();
    this.fN = N;
    this.fv = new Float32Array(N * 6);
    this.fg.setAttribute('position', new THREE.BufferAttribute(this.fv, 3));
    const ix = [];
    for (let i = 0; i < N - 1; i++) {
      ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    this.fg.setIndex(ix);

    this.fo = new THREE.Mesh(
      this.fg,
      new THREE.MeshBasicMaterial({ color: '#fff7c9', side: THREE.DoubleSide, toneMapped: false }),
    );
    this.fo.frustumCulled = false;
    this.sahne.add(this.fo);

    this.don = 0;
    this.donH = 0;
    this.e = null;
    this.tut = false;
  }

  foton() {
    this.e = { t: 0 };
  }

  an(p) {
    return duz(p, 0.2, 0.62);
  }

  guncelle(p, b) {
    const s = this.an(p);
    const son = ara(p, 0.88, 1);

    let ucus = duz(s, 0, 0.42);
    let buk = ara(s, 0.42, 0.72);
    let sars = Math.max(0, 1 - Math.abs(s - 0.5) * 4);

    if (this.e) {
      this.e.t += b.dt;
      const t = this.e.t;
      ucus = duz(t, 0, 0.9);
      buk = 1 - ara(t, -1, 0) + ara(t, 0.9, 1.5);
      if (t < 0.35) {
        buk = 1 - ara(t, 0, 0.35);
      }
      sars = Math.max(0, 1 - Math.abs(t - 1.1));
      if (t > 2.4) {
        this.e = null;
      }
      if (s < 0.5 && t > 1.9) {
        buk = 1 - ara(t, 1.9, 2.4);
      }
    }

    const teta = Math.PI * (1 - buk) + Math.sin(b.t * 9) * 0.05 * sars * 3 * Math.sin(b.t * 21);

    const K = bukul(this.m, teta);
    const T = b.t;
    const w = 0.028 + sars * 0.09;

    K.forEach((k, i) => {
      const f = this.faz[i];
      const g = this.m.atom[i].e === 'H' ? 1.8 : 1;
      this.top[i].position.set(
        k[0] + Math.sin(T * 7 + f[0]) * w * g,
        k[1] + Math.sin(T * 8.3 + f[1]) * w * g,
        k[2] + Math.sin(T * 6.1 + f[2]) * w * g,
      );
    });

    const y = new THREE.Vector3(0, 1, 0);
    const d = new THREE.Vector3();
    const n = new THREE.Vector3();
    const z = new THREE.Vector3(0, 0, 1);

    for (const c of this.cub) {
      const a = this.top[c.a].position;
      const q = this.top[c.b].position;
      d.subVectors(q, a);
      const L = d.length();
      d.divideScalar(L);
      n.crossVectors(d, z).normalize();
      c.t.position.lerpVectors(a, q, 0.5).addScaledVector(n, c.k);
      c.t.quaternion.setFromUnitVectors(y, d);
      c.t.scale.set(c.r, L, c.r);
    }

    if (!this.tut) {
      this.donH *= Math.exp(-b.dt * 1.8);
    }
    this.don += this.donH * b.dt;
    this.kok.rotation.set(
      -0.25 + b.fare.y * 0.25 + Math.sin(T * 0.4) * 0.08,
      0.35 + this.don + Math.sin(T * 0.27) * 0.25 + p * 0.6,
      b.en < 1 ? -0.62 : 0.12,
    );
    this.kok.updateMatrixWorld();
    // Fotonun yolu: soldan yukarıdan, dönen bağa
    this.fo.visible = ucus > 0.001 && ucus < 0.999;

    if (this.fo.visible) {
      const h = this.top[this.m.eksen[0]].getWorldPosition(new THREE.Vector3());
      const k = this.kam.position;
      const bak = new THREE.Vector3().subVectors(k, h).normalize();
      const yan = new THREE.Vector3(0.42, 0.9, 0.1).normalize();
      const dik = new THREE.Vector3().crossVectors(yan, bak).normalize();
      const on = (1 - ucus) * 21;
      const P = new THREE.Vector3();
      let i = 0;

      for (let j = 0; j < this.fN; j++) {
        const u = j / (this.fN - 1);
        const m = on + u * 7;
        const zar = Math.sin(u * Math.PI) ** 2 * Math.min(1, on / 2 + 0.15);
        const al = Math.sin(u * 34 - T * 16) * 1.15 * zar;
        const eg = (Math.cos(u * 34 - T * 16) * 34 * 1.15 * zar) / 7;
        const nl = Math.hypot(1, eg);
        const ka = 0.02 + 0.13 * Math.sqrt(zar);
        for (const yo of [-ka, ka]) {
          P.copy(h)
            .addScaledVector(yan, m - (yo * eg) / nl)
            .addScaledVector(dik, al + yo / nl);
          this.fv[i++] = P.x;
          this.fv[i++] = P.y;
          this.fv[i++] = P.z;
        }
      }

      this.fg.attributes.position.needsUpdate = true;
    }

    this.g.u.uIsik.value = sars * 0.75;
    this.g.u.uSon.value = ara(p, 0.93, 0.995);

    const k = this.kam;
    k.aspect = b.en;
    const uz = b.en < 1 ? 50 : 29;

    // Sonda beyaz bir hidrojenin içine girilir
    const hd = this.top[this.top.length - 3].getWorldPosition(new THREE.Vector3());
    const he = new THREE.Vector3(0, 0, 0).lerp(hd, ara(p, 0.86, 0.95));
    k.position.set(he.x, he.y, he.z + uz * (1 - son) ** 1.6 + 0.62);
    k.lookAt(he);

    k.updateProjectionMatrix();
    k.projectionMatrix.elements[8] = (-b.kay.x * 2 * (1 - son)) / b.en;
    k.projectionMatrix.elements[9] = -b.kay.y * 2 * (1 - son);
    k.projectionMatrixInverse.copy(k.projectionMatrix).invert();

    this.kok.visible = this.g.u.uSon.value < 0.999;
    this.g.ortak(b);
  }
}
