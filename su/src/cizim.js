// Suyun, cisimlerin, gölgelerin ve ışığın çizimi
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const tam = 'varying vec2 uv0; void main(){ uv0=uv; gl_Position=vec4(position.xy,0.,1.); }';

export class Cizim {
  constructor(tuval, enCok) {
    const r = (this.r = new THREE.WebGLRenderer({
      canvas: tuval,
      antialias: false,
      powerPreference: 'high-performance',
    }));
    r.setClearColor(0, 0);
    r.autoClear = true;
    this.dpr = Math.min(devicePixelRatio, 2);
    const H = { type: THREE.HalfFloatType, depthBuffer: false };
    this.alan = new THREE.WebGLRenderTarget(4, 4, H);
    this.bul = [0, 1].map(() => new THREE.WebGLRenderTarget(4, 4, H));
    this.cisimRT = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
    // Parçacıklar
    const g = (this.pg = new THREE.BufferGeometry());
    this.pp = new Float32Array(enCok * 3);
    g.setAttribute('position', new THREE.BufferAttribute(this.pp, 3).setUsage(THREE.DynamicDrawUsage));
    this.pu = { uB: { value: new THREE.Vector2() }, uR: { value: 20 } };
    this.ps = new THREE.Scene();

    const nk = new THREE.Points(
      g,
      new THREE.ShaderMaterial({
        uniforms: this.pu,
        depthTest: false,
        transparent: true,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneFactor,
        blendSrcAlpha: THREE.OneFactor,
        blendDstAlpha: THREE.OneFactor,
        vertexShader:
          'uniform vec2 uB; uniform float uR; varying float h; void main(){ h=position.z; gl_Position=vec4(position.x/uB.x*2.-1.,1.-position.y/uB.y*2.,0.,1.); gl_PointSize=uR; }',
        fragmentShader:
          'varying float h; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=1.-dot(q,q); if(r<0.) discard; r*=r; gl_FragColor=vec4(r,r*h,0.,1.); }',
      }),
    );

    nk.frustumCulled = false;
    this.ps.add(nk);
    this.kam0 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const dort = (m) => {
      const s = new THREE.Scene();
      const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m);
      q.frustumCulled = false;
      s.add(q);
      return s;
    };
    this.bu = { t: { value: null }, d: { value: new THREE.Vector2() } };
    this.bs = dort(
      new THREE.ShaderMaterial({
        uniforms: this.bu,
        depthTest: false,
        vertexShader: tam,
        fragmentShader:
          'varying vec2 uv0; uniform sampler2D t; uniform vec2 d; void main(){ gl_FragColor=texture2D(t,uv0)*.294+(texture2D(t,uv0+d)+texture2D(t,uv0-d))*.236+(texture2D(t,uv0+d*2.)+texture2D(t,uv0-d*2.))*.117; }',
      }),
    );
    this.yuzTex = new THREE.DataTexture(new Float32Array(1024), 1024, 1, THREE.RedFormat, THREE.FloatType);
    this.yuzTex.magFilter = this.yuzTex.minFilter = THREE.NearestFilter;
    const D = () => {
      const c = document.createElement('canvas');
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.generateMipmaps = false;
      t.minFilter = THREE.LinearFilter;
      return t;
    };
    this.duvar = [D(), D()];

    this.u = {
      alan: { value: null },
      cisim: { value: this.cisimRT.texture },
      d0: { value: this.duvar[0] },
      d1: { value: this.duvar[1] },
      yuz: { value: this.yuzTex },
      uG: { value: 0 },
      uB: { value: new THREE.Vector2() },
      uT: { value: 0 },
      uNx: { value: 1 },
      uH: { value: 12 },
      uOlc: { value: 1 },
    };

    this.son = dort(
      new THREE.ShaderMaterial({
        uniforms: this.u,
        depthTest: false,
        vertexShader: tam,
        fragmentShader: /* glsl */ `
          varying vec2 uv0;
          uniform sampler2D alan,cisim,d0,d1,yuz;
          uniform vec2 uB;
          uniform float uT,uG,uNx,uH,uOlc;
          const float E=.95;
          vec4 al(vec2 p) {
            p=clamp(p,vec2(uH*1.1,-9.),uB-uH*vec2(1.1,1.4));
            return texture2D(alan,vec2(p.x/uB.x,1.-p.y/uB.y));
          }
          vec3 du(vec2 p) {
            vec2 u=vec2(p.x/uB.x,1.-p.y/uB.y);
            return mix(texture2D(d0,u).rgb,texture2D(d1,u).rgb,uG);
          }
          vec4 ci(vec2 p) {
            return texture2D(cisim,vec2(p.x/uB.x,1.-p.y/uB.y));
          }
          float yz(float x) {
            float X=clamp(x/uH+.5,1.,uNx-2.),a=floor(X);
            return mix(texelFetch(yuz,ivec2(int(a),0),0).r,texelFetch(yuz,ivec2(int(a)+1,0),0).r,X-a);
          }
          float yuzey(float x) {
            return (yz(x-uH*3.)+yz(x-uH)+yz(x)+yz(x+uH)+yz(x+uH*3.))*.2;
          }
          vec2 h2(vec2 p) {
            p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));
            return fract(sin(p)*43758.5453)*2.-1.;
          }
          float gr(vec2 p) {
            vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);
            return mix(mix(dot(h2(i),f),dot(h2(i+vec2(1,0)),f-vec2(1,0)),u.x),mix(dot(h2(i+vec2(0,1)),f-vec2(0,1)),dot(h2(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y);
          }
          void main() {
            vec2 p=vec2(uv0.x,1.-uv0.y)*uB;
            float ol=uOlc;
            vec4 a=al(p);
            float w=max(fwidth(a.r),.06);
            float m=smoothstep(E-w,E+w,a.r);
            // Suyun üst yüzü: arka duvara değen kenar öndekinden yukarıda görünür
            float ar=17.*ol;
            float mu=smoothstep(E-.1,E+.1,al(p+vec2(0.,ar)).r)*(1.-m);
            float hiz=a.g/max(a.r,.2);
            float s=yuzey(p.x);
            float d=max(0.,p.y-s);
            vec2 dal=vec2(gr(vec2(p.x*.006,p.y*.016-uT*.35)),gr(vec2(p.x*.011+4.,p.y*.008+uT*.3)));
            vec2 g=vec2(al(p+vec2(5,0)).r-al(p-vec2(5,0)).r,al(p+vec2(0,5)).r-al(p-vec2(0,5)).r);
            vec2 kir=(dal*vec2(26.,14.)+vec2(9.,-6.)-g*2.2)*ol;
            vec3 kuru=du(p), islak=du(p+kir);
            // Cisimlerin duvara düşen gölgesi
            vec2 gk=vec2(-20.,-26.)*ol;
            float go=0.;
            for(int i=0;i<8;i++) {
              float q=float(i)*.785;
              vec2 o=vec2(cos(q),sin(q))*(i%2==0?7.:14.)*ol;
              go+=ci(p+gk+o+kir*.4*m).a;
            }
            go/=8.;
            kuru*=1.-go*.28;
            islak*=1.-go*.34;
            vec3 ton=mix(vec3(.30,.93,.94),vec3(.0,.36,.74),1.-exp(-d/(430.*ol)));
            // Dipte dolaşan ışık çizgileri
            vec2 c=p/ol*vec2(.0075,.0105);
            vec2 b=vec2(gr(c+vec2(uT*.09,-uT*.06)),gr(c*1.1+vec2(5.-uT*.07,uT*.08)));
            float n=gr(c*1.25+b*1.5+uT*.05);
            float cz=smoothstep(.055,.018,abs(n))*(.55+.45*gr(c*2.+9.));
            cz*=smoothstep(4.,50.,d)*exp(-d/(520.*ol));
            float ay=dot(islak,vec3(.2,.7,.1));
            vec3 su=mix(islak,vec3(ay*1.12),.62*smoothstep(.22,.6,ay))*ton+vec3(.42,.62,.6)*max(cz,0.);
            vec4 ck=ci(p), cs=ci(p+kir*.45);
            su=su*(1.-cs.a)+cs.rgb*mix(ton,vec3(1.),.5)+cs.rgb*max(cz,0.)*.35;
            vec3 ust=mix(islak,vec3(ay*1.1),.5)*vec3(.55,.98,.97)+vec3(.12,.18,.18);
            ust=ust*(1.-ck.a)+ck.rgb;
            vec3 hava=kuru*(1.-ck.a)+ck.rgb;
            vec3 r=mix(hava,ust,mu);
            r=mix(r,su,m);
            // Yüzey çizgisi ve köpük
            float cizgi=smoothstep(E*2.9,E*1.05,a.r)*m;
            float yk=smoothstep(26.*ol,0.,abs(p.y-s));
            r=mix(r,vec3(1.),cizgi*(.35+.4*yk));
            float kp=smoothstep(420.,1000.,hiz)*smoothstep(9.,2.,a.r)*m;
            r=mix(r,vec3(.94,1.,1.),kp*.75);
            float ark=smoothstep(E-.1,E+.1,al(p+vec2(0.,ar)).r)*(1.-smoothstep(E-.1,E+.1,al(p+vec2(0.,ar-2.*ol)).r));
            r=mix(r,vec3(1.),ark*(1.-m)*.75*(1.-ck.a));
            // Camın kenarı
            float k=min(min(p.x,uB.x-p.x),uB.y-p.y);
            r*=mix(.82,1.,smoothstep(0.,10.,k));
            r+=.16*smoothstep(3.,1.,abs(p.x-14.))*smoothstep(0.,90.,p.y);
            gl_FragColor=vec4(r,1.);
#include <colorspace_fragment>
          }
        `,
      }),
    );

    // Üç boyutlu sahne: z=0 düzleminde 1 birim = 1 piksel
    this.sahne = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(r);
    this.sahne.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture;
    this.sahne.environmentIntensity = 0.75;

    const gn = new THREE.DirectionalLight('#fff4e2', 2.1);
    gn.position.set(-0.5, 1, 0.9);
    this.sahne.add(gn);

    this.kam = new THREE.PerspectiveCamera(24, 1, 10, 9000);
  }

  boyutla(W, H, h) {
    this.W = W;
    this.H = H;
    this.r.setPixelRatio(this.dpr);
    this.r.setSize(W, H, false);
    this.alan.setSize(Math.ceil(W / 2), Math.ceil(H / 2));
    this.bul.forEach((b) => b.setSize(Math.ceil(W / 2.5), Math.ceil(H / 2.5)));
    this.cisimRT.setSize(Math.ceil(W * this.dpr), Math.ceil(H * this.dpr));
    this.pu.uB.value.set(W, H);
    this.pu.uR.value = (h * 1.75 * 2) / 2;
    this.u.uB.value.set(W, H);
    this.u.uH.value = h;
    this.u.uOlc.value = Math.min(1, Math.max(0.6, Math.min(W, H) / 700));
    const z = H / 2 / Math.tan((this.kam.fov * Math.PI) / 360);

    this.kam.aspect = W / H;
    this.kam.position.set(W / 2, -H / 2, z);
    this.kam.near = z * 0.3;
    this.kam.far = z * 2;

    this.kam.updateProjectionMatrix();
  }

  // Arka duvar: küçük havuz karoları ve kocaman cümle
  duvarCiz(satir, hemen) {
    const { W, H } = this;
    const q = Math.min(this.dpr, 2);
    const t = this.duvar[1];
    [this.duvar[0], this.duvar[1]] = [this.duvar[1], this.duvar[0]];
    const c = t.image;
    c.width = Math.round(W * q);
    c.height = Math.round(H * q);
    const x = c.getContext('2d');
    x.scale(q, q);
    x.fillStyle = '#ffc6d3';
    x.fillRect(0, 0, W, H);
    const k = Math.max(26, Math.min(W, H) / 17);
    x.strokeStyle = '#ffdfe7';
    x.lineWidth = 2;
    x.beginPath();
    for (let a = (W / 2) % k; a < W; a += k) {
      x.moveTo(a, 0);
      x.lineTo(a, H);
    }
    for (let b = H % k; b < H; b += k) {
      x.moveTo(0, b);
      x.lineTo(W, b);
    }
    x.stroke();
    x.font = '900 100px "Rubik Variable"';
    const en = Math.max(...satir.map((s) => x.measureText(s).width));
    const tepe = W < 760 ? 132 : 92; // düğmelerin altı
    const boy = Math.min(((W * 0.88) / en) * 100, Math.min(H * 0.62, H - tepe - 24) / satir.length / 0.92);
    const orta = Math.max(H * 0.53, tepe + (satir.length * boy * 0.92) / 2);
    x.font = `900 ${boy}px "Rubik Variable"`;

    x.fillStyle = '#e0123a';
    x.textAlign = 'center';
    x.textBaseline = 'alphabetic';

    satir.forEach((s, i) => x.fillText(s, W / 2, orta + (i - satir.length / 2 + 0.86) * boy * 0.92));
    t.dispose();
    t.needsUpdate = true;
    this.u.d0.value = this.duvar[0];
    this.u.d1.value = this.duvar[1];
    // duvar[0] yeni, duvar[1] eski: uG 1'den 0'a iner
    this.u.uG.value = this.ilkDuvar && !hemen ? 1 : 0;
    this.ilkDuvar = true;
  }

  ciz(sivi, dt, t) {
    const { r, pp, pg } = this;
    const { p, v, n } = sivi;
    for (let i = 0; i < n; i++) {
      pp[i * 3] = p[i * 2];
      pp[i * 3 + 1] = p[i * 2 + 1];
      pp[i * 3 + 2] = Math.min(1600, Math.abs(v[i * 2]) + Math.abs(v[i * 2 + 1]));
    }
    const A = pg.attributes.position;

    A.clearUpdateRanges();
    A.addUpdateRange(0, n * 3);
    A.needsUpdate = true;

    pg.setDrawRange(0, n);
    this.yuzTex.image.data.set(sivi.yuzey.subarray(0, 1024));
    this.yuzTex.needsUpdate = true;
    this.u.uNx.value = sivi.nx;
    this.u.uT.value = t;
    this.u.uG.value = Math.max(0, this.u.uG.value - dt * 2.4);
    r.setRenderTarget(this.alan);
    r.render(this.ps, this.kam0);
    const b = this.bul;

    this.bu.t.value = this.alan.texture;
    this.bu.d.value.set(1.3 / b[0].width, 0);
    r.setRenderTarget(b[0]);
    r.render(this.bs, this.kam0);

    this.bu.t.value = b[0].texture;
    this.bu.d.value.set(0, 1.3 / b[0].height);
    r.setRenderTarget(b[1]);
    r.render(this.bs, this.kam0);

    this.u.alan.value = b[1].texture;
    r.setRenderTarget(this.cisimRT);
    r.render(this.sahne, this.kam);
    r.setRenderTarget(null);
    r.render(this.son, this.kam0);
  }
}
