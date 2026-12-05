const { createClient } = require('redis');

const TTL_SECONDS = 600;

const client = createClient();
client.on('error', (err) => console.error('Redis hatası:', err.message));

async function getCache(key) {
  const value = await client.get(key);
  return value ? JSON.parse(value) : null;
}

async function setCache(key, value) {
  await client.setEx(key, TTL_SECONDS, JSON.stringify(value));
}

module.exports = { client, getCache, setCache };
