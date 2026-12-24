# Kat

Tek bir kâğıt. Kaydırdıkça katlanıyor, 103. katta gözlenebilir evrenden kalın oluyor.

```bash
npm install
npm run dev      # geliştirme
npm test         # katlama hesabı, yolculuk ve bot testleri
npm run build    # dist/ klasörüne canlı sürüm
```

`dist/` tamamen statiktir: sunucu, veritabanı ve API anahtarı gerekmez.

- `src/olcu.js` kalınlık hesabı: 0,1 mm × 2ⁿ
- `src/rota.js` dünyaların sırası, kaçıncı kattan kaçıncı kata gittikleri ve renkleri
- `src/kagit.js` bir yaprağın kat kat katlanma geometrisi
- `src/gecis.js` geçişler: katla, yırt, yak, şeritlere kes
- `src/dunya/` dünyalar; her biri ayrı bir kâğıt işi (origami, açılır kitap, buruşturma, kesme, baskı, telkâri)
- `src/kulak/beyin.js` köşedeki Kulak'ın bildikleri: yeni bir uzunluk eklemek için bir satır yeter
- `index.html` bütün metinler

Kalınlıklar gerçek hesaptır. Sahnelerdeki boylar kendi içinde ölçeklidir; Ay'ın ve Güneş'in kendi büyüklükleri değil, uzaklıkları ölçeklidir.
