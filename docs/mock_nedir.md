MOCK NEDİR?

Mock, test sırasında gerçek bir şeyin yerine koyduğumuz sahte bir kopya.

Basit benzetme

Bir film çekiliyor ve sahnede araba patlayacak. Gerçek bir arabayı patlatmak hem pahalı hem tehlikeli, üstelik her tekrar çekimde yeni araba gerekir. Bu yüzden maket bir araba kullanırlar. Kamerada aynı görünür ama kontrol tamamen senin elindedir.

Mock da kodun için o maket araba.


Bizim projede neden lazım?

Aşama 2'de servisimiz OpenWeatherMap'e fetch ile istek atacak. Testlerde bu isteği gerçekten atarsak şu sorunlar çıkar:

Sorun	                                             Açıklama
İnternet gerekir	              İnternet yoksa test başarısız olur, oysa kodumuz doğru olabilir.
Yavaş	                          Her istek yarım saniye sürebilir. Yüzlerce test olunca dakikalar eder.
Kota harcar	                      Ücretsiz API'nin günlük bir istek sınırı var. Testler bunu yer.
Cevap sürekli değişir	          Bugün İstanbul 12°C, yarın 8°C. "Sıcaklık 12 olmalı" diye test yazamazsın.
Hataları deneyemezsin	          "API çöktüğünde servisimiz ne yapıyor?" sorusunu test etmek için OpenWeatherMap'in çökmesini bekleyemezsin.


MOCK BU SORUNLARIN HEPSİNİ ÇÖZÜYOR



Nasıl çalışıyor?

Test başlamadan önce fetch'e şunu diyoruz: "Gerçekten internete gitme. Biri seni çağırırsa şu hazır cevabı ver."

Basitleştirilmiş bir örnek:

const { mock } = require('node:test');

// fetch'i sahtesiyle değiştir
mock.method(globalThis, 'fetch', async () => ({
  ok: true,
  status: 200,
  json: async () => ({ main: { temp: 12 }, weather: [{ description: 'bulutlu' }] }),
}));


Bundan sonra kodumuz fetch çağırdığında internete gitmez. Anında 12°C, bulutlu cevabını alır. Kodumuz bunun sahte olduğunu bilmez, gerçek cevap sanır.

Hata durumlarını denemek de aynı kolaylıkta:

"Şehir yok" testi: Mock status: 404 döndürür. Servisimiz kullanıcıya 404 veriyor mu, kontrol ederiz.
"API çöktü" testi: Mock hata fırlatır. Servisimiz çökmeden 503 veriyor mu, kontrol ederiz.
Neyi test etmiş oluyoruz?

Burada önemli bir ayrım var:

OpenWeatherMap'in çalışıp çalışmadığını test etmiyoruz. O bizim işimiz değil.
Kendi kodumuzu test ediyoruz: Gelen cevabı doğru okuyor muyuz, sadeleştiriyor muyuz, hataları düzgün yönetiyor muyuz?

Gerçek API ile çalıştığını ise en sonda bir kere, kendi API anahtarınla tarayıcıda deneyerek göreceğiz.

Dikkat edilecek bir nokta

Mock'u abartmamak lazım. Her şeyi sahtesiyle değiştirirsen sonunda sadece kendi uydurduğun şeyleri test etmiş olursun. Kural şu: sadece kontrolümüz dışındaki şeyleri (internet, dış API, saat gibi) mock'la, kendi kodunu gerçek hâliyle çalıştır.
