// Şehrin zemini: arazi, deniz, binalar ve ağaçlar
import * as THREE from 'three';
import {
  BAS,
  yuk,
  hamYuk,
  kiyi,
  kesit,
  yolaUzak,
  YOL,
  HATLAR,
  YOLSONU,
  goz,
  hedef,
  ara,
  kis,
} from '../harita.js';
import { U, DUNYA, KES_BAS, KESIK, ORNEK, yamala, golgeYama, Kalip, ag, rs } from './malzeme.js';

export function kesitDokusu() {
  const n = 420;
  const m = 350;
  const v = new Float32Array(n * m * 4);

  for (let j = 0; j < m; j++) {
    for (let i = 0; i < n; i++) {
      const x = DUNYA.x0 + ((i + 0.5) / n) * DUNYA.w;
      const z = DUNYA.z0 + ((j + 0.5) / m) * DUNYA.h;
      const k = (j * n + i) * 4;
      v[k] = kesit(0, x, z);
      v[k + 1] = kesit(1, x, z);
      v[k + 2] = kesit(2, x, z);
      v[k + 3] = kiyi(x, z);
    }
  }

  const yarim = new Uint16Array(v.length);
  for (let i = 0; i < v.length; i++) {
    yarim[i] = THREE.DataUtils.toHalfFloat(kis(v[i], -900, 900));
  }
  const t = new THREE.DataTexture(yarim, n, m, THREE.RGBAFormat, THREE.HalfFloatType);
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  U.tKes.value = t;
}

const eksen = (a, b, ad, uz) => {
  const l = [];
  for (let x = a; x <= b; x += ad) {
    l.push(x);
  }
  let d = ad;
  let x = a;
  while (x > -uz) {
    d *= 1.35;
    x -= d;
    l.unshift(x);
  }
  d = ad;
  x = b;
  while (x < uz) {
    d *= 1.35;
    x += d;
    l.push(x);
  }
  return l;
};

export function zemin() {
  const X = eksen(-560, 280, 3.4, 1500);
  const Z = eksen(-310, 340, 3.4, 1500);
  const P = [];
  const R = [];
  const I = [];
  const c = new THREE.Color();
  const n = X.length;

  const yesil = new THREE.Color('#8fae63');
  const koyu = new THREE.Color('#6d9152');
  const kum = new THREE.Color('#d9c9a0');
  const tas = new THREE.Color('#cfc6b4');
  const dip = new THREE.Color('#5d8f8a');
  const yol = new THREE.Color('#6d6a69');

  for (const z of Z) {
    for (const x of X) {
      const k = kiyi(x, z);
      const h = yuk(x, z);
      P.push(x, k > 0 ? h - 0.25 : h, z);

      if (k < 0) {
        c.copy(kum).lerp(dip, ara(-k, 0, 25));
      } else {
        const [d] = k < 400 ? yolaUzak(x, z, true) : [99];
        c.copy(yesil)
          .lerp(koyu, 0.5 + 0.5 * Math.sin(x * 0.05 + Math.cos(z * 0.06) * 2))
          .lerp(tas, 0.45 * ara(k, 90, 8));
        if (d < 9) {
          c.lerp(yol, ara(d, 9, 5) * 0.85);
        }
      }

      R.push(c.r, c.g, c.b);
    }
  }

  for (let j = 0; j < Z.length - 1; j++) {
    for (let i = 0; i < n - 1; i++) {
      const a = j * n + i;
      I.push(a, a + n, a + 1, a + 1, a + n, a + n + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(R, 3));
  g.setAttribute('isik', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3), 1));
  g.setIndex(I);
  g.computeVertexNormals();

  const m = new THREE.Mesh(g, KESIK);
  m.receiveShadow = true;
  return m;
}

export function su() {
  const g = new THREE.PlaneGeometry(3400, 3400).rotateX(-Math.PI / 2);

  const m = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: U,
      vertexShader:
        'varying vec3 w; void main(){ vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }',
      fragmentShader: `
        precision highp float;
        varying vec3 w;
        uniform float uT,uGece,uSis,uVapurHiz;
        uniform vec3 uSu1,uSu2,uUfuk,uGok,uGunes,uGunesR;
        uniform vec4 uVapur;
        ${KES_BAS}
        float h(vec2 p) {
          return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);
        }
        float gu(vec2 p) {
          vec2 i=floor(p),f=fract(p);
          f=f*f*(3.-2.*f);
          return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);
        }
        float dal(vec2 p) {
          return gu(p*.16+uT*.22)+.55*gu(p*.37-uT*.31)+.28*gu(p*.9+uT*.5);
        }
        void main() {
          if(kesDeg(w.xz)>0.) discard;
          vec2 k=(w.xz-vec2(${DUNYA.x0}.,${DUNYA.z0}.))/vec2(${DUNYA.w}.,${DUNYA.h}.);
          float ky=(k.x<0.||k.y<0.||k.x>1.||k.y>1.)?-60.:texture2D(tKes,k).a;
          if(ky>5.) discard;
          if(!gl_FrontFacing) {
            float d=dal(w.xz*1.4);
            gl_FragColor=vec4(mix(vec3(.16,.55,.58),vec3(.75,.95,.9),smoothstep(1.05,1.35,d))*(1.-.6*uGece),1.);
#include <colorspace_fragment>
            return;
          }
          float mes=length(cameraPosition-w);
          float ink=1./(1.+mes*.006);
          float e=.6;
          float d0=dal(w.xz), dx=dal(w.xz+vec2(e,0.))-d0, dz=dal(w.xz+vec2(0.,e))-d0;
          vec3 n=normalize(vec3(-dx*.55*ink,1.,-dz*.55*ink));
          vec3 v=normalize(cameraPosition-w);
          float fr=pow(1.-max(dot(n,v),0.),4.);
          vec3 c=mix(uSu1,uSu2,smoothstep(0.,-34.,ky));
          c*=.93+.14*d0*ink;
          c=mix(c,mix(uUfuk,uGok,.35),fr*.72);
          vec3 r=reflect(-v,n);
          float gp=pow(max(dot(r,uGunes),0.),90.)*1.6+pow(max(dot(r,uGunes),0.),10.)*.30;
          c+=uGunesR*gp;
          float kop=sin(ky*1.05+uT*.9+gu(w.xz*.3)*4.);
          float yk=smoothstep(-7.,-.4,ky)*step(ky,1.);
          c=mix(c,vec3(1.)*mix(1.,.35,uGece),yk*smoothstep(.35,.9,kop)*.6);
          vec2 ge=w.xz-uVapur.xy;
          float il=dot(ge,uVapur.zw), ya=dot(ge,vec2(-uVapur.w,uVapur.z));
          float ar=-il-10.;
          float iz=smoothstep(2.4,.2,abs(abs(ya)-3.2-max(ar,0.)*.23)-.4)*exp(-max(ar,0.)*.022)*step(-16.,ar);
          float or=smoothstep(4.2,1.,abs(ya))*step(0.,ar-4.)*exp(-ar*.03);
          c=mix(c,vec3(1.)*mix(.98,.45,uGece),clamp((iz*.75+or*.6)*uVapurHiz*(.55+.6*gu(w.xz*.8+uT)),0.,.9));
          float s=1.-exp(-mes*mes*uSis*uSis);
          c=mix(c,uUfuk,s);
          gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
        }
      `,
    }),
  );

  m.renderOrder = -1;
  return m;
}

// Kesitte görünen toprak ve deniz: hattın arkasındaki duvar
export function duvarlar() {
  const grup = new THREE.Group();
  grup.userData.gor = [];

  const mal = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: U,
    vertexShader:
      'attribute vec2 aH; varying vec3 w; varying vec2 vH; varying float vS; attribute float aS; void main(){ w=position; vH=aH; vS=aS; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }',
    fragmentShader: `
      precision highp float;
      varying vec3 w;
      varying vec2 vH;
      varying float vS;
      uniform float uT,uGece,uGor;
      float h(vec2 p) {
        return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);
      }
      float gu(vec2 p) {
        vec2 i=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);
      }
      void main() {
        if(gu(w.xy*.9+w.z*.7)*.98+.01>uGor) discard;
        float y=w.y, ust=vH.x;
        vec3 c;
        if(y>ust&&ust<0.) {
          float d=-y/20.;
          c=mix(vec3(.10,.47,.52),vec3(.012,.13,.20),clamp(d,0.,1.));
          float is=gu(vec2(vS*.09+y*.05+uT*.10,uT*.06))*gu(vec2(vS*.23-y*.04,3.));
          c+=vec3(.20,.42,.38)*smoothstep(.22,.75,is)*(1.-d*.8);
          c=mix(c,vec3(.75,.95,.92),smoothstep(-.9,-.1,y+.35*sin(vS*.35+uT*1.6)));
          c*=1.-.45*uGece;
        }
        else {
          float d=ust-y+gu(vec2(vS*.05,1.))*3.;
          float t=gu(vec2(vS*.12,y*.8))*.5+gu(vec2(vS*.6,y*2.4))*.5;
          vec3 a=vec3(.20,.105,.055),b=vec3(.36,.20,.095),e=vec3(.27,.155,.105),f=vec3(.155,.095,.085);
          c=d<1.2?vec3(.12,.075,.04):d<5.?b:d<10.?a:d<17.?e:f;
          float cz=min(min(abs(d-5.),abs(d-10.)),abs(d-17.));
          c=mix(c,vec3(.50,.36,.20),smoothstep(.22,.06,cz)*.55);
          c*=.78+.42*t;
          vec2 q=vec2(vS*.42,y*.62);
          vec2 id=floor(q);
          float r=h(id);
          float ts=smoothstep(.34,.28,length((fract(q)-.5-(vec2(h(id+3.),h(id+9.))-.5)*.5)*vec2(1.,1.35))/(.35+r));
          c=mix(c,vec3(.52,.45,.36)*(.6+.5*h(id+5.)),ts*step(.87,r));
          if(ust<0.) c=mix(c,vec3(.55,.45,.28),smoothstep(1.6,.2,d)*.8);
        }
        gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
      }
    `,
  });

  for (const i of [2, 3, 5]) {
    const y = YOL[i];
    const yan = HATLAR[i].yan;
    const gor = { value: 0 };
    const mal2 = mal.clone();
    mal2.uniforms = { ...U, uGor: gor };
    grup.userData.gor.push(gor);
    let par = [];

    const kapat = () => {
      if (par.length > 2) {
        const P = [];
        const H = [];
        const S = [];
        const I = [];

        par.forEach(([x, z, s], k) => {
          const u = yuk(x, z);
          const t = Math.max(u, 0.02);
          P.push(x, t + 0.05, z, x, -58, z);
          H.push(u, 0, u, 0);
          S.push(s, s);
          if (k) {
            const a = (k - 1) * 2;
            I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
          }
        });

        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
        g.setAttribute('aH', new THREE.Float32BufferAttribute(H, 2));
        g.setAttribute('aS', new THREE.Float32BufferAttribute(S, 1));
        g.setIndex(I);
        const m = new THREE.Mesh(g, mal2);
        grup.add(m);
      }

      par = [];
    };

    const uzat = (k0, yon) => {
      const s = k0 * y.d;
      const d = y.yon(s);
      const L = Math.hypot(d[0], d[2]) || 1;
      const q = y.p[k0];
      const u = [];
      for (let e = 4; e <= 60; e += 4) {
        u.push([
          q[0] + (d[0] / L) * e * yon + (-d[2] / L) * 5 * yan,
          q[2] + (d[2] / L) * e * yon + (d[0] / L) * 5 * yan,
          s + e * yon,
        ]);
      }
      return yon < 0 ? u.reverse() : u;
    };

    y.p.forEach((q, k) => {
      if (y.tur[k] !== 'tunel') {
        if (par.length && y.tur[k - 1] === 'tunel') {
          par.push(...uzat(k - 1, 1));
        }
        return kapat();
      }
      if (!par.length) {
        par.push(...uzat(k, -1));
      }
      const s = k * y.d;
      const d = y.yon(s);
      const L = Math.hypot(d[0], d[2]) || 1;
      par.push([q[0] + (-d[2] / L) * 5 * yan, q[2] + (d[0] / L) * 5 * yan, s]);
      if (k === y.n) {
        par.push(...uzat(k, 1));
      }
    });

    kapat();
  }

  const dip = new THREE.Mesh(
    new THREE.PlaneGeometry(4200, 4200).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: '#4a312b', fog: false }),
  );
  dip.position.y = -57;
  grup.add(dip);

  return grup;
}

// Kameranın önünü kapatan binaları baştan ele
const bakis = [];

for (let u = 0; u < YOLSONU + 0.6; u += 0.035) {
  const g = goz(u);
  const h = hedef(u);
  bakis.push([g, h]);
}

const izg = new Map();

bakis.forEach((b, i) => {
  const [g, h] = b;
  const n = Math.ceil(Math.hypot(g[0] - h[0], g[2] - h[2]) / 12);
  const gor = new Set();
  for (let k = 0; k <= n; k++) {
    const x = Math.floor((g[0] + ((h[0] - g[0]) * k) / n) / 24);
    const z = Math.floor((g[2] + ((h[2] - g[2]) * k) / n) / 24);
    for (let a = -1; a <= 1; a++) {
      for (let c = -1; c <= 1; c++) {
        gor.add(`${x + a},${z + c}`);
      }
    }
  }
  gor.forEach((a) => {
    if (!izg.has(a)) {
      izg.set(a, []);
    }
    izg.get(a).push(i);
  });
});

export function kapatir(x, z, ust, r) {
  for (const i of izg.get(`${Math.floor(x / 24)},${Math.floor(z / 24)}`) ?? []) {
    const [g, h] = bakis[i];
    const dx = h[0] - g[0];
    const dz = h[2] - g[2];
    const L2 = dx * dx + dz * dz;
    const t = ((x - g[0]) * dx + (z - g[2]) * dz) / L2;
    if (t < -0.03 || t > 0.985) continue;
    const d = Math.hypot(x - g[0] - dx * t, z - g[2] - dz * t);
    const L = Math.sqrt(L2);
    const en = r + 3 + (1 - Math.abs(t - 0.55)) * L * 0.1;
    if (d < en && ust > g[1] + (h[1] - g[1]) * t - 1 - t * 6.5) return true;
  }

  return false;
}

const BOS = [
  [-96, -60, 20],
  [-160, -62, 20],
  [-506, -80, 17],
  [-455, 26, 17],
  [-124, 140, 16],
  [-126, 56, 10],
  [-88, -20, 26],
  [-90, -203, 14],
  [-138, 158, 15],
  [-196, 163, 24],
  [-148, 206, 13],
  [-168, 236, 14],
  [105, 22, 15],
  [150, 102, 15],
  [-154, 38, 9],
  [226, -112, 14],
  [-474, 48, 16],
  [-184, -214, 16],
  [196, 152, 14],
  [-176, 24, 9],
];

// Yalnız görüş çizgisinin kendisine giren cepheler
const keser = (x, z, ust, r, l = bakis) =>
  l.some(([g, h]) => {
    const dx = h[0] - g[0];
    const dz = h[2] - g[2];
    const t = ((x - g[0]) * dx + (z - g[2]) * dz) / (dx * dx + dz * dz);
    return (
      t > 0 &&
      t < 0.97 &&
      Math.hypot(x - g[0] - dx * t, z - g[2] - dz * t) < r &&
      ust > g[1] + (h[1] - g[1]) * t - 1.5
    );
  });

// telefonda kamera geride durur
const uzakBakis = [];
for (let u = 0; u < YOLSONU + 0.6; u += 0.07) {
  uzakBakis.push([goz(u, 1.5), hedef(u)]);
}
const gozde = (x, z, ust, r) =>
  bakis.some(([g]) => g[1] < ust + 4 && Math.abs(g[0] - x) < r + 7 && Math.abs(g[2] - z) < r + 7);
export const bosMu = (x, z, r) => !BOS.some(([a, b, c]) => Math.hypot(x - a, z - b) < c + r);

// Kesit çizgisinin tam üstünde bina durmasın
const kesitte = (x, z, r) =>
  [0, 1, 2].some((j) => {
    const o = kesit(j, x, z);
    return o > -5 - r && o < 3 + r;
  });

export function binalar() {
  const L = [];

  const duvar = [
    '#f3e3c8',
    '#eacfa6',
    '#f0b78e',
    '#e79a7c',
    '#f6ead9',
    '#d9b9a0',
    '#e8c25f',
    '#cfd8c6',
    '#b9cdd3',
    '#f2d0c4',
    '#dcd2c2',
    '#c98a6b',
  ];

  const cam = ['#8fb0c4', '#a9c0cb', '#6f8ea6', '#c5d2d6'];

  const koy = (x, z, w, d, h, ry, k) =>
    L.push({
      x,
      z,
      w,
      d,
      h,
      ry,
      k,
      y:
        Math.min(yuk(x, z), yuk(x + w / 2, z), yuk(x - w / 2, z), yuk(x, z + d / 2), yuk(x, z - d / 2)) - 0.6,
    });

  // İstiklal: iki yanı bitişik cepheler
  {
    const y = YOL[4];
    const caddede = bakis.slice(Math.round(BAS[4] / 0.035), Math.round((BAS[5] - 0.15) / 0.035));

    for (const yan of [1, -1]) {
      for (let s = 40; s < 128; s += 7.4) {
        const p = y.yer(s);
        const d = y.yon(s);
        const x = p[0] - d[2] * yan * 10.6;
        const z = p[2] + d[0] * yan * 10.6;
        const h = 12 + rs() * 6;
        if (
          (yan < 0 && s > 118) ||
          Math.hypot(x + 160, z + 62) < 16 ||
          kesitte(x, z, 1) ||
          gozde(x, z, p[1] + h - 1, -1) ||
          keser(x, z, p[1] + h + 1.5, 4.5, caddede)
        )
          continue;

        L.push({
          x,
          z,
          w: 7.3,
          d: 8,
          h,
          ry: Math.atan2(d[0], d[2]) + Math.PI / 2,
          k: 1,
          y: p[1] - 1,
          ist: 1,
        });
      }
    }
  }

  const it = (x0, x1, z0, z1, ad, uz) => {
    for (let x = x0; x < x1; x += ad) {
      for (let z = z0; z < z1; z += ad) {
        const a = x + (rs() - 0.5) * ad * 0.5;
        const b = z + (rs() - 0.5) * ad * 0.5;
        const k = kiyi(a, b);
        if (k < 6 || (uz && a > -575 && a < 295 && b > -325 && b < 355)) continue;

        let h;
        const lev = Math.exp(-((a + 215) ** 2 + (b + 262) ** 2) / 3200);
        const kule = (!uz && rs() < lev * 0.6) || (uz && rs() < 0.02);
        const w = kule ? 11 + rs() * 5 : 6.5 + rs() * 4;
        const d = kule ? 11 + rs() * 5 : 6.5 + rs() * 4;
        const tarihi = a < -80 && b > 118;
        const r = Math.max(w, d) * 0.62;

        if (
          rs() < 0.13 ||
          !bosMu(a, b, r) ||
          yolaUzak(a, b)[0] < 7.5 + r ||
          kesitte(a, b, r) ||
          gozde(a, b, yuk(a, b) + 8, r)
        )
          continue;

        const kot = yuk(a, b);
        const engel = (v) => kapatir(a, b, kot + v + 2.4, r);
        h = kule ? 34 + rs() * 52 : (tarihi ? 5 : 6) + rs() * (tarihi ? 5 : 9);
        if (engel(h)) {
          if (kule || uz) continue;
          h = 6.4;
          if (engel(h)) {
            h = 3.3;
            if (engel(h)) continue;
          }
        }
        if (!uz && keser(a, b, kot + h + 1.5, r + 1.5, uzakBakis)) continue;

        koy(
          a,
          b,
          w,
          d,
          h,
          Math.round(rs() * 3) * 0.12 + Math.sin(a * 0.013 + b * 0.011) * 0.7,
          kule ? 0 : rs() < 0.72 ? 1 : 2,
        );
      }
    }
  };

  it(-565, 285, -315, 345, 12.4, false);
  it(-1000, 760, -820, 800, 27, true);

  const kg = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const bm = new THREE.InstancedMesh(
    kg,
    yamala(new THREE.MeshLambertMaterial(), { kesik: 'butun', pencere: true }),
    L.length,
  );
  const o = new THREE.Object3D();
  const c = new THREE.Color();

  const ck = L.filter((b) => b.k === 1);
  const cg = new THREE.CylinderGeometry(0.42, 0.72, 1, 4, 1)
    .rotateY(Math.PI / 4)
    .translate(0, 0.5, 0)
    .toNonIndexed();
  cg.computeVertexNormals();

  cg.setAttribute(
    'color',
    new THREE.BufferAttribute(new Float32Array(cg.attributes.position.count * 3).fill(1), 3),
  );
  cg.setAttribute('isik', new THREE.BufferAttribute(new Float32Array(cg.attributes.position.count), 1));

  const cm = new THREE.InstancedMesh(cg, ORNEK, ck.length);
  let j = 0;
  const kir = ['#c5603c', '#b8522f', '#d17548', '#a84a2f'];

  L.forEach((b, i) => {
    o.position.set(b.x, b.y, b.z);
    o.rotation.set(0, b.ry, 0);
    o.scale.set(b.w, b.h, b.d);
    o.updateMatrix();
    bm.setMatrixAt(i, o.matrix);
    bm.setColorAt(
      i,
      c
        .set(b.k ? duvar[Math.floor(rs() * duvar.length)] : cam[Math.floor(rs() * cam.length)])
        .multiplyScalar(0.92 + rs() * 0.12),
    );
    if (b.k === 1) {
      o.position.y += b.h;
      o.scale.set(b.w * 1.09, 1.6 + rs() * 1.2, b.d * 1.09);
      o.updateMatrix();
      cm.setMatrixAt(j, o.matrix);
      cm.setColorAt(j++, c.set(kir[Math.floor(rs() * 4)]));
    }
  });

  for (const m of [bm, cm]) {
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    m.customDepthMaterial = golgeYama();
  }

  const g = new THREE.Group();
  g.add(bm, cm);
  g.userData.liste = L;
  return g;
}

export function agaclar(bina) {
  const doluluk = new Set(bina.map((b) => `${Math.round(b.x / 7)},${Math.round(b.z / 7)}`));
  const Y = [[], [], []];

  for (let n = 0; n < 15000 && Y.reduce((a, l) => a + l.length, 0) < 4200; n++) {
    const x = -560 + rs() * 840;
    const z = -310 + rs() * 650;
    const k = kiyi(x, z);

    if (
      k < 3 ||
      doluluk.has(`${Math.round(x / 7)},${Math.round(z / 7)}`) ||
      yolaUzak(x, z)[0] < 9.5 ||
      !bosMu(x, z, -4) ||
      kesitte(x, z, 1) ||
      kapatir(x, z, yuk(x, z) + 3.4, 1) ||
      keser(x, z, yuk(x, z) + 6.5, 4, uzakBakis)
    )
      continue;

    const e = (k < 70 && x < -70 && z < 40) || x > 80 ? 0.32 : 0.1;
    const r = rs();
    Y[r < e ? 2 : r < 0.72 ? 0 : 1].push([x, yuk(x, z) - 0.1, z, 0.75 + rs() * 0.75]);
  }

  const g = new THREE.Group();
  const o = new THREE.Object3D();
  const c = new THREE.Color();

  const kal = [
    new Kalip()
      .silindir('#6b4a33', 0, 0.8, 0, 0.18, 0.26, 1.8, {}, 6)
      .top('#5f9148', 0, 2.8, 0, 1.6, 1.5, 1.6)
      .top('#6fa253', 0.6, 3.4, 0.4, 1.1),
    new Kalip()
      .silindir('#5b4030', 0, 0.6, 0, 0.18, 0.24, 1.2, {}, 6)
      .koni('#3f6e4a', 0, 3.6, 0, 1.0, 5.6, {}, 9),
    new Kalip()
      .silindir('#6b4a41', 0, 0.8, 0, 0.16, 0.24, 1.8, {}, 6)
      .top('#e26ba4', 0, 2.6, 0, 1.5, 1.25, 1.5)
      .top('#f08cbc', -0.6, 3.1, 0.5, 1.0),
  ];

  const mal = yamala(new THREE.MeshLambertMaterial({ vertexColors: true }), {
    isik: true,
    kesik: 'butun',
    sallan: true,
  });

  kal.forEach((k, i) => {
    const m = new THREE.InstancedMesh(k.bitir(), mal, Y[i].length);
    Y[i].forEach(([x, y, z, s], j) => {
      o.position.set(x, y, z);
      o.scale.setScalar(s);
      o.rotation.y = rs() * 6;
      o.updateMatrix();
      m.setMatrixAt(j, o.matrix);
      m.setColorAt(j, c.setScalar(0.85 + rs() * 0.25));
    });
    m.castShadow = true;
    m.receiveShadow = true;
    m.frustumCulled = false;
    m.customDepthMaterial = golgeYama();
    g.add(m);
  });

  return g;
}
