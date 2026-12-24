import test from 'node:test';
import assert from 'node:assert/strict';
import { rotaKur, bul, omur, hedef, kapiGeometrisi } from '../src/yolculuk.js';

const rota = rotaKur([4, 5, 4]);

test('yol baştan sona kesintisiz', () => {
  for (let i = 1; i < rota.parcalar.length; i++) {
    assert.equal(rota.parcalar[i].bas, rota.parcalar[i - 1].son);
  }
  assert.equal(bul(rota, -5).tur, 'bas');
  assert.equal(bul(rota, 1e9).tur, 'son');
});

test('hedef, istenen dünyanın içine düşer', () => {
  for (let i = 0; i < 3; i++) {
    const y = bul(rota, hedef(rota, i));
    assert.equal(y.tur, 'dunya');
    assert.equal(y.dunya, i);
  }
  assert.equal(bul(rota, hedef(rota, 3)).dunya, 3);
});

test('dünya sırası hiç geri gitmez', () => {
  let once = -1;
  for (let u = 0; u < rota.toplam; u += 0.01) {
    const d = bul(rota, u).dunya;
    assert.ok(d >= once);
    once = d;
  }
});

test('ömür, gövdede p ve kapılarda gir/cik ilerletir', () => {
  const g = rota.parcalar.find((p) => p.tur === 'dunya' && p.i === 1);
  const o = omur(rota, 1, g.bas);
  assert.ok(o.p === 0 && o.cik === 0 && Math.abs(o.gir - 1) < 1e-9);
  assert.equal(omur(rota, 1, g.son).p, 1);
  assert.ok(omur(rota, 1, g.son + 0.5).cik > 0);
});

test('kapı noktada başlar, ekranı tamamen kaplayarak biter', () => {
  const k = { x: 0.3, y: -0.2, r: 0.02 };
  const a = kapiGeometrisi(k, 0, 1.6);
  assert.ok(Math.abs(a.x - 0.3) < 1e-9 && Math.abs(a.r - 0.02) < 1e-9);
  const z = kapiGeometrisi(k, 1, 1.6);
  assert.ok(Math.hypot(0.8, 0.5) < z.r);
  assert.equal(z.x, 0);
  assert.equal(z.icOlcek, 1);
});
