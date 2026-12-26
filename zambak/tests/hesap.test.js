// Yolculuğun planı ve dikilen soğanın takvimi
import test from 'node:test';
import assert from 'node:assert/strict';
import { DUNYALAR, GUN, KAPI, bul, evre, hedef, rotaKur } from '../src/hesap.js';

const rota = rotaKur();

test('yol kesintisiz: her parça öncekinin bittiği yerde başlar', () => {
  rota.parca.reduce((son, q) => (assert.equal(q.bas, son), q.son), 0);
  const boy = DUNYALAR.reduce((t, d) => t + d.boy, 0) + KAPI * (DUNYALAR.length - 1);
  assert.ok(Math.abs(rota.toplam - boy) < 1e-9);
});

test('bul: dünyada tek, geçişte iki dünya görünür', () => {
  DUNYALAR.forEach((_, i) => {
    const y = bul(rota, hedef(rota, i, 0.5));
    assert.deepEqual([y.a, y.b, y.simdi], [i, null, i]);
    assert.ok(Math.abs(y.p - 0.5) < 1e-9);
  });
  const k = rota.parca.find((q) => q.tur === 'kapi' && q.i === 4);
  assert.deepEqual(
    [0.25, 0.75].map((m) => bul(rota, k.bas + KAPI * m).simdi),
    [3, 4],
  );
});

test('yolun dışına taşınca uçta kalır', () => {
  assert.equal(bul(rota, -5).a, 0);
  assert.equal(bul(rota, 1e6).a, DUNYALAR.length - 1);
});

test('diktiğin soğan gerçek günlerle büyür', () => {
  const ad = (g) => evre(0, g * GUN).ad;
  assert.deepEqual([0, 0.9, 1, 3.9, 4, 6, 13.9, 14].map(ad), [
    'soğan',
    'soğan',
    'filiz',
    'filiz',
    'tomurcuk',
    'çiçek',
    'çiçek',
    'uyku',
  ]);
  assert.equal(evre(5 * GUN, 0).gun, 0);
  assert.equal(evre(0, 20 * GUN).boy, 0);
});
