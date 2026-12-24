import test from 'node:test';
import assert from 'node:assert/strict';
import { Zihin, sade, yerBul } from '../src/bot/zihin.js';
import { ONERI } from '../src/bot/bilgi.js';
import { SIRA } from '../src/rota.js';

const sor = (m, ad = 'petra') => new Zihin(() => 0).yanitla(m, { ad });
test('sade', () => assert.equal(sade('Çin Seddi’ne GÖTÜR!'), 'cin seddi ne gotur'));

test('yer bulma', () => {
  for (const [m, a] of [
    ['tac mahale götür', 'taj'],
    ['kolezyuma gidelim', 'kolezyum'],
    ['machu piçu', 'machu'],
    ['çin seddi', 'cin'],
    ['kurtarıcı isa', 'rio'],
    ['chichen itza', 'chichen'],
    ['hazne', 'petra'],
    ['hepsini yan yana', 'hepsi'],
  ]) {
    assert.equal(yerBul(sade(m).split(' ')), a, m);
  }
});

test('götür', () => {
  for (const [m, a] of [
    ['Tac Mahal’e götür', 'taj'],
    ['beni çin seddine götür', 'cin'],
    ['petraya gidelim', 'petra'],
    ['Hepsini yan yana götür', 'son'],
  ]) {
    assert.equal(sor(m).eylem?.git, a, m);
  }
});

test('oyunlar', () => {
  for (const [m, a] of [
    ['Mumları yak', 'petra'],
    ['Eksikleri tamamla', 'kolezyum'],
    ['Dumanı yak', 'cin'],
    ['Sisi çağır', 'machu'],
    ['Yılanı göster', 'chichen'],
    ['Dolunayı çıkar', 'taj'],
    ['Işıkları yak', 'rio'],
  ]) {
    assert.equal(sor(m, 'hepsi').eylem?.oyna, a, m);
  }

  assert.ok(sor('El çırp').eylem?.alkis);
  assert.ok(sor('gerçek güneşi göster').eylem?.simdi);
  assert.equal(sor('dur').eylem?.yuru, false);
});

test('sıralama', () => {
  assert.match(sor('hangisi en yüksek').metin, /^Tac Mahal: 73/);
  assert.match(sor('en eski hangisi').metin, /^En eskisi Petra/);
  assert.match(sor('en yeni hangisi').metin, /^En genci Kurtarıcı/);
  assert.match(sor('petra mı kolezyum mu daha yüksek').metin, /38,77.*48,5/);
});

test('bilgi, bulunduğu yere göre', () => {
  assert.match(sor('uzaydan görünüyor mu', 'cin').metin, /görünmüyor/);
  assert.match(sor('içinde ne var', 'rio').metin, /on iki kat/);
  assert.match(sor('içinde ne var', 'chichen').metin, /piramit/);
  assert.match(sor('içinde ne var', 'petra').metin, /oda/);
  assert.match(sor('kaç yaşında', 'taj').metin, /1632/);
  assert.match(sor('siyah tac mahal var mı', 'rio').metin, /Kazılarda/);
  assert.match(sor('ne kadar yüksek', 'kolezyum').metin, /48,5/);
});

test('hazır önerilerin hepsinin cevabı var', () => {
  for (const a of SIRA) {
    for (const m of ONERI[a]) {
      assert.doesNotMatch(sor(m, a).metin, /bilmiyorum|kapılarımın dışında/i, `${a}: ${m}`);
    }
  }
});

test('bilmediğini söylüyor', () => {
  for (const m of ['dolar kaç lira', 'en iyi lahmacun nerede', 'python nasıl öğrenilir']) {
    assert.match(sor(m).metin, /bilmiyorum|dışında/i, m);
  }
});
