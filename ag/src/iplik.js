// İplik çizimi: sahnedeki bütün eğriler tek bir ağ olarak çizilir
import * as THREE from 'three';

// Bütün site tek bir iplik yığını. Her iplik 4 noktadan geçen bir eğri; bölümler arasında
// aynı iplikler yeni yerlerine süzülür. Durumlar float dokularda, hareket ekran kartında.
const GEN = 60; // bir satırdaki iplik
export const HUCRE = 5; // 4 nokta (xyz + kalınlık) + 1 renk

export class Durum {
  constructor(n) {
    this.n = n;
    const h = Math.ceil(n / GEN);
    this.v = new Float32Array(GEN * HUCRE * h * 4); // ekrandaki
    this.h = new Float32Array(this.v.length); // varılacak yer
    this.kalan = 0;
    this.doku = new THREE.DataTexture(this.v, GEN * HUCRE, h, THREE.RGBAFormat, THREE.FloatType);
    this.doku.needsUpdate = true;
  }

  // p: [x,y,z, x,y,z, x,y,z, x,y,z], w: kalınlık ya da [baş, son], r: [r,g,b], o: görünürlük
  koy(i, p, w, r, o = 1) {
    const k = i * HUCRE * 4;
    const v = this.h;
    const dort = w.length === 4;
    const w0 = w.length ? w[0] : w;
    const w1 = w.length ? w[1] : w;
    for (let j = 0; j < 4; j++) {
      v[k + j * 4] = p[j * 3];
      v[k + j * 4 + 1] = p[j * 3 + 1];
      v[k + j * 4 + 2] = p[j * 3 + 2];
      v[k + j * 4 + 3] = dort ? w[j] : w0 + (w1 - w0) * (j / 3);
    }
    v[k + 16] = r[0];
    v[k + 17] = r[1];
    v[k + 18] = r[2];
    v[k + 19] = o;
  }

  bos(i, x = 0, y = 0, z = 0) {
    this.koy(i, [x, y, z, x, y, z, x, y, z, x, y, z], 0, [0, 0, 0], 0);
  }

  // Hemen yerleş ya da ipleri yeni yerlerine süzdür
  yerles() {
    this.v.set(this.h);
    this.kalan = 0;
    this.doku.needsUpdate = true;
  }

  suzul() {
    this.kalan = 1.6;
  }

  akit(dt) {
    if (this.kalan <= 0) return;
    this.kalan -= dt;
    if (this.kalan <= 0) {
      this.yerles();
      return;
    }
    const k = 1 - Math.exp(-dt * 6);
    const { v, h } = this;
    for (let i = 0; i < v.length; i++) {
      v[i] += (h[i] - v[i]) * k;
    }
    this.doku.needsUpdate = true;
  }
}

const vert = /* glsl */ `
  precision highp float;
  precision highp sampler2D;
  uniform sampler2D tA, tB;
  uniform float uK, uT, uSav, uNefes, uPx, uTel;
  uniform vec2 uFare;
  uniform float uEn, uKuyruk, uIt;
  in float aU;
  in float aS;
  out vec3 vR;
  out float vS, vU, vW, vO, vZ;
  out vec3 vN, vB, vG;
  float has(float n) {
    return fract(sin(n*12.9898)*43758.5453);
  }
  vec4 al(sampler2D t, int j, int i) {
    return texelFetch(t, ivec2((i%${GEN})*${HUCRE}+j, i/${GEN}), 0);
  }
  void main() {
    int i = gl_InstanceID;
    float fi = float(i);
    float g = has(fi+.5)*.45;
    float k = smoothstep(g,g+.55,uK);
    float hava = sin(k*3.14159);
    vec4 p[4];
    for(int j=0;j<4;j++) {
      vec4 a = al(tA,j,i), b = al(tB,j,i);
      p[j] = mix(a,b,k);
      vec3 r = vec3(has(fi*1.7+float(j)*31.),has(fi*2.3+float(j)*17.),has(fi*3.1+float(j)*7.))-.5;
      p[j].xyz += r*hava*uSav + sin(uT*(.5+r.x)+r*40.)*uNefes*(j==0||j==3?.35:1.);
    }
    vec4 ra = al(tA,4,i), rb = al(tB,4,i);
    vR = mix(ra.rgb,rb.rgb,k);
    vO = mix(ra.a,rb.a,k);
    // 4 noktadan geçen eğri (Lagrange)
    float u = aU;
    float a0=-4.5*(u-1./3.)*(u-2./3.)*(u-1.), a1=13.5*u*(u-2./3.)*(u-1.), a2=-13.5*u*(u-1./3.)*(u-1.), a3=4.5*u*(u-1./3.)*(u-2./3.);
    vec4 q = p[0]*a0+p[1]*a1+p[2]*a2+p[3]*a3;
    float e=.01, w=u+e;
    vec4 q2 = p[0]*(-4.5*(w-1./3.)*(w-2./3.)*(w-1.))+p[1]*(13.5*w*(w-2./3.)*(w-1.))+p[2]*(-13.5*w*(w-1./3.)*(w-1.))+p[3]*(4.5*w*(w-1./3.)*(w-2./3.));
    vec4 mv = modelViewMatrix*vec4(q.xyz,1.), mv2 = modelViewMatrix*vec4(q2.xyz,1.);
    vO *= mix(1., .035+.965*pow(u,6.), uKuyruk);
    // Fare iplikleri iter, sonra titreşir
    vec4 ek = projectionMatrix*mv;
    vec2 s = ek.xy/ek.w;
    vec2 d = (s-uFare)*vec2(uEn,1.);
    float yk = exp(-dot(d,d)*26.);
    float orta = 4.*u*(1.-u);
    vec2 it = d*yk*uIt*-mv.z*(.32+uTel*orta*.3*sin(uT*34.+fi));
    mv.xy += it;
    mv2.xy += it;
    vec3 T = mv2.xyz-mv.xyz;
    float TL = length(T);
    T = TL>1e-6 ? T/TL : vec3(1.,0.,0.);
    vec3 V = normalize(-mv.xyz);
    vec3 S = cross(T,V);
    S = length(S)>.05 ? normalize(S) : normalize(vec3(-T.y,T.x,1e-3));
    float kal = max(q.w,0.);
    float enAz = -mv.z*uPx*.55;            // yarım pikselden ince çizme
    float ciz = kal>1e-5 ? max(kal,enAz) : 0.;
    vO *= kal>1e-5 ? min(1.,kal/enAz) : 0.;
    // İplik kameraya dik bakıyorsa ucu yuvarlak dursun
    mv.xyz += S*aS*ciz;
    vS = aS;
    vN = V;
    vB = S;
    vG = T;
    vZ = -mv.z;
    vU = u*max(length(p[1].xyz-p[0].xyz)+length(p[2].xyz-p[1].xyz)+length(p[3].xyz-p[2].xyz),.001)/max(kal,1e-4);
    vW = kal/(-mv.z*uPx);
    gl_Position = projectionMatrix*mv;
    if(vO<.004) gl_Position = vec4(2.,2.,2.,1.);
  }
`;

const frag = /* glsl */ `
  precision highp float;
  uniform vec3 uZemin;
  uniform vec2 uSis;
  uniform float uGolge;
  in vec3 vR;
  in float vS, vU, vW, vO, vZ;
  in vec3 vN, vB, vG;
  out vec4 renk;
  void main() {
    float s = clamp(vS,-1.,1.), y = sqrt(1.-s*s*.96);
    vec3 n = normalize(vB*s+vN*y);
    // Bükümlü iplik: çapraz oluklar
    float ayr = smoothstep(1.6,4.,vW);
    float bk = fract(vU*.36+asin(s)*.42);
    float oluk = smoothstep(0.,.22,bk)*smoothstep(1.,.62,bk);
    float lif = sin(vU*5.1+s*9.)*.5+.5;
    n = normalize(n+vG*(bk-.45)*.9*ayr);
    float is = dot(n,normalize(vec3(-.45,.75,.62)))*.5+.5;
    float par = mix(.62,1.2,is*is);
    par *= mix(1.,mix(.55,1.06,oluk)*(.93+.12*lif),ayr);
    par *= mix(1.,smoothstep(1.02,.45,abs(s))*.55+.5,uGolge);
    // Gölge gri değil, iplik renginin koyusu
    vec3 c = vR*mix(pow(vec3(max(par,0.)),vec3(.62,1.,1.12)),vec3(par),step(1.,par));
    float sis = smoothstep(uSis.x,uSis.y,vZ);
    renk = vec4(mix(uZemin,c,vO*(1.-sis)),1.);
  }
`;

export class Iplikler {
  constructor(n, parca = 34) {
    this.n = n;
    const g = new THREE.InstancedBufferGeometry();
    const u = [];
    const s = [];
    const ix = [];
    for (let i = 0; i <= parca; i++) {
      u.push(i / parca, i / parca);
      s.push(-1, 1);
    }
    for (let i = 0; i < parca; i++) {
      const k = i * 2;
      ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
    g.setAttribute('aU', new THREE.Float32BufferAttribute(u, 1));
    g.setAttribute('aS', new THREE.Float32BufferAttribute(s, 1));
    g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(u.length * 3), 3));
    g.setIndex(ix);
    g.instanceCount = n;

    this.u = {
      tA: { value: null },
      tB: { value: null },
      uK: { value: 0 },
      uT: { value: 0 },
      uSav: { value: 1.2 },
      uNefes: { value: 0.02 },
      uPx: { value: 0.001 },
      uFare: { value: new THREE.Vector2(9, 9) },
      uEn: { value: 1 },
      uTel: { value: 0 },
      uKuyruk: { value: 0 },
      uIt: { value: 1 },
      uZemin: { value: new THREE.Color() },
      uSis: { value: new THREE.Vector2(50, 60) },
      uGolge: { value: 1 },
    };

    this.mesh = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        glslVersion: THREE.GLSL3,
        uniforms: this.u,
        vertexShader: vert,
        fragmentShader: frag,
        side: THREE.DoubleSide,
      }),
    );

    this.mesh.frustumCulled = false;
  }
}

export const hex = (h) => new THREE.Color(h).toArray();
