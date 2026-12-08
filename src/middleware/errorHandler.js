const AppError = require('../AppError');

// Express, 4 parametreli bu fonksiyonu "hata yakalayıcı" olarak tanır
function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  console.error(err);
  res.status(500).json({ error: 'Beklenmeyen bir hata oluştu' });
}

module.exports = errorHandler;
