# Ders 3: Express, yani web sunucusunun nasıl çalıştığı

Bu dersin sonunda Aşama 4'te yazacağımız hata yönetimini anlamak için gereken her şeyi bilmiş olacaksın.

---

## Bölüm 1: Web nasıl konuşur? (HTTP)

Tarayıcı ile sunucu arasındaki konuşmanın kurallarına **HTTP** denir. Konuşma hep aynı şekilde ilerler: **bir istek gider, bir cevap gelir.**

```
Tarayıcı  ──── İSTEK ────►  Sunucu (bizim Express servisi)
          ◄─── CEVAP ─────
```

### İstek (request)

```
http://localhost:3000/weather/istanbul?units=metric
└─┬─┘ └───┬───┘ └┬─┘ └──────┬───────┘ └────┬─────┘
protokol  sunucu  port      yol          sorgu
```

| Parça | Örnek | Anlamı |
|---|---|---|
| **Yöntem (method)** | `GET` | Ne yapmak istiyorsun? |
| **Yol (path)** | `/weather/istanbul` | Neyle ilgili? |
| **Sorgu (query)** | `?units=metric` | Ek seçenekler (isteğe bağlı) |

**Yöntemler:**

| Yöntem | Anlamı |
|---|---|
| `GET` | "Bana bilgi ver" |
| `POST` | "Yeni bir şey oluştur" |
| `PUT` | "Bunu güncelle" |
| `DELETE` | "Bunu sil" |

Tarayıcının adres çubuğuna yazılan her adres `GET` isteği olarak gider. Bizim projede sadece `GET` kullanıyoruz.

### Cevap (response)

| Parça | Örnek | Anlamı |
|---|---|---|
| **Durum kodu** | `200` | İş nasıl sonuçlandı? |
| **Gövde (body)** | `{"city":"İstanbul",...}` | Asıl içerik |

### Durum kodları

| Aralık | Anlamı | Kimin hatası | Örnekler |
|---|---|---|---|
| **2xx** | Başarılı | Kimsenin değil | `200` her şey yolunda |
| **4xx** | İstekte sorun var | **İsteği atanın** | `400` geçersiz istek, `404` bulunamadı |
| **5xx** | Sunucuda sorun var | **Sunucunun** | `500` beklenmeyen hata, `502` dış servis bozuk cevap verdi, `503` servis kullanılamıyor, `504` dış servis zamanında cevap vermedi |

Aşama 4'ün temeli bu ayrım:
- Kullanıcı var olmayan bir şehir sordu → **kullanıcının** hatası → **404**
- Bizim API anahtarımız geçersiz → **bizim** hatamız → **5xx**

Şu an ikisinde de **500** dönüyor.

---

## Bölüm 2: Express'in temel yapısı

Node'un `http` modülüyle de sunucu yazılabilir ama zahmetlidir. **Express** bu işi kolaylaştıran bir pakettir.

`deneme/sunucu.js`:

```js
const express = require('express');

const app = express();

app.get('/merhaba', (req, res) => {
  res.send('Merhaba dünya');
});

app.listen(4000, () => {
  console.log('http://localhost:4000/merhaba adresine git');
});
```

```powershell
node deneme/sunucu.js
```

(Bizim servisle çakışmasın diye 4000 portu. Durdurmak için `Ctrl+C`.)

1. **`express()`:** Boş bir uygulama oluşturur (lokanta binası, menü boş).
2. **`app.get(adres, fonksiyon)`:** Menüye bir satır ekler.
3. **`app.listen(port)`:** Kapıyı açar, istekleri beklemeye başlar.

Projede 1 ve 2 `src/app.js`'te, 3 `src/index.js`'te. Testler uygulamayı kendi seçtikleri boş portta açabilsin diye ayrıldı.

Yöntemlere göre fonksiyonlar: `app.get`, `app.post`, `app.put`, `app.delete`.

---

## Bölüm 3: `req` ile isteği okumak

### `req.params`: Adresin içindeki değişkenler

```js
app.get('/sehir/:ad', (req, res) => {
  res.send(`Sorduğun şehir: ${req.params.ad}`);
});
```

- Başında `:` olan parça bir **değişkendir**.
- `/sehir/izmir` → `req.params.ad` = `'izmir'`

Bizim route'taki `/:city` ve `req.params.city` aynı kalıp.

### `req.query`: `?`'den sonraki seçenekler

```js
app.get('/ara', (req, res) => {
  res.send(`Aranan: ${req.query.kelime}, sayfa: ${req.query.sayfa}`);
});
```

`/ara?kelime=yağmur&sayfa=2` → `req.query.kelime` = `'yağmur'`, `req.query.sayfa` = `'2'`

Adresten gelen her şey **yazı** olarak gelir. Sayı lazımsa `Number(req.query.sayfa)` ile çevir.

| | `params` | `query` |
|---|---|---|
| Nerede | Adresin içinde, `/sehir/izmir` | `?`'den sonra, `?kelime=yağmur` |
| Zorunlu mu | Evet, yoksa adres eşleşmez | Hayır |
| Ne için | **Hangi** şey isteniyor | **Nasıl** isteniyor |

`weatherApi.js`'te OpenWeatherMap'e gönderdiğimiz `q`, `appid`, `units`, `lang` değerleri `query`'ydi (`searchParams.set`).

---

## Bölüm 4: `res` ile cevap göndermek

| Yazım | Ne yapar |
|---|---|
| `res.send('yazı')` | Düz yazı gönderir |
| `res.json({ ... })` | Nesneyi JSON olarak gönderir |
| `res.status(404)` | Durum kodunu ayarlar (tek başına **göndermez**) |
| `res.status(404).json({ ... })` | Ayarlar **ve** gönderir (zincirleme) |

Durum kodu belirtilmezse **200** gider.

### Her isteğe bir kere cevap verilir

```js
app.get('/hatali', (req, res) => {
  res.json({ a: 1 });
  res.json({ b: 2 });   // HATA: Cannot set headers after they are sent
});
```

Route'taki `return res.json(...)` bu yüzden var. `return` fonksiyonu bitirir, alttaki ikinci cevap hiç çalışmaz:

```js
if (cached) {
  return res.json({ ...cached, source: 'cache' });   // burada biter
}
res.json({ ...weather, source: 'api' });
```

**`...` (spread):** `{ ...cached, source: 'cache' }` → "`cached`'in bütün alanlarını kopyala, üstüne `source`'u ekle". Orijinal nesneye dokunulmaz.

---

## Bölüm 5: Router, yani adresleri gruplamak

`src/routes/weather.js`:

```js
const router = express.Router();
router.get('/:city', async (req, res) => { ... });
module.exports = router;
```

`src/app.js`:

```js
app.use('/weather', require('./routes/weather'));
```

Adresler birleşir:

```
app.use('/weather', ...)  +  router.get('/:city', ...)  =  /weather/:city
```

---

## Bölüm 6: Middleware (Aşama 4'ün anahtarı)

### Fikir

**Middleware**, istek route'a ulaşmadan önce araya giren bir fonksiyondur. Havaalanındaki kontrol noktaları gibi: yolcu (istek) uçağa (route) varmadan önce sırayla kontrollerden geçer.

```
İstek → [middleware 1] → [middleware 2] → [route] → Cevap
```

Kullanım örnekleri: loglama, giriş kontrolü, **hataları tek yerde yakalamak**.

### Yazımı

```js
function logla(req, res, next) {
  console.log(`${req.method} ${req.path}`);
  next();   // sıradakine geç
}

app.use(logla);
```

- **`next()`:** "İşim bitti, sıradakine ilet."
- Bir middleware ya `next()`'i çağırmalı ya da cevap göndermeli. İkisini de yapmazsa istek **takılı kalır**.
- Middleware'ler `app.use` ile **eklendikleri sırayla** çalışır.

### Deneme

`deneme/middleware.js`:

```js
const express = require('express');
const app = express();

app.use((req, res, next) => {
  console.log(`İstek geldi: ${req.method} ${req.path}`);
  next();
});

app.get('/a', (req, res) => res.send('A sayfası'));
app.get('/b', (req, res) => res.send('B sayfası'));

app.listen(4000, () => console.log('http://localhost:4000/a'));
```

Log bir kere yazıldı ama hem `/a`'da hem `/b`'de çalışır.

### Hata middleware'i

**Dört parametre** alan özel middleware:

```js
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Bir şeyler ters gitti' });
});
```

- Başta fazladan bir **`err`** parametresi var.
- Express parametre sayısına bakarak türünü anlar. `next`'i kullanmasan bile **dördünü de yazmak zorundasın**.
- Normal isteklerde **hiç çalışmaz**, sadece hata olunca devreye girer.
- **En sona**, bütün route'ların altına eklenir.

### Hata oraya nasıl ulaşır?

Express 5'te bir route içinde hata fırlatılırsa Express onu yakalar ve doğrudan hata middleware'ine gönderir:

```js
app.get('/patla', async (req, res) => {
  throw new Error('Bir şey bozuldu');
});
```

1. Route hata fırlatır.
2. Express yakalar.
3. Aradaki her şeyi atlayıp **hata middleware'ine** gider.
4. Hata middleware'i cevabı gönderir.

**Projede şu an:** Kendi hata middleware'imiz yok. Express'in yerleşik yakalayıcısı genel bir 500 gönderiyor. API anahtarı aktif değilken gördüğün hata buydu: `data.main.temp` okunurken hata fırlatıldı, route yakalamadı, Express 500 döndü.

### Aşama 4 ön izleme

Hatanın **nerede** olduğunu bilen yer, hatanın **ne olduğunu** da söyler:

```js
// weatherApi.js içinde
throw new AppError('Şehir bulunamadı', 404);
```

Tek bir hata middleware'i bunu cevaba çevirir:

```js
app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({ error: err.message });
});
```

- Hatayı **tanıyan** kod ne olduğunu söyler.
- Hatayı **cevaba çeviren** kod tek bir yerde durur.
- Bütün hata cevapları aynı formatta olur.

`AppError` = mesajın yanında durum kodu da taşıyan kendi hata türümüz. Aşama 4'te yazılacak.

---

## Özet

| Kavram | Yazım | Anlamı |
|---|---|---|
| Durum kodları | `2xx` / `4xx` / `5xx` | Başarılı / istek hatalı / sunucu hatalı |
| Uygulama | `const app = express()` | Boş web uygulaması |
| Adres | `app.get('/yol', (req, res) => {})` | GET isteği gelince çalışır |
| Adres değişkeni | `/:city` → `req.params.city` | Adresin içindeki değer |
| Sorgu | `?a=1` → `req.query.a` | İsteğe bağlı seçenekler |
| JSON cevabı | `res.json({...})` | Nesneyi gönderir (varsayılan 200) |
| Kodlu cevap | `res.status(404).json({...})` | Kodu ayarlayıp gönderir |
| Router | `express.Router()`, `app.use('/on', router)` | Adresleri gruplar |
| Middleware | `(req, res, next) => { next(); }` | Her isteğin geçtiği ara adım |
| Hata middleware'i | `(err, req, res, next) => {}` | Hataları tek yerde yakalar, en sona eklenir |

---

## Alıştırma

Her adres için **durum kodunu** ve **cevabı** tahmin et:

```js
const express = require('express');
const app = express();

app.get('/selam/:isim', (req, res) => {
  res.json({ mesaj: `Selam ${req.params.isim}` });
});

app.get('/bolum', (req, res) => {
  const sayi = Number(req.query.sayi);
  if (sayi === 0) {
    return res.status(400).json({ error: 'Sıfıra bölünemez' });
  }
  res.json({ sonuc: 100 / sayi });
});

app.get('/patla', async (req, res) => {
  throw new Error('Beklenmedik bir şey oldu');
});

app.use((err, req, res, next) => {
  res.status(500).json({ error: err.message });
});

app.listen(4000);
```

1. `/selam/Tolga`
2. `/bolum?sayi=0`
3. `/patla`

**Bonus:** `/bolum?sayi=4` ne döner? `return` silinirse `/bolum?sayi=0` ne olur?

<details>
<summary>Cevaplar (tahmin ettikten sonra aç)</summary>

1. **200**, `{"mesaj":"Selam Tolga"}`: Durum kodu belirtilmediği için 200.
2. **400**, `{"error":"Sıfıra bölünemez"}`: `Number('0')` → `0`, koşul doğru, `return` ile fonksiyon biter.
3. **500**, `{"error":"Beklenmedik bir şey oldu"}`: Route hata fırlattı, Express hata middleware'ine gönderdi, middleware `err.message`'ı cevaba koydu.

**Bonus:**
- `/bolum?sayi=4` → **200**, `{"sonuc":25}`
- `return` silinirse: 400 cevabı gönderilir ama fonksiyon bitmez, alttaki `res.json(...)` da çalışmaya çalışır. Aynı isteğe ikinci kez cevap verilemediği için terminalde **`Cannot set headers after they are sent`** hatası çıkar. Tarayıcı yine ilk cevabı (400) görür, ama sunucu tarafında bir hata oluşmuştur.

</details>

---

**Sıradaki:** Aşama 4, yani hata yönetimi. Bu dersteki hata middleware'i ve durum kodları orada kullanılacak.
