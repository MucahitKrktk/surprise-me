// Balık: gövdesi, yüzüşü ve aklı
import * as THREE from 'three';

const PI = Math.PI;
const kis = (x, a, b) => Math.min(b, Math.max(a, x));

// Gövde kesiti: burundan (0) kuyruk köküne (1) yarım yükseklik
const BOY = [
  [0, 0.012],
  [0.04, 0.062],
  [0.12, 0.115],
  [0.25, 0.175],
  [0.4, 0.21],
  [0.55, 0.198],
  [0.7, 0.15],
  [0.85, 0.085],
  [1, 0.05],
];

const kesit = (t) => {
  let i = 0;
  while (i < BOY.length - 2 && BOY[i + 1][0] < t) {
    i++;
  }
  const [a, b] = [BOY[i], BOY[i + 1]];
  const k = (t - a[0]) / (b[0] - a[0]);
  const s = k * k * (3 - 2 * k);
  return a[1] + (b[1] - a[1]) * (k * 0.6 + s * 0.4);
};

const GX = (t) => 0.5 - t * 0.74;

const yuzey = (na, nb, f) => {
  const g = new THREE.PlaneGeometry(1, 1, na, nb);
  const p = g.attributes.position;
  const s = new Float32Array(p.count);
  const b = new Float32Array(p.count);

  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + 0.5;
    const v = p.getY(i) + 0.5;
    const r = f(u, v);
    p.setXYZ(i, r[0], r[1], r[2]);
    s[i] = r[3] ?? u;
    b[i] = v;
  }
  g.setAttribute('aS', new THREE.BufferAttribute(s, 1));
  g.setAttribute('aB', new THREE.BufferAttribute(b, 1));
  g.computeVertexNormals();
  return g;
};

export function balikYap() {
  const u = { uFaz: { value: 0 }, uGuc: { value: 1 } };

  const bukul = (m, kod) => {
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u);

      s.vertexShader = s.vertexShader
        .replace(
          '#include <common>',
          '#include <common>\nattribute float aS, aB; varying float vS, vB; varying vec3 vP; uniform float uFaz, uGuc;',
        )
        .replace(
          '#include <begin_vertex>',
          `
#include <begin_vertex>
            vS=aS;
            vB=aB;
            vP=position;
            float k=clamp(.5-position.x,0.,1.5);
            transformed.z += sin(uFaz-k*4.2)*uGuc*k*k*.2;
            transformed.z += aS*sin(uFaz*.8-k*7.5+position.y*7.)*.045;
            transformed.y += aS*sin(uFaz*.45-k*5.+position.z*8.)*.03;
          `,
        );

      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vS, vB; varying vec3 vP;')
        .replace('#include <color_fragment>', `#include <color_fragment>\n${kod}`);
    };

    m.customProgramCacheKey = () => kod;
    return m;
  };

  const deri = bukul(
    new THREE.MeshStandardMaterial({ roughness: 0.32, metalness: 0.12 }),
    `
      {
        vec2 q=vP.xy;
        float ust=smoothstep(-.17,.19,q.y);
        vec3 c=mix(vec3(1.,.72,.38),mix(vec3(1.,.27,.02),vec3(.82,.09,.0),smoothstep(.45,1.,ust)),smoothstep(.05,.5,ust));
        vec2 g=vec2(q.x*26.,q.y*34.);
        g.y+=.5*mod(floor(g.x),2.);
        vec2 f=fract(g)-.5;
        float r=length(vec2(f.x+.35,f.y));
        float pul=smoothstep(.3,.2,q.x)*smoothstep(-.22,-.12,q.x)*(1.-smoothstep(.13,.2,abs(q.y)));
        c*=1.-.24*pul*smoothstep(.6,.82,r);
        c+=.12*pul*smoothstep(.45,.1,r);
        c*=1.-.35*smoothstep(.012,.0,abs(length(q-vec2(.36,-.01))-.13))*step(q.x,.3)*step(-.13,q.y);
        diffuseColor.rgb=c;
      }
    `,
  );

  const yuzgec = bukul(
    new THREE.MeshStandardMaterial({
      roughness: 0.45,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
    }),
    `
      {
        float cizgi=.5+.5*sin(vB*78.);
        diffuseColor.rgb=mix(vec3(1.,.26,.03),vec3(1.,.66,.34),vS*.75+.15*cizgi);
        diffuseColor.a=(.94-.42*vS)*(.8+.2*cizgi);
      }
    `,
  );

  const g = new THREE.Group();

  g.add(
    new THREE.Mesh(
      yuzey(44, 28, (a, b) => {
        const y = kesit(a);
        const t = b * PI * 2;
        return [GX(a), Math.cos(t) * y - 0.018 * Math.sin(a * PI), Math.sin(t) * (y * 0.66 + 0.004), 0];
      }),
      deri,
    ),
  );

  const ekle = (na, nb, f) => {
    const m = new THREE.Mesh(yuzey(na, nb, f), yuzgec);
    m.renderOrder = 2;
    g.add(m);
    return m;
  };

  for (const z of [-1, 1]) {
    ekle(18, 26, (a, b) => {
      const q = b * 2 - 1;
      const L = 0.3 + 0.2 * Math.abs(q) ** 1.6;
      return [
        -0.2 - a * L,
        q * (0.045 + a * 0.3) - a * a * 0.05,
        z * (0.008 + a * 0.085 * (1 - Math.abs(q) * 0.4)),
        a,
      ];
    });
  }

  ekle(20, 8, (a, b) => {
    const t = 0.3 + a * 0.45;
    const y = kesit(t);
    return [GX(t) - b * 0.13, y * 0.97 + b * 0.17 * Math.sin((a * 0.85 + 0.15) * PI) ** 0.7, 0, b * 0.7];
  });
  for (const z of [-1, 1]) {
    ekle(8, 8, (a, b) => {
      const q = (b - 0.5) * 0.12;
      return [-0.0 - a * 0.13 + q, -0.17 - a * 0.13 - Math.abs(q) * 0.2, z * (0.05 + a * 0.05), a];
    });
  }
  ekle(8, 8, (a, b) => [-0.13 - a * 0.1 - b * 0.06, -0.085 - a * 0.13, 0, a]);

  const yan = [-1, 1].map((z) => {
    const k = new THREE.Group();
    k.position.set(0.19, -0.075, z * 0.115);
    const m = new THREE.Mesh(
      yuzey(10, 10, (a, b) => {
        const q = (b - 0.5) * 2;
        return [-a * 0.17, q * 0.075 * Math.sin((a * 0.8 + 0.2) * PI * 0.62), z * a * 0.02, a * 0.6];
      }),
      yuzgec,
    );
    k.add(m);
    g.add(k);
    return k;
  });

  const D = (renk, r, o = {}) =>
    new THREE.Mesh(
      new THREE.SphereGeometry(r, 20, 16),
      new THREE.MeshStandardMaterial({ color: renk, roughness: 0.12, ...o }),
    );

  const goz = [-1, 1].map((z) => {
    const k = new THREE.Group();
    k.position.set(0.355, 0.035, z * 0.082);
    const a = D('#ffd27a', 0.046);
    const b = D('#0b0a12', 0.033);
    const c = D('#fff', 0.01, { emissive: '#fff' });
    b.position.z = z * 0.019;
    c.position.set(0.012, 0.014, z * 0.049);
    k.add(a, b, c);
    g.add(k);
    return k;
  });

  const agiz = new THREE.Mesh(
    new THREE.TorusGeometry(0.022, 0.011, 8, 16),
    new THREE.MeshStandardMaterial({ color: '#ff9d5c', roughness: 0.4 }),
  );
  agiz.rotation.y = PI / 2;
  agiz.position.set(0.498, -0.004, 0);
  g.add(agiz);
  return { g, u, yan, goz, agiz };
}

// Balığın aklı. Dünya: { sivi, W, H, yemler, imlec, hedefHarf, delik, gecis }
export class Balik {
  constructor(m, L) {
    this.m = m;
    this.L = L;
    this.x = 200;
    this.y = 200;
    this.vx = 60;
    this.vy = 0;
    this.yon = 1;
    this.don = 0;
    this.egim = 0;
    this.faz = 0;
    this.sersem = 0;
    this.agiz = 0;
    this.hedef = null;
    this.sure = 0;
    this.karada = 0;
    this.o = {};
    this.takla = 0;
  }

  durum() {
    const { x, y, vx, vy, yon, sersem } = this;
    return { x, y, vx, vy, yon, sersem };
  }

  sars(dvx, dvy) {
    this.vx -= dvx * 0.6;
    this.vy -= dvy * 0.6;
    this.sersem = Math.min(1.4, this.sersem + Math.hypot(dvx, dvy) / 2600);
  }

  guncelle(dt, d) {
    const { L } = this;
    const { sivi, W, H } = d;
    const o = sivi.ornek(this.x, this.y, this.o);
    const yuz = sivi.yuzeyde(kis(this.x, 0, W));
    const suda = o.su > 0.25 && this.y > yuz - L * 0.1;
    this.sersem = Math.max(0, this.sersem - dt * 0.22);
    this.sure -= dt;

    let hiz = 70;
    let h = null;
    let ye = null;

    if (d.delik) {
      h = d.delik;
      hiz = 340;
    } else if (d.hedefHarf) {
      h = d.hedefHarf;
      hiz = 380;
      ye = 'harf';
    } else if (d.yemler.length) {
      let e = Infinity;
      for (const y of d.yemler) {
        const q = Math.hypot(y.x - this.x, y.y - this.y);
        if (q < e && y.y > sivi.yuzeyde(y.x) - 6) {
          e = q;
          h = y;
          ye = 'yem';
        }
      }
      hiz = 300;
    } else if (d.gecis) {
      h = d.gecis;
      hiz = 260;
    } else if (d.imlec) {
      h = { x: d.imlec.x, y: d.imlec.y };
      hiz = 230;
    }

    if (!h) {
      if (this.sure < 0 || !this.hedef || Math.hypot(this.hedef.x - this.x, this.hedef.y - this.y) < 40) {
        this.sure = 4 + Math.random() * 5;
        const x = L * 0.7 + Math.random() * Math.max(1, W - L * 1.4);
        const y0 = sivi.yuzeyde(x) + L * 0.4;
        this.hedef = { x, y: y0 + Math.random() * Math.max(0, H - L * 0.5 - y0) };
      }
      h = this.hedef;
    }
    // Ağzı hedefe gelsin
    const bx = this.x + this.yon * L * 0.42;
    let dx = h.x - (ye || d.imlec === h ? bx : this.x);
    let dy = h.y - this.y;
    const uz = Math.hypot(dx, dy) || 1;
    if (ye && Math.hypot(h.x - bx, dy) < L * 0.17 + (h.r ?? 0) * 0.8) {
      this.agiz = 1;
      d.ye(ye, h);
    }

    if (suda) {
      this.karada = 0;
      const dur = !ye && !d.delik && !d.gecis ? L * 0.55 : 6;
      const v =
        hiz *
        Math.min(1, Math.max(0, uz - dur * 0.6) / (dur * 1.6)) *
        (1 - Math.min(0.85, this.sersem * 0.7));

      const ax = (dx / uz) * v + o.vx * 0.75;
      const ay = (dy / uz) * v + o.vy * 0.75;
      const k = 1 - Math.exp(-dt * (hiz > 200 ? 4.5 : 2.2));

      this.vx += (ax - this.vx) * k;
      this.vy += (ay - this.vy) * k;
      if (Math.abs(dx) > L * 0.18 && !d.delik) {
        this.yon = Math.sign(dx);
      }
      if (this.y < Math.max(0, yuz) + L * 0.24) {
        this.vy += dt * 1100;
      } // sırtı suyun altında kalsın
    } else {
      // havada ya da kuru zeminde
      this.karada += dt;
      this.vy += 2200 * dt;
      if (this.y > H - L * 0.17) {
        this.vy = -260 - Math.random() * 260;
        this.vx = (Math.random() - 0.5) * 240;
        this.takla += 2;
      }
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;
    const px = d.gecis ? -L : L * 0.42;
    if (this.x < px) {
      this.x += (px - this.x) * Math.min(1, dt * 9);
      if (this.vx < 0) {
        this.vx *= 0.8;
      }
    }
    if (this.x > W - px) {
      this.x += (W - px - this.x) * Math.min(1, dt * 9);
      if (this.vx > 0) {
        this.vx *= 0.8;
      }
    }
    const dip = d.delik ? 0.1 : suda ? 0.32 : 0.16;
    if (this.y > H - L * dip) {
      this.y += (H - L * dip - this.y) * Math.min(1, dt * 12);
      this.vy = Math.min(0, this.vy);
    }
    const s = Math.hypot(this.vx - o.vx * 0.75, this.vy - o.vy * 0.75);
    this.faz += dt * (3 + s * 0.05 + (suda ? 0 : 22));
    // Suya kuyruk izi
    if (suda) {
      sivi.itme.push({ x: this.x, y: this.y, r: L * 0.26, vx: this.vx, vy: this.vy, k: 0.3 });
    }
    // Bedeni yerleştir
    const D = this.yon > 0 ? 0 : PI;
    this.don += (D - this.don) * (1 - Math.exp(-dt * 6));
    this.takla *= Math.exp(-dt * 5);
    const e = d.delik ? -PI / 2.3 : suda ? kis(-this.vy / 300, -0.8, 0.8) : Math.sin(this.faz * 0.4) * 0.5;
    this.egim += (e - this.egim) * (1 - Math.exp(-dt * 5));
    const { g, u, yan, agiz, goz } = this.m;
    g.position.set(this.x, -this.y, 0);
    g.rotation.set(
      suda ? Math.sin(this.sersem * 9 + this.faz * 0.3) * this.sersem * 0.5 : 1.2 * Math.cos(this.faz * 0.2),
      this.don + (suda ? Math.sin(this.faz * 0.12) * 0.12 : 0),
      this.egim + Math.sin(this.faz * 0.5) * this.sersem * 0.35,
    );
    g.scale.setScalar(L);
    u.uFaz.value = this.faz;
    u.uGuc.value = kis(0.45 + s / 260, 0.45, 1.25);
    yan.forEach((y, i) => {
      y.rotation.y = (i ? -1 : 1) * (0.55 + Math.sin(this.faz * 0.7 + i) * 0.4);
    });
    this.agiz = Math.max(0, this.agiz - dt * 3);
    agiz.scale.setScalar(1 + 0.18 * Math.sin(this.faz * 0.35) + this.agiz * 0.9);
    goz.forEach((q) => {
      q.rotation.z = this.sersem > 0.25 ? this.faz * 1.5 : 0;
      q.scale.setScalar(1 + Math.min(0.3, this.sersem * 0.25));
    });
    return { suda, bx };
  }
}
