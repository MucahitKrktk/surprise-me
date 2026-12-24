import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Dil } from '../src/zihin/dil.js';
import { Goz, tarama } from '../src/zihin/goz.js';
import { Falci } from '../src/zihin/falci.js';

const M = new URL('../public/model/', import.meta.url);
const j = (f) => JSON.parse(fs.readFileSync(new URL(f, M)));
const bilgi = j('dil.json');

const yukle = (n) => {
  const b = fs.readFileSync(new URL(`dil${n}.bin`, M));
  const d = new Dil(bilgi);
  d.agirlik(Dil.coz(bilgi, b.buffer.slice(b.byteOffset, b.byteOffset + b.length)));
  return d;
};

const METIN = 'ben harfleri tek tek öğrendim.';

const kayip = (d, s = METIN) => {
  d.sifirla();
  let t = 0;
  let once = '\n';
  for (const h of [...s]) {
    t -= Math.log(d.olasilik(d.adim(d.no.get(once)), 1)[d.no.get(h)]);
    once = h;
  }
  return t / s.length;
};

test('eğitim ilerledikçe ağ Türkçeyi daha iyi tahmin eder', () => {
  const k = [0, 1, 3, bilgi.kayit.length - 1].map((n) => kayip(yukle(n)));
  for (let i = 1; i < k.length; i++) {
    assert.ok(k[i] < k[i - 1], k.join(' '));
  }
  assert.ok(k.at(-1) < 0.6, `son ${k.at(-1)}`);
});

test('dikkat ağırlıkları bire toplanır ve geleceğe bakmaz', () => {
  const o = yukle(bilgi.kayit.length - 1).dikkat('deniz uyuyor.');
  o.forEach((a, t) =>
    a.forEach((kat) =>
      kat.forEach((w) => {
        assert.equal(w.length, t + 1);
        assert.ok(Math.abs(w.reduce((x, y) => x + y) - 1) < 1e-4);
      }),
    ),
  );
});

test('ipler koptukça dil bozulur', () => {
  const d = yukle(bilgi.kayit.length - 1);
  const a = kayip(d);
  d.kopar(0.5);
  const b = kayip(d);
  d.kopar(0);
  assert.ok(b > a + 0.5, `${a} ${b}`);
  assert.equal(kayip(d), a);
});

test('göz, örnek çizimleri tanır ve kandırılabilir', () => {
  const g = new Goz(j('goz.json'));
  let dogru = 0;
  g.ornek.forEach((c, k) => {
    const p = g.bak(tarama(c))[4];
    if (p.indexOf(Math.max(...p)) === k) {
      dogru++;
    }
  });
  assert.ok(dogru >= 9, `${dogru}/10`);
  const x = tarama(g.ornek[1]);
  const y = g.kandir(x, 0);
  assert.ok(g.bak(y)[4][0] > 0.6);
  assert.ok(Math.max(...y.map((v, i) => Math.abs(v - x[i]))) <= 0.3201);
});

test('falcı alışkanlığı yakalar, yazı turayı yakalayamaz', () => {
  const f = new Falci();
  for (let i = 0; i < 60; i++) {
    f.oyna([0, 1, 1][i % 3]);
  }
  assert.ok(f.oran > 0.8, `${f.oran}`);
  let t = 0x9e3779b9;
  const z = () => {
    t ^= t << 13;
    t ^= t >>> 17;
    t ^= t << 5;
    return (t >>> 0) & 1024 ? 1 : 0;
  };
  const q = new Falci();
  for (let i = 0; i < 1200; i++) {
    q.oyna(z());
  }
  assert.ok(Math.abs(q.oran - 0.5) < 0.06, `${q.oran}`);
});
