// İlk ve son sahne: masanın üstündeki tek kâğıt. Başta katlanır, sonda açılıp ters döner.
import * as THREE from 'three';
import { KATLA, katPlani, katla } from '../kagit.js';
import { ara, kis, yum } from '../olcu.js';
import { ilkKat } from '../rota.js';
import { Dunya, GURULTU, doku, tuval } from '../temel.js';

const BOY = 21; // cm
const KAL = 0.0105;
const MUREKKEP = '#1d1410';

const VERT = /* glsl */ `
  ${KATLA}
  varying vec2 vUv;
  varying vec3 vG, vD;
  void main() {
    vUv = uv;
    vec3 p = katla(position.xy);
    #ifdef DERIN
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
    #else
      vec4 d = modelMatrix * vec4(p, 1.);
      vD = d.xyz;
      vec4 v = viewMatrix * d;
      vG = v.xyz;
      gl_Position = projectionMatrix * v;
    #endif
  }
`;

const FRAG = /* glsl */ `
  uniform sampler2D tOn, tArka;
  uniform float uIz, uKat7, uTop, uKal, uSonda;
  uniform vec2 uKare;
  uniform vec3 uNokta; // arka yüzdeki nokta: yeri ve yarıçapı
  uniform vec2 uOlcu;
  varying vec2 vUv;
  varying vec3 vG, vD;
  ${GURULTU}
  float izler(float x, float n) {
    float k = abs(fract(x * n + .5) - .5) / fwidth(x * n);
    float yon = mod(floor(x * n + .5), 2.) * 2. - 1.;
    return (1. - smoothstep(.0, 1.6, k)) * .16 + exp(-abs(fract(x * n + .5) - .5) * 26.) * .07 * yon;
  }
  // Mürekkep ya var ya yok: yazı ne kadar büyütülürse büyütülsün kenarı keskin kalır
  float murekkep(sampler2D t, vec2 u) {
    vec2 px = fwidth(u * vec2(textureSize(t, 0)));
    float k = clamp(1.1 / max(px.x, px.y), 1., 7.);
    return clamp((.5 - texture2D(t, u).g) * k + .5, 0., 1.);
  }
  void main() {
    vec3 n = normalize(cross(dFdx(vG), dFdy(vG)));
    vec3 nd = normalize((vec4(n, 0.) * viewMatrix).xyz);
    vec3 L = normalize(vec3(-.45, .5, 1.1));
    float k = max(dot(nd, L), 0.) / L.z;
    bool on = gl_FrontFacing;
    vec2 ark = vec2(1. - vUv.x, vUv.y);
    vec3 c = vec3(1., .985, .94);
    if (on) {
      c = mix(c, vec3(.0123, .007, .0052), murekkep(tOn, vUv));
    } else {
      c = mix(c, vec3(.0123, .007, .0052), murekkep(tArka, ark) * uSonda);
      float nd2 = length((ark - uNokta.xy) * uOlcu) - uNokta.z;
      c = mix(c, vec3(.0052, .0103, .0578), 1. - smoothstep(0., fwidth(nd2) * 1.3, nd2));
    }
    float isik = mix(.4, 1., clamp(k, 0., 1.18));
    // Yığının içi loş: alttaki katlar üsttekilerin gölgesinde
    isik *= mix(1., .62 + .38 * smoothstep(-.1, 1., vD.z / max(uTop, .001)), uKat7);
    float lif = gur(vUv * vec2(900., 640.)) * .025 + gur(vUv * vec2(90., 700.)) * .02;
    c *= isik * (1.01 - lif);
    // Kesik kenarda yapraklar tek tek sayılır
    float yap = vD.z / uKal * .5;
    float yan = (1. - smoothstep(.35, .7, abs(nd.z))) * smoothstep(1.1, .5, fwidth(yap)) * uKat7;
    c *= 1. - .42 * yan * smoothstep(.22, .02, abs(fract(yap) - .5));
    c -= uIz * (izler(vUv.x, uKare.x) + izler(vUv.y, uKare.y)) * (on ? 1. : -1.) * .55;
    gl_FragColor = vec4(c, 1.);
  }
`;

// Sığan en büyük punto ile ortalanmış yazı; son noktanın yerini döndürür
export function yaz(c, w, h, satirlar, font, buyuk = 0.17) {
  let s = h * buyuk;
  c.font = `${s}px ${font}`;
  const en = Math.max(...satirlar.map((q) => c.measureText(q).width));
  s *= Math.min(1, (w * 0.82) / en);
  c.font = `${s}px ${font}`;
  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';
  let son = [0, 0];
  satirlar.forEach((q, i) => {
    const x = w / 2 - c.measureText(q).width / 2;
    const y = h * 0.5 + (i - (satirlar.length - 1) / 2) * s * 1.12 + s * 0.3;
    c.fillText(q, x, y);
    son = [x + c.measureText(q).width, y];
  });
  return { s, son };
}

export class Sayfa extends Dunya {
  constructor() {
    super({ fov: 30, yakin: 0.02, uzak: 400, zemin: '#ff5b2e' });
    this.dunden = false; // daha önce katlandıysa izleri durur
    this.u = {
      uKat: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) },
      uKal: { value: KAL },
      uBant: { value: 0.35 },
      tOn: { value: null },
      tArka: { value: null },
      uIz: { value: 0 },
      uKat7: { value: 0 },
      uTop: { value: 1 },
      uKare: { value: new THREE.Vector2(16, 8) },
      uSonda: { value: 0 },
      uNokta: { value: new THREE.Vector3() },
      uOlcu: { value: new THREE.Vector2(1, BOY) },
    };
    this.zemin = new THREE.Mesh(
      new THREE.PlaneGeometry(400, 400),
      new THREE.MeshStandardMaterial({ color: '#ff5b2e', roughness: 1 }),
    );
    this.zemin.position.z = -0.02;
    this.zemin.receiveShadow = true;
    this.isik = new THREE.DirectionalLight('#fff2df', 2.2);
    this.isik.castShadow = true;
    this.isik.shadow.mapSize.set(2048, 2048);
    this.isik.shadow.radius = 6;
    this.isik.shadow.bias = -0.0004;
    this.sahne.add(this.zemin, this.isik, this.isik.target, new THREE.AmbientLight('#ffe6d6', 1.35));
    this.zor = 0;
    this.zorla = false;
  }

  boyut(w, h) {
    super.boyut(w, h);
    this.kamera.fov = 30;
    this.kamera.updateProjectionMatrix();
    const en = (this.K = BOY * this.en);
    const px = Math.min(2400, Math.max(1500, h * Math.min(2, devicePixelRatio || 1)));
    const font = '"Young Serif"';
    const kagit = (c, a, b) => {
      c.fillStyle = '#fffdf8';
      c.fillRect(0, 0, a, b);
      c.fillStyle = MUREKKEP;
    };
    const dik = this.en < 0.9;
    const on = tuval(px * this.en, px, (c, a, b) => {
      kagit(c, a, b);
      const soz = this.dunden ? ['Bu sayfayı', 'bir daha katla.'] : ['Bu sayfayı', 'ikiye katla.'];
      yaz(c, a, b, dik ? soz.flatMap((q) => q.split(/ (?=katla|bir)/)) : soz, font, 0.19);
    });
    // Yedi kattan sonra kâğıt kaça kaç kareye bölünmüş olur
    const enKat = katPlani(en, BOY, 7).plan.filter((q) => q.eksen === 0).length;
    const kare = [2 ** enKat, 2 ** (7 - enKat)];
    let nokta;
    const arka = tuval(px * this.en, px, (c, a, b) => {
      kagit(c, a, b);
      const soz = dik ? ['Altı üstü', 'bir kâğıt'] : ['Altı üstü bir kâğıt'];
      const olc = (kx, ky) => {
        kagit(c, a, b);
        c.save();
        c.translate(kx, ky);
        const { s, son } = yaz(c, a, b, soz, font, 0.19);
        c.restore();
        return { x: (son[0] + kx + s * 0.17) / a, y: (son[1] + ky - s * 0.075) / b, r: (s * 0.085) / b };
      };
      nokta = olc(0, 0);
      // Nokta tam bir kat yerine denk gelirse ezilir: yazıyı gerektiği kadar kaydır
      const kay = (x, n, boy) => {
        const pay = Math.min(0.5, ((0.42 + nokta.r * BOY) * n) / boy);
        const f = (x * n) % 1;
        return (kis(f, pay, 1 - pay) - f) / n;
      };
      nokta = olc(kay(nokta.x, kare[0], en) * a, kay(nokta.y, kare[1], BOY) * b);
    });
    this.u.tOn.value?.dispose();
    this.u.tArka.value?.dispose();
    this.u.tOn.value = doku(on);
    this.u.tArka.value = doku(arka);
    // Arka yüzdeki noktanın kâğıttaki yeri (ön yüzden bakınca x aynalanır)
    this.nokta = [-(nokta.x - 0.5) * en, -(nokta.y - 0.5) * BOY];
    this.noktaR = nokta.r * BOY;
    this.u.uNokta.value.set(nokta.x, 1 - nokta.y, this.noktaR);
    this.u.uOlcu.value.set(en, BOY);
    const { plan, paket } = katPlani(en, BOY, 7, this.nokta);
    // Sekizinci kat denemesi: paketin ortasından
    const e = paket[0][1] - paket[0][0] >= paket[1][1] - paket[1][0] ? 0 : 1;
    this.plan = [...plan, { eksen: e, yer: (paket[e][0] + paket[e][1]) / 2, yon: 1 }];
    this.paket = paket;
    this.merkez = [(this.paket[0][0] + this.paket[0][1]) / 2, (this.paket[1][0] + this.paket[1][1]) / 2];
    this.u.uKare.value.set(...kare);
    this.kur(en);
    this.uzaklik = BOY / 2 / Math.tan((15 * Math.PI) / 180);
  }

  kur(en) {
    if (this.yaprak) {
      this.sahne.remove(this.yaprak);
      this.yaprak.geometry.dispose();
    }
    const g = new THREE.PlaneGeometry(en, BOY, 160, 128);
    const m = new THREE.ShaderMaterial({
      uniforms: this.u,
      vertexShader: VERT,
      fragmentShader: FRAG,
      side: THREE.DoubleSide,
    });
    this.yaprak = new THREE.Mesh(g, m);
    this.yaprak.frustumCulled = false;
    this.yaprak.castShadow = true;
    this.yaprak.customDepthMaterial = new THREE.ShaderMaterial({
      uniforms: this.u,
      defines: { DERIN: 1 },
      side: THREE.DoubleSide,
      vertexShader: VERT,
      fragmentShader: 'void main() { gl_FragColor = vec4(1.); }',
    });
    this.sahne.add(this.yaprak);
    // Noktanın içindeki gökada: çıkış geçişinde ekranı doldurur
    this.disk ??= new THREE.Mesh(
      new THREE.CircleGeometry(1, 96),
      new THREE.ShaderMaterial({
        uniforms: { t: { value: null }, uE: { value: new THREE.Vector2(1, 1) }, uK: { value: 1 } },
        vertexShader:
          'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: /* glsl */ `
          uniform sampler2D t;
          uniform vec2 uE;
          varying vec2 vP;
          void main() {
            vec2 q = vP * uE;
            vec3 c = texture2D(t, clamp(q * .5 + .5, .002, .998)).rgb;
            vec3 gece = vec3(.0052, .0103, .0578);
            float dis = max(abs(q.x), abs(q.y));
            gl_FragColor = vec4(mix(c, gece, smoothstep(.8, 1.02, dis)), 1.);
          }
        `,
      }),
    );
    this.sahne.add(this.disk);
    this.disk.visible = false;
  }

  acilar(f) {
    this.a = f.map((x) => kis(x) * Math.PI);
    this.plan.forEach((q, i) => {
      this.u.uKat.value[i].set(q.eksen, q.yer, q.yon, this.a[i] ?? 0);
    });
    const kat = this.a.slice(0, 7).reduce((x, y) => x + y / Math.PI, 0);
    this.u.uTop.value = KAL * 2 ** kat;
    this.u.uKat7.value = yum(3, 7, kat);
    return kat;
  }

  // Basılı tutunca sekizinci katı dener
  bas(acik) {
    this.zorla = acik;
  }

  dokun() {
    return null;
  }

  isikla(x, y, r) {
    this.isik.position.set(x - r * 0.9, y + r * 1.0, r * 2.2);
    this.isik.target.position.set(x, y, 0);
    Object.assign(this.isik.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 0.1, far: r * 6 });
    this.isik.shadow.camera.updateProjectionMatrix();
  }

  bakis(kat, yakin, egim, don = 0) {
    const [mx, my] = this.merkez;
    const x = mx * yum(0.5, 5, kat);
    const y = my * yum(0.5, 5, kat);
    const d = this.uzaklik * yakin;
    const z = this.u.uTop.value * 0.5 * yum(5, 7, kat);
    this.kamera.position.set(
      x + Math.sin(don) * Math.sin(egim) * d,
      y - Math.cos(don) * Math.sin(egim) * d,
      z + Math.cos(egim) * d,
    );
    this.kamera.up.set(0, 1, 0);
    this.kamera.lookAt(x, y, z);
    this.isikla(x, y, Math.max(3.4, d * 0.42 * Math.max(1, this.en)));
  }

  kare(s) {
    // Son cümle, ilk katlarda arka yüzde görünmesin
    this.u.uSonda.value = s.sonda ? 1 : 0;
    if (s.sonda) {
      this.kareSon(s);
      return;
    }
    this.yaprak.rotation.set(0, 0, 0);
    this.yaprak.position.set(0, 0, 0);
    this.disk.visible = false;
    this.u.uIz.value = this.dunden ? 1 : 0;
    const p = s.p;
    // Sekizinciye zorlama: kalkar, titrer, geri yaylanır
    this.zor += ((this.zorla ? 1 : 0) - this.zor) * Math.min(1, s.dt * (this.zorla ? 3 : 14));
    const f = Array.from({ length: 7 }, (_, i) => yum(...ilkKat(i), p));
    if (p < 0.03) {
      // Daha katlanmadan köşesi kıpırdar: "beni katla"
      f[0] = 0.035 + Math.sin(s.t * 1.6) * 0.03;
      f[0] *= yum(0.6, 2, s.t) * (1 - yum(0.012, 0.03, p));
    }
    f.push(this.zor * (0.2 + Math.sin(s.t * 47) * 0.008 * this.zor));
    const kat = this.acilar(f);
    const yaklas = yum(1.2, 6.6, kat);
    const dar = Math.max(1, 0.8 / this.en);
    const uz = ara(1, 0.27 * dar, yaklas);
    this.bakis(
      kat,
      uz * ara(1, 1.12, s.cik),
      yum(2, 7, kat) * 0.98,
      yum(3, 7, kat) * 0.5 + (p - 0.6) * 0.5 * yum(5, 7, kat) + s.fare.x * 0.06 * yaklas,
    );
    this.yerles(s, 0.17, 0.16, yum(3, 6.5, kat));
  }

  // Sondaki açılış. gir: gökadadan uzaklaşma, p: açılma, çevirme
  kareSon(s) {
    const { gir, p } = s;
    this.kaydir(0, 0);
    this.u.uIz.value = 1;
    const ac = yum(0.1, 0.52, p);
    const f = Array.from({ length: 7 }, (_, i) => {
      const bas = (6 - i) / 7;
      return 1 - yum(bas, bas + 1 / 7 + 0.03, ac * 1.03);
    });
    f.push(0);
    const kat = this.acilar(f);
    const cevir = yum(0.55, 0.78, p);
    this.yaprak.rotation.y = cevir * Math.PI;
    this.yaprak.position.z = Math.sin(cevir * Math.PI) * this.K * 0.5 + 0.01;
    const n = katla(this.nokta, this.plan.slice(0, 7), this.a, KAL);
    this.disk.visible = p < 0.1 && gir > 0;
    if (gir < 1) {
      // Kamera noktanın dibinden başlar; uzaklık üstel büyür
      const R = this.noktaR;
      const tan = Math.tan((15 * Math.PI) / 180);
      const yakin = R / Math.hypot(tan * this.en, tan);
      const son = this.uzaklik * 0.36 * Math.max(1, 0.8 / this.en);
      const e = yum(0, 1, gir);
      const d = yakin * Math.pow(son / yakin, e);
      const orta = yum(0.55, 1, gir);
      const x = ara(n[0], this.merkez[0], orta);
      const y = ara(n[1], this.merkez[1], orta);
      const ust = n[2] + 0.02;
      const eg = yum(0.45, 1, gir) * 0.7;
      this.kamera.position.set(x, y - Math.sin(eg) * d, ust + Math.cos(eg) * d);
      this.kamera.lookAt(x, y, ust);
      this.isikla(x, y, Math.max(3.4, d * 0.5));
      this.disk.position.set(n[0], n[1], ust);
      this.disk.scale.setScalar(R);
      // Başlangıçta disk ekranı tam kaplar: köşegen = yarıçap
      const kos = Math.hypot(this.en, 1);
      this.disk.material.uniforms.uE.value.set(kos / this.en, kos);
      return;
    }
    this.disk.position.set(n[0], n[1], n[2] + 0.02);
    const uz = ara(1, 0.36 * Math.max(1, 0.8 / this.en), yum(0, 6.5, kat));
    this.bakis(kat, uz * (1 + Math.sin(cevir * Math.PI) * 0.35), 0.7 * yum(0, 7, kat));
  }
}
