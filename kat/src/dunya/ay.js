// Gazetenin ilk sayfası: noktalı baskı Ay, kırmızı mürekkeple uzayan kâğıt kulesi
import * as THREE from 'three';
import { kis, metre } from '../olcu.js';
import { Dunya, GURULTU, doku, tuval } from '../temel.js';

const FRAG = /* glsl */ `
  uniform sampler2D tSayfa;
  uniform float uEn, uKule, uTaban, uR, uKalin;
  uniform vec2 uAy, uKay;
  uniform vec3 uIsik;
  varying vec2 vUv;
  ${GURULTU}
  float kis01(float x) {
    return clamp(x, 0., 1.);
  }
  float krater(vec2 p, float olcek, float sik) {
    vec2 q = p * olcek;
    vec2 i = floor(q);
    float h = 0.;
    for (int y = -1; y <= 1; y++) {
      for (int x = -1; x <= 1; x++) {
        vec2 c = i + vec2(x, y);
        float a = has2(c + 3.7);
        if (a > sik) continue;
        vec2 m = c + .2 + .6 * vec2(has2(c), has2(c + 11.));
        float r = .16 + .3 * has2(c + 5.);
        float d = length(q - m) / r;
        h += (smoothstep(1.35, 1., d) * smoothstep(.55, 1., d) * 1.1 - (1. - smoothstep(.5, 1., d)) * .55) * r;
      }
    }
    return h / olcek;
  }
  float yuzey(vec2 p) {
    return krater(p, 1.7, .22) + krater(p + 4., 4.3, .24) * .9 + krater(p + 9., 10., .2) * .7 + fbm(p * 6.) * .05;
  }
  float ayRengi(vec2 q) {
    float r2 = dot(q, q);
    if (r2 > 1.) return -1.;
    float z = sqrt(1. - r2);
    vec2 s = q * (1. + .24 * r2) + 7.;
    float e = .012;
    float h = yuzey(s);
    vec2 g = vec2(yuzey(s + vec2(e, 0.)) - h, yuzey(s + vec2(0., e)) - h) / e;
    vec3 n = normalize(vec3(q, z) - vec3(g, 0.) * .85);
    float deniz = smoothstep(.42, .56, fbm(s * 1.5 + 2.));
    float k = dot(n, uIsik);
    return clamp(k * 1.25 + .03, 0., 1.) * mix(1., .5, deniz) + .02;
  }
  // Baskı noktası: tonu, döndürülmüş ızgaradaki noktanın büyüklüğüne çevirir
  float nokta(vec2 q, float a, float ton, float s) {
    float c = cos(a), d = sin(a);
    vec2 g = mat2(c, -d, d, c) * q * s;
    vec2 f = fract(g) - .5;
    float r = sqrt(ton / 3.14159) * 1.18;
    float w = fwidth(g.x) * .8;
    return 1. - smoothstep(r - w, r + w, length(f));
  }
  void main() {
    vec2 q = (vUv - .5) * vec2(uEn, 1.) + uKay;
    vec3 kagit = vec3(.80, .735, .585) * (.94 + .1 * fbm(q * 26.) + .04 * gur(q * vec2(500., 160.)));
    vec4 y = texture2D(tSayfa, vUv + uKay / vec2(uEn, 1.));
    vec3 murek = vec3(.018, .016, .02);
    // Harfler emilmiş mürekkep gibi, kâğıdın dokusunda kırılır
    float bas = y.a * (.8 + .2 * gur(q * 420.));
    vec3 c = mix(kagit, murek, bas);
    vec2 a = (q - uAy) / uR;
    float d = length(a);
    float S = 78. / uR * .34;
    // Fotoğraf: siyah gökyüzü çerçevesi + Ay
    vec2 k = abs(q - uAy) - uR * vec2(1.34, 1.2);
    float cer = 1. - smoothstep(-.0015, .0015, max(k.x, k.y));
    if (cer > 0.) {
      vec2 orta = a;
      float ton = ayRengi(orta);
      float kara = ton < 0. ? .93 : 1. - ton;
      float yil = step(.9965, has2(floor(q * 130.))) * step(1.06, d);
      kara = mix(kara, 0., yil);
      vec3 f = kagit * 1.05;
      f = mix(f, f * vec3(.35, .75, .85), nokta(q + .0016, .26, kis01(kara * .55), S) * .75);
      f = mix(f, f * vec3(1., .78, .3), nokta(q - .0014, 1.3, kis01(kara * .3 + .12), S) * .65);
      f = mix(f, murek, nokta(q, .785, kis01(kara), S));
      f = mix(f, murek, smoothstep(.8, .93, kara));
      c = mix(c, f, cer);
    }
    // Kule: ikinci renk, biraz kaymış kırmızı baskı
    float ust = uTaban + uKule;
    float kx = abs(q.x - uAy.x);
    float yon = 1. - smoothstep(uKalin - .001, uKalin + .001, kx + (gur(q * 160.) - .5) * .002);
    yon *= step(uTaban, q.y) * (1. - smoothstep(ust - .001, ust + .001, q.y));
    float cizik = .82 + .18 * step(.35, fract(q.y * 110.));
    c = mix(c, vec3(.78, .045, .025) * (.92 + .12 * gur(q * 300.)), yon * cizik);
    gl_FragColor = vec4(c, 1.);
  }
`;

const METIN =
  'Dün akşam sıradan bir kâğıt, kırk birinci katından sonra durmadı. Görgü tanıkları kâğıdın “önce masadan, sonra mahalleden, en son atmosferden” uzun olduğunu söyledi. Kırtasiyeciler sakin. Uzmanlar kâğıdın bu işi tek başına yaptığını, yalnızca birinin kaydırdığını belirtti. Belediye, kulenin gölgesinin nereye düşeceğini araştırıyor. Bir vatandaş “Ben yedi kattan sonra bıraktım” dedi. Hava yarın açık, kâğıt yer yer katlı. ';

export class Ay extends Dunya {
  constructor() {
    super({ zemin: '#e9e0c9' });
    this.kare2 = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        uniforms: {
          tSayfa: { value: null },
          uEn: { value: 1 },
          uKule: { value: 0 },
          uTaban: { value: -0.5 },
          uR: { value: 0.3 },
          uKalin: { value: 0.012 },
          uAy: { value: new THREE.Vector2() },
          uKay: { value: new THREE.Vector2() },
          uIsik: { value: new THREE.Vector3(0, 0, 1) },
        },
        vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
        fragmentShader: FRAG,
        depthTest: false,
      }),
    );
    this.kare2.frustumCulled = false;
    this.sahne.add(this.kare2);
    this.u = this.kare2.material.uniforms;
    this.faz = 0.55; // -1..1: ışığın geldiği yön
    this.fazH = 0.55;
  }

  boyut(w, h) {
    super.boyut(w, h);
    const u = this.u;
    const dar = this.en < 0.9;
    u.uEn.value = this.en;
    u.uR.value = dar ? Math.min(0.17, this.en * 0.36) : 0.262;
    u.uAy.value.set(dar ? 0 : this.en * 0.17, dar ? -0.12 : -0.035);
    u.uKalin.value = dar ? 0.008 : 0.011;
    u.tSayfa.value?.dispose();
    const px = Math.min(1800, h * Math.min(2, devicePixelRatio || 1));
    u.tSayfa.value = doku(tuval(px * this.en, px, (c, a, b) => this.sayfaCiz(c, a, b, dar)));
  }

  sayfaCiz(c, w, h, dar) {
    const u = this.u;
    c.fillStyle = '#000';
    const kx = w * (dar ? 0.05 : 0.045);
    const punto = dar ? w * 0.13 : h * 0.105;
    c.textAlign = 'center';
    c.font = `${punto}px "Alfa Slab One"`;
    const y0 = dar ? h * 0.115 : h * 0.12;
    if (!dar) {
      c.fillText('GÜNLÜK KAT', w / 2, y0);
      c.fillRect(kx, y0 + h * 0.02, w - kx * 2, h * 0.005);
      c.fillRect(kx, y0 + h * 0.055, w - kx * 2, h * 0.002);
      c.font = `600 ${h * 0.017}px "Schibsted Grotesk Variable"`;
      c.textAlign = 'left';
      c.fillText('Sayı 42', kx, y0 + h * 0.045);
      c.textAlign = 'right';
      c.fillText('Fiyatı: bir yaprak', w - kx, y0 + h * 0.045);
      c.textAlign = 'center';
      c.fillText('Katlanmadan okunmaz', w / 2, y0 + h * 0.045);
    }
    // Fotoğrafın çevresini dolduran sütunlar
    const s = h * (dar ? 0.0115 : 0.0142);
    c.font = `500 ${s}px "Young Serif"`;
    c.textAlign = 'left';
    const ayX = (u.uAy.value.x / this.en + 0.5) * w;
    const ayY = (0.5 - u.uAy.value.y) * h;
    const fx = u.uR.value * 1.34 * h + w * 0.012;
    const fy = u.uR.value * 1.2 * h + h * 0.03;
    const n = dar ? 3 : 8;
    const ara = w * 0.014;
    const en = (w - kx * 2 - ara * (n - 1)) / n;
    const soz = METIN.repeat(40).split(' ');
    let i = 0;
    for (let k = 0; k < n; k++) {
      const x = kx + k * (en + ara);
      c.globalAlpha = 0.3;
      if (k) {
        c.fillRect(x - ara / 2, y0 + h * 0.075, 1, h * 0.8);
      }
      c.globalAlpha = 0.72;
      for (let y = dar ? h * 0.03 : y0 + h * 0.09; y < h * 1.02; y += s * 1.42) {
        const cakis = x + en > ayX - fx && x < ayX + fx && y > ayY - fy && y < ayY + fy + s;
        if (cakis) {
          continue;
        }
        let satir = '';
        while (c.measureText(`${satir} ${soz[i]}`).width < en) {
          satir += (satir ? ' ' : '') + soz[i++];
        }
        const bos = satir.split(' ');
        const top = bos.reduce((q, b) => q + c.measureText(b).width, 0);
        const g = (en - top) / Math.max(1, bos.length - 1);
        let xx = x;
        for (const b of bos) {
          c.fillText(b, xx, y);
          xx += c.measureText(b).width + g;
        }
      }
    }
    c.globalAlpha = 1;
  }

  surukle(x) {
    this.fazH = kis(x * 1.25, -1, 1);
    return 'kalem';
  }

  dokun(x) {
    return this.surukle(x);
  }

  ustunde() {
    return true;
  }

  inis() {
    const u = this.u;
    return [(u.uAy.value.x / this.en) * 2, -0.98 + (this.tepe ?? 0)];
  }

  kare(s) {
    const u = this.u;
    const ay = u.uAy.value;
    // Ay'ın merkezi Dünya'dan 384.400 km uzakta; kule aynı ölçekte uzar
    const yol = ay.y + 0.5;
    u.uKule.value = (metre(s.kat) / 384400e3) * yol;
    this.tepe = u.uKule.value * 2;
    this.faz += (this.fazH - this.faz) * Math.min(1, s.dt * 5);
    // Dolunaydan ince hilale
    const a = this.faz * 1.45;
    u.uIsik.value.set(Math.sin(a), 0.18, Math.cos(a)).normalize();
    u.uKay.value.set(s.fare.x * 0.006, s.fare.y * 0.006);
  }
}
