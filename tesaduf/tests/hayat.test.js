import test from 'node:test';
import assert from 'node:assert/strict';
import { PROGRAM, durum, GUN } from '../src/hayat.js';
import { SAKIN, KEDI, KESINTI, ZIL, KARSILAMA, DAIRE } from '../src/sakinler.js';
import { yer } from '../src/yer.js';
import { Roman } from '../src/roman.js';

test('programlar gece yarısından başlar ve sırayla ilerler', () => {
  for (const [k, l] of Object.entries(PROGRAM)) {
    assert.equal(l[0].t, 0, k);
    l.forEach((e, i) => {
      if (i) {
        assert.ok(e.t > l[i - 1].t, `${k} ${i}`);
      }
      assert.ok(e.soz.length > 5);
    });
  }
});

test('aynı anda aynı yerde iki kişi durmaz', () => {
  for (let t = 0; t < GUN; t += 5) {
    const dolu = new Map();
    for (const k of Object.keys(PROGRAM)) {
      const d = durum(k, t);
      if (!d.varis || d.tur === 'sokak') continue;
      for (const [b, o] of dolu) {
        assert.ok(Math.hypot(o.x - d.x, o.y + o.h - d.y - d.h, o.z - d.z) > 0.35, `${t} ${b} ${k}`);
      }
      dolu.set(k, d);
    }
  }
});

test('yürüyüş kopuk değil, yolun başı ve sonu yerinde', () => {
  for (const [k, l] of Object.entries(PROGRAM)) {
    for (const e of l) {
      const [a, b] = [e.yol.p[0], e.yol.p.at(-1)];
      assert.deepEqual(a, [e.once.yer.x, e.once.yer.y, e.once.yer.z], k);
      assert.deepEqual(b, [e.yer.x, e.yer.y, e.yer.z], k);
      e.yol.p.forEach((p, i) => {
        if (i) {
          assert.ok(Math.abs(p[1] - e.yol.p[i - 1][1]) <= 1.56, `${k} zıplıyor`);
        }
      });
    }
  }
});

test('kedi her daireye uğrar ve her dairede bir adı var', () => {
  const g = new Set(KEDI.gun.map(([, y]) => y.split(':')[0]).filter((d) => DAIRE[d]));
  assert.equal(g.size, 10);
  assert.equal(Object.keys(KEDI.adlar).length, 9);
});

test('tesadüfler tutuyor: piyano, iki bardak çay, merdivende buluşma', () => {
  const y = (k, s) => durum(k, s * 60);
  assert.equal(y('nermin', 17.3).poz, 'piyano');
  assert.equal(y('can', 17.3).poz, 'yerde');
  assert.ok(Math.abs(y('can', 17.3).x - y('nermin', 17.3).x) < 1 && y('can', 17.3).y > y('nermin', 17.3).y);
  assert.equal(y('sati', 16.4).daire, y('orhan', 16.4).daire);
  assert.ok(Math.hypot(y('mina', 18.6).x - y('yusuf', 18.6).x) < 0.8);
});

test('sözler var olan kişilere ait', () => {
  for (const [k] of KESINTI) {
    assert.ok(SAKIN[k] || k === 'kedi', k);
  }
  for (const [k] of KARSILAMA) {
    assert.ok(SAKIN[k], k);
  }
  for (const k of Object.keys(SAKIN)) {
    assert.ok(ZIL[k][0].length && ZIL[k][1].length, k);
  }
  assert.throws(() => yer('yok', '1'));
});

test('roman ziyaretçinin yaptıklarını yazar', () => {
  const r = new Roman({ dokunma: false });
  r.ekle('zil', { kim: 'Nermin Hanım', uyku: true }, 125);
  r.ekle('tasin', { ad: 'Deniz' }, 700);
  const s = r.metin(710).join(' ');
  assert.match(s, /Nermin Hanım/);
  assert.match(s, /Deniz/);
});
