const { test } = require('node:test');
const assert = require('node:assert');
const { getWeather } = require('../src/services/weatherApi');

// OpenWeatherMap'in gerçek cevabına benzeyen, kısaltılmış sahte bir cevap
const fakeApiResponse = {
  name: 'Istanbul',
  main: { temp: 18.5, humidity: 72 },
  weather: [{ description: 'parçalı bulutlu' }],
  wind: { speed: 4.1 },
};

// fetch'i sahtesiyle değiştirir; test bitince gerçeği otomatik geri gelir
function mockFetch(t) {
  return t.mock.method(globalThis, 'fetch', async () => ({
    ok: true,
    json: async () => fakeApiResponse,
  }));
}

test('getWeather, OpenWeatherMap\'e doğru adresle istek atar', async (t) => {
  process.env.OPENWEATHER_API_KEY = 'test-key';
  const fetchMock = mockFetch(t);

  await getWeather('istanbul');

  assert.strictEqual(fetchMock.mock.callCount(), 1);
  const url = new URL(fetchMock.mock.calls[0].arguments[0]);
  assert.strictEqual(url.origin + url.pathname, 'https://api.openweathermap.org/data/2.5/weather');
  assert.strictEqual(url.searchParams.get('q'), 'istanbul');
  assert.strictEqual(url.searchParams.get('appid'), 'test-key');
  assert.strictEqual(url.searchParams.get('units'), 'metric');
  assert.strictEqual(url.searchParams.get('lang'), 'tr');
});

test('getWeather, ham cevabı sade bir nesneye çevirir', async (t) => {
  mockFetch(t);

  const result = await getWeather('istanbul');

  assert.deepStrictEqual(result, {
    city: 'Istanbul',
    temperature: 18.5,
    description: 'parçalı bulutlu',
    humidity: 72,
    windSpeed: 4.1,
  });
});
