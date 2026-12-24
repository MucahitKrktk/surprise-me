// Parçaları tek gövdede toplayan yapı aracı ve yumuşak gölgeler
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const C = new THREE.Color();

const M = new THREE.Matrix4();
const Q = new THREE.Quaternion();
const E = new THREE.Euler();
const P = new THREE.Vector3();
const S = new THREE.Vector3(1, 1, 1);

// isik: 1 lamba, 2 gökyüzü (pencere), 3 televizyon, 4 sokak lambası, 5+ mum
export class Yapi {
  constructor() {
    this.l = [];
    this.golge = [];
    this.yer(0, 0, 0, 1);
  }

  // Oda koordinatından dünyaya: ox merkez, oy taban, s = -1 aynalar
  yer(ox, oy, oz = 0, s = 1) {
    this.o = { ox, oy, oz, s };
    return this;
  }

  ekle(g, x, y, z, renk, { r = 0, rx = 0, rz = 0, isik = 0, desen = 0 } = {}) {
    const { ox, oy, oz, s } = this.o;
    g = g.index ? g.toNonIndexed() : g;
    g.deleteAttribute('uv');
    E.set(rx, r * s, rz * s, 'YXZ');
    M.compose(P.set(ox + x * s, oy + y, oz + z), Q.setFromEuler(E), S);
    g.applyMatrix4(M);

    const n = g.attributes.position.count;
    const c = new Float32Array(n * 3);
    const e = new Float32Array(n * 2);

    C.set(renk);
    for (let i = 0; i < n; i++) {
      c[i * 3] = C.r;
      c[i * 3 + 1] = C.g;
      c[i * 3 + 2] = C.b;
      e[i * 2] = isik;
      e[i * 2 + 1] = desen;
    }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    g.setAttribute('aEk', new THREE.BufferAttribute(e, 2));
    this.l.push(g);
    return this;
  }

  // y: alt yüz
  kutu(x, y, z, w, h, d, renk, o = {}) {
    const m = Math.min(w, h, d);
    const g =
      o.keskin || m < 0.05
        ? new THREE.BoxGeometry(w, h, d)
        : new RoundedBoxGeometry(w, h, d, 2, Math.min(o.yay ?? 0.035, m * 0.45));
    this.ekle(g, x, y + h / 2, z, renk, o);

    if (o.golge) {
      this.golge.push([
        this.o.ox + x * this.o.s,
        this.o.oy + (o.golge === true ? 0 : o.golge),
        this.o.oz + z,
        w,
        d,
        (o.r ?? 0) * this.o.s,
      ]);
    }

    return this;
  }

  sil(x, y, z, r, h, renk, o = {}) {
    return this.ekle(new THREE.CylinderGeometry(o.ust ?? r, r, h, o.n ?? 16), x, y + h / 2, z, renk, o);
  }

  kure(x, y, z, r, renk, o = {}) {
    const g = new THREE.SphereGeometry(r, 16, 12);
    if (o.olc) {
      g.scale(...o.olc);
    }
    return this.ekle(g, x, y, z, renk, o);
  }

  bitir(mat) {
    const g = mergeGeometries(this.l);
    const m = new THREE.Mesh(g, mat);
    m.castShadow = m.receiveShadow = true;
    return m;
  }
}

// Eşyaların altındaki yumuşak gölge
export function golgeler(l) {
  const g = new THREE.InstancedBufferGeometry();
  const p = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  g.setAttribute('position', p.attributes.position);
  g.setIndex(p.index);
  g.instanceCount = l.length;
  const a = new Float32Array(l.length * 4);
  const b = new Float32Array(l.length * 2);
  l.forEach(([x, y, z, w, d, r], i) => {
    a.set([x, y + 0.035, z, r], i * 4);
    b.set([w, d], i * 2);
  });
  const A = new THREE.InstancedBufferAttribute(a, 4);
  const B = new THREE.InstancedBufferAttribute(b, 2);
  g.setAttribute('aY', A);
  g.setAttribute('aB', B);

  const m = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      vertexShader:
        'attribute vec4 aY; attribute vec2 aB; varying vec2 vQ; varying vec2 vB; void main(){ vB=aB; vec2 q=position.xz*(aB+.7); vQ=q; float c=cos(aY.w),s=sin(aY.w); vec3 p=vec3(q.x*c+q.y*s,0.,-q.x*s+q.y*c)+aY.xyz; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }',
      fragmentShader:
        'varying vec2 vQ; varying vec2 vB; void main(){ vec2 d=abs(vQ)-vB*.5+.12; float k=length(max(d,0.))-.12; float a=smoothstep(.3,-.12,k)*.5; gl_FragColor=vec4(.05,.02,.08,a); }',
    }),
  );

  m.frustumCulled = false;
  m.renderOrder = 1;
  return { m, A, B };
}
