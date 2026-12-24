// Bir harikanın dünyası: dosyadan yüklenen taşlar, ağaçlar, güneş ve gölgeler
import * as THREE from 'three';
import { gunes, yon, gunesRengi, lutHedef, lutCiz, LUTUV } from './gok.js';
import { malzeme, golgeMalzeme } from './malzeme.js';

const bos2 = () => {
  const t = new THREE.Data3DTexture(new Uint8Array([255]), 1, 1, 1);
  t.format = THREE.RedFormat;
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  return t;
};

const bos = () => {
  const t = new THREE.Data3DTexture(new Uint8Array([128, 230, 128, 242]), 1, 1, 1);
  t.needsUpdate = true;
  return t;
};

export class Dunya {
  constructor(motor, t) {
    // t: tanım (harita.js)
    this.t = t;
    this.motor = motor;
    this.sahne = new THREE.Scene();
    this.sahne.matrixWorldAutoUpdate = true;
    this.lut = lutHedef();
    this.ay = new THREE.Vector3(0, -1, 0);
    this.bulut = new THREE.Vector4(...(t.bulut ?? [0.45, 0.9, 0, 0]));
    this.saat = null;
    this.oda = new THREE.Vector3(1e9, 0, 0);
    this.hazir = false;
    const gz = (this.gz = motor.golgeler[(t.no ?? 0) % 2]);
    const v = (x) => ({ value: x });

    this.u = {
      uGun: v(new THREE.Vector3(0, 1, 0)),
      uGunR: v(new THREE.Vector3()),
      uSek: v(new THREE.Vector3(...(t.sekme ?? [0.4, 0.35, 0.3]))),
      uHmn: v(new THREE.Vector3()),
      uHmx: v(new THREE.Vector3(1, 1, 1)),
      uSisR: v(new THREE.Vector3(1, 1, 1)),
      uKes: v(new THREE.Vector4(0, 0, 0, 1)),
      uAyna: v(null),
      uAyM: v(new THREE.Matrix4()),
      uFen: v(new THREE.Vector4()),
      uFenR: v(new THREE.Vector4(0, 0, 0, 0)),
      uLut: v(this.lut.texture),
      uGur: v(motor.gur),
      uHac: v(bos()),
      uHac2: v(bos2()),
      uG0: v(gz.g0.depthTexture),
      uG1: v(gz.g1.depthTexture),
      uOf: v(new THREE.Vector4(0, 0, 0, 0)),
      uM0: v(new THREE.Matrix4()),
      uM1: v(new THREE.Matrix4()),
      uGt: v(new THREE.Vector3(0.1, 0.02, 0.0009)),
      uZ: v(0),
      uAdim: v(0.55),
      uGri: v(0),
      uSis: v(t.sis ?? 4e-5),
      uSisH: v(t.sisH ?? 0),
      uGece: v(0),
      uIslak: v(0),
      uBuyu: v(0),
    };

    this.gk = [
      new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
      new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    ];
    this.gizle = new Set();
  }

  async yukle(ad = this.t.ad) {
    const b = await fetch(`./yapi/${ad}.bin`).then((r) => {
      if (!r.ok) {
        throw new Error(ad);
      }
      return r.arrayBuffer();
    });
    this.kur(b);
    return this;
  }

  kur(b) {
    const n = new Uint32Array(b, 0, 1)[0];
    const j = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)));
    const o = 4 + n;
    this.ek = j.ek;
    this.kumeler = [];
    for (const m of j.m) {
      this.kumeler.push(this.kume(b, o, m));
    }

    if (j.h) {
      const N = j.h.n;
      const t = new THREE.Data3DTexture(new Uint8Array(b, o + j.h.o, N[0] * N[1] * N[2] * 4), ...N);
      t.format = THREE.RGBAFormat;
      t.minFilter = t.magFilter = THREE.LinearFilter;
      t.unpackAlignment = 4;
      t.needsUpdate = true;
      this.u.uHac.value = t;
      if (j.h.o2 !== undefined) {
        const t2 = new THREE.Data3DTexture(new Uint8Array(b, o + j.h.o2, N[0] * N[1] * N[2]), ...N);
        t2.format = THREE.RedFormat;
        t2.minFilter = t2.magFilter = THREE.LinearFilter;
        t2.unpackAlignment = 1;
        t2.needsUpdate = true;
        this.u.uHac2.value = t2;
      }
      this.u.uHmn.value.set(...j.h.mn);
      this.u.uHmx.value.set(...j.h.mx);
    }

    for (const a of j.agac) {
      this.t.agac?.(this, a.tur, new Float32Array(b, o + a.o, a.n * 5));
    }
    if (j.h) {
      this.u.uAdim.value = Math.min(1.5, Math.max(0.55, ((j.h.mx[0] - j.h.mn[0]) / j.h.n[0]) * 0.5));
    }
    this.insanlar = j.insan;
    this.t.kur?.(this);
    this.hazir = true;
  }

  kume(b, o, m) {
    const g = new THREE.BufferGeometry();
    const at = (T, y, k, n) => new THREE.BufferAttribute(new T(b, o + y, m.n * k), k, n);
    g.setAttribute('position', at(Uint16Array, m.P, 4, true));
    g.setAttribute('normal', at(Int8Array, m.N, 4, true));
    g.setAttribute('uvm', at(Int16Array, m.U, 2, true));
    g.setAttribute('renk', at(Uint8Array, m.C, 4, true));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(b, o + m.I, m.i), 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0.5, 0.5, 0.5), 0.87);
    g.boundingBox = new THREE.Box3(new THREE.Vector3(), new THREE.Vector3(1, 1, 1));

    const mn = new THREE.Vector3(...m.mn);
    const s = new THREE.Vector3(...m.s);
    const e = this.t.malzeme?.[`${m.mat}|${m.grup}`] ?? this.t.malzeme?.[m.mat] ?? {};
    const x = new THREE.Mesh(
      g,
      malzeme(this.u, e.tur ?? m.mat, { mn, s, ...e, ozel: e.ozel && new THREE.Vector4(...e.ozel) }),
    );
    x.position.copy(mn);
    x.scale.copy(s);
    x.userData = { golge: golgeMalzeme(), grup: m.grup, mat: m.mat, golgesiz: e.golgesiz };
    x.name = `${m.mat}|${m.grup}`;
    x.matrixAutoUpdate = false;
    x.updateMatrix();
    if ((this.t.gizli ?? []).includes(m.grup)) {
      x.visible = false;
    }
    this.sahne.add(x);
    return x;
  }

  ornek(geo, mat, l, o = {}) {
    // l: [x,y,z,boy,dönüş]… beşli liste
    const g = new THREE.InstancedBufferGeometry();
    g.index = geo.index;
    for (const k in geo.attributes) {
      g.setAttribute(k, geo.attributes[k]);
    }
    const n = l.length / 5;
    const P = new Float32Array(n * 4);
    const R = new Float32Array(n * 2);
    let mn = new THREE.Vector3(1e9, 1e9, 1e9);
    let mx = mn.clone().negate();
    for (let i = 0; i < n; i++) {
      P.set(l.subarray ? l.subarray(i * 5, i * 5 + 4) : l.slice(i * 5, i * 5 + 4), i * 4);
      R[i * 2] = l[i * 5 + 4];
      R[i * 2 + 1] = ((Math.sin(i * 127.1) * 43758.5) % 1) * 0.5 + 0.5;
      const q = new THREE.Vector3(l[i * 5], l[i * 5 + 1], l[i * 5 + 2]);
      mn.min(q);
      mx.max(q);
    }
    g.setAttribute('oP', new THREE.InstancedBufferAttribute(P, 4));
    g.setAttribute('oR', new THREE.InstancedBufferAttribute(R, 2));
    g.instanceCount = n;
    const bs = new THREE.Sphere().setFromPoints([mn, mx]);
    bs.radius += 30;
    g.boundingSphere = bs;
    const m = new THREE.Mesh(g, mat);
    m.userData = {
      golge: o.golge ?? golgeMalzeme({ d: { ORNEK: 1 } }),
      golgesiz: o.golgesiz,
      grup: o.grup ?? 'agac',
    };
    this.sahne.add(m);
    return m;
  }

  gunAyar(saat, gun = this.t.gun) {
    if (this.saat === saat && this.gunu === gun) return;
    this.saat = saat;
    this.gunu = gun;
    const t = this.t;
    const g = gunes(t.enlem, t.boylam, gun, saat, t.dilim);
    const L = yon(g, t.kuzey);
    const sy = Math.sin(g.y);
    const gece = Math.min(1, Math.max(0, (-sy - 0.02) / 0.12));
    const R = gunesRengi(sy, t.toz ?? 1);
    this.ay.set(...(t.ay ?? [0.4, -1, 0.3])).normalize();
    this.u.uGece.value = gece;
    const D = gece > 0.35 && this.ay.y > 0 ? this.ay : L;
    this.u.uGun.value.copy(D);
    if (D === this.ay) {
      const k = (0.075 * (gece - 0.35)) / 0.65;
      this.u.uGunR.value.set(k * 0.8, k * 0.92, k * 1.15);
    } else {
      this.u.uGunR.value.set(...R);
    }
    lutCiz(this.motor.r, this.lut, {
      L,
      ay: gece > 0 ? this.ay : new THREE.Vector3(0, -1, 0),
      toz: t.toz ?? 1,
      yer: new THREE.Color(...(t.yer ?? [0.2, 0.17, 0.12])),
    });
    this.lut.texture.needsUpdate = false;
    this.golgeEski = true;
  }

  golgeCiz(k, merkez, R, derin) {
    // k: 0 geniş, 1 yakın
    // titremesin: doku adımına yuvarla
    const c = this.gk[k];
    const L = this.u.uGun.value;
    const h = k ? this.gz.g1 : this.gz.g0;
    const r = this.motor.r;
    c.left = c.bottom = -R;
    c.right = c.top = R;
    c.near = 0;
    c.far = derin * 2;
    c.up.set(Math.abs(L.y) > 0.98 ? 1 : 0, Math.abs(L.y) > 0.98 ? 0 : 1, 0);
    c.position.copy(merkez).addScaledVector(L, derin);
    c.lookAt(merkez);
    c.updateMatrixWorld();

    const ad = (2 * R) / h.width;
    const v = merkez.clone().applyMatrix4(c.matrixWorldInverse);
    const dx = v.x;
    const dy = v.y;
    const e = new THREE.Vector3().setFromMatrixColumn(c.matrixWorld, 0);
    const f = new THREE.Vector3().setFromMatrixColumn(c.matrixWorld, 1);
    const a = merkez.dot(e);
    const b = merkez.dot(f);
    c.position
      .addScaledVector(e, Math.round(a / ad) * ad - a)
      .addScaledVector(f, Math.round(b / ad) * ad - b);
    c.updateMatrixWorld();
    c.updateProjectionMatrix();
    this.u[k ? 'uM1' : 'uM0'].value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
    this.u.uGt.value[k ? 'y' : 'x'] = ad * 1.1;

    const eski = [];

    this.sahne.traverse((m) => {
      if (!m.isMesh) return;
      eski.push([m, m.material, m.visible]);
      if (!m.visible) return;
      if (m.userData.golgesiz || !m.userData.golge) {
        m.visible = false;
      } else {
        m.material = m.userData.golge;
      }
    });

    r.setRenderTarget(h);
    r.clear();
    r.render(this.sahne, c);
    for (const [m, a2, g] of eski) {
      m.material = a2;
      m.visible = g;
    }
  }

  kare(motor, kam, zaman) {
    this.u.uZ.value = zaman;
    const g = this.t.golge ?? { m: [0, 10, 0], r: 120, d: 300 };
    const son = this.gz.sahip === this;
    if (!son || this.golgeEski) {
      this.golgeCiz(0, new THREE.Vector3(...g.m), g.r, g.d);
      this.golgeEski = false;
      this.oda.set(1e9, 0, 0);
      this.gz.sahip = this;
    }
    const y = g.yr ?? 32;
    const f = new THREE.Vector3(0, 0, -1).applyQuaternion(kam.quaternion);
    const od = kam.position.clone().addScaledVector(f, y * 0.62);
    if (od.distanceTo(this.oda) > y * 0.12) {
      this.oda.copy(od);
      this.golgeCiz(1, od, y, g.d);
    }
  }

  // Başka dünyadan taş ödünç al: aynı geometri, bu dünyanın güneşi
  odunc(D, x, y, z, a, gruplar, mat) {
    const of = new THREE.Vector4(x, y, z, a);
    const u = {
      ...this.u,
      uHac: D.u.uHac,
      uHac2: D.u.uHac2,
      uHmn: D.u.uHmn,
      uHmx: D.u.uHmx,
      uAdim: D.u.uAdim,
      uOf: { value: of },
    };
    const R = new THREE.Matrix4().makeRotationY(a).setPosition(x, y, z);

    for (const m of D.kumeler) {
      const { grup, mat: ad } = m.userData;
      if (!gruplar.includes(grup) || (mat && !mat.includes(ad))) continue;
      const e = D.t.malzeme?.[`${ad}|${grup}`] ?? D.t.malzeme?.[ad] ?? {};
      const q = new THREE.Mesh(
        m.geometry,
        malzeme(u, e.tur ?? ad, {
          mn: m.position,
          s: m.scale,
          ...e,
          ozel: e.ozel && new THREE.Vector4(...e.ozel),
        }),
      );
      q.matrixAutoUpdate = false;
      q.matrix.copy(R).multiply(m.matrix);
      q.userData = { ...m.userData, dizi: D.t.ad, golgesiz: m.userData.golgesiz || ad === 'cayir' };
      this.sahne.add(q);
    }
  }

  zeminKur(r = 9000) {
    const g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    const n = g.attributes.position.count;
    g.setAttribute('uvm', new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2));
    g.setAttribute('renk', new THREE.Float32BufferAttribute(new Float32Array(n * 4).fill(0.5), 4));
    const m = new THREE.Mesh(g, malzeme(this.u, 'olcek', { d: { DUZ: 1 }, s: new THREE.Vector3(r, 1, r) }));
    m.scale.set(r, 1, r);
    m.userData = { golgesiz: true };
    this.sahne.add(m);
  }

  // Yolcular: ölçü için gerçek boyda insanlar
  insanEkle(I) {
    const g = I.kumeler;

    [0, 1, 2, 3].forEach((k) => {
      const l = [];
      (this.insanlar ?? []).forEach((q, i) => {
        if (i % 4 === k) {
          l.push(q[0], q[1], q[2], 0.96 + ((i * 37) % 10) * 0.011, q[3]);
        }
      });
      if (l.length) {
        this.canli(
          g.find((m) => m.userData.grup === 'k' + k),
          'insan',
          l,
        );
      }
    });

    if (this.ek.llama) {
      this.canli(
        g.find((m) => m.userData.mat === 'lama'),
        'lama',
        this.ek.llama.flatMap((q) => [q[0], q[1], q[2], 1, q[3]]),
      );
    }
  }

  canli(m, tur, l) {
    const g = m.geometry.clone();
    const p = g.attributes.position;
    const n = p.count;
    const P = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      P[i * 3] = p.getX(i) * m.scale.x + m.position.x;
      P[i * 3 + 1] = p.getY(i) * m.scale.y + m.position.y;
      P[i * 3 + 2] = p.getZ(i) * m.scale.z + m.position.z;
    }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    g.boundingSphere = null;
    return this.ornek(g, malzeme(this.u, tur, { d: { ORNEK: 1, DUZ: 1, YEREL: 1 } }), l, { grup: 'canli' });
  }

  // Sis öbekleri ve duman: kameraya dönük yumuşak kartlar. l: [x,y,z,boy,yoğunluk]…
  sisEkle(l, renk = [1, 1, 1], o = {}) {
    const n = l.length / 5;
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3),
    );
    g.setIndex([0, 1, 2, 0, 2, 3]);
    const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    const b = new THREE.InstancedBufferAttribute(new Float32Array(n), 1);
    for (let i = 0; i < n; i++) {
      a.setXYZW(i, l[i * 5], l[i * 5 + 1], l[i * 5 + 2], l[i * 5 + 3]);
      b.setX(i, l[i * 5 + 4]);
    }
    g.setAttribute('oP', a);
    g.setAttribute('oA', b);
    g.instanceCount = n;

    const m = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      transparent: true,
      depthWrite: false,
      uniforms: {
        ...this.u,
        uGuc: { value: o.guc ?? 1 },
        uTon: { value: new THREE.Vector3(...renk) },
        uYay: { value: o.yay ?? 0.55 },
        uBt: { value: this.motor.bt.texture },
      },
      vertexShader:
        'in vec4 oP; in float oA; out vec2 vK; flat out vec2 vO; out float vA; out vec3 vW; uniform float uYay; void main(){ vK=position.xy; vO=fract(oP.xz*.137+oP.w*.07)*7.; vA=oA; vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), u=normalize(mix(vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]),vec3(0.,1.,0.),.6)); vW=oP.xyz+(r*position.x+u*position.y*uYay)*oP.w; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }',
      fragmentShader: `
        precision highp float;
        precision highp sampler3D;
        in vec2 vK;
        flat in vec2 vO;
        in float vA;
        in vec3 vW;
        out vec4 o;
        uniform sampler2D uLut, uBt;
        uniform vec3 uGun, uGunR, uTon;
        uniform float uZ, uGuc;
        uniform vec4 uKes;
        ${LUTUV} void main() {
          if(dot(vec4(vW,1.),uKes)<0.) discard;
          float r=length(vK);
          float uz=length(vW-cameraPosition);
          vec2 q=vK*vec2(.10,.07)+vO*.143+uZ*vec2(.0011,.0004);
          float n=texture(uBt,q).r*.62+texture(uBt,q*2.9+.3).g*.26+texture(uBt,q*7.+.6).g*.12;
          float e=r+(n-.5)*1.5;
          float a=smoothstep(1.,.25,e)*smoothstep(1.,.8,r)*vA*uGuc*smoothstep(6.,90.,uz);
          if(a<.004) discard;
          vec3 V=normalize(vW-cameraPosition);
          vec3 g=textureLod(uLut,lutUv(vec3(0.,1.,0.)),5.).rgb*1.5+textureLod(uLut,lutUv(normalize(vec3(V.x,.08,V.z))),3.).rgb*.35;
          vec3 c=(g+uGunR*(.07+.10*(1.-n)+.12*pow(max(dot(V,uGun),0.),6.)))*uTon;
          o=vec4(c,min(a,.96));
        }
      `,
    });

    const x = new THREE.Mesh(g, m);
    x.frustumCulled = false;
    x.renderOrder = 5;
    x.userData = { golgesiz: true, grup: 'sis' };
    this.sahne.add(x);
    return x;
  }

  // Kapının arkasında görünen komşu dünya
  portalKur(k, doku) {
    const g = new THREE.PlaneGeometry(k.w, k.h).translate(0, k.h / 2, 0);

    const m = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        glslVersion: THREE.GLSL3,
        side: THREE.DoubleSide,
        vertexShader: 'void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader:
          'precision highp float; uniform sampler2D uT; uniform vec2 uS; uniform float uA; out vec4 o; void main(){ o=vec4(texture(uT,gl_FragCoord.xy/uS).rgb*uA,1.); }',
        uniforms: { uT: { value: doku }, uS: { value: new THREE.Vector2(1, 1) }, uA: { value: 0 } },
      }),
    );

    m.position.set(...k.p);
    m.rotation.y = Math.atan2(-k.y[0], -k.y[1]);
    m.userData = { golgesiz: true, grup: 'portal' };
    this.sahne.add(m);
    this.portal = m;
    return m;
  }
}
