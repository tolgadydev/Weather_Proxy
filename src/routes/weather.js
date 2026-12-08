const express = require('express');
const weatherApi = require('../services/weatherApi');
const cache = require('../cache/redisClient');
const AppError = require('../AppError');

const router = express.Router();

// Harfle başlar; harf, boşluk, nokta, kesme, tire içerebilir; isteğe bağlı ",tr" gibi 2 harfli ülke kodu
// \p{L}: herhangi bir dildeki harf (ş, ğ, ü dahil). u bayrağı bunu açar, i bayrağı büyük/küçük harfi önemsemez.
const CITY_PATTERN = /^\p{L}[\p{L} .'-]*(,[a-z]{2})?$/iu;
const MAX_CITY_LENGTH = 50;

router.get('/:city', async (req, res) => {
  const city = req.params.city.trim().toLowerCase();
  if (city.length > MAX_CITY_LENGTH || !CITY_PATTERN.test(city)) {
    throw new AppError('Geçersiz şehir adı', 400);
  }

  const key = `weather:${city}`;

  const cached = await cache.getCache(key);
  if (cached) {
    return res.json({ ...cached, source: 'cache' });
  }

  const weather = await weatherApi.getWeather(city);
  await cache.setCache(key, weather);
  res.json({ ...weather, source: 'api' });
});

module.exports = router;




