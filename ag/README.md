# Ağ

Aşağı kaydırdıkça Türkçe öğrenen, gerçek bir yapay sinir ağı. API yok, sunucu yok: bütün ağlar tarayıcıda çalışır.

```bash
npm install
npm run dev
```

Canlıya almak için `npm run build`, ardından `dist/` klasörünü herhangi bir statik sunucuya koymak yeterli. Testler: `npm test`.

## İçindeki ağlar

| Ağ | Ne yapar | Nerede eğitildi |
| --- | --- | --- |
| Dil | Harf harf Türkçe yazar. 342.624 parametre, 3 katlı dönüştürücü, 8 eğitim kaydı | `egitim/dil.py` |
| Göz | 20×20 çizimi 10 sınıftan birine koyar | `egitim/goz.py` |
| Hayal | Rastgele noktaları beş biçime akıtır (flow matching) | `egitim/hayal.py`, biçimler `egitim/bicim.py` |
| Falcı | Sol/sağ seçimini tahmin eder; önceden eğitilmez, ziyaretçiden öğrenir | `src/zihin/falci.js` |

Dil ağının okuduğu 120 bin cümle `egitim/metin.py` tarafından üretilir: elle yazılmış cümleler ve Türkçe ekleri kuran küçük bir dil bilgisi. Göz ve hayal için çizimler de kodla üretilir; dışarıdan veri kullanılmadı.

## Yeniden eğitmek

Python 3.12 ve `torch`, `numpy` gerekir.

```bash
cd egitim
python metin.py metin.txt
python dil.py metin.txt ../public/model
python goz.py ../public/model
python hayal.py ../public/model hayal.npy
```

## Dosyalar

- `src/main.js`: bölümler, kaydırma, etkileşimler
- `src/iplik.js`: 6.000 ipliği çizen motor
- `src/bicimler.js`: ipliklerin aldığı biçimler
- `src/kanavice.js`: ağın konuşmasını çarpı işine çeviren yazı
- `src/zihin/`: tarayıcıda çalışan ağlar
