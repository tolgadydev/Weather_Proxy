const { test } = require('node:test');
const assert = require('node:assert');
const { once } = require('node:events');
const app = require('../src/app');
const weatherApi = require('../src/services/weatherApi');
const cache = require('../src/cache/redisClient');

const fakeWeather = {
  city: 'Istanbul',
  temperature: 18.5,
  description: 'parçalı bulutlu',
  humidity: 72,
  windSpeed: 4.1,
};

// Servisi boş bir portta başlatır, test bitince kapatır, adresini döner
async function startServer(t) {
  const server = app.listen(0);
  t.after(() => server.close());
  await once(server, 'listening');
  return `http://localhost:${server.address().port}`;
}

test('GET /weather/:city, cache\'te yoksa API\'den getirir, cache\'e yazar, source: "api" döner', async (t) => {
  t.mock.method(cache, 'getCache', async () => null);
  const setCacheMock = t.mock.method(cache, 'setCache', async () => {});
  const getWeatherMock = t.mock.method(weatherApi, 'getWeather', async () => fakeWeather);
  const baseUrl = await startServer(t);

  const res = await fetch(`${baseUrl}/weather/istanbul`);

  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(await res.json(), { ...fakeWeather, source: 'api' });
  assert.strictEqual(getWeatherMock.mock.callCount(), 1);
  assert.strictEqual(setCacheMock.mock.callCount(), 1);
  assert.deepStrictEqual(setCacheMock.mock.calls[0].arguments, ['weather:istanbul', fakeWeather]);
});

test('GET /weather/:city, cache\'te varsa API\'ye gitmeden source: "cache" döner', async (t) => {
  t.mock.method(cache, 'getCache', async () => fakeWeather);
  t.mock.method(cache, 'setCache', async () => {});
  const getWeatherMock = t.mock.method(weatherApi, 'getWeather', async () => fakeWeather);
  const baseUrl = await startServer(t);

  const res = await fetch(`${baseUrl}/weather/istanbul`);

  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(await res.json(), { ...fakeWeather, source: 'cache' });
  assert.strictEqual(getWeatherMock.mock.callCount(), 0);
});

test('GET /weather/:city, şehir adını küçük harfe çevirip cache anahtarı yapar', async (t) => {
  const getCacheMock = t.mock.method(cache, 'getCache', async () => fakeWeather);
  t.mock.method(cache, 'setCache', async () => {});
  t.mock.method(weatherApi, 'getWeather', async () => fakeWeather);
  const baseUrl = await startServer(t);

  await fetch(`${baseUrl}/weather/Istanbul`);

  assert.strictEqual(getCacheMock.mock.callCount(), 1);
  assert.deepStrictEqual(getCacheMock.mock.calls[0].arguments, ['weather:istanbul']);
});

test('GET /weather/:city, geçersiz şehir adını cache\'e ve API\'ye gitmeden 400 ile reddeder', async (t) => {
  const getCacheMock = t.mock.method(cache, 'getCache', async () => null);
  t.mock.method(cache, 'setCache', async () => {});
  const getWeatherMock = t.mock.method(weatherApi, 'getWeather', async () => fakeWeather);
  const baseUrl = await startServer(t);

  const invalidCities = ['123', '%20%20', 'a'.repeat(51), encodeURIComponent('ist<script>')];
  for (const city of invalidCities) {
    const res = await fetch(`${baseUrl}/weather/${city}`);

    assert.strictEqual(res.status, 400, `"${city}" reddedilmeliydi`);
    assert.deepStrictEqual(await res.json(), { error: 'Geçersiz şehir adı' });
  }
  assert.strictEqual(getCacheMock.mock.callCount(), 0);
  assert.strictEqual(getWeatherMock.mock.callCount(), 0);
});

test('GET /weather/:city, geçerli şehir adlarını kabul eder', async (t) => {
  t.mock.method(cache, 'getCache', async () => null);
  t.mock.method(cache, 'setCache', async () => {});
  t.mock.method(weatherApi, 'getWeather', async () => fakeWeather);
  const baseUrl = await startServer(t);

  for (const city of ['new york', 'paris,fr', 'şanlıurfa']) {
    const res = await fetch(`${baseUrl}/weather/${encodeURIComponent(city)}`);

    assert.strictEqual(res.status, 200, `"${city}" kabul edilmeliydi`);
  }
});
