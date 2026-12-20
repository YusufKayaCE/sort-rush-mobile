<p align="center">
  <img src="assets/rush.png" alt="Sort Rush oyun simgesi" width="112">
</p>

# Sort Rush

Sort Rush, aynı renkteki küpleri dörderli gruplara ayırdığın çevrimdışı bir bulmaca oyunu. İlk bölümde üç renk ve beş platform var. Bölümler ilerledikçe renk sayısı ona kadar çıkıyor. Boş platformları hangi hamle için saklayacağına karar vermek giderek önem kazanıyor.

**Android · iOS · Web** &nbsp; | &nbsp; React Native · Expo SDK 58 · TypeScript

## Projenin amacı

Sort Rush, **Veri Madenciliği dersi** kapsamında geliştirildi. Oyunun tasarımında, incelenen veri setinde daha az popüler olan ve başarı ölçütlerinde daha düşük performans gösteren mobil oyunlarda öne çıkan özellikler bilinçli olarak tercih edildi.

Sort Rush’ın sonuçları, aynı veri setinde yüksek başarı gösteren oyunların özellikleri temel alınarak geliştirilen ikinci bir oyunun sonuçlarıyla karşılaştırılacak. İki oyunu da deneyen oyuncuların toplam oynama süreleri, oturum sayıları ve ilk günden sonra oyuna geri dönme oranları incelenecek. Amaç, farklı tasarım tercihlerinin oyuncu davranışlarına nasıl yansıdığını değerlendirmek.

## Hemen oyna

1. GitHub'da **Code → Download ZIP** seçeneğiyle projeyi indir ve arşivi çıkar.
2. Çıkardığın klasörde `web/index.html` dosyasına çift tıkla.
3. Bir takma ad gir, **Başla** ve ardından **Oyna** düğmesine bas.

Tarayıcıda oynamak için Node.js kurulumu, üyelik veya davet kodu gerekmez.

## Nasıl oynanır?

Bir platformun en üstündeki küpü parmağınla veya farenle sürükle. Küpü boş bir platforma ya da en üstünde aynı renkten bir küp bulunan platforma bırakabilirsin.

Her platform en fazla dört küp taşır. Aynı renkten dört küp bir araya geldiğinde platform kilitlenir. Tüm platformlar kilitli veya boş olduğunda bölümü tamamlarsın.

**İpucu** — İki kırmızı küpün üzerindeki mavi küpü kaldırmak istiyorsan önce diğer platformların üstüne bak. Maviyle biten ve yer olan bir platform varsa onu kullan. Böylece boş platformu sonraki hamleye saklarsın.

### Puanlama

| Hamle | 1. bölüm | 2. bölüm | 3. bölüm |
| --- | ---: | ---: | ---: |
| Tek renkle bir platformu tamamlama | +100 | +110 | +120 |
| Bölümü bitirme | +500 | +550 | +600 |
| Geçersiz hamle | −10 | −10 | −10 |

Her yeni bölümde platform ödülü 10, bölüm ödülü 50 puan artar. Puan sıfırın altına düşmez. Örneğin ilk bölümde üç platformu hatasız tamamlarsan bölüm ödülüyle birlikte **800 puan** kazanırsın.

## Kayıtlar ve oyun ayarları

- **Devam et** ile yarım kalan oyuna dönebilirsin. Takma adın, ilerlemen, en iyi puanın ve ayarların cihazda saklanır. Tarayıcı ve mobil uygulama ayrı kayıtlar kullanır. Kayıtlar cihazlar arasında eşitlenmez.
- **Ayarlar** ekranından ses efektlerini, müziği ve titreşimi ayrı ayrı açıp kapatabilirsin.
- **Reklamları kaldır** seçeneği ve oyun içindeki reklamlar simülasyondur. Gerçek ödeme alınmaz. Simülasyonu onayladığında reklamlar kapanır ve ek platformla devam hakkını reklam izlemeden kullanabilirsin.

## Geliştirme ortamı

Proje Node.js 22.17 ile test edildi. Aşağıdaki komutları `package.json` dosyasının bulunduğu klasörde çalıştır.

### Telefonda Expo Go ile deneme

```bash
npm ci
npm start
```

Bilgisayarını ve telefonunu aynı ağa bağla. Expo SDK 58 ile uyumlu Expo Go yüklüyken terminaldeki QR kodunu Android'de Expo Go içinden, iOS'ta Kamera uygulamasıyla okut. Geliştirme sırasında terminali açık tut. Kurulu bağımsız uygulama oyun sunucusuna ihtiyaç duymaz.

### Tarayıcıda geliştirme

```bash
npm run web
```

Tarayıcıda [localhost:4173](http://127.0.0.1:4173) adresini aç. Kaynak dosyalarını değiştirdiğinde sunucuyu `Ctrl+C` ile durdurup komutu yeniden çalıştır ve sayfayı yenile.

### Komutlar

| Komut | İşlev |
| --- | --- |
| `npm run build` | Tarayıcı için `web/index.html`, mobil uygulama için `bundle.json` üretir. |
| `npm run android` | Android geliştirme ortamında uygulamayı derler ve çalıştırır. |
| `npm run ios` | macOS ve Xcode ile iOS uygulamasını derler ve çalıştırır. |
| `npm test` | Oyun motorunu sınar. İlk 300 bölümün çözüm yollarını hamle hamle doğrular. |
| `npm run typecheck` | TypeScript türlerini denetler. |
| `npm run lint` | Mobil uygulama kodunu ESLint ile kontrol eder. |

## Proje yapısı

Mobil uygulama ve tarayıcı aynı oyun motorunu kullanır. React Native uygulaması, oyun arayüzünü WebView içinde açar. Ses efektleri, titreşim ve cihazdaki kayıtlar mobil uygulama üzerinden yönetilir.

| Dosya | Sorumluluk |
| --- | --- |
| [App.tsx](App.tsx) | WebView, uygulama yaşam döngüsü ve yerel kayıtlar |
| [effects.ts](effects.ts) | Mobil ses efektleri |
| [web/engine.mjs](web/engine.mjs) | Bölüm üretimi, hamle kuralları ve çözüm arama |
| [web/game.js](web/game.js) | Oyun ekranları, sürükleme, puanlama ve reklam simülasyonu |
| [web/style.css](web/style.css) | Görsel tasarım ve ekran boyutuna uyum |
| [build.mjs](build.mjs) | Web ve mobil için oyun dosyalarının paketlenmesi |
| [engine.test.mjs](engine.test.mjs) | Oyun motoru testleri |

> **Katkıda bulunurken** değişikliklerini kaynak dosyalarında yap. `web/index.html` ve `bundle.json` otomatik üretildiği için bu dosyalara doğrudan yaptığın düzenlemeler bir sonraki derlemede silinir. Değişikliklerini paylaşmadan önce `npm run build` ile iki çıktıyı da güncelle.
