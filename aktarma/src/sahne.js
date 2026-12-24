// Sahne: şehir, ışık, araçlar ve kamera bir arada
import * as THREE from 'three';
import {
  HATLAR,
  YOL,
  BAS,
  YOLSONU,
  MERKEZ,
  kis,
  ara,
  kar,
  yolcu,
  hedef,
  goz,
  kamera,
  haritaya,
  kesitAc,
  konum,
  aracYeri,
  kediCizgisi,
} from './harita.js';
import { U, DUZ } from './sehir/malzeme.js';
import { kesitDokusu, zemin, su, duvarlar, binalar, agaclar } from './sehir/zemin.js';
import { hatlar, anitlar, insanKur, Trafik } from './sehir/yapi.js';
import { Araclar } from './arac.js';
import { Akbil } from './akbil.js';
import { gun } from './gun.js';

const FOV = 30;
const N = 720;

export class Sahne {
  constructor(tuval) {
    const r = (this.r = new THREE.WebGLRenderer({
      canvas: tuval,
      antialias: false,
      powerPreference: 'high-performance',
    }));
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.toneMapping = THREE.NoToneMapping;
    r.info.autoReset = false;

    const s = (this.s = new THREE.Scene());
    s.fog = new THREE.FogExp2('#ffffff', 0.0016);
    this.k = new THREE.PerspectiveCamera(FOV, 1, 2, 5200);

    kesitDokusu();
    s.add(zemin());
    this.su = su();
    s.add(this.su);
    this.duvar = duvarlar();
    s.add(this.duvar);

    const b = (this.bina = binalar());
    s.add(b, agaclar(b.userData.liste));
    this.anit = anitlar();
    this.hat = hatlar();
    s.add(this.hat, this.anit);
    s.add(insanKur());

    this.trafik = new Trafik();
    s.add(this.trafik.g);
    this.arac = new Araclar();
    s.add(this.arac.g);
    this.akbil = new Akbil();
    s.add(this.akbil.g);

    this.gunes = new THREE.DirectionalLight('#fff', 2.6);
    this.gunes.castShadow = true;
    this.gunes.shadow.mapSize.set(2048, 2048);
    this.gunes.shadow.bias = -0.0006;
    this.gunes.shadow.normalBias = 0.25;
    this.gunes.shadow.radius = 2.2;
    s.add(this.gunes, this.gunes.target);
    this.hemi = new THREE.HemisphereLight('#cfe6f5', '#a89f86', 1.6);
    s.add(this.hemi);
    this.lamba = new THREE.PointLight('#ffc98a', 0, 34, 1.4);
    s.add(this.lamba);

    this.gok();
    this.rota();
    this.post();
    this.olcek = 1;
    this.bak = { x: 0, y: 0 };
    this.kay = [0, 0];
    this.dik = 0;
    this.sepya = 0;
    this.boya = 0;
    this.son = -1;
    this.sars = 0;
    this.kk = { v: [0, 0, 0] };

    s.traverse((m) => {
      if (m.isMesh && !m.isInstancedMesh && m.geometry && !m.geometry.boundingSphere) {
        m.geometry.computeBoundingSphere();
      }
    });
  }

  gok() {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(4600, 24, 14),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: U,
        vertexShader:
          'varying vec3 w; void main(){ w=position; gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.); }',
        fragmentShader: `
          varying vec3 w;
          uniform vec3 uGok,uUfuk,uGunes,uGunesR;
          uniform float uGece,uT;
          float h(vec3 p) {
            return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);
          }
          float hv(vec2 p) {
            return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);
          }
          float gu(vec2 p) {
            vec2 i=floor(p),f=fract(p);
            f=f*f*(3.-2.*f);
            return mix(mix(hv(i),hv(i+vec2(1,0)),f.x),mix(hv(i+vec2(0,1)),hv(i+vec2(1,1)),f.x),f.y);
          }
          void main() {
            vec3 d=normalize(w);
            float y=max(d.y,0.);
            vec3 c=mix(uUfuk,uGok,smoothstep(0.,.42,y));
            float s=max(dot(d,normalize(uGunes)),0.);
            c+=uGunesR*(pow(s,700.)*2.*(1.-.4*uGece)+pow(s,14.)*.22);
            vec2 b=vec2(atan(d.x,d.z)*3.,d.y*13.);
            float bu=gu(b*vec2(1.6,1.)+uT*.01)*.6+gu(b*vec2(4.,2.4)-uT*.014)*.4;
            bu*=smoothstep(.02,.09,d.y)*smoothstep(.5,.16,d.y);
            c=mix(c,mix(vec3(1.),uUfuk*1.1,.45),smoothstep(.52,.72,bu)*.62*(1.-.7*uGece));
            vec3 q=floor(d*190.);
            float yl=step(.9972,h(q))*(.5+.5*sin(uT*2.+h(q+3.)*30.));
            c+=vec3(yl)*smoothstep(.55,1.,uGece)*smoothstep(.03,.3,d.y)*.8;
            gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
          }
        `,
      }),
    );

    m.frustumCulled = false;
    m.renderOrder = -5;
    this.s.add(m);
  }

  rota() {
    // Bütün hatların renkli tek çizgisi; sonda kediye dönüşür
    const l = [];
    const c = new THREE.Color();

    HATLAR.forEach((h, i) => {
      const n = Math.max(6, Math.round((h.s1 - h.s0) / 5));
      for (let j = 0; j <= n; j++) {
        const p = YOL[i].yer(h.s0 + ((h.s1 - h.s0) * j) / n);
        l.push([p[0], p[2], h.renk]);
      }
      if (h.tepe) {
        for (let j = n - 1; j >= 0; j--) {
          const p = YOL[i].yer((h.s1 * j) / n);
          l.push([p[0] - 7, p[2] + 3, h.renk]);
        }
      }
    });

    const uz = [0];
    for (let i = 1; i < l.length; i++) {
      uz.push(uz[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]));
    }
    const T = uz.at(-1) + Math.hypot(l[0][0] - l.at(-1)[0], l[0][1] - l.at(-1)[1]);
    const A = [];
    let k = 0;

    for (let i = 0; i < N; i++) {
      const s = (i / N) * T;
      while (k < l.length - 1 && uz[k + 1] < s) {
        k++;
      }
      const a = l[k];
      const b = l[(k + 1) % l.length];
      const g = (k + 1 < l.length ? uz[k + 1] : T) - uz[k];
      const t = kis((s - uz[k]) / (g || 1));
      A.push([kar(a[0], b[0], t), kar(a[1], b[1], t), a[2]]);
    }

    const B = kediCizgisi(N).map(([x, y]) => [MERKEZ[0] - 34 + x * 215, MERKEZ[2] - y * 215]);
    this.kediNokta = B;

    const at = { aA: [], aB: [], aA0: [], aA1: [], aB0: [], aB1: [], aY: [], aS: [], aR: [] };
    const I = [];

    for (let i = 0; i <= N; i++) {
      for (const y of [-1, 1]) {
        const q = i % N;
        const o = (i + N - 2) % N;
        const n = (i + 2) % N;
        at.aA.push(A[q][0], A[q][1]);
        at.aB.push(...B[q]);
        at.aA0.push(A[o][0], A[o][1]);
        at.aA1.push(A[n][0], A[n][1]);
        at.aB0.push(...B[o]);
        at.aB1.push(...B[n]);
        at.aY.push(y);
        at.aS.push(i / N);
        c.set(A[q][2]);
        at.aR.push(c.r, c.g, c.b);
        if (i < N && y > 0) {
          const v = i * 2;
          I.push(v, v + 1, v + 2, v + 2, v + 1, v + 3);
        }
      }
    }

    const g = new THREE.BufferGeometry();
    g.setIndex(I);
    g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array((N + 1) * 6), 3));

    for (const [ad, v] of Object.entries(at)) {
      g.setAttribute(
        ad,
        new THREE.Float32BufferAttribute(
          v,
          ad === 'aR'
            ? 3
            : ad.length > 2 || ad === 'aA' || ad === 'aB'
              ? ad === 'aY' || ad === 'aS'
                ? 1
                : 2
              : 1,
        ),
      );
    }

    this.ru = { uM: { value: 0 }, uC: { value: 0 }, uG: { value: 6 }, uO: { value: 0 }, uK: { value: 0 } };

    const mal = (kal, renk) =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthTest: false,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: this.ru,
        vertexShader: `
          attribute vec2 aA,aB,aA0,aA1,aB0,aB1;
          attribute float aY,aS;
          attribute vec3 aR;
          uniform float uM,uG,uK;
          varying vec3 vR;
          varying float vS;
          void main() {
            vR=aR;
            vS=aS;
            float m=smoothstep(0.,1.,clamp(uM*1.5-abs(aS-.5)*1.,0.,1.));
            vec2 p=mix(aA,aB,m),a=mix(aA0,aB0,m),b=mix(aA1,aB1,m);
            vec2 d=normalize(b-a+1e-4);
            p+=vec2(-d.y,d.x)*aY*(uG+${kal});
            gl_Position=projectionMatrix*viewMatrix*vec4(p.x,${(60 + (renk ? 1 : 0)).toFixed(1)},p.y,1.);
          }
        `,
        fragmentShader: `
          uniform float uC,uO;
          varying vec3 vR;
          varying float vS;
          void main() {
            if(vS>uC) discard;
            gl_FragColor=vec4(${renk ? 'vR' : 'vec3(1.,.98,.94)'},uO);
            \n#include <colorspace_fragment>\n
          }
        `,
      });

    this.rotaG = new THREE.Group();
    [
      ['3.2', 0],
      ['0.0', 1],
    ].forEach(([w, r], i) => {
      const m = new THREE.Mesh(g, mal(w, r));
      m.frustumCulled = false;
      m.renderOrder = 1000 + i;
      this.rotaG.add(m);
    });

    this.kagit = new THREE.Mesh(
      new THREE.PlaneGeometry(5000, 5000).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({
        color: '#f3ecdd',
        transparent: true,
        opacity: 0,
        depthTest: false,
        depthWrite: false,
        fog: false,
      }),
    );

    this.kagit.position.y = 55;
    this.kagit.renderOrder = 900;
    this.kagit.position.set(MERKEZ[0], 55, MERKEZ[2]);

    // Yüz: durak noktaları göz olur
    this.yuz = new THREE.Group();
    const M = (r) =>
      new THREE.MeshBasicMaterial({ color: r, transparent: true, opacity: 0, depthTest: false, fog: false });
    const ek = (geo, r, x, y, sx = 1, sy = 1) => {
      const m = new THREE.Mesh(geo, M(r));
      m.rotation.x = -Math.PI / 2;
      m.position.set(MERKEZ[0] - 34 + x * 215, 62, MERKEZ[2] - y * 215);
      m.scale.set(sx, sy, 1);
      m.renderOrder = 1003;
      this.yuz.add(m);
      return m;
    };
    const D = new THREE.CircleGeometry(1, 32);
    const H = new THREE.RingGeometry(0.62, 1, 32);
    const Ç = new THREE.PlaneGeometry(1, 1);

    this.gozler = [ek(D, '#22303a', -0.22, 0.48, 15, 19), ek(D, '#22303a', 0.22, 0.48, 15, 19)];
    ek(D, '#ffffff', -0.2, 0.52, 5, 5);
    ek(D, '#ffffff', 0.24, 0.52, 5, 5);
    ek(D, '#e4571b', 0, 0.32, 9, 6);
    for (const s of [-1, 1]) {
      for (const [y, e] of [
        [0.36, 0.1],
        [0.27, -0.08],
      ]) {
        const m = ek(Ç, '#22303a', s * 0.42, y, 62, 3);
        m.rotation.z = s * e;
      }
    }
    this.s.add(this.kagit, this.rotaG, this.yuz);
  }

  post() {
    const T = () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
    this.b1 = T();
    this.b2 = T();

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    const v = 'varying vec2 v; void main(){ v=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }';

    this.bul = new THREE.ShaderMaterial({
      depthTest: false,
      uniforms: { t: { value: null }, d: { value: new THREE.Vector2() }, uOd: { value: 0.5 } },
      vertexShader: v,
      fragmentShader: `
        varying vec2 v;
        uniform sampler2D t;
        uniform vec2 d;
        uniform float uOd;
        void main() {
          float k=smoothstep(.10,.55,abs(v.y-uOd));
          vec2 e=d*(.35+k*1.3);
          vec3 c=texture2D(t,v).rgb*.196;
          float w[4];
          w[0]=.175;
          w[1]=.121;
          w[2]=.066;
          w[3]=.040;
          for(int i=0;i<4;i++) {
            vec2 o=e*(float(i)*2.+1.4);
            c+=(texture2D(t,v+o).rgb+texture2D(t,v-o).rgb)*w[i];
          }
          gl_FragColor=vec4(c,1.);
        }
      `,
    });

    this.bir = new THREE.ShaderMaterial({
      depthTest: false,
      uniforms: {
        t: { value: null },
        b: { value: null },
        uOd: { value: 0.5 },
        uTs: { value: 1 },
        uSep: { value: 0 },
        uAl: { value: 0 },
        uGece: U.uGece,
      },
      vertexShader: v,
      fragmentShader: `
        varying vec2 v;
        uniform sampler2D t,b;
        uniform float uOd,uTs,uSep,uAl,uGece;
        void main() {
          vec3 a=texture2D(t,v).rgb, u=texture2D(b,v).rgb;
          float k=smoothstep(.13,.40,abs(v.y-uOd))*uTs;
          vec3 c=mix(a,u,k);
          vec3 par=max(u-.82,0.);
          c+=par*(.35+.5*uGece);
          c*=mix(1.,.98-.34*pow(length((v-.5)*vec2(.95,1.05)),2.4)*1.5,uTs);
          float l=dot(c,vec3(.2126,.7152,.0722));
          c=mix(vec3(l),c,1.08);
          c=c/(1.+max(c-.72,0.)*.55);
          c=mix(c,vec3(l*1.05,l*.82,l*.56)*1.08,uSep*.92);
          gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
          gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
        }
      `,
    });

    this.uc = new THREE.Mesh(g, this.bir);
    this.uc.frustumCulled = false;
    this.ps = new THREE.Scene();
    this.ps.add(this.uc);
    this.pk = new THREE.Camera();
  }

  boyut(w, h, oran) {
    this.w = w;
    this.h = h;
    this.en = w / h;
    this.dik = w / h < 0.85 ? 1 : 0;
    this.oran = oran;
    this.r.setPixelRatio(1);
    this.r.setSize(Math.round(w * oran), Math.round(h * oran), false);
    const x = Math.round(w * oran);
    const y = Math.round(h * oran);
    this.rt.setSize(x, y);
    this.b1.setSize(x >> 1, y >> 1);
    this.b2.setSize(x >> 1, y >> 1);
  }

  uzat(u) {
    const h = haritaya(u);
    return this.dik
      ? kar(1.5, 1.95 * Math.max(1, 0.5 / this.en), h)
      : this.en < 1.35
        ? kar(1.15, 1.45, h)
        : 1;
  }

  yerlestir(u, t, dt) {
    const h = haritaya(u);
    const y = yolcu(u);
    const T = hedef(u);
    const [az, el] = kamera(u);
    const G = goz(u, this.uzat(u));
    const k = this.k;
    const d = Math.hypot(G[0] - T[0], G[1] - T[1], G[2] - T[2]);

    // Elle bakınma: küçük bir yay, bırakınca döner
    const a = ((az + this.bak.x * (1 - h)) * Math.PI) / 180;
    const e = (kis(el + this.bak.y * (1 - h), 3, 88) * Math.PI) / 180;
    k.position.set(
      T[0] + d * Math.sin(a) * Math.cos(e),
      T[1] + d * Math.sin(e),
      T[2] + d * Math.cos(a) * Math.cos(e),
    );
    if (this.sars > 0.01) {
      k.position.y += Math.sin(t * 60) * this.sars * 0.25;
      this.sars *= Math.exp(-dt * 6);
    }

    k.up.set(0, 1, 0);
    k.lookAt(T[0], T[1], T[2]);
    k.fov = FOV;
    k.aspect = this.en;
    k.near = d > 400 ? 40 : d > 90 ? 6 : 2;
    k.updateProjectionMatrix();
    k.projectionMatrix.elements[8] = this.kay[0];
    k.projectionMatrix.elements[9] = this.kay[1];
    k.projectionMatrixInverse.copy(k.projectionMatrix).invert();
    k.updateMatrixWorld();

    return { y, T, d, h };
  }

  ciz(u, t, dt) {
    const { y, T, d, h } = this.yerlestir(u, t, dt);
    const g = gun(u, h);
    const hat = konum(u).i;

    U.uT.value = t;
    U.uGece.value = g.n;
    U.uGunes.value.set(...g.y);
    U.uGunesR.value.copy(g.r).multiplyScalar(g.g / 3);
    U.uGok.value.copy(g.c[0]);
    U.uUfuk.value.copy(g.c[1]);
    U.uSu1.value.copy(g.c[2]);
    U.uSu2.value.copy(g.c[3]);
    const sis = ((0.00125 + 0.0004 * g.n) * (1 - h) ** 2) / Math.max(1, d / 170);
    U.uSis.value = sis;
    this.s.fog.density = sis;
    this.s.fog.color.copy(g.c[1]);

    const ko = kesitAc(u);
    U.uKesD.value.set(...ko);
    this.duvar.userData.gor.forEach((q, i) => {
      q.value = 1 - ara(ko[i], 40, 120);
    });
    this.duvar.userData.gor[0].value *= 1 - ara((u - BAS[2]) / HATLAR[2].boy, 0.93, 0.965);
    this.duvar.visible = Math.min(...ko) < 120;

    this.gunes.color.copy(g.r);
    this.gunes.intensity = g.g;
    this.hemi.color.copy(g.c[0]).lerp(g.c[1], 0.45);
    this.hemi.groundColor
      .set('#a08c6c')
      .lerp(g.c[1], 0.3)
      .multiplyScalar(1 - 0.55 * g.n);
    this.hemi.intensity = kar(1.75, 1.9, g.n);

    const R = kis(d * 0.62, 34, 150);
    const sc = this.gunes.shadow.camera;
    const adim = R / 512;
    this.gunes.target.position.set(
      Math.round(T[0] / adim) * adim,
      Math.max(T[1] - 4, -30),
      Math.round(T[2] / adim) * adim,
    );
    this.gunes.position.copy(this.gunes.target.position).addScaledVector(U.uGunes.value, 330);
    if (Math.abs(sc.right - R) > R * 0.02) {
      sc.left = sc.bottom = -R;
      sc.right = sc.top = R;
      sc.near = 40;
      sc.far = 640;
      sc.updateProjectionMatrix();
    }
    this.gunes.castShadow = h < 0.5;

    const hiz = dt > 0 ? (y.x - (this.ox ?? y.x)) / dt : 0;
    this.ox = y.x;
    this.arac.guncel(u, t, dt, hiz);
    const sv = aracYeri(9, u) ?? 0;
    const vp = YOL[9].yer(sv);
    const vy = YOL[9].yon(sv, 3);
    U.uVapur.value.set(vp[0], vp[2], vy[0], vy[2]);
    const vh = Math.abs(sv - (this.osv ?? sv)) / Math.max(dt, 0.004);
    this.osv = sv;
    U.uVapurHiz.value += (kis(vh / 22) - U.uVapurHiz.value) * (1 - Math.exp(-dt * 1.6));

    if (hat === 9 && !y.hava) {
      y.y += Math.sin(t * 1.2) * 0.12;
    }
    this.akbil.guncel(y, t, dt, this.k.position);
    this.akbil.g.visible = h < 0.6;
    this.trafik.guncel(t, dt, y, this.k.position, hat);

    this.renkle(dt);
    this.lamba.intensity = 150 * ara(g.n, 0.3, 0.9) * (1 - h);
    this.lamba.position
      .set(y.x, y.y + 4, y.z)
      .addScaledVector(this.k.position.clone().sub(this.lamba.position).normalize(), 6);

    // Harita ve kedi
    const v = kis((u - YOLSONU) / 5.2);
    const rt = this.ru;
    this.rotaG.visible = this.kagit.visible = h > 0.02;
    if (h > 0.02) {
      rt.uO.value = ara(h, 0.25, 0.8);
      rt.uC.value = ara(v, 0.2, 0.46) * 1.001;
      rt.uM.value = ara(v, 0.56, 0.84);
      rt.uG.value = 4.6 + 1.6 * ara(v, 0.6, 0.85);
      this.kagit.material.opacity = 0.2 * ara(h, 0.4, 1) + 0.76 * ara(v, 0.54, 0.8);
    }
    const yz = ara(v, 0.84, 0.95);
    this.yuz.visible = yz > 0.01;
    this.yuz.children.forEach((m) => {
      m.material.opacity = yz;
    });
    const gk = Math.max(0, Math.sin(t * 1.7) - 0.985) * 66;
    this.gozler.forEach((m) => {
      m.scale.y = 19 * (1 - kis(gk) * 0.92);
    });

    const od = 0.5 + this.kay[1] * -0.5;
    this.bul.uniforms.uOd.value = this.bir.uniforms.uOd.value = od;
    this.bir.uniforms.uTs.value = (1 - h) * 0.92;
    this.bir.uniforms.uSep.value +=
      ((this.sepya ? 1 : 0) - this.bir.uniforms.uSep.value) * (1 - Math.exp(-dt * 4));

    this.sun();
    return { y, d, h, hat };
  }

  sun() {
    const r = this.r;
    r.info.reset();
    r.setRenderTarget(this.rt);
    r.render(this.s, this.k);
    this.cagri = r.info.render.calls;
    this.ucgen = r.info.render.triangles;
    this.uc.material = this.bul;
    const q = this.bul.uniforms;
    q.t.value = this.rt.texture;
    q.d.value.set(1 / this.b1.width, 0);
    r.setRenderTarget(this.b1);
    r.render(this.ps, this.pk);
    q.t.value = this.b1.texture;
    q.d.value.set(0, 1 / this.b1.height);
    r.setRenderTarget(this.b2);
    r.render(this.ps, this.pk);
    this.uc.material = this.bir;
    this.bir.uniforms.t.value = this.rt.texture;
    this.bir.uniforms.b.value = this.b2.texture;
    r.setRenderTarget(null);
    r.render(this.ps, this.pk);
  }

  // Balat'ı boya: evler dalga dalga renk değiştirir
  boyaBasla(x, z) {
    const m = this.bina.children[0];
    const n = m.count;
    const c = new THREE.Color();
    const R = ['#ff5d5d', '#ffb02e', '#ffe14d', '#4fd08a', '#38b6ff', '#8d6bff', '#ff7ac8', '#2fd3c4'];
    this.boyama = {
      t: 0,
      x,
      z,
      eski: m.instanceColor.array.slice(),
      yeni: new Float32Array(n * 3),
      L: this.bina.userData.liste,
      n,
    };
    for (let i = 0; i < n; i++) {
      c.set(R[Math.floor(Math.random() * R.length)]);
      c.toArray(this.boyama.yeni, i * 3);
    }
  }

  renkle(dt) {
    const b = this.boyama;
    if (!b) return;
    b.t += dt;
    const a = this.bina.children[0].instanceColor;
    for (let i = 0; i < b.n; i++) {
      const k = kis((b.t * 90 - Math.hypot(b.L[i].x - b.x, b.L[i].z - b.z)) / 24);
      if (k <= 0) continue;
      for (let j = 0; j < 3; j++) {
        a.array[i * 3 + j] = kar(b.eski[i * 3 + j], b.yeni[i * 3 + j], k);
      }
    }
    a.needsUpdate = true;
    if (b.t > 8) {
      this.boyama = null;
    }
  }

  ekranda(x, y, z) {
    const v = new THREE.Vector3(x, y, z).project(this.k);
    return [((v.x + 1) / 2) * this.w, ((1 - v.y) / 2) * this.h, v.z];
  }
}
