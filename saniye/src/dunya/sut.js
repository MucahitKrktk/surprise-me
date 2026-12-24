// Süt damlası
import { Tam, ara, duz } from './ortak.js';

const kod = /* glsl */ `
uniform float uS,uBeyaz,uDon,uYuk,uUzak;
const float TA=6.2831853;
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float parca(vec2 p,vec2 a,vec2 b){ vec2 d=b-a; float h=clamp(dot(p-a,d)/dot(d,d),0.,1.); return length(p-a-d*h); }
float k1,k2,Rt,Ht,Hj,Yd;
float sut(vec3 p){
  float r=length(p.xz), a=atan(p.z,p.x);
  float ken=1.78+.10*sin(a*3.+1.)+.02*sin(a*5.);
  float dal=0.; if(uS>.15){ float c=(uS-.15)*4.6; dal=.045*sin((r-c)*9.)*exp(-abs(r-c)*2.2)*smoothstep(.15,.3,uS); dal-=.13*exp(-r*r*5./max(.15,k1))*sin(min(k1,1.)*3.1)*step(.01,k1); dal=max(dal,-.035); }
  float d=max(p.y-.05-dal,r-ken); d=mix(length(vec2(max(r-ken+.06,0.),max(p.y-dal,0.)))-.05, p.y-.05-dal, smoothstep(ken-.03,ken-.35,r));
  if(uS<.2){ float y=Yd; vec3 q=p-vec3(0.,y,0.); q.y*=.93; float s=length(q)-.205; d=smin(d,s,.10*smoothstep(.45,.2,y)+.001); }
  if(k1>0.&&k1<1.){
    float w=a+.09*sin(a*3.+1.)+.05*sin(a*5.+.6); float n=17., fk=w/TA*n; float bur=.5+.5*cos(fract(fk)*TA+3.1416);
    float topS=Ht*(1.+.09*sin(a*2.+.5)+.05*sin(a*3.+2.)), top=topS*(1.+.13*bur*smoothstep(.1,.5,k1)), fl=.10+.24*k1, kal=mix(.06,.024,k1);
    vec2 q=vec2(r,p.y); vec2 A=vec2(Rt,.0), B=vec2(Rt+fl*.30,topS*.55), C=vec2(Rt+fl,top);
    float duv=smin(parca(q,A,B),parca(q,B,C),.12)-kal*(1.+.25*bur*smoothstep(topS*.4,topS,p.y));
    float uc=smoothstep(.38,1.,k1), ub=9., ipler=9.;
    for(int j=0;j<2;j++){
      float g=floor(fk)+(j==0?0.:(fract(fk)>.5?1.:-1.)); float id=mod(g,n), h=h11(id+3.), h2=h11(id*2.3+8.); float ar=r*(fk-g-.5)*TA/n;
      float uz=(.05+.17*h)*smoothstep(.12,.6,k1);
      float ip=length(vec2(length(vec2(q.x-C.x-uz*.5,ar)),max(0.,abs(p.y-top-uz*.5)-uz*.5)))-.021*(1.2-.5*k1);
      float bo=length(vec3(q.x-C.x-uz*.75,p.y-top-uz,ar))-(.036+.03*h2)*smoothstep(.12,.5,k1);
      ipler=min(ipler,smin(ip,bo,.045));
      ub=min(ub,length(vec3(q.x-C.x-uz-uc*(.32+.35*h2),p.y-top-uz-uc*(.55*h+.12)+uc*uc*.35,ar))-(.018+.03*h)*step(.38,k1));
    }
    duv=smin(duv,ipler,.06);
    d=smin(d,duv,.10); d=min(d,ub);
  }
  if(k2>0.){ float g=length(vec2(r,max(0.,p.y-Hj)))-mix(.17,.055,smoothstep(0.,Hj+.01,p.y))*(1.+.18*sin(p.y*17.)*smoothstep(.2,.6,k2)); float bb=length(p-vec3(0.,Hj,0.))-.115; d=smin(d,smin(g,bb,.09),.22);
    float ay=smoothstep(.42,.9,k2); d=min(d,length(p-vec3(.03,Hj+.16+ay*.62,0.))-.10*step(.40,k2)); }
  return d;
}
float harita(vec3 p){ return min(sut(p),p.y); }
vec3 nor(vec3 p){ vec2 e=vec2(.0022,0.); float d=sut(p); return normalize(vec3(sut(p+e.xyy)-d,sut(p+e.yxy)-d,sut(p+e.yyx)-d)); }
float golge(vec3 o,vec3 l){ float t=.04,r=1.; for(int i=0;i<22;i++){ float h=sut(o+l*t); r=min(r,9.*h/t); t+=clamp(h*.8,.03,.25); if(r<.02||t>3.5) break; } return smoothstep(0.,1.,clamp(r,0.,1.)); }
vec3 arka(vec3 d){ float y=d.y; vec3 c=mix(vec3(.50,.006,.02),vec3(.16,.0,.008),smoothstep(-.05,.75,y)); return c; }
vec3 yans(vec3 d){ vec3 c=arka(d)*1.2; vec3 L=normalize(vec3(-.75,.75,.35)); vec3 X=normalize(cross(L,vec3(0,1,0))),Y=cross(X,L); float k=dot(d,L); vec2 q=vec2(dot(d,X),dot(d,Y))/max(k,.05); c+=vec3(5.)*step(0.,k)*smoothstep(.5,.42,abs(q.x))*smoothstep(.62,.54,abs(q.y)); c+=vec3(.9,.75,.75)*smoothstep(.35,.9,d.x)*.5; return c; }
void main(){
  vec2 q=(v-.5)*vec2(uEn,1.)-uKay;
  k1=clamp((uS-.17)/.45,0.,1.); k2=clamp((uS-.55)/.45,0.,1.);
  Rt=.22+.72*sqrt(k1); Ht=.95*sin(3.1416*pow(k1,.75))+.02; Hj=1.25*sin(3.1416*min(.93,k2*.95)); Yd=mix(2.3,.02,pow(clamp(uS/.18,0.,1.),1.4));
  float A=uDon+uFare.x*.5; float Y=uYuk-uFare.y*.25; vec3 ta=vec3(0.,.42,0.); vec3 o=ta+uUzak*vec3(sin(A)*cos(Y),sin(Y),cos(A)*cos(Y));
  vec3 f=normalize(ta-o), sg=normalize(cross(f,vec3(0,1,0))), up=cross(sg,f); vec3 d=normalize(f*2.35+sg*q.x*1.7+up*q.y*1.7);
  float t=1.; float m=0.; bool var=false;
  float gir=1.8; // sütün üst sınırından başla
  if(o.y>gir&&d.y<0.) t=max(t,(gir-o.y)/d.y*.98*step(.25,uS)+t*step(uS,.25));
  for(int i=0;i<124;i++){ vec3 p=o+d*t; float h=harita(p); if(h<.0012*t){ var=true; break; } t+=h*.55; if(t>16.) break; }
  vec3 c=arka(d), L=normalize(vec3(-.6,.95,.45));
  if(var){
    vec3 p=o+d*t; bool st=sut(p)<p.y+.0008&&length(p.xz)<2.1||p.y>.02;
    vec3 n=st?nor(p):vec3(0,1,0); float sh=golge(p+n*.012,L), df=max(dot(n,L),0.); float ao=clamp(.35+1.3*sut(p+n*.16)/.16*.5,0.,1.); vec3 rf=reflect(d,n); float fr=pow(1.-max(dot(n,-d),0.),5.);
    if(st){ float sar=clamp(dot(n,L)*.5+.5,0.,1.); vec3 al=vec3(.93,.90,.86); c=al*(vec3(1.02,.98,.94)*(df*sh*.78+sar*.30)+vec3(.42,.12,.12)*(.35+.4*max(-n.y,0.))+.16*max(n.y,0.))*mix(vec3(.72,.50,.48),vec3(1.),ao); c+=yans(rf)*(.035+.5*fr); }
    else { vec3 al=vec3(.42,.006,.018); c=al*(df*sh*.95+.22)*mix(.45,1.,ao); vec3 r2=reflect(d,vec3(0,1,0)); float tt=.02; float y=0.; for(int i=0;i<30;i++){ float h=sut(p+r2*tt); if(h<.004){ y=1.; break; } tt+=h*.8; if(tt>4.) break; } c=mix(c,y>.5?vec3(.62,.5,.48):arka(r2),.05+.55*fr); c=mix(c,arka(vec3(0,.0,0)),smoothstep(5.,13.,t)); }
  }
  c=mix(film(c*1.08),vec3(1.),uBeyaz); c*=1.-.25*smoothstep(.4,1.1,length((v-.5)*vec2(uEn*.7,1.)))*(1.-uBeyaz);
  gl_FragColor=vec4(srgb(c),1.);
}`;

export class Sut {
  constructor() {
    this.g = new Tam(kod, {
      uS: { value: 0 },
      uBeyaz: { value: 0 },
      uDon: { value: 0 },
      uYuk: { value: 0.3 },
      uUzak: { value: 5 },
    });
    this.sahne = this.g.sahne;
    this.kam = this.g.kam;
    this.agir = true;
  }

  an(p) {
    return duz(p, 0.06, 0.86);
  }

  guncelle(p, b) {
    const { u } = this.g;
    const son = ara(p, 0.86, 1);
    u.uS.value = b.oyna ?? this.an(p);
    u.uDon.value = -0.5 + p * 0.9 + Math.sin(b.t * 0.13) * 0.05;
    u.uYuk.value = 0.2 + 0.16 * ara(p, 0.1, 0.5) + son * 0.95;
    u.uUzak.value = (b.en < 1 ? 8.4 : 4.9) * (1 - son * 0.78);
    u.uBeyaz.value = Math.max(ara(p, 0.92, 0.99), 0);
    this.g.ortak(b);
    this.g.m.material.uniforms.uKay.value.multiplyScalar(1 - son);
  }

  acilis(p) {
    return ara(p, 0, 0.07);
  } // göz kapağı açılır
}
