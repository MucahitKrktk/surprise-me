// Göz: iris, kornea ve gözbebeği
import { Tam, ara } from './ortak.js';

const kod = /* glsl */ `
  uniform float uYak,uKapa,uBebek,uCik;
  const float R=.345;
  float ust(float x) {
    float k=x/.80;
    return .37*pow(max(0.,1.-k*k),.72)+.03*x;
  }
  float alt(float x) {
    float k=x/.80;
    return -.265*pow(max(0.,1.-k*k),.85)+.03*x;
  }
  vec3 deri(vec2 q,float u,float a) {
    float n=fbm(q*7.), g=gu(q*70.)*.5+gu(q*140.)*.5;
    vec3 c=mix(vec3(.23,.075,.045),vec3(.66,.31,.19),smoothstep(-.75,.75,q.x*.35-q.y*.7+.25+n*.35));
    float kat=q.y-(u+.15+.03*sin(q.x*2.));
    c*=1.-.62*exp(-abs(kat)*38.)*smoothstep(.95,.35,abs(q.x));
    c+=vec3(.13,.05,.03)*exp(-pow((q.y-u-.075)*17.,2.));
    c*=.88+.22*g;
    c*=1.-.35*smoothstep(.0,.12,-(q.y-a))*exp((q.y-a)*5.);
    return c;
  }
  float kirpik(vec2 q,float kenar,float yon,float adet,float boy) {
    float kk=yon>0.?mix(1.,-.8,uKapa):-1.;
    kk=abs(kk)<.16?(kk<0.?-.16:.16):kk;
    float m=0.;
    for(int j=-2;j<=2;j++) {
      float id=floor(q.x*adet)+float(j), h=h11(id*1.7+yon*9.), x0=(id+.5+(h-.5)*.8)/adet;
      if(abs(x0)>.77) continue;
      float y0=yon>0.?mix(ust(x0),alt(x0)*.96,uKapa):alt(x0);
      float L=boy*(.65+.6*h11(id*3.1))*(1.-.45*pow(abs(x0)/.8,3.));
      float t=(q.y-y0)/(L*kk);
      if(t<0.||t>1.) continue;
      float eg=x0*.36+(h-.5)*.09;
      float x=x0+eg*pow(t,1.5)*(1.+.5*(1.-abs(kk)));
      float en=.0046*pow(1.-t,.8)+.0006;
      m=max(m,smoothstep(en+uPx*1.3,en-uPx*.6,abs(q.x-x)));
    }
    return m;
  }
  void main() {
    vec2 s=(v-.5)*vec2(uEn,1.);
    vec2 q=(s-uKay*(1.-uCik))*uYak;
    float u0=ust(q.x), a=alt(q.x), u=mix(u0,a+.004,uKapa);
    vec2 bak=uFare*vec2(.075,.05);
    vec2 e=q-bak;
    float r=length(e);
    // Göz akı
    vec3 c=vec3(.80,.77,.74);
    float dm=fbm(q*vec2(5.,8.)+3.);
    float damar=smoothstep(.035,.0,abs(fbm(q*vec2(6.,13.)+dm)-.5))*smoothstep(.36,.75,abs(q.x));
    c=mix(c,vec3(.62,.16,.12),damar*.42);
    c*=1.-.62*smoothstep(.25,.82,abs(q.x));
    c=mix(c,vec3(.62,.24,.19),smoothstep(.66,.76,-q.x));
    // İris
    float an=atan(e.y,e.x), ri=r/R, pb=uBebek+.012*sin(an*7.+1.)*uBebek+.006*sin(an*19.);
    if(ri<1.06) {
      float t=clamp((ri-pb)/(1.-pb),0.,1.);
      vec2 yo=vec2(cos(an),sin(an));
      float bk=fbm(yo*3.+t*1.6)*.5;
      float lif=fbm(vec2((an+bk*.35)*17.,t*2.2+bk*2.)), lf2=fbm(vec2((an-bk*.2)*41.,t*3.5+7.));
      float f=pow(abs(lif*2.-1.),.6);
      vec3 dis=mix(vec3(.018,.13,.12),vec3(.10,.44,.34),lf2), ic=mix(vec3(.30,.10,.015),vec3(.95,.52,.10),lif);
      float bil=.33+.09*fbm(yo*4.+2.);
      vec3 i=mix(ic,dis,smoothstep(bil-.13,bil+.14,t));
      i*=.35+1.35*f*(.55+.75*lf2);
      i+=vec3(.55,.62,.38)*pow(max(0.,1.-abs(lif*2.-1.)*5.),2.)*.4*smoothstep(.1,.4,t);
      float cukur=smoothstep(.64,.74,fbm(vec2(an*4.6,t*4.)+11.));
      i*=1.-.72*cukur*smoothstep(.2,.4,t)*smoothstep(.95,.7,t);
      i*=1.+.55*exp(-pow((t-bil)*13.,2.));
      i*=1.-.93*smoothstep(.80,1.,ri);
      i*=1.15-.55*dot(normalize(e+1e-4),vec2(.35,.85))*ri;
      i*=smoothstep(pb-.012,pb+.05,ri);
      c=mix(i,c,smoothstep(.975,1.045,ri));
    }
    // Kornea: gölge ve pencere yansıması
    float gl=u-q.y;
    c*=mix(.10,1.,smoothstep(0.,.17,gl));
    c*=mix(.5,1.,smoothstep(0.,.05,q.y-a));
    vec2 w=(e-vec2(-.115,.115))*mat2(.98,.17,-.17,.98);
    w+=w*dot(e,e)*1.6;
    vec2 wb=vec2(.066,.088);
    float pen=smoothstep(.006,.0,max(abs(w.x)-wb.x,abs(w.y)-wb.y))*smoothstep(.003,.007,abs(w.x))*smoothstep(.003,.007,abs(w.y-.012));
    c+=vec3(.93,.98,1.)*pen*.95;
    c+=vec3(.5,.62,.75)*.22*smoothstep(.05,.0,length(e-vec2(.13,-.15))-.02);
    c+=vec3(1.)*.8*smoothstep(.004,.0,abs(q.y-a-.007))*smoothstep(.5,.62,gu(q*vec2(24.,3.)))*step(abs(q.x),.7)*(1.-uKapa);
    float goz=smoothstep(-uPx*uYak,uPx*uYak,min(u-q.y,q.y-a));
    vec3 d=deri(q,u,a);
    float ken=exp(-abs(q.y-u)*60.)*step(u,q.y);
    d=mix(d,vec3(.10,.03,.02),ken*.7);
    d=mix(d,vec3(.62,.27,.2),exp(-abs(q.y-a+.012)*80.)*step(abs(q.x),.78)*.6);
    c=mix(d,c,goz*step(abs(q.x),.8));
    float kr=max(kirpik(q,u,1.,66.,.20),kirpik(q,a,-1.,40.,.085));
    c=mix(c,vec3(.008,.004,.004),kr);
    c*=1.-.45*smoothstep(.35,1.1,length(s*vec2(.8,1.)));
    float gd=clamp(-s.x*sign(uKay.x)*1.7-.12,0.,1.)*smoothstep(0.,.12,abs(uKay.x));
    c*=1.-.86*smoothstep(0.,.62,gd);
    c*=1.-uCik;
    gl_FragColor=vec4(srgb(film(c*1.25)),1.);
  }
`;

export class Goz {
  constructor() {
    this.g = new Tam(kod, {
      uYak: { value: 1 },
      uKapa: { value: 0 },
      uBebek: { value: 0.4 },
      uCik: { value: 0 },
    });
    this.sahne = this.g.sahne;
    this.kam = this.g.kam;
    this.bebek = 0.4;
    this.isik = 0;
    this.kirp = 0;
  }

  guncelle(p, b) {
    const { u } = this.g;
    const ac = ara(p, 0, 0.19);
    this.kirp = Math.max(0, this.kirp - b.dt * 4.2);
    const h =
      0.4 +
      Math.hypot(b.fare.x, b.fare.y) * 0.12 -
      this.isik * 0.2 +
      Math.sin(b.t * 1.7) * 0.012 +
      Math.sin(b.t * 0.63) * 0.014;
    this.bebek += (h - this.bebek) * (1 - Math.exp(-b.dt * 5));
    // Damlanın karası gözbebeğidir: içinden geri çekilerek çıkarız
    u.uYak.value = (b.en < 1 ? 1.75 : 1.02) * (0.035 + 0.965 * ac ** 1.5);
    u.uBebek.value = this.bebek;
    u.uKapa.value = Math.max(ara(p, 0.84, 0.965), Math.sin(this.kirp * Math.PI));
    u.uCik.value = Math.max(ara(p, 0.95, 1), 1 - ara(p, 0, 0.012));
    this.g.ortak(b);
    u.uKay.value.multiplyScalar(ac * 0.72);
  }
}
