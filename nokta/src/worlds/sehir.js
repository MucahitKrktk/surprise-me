// Şehir dünyası
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Dunya, GURULTU, rastgele } from './ortak.js';
import { tamEkran, tamEkranVert } from '../kompozit.js';
import { kar, yumusak } from '../yolculuk.js';

const AY = new THREE.Vector3(9, 31, -120);
const AY_R = 15;

// Her şey gri çizilir; renge son geçişte, piksel piksel "ya o ya bu" diye karar verilir.
const yapiVert = /* glsl */ `
#ifdef USE_INSTANCING
  attribute vec4 aB;
#endif
  varying vec3 vN, vD, vYer;
  varying vec4 vB;
  void main() {
    vec4 p = vec4(position,1.);
    vN = normal;
    vYer = position;
    vB = vec4(1.);
#ifdef USE_INSTANCING
    p = instanceMatrix*p;
    vN = mat3(instanceMatrix)*(normal/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz)));
    vB = aB;
#endif
    vec4 w = modelMatrix*p;
    vD = w.xyz;
    vN = normalize(vN);
    gl_Position = projectionMatrix*viewMatrix*w;
  }
`;

const yapiFrag = /* glsl */ `
  uniform float uTon, uPencere, uT, uEn, uSon;
  uniform vec2 uFare, uCoz;
  varying vec3 vN, vD, vYer;
  varying vec4 vB;
  ${GURULTU}
  void main() {
    vec3 n = normalize(vN);
    float ay = max(dot(n,normalize(vec3(.75,.55,.38))),0.);
    float g = uTon*(.07+.62*ay)+.03*n.y;
    g += .10*max(n.z,0.)*uTon;
    if(uPencere>.5 && vB.w<1.) g *= .3+1.05*vB.w*vB.w;
    if(uPencere>.5 && abs(n.y)<.5) {
      vec2 k = abs(n.x)>.5 ? vec2(vYer.z*vB.z,vYer.y*vB.y) : vec2(vYer.x*vB.x,vYer.y*vB.y);
      k = k*vec2(1.35,1.15)+.5*vec2(vB.x,vB.y);
      vec2 c = floor(k), f = fract(k);
      vec2 e = gl_FragCoord.xy/uCoz*2.-1.;
      vec2 d = (e-uFare)*vec2(uEn,1.);
      float yak = .8*exp(-dot(d,d)*9.);
      float h = has2(c+vB.w*91.);
      float kir = step(.997,has2(c+floor(uT*3.)+vB.w));
      float ac = step(1.-(.17+yak)*uSon,h+kir*.0);
      float cam = step(.26,f.x)*step(f.x,.74)*step(.22,f.y)*step(f.y,.78);
      g = mix(g, mix(g*.45,1.25,ac), cam);
    }
    float sis = smoothstep(18.,120.,-vD.z+16.);
    g = mix(g,.2,sis*.75);
    if(vD.y<0.) g *= .55;
    gl_FragColor = vec4(vec3(g),1.);
  }
`;

const gokFrag = /* glsl */ `
  varying vec2 vUv;
  uniform float uT, uEn;
  ${GURULTU}
  void main() {
    vec2 q = vUv;
    float g = mix(.42,.035,smoothstep(.3,.95,q.y));
    float b = fbm2(vec2(q.x*uEn*2.2+uT*.008,q.y*9.));
    g += .16*smoothstep(.5,.8,b)*smoothstep(1.,.45,q.y);
    vec2 h = floor(q*vec2(uEn,1.)*95.);
    vec2 f = fract(q*vec2(uEn,1.)*95.);
    float y = has2(h);
    if(y>.988 && q.y>.45) g += step(length(f-.5),.3)*(.5+.6*sin(uT*2.+y*900.));
    gl_FragColor = vec4(vec3(g),1.);
  }
`;

const suFrag = /* glsl */ `
  varying vec3 vD;
  uniform float uT, uAyX;
  ${GURULTU}
  void main() {
    float z = -vD.z+30.;
    float n = gur2(vec2(vD.x*.35+uT*.25, vD.z*1.6-uT*.5))*.6+gur2(vec2(vD.x*1.1-uT*.4,vD.z*3.1+uT*.3))*.4;
    float yol = exp(-pow((vD.x-uAyX)/(3.4+z*.05),2.));
    float g = .035+.09*smoothstep(.55,.7,n)+yol*smoothstep(.42,.62,n)*1.15;
    gl_FragColor = vec4(vec3(g), mix(.62,.9,smoothstep(.5,.65,n)));
  }
`;

const titrekFrag = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D tG;
  uniform vec2 uCoz;
  uniform vec3 uAcik, uKoyu;
  float b2(vec2 a) {
    a=floor(a);
    return fract(a.x/2.+a.y*a.y*.75);
  }
  float b4(vec2 a) {
    return b2(.5*a)*.25+b2(a);
  }
  float b8(vec2 a) {
    return b4(.5*a)*.25+b2(a);
  }
  void main() {
    vec2 px = floor(vUv*uCoz);
    float g = texture2D(tG,(px+.5)/uCoz).r;
    gl_FragColor = vec4(mix(uKoyu,uAcik,step(b8(px)*.98+.012,g)),1.);
  }
`;

const tepe = (x, z) =>
  9.5 * Math.exp(-(((x + 13) / 13) ** 2) - ((z + 24) / 13) ** 2) +
  11 * Math.exp(-(((x - 27) / 15) ** 2) - ((z + 30) / 14) ** 2) +
  7 * Math.exp(-(((x + 42) / 16) ** 2) - ((z + 32) / 14) ** 2) +
  7 * Math.exp(-(((x - 60) / 16) ** 2) - ((z + 34) / 14) ** 2) -
  0.6;

const kutu = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z).toNonIndexed();
const sil = (a, b, h, x, y, z, n = 16) =>
  new THREE.CylinderGeometry(a, b, h, n).translate(x, y, z).toNonIndexed();
const kubbe = (r, x, y, z) =>
  new THREE.SphereGeometry(r, 22, 12, 0, 7, 0, Math.PI / 2).translate(x, y, z).toNonIndexed();
const birlestir = (l) => mergeGeometries(l);

function galata() {
  return birlestir([
    sil(2.05, 2.2, 8.6, 0, 4.3, 0, 24),
    sil(2.35, 2.35, 0.35, 0, 7.1, 0, 24),
    sil(1.95, 1.95, 1.5, 0, 9.1, 0, 24),
    sil(2.3, 2.3, 0.25, 0, 9.85, 0, 24),
    sil(1.6, 1.6, 0.8, 0, 10.2, 0, 24),
    sil(0.04, 2.15, 3.6, 0, 12.3, 0, 24),
    sil(0.04, 0.04, 1, 0, 14.4, 0, 6),
  ]);
}

function cami() {
  const p = [
    kutu(9, 3.4, 9, 0, 1.7, 0),
    kutu(7, 1.6, 7, 0, 4.1, 0),
    sil(3.1, 3.1, 1.1, 0, 5.3, 0, 24),
    kubbe(3.1, 0, 5.8, 0),
    sil(0.05, 0.05, 1.3, 0, 9.4, 0, 6),
    kutu(8, 2, 5, 0, 1, 7),
  ];
  for (const [x, z] of [
    [0, 3.4],
    [0, -3.4],
    [3.4, 0],
    [-3.4, 0],
  ]) {
    p.push(kubbe(2.1, x, 4.3, z));
  }
  for (const x of [-3.7, 3.7]) {
    for (const z of [-3.7, 3.7]) {
      p.push(kubbe(0.9, x, 4.2, z));
    }
  }
  for (let i = -3; i <= 3; i++) {
    p.push(kubbe(0.55, i * 1.15, 2, 8.6));
  }

  for (const [x, z] of [
    [-5.4, 5],
    [5.4, 5],
    [-5.4, -5],
    [5.4, -5],
  ]) {
    p.push(
      sil(0.3, 0.38, 11.5, x, 5.7, z, 10),
      sil(0.55, 0.4, 0.35, x, 7.6, z, 10),
      sil(0.55, 0.4, 0.35, x, 10, z, 10),
      sil(0.02, 0.36, 2.4, x, 12.6, z, 10),
    );
  }

  return birlestir(p);
}

function kopru() {
  const p = [];
  const U = 46;
  p.push(kutu(150, 0.35, 1.5, 0, 6, 0));
  for (const s of [-1, 1]) {
    for (const z of [-0.8, 0.8]) {
      p.push(kutu(0.7, 17, 0.5, (s * U) / 2, 8.5, z));
    }
    p.push(kutu(0.6, 0.6, 2, (s * U) / 2, 13, 0), kutu(0.6, 0.6, 2, (s * U) / 2, 16.6, 0));
  }
  const kablo = (x) =>
    Math.abs(x) <= U / 2 ? 7.2 + 9.6 * (x / (U / 2)) ** 2 : 16.8 - (Math.abs(x) - U / 2) * 0.42;

  for (let x = -48; x < 48; x += 1.6) {
    const a = kablo(x);
    const b = kablo(x + 1.6);
    const L = Math.hypot(1.6, b - a);
    const g = new THREE.BoxGeometry(L, 0.16, 0.16)
      .rotateZ(Math.atan2(b - a, 1.6))
      .translate(x + 0.8, (a + b) / 2, 0.8);
    p.push(g.toNonIndexed());
    if (a > 6.3) {
      p.push(kutu(0.07, a - 6, 0.07, x, (a + 6) / 2, 0.8));
    }
  }

  return birlestir(p);
}

function vapur() {
  return birlestir([
    kutu(5.2, 0.7, 1.5, 0, 0.35, 0),
    kutu(0.9, 0.45, 1.1, 2.9, 0.5, 0),
    kutu(0.9, 0.45, 1.1, -2.9, 0.5, 0),
    kutu(4.3, 0.65, 1.3, 0, 1.05, 0),
    kutu(3.2, 0.55, 1.1, 0, 1.7, 0),
    kutu(0.7, 0.5, 0.9, 1.1, 2.2, 0),
    sil(0.27, 0.32, 1.2, -0.3, 2.5, 0, 12),
  ]);
}

export class Sehir extends Dunya {
  constructor(renderer) {
    super({ fov: 37, ton: 0, kenar: '#ffcdb8', uzak: 260, dalga: 0 });
    this.piksel = 3;
    this.palet = 0;
    this.hedefG = new THREE.WebGLRenderTarget(4, 4, {
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
    });
    this.ort = {
      uT: { value: 0 },
      uEn: { value: 1 },
      uFare: { value: new THREE.Vector2(9, 9) },
      uCoz: { value: new THREE.Vector2(1, 1) },
      uSon: { value: 1 },
    };
    const mat = (ton, pencere = 0) =>
      new THREE.ShaderMaterial({
        uniforms: { ...this.ort, uTon: { value: ton }, uPencere: { value: pencere } },
        vertexShader: yapiVert,
        fragmentShader: yapiFrag,
      });
    const gok = tamEkran(
      new THREE.ShaderMaterial({
        uniforms: this.ort,
        vertexShader: tamEkranVert,
        fragmentShader: gokFrag,
        depthTest: false,
        depthWrite: false,
      }),
    );
    gok.renderOrder = -10;
    this.sahne.add(gok);
    const ay = new THREE.Mesh(
      new THREE.CircleGeometry(AY_R, 64),
      new THREE.ShaderMaterial({
        depthWrite: false,
        vertexShader:
          'varying vec2 vP; void main(){ vP=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: `
          varying vec2 vP;
          ${GURULTU} void main() {
            float k=fbm2(vP*2.1+3.);
            float kr=smoothstep(.45,.62,k);
            gl_FragColor=vec4(vec3(1.02-.42*kr-.16*pow(length(vP),3.)),1.);
          }
        `,
      }),
    );
    ay.position.copy(AY);
    ay.renderOrder = -9;
    this.sahne.add(ay);

    const kent = new THREE.Group();
    // Tepeler
    const yer = new THREE.PlaneGeometry(170, 60, 130, 50).rotateX(-Math.PI / 2).translate(6, 0, -34);
    const yp = yer.attributes.position;
    for (let i = 0; i < yp.count; i++) {
      yp.setY(i, tepe(yp.getX(i), yp.getZ(i)));
    }
    yer.computeVertexNormals();
    kent.add(new THREE.Mesh(yer, mat(0.3)));

    // Evler
    const r = rastgele(1453);
    const ev = [];
    const GX = -15;
    const GZ = -19;
    const CX = 27;
    const CZ = -28;

    for (let z = -11; z > -46; z -= 2.5) {
      for (let x = -66; x < 78; x += 2.35) {
        const px = x + (r() - 0.5) * 0.9;
        const pz = z + (r() - 0.5) * 0.9;
        const y = tepe(px, pz);
        if (y < 0.05 || r() < 0.07) continue;
        if (Math.hypot(px - GX, pz - GZ) < 4.1 || (Math.abs(px - CX) < 8.5 && Math.abs(pz - CZ - 1.5) < 9.5))
          continue;
        if (px > -42 && px < -34 && pz > -20) continue;
        ev.push([px, y, pz, 1.7 + r() * 0.9, 1.8 + r() * r() * 4.2, 1.7 + r() * 0.8, r(), r() < 0.62]);
      }
    }

    const govde = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat(0.72, 1), ev.length);
    const catili = ev.filter((e) => e[7]);
    const cati = new THREE.InstancedMesh(
      new THREE.ConeGeometry(0.76, 1, 4).rotateY(Math.PI / 4),
      mat(0.92),
      catili.length,
    );
    const o = new THREE.Object3D();
    const aB = new Float32Array(ev.length * 4);
    ev.forEach(([x, y, z, w, h, d, s], i) => {
      o.position.set(x, y + h / 2 - 0.5, z);
      o.scale.set(w, h + 1, d);
      o.updateMatrix();
      govde.setMatrixAt(i, o.matrix);
      aB.set([w, h + 1, d, s], i * 4);
    });
    govde.geometry.setAttribute('aB', new THREE.InstancedBufferAttribute(aB, 4));
    catili.forEach(([x, y, z, w, h, d], i) => {
      o.position.set(x, y + h + 0.42, z);
      o.scale.set(w * 1.04, 0.85, d * 1.04);
      o.updateMatrix();
      cati.setMatrixAt(i, o.matrix);
    });
    cati.geometry.setAttribute(
      'aB',
      new THREE.InstancedBufferAttribute(new Float32Array(catili.length * 4).fill(1), 4),
    );
    govde.frustumCulled = cati.frustumCulled = false;
    kent.add(govde, cati);

    const ekle = (g, m, x, y, z, k = 1) => {
      const a = new THREE.Mesh(g, m);
      a.position.set(x, y, z);
      a.scale.setScalar(k);
      kent.add(a);
      return a;
    };
    ekle(galata(), mat(1.05), GX, tepe(GX, GZ) - 0.6, GZ, 1.12);
    ekle(cami(), mat(1.02), CX, tepe(CX, CZ) - 1.2, CZ, 1.12);
    ekle(kopru(), mat(0.85), 62, 0, -52, 1.15);
    this.vapurlar = [
      ekle(vapur(), mat(1.35, 1), 0, 0, -3, 0.9),
      ekle(vapur(), mat(1.35, 1), 30, 0, -7, 0.75),
    ];
    this.sahne.add(kent);
    // Suya yansıyan ikinci kent
    const yansi = kent.clone();
    yansi.scale.y = -1;
    this.sahne.add(yansi);
    this.yansiVapur = this.vapurlar.map((v) => yansi.children[kent.children.indexOf(v)]);

    this.suU = { uT: this.ort.uT, uAyX: { value: 0 } };

    const su = new THREE.Mesh(
      new THREE.PlaneGeometry(420, 200).rotateX(-Math.PI / 2).translate(0, 0, -50),
      new THREE.ShaderMaterial({
        uniforms: this.suU,
        transparent: true,
        depthWrite: false,
        fragmentShader: suFrag,
        vertexShader:
          'varying vec3 vD; void main(){ vec4 w=modelMatrix*vec4(position,1.); vD=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
      }),
    );

    su.renderOrder = 5;
    this.sahne.add(su);

    // Martılar
    const mg = new THREE.BufferGeometry();
    mg.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(
        [-1, 0.25, 0, 0, 0, 0.22, 0, 0, -0.22, 1, 0.25, 0, 0, 0, -0.22, 0, 0, 0.22],
        3,
      ),
    );
    const mm = new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide });
    this.martilar = Array.from({ length: 13 }, (_, i) => {
      const m = new THREE.Mesh(mg, mm);
      m.userData = { f: i * 1.7, h: 5 + (i % 5) * 1.6, r: 6 + (i % 4) * 3.2, v: 0.16 + (i % 3) * 0.05 };
      m.renderOrder = 6;
      this.sahne.add(m);
      return m;
    });

    // Havai fişek
    this.FN = 900;
    this.fp = new Float32Array(this.FN * 3).fill(-999);
    this.fv = new Float32Array(this.FN * 3);
    this.fo = new Float32Array(this.FN);
    const fg = new THREE.BufferGeometry();
    fg.setAttribute('position', new THREE.BufferAttribute(this.fp, 3));
    this.fisekMat = new THREE.PointsMaterial({ color: '#ffffff', size: 2, sizeAttenuation: false });
    this.fisek = new THREE.Points(fg, this.fisekMat);
    this.fisek.frustumCulled = false;
    this.fisek.renderOrder = 7;
    this.sahne.add(this.fisek);
    this.fi = 0;

    this.tu = {
      tG: { value: this.hedefG.texture },
      uCoz: this.ort.uCoz,
      uAcik: { value: new THREE.Color() },
      uKoyu: { value: new THREE.Color() },
    };
    this.son = new THREE.Scene();

    this.son.add(
      tamEkran(
        new THREE.ShaderMaterial({
          uniforms: this.tu,
          vertexShader: tamEkranVert,
          fragmentShader: titrekFrag,
          depthTest: false,
        }),
      ),
    );

    this.sonKam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.renkKur('#ffcdb8', '#34051a');
    this.fareD = new THREE.Vector2();
    this.isin = new THREE.Raycaster();
  }

  renkKur(a, k) {
    this.tu.uAcik.value.set(a);
    this.tu.uKoyu.value.set(k);
  }

  boyutla(w, h) {
    super.boyutla(w, h);
    this.cozunurluk();
  }

  cozunurluk() {
    const W = Math.max(8, Math.round(this.w / this.piksel));
    const H = Math.max(8, Math.round(this.h / this.piksel));
    if (W === this.hedefG.width && H === this.hedefG.height) return;
    this.hedefG.setSize(W, H);
    this.ort.uCoz.value.set(W, H);
    this.fisekMat.size = this.piksel > 5 ? 1 : 2;
  }

  // Karenin gerçek ağırlığı: piksel başına bir bit.
  bayt() {
    return Math.ceil((this.hedefG.width * this.hedefG.height) / 8);
  }

  tikla(fare) {
    this.isin.setFromCamera(fare, this.kamera);
    const d = this.isin.ray;
    const k = (-14 - d.origin.z) / d.direction.z;
    const m = d.origin.clone().addScaledVector(d.direction, k);
    m.y = Math.max(m.y, 7);
    const halka = Math.random() < 0.4;

    for (let i = 0; i < 150; i++) {
      const j = this.fi++ % this.FN;
      const a = Math.random() * Math.PI * 2;
      const b = Math.acos(2 * Math.random() - 1);
      const v = halka ? 6.4 : 2 + Math.random() * 5.4;
      this.fp.set([m.x, m.y, m.z], j * 3);
      this.fv.set(
        [
          Math.sin(b) * Math.cos(a) * v,
          (halka ? Math.cos(b) : Math.sin(b) * Math.sin(a)) * v,
          (halka ? Math.sin(b) * Math.sin(a) : Math.cos(b)) * v,
        ],
        j * 3,
      );
      this.fo[j] = 1.3 + Math.random() * 1.2;
    }
  }

  guncelle({ t, dt, p, gir, cik, fare }) {
    this.ort.uT.value = t;
    this.ort.uEn.value = this.en;
    this.ort.uFare.value.lerp(fare, 1 - Math.exp(-dt * 8));
    this.fareD.lerp(fare, 1 - Math.exp(-dt * 2));
    const b = yumusak(0.76, 1, p);
    const a = yumusak(0, 0.76, p);
    const x = kar(kar(-24, 27, a), 9, b);
    const y = kar(kar(4.2, 7.4, a), 19, b) + (1 - yumusak(0, 1, gir)) * 5;
    const z = kar(kar(27, 25, a), 0, b) - 38 * yumusak(0, 0.8, cik) * 0.6;
    this.kamera.position.set(x + this.fareD.x * 1.2, y + this.fareD.y * 0.5, z);
    this._v.set(kar(x * 0.93 + 0.5, AY.x, b), kar(9.6, AY.y, b), kar(-24, AY.z, b));
    this.kamera.lookAt(this._v);
    // Ayın sudaki yolu, kamerayla ay arasındaki çizginin suya değdiği yer
    this.suU.uAyX.value = kar(this.kamera.position.x, AY.x, 0.2);

    this.vapurlar.forEach((v, i) => {
      v.position.x = i ? 40 - ((t * 0.75 + 20) % 90) : ((t * 0.9 + 30 + p * 26) % 100) - 50;
      v.position.y = Math.sin(t * 0.9 + i) * 0.07;
      this.yansiVapur[i].position.copy(v.position);
    });

    for (const m of this.martilar) {
      const d = m.userData;
      const f = t * d.v + d.f;
      m.position.set(
        x * 0.8 + Math.cos(f) * d.r * 1.6,
        d.h + Math.sin(t * 0.5 + d.f) * 0.8,
        6 + Math.sin(f) * d.r * 0.6,
      );
      m.rotation.y = -f;
      m.scale.set(0.55, 0.55 * (0.4 + Math.sin(t * 5 + d.f) * 1.3), 0.7);
      m.visible = b < 0.4;
    }

    for (let i = 0; i < this.FN; i++) {
      if (this.fo[i] <= 0) continue;
      this.fo[i] -= dt;
      const k = i * 3;
      const s = Math.exp(-dt * 1.1);
      this.fv[k] *= s;
      this.fv[k + 1] = this.fv[k + 1] * s - dt * 2.1;
      this.fv[k + 2] *= s;
      for (let j = 0; j < 3; j++) {
        this.fp[k + j] += this.fv[k + j] * dt;
      }
      if (this.fo[i] <= 0) {
        this.fp[k + 1] = -999;
      }
    }

    this.fisek.geometry.attributes.position.needsUpdate = true;
  }

  kapi() {
    return this.noktaEkranda(AY, AY_R * 0.97);
  }

  ciz(renderer, hedef) {
    renderer.setRenderTarget(this.hedefG);
    renderer.render(this.sahne, this.kamera);
    renderer.setRenderTarget(hedef);
    renderer.render(this.son, this.sonKam);
  }
}
