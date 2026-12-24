// Çizim sırası: gölge → dünya (HDR, 4x MSAA) → köşe karartması → göz uyumu → parıltı → film eğrisi
import * as THREE from 'three';
import { gecis, gurultu3, LUTUV } from './gok.js';

export class Motor {
  constructor(tuval) {
    this.r = new THREE.WebGLRenderer({
      canvas: tuval,
      antialias: false,
      powerPreference: 'high-performance',
    });
    const r = this.r;
    r.autoClear = false;
    r.outputColorSpace = THREE.LinearSRGBColorSpace;
    r.toneMapping = THREE.NoToneMapping;
    r.info.autoReset = false;
    this.gur = gurultu3();
    this.golgeler = [0, 1].map(() => ({ g0: this.golgeHedef(4096), g1: this.golgeHedef(3072), sahip: null }));
    for (const q of this.golgeler) {
      for (const h of [q.g0, q.g1]) {
        r.initRenderTarget(h);
        r.setRenderTarget(h);
        r.clear();
      }
    }
    r.setRenderTarget(null);
    this.kam = new THREE.PerspectiveCamera(50, 1, 0.1, 3e4);
    this.poz = [0, 1].map(
      () =>
        new THREE.WebGLRenderTarget(1, 1, {
          type: THREE.FloatType,
          minFilter: THREE.NearestFilter,
          magFilter: THREE.NearestFilter,
          depthBuffer: false,
        }),
    );
    this.ilk = true;

    const D = `
      uniform sampler2D uD;
      uniform vec2 uNF;
      float der(vec2 u) {
        float z=texture(uD,u).r*2.-1.;
        return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x));
      }
    `;

    this.ao = gecis(
      D +
        `
          uniform vec2 uP, uPx;
          vec3 yer(vec2 u) {
            float z=der(u);
            return vec3((u*2.-1.)*uP*z,-z);
          }
          void main() {
            vec3 p=yer(v);
            if(-p.z>1500.) {
              o=vec4(1.);
              return;
            }
            vec3 a=yer(v+vec2(uPx.x,0.))-p, a2=p-yer(v-vec2(uPx.x,0.)), b=yer(v+vec2(0.,uPx.y))-p, b2=p-yer(v-vec2(0.,uPx.y));
            if(abs(a2.z)<abs(a.z)) a=a2;
            if(abs(b2.z)<abs(b.z)) b=b2;
            vec3 N=normalize(cross(a,b));
            float R=clamp(-p.z*.035,.25,6.), pr=R/(-p.z*uP.y)*.5;
            float s=0., q=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831;
            for(int i=0;i<12;i++) {
              float t=(float(i)+.5)/12., an=q+float(i)*2.39996;
              vec2 u=v+vec2(cos(an)*uP.y/uP.x,sin(an))*pr*sqrt(t)*1.;
              vec3 w=yer(u)-p;
              float d=length(w);
              s+=max(0.,dot(w/d,N)-.08)*smoothstep(R*2.2,R*.3,d);
            }
            o=vec4(clamp(1.-s/12.*2.1,0.,1.),-p.z,0.,1.);
          }
        `,
      {
        uD: { value: null },
        uNF: { value: new THREE.Vector2() },
        uP: { value: new THREE.Vector2() },
        uPx: { value: new THREE.Vector2() },
      },
    );

    this.aoB = gecis(
      `
        uniform sampler2D uT;
        uniform vec2 uPx;
        void main() {
          vec4 c=texture(uT,v);
          float s=0.,w=0.;
          for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++) {
            vec4 q=texture(uT,v+vec2(x,y)*uPx);
            float k=exp(-abs(q.g-c.g)/(c.g*.02+.02));
            s+=q.r*k;
            w+=k;
          }
          o=vec4(s/w,c.g,0.,1.);
        }
      `,
      { uT: { value: null }, uPx: { value: new THREE.Vector2() } },
    );
    this.aoC = gecis(
      `
        uniform sampler2D uT, uA;
        void main() {
          vec3 c=texture(uT,v).rgb;
          float a=texture(uA,v).r;
          o=vec4(c*mix(vec3(a),vec3(1.),vec3(.16,.1,.07)*(1.-a)),1.);
        }
      `,
      { uT: { value: null }, uA: { value: null } },
    );
    this.par = gecis(
      `
        uniform sampler2D uT;
        uniform vec2 uPx;
        uniform float uE;
        void main() {
          vec3 s=vec3(0.);
          float w=0.;
          for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++) {
            vec3 q=max(texture(uT,v+vec2(x,y)*uPx).rgb,0.);
            q=min(q,vec3(40./max(uE,1e-4)));
            float k=(2.-abs(float(x)))*(2.-abs(float(y)));
            if(uE>0.) k/=1.+dot(q,vec3(.33))*uE;
            s+=q*k;
            w+=k;
          }
          o=vec4(s/w,1.);
        }
      `,
      { uT: { value: null }, uPx: { value: new THREE.Vector2() }, uE: { value: 0 } },
    );
    this.top = gecis(
      `
        uniform sampler2D uT, uU;
        uniform vec2 uPx;
        void main() {
          vec3 s=vec3(0.);
          for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++) s+=texture(uU,v+vec2(x,y)*uPx).rgb*(2.-abs(float(x)))*(2.-abs(float(y)))/16.;
          o=vec4(texture(uT,v).rgb*.5+s*.62,1.);
        }
      `,
      { uT: { value: null }, uU: { value: null }, uPx: { value: new THREE.Vector2() } },
    );
    this.olc = gecis(
      `
        uniform sampler2D uT, uO;
        uniform float uK;
        uniform vec2 uS;
        void main() {
          float s=0.,w=0.;
          for(int y=0;y<12;y++) for(int x=0;x<16;x++) {
            vec2 u=(vec2(x,y)+.5)/vec2(16.,12.);
            vec2 d=(u-.5)*2.;
            float k=1.2-dot(d,d)*.45;
            vec3 c=texture(uT,u).rgb;
            s+=log(max(dot(c,vec3(.25,.65,.1)),1e-4))*k;
            w+=k;
          }
          float L=clamp(exp(s/w),uS.x,uS.y);
          float e=texture(uO,vec2(.5)).r;
          o=vec4(uK>=1.?L:exp(mix(log(max(e,1e-4)),log(L),uK)),0.,0.,1.);
        }
      `,
      {
        uT: { value: null },
        uO: { value: null },
        uK: { value: 1 },
        uS: { value: new THREE.Vector2(0.004, 6) },
      },
    );

    this.son = gecis(
      `
        uniform sampler2D uT, uB, uO;
        uniform float uEv, uZ, uKar, uBeyaz, uDoy;
        uniform vec2 uC;
        vec3 agx(vec3 c) {
          const mat3 A=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);
          const mat3 B=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);
          c=A*c;
          c=clamp((log2(max(c,1e-10))+12.47393)/(4.026069+12.47393),0.,1.);
          vec3 x=c*c, y=x*x;
          c=15.5*y*x-40.14*y*c+31.96*y-6.868*x*c+.4298*x+.1191*c-.00232;
          float l=dot(c,vec3(.2126,.7152,.0722));
          c=pow(max(c,0.),vec3(1.22));
          c=l+(c-l)*1.0;
          float m=dot(c,vec3(.2126,.7152,.0722));
          c=m+uDoy*(c-m);
          return B*c;
        }
        void main() {
          vec2 d=v-.5;
          float L=texture(uO,vec2(.5)).r;
          float e=uEv*.235/pow(L,.86);
          vec3 c=texture(uT,v).rgb;
          vec3 b=texture(uB,v).rgb;
          c=mix(c,b,.055);
          c*=e*(1.-dot(d,d)*.55);
          c=clamp(agx(c),0.,1.);
          float g=fract(sin(dot(gl_FragCoord.xy+uZ*61.,vec2(12.9898,78.233)))*43758.5453)-.5;
          c+=g*.016*(1.-c*.5);
          c=mix(c,vec3(0.),uKar);
          c=mix(c,vec3(.93,.94,.95),uBeyaz);
          o=vec4(c,1.);
        }
      `,
      {
        uT: { value: null },
        uB: { value: null },
        uO: { value: null },
        uEv: { value: 1 },
        uZ: { value: 0 },
        uKar: { value: 0 },
        uBeyaz: { value: 0 },
        uDoy: { value: 1.14 },
        uC: { value: new THREE.Vector2() },
      },
    );

    // Bulut dokusu: döşenebilir Perlin ve Worley karışımı
    this.bt = new THREE.WebGLRenderTarget(1024, 1024, {
      type: THREE.HalfFloatType,
      depthBuffer: false,
      generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter,
      magFilter: THREE.LinearFilter,
      wrapS: THREE.RepeatWrapping,
      wrapT: THREE.RepeatWrapping,
    });

    gecis(
      `
        vec2 hs(vec2 p) {
          p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));
          return fract(sin(p)*43758.5453);
        }
        float pn(vec2 p, float f) {
          vec2 i=floor(p), t=fract(p), u=t*t*t*(t*(t*6.-15.)+10.);
#define G(a) dot(hs(mod(i+a,f))*2.-1.,t-a)
          return mix(mix(G(vec2(0.,0.)),G(vec2(1.,0.)),u.x),mix(G(vec2(0.,1.)),G(vec2(1.,1.)),u.x),u.y);
        }
        float wo(vec2 p, float f) {
          vec2 i=floor(p), t=fract(p);
          float m=9.;
          for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++) {
            vec2 g=vec2(x,y);
            m=min(m,length(g+hs(mod(i+g,f)+3.7)-t));
          }
          return 1.-m;
        }
        void main() {
          float s=0., g=.5, f=5.;
          for(int i=0;i<7;i++) {
            s+=pn(v*f,f)*g;
            f*=2.;
            g*=.52;
          }
          float w=0.;
          g=.55;
          f=9.;
          for(int i=0;i<5;i++) {
            w+=wo(v*f,f)*g;
            f*=2.;
            g*=.5;
          }
          o=vec4(clamp(.5+s*.95+(w-.58)*.55,0.,1.), clamp(.5+(w-.58)*1.3+s*.35,0.,1.),0.,1.);
        }
      `,
      {},
    ).ciz(r, this.bt);

    // Gök kubbe: atmosfer dokusu + güneş yuvarı + bulut + yıldız
    this.gok = gecis(
      LUTUV +
        `
          uniform sampler2D uLut, uBt;
          uniform sampler3D uGur;
          uniform mat4 uTers;
          uniform vec3 uGun, uGunR, uAy;
          uniform vec4 uBul;
          uniform float uZ, uGece;
          uniform vec4 uKes;
          uniform vec3 uKp;
          float bul(vec2 p) {
            vec2 q=p+uZ*vec2(.0016,.0007);
            return texture(uBt,q*.034).r+(texture(uBt,q*.17+.31).g-.5)*.30+(texture(uBt,q*.71+.7).g-.5)*.10;
          }
          void main() {
            vec4 p=uTers*vec4(v*2.-1.,1.,1.);
            vec3 d=normalize(p.xyz/p.w);
            vec3 c=textureLod(uLut,lutUv(d),0.).rgb;
            float m=dot(d,uGun);
            c+=uGunR*smoothstep(.99994,.99997,m)*60.*step(0.,d.y)+uGunR*pow(max(m,0.),900.)*.25;
            if(d.y>-.02&&uGece>0.) {
              vec3 s=d*170.;
              vec3 i=floor(s);
              float h=fract(sin(dot(i,vec3(12.9898,78.233,37.719)))*43758.5453);
              vec3 f=fract(s)-.5;
              float t=smoothstep(.32,.0,length(f))*step(.992,h)*(.3+3.*pow(fract(h*917.),8.));
              c+=t*uGece*vec3(.9,.95,1.1)*.05*smoothstep(-.02,.2,d.y);
              float mw=texture(uGur,d*1.3).r*texture(uGur,d*4.1).g;
              c+=uGece*mw*vec3(.5,.55,.8)*.006*smoothstep(.5,.0,abs(dot(d,normalize(vec3(.6,.35,-.5)))));
            }
            if(uAy.y>0.) {
              float a=dot(d,uAy);
              float k=smoothstep(.99990,.99992,a);
              c+=vec3(1.,.97,.9)*k*1.6*(.7+.5*texture(uGur,d*21.).r)*max(uGece,.05);
              c+=vec3(.6,.7,.9)*pow(max(a,0.),260.)*.02*uGece;
            }
            if(d.y>.004&&uBul.x>0.) {
              vec2 q=d.xz/(d.y+.055)*uBul.y+uBul.zw;
              float k=.97-uBul.x;
              float a=bul(q);
              float y=smoothstep(k,k+.20,a)*smoothstep(.004,.06,d.y);
              if(y>.002) {
                vec2 l=uGun.xz/(max(uGun.y,.10)+.18)*.055;
                float op=0.;
                for(int i=1;i<=4;i++) op+=max(0.,bul(q+l*float(i)*float(i)*.42)-k)*float(i);
                op=op*1.1+max(0.,a-k)*1.2;
                vec3 ust=textureLod(uLut,lutUv(vec3(0.,1.,0.)),5.).rgb, uf=textureLod(uLut,lutUv(normalize(vec3(d.x,.07,d.z))),3.).rgb;
                float gm=pow(max(m,0.),8.);
                vec3 b=uGunR*(.150*exp(-op*1.15)+.040*exp(-op*.25)+gm*.16*exp(-op*2.))+ust*(1.1-.35*smoothstep(0.,.5,a-k))+uf*.30;
                float T=exp(-.045/(d.y+.035));
                c=mix(c,mix(uf,b,T),y*(.25+.75*T));
              }
            }
            o=vec4(min(c,vec3(500.)),1.);
          }
        `,
      {
        uLut: { value: null },
        uBt: { value: this.bt.texture },
        uGur: { value: this.gur },
        uTers: { value: new THREE.Matrix4() },
        uGun: { value: new THREE.Vector3() },
        uGunR: { value: new THREE.Vector3() },
        uAy: { value: new THREE.Vector3(0, -1, 0) },
        uBul: { value: new THREE.Vector4() },
        uZ: { value: 0 },
        uGece: { value: 0 },
        uKes: { value: null },
        uKp: { value: null },
      },
    );
  }

  golgeHedef(n) {
    const d = new THREE.DepthTexture(n, n, THREE.UnsignedIntType);
    d.compareFunction = THREE.LessEqualCompare;
    d.minFilter = d.magFilter = THREE.LinearFilter;
    const t = new THREE.WebGLRenderTarget(n, n, {
      depthTexture: d,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
    });
    return t;
  }

  boy(w, h, k) {
    const W = Math.round(w * k);
    const H = Math.round(h * k);
    if (W === this.W && H === this.H) return;
    this.W = W;
    this.H = H;
    this.r.setPixelRatio(1);
    this.r.setSize(W, H, false);
    this.kam.aspect = w / h;
    const hdr = { type: THREE.HalfFloatType, depthBuffer: false };
    const yap = (a, b, o) =>
      new THREE.WebGLRenderTarget(Math.max(1, Math.round(a)), Math.max(1, Math.round(b)), { ...hdr, ...o });
    this.at?.();
    const l = [];

    const sahne = () => {
      const d = new THREE.DepthTexture(W, H, THREE.UnsignedIntType);
      const t = yap(W, H, { samples: 4, depthBuffer: true, depthTexture: d });
      l.push(t);
      return t;
    };
    this.s0 = sahne();
    this.c0 = yap(W, H);
    this.c1 = yap(W, H);
    this.a0 = yap(W / 2, H / 2, { type: THREE.HalfFloatType });
    this.a1 = yap(W / 2, H / 2, { type: THREE.HalfFloatType });
    this.b = [];
    this.u = [];
    let a = W / 2;
    let b = H / 2;
    for (let i = 0; i < 6; i++) {
      this.b.push(yap(a, b));
      this.u.push(yap(a, b));
      a /= 2;
      b /= 2;
    }
    l.push(this.c0, this.c1, this.a0, this.a1, ...this.b, ...this.u);
    this.at = () =>
      l.forEach((t) => {
        t.depthTexture?.dispose();
        t.dispose();
      });
  }

  // İlk karede takılmasın: dokuları ve taşları önceden karta gönder
  async isit(d, kam) {
    const r = this.r;
    const bekle = () =>
      new Promise((ok) => (document.hidden ? setTimeout(ok, 16) : requestAnimationFrame(ok)));
    this.kucuk ??= new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType });
    const l = [];
    d.sahne.traverse((m) => {
      if (m.isMesh) {
        l.push([m, m.frustumCulled, m.visible]);
      }
    });
    if (d.u.uAyna.value === null) {
      const t = (this.kucuk2 ??= new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1));
      d.u.uAyna.value = t;
      t.needsUpdate = !t.version;
    }
    for (const [m] of l) {
      m.visible = false;
    }
    let t0 = performance.now();

    for (const [m, f] of l) {
      m.visible = true;
      m.frustumCulled = false;
      r.setRenderTarget(this.kucuk);
      r.clear();
      r.render(d.sahne, kam);
      r.setRenderTarget(null);
      m.visible = false;
      m.frustumCulled = f;
      if (performance.now() - t0 > 5) {
        await bekle();
        t0 = performance.now();
      }
    }

    for (const [m, , v] of l) {
      m.visible = v;
    }
  }

  // Durgun suyun yansıması: su düzleminin altındaki ikiz kamera
  aynala(d, kam) {
    const r = this.r;
    const h = d.t.ayna;
    const k = (this.ayk ??= new THREE.PerspectiveCamera());
    const g = this.gok.u;
    if (kam.position.y < h + 0.05) return;
    this.y0 ??= new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, generateMipmaps: false });
    const W = Math.round(this.W * 0.6);
    const H = Math.round(this.H * 0.6);
    if (this.y0.width !== W || this.y0.height !== H) {
      this.y0.setSize(W, H);
    }
    const f = new THREE.Vector3(0, 0, -1).applyQuaternion(kam.quaternion);
    const u = new THREE.Vector3(0, 1, 0).applyQuaternion(kam.quaternion);
    k.position.set(kam.position.x, 2 * h - kam.position.y, kam.position.z);
    f.y *= -1;
    u.y *= -1;
    u.negate();
    k.up.copy(u).negate();
    k.up.y *= 1;
    k.lookAt(k.position.clone().add(f));
    k.projectionMatrix.copy(kam.projectionMatrix);
    k.projectionMatrixInverse.copy(kam.projectionMatrixInverse);
    k.updateMatrixWorld();

    d.u.uAyM.value
      .set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
      .multiply(k.projectionMatrix)
      .multiply(k.matrixWorldInverse);
    const eski = d.u.uKes.value.clone();
    d.u.uKes.value.set(0, 1, 0, -h - 0.02);
    d.u.uAyna.value = null;
    const T = g.uTers.value.clone();
    g.uTers.value.copy(k.matrixWorld).setPosition(0, 0, 0).multiply(k.projectionMatrixInverse);
    r.setRenderTarget(this.y0);
    r.clear();
    this.gok.ciz(r, this.y0);
    r.setRenderTarget(this.y0);
    r.render(d.sahne, k);
    g.uTers.value.copy(T);
    d.u.uKes.value.copy(eski);
    d.u.uAyna.value = this.y0.texture;
  }

  // Bir dünyayı HDR hedefe çiz; portal: arkasındaki dünyanın görüntüsü
  dunya(d, kam, hedef, zaman, o = {}) {
    const r = this.r;
    const g = this.gok.u;
    kam.updateMatrixWorld();
    d.kare(this, kam, zaman);
    g.uLut.value = d.lut.texture;
    g.uTers.value.copy(kam.matrixWorld).setPosition(0, 0, 0).multiply(kam.projectionMatrixInverse);
    g.uGun.value.copy(d.u.uGun.value);
    g.uGunR.value.copy(d.u.uGunR.value);
    g.uAy.value.copy(d.ay);
    g.uBul.value.copy(d.bulut);
    g.uZ.value = zaman;
    g.uGece.value = d.u.uGece.value;

    if (d.t.ayna !== undefined && !d.aynasiz) {
      this.aynala(d, kam);
    }
    if (o.kutu) {
      this.s0.scissorTest = true;
      this.s0.scissor.set(...o.kutu);
    } else {
      this.s0.scissorTest = false;
    }
    r.setRenderTarget(this.s0);
    r.clear();
    this.gok.ciz(r, this.s0);
    r.setRenderTarget(this.s0);
    r.render(d.sahne, kam);

    const a = this.ao.u;
    const t = Math.tan((kam.fov * Math.PI) / 360);
    a.uD.value = this.s0.depthTexture;
    a.uNF.value.set(kam.near, kam.far);
    a.uP.value.set(t * kam.aspect, t);
    a.uPx.value.set(1 / this.a0.width, 1 / this.a0.height);
    this.ao.ciz(r, this.a0);
    this.aoB.u.uT.value = this.a0.texture;
    this.aoB.u.uPx.value.copy(a.uPx.value);
    this.aoB.ciz(r, this.a1);
    this.aoC.u.uT.value = this.s0.texture;
    this.aoC.u.uA.value = this.a1.texture;
    this.aoC.ciz(r, hedef);
  }

  bitir({ dt, ev = 1, kar = 0, beyaz = 0, zaman = 0, hiz = 1.6, doy = 1.14 }) {
    const r = this.r;
    let t = this.c0;
    const n = this.b.length;
    for (let i = 0; i < n; i++) {
      const u = this.par.u;
      u.uT.value = t.texture;
      u.uPx.value.set(1 / t.width, 1 / t.height);
      u.uE.value = i ? 0 : 0.6;
      this.par.ciz(r, this.b[i]);
      t = this.b[i];
    }
    let a = this.b[n - 1];
    for (let i = n - 2; i >= 0; i--) {
      const u = this.top.u;
      u.uT.value = this.b[i].texture;
      u.uU.value = a.texture;
      u.uPx.value.set(1 / a.width, 1 / a.height);
      this.top.ciz(r, this.u[i]);
      a = this.u[i];
    }

    const o = this.olc.u;
    o.uT.value = this.b[2].texture;
    o.uO.value = this.poz[0].texture;
    o.uK.value = this.ilk ? 1 : 1 - Math.exp(-dt * hiz);
    this.ilk = false;
    this.olc.ciz(r, this.poz[1]);
    this.poz.reverse();
    const s = this.son.u;
    s.uT.value = this.c0.texture;
    s.uB.value = a.texture;
    s.uO.value = this.poz[0].texture;
    s.uEv.value = ev;
    s.uZ.value = zaman % 7;
    s.uKar.value = kar;
    s.uBeyaz.value = beyaz;
    s.uDoy.value = doy;
    this.son.ciz(r, null);
  }
}
