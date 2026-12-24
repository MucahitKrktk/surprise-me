// Oda ışığını hesaplayan malzemeler
import * as THREE from 'three';
import { KH, ME, DV, DR, KAT, OE } from './yer.js';

// Her odanın kendi lambası var. Işık odadan taşmasın diye hangi odada olduğumuzu
// parçanın dünya konumundan buluruz; gerçek ışık nesnesi yalnızca güneş ve gökyüzü.
export const ODA = KAT * 3; // kat*3 + (0 sol, 1 merdiven, 2 sağ)

export const ortak = {
  uLamba: { value: Array.from({ length: ODA }, () => new THREE.Vector3()) },
  uRenk: { value: Array.from({ length: ODA }, () => new THREE.Vector3()) },
  uTv: { value: new Float32Array(ODA) },
  uGok: { value: new THREE.Color() },
  uSokak: { value: 0 },
  uSec: { value: -1 },
  uGece: { value: 0 },
  uElek: { value: 1 }, // şalter
};

const bas = /* glsl */ `
  varying vec3 vDk;
  varying vec3 vDn;
  varying vec2 vEk;
  uniform vec3 uLamba[${ODA}];
  uniform vec3 uRenk[${ODA}];
  uniform float uTv[${ODA}];
  uniform vec3 uGok;
  uniform float uSokak, uGece, uElek;
  int odaBul(vec3 p) {
    if(p.y<0.||p.y>=${(KAT * KH).toFixed(2)}||p.z<0.||p.z>${(DR + 0.02).toFixed(2)}||abs(p.x)>${(ME / 2 + DV + OE + 0.02).toFixed(2)}) return -1;
    return int(floor(p.y/${KH.toFixed(2)}))*3+(p.x<-${(ME / 2 + DV / 2).toFixed(2)}?0:p.x>${(ME / 2 + DV / 2).toFixed(2)}?2:1);
  }
  vec3 desen(vec3 c, float d, vec3 p, vec3 n) {
    vec2 q = abs(n.y)>.5 ? p.xz : abs(n.x)>.5 ? p.zy : p.xy;
    if(d<.5) return c;
    if(d<1.5) return c*(mod(q.x*3.2,1.)<.5?1.:.86);                                     // çizgili duvar kâğıdı
    if(d<2.5) {
      vec2 g=q*2.6;
      g.x+=.5*mod(floor(g.y),2.);
      return length(fract(g)-.5)<.17?mix(c,vec3(1.),.45):c;
    } // puantiye
    if(d<3.5) {
      vec2 g=q*1.9;
      float m=abs(fract(g.x)-.5)+abs(fract(g.y)-.5);
      return m<.3?c*1.16:(m<.36?c*.72:c);
    } // baklava
    if(d<4.5) {
      vec2 g=vec2(q.x*2.4,q.y*3.2);
      float s=mod(floor(g.y),2.);
      g.x+=.5*s;
      vec2 f=fract(g);
      float r=length(vec2(f.x-.5,f.y));
      return r>.5?c*.82:(r>.42?c*1.2:c);
    } // pul
    if(d<5.5) {
      vec2 g=floor(q*2.6);
      return mod(g.x+g.y,2.)<.5?c:c*.62;
    }               // dama
    if(d<6.5) {
      float s=floor(q.y*3.4);
      float k=fract(sin(s*91.7+floor(q.x*.55+s*.37)*13.1)*431.5);
      return c*(.86+.22*k)*(fract(q.y*3.4)<.05?.72:1.);
    } // parke
    if(d<7.5) {
      vec2 g=vec2(q.x*2.,q.y*4.4);
      g.x+=.5*mod(floor(g.y),2.);
      vec2 f=fract(g);
      float k=fract(sin(dot(floor(g),vec2(12.9,78.2)))*437.5);
      return (f.x<.05||f.y<.1)?c*.72:c*(.92+.14*k);
    } // tuğla
    if(d<8.5) {
      vec2 f=fract(q*4.6);
      return (f.x<.07||f.y<.07)?c*.8:c;
    }                 // fayans
    if(d<9.5) {
      vec2 g=fract(q*vec2(1.5,1.5))-.5;
      float a=atan(g.y,g.x);
      float r=length(g);
      return r<.13+.1*cos(a*5.)?mix(c,vec3(1.,.93,.75),.55):c;
    } // çiçekli
    return c;
  }
`;

export function malzeme({ dinamik = false } = {}) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });

  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, ortak);

    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        `
#include <common>
          attribute vec2 aEk;
          varying vec3 vDk;
          varying vec3 vDn;
          varying vec2 vEk;
        `,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      vEk = aEk; vDk = (modelMatrix*vec4(position,1.)).xyz; vDn = normalize(mat3(modelMatrix)*normal);`,
      );

    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\n${bas}`)
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
      diffuseColor.rgb = desen(diffuseColor.rgb, vEk.y, vDk, vDn);`,
      )
      .replace(
        '#include <lights_fragment_end>',
        `
#include <lights_fragment_end>
          vec3 Nw = normalize(vDn);
          vec3 P = vDk+Nw*.03;
          int o = odaBul(P);
          vec3 isik = vec3(0.);
          if(o>=0) {
            bool mer = o-(o/3)*3==1;
            float x0 = mer ? -${(ME / 2).toFixed(2)} : (P.x<0. ? -${(ME / 2 + DV + OE).toFixed(2)} : ${(ME / 2 + DV).toFixed(2)});
            float x1 = mer ? ${(ME / 2).toFixed(2)} : x0+${OE.toFixed(2)};
            float yy = mod(P.y,${KH.toFixed(2)});
            // Köşelere doğru koyulaş
            float ao = 1.;
            vec3 e = vec3(min(P.x-x0,x1-P.x), min(yy,${(KH - DV).toFixed(2)}-yy), P.z);
            vec3 w = 1.-abs(Nw);
            ao *= mix(1.,smoothstep(-.35,.75,e.x),w.x*.55);
            ao *= mix(1.,smoothstep(-.35,.7,e.y),w.y*.55);
            ao *= mix(1.,smoothstep(-.4,.9,e.z),w.z*.55);
            vec3 L = uLamba[o]-P;
            float d = length(L);
            L/=d;
            float y = max(dot(Nw,L)*.8+.2,0.);
            isik = uRenk[o]*(y*2.6/(1.+d*d*.34)+.16)*ao;
            // Televizyon ışığı öne doğru titrer
            isik += vec3(.35,.55,1.)*uTv[o]*.35*ao*(.4+.6*max(Nw.z,0.));
            reflectedLight.indirectDiffuse *= ao*mix(.5,1.,smoothstep(-.5,${DR.toFixed(1)},P.z));
          } else {
            // Sokak lambası
            vec3 L = vec3(-7.2,4.3,7.4)-P;
            float d=length(L);
            isik = vec3(1.,.72,.38)*uSokak*max(dot(Nw,L/d)*.7+.3,0.)*7./(1.+d*d*.32);
          }
          reflectedLight.directDiffuse += diffuseColor.rgb*isik;
        `,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
      { int oo = odaBul(vDk+normalize(vDn)*.03);
        if(vEk.x>.5&&vEk.x<1.5) totalEmissiveRadiance += oo>=0 ? uRenk[oo]*diffuseColor.rgb*1.5*uElek : vec3(0.);
        else if(vEk.x>1.5&&vEk.x<2.5){ diffuseColor.rgb*=.05; totalEmissiveRadiance += uGok; }
        else if(vEk.x>2.5&&vEk.x<3.5){ diffuseColor.rgb*=.15; if(oo>=0) totalEmissiveRadiance += vec3(.45,.7,1.)*uTv[oo]; }
        else if(vEk.x>3.5&&vEk.x<4.5) totalEmissiveRadiance += vec3(1.,.78,.42)*uSokak*1.4;
        else if(vEk.x>4.5) totalEmissiveRadiance += diffuseColor.rgb*vec3(1.6,1.1,.6)*(vEk.x-4.5)*2.; }`,
      );
  };

  m.customProgramCacheKey = () => `apt${dinamik}`;
  return m;
}
