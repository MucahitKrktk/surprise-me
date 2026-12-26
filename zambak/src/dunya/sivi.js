// Küçük bir sıvı benzetimi: hız, basınç ve içine karışan süt
import * as THREE from 'three';
import { Perde } from '../temel.js';

const AKIT = /* glsl */ `
  uniform sampler2D tHiz, tNe, tSut;
  uniform float uDt, uEn, uSon, uKay, uKuv;
  varying vec2 vUv;
  void main() {
    vec2 v = texture2D(tHiz, vUv).xy;
    vec4 c = texture2D(tNe, vUv - uDt * v / vec2(uEn, 1.)) * uSon;
    // Kaynağın üstündeki süt göğe, altındaki yere gider
    float s = texture2D(tSut, vUv).x;
    float y = vUv.y - .5 - uKay;
    c.y += uKuv * uDt * min(s, 1.2) * (y > 0. ? .8 : -.65);
    c.x += uKuv * uDt * min(s, 1.2) * (y > .12 ? .42 : 0.);
    gl_FragColor = c;
  }
`;
const EKLE = /* glsl */ `
  uniform sampler2D tNe;
  uniform float uEn, uR;
  uniform vec2 uYer;
  uniform vec3 uKat;
  varying vec2 vUv;
  void main() {
    vec2 d = (vUv - .5) * vec2(uEn, 1.) - uYer;
    gl_FragColor = texture2D(tNe, vUv) + vec4(uKat * exp(-dot(d, d) / uR), 0.);
  }
`;
const KOMSU = /* glsl */ `
  uniform vec2 uPx;
  varying vec2 vUv;
  #define L(t) texture2D(t, vUv - vec2(uPx.x, 0.))
  #define R(t) texture2D(t, vUv + vec2(uPx.x, 0.))
  #define B(t) texture2D(t, vUv - vec2(0., uPx.y))
  #define T(t) texture2D(t, vUv + vec2(0., uPx.y))
`;
const IRAK = `${KOMSU} uniform sampler2D tHiz; void main() { gl_FragColor = vec4(.5 * (R(tHiz).x - L(tHiz).x + T(tHiz).y - B(tHiz).y)); }`;
const BASINC = `${KOMSU} uniform sampler2D tBas, tIrak; void main() { gl_FragColor = vec4((L(tBas).x + R(tBas).x + B(tBas).x + T(tBas).x - texture2D(tIrak, vUv).x) * .25); }`;
const DUZELT = `${KOMSU} uniform sampler2D tBas, tHiz; void main() { gl_FragColor = vec4(texture2D(tHiz, vUv).xy - .5 * vec2(R(tBas).x - L(tBas).x, T(tBas).x - B(tBas).x), 0., 1.); }`;

export class Sivi {
  constructor() {
    const rt = () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
    this.hiz = [rt(), rt()];
    this.bas = [rt(), rt()];
    this.sut = [rt(), rt()];
    this.irak = rt();
    const px = new THREE.Vector2();
    this.akit = new Perde(AKIT, {
      tHiz: null,
      tNe: null,
      tSut: null,
      uDt: 0,
      uEn: 1,
      uSon: 1,
      uKay: 0,
      uKuv: 0,
    });
    this.ekle = new Perde(EKLE, {
      tNe: null,
      uEn: 1,
      uR: 1,
      uYer: new THREE.Vector2(),
      uKat: new THREE.Vector3(),
    });
    this.p1 = new Perde(IRAK, { uPx: px, tHiz: null });
    this.p2 = new Perde(BASINC, { uPx: px, tBas: null, tIrak: this.irak.texture });
    this.p3 = new Perde(DUZELT, { uPx: px, tBas: null, tHiz: null });
    this.px = px;
    this.sira = [];
  }

  boyut(en) {
    const h = 160;
    const w = Math.round(h * en);
    for (const t of [...this.hiz, ...this.bas, this.irak]) {
      t.setSize(w, h);
    }
    for (const t of this.sut) {
      t.setSize(Math.round(480 * en), 480);
    }
    this.px.set(1 / w, 1 / h);
    this.akit.u.uEn.value = this.ekle.u.uEn.value = en;
  }

  at(ne, yer, r, kat) {
    this.sira.push([ne, yer, r, kat]);
  }

  cevir(p, cift, r) {
    p.ciz(r, cift[1]);
    cift.reverse();
  }

  adim(r, dt, kay) {
    const a = this.akit.u;
    const e = this.ekle.u;
    for (const [ne, yer, R, kat] of this.sira) {
      e.tNe.value = this[ne][0].texture;
      e.uR.value = R;
      e.uYer.value.set(...yer);
      e.uKat.value.set(...kat);
      this.cevir(this.ekle, this[ne], r);
    }
    this.sira.length = 0;
    a.uDt.value = dt;
    a.uKay.value = kay;
    a.tHiz.value = a.tNe.value = this.hiz[0].texture;
    a.tSut.value = this.sut[0].texture;
    a.uSon.value = Math.exp(-dt * 0.55);
    a.uKuv.value = 1;
    this.cevir(this.akit, this.hiz, r);
    this.p1.u.tHiz.value = this.hiz[0].texture;
    this.p1.ciz(r, this.irak);
    for (let i = 0; i < 18; i++) {
      this.p2.u.tBas.value = this.bas[0].texture;
      this.cevir(this.p2, this.bas, r);
    }
    this.p3.u.tBas.value = this.bas[0].texture;
    this.p3.u.tHiz.value = this.hiz[0].texture;
    this.cevir(this.p3, this.hiz, r);
    a.tHiz.value = this.hiz[0].texture;
    a.tNe.value = this.sut[0].texture;
    a.uSon.value = Math.exp(-dt * 0.3);
    a.uKuv.value = 0;
    this.cevir(this.akit, this.sut, r);
  }
}
