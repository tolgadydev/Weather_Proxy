const { test } = require('node:test');
const assert = require('node:assert');
const { client, getCache, setCache } = require('../src/cache/redisClient');

// Testlerde gerçek Redis'e bağlanmıyoruz; Redis komutlarını sahteleriyle değiştiriyoruz.

test('setCache, veriyi JSON olarak 600 saniye TTL ile kaydeder', async (t) => {
  const setExMock = t.mock.method(client, 'setEx', async () => 'OK');

  await setCache('weather:istanbul', { temperature: 18.5 });

  assert.strictEqual(setExMock.mock.callCount(), 1);
  assert.deepStrictEqual(setExMock.mock.calls[0].arguments, [
    'weather:istanbul',
    600,
    '{"temperature":18.5}',
  ]);
});

test('getCache, kayıt varsa nesneye çevirip döner', async (t) => {
  t.mock.method(client, 'get', async () => '{"temperature":18.5}');

  assert.deepStrictEqual(await getCache('weather:istanbul'), { temperature: 18.5 });
});

test('getCache, kayıt yoksa null döner', async (t) => {
  t.mock.method(client, 'get', async () => null);

  assert.strictEqual(await getCache('weather:istanbul'), null);
});

test('getCache, Redis hata verirse çökmez, hatayı loglayıp null döner', async (t) => {
  t.mock.method(client, 'get', async () => {
    throw new Error('The client is closed');
  });
  const consoleErrorMock = t.mock.method(console, 'error', () => {});

  assert.strictEqual(await getCache('weather:istanbul'), null);
  assert.strictEqual(consoleErrorMock.mock.callCount(), 1);
});

test('setCache, Redis hata verirse çökmez, hatayı loglar', async (t) => {
  t.mock.method(client, 'setEx', async () => {
    throw new Error('The client is closed');
  });
  const consoleErrorMock = t.mock.method(console, 'error', () => {});

  await assert.doesNotReject(setCache('weather:istanbul', { temperature: 18.5 }));
  assert.strictEqual(consoleErrorMock.mock.callCount(), 1);
});
