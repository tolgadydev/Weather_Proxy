const express = require('express');

const app = express();

// Logger en başta olmalı ki her isteği görsün
app.use(require('./middleware/requestLogger'));

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Hız sınırı sadece /weather için; /health serbest
app.use('/weather', require('./middleware/rateLimiter'), require('./routes/weather'));

// Hata yakalayıcı en sonda olmalı
app.use(require('./middleware/errorHandler'));

module.exports = app;


// src/app.js, UYGULAMANIN KENDİSİ.

// 1. Express'i almak

// const express = require('express');

// require('express'): Daha önce npm install ile indirdiğimiz Express kütüphanesini dosyaya alıyoruz.
// Testteki require('node:test') ile farkı şu: node: ile başlayanlar Node'un içinde hazır gelir. express ise dışarıdan indirdiğimiz bir paket ve node_modules klasöründe duruyor.
// const: "Bu değişkene başka bir değer atanmayacak" demek. Express'i bir kere alıyoruz, değiştirmiyoruz.


// 2. Uygulamayı oluşturmak

// const app = express();

// express() çağrısı yeni, boş bir web uygulaması oluşturur.
// Benzetme: Bir lokanta binası kiraladın ama henüz menü yok. app o bina. Şimdi menüye yemek, yani adres ekleyeceğiz.

// 3. /health adresini tanımlamak

// app.get('/health', (req, res) => {
//   res.json({ status: 'ok' });
// });

// Dosyanın asıl işi burada. Parça parça bakalım:

// app.get: "Biri bu adrese GET isteği atarsa..." GET, "bana bilgi ver" türünde bir istek. Tarayıcıya bir adres yazdığında tarayıcı GET isteği atar.
// '/health': Hangi adres için çalışacağı. Yani http://localhost:3000/health.
// (req, res) => { ... }: İstek gelince çalışacak fonksiyon. => fonksiyon yazmanın kısa yolu.
// req (request, istek): Gelen istekle ilgili bilgiler, yani kim sordu ve ne sordu. Burada kullanmıyoruz ama Aşama 2'de şehir adını buradan okuyacağız.
// res (response, cevap): Geri göndereceğimiz cevap.
// res.json({ status: 'ok' }): Cevap olarak {"status":"ok"} gönder. .json bu nesneyi JSON formatına çevirip yollar. Durum kodunu belirtmedik, bu durumda Express otomatik olarak 200 gönderir.

// Benzetme: Menüye "Müşteri health isterse ona ok de" diye bir satır ekledik.


// 4. Dışarıya vermek

// module.exports = app;

// Bu dosyanın dışarıya ne verdiğini belirler.
// Bir başka dosya require('./app') yazınca bu app'i alır.
// Bizde app'i iki dosya kullanıyor:
// src/index.js: app'i alıp 3000 portunda başlatıyor (gerçek servis).
// test/health.test.js: app'i alıp boş bir portta başlatıyor (test).

// Bu satır olmasaydı iki dosya da app'e ulaşamazdı.

// Neden app.listen burada değil?

// Bu dosya uygulamayı sadece tanımlıyor, başlatmıyor. Başlatma işini index.js yapıyor. Böylece:

// Gerçek servis index.js üzerinden 3000 portunda açılıyor.
// Testler app'i kendi seçtikleri boş portta açabiliyor.

// Bu dosyanın içinde listen(3000) olsaydı, test her çalıştığında 3000 portunu açmaya çalışırdı. Senin servisin zaten açıksa da çakışırdı.


// Özet

// Dosya üç şey yapıyor:

// Boş bir web uygulaması oluşturuyor.
// /health adresine {status: "ok"} cevabı veren bir kural ekliyor.
// Uygulamayı başka dosyaların kullanabilmesi için dışarı veriyor.