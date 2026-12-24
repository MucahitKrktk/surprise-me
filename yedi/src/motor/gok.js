// Gökyüzü: tek saçılmalı atmosfer, bulutlar, yıldızlar. Güneşin yeri enlem, boylam, gün ve saatten hesaplanır
import * as THREE from 'three';

export const PI = Math.PI;

export function gunes(enlem, boylam, gun, saat, dilim) {
  // gun: yılın kaçıncı günü, saat: yerel. Döner: yükseklik ve kuzeyden doğuya azimut (radyan)
  const g = ((2 * PI) / 365) * (gun - 1 + (saat - 12) / 24);
  const es =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(g) -
      0.032077 * Math.sin(g) -
      0.014615 * Math.cos(2 * g) -
      0.040849 * Math.sin(2 * g));
  const d =
    0.006918 -
    0.399912 * Math.cos(g) +
    0.070257 * Math.sin(g) -
    0.006758 * Math.cos(2 * g) +
    0.000907 * Math.sin(2 * g) -
    0.002697 * Math.cos(3 * g) +
    0.00148 * Math.sin(3 * g);

  const t = saat * 60 + es + 4 * boylam - 60 * dilim;
  const h = ((t / 4 - 180) * PI) / 180;
  const f = (enlem * PI) / 180;
  const s = Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(h);
  const y = Math.asin(s);
  return {
    y,
    az: Math.atan2(
      -Math.cos(d) * Math.sin(h),
      Math.sin(d) * Math.cos(f) - Math.cos(d) * Math.sin(f) * Math.cos(h),
    ),
  };
}

// kuzey: yapının +z yönünün azimutu; +x bunun 90° solunda
export const yon = ({ y, az }, kuzey) => {
  const a = az - kuzey;
  return new THREE.Vector3(-Math.sin(a) * Math.cos(y), Math.sin(y), Math.cos(a) * Math.cos(y));
};

export function gunesRengi(sy, toz = 1) {
  // ufka yaklaştıkça kızarır
  const z = Math.max(0, sy);
  const m = 1 / (z + 0.15 * Math.pow(93.885 - (Math.acos(Math.min(1, z)) * 180) / PI, -1.253));
  const R = [0.0464, 0.108, 0.265];
  const M = 0.022 * toz;
  const O = [0.004, 0.011, 0.001];
  const g = Math.min(1, Math.max(0, (sy + 0.012) / 0.03));
  return R.map((r, i) => 20 * Math.exp(-(r + M + O[i]) * m) * g);
}

export const ATM = /* glsl */ `
  const vec3 BR=vec3(5.8e-6,13.5e-6,33.1e-6);
  const vec3 BO=vec3(.65e-6,1.88e-6,.085e-6)*1.4;
  const float RG=6360e3, RA=6440e3;
  float kure(vec3 o, vec3 d, float r) {
    float b=dot(o,d), c=dot(o,o)-r*r, h=b*b-c;
    return h<0.?-1.:-b+sqrt(h);
  }
  vec2 yog(vec3 p) {
    float h=length(p)-RG;
    return vec2(exp(-h/8e3), exp(-h/1.2e3));
  }
  vec3 atmosfer(vec3 d, vec3 L, float toz) {
    vec3 o=vec3(0.,RG+300.,0.);
    d.y=max(d.y,.0015);
    d=normalize(d);
    float D=kure(o,d,RA), ds=D/24.;
    vec3 R=vec3(0.),M=vec3(0.),CS=vec3(0.);
    vec2 od=vec2(0.);
    float BM=8e-6*toz;
    for(int i=0;i<24;i++) {
      float t=(float(i)+.5)/24.;
      t=t*t*D;
      float dt=(2.*(float(i)+.5)/24.)*D/24.;
      vec3 p=o+d*t;
      vec2 y=yog(p);
      od+=y*dt;
      float b=dot(p,L), c=dot(p,p)-RG*RG, disk=b*b-c;
      float gor=(b<0.&&disk>0.)?0.:1.;
      float l=kure(p,L,RA)/8.;
      vec2 ol=vec2(0.);
      for(int j=0;j<8;j++) ol+=yog(p+L*l*(float(j)+.5))*l;
      vec3 T=exp(-(BR*(od.x+ol.x)+BM*1.1*(od.y+ol.y)+BO*(od.x+ol.x)*1.2)), T1=exp(-(BR*od.x+BM*1.1*od.y));
      R+=T*y.x*dt*gor;
      M+=T*y.y*dt*gor;
      vec3 cog=exp(-(BR*(ol.x)+BO*ol.x*2.)*.35)*smoothstep(-.18,.12,L.y);
      CS+=T1*(BR*y.x+BM*y.y)*dt*cog;
    }
    float m=dot(d,L), g=.78;
    float pr=3./(16.*3.14159)*(1.+m*m), pm=3./(8.*3.14159)*((1.-g*g)*(1.+m*m))/((2.+g*g)*pow(1.+g*g-2.*g*m,1.5));
    return 20.*(R*BR*pr+M*BM*pm)+CS*20.*.095;
  }
`;

export const LUTUV = /* glsl */ `
  vec2 lutUv(vec3 d) {
    return vec2(atan(d.x,d.z)*.15915494+.5, .5+.5*sign(d.y)*sqrt(abs(asin(clamp(d.y,-1.,1.)))*.63661977));
  }
`;

const FS = 'out vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
const ucgen = new THREE.BufferGeometry();

ucgen.setAttribute(
  'position',
  new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3),
);

ucgen.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
const orto = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

export function gecis(frag, uniforms, defines = {}) {
  const m = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: FS,
    fragmentShader: 'precision highp float; precision highp sampler3D; in vec2 v; out vec4 o;\n' + frag,
    uniforms,
    defines,
    depthTest: false,
    depthWrite: false,
  });
  const q = new THREE.Mesh(ucgen, m);
  q.frustumCulled = false;
  const s = new THREE.Scene();
  s.add(q);
  return {
    m,
    u: uniforms,
    ciz(r, h) {
      r.setRenderTarget(h);
      r.render(s, orto);
    },
  };
}

export const lutHedef = () =>
  new THREE.WebGLRenderTarget(256, 128, {
    type: THREE.HalfFloatType,
    depthBuffer: false,
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
    magFilter: THREE.LinearFilter,
    wrapS: THREE.RepeatWrapping,
  });

let lg;

export function lutCiz(r, hedef, u) {
  lg ??= gecis(
    ATM +
      `
        uniform vec3 uL;
        uniform vec3 uAy;
        uniform float uToz;
        uniform vec3 uYer;
        void main() {
          float a=(v.x-.5)*6.2831853, k=(v.y-.5)*2., e=sign(k)*k*k*1.5707963;
          vec3 d=vec3(sin(a)*cos(e),sin(e),cos(a)*cos(e));
          vec3 c=atmosfer(d,uL,uToz);
          c+=atmosfer(d,uAy,uToz)*.004*step(0.,uAy.y)*smoothstep(.0,-.12,uL.y)*vec3(.75,.9,1.2)*5.;
          c+=vec3(.0011,.0016,.003)*(1.+.6*(1.-abs(d.y)));
          if(d.y<0.) c=mix(c, uYer*(atmosfer(vec3(0.,1.,.01),uL,uToz)*2.6+max(uL.y,0.)*4.), smoothstep(0.,-.12,d.y));
          o=vec4(min(c,vec3(60.)),1.);
        }
      `,
    {
      uL: { value: new THREE.Vector3() },
      uAy: { value: new THREE.Vector3(0, -1, 0) },
      uToz: { value: 1 },
      uYer: { value: new THREE.Color() },
    },
  );

  lg.u.uL.value.copy(u.L);
  lg.u.uAy.value.copy(u.ay);
  lg.u.uToz.value = u.toz;
  lg.u.uYer.value.copy(u.yer);
  lg.ciz(r, hedef);
}

// 3B gürültü: r,g,b giderek ince; a: hücre (çatlak ve lekeler)
export function gurultu3() {
  const N = 64;
  const d = new Uint8Array(N ** 3 * 4);
  const F = [4, 8, 16];
  const hs = (x, y, z, k) => {
    let h =
      Math.imul(x + 1, 374761393) ^
      Math.imul(y + 7, 668265263) ^
      Math.imul(z + 13, 1440662683) ^
      Math.imul(k, 971);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  const tab = F.map((f, k) => {
    const t = new Float32Array(f ** 3);
    for (let i = 0; i < t.length; i++) {
      t[i] = hs(i % f, Math.floor(i / f) % f, Math.floor(i / f / f), k);
    }
    return t;
  });
  const hf = 8;
  const hp = [];
  for (let i = 0; i < hf ** 3; i++) {
    hp.push([hs(i, 1, 2, 5), hs(i, 3, 4, 6), hs(i, 5, 6, 7)]);
  }
  const eg = (t) => t * t * (3 - 2 * t);

  for (let z = 0; z < N; z++) {
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const o = (x + N * (y + N * z)) * 4;

        for (let k = 0; k < 3; k++) {
          const f = F[k];
          const t = tab[k];
          const X = (x / N) * f;
          const Y = (y / N) * f;
          const Z = (z / N) * f;
          const a = Math.floor(X);
          const b = Math.floor(Y);
          const c = Math.floor(Z);
          const u = eg(X - a);
          const v = eg(Y - b);
          const w = eg(Z - c);
          const a1 = (a + 1) % f;
          const b1 = (b + 1) % f;
          const c1 = (c + 1) % f;
          const g = (i, j, l) => t[i + f * (j + f * l)];
          const L = (p, q, s) => p + (q - p) * s;
          d[o + k] =
            L(
              L(L(g(a, b, c), g(a1, b, c), u), L(g(a, b1, c), g(a1, b1, c), u), v),
              L(L(g(a, b, c1), g(a1, b, c1), u), L(g(a, b1, c1), g(a1, b1, c1), u), v),
              w,
            ) * 255;
        }

        const X = (x / N) * hf;
        const Y = (y / N) * hf;
        const Z = (z / N) * hf;
        const a = Math.floor(X);
        const b = Math.floor(Y);
        const c = Math.floor(Z);
        let m = 9;
        let m2 = 9;

        for (let k = -1; k < 2; k++) {
          for (let j = -1; j < 2; j++) {
            for (let i = -1; i < 2; i++) {
              const q = hp[((a + i + hf) % hf) + hf * (((b + j + hf) % hf) + hf * ((c + k + hf) % hf))];
              const e = (a + i + q[0] - X) ** 2 + (b + j + q[1] - Y) ** 2 + (c + k + q[2] - Z) ** 2;
              if (e < m) {
                m2 = m;
                m = e;
              } else if (e < m2) {
                m2 = e;
              }
            }
          }
        }

        d[o + 3] = Math.min(255, (Math.sqrt(m2) - Math.sqrt(m)) * 255);
      }
    }
  }

  const t = new THREE.Data3DTexture(d, N, N, N);
  t.format = THREE.RGBAFormat;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}
