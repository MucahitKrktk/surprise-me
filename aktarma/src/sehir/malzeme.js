// Malzemeler: toprağın kesilip içinin görünmesi, gece pencereleri ve parçaları birleştiren kalıp
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const DUNYA = { x0: -680, z0: -420, w: 1080, h: 900 }; // kesit dokusunun kapladığı alan

export const U = {
  uGece: { value: 0 },
  uT: { value: 0 },
  tKes: { value: null },
  uKesD: { value: new THREE.Vector3(200, 200, 200) },
  uSu1: { value: new THREE.Color() },
  uSu2: { value: new THREE.Color() },
  uUfuk: { value: new THREE.Color() },
  uGok: { value: new THREE.Color() },
  uGunes: { value: new THREE.Vector3(0, 1, 0) },
  uGunesR: { value: new THREE.Color() },
  uSis: { value: 0.0016 },
  uVapur: { value: new THREE.Vector4(0, 0, 1, 0) },
  uVapurHiz: { value: 0 },
};

export const KES_BAS = /* glsl */ `
  uniform sampler2D tKes;
  uniform vec3 uKesD;
  float kesDeg(vec2 p) {
    vec2 q=(p-vec2(${DUNYA.x0}.,${DUNYA.z0}.))/vec2(${DUNYA.w}.,${DUNYA.h}.);
    if(q.x<0.||q.y<0.||q.x>1.||q.y>1.) return -90.;
    vec3 k=texture2D(tKes,q).rgb-uKesD;
    return max(k.x,max(k.y,k.z));
  }
`;
const katUni = (s) => {
  Object.assign(s.uniforms, { tKes: U.tKes, uKesD: U.uKesD, uGece: U.uGece, uT: U.uT });
};

// kesik: 'nokta' parça parça kesilir (zemin), 'butun' nesne toprağa gömülür (bina, ağaç)
export function yamala(m, { kesik = '', isik = false, pencere = false, sallan = false } = {}) {
  m.onBeforeCompile = (s) => {
    katUni(s);

    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        `#include <common>\n${KES_BAS}\nuniform float uT; ${isik ? 'attribute float isik; varying float vIsik;' : ''} ${pencere ? 'varying vec3 vYer,vOl,vYz; varying float vToh;' : ''} varying vec2 vKe;`,
      )
      .replace(
        '#include <begin_vertex>',
        `
#include <begin_vertex>
          ${isik ? 'vIsik=isik;' : ''}
#ifdef USE_INSTANCING
          vec3 merkez=instanceMatrix[3].xyz;
          ${pencere ? 'vOl=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)); vYer=position*vOl; vYz=normal; vToh=fract(sin(dot(merkez.xz,vec2(12.98,78.23)))*43758.5);' : ''}
          ${kesik === 'butun' ? 'transformed*=smoothstep(1.,-5.,kesDeg(merkez.xz));' : ''}
          ${sallan ? 'transformed.xz+=vec2(sin(uT*1.3+merkez.x),cos(uT*1.1+merkez.z))*.035*max(0.,position.y);' : ''}
          vKe=merkez.xz;
#else
          vKe=(modelMatrix*vec4(position,1.)).xz;
#endif
        `,
      );

    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\n${KES_BAS}\nuniform float uGece,uT; ${isik ? 'varying float vIsik;' : ''} ${pencere ? 'varying vec3 vYer,vOl,vYz; varying float vToh;' : ''} varying vec2 vKe; float hs(vec3 p){ return fract(sin(dot(p,vec3(12.98,78.23,37.7)))*43758.5); }`,
      )
      .replace(
        '#include <clipping_planes_fragment>',
        `${kesik === 'nokta' ? 'if(kesDeg(vKe)>0.) discard;' : ''}`,
      )
      .replace(
        '#include <color_fragment>',
        `
#include <color_fragment>
          float yanar=0.;
          vec3 yanR=vec3(1.,.72,.36);
          ${isik ? 'if(vIsik>0.){ yanar=vIsik*(.35+uGece*.9); yanR=diffuseColor.rgb; } else if(vIsik<0.){ yanar=-vIsik*uGece; yanR=vec3(1.,.70,.36); }' : ''}
          ${
            pencere
              ? `if(abs(vYz.y)<.5){ float gokd=step(24.,vOl.y); float gen=abs(vYz.x)>.5?vOl.z:vOl.x, yat=abs(vYz.x)>.5?vYer.z:vYer.x; float kat=mix(3.1,3.4,gokd), hu=gen/max(1.,floor(gen/mix(2.5,1.9,gokd))); vec2 q=vec2((yat+gen*.5)/hu,vYer.y/kat); vec2 id=floor(q), f=fract(q);
          float pen=step(.24-.16*gokd,f.x)*step(f.x,.76+.16*gokd)*step(.30-.18*gokd,f.y)*step(f.y,.80+.08*gokd)*step(vYer.y,vOl.y-.7);
          float dk=step(id.y,.5)*(1.-gokd); pen=mix(pen,step(.1,f.x)*step(f.x,.9)*step(.08,f.y)*step(f.y,.74),dk);
          float r=hs(vec3(id,vToh*91.+vYz.x*3.+vYz.z*7.)); vec3 cam=mix(vec3(.10,.15,.21),vec3(.30,.42,.50),r*.7+.2*gokd);
          diffuseColor.rgb=mix(diffuseColor.rgb,mix(cam,vec3(.12,.10,.10),dk*.6),pen*.86);
          float perv=step(.24,f.x)*step(f.x,.76)*smoothstep(.22,.24,f.y)*step(f.y,.30)*(1.-gokd)*(1.-dk); diffuseColor.rgb*=1.+perv*.12;
          yanar=pen*step(1.-uGece*(.46+.5*dk),r)*(.75+.5*fract(r*17.)); yanR=mix(vec3(1.,.62,.26),vec3(1.,.86,.62),fract(r*53.)); diffuseColor.rgb*=mix(.80,1.,smoothstep(0.,7.,vYer.y)); }`
              : ''
          }
        `,
      )
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n totalEmissiveRadiance+=yanR*yanar;',
      );
  };

  m.customProgramCacheKey = () => [kesik, isik, pencere, sallan].join();
  return m;
}

// Gömülen binanın gölgesi de gömülsün
export function golgeYama() {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.onBeforeCompile = (s) => {
    katUni(s);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\n${KES_BAS}`)
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n#ifdef USE_INSTANCING\n float kk=kesDeg(instanceMatrix[3].xz); transformed*=smoothstep(1.,-5.,kk);\n#endif',
      );
  };
  return m;
}

// Renkli parçaları tek gövdede toplayan kalıp
const C = new THREE.Color();
const M = new THREE.Matrix4();
const Q = new THREE.Quaternion();
const E = new THREE.Euler();

const G = new Map();

const al = (a, f) => {
  if (!G.has(a)) {
    const g = f();
    const n = g.index ? g.toNonIndexed() : g;
    n.deleteAttribute('uv');
    G.set(a, n);
  }
  return G.get(a);
};

export class Kalip {
  constructor() {
    this.g = [];
  }

  ekle(kaynak, renk, x, y, z, sx = 1, sy = 1, sz = 1, { rx = 0, ry = 0, rz = 0, isik = 0 } = {}) {
    const g = kaynak.clone();
    g.applyMatrix4(
      M.compose(
        new THREE.Vector3(x, y, z),
        Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')),
        new THREE.Vector3(sx, sy, sz),
      ),
    );

    const n = g.attributes.position.count;
    const r = new Float32Array(n * 3);
    C.set(renk);
    for (let i = 0; i < n; i++) {
      r[i * 3] = C.r;
      r[i * 3 + 1] = C.g;
      r[i * 3 + 2] = C.b;
    }

    g.setAttribute('color', new THREE.BufferAttribute(r, 3));
    g.setAttribute('isik', new THREE.BufferAttribute(new Float32Array(n).fill(isik), 1));
    this.g.push(g);
    return this;
  }

  kutu(renk, x, y, z, w, h, d, o) {
    return this.ekle(
      al('k', () => new THREE.BoxGeometry(1, 1, 1)),
      renk,
      x,
      y,
      z,
      w,
      h,
      d,
      o,
    );
  }

  yumusak(renk, x, y, z, w, h, d, r = 0.4, o) {
    return this.ekle(
      al(`y${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 3, r)),
      renk,
      x,
      y,
      z,
      1,
      1,
      1,
      o,
    );
  }

  silindir(renk, x, y, z, r1, r2, h, o, n = 14) {
    return this.ekle(
      al(`s${(r1 / r2).toFixed(3)},${n}`, () => new THREE.CylinderGeometry(r1 / r2, 1, 1, n)),
      renk,
      x,
      y,
      z,
      r2,
      h,
      r2,
      o,
    );
  }

  koni(renk, x, y, z, r, h, o, n = 14) {
    return this.ekle(
      al(`c${n}`, () => new THREE.ConeGeometry(1, 1, n)),
      renk,
      x,
      y,
      z,
      r,
      h,
      r,
      o,
    );
  }

  kure(renk, x, y, z, rx, ry = rx, rz = rx, o) {
    return this.ekle(
      al('o', () => new THREE.SphereGeometry(1, 18, 12)),
      renk,
      x,
      y,
      z,
      rx,
      ry,
      rz,
      o,
    );
  }

  top(renk, x, y, z, rx, ry = rx, rz = rx, o) {
    return this.ekle(
      al('t', () => new THREE.SphereGeometry(1, 9, 6)),
      renk,
      x,
      y,
      z,
      rx,
      ry,
      rz,
      o,
    );
  }

  kubbe(renk, x, y, z, r, h = r, o) {
    return this.ekle(
      al('d', () => new THREE.SphereGeometry(1, 20, 8, 0, 6.2832, 0, 1.5708)),
      renk,
      x,
      y,
      z,
      r,
      h,
      r,
      o,
    );
  }

  cizgi(renk, a, b, k = 0.1, isik = 0) {
    const d = new THREE.Vector3().subVectors(b, a);
    const L = d.length();
    const g = al('ç', () => new THREE.CylinderGeometry(1, 1, 1, 5)).clone();
    g.applyMatrix4(
      M.compose(
        new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5),
        Q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()),
        new THREE.Vector3(k, L, k),
      ),
    );
    return this.ekle(g, renk, 0, 0, 0, 1, 1, 1, { isik });
  }

  bitir() {
    const g = mergeGeometries(this.g);
    this.g = [];
    return g;
  }
}

export const DUZ = yamala(new THREE.MeshLambertMaterial({ vertexColors: true }), { isik: true });

export const KESIK = yamala(new THREE.MeshLambertMaterial({ vertexColors: true }), {
  isik: true,
  kesik: 'nokta',
});

export const DUZ2 = yamala(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), {
  isik: true,
});

export const KESIK2 = yamala(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), {
  isik: true,
  kesik: 'nokta',
});

export const ORNEK = yamala(new THREE.MeshLambertMaterial({ vertexColors: true }), {
  isik: true,
  kesik: 'butun',
});

export function ag(kalip, malzeme = DUZ, golge = true) {
  const m = new THREE.Mesh(kalip.bitir(), malzeme);
  m.castShadow = golge;
  m.receiveShadow = true;
  return m;
}

let t = 20250;
export const rs = () => (t = (t * 16807) % 2147483647) / 2147483647;
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
