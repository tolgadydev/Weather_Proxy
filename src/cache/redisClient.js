const { createClient } = require('redis');

const TTL_SECONDS = 600;

// disableOfflineQueue: Redis bağlantısı yokken komutlar beklemesin, hemen hata versin
const client = createClient({ disableOfflineQueue: true });
client.on('error', (err) => console.error('Redis hatası:', err.message));

// Redis çalışmazsa servis çökmesin: hatayı logla, cache yokmuş gibi devam et
async function getCache(key) {
  try {
    const value = await client.get(key);
    return value ? JSON.parse(value) : null;
  } catch (err) {
    console.error('Cache okunamadı:', err.message);
    return null;
  }
}

async function setCache(key, value) {
  try {
    await client.setEx(key, TTL_SECONDS, JSON.stringify(value));
  } catch (err) {
    console.error('Cache\'e yazılamadı:', err.message);
  }
}

module.exports = { client, getCache, setCache };
