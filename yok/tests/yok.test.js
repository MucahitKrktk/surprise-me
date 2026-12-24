import test from 'node:test';
import assert from 'node:assert/strict';

import { lab, rgb, say, yesilMi, renkliMi, renkAdi, bin, kar } from '../src/renk.js';
import { hesapla, ortalama, ACI } from '../src/kor.js';
import { cevre, olcek, kaydir, HIZ } from '../src/kayma.js';

import { GRI, LILA } from '../src/sahne/yesil.js';
import { DIZI, TOP } from '../src/sahne/toplar.js';
import { cevir } from '../src/sahne/karpuz.js';
import { renk, BENEK, ADET } from '../src/sahne/halka.js';
import { SIRA, yerlesim } from '../src/sahne/resim.js';
import { DEGISIM, pay, vurdu } from '../src/sahne/oda.js';
import { SATIR } from '../src/sahne/kapak.js';
import { SAHNE } from '../src/sahne/hepsi.js';

const kr = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

test('renk uzayı gidip dönüyor', () => {
  for (const q of [
    [0, 0, 0],
    [255, 255, 255],
    [244, 209, 158],
    [12, 160, 90],
    [200, 30, 40],
  ]) {
    rgb(lab(q)).forEach((x, i) => assert.ok(Math.abs(x - q[i]) <= 1));
  }
});

test('sayım dürüst: yeşili ve renkliyi gerçekten yakalıyor', () => {
  const v = [10, 200, 10, 255, 90, 90, 90, 255, 200, 30, 30, 255];
  assert.equal(say(v, yesilMi), 1);
  assert.equal(say(v, renkliMi), 2);
  assert.equal(bin(1012648), '1.012.648');
  assert.equal(bin(0), '0');
});

test('pembe dairenin hiçbir tonu yeşil değil, parlaklığı zemine eşit', () => {
  const a = lab(GRI);
  const b = lab(LILA);
  for (let i = 0; i <= 200; i++) {
    const q = rgb([0, 1, 2].map((j) => kar(a[j], b[j], i / 200)));
    assert.ok(!yesilMi(...q));
  }
  assert.ok(Math.abs(a[0] - b[0]) < 0.02);
});

test('karpuzun görülen hâli gri, bakılan hâli ters renkte', () => {
  for (const h of ['#ee2a43', '#f6b51e', '#119c97', '#12602b']) {
    const [t, g] = cevir(kr(h));
    const A = lab(kr(h));
    const B = lab(t);
    assert.ok(g[0] === g[1] && g[1] === g[2]);
    assert.ok(A[1] * B[1] + A[2] * B[2] < 0, h);
  }
});

test('dokuz topun önünden hep iki farklı çizgi geçiyor, üç görünüş var', () => {
  assert.equal(DIZI.length, 9);
  assert.equal(new Set(DIZI.map(String)).size, 3);
  DIZI.forEach(([a, b]) => assert.notEqual(a, b));
  assert.equal(renkAdi(TOP), 'bej');
});

test('beneklerin rengi yalnız zamana bağlı, benekler eksiksiz', () => {
  assert.equal(renk.length, 2);
  assert.ok(renk(0.2, 3) !== renk(0.2, 3.3));
  assert.equal(BENEK.length, ADET);
});

test('duran resmin parlaklık sırası: siyah < lacivert < sarı < beyaz', () => {
  const L = SIRA.map((h) => lab(kr(h))[0]);
  assert.ok(L[0] < L[1] && L[1] < L[3] && L[3] < L[2]);
  assert.ok(yerlesim(1400, 720) && yerlesim(370, 560));
});

test('kör nokta: ortalama gözün basışları ortalama ölçüyü veriyor, bozuk ölçüm reddediliyor', () => {
  const o = ortalama(600);
  const v = 70;
  const g = 0.3 * v;
  const s = hesapla(o.m - o.w / 2 + g, o.m + o.w / 2 + g, v);
  assert.ok(Math.abs(s.m - 600) < 1e-6 && Math.abs(s.derece - 5.5) < 0.2 && ACI === 15.5);
  assert.equal(hesapla(300, 305, v), null);
  assert.equal(hesapla(100, 900, v), null);
});

test('odada dört değişim: baştan 0, sonda 1, her birine dokunulabiliyor', () => {
  assert.equal(DEGISIM.length, 4);
  DEGISIM.forEach((q, i) => {
    assert.equal(pay(i, 0), 0);
    assert.equal(pay(i, 1), 1);
  });

  assert.deepEqual(
    [
      [600, 670],
      [600, 420],
      [1005, 230],
      [150, 540],
      [500, 200],
    ].map((q) => vurdu(...q)),
    [0, 1, 2, 3, -1],
  );
});

test('çevre rengi fark edilmeyecek kadar yavaş, ama sonunda bambaşka', () => {
  assert.ok(Math.abs(kaydir(0, 1, 1) - HIZ) < 1e-12);
  const a = lab(cevre(0));
  const b = lab(cevre(HIZ));
  assert.ok(Math.hypot(...a.map((x, i) => x - b[i])) < 0.006);
  assert.equal(renkAdi(cevre(0)), 'hardal');
  assert.equal(renkAdi(cevre(1)), 'mavi');
  assert.ok(olcek(1) < 0.9 && olcek(0) === 1);
});

test('kapakta “ÇOĞU” satır sonunda ve satır başında', () => {
  assert.ok(SATIR[1].endsWith('ÇOĞU') && SATIR[2].startsWith('ÇOĞU'));
});

test('kartlar eksiksiz', () => {
  assert.equal(SAHNE.length, 10);
  assert.equal(new Set(SAHNE.map((s) => s.id)).size, 10);
  for (const s of SAHNE) {
    assert.ok(s.ad && s.zemin && s.ciz);
    s.adimlar.forEach((a, i) =>
      assert.ok(a.y && (a.oto || typeof a.d === 'function' || a.d.length), `${s.id}.${i}`),
    );
  }
});
