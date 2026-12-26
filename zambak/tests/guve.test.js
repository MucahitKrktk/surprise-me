// Güve uçarken ne kendisi ne kanadı ne de kamera bir zambağın içinden geçmeli
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { Gece } from '../src/dunya/gece.js';
import { yaprakta } from '../src/cicek.js';

const g = new Gece();
g.boyut(1440, 900, 1440, 900);

// Her zambağın taç yapraklarından örnek noktalar
const nokta = g.yer.map(({ yer, olcek, egik, ac }) => {
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(...yer),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...egik)),
    new THREE.Vector3().setScalar(olcek),
  );
  const n = [];
  for (let y = 0; y < 6; y++) {
    for (let u = 0.04; u <= 1; u += 0.08) {
      for (const v of [-1, -0.5, 0, 0.5, 1]) {
        n.push(new THREE.Vector3(...yaprakta(u, v, ac, y % 2, (-y / 6) * Math.PI * 2)).applyMatrix4(m));
      }
    }
  }
  return n;
});

// Güvenin gövdesi ve kanatları; hortum çiçeğe girebilir, işi bu
const parca = [];
g.guve.traverse((o) => {
  if (o.isMesh && o !== g.hortum) {
    const P = o.geometry.attributes.position;
    for (let i = 0; i < P.count; i += 23) {
      parca.push([o, new THREE.Vector3().fromBufferAttribute(P, i)]);
    }
  }
});

function uc(yol, kare, dik = false) {
  g.boyut(dik ? 390 : 1440, 900, 1440, 900);
  Object.assign(g.k, { x: 0, y: 1.2, vx: 0, vy: 0 });
  let en = 9;
  let kam = 9;
  const v = new THREE.Vector3();
  for (let i = 0; i <= kare; i++) {
    const p = i / kare;
    const [x, y] = yol(p);
    g.kare({ p, gir: 1, cik: 0, t: i / 60, dt: 1 / 60, fare: { x, y }, fareVar: true, yan: -1 });
    if (i < 60) {
      continue;
    }
    g.guve.updateMatrixWorld(true);
    const G = g.guve.position;
    const yakin = nokta.filter((_, j) => Math.abs(g.yer[j].yer[2] - G.z) < 2);
    for (const [o, q] of parca) {
      o.localToWorld(v.copy(q));
      for (const n of yakin) {
        for (const w of n) {
          en = Math.min(en, v.distanceTo(w));
        }
      }
    }
    for (const n of nokta) {
      for (const w of n) {
        kam = Math.min(kam, w.distanceTo(g.kamera.position));
      }
    }
  }
  return [en, kam].map((q) => +q.toFixed(3));
}

const YOL = {
  orta: () => [0, 0],
  sol: () => [-1, -0.2],
  sağ: () => [1, -0.6],
  aşağı: () => [0.3, -1],
  yukarı: () => [-0.4, 1],
  zikzak: (p) => [Math.sin(p * 70), Math.cos(p * 43)],
};
for (const [ad, yol] of Object.entries(YOL)) {
  test(`güve çiçeklere değmez: ${ad}`, () => {
    const s = [uc(yol, 500), uc(yol, 130), uc(yol, 300, true)];
    for (const [en, kam] of s) {
      assert.ok(en > 0.06, `güve ile yaprak arası ${en}`);
      assert.ok(kam > 0.25, `kamera ile yaprak arası ${kam}`);
    }
  });
}
