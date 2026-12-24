// Yüzey desenleri: taş, toprak ve diğer malzemelerin gölgelendirici kodu
import { turEkle } from './malzeme.js';

const KIR = `
  float akinti(vec3 p, float o) {
    vec4 a=gr(vec3(p.x*.21,p.y*.018,p.z*.21)*o), b=gr(vec3(p.x*.7,p.y*.05,p.z*.7)*o+.4);
    return smoothstep(.42,.78,a.r*.55+b.g*.45);
  }
`;
const MER = `
  void mer(inout Y y, vec3 p, vec3 N) {
    vec2 id;
    vec4 b=blok(vU,vec2(1.9,.72),.0035,.5,id);
    vec4 n=gr(p*.09), n2=gr(p*.6), n3=gr(p*3.);
    float dm=smoothstep(.06,.0,abs(gr(p*.33+n2.rgb*.35+b.y*7.).r-.5));
    vec3 c=mix(vec3(.735,.715,.670),vec3(.800,.785,.750),n.r)*(.955+.075*b.y);
    c=mix(c,vec3(.56,.55,.53),dm*.20);
    c=mix(c,vec3(.62,.55,.44),smoothstep(.62,.9,n.g)*.22+smoothstep(.6,1.,N.y)*.12);
    y.a=c*mix(.80,1.,b.x)*(.97+.05*n3.g);
    y.puruz=.44;
    y.spek=.045;
    y.h=n2.g*.002+b.x*.0015;
    y.ham=.10;
  }
`;
const KUM = `
  void kum(inout Y y, vec3 p, vec3 N) {
    vec2 id;
    vec4 b=blok(vU,vec2(1.3,.55),.006,.5,id);
    vec4 n=gr(p*.1), n2=gr(p*.7), n3=gr(p*4.);
    vec3 c=mix(vec3(.36,.145,.095),vec3(.50,.235,.155),n.r*.5+b.y*.5);
    c=mix(c,vec3(.24,.12,.09),smoothstep(.55,.85,n2.g)*.3);
    y.a=c*mix(.66,1.,b.x)*(.88+.24*n3.g);
    y.puruz=.9;
    y.h=b.x*.006+n2.g*.01+n3.g*.004;
  }
`;

turEkle({
  traverten:
    KIR +
    `
      void yuzey(inout Y y, vec3 p, vec3 N) {
        vec2 id;
        vec4 b=blok(vU,vec2(2.15,.98),.012,.5,id);
        vec4 n=gr(p*.11), n2=gr(p*.6), n3=gr(p*3.1), n4=gr(p*9.);
        vec3 c=mix(vec3(.52,.43,.32),vec3(.66,.58,.46),n.r);
        c*=.86+.22*b.y;
        c=mix(c,vec3(.44,.31,.21),smoothstep(.55,.85,n.g)*.45);
        float kir=akinti(p,1.)*.75+smoothstep(.55,.9,n2.r)*.3;
        c=mix(c,vec3(.15,.13,.11),kir*.62);
        c=mix(c,vec3(.13,.115,.10),smoothstep(.5,.95,N.y)*.45);
        float del=smoothstep(.70,.80,n3.b)*step(.35,b.y)*smoothstep(.4,.6,n2.g);
        c*=1.-del*.5;
        c*=.86+.24*n4.g;
        y.a=c*mix(.62,1.,b.x);
        y.puruz=.92;
        y.h=b.x*.02+n2.g*.03+n3.g*.014+n4.r*.005-del*.03;
      }
    `,
  tugla:
    KIR +
    `
      void yuzey(inout Y y, vec3 p, vec3 N) {
        vec2 id;
        vec4 b=blok(vU,vec2(.29,.065),.007,.5,id);
        vec4 n=gr(p*.08), n2=gr(p*.42), n3=gr(p*2.3), n4=gr(p*8.);
        float tuf=smoothstep(.45,.62,n.g*.6+n2.r*.4);
        vec3 c=mix(vec3(.41,.245,.165),vec3(.47,.34,.245),n2.g);
        vec2 id2;
        vec4 b2=blok(vU+3.,vec2(.95,.5),.016,.5,id2);
        vec3 t=mix(vec3(.39,.32,.24),vec3(.50,.43,.33),b2.y);
        c=mix(c*(.8+.35*b.y)*mix(.8,1.,b.x),t*mix(.6,1.,b2.x),tuf);
        c=mix(c,vec3(.17,.145,.12),akinti(p,1.4)*.5);
        c=mix(c,vec3(.30,.29,.19),smoothstep(.75,1.,N.y)*(.35+.4*n.r));
        c*=.8+.36*n3.g;
        y.a=c;
        y.puruz=.97;
        y.h=mix(b.x*.008,b2.x*.03,tuf)+n2.g*.08+n3.g*.035+n4.r*.008;
      }
    `,
  beyaz: `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      vec4 n=gr(p*.3), n2=gr(p*2.);
      vec2 id;
      vec4 b=blok(vU,vec2(1.6,.9),.006,.5,id);
      y.a=mix(vec3(.60,.56,.50),vec3(.70,.67,.62),n.r)*(.9+.16*b.y)*mix(.75,1.,b.x);
      y.puruz=.7;
      y.h=n2.g*.006;
    }
  `,
  toprak: `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      vec4 n=gr(p*.07), n2=gr(p*.7), n3=gr(p*4.);
      y.a=mix(vec3(.36,.29,.21),vec3(.45,.38,.29),n.r)*(.8+.35*n2.g)*(.9+.2*n3.g);
      y.puruz=.98;
      y.h=n2.g*.05+n3.g*.012;
    }
  `,
  ahsap: `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      vec2 id;
      vec4 b=blok(vU.yx,vec2(4.,.22),.006,.37,id);
      vec4 n=gr(vec3(p.x*6.,p.y,p.z*.5));
      y.a=mix(vec3(.40,.31,.21),vec3(.52,.42,.30),b.y)*(.82+.3*n.g)*mix(.5,1.,b.x);
      y.puruz=.85;
      y.h=b.x*.01+n.g*.003;
    }
  `,
  meydan: `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      vec2 id;
      vec4 b=blok(p.xz+gr(p*.5).rg*.12,vec2(.32,.3),.022,.5,id);
      vec4 n=gr(p*.05), n2=gr(p*.5), n3=gr(p*3.3);
      vec3 c=mix(vec3(.17,.165,.165),vec3(.27,.26,.25),b.y)*mix(.6,1.,b.x);
      c=mix(c,vec3(.36,.32,.26),smoothstep(.55,.8,n.g)*.45);
      vec3 g=mix(vec3(.105,.145,.035),vec3(.20,.21,.07),n.r)*(.7+.5*n2.g)*(.75+.5*n3.g);
      g=mix(g,vec3(.38,.31,.21),smoothstep(.58,.75,n2.r*.5+n.g*.5)*.8);
      float k=smoothstep(.4,.6,vC.a+(n2.g-.5)*.4);
      y.a=mix(c,g,k);
      y.puruz=mix(.8,.98,k);
      y.h=mix(b.x*.02+n2.g*.03,n2.g*.10+n3.g*.05,k);
      y.ham=k*.3;
    }
  `,
  siva: `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      vec2 g=vec2(3.1,3.5), q=vU/g, f=fract(q);
      vec2 i=floor(q);
      float w=step(abs(f.x-.5),.17)*step(abs(f.y-.48),.26), kep=step(abs(abs(f.x-.5)-.24),.065)*step(abs(f.y-.48),.26);
      vec4 n=gr(p*.12);
      vec3 c=vec3(.5)*(.85+.3*n.r);
      float s=step(N.y,.5);
      c=mix(c,vec3(.10,.13,.10),kep*s*step(.3,vC.a));
      c=mix(c,vec3(.035),w*s);
      y.a=c;
      y.puruz=.9;
      float h=fract(sin(dot(i+floor(p.xz*.05),vec2(12.9,78.2)))*43758.);
      y.isik=vec3(1.,.62,.28)*w*s*step(.45,h)*uGece*.35;
    }
  `,
  kiremit: `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      float u=dot(p.xz,normalize(vec2(-N.z,N.x)+1e-4));
      float w=clamp(.12/max(fwidth(u),.01),0.,1.);
      float s=sin(u*14.)*.5+.5;
      vec4 n=gr(p*.4);
      y.a=mix(vec3(.38,.17,.095),vec3(.50,.29,.19),n.r)*mix(1.,.6+.5*s,w);
      y.puruz=.93;
      y.h=s*.04*w;
    }
  `,
  maya:
    KIR +
    `
      void yuzey(inout Y y, vec3 p, vec3 N) {
        vec2 id;
        float bas=smoothstep(.5,.6,vC.a)*0.;
        vec2 u=vU+gr(vec3(vU*.35,2.)).rg*.10;
        vec4 b=blok(u,vec2(.44,.27),.016,.5,id);
        vec4 n=gr(p*.07), n2=gr(p*.42), n3=gr(p*2.4), n4=gr(p*8.);
        vec3 c=mix(vec3(.52,.50,.44),vec3(.70,.68,.61),b.y*.6+n2.g*.4);
        float kir=smoothstep(.40,.72,n.g*.45+n2.r*.55)*.6+akinti(p,1.8)*.5;
        kir*=1.-vC.a*.35;
        c=mix(c,vec3(.17,.165,.15),kir*.58);
        c=mix(c,vec3(.50,.40,.27),smoothstep(.62,.8,n.r)*.35);
        float ust=smoothstep(.7,.95,N.y)*step(.8,vC.a);
        c=mix(c,vec3(.27,.26,.16),ust*(.35+.5*n2.g));
        c*=.82+.3*n3.g;
        y.a=c*mix(.42,1.,b.x);
        y.puruz=.96;
        y.h=b.x*.032+b.z*.022+n2.g*.03+n3.g*.018+n4.r*.005;
      }
    `,
  cim: `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      vec4 n=gr(p*.012), n0=gr(p*.06), n2=gr(p*.45), n3=gr(p*2.7), n4=gr(p*11.);
      vec3 g=mix(vec3(.066,.082,.030),vec3(.150,.145,.066),n0.r*.6+n.g*.4);
      g*=(.72+.5*n2.g)*(.7+.55*n3.g)*(.75+.5*n4.g);
      vec3 t=mix(vec3(.45,.39,.29),vec3(.56,.50,.39),n2.r)*(.85+.25*n3.g);
      float k=smoothstep(.36,.80,vC.a+(n2.r-.5)*.5+(n0.g-.5)*.35+(n3.g-.5)*.4);
      y.a=mix(g,t,k*(1.-uOzel.x));
      y.puruz=.98;
      y.h=mix(n2.g*.06+n3.g*.05+n4.g*.012,n3.g*.015,k);
      y.ham=.35*(1.-k);
    }
  `,
  yaprak: `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      vec4 t=texture(uDoku,vU);
      float h=vC.a;
      y.a=t.rgb*mix(vec3(1.1,1.15,.9),vec3(1.65,1.5,1.2),h);
#ifdef SON
      {
        float l=dot(t.rgb,vec3(.33));
        vec3 k=h<.62?vec3(.62,.66,.24):h<.74?vec3(1.05,.72,.20):h<.86?vec3(1.15,.50,.17):h<.94?vec3(.95,.27,.14):vec3(1.25,.95,.28);
        y.a=mix(t.rgb,l*k*3.4,.86);
      }
#endif
      y.puruz=.8;
      y.spek=.03;
      y.ham=.38;
    }
  `,
  mermer:
    MER +
    `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      mer(y,p,N);
    }
  `,
  kubbe:
    MER +
    `
      void yuzey(inout Y y, vec3 p, vec3 N) {
        mer(y,p,N);
        float s=smoothstep(.02,.0,abs(fract(vU.y/.92)-.5)-.485);
        y.a*=.97+.03*s;
      }
    `,
  minare:
    MER +
    `
      void yuzey(inout Y y, vec3 p, vec3 N) {
        mer(y,p,N);
        vec2 q=vU/vec2(1.62,.66);
        q.x+=floor(q.y)*.5;
        vec2 f=abs(fract(q)-.5), w=fwidth(q);
        float k=max(smoothstep(.5-.022-w.y,.5-.022+w.y,f.y),smoothstep(.5-.010-w.x,.5-.010+w.x,f.x));
        y.a=mix(y.a,vec3(.10,.10,.105),k*.82);
      }
    `,
  siyah: `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      y.a=vec3(.045,.045,.048);
      y.puruz=.35;
    }
  `,
  altin: `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      y.a=vec3(.42,.27,.08);
      y.puruz=.28;
      y.spek=.5;
    }
  `,
  zikzak:
    MER +
    `
      void yuzey(inout Y y, vec3 p, vec3 N) {
        mer(y,p,N);
        float u=vU.x*2.2, f=fract(vU.y*1.15+abs(fract(u)-.5)*1.1), w=fwidth(vU.y*1.15)*1.2;
        float k=smoothstep(w,-w,abs(f-.25)-.11), k2=smoothstep(w,-w,abs(f-.75)-.11);
        y.a=mix(y.a,vec3(.07,.07,.075),k*.9);
        y.a=mix(y.a,vec3(.50,.30,.12),k2*.75);
      }
    `,
  zikzak2:
    MER +
    `
      void yuzey(inout Y y, vec3 p, vec3 N) {
        mer(y,p,N);
        float u=vU.x*.8, f=fract(vU.y*1.55+abs(fract(u)-.5)*1.5), w=fwidth(vU.y*1.55)*1.2;
        y.a=mix(y.a,vec3(.07,.07,.075),smoothstep(w,-w,abs(f-.25)-.12)*.9);
        y.a=mix(y.a,vec3(.50,.30,.12),smoothstep(w,-w,abs(f-.75)-.12)*.7);
      }
    `,
  cicek:
    MER +
    `
      void yuzey(inout Y y, vec3 p, vec3 N) {
        mer(y,p,N);
        vec2 q=vec2(vU.x/.72,vU.y/.95);
        vec2 f=fract(q)-vec2(.5,.45);
        float a=atan(f.x,f.y+.12), r=length(f*vec2(.8,1.)+vec2(0.,.12));
        float c=smoothstep(.02,-.02,r-.26*(.55+.45*abs(cos(a*2.5))))+smoothstep(.02,-.01,abs(f.x)-.018)*step(f.y,0.)*step(-.42,f.y);
        y.h+=c*.028;
        y.a*=.93+.07*c;
        vec2 g=abs(fract(q)-.5);
      }
    `,
  kafes:
    MER +
    `
      void yuzey(inout Y y, vec3 p, vec3 N) {
        mer(y,p,N);
        vec2 q=vU*5.2;
        vec2 r=vec2(1.,1.732), h=r*.5, a=mod(q,r)-h, b=mod(q-h,r)-h, g=dot(a,a)<dot(b,b)?a:b;
        g=abs(g);
        float d=max(dot(g,normalize(r)),g.x), w=fwidth(q.x);
        float k=smoothstep(.36+w,.36-w,d);
        y.a=mix(y.a,vec3(.02),k*clamp(.55/w,0.,.95)*.95);
        y.h+=(1.-k)*.03;
      }
    `,
  kakma:
    MER +
    `
      void yuzey(inout Y y, vec3 p, vec3 N) {
        mer(y,p,N);
        vec2 u=vU/100.;
        vec4 t=texture(uDoku,clamp(u,0.,1.));
        y.a=mix(y.a,t.rgb/max(t.a,.02),t.a*step(0.,u.y));
      }
    `,
  kakma2:
    MER +
    `
      void yuzey(inout Y y, vec3 p, vec3 N) {
        mer(y,p,N);
        vec4 t=texture(uDoku,vec2(vU.x/2.2,(vU.y-uOzel.x)/uOzel.y));
        y.a=mix(y.a,t.rgb/max(t.a,.02),t.a);
      }
    `,
  kakma3:
    KUM +
    MER +
    `
      void yuzey(inout Y y, vec3 p, vec3 N) {
        kum(y,p,N);
        vec2 u=vU/100.;
        vec4 t=texture(uDoku,clamp(u,0.,1.));
        y.a=mix(y.a,vec3(.70,.67,.61),t.a*step(0.,u.y));
      }
    `,
  hat:
    MER +
    `
      void yuzey(inout Y y, vec3 p, vec3 N) {
        mer(y,p,N);
        vec4 t=texture(uDoku,vec2(1.-vU.x/400.,vU.y/100.));
        y.a=mix(y.a,vec3(.035),t.a);
      }
    `,
  kumtasi:
    KUM +
    `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      kum(y,p,N);
    }
  `,
  kumdoseme:
    KUM +
    `
      void yuzey(inout Y y, vec3 p, vec3 N) {
        kum(y,p,N);
        vec2 id;
        vec4 b=blok(p.xz,vec2(1.05,.72),.012,.5,id);
        vec4 n=gr(p*.6);
        y.a=mix(vec3(.40,.24,.175),vec3(.55,.41,.31),b.y*.7+n.g*.3)*mix(.6,1.,b.x)*(.85+.3*gr(p*3.).g);
        y.h=b.x*.008+n.g*.01;
      }
    `,
  doseme:
    MER +
    `
      void yuzey(inout Y y, vec3 p, vec3 N) {
        mer(y,p,N);
        vec2 q=p.xz/2.6;
        vec2 f=abs(fract(q)-.5), w=fwidth(q);
        float o=max(f.x,f.y)+min(f.x,f.y)*.414;
        float k=smoothstep(.45+w.x,.45-w.x,o);
        y.a=mix(vec3(.40,.27,.21),y.a*.93,k);
      }
    `,
  beyazkenar:
    KUM +
    `
      void yuzey(inout Y y, vec3 p, vec3 N) {
        kum(y,p,N);
        vec2 q=vec2(p.z*1.6,p.x*1.6);
        float w=fwidth(q.x)+.01;
        float k=smoothstep(w,-w,abs(abs(fract(q.x)-.5)-.25)-.10);
        y.a=mix(y.a*1.15,vec3(.66,.62,.55),k*step(.5,N.y));
      }
    `,
  su: `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      y.a=vec3(.010,.016,.013);
      y.puruz=1.;
      y.spek=0.;
      vec2 q=p.xz;
      float t=uZ*.05;
      vec2 g=(gr(vec3(q*.9,t)).rg-gr(vec3(q*.9+.13,t+.2)).rg)*.55+(gr(vec3(q*3.1+t,t)).gb-gr(vec3(q*3.1+.4,t)).gb)*.5;
      float yk=1./(1.+length(cameraPosition-vW)*.018);
      vec4 a=uAyM*vec4(vW,1.);
      vec2 u=a.xy/a.w+g*vec2(.011,.034)*(.35+yk);
      vec3 r=texture(uAyna,u).rgb;
      vec3 V=normalize(cameraPosition-vW);
      float F=.02+.98*pow(1.-max(V.y,0.),4.2);
      F=max(F,.16);
      y.isik=r*F;
    }
  `,
  nehir: `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      y.a=vec3(.12,.115,.085);
      y.puruz=.22;
      y.spek=.04;
      vec4 n=gr(vec3(p.xz*.05,uZ*.03)), m=gr(vec3(p.xz*.4,uZ*.06));
      y.h=n.g*.25+m.g*.05;
    }
  `,
  cimen: `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      vec4 n=gr(p*.02), n2=gr(p*.45), n3=gr(p*2.7), n4=gr(p*11.);
      vec3 g=mix(vec3(.060,.090,.028),vec3(.115,.140,.050),n.r)*(.75+.45*n2.g)*(.72+.5*n3.g)*(.78+.44*n4.g);
      vec3 t=vec3(.36,.31,.23)*(.8+.3*n2.g);
      y.a=mix(g,t,smoothstep(.4,.7,vC.a+(n2.g-.5)*.3));
      y.puruz=.98;
      y.h=n2.g*.04+n3.g*.05+n4.g*.012;
      y.ham=.35;
    }
  `,
  granit2:
    KIR +
    `
      void yuzey(inout Y y, vec3 p, vec3 N) {
        vec2 id;
        vec4 b=blok(vU,vec2(1.05,.46),.012,.5,id);
        vec4 n=gr(p*.12), n2=gr(p*.7), n3=gr(p*5.);
        vec3 c=mix(vec3(.36,.34,.31),vec3(.55,.53,.49),b.y*.7+n.r*.3);
        c=mix(c,vec3(.20,.19,.17),akinti(p,1.2)*.5);
        c=mix(c,vec3(.26,.27,.17),smoothstep(.62,.85,n2.g)*.4);
        y.a=c*mix(.5,1.,b.x)*(.82+.32*n3.g);
        y.puruz=.94;
        y.h=b.x*.02+n2.g*.025+n3.g*.006;
      }
    `,
  cintugla:
    KIR +
    `
      void yuzey(inout Y y, vec3 p, vec3 N) {
        vec2 id;
        vec4 b=blok(vU,vec2(.38,.105),.007,.5,id);
        vec4 n=gr(p*.09), n2=gr(p*.55), n3=gr(p*6.);
        vec3 c=mix(vec3(.27,.255,.235),vec3(.42,.395,.355),b.y*.65+n2.r*.35);
        c=mix(c,vec3(.47,.42,.34),smoothstep(.55,.8,n.g)*.45);
        c=mix(c,vec3(.15,.145,.135),akinti(p,1.6)*.45+smoothstep(.7,1.,N.y)*.25);
        vec3 h=vec3(.47,.445,.39);
        y.a=mix(h*(.75+.3*n3.g),c,b.x)*(.84+.3*n3.g);
        float ok=step(.94,b.z);
        y.a*=1.-ok*.35;
        y.puruz=.95;
        y.h=b.x*.008+b.z*.006*b.x+n2.g*.02+n3.g*.004;
      }
    `,
  cinyol: `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      vec2 id;
      vec4 b=blok(vU,vec2(.42,.36),.010,.5,id);
      vec4 n=gr(p*.14), n2=gr(p*.9), n3=gr(p*7.);
      vec3 c=mix(vec3(.34,.325,.30),vec3(.52,.49,.44),b.y*.6+n.g*.4);
      c=mix(c,vec3(.23,.22,.19),smoothstep(.5,.8,n2.g)*.4);
      y.a=c*mix(.5,1.,b.x)*(.85+.28*n3.g);
      y.puruz=.9;
      y.h=b.x*.008+n2.g*.014+n3.g*.004;
    }
  `,
  cinkiremit: `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      float u=abs(fract(vU.x*4.6)-.5), w=clamp(.18/max(fwidth(vU.x)*4.6,.01),0.,1.);
      float yv=sqrt(max(0.,.25-u*u))*2.;
      float s=fract(vU.y*2.6);
      vec4 n=gr(p*.8);
      y.a=mix(vec3(.16,.165,.165),vec3(.29,.285,.27),n.r)*mix(.8,.45+.65*yv,w)*(.8+.3*smoothstep(0.,.3,s));
      y.puruz=.82;
      y.h=(yv*.06+s*.012)*w;
    }
  `,
  daglik: `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      vec4 n=gr(p*.004), n1=gr(p*.021), n2=gr(p*.13), n3=gr(p*.9), n4=gr(p*5.);
      float uz=length(cameraPosition-vW);
      float t=n1.r*.45+n2.g*.35+n2.b*.2;
      vec3 yes=vec3(.085,.095,.040), tur=vec3(.215,.120,.048), sar=vec3(.240,.175,.068), kiz=vec3(.235,.085,.045), kah=vec3(.17,.125,.08);
      vec3 c=mix(yes,tur,smoothstep(.38,.55,t+.18*(n.r-.5)));
      c=mix(c,sar,smoothstep(.52,.66,n2.r*.6+n1.g*.4));
      c=mix(c,kiz,smoothstep(.62,.75,n2.b*.5+n1.b*.5)*.8);
      c=mix(c,yes*.7,smoothstep(.6,.72,n3.r*.4+n2.g*.6)*.8);
      float yk=smoothstep(70.,14.,uz);
      vec3 yer=mix(kah,vec3(.27,.20,.12),n3.g)*(.7+.6*n4.g);
      c=mix(c*(.62+.75*n3.g),yer,yk*.75);
      float dik=smoothstep(.72,.5,N.y);
      c=mix(c,vec3(.30,.275,.24)*(.6+.8*n2.g),dik*.8);
      y.a=c;
      y.puruz=.98;
      y.h=(n2.g*3.+n3.g*1.1)*(1.-yk*.95)+n4.g*.05*yk+n3.b*.2;
      y.ham=.2;
    }
  `,
  cayir: `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      vec4 n=gr(p*.031), n2=gr(p*.37), n3=gr(p*2.3), n4=gr(p*10.);
      vec3 g=mix(vec3(.078,.115,.030),vec3(.165,.185,.062),n.r*.5+n2.r*.5)*(.72+.5*n2.g)*(.70+.55*n3.g)*(.75+.5*n4.g);
      vec3 t=mix(vec3(.30,.255,.18),vec3(.42,.37,.28),n2.g)*(.8+.35*n3.g);
      float k=smoothstep(.38,.80,vC.a+(n2.r-.5)*.6+(n3.g-.5)*.3);
      y.a=mix(g,t,k);
      y.puruz=.98;
      y.h=n2.g*.10+n3.g*.07+n4.g*.018;
      y.ham=.35*(1.-k);
    }
  `,
  granit:
    KIR +
    `
      void yuzey(inout Y y, vec3 p, vec3 N) {
        vec4 w0=gr(vec3(vU*.55,3.));
        vec2 u=vU+(w0.rg-.5)*.34;
        vec2 id;
        vec4 b=blok(u,vec2(.52,.30),.020,.5,id);
        vec4 n=gr(p*.08), n2=gr(p*.5), n3=gr(p*3.2), n4=gr(p*12.);
        vec3 c=mix(vec3(.34,.33,.305),vec3(.60,.585,.54),b.y*.65+n2.g*.35);
        c=mix(c,vec3(.15,.15,.135),smoothstep(.50,.80,n.g*.5+n2.r*.5)*.5+akinti(p,1.9)*.25);
        c=mix(c,vec3(.24,.25,.13),smoothstep(.58,.82,n2.b*.5+n.r*.5)*.45);
        c*=.84+.3*n3.g;
        c*=.92+.16*n4.g;
        y.a=c*mix(.30,1.,b.x);
        y.puruz=.95;
        y.h=b.x*.045+b.z*.03+n2.g*.03+n3.g*.016+n4.g*.004;
      }
    `,
  inka:
    KIR +
    `
      void yuzey(inout Y y, vec3 p, vec3 N) {
        vec4 w0=gr(vec3(vU*.18,5.));
        vec2 u=vU+(w0.rg-.5)*.6;
        vec2 id;
        vec4 b=blok(u,vec2(1.15,.66),.006,.5,id);
        vec4 n=gr(p*.1), n2=gr(p*.6), n3=gr(p*4.), n4=gr(p*14.);
        vec3 c=mix(vec3(.44,.43,.40),vec3(.63,.615,.57),b.y*.6+n2.g*.4);
        c=mix(c,vec3(.19,.19,.17),akinti(p,1.3)*.5);
        c*=.88+.22*n4.g;
        y.a=c*mix(.35,1.,b.x);
        y.puruz=.9;
        y.h=smoothstep(0.,.08,b.w)*.03+n2.g*.012+n3.g*.005;
      }
    `,
  kaya2: `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      vec4 n=gr(p*.2), n2=gr(p*1.1), n3=gr(p*6.), n4=gr(p*17.);
      vec3 c=mix(vec3(.38,.37,.34),vec3(.60,.585,.54),n.r);
      c=mix(c,vec3(.17,.17,.155),smoothstep(.5,.8,n2.g)*.55);
      c=mix(c,vec3(.33,.34,.19),smoothstep(.6,.85,n2.b)*.4*smoothstep(0.,.6,N.y));
      c*=(.85+.26*n3.g)*(.88+.24*n4.r);
      y.a=c;
      y.puruz=.93;
      y.h=n.g*.10+n2.g*.035+n3.g*.008+n4.g*.002;
    }
  `,
  saz: `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      vec4 n=gr(vec3(vU.x*7.,vU.y*.5,.3)), n2=gr(vec3(vU.x*23.,vU.y*1.1,.7)), m=gr(p*.7);
      float kat=fract(vU.y*1.35+n.g*.35);
      vec3 c=mix(vec3(.23,.175,.115),vec3(.50,.41,.285),n2.g*.6+n.r*.4);
      c=mix(c,vec3(.24,.225,.20),smoothstep(.4,.8,m.r)*.55);
      c*=mix(.55,1.05,smoothstep(0.,.35,kat));
      y.a=c;
      y.puruz=.98;
      y.h=n.g*.05+n2.g*.03+kat*.05;
    }
  `,
  kaya:
    KIR +
    `
      void yuzey(inout Y y, vec3 p, vec3 N) {
        vec4 n0=gr(p*.0045), n=gr(p*.022), n1=gr(p*.09), n2=gr(p*.4), n3=gr(p*2.1);
        float uz=length(cameraPosition-vW);
        float dik=N.y+(n1.g-.5)*.34+(n.r-.5)*.30;
        float yes=smoothstep(.40,.60,dik);
        vec4 a=gr(vec3(p.x*.05,p.y*.006,p.z*.05)), a2=gr(vec3(p.x*.19,p.y*.02,p.z*.19));
        dik+=smoothstep(700.,2600.,uz)*.16;
        yes=smoothstep(.40,.60,dik);
        vec3 k=mix(vec3(.19,.185,.17),vec3(.39,.38,.35),n1.r*.6+n2.g*.4);
        k=mix(k,vec3(.105,.105,.098),smoothstep(.45,.75,a.r*.5+a2.g*.5)*.65);
        k=mix(k,vec3(.40,.34,.26),smoothstep(.6,.8,n.b)*.3);
        vec3 g=mix(vec3(.030,.052,.018),vec3(.090,.115,.036),n2.r*.5+n1.g*.5)*(.55+.9*n2.g);
        g=mix(g,vec3(.17,.165,.07),smoothstep(.55,.8,n.g)*.45);
        g*=.7+.6*n3.g;
        float kar_=smoothstep(1050.,1250.,p.y+n0.r*300.)*smoothstep(.35,.7,N.y);
        y.a=mix(mix(k,g,yes),vec3(.80,.82,.86),kar_);
        y.puruz=.97;
        float yak=smoothstep(900.,60.,uz);
        y.h=mix(n1.g*3.2+n2.g*.7+n3.g*.10,n1.g*1.5+n2.g*2.1+n2.b*1.1,yes)*mix(.6,1.,yak);
        y.ham=.2*yes;
      }
    `,
  sabun:
    KIR +
    `
      void yuzey(inout Y y, vec3 p, vec3 N) {
        float uz=length(cameraPosition-vW);
        vec2 q=(abs(N.x)>abs(N.z)?p.zy:p.xy)/vec2(.052,.045);
        q.x+=q.y*.5;
        vec2 i=floor(q), f=fract(q);
        float ucg=step(1.,f.x+f.y);
        float h=fract(sin(dot(i+ucg*.37,vec2(12.99,78.23)))*43758.5);
        float k=smoothstep(26.,7.,uz);
        vec4 n=gr(p*.13), n2=gr(p*.8), n3=gr(p*5.);
        vec3 c=mix(vec3(.50,.515,.470),vec3(.62,.625,.575),n.r);
        c*=1.+(h-.5)*.30*k;
        c=mix(c,vec3(.29,.295,.26),akinti(p,.9)*.42+smoothstep(.6,.9,n2.g)*.12);
        c*=.92+.14*n3.g;
        float s=min(min(f.x,f.y),abs(f.x+f.y-1.));
        y.a=c*mix(1.,mix(.72,1.,smoothstep(0.,.12,s)),k);
        y.puruz=.62;
        y.h=n2.g*.006+h*.002*k;
      }
    `,
  koyugranit: `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      vec2 id;
      vec4 b=blok(vU,vec2(1.2,1.),.006,.5,id);
      vec4 n=gr(p*9.), n2=gr(p*31.);
      y.a=mix(vec3(.055,.055,.06),vec3(.15,.15,.155),n.r*.4+n2.b*.6)*mix(.4,1.,b.x)*(.85+.3*b.y);
      y.puruz=.32;
      y.spek=.05;
    }
  `,
  beton: `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      vec4 n=gr(p*.3), n2=gr(p*2.), n3=gr(p*11.);
      vec2 id;
      vec4 b=blok(p.xz,vec2(2.4,2.4),.01,0.,id);
      vec3 c=mix(vec3(.40,.385,.355),vec3(.55,.53,.49),n.r)*(.86+.28*n2.g)*(.92+.16*n3.g);
      y.a=c*mix(1.,mix(.6,1.,b.x)*(.93+.1*b.y),step(.7,N.y));
      y.puruz=.9;
      y.h=n2.g*.004;
    }
  `,
  siva2: `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      vec4 n=gr(p*.9);
      y.a=vec3(.56,.52,.46)*(.9+.2*n.g);
      y.puruz=.9;
    }
  `,
  tasduvar:
    KIR +
    `
      void yuzey(inout Y y, vec3 p, vec3 N) {
        vec2 u=vU+(gr(vec3(vU*.4,1.)).rg-.5)*.5;
        vec2 id;
        vec4 b=blok(u,vec2(.8,.5),.02,.5,id);
        vec4 n2=gr(p*1.1);
        y.a=mix(vec3(.22,.21,.19),vec3(.42,.40,.36),b.y)*mix(.45,1.,b.x)*(.8+.35*n2.g);
        y.puruz=.95;
        y.h=b.x*.03+n2.g*.03;
      }
    `,
  lamba: `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      y.a=vec3(.7);
      y.isik=vec3(1.,.78,.48)*mix(.02,1.6,uGece);
    }
  `,
  deniz: `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      float uz=length(cameraPosition-vW);
      y.a=vec3(.016,.035,.040);
      y.puruz=.20;
      y.spek=.03;
      vec4 n=gr(vec3(p.xz*.0011,uZ*.004)), m=gr(vec3(p.xz*.006,uZ*.012)), k=gr(vec3(p.xz*.03,uZ*.03));
      y.h=(m.g*5.+k.g*1.4)*exp(-uz/2600.);
      y.puruz=.20+.12*smoothstep(1000.,8000.,uz);
      y.a*=.8+.5*n.g;
    }
  `,
  rioyer: `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      float ky=(vC.a-.5)/2.2, h=p.y+704.;
      vec4 n0=gr(p*.0013), n=gr(p*.007), n1=gr(p*.03), n2=gr(p*.13);
      vec3 or=mix(vec3(.028,.048,.018),vec3(.075,.095,.034),n1.g*.6+n2.g*.4);
      vec3 ky2=mix(vec3(.23,.215,.195),vec3(.36,.34,.31),n1.r);
      ky2=mix(ky2,vec3(.12,.115,.105),smoothstep(.5,.75,gr(vec3(p.x*.02,p.y*.003,p.z*.02)).r)*.6);
      float dik=smoothstep(.62,.46,N.y+(n1.g-.5)*.3);
      vec3 c=mix(or,ky2,dik);
      float duz=smoothstep(75.,40.,h+n.r*30.)*smoothstep(.80,.93,N.y);
      vec2 q=p.xz/vec2(27.*3.,33.*4.);
      vec2 f=abs(fract(q)-.5);
      float yol=max(smoothstep(.455,.475,f.x),smoothstep(.465,.48,f.y));
      vec3 sh=mix(vec3(.13,.12,.105),vec3(.25,.215,.18),n2.r);
      sh=mix(sh,or*1.3,smoothstep(.55,.7,n.g)*.7);
      sh=mix(sh,vec3(.12),yol*.6);
      c=mix(c,sh,duz);
      float kum_=smoothstep(.075,.045,ky)*step(.0,ky)*smoothstep(16.,6.,h);
      c=mix(c,vec3(.56,.49,.38),kum_*step(p.x,-900.));
      y.a=c;
      y.puruz=.96;
      y.h=(n1.g*5.+n2.g*3.)*(1.-duz);
      vec2 g=p.xz/27.;
      vec2 gi=floor(g), gf=fract(g)-.5;
      float hs=fract(sin(dot(gi,vec2(12.99,78.23)))*43758.5);
      float w=max(fwidth(g.x),fwidth(g.y));
      float nk=smoothstep(.16+w*.7,.0,length(gf))/(1.+w*w*9.);
      vec3 rk=hs<.72?vec3(1.,.60,.24):hs<.92?vec3(1.,.86,.66):vec3(.72,.86,1.);
      y.isik=rk*(nk*1.2*step(.25,hs)+.018)*duz*uGece*(.35+1.1*yol+.4*n.r)*step(0.,ky)*1.5;
    }
  `,
  sehir: `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      float h=vC.a;
      vec2 u=abs(N.x)>abs(N.z)?vL.zy:vL.xy;
      vec2 q=u/vec2(3.4,3.1), i=floor(q), f=fract(q);
      float yan=step(N.y,.5);
      float w=clamp(.25/max(fwidth(q.x),.001),0.,1.);
      float pen=step(abs(f.x-.5),.30)*step(abs(f.y-.5),.28);
      vec3 c=h<.62?vec3(.43,.40,.355):h<.8?vec3(.36,.285,.225):vec3(.48,.465,.44);
      c*=.6+.5*fract(h*71.);
      c=mix(c,vec3(.10,.115,.13),pen*yan*w+(1.-w)*.30*yan);
      y.a=c;
      y.puruz=.8;
      float hs=fract(sin(dot(i+floor(h*900.),vec2(12.99,78.23)))*43758.5);
      vec3 rk=hs<.60?vec3(1.,.58,.24):vec3(1.,.80,.55);
      y.isik=rk*yan*uGece*mix(.05,pen*step(.68,hs)*1.1,w)*.42;
    }
  `,
  kopru: `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      y.a=vec3(.4);
      y.puruz=.9;
      float d=abs(fract(p.z/45.)-.5);
      y.isik=vec3(1.,.72,.40)*uGece*smoothstep(.12,.0,d)*1.4;
    }
  `,
  insan: `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      float h=vC.a*2.-1., f=fract(h*17.3), g=fract(h*5.71), y0=p.y;
      vec3 ten=mix(vec3(.50,.32,.22),vec3(.30,.17,.10),f);
      vec3 ust=g<.2?vec3(.62,.60,.55):g<.4?vec3(.10,.17,.28):g<.55?vec3(.45,.10,.07):g<.7?vec3(.50,.36,.12):g<.85?vec3(.13,.20,.13):vec3(.06);
      vec3 alt=f<.35?vec3(.075,.085,.12):f<.65?vec3(.33,.27,.19):vec3(.05,.05,.055);
      vec3 c=y0>1.47?ten:y0>.95?ust:y0>.09?alt:vec3(.07,.05,.04);
      float ax=length(p.xz);
      if(y0<1.12&&y0>.85&&ax>.225) c=ten;
      if(y0>1.60&&fract(h*9.1)>.0&&(p.y>1.69)) c=mix(vec3(.05,.035,.025),vec3(.48,.40,.27),step(.7,g));
      y.a=c*1.;
      y.puruz=.9;
    }
  `,
  lama: `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      vec4 n=gr(p*9.), n2=gr(p*1.7+vC.a*7.);
      vec3 c=mix(vec3(.62,.55,.45),vec3(.32,.19,.10),smoothstep(.45,.6,n2.r+(vC.a-.75)*.9));
      y.a=c*(.75+.45*n.g);
      y.puruz=.98;
      y.ham=.3;
    }
  `,
  olcek: `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      vec2 q=p.xz/10., f=abs(fract(q-.5)-.5), w=fwidth(q);
      vec2 g=1.-smoothstep(vec2(.004)+w*.2,vec2(.004)+w*1.4,f);
      vec2 q2=q*.1, f2=abs(fract(q2-.5)-.5), w2=fwidth(q2);
      vec2 g2=1.-smoothstep(vec2(.0012)+w2*.4,vec2(.0012)+w2*1.6,f2);
      float k=max(g.x,g.y)*.22*clamp(.06/max(w.x,w.y),0.,1.), k2=max(g2.x,g2.y)*.4*clamp(.2/max(w2.x,w2.y),0.,1.);
      vec4 n=gr(p*.05);
      y.a=vec3(.58,.565,.535)*(.97+.05*n.g)*(1.-max(k,k2));
      y.puruz=.55;
    }
  `,
  mum: `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      y.a=vec3(.6,.45,.3);
      y.isik=vec3(1.,.46,.13)*(.55+.45*vC.a)*1.25*(1.+.12*sin(uZ*(9.+vC.a*7.)+vC.a*90.));
    }
  `,
});
