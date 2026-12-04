Bu dosya, src/routes/weather.js, /weather/:city adresinin yönlendiricisi (router). İstek gelince ne yapılacağını tanımlıyor.

1. Gerekli araçları almak

const express = require('express');
const weatherApi = require('../services/weatherApi');

express: Router oluşturmak için lazım.
weatherApi: Hava durumunu getiren dosya. ../ ile routes/ klasöründen çıkıp services/ klasörüne giriyoruz.
Dikkat: Burada { getWeather } diye süslü parantezle almadık, nesnenin tamamını weatherApi olarak aldık. Aşağıda weatherApi.getWeather(...) diye çağırıyoruz. Bunun bir sebebi var, aşağıda açıklayacağım.

2. Router oluşturmak

const router = express.Router();

Router, adresleri gruplamaya yarayan küçük bir uygulama gibi.
Benzetme: app lokantanın ana menüsü. Router ise menüdeki bir bölüm, mesela "Çorbalar". Hava durumuyla ilgili tüm adresler bu bölümde toplanıyor.
Neden ayrı dosya? app.js her adresi içine alırsa zamanla çok büyür. Her konunun kendi dosyası olunca düzenli kalır.


3. Adresi tanımlamak

router.get('/:city', async (req, res) => {

router.get: app.get ile aynı mantık. "Biri bu adrese GET isteği atarsa..."

'/:city': İki nokta üst üste (:) bu kısmın değişken olduğunu söyler.
/istanbul gelirse city = istanbul
/ankara gelirse city = ankara


4. Hava durumunu getirmek


 const weather = await weatherApi.getWeather(req.params.city);


req.params.city: Adresteki değişken kısım. /weather/istanbul için 'istanbul'. Hatırlarsan req'i ilk kez burada kullanıyoruz.
params: Adresteki : ile tanımlanan değişkenlerin tutulduğu yer.
weatherApi.getWeather(...): Hava durumunu getiren fonksiyonu çağırıyor.
await: Sonuç gelene kadar bekliyor. Gelince weather değişkenine koyuyor.


5. Cevabı göndermek

  res.json(weather);
});

Gelen sade hava durumu nesnesini JSON olarak kullanıcıya gönderiyor:

{ "city": "Istanbul", "temperature": 18.5, "description": "parçalı bulutlu", ... }


6. Dışarı vermek

module.exports = router;

Router'ı dışarı veriyor. app.js bunu alıp /weather adresine bağlıyor.



Bir istek baştan sona nasıl ilerliyor?
 1. Kullanıcı http://localhost:3000/weather/istanbul adresine girer.
 2. app.js: "/weather ile başlıyor, weather router'ına gönder."
 3. Router: "/istanbul kısmı /:city kalıbına uyuyor, city = istanbul."
 4. getWeather('istanbul') çağrılır ve OpenWeatherMap'ten veri gelir.
 5. Sade nesne JSON olarak kullanıcıya gönderilir.