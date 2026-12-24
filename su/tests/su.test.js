import test from 'node:test';
import assert from 'node:assert/strict';
import { Sivi } from '../src/akis.js';
import { bag, kiminUstune } from '../src/komsu.js';

const kur = (W = 480, H = 400, y = 200) => {
  const s = new Sivi(W, H, 12, 12000);
  s.doldur(y);
  return s;
};

const yurut = (s, n, gx = 0, gy = 2200) => {
  for (let i = 0; i < n; i++) {
    s.adim(1 / 60, gx, gy);
  }
};

test('dingin su yerinde durur ve eksilmez', () => {
  const s = kur();
  const n = s.n;
  yurut(s, 180);
  assert.equal(s.n, n);
  assert.ok(Math.abs(s.ortYuzey() - 200) < 16, `yüzey ${s.ortYuzey()}`);
  assert.ok(s.hareket() < 60, `kıpırtı ${s.hareket()}`);
});

test('pencere yarıya daralınca su iki kat yükselir', () => {
  const s = kur(480, 500, 180);
  const n = s.n;
  s.yeniBoyut(240, 500);
  yurut(s, 240);
  assert.equal(s.n, n);
  assert.ok(Math.abs(500 - s.ortYuzey() - 360) < 35, `boy ${500 - s.ortYuzey()}`);
});

test('fazla daralan pencere taşar, kalan su kabı aşmaz', () => {
  const s = kur(480, 300, 200);
  const n = s.n;
  s.yeniBoyut(200, 300);
  yurut(s, 300);
  assert.ok(s.n < n);
  const kap = (200 * 300) / s.alan;
  assert.ok(s.n < kap * 1.12 && s.n > kap * 0.8, `${s.n} / ${kap}`);
});

test('çalkalayınca yüzey eğilir', () => {
  const s = kur();
  yurut(s, 40, 1800);
  assert.ok(s.ortYuzey(400, 480) < s.ortYuzey(0, 80) - 40);
});

test('tıpa çekilince su delikten iner', () => {
  const s = kur();
  const n = s.n;
  s.delik = [380, 440];
  yurut(s, 120);
  assert.ok(s.n < n * 0.85, `${s.n}/${n}`);
});

test('yan yana iki pencerenin suyu eşitlenir, damla kaybolmaz', () => {
  const a = kur(360, 400, 260);
  const b = new Sivi(360, 400, 12, 12000);
  const n = a.n;

  for (let i = 0; i < 900; i++) {
    const fa = a.ortYuzey(260, 360);
    const fb = b.ortYuzey(0, 100);
    a.kapi.sag = fa < fb - 8 ? [0, 400] : null;
    b.kapi.sol = fb < fa - 8 ? [0, 400] : null;
    a.adim(1 / 60, 0, 2200);
    b.adim(1 / 60, 0, 2200);
    for (const [k, o] of [
      [a, b],
      [b, a],
    ]) {
      for (let j = 0; j < k.cikan.length; j += 4) {
        o.ekle(k === a ? 4 : 356, k.cikan[j + 1], k.cikan[j + 2], k.cikan[j + 3]);
      }
    }
  }

  assert.equal(a.n + b.n, n);
  assert.ok(Math.abs(a.ortYuzey() - b.ortYuzey()) < 30, `${a.ortYuzey()} ${b.ortYuzey()}`);
});

test('pencereler komşuluğu doğru görür', () => {
  const A = [100, 100, 800, 600];
  assert.equal(bag(A, [910, 100, 400, 600]).tur, 'sag');
  assert.equal(bag([910, 100, 400, 600], A).tur, 'sol');
  assert.equal(bag(A, [300, 300, 300, 300]).tur, 'ic');
  assert.equal(bag([300, 300, 300, 300], A), null);
  assert.equal(bag(A, [1200, 100, 400, 600]), null);
  assert.equal(bag(A, [910, 690, 400, 600]), null);
  assert.equal(bag(A, [700, 200, 600, 300]).tur, 'sag');
  assert.equal(kiminUstune(400, 90, [{ r: A }]).r, A);
  assert.equal(kiminUstune(50, 90, [{ r: A }]), null);
});
