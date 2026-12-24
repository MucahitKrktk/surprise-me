// Derin deniz dünyası: fener balığı ve ışıldayan canlılar
import * as THREE from 'three';
import { Dunya, GURULTU, rastgele } from './ortak.js';
import { tamEkran, tamEkranVert } from '../kompozit.js';
import { kar, kis, yumusak } from '../yolculuk.js';

export const EN_DERIN = 3700; // metre; fener balıklarının yaşadığı bölge
export const derinlik = (p) => Math.round(EN_DERIN * Math.pow(kis(p), 1.5));

const suFrag = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uT, uEn, uDerin;
  uniform vec2 uFare;
  ${GURULTU}
  void main() {
    vec2 q = (vUv-.5)*vec2(uEn,1.);
    float gun = exp(-uDerin*7.);
    vec3 ust = mix(vec3(.0015,.006,.013), vec3(.02,.42,.5), gun);
    vec3 alt = mix(vec3(.0004,.0015,.004), vec3(.0,.075,.15), gun);
    vec3 c = mix(alt,ust,pow(clamp(vUv.y,0.,1.),1.6));
    // Yüzeyden inen ışık demetleri
    vec2 k = vec2(q.x*.9+uFare.x*.03, 1.25-q.y);
    float a = atan(k.x,k.y);
    float d = gur2(vec2(a*11.+uT*.11, uT*.09))*gur2(vec2(a*27.-uT*.17, 3.));
    c += vec3(.35,.95,.85)*pow(d,1.5)*.95*gun*smoothstep(-.75,.6,q.y);
    c += vec3(.0,.012,.02)*fbm2(q*2.4+vec2(uT*.02,uDerin*9.))*(.4+gun);
    gl_FragColor = vec4(c,1.);
  }
`;

// Fener balığı: işaretli uzaklık alanı. Tek ışık kaynağı kendi feneri.
const balikFrag = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform float uT, uEn, uYak, uAcik, uFener, uAgiz, uFov; uniform vec2 uKay, uFare;
${GURULTU}
float smin(float a,float b,float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
float smax(float a,float b,float k){ return -smin(-a,-b,k); }
float elip(vec3 p, vec3 r){ float k0=length(p/r), k1=length(p/(r*r)); return k0*(k0-1.)/k1; }
float kapsul(vec3 p, vec3 a, vec3 b, float r1, float r2){
  vec3 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-mix(r1,r2,h); }
mat2 don(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
vec3 fener(){ return vec3(sin(uT*.7)*.05, 1.06+sin(uT*1.1)*.04, 1.78); }

const vec3 KAFA = vec3(.98,.9,1.12);
float agizY(){ return .2+.34*uAgiz; }
// Ağız kenarına dizili dişler; yön +1 üst, -1 alt.
float disler(vec3 p, float yon){
  float m = 9., ar = .128;
  float c = floor(p.x/ar+.5);
  for(float k=-1.;k<=1.;k++){
    float i = clamp(c+k,-5.,5.);
    float h = has1(i*7.31+yon*3.7+2.);
    float x = i*ar+(h-.5)*.05;
    float y = -.14+yon*agizY()*.97*sqrt(max(0.,1.-x*x/.6));
    float z = KAFA.z*sqrt(max(.02,1.-x*x/(KAFA.x*KAFA.x)-y*y/(KAFA.y*KAFA.y)))-.07+(yon<0.?.1:0.);
    float L = (.16+.34*h)*(.55+.45*uAgiz)*(yon<0.?1.15:1.);
    vec3 kok = vec3(x,y+yon*.05,z), uc = vec3(x*.93,y-yon*L,z+.05+.07*h);
    vec3 orta = mix(kok,uc,.5)+vec3(0.,0.,.05);
    m = min(m, min(kapsul(p,kok,orta,.036,.024), kapsul(p,orta,uc,.024,.003)));
  }
  return m;
}
vec2 sahne(vec3 p){
  vec3 f = fener();
  float isik = length(p-f)-.085;
  vec3 s1=vec3(0.,.8,.42), s2=vec3(0.,1.24,.72), s3=vec3(0.,1.42,1.12), s4=vec3(0.,1.36,1.48);
  float sap = smin(kapsul(p,s1,s2,.05,.032),kapsul(p,s2,s3,.03,.022),.05);
  sap = smin(sap, smin(kapsul(p,s3,s4,.021,.016),kapsul(p,s4,f,.015,.03),.03),.03);
  float kafa = elip(p,KAFA);
  float govde = elip(p-vec3(0.,.02,-1.),vec3(.8,.82,1.25));
  float b = smin(kafa,govde,.35);
  vec3 q = vec3(abs(p.x),p.y,p.z);
  b = smin(b, elip(q-vec3(.42,.64,.55),vec3(.24,.15,.26)), .16);           // kaş
  b = smin(b, elip(p-vec3(0.,-.62,.58),vec3(.72,.24,.68)), .2);              // alt çene
  float yelp = max(elip(q-vec3(1.12,-.18,-.5),vec3(.42,.3,.07)), -9.);
  b = smin(b, yelp, .14);
  b += .010*sin(p.x*15.)*sin(p.y*17.)*sin(p.z*13.)+.03*(gur3(p*6.)-.5);
  float bos = elip(p-vec3(0.,-.14,.78),vec3(.79,agizY(),1.0));
  float ic = -bos;
  float agizda = step(bos,.03);
  b = smax(b,ic,.05);
  float dis = 9.;
  if(p.z>.1 && abs(p.y)<1.1 && abs(p.x)<1.) dis = min(disler(p,1.),disler(p,-1.));
  float goz = length(q-vec3(.52,.5,.72))-.115;
  vec2 r = vec2(b,agizda>.5?1.2:1.);
  if(dis<r.x) r = vec2(dis,2.);
  if(goz<r.x) r = vec2(goz,3.);
  if(sap<r.x) r = vec2(sap,1.);
  if(isik<r.x) r = vec2(isik,4.);
  return r;
}
vec3 normal(vec3 p){ vec2 e=vec2(1.,-1.)*.0035;
  return normalize(e.xyy*sahne(p+e.xyy).x+e.yyx*sahne(p+e.yyx).x+e.yxy*sahne(p+e.yxy).x+e.xxx*sahne(p+e.xxx).x); }
void main(){
  vec2 q = (vUv-.5-uKay)*vec2(uEn,1.)*2.*tan(uFov*.5);
  // Kamera fenere bakar
  vec3 f = fener();
  float a = .36+uFare.x*.16;
  vec3 ro = f+vec3(sin(a),-.16+uFare.y*.1,cos(a))*uYak;
  vec3 hedef = f+vec3(0.,-.8,-.5)*smoothstep(1.4,4.,uYak);
  vec3 w = normalize(hedef-ro), s = normalize(cross(w,vec3(0.,1.,0.))), u = cross(s,w);
  vec3 rd = normalize(w+q.x*s+q.y*u);
  vec3 col = vec3(0.); float alfa = 0.;
  vec3 IS = vec3(1.,.74,.36);
  float t = max(.02,uYak-2.4); vec2 h = vec2(1.,0.);
  if(uAcik>.003){
    for(int i=0;i<96;i++){ h = sahne(ro+rd*t); if(h.x<.0005||t>9.) break; t += h.x*.86; }
    if(h.x>.02) t = 10.;
  } else { t = 10.; }
  if(t<9. && h.y<3.5){
    vec3 p = ro+rd*t, n = normal(p), L = f-p; float dl = length(L); L/=dl;
    float gol = 1.; float st=.07;
    for(int i=0;i<16;i++){ float g = sahne(p+n*.02+L*st).x; gol=min(gol,.35+7.*(g-.012)/st); st+=clamp(g,.03,.25); if(st>dl-.12||gol<.02) break; }
    gol = clamp(gol,0.,1.);
    float dif = max(dot(n,L),0.), on = pow(max(dot(reflect(-L,n),-rd),0.),28.);
    float zay = 1./(.28+dl*dl*.62);
    float ken = pow(1.-max(dot(n,-rd),0.),4.);
    vec3 alb = vec3(.13,.075,.06)*(.6+.7*gur3(p*5.));
    float par = .35;
    if(h.y>1.1&&h.y<1.5){ alb = vec3(.22,.03,.022); par=.9; }
    if(h.y>1.5&&h.y<2.5){ alb = vec3(.78,.72,.55); par=.8; }
    if(h.y>2.5){ alb = vec3(.02); par = 3.2; }
    col = alb*IS*dif*zay*gol*4.2+IS*on*par*zay*gol*1.2;
    col += alb*IS*zay*.22 + vec3(.02,.09,.1)*ken;
    if(h.y>2.5) col += vec3(.5,.85,.75)*.06;
    col *= uAcik; alfa = mix(.0,1.,uAcik);
  }
  // Fenerin kendisi ve hâlesi
  vec3 oc = f-ro; float b = dot(oc,rd); float mes = length(oc-rd*b);
  float cek = smoothstep(.09,.06,mes);
  float onde = (t<b-.12)?.12:1.;
  col += IS*(cek*7.+.018/(mes*mes+.006)+.06/(mes+.12)*.35)*uFener*onde;
  gl_FragColor = vec4(col, clamp(alfa+cek,0.,1.)*step(.001,uFener));
}`;

const canVert = /* glsl */ `
  uniform float uT, uFaz, uBoy;
  varying vec3 vN, vP;
  varying float vY, vA;
  void main() {
    vec3 p = position;
    vY = uv.y;
    vA = uv.x*6.28318;
    float at = sin(uT*1.5+uFaz-vY*1.5);
    float k = 1.+.17*at*smoothstep(.1,1.,vY);
    p.xz *= k;
    p.y *= 1.-.1*at;
    p.y += .035*sin(vA*8.)*smoothstep(.75,1.,vY);
    vec4 mv = modelViewMatrix*vec4(p,1.);
    vP = -mv.xyz;
    vN = normalMatrix*normal;
    gl_Position = projectionMatrix*mv;
  }
`;

const canFrag = /* glsl */ `
  uniform vec3 uRenk, uRenk2;
  uniform float uT, uFaz, uGuc;
  varying vec3 vN, vP;
  varying float vY, vA;
  void main() {
    float f = pow(1.-abs(dot(normalize(vN),normalize(vP))),2.2);
    float kab = pow(abs(cos(vA*8.)),18.)*smoothstep(.05,.4,vY);
    float isilti = pow(.5+.5*sin(uT*1.5+uFaz-vY*5.),3.);
    float kenar = smoothstep(.9,1.,vY);
    float ic = smoothstep(.5,.0,vY)*(.5+.5*pow(abs(sin(vA*2.)),2.));
    vec3 c = uRenk*(f*.95+.05+kab*(.18+.5*isilti)+kenar*(.35+.6*isilti))+uRenk2*ic*.55;
    gl_FragColor = vec4(c*uGuc,1.);
  }
`;

const kolVert = /* glsl */ `
  attribute vec2 aK;
  attribute float aS;
  uniform float uT, uFaz;
  varying float vS;
  void main() {
    vS = aS;
    float at = sin(uT*1.5+uFaz-1.5);
    float R = aK.y*(1.+.17*at);
    vec3 p = vec3(cos(aK.x)*R, -aS*(2.2+1.9*fract(aK.x*3.7)), sin(aK.x)*R);
    float g = aS*aS;
    p.x += sin(uT*.8+uFaz+aS*4.+aK.x*2.)*.32*g;
    p.z += cos(uT*.7+uFaz+aS*3.6+aK.x)*.32*g;
    p.xz *= 1.-.45*aS;
    gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.);
  }
`;

const kolFrag = /* glsl */ `
  uniform vec3 uRenk;
  uniform float uT, uFaz, uGuc;
  varying float vS;
  void main() {
    float d = pow(.5+.5*sin(uT*2.2+uFaz-vS*9.),6.);
    gl_FragColor = vec4(uRenk*(.16+.8*d)*(1.-vS)*uGuc,1.);
  }
`;

function canGeo() {
  const n = [];
  for (let i = 0; i <= 26; i++) {
    const t = i / 26;
    const a = t * Math.PI * 0.56;
    n.push(
      new THREE.Vector2(Math.max(0.0001, Math.sin(a) * (1 - 0.07 * Math.pow(t, 6))), Math.cos(a) * 0.82),
    );
  }
  return new THREE.LatheGeometry(n, 96);
}

function kolGeo(adet, tohum) {
  const r = rastgele(tohum);
  const k = [];
  const s = [];
  const N = 26;
  for (let i = 0; i < adet; i++) {
    const a = (i / adet) * Math.PI * 2 + r() * 0.1;
    const ic = i % 4 === 0 ? 0.25 : 0.93;
    for (let j = 0; j < N; j++) {
      k.push(a, ic, a, ic);
      s.push(j / N, (j + 1) / N);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(s.length * 3), 3));
  g.setAttribute('aK', new THREE.Float32BufferAttribute(k, 2));
  g.setAttribute('aS', new THREE.Float32BufferAttribute(s, 1));
  return g;
}

const IZ = 10;

export class Deniz extends Dunya {
  constructor() {
    super({ fov: 45, ton: 1, kenar: '#ffe2ad', olcek: 0.8, dalga: 0.07 });
    this.su = {
      uT: { value: 0 },
      uEn: { value: 1 },
      uDerin: { value: 0 },
      uFare: { value: new THREE.Vector2() },
    };
    const arka = tamEkran(
      new THREE.ShaderMaterial({
        uniforms: this.su,
        vertexShader: tamEkranVert,
        fragmentShader: suFrag,
        depthTest: false,
        depthWrite: false,
      }),
    );
    arka.renderOrder = -10;
    this.sahne.add(arka);

    const g = canGeo();
    const r = rastgele(11);
    const renkler = [
      ['#49e0d0', '#ff7d5c'],
      ['#6fb7ff', '#ffb36b'],
      ['#ff8f7a', '#ffd98f'],
      ['#8df2c1', '#ff6f91'],
    ];

    // x, y (derinlik), z, boy
    const yer = [
      [3.1, -7.5, -9, 1.5],
      [-4.6, -13, -13, 1.9],
      [1.6, -18.5, -8, 1.25],
      [6.3, -21, -17, 2.5],
      [-2.4, -26, -9.5, 1.5],
      [3.9, -31, -12, 1.8],
      [-6, -34, -18, 2.5],
      [4.6, -36, -11, 1.1],
    ];

    this.anlar = yer.map(([x, y, z, b], i) => {
      const [a, c] = renkler[i % renkler.length];
      const u = {
        uT: this.su.uT,
        uFaz: { value: r() * 6.28 },
        uBoy: { value: b },
        uGuc: { value: 1 },
        uRenk: { value: new THREE.Color(a) },
        uRenk2: { value: new THREE.Color(c) },
      };
      const ortak = { uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
      const grup = new THREE.Group();

      grup.add(
        new THREE.Mesh(
          g,
          new THREE.ShaderMaterial({
            ...ortak,
            vertexShader: canVert,
            fragmentShader: canFrag,
            side: THREE.DoubleSide,
          }),
        ),
      );

      const kol = new THREE.LineSegments(
        kolGeo(44, i + 1),
        new THREE.ShaderMaterial({ ...ortak, vertexShader: kolVert, fragmentShader: kolFrag }),
      );
      kol.frustumCulled = false;
      kol.position.y = -0.12;
      grup.add(kol);
      grup.scale.setScalar(b);
      grup.userData = { x, y, z, faz: r() * 6 };
      this.sahne.add(grup);
      return grup;
    });

    // Plankton: farenin geçtiği yerde parlar, sonra söner.
    const N = 5200;
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N * 3; i++) {
      pos[i] = r();
    }
    const pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.iz = Array.from({ length: IZ }, () => new THREE.Vector3(9, 9, 0));
    this.pu = {
      uT: this.su.uT,
      uKam: { value: new THREE.Vector3() },
      uEn: this.su.uEn,
      uIz: { value: this.iz },
      uPx: { value: 1 },
      uDerin: this.su.uDerin,
    };

    const plankton = new THREE.Points(
      pg,
      new THREE.ShaderMaterial({
        uniforms: this.pu,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
        vertexShader: /* glsl */ `
          uniform float uT,uEn,uPx,uDerin;
          uniform vec3 uKam, uIz[${IZ}];
          varying vec3 vC;
          void main() {
            vec3 kutu = vec3(22.,14.,16.);
            vec3 p = position*kutu;
            p += vec3(sin(uT*.2+position.y*40.),uT*.12,cos(uT*.17+position.x*40.))*.5;
            p = mod(p-uKam,kutu)-kutu*vec3(.5,.5,1.);
            vec4 k = projectionMatrix*viewMatrix*vec4(p+uKam,1.);
            vec2 e = k.xy/k.w*vec2(uEn,1.);
            float g = 0.;
            for(int i=0;i<${IZ};i++) {
              g += uIz[i].z*exp(-dot(e-uIz[i].xy,e-uIz[i].xy)*52.);
            }
            g = min(g,2.2);
            float yak = 1./max(.6,k.w);
            float gun = exp(-uDerin*7.);
            float tek = fract(position.x*91.7);
            vC = vec3(.5,.75,.75)*(.1+.28*gun)*smoothstep(0.,2.,k.w) + mix(vec3(.08,.85,1.),vec3(.35,1.,.7),tek)*g*(.7+tek);
            gl_PointSize = uPx*(13.+20.*tek)*yak*(1.+g*1.5);
            gl_Position = k;
          }
        `,
        fragmentShader: /* glsl */ `
          varying vec3 vC;
          void main() {
            float d=length(gl_PointCoord-.5);
            float a=smoothstep(.5,.05,d);
            gl_FragColor=vec4(vC*a*a*1.7,1.);
          }
        `,
      }),
    );

    plankton.frustumCulled = false;
    this.sahne.add(plankton);

    this.bu = {
      uT: this.su.uT,
      uEn: this.su.uEn,
      uYak: { value: 9 },
      uAcik: { value: 0 },
      uFener: { value: 0 },
      uAgiz: { value: 0.3 },
      uKay: { value: this.kayma },
      uFov: { value: 0.78 },
      uFare: this.su.uFare,
    };

    this.balik = tamEkran(
      new THREE.ShaderMaterial({
        uniforms: this.bu,
        vertexShader: tamEkranVert,
        fragmentShader: balikFrag,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
      }),
    );

    this.balik.renderOrder = 10;
    this.sahne.add(this.balik);
    this.sayac = 0;
    this.kesfedildi = false;
  }

  boyutla(w, h, px) {
    super.boyutla(w, h);
    this.pu.uPx.value = px * h * 0.0019;
  }

  guncelle({ t, dt, p, gir, cik, fare, fareHiz }) {
    this.su.uT.value = t;
    this.su.uEn.value = this.en;
    this.su.uFare.value.lerp(fare, 1 - Math.exp(-dt * 2));
    this.su.uDerin.value = Math.pow(p, 1.25);
    const y = 1 - p * 44 + (1 - gir) * 6;
    this.kamera.position.set(this.su.uFare.value.x * 0.5, y, 0);
    this.kamera.rotation.set(this.su.uFare.value.y * 0.04, -this.su.uFare.value.x * 0.05, 0);
    this.pu.uKam.value.copy(this.kamera.position);

    for (const a of this.anlar) {
      const d = a.userData;
      a.position.set(
        d.x * (this.en < 1 ? 0.55 : 1) + Math.sin(t * 0.13 + d.faz) * 0.5,
        d.y + Math.sin(t * 0.32 + d.faz) * 0.55,
        d.z,
      );
      a.rotation.set(Math.sin(t * 0.21 + d.faz) * 0.22, t * 0.05, Math.cos(t * 0.17 + d.faz) * 0.24);
      a.visible = Math.abs(a.position.y - y) < 14;
      const guc = 0.35 + 0.9 * yumusak(0.05, 0.4, p);
      a.children[0].material.uniforms.uGuc.value = guc * (1 - yumusak(0.56, 0.66, p));
    }

    this.sayac += dt;
    if (this.sayac > 0.045) {
      this.sayac = 0;
      const e = this.iz.pop();
      e.set(fare.x * this.en, fare.y, Math.min(1.3, fareHiz * 1.4));
      this.iz.unshift(e);
    }
    for (const e of this.iz) {
      e.z *= Math.exp(-dt * 1.5);
    }

    // Fener: önce yalnızca küçük, sıcak bir ışık. Sonra arkasındaki yüz.
    const fener = yumusak(0.6, 0.7, p);
    this.balik.visible = fener > 0.002;
    this.bu.uFener.value = fener * (0.86 + 0.14 * Math.sin(t * 3.1) * Math.sin(t * 1.3));
    this.bu.uAcik.value = yumusak(0.8, 0.88, p);
    this.bu.uAgiz.value = kar(0.12, 1, yumusak(0.82, 0.93, p)) + Math.sin(t * 1.2) * 0.05;
    this.bu.uFov.value = THREE.MathUtils.degToRad(this.kamera.fov);
    this.bu.uYak.value =
      kar(kar(13, 4.7, yumusak(0.6, 0.88, p)), 2.6, yumusak(0.93, 1, p)) - 0.9 * yumusak(0, 0.6, cik);
  }

  kapi() {
    // Balık kamerası uzakta fenerin biraz altına bakar; aynı bakışla noktayı izdüşür.
    const u = this.bu;
    const yak = u.uYak.value;
    const t = u.uT.value;
    const f = new THREE.Vector3(Math.sin(t * 0.7) * 0.05, 1.06 + Math.sin(t * 1.1) * 0.04, 1.78);
    const a = 0.36 + u.uFare.value.x * 0.16;
    const ro = new THREE.Vector3(Math.sin(a), -0.16 + u.uFare.value.y * 0.1, Math.cos(a))
      .multiplyScalar(yak)
      .add(f);
    const hedef = new THREE.Vector3(0, -0.8, -0.5).multiplyScalar(yumusak(1.4, 4, yak)).add(f);
    const w = hedef.sub(ro).normalize();
    const s = new THREE.Vector3().crossVectors(w, new THREE.Vector3(0, 1, 0)).normalize();
    const us = new THREE.Vector3().crossVectors(s, w);
    const d = f.sub(ro);
    const z = d.dot(w);
    const k = 2 * Math.tan(u.uFov.value / 2);
    return {
      x: d.dot(s) / z / k + this.kayma.x * this.en,
      y: d.dot(us) / z / k + this.kayma.y,
      r: 0.085 / z / k,
    };
  }
}
