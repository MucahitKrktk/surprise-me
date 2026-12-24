import test from 'node:test';
import assert from 'node:assert/strict';
import { DUNYALAR, TOPLAM, KAPAK, konum, yer, sureYaz } from '../src/yolculuk.js';
import { parcala, alan, BOY, geometriVerisi } from '../src/dunya/kirik.js';
import { retinal, bukul } from '../src/dunya/retinal.js';
import { Zihin } from '../src/bot/zihin.js';

test('yolculuk: her dünya sırayla, boşluksuz geçilir', () => {
  let son = -1;
  for (let y = 0; y <= TOPLAM; y += 0.01) {
    const { dunya, p } = konum(y);
    assert.ok(dunya === son || dunya === son + 1);
    assert.ok(p >= 0 && p <= 1);
    son = dunya;
  }
  assert.equal(son, DUNYALAR.length);
  assert.equal(konum(KAPAK).dunya, 0);
  DUNYALAR.forEach((_, i) => assert.equal(konum(yer(i)).dunya, i));
});

test('her dünya öncekinden kısa sürer', () =>
  DUNYALAR.slice(1).forEach((d, i) => assert.ok(d.sure < DUNYALAR[i].sure)));

test('süre, dünyanın kendi biriminde yazılır', () => {
  assert.deepEqual(sureYaz(0.03), ['30,0', 'milisaniye']);
  assert.deepEqual(sureYaz(5e-3, 1e-4), ['5.000', 'mikrosaniye']);
  assert.deepEqual(sureYaz(3e-8), ['30,0', 'nanosaniye']);
  assert.deepEqual(sureYaz(2e-13), ['200', 'femtosaniye']);
  assert.deepEqual(sureYaz(0, 1), ['0,00', 'saniye']);
});

test('cam parçaları nereden kırılırsa kırılsın bardağın tamamını kaplar', () => {
  for (const [a0, s0] of [
    [0, 0.3],
    [3.1, 1],
    [6.2, BOY - 0.1],
  ]) {
    const p = parcala({ a0, s0 });
    const t = p.reduce((s, x) => s + alan(x.kenar), 0);
    assert.ok(Math.abs(t - ((2 * Math.PI * BOY) / 0.4) * 0.4) < 1e-6);
    const g = geometriVerisi(p);
    assert.ok(g.konum.every(Number.isFinite) && g.normal.every(Number.isFinite));
  }
});

test('retinal: C20H28O, bükülünce bağ boyları değişmez, uçlar yaklaşır', () => {
  const m = retinal();
  const s = {};
  m.atom.forEach((a) => {
    s[a.e] = (s[a.e] ?? 0) + 1;
  });
  assert.deepEqual(s, { C: 20, O: 1, H: 28 });

  const u = (k, a, b) => Math.hypot(...k[a].map((q, i) => q - k[b][i]));
  const duz = bukul(m, 0);
  const cis = bukul(m, Math.PI);

  for (const [a, b] of m.bag) {
    assert.ok(Math.abs(u(duz, a, b) - u(cis, a, b)) < 1e-9);
  }
  const o = m.atom.findIndex((a) => a.e === 'O');
  assert.ok(u(cis, 0, o) < u(duz, 0, o) - 0.5);
  for (const k of [duz, cis]) {
    for (let i = 0; i < k.length; i++) {
      for (let j = 0; j < i; j++) {
        assert.ok(u(k, i, j) > 0.6, `${i}-${j} üst üste`);
      }
    }
  }
});

test('Şey: soruları doğru yere bağlar', () => {
  const z = new Zihin();
  const q = (s, d = -1) => z.yanitla(s, { dunya: d });

  assert.match(q('renkler neden karışmıyor?', 0).metin, /öd/i);
  assert.match(q('grace hopper kimdi').metin, /30 santim/);
  assert.match(q('cam sıvı mı?', 4).metin, /sıvı değil/);
  assert.match(q('mavi göz neden mavi').metin, /saçıl/);
  assert.match(q('Yıldırım kaç derece?', 3).metin, /30\.000/);

  assert.match(q('İlk kim gördü?', 2).metin, /Worthington/);
  assert.match(q('Neden karanlığı görmüyorum?', 1).metin, /beyn/);
  assert.match(q('Yıldızları geç mi görüyoruz?', 5).metin, /8 dakika/);
  assert.match(q('Havuç işe yarar mı?', 6).metin, /Havuç/);
  assert.match(q('Ne kadar uzakta?', 3).metin, /Üçe böl/);
  assert.match(q('…').metin, /bu benim/);

  assert.match(q('Bu taç nasıl oluşuyor?', 2).metin, /çukurlaş/);
  assert.match(q('Işık hızı kaç?', 5).metin, /299\.792\.458/);
  assert.match(q('Cam ne kadar hızlı çatlar?', 4).metin, /1\.500/);

  assert.deepEqual(q('beni süt damlasına götür').eylem, { tur: 'git', dunya: 2, sonra: undefined });
  assert.equal(q('foton yolla', 6).eylem.tur, 'foton');
  assert.equal(q('foton yolla', 0).eylem.sonra, 'foton');
  assert.equal(q('Bir daha düşür', 3).eylem.tur, 'dusur');
  assert.equal(q('Bir daha kır', 4).eylem.tur, 'kir');
  assert.equal(q('Göz kırp', 1).eylem.tur, 'kirp');
  assert.equal(q('Buradan sonra ne var?', 2).eylem.dunya, 3);

  assert.match(q('adım Elif').metin, /Elif/);
  assert.match(q('selam').metin, /./);
  assert.match(q('kuantum tost makinesi nedir?').metin, /./);
});

test('sayma oyunu gerçek süreyi ölçer', () => {
  let t = 0;
  const z = new Zihin({ simdi: () => t });
  z.yanitla('Sayma oyunu');
  t = 10200;
  assert.match(z.yanitla('bitti').metin, /^10,20 saniye\. İçinde saat/);
});
