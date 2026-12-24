# Bir saniye…

"Bir saniye…" sözünün sonundaki üç nokta suya düşer ve bir saniyenin içine inilir. Yedi dünya var, her biri öncekinden kısa sürer: ebru (1 sn), göz kırpma (300 ms), süt damlası (50 ms), yıldırım (20 ms), kırılan bardak (5 ms), ışığın yürüyüşü (30 ns), görmeyi başlatan molekül (200 fs).

```bash
npm install
npm run dev      # geliştirme
npm test         # yolculuk, cam parçaları, molekül ve bot testleri
npm run build    # dist/ klasörüne canlı sürüm
```

`dist/` tamamen statiktir, olduğu gibi yayına konur. Sunucu ve API anahtarı gerekmez.

- `src/yolculuk.js` dünyaların sırası, boyu, süresi ve renkleri
- `src/dunya/` dünyalar, `kirik.js` camın parçalanması, `retinal.js` molekül
- `src/bot/bilgi.js` Şey adlı botun bildikleri: yeni bilgi eklemek için bir satır yeter
- `index.html` bütün metinler
