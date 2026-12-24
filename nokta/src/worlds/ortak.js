// Bütün dünyaların paylaştığı araçlar
import * as THREE from 'three';

export const GURULTU = /* glsl */ `
  float has1(float n) {
    return fract(sin(n)*43758.5453);
  }
  float has2(vec2 p) {
    return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);
  }
  float has3(vec3 p) {
    p=fract(p*.3183099+.1);
    p*=17.;
    return fract(p.x*p.y*p.z*(p.x+p.y+p.z));
  }
  float gur2(vec2 x) {
    vec2 i=floor(x),f=fract(x);
    f=f*f*(3.-2.*f);
    return mix(mix(has2(i),has2(i+vec2(1,0)),f.x),mix(has2(i+vec2(0,1)),has2(i+vec2(1,1)),f.x),f.y);
  }
  float gur3(vec3 x) {
    vec3 i=floor(x),f=fract(x);
    f=f*f*(3.-2.*f);
    return mix(mix(mix(has3(i),has3(i+vec3(1,0,0)),f.x),mix(has3(i+vec3(0,1,0)),has3(i+vec3(1,1,0)),f.x),f.y),
    mix(mix(has3(i+vec3(0,0,1)),has3(i+vec3(1,0,1)),f.x),mix(has3(i+vec3(0,1,1)),has3(i+vec3(1,1,1)),f.x),f.y),f.z);
  }
  float fbm2(vec2 p) {
    float a=.5,s=0.;
    for(int i=0;i<4;i++) {
      s+=a*gur2(p);
      p=p*2.03+7.1;
      a*=.5;
    }
    return s;
  }
`;

// Dünyaların ortak iskeleti: sahne, kamera, kaydırma payı ve ekrandaki nokta hesabı.
export class Dunya {
  constructor({
    fov = 45,
    ton = 1,
    kenar = '#ffffff',
    yakin = 0.05,
    uzak = 200,
    olcek = 1,
    dalga = 0.04,
  } = {}) {
    this.sahne = new THREE.Scene();
    this.kamera = new THREE.PerspectiveCamera(fov, 1, yakin, uzak);
    this.fov = fov;
    this.ton = ton;
    this.kenar = new THREE.Color(kenar).convertLinearToSRGB();
    this.olcek = olcek;
    this.dalga = dalga;
    this.kayma = new THREE.Vector2();
    this.w = this.h = 1;
    this._v = new THREE.Vector3();
  }

  boyutla(w, h) {
    this.w = w;
    this.h = h;
    this.en = w / h;
    // Dar ekranda sahne taşmasın diye görüş açısını genişlet.
    this.kamera.fov = this.en < 1 ? Math.min(78, this.fov * (1 + (1 - this.en) * 0.75)) : this.fov;
    this.kamera.aspect = this.en;
    this.kamera.updateProjectionMatrix();
  }

  // Metin bir yandayken sahneyi öbür yana iter (ekran oranı cinsinden).
  kaydir(x, y) {
    this.kayma.set(x, y);
    this.kamera.setViewOffset(this.w, this.h, -x * this.w, y * this.h, this.w, this.h);
  }

  noktaEkranda(konum, yaricap) {
    this.kamera.updateMatrixWorld();
    const v = this._v.copy(konum).applyMatrix4(this.kamera.matrixWorldInverse);
    const uzaklik = Math.max(0.01, -v.z);
    v.applyMatrix4(this.kamera.projectionMatrix);
    const r = yaricap / uzaklik / (2 * Math.tan(THREE.MathUtils.degToRad(this.kamera.fov / 2)));
    return { x: (v.x / 2) * this.en, y: v.y / 2, r };
  }

  kapi() {
    return { x: 0, y: 0, r: 0.05 };
  }

  ciz(renderer, hedef) {
    renderer.setRenderTarget(hedef);
    renderer.render(this.sahne, this.kamera);
  }
}

export function rastgele(tohum) {
  let a = tohum >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
