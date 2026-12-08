const AppError = require('../AppError');

const API_URL = 'https://api.openweathermap.org/data/2.5/weather';
const TIMEOUT_MS = 5000;
const UNREACHABLE = 'Hava durumu servisine ulaşılamıyor';

async function getWeather(city) {
  const url = new URL(API_URL);
  // Ülke kodu yazılmamışsa Türkiye kabul et (adana → adana,tr); paris,fr gibi olanlara dokunma
  url.searchParams.set('q', city.includes(',') ? city : `${city},tr`);
  url.searchParams.set('appid', process.env.OPENWEATHER_API_KEY);
  url.searchParams.set('units', 'metric');
  url.searchParams.set('lang', 'tr');

  let res;
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch (err) {
    if (err.name === 'TimeoutError') {
      throw new AppError('Hava durumu servisi zamanında cevap vermedi', 504);
    }
    throw new AppError(UNREACHABLE, 503);
  }

  if (!res.ok) {
    if (res.status === 404) throw new AppError('Şehir bulunamadı', 404);
    if (res.status === 401) throw new AppError('Servis yapılandırma hatası', 502);
    throw new AppError(UNREACHABLE, 503);
  }

  const data = await res.json();

  return {
    city: data.name,
    temperature: data.main.temp,
    description: data.weather[0].description,
    humidity: data.main.humidity,
    windSpeed: data.wind.speed,
  };
}

module.exports = { getWeather };
