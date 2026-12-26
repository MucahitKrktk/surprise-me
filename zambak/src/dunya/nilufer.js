// Nilüfer: fırça darbeleriyle boyanmış gölet. Darbeler suyla birlikte kımıldar
import * as THREE from 'three';
import { ara, rastgele, yum } from '../hesap.js';
import { Dunya, GURULTU, Perde, doku, tuval } from '../temel.js';

const FRAG = /* glsl */ `
  uniform sampler2D tRes;
  uniform float uEn, uT, uYak;
  uniform vec2 uMerkez;
  uniform vec3 uCicek; // çiçeğin yeri ve boyu
  uniform vec4 uHalka[5]; // yer x, y, yaş, güç
  varying vec2 vUv;
  ${GURULTU}
  vec2 dalga(vec2 q) {
    vec2 k = vec2(0.);
    for (int i = 0; i < 5; i++) {
      vec2 d = (q - uHalka[i].xy) * vec2(1., 1.7);
      float l = length(d), y = uHalka[i].z;
      float x = (l - y * .34) * 15.;
      k += normalize(d + 1e-4) * sin(x * 2.4) * exp(-x * x * .5) * uHalka[i].w * exp(-y * 1.1);
    }
    return k;
  }
  // Resimdeki bir yerin rengi; a: çiçeğin olduğu, ince fırça isteyen yer
  vec4 resim(vec2 q) {
    float su = .004 * sin(q.y * 38. + uT * .9) + .003 * sin(q.x * 21. - uT * .7);
    vec2 k = q + vec2(su, su * .4) + dalga(q) * .03;
    return texture2D(tRes, k / vec2(uEn, 1.) + .5);
  }
  void darbe(inout vec3 c, inout float yuk, vec2 q, float sik, float uzun, float tohum, float inceMi) {
    vec2 g = floor(q * sik);
    for (int i = 0; i < 9; i++) {
      vec2 h = g + vec2(i % 3, i / 3) - 1.;
      vec2 r = has22(h + tohum);
      vec2 m = (h + .15 + .7 * r) / sik;
      vec4 s = resim(m);
      if (inceMi > .5 && s.a < .5 && r.x < .72) continue;
      // Su yatay, yansımalar dikey, yapraklar dağınık boyanır
      float a = (s.a > .5 ? r.y * 3.1 : .16 * sin(m.x * 9. + tohum) + (r.y - .5) * .5) + step(.72, has2(h + 3.3 + tohum)) * 1.35 * step(s.a, .5);
      // Çiçeğin üstünde fırça taç yapraklarını izler
      vec2 ck = (m - uCicek.xy) * vec2(1., 1.6);
      float cy = smoothstep(uCicek.z * 1.12, uCicek.z * .9, length(ck)) * step(.3, min(s.r, s.g));
      if (cy > .5) {
        if (inceMi < .5) continue;
        a = -atan((m.y - uCicek.y) , m.x - uCicek.x);
      }
      a += .12 * sin(uT * .5 + r.x * 6.) * (1. - cy);
      float ca = cos(a), sa = sin(a);
      vec2 d = mat2(ca, -sa, sa, ca) * (q - m) * sik;
      d.y += .1 * sin(d.x * 2.4 + r.y * 6.);
      float en = .27 + .16 * r.x;
      float kil = gur(vec2(d.x * 1.3 + r.x * 40., d.y * 13.));
      float b = smoothstep(uzun, uzun * .72, abs(d.x) + kil * .3) * smoothstep(en, en * .7, abs(d.y) + kil * .06);
      vec3 ton = s.rgb * (.86 + .3 * has2(h + tohum * 2.)) + (has2(h + 7.) - .5) * .035;
      ton = mix(ton, ton.gbr, .07 * r.y * (1. - cy));
      c = mix(c, ton * (.9 + .22 * kil), b * .94);
      yuk = mix(yuk, kil * .8 + .5 * (1. - abs(d.y) / en), b);
    }
  }
  void main() {
    vec2 q = (vUv - .5) * vec2(uEn, 1.);
    q = uMerkez + (q - uMerkez) / uYak;
    vec3 c = resim(q).rgb;
    float y = 0.;
    darbe(c, y, q, 17., 1.25, 1., 0.);
    darbe(c, y, q + .013, 31., 1.15, 5., 0.);
    darbe(c, y, q, 58., 1.05, 9., 1.);
    float cy = length((q - uCicek.xy) * vec2(1., 1.6));
    if (cy < uCicek.z * 1.15) {
      darbe(c, y, q, 84., 1.5, 13., 1.);
    }
    // Kalın boyanın ışığı
    vec2 e = vec2(dFdx(y), dFdy(y));
    c *= 1. + clamp(dot(e, vec2(-.5, .9)) * .8, -.22, .3);
    c += .05 * max(-dalga(q).y, 0.);
    gl_FragColor = vec4(c, 1.);
  }
`;

function nilufer(c, x, y, r, tonlar, tohum) {
  const rr = rastgele(tohum);
  for (let kat = 0; kat < 4; kat++) {
    const n = 11 - kat * 2;
    const R = r * (1 - kat * 0.2);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + kat * 0.4 + rr() * 0.15;
      const on = Math.sin(a) > 0;
      const L = R * (0.9 + rr() * 0.2);
      c.save();
      c.translate(x, y - kat * r * 0.1);
      c.scale(1, 0.56);
      c.rotate(a);
      const g = c.createLinearGradient(0, 0, L, 0);
      g.addColorStop(0, tonlar[0]);
      g.addColorStop(0.55, tonlar[1]);
      g.addColorStop(1, on ? tonlar[2] : tonlar[3]);
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(L * 0.3, -L * 0.3, L * 0.75, -L * 0.24, L, 0);
      c.bezierCurveTo(L * 0.75, L * 0.24, L * 0.3, L * 0.3, 0, 0);
      c.fill();
      if (r > 60) {
        c.strokeStyle = 'rgba(120,96,170,.55)';
        c.lineWidth = r * 0.022;
        c.stroke();
      }
      c.restore();
    }
  }
  for (let i = 0; i < 26; i++) {
    const a = rr() * 6.28;
    c.fillStyle = i % 2 ? '#ffd23f' : '#f59a1d';
    c.beginPath();
    c.ellipse(
      x + Math.cos(a) * r * 0.17 * rr(),
      y - r * 0.32 + Math.sin(a) * r * 0.1,
      r * 0.035,
      r * 0.06,
      a,
      0,
      7,
    );
    c.fill();
  }
}

export class Nilufer extends Dunya {
  constructor() {
    super();
    this.perde = new Perde(FRAG, {
      tRes: null,
      uEn: 1,
      uT: 0,
      uYak: 1,
      uMerkez: new THREE.Vector2(),
      uCicek: new THREE.Vector3(),
      uHalka: Array.from({ length: 5 }, () => new THREE.Vector4(0, 0, 9, 0)),
    });
    // Fırça darbeleri pahalı: küçük boyanır, sonra büyütülür
    this.ic = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
    this.buyut = new Perde(
      'uniform sampler2D t; varying vec2 vUv; void main() { gl_FragColor = texture2D(t, vUv); }',
      {
        t: this.ic.texture,
      },
    );
    this.sira = 0;
    this.sonra = 1.5;
  }

  boyut(w, h, pw, ph) {
    super.boyut(w, h, pw, ph);
    const k = Math.min(1, Math.sqrt(1.25e6 / (pw * ph)));
    this.hal = null;
    this.ic.setSize(Math.round(pw * k), Math.round(ph * k));
    const u = this.perde.u;
    u.uEn.value = this.en;
    u.tRes.value?.dispose();
    this.bas = this.dik ? [0, -0.13] : [this.en * 0.2, -0.05];
    this.cap = this.dik ? 0.15 : 0.21;
    u.tRes.value = doku(tuval(1000 * this.en, 1000, (c, a, b) => this.boya(c, a, b)));
    u.uMerkez.value.set(...this.bas);
    u.uCicek.value.set(this.bas[0], this.bas[1] + 0.02, this.cap * 1.05);
  }

  boya(c, w, h) {
    const r = rastgele(1899);
    const X = (x) => (x / this.en + 0.5) * w;
    const Y = (y) => (0.5 - y) * h;
    // Saydamlık kanalı "ince fırça" işaretini taşır: su 0,4; çiçek ve yaprak 1
    const su = c.createLinearGradient(0, 0, 0, h);
    [
      ['#5e7fa8', 0],
      ['#7d93bd', 0.2],
      ['#4c78a0', 0.45],
      ['#2d5f86', 0.7],
      ['#1d4468', 1],
    ].forEach(([k, d]) => su.addColorStop(d, k));
    c.fillStyle = su;
    c.fillRect(0, 0, w, h);
    // Söğüdün ve bulutun yansıması
    const lekeler = ['#7fa884', '#4f8768', '#9d94c8', '#c9b3d4', '#f0c9c4', '#2f6a5e', '#86b5c4', '#f4dcb8'];
    for (let i = 0; i < 420; i++) {
      const x = r() * w;
      const k = Math.sin((x / w) * 9 + 1) * 0.5 + 0.5;
      c.globalAlpha = 0.16 + r() * 0.34;
      c.fillStyle = lekeler[Math.floor((k * 0.55 + r() * 0.45) * lekeler.length)];
      const b = h * (0.05 + r() * 0.17);
      c.beginPath();
      c.ellipse(x, r() * h, h * (0.006 + r() * 0.02), b, (r() - 0.5) * 0.16, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
    // Yaprak adaları: uzaklaştıkça basıklaşır
    const yapraklar = [];
    const adalar = [
      [-0.55, 0.33, 0.24],
      [0.42, 0.37, 0.3],
      [-0.1, 0.23, 0.2],
      [0.75, 0.16, 0.24],
      [-0.72, 0.02, 0.26],
      [-0.42, -0.4, 0.3],
      [0.62, -0.42, 0.25],
      [this.bas[0], this.bas[1] - 0.07, 0.32],
    ];
    for (const [ax, ay, g] of adalar) {
      const yak = ara(1, 0.35, yum(-0.45, 0.45, ay));
      for (let i = 0; i < 13; i++) {
        const a = r() * 6.28;
        const d = Math.sqrt(r()) * g;
        yapraklar.push([
          ax + Math.cos(a) * d * 1.25,
          ay + Math.sin(a) * d * 0.42,
          (0.05 + r() * 0.045) * (0.5 + yak * 0.8),
        ]);
      }
    }
    yapraklar.sort((a, b) => b[1] - a[1]);
    const yesil = ['#6f9f5a', '#4e8a63', '#8fb765', '#3f7a6a', '#a7bf6e', '#7a8f4a'];
    for (const [x, y, b] of yapraklar) {
      const R = b * h;
      c.fillStyle = 'rgba(18,42,66,.75)';
      c.beginPath();
      c.ellipse(X(x), Y(y) + R * 0.13, R * 1.06, R * 0.42, 0, 0, 7);
      c.fill();
      const g = c.createLinearGradient(X(x) - R, Y(y) - R * 0.3, X(x) + R, Y(y) + R * 0.3);
      const k = yesil[Math.floor(r() * yesil.length)];
      g.addColorStop(0, '#cfe0a4');
      g.addColorStop(0.3, k);
      g.addColorStop(1, r() > 0.7 ? '#a8625c' : '#2f6350');
      c.fillStyle = g;
      const a = r() * 6.28;
      c.beginPath();
      c.moveTo(X(x), Y(y));
      c.ellipse(X(x), Y(y), R, R * 0.38, 0, a + 0.22, a + 6.06);
      c.fill();
    }
    const sakin = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    sakin.addColorStop(0, 'rgba(20,48,80,.8)');
    sakin.addColorStop(0.55, 'rgba(22,52,86,.62)');
    sakin.addColorStop(1, 'rgba(24,56,92,0)');
    c.save();
    c.translate(this.dik ? w * 0.35 : w * 0.16, this.dik ? h * 0.2 : h * 0.5);
    c.scale(this.dik ? w * 0.75 : w * 0.36, this.dik ? h * 0.24 : h * 0.44);
    c.fillStyle = sakin;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
    const pembe = ['#fff0b8', '#f7a8bd', '#fde4ea', '#d8718f'];
    const beyaz = ['#fff2b0', '#fff6f0', '#ffffff', '#d5c7e6'];
    for (const [x, y, b, t] of [
      [-0.6, 0.35, 0.024, pembe],
      [0.5, 0.4, 0.028, beyaz],
      [0.3, 0.33, 0.02, pembe],
      [-0.05, 0.26, 0.03, pembe],
      [0.8, 0.18, 0.036, beyaz],
      [-0.78, 0.04, 0.045, beyaz],
      [-0.36, -0.36, 0.07, pembe],
      [0.72, -0.4, 0.06, beyaz],
    ]) {
      // Yazının arkasına çiçek düşmesin
      if (this.dik ? y > 0.1 : x < -0.3 * this.en && Math.abs(y) < 0.3) {
        continue;
      }
      nilufer(c, X(x), Y(y), b * h, t, Math.round(x * 100) + 200);
    }
    nilufer(c, X(this.bas[0]), Y(this.bas[1]), this.cap * h, beyaz, 7);
    this.maske(c, w, h, yapraklar, X, Y);
  }

  // Suyun olduğu yerleri yarı saydam yapar; gölgelendirici fırça boyunu buradan seçer
  maske(c, w, h, yapraklar, X, Y) {
    const m = tuval(w, h, (k) => {
      k.fillStyle = '#000';
      for (const [x, y, b] of [...yapraklar, [this.bas[0], this.bas[1] + 0.03, 0.2]]) {
        k.beginPath();
        k.ellipse(X(x), Y(y), b * h * 1.1, b * h * (b > 0.15 ? 0.6 : 0.42), 0, 0, 7);
        k.fill();
      }
    });
    const R = c.getImageData(0, 0, w, h);
    const M = m.getContext('2d').getImageData(0, 0, w, h).data;
    for (let i = 3; i < M.length; i += 4) {
      R.data[i] = M[i] > 127 ? 255 : 102;
    }
    c.putImageData(R, 0, 0);
  }

  halka(x, y, guc = 1) {
    this.perde.u.uHalka.value[this.sira++ % 5].set(x, y, 0, guc);
  }

  dokun(x, y) {
    this.halka((x * this.en) / 2, y / 2);
    return 'damla';
  }

  merkez() {
    return [(this.bas[0] * 2) / this.en, this.bas[1] * 2];
  }

  kare(s) {
    const u = this.perde.u;
    // Geçişte iki dünya birden çizilir; boya o sırada donar, zamanı da durur
    const hal = s.cik > 0 || s.gir < 1 ? `gecis${s.sonda}` : '';
    this.yenile = !hal || hal !== this.hal;
    this.hal = hal;
    if (!hal) {
      u.uT.value += s.dt;
    }
    for (const h of u.uHalka.value) {
      h.z += s.dt;
    }
    this.sonra -= s.dt;
    if (this.sonra < 0) {
      this.sonra = 2.6 + Math.random() * 2.5;
      this.halka((Math.random() - 0.5) * this.en, (Math.random() - 0.5) * 0.9, 0.5);
    }
    u.uYak.value = s.sonda ? 1.04 : 1 + s.p * 0.16;
  }

  ciz(r, hedef) {
    if (this.yenile) {
      this.perde.ciz(r, this.ic);
    }
    this.buyut.ciz(r, hedef);
  }
}
