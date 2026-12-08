const { rateLimit } = require('express-rate-limit');

// Aynı kişi (IP adresi) 1 dakikada en fazla 60 istek atabilir; fazlası 429 alır
const rateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 60,
  message: { error: 'Çok fazla istek. Lütfen bir dakika sonra tekrar deneyin.' },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = rateLimiter;
