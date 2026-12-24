import test from 'node:test';
import assert from 'node:assert/strict';
import { katYaz, kacKat, metre, uzunluk, ISIK_YILI } from '../src/olcu.js';
import { DUNYALAR, bul, hedef, katAt, rotaKur } from '../src/rota.js';
import { katla, katPlani } from '../src/kagit.js';

test('kalınlıklar metinlerde yazdığı gibi', () => {
  const beklenen = {
    0: '0,1 mm',
    7: '1,28 cm',
    14: '1,64 m',
    16: '6,55 m',
    23: '839 m',
    27: '13,4 km',
    30: '107 km',
    32: '429 km',
    42: '439.805 km',
    51: '225 milyon km',
    83: '102 bin ışık yılı',
    103: '107 milyar ışık yılı',
  };
  for (const [n, yazi] of Object.entries(beklenen)) {
    assert.equal(katYaz(+n), yazi);
  }
  assert.equal(uzunluk(1), '1 m');
});

test('eşikler: her iddia bir önceki katta yanlış, o katta doğru', () => {
  assert.equal(kacKat(5.5), 16); // zürafa
  assert.equal(kacKat(828), 23); // Burj Khalifa
  assert.equal(kacKat(8849), 27); // Everest
  assert.equal(kacKat(100e3), 30); // uzayın sınırı
  assert.equal(kacKat(384400e3), 42); // Ay
  assert.equal(kacKat(149.6e9), 51); // Güneş
  assert.equal(kacKat(100e3 * ISIK_YILI), 83); // Samanyolu
  assert.equal(kacKat(93e9 * ISIK_YILI), 103); // gözlenebilir evren
});

test('katlanan yaprak: her nokta paketin içinde, yığın 2^n kat kalın, hedef en üstte', () => {
  for (const [en, boy] of [
    [37.3, 21],
    [9.7, 21],
  ]) {
    const t = 0.01;
    const h = [en * 0.21, -1.3];
    const { plan, paket } = katPlani(en, boy, 7, h);
    const pi = plan.map(() => Math.PI);
    const pay = 2 ** 7 * t * 2;
    let ust = 0;
    for (let i = 0; i <= 80; i++) {
      for (let j = 0; j <= 60; j++) {
        const p = katla([(i / 80 - 0.5) * en, (j / 60 - 0.5) * boy], plan, pi, t);
        assert.ok(p[0] > paket[0][0] - pay && p[0] < paket[0][1] + pay);
        assert.ok(p[1] > paket[1][0] - pay && p[1] < paket[1][1] + pay);
        assert.ok(p[2] > 0 && p[2] < 2 ** 7 * t);
        ust = Math.max(ust, p[2]);
      }
    }
    assert.ok(ust > 2 ** 7 * t - 1.01 * t);
    assert.ok(Math.abs(katla(h, plan, pi, t)[2] - (2 ** 7 * t - t / 2)) < 1e-9);
    assert.deepEqual(katla([1, 2], plan, [], t), [1, 2, t / 2]);
  }
});

test('yolculuk kesintisiz: kat sayısı sona kadar hiç azalmaz, sonda sıfıra açılır', () => {
  const r = rotaKur();
  const son = hedef(r, DUNYALAR.length - 1, 0);
  let once = -1;
  for (let u = 0; u < son; u += 0.02) {
    const n = katAt(bul(r, u));
    assert.ok(n >= once - 1e-9, `${u}: ${once} -> ${n}`);
    once = n;
  }
  assert.ok(once > 102.5);
  assert.equal(katAt(bul(r, r.toplam)), 0);
  assert.ok(metre(103) > 93e9 * ISIK_YILI);
});
