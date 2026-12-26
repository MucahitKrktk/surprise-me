// Soğan'ın cevapları
import test from 'node:test';
import assert from 'node:assert/strict';
import { CICEKLER, bahceYaz, cevap } from '../src/sogan/beyin.js';
import { DUNYALAR, evre, GUN } from '../src/hesap.js';

test('her çiçeği tanır ve doğru hüküm verir', () => {
  for (const [ad, kok, evet] of CICEKLER) {
    for (const k of kok) {
      const c = cevap(`${k} zambak mı?`);
      assert.equal(c.evet, evet, `${ad}: ${k} -> ${c.yazi}`);
    }
  }
});

test('uzun ad kısa adı yener', () => {
  assert.match(cevap('ters lale zambak mı').yazi, /^Ters lale/);
  assert.match(cevap('peru zambağı').yazi, /^Alstromerya zambak değil/);
});

test('kedi sorusunda her zaman veteriner der', () => {
  for (const s of [
    'kedim zambak yedi',
    'Kedi için zararlı mı?',
    'gün güzeli kediye zararlı mı',
    'zehirli misin',
  ]) {
    assert.match(cevap(s).yazi, /veteriner/, s);
  }
});

test('istenen dünyaya götürür', () => {
  const g = (s) => DUNYALAR[cevap(s).git]?.id;
  assert.deepEqual(
    [
      'Geceye götür',
      'müge’ye götür',
      'toprağa götür',
      'beni polene götür',
      'DNA’ya git',
      'süte götür',
      'başa dön',
      'göletine götür',
    ].map(g),
    ['gece', 'muge', 'sogan', 'polen', 'yazi', 'sut', 'nilufer', 'nilufer'],
  );
});

test('gündelik sorular', () => {
  assert.match(cevap('Yenir misin?').yazi, /Yemeklik değilim/);
  assert.match(cevap('Ne zaman dikilir?').yazi, /Güzün dik/);
  assert.match(cevap('leke nasıl çıkar').yazi, /Ovma/);
  assert.match(cevap('').yazi, /Topraktan/);
  assert.match(cevap('kadife zambak mı').yazi, /tanımıyorum/);
  assert.equal(cevap('güle güle').git, undefined);
});

test('her evrenin sözü var', () => {
  for (const g of [0, 2, 5, 8, 20]) {
    assert.ok(bahceYaz(evre(0, g * GUN)).length > 5);
  }
});
