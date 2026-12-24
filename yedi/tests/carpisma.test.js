import test from 'node:test';
import assert from 'node:assert/strict';
import { denetle } from './carpisma.js';
import { SIRA } from '../src/rota.js';

for (const ad of SIRA.slice(0, 7)) {
  test(`${ad}: kamera taşın, ağacın, yolcunun içinden geçmiyor`, () => {
    assert.deepEqual(denetle(ad, 0.35), []);
  });
}
