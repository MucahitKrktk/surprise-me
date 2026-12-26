// Arma: kumaşa çarpı işiyle işlenmiş zambak. Dokununca ilmekler sökülür, altından süsen çıkar
import * as THREE from 'three';
import { yum } from '../hesap.js';
import { Dunya, GURULTU, Perde, doku, tuval } from '../temel.js';
import { HUCRE } from '../gecis.js';

const FRAG = /* glsl */ `
  uniform sampler2D tBir, tIki;
  uniform float uEn, uT, uDon;
  uniform vec2 uFare, uC;
  uniform float uKab;
  varying vec2 vUv;
  ${GURULTU}
  void main() {
    vec2 q = (vUv - .5) * vec2(uEn, 1.);
    // Kumaş parmağın altında kabarır
    vec2 d = q - uFare;
    float kab = exp(-dot(d, d) * 26.) * uKab;
    float kir = sin(q.x * 5. + uT * .5) * sin(q.y * 3.2 - uT * .35) * .5;
    vec2 k = q - d * kab * .16;
    vec2 g = floor(k * ${HUCRE}.);
    vec2 f = fract(k * ${HUCRE}.) - .5;
    vec2 o = (g + .5) / ${HUCRE}.;
    float s = length(o - uC) * .62 + has2(g) * .16;
    float z = uDon * 1.35;
    float iki = step(s, z);
    // Sökülen ilmek kısa bir an havada kalır
    float an = smoothstep(.09, 0., abs(z - s)) * step(.001, uDon) * step(uDon, .999);
    vec2 uv = o / vec2(uEn, 1.) + .5;
    vec3 c = mix(texture2D(tBir, uv).rgb, texture2D(tIki, uv).rgb, iki);
    float d1 = abs(f.x - f.y) * .707, d2 = abs(f.x + f.y) * .707;
    float ust = smoothstep(.21, .16, d1), al = smoothstep(.21, .16, d2);
    float bur1 = .72 + .4 * sin((f.x + f.y) * 26. + d1 * 9.), bur2 = .62 + .36 * sin((f.x - f.y) * 26. + d2 * 9.);
    float yuv1 = 1. - d1 * 3.2, yuv2 = 1. - d2 * 3.6;
    vec3 bez = vec3(.012, .02, .075) * (.7 + .6 * abs(sin(k.x * ${HUCRE}. * 6.28)) * abs(sin(k.y * ${HUCRE}. * 6.28)));
    vec3 ip2 = c * bur2 * yuv2 * .95, ip1 = c * bur1 * yuv1 * 1.32;
    float yal = step(.32, c.r) * step(c.b, .2);
    ip1 += vec3(1., .8, .42) * yal * pow(max(yuv1, 0.), 6.) * .3 * (.5 + .5 * sin(uT * 1.6 + o.x * 9. + has2(g) * 4.));
    vec3 r = mix(bez, ip2, al);
    r = mix(r * mix(1., .55, smoothstep(.3, .2, d1)), ip1, ust);
    r = mix(r, bez * 1.6 + c * .2, an * .8);
    float isik = 1. + kir * .16 + dot(d, vec2(-.6, .8)) * kab * 3.4;
    float ken = smoothstep(1.35, .5, length(vUv - .5) * 1.5);
    gl_FragColor = vec4(r * isik * mix(.62, 1.06, ken), 1.);
  }
`;

const ALTIN = '#f0b429';

function fleur(c, r) {
  c.save();
  c.scale(r, r);
  c.fillStyle = ALTIN;
  const yarim = (y) => {
    c.beginPath();
    c.moveTo(0, -1);
    c.bezierCurveTo(y * 0.14, -0.72, y * 0.3, -0.56, y * 0.27, -0.28);
    c.bezierCurveTo(y * 0.25, -0.08, y * 0.13, 0.05, y * 0.1, 0.2);
    c.lineTo(0, 0.2);
    c.fill();
    c.beginPath();
    c.moveTo(y * 0.13, 0.2);
    c.bezierCurveTo(y * 0.2, -0.12, y * 0.4, -0.52, y * 0.7, -0.46);
    c.bezierCurveTo(y * 0.97, -0.4, y * 0.98, -0.02, y * 0.72, 0.09);
    c.bezierCurveTo(y * 0.76, -0.06, y * 0.68, -0.18, y * 0.56, -0.13);
    c.bezierCurveTo(y * 0.42, -0.07, y * 0.36, 0.06, y * 0.34, 0.2);
    c.fill();
    c.beginPath();
    c.moveTo(0, 0.36);
    c.lineTo(y * 0.13, 0.36);
    c.bezierCurveTo(y * 0.16, 0.6, y * 0.34, 0.66, y * 0.44, 0.52);
    c.bezierCurveTo(y * 0.5, 0.72, y * 0.24, 0.86, y * 0.1, 0.72);
    c.lineTo(0, 0.98);
    c.fill();
  };
  yarim(1);
  yarim(-1);
  c.fillStyle = '#fff0bd';
  c.fillRect(-0.42, 0.2, 0.84, 0.16);
  c.strokeStyle = '#a86410';
  c.lineWidth = 0.035;
  c.beginPath();
  c.moveTo(0, -0.8);
  c.lineTo(0, 0.14);
  c.stroke();
  c.restore();
}

function susen(c, r) {
  c.save();
  c.scale(r, r);
  const yaprak = (renkler, a, L, en, x = 0, y = 0) => {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    const g = c.createLinearGradient(0, 0, 0, -L);
    renkler.forEach((k, i) => g.addColorStop(i / (renkler.length - 1), k));
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(-en, -L * 0.35, -en * 1.25, -L * 0.95, 0, -L);
    c.bezierCurveTo(en * 1.25, -L * 0.95, en, -L * 0.35, 0, 0);
    c.fill();
    c.restore();
  };
  c.strokeStyle = '#8ed06a';
  c.lineWidth = 0.09;
  c.beginPath();
  c.moveTo(0, 0.1);
  c.lineTo(0, 1.02);
  c.stroke();
  yaprak(['#5fae4e', '#b4e07a'], 0.5, 0.75, 0.09, 0.02, 1.02);
  yaprak(['#5fae4e', '#b4e07a'], -0.45, 0.6, 0.08, -0.02, 1.02);
  yaprak(['#fff0a0', '#f2c21a', '#ffe066'], -0.32, 0.95, 0.24);
  yaprak(['#fff0a0', '#f2c21a', '#ffe066'], 0.32, 0.95, 0.24);
  yaprak(['#fff3b0', '#ffd43a', '#fff0a0'], 0, 1, 0.24);
  yaprak(['#b06a10', '#f0b010', '#ffdc4a'], 1.98, 0.85, 0.27, 0.05, 0.02);
  yaprak(['#b06a10', '#f0b010', '#ffdc4a'], -1.98, 0.85, 0.27, -0.05, 0.02);
  yaprak(['#a05808', '#f5bb18', '#ffe25a'], Math.PI, 0.7, 0.3, 0, 0);
  c.fillStyle = '#7a3e08';
  for (const [x, y, a] of [
    [0, 0.22, 0],
    [0.24, 0.12, 1.98],
    [-0.24, 0.12, -1.98],
  ]) {
    c.beginPath();
    c.ellipse(x, y, 0.05, 0.17, a, 0, 7);
    c.fill();
  }
  c.restore();
}

export class Arma extends Dunya {
  constructor() {
    super();
    this.perde = new Perde(FRAG, {
      tBir: null,
      tIki: null,
      uEn: 1,
      uT: 0,
      uDon: 0,
      uFare: new THREE.Vector2(),
      uC: new THREE.Vector2(),
      uKab: 0,
    });
    this.hedef = 0;
    this.don = 0;
  }

  boyut(w, h, pw, ph) {
    super.boyut(w, h, pw, ph);
    const u = this.perde.u;
    u.uEn.value = this.en;
    this.x = this.dik ? 0 : 0.17 * this.en;
    this.y = this.dik ? -0.12 : 0;
    const R = this.dik ? Math.min(0.24, this.en * 0.4) : 0.33;
    const ciz = (motif, zemin, kucuk) =>
      doku(
        tuval(900 * this.en, 900, (c, a, b) => {
          c.fillStyle = zemin;
          c.fillRect(0, 0, a, b);
          // Kumaşa serpilmiş küçük zambaklar
          c.globalAlpha = 0.5;
          for (let j = -4; j <= 4; j++) {
            for (let i = -8; i <= 8; i++) {
              const x = i * 0.25 + (j & 1 ? 0.125 : 0) + this.x;
              const y = j * 0.2 + this.y;
              if (this.dik ? y > 0.12 : x < -0.1 * this.en && Math.abs(y) < 0.27) {
                continue;
              }
              if (Math.hypot((x - this.x) / 1.05, y - this.y) < R * 1.35) {
                continue;
              }
              c.save();
              c.translate((x / this.en + 0.5) * a, (0.5 - y) * b);
              kucuk(c, b * 0.052);
              c.restore();
            }
          }
          c.globalAlpha = 1;
          c.save();
          c.translate((this.x / this.en + 0.5) * a, (0.5 - this.y) * b);
          motif(c, b * R);
          c.restore();
        }),
      );
    u.tBir.value?.dispose();
    u.tIki.value?.dispose();
    u.tBir.value = ciz(fleur, '#1c3390', fleur);
    u.tIki.value = ciz(susen, '#1d5a48', susen);
  }

  dokun(x, y) {
    this.hedef = this.hedef ? 0 : 1;
    this.perde.u.uC.value.set((x * this.en) / 2, y / 2);
    return 'ilmek';
  }

  merkez() {
    return [(this.x * 2) / this.en, this.y * 2];
  }

  kare(s) {
    const u = this.perde.u;
    u.uT.value = s.t;
    if (s.gir < 1 || s.cik > 0.6) {
      this.hedef = this.don = 0;
    }
    this.don += Math.sign(this.hedef - this.don) * Math.min(Math.abs(this.hedef - this.don), s.dt * 0.62);
    u.uDon.value = this.don;
    u.uFare.value.set((s.fare.x * this.en) / 2, s.fare.y / 2);
    u.uKab.value = (s.fareVar ? 1 : 0.35) * yum(0.6, 1, s.gir) * (1 - s.cik);
  }

  ciz(r, hedef) {
    this.perde.ciz(r, hedef);
  }
}
