import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { SIRA, UZ, BAS, TOPLAM, HIZ, GOZ, nerede, yolKur, gecisKur } from '../src/rota.js';
import { YAZI, OYUN, OLCU, KAPI } from '../src/metin.js';
import { yankiSure } from '../src/ses.js';

const ek = Object.fromEntries(
  SIRA.map((a) => {
    if (a === 'hepsi') return [a, {}];
    const b = readFileSync(new URL(`../public/yapi/${a}.bin`, import.meta.url));
    return [a, JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0))).ek];
  }),
);

const yol = Object.fromEntries(SIRA.map((a) => [a, yolKur(a, ek[a])]));
const yakin = (a, b, e) => a.forEach((x, i) => assert.ok(Math.abs(x - b[i]) < e, `${a} ≠ ${b}`));

test('altı kapı sırayla bağlı, kamera tam kapının ortasından geçiyor', () => {
  for (let i = 0; i < 6; i++) {
    const a = yol[SIRA[i]];
    const b = yol[SIRA[i + 1]];
    assert.ok(a.cikis && b.giris, SIRA[i]);
    const g = gecisKur(a.cikis, b.giris);
    for (const u of [-0.03, 0, 0.03]) {
      yakin(g.nokta(a.at(UZ[i] + u).p), b.at(u).p, u ? 0.03 : 1e-6);
    }
  }
});

test('kapıda bakış yönü ve görüş açısı da eşleşiyor', () => {
  for (let i = 0; i < 6; i++) {
    const A = yol[SIRA[i]];
    const B = yol[SIRA[i + 1]];
    const a = A.at(UZ[i]);
    const b = B.at(0);
    const g = gecisKur(A.cikis, B.giris);
    const d = a.yaw + g.aci - b.yaw;
    assert.ok(Math.abs(Math.sin(d)) < 1e-3 && Math.cos(d) > 0, SIRA[i]);
    assert.ok(Math.abs(a.f - b.f) < 0.01 && Math.abs(a.pit) < 1e-3);
  }
});

test('kamera kapıya hep ileri yürüyerek giriyor', () => {
  for (let i = 0; i < 6; i++) {
    const A = yol[SIRA[i]];
    const k = A.cikis;
    const uz = (u) => {
      const p = A.at(u).p;
      return (k.p[0] - p[0]) * k.y[0] + (k.p[2] - p[2]) * k.y[1];
    };
    let o = uz(UZ[i] - 1);
    for (let u = UZ[i] - 1; u <= UZ[i]; u += 0.02) {
      const x = uz(u);
      assert.ok(x <= o + 0.02 && x > -0.05, `${SIRA[i]} u=${u.toFixed(2)} ${o}→${x}`);
      o = x;
    }
    const son = A.at(UZ[i] - 0.2).p;
    const yan = Math.abs((son[0] - k.p[0]) * k.y[1] - (son[2] - k.p[2]) * k.y[0]);
    assert.ok(yan < k.w / 2 - 0.15 && GOZ < k.h, SIRA[i]);
  }
});

test('yol hiçbir yerde sıçramıyor', () => {
  for (let i = 0; i < 8; i++) {
    let o = yol[SIRA[i]].at(0).p;
    for (let u = 0.01; u <= UZ[i]; u += 0.01) {
      const p = yol[SIRA[i]].at(u).p;
      const d = Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2]);
      assert.ok(d < (i === 7 ? 8 : 4) && p.every(Number.isFinite), `${SIRA[i]} ${u}`);
      o = p;
    }
  }
});

test('kaydırma → dünya', () => {
  assert.deepEqual(nerede(0), [0, 0]);
  BAS.forEach((b, i) => assert.equal(nerede(b + 1e-6)[0], i));
  assert.equal(nerede(TOPLAM)[0], 7);
  assert.equal(HIZ, 7);
});

test('her yazı, oyun ve ölçü kendi dünyasının içinde; yazılar çakışmıyor', () => {
  SIRA.forEach((a, i) => {
    const y = YAZI[a];
    y.forEach((q, k) => {
      assert.ok(q.u[0] < q.u[1] && q.u[0] < UZ[i], a);
      if (k) {
        assert.ok(q.u[0] >= y[k - 1].u[1], a);
      }
      if (a !== 'hepsi') {
        assert.ok(q.u[1] <= UZ[i], a);
      }
    });
    if (OYUN[a]) {
      assert.ok(OYUN[a].u[1] < UZ[i], a);
    }
    for (const o of OLCU[a] ?? []) {
      assert.ok(o.u[1] < UZ[i], a);
    }
  });

  assert.deepEqual(
    KAPI.map((k) => k.ad),
    SIRA,
  );
});

test('ölçü çizgilerinin boyu yazdığı sayı kadar', () => {
  for (const o of Object.values(OLCU).flat()) {
    const L = Math.hypot(...o.a.map((x, i) => x - o.b[i]));
    const n = parseFloat(o.y.replace(',', '.'));
    assert.ok(Math.abs(L - n) / n < 0.01, `${o.y}: ${L}`);
  }
});

test('yankı: 91 basamak, gecikme aralıkları büyüyor (ses pesleşiyor)', () => {
  const g = yankiSure();
  assert.equal(g.length, 91);
  const d = g.slice(1).map((x, i) => x - g[i]);
  assert.ok(d.every((x) => x > 0) && d.at(-1) > d[0] * 1.2);
  assert.ok(1 / d[0] > 400 && 1 / d[0] < 1200, `${1 / d[0]} Hz`);
});
