import test from 'node:test';
import assert from 'node:assert/strict';
import { Zihin, rota, duraklar } from '../src/bot/zihin.js';
import { LEVHA } from '../src/metin.js';
import { ONERI } from '../src/bot/bilgi.js';

const z = () => new Zihin({ rastgele: () => 0.3 });
const c = (m, hat = 0) => z().yanitla(m, { hat });

test('bot: yol tarifi', () => {
  assert.deepEqual(rota('taksim', 'karakoy').hatlar, [4, 5]);
  assert.deepEqual(rota('besiktas', 'zincirlikuyu').hatlar, [0]);

  assert.deepEqual(duraklar('Taksim’den Eyüp’e nasıl giderim?'), ['taksim', 'eyupsultan teleferik']);
  assert.match(c('Taksim’den Karaköy’e nasıl giderim?').metin, /T2, F2.*1 aktarma/);
  assert.match(c('taksime nasil giderim', -1).metin, /Beşiktaş → Taksim: Otobüs, Metrobüs, Marmaray, M2/);
});

test('bot: gitme ve etkileşim', () => {
  assert.deepEqual(c('Galata köprüsüne götür').eylem, { tur: 'git', hat: 6, f: 0.45 });
  assert.equal(c('vapura geçelim').eylem.hat, 9);
  assert.equal(c('Metrobüse gidelim', 5).eylem.hat, 1);
  assert.equal(c('metroya gidelim').eylem.hat, 3);
  assert.deepEqual(c('çanı çal', 4).eylem, { tur: 'can' });
  assert.equal(c('simit at', 2).eylem.sonra, 'simit');
  assert.equal(c('başa dön', 5).eylem.hat, -1);
});

test('bot: bilgi, hafıza, sınav, bilmediğini uydurmaz', () => {
  assert.match(c('marmaray ne kadar derin').metin, /60 metre/);
  assert.match(c('Boji kim?').metin, /2021/);
  assert.match(c('neden tel yok', 7).metin, /T5/);
  assert.match(c('bilet kaç lira').metin, /bilmiyorum/);
  assert.match(c('neredeyiz', 9).metin, /Vapurdayız/);
  assert.match(c('kuantum nedir?').metin, /bilmiyorum|dışında|Bilsem/);

  const b = z();
  b.yanitla('Adım ayşe');
  assert.match(b.yanitla('adım ne?').metin, /Ayşe/);
  const s = z();
  s.yanitla('sınav yap');
  for (let i = 0; i < 2; i++) {
    assert.ok(s.sinav);
  }
  s.yanitla('11');
  s.yanitla('x');
  assert.match(s.yanitla('x').metin, /\/3/);
  assert.equal(s.sinav, null);
});

test('önerilen soruların hepsi cevap buluyor', () =>
  ONERI.forEach((l, hat) =>
    l.forEach((m) =>
      assert.doesNotMatch(
        c(m, hat).metin,
        /Uydurup seni yanlış|dışında kalıyor|Bilsem söylerdim|Tam anlamadım|bir kuş geçti/,
        m,
      ),
    ),
  ));

test('levhalar aynı anda görünmez', () => {
  for (let i = 1; i < LEVHA.length; i++) {
    if (LEVHA[i][0] === LEVHA[i - 1][0]) {
      assert.ok(LEVHA[i][1] > LEVHA[i - 1][2]);
    }
  }
});
