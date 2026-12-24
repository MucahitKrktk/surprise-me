# Nokta.

Bir cümlenin sonundaki noktanın içinde, iç içe yedi dünya.

```bash
npm install
npm run dev      # geliştirme
npm test         # yolculuk ve bot testleri
npm run build    # dist/ klasörüne canlı sürüm
```

`dist/` tamamen statiktir: Vercel, Netlify, Cloudflare Pages ya da düz bir sunucuya olduğu gibi konur. Sunucu, veritabanı ve API anahtarı gerekmez.

- `src/worlds/` dünyalar, `src/dunyalar.js` sıraları ve renkleri
- `src/nokta/bilgi.js` botun bildikleri: yeni bilgi eklemek için bir satır yeter
- `src/yolculuk.js` kaydırma ve geçiş hesabı
- `index.html` bütün metinler
