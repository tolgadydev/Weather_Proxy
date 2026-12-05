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

Aşama 0, 1, 2 ve 3 tamamlandı. Aşama 4'e bırakılan eksikler:
- `weatherApi.js` `res.ok`'u kontrol etmiyor, API hata verince 500 dönüyor.
- `routes/weather.js` içindeki cache çağrıları korumasız. Redis kapalıysa istek başarısız oluyor ya da takılı kalıyor.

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
