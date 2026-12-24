// Bütün dünyaların paylaştığı araçlar
import * as THREE from 'three';

export const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export const ara = (x, a, b) => {
  const t = kis((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export const duz = (x, a, b) => kis((x - a) / (b - a));

export const GURULTU = /* glsl */ `
  float h11(float n) {
    return fract(sin(n*127.1)*43758.5453);
  }
  float h21(vec2 p) {
    return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);
  }
  float gu(vec2 p) {
    vec2 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);
  }
  float fbm(vec2 p) {
    float a=.5,s=0.;
    for(int i=0;i<5;i++) {
      s+=a*gu(p);
      p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;
      a*=.5;
    }
    return s;
  }
  vec3 srgb(vec3 c) {
    c=max(c,0.);
    return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
  }
  vec3 dogru(vec3 c) {
    return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));
  }
  vec3 film(vec3 x) {
    return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);
  }
`;

// Tek üçgen: ortadan geçen dikiş çizgisi olmasın
const ucgen = new THREE.BufferGeometry();

ucgen.setAttribute(
  'position',
  new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3),
);

ucgen.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
const V = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';

// Ekranı kaplayan tek gölgelendirici. q: yükseklik birimi, orijin ortada, y yukarı.
export class Tam {
  constructor(kod, uniforms, { saydam = false } = {}) {
    this.u = {
      uEn: { value: 1 },
      uT: { value: 0 },
      uKay: { value: new THREE.Vector2() },
      uFare: { value: new THREE.Vector2() },
      uPx: { value: 0.001 },
      ...uniforms,
    };
    this.sahne = new THREE.Scene();
    this.kam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    this.m = new THREE.Mesh(
      ucgen,
      new THREE.ShaderMaterial({
        uniforms: this.u,
        vertexShader: V,
        fragmentShader: `
          precision highp float;
          varying vec2 v;
          uniform float uEn,uT,uPx;
          uniform vec2 uKay,uFare;
          \n${GURULTU}\n${kod}
        `,
        depthTest: false,
        depthWrite: false,
        transparent: saydam,
      }),
    );

    this.m.frustumCulled = false;
    this.m.renderOrder = -10;
    this.sahne.add(this.m);
  }

  ortak(b) {
    const u = this.u;
    u.uEn.value = b.en;
    u.uT.value = b.t;
    u.uKay.value.set(b.kay.x, b.kay.y);
    u.uFare.value.set(b.fare.x, b.fare.y);
    u.uPx.value = 1 / b.pxH;
  }
}
