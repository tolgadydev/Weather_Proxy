const express = require('express');
const weatherApi = require('../services/weatherApi');
const cache = require('../cache/redisClient');

const router = express.Router();

router.get('/:city', async (req, res) => {
  const city = req.params.city.toLowerCase();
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




