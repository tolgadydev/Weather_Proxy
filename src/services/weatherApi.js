const API_URL = 'https://api.openweathermap.org/data/2.5/weather';

async function getWeather(city) {
  const url = new URL(API_URL);
  url.searchParams.set('q', city);
  url.searchParams.set('appid', process.env.OPENWEATHER_API_KEY);
  url.searchParams.set('units', 'metric');
  url.searchParams.set('lang', 'tr');

  const res = await fetch(url);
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
