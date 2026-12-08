# Weather Proxy

A small Node.js service that fetches current weather from [OpenWeatherMap](https://openweathermap.org/) for a given city, caches the result in Redis for 10 minutes, and turns failures into clear error responses.

This is a learning project covering external API usage, caching with Redis, and error handling.

## How it works

1. A request comes in: `GET /weather/istanbul`
2. Redis is checked first. If there is a cached entry, it is returned without calling the API (`source: "cache"`).
3. If not, the weather is fetched from OpenWeatherMap, stored in Redis for 10 minutes, and returned (`source: "api"`).
4. If Redis is down, the cache is skipped and the service keeps answering from the API.

## Requirements

- Node.js 20 or later
- Docker (for Redis)
- A free [OpenWeatherMap API key](https://home.openweathermap.org/api_keys). A new key can take 1–2 hours to activate.

## Setup

```bash
npm install
cp .env.example .env   # then put your API key in .env
docker run -d -p 6379:6379 --name redis redis
```

After a reboot, start Redis again with `docker start redis`.

## Running

```bash
npm run dev      # starts the server at http://localhost:3000
npm test         # runs all tests (no Redis or API key needed)
```

## Endpoints

### `GET /health`

Shows whether the service is up.

```json
{ "status": "ok" }
```

### `GET /weather/:city`

Returns the current weather for a city. If no country code is given, Turkey is assumed. For other countries, add a comma and the country code: `/weather/paris,fr`.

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

Temperatures are in °C. The `description` field is in Turkish.

Each client can make up to 60 requests per minute to `/weather`.

## Errors

Errors are returned as `{ "error": "message" }`. The messages are in Turkish.

| Situation | Status | Message (English meaning) |
|---|---|---|
| Invalid city name (digits, special characters, longer than 50 characters) | 400 | Geçersiz şehir adı (Invalid city name) |
| City not found | 404 | Şehir bulunamadı (City not found) |
| More than 60 requests in a minute | 429 | Çok fazla istek. Lütfen bir dakika sonra tekrar deneyin. (Too many requests. Please try again in a minute.) |
| Invalid API key | 502 | Servis yapılandırma hatası (Service configuration error) |
| OpenWeatherMap is down or unreachable | 503 | Hava durumu servisine ulaşılamıyor (Weather service unreachable) |
| OpenWeatherMap did not respond within 5 seconds | 504 | Hava durumu servisi zamanında cevap vermedi (Weather service timed out) |
| Unexpected error | 500 | Beklenmeyen bir hata oluştu (An unexpected error occurred) |

## Project structure

```
src/
├─ index.js                  starts the server and connects to Redis
├─ app.js                    Express app (routes and middleware)
├─ AppError.js               error class carrying a message + HTTP status
├─ routes/weather.js         /weather/:city: input validation and cache flow
├─ services/weatherApi.js    talks to OpenWeatherMap
├─ cache/redisClient.js      Redis read/write (TTL 600 s)
└─ middleware/
   ├─ requestLogger.js       logs each request with its duration
   ├─ rateLimiter.js         60 requests per minute limit
   └─ errorHandler.js        turns all errors into JSON in one place
test/                        tests run with node --test
docs/                        study notes (in Turkish)
```
