// Kara delik dünyası
import * as THREE from 'three';
import { Dunya, GURULTU } from './ortak.js';
import { tamEkran, tamEkranVert } from '../kompozit.js';
import { kar, yumusak } from '../yolculuk.js';

// Schwarzschild kara deliği: her piksel için ışığın eğrilen yolu adım adım izlenir.
// Uzunluk birimi olay ufkunun yarıçapı.
const frag = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uT, uEn, uD, uEgim, uDon, uFov, uParlak;
  uniform vec2 uKay;
  ${GURULTU}
  vec3 yildizlar(vec3 d) {
    vec3 c = vec3(0.);
    for(int k=0;k<3;k++) {
      float s = 34.+float(k)*37.;
      vec3 p = d*s, i = floor(p), f = fract(p)-.5;
      float h = has3(i+float(k)*19.);
      if(h>.965) {
        vec3 o = (vec3(has3(i+1.3),has3(i+2.7),has3(i+4.1))-.5)*.6;
        float b = smoothstep(.16,.0,length(f-o));
        c += b*b*mix(vec3(1.,.72,.5),vec3(.8,.88,1.),has3(i+8.))*(h-.965)*55.;
      }
    }
    float sis = gur3(d*3.1)*gur3(d*6.3+4.);
    c += vec3(.1,.035,.02)*pow(sis,2.)*.7;
    return c;
  }
  vec4 disk(vec3 p, vec3 yon) {
    float r = length(p.xz);
    if(r<2.7||r>10.5) return vec4(0.);
    float a = atan(p.z,p.x);
    float w = 2.6*pow(r,-1.5);
    // Farklı hızda dönen iki katman; aralarında geçiş yaparak burulmanın sonsuza gitmesi önlenir.
    float yog = 0.;
    for(int k=0;k<2;k++) {
      float faz = fract(uT*.035+float(k)*.5);
      float an = a+w*faz*28.;
      vec2 q = vec2(cos(an),sin(an));
      float n = fbm2(vec2(r*3.4,0.)+q*1.5+float(k)*9.);
      n = mix(n, gur2(vec2(r*13.+q.x*1.3,q.y*1.3+5.)), .32);
      yog += n*(1.-abs(faz*2.-1.));
    }
    yog = smoothstep(.22,.85,yog);
    float ic = smoothstep(2.7,3.25,r)*(1.-smoothstep(6.,10.5,r));
    float beta = sqrt(.5/(r-1.));
    vec3 vel = normalize(vec3(-p.z,0.,p.x));
    float g = sqrt(1.-1.5/r)/(1.+beta*dot(vel,yon));
    float isi = pow(2.9/r,1.15)*g;
    vec3 renk = mix(vec3(.85,.09,.012),vec3(1.,.42,.1),smoothstep(.25,.75,isi));
    renk = mix(renk,vec3(1.,.86,.66),smoothstep(.7,1.35,isi));
    float guc = pow(g,3.)*pow(3./r,1.7)*(.25+1.7*yog);
    return vec4(renk*guc*5.2, ic*clamp(.3+yog*.9,0.,1.));
  }
  void main() {
    vec2 q = (vUv-.5-uKay)*vec2(uEn,1.)*2.*tan(uFov*.5);
    float ce=cos(uEgim), se=sin(uEgim), cd=cos(uDon), sd=sin(uDon);
    vec3 ro = vec3(cd*ce,se,sd*ce)*uD;
    vec3 f = -normalize(ro), s = normalize(cross(f,vec3(.16,1.,0.))), u = cross(s,f);
    vec3 v = normalize(f+q.x*s+q.y*u);
    vec3 p = ro;
    vec3 h = cross(p,v);
    float h2 = dot(h,h);
    vec3 col = vec3(0.);
    float gec = 1.;
    bool yutuldu=false;
    p += v*.03*has2(gl_FragCoord.xy);
    for(int i=0;i<170;i++) {
      float r2 = dot(p,p), r = sqrt(r2);
      if(r<1.) {
        yutuldu=true;
        break;
      }
      if(r>uD*1.4+6. && dot(p,v)>0.) break;
      float dt = clamp(r*.085,.03,.9);
      vec3 pp = p;
      v += -1.5*h2*p/(r2*r2*r)*dt;
      p += v*dt;
      if(pp.y*p.y<0.) {
        vec3 k = mix(pp,p,pp.y/(pp.y-p.y));
        vec4 d = disk(k,normalize(v));
        col += gec*d.rgb*d.a;
        gec *= 1.-d.a*.93;
        if(gec<.02) break;
      }
    }
    if(!yutuldu) col += gec*yildizlar(normalize(v));
    // Metnin durduğu tarafı karart
    float yan = (vUv.x-.5)*sign(uKay.x)*smoothstep(.0,.12,abs(uKay.x));
    float alt = (vUv.y-.5)*smoothstep(.0,.12,uKay.y);
    col *= mix(1.,.16,max(smoothstep(.12,-.12,yan)*step(.001,abs(uKay.x)),smoothstep(.0,-.25,alt)*step(.001,uKay.y)));
    gl_FragColor = vec4(col*uParlak,1.);
  }
`;

export class KaraDelik extends Dunya {
  constructor() {
    super({ fov: 45, ton: 1, kenar: '#ffb469', olcek: 0.72, dalga: 0.02 });

    this.u = {
      uT: { value: 0 },
      uEn: { value: 1 },
      uD: { value: 16 },
      uEgim: { value: 0.1 },
      uDon: { value: 0 },
      uFov: { value: 0.78 },
      uKay: { value: this.kayma },
      uParlak: { value: 1 },
    };

    this.sahne.add(
      tamEkran(
        new THREE.ShaderMaterial({
          uniforms: this.u,
          vertexShader: tamEkranVert,
          fragmentShader: frag,
          depthTest: false,
        }),
      ),
    );

    this.ek = new THREE.Vector2();
    this.hiz = 1;
    this.zaman = 0;
  }

  guncelle({ dt, p, gir, cik, fare }) {
    this.zaman += dt * this.hiz;
    this.ek.lerp(fare, 1 - Math.exp(-dt * 2.5));
    const u = this.u;
    u.uT.value = this.zaman;
    u.uEn.value = this.en;
    u.uFov.value = THREE.MathUtils.degToRad(this.kamera.fov);
    const uzak = kar(26, 15.5, yumusak(0, 1, gir));
    u.uD.value = kar(uzak, 10.5, yumusak(0, 1, p)) - 3 * yumusak(0, 1, cik);
    u.uEgim.value =
      kar(0.09, 0.34, yumusak(0.15, 0.6, p)) - kar(0, 0.2, yumusak(0.6, 1, p)) + this.ek.y * 0.13;
    u.uDon.value = p * 1.6 + this.ek.x * 0.35;
  }

  kaydir(x, y) {
    this.kayma.set(x, y);
  }

  kapi() {
    const D = this.u.uD.value;
    const aci = Math.asin(Math.min(0.95, (2.598 / D) * Math.sqrt(1 - 1 / D)));
    return {
      x: this.kayma.x * this.en,
      y: this.kayma.y,
      r: (Math.tan(aci) / (2 * Math.tan(this.u.uFov.value / 2))) * 0.5,
    };
  }
}
