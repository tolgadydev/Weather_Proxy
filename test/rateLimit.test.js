const { test } = require('node:test');
const assert = require('node:assert');
const { once } = require('node:events');
const app = require('../src/app');
const weatherApi = require('../src/services/weatherApi');
const cache = require('../src/cache/redisClient');

test('/weather, dakikada 60 isteği geçince 429 döner; /health etkilenmez', async (t) => {
  t.mock.method(cache, 'getCache', async () => null);
  t.mock.method(cache, 'setCache', async () => {});
  t.mock.method(weatherApi, 'getWeather', async () => ({ city: 'Istanbul' }));
  t.mock.method(console, 'log', () => {}); // logger'ın 60 satırı test çıktısını doldurmasın
  const server = app.listen(0);
  t.after(() => server.close());
  await once(server, 'listening');
  const baseUrl = `http://localhost:${server.address().port}`;

  for (let i = 1; i <= 60; i++) {
    const res = await fetch(`${baseUrl}/weather/istanbul`);
    assert.strictEqual(res.status, 200, `${i}. istek geçmeliydi`);
  }

  const blocked = await fetch(`${baseUrl}/weather/istanbul`);
  assert.strictEqual(blocked.status, 429);
  assert.deepStrictEqual(await blocked.json(), { error: 'Çok fazla istek. Lütfen bir dakika sonra tekrar deneyin.' });

  const health = await fetch(`${baseUrl}/health`);
  assert.strictEqual(health.status, 200);
});
