# Zambak

"Bu bir zambak değil." diye başlar. Zambak sanılan çiçeklerden geçip soğana, oradan çiçeğin polenine ve DNA'sına iner.

```bash
npm install
npm run dev      # geliştirme
npm test         # yolculuk, soğan takvimi ve bot testleri
npm run build    # dist/ klasörüne canlı sürüm
```

`dist/` tamamen statiktir: sunucu, veritabanı ve API anahtarı gerekmez.

- `src/hesap.js` dünyaların sırası, boyları, renkleri ve dikilen soğanın takvimi
- `src/cicek.js` zambağın kendisi; açılması ekran kartında hesaplanır
- `src/gecis.js` geçişler: gravür, dikiş, toprak, harf, damla ve ötekiler
- `src/dunya/` dünyalar; her biri ayrı bir malzeme (yağlıboya, gravür, kanaviçe, elektron mikroskobu, harf)
- `src/toz.js` ekrana bulaşan polen ve onu kaldıran bant
- `src/sogan/beyin.js` köşedeki Soğan'ın bildikleri: yeni bir çiçek eklemek için bir satır yeter
- `index.html` bütün metinler

Diktiğin soğan yalnızca senin tarayıcında saklanır ve gerçek günlerle büyür.

Buradaki kedi uyarısı bilgi içindir, veterinerin yerini tutmaz. Zambakla teması olan kediyi bekletmeden veterinere götür.
