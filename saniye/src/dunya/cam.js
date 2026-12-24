// Kırılan çay bardağı
import * as THREE from 'three';
import { Tam, GURULTU, ara, duz } from './ortak.js';
import { parcala, geometriVerisi, noktada, sBul, BOY } from './kirik.js';

const YANSI = /* glsl */ `
  vec3 studyo(vec3 d) {
    vec3 c=mix(vec3(.30,.62,.58),vec3(.86,.97,.93),smoothstep(-.4,.7,d.y));
    float p1=smoothstep(.12,.09,abs(d.x*.92+d.z*.38+.52))*smoothstep(-.35,-.25,d.y)*smoothstep(.92,.8,d.y);
    float p2=smoothstep(.05,.03,abs(d.x*.8-d.z*.6-.62))*smoothstep(-.2,-.1,d.y)*smoothstep(.7,.6,d.y);
    return c+vec3(2.6)*p1+vec3(1.7)*p2;
  }
`;

const HAREKET = /* glsl */ `
  attribute vec4 aN,aT;
  attribute vec3 aM;
  uniform float uZ;
  uniform vec3 uD;
  varying vec3 vN,vP;
  varying float vK,vA,vZ;
  mat3 cev(vec3 e,float a) {
    float c=cos(a),s=sin(a),o=1.-c;
    return mat3(o*e.x*e.x+c,o*e.x*e.y+e.z*s,o*e.x*e.z-e.y*s,o*e.x*e.y-e.z*s,o*e.y*e.y+c,o*e.y*e.z+e.x*s,o*e.x*e.z+e.y*s,o*e.y*e.z-e.x*s,o*e.z*e.z+c);
  }
  void main() {
    float d=distance(aM,uD);
    float z=max(0.,uZ-d*.115);
    vec3 R=normalize(vec3(aM.x,.02+(aM.y-.75)*.22,aM.z));
    vec3 y=normalize(R*1.15+(aM-uD)*.5+aT.xyz*.42);
    float h=(.55+aT.w*1.25)*(1.+1.7*exp(-d*2.6));
    vec3 q=(position-aM)*(1.-.06*smoothstep(0.,.03,z));
    mat3 m=cev(normalize(aT.xyz+.001),z*(1.5+aT.w*6.));
    vec3 p=aM+m*q+y*h*z*1.35;
    vec4 w=modelMatrix*vec4(p,1.);
    vP=w.xyz;
    vN=normalize(mat3(modelMatrix)*(m*aN.xyz));
    vK=aN.w;
    vZ=z;
    vA=smoothstep(0.,.02,z)*exp(-z*7.);
    gl_Position=projectionMatrix*viewMatrix*w;
  }
`;

export class Cam {
  constructor() {
    this.g = new Tam(
      /* glsl */ `
        uniform float uBeyaz,uKara;
        void main() {
          vec2 q=(v-.5)*vec2(uEn,1.)-uKay;
          vec3 c=mix(vec3(.33,.78,.70),vec3(.74,.95,.88),smoothstep(-.75,.45,q.y+.18*cos(q.x*1.6)));
          c=mix(c,vec3(.93,1.,.97),.75*exp(-dot(q-vec2(0.,.12),q-vec2(0.,.12))*3.2));
          float ye=smoothstep(-.30,-.43,q.y);
          c=mix(c,vec3(.45,.84,.76),ye*.55);
          c=mix(c,vec3(1.),uBeyaz)*(1.-uKara);
          gl_FragColor=vec4(srgb(c)+(h21(gl_FragCoord.xy)-.5)*.01,1.);
        }
      `,
      { uBeyaz: { value: 1 }, uKara: { value: 0 } },
    );
    this.sahne = this.g.sahne;
    this.kam = new THREE.PerspectiveCamera(26, 1, 0.1, 40);
    this.kok = new THREE.Group();
    this.sahne.add(this.kok);
    this.u = { uZ: { value: 0 }, uD: { value: new THREE.Vector3() }, uKara: this.g.u.uKara, uT: this.g.u.uT };

    // Tabak
    const tb = [
      [0, 0.02],
      [0.42, 0.02],
      [0.5, 0.045],
      [0.78, 0.1],
      [0.98, 0.17],
      [1, 0.185],
      [0.985, 0.2],
      [0.78, 0.135],
      [0.5, 0.075],
      [0.44, 0.05],
      [0, 0.05],
    ].map(([r, y]) => new THREE.Vector2(r, y - 0.05));

    const duzMal = (frag) =>
      new THREE.ShaderMaterial({
        uniforms: this.u,
        side: THREE.DoubleSide,
        vertexShader:
          'varying vec3 vN,vP,vO; void main(){ vO=position; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }',
        fragmentShader: `
          precision highp float;
          varying vec3 vN,vP,vO;
          uniform float uKara,uT,uZ;
          uniform vec3 uD;
          ${GURULTU}${YANSI}\nvoid main() {
            vec3 V=normalize(cameraPosition-vP), N=normalize(vN);
            if(dot(N,V)<0.) N=-N;
            vec3 L=normalize(vec3(-.6,.9,.5));
            float df=dot(N,L)*.5+.5, fr=pow(1.-max(dot(N,V),0.),4.);
            vec3 c;
            ${frag} gl_FragColor=vec4(srgb(c*(1.-uKara)),1.);
          }
        `,
      });
    const tabak = new THREE.Mesh(
      new THREE.LatheGeometry(tb, 96),
      duzMal(
        'float r=length(vO.xz), a=atan(vO.z,vO.x); vec3 al=vec3(.96,.95,.92); float bant=smoothstep(.665,.675,r)*smoothstep(.945,.935,r); vec2 g=vec2(fract(a/6.28318*22.)-.5,(r-.805)/.105); float be=smoothstep(.86,.78,length(g*vec2(2.6,1.))); al=mix(al,vec3(.74,.03,.05),bant); al=mix(al,vec3(.97,.95,.92),be*bant); al=mix(al,vec3(.80,.55,.16),smoothstep(.012,.006,abs(r-.985))); float go=1.-.55*exp(-max(0.,r-.40)*7.); c=al*(.35+.72*df)*mix(1.,go,step(0.,vN.y))+studyo(reflect(-V,N))*(.04+.35*fr);',
      ),
    );
    tabak.position.y = -0.0;
    this.kok.add(tabak);

    const golge = new THREE.Mesh(
      new THREE.PlaneGeometry(5, 5),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: this.u,
        vertexShader:
          'varying vec2 v; void main(){ v=uv-.5; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader:
          'varying vec2 v; void main(){ float r=length(v-vec2(.035,-.02))*5.; gl_FragColor=vec4(.0,.22,.2,.42*smoothstep(1.75,.55,r)); }',
      }),
    );

    golge.rotation.x = -Math.PI / 2;
    golge.position.y = -0.055;
    this.kok.add(golge);

    // Çay: bardak gittikten sonra da bir süre bardak biçiminde durur
    const cp = [];
    for (let i = 0; i <= 70; i++) {
      const q = noktada(0.02 + (sBul(1.27) - 0.02) * (i / 70), 0.036);
      cp.push(new THREE.Vector2(q.r, q.y));
    }
    {
      const u = cp.at(-1);
      for (let i = 1; i <= 24; i++) {
        cp.push(new THREE.Vector2(u.x * (1 - i / 24), u.y));
      }
    }
    const cay = duzMal(
      'float nv=max(dot(N,V),0.); c=mix(vec3(.92,.20,.012),vec3(.24,.008,.003),smoothstep(.12,.95,nv)); c*=.62+.6*smoothstep(-.1,1.3,vP.y); c+=vec3(.85,.16,.01)*.45*pow(max(dot(N,normalize(vec3(.7,-.2,-.5))),0.),2.); if(vN.y>.85) c=mix(vec3(.42,.035,.006),vec3(.85,.24,.03),smoothstep(.1,.36,length(vO.xz))); vec3 ry=studyo(reflect(-V,N))*(vN.y>.7?.25:1.); c+=max(ry-.9,0.)*(.10+.6*fr)+ry*fr*.28;',
    );
    cay.vertexShader = `
      varying vec3 vN,vP,vO;
      uniform float uZ,uT;
      uniform vec3 uD;
      ${GURULTU} float kab(vec3 p) {
        float d=distance(p,uD), z=max(0.,uZ-.12-d*.16);
        float a=atan(p.z,p.x);
        float n=gu(vec2(p.x*4.+4.,p.y*2.3+p.z*4.+2.))-.5;
        float w=sin(d*17.-uZ*17.)*exp(-d*1.7)*.045*smoothstep(0.,.25,z);
        return n*.17*z*z+w*1.15-.20*exp(-d*d*16.)*smoothstep(.0,.35,z)+.13*exp(-pow((d-.34)*8.,2.))*smoothstep(.05,.6,z);
      }
      vec3 yer(vec3 p,vec3 n) {
        return p+n*kab(p)*vec3(1.,.35,1.);
      }
      void main() {
        vO=position;
        vec3 n=normalize(normal), t=normalize(abs(n.y)<.9?cross(vec3(0,1,0),n):vec3(1,0,0)), b=cross(n,t);
        vec3 p=yer(position,n);
        vec3 p1=yer(position+t*.012,n), p2=yer(position+b*.012,n);
        vec3 m=normalize(cross(p1-p,p2-p));
        if(dot(m,n)<0.) m=-m;
        vec4 w=modelMatrix*vec4(p,1.);
        vP=w.xyz;
        vN=normalize(mat3(modelMatrix)*m);
        gl_Position=projectionMatrix*viewMatrix*w;
      }
    `;

    this.cay = new THREE.Mesh(new THREE.LatheGeometry(cp, 160), cay);
    this.cay.renderOrder = 1;
    this.kok.add(this.cay);

    // Cam parçaları: önce arka yüz, sonra ön yüz
    this.geo = new THREE.BufferGeometry();

    const mal = (side) =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side,
        uniforms: this.u,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
        vertexShader: HAREKET,
        fragmentShader: `
          precision highp float;
          varying vec3 vN,vP;
          varying float vK,vA,vZ;
          uniform float uKara;
          ${GURULTU}${YANSI} void main() {
            if(vK>.5&&vZ<=0.) discard;
            vec3 V=normalize(cameraPosition-vP), N=normalize(vN);
            if(dot(N,V)<0.) N=-N;
            float nv=dot(N,V), fr=.04+.96*pow(1.-nv,5.);
            vec3 r=studyo(reflect(-V,N));
            vec3 kn=vec3(.015,.17,.15);
            float a=mix(.05,.70,pow(1.-nv,1.9));
            vec3 c=kn*a;
            vec3 y=max(r-.95,0.)*.42*(fr*1.3+.12)+r*fr*.32;
            c+=y;
            a=min(1.,a+dot(y,vec3(.3)));
            if(vK>.5) {
              c=mix(vec3(.10,.52,.45),vec3(.86,1.,.96),pow(nv,1.5)*.6+.3*step(.5,fract(vP.y*9.+vP.x*7.)))*.66;
              a=.74;
            }
            c+=vec3(.9,1.,.98)*vA*.10;
            gl_FragColor=vec4(srgb(c)*(1.-uKara),a);
          }
        `,
      });

    this.cam = [THREE.BackSide, THREE.FrontSide].map((s, i) => {
      const m = new THREE.Mesh(this.geo, mal(s));
      m.frustumCulled = false;
      m.renderOrder = i ? 5 : 0.5;
      this.kok.add(m);
      return m;
    });
    // Kesme şeker ve kırıntıları
    const seker = duzMal(
      'float g=gu(vO.xy*90.)*gu(vO.yz*90.+3.); c=vec3(.97,.96,.93)*(.42+.62*df)*(.86+.3*g)+step(.62,g)*.35;',
    );

    this.seker = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.15, 0.2, 1, 1, 1), seker);
    this.seker.renderOrder = 2;
    this.kok.add(this.seker);

    this.toz = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1, 0.8, 1),
      new THREE.MeshBasicMaterial({ color: '#fbfaf5' }),
      130,
    );
    this.toz.frustumCulled = false;
    this.toz.renderOrder = 6;
    this.kok.add(this.toz);

    this.tozV = Array.from({ length: 130 }, () => ({
      v: new THREE.Vector3(
        (Math.random() - 0.5) * 1.6,
        (Math.random() - 0.5) * 1.6,
        (Math.random() - 0.5) * 1.6,
      ),
      b: 0.008 + Math.random() ** 3 * 0.05,
      h: 0.3 + Math.random() * 1.5,
    }));
    this.don = 0;
    this.hiz = 0;
    this.vur(0.32, 0.72);
  }

  // Vuruş yeri: açı (bardak ekseninde) ve yükseklik
  vur(a, y) {
    const s0 = sBul(y);
    const q = noktada(s0);
    const v = geometriVerisi(parcala({ a0: a, s0 }));

    this.u.uD.value.set(Math.cos(a) * q.r, q.y, Math.sin(a) * q.r);
    this.yon = new THREE.Vector3(Math.cos(a), 0.12, Math.sin(a)).normalize();
    const { geo } = this;
    geo.dispose();

    geo.setAttribute('position', new THREE.BufferAttribute(v.konum, 3));
    geo.setAttribute('aN', new THREE.BufferAttribute(v.normal, 4));
    geo.setAttribute('aM', new THREE.BufferAttribute(v.merkez, 3));
    geo.setAttribute('aT', new THREE.BufferAttribute(v.tohum, 4));

    geo.setDrawRange(0, v.konum.length / 3);
  }

  isinVur(nx, ny) {
    const r = new THREE.Raycaster();
    r.setFromCamera({ x: nx, y: ny }, this.kam);
    const h = r.intersectObject(this.cay)[0];
    if (!h) return false;
    const p = this.kok.worldToLocal(h.point.clone());
    this.vur(Math.atan2(p.z, p.x), Math.min(1.35, Math.max(0.2, p.y)));
    return true;
  }

  an(p) {
    return duz(p, 0.07, 0.93);
  }

  // Çatlak 70 mikrosaniyede biter; parçaların uçuşu bunun yanında çok yavaştır, o yüzden sayaç sonra hızlanır
  saat(s) {
    return s < 0.2 ? 0 : s < 0.4 ? ((s - 0.2) / 0.2) * 70e-6 : 70e-6 + ((s - 0.4) / 0.6) ** 1.6 * 4930e-6;
  }

  guncelle(p, b) {
    const s = b.oyna ?? this.an(p);
    const z = s < 0.2 ? 0 : ((s - 0.2) / 0.8) ** 1.35 * 1.15;
    const son = ara(p, 0.9, 1);

    this.u.uZ.value = z;
    const D = this.u.uD.value;
    const gel = duz(s, 0, 0.2);
    this.seker.visible = s < 0.2;
    this.seker.position.copy(D).addScaledVector(this.yon, 0.1 + (1 - gel) * 2.6);
    this.seker.rotation.set(gel * 1.3, 0.4 + gel * 0.9, 0.3);
    this.toz.visible = z > 0;

    if (z > 0) {
      const m = new THREE.Matrix4();
      const q = new THREE.Quaternion();
      const e = new THREE.Euler();
      this.tozV.forEach((t, i) => {
        const pz = D.clone()
          .addScaledVector(this.yon, 0.05 + z * t.h * 1.2)
          .addScaledVector(t.v, z * 0.9 + 0.03);
        q.setFromEuler(e.set(z * 6 * t.v.x, z * 7 * t.v.y, i));
        m.compose(pz, q, new THREE.Vector3().setScalar(t.b * 1.4));
        this.toz.setMatrixAt(i, m);
      });
      this.toz.instanceMatrix.needsUpdate = true;
    }

    this.g.u.uBeyaz.value = 1 - ara(p, 0, 0.07);
    this.g.u.uKara.value = ara(p, 0.94, 0.995);
    this.toz.material.color.setScalar(0.97 * (1 - this.g.u.uKara.value));

    const A = 1.15 + s * 0.45 + b.fare.x * 0.35;
    const uz = (b.en < 1 ? 8.6 : 6.3) * (1 - son * 0.62);
    const Y = 0.3 - b.fare.y * 0.14;

    const k = this.kam;
    k.aspect = b.en;
    k.position.set(Math.cos(A) * Math.cos(Y) * uz, 0.74 + Math.sin(Y) * uz, Math.sin(A) * Math.cos(Y) * uz);
    k.lookAt(0, 0.74, 0);

    k.updateProjectionMatrix();
    k.projectionMatrix.elements[8] = (-b.kay.x * 2 * (1 - son)) / b.en;
    k.projectionMatrix.elements[9] = -b.kay.y * 2 * (1 - son);
    k.projectionMatrixInverse.copy(k.projectionMatrix).invert();

    this.g.ortak(b);
  }
}

export { BOY };
