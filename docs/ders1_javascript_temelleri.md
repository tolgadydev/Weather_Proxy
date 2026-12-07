# Ders 1: JavaScript'in yapı taşları

Örnekleri denemek için bir dosyaya yaz ve terminalde çalıştır:

```powershell
node deneme.js
```

Node dosyadaki kodu yukarıdan aşağıya satır satır çalıştırır.

---

## 1. Ekrana yazı yazmak

```js
console.log('Merhaba');
```

Parantez içindekini terminale yazar. Kodun içinde ne olduğunu görmenin en basit yolu.

---

## 2. Değişkenler

```js
const sehir = 'İstanbul';
let sicaklik = 6;

sicaklik = 8;        // let olduğu için değiştirilebilir
// sehir = 'Ankara'; // HATA: const değiştirilemez
```

- **`const`:** Değeri bir kere verilir, değiştirilemez. Varsayılan olarak bunu kullan.
- **`let`:** Değeri sonradan değiştirilebilir. Sadece gerçekten değişecekse kullan.
- **`var`:** Eski yazım. Dokümanlarda görebilirsin, sen kullanma.
- **`//`:** Yorum. JavaScript görmezden gelir.

---

## 3. Veri tipleri

```js
const isim = 'İstanbul';   // string: yazı
const sicaklik = 6.09;     // number: sayı (tam ya da ondalıklı)
const yagmurluMu = true;   // boolean: true / false
const bos = null;          // null: "bilerek boş bıraktım"
let tanimsiz;              // undefined: "henüz değer verilmedi"
```

- **`null`:** Bilerek boş. Örnek: `getCache` kayıt bulamayınca `null` döner.
- **`undefined`:** Hiç tanımlanmamış. Aşama 2'deki `Cannot read properties of undefined` hatasında API cevabında `main` yoktu, yani `undefined`'dı.

### Tip en başta belirtilmez

JavaScript **dinamik tiplidir**. Tipi değere bakarak kendisi anlar.

| C# / Java | JavaScript |
|---|---|
| `string sehir = "İstanbul";` | `const sehir = 'İstanbul';` |
| `int sicaklik = 6;` | `const sicaklik = 6;` |

- `int` / `double` ayrımı yok, hepsi `number`.
- `typeof x` ile tipi öğrenebilirsin: `typeof 6` → `'number'`.
- `let` ile tanımlanan bir değişkenin tipi sonradan değişebilir (`let x = 5; x = 'beş';`).

**Bedeli:** Tip hataları ancak kod çalışınca ortaya çıkar.

```js
'5' + 1   // '51' (birleştirdi, toplamadı!)
'5' - 1   // 4    (sayıya çevirip çıkardı)
```

Dokümanlardaki `<string>`, `<number>` gibi yazılar kod değil, sana yazılmış notlardır. JavaScript bunları zorla kontrol etmez.

**TypeScript:** Tipleri en başta yazdığın (`const sehir: string = ...`) ve kod çalışmadan önce kontrol eden versiyon. `.ts` dosyalarında ve `index.d.ts` tip tanım dosyalarında görürsün.

### Yazı içine değer koymak

```js
const port = 3000;
console.log(`Servis çalışıyor: http://localhost:${port}`);
```

`${...}` sadece **ters tırnakta** (`` ` ``) çalışır.

### Tırnak türleri ve `\` işareti

| Yazım | İçinde rahatça kullanılabilir | Ne zaman |
|---|---|---|
| `'...'` | `"` | Genel kullanım |
| `"..."` | `'` | Yazıda kesme işareti varsa (`Cache'te`) |
| `` `...` `` | `'` ve `"` | İçine `${değişken}` koyacaksan |

Tek tırnaklı bir yazının içinde kesme işareti varsa JavaScript yazının orada bittiğini sanar. **`\` (kaçış karakteri)** "bu tırnak yazının sonu değil" der:

```js
'Cache\'te var'     // \ ile
"Cache'te var"      // çift tırnakla, daha okunaklı
```

İkisinin de ekrana çıktısı `Cache'te var`. Diğer özel karakterler:

```js
'satır 1\nsatır 2'   // \n = yeni satır
'ad:\tTolga'         // \t = tab
'C:\\Users'          // \\ = gerçek bir \
```

---

## 4. Nesneler (object)

```js
const hava = {
  city: 'İstanbul',
  temperature: 6.09,
};

console.log(hava.city);   // İstanbul
```

- `{ }` nesne oluşturur. İçinde `anahtar: değer` çiftleri bulunur.
- Değere **nokta** ile ulaşılır.
- İç içe: `data.main.temp` → "data'nın içindeki main'in içindeki temp".

**Var olmayan alan:**

```js
hava.humidity          // undefined, hata YOK
hava.humidity.value    // HATA: undefined'ın içinden okunamaz
```

**JSON:**

```js
JSON.stringify(hava)   // nesne → yazı (Redis'e yazarken)
JSON.parse(yazi)       // yazı → nesne (Redis'ten okurken)
```

---

## 5. Diziler (array)

```js
const sehirler = ['İstanbul', 'Ankara', 'İzmir'];

sehirler[0]       // 'İstanbul' (sayma 0'dan başlar)
sehirler.length   // 3
```

Projede: `data.weather[0].description` → weather listesinin ilk elemanının description'ı.

---

## 6. Fonksiyonlar

```js
function selamla(isim) {
  return `Merhaba ${isim}`;
}

selamla('Tolga');   // 'Merhaba Tolga'
```

- **Parametre (`isim`):** Fonksiyona dışarıdan verilen bilgi.
- **`return`:** Geri verilen sonuç. Fonksiyonu **o anda bitirir**. `return` yoksa fonksiyon `undefined` döner.

**Ok fonksiyonu (arrow function):** Aynı şeyin kısa yazımı.

```js
const selamla = (isim) => {
  return `Merhaba ${isim}`;
};
```

### Parametre adı senin seçimin

```js
function durum(h) {
  if (h.temperature < 5) {
    return `${h.city} soğuk`;
  }
  return `${h.city} ılık`;
}

durum(hava);   // dışarıda adı hava, içeride h, aynı nesne
```

Fonksiyon dışarıdaki değişkenin adını bilmez, umursamaz da. Aynı fonksiyonu farklı nesnelerle çağırabilirsin. Gerçek kodda `h` yerine açıklayıcı bir ad (`havaDurumu`) seçmek daha iyidir.

### Fonksiyonu başka bir fonksiyona vermek

```js
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});
```

| Parça | Ne |
|---|---|
| `'/health'` | 1. değer: adres |
| `(req, res) => { ... }` | 2. değer: fonksiyonun **tamamı** |
| `(req, res)` | Fonksiyonun parametreleri |
| `{ res.json(...) }` | Fonksiyonun gövdesi |

Bu fonksiyonun adı yok, buna **isimsiz (anonim) fonksiyon** denir. Adlandırıp da verilebilir:

```js
const healthCevapla = (req, res) => {
  res.json({ status: 'ok' });
};
app.get('/health', healthCevapla);
```

Fonksiyonu sen çağırmıyorsun, istek gelince **Express çağırıyor** ve `req` (gelen istek) ile `res` (gönderilecek cevap) değerlerini kendisi veriyor. Buna **callback** denir. Adları da senin seçimin, ama herkes `req` ve `res` yazar.

---

## 7. Koşullar

```js
if (cached) {
  console.log("Cache'te var");
} else {
  console.log("Cache'te yok");
}
```

**Yanlış (falsy) sayılan değerler:**

```
false   0   ''   null   undefined   NaN
```

Bunların dışındaki her şey **doğru** sayılır. `if (cached)` bu yüzden çalışıyor.

**Karşılaştırma:**

```js
5 === 5   // true  (eşit mi?)
5 !== 3   // true  (eşit değil mi?)
```

Her zaman `===` kullan. `==` tipleri gizlice çevirir (`'5' == 5` → `true`).

**Varsayılan değer:**

```js
const port = process.env.PORT || 3000;   // soldaki yoksa sağdaki
```

**`else`'siz kullanım:** `if` içinde `return` varsa fonksiyon orada biter, alttaki satırlar çalışmaz. Route'taki `if (cached) { return res.json(...) }` bu kalıbı kullanıyor.

---

## Alıştırma ve cevabı

```js
const hava = { city: 'Ankara', temperature: 2 };

function durum(h) {
  if (h.temperature < 5) {
    return `${h.city} soğuk`;
  }
  return `${h.city} ılık`;
}

console.log(durum(hava));
console.log(hava.humidity);
```

**Cevap:**

```
Ankara soğuk
undefined
```

- `2 < 5` doğru olduğu için ilk `return` çalışır ve fonksiyon biter.
- `humidity` alanı yok. Okumak hata vermez, sonuç `undefined` olur.
