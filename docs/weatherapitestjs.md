1. Gerekli araçları almak

const { test } = require('node:test');
const assert = require('node:assert');
const { getWeather } = require('../src/services/weatherApi');


test ve assert'ü health testinden tanıyorsun.
getWeather: Test edeceğimiz fonksiyon. src/services/weatherApi.js dosyasından gelecek, ama o dosya henüz yok. Bu yüzden test ilk çalıştığında kırmızı yanacak.
{ getWeather } süslü parantez: O dosya birden fazla şey dışarı verebilir. Süslü parantezle "içinden sadece getWeather'ı al" diyoruz. app.js'de tek bir şey (app) verdiğimiz için orada süslü parantez yoktu.



2. Sahte API cevabı


const fakeApiResponse = {
  name: 'Istanbul',
  main: { temp: 18.5, humidity: 72 },
  weather: [{ description: 'parçalı bulutlu' }],
  wind: { speed: 4.1 },
};


OpenWeatherMap'in gerçekte gönderdiği cevabın kısaltılmış bir kopyası. Gerçek cevapta onlarca alan var. Burada sadece bizim kullanacaklarımız duruyor.
Yapı gerçek API'ye birebir uyuyor: sıcaklık main.temp içinde, açıklama weather dizisinin ilk elemanında. Bu önemli, çünkü kodumuz gerçek cevapta da aynı yerlere bakacak.
weather: [{ ... }] köşeli parantez: Bu bir dizi (liste). OpenWeatherMap aynı anda birden fazla hava durumu verebiliyor, mesela "yağmurlu" ve "sisli". Biz sadece ilkini kullanacağız.



3. Mock yardımcı fonksiyonu

function mockFetch(t) {
  return t.mock.method(globalThis, 'fetch', async () => ({
    ok: true,
    json: async () => fakeApiResponse,
  }));
}


İki test de aynı mock'a ihtiyaç duyduğu için tekrar yazmamak adına küçük bir fonksiyona koyduk.

t.mock.method(nesne, 'isim', yeniHali): "Bu nesnedeki şu fonksiyonu yerine şunu koy."

globalThis: Kodun her yerinden erişilebilen ortak alan. fetch orada duruyor.
'fetch': Değiştirilecek fonksiyonun adı.
async () => ({ ... }): Yerine koyulan sahte fetch. Çağrılınca internete gitmeden hemen bir cevap döner.

Sahte cevabın içi:

ok: true: "İstek başarılı." Gerçek fetch cevabında da bu alan var. 200-299 arası kodlarda true olur.
json: async () => fakeApiResponse: Kodumuz res.json() çağırınca sahte veriyi alır.

t.mock neden t üzerinden? Mock'u testin kendisine bağlıyor. Yorumda yazdığı gibi, test bitince gerçek fetch otomatik geri gelir. Böylece bir testin mock'u diğer testleri bozmaz.
return: Mock'u geri veriyoruz. İlk test bunu kullanarak "fetch kaç kere, hangi adresle çağrıldı?" diye soracak.



t.mock OLAYI NEDİR?

t, test bağlamı (İngilizce "test context"). Node'un test aracı her testi çalıştırırken o teste özel bir yardımcı nesne oluşturuyor ve fonksiyona parametre olarak veriyor. t o nesne.

Nereden geliyor?

test('testin adı', async (t) => {
  // burada t kullanılabilir
});

test(...)'e iki şey veriyoruz: testin adı ve çalışacak fonksiyon.
Node testi çalıştırırken bu fonksiyonu kendisi çağırıyor ve içine t'yi koyuyor.
Biz t'yi oluşturmuyoruz, Node hazır veriyor. Bizim işimiz parantez içinde ona bir isim vermek.

t sadece bir isim. (baglam) => ... da yazabilirdin, aynı şekilde çalışırdı. Kısa ve yaygın olduğu için herkes t kullanıyor (test'in baş harfi).

Benzetme

Bir sınava giriyorsun ve görevli her öğrenciye kendi masasında bir kalem, bir silgi ve bir zil veriyor. Sınav bitince bunları toplayıp masayı temizliyor.

t o masadaki araç seti. Her teste ayrı bir set veriliyor, test bitince her şey toplanıyor.


İçinde neler var? (bizim kullandıklarımız)
Kullanım	                           Ne yapar	                              Nerede gördün
t.after(() => ...)	               "Test bitince şunu yap"	             Health testinde servisi kapatmak için
t.mock.method(...)	         Bir fonksiyonu sahtesiyle değiştirir	       weatherApi testinde fetch için


t.mock'un önemli farkı

Mock oluşturmanın iki yolu var:

const { mock } = require('node:test');
mock.method(globalThis, 'fetch', ...);    // genel mock


t.mock.method(globalThis, 'fetch', ...);  // teste bağlı mock


Genel mock: Sahte fetch sen elle geri alana kadar kalır. Unutursan sonraki testler de sahte fetch kullanır ve kafa karıştırıcı hatalar çıkar.
t.mock: Sahte fetch bu teste bağlı. Test bitince Node gerçek fetch'i otomatik geri koyar.


Bizim testte t.mock kullanmamızın sebebi bu. Toparlamayı Node üstleniyor, biz unutsak bile testler birbirini bozmuyor.




4. Birinci test: doğru adrese mi istek atıyor?

test('getWeather, OpenWeatherMap\'e doğru adresle istek atar', async (t) => {


Testin adında \' var. Adın kendisi tek tırnakla yazıldığı için içerideki kesme işaretinin "yazı burada bitti" sanılmaması gerekiyor. \ onu sıradan bir karaktere çeviriyor.

  process.env.OPENWEATHER_API_KEY = 'test-key';
  const fetchMock = mockFetch(t);


Sahte bir API anahtarı koyuyoruz. Gerçek anahtarına gerek yok, nasılsa internete gitmeyeceğiz. Sadece kodun anahtarı adrese eklediğini kontrol edeceğiz.
Mock'u kurup fetchMock değişkenine alıyoruz



  await getWeather('istanbul');

Fonksiyonu çağırıyoruz. Bu testte dönen cevapla ilgilenmiyoruz, sadece fonksiyonun nasıl istek attığına bakacağız.


  assert.strictEqual(fetchMock.mock.callCount(), 1);


"fetch tam olarak 1 kere çağrılmış olmalı." Mock'lar kaç kere çağrıldıklarını kaydeder. 0 ise kod hiç istek atmamış, 2 ise gereksiz yere iki kere atmış demektir.


  const url = new URL(fetchMock.mock.calls[0].arguments[0]);

Bu satır biraz yoğun, parça parça bakalım:

mock.calls: Mock'un her çağrılışının kaydı.
[0]: İlk çağrı. Programlamada sayma 0'dan başlar.
.arguments[0]: O çağrıda fetch'e verilen ilk şey, yani adres.
new URL(...): Adres yazısını parçalarına ayıran hazır bir araç. Böylece adresi bütün hâlinde değil, parça parça kontrol edebiliyoruz.


  assert.strictEqual(url.origin + url.pathname, 'https://api.openweathermap.org/data/2.5/weather');


Örnek bir adres: https://api.openweathermap.org/data/2.5/weather?q=istanbul&appid=test-key&units=metric&lang=tr
origin: https://api.openweathermap.org, yani site.
pathname: /data/2.5/weather, yani sitedeki yol.
?'den sonrası sorgu parametreleri.
Bu satır "doğru siteye ve doğru yola gidiyor mu?" diye bakıyor.


  assert.strictEqual(url.searchParams.get('q'), 'istanbul');
  assert.strictEqual(url.searchParams.get('appid'), 'test-key');
  assert.strictEqual(url.searchParams.get('units'), 'metric');
  assert.strictEqual(url.searchParams.get('lang'), 'tr');

  searchParams.get('isim') ile ?'den sonraki her parametreyi tek tek okuyoruz:

q: Şehir adı (query, sorgu).
appid: API anahtarı. Anahtarın .env'den okunup adrese eklendiğini kanıtlıyor.
units=metric: Sıcaklık Celsius gelsin. Bu olmazsa OpenWeatherMap Kelvin gönderir: 18.5°C yerine 291.65 görürsün.
lang=tr: Açıklamalar Türkçe gelsin, "scattered clouds" yerine "parçalı bulutlu".



test('getWeather, ham cevabı sade bir nesneye çevirir', async (t) => {
  mockFetch(t);

  const result = await getWeather('istanbul');

Mock'u kuruyoruz. Bu sefer mock'u değişkene almıyoruz, çünkü kaç kere çağrıldığıyla ilgilenmiyoruz.
Bu sefer dönen sonuçla ilgileniyoruz, onu result'a alıyoruz.


  assert.deepStrictEqual(result, {
    city: 'Istanbul',
    temperature: 18.5,
    description: 'parçalı bulutlu',
    humidity: 72,
    windSpeed: 4.1,
  });


"Sonuç tam olarak bu nesne olmalı." deepStrictEqual nesnenin içini tek tek karşılaştırır.

Ham ve sade hâlin eşleşmesi:


Ham cevapta	                     Sade cevapta
name	                             city
main.temp	                      temperature
weather[0].description	          description
main.humidity	                   humidity
wind.speed	                      windSpeed