// İtiraf: sitenin baştan beri gizlice yaptığı üç şey
import { kapakCiz } from './kapak.js';
import { yum, renkAdi } from '../renk.js';
import { cevre, olcek } from '../kayma.js';

const yuzde = (p) => Math.round((1 - olcek(p)) * 100);

export default {
  id: 'itiraf',
  ad: 'İtiraf',
  zemin: '#f3f1ea',
  canli: (k) => k.adim > 0 && k.ta < 1,
  ciz(k) {
    kapakCiz(k, k.adim > 1 ? 1 : k.adim ? yum(0, 0.6, k.ta) : 0);
  },

  adimlar: [
    { y: 'Baştan beri sana söylemediğim üç şey var. İlki bu kartta, yeniden oku.', d: [['Göster']] },
    {
      y: '“ÇOĞU” iki kez yazıyor. İlk ekranda da öyleydi.<small>Okurken harflere tek tek bakmazsın. Gözün bir sonraki satıra atlar, beynin beklediği cümleyi okur.</small>',
      d: [['İkincisi?']],
    },
    {
      y: (k) => {
        const a = renkAdi(cevre(0));
        const b = renkAdi(cevre(k.kayma));
        return k.kayma < 0.12
          ? `İkincisi kartın çevresi: başta ${a} rengiydi, sen gezdikçe yavaşça değişiyor. Hızlı geçtiğin için henüz az yol aldı.`
          : `Kartın çevresi başta ${a} rengiydi, şimdi ${b}. Sen kartlara bakarken yavaşça değişti.`;
      },
      d: (k) => [
        {
          surgu: ['Baş', 'Şimdi'],
          deger: 1,
          fn: (x) => {
            k.kaymaOnizle = k.kayma * x;
            k.veri.oyn = true;
          },
        },
        ['Üçüncüsü?'],
      ],
    },
    {
      y: (k) =>
        `Kart da küçüldü. Başladığımızdan beri her kenarı ${yuzde(k.kayma) < 1 ? 'yüzde birden az' : `yüzde ${yuzde(k.kayma)}`} kısaldı.<small>Çubuğu kaydırırsan ikisini birden görürsün. Tek bir adımda olsaydı hemen fark ederdin.</small>`,
      ilk: (k) => {
        k.kaymaOnizle = null;
      },
      d: (k) => [
        {
          surgu: ['Baş', 'Şimdi'],
          deger: 1,
          fn: (x) => {
            k.kaymaOnizle = k.kayma * x;
          },
        },
        ['Son kart'],
      ],
    },
  ],
};
