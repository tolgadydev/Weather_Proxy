# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Proje

Öğrenme amaçlı bir proje: OpenWeatherMap'i çağıran, sonucu Redis'te önbelleğe alan ve hataları düzgün yöneten bir Node.js hava durumu proxy servisi. Kullanıcı öğrenme aşamasında, Türkçe konuşuyor ve sade, teknik olmayan açıklamalar istiyor. Her komutu çalıştırmadan önce ne yaptığını ve neden gerektiğini Türkçe açıkla.

Proje aşama aşama ilerliyor. Her aşama test edilip çalışmadan bir sonrakine geçilmiyor:
0. Kurulum
1. `/health`
2. OpenWeatherMap'i çağıran `GET /weather/:city`
3. Redis cache (anahtar `weather:<küçük harfli şehir>`, TTL 600 sn, cevapta `source: "cache" | "api"`)
4. `AppError` sınıfı ve tek bir hata middleware'i ile hata yönetimi
5. Cilalama: girdi kontrolü, loglama, hız sınırı, README

Tüm aşamalar (0-5) tamamlandı. Kullanım ve hata kodları için `README.md` dosyasına bak.

`app.js`'teki middleware sırası önemli: önce `requestLogger` (her isteği görsün), sonra `/weather` için `rateLimiter` ve route (dakikada 60 istek), en sonda `errorHandler`. Şehir adı kontrolü route'ta yapılıyor ve cache'e bakılmadan önce 400 dönüyor. Logger her isteği `console.log` ile yazdığı için test çıktısında `# GET ...` satırları görünür. Bu normal.

Hata yönetimi şöyle çalışıyor: `weatherApi.js` API hatalarını `AppError`'a çeviriyor (404 → 404, 401 → 502, diğerleri ve bağlantı hatası → 503, 5 sn zaman aşımı → 504). `middleware/errorHandler.js` bunları `{ error: mesaj }` olarak döndürüyor, beklenmeyen hatalarda ise 500 ve genel bir mesaj. `getCache` ve `setCache` Redis hatalarını yutuyor. İstemcide `disableOfflineQueue: true` var, Redis kapalıyken istekler beklemiyor ve API'den karşılanıyor. Şehir adında ülke kodu yoksa `weatherApi.js` sonuna `,tr` ekliyor. Bu ekleme cache anahtarını etkilemiyor.

Küçük bilinen sorun: `toLowerCase()` Türkçe "İ"yi `i̇` yapıyor, bu yüzden `İstanbul` ile `istanbul` ayrı cache anahtarları oluyor. Çalışma şekli TDD: önce test yazılır, testin başarısız olduğu görülür, sonra testi geçirecek en kısa kod yazılır. Her aşamanın sonunda `/code-review` çalıştırılır.

## Komutlar

- `npm run dev`: servisi nodemon ile `PORT` üzerinde başlatır (varsayılan 3000)
- `npm test`: tüm testleri Node'un kendi test aracıyla çalıştırır (`node --test`)
- `node --test test/health.test.js`: tek bir test dosyasını çalıştırır
- `node --test --test-name-pattern="health"`: adı eşleşen testleri çalıştırır
- `docker run -d -p 6379:6379 --name redis redis`: Redis'i başlatır (Aşama 3'ten itibaren gerekli)

## Mimari

- CommonJS (`require`) ve Express 5 kullanılıyor. Ayarlar `dotenv` ile `.env` dosyasından okunuyor. Ayar adları için `.env.example` dosyasına bak (`OPENWEATHER_API_KEY`, `PORT`).
- `src/app.js` Express uygulamasını oluşturup dışarı verir ama başlatmaz. `src/index.js` `.env`'yi yükler ve `listen` ile servisi başlatır. Bu ayrımı koru: testler uygulamayı içe alıp `app.listen(0)` ile rastgele boş bir portta başlatır, sonra Node'un hazır `fetch`'iyle istek atar.
- Testler gerçek OpenWeatherMap API'sine hiç istek atmaz. `fetch`, `node:test`'in `mock` özelliğiyle sahte cevapla değiştirilir. Jest ya da supertest kullanılmıyor.
- Aşamalar ilerledikçe eklenecek dosyalar:
  - `src/routes/`
  - `src/services/weatherApi.js` (dış API)
  - `src/cache/redisClient.js`
  - `src/middleware/errorHandler.js`
- Redis kapalı olsa bile istekler hata vermemeli, doğrudan API'den karşılanmalı.

## Kurallar

- Kullanıcı kaynak ve test dosyalarının altına uzun Türkçe açıklama yorumları ekliyor, ayrıca `docs/*.md` dosyalarına notlar yazıyor. Bunlar kullanıcının öğrenme notları. Silme ya da yeniden yazma. Yakınlarındaki kodu düzenlerken de onlara dokunma.
- Kodu sade tut. Sadece o aşamanın gerektirdiği kadarını ekle.
