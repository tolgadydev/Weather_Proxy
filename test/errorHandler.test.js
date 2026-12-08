const { test } = require('node:test');
const assert = require('node:assert');
const { once } = require('node:events');
const app = require('../src/app');
const AppError = require('../src/AppError');
const weatherApi = require('../src/services/weatherApi');
const cache = require('../src/cache/redisClient');

// Servisi boş bir portta başlatır, test bitince kapatır, adresini döner
async function startServer(t) {
  const server = app.listen(0);
  t.after(() => server.close());
  await once(server, 'listening');
  return `http://localhost:${server.address().port}`;
}

// Cache boş; getWeather verilen hatayı fırlatır
function mockWeatherThrows(t, error) {
  t.mock.method(cache, 'getCache', async () => null);
  t.mock.method(cache, 'setCache', async () => {});
  t.mock.method(weatherApi, 'getWeather', async () => {
    throw error;
  });
}

test('AppError fırlatılırsa, hatanın kendi durum kodu ve mesajı döner', async (t) => {
  mockWeatherThrows(t, new AppError('Şehir bulunamadı', 404));
  const baseUrl = await startServer(t);

  const res = await fetch(`${baseUrl}/weather/asdfqwer`);

  assert.strictEqual(res.status, 404);
  assert.deepStrictEqual(await res.json(), { error: 'Şehir bulunamadı' });
});

test('beklenmeyen hata olursa, ayrıntıyı gizleyip 500 ve genel mesaj döner, hatayı loglar', async (t) => {
  mockWeatherThrows(t, new Error('gizli iç ayrıntı'));
  const consoleErrorMock = t.mock.method(console, 'error', () => {});
  const baseUrl = await startServer(t);

  const res = await fetch(`${baseUrl}/weather/istanbul`);

  assert.strictEqual(res.status, 500);
  assert.deepStrictEqual(await res.json(), { error: 'Beklenmeyen bir hata oluştu' });
  assert.strictEqual(consoleErrorMock.mock.callCount(), 1);
});
