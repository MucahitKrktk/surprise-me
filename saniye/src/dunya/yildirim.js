// Yıldırım ve havada asılı yağmur
import * as THREE from 'three';
import { Tam, GURULTU, ara, duz } from './ortak.js';

const UFUK = -0.27;

const gokKod = /* glsl */ `
  uniform float uParla,uX,uBeyaz,uOnc;
  vec3 gok(vec2 q) {
    float y=(q.y+.27)/.8;
    vec2 c=vec2(q.x*1.5,q.y*2.6)/(.55+.5*max(y,0.));
    vec2 k=vec2(fbm(c+uT*.012),fbm(c+4.7-uT*.009));
    float b=fbm(c*1.25+k*1.7+vec2(uT*.01,0.));
    float bul=smoothstep(.28,.78,b)*smoothstep(-.02,.42,y);
    vec3 r=mix(vec3(.050,.016,.10),vec3(.008,.006,.035),clamp(y,0.,1.));
    r+=vec3(.20,.045,.10)*exp(-max(y,0.)*7.5);
    r=mix(r,vec3(.020,.014,.05)+vec3(.05,.03,.10)*b,bul*.85);
    float d=length((q-vec2(uX*.6,.42))*vec2(.75,1.25));
    float is=exp(-d*3.1)*(.25+1.7*pow(b,2.2)*2.);
    r+=vec3(.62,.50,1.)*is*(uParla*2.6+uOnc*.16);
    r+=vec3(.42,.36,.9)*uParla*.16*(1.-bul*.6);
    return r;
  }
  void main() {
    vec2 q=(v-.5)*vec2(uEn,1.);
    vec3 c;
    if(q.y>${UFUK}) c=gok(q);
    else {
      float z=.06/(${UFUK}-q.y+.004);
      vec2 w=vec2(q.x*z*7.,z*14.);
      float n=fbm(w+vec2(0.,uT*.12))-.5, n2=gu(w*vec2(1.2,3.)-uT*.2)-.5;
      vec2 m=vec2(q.x+n*.05,${2 * UFUK}-q.y+abs(n)*.10+n2*.02);
      c=gok(m)*vec3(.42,.42,.55);
      c+=vec3(.7,.62,1.)*uParla*.75*exp(-abs(q.x-uX-n*.14)*7.)*smoothstep(.1,.3,n+n2*.6+.28);
      c*=.75+.5*n2+.35;
    }
    c+=vec3(.16,.09,.2)*exp(-abs(q.y-(${UFUK}))*46.)*.55;
    c=mix(film(c*1.5),vec3(1.),uBeyaz);
    c+=(h21(gl_FragCoord.xy)-.5)*.012;
    gl_FragColor=vec4(srgb(c),1.);
  }
`;

// Dallanan yol: her parça ne zaman ulaşıldığını (0 bulut, 1 yer) bilir
function kur(tohum = 7) {
  let t = tohum;
  const r = () => (t = (t * 16807) % 2147483647) / 2147483647;
  const L = [];

  const yol = (n, sap) => {
    const y = [0];
    const bol = (a, b, u, v, s) => {
      if (b - a < 2) return;
      const m = (a + b) >> 1;
      const k = (u + v) / 2 + (r() - 0.5) * s;
      y[m] = k;
      bol(a, m, u, k, s * 0.56);
      bol(m, b, k, v, s * 0.56);
    };
    y[n] = 0;
    bol(0, n, 0, 0, sap);
    return y;
  };

  const n = 128;
  const ana = yol(n, 0.3);
  for (let i = 0; i < n; i++) {
    L.push({ a: [ana[i], i / n], b: [ana[i + 1], (i + 1) / n], t0: i / n, t1: (i + 1) / n, w: 1, ana: 1 });
  }

  const dal = (x, y, s, yon, boy, w, d) => {
    const m = Math.round(boy * 90);
    if (m < 3) return;
    let a = yon;
    let X = x;
    let Y = y;

    for (let i = 0; i < m; i++) {
      a += (r() - 0.5) * 0.95;
      a += (yon - a) * 0.2;
      const u = X + Math.sin(a) * 0.0115;
      const v = Y + Math.cos(a) * 0.0115;
      const k = i / m;
      if (v > 0.93) return;
      L.push({
        a: [X, Y],
        b: [u, v],
        t0: s + (i / m) * boy,
        t1: s + ((i + 1) / m) * boy,
        w: w * (1 - k * 0.75),
        ana: 0,
      });

      if (d < 3 && r() < 0.075) {
        dal(
          u,
          v,
          s + k * boy,
          a + (r() < 0.5 ? -1 : 1) * (0.35 + r() * 0.5),
          boy * (0.3 + r() * 0.35),
          w * 0.62,
          d + 1,
        );
      }

      X = u;
      Y = v;
    }
  };

  for (let i = 0; i < 17; i++) {
    const k = Math.floor((0.06 + (i / 17) * 0.72) * n);
    dal(ana[k], k / n, k / n, (i % 2 ? 1 : -1) * (0.45 + r() * 0.65), 0.16 + r() * 0.42, 0.55, 0);
  }
  return L;
}

export class Yildirim {
  constructor() {
    this.g = new Tam(gokKod, {
      uParla: { value: 0 },
      uX: { value: 0 },
      uBeyaz: { value: 0 },
      uOnc: { value: 0 },
    });
    this.sahne = this.g.sahne;
    this.kam = this.g.kam;

    const L = kur();
    const n = L.length;
    const g = new THREE.InstancedBufferGeometry();
    const q = new THREE.PlaneGeometry(2, 2);

    g.index = q.index;
    g.setAttribute('position', q.attributes.position);
    const f = (k, b) =>
      g.setAttribute(
        k,
        new THREE.InstancedBufferAttribute(
          new Float32Array(L.flatMap(b)),
          k === 'aS' ? 4 : k === 'aT' ? 4 : 1,
        ),
      );
    f('aS', (e) => [...e.a, ...e.b]);
    f('aT', (e) => [e.t0, e.t1, e.w, e.ana]);
    g.instanceCount = n;

    this.u = {
      uEn: this.g.u.uEn,
      uT: this.g.u.uT,
      uPx: this.g.u.uPx,
      uH: { value: 0 },
      uUst: { value: 0 },
      uL: { value: 0 },
      uR: { value: 0 },
      uSon: { value: 0 },
      uYan: { value: 0 },
    };

    const kat = (yan) => {
      const m = new THREE.Mesh(
        g,
        new THREE.ShaderMaterial({
          transparent: true,
          depthTest: false,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          uniforms: { ...this.u, uYan: { value: yan } },
          vertexShader: `
            attribute vec4 aS,aT;
            uniform float uEn,uH,uUst,uYan,uT;
            varying vec2 vP,vA,vB;
            varying vec4 vT;
            ${GURULTU}
            vec2 yer(vec2 s) {
              float k=s.y;
              vec2 p=vec2(mix(uUst,uH,k)+s.x*(1.+.15*sin(k*9.)),mix(.56,${UFUK},k));
              if(uYan>.5) {
                p.y=${2 * UFUK}-p.y;
                float d=${UFUK}-p.y;
                p.x+=(gu(vec2(p.y*46.,uT*1.6))-.5)*(.02+d*.13);
                p.y=${UFUK}-d*.8;
              }
              return p;
            }
            void main() {
              vec2 a=yer(aS.xy), b=yer(aS.zw), d=b-a;
              float L=length(d);
              d/=max(L,1e-5);
              vec2 n=vec2(-d.y,d.x);
              float w=.075;
              vec2 p=(a+b)*.5+d*position.x*(L*.5+w)+n*position.y*w;
              vP=p;
              vA=a;
              vB=b;
              vT=aT;
              gl_Position=vec4(p.x/uEn*2.,p.y*2.,0.,1.);
            }
          `,
          fragmentShader: `
            precision highp float;
            varying vec2 vP,vA,vB;
            varying vec4 vT;
            uniform float uL,uR,uSon,uYan,uPx;
            void main() {
              vec2 d=vB-vA;
              float h=clamp(dot(vP-vA,d)/dot(d,d),0.,1.);
              float r=length(vP-vA-d*h);
              float an=mix(vT.x,vT.y,h);
              float var=smoothstep(uL+.002,uL-.004,an);
              if(var<=0.) discard;
              float uc=exp(-(uL-an)*26.)*(1.-uR);
              float don=vT.w>.5?smoothstep(1.-uR-.02,1.-uR+.02,an):smoothstep(.55,1.,uR)*.34*exp(-uSon*2.);
              float g=(.16+.95*uc)*vT.z*(1.-uSon*.9)+don*(vT.w>.5?2.2:1.5)*(1.-uSon*.55);
              float en=(.0009+.0016*vT.z*(don*1.6+.3));
              float cek=smoothstep(en+uPx*1.2,en-uPx*.3,r);
              float hale=.0011/(r*r*60.+.004)*.045+exp(-r*55.)*.06;
              float son=smoothstep(.075,.03,r);
              vec3 c=mix(vec3(.45,.30,1.),vec3(.93,.90,1.),min(1.,don+uc*.5))*(cek*1.15+hale*son)*g;
              c*=var;
              if(uYan>.5) c*=.30;
              gl_FragColor=vec4(c,1.);
            }
          `,
        }),
      );

      m.frustumCulled = false;
      m.renderOrder = yan ? 1 : 2;
      this.sahne.add(m);
    };

    kat(1);
    kat(0);
    // Havada asılı kalmış yağmur
    const Y = 620;
    const yp = new Float32Array(Y * 3);
    for (let i = 0; i < Y; i++) {
      yp[i * 3] = Math.random() * 2 - 1;
      yp[i * 3 + 1] = Math.random() * 2 - 1;
      yp[i * 3 + 2] = Math.random();
    }
    const yg = new THREE.BufferGeometry();
    yg.setAttribute('position', new THREE.BufferAttribute(yp, 3));
    this.yu = { uParla: this.g.u.uParla, uDus: { value: 0 }, uB: { value: 1 }, uFare: this.g.u.uFare };

    const yag = new THREE.Points(
      yg,
      new THREE.ShaderMaterial({
        transparent: true,
        depthTest: false,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: this.yu,
        vertexShader:
          'uniform float uDus,uB; uniform vec2 uFare; varying float z; void main(){ z=position.z; float y=mod(position.y+1.-uDus*(.35+z),2.)-1.; gl_Position=vec4(position.x-uFare.x*z*.05,y+uFare.y*z*.03,0.,1.); gl_PointSize=uB*(2.+z*z*11.); }',
        fragmentShader:
          'uniform float uParla; varying float z; void main(){ vec2 q=gl_PointCoord*2.-1.; q.x*=1.5; float r=length(q); if(r>1.) discard; float k=smoothstep(1.,.75,r)*(.10+.5*smoothstep(.35,1.,r)*(q.y>0.?1.:.4)); k+=smoothstep(.28,.0,length(q-vec2(-.3,-.4)))*.9; gl_FragColor=vec4(vec3(.68,.64,1.)*k*(.13+uParla*.85)*(.35+z),1.); }',
      }),
    );

    yag.frustumCulled = false;
    yag.renderOrder = 3;
    this.sahne.add(yag);
    this.h = 0;
  }

  an(p) {
    return duz(p, 0.1, 0.9);
  }

  guncelle(p, b) {
    const s = b.oyna ?? this.an(p);
    const { u } = this;
    // Düşeceği yer imleci izler, düşmeye yaklaşınca kararını verir
    const kilit = ara(s, 0.55, 0.78);
    const hedef = Math.abs(b.fare.x) > 0.01 ? b.fare.x * b.en * 0.45 : b.kay.x * 0.8;
    this.h += (hedef - this.h) * (1 - Math.exp(-b.dt * 4)) * (1 - kilit);
    u.uH.value = this.h;
    u.uUst.value = this.h * 0.35 + b.kay.x * 0.4;

    // Öncü boşalma basamak basamak iner
    const L = duz(s, 0.02, 0.74);
    const ad = 26;
    const k = L * ad;
    u.uL.value = ((Math.floor(k) + ara(k % 1, 0.55, 1)) / ad) * 1.004;

    const R = duz(s, 0.76, 0.86);
    const son = duz(s, 0.88, 1);
    u.uR.value = R;
    u.uSon.value = son;
    const g = this.g.u;

    g.uParla.value = R * (1 - son * 0.85) * (0.9 + 0.1 * Math.sin(b.t * 31));
    g.uOnc.value = L * (1 - R);
    g.uX.value = this.h;

    g.uBeyaz.value = Math.max(1 - ara(p, 0, 0.09), ara(p, 0.95, 1));
    this.yu.uDus.value = p * 0.12;
    this.yu.uB.value = b.pxH / 860;
    this.g.ortak(b);
  }
}
