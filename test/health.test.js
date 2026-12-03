const { test } = require('node:test');
const assert = require('node:assert');
const { once } = require('node:events');
const app = require('../src/app');

test('GET /health, 200 ve { status: "ok" } döner', async (t) => {
  // Servisi boş bir portta başlat, test bitince kapat
  const server = app.listen(0);
  t.after(() => server.close());
  await once(server, 'listening');
  const { port } = server.address();

  const res = await fetch(`http://localhost:${port}/health`);

  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(await res.json(), { status: 'ok' });
});





// const { test } = require('node:test');
// const assert = require('node:assert');
// const { once } = require('node:events');
// const app = require('../src/app');


// require başka bir dosyadan ya da Node'un kendi içinden bir şey almak demek. Alışveriş listesi gibi düşün: "bu işi yaparken şunlar lazım."

// test: Bir test tanımlamamızı sağlayan fonksiyon. Node'un içinde hazır geliyor (node: ile başlayanlar hep Node'un kendi araçları).
// assert: Kontrol aracı. "Bu değer şuna eşit olmalı, değilse testi başarısız say" der.
// once: Bir olayın olmasını bekleyen yardımcı. Aşağıda "servis açılana kadar bekle" için kullanıyoruz.
// app: Bizim yazdığımız uygulama, src/app.js dosyasından geliyor. ../ "bir üst klasöre çık" demek: test/ klasöründen çıkıp src/ klasörüne giriyoruz.


// -----------------------------------------------------------------

// test('GET /health, 200 ve { status: "ok" } döner', async (t) => {

// Tırnak içindeki yazı testin adı. Test başarısız olursa ekranda bu ad görünür, neyin bozulduğunu hemen anlarsın.
// async: Bu fonksiyonun içinde beklememiz gereken işler var (servisin açılması, cevabın gelmesi). async yazınca içeride await kullanabiliyoruz.
// t: Test hakkında bilgi ve araçlar taşıyan bir nesne. Aşağıda "test bitince şunu yap" demek için kullanıyoruz.


// -----------------------------------------------------------------

//   const server = app.listen(0);
//   t.after(() => server.close());
//   await once(server, 'listening');
//   const { port } = server.address();


// app.listen(0): Servisi başlat. Normalde listen(3000) deriz. 0 ise "boş olan herhangi bir portu seç" anlamına geliyor. Böylece senin çalışan servisinle çakışmıyor.
// t.after(...): "Test bitince servisi kapat." Kapatmazsak test sonsuza kadar açık kalır.
// await once(server, 'listening'): Servis "hazırım, dinliyorum" diyene kadar bekle. Beklemezsek servis açılmadan istek atarız ve hata alırız.
// server.address(): Seçilen port numarasını öğreniyoruz. { port } yazımı, gelen bilgilerin içinden sadece port'u çekip almanın kısa yolu.


// -----------------------------------------------------------------

// const res = await fetch(`http://localhost:${port}/health`);

// fetch: Bir adrese istek atar, tarayıcı adres çubuğuna adres yazmak gibi.
// ` (ters tırnak) ve ${port}: Yazının içine bir değişken yerleştirmek. Port 54321 ise adres http://localhost:54321/health olur.
// await: Cevap gelene kadar bekle.
// res: Gelen cevap (response).


// -----------------------------------------------------------------

//   assert.strictEqual(res.status, 200);
//   assert.deepStrictEqual(await res.json(), { status: 'ok' });

// strictEqual(a, b): "a ile b birebir aynı olmalı." Burada durum kodu 200 (her şey yolunda) olmalı. Hatırlarsan ilk çalıştırmada 404 !== 200 hatası buradan gelmişti.
// deepStrictEqual: Nesnelerin içini karşılaştırır. { status: 'ok' } gibi nesnelerde normal eşitlik işe yaramaz, içerikleri tek tek karşılaştırmak gerekir.
// res.json(): Gelen cevabı JavaScript nesnesine çevirir. Bu da beklenen bir işlem, o yüzden önünde await var.

// Özet

// Test şunu söylüyor: "Servisi aç, /health adresine sor, 200 kodu ve {status: 'ok'} cevabı gelsin, sonra servisi kapat."

// Bu kalıbı (servisi aç, istek at, cevabı kontrol et) sonraki aşamalarda sık kullanacağız. O yüzden bu testi anlamak sonraki testlerin çoğunu anlamak demek.