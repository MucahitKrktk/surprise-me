// Tarık'ın kâğıdı: ziyaretçinin gerçekten yaptığı şeylerden yazılan roman.
import { yaz } from './hayat.js';

const sec = (l, n) => l[n % l.length];

export class Roman {
  constructor({ dokunma = false, gunler = null, ad = '' } = {}) {
    this.olay = [];
    this.dokunma = dokunma;
    this.gunler = gunler;
    this.ad = ad;
  }

  ekle(tur, v = {}, t = 0) {
    const s = this.olay.at(-1);
    if (s && s.tur === tur && ['sar', 'bak'].includes(tur) && s.v.kim === v.kim) {
      s.t = t;
      s.kez++;
      return;
    }
    this.olay.push({ tur, v, t, kez: 1 });
    if (this.olay.length > 60) {
      this.olay.splice(0, 1);
    }
  }

  cumle({ tur, v, t, kez }, i) {
    const s = yaz(t);

    switch (tur) {
      case 'geldi':
        return this.gunler === null
          ? `Saat ${s}. Biri apartmanın karşısında durdu. ${this.dokunma ? 'Elinde küçük, parlak bir cam tutuyordu, bizi onun içinden seyrediyordu.' : 'Bizi büyükçe bir pencereden seyrediyordu.'}`
          : `Saat ${s}. ${this.ad || 'O'} geri geldi. ${this.gunler < 1 ? 'Gideli çok olmamıştı.' : `${this.gunler} gündür yoktu.`}`;
      case 'sar':
        return sec(
          [
            'Zamanı eliyle çevirdi. Bizim burada kimse şaşırmadı, günler zaten böyle geçiyor.',
            'Saati yine oynattı. Bir yerde bir şey arıyor olmalı.',
            'Günü ileri geri sardı. Çorba iki kere pişti, kimse fark etmedi.',
          ],
          i,
        );
      case 'bak':
        return v.kim === 'Tarık'
          ? kez > 1
            ? 'Yine bana baktı.'
            : 'Sonra bana baktı. Başımı kaldırmadım. Fark ettiğimi fark etsin istemedim.'
          : v.kim === ''
            ? 'Boş daireye uzun uzun baktı.'
            : sec(
                [
                  `${s}. ${v.kim} için durdu. Bir pencereden içeri bakmanın sorumluluğu vardır, bunu bilip bilmediğini anlayamadım.`,
                  `Gözü bir kapıya daha takıldı: ${v.kim}.`,
                  `Sırada ${v.kim} vardı. Baktı, bir şey demedi. Biz de demedik.`,
                ],
                i,
              );
      case 'zil':
        return v.uyku
          ? `Saat ${s}. ${v.kim} uyurken zile bastı. Pişman olmadı.`
          : sec(
              [
                `Bir zile bastı: ${v.kim}. Söyleyecek bir şeyi yoktu, yine de bastı.`,
                `Bir zil sesi: ${v.kim}.`,
              ],
              i,
            );
      case 'salter':
        return 'Şalteri indirdi. Bunu kötülükten yapmadı. Karanlıkta ne olacağını merak etti, ben de ettim.';
      case 'kedi':
        return `Kedinin bir adını daha öğrendi: ${v.ad}. Doğru olanı soracak kimse yok.`;
      case 'tasin':
        return `${s}. Boş dairenin ziline bir ad yazıldı: ${v.ad}. Bunu planlamamıştım.`;
      case 'kediad':
        return `Kediye ${v.ad} dedi. Kedi baktı. Kabul etti sayılır.`;
      case 'oku':
        return kez > 0 && i > 0 ? 'Bu kâğıdı okudu. Şu an da okuyor.' : '';
      default:
        return '';
    }
  }

  metin(t) {
    const l = this.olay
      .slice(-9)
      .map((o, i) => this.cumle(o, i))
      .filter(Boolean);
    l.push(
      this.ad
        ? `Şimdi saat ${yaz(t)}. ${this.ad} bu satırı okuyor. Bir sonrakini henüz yazmadım, ne yapacağına bağlı.`
        : `Şimdi saat ${yaz(t)}. Bu satırı okuyor. Karşıdaki dairenin boş olduğunu ona nasıl söylesem?`,
    );
    return l;
  }
}
