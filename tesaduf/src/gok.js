// Gökyüzü: saate göre renk, güneş, ay ve uzaktaki binalar
import * as THREE from 'three';

const T = [
  // saat, tepe, ufuk
  [0, '#0b1030', '#2b2f66'],
  [4.8, '#111a45', '#3b3d78'],
  [6.3, '#5a6fc0', '#ffb190'],
  [8, '#4f9fdd', '#ffe3c2'],
  [12.5, '#3f97dd', '#c4e8f3'],
  [16.5, '#5aa3d8', '#ffe7b8'],
  [18.6, '#5a5aa8', '#ff8a5c'],
  [19.8, '#2c2f74', '#d8597a'],
  [21.2, '#10163e', '#343672'],
  [24, '#0b1030', '#2b2f66'],
].map(([s, a, b]) => [s, new THREE.Color(a), new THREE.Color(b)]);

export function gokRenk(s, a, b) {
  let i = 0;
  while (i < T.length - 2 && T[i + 1][0] < s) {
    i++;
  }
  const k = (s - T[i][0]) / (T[i + 1][0] - T[i][0]);
  a.copy(T[i][1]).lerp(T[i + 1][1], k);
  b.copy(T[i][2]).lerp(T[i + 1][2], k);
}

export class Gok {
  constructor() {
    this.u = {
      a: { value: new THREE.Color() },
      b: { value: new THREE.Color() },
      uGece: { value: 0 },
      uS: { value: 12 },
      uT: { value: 0 },
    };

    this.mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(260, 150),
      new THREE.ShaderMaterial({
        uniforms: this.u,
        depthWrite: false,
        vertexShader:
          'varying vec2 p; void main(){ p=(modelMatrix*vec4(position,1.)).xy; gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.); }',
        fragmentShader: `
          varying vec2 p;
          uniform vec3 a,b;
          uniform float uGece,uS,uT;
          float h1(float n) {
            return fract(sin(n*127.1)*43758.5);
          }
          float h2(vec2 q) {
            return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);
          }
          void main() {
            float y=p.y;
            vec3 c=mix(b,a,smoothstep(-2.,34.,y));
            vec2 g=floor(p*1.6);
            float s=step(.985,h2(g));
            vec2 f=fract(p*1.6)-.5;
            c+=s*uGece*smoothstep(.16,.02,length(f))*(.6+.4*sin(uT*2.+h2(g)*40.))*smoothstep(4.,14.,y);
            // Güneş ve ay
            float gu=(uS-12.5)/6.8;
            vec2 gp=vec2(gu*36.,30.-gu*gu*30.);
            float d=length(p-gp);
            c=mix(c,vec3(1.,.93,.72),smoothstep(2.35,2.25,d)*(1.-uGece));
            c+=vec3(1.,.7,.4)*exp(-d*.16)*.22*(1.-uGece);
            float ag=(mod(uS+12.,24.)-12.)/7.;
            vec2 ap=vec2(-12.6+ag,24.-ag*ag*9.);
            float m=length(p-ap);
            float ay=smoothstep(1.75,1.65,m)*smoothstep(1.35,1.45,length(p-ap-vec2(.75,.35)));
            c=mix(c,vec3(1.,.95,.8),ay*uGece);
            // Üç sıra uzak bina
            for(int i=0;i<3;i++) {
              float k=float(i);
              float w=5.2-k*.7;
              float x=p.x+k*13.7;
              float n=floor(x/w);
              float t=11.5-k*3.6+h1(n+k*31.)*(5.4-k);
              float ic=fract(x/w)*w;
              float bina=step(y,t)*step(.12,ic);
              float cik=step(y,t+.8)*step(w*.3,ic)*step(ic,w*.3+.9)*step(.45,h1(n*3.1+k));
              bina=max(bina,cik);
              vec3 r=mix(mix(b,a,.3),mix(vec3(.36,.38,.62),vec3(.06,.07,.18),uGece),.24+k*.2);
              vec2 q=vec2(ic*1.25,y*.95);
              vec2 pc=floor(q);
              vec2 pf=fract(q);
              float pn=step(.28,pf.x)*step(pf.x,.72)*step(.25,pf.y)*step(pf.y,.78)*step(y,t-.5)*step(.5,ic)*step(ic,w-.4);
              float yan=step(1.-(.05+.3*uGece*(uS>1.&&uS<5.5?.25:1.)),h2(pc+vec2(n*17.,k*9.)))*uGece;
              r=mix(r,mix(r*.82,vec3(1.,.76,.42),yan),pn);
              c=mix(c,r,bina);
            }
            gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
          }
        `
          .replace('#include <colorspace_fragment>\n', '\n#include <colorspace_fragment>\n')
          .replace('vec4(c,1.); ', 'vec4(c,1.);'),
      }),
    );

    this.mesh.position.set(0, 25, -16);
    this.mesh.renderOrder = -10;
  }
}
