const { test } = require('node:test');
const assert = require('node:assert');
const { once } = require('node:events');
const app = require('../src/app');

test('her istek bitince "METOT ADRES DURUM SÜREms" satırı loglanır', async (t) => {
  const consoleLogMock = t.mock.method(console, 'log', () => {});
  const server = app.listen(0);
  t.after(() => server.close());
  await once(server, 'listening');

  await fetch(`http://localhost:${server.address().port}/health`);

  assert.strictEqual(consoleLogMock.mock.callCount(), 1);
  assert.match(consoleLogMock.mock.calls[0].arguments[0], /^GET \/health 200 \d+ms$/);
});
