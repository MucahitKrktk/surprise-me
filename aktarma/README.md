# Aktarma

Beşiktaş durağından binip İstanbul'un ulaşım ağlarını tek plan çekimde gezen, kaydırmalı bir 3B yolculuk. Kamera hiç kesmez. Rota kapalı bir halkadır ve sonunda bir şeye dönüşür.

```bash
npm install
npm run dev -- --open
```

- `src/harita.js`: şehir planı, hatlar, zaman çizelgesi, kamera (çizimden bağımsız hesap)
- `src/sehir/`: zemin, deniz, kesitler, binalar, köprüler, anıtlar, trafik
- `src/arac.js`, `src/akbil.js`: araçlar ve kedi
- `src/metin.js`: levhalardaki yazılar
- `src/bot/`: Akbil'in bildikleri ve yol tarifi (kural tabanlı, dışarı bağlanmaz)

Test: `npm test`. Canlı sürüm: `npm run build`, çıktı `dist/`.

Harita oyuncak ölçeğindedir: yönler ve bağlantılar gerçek, mesafeler değil. Haliç vapuru gerçekte Üsküdar'da biter.
