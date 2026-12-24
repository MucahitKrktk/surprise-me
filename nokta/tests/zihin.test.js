import test from 'node:test';
import assert from 'node:assert/strict';
import { Zihin, hesapla, sade, agiz } from '../src/nokta/zihin.js';
import { ONERILER, ONERI_SAYFA } from '../src/nokta/bilgi.js';

const z = () => new Zihin({ rastgele: () => 0.42 });
const sor = (s, dunya = 2) => z().yanitla(s, { dunya });

test('Türkçe harfler ve ekler sadeleşir', () => {
  assert.equal(sade('ÇİÇEĞİN Işığı!'), 'cicegin isigi');
});

test('dünyalara götürür', () => {
  const b = {
    'beni denize götür': 1,
    'kara deliğe gidelim': 0,
    'şehre git': 4,
    'Atoma götür': 6,
    'ayçiçeğine götür': 3,
    'başa dön': -1,
    'okyanusa ışınla': 1,
  };
  for (const [s, d] of Object.entries(b)) {
    assert.deepEqual(sor(s).eylem, { tur: 'git', dunya: d }, s);
  }
});

test('soruları doğru bilgiye bağlar', () => {
  const b = {
    'olay ufku nedir?': /sınır/,
    'fener balığı neden parlıyor': /bakteri/,
    'galatayı kim yaptı': /1348/,
    'altın açı ne': /137,5/,
    'sophie germain kim': /LeBlanc/,
    'atom neden boş': /boş/i,
    'düşersem ne olur?': /spagetti/i,
    'neden 17': /17/,
    'uzayda ses var mı': /sessiz/,
    'fibonaci ne': /34, 55/,
    'lale nereli': /Hollanda/,
    'en derin yer neresi': /10\.935/,
    'neden iki renk': /dithering/,
  };

  for (const [s, r] of Object.entries(b)) {
    assert.match(sor(s).metin, r, s);
  }
});

test('her hazır öneri gerçekten bir karşılık bulur', () => {
  const bos =
    /Anladığımı söylesem|nereye bağlayacağımı|virgül olarak bekliyorum|Bunu bilmiyorum|Cevabı bende yok|O kadarını bilmem/i;
  [...ONERILER, ONERI_SAYFA].forEach((l, i) =>
    l.forEach((s) => assert.doesNotMatch(sor(s, i < 7 ? i : -1).metin, bos, s)),
  );
});

test('adı hatırlar', () => {
  const a = z();
  a.yanitla('benim adım ayşe', { dunya: -1 });
  assert.match(a.yanitla('adım ne?', { dunya: -1 }).metin, /Ayşe/);
});

test('dört işlem, işlem önceliği ve sıfıra bölme', () => {
  assert.equal(hesapla('3 + 4 * 2'), 11);
  assert.equal(hesapla('10 / 4'), 2.5);
  assert.equal(hesapla('merhaba'), null);
  assert.match(sor('5/0').metin, /delik/);
});

test('sayı oyunu bitebilir', () => {
  const a = z();
  a.yanitla('oyun oynayalım', { dunya: 0 });
  assert.match(a.yanitla('1', { dunya: 0 }).metin, /büyük/);
  assert.match(a.yanitla('22', { dunya: 0 }).metin, /Bildin/);
  assert.equal(a.oyun, null);
});

test('her dünyada ağzı değişir, bilgi cümleleri bozulmaz', () => {
  assert.equal(agiz('Tamam.', 4), 'TAMAM.');
  assert.match(sor('selam', 0).metin, /([aeıioöuü])\1{3}/);
  assert.match(sor('olay ufku', 4).metin, /Dönüşü olmayan/);
});
