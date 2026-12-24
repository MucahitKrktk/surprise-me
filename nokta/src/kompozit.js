// Dünyadan dünyaya geçişin son görüntüsü
import * as THREE from 'three';

// Bir dünyanın görüntüsünü, öncekinin içindeki noktanın içine yerleştiren son geçiş.
const frag = /* glsl */ `
  precision highp float;
  uniform sampler2D tA, tB;
  uniform float uTonA, uTonB, uM, uEn, uR, uIc, uBuyutme, uT, uDalga, uMurekkep;
  uniform vec2 uMerkez, uKaynak;
  uniform vec3 uKenar;
  uniform bool uAVar, uBVar;
  varying vec2 vUv;
  vec3 aces(vec3 x) {
    x *= .8;
    return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);
  }
  vec3 srgb(vec3 c) {
    return mix(c*12.92, 1.055*pow(max(c,0.),vec3(1./2.4))-.055, step(.0031308,c));
  }
  float has(vec2 p) {
    return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);
  }
  vec2 uvDon(vec2 q) {
    return q/vec2(uEn,1.)+.5;
  }
  vec3 al(sampler2D t, vec2 uv, float ton) {
    vec3 c = texture2D(t, clamp(uv,.001,.999)).rgb;
    return ton>.5 ? aces(c) : c;
  }
  void main() {
    vec2 q = (vUv-.5)*vec2(uEn,1.);
    vec3 col = vec3(0.);
    if(!uBVar) {
      col = al(tA, vUv, uTonA);
    } else {
      vec2 d = q-uMerkez;
      float L = length(d);
      float an = atan(d.y,d.x);
      float dalga = 1.+uDalga*(1.-uM)*(sin(an*5.+uT*1.7)*.5+sin(an*9.-uT*2.3)*.3+sin(an*3.+uT)*.4);
      float r = uR*dalga;
      float px = fwidth(L)*1.2;
      float ic = 1.-smoothstep(r-px,r+px,L);
      if(uAVar) {
        // Dışarısı: noktaya doğru hızlanarak yaklaşıyoruz.
        float bul = .16*smoothstep(0.,.35,uM);
        float sarsim = has(gl_FragCoord.xy+uT)*.16;
        for(int i=0;i<7;i++) {
          float s = 1.-bul*(float(i)/7.+sarsim);
          col += al(tA, uvDon(uKaynak+d*s/uBuyutme), uTonA);
        }
        col /= 7.;
      }
      if(ic>0.) {
        float k = clamp(L/r,0.,1.);
        float mercek = 1.-.28*pow(k,7.)*(1.-smoothstep(.55,1.,uM));
        vec3 b = al(tB, uvDon(d*uIc*mercek), uTonB);
        b = mix(b, uKenar, .75*pow(k,26.)*(1.-smoothstep(.6,1.,uM)));
        b = mix(b, vec3(.0086,.0075,.0048), uMurekkep);
        col = mix(col, b, ic*(uAVar?smoothstep(0.,.14,uM):1.));
      }
    }
    col = srgb(col);
    col += (has(gl_FragCoord.xy+fract(uT)*61.)-.5)/255.;
    gl_FragColor = vec4(col,1.);
  }
`;

export class Kompozit {
  constructor(renderer) {
    this.renderer = renderer;

    this.u = {
      tA: { value: null },
      tB: { value: null },
      uTonA: { value: 0 },
      uTonB: { value: 0 },
      uM: { value: 0 },
      uEn: { value: 1 },
      uR: { value: 0 },
      uIc: { value: 1 },
      uBuyutme: { value: 1 },
      uT: { value: 0 },
      uDalga: { value: 0 },
      uMurekkep: { value: 0 },
      uMerkez: { value: new THREE.Vector2() },
      uKaynak: { value: new THREE.Vector2() },
      uKenar: { value: new THREE.Color('#fff') },
      uAVar: { value: true },
      uBVar: { value: false },
    };

    this.sahne = new THREE.Scene();
    this.kamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    this.sahne.add(
      tamEkran(
        new THREE.ShaderMaterial({
          uniforms: this.u,
          fragmentShader: frag,
          vertexShader: tamEkranVert,
          depthTest: false,
          depthWrite: false,
        }),
      ),
    );
  }

  ciz() {
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.sahne, this.kamera);
  }
}

export const tamEkranVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy,0.,1.);
  }
`;

export function tamEkran(mat) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  m.frustumCulled = false;
  return m;
}
