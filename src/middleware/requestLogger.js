// Her istek bitince "GET /weather/istanbul 200 12ms" gibi bir satır yazar
function requestLogger(req, res, next) {
  const start = Date.now();

  // 'finish': cevap tamamen gönderildiğinde çalışır
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`);
  });

  next();
}

module.exports = requestLogger;
