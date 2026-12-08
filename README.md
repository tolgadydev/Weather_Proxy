# Weather Proxy

Şehir adı verilince hava durumunu [OpenWeatherMap](https://openweathermap.org/)'ten getiren, sonucu Redis'te 10 dakika saklayan ve hataları anlaşılır cevaplara çeviren küçük bir Node.js servisi.

Öğrenme amaçlı bir proje. Konular: harici API kullanımı, Redis ile cache ve hata yönetimi.

## Nasıl çalışır?

1. İstek gelir: `GET /weather/istanbul`
2. Redis'e bakılır. Kayıt varsa API'ye gitmeden döner (`source: "cache"`).
3. Kayıt yoksa OpenWeatherMap'ten getirilir, 10 dakikalığına Redis'e yazılır ve döner (`source: "api"`).
4. Redis kapalıysa cache atlanır, servis API'den cevap vermeye devam eder.

## Gereksinimler

- Node.js 20 veya üzeri
- Docker (Redis için)
- Ücretsiz bir [OpenWeatherMap API anahtarı](https://home.openweathermap.org/api_keys). Yeni anahtarın aktif olması 1-2 saat sürebilir.

## Kurulum

```bash
npm install
cp .env.example .env   # sonra .env içine API anahtarını yaz
docker run -d -p 6379:6379 --name redis redis
```

Bilgisayar yeniden başladıktan sonra Redis'i açmak için `docker start redis` kullan.

## Çalıştırma

```bash
npm run dev      # servisi http://localhost:3000 adresinde başlatır
npm test         # tüm testleri çalıştırır (Redis ve API gerekmez)
```

## Adresler

### `GET /health`

Servisin ayakta olup olmadığını gösterir.

```json
{ "status": "ok" }
```

### `GET /weather/:city`

Şehrin anlık hava durumunu döner. Ülke kodu yazılmazsa Türkiye kabul edilir. Başka ülkeler için virgülle ülke kodu ekle: `/weather/paris,fr`.

```json
{
  "city": "İstanbul",
  "temperature": 6.09,
  "description": "parçalı bulutlu",
  "humidity": 98,
  "windSpeed": 3.6,
  "source": "api"
}
```

Aynı kişi `/weather` adreslerine dakikada en fazla 60 istek atabilir.

## Hatalar

Hatalar `{ "error": "mesaj" }` biçiminde döner.

| Durum | Kod | Mesaj |
|---|---|---|
| Geçersiz şehir adı (rakam, özel karakter, 50 karakterden uzun) | 400 | Geçersiz şehir adı |
| Şehir bulunamadı | 404 | Şehir bulunamadı |
| Dakikada 60 istek aşıldı | 429 | Çok fazla istek. Lütfen bir dakika sonra tekrar deneyin. |
| API anahtarı geçersiz | 502 | Servis yapılandırma hatası |
| OpenWeatherMap çöktü ya da ulaşılamıyor | 503 | Hava durumu servisine ulaşılamıyor |
| OpenWeatherMap 5 saniyede cevap vermedi | 504 | Hava durumu servisi zamanında cevap vermedi |
| Beklenmeyen hata | 500 | Beklenmeyen bir hata oluştu |

## Proje yapısı

```
src/
├─ index.js                  servisi başlatır, Redis'e bağlanır
├─ app.js                    Express uygulaması (adresler ve middleware'ler)
├─ AppError.js               mesaj + HTTP kodu taşıyan hata sınıfı
├─ routes/weather.js         /weather/:city: girdi kontrolü ve cache akışı
├─ services/weatherApi.js    OpenWeatherMap ile konuşan kısım
├─ cache/redisClient.js      Redis okuma/yazma (TTL 600 sn)
└─ middleware/
   ├─ requestLogger.js       her isteği süresiyle loglar
   ├─ rateLimiter.js         dakikada 60 istek sınırı
   └─ errorHandler.js        tüm hataları tek yerde JSON'a çevirir
test/                        node --test ile çalışan testler
docs/                        konu konu açıklama notları
```
