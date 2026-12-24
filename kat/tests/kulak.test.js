import test from 'node:test';
import assert from 'node:assert/strict';
import { BOYLAR, LAF, cevap } from '../src/kulak/beyin.js';
import { DUNYALAR } from '../src/rota.js';
import { kacKat, katYaz } from '../src/olcu.js';

const y = (s) => cevap(s).yazi;

test('kat sorusu: kalınlığı ve geçtiği şeyi söyler', () => {
  assert.equal(y('42 kat ne eder?'), '42 kat, 439.805 km eder. Ay’ın uzaklığından uzun.');
  assert.match(y('16'), /6,55 m eder\. Zürafadan uzun/);
  assert.match(y('0 kat'), /kalemden ince/);
  assert.match(y('500 kat'), /Evren 103/);
});

test('uzunluk sorusu: birimleri ve Türkçe sayıları anlar', () => {
  assert.match(y('1 m'), /14 kat/);
  assert.match(y('1.200 metre'), /24 kat/);
  assert.match(y('1,5 milyon km'), /44 kat/);
  assert.match(y('4 ışık yılı'), /69 kat/);
});

test('bilinen şeyler: ekli hâlleriyle de bulunur', () => {
  assert.match(y('Eyfel kaç kat?'), /Eyfel Kulesi’nden uzun olmak için 22/);
  assert.match(y('Ay’a kaç kat'), /42 kat/);
  assert.match(y('Samanyolu’nu geçmek'), /83 kat/);
  assert.match(y('Everest’e'), /27 kat/);
  for (const [m, , kok] of BOYLAR) {
    assert.match(
      y(`${kok[0]} kaç kat`),
      new RegExp(`${kacKat(m)} kat, ${katYaz(kacKat(m)).replace('.', '\\.')}`),
      kok[0],
    );
  }
  assert.doesNotMatch(y('hayat nasıl'), /Ay’ın/);
});

test('götür deyince dünyanın sırası döner', () => {
  const id = (s) => DUNYALAR[cevap(s).git]?.id;
  assert.equal(id('beni Ay’a götür'), 'ay');
  assert.equal(id('güneşe git'), 'gunes');
  assert.equal(id('şehre götür') ?? id('şehire götür'), 'sehir');
  assert.equal(id('en başa dön'), 'sayfa');
  assert.equal(id('evrene götür'), 'son');
});

test('sohbet: hazır cevaplar ve bilmediği şey', () => {
  assert.match(y('merhaba'), /Selam/);
  assert.match(y('neden 7?'), /128 yaprağı/);
  assert.match(y('rekor kaç kat'), /Gallivan/);
  assert.match(y('adın ne'), /Kulak/);
  assert.ok(y('') && y('qwerty'));
  assert.equal(LAF.length, DUNYALAR.length);
});
