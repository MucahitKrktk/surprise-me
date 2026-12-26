// Dünyadan dünyaya geçişler: gravür, dikiş, toprak, filiz, yaklaş, uzaklaş, harf, yıldız, damla
import * as THREE from 'three';
import { GURULTU, Perde } from './temel.js';

export const HUCRE = 84; // dikiş ve harf ızgarasında ekran boyunca satır sayısı

// Tonu çizgi kalınlığına çeviren gravür. Çizgiler yüzeyin tonuyla kıvrılır
export const GRAVUR = /* glsl */ `
  float cizgi(float x, float kal) {
    float d = abs(fract(x) - .5) * 2.;
    float w = fwidth(x) * 2.;
    return smoothstep(kal + w, kal - w, 1. - d);
  }
  float gravur(vec2 q, float ton, float titre) {
    float k = 1. - ton;
    float a = q.y * 74. + sin(q.x * 9.) * .5 + ton * 3.2 + titre;
    float m = cizgi(a, clamp(k * 1.25 - .12, 0., .97)) * step(.1, k);
    float b = (q.x * .8 + q.y * .6) * 74. - ton * 2.6 + titre;
    m = max(m, cizgi(b, clamp(k * 1.7 - .86, 0., .92)) * step(.55, k));
    float c = (q.x * .75 - q.y * .66) * 84. + titre;
    return max(m, cizgi(c, clamp(k * 2.2 - 1.5, 0., .9)) * step(.72, k));
  }
`;

export const HARF = /* glsl */ `
  uniform sampler2D tHarf;
  // g: hücre, f: hücre içi yer, dolu: mürekkep miktarı
  float harf(vec2 g, vec2 f, float dolu, float tohum) {
    float h = floor(has2(g + tohum) * 4.);
    float s = mix(.35, 1.3, sqrt(clamp(dolu, 0., 1.)));
    vec2 q = (f - .5) / s + .5;
    if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.) return 0.;
    float d = texture2D(tHarf, vec2((h + q.x) / 4., q.y)).r;
    return d * smoothstep(.02, .16, dolu);
  }
`;

const BAS = /* glsl */ `
  uniform sampler2D tA, tB;
  uniform float uM, uEn, uT;
  uniform vec2 uC;
  varying vec2 vUv;
  ${GURULTU}
  float lum(vec3 c) { return sqrt(dot(max(c, 0.), vec3(.25, .65, .1))); }
  // Ekranın dışına taşan yer aynalanır
  vec3 al(sampler2D t, vec2 q) { return texture2D(t, 1. - abs(1. - mod(q / vec2(uEn, 1.) + .5, 2.))).rgb; }
  vec4 son(vec3 c) { return vec4(c, 1.); }
`;

const TUR = {
  gravur: /* glsl */ `
    ${GRAVUR}
    void main() {
      vec2 q = (vUv - .5) * vec2(uEn, 1.);
      vec3 a = al(tA, q), b = al(tB, q);
      float s = length(q - uC * .5 * vec2(uEn, 1.)) * .55 + (fbm(q * 3.) - .5) * .5;
      float g = smoothstep(s - .12, s + .04, uM * 2.3 - .25);
      vec3 y = a;
      for (int i = 0; i < 12; i++) {
        float k = float(i) * 2.4;
        y += al(tA, q + vec2(cos(k), sin(k)) * .0022 * sqrt(float(i) + 1.));
      }
      float ton = smoothstep(.12, .72, lum(y / 13.));
      vec3 kagit = vec3(.84, .745, .565) * (.95 + .08 * fbm(q * 30.));
      vec3 c = mix(kagit, vec3(.023, .010, .005), gravur(q, ton, 0.));
      c = mix(a, c, g);
      gl_FragColor = son(mix(c, b, smoothstep(.55, .95, uM)));
    }
  `,
  dikis: /* glsl */ `
    void main() {
      vec2 q = (vUv - .5) * vec2(uEn, 1.);
      vec2 g = floor(q * ${HUCRE}.);
      vec2 f = fract(q * ${HUCRE}.) - .5;
      vec2 o = (g + .5) / ${HUCRE}.;
      // İğne yılan gibi satır satır ilerler
      float satir = .5 - o.y;
      float yon = mod(g.y, 2.) < 1. ? o.x : -o.x;
      float s = (satir + (yon / uEn + .5) / 9.) / 1.12;
      s = mix(s, has2(g), .16);
      float k = smoothstep(s, s + .05, uM * 1.1);
      float d = min(abs(f.x - f.y), abs(f.x + f.y));
      vec3 a = al(tA, q);
      float ip = smoothstep(.34, .2, d);
      vec3 c = mix(a, mix(al(tA, o) * .5, al(tB, o) * 1.25, ip), smoothstep(0., .5, k));
      gl_FragColor = son(mix(c, al(tB, q), smoothstep(.5, 1., k)));
    }
  `,
  toprak: /* glsl */ `
    void main() {
      vec2 q = (vUv - .5) * vec2(uEn, 1.);
      float m = uM * uM * (3. - 2. * uM);
      float y = -.5 + m * 1.16;
      float kenar = y + (fbm(vec2(q.x * 3., 2.)) - .5) * .1 + (gur(vec2(q.x * 46., 5.)) - .5) * .022;
      vec3 a = al(tA, q - vec2(0., m * 1.02));
      // Kumaşın alt kenarından sarkan iplikler
      float t = q.x * 120.;
      float ip = smoothstep(.5, .2, abs(fract(t + sin(q.y * 30. + floor(t)) * .15) - .5)) * step(q.y, kenar + .02 + .07 * has2(vec2(floor(t), 1.)));
      vec3 b = al(tB, q + vec2(0., (1. - m) * .35));
      float ust = kenar - q.y;
      b *= mix(.45, 1., smoothstep(0., .09, ust));
      vec3 c = q.y < kenar ? b : a * mix(.55, 1., smoothstep(0., .08, -ust));
      gl_FragColor = son(c);
    }
  `,
  filiz: /* glsl */ `
    void main() {
      vec2 q = (vUv - .5) * vec2(uEn, 1.);
      float m = uM * uM * (3. - 2. * uM);
      float s = q.y - (.75 - m * 1.5) + (fbm(q * 2. + 3.) - .5) * .2;
      gl_FragColor = son(mix(al(tA, q + vec2(0., m * .25)), al(tB, q - vec2(0., (1. - m) * .18)), smoothstep(-.28, .28, s)));
    }
  `,
  yaklas: /* glsl */ `
    void main() {
      vec2 q = (vUv - .5) * vec2(uEn, 1.);
      vec2 c = uC * .5 * vec2(uEn, 1.);
      float e = uM * uM * (3. - 2. * uM);
      float z = exp(e * 3.1);
      vec2 mer = c * (1. - e);
      vec3 a = vec3(0.);
      for (int i = 0; i < 6; i++) {
        float s = 1. - .1 * e * (1. - e) * 4. * (float(i) + has2(gl_FragCoord.xy + uT)) / 6.;
        a += al(tA, c + (q - mer) / z * s);
      }
      a /= 6.;
      // Yaklaştıkça tozun kendisi görünür
      float toz = smoothstep(.22, .6, uM);
      float ta = gur((q - mer) / z * 900.) * .6 + gur((q - mer) / z * 340.) * .5;
      a = mix(a, vec3(.62, .17, .012) * (.35 + ta * 1.1), toz);
      float gri = smoothstep(.4, .55, uM);
      a = mix(a, vec3(dot(a, vec3(.6, .7, .3))) * .8, gri);
      vec3 b = al(tB, q * mix(1.22, 1., smoothstep(.45, 1., uM)));
      gl_FragColor = son(mix(a, b, smoothstep(.46, .66, uM)));
    }
  `,
  uzaklas: /* glsl */ `
    void main() {
      vec2 q = (vUv - .5) * vec2(uEn, 1.);
      vec2 c = uC * .5 * vec2(uEn, 1.);
      float e = uM * uM * (3. - 2. * uM);
      // Polen küçülür, güvenin üstündeki toz olur
      float z = mix(1., .012, pow(e, .55));
      vec2 mer = c * e;
      vec2 d = (q - mer) / z;
      float r = length(d * vec2(.8, 1.));
      vec3 a = al(tA, d);
      float ic = smoothstep(.5, .3, r + (fbm(d * 5.) - .5) * .15);
      ic = mix(1., ic, smoothstep(0., .16, uM));
      vec3 b = al(tB, c + (q - mer) / exp((1. - e) * 1.7));
      a = mix(a, a * vec3(1.5, .7, .12), smoothstep(.3, .7, uM));
      gl_FragColor = son(mix(b * smoothstep(.05, .5, uM), a, ic * (1. - smoothstep(.75, .95, uM))));
    }
  `,
  harf: /* glsl */ `
    ${HARF}
    void main() {
      vec2 q = (vUv - .5) * vec2(uEn, 1.);
      vec3 a = al(tA, q);
      vec2 g = floor(q * ${HUCRE}.), f = fract(q * ${HUCRE}.);
      vec2 o = (g + .5) / ${HUCRE}.;
      float s = has2(g) * .5 + length(o - uC * .5 * vec2(uEn, 1.)) * .35;
      float k = smoothstep(s, s + .12, uM * 1.5);
      float L = lum(al(tA, o));
      vec3 h = al(tA, o) * 2.6 * harf(g, f, L * 1.3, floor(uT * 3. + has2(g) * 9.));
      vec3 c = mix(a, h, k);
      // Gece, harflerin yazıldığı kâğıda döner
      float gun = smoothstep(.5, .95, uM);
      gl_FragColor = son(mix(c, al(tB, q), gun));
    }
  `,
  yildiz: /* glsl */ `
    void main() {
      vec2 q = (vUv - .5) * vec2(uEn, 1.);
      vec2 kay = vec2(0., -uM * uM * .5);
      vec2 p = q + kay * .4;
      vec2 g = floor(p * ${HUCRE}.), f = fract(p * ${HUCRE}.) - .5;
      vec2 o = (g + .5) / ${HUCRE}.;
      vec3 a = al(tA, q);
      // Kâğıt kararır, harfler ışığa döner, noktalara küçülür
      float dolu = 1. - lum(al(tA, o));
      float r = mix(.5, .06 + .1 * has2(g), smoothstep(.1, .7, uM));
      vec2 sap = (has22(g + 5.) - .5) * smoothstep(.2, .9, uM);
      float n = smoothstep(r, r * .3, length(f - sap)) * smoothstep(.28, .5, dolu) * step(.35 * uM, has2(g + 2.));
      vec3 par = vec3(1., .93, .84) * n * 1.2;
      vec3 c = mix(a, par, smoothstep(.0, .3, uM - has2(g + 8.) * .12));
      vec3 b = al(tB, q);
      gl_FragColor = son(mix(c, c * (1. - smoothstep(.5, 1., uM)) + b, smoothstep(.22, .72, uM)));
    }
  `,
  damla: /* glsl */ `
    void main() {
      vec2 q = (vUv - .5) * vec2(uEn, 1.);
      vec2 c = uC * .5 * vec2(uEn, 1.);
      vec2 d = (q - c) * vec2(.62, 1.);
      float l = length(d);
      float dus = smoothstep(.0, .24, uM);
      float R = max(uM - .24, 0.) * 2.6;
      float dal = 0.;
      for (int i = 0; i < 4; i++) {
        float x = (l - R + float(i) * .085) * 26.;
        dal += exp(-x * x) * (1. - float(i) * .22);
      }
      dal *= smoothstep(.24, .3, uM) * smoothstep(1., .8, uM);
      vec2 n = normalize(d + 1e-5) * dal;
      vec3 a = al(tA, q + n * .03);
      vec3 b = al(tB, q + n * .05);
      vec3 s = mix(a, b, smoothstep(.01, -.03, l - R) * step(.24, uM));
      s += vec3(.75, .85, 1.) * dal * .22 * (.5 + .5 * n.y);
      // Son damla
      vec2 k = q - mix(vec2(c.x, .62), c, dus * dus);
      k.y *= k.y > 0. ? .42 : 1.;
      s = mix(s, vec3(1., .97, .9), smoothstep(.013, .009, length(k)) * (1. - step(.24, uM)));
      gl_FragColor = son(s);
    }
  `,
};

const SON = /* glsl */ `
  uniform sampler2D tB;
  uniform float uT;
  varying vec2 vUv;
  ${GURULTU}
  void main() {
    vec3 c = min(max(texture2D(tB, vUv).rgb, 0.), vec3(1.));
    c = mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c));
    c += (has2(gl_FragCoord.xy + fract(uT)) - .5) / 255.;
    gl_FragColor = vec4(c, 1.);
  }
`;

export class Gecis {
  constructor(r, harfler) {
    this.r = r;
    const rt = (samples) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples });
    this.A = rt(4);
    this.B = rt(4);
    this.C = rt(0);
    this.tur = Object.fromEntries(
      Object.entries(TUR).map(([k, f]) => [
        k,
        new Perde(BAS + f, {
          tA: null,
          tB: null,
          uM: 0,
          uEn: 1,
          uT: 0,
          uC: new THREE.Vector2(),
          ...(k === 'harf' && { tHarf: harfler }),
        }),
      ]),
    );
    this.son = new Perde(SON, { tB: null, uT: 0 });
  }

  boyut(w, h) {
    for (const t of [this.A, this.B, this.C]) {
      t.setSize(w, h);
    }
    for (const p of Object.values(this.tur)) {
      p.u.uEn.value = w / h;
    }
  }

  // c: geçişin merkezi, ekranda -1..1
  gec(tur, m, t, c) {
    const p = this.tur[tur];
    p.u.tA.value = this.A.texture;
    p.u.tB.value = this.B.texture;
    p.u.uM.value = m;
    p.u.uT.value = t;
    p.u.uC.value.set(...c);
    p.ciz(this.r, this.C);
    this.bitir(this.C, t);
  }

  bitir(taban, t) {
    this.son.u.tB.value = taban.texture;
    this.son.u.uT.value = t;
    this.son.ciz(this.r, null);
  }
}
