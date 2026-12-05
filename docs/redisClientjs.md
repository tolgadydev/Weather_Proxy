1. Redis kütüphanesinden bir araç almak

const { createClient } = require('redis');

require('redis'): Aşama 0'da npm install ile indirdiğimiz Redis kütüphanesini dosyaya alıyor. Kütüphane node_modules klasöründe duruyor.

{ createClient }: Kütüphanenin içinde birçok araç var ama bize sadece biri lazım: createClient. Süslü parantez, "kutunun içinden sadece bunu çıkar" demek.

createClient ne işe yarar? Redis'le konuşacak bir bağlantı nesnesi üretir.




2. Bağlantı nesnesini oluşturmak

const client = createClient();

createClient(): Redis'le konuşacak nesneyi oluşturur. Ona client (istemci) adını verdik.

Parantezin içi boş, yani varsayılan adres kullanılır: bu bilgisayar, 6379 numaralı port (localhost:6379). Docker ile Redis'i başlatırken de bu portu açacağız.

Önemli: Bu satır Redis'e bağlanmaz, sadece bağlantıyı hazırlar. Telefon benzetmesiyle: telefonu eline aldın ama henüz aramadın. Asıl bağlanma işi (client.connect()) ileride, servis başlarken index.js'te yapılacak.

Neden böyle? Testler bu dosyayı içe aldığında Redis'e bağlanmaya çalışmasın diye. Böylece testler Docker kapalıyken de çalışabiliyor.


3. Cache'ten okuma fonksiyonu (şimdilik boş)

async function getCache(key) {}

getCache: "Cache'ten getir" demek. key (anahtar) parametresi alıyor, örneğin 'weather:istanbul'.

async: İçinde bekleme gerektiren işler olacak. Redis'ten cevap gelmesi kısa da olsa zaman alır.

{}: Gövde boş. Yani şu an hiçbir şey yapmıyor ve undefined döndürüyor.

Bitince ne yapacak? Redis'e "bu anahtarda bir şey var mı?" diye soracak:
    Varsa, kayıtlı yazıyı tekrar JavaScript nesnesine çevirip döndürecek.
    Yoksa null döndürecek, yani "cache'te yok".


4. Cache'e yazma fonksiyonu (şimdilik boş)

async function setCache(key, value) {}


setCache: "Cache'e kaydet" demek. İki şey alıyor: key (nereye) ve value (ne kaydedilecek, yani hava durumu nesnesi).

Bu da şimdilik boş.

Bitince ne yapacak? Hava durumu nesnesini yazıya (JSON) çevirip Redis'e 600 saniyelik (10 dakika) bir ömürle kaydedecek. Neden yazıya çeviriyoruz? Redis nesne saklayamaz, sadece yazı saklayabilir. 10 dakika dolunca Redis kaydı kendiliğinden siler. Buna TTL (time to live, "yaşam süresi") deniyor.





5. Dışarıya vermek


module.exports = { client, getCache, setCache };

Bu dosyadan dışarıya üç şey veriliyor:

getCache ve setCache: Route dosyası (routes/weather.js) bunları kullanacak.
client: Neden bağlantı nesnesini de dışarı veriyoruz? İki sebep var:

    1) Testler için: Test, client.get ve client.setEx komutlarını sahteleriyle değiştiriyor. Böylece 2) gerçek Redis'e gitmeden fonksiyonlarımızı deneyebiliyoruz.
Servisi başlatmak için: index.js servis açılırken client.connect() ile Redis'e bağlanacak.



Özet
Satır	                        Ne yapıyor
require('redis')	         Redis kütüphanesini al
createClient()	             Redis bağlantısını hazırla (henüz bağlanma)
getCache	                 Cache'ten oku (şimdilik boş)
setCache	                 Cache'e 10 dakikalığına yaz (şimdilik boş)
module.exports	             Route, test ve index.js kullanabilsin diye dışarı ver


Lokanta benzetmesine dönersek: Bu dosya tezgâh. getCache "tezgâhta hazır cevap var mı?" diye bakıyor. setCache mutfaktan gelen cevabın bir kopyasını tezgâha bırakıyor, 10 dakika sonra da kopya kendiliğinden atılıyor. Şu an tezgâh kuruldu ama raflar henüz boş.