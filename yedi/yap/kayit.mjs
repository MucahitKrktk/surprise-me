// Yapıyı sıkıştırıp dosyaya yazar, gökyüzü görünürlüğünü ışın izleyerek hacme döker
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { writeFileSync } from 'node:fs';
import { zar } from './ortak.mjs';

function sik(k) {
  // köşeleri nicele, aynı olanları birleştir
  const n = k.p.length / 3;
  const mn = [1e9, 1e9, 1e9];
  const mx = [-1e9, -1e9, -1e9];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < 3; j++) {
      mn[j] = Math.min(mn[j], k.p[i * 3 + j]);
      mx[j] = Math.max(mx[j], k.p[i * 3 + j]);
    }
  }
  const s = mx.map((q, j) => Math.max(1e-3, q - mn[j]));
  const h = new Map();
  const yer = new Uint32Array(n);
  const P = [];
  const N = [];
  const U = [];
  const C = [];
  let m = 0;
  const c8 = (x) => Math.max(0, Math.min(255, Math.round(x * 255)));

  for (let i = 0; i < n; i++) {
    const p = [0, 1, 2].map((j) => Math.round(((k.p[i * 3 + j] - mn[j]) / s[j]) * 65535));
    const q = [0, 1, 2].map((j) => Math.round(k.n[i * 3 + j] * 127));
    const u = [0, 1].map((j) => Math.max(-32767, Math.min(32767, Math.round(k.u[i * 2 + j] * 48))));
    const c = [0, 1, 2, 3].map((j) => c8(k.c[i * 4 + j]));
    const a = `${p},${q},${u},${c}`;
    let y = h.get(a);
    if (y === undefined) {
      h.set(a, (y = m++));
      P.push(...p, 0);
      N.push(...q, 0);
      U.push(...u);
      C.push(...c);
    }
    yer[i] = y;
  }

  const I = [];
  for (let i = 0; i < k.i.length; i += 3) {
    const a = yer[k.i[i]];
    const b = yer[k.i[i + 1]];
    const c = yer[k.i[i + 2]];
    if (a !== b && b !== c && a !== c) {
      I.push(a, b, c);
    }
  }

  return {
    n: m,
    mn,
    s,
    P: new Uint16Array(P),
    N: new Int8Array(N),
    U: new Int16Array(U),
    C: new Uint8Array(C),
    I: new Uint32Array(I),
  };
}

// Taşın içinden çıkan ağaçları at, yolcuları bastıkları yere oturt
export function ayikla(Y) {
  const bvh = (sec) => {
    const p = [];
    const i = [];

    for (const [ad, k] of Y.m) {
      if (!sec(...ad.split('|'))) continue;
      const t = p.length / 3;
      for (const x of k.p) {
        p.push(x);
      }
      for (const x of k.i) {
        i.push(x + t);
      }
    }

    if (!i.length) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(i), 1));
    return new MeshBVH(g, { maxLeafSize: 8 });
  };

  const v = new THREE.Vector3();
  const h = {};

  if (Y.agac?.length) {
    const tas = bvh((m, g) => (g === 'yapi' || g === 'kesit' || m === 'siva') && !/cayir|kum/.test(m));

    if (tas) {
      for (const a of Y.agac) {
        if (a.tur.startsWith('bina')) continue;
        const l = [];
        const c = a.tur.startsWith('cali');

        for (let i = 0; i < a.l.length; i += 5) {
          const [x, y, z, b] = a.l.slice(i, i + 4);
          const pay = c ? 0.85 * b + 0.15 : 0.55;
          if (
            (c ? [0.5, 1] : [1.2, 2.2, 3.2]).some((q) => {
              h.distance = 99;
              tas.closestPointToPoint(v.set(x, y + q * b, z), h, 0, pay);
              return h.distance < pay && Math.abs(h.point.y - v.y) < h.distance * 0.8;
            })
          )
            continue;
          l.push(...a.l.slice(i, i + 5));
        }

        a.l = l;
      }
    }
  }

  if (Y.insan?.length) {
    const yer = bvh(() => true);
    const r = new THREE.Ray(new THREE.Vector3(), new THREE.Vector3(0, -1, 0));
    for (const q of Y.insan) {
      r.origin.set(q[0], q[1] + 1.2, q[2]);
      const f = yer.raycastFirst(r, THREE.DoubleSide);
      if (f && f.distance < 2.4) {
        q[1] = f.point.y;
      }
    }
  }
}

export function hacim(Y, { mn, mx, h, isin = 48, at = () => false }) {
  // her noktadan göğe bak: x,y,z yönlü + ortalama görünürlük
  const pos = [];
  const idx = [];

  for (const [ad, k] of Y.m) {
    if (at(ad)) continue;
    const b = pos.length / 3;
    for (const q of k.p) {
      pos.push(q);
    }
    for (const q of k.i) {
      idx.push(q + b);
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1));
  const bvh = new MeshBVH(g, { maxLeafSize: 8 });
  const n = mx.map((q, i) => Math.max(2, Math.round((q - mn[i]) / h)));

  const D = [];
  for (let i = 0; i < isin; i++) {
    const y = 1 - ((i + 0.5) * 2) / isin;
    const r = Math.sqrt(1 - y * y);
    const a = i * 2.399963;
    D.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
  }

  const ust = D.filter((d) => d.y > 0.02);
  const alt = D.filter((d) => d.y <= 0.02);
  const NT = n[0] * n[1] * n[2];
  const VUR = new Int32Array(NT * isin);
  const O = new Uint8Array(n[0] * n[1] * n[2] * 4);
  const F = new Float32Array(O.length);
  const ok = new Uint8Array(O.length / 4);
  const F2 = new Float32Array(O.length / 4);
  const O2 = new Uint8Array(O.length / 4);
  const ray = new THREE.Ray();
  const r = zar(3);
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const A = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const p = g.attributes.position;
  const ix = g.index;

  for (let z = 0; z < n[2]; z++) {
    for (let y = 0; y < n[1]; y++) {
      for (let x = 0; x < n[0]; x++) {
        const c = x + n[0] * (y + n[1] * z);
        const o = new THREE.Vector3(
          mn[0] + ((x + 0.5) / n[0]) * (mx[0] - mn[0]),
          mn[1] + ((y + 0.5) / n[1]) * (mx[1] - mn[1]),
          mn[2] + ((z + 0.5) / n[2]) * (mx[2] - mn[2]),
        );
        let v = 0;
        let V = [0, 0, 0];
        let arka = 0;
        let vi = c * isin;
        const kay = (d, t) => {
          const q = [0, 1, 2].map((j) => {
            const e = ['x', 'y', 'z'][j];
            const w = (o[e] + d[e] * Math.max(0, t - h * 0.7) - mn[j]) / (mx[j] - mn[j]);
            return Math.floor(w * n[j]);
          });
          return q.every((w, j) => w >= 0 && w < n[j]) ? 1 + q[0] + n[0] * (q[1] + n[1] * q[2]) : 0;
        };
        for (const d of alt) {
          ray.origin.copy(o);
          ray.direction.copy(d);
          const q = bvh.raycastFirst(ray, THREE.DoubleSide);
          VUR[vi++] = q ? kay(d, q.distance) : 0;
        }

        for (const d of ust) {
          ray.origin.copy(o);
          ray.direction.copy(d);
          const q = bvh.raycastFirst(ray, THREE.DoubleSide);
          VUR[vi++] = q ? kay(d, q.distance) : -1;
          if (!q) {
            v++;
            V[0] += d.x;
            V[1] += d.y;
            V[2] += d.z;
            continue;
          }
          const f = q.faceIndex * 3;
          for (let j = 0; j < 3; j++) {
            A[j].fromBufferAttribute(p, ix.getX(f + j));
          }
          e1.subVectors(A[1], A[0]);
          e2.subVectors(A[2], A[0]);
          if (e1.cross(e2).dot(d) > 0) {
            arka++;
          }
        }

        F[c * 4] = V[0] / isin;
        F[c * 4 + 1] = V[1] / isin;
        F[c * 4 + 2] = V[2] / isin;
        F[c * 4 + 3] = v / isin;
        ok[c] = arka > ust.length * 0.4 || (v === 0 && arka > ust.length * 0.1) ? 0 : 1;
      }
    }
  }

  // Seken ışık: çarpılan yüzeylerin göğe açıklığı, üç tur yayılarak
  let SK = new Float32Array(NT).fill(0.5);

  for (let t = 0; t < 4; t++) {
    const Y2 = new Float32Array(NT);

    for (let c = 0; c < NT; c++) {
      let s = 0;
      let q = 0;

      for (let i = 0; i < isin; i++) {
        const w = VUR[c * isin + i];
        if (w < 0) continue;
        q++;
        if (w === 0) {
          s += 1;
          continue;
        }
        const g = Math.min(1, F[(w - 1) * 4 + 3] * 2);
        s += g + 0.62 * SK[w - 1] * (1 - g);
      }

      Y2[c] = q ? s / q : 1;
    }

    SK = Y2;
  }

  for (let c = 0; c < NT; c++) {
    F2[c] = SK[c];
  }

  for (let t = 0; t < 3; t++) {
    const e = ok.slice();
    const G = F.slice();
    const G2 = F2.slice();

    for (let z = 0; z < n[2]; z++) {
      for (let y = 0; y < n[1]; y++) {
        for (let x = 0; x < n[0]; x++) {
          const c = x + n[0] * (y + n[1] * z);
          if (e[c]) continue;
          let s = [0, 0, 0, 0];
          let s2 = 0;
          let q = 0;

          for (const [a, b, d] of [
            [1, 0, 0],
            [-1, 0, 0],
            [0, 1, 0],
            [0, -1, 0],
            [0, 0, 1],
            [0, 0, -1],
          ]) {
            const X = x + a;
            const W = y + b;
            const Z = z + d;
            if (X < 0 || W < 0 || Z < 0 || X >= n[0] || W >= n[1] || Z >= n[2]) continue;
            const m = X + n[0] * (W + n[1] * Z);
            if (!e[m]) continue;
            for (let j = 0; j < 4; j++) {
              s[j] += G[m * 4 + j];
            }
            s2 += G2[m];
            q++;
          }

          if (q) {
            for (let j = 0; j < 4; j++) {
              F[c * 4 + j] = s[j] / q;
            }
            F2[c] = s2 / q;
            ok[c] = 1;
          }
        }
      }
    }
  }

  for (let c = 0; c < ok.length; c++) {
    for (let j = 0; j < 3; j++) {
      O[c * 4 + j] = Math.max(0, Math.min(255, Math.round((F[c * 4 + j] * 1.6 + 0.5) * 255)));
    }
    O[c * 4 + 3] = Math.min(255, Math.round(F[c * 4 + 3] * 1.9 * 255));
  }
  for (let c = 0; c < NT; c++) {
    O2[c] = Math.max(0, Math.min(255, Math.round(F2[c] * 255)));
  }
  return { n, mn, mx, O, O2 };
}

export function yaz(Y, hc, yol) {
  const bas = { ad: Y.ad, m: [], agac: [], insan: Y.insan, ek: Y.ek };
  const par = [];
  let o = 0;

  const ek = (a) => {
    const b = new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
    const y = o;
    par.push(b);
    o += b.length;
    const d = (4 - (o % 4)) % 4;
    if (d) {
      par.push(new Uint8Array(d));
      o += d;
    }
    return y;
  };

  let T = 0;
  let V = 0;

  for (const [ad, k] of Y.m) {
    if (!k.i.length) continue;
    const q = sik(k);
    const [mat, grup] = ad.split('|');
    T += q.I.length / 3;
    V += q.n;

    bas.m.push({
      mat,
      grup: grup ?? '',
      n: q.n,
      i: q.I.length,
      mn: q.mn,
      s: q.s,
      P: ek(q.P),
      N: ek(q.N),
      U: ek(q.U),
      C: ek(q.C),
      I: ek(q.I),
    });
  }

  for (const a of Y.agac) {
    bas.agac.push({ tur: a.tur, n: a.l.length / 5, o: ek(new Float32Array(a.l)) });
  }
  if (hc) {
    bas.h = { n: hc.n, mn: hc.mn, mx: hc.mx, o: ek(hc.O), o2: ek(hc.O2) };
  }
  let js = Buffer.from(JSON.stringify(bas));
  while (js.length % 4) {
    js = Buffer.concat([js, Buffer.from(' ')]);
  }
  const b = Buffer.concat([Buffer.from(new Uint32Array([js.length]).buffer), js, ...par]);
  writeFileSync(yol, b);

  return `${Y.ad}: ${(T / 1e3).toFixed(0)}k üçgen, ${(V / 1e3).toFixed(0)}k köşe, ${(b.length / 1e6).toFixed(1)} MB, ağaç ${Y.agac.reduce((s, a) => s + a.l.length / 5, 0)}, malzeme ${[...Y.m.keys()].join(' ')}`;
}
