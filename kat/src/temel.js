// Bütün dünyaların paylaştığı araçlar
import * as THREE from 'three';
import { yum } from './olcu.js';

export const GURULTU = /* glsl */ `
  float has2(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float gur(vec2 x) {
    vec2 i = floor(x), f = fract(x);
    f = f * f * (3. - 2. * f);
    return mix(mix(has2(i), has2(i + vec2(1, 0)), f.x), mix(has2(i + vec2(0, 1)), has2(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) {
    float a = .5, s = 0.;
    for (int i = 0; i < 5; i++) {
      s += a * gur(p);
      p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.1;
      a *= .5;
    }
    return s;
  }
`;

export const renk = (h) => new THREE.Color(h);

export function rastgele(tohum) {
  let a = tohum;
  return () => {
    a = (a * 16807) % 2147483647;
    return (a & 0xfffffff) / 0x10000000;
  };
}

export function tuval(w, h, ciz) {
  const t = document.createElement('canvas');
  t.width = Math.max(2, Math.round(w));
  t.height = Math.max(2, Math.round(h));
  ciz(t.getContext('2d'), t.width, t.height);
  return t;
}

export function doku(t, { tekrar = false } = {}) {
  const d = new THREE.CanvasTexture(t);
  d.colorSpace = THREE.SRGBColorSpace;
  d.anisotropy = 8;
  if (tekrar) {
    d.wrapS = d.wrapT = THREE.RepeatWrapping;
  }
  return d;
}

export class Dunya {
  constructor({ fov = 35, yakin = 0.1, uzak = 200, zemin = '#ffffff' } = {}) {
    this.sahne = new THREE.Scene();
    this.sahne.background = renk(zemin);
    this.kamera = new THREE.PerspectiveCamera(fov, 1, yakin, uzak);
    this.fov = fov;
    this.dar = 1;
    this.fare = new THREE.Vector2();
    this.isin = new THREE.Raycaster();
  }

  boyut(w, h) {
    this.w = w;
    this.h = h;
    this.en = w / h;
    // Dar ekranda sahne taşmasın diye görüş açısı genişler
    this.dar = Math.max(1, Math.min(1.9, 1.25 / this.en));
    this.kamera.aspect = this.en;
    this.kamera.fov = (2 * Math.atan(Math.tan((this.fov * Math.PI) / 360) * this.dar) * 180) / Math.PI;
    this.kamera.updateProjectionMatrix();
  }

  // s: {p, gir, cik, kat, t, dt, fare}
  kare() {}

  ciz(r, hedef) {
    r.setRenderTarget(hedef);
    r.render(this.sahne, this.kamera);
  }

  bak(x, y, z, hx, hy, hz) {
    this.kamera.position.set(x, y, z);
    this.kamera.lookAt(hx, hy, hz);
  }

  // Yazının olmadığı tarafa çekil: dx sağa, dy aşağı (ekranın oranı olarak)
  kaydir(dx, dy) {
    this.kamera.setViewOffset(this.w, this.h, -dx * this.w, -dy * this.h, this.w, this.h);
  }

  yerles(s, dx = 0.16, dy = 0.15, k = 1) {
    const dar = this.en < 0.9;
    this.kaydir(dar ? 0 : -s.yan * dx * k, dar ? dy * k : 0);
  }

  // Bir noktanın ekrandaki yeri (-1..1)
  ekran(v) {
    this.kamera.updateMatrixWorld();
    const q = v.clone().project(this.kamera);
    return [q.x, q.y];
  }

  // Katlanan paketin konacağı yer: kâğıt kulesinin tepesi
  inis() {
    if (!this.kule) {
      return [0, 0];
    }
    this.kule.grup.updateWorldMatrix(true, false);
    return this.ekran(new THREE.Vector3(0, this.kule.boy, 0).applyMatrix4(this.kule.grup.matrixWorld));
  }

  isinla(x, y) {
    this.isin.setFromCamera(this.fare.set(x, y), this.kamera);
    return this.isin;
  }
}

export function isikKur(
  sahne,
  { gun = '#fff4e0', gok = '#ffffff', yer = '#ffcc88', yon = [4, 8, 6], alan = 10, guc = 2.6, dolgu = 1.5 },
) {
  const g = new THREE.DirectionalLight(gun, guc);
  g.position.set(...yon);
  g.castShadow = true;
  g.shadow.mapSize.set(2048, 2048);
  Object.assign(g.shadow.camera, {
    left: -alan,
    right: alan,
    top: alan,
    bottom: -alan,
    near: 0.1,
    far: alan * 6,
  });
  g.shadow.radius = 5;
  g.shadow.normalBias = 0.02;
  sahne.add(g, g.target, new THREE.HemisphereLight(gok, yer, dolgu));
  return g;
}

export function kagitMat(o) {
  return new THREE.MeshStandardMaterial({ roughness: 1, side: THREE.DoubleSide, ...o });
}

// Kenarı makasla kesilmiş düz parça: ciz(c, w, h) saydam tuvale çizer
export function kesik(en, boy, ciz, { px = 512, renk: rk = '#ffffff', temel = false } = {}) {
  const map = doku(tuval((px * en) / Math.max(en, boy), (px * boy) / Math.max(en, boy), ciz));
  const o = { map, color: rk, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide };
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(en, boy).translate(0, boy / 2, 0),
    temel ? new THREE.MeshBasicMaterial(o) : kagitMat(o),
  );
  m.castShadow = m.receiveShadow = !temel;
  return m;
}

// Kâğıt yığını: katların kendisi. Her katta yanındaki eşi kalkıp üstüne devrilir.
let yigin;
function yiginDokusu() {
  yigin ??= tuval(64, 1024, (c, w, h) => {
    const r = rastgele(41);
    c.fillStyle = '#f7f2e8';
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) {
      const k = 0.1 + r() * 0.3;
      c.fillStyle = `rgba(92,72,58,${k})`;
      c.fillRect(0, y, w, 1 + (r() > 0.8 ? 1 : 0));
      c.fillStyle = `rgba(255,255,255,${r() * 0.7})`;
      c.fillRect(0, y + 2, w, 1);
    }
  });
  return yigin;
}

export const adimla = (kat) => {
  const i = Math.floor(kat + 1e-6);
  return { i, f: yum(0.3, 1, kat - i) };
};

export class Kule {
  constructor({ birim, en = 0.5, derin = en, cizgi = 3, renk: rk = '#ffffff' }) {
    this.birim = birim; // bir sahne biriminin kaç metre olduğu
    this.en = en;
    this.grup = new THREE.Group();
    this.parca = [0, 1].map(() => {
      const d = doku(yiginDokusu(), { tekrar: true });
      const yan = new THREE.MeshStandardMaterial({ map: d, color: rk, roughness: 0.95 });
      const ust = new THREE.MeshStandardMaterial({ color: rk, roughness: 0.95 });
      const g = new THREE.BoxGeometry(en, 1, derin);
      g.translate(0, 0.5, 0);
      const m = new THREE.Mesh(g, [yan, yan, ust, ust, yan, yan]);
      m.castShadow = m.receiveShadow = true;
      m.userData = { d, cizgi };
      return m;
    });
    this.mentese = new THREE.Group();
    this.mentese.add(this.parca[1]);
    this.grup.add(this.parca[0], this.mentese);
    this.boy = 0;
  }

  kur(kat) {
    const { i, f } = adimla(kat);
    const h = (1e-4 * 2 ** i) / this.birim;
    const [alt, ust] = this.parca;
    for (const m of this.parca) {
      m.scale.y = h;
      m.userData.d.repeat.y = Math.max(0.05, h * m.userData.cizgi * 0.12);
    }
    ust.visible = f > 0.001;
    // Eş yığın yana açılır, sonra üst köşeden devrilir
    const ac = yum(0, 0.25, f);
    const don = yum(0.2, 1, f);
    this.mentese.position.set(this.en / 2, h, 0);
    this.mentese.rotation.z = don * Math.PI;
    ust.position.set((this.en / 2) * ac, -h, 0);
    ust.scale.x = Math.max(0.001, ac);
    this.boy = h + (f > 0.98 ? h : 0);
    this.tepe = h * (1 + f);
  }
}
