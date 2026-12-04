const { test } = require('node:test');
const assert = require('node:assert');
const { once } = require('node:events');
const app = require('../src/app');
const weatherApi = require('../src/services/weatherApi');

test('GET /weather/:city, servisten gelen hava durumunu döner', async (t) => {
  const fakeWeather = {
    city: 'Istanbul',
    temperature: 18.5,
    description: 'parçalı bulutlu',
    humidity: 72,
    windSpeed: 4.1,
  };
  // Gerçek API'ye gitmesin diye servis fonksiyonunu sahtesiyle değiştir
  const getWeatherMock = t.mock.method(weatherApi, 'getWeather', async () => fakeWeather);

  const server = app.listen(0);
  t.after(() => server.close());
  await once(server, 'listening');
  const { port } = server.address();

  const res = await fetch(`http://localhost:${port}/weather/istanbul`);

  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(await res.json(), fakeWeather);
  assert.deepStrictEqual(getWeatherMock.mock.calls[0].arguments, ['istanbul']);
});
