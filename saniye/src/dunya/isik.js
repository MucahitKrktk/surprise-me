// Işığın yolculuğu
import * as THREE from 'three';
import { Tam, ara, duz } from './ortak.js';

const kod = /* glsl */ `
  uniform vec4 uP[5];
  uniform vec3 uO;
  uniform float uYaw,uPit,uPembe;
  struct V {
    float t;
    vec3 n;
    int k;
  };
  void kure(vec3 o,vec3 d,vec3 c,float r,int k,inout V h) {
    vec3 q=o-c;
    float b=dot(q,d), e=b*b-dot(q,q)+r*r;
    if(e<0.) return;
    float t=-b-sqrt(e);
    if(t>.001&&t<h.t) {
      h.t=t;
      h.n=(o+d*t-c)/r;
      h.k=k;
    }
  }
  void sutun(vec3 o,vec3 d,vec2 c,float r,inout V h) {
    vec2 q=o.xz-c;
    float a=dot(d.xz,d.xz), b=dot(q,d.xz), e=b*b-a*(dot(q,q)-r*r);
    if(e<0.) return;
    float t=(-b-sqrt(e))/a;
    if(t>.001&&t<h.t) {
      h.t=t;
      vec2 n=(o.xz+d.xz*t-c)/r;
      h.n=vec3(n.x,0.,n.y);
      h.k=2;
    }
  }
  void duzlem(vec3 o,vec3 d,vec3 n,float m,int k,inout V h) {
    float t=(m-dot(o,n))/dot(d,n);
    if(t>.001&&t<h.t) {
      h.t=t;
      h.n=n;
      h.k=k;
    }
  }
  V tara(vec3 o,vec3 d) {
    V h;
    h.t=60.;
    h.n=vec3(0.);
    h.k=0;
    duzlem(o,d,vec3(0,1,0),0.,1,h);
    duzlem(o,d,vec3(0,0,1),-3.4,1,h);
    duzlem(o,d,vec3(1,0,0),-6.5,1,h);
    duzlem(o,d,vec3(-1,0,0),-6.5,1,h);
    for(int i=0;i<6;i++) sutun(o,d,vec2(-4.5+1.8*float(i),-2.2),.24,h);
    kure(o,d,vec3(-1.55,.62,.15),.62,3,h);
    kure(o,d,vec3(.55,.36,1.05),.36,1,h);
    kure(o,d,vec3(1.7,.85,-.35),.85,1,h);
    kure(o,d,vec3(-.35,.22,1.75),.22,1,h);
    kure(o,d,vec3(3.5,.45,.9),.45,3,h);
    kure(o,d,vec3(-3.6,.4,1.1),.4,1,h);
    kure(o,d,vec3(.35,.2,-.75),.2,1,h);
    return h;
  }
  bool ort(vec3 p,vec3 s) {
    vec3 d=s-p;
    float L=length(d);
    d/=L;
    V h;
    h.t=L-.03;
    h.n=vec3(0.);
    h.k=0;
    for(int i=0;i<6;i++) sutun(p,d,vec2(-4.5+1.8*float(i),-2.2),.24,h);
    kure(p,d,vec3(-1.55,.62,.15),.62,3,h);
    kure(p,d,vec3(.55,.36,1.05),.36,1,h);
    kure(p,d,vec3(1.7,.85,-.35),.85,1,h);
    kure(p,d,vec3(-.35,.22,1.75),.22,1,h);
    kure(p,d,vec3(3.5,.45,.9),.45,3,h);
    kure(p,d,vec3(-3.6,.4,1.1),.4,1,h);
    kure(p,d,vec3(.35,.2,-.75),.2,1,h);
    return h.k>0;
  }
  vec3 tayf(float x) {
    return clamp(vec3(1.5)-abs(vec3(x*4.)-vec3(.7,1.9,3.1))*1.15,0.,1.4)+vec3(.35,0.,.15)*smoothstep(.75,1.,x);
  }
  float uUz=5.;
  vec3 boya(vec3 p,vec3 n,int k,float ek) {
    vec3 c=vec3(0.);
    for(int i=0;i<5;i++) {
      vec4 s=uP[i];
      if(s.w<=0.) continue;
      vec3 D=s.xyz-p;
      float L=length(D), x=s.w-L-ek;
      if(x<0.||x>9.) continue;
      float nl=max(dot(n,D/L),0.);
      if(nl<=0.) continue;
      if(ort(p+n*.004,s.xyz)) continue;
      float gu2=nl/(.35+L*L*.16);
      vec3 on=vec3(1.,.97,.92)*exp(-x*13.)*2.6;
      vec3 ku=tayf(clamp(x/1.7,0.,1.))*exp(-x*1.15)*1.15;
      float iz=abs(fract(L/.6)-.5)*.6;
      float ge=.003+uUz*uPx*1.6;
      float ciz=smoothstep(ge+.006,ge*.3,.3-iz)*exp(-x*.24);
      c+=(on+ku+tayf(fract(L*.09))*ciz*1.1+(tayf(fract(L*.13))*.16+vec3(.015,.02,.06))*exp(-x*.20))*gu2;
    }
    return c;
  }
  vec3 hava(vec3 o,vec3 d,float t) {
    vec3 c=vec3(0.);
    for(int i=0;i<5;i++) {
      vec4 s=uP[i];
      if(s.w<=0.) continue;
      vec3 q=o-s.xyz;
      float b=dot(q,d), e=b*b-dot(q,q)+s.w*s.w;
      float pr=exp(-s.w*.42);
      if(e>0.) {
        float k=sqrt(e), kal=min(1./(k/s.w+.05),9.);
        if(-b-k>0.&&-b-k<t) c+=vec3(.55,.72,1.)*kal*.026*pr;
        if(-b+k>0.&&-b+k<t) c+=vec3(1.,.55,.8)*kal*.022*pr;
      }
      float m=length(q-d*b);
      if(-b<t) c+=vec3(1.,.93,.85)*.012/(m*m+.0025)*exp(-s.w*1.6);
    }
    return c;
  }
  void main() {
    vec2 q=(v-.5)*vec2(uEn,1.)-uKay;
    float cy=cos(uYaw),sy=sin(uYaw),cp=cos(uPit),sp=sin(uPit);
    vec3 f=vec3(-sy*cp,sp,-cy*cp), r=vec3(cy,0.,-sy), u=cross(r,f);
    vec3 d=normalize(f*1.55+r*q.x+u*q.y), o=uO;
    V h=tara(o,d);
    uUz=h.t;
    vec3 p=o+d*h.t;
    vec3 c=vec3(0.);
    if(h.k==3) {
      vec3 rd=reflect(d,h.n);
      V g=tara(p+h.n*.002,rd);
      vec3 p2=p+rd*g.t;
      c=boya(p2,g.n,g.k,0.)*.85+hava(p,rd,g.t)*.7;
      c+=boya(p,h.n,1,0.)*.06;
      c+=vec3(.002,.003,.008)*(1.+6.*pow(1.-max(dot(-d,h.n),0.),3.));
    }
    else {
      c=boya(p,h.n,h.k,0.);
      c+=vec3(.0012,.0018,.006)*(1.+h.n.y);
    }
    c+=hava(o,d,h.t);
    c=film(c*1.35);
    c=mix(c,vec3(1.,.40,.55),uPembe);
    gl_FragColor=vec4(srgb(c)+(h21(gl_FragCoord.xy+uT)-.5)*.016,1.);
  }
`;

const C = 1; // metre / (ışığın metresi): R doğrudan metre

export class Isik {
  constructor() {
    this.g = new Tam(kod, {
      uP: { value: Array.from({ length: 5 }, () => new THREE.Vector4()) },
      uO: { value: new THREE.Vector3(0, 1.35, 6.2) },
      uYaw: { value: 0 },
      uPit: { value: -0.1 },
      uPembe: { value: 0 },
    });

    this.sahne = this.g.sahne;
    this.kam = this.g.kam;
    this.agir = true;

    this.p = [];
    this.kaynak = new THREE.Vector3(-0.75, 1.0, 1.75);
  }

  an(p) {
    return duz(p, 0.03, 0.92);
  }

  cak(sx, sy, b) {
    // ekran noktası (yükseklik birimi)
    const { uO, uYaw, uPit } = this.g.u;
    const x = sx - b.kay.x;
    const y = sy - b.kay.y;
    const cy = Math.cos(uYaw.value);
    const sn = Math.sin(uYaw.value);
    const cp = Math.cos(uPit.value);
    const sp = Math.sin(uPit.value);

    const f = new THREE.Vector3(-sn * cp, sp, -cy * cp);
    const r = new THREE.Vector3(cy, 0, -sn);
    const u = r.clone().cross(f);
    const d = f.multiplyScalar(1.55).addScaledVector(r, x).addScaledVector(u, y).normalize();
    const o = uO.value;

    // Arka plandaki sütunların önünde bir düzlemde patlat
    let t = (0.9 - o.z) / d.z;
    if (o.y + d.y * t < 0.25) {
      t = Math.min(t, (0.25 - o.y) / d.y);
    }
    this.p.push({ s: o.clone().addScaledVector(d, t), r: 0.02 });
    if (this.p.length > 4) {
      this.p.shift();
    }
  }

  guncelle(p, b) {
    const { u } = this.g;
    const s = this.an(p);
    this.p = this.p.filter((e) => (e.r += b.dt * 1.9 * C) < 12);
    const P = u.uP.value;
    P[0].set(this.kaynak.x, this.kaynak.y, this.kaynak.z, 0.02 + s * 9 + Math.sin(b.t * 0.8) * 0.02);
    for (let i = 0; i < 4; i++) {
      const e = this.p[i];
      if (e) {
        P[i + 1].set(e.s.x, e.s.y, e.s.z, e.r);
      } else {
        P[i + 1].w = 0;
      }
    }

    u.uO.value.set(
      Math.sin(s * 0.5 - 0.2) * 2 + b.fare.x * 0.5,
      1.35 + b.fare.y * 0.25,
      (b.en < 1 ? 7.6 : 6.2) - s * 0.9,
    );
    u.uYaw.value = Math.sin(s * 0.5 - 0.2) * 0.28 + b.fare.x * 0.05;
    u.uPit.value = -0.1;

    u.uPembe.value = ara(p, 0.93, 0.995);
    this.g.ortak(b);
  }
}
