const express = require('express');
const weatherApi = require('../services/weatherApi');

const router = express.Router();

router.get('/:city', async (req, res) => {
  const weather = await weatherApi.getWeather(req.params.city);
  res.json(weather);
});

module.exports = router;




