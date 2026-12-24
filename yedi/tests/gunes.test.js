import test from 'node:test';
import assert from 'node:assert/strict';
import { gunes, yon } from '../src/motor/gok.js';

const der = Math.PI / 180;

test('güneş: ekinoks öğleni ekvatorda tepede, Roma’da 48°', () => {
  assert.ok(gunes(0, 0, 80, 12.12, 0).y / der > 87);
  const y = gunes(41.89, 12.49, 80, 12.3, 1).y / der;
  assert.ok(Math.abs(y - 48) < 1.5, y);
});

test('ekinoks ikindisinde El Castillo’nun kuzey yüzü gölgede, merdivenin batı yanı güneşte', () => {
  const L = yon(gunes(20.68, -88.57, 80, 16.95, -6), 21 * der);
  assert.ok(L.z < -0.2 && L.x > 0.7 && L.y > 0.2);
});
