# Yedi Kapı

Dünyanın yeni yedi harikası, tek yürüyüş. Her yapının gerçek bir kapısı bir sonrakine açılıyor: Hazne’den girip Kolezyum’un tünelinden çıkıyorsun. Kamera hiç kesmiyor.

```bash
npm install
npm run dev -- --open
npm test
npm run build      # dist/ klasörü olduğu gibi yayına girer
npm run yap        # taşları yeniden üretir (yap/*.mjs → public/yapi/*.bin)
```

- `yap/`: yapılar metre cinsinden, yayımlanmış ölçülerden kodla kurulur. Işığın taştan taşa sekmesi burada önceden hesaplanır.
- `src/motor/`: gökyüzü, güneş (enlem, gün ve saate göre gerçek konum), gölge, malzemeler, film eğrisi.
- `src/rota.js`: kamera yolu ve kapı eşlemesi. `src/gezi.js`: kapının arkasındaki dünyayı aynı karede çizer.
- `src/olay.js`: mumlar, eksik duvarlar, duman, sis, ekinoks, dolunay, projektörler.
- `src/bot/`: Bekçi. Kurallı ve yerel, hiçbir yere istek atmaz.

Yaklaşık olanlar: çevre arazi, Machu Picchu’daki evlerin tek tek yeri, Rio’nun sokakları ve kıyı çizgisi. Kapıların arkasındaki geçitler uydurma, kapılar gerçek.
