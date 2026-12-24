# Bu Pencere Su Dolu

Tarayıcı penceresinin kendisi bir akvaryum. Pencereyi sallayınca su çalkalanır, daraltınca yükselir,
fazla daraltınca taşar. Yanına ikinci bir pencere gelince iki pencerenin suyu eşitlenir ve balık aradan geçer.

```bash
npm install
npm run dev -- --open
```

`npm test` su benzetimini ve pencere komşuluğunu sınar, `npm run build` canlıya konacak dosyaları `dist/` içine yazar. Sunucu tarafı yok.

## Dosyalar

- `src/akis.js`: su. Parçacık + ızgara (FLIP) benzetimi; parçacık sayısı suyun hacmidir.
- `src/komsu.js`: pencereler birbirini `BroadcastChannel` ile bulur, ekrandaki yerlerini karşılaştırır.
- `src/balik.js`: balığın bedeni ve davranışı. Balık tektir, aynı anda tek pencerede bulunur.
- `src/cisim.js`: yüzen harfler, kâğıttan gemi, tıpa. `src/harfler.json` dosyasını `araclar/harf-uret.mjs` üretir.
- `src/cizim.js`: suyun ve sahnenin çizimi. `src/ses.js`: sesler.
- `src/main.js`: düğmeler, duvardaki cümleler, olaylar.

## Bilmekte yarar var

- Litre hesabı 96 piksel = 1 inç ve 10 cm cam derinliği varsayar.
- Bırakılan dosyanın yalnızca adı okunur, dosya açılmaz ve hiçbir yere gönderilmez.
- Telefonda eğme algısı yalnızca `https` adresinde çalışır.
