require('dotenv').config();
const app = require('./app');
const { client: redisClient } = require('./cache/redisClient');

const port = process.env.PORT || 3000;

redisClient
  .connect()
  .then(() => console.log('Redis bağlantısı kuruldu'))
  .catch((err) => console.error('Redis\'e bağlanılamadı:', err.message));

app.listen(port, () => {
  console.log(`Servis çalışıyor: http://localhost:${port}`);
});




// src/index.js servisi başlatan dosya. npm run dev yazınca ilk bu dosya çalışır.


// require('dotenv').config();
// const app = require('./app');

// const port = process.env.PORT || 3000;

// app.listen(port, () => {
//   console.log(`Servis çalışıyor: http://localhost:${port}`);
// });


// 1. Gizli ayarları yüklemek


// require('dotenv').config();

// dotenv paketini alıp hemen .config() fonksiyonunu çalıştırıyoruz.
// Ne yapıyor? Proje klasöründeki .env dosyasını okuyor ve içindeki her satırı programın kullanabileceği bir ayar hâline getiriyor.

// Örneğin .env içinde şunlar yazıyorsa:

// OPENWEATHER_API_KEY=abc123
// PORT=3000

// bu satırdan sonra kodun her yerinde process.env.OPENWEATHER_API_KEY ve process.env.PORT kullanılabilir.

// Neden en üstte? Diğer dosyalar bu ayarlara ihtiyaç duyabilir. Ayarlar önce yüklenmeli ki herkes kullanabilsin. Aşama 2'de API anahtarını bu yolla okuyacağız.



// 2. Uygulamayı almak

// const app = require('./app');

// app.js dosyasında module.exports = app ile dışarı verdiğimiz uygulamayı burada alıyoruz.
// ./ "aynı klasördeki" demek. index.js ile app.js ikisi de src/ içinde.
// .js uzantısını yazmaya gerek yok, Node kendisi tamamlar.


// 3. Port numarasını belirlemek

// const port = process.env.PORT || 3000;

// process.env: Programın "ortam ayarları". .env'den yüklenenler de buraya gelir.

// || (veya): "Soldaki varsa onu kullan, yoksa sağdakini."
// Yani .env içinde PORT yazıyorsa o kullanılır, yazmıyorsa 3000 kullanılır.

// Port nedir? Bilgisayarındaki "kapı numarası". Bir bilgisayarda aynı anda birçok program internet bağlantısı kullanabilir. Hangi isteğin hangi programa gideceğini port numarası belirler. localhost:3000 "bu bilgisayarın 3000 numaralı kapısı" demek.


// 4. Servisi başlatmak

// app.listen(port, () => {
//   console.log(`Servis çalışıyor: http://localhost:${port}`);
// });

// app.listen(port, ...): "Bu kapıyı aç ve gelen istekleri dinlemeye başla." Asıl başlatma işi bu satırda oluyor.
// () => { ... }: Servis açılınca bir kere çalışacak fonksiyon.
// console.log(...): Terminale yazı yazar. Böylece servisin açıldığını ve hangi adreste çalıştığını görürsün.

// Bu satırdan sonra program kapanmaz. Siz durdurana kadar (Ctrl+C) açık kalıp istek bekler.


// Testteki listen(0) ile farkı

// 	                              index.js	                     health.test.js
// Port	                   3000 (ya da .env'deki)	      0, yani rastgele boş bir port
// Ne kadar açık kalır	       Sen durdurana kadar	          Test bitince kapanır
// Amacı	                     Gerçek kullanım	                 Otomatik kontrol