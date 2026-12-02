const { test } = require('node:test');
const assert = require('node:assert');
const { once } = require('node:events');
const app = require('../src/app');

test('GET /health, 200 ve { status: "ok" } döner', async (t) => {
  // Servisi boş bir portta başlat, test bitince kapat
  const server = app.listen(0);
  t.after(() => server.close());
  await once(server, 'listening');
  const { port } = server.address();

  const res = await fetch(`http://localhost:${port}/health`);

  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(await res.json(), { status: 'ok' });
});
