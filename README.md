# kursadarslan.github.io

Kişisel akademik web sitesi ve yönetim paneli.

- Site: https://kursadarslan.github.io
- Panel: sahibinin bilgisayarındaki `Site Paneli.html` dosyası. Bu repoda ve sitede yer almaz.

## Günlük kullanım

| Ne yapmak istiyorsunuz? | Nereden? |
| --- | --- |
| Haftalık dosya eklemek | Dersler > ders > ilgili hafta > **Dosya yükle** ya da sürükleyin |
| Drive bağlantısı eklemek | Aynı yerde **Bağlantı ekle** |
| Dersi yeni döneme taşımak | Dersler > **Yeni döneme kopyala** |
| Yayın eklemek | Yayınlar > DOI'yi yazın > **Bilgileri getir** |
| Scholar'dan toplu yayın almak | Yayınlar > **Google Scholar'dan toplu aktar** |
| Duyuru yapmak | Duyurular > **Duyuru ekle** |
| Fotoğraf, e-posta, ofis değiştirmek | Profil |
| Yanlış bir yayını geri almak | Geçmiş > **Bu sürümü taslağa al** > **Yayınla** |

Hiçbir değişiklik **Yayınla** demeden siteye gitmez. Yayınlanan değişiklik genellikle bir iki dakikada görünür.

## Bilmeniz gerekenler

- Yüklenen dosyalar Google Drive'a değil, bu repodaki `dosyalar/` klasörüne eklenir.
- **Yüklenen dosyalar herkese açıktır.** Öğrenci listesi, not gibi kişisel verileri yüklemeyin; kurumsal hesapla sınırlı Drive bağlantısı kullanın. Silinen dosyanın kopyası repo geçmişinde kalır.
- "Gizli" işaretlenen içerik sitede görünmez, ancak repo herkese açık olduğu için `icerik/site.json` dosyasında okunabilir.
- Dosya başına panel sınırı 25 MB'tır.
- Erişim anahtarının süresi dolunca paneldeki "anahtarı yenileyeceğim" bağlantısını kullanın.

## Dosya yapısı

- `icerik/site.json`: bütün içerik
- `dosyalar/`: panelden yüklenen dosyalar
- `assets/css/site.css`: renk ve yazı ayarları (en üstteki `:root` bloğu)
- `assets/js/render.js`: içerikten sayfaları üreten kod

`index.html`, `vy.html` gibi sayfaları elle düzenlemeyin; panel her yayında yeniden üretir. Elle eklediğiniz başka dosyalara panel dokunmaz.
