// Bütün dünyaların paylaştığı araçlar
import * as THREE from 'three';

export const GURULTU = /* glsl */ `
  float has2(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  vec2 has22(vec2 p) {
    return vec2(has2(p), has2(p + 37.7));
  }
  float gur(vec2 x) {
    vec2 i = floor(x), f = fract(x);
    f = f * f * (3. - 2. * f);
    return mix(mix(has2(i), has2(i + vec2(1, 0)), f.x), mix(has2(i + vec2(0, 1)), has2(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) {
    float a = .5, s = 0.;
    for (int i = 0; i < 5; i++) {
      s += a * gur(p);
      p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.1;
      a *= .5;
    }
    return s;
  }
`;

export const EKRAN = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';

export const renk = (h) => new THREE.Color(h);
export const birim = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: v }]));

export function tuval(w, h, ciz) {
  const t = document.createElement('canvas');
  t.width = Math.max(2, Math.round(w));
  t.height = Math.max(2, Math.round(h));
  ciz(t.getContext('2d'), t.width, t.height);
  return t;
}

export function doku(t, { ham = false } = {}) {
  const d = new THREE.CanvasTexture(t);
  d.colorSpace = ham ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  d.anisotropy = 4;
  return d;
}

// Tam ekran tek parça: post işlem ve düz resim dünyaları için
export class Perde {
  constructor(frag, uniforms) {
    this.mat = new THREE.ShaderMaterial({
      vertexShader: EKRAN,
      fragmentShader: frag,
      uniforms: birim(uniforms),
      depthTest: false,
      depthWrite: false,
      blending: THREE.NoBlending,
    });
    this.u = this.mat.uniforms;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat);
    m.frustumCulled = false;
    this.sahne = new THREE.Scene().add(m);
    this.kamera = new THREE.Camera();
  }

  ciz(r, hedef) {
    r.setRenderTarget(hedef);
    r.render(this.sahne, this.kamera);
  }
}

export class Dunya {
  constructor({ fov = 35, yakin = 0.1, uzak = 200, zemin = '#ffffff' } = {}) {
    this.sahne = new THREE.Scene();
    this.sahne.background = renk(zemin);
    this.kamera = new THREE.PerspectiveCamera(fov, 1, yakin, uzak);
    this.fov = fov;
    this.isin = new THREE.Raycaster();
    this._f = new THREE.Vector2();
  }

  boyut(w, h, pw, ph) {
    Object.assign(this, { w, h, pw, ph });
    this.en = w / h;
    this.dik = this.en < 0.9;
    // Dar ekranda sahne taşmasın diye görüş açısı genişler
    const dar = Math.max(1, Math.min(1.9, 1.25 / this.en));
    this.kamera.aspect = this.en;
    this.kamera.fov = (2 * Math.atan(Math.tan((this.fov * Math.PI) / 360) * dar) * 180) / Math.PI;
    this.kamera.updateProjectionMatrix();
  }

  kare() {}

  ciz(r, hedef) {
    r.setRenderTarget(hedef);
    r.render(this.sahne, this.kamera);
  }

  bak(x, y, z, hx, hy, hz) {
    this.kamera.position.set(x, y, z);
    this.kamera.lookAt(hx, hy, hz);
  }

  // Yazının olmadığı tarafa çekil
  yerles(s, dx = 0.16, dy = 0.15, k = 1) {
    const x = this.dik ? 0 : -s.yan * dx * k;
    const y = this.dik ? dy * k : 0;
    this.kamera.setViewOffset(this.w, this.h, -x * this.w, -y * this.h, this.w, this.h);
  }

  // Bir noktanın ekrandaki yeri (-1..1)
  ekran(v) {
    this.kamera.updateMatrixWorld();
    const q = v.clone().project(this.kamera);
    return [q.x, q.y];
  }

  isinla(x, y) {
    this.isin.setFromCamera(this._f.set(x, y), this.kamera);
    return this.isin;
  }

  dokun() {
    return null;
  }

  ustunde() {
    return true;
  }
}
