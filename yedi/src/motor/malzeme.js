// Yüzeyler. Her taşın rengi, derzi, kiri ve pürüzü gölgelendiricide, metre ölçüsünde üretilir
import * as THREE from 'three';
import { LUTUV } from './gok.js';

const VERT = /* glsl */ `
  out vec3 vW, vN, vL;
  out vec2 vU;
  out vec4 vC;
  in vec2 uvm;
  in vec4 renk;
  uniform vec3 uMn, uOl;
  uniform float uZ;
#ifdef ORNEK
  in vec4 oP;
  in vec2 oR;
#endif
  void main() {
    vec3 p=position, n=normal;
    vL=uMn+uOl*p;
#ifdef ORNEK
    float cs=cos(oR.x), sn=sin(oR.x);
    vec3 q=p*oP.w;
#ifdef YAPRAK
    q.xz+=vec2(sin(uZ*1.3+oP.x+q.y*.7),cos(uZ*1.1+oP.z))*.012*q.y;
#endif
    q=vec3(cs*q.x+sn*q.z,q.y,-sn*q.x+cs*q.z);
    n=vec3(cs*n.x+sn*n.z,n.y,-sn*n.x+cs*n.z);
    vW=q+oP.xyz;
    vL=vW;
    vC=vec4(renk.rgb,oR.y);
#ifdef YEREL
    vL=q;
#endif
    vec4 w=modelMatrix*vec4(vW,1.);
    vW=w.xyz;
#else
    vW=(modelMatrix*vec4(p,1.)).xyz;
    vC=renk;
#endif
    vN=normalize(mat3(normalize(modelMatrix[0].xyz),normalize(modelMatrix[1].xyz),normalize(modelMatrix[2].xyz))*n);
    vU=uvm*(32767./48.);
#ifdef YAPRAK
    vU=uv;
#endif
    gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);
  }
`;

const ORTAK = /* glsl */ `
  precision highp float;
  precision highp sampler3D;
  precision highp sampler2DShadow;
  in vec3 vW, vN, vL;
  in vec2 vU;
  in vec4 vC;
  out vec4 o;
  uniform vec3 uGun, uGunR, uSek, uHmn, uHmx, uSisR;
  uniform vec4 uKes, uFen, uFenR;
  uniform sampler2D uLut, uAyna;
  uniform mat4 uAyM;
  uniform sampler3D uGur, uHac, uHac2;
  uniform sampler2DShadow uG0, uG1;
  uniform mat4 uM0, uM1;
  uniform vec3 uGt;
  uniform float uZ, uSis, uSisH, uGece, uIslak, uBuyu, uKis, uAdim, uGri;
  uniform vec4 uOf;
  uniform vec4 uOzel;
  ${LUTUV}
  const mat3 DON=mat3(.7317,-.5019,.4612,.6263,.7613,-.1652,-.2682,.4097,.8718);
  vec4 gr(vec3 p) {
    return texture(uGur,DON*p);
  }
  float fbm(vec3 p) {
    vec4 a=gr(p*.25), b=gr(p*1.03+.37);
    return a.r*.5+a.g*.25+a.b*.13+b.b*.12;
  } // p: metre/desen boyu
  struct Y {
    vec3 a;
    float puruz, h, ham, spek;
    vec3 isik;
  };
  vec4 blok(vec2 u, vec2 b, float derz, float kay, out vec2 id) {
    vec2 q=u/b;
    float s=floor(q.y);
    q.x+=s*kay+floor(s*.5)*.13;
    id=vec2(floor(q.x),s);
    vec2 f=(fract(q)-.5)*b, d=b*.5-abs(f), w=fwidth(u)*.8;
    vec2 g=smoothstep(vec2(derz)-w,vec2(derz)+w+.004,d);
    float k=min(g.x,g.y);
    float sol=clamp(derz*2.5/max(w.x,w.y),0.,1.);
    return vec4(mix(1.,k,sol), fract(sin(dot(id,vec2(12.99,78.23)))*43758.5), fract(sin(dot(id,vec2(39.3,11.13)))*24634.6), min(d.x,d.y));
  }
`;

// Her tür: void yuzey(inout Y y, vec3 p, vec3 N)
const TUR = {
  petra: /* glsl */ `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      float w=fbm(p*vec3(.10,.10,.10));
      float s=p.y*.55+w*9.+fbm(p*vec3(.5,.9,.5))*1.4;
      float b1=gr(vec3(.13,s*.045,.4)).r, b2=gr(vec3(.6,s*.12,.2)).g, b3=gr(vec3(.3,s*.36,.8)).b;
      vec3 c=mix(vec3(.47,.235,.165),vec3(.60,.355,.25),smoothstep(.25,.75,b1));
      c=mix(c,vec3(.42,.17,.135),smoothstep(.55,.8,b2)*.65);
      c=mix(c,vec3(.70,.49,.36),smoothstep(.62,.85,b1)*.7);
      c=mix(c,vec3(.33,.16,.17),smoothstep(.7,.9,b3)*.35);
      c*=.86+.3*b3;
      float k=vC.a;
      float dis=smoothstep(4.,16.,abs(p.x))*.0+uOzel.x;
      vec4 n=gr(p*.055), n2=gr(p*.31), n3=gr(p*1.7);
      float cila=smoothstep(.52,.78,n.r*.6+n.g*.4)*dis;
      float akin=smoothstep(.45,.8,gr(vec3(p.x*.12,p.y*.012,p.z*.12)).g)*dis;
      c=mix(c,vec3(.115,.062,.048),cila*.55+akin*.42);
      c*=.80+.4*n2.g;
      c=mix(c,vec3(.56,.40,.29),smoothstep(.6,.95,N.y)*.45);
      vec4 n4=gr(p*7.3);
      c*=.88+.24*n4.g;
      vec4 n5=gr(p*23.);
      float ince=gr(vec3(.3,s*1.9,.6)).g;
      c=mix(c,c*vec3(1.18,1.06,.95),smoothstep(.55,.8,ince)*.6);
      c=mix(c,c*vec3(.70,.62,.66),smoothstep(.62,.86,gr(vec3(.8,s*.8+n2.r*.6,.1)).b)*.7);
      c*=.84+.32*n5.g;
      y.a=c;
      y.puruz=.94;
      float kat=abs(fract(s*.8+n2.r)-.5);
      y.h=(n2.r*.09+n2.g*.05+n3.g*.018+n3.b*.012+n4.r*.010+n4.g*.007+n5.g*.0026+kat*.05*dis+smoothstep(.5,.8,ince)*.016*dis)*mix(.55,1.6,dis);
      if(vC.a>.97) {
        vec2 q=vU;
        float f=sin(q.x*7.+sin(q.x*3.5)*2.)*sin(q.y*6.);
        y.h+=smoothstep(-.2,.5,f)*.07;
        y.a*=.72+.4*smoothstep(-.3,.4,f);
      }
    }
  `,
  kum: /* glsl */ `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      vec4 n=gr(p*.03), n2=gr(p*.23), n3=gr(p*2.1);
      vec3 c=mix(vec3(.50,.34,.235),vec3(.60,.44,.32),n.r);
      c*=.82+.3*n2.g;
      float cak=smoothstep(.62,.8,gr(p*.9).b);
      c=mix(c,vec3(.36,.24,.18),cak*.5);
      y.a=c;
      y.puruz=.97;
      y.h=n2.g*.05+n3.g*.02+cak*.02+n3.b*.012;
    }
  `,
  karanlik: `
    void yuzey(inout Y y, vec3 p, vec3 N) {
      y.a=vec3(.012);
      y.puruz=1.;
    }
  `,
};

export const turEkle = (o) => Object.assign(TUR, o);

const ANA = /* glsl */ `
  float ign(vec2 p) {
    return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));
  }
  float pcf(sampler2DShadow g, vec3 q, float r, float d) {
    float s=0.;
    float a=ign(gl_FragCoord.xy)*6.2831;
    for(int i=0;i<9;i++) {
      float t=(float(i)+.5)/9.;
      float b=a+float(i)*2.39996;
      s+=texture(g,vec3(q.xy+vec2(cos(b),sin(b))*sqrt(t)*r,q.z-d));
    }
    return s/9.;
  }
  float golge(vec3 p, vec3 N) {
    float nl=max(dot(N,uGun),0.);
    vec4 a=uM1*vec4(p+N*uGt.y*(1.6-nl),1.);
    vec3 q=a.xyz*.5+.5;
    float k=max(max(abs(a.x),abs(a.y)),abs(a.z));
    float uz=1.;
    {
      vec4 b=uM0*vec4(p+N*uGt.x*(1.8-nl),1.);
      vec3 w=b.xyz*.5+.5;
      float kb=max(max(abs(b.x),abs(b.y)),abs(b.z));
      if(kb<1.) uz=mix(pcf(uG0,w,uGt.z,.0004),1.,smoothstep(.9,1.,kb));
    }
    if(k>=1.) return uz;
    return mix(pcf(uG1,q,uGt.z*1.4,.0003),uz,smoothstep(.85,1.,k));
  }
  float hacS;
  vec4 hac(vec3 p) {
    p-=uOf.xyz;
    float oc=cos(uOf.w), os=sin(uOf.w);
    p=vec3(oc*p.x-os*p.z,p.y,os*p.x+oc*p.z);
    vec3 q=(p-uHmn)/(uHmx-uHmn);
    vec3 k=min(q,1.-q);
    float i=smoothstep(0.,.04,min(k.x,min(k.y+.02,k.z)));
    if(q.y>1.) i=0.;
    vec4 h=texture(uHac,clamp(q,.002,.998));
    hacS=mix(1.,texture(uHac2,clamp(q,.002,.998)).r,i);
    vec3 hd=(h.xyz-.5)/1.6;
    hd=vec3(oc*hd.x+os*hd.z,hd.y,-os*hd.x+oc*hd.z);
    return mix(vec4(0.,.25,0.,.5),vec4(hd,h.w/1.9),i);
  }
  void main() {
    if(dot(vec4(vW,1.),uKes)<0.) discard;
#ifdef ALFA
    float al=texture(uDoku,vU).a;
    al*=1.+max(0.,length(fwidth(vU*512.))-1.)*.18;
    if(al<.42) discard;
#endif
    vec3 Ng=normalize(vN), V=normalize(cameraPosition-vW);
#ifdef CIFT
    if(!gl_FrontFacing) Ng=-Ng;
#endif
    vec3 dx=dFdx(vL), dy=dFdy(vL);
    float ayak=length(max(abs(dx),abs(dy))), uz=length(cameraPosition-vW);
    Y y;
    y.a=vec3(.5);
    y.puruz=.9;
    y.h=0.;
    y.ham=0.;
    y.spek=.04;
    y.isik=vec3(0.);
    yuzey(y,vL,Ng);
    y.a*=vC.rgb*2.;
    vec3 N=Ng;
#ifndef DUZ
    {
      vec3 wx=dFdx(vW), wy=dFdy(vW), r1=cross(wy,N), r2=cross(N,wx);
      float det=dot(wx,r1), hx=clamp(dFdx(y.h),-ayak*2.,ayak*2.), hy=clamp(dFdy(y.h),-ayak*2.,ayak*2.);
      N=normalize(abs(det)*N-sign(det)*(hx*r1+hy*r2)*(1./(1.+ayak*4.)));
    }
#endif
    float nlg=dot(Ng,uGun), nl=dot(N,uGun);
    float g=(nlg>-.12||y.ham>0.)&&uGunR.r>.0001?golge(vW,Ng):0.;
    float dif=(y.ham>0.?mix(abs(nl),max((nl+y.ham)/(1.+y.ham),0.),.6):max(nl,0.));
    vec4 h=hac(vW+Ng*uAdim)*uKis;
    hacS*=uKis;
    float E=clamp(h.w+2.*dot(h.xyz,N),0.,1.3), acik=clamp(h.w*2.,0.,1.);
    vec3 gokA=textureLod(uLut,lutUv(normalize(N*vec3(1.,.7,1.)+vec3(0.,.75,0.))),5.).rgb*3.14159;
    gokA=mix(gokA,vec3(dot(gokA,vec3(.3,.6,.1))),.5);
    vec3 S=uGunR*dif*g;
    float dal=clamp(1.-E,0.,1.);
    vec3 sek=uSek*(uGunR*max(uGun.y+.12,0.)*.62+gokA*.55)*dal*hacS;
    vec3 c=y.a/3.14159*(S+gokA*E+sek);
    if(uFenR.a>0.) {
      vec3 l=uFen.xyz-vW;
      float d2=dot(l,l);
      vec3 ln=l/sqrt(d2);
      c+=y.a*uFenR.rgb*max(dot(N,ln)*.8+.2,0.)/(d2+uFen.w)*uFenR.a;
    }
    {
      vec3 H=normalize(V+uGun);
      float a=y.puruz*y.puruz, nh=max(dot(N,H),0.), nv=max(dot(N,V),.03), d=nh*nh*(a*a-1.)+1., D=a*a/(3.14159*d*d), F=y.spek+(1.-y.spek)*pow(1.-max(dot(V,H),0.),5.);
      c+=uGunR*max(nl,0.)*g*D*F*.25/max(max(nl,nv),.1);
      float Fa=y.spek+(max(1.-y.puruz,y.spek)-y.spek)*pow(1.-nv,5.);
      c+=textureLod(uLut,lutUv(reflect(-V,N)),y.puruz*6.).rgb*Fa*acik*clamp(E*1.4,0.,1.);
    }
    c+=y.isik;
    {
      float hy=max(vW.y,cameraPosition.y), k=uSis*exp(-max(0.,min(vW.y,cameraPosition.y)*.6+.4*hy-uSisH)/900.);
      vec3 T=exp(-uz*k*vec3(.80,1.,1.26));
      vec3 d=normalize(vW-cameraPosition);
      vec3 s=textureLod(uLut,lutUv(normalize(vec3(d.x,max(d.y,.03)+.03,d.z))),2.5).rgb;
      s=mix(s,vec3(dot(s,vec3(.3,.5,.2)))*vec3(1.12,1.14,1.16),uGri);
      c=c*T+(s*(1.-T))*uSisR;
    }
    o=vec4(c,1.);
  }
`;

export function malzeme(ortam, tur, o = {}) {
  const u = {
    ...ortam,
    uMn: { value: o.mn ?? new THREE.Vector3() },
    uOl: { value: o.s ?? new THREE.Vector3(1, 1, 1) },
    uOzel: { value: o.ozel ?? new THREE.Vector4() },
    uKis: { value: o.kis ?? 1 },
    ...(o.u ?? {}),
  };
  if (!TUR[tur]) {
    throw new Error('malzeme yok: ' + tur);
  }

  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: VERT,
    fragmentShader:
      ORTAK +
      (o.u
        ? Object.keys(o.u)
            .map(
              (k) =>
                `
                  uniform ${o.u[k].value?.isTexture ? 'sampler2D' : typeof o.u[k].value === 'number' ? 'float' : 'vec4'} ${k};
                  \n
                `,
            )
            .join('')
        : '') +
      TUR[tur] +
      ANA,
    uniforms: u,
    defines: o.d ?? {},
    side: o.cift ? THREE.DoubleSide : THREE.FrontSide,
    alphaToCoverage: false,
  });
}

const gb = {};

export function golgeMalzeme(o = {}) {
  const a = JSON.stringify(o.d ?? {}) + (o.doku ? o.doku.uuid : '') + (o.mn ? Math.random() : '');

  return (gb[a] ??= new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: VERT,
    fragmentShader: `
      precision highp float;
      in vec2 vU;
      ${o.doku ? 'uniform sampler2D uDoku;' : ''} out vec4 o;
      void main() {
        ${o.doku ? 'if(texture(uDoku,vU).a<.45) discard;' : ''} o=vec4(1.);
      }
    `,
    uniforms: {
      uMn: { value: new THREE.Vector3() },
      uOl: { value: new THREE.Vector3(1, 1, 1) },
      uZ: { value: 0 },
      ...(o.doku ? { uDoku: { value: o.doku } } : {}),
    },
    defines: o.d ?? {},
    side: THREE.DoubleSide,
  }));
}
