// Ebru teknesi
import * as THREE from 'three';
import { Tam, ara, duz, kis } from './ortak.js';

// Ebru matematiği (A. Jaffer): boya karışmaz, yalnızca itilir. Her piksel için olanları
// sondan başa geri sararız; bir damlanın içine düşersek rengini buluruz.
const N = 64;
export const BOYA = ['#15161c', '#1f3f7d', '#c02a2b', '#e09a2f', '#2f7a63', '#f3e7cf', '#7fb0c4'];

const kod = /* glsl */ `
  uniform vec4 uA[${N}], uB[${N}];
  uniform int uN;
  uniform vec3 uBoya[7];
  uniform vec3 uKitre;
  vec3 ebru(vec2 P) {
    for(int i=${N}-1;i>=0;i--) {
      if(i>=uN) continue;
      vec4 a=uA[i], b=uB[i];
      if(a.w<.5) {
        vec2 d=P-a.xy;
        float L2=dot(d,d), r2=a.z*a.z;
        if(a.z<=0.) continue;
        if(L2<r2) {
          vec3 c=uBoya[int(b.x)];
          vec2 q=d/a.z;
          float r=sqrt(L2)/a.z;
          float pig=fbm(q*2.6+float(i)*7.3);
          c*=.86+.3*pig;
          vec2 hq=q*9.+float(i)*3., hi=floor(hq), hf=fract(hq)-.5;
          float hh=h21(hi);
          vec2 ho=vec2(h21(hi+7.),h21(hi+13.))-.5;
          float gz=smoothstep(.03,-.03,length(hf-ho*.6)-.20*hh*hh*step(.35,hh));
          c=mix(c,uKitre,gz*.75*b.y);
          return mix(c,c*.72,smoothstep(.9,1.,r)*.6);
        }
        P=a.xy+d*sqrt(1.-r2/L2);
      } else if(a.w<1.5) {
        vec2 M=vec2(cos(b.x),sin(b.x)), n=vec2(-M.y,M.x);
        float t=dot(P-a.xy,n);
        float s=b.z, k=floor(t/s+.5), d=abs(t-k*s);
        float yon=b.w>.5&&mod(k,2.)>.5?-1.:1.;
        P-=M*a.z*yon*exp(-d/b.y);
      } else {
        vec2 d=P-a.xy;
        P-=b.xy*exp(-dot(d,d)/(a.z*a.z));
      }
    }
    return uKitre*(.97+.05*fbm(P*5.));
  }
  void main() {
    vec2 q=(v-.5)*vec2(uEn,1.);
    vec3 c=vec3(0.);
    for(int i=0;i<4;i++) c+=ebru(q+(vec2(float(i&1),float(i>>1))-.5)*uPx*.5);
    c*=.25;
    c+=(h21(gl_FragCoord.xy)-.5)*.012;
    gl_FragColor=vec4(srgb(c),1.);
  }
`;

const lin = (h) => {
  const c = new THREE.Color(h);
  return new THREE.Vector3(c.r, c.g, c.b);
};

export class Ebru {
  constructor() {
    const bos = () => Array.from({ length: N }, () => new THREE.Vector4());
    this.g = new Tam(kod, {
      uA: { value: bos() },
      uB: { value: bos() },
      uN: { value: 0 },
      uBoya: { value: BOYA.map(lin) },
      uKitre: { value: lin('#f3e9d4') },
    });
    this.sahne = this.g.sahne;
    this.kam = this.g.kam;
    this.el = []; // ziyaretçinin damlaları ve çektiği çizgiler
    this.nokta = [
      [0, 0, 0.01],
      [0.03, 0, 0.01],
      [0.06, 0, 0.01],
    ];
    let t = 11;
    const r = () => (t = (t * 16807) % 2147483647) / 2147483647;

    this.damla = Array.from({ length: 21 }, (_, i) => {
      const a = i * 2.4;
      const m = Math.sqrt((i + 0.6) / 21);
      return {
        x: Math.cos(a) * m,
        y: Math.sin(a) * m * 0.52,
        r: 0.1 + r() * 0.1,
        c: [1, 3, 2, 5, 4, 1, 6, 2, 0, 3][i % 10],
        b: 0.13 + (i / 21) * 0.24,
      };
    });
  }

  damlat(x, y, c) {
    this.el.push({ tur: 0, x, y, r: 0.075 + Math.random() * 0.05, c, yas: 0 });
    this.#kirp();
  }

  cek(x, y, dx, dy) {
    this.el.push({ tur: 2, x, y, r: 0.085, dx, dy });
    this.#kirp();
  }

  #kirp() {
    while (this.el.length > 27) {
      this.el.splice(0, 1);
    }
  }

  guncelle(p, b, giris) {
    const { uA, uB, uN } = this.g.u;
    let n = 0;
    const koy = (x, y, r, tur, a = 0, c = 0, d = 0, e = 0) => {
      if (n < N) {
        uA.value[n].set(x, y, r, tur);
        uB.value[n].set(a, c, d, e);
        n++;
      }
    };
    const W = b.en / 2;

    // Üç nokta: yazının sonundaki "…" suya düşer
    this.nokta.forEach(([x, y, r], i) => {
      const k = ara(giris, 0.3 + i * 0.13, 1);
      const kip = 1 + 0.25 * Math.max(0, Math.sin(b.t * 5 - i * 0.9)) * (1 - ara(giris, 0, 0.3));
      koy(
        x + ([-0.36 * Math.min(1, b.en), 0.02, 0.38 * Math.min(1, b.en)][i] - x) * k,
        y + ([0.04, -0.12, 0.1][i] - y) * k,
        r * kip + k * (0.13 + i * 0.035) + ara(p, 0, 0.12) * 0.05,
        0,
        [0, 2, 1][i],
        k,
      );
    });

    for (const d of this.damla) {
      const k = ara(p, d.b - 0.1, d.b + 0.05);
      if (k > 0) {
        koy(d.x * W, d.y, d.r * Math.sqrt(k) * (0.75 + 0.25 * Math.min(1.6, b.en)), 0, d.c, 1);
      }
    }
    const g1 = ara(p, 0.42, 0.52);
    const g2 = ara(p, 0.5, 0.6);
    if (g1 > 0) {
      koy(0, 0.02, 0.2 * g1, 1, 0.02, 0.045, 0.19, 1);
    }
    if (g2 > 0) {
      koy(0.03, 0, 0.12 * g2, 1, Math.PI / 2, 0.022, 0.1, 0);
    }
    for (const e of this.el) {
      if (e.tur === 0) {
        e.yas += b.dt;
        koy(e.x, e.y, e.r * (1 - Math.exp(-e.yas * 6)), 0, e.c, 1);
      } else {
        koy(e.x, e.y, e.r, 2, e.dx, e.dy);
      }
    }
    const s = ara(p, 0.86, 0.985);
    if (s > 0) {
      koy(0, 0, s * s * (Math.hypot(b.en, 1) / 2 + 0.6), 0, 0, 0);
    }
    uN.value = n;
    this.g.u.uBoya.value[0].setScalar(0.0085 * (1 - ara(p, 0.93, 0.99)));
    this.g.ortak(b);
  }
}
