const { test } = require('node:test');
const assert = require('node:assert');


test: Bir test tanımlamamızı sağlayan fonksiyon. Node'un içinde hazır geliyor. node: ile başlayanlar hep Node'un kendi araçları.

assert: Kontrol aracı. "Bu değer şuna eşit olmalı, değilse testi başarısız say" der.

Bunları health.test.js'den tanıyorsun. Fark şu: burada once yok, çünkü bu testte servis başlatmıyoruz. Doğrudan fonksiyonları çağırıyoruz.

const { client, getCache, setCache } = require('../src/cache/redisClient');

Cache dosyasının dışarı verdiği üç şeyi alıyoruz.
getCache ve setCache: test edeceğimiz fonksiyonlar.
client: Redis bağlantı nesnesi. Bunu almamızın sebebi, içindeki Redis komutlarını sahteleriyle değiştirebilmek. Cache dosyasında client'ı neden dışarı verdiğimizin cevabı tam olarak bu.

// Testlerde gerçek Redis'e bağlanmıyoruz; Redis komutlarını sahteleriyle değiştiriyoruz.

3. Birinci test: setCache doğru şekilde kaydediyor mu?

test('setCache, veriyi JSON olarak 600 saniye TTL ile kaydeder', async (t) => {

Tırnak içi testin adı. Başarısız olursa ekranda bu yazı görünür.
async: İçeride bekleme gerektiren işler var.
t: Test araçları. Burada sahte fonksiyon oluşturmak için kullanıyoruz.


  const setExMock = t.mock.method(client, 'setEx', async () => 'OK');

Testin en önemli satırı bu. Parça parça bakalım:

t.mock.method(client, 'setEx', ...): "client nesnesinin içindeki setEx komutunu, şu sahte fonksiyonla değiştir" demek.
setEx: Redis'in "kaydet ve şu kadar saniye sonra sil" komutu. Gerçek kod bunu kullanacak.
async () => 'OK': Sahte fonksiyon. Hiçbir şey kaydetmiyor, sadece gerçek Redis'in verdiği cevabı ('OK') taklit ediyor.
setExMock: Sahte fonksiyonun kendisi. İşe yarayan özelliği şu: kendisinin hangi bilgilerle çağrıldığını not alıyor. Testin sonunda bu notlara bakacağız.
t.mock ile yapıldığı için test bitince gerçek setEx otomatik geri geliyor.


Benzetme: Postacının yerine bir “kayıt memuru” koyduk. Mektupları göndermiyor, sadece “bana şu adrese şu mektup verildi” diye deftere yazıyor.

  await setCache('weather:istanbul', { temperature: 18.5 });

Test ettiğimiz fonksiyonu çağırıyoruz: "weather:istanbul anahtarıyla { temperature: 18.5 } nesnesini kaydet."
await: Fonksiyonun işini bitirmesini bekle.


  assert.deepStrictEqual(setExMock.mock.calls[0].arguments, [
    'weather:istanbul',
    600,
    '{"temperature":18.5}',
  ]);

Kontrolün yapıldığı yer:

setExMock.mock.calls: Sahte fonksiyonun tuttuğu defter, yani kaç kere ve nasıl çağrıldığı.
[0]: İlk çağrı. Programlamada sayma 0'dan başlar.
.arguments: O çağrıda verilen bilgiler.
Beklenen üç bilgi:
'weather:istanbul': Doğru anahtar.
600: TTL, yani 600 saniye (10 dakika) sonra silinsin.
'{"temperature":18.5}': Nesnenin yazıya çevrilmiş hâli. Tırnak içinde olduğuna dikkat et, bu artık nesne değil bir yazı. Redis yazı sakladığı için setCache nesneyi yazıya (JSON) çevirmek zorunda.

Kısacası test şunu soruyor: "setCache, Redis'e doğru anahtarı, 10 dakikalık ömrü ve yazıya çevrilmiş veriyi verdi mi?"



4. İkinci test: Cache’te kayıt varsa

test('getCache, kayıt varsa nesneye çevirip döner', async (t) => {
  t.mock.method(client, 'get', async () => '{"temperature":18.5}');

  
Bu sefer Redis'in okuma komutu get'i taklit ediyoruz.
Sahte fonksiyon, Redis'te kayıt varmış gibi davranıp yazı hâlindeki veriyi döndürüyor: '{"temperature":18.5}'.

  assert.deepStrictEqual(await getCache('weather:istanbul'), { temperature: 18.5 });
});

getCache'i çağırıyoruz ve sonucun nesne olmasını bekliyoruz: { temperature: 18.5 }, tırnaksız.
Yani getCache Redis'ten gelen yazıyı tekrar nesneye çevirmek zorunda. Birinci testin tersi.
deepStrictEqual: Nesnelerin içini tek tek karşılaştırır. Nesnelerde normal eşitlik işe yaramaz.


5. Üçüncü test: Cache’te kayıt yoksa

test('getCache, kayıt yoksa null döner', async (t) => {
  t.mock.method(client, 'get', async () => null);

Sahte get bu sefer null döndürüyor. Gerçek Redis de aranan anahtar yoksa böyle cevap verir.
Bu durum iki şekilde olabilir: bu şehir hiç sorulmamıştır ya da 10 dakika dolmuş ve kayıt silinmiştir.

  assert.strictEqual(await getCache('weather:istanbul'), null);
});

getCache da null döndürmeli, yani "cache'te yok".
Bu neden önemli? Route bu cevaba bakıp karar verecek: null ise API'ye gidecek. Buna cache miss deniyor.
strictEqual: Burada nesne değil tek bir değer karşılaştırdığımız için deep'e gerek yok.




Özet
Test	          Sahte Redis ne yapıyor	                    Bizim fonksiyondan beklenen
1	           setEx çağrılarını deftere yazıyor	   Doğru anahtar, 600 sn ve yazıya çevrilmiş veri vermeli
2	            get yazı döndürüyor (kayıt var)	             Yazıyı nesneye çevirip döndürmeli
3	            get null döndürüyor (kayıt yok)                     	null döndürmeli





erçek setEx sahte bir fonksiyonla değişiyor. setExMock ise o sahte fonksiyonun kumandası.

Satırı üç parçaya bölelim:
const setExMock = t.mock.method(client, 'setEx', async () => 'OK');
//    ↑ 3                         ↑ 1               ↑ 2

client, 'setEx': Değiştirilecek olan, client nesnesinin içindeki gerçek setEx, yani Redis'e kayıt yapan komut.
async () => 'OK': Yerine konacak sahte fonksiyon. Hiçbir şey kaydetmiyor, sadece 'OK' diyor.
setExMock: t.mock.method'un geri verdiği şey. Bu bir fonksiyon değil, sahte fonksiyonu izlemeye yarayan bir nesne. Kaç kere çağrıldığını ve hangi bilgilerle çağrıldığını bunun üzerinden okuyoruz.


Satır çalışmadan önce ve sonra
	                                   client.setEx                 	                           setExMock
Satırdan önce	                       Gerçek Redis komutu	                                          Yok
Satırdan sonra	                  Sahte fonksiyon ('OK' döndürüyor)	                     Sahte fonksiyonun defteri/kumandası
Test bitince	                   Gerçek komut otomatik geri geliyor	                        Artık kullanılmıyor






