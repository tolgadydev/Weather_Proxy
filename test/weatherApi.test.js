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
  assert.strictEqual(url.searchParams.get('q'), 'istanbul,tr');
  assert.strictEqual(url.searchParams.get('appid'), 'test-key');
  assert.strictEqual(url.searchParams.get('units'), 'metric');
  assert.strictEqual(url.searchParams.get('lang'), 'tr');
});

test('getWeather, şehir adında ülke kodu varsa ,tr eklemez', async (t) => {
  const fetchMock = mockFetch(t);

  await getWeather('paris,fr');

  const url = new URL(fetchMock.mock.calls[0].arguments[0]);
  assert.strictEqual(url.searchParams.get('q'), 'paris,fr');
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

test('getWeather, isteğe 5 saniyelik zaman aşımı sinyali ekler', async (t) => {
  const fetchMock = mockFetch(t);

  await getWeather('istanbul');

  const options = fetchMock.mock.calls[0].arguments[1];
  assert.ok(options?.signal instanceof AbortSignal);
});

// fetch, verilen durum koduyla hata cevabı döner
function mockFetchStatus(t, status) {
  t.mock.method(globalThis, 'fetch', async () => ({
    ok: false,
    status,
    json: async () => ({ message: 'hata' }),
  }));
}

// fetch, cevap bile dönemeden hata fırlatır (internet yok, zaman aşımı vb.)
function mockFetchThrows(t, error) {
  t.mock.method(globalThis, 'fetch', async () => {
    throw error;
  });
}

test('getWeather, API 404 dönerse "Şehir bulunamadı" (404) fırlatır', async (t) => {
  mockFetchStatus(t, 404);

  await assert.rejects(getWeather('asdfqwer'), { message: 'Şehir bulunamadı', statusCode: 404 });
});

test('getWeather, API 401 dönerse "Servis yapılandırma hatası" (502) fırlatır', async (t) => {
  mockFetchStatus(t, 401);

  await assert.rejects(getWeather('istanbul'), { message: 'Servis yapılandırma hatası', statusCode: 502 });
});

test('getWeather, API 500 dönerse "Hava durumu servisine ulaşılamıyor" (503) fırlatır', async (t) => {
  mockFetchStatus(t, 500);

  await assert.rejects(getWeather('istanbul'), { message: 'Hava durumu servisine ulaşılamıyor', statusCode: 503 });
});

test('getWeather, bağlantı kurulamazsa "Hava durumu servisine ulaşılamıyor" (503) fırlatır', async (t) => {
  mockFetchThrows(t, new TypeError('fetch failed'));

  await assert.rejects(getWeather('istanbul'), { message: 'Hava durumu servisine ulaşılamıyor', statusCode: 503 });
});

test('getWeather, zaman aşımında "zamanında cevap vermedi" (504) fırlatır', async (t) => {
  mockFetchThrows(t, new DOMException('timeout', 'TimeoutError'));

  await assert.rejects(getWeather('istanbul'), {
    message: 'Hava durumu servisi zamanında cevap vermedi',
    statusCode: 504,
  });
});
