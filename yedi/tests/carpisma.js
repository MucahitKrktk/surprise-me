// Kamera yolunu yapının gerçek üçgenlerine karşı ölçer
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { readFileSync } from 'node:fs';

import { UZ, SIRA, yolKur } from '../src/rota.js';

// Ağaç türlerinin tepe yüksekliği ve taç yarıçapı (boy=1)
const TAC = {
  orman: [10.4, 4.2],
  uzak: [9, 3.4],
  fistik: [15.6, 5.6],
  servi: [12.8, 1.1],
  bodurservi: [5, 0.8],
  uzakson: [6.5, 2.3],
  calison: [1.7, 1.1],
  cali: [1.7, 1.1],
  sonbahar: [6.3, 2.1],
  cam: [7.3, 2.1],
};

export function oku(ad) {
  const f = readFileSync(new URL(`../public/yapi/${ad}.bin`, import.meta.url));
  const b = f.buffer.slice(f.byteOffset, f.byteOffset + f.length);
  const n = new Uint32Array(b, 0, 1)[0];
  const j = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)));
  const o = 4 + n;
  const pos = [];
  const idx = [];
  const kim = [];

  for (const m of j.m) {
    const P = new Uint16Array(b, o + m.P, m.n * 4);
    const I = new Uint32Array(b, o + m.I, m.i);
    const t = pos.length / 3;
    for (let i = 0; i < m.n; i++) {
      for (let k = 0; k < 3; k++) {
        pos.push(m.mn[k] + (P[i * 4 + k] / 65535) * m.s[k]);
      }
    }
    for (const q of I) {
      idx.push(q + t);
    }
    kim.push([idx.length / 3, `${m.mat}|${m.grup}`]);
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1));
  const agac = j.agac.map((a) => [a.tur, new Float32Array(b, o + a.o, a.n * 5)]);
  return { j, bvh: new MeshBVH(g, { maxLeafSize: 8, indirect: true }), kim, agac };
}

// Döner: [{u, ne, uzak}] — kameranın `pay` metreden yakın geçtiği ya da bir yüzeyi deldiği anlar
export function denetle(ad, pay = 0.35, adim = 0.01) {
  const { j, bvh, kim, agac } = oku(ad);
  const i = SIRA.indexOf(ad);
  const yol = yolKur(ad, j.ek);
  const l = [];
  const v = new THREE.Vector3();
  const o = new THREE.Vector3();
  const ray = new THREE.Ray();
  const h = {};
  const adi = (f) => kim.find(([s]) => f < s)?.[1];
  const uc = j.ek.cikis ? UZ[i] - 0.045 : UZ[i];
  const k = j.ek.cikis;
  const gecti = (q) => k && (q.x - k.p[0]) * k.y[0] + (q.z - k.p[2]) * k.y[1] > -0.06; // kapı düzleminin ötesi: orada artık öbür dünya çiziliyor

  for (let u = 0, ilk = true; u <= uc; u += adim) {
    v.set(...yol.at(u).p);
    bvh.closestPointToPoint(v, h);

    if (!ilk) {
      const d = o.distanceTo(v);
      ray.origin.copy(o);
      ray.direction
        .copy(v)
        .sub(o)
        .divideScalar(d || 1);
      const q = d && bvh.raycastFirst(ray, THREE.DoubleSide);
      if (q && q.distance < d && !gecti(q.point)) {
        l.push({ u: +u.toFixed(2), ne: 'DELDİ ' + adi(q.faceIndex), uzak: 0 });
      }
    }

    if (h.distance < pay && !gecti(h.point)) {
      l.push({ u: +u.toFixed(2), ne: adi(h.faceIndex), uzak: +h.distance.toFixed(2) });
    }

    for (const [t, a] of agac) {
      if (t.startsWith('bina')) continue;

      for (let k = 0; k < a.length; k += 5) {
        const dy = v.y - a[k + 1];
        const b = a[k + 3];
        const [ty, tr] = TAC[t] ?? [8, 3];
        if (dy < -0.5 || dy > ty * b + 0.3) continue;
        const dx = Math.hypot(v.x - a[k], v.z - a[k + 2]);
        if (dx < tr * b + 0.4) {
          l.push({
            u: +u.toFixed(2),
            ne: `ağaç ${t} boy ${b.toFixed(1)} dy ${dy.toFixed(0)}`,
            uzak: +dx.toFixed(1),
          });
        }
      }
    }

    for (const q of j.insan ?? []) {
      const dx = Math.hypot(v.x - q[0], v.z - q[2]);
      if (dx < 0.7 && Math.abs(v.y - q[1] - 0.9) < 1.3) {
        l.push({ u: +u.toFixed(2), ne: 'insan', uzak: +dx.toFixed(2) });
      }
    }
    o.copy(v);
    ilk = false;
  }

  return l;
}
