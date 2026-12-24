# Yok

Göreceklerinin çoğu ekranda olmayan bir site. On kart: yeşil top, dokuz top, karpuz, renkli halka, duran resim, kör nokta, oda, itiraf ve ekranın dışında biten son kart.

```bash
npm install
npm run dev -- --open
```

- Boşluk ya da Enter: düğmeye basar. Sol/sağ ok: kart değiştirir.
- `src/main.js` kartları yürütür, `src/sahne/` her kartın çizimi ve metni, `src/renk.js` renk hesabı ve piksel sayımı.
- `src/kayma.js`: kullanıcıya söylenmeyen değişim. Kartın çevresi en az 170 saniyede hardaldan maviye döner, kart yüzde 14 küçülür.
- Sayımlar gerçek: tuvalin her pikseli okunur.
- `npm test`, `npm run build`
