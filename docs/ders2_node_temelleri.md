# Ders 2: Node'un kendisi, yani modüller, npm ve asenkron çalışma

Denemeleri proje dosyalarına karışmasın diye ayrı bir `deneme/` klasöründe yap.

---

## Bölüm 1: Modüller

Node'da her dosya bir **modül**dür ve varsayılan olarak **kapalı bir kutu**dur. Bir şeyi paylaşmak için onu açıkça dışarı vermen gerekir.

`deneme/hesap.js`:

```js
function topla(a, b) {
  return a + b;
}

function carp(a, b) {
  return a * b;
}

const gizli = 'bunu kimse göremez';

module.exports = { topla, carp };
```

`deneme/ana.js`:

```js
const hesap = require('./hesap');

console.log(hesap.topla(2, 3));   // 5
console.log(hesap.carp(2, 3));    // 6
console.log(hesap.gizli);         // undefined (dışarı verilmedi)
```

```powershell
node deneme/ana.js
```

- **`module.exports = { ... }`:** Dosyanın dışarıya ne verdiğini belirler.
- **`require('./hesap')`:** O dosyanın dışarı verdiğini alır.
- **`{ topla, carp }`:** `{ topla: topla, carp: carp }`'ın kısaltması.

### Parçalayarak alma

```js
const { topla } = require('./hesap');
topla(2, 3);   // hesap. yazmaya gerek yok
```

Projede ikisi de var:
- `test/weatherApi.test.js`: `const { getWeather } = require(...)` (parçalayarak)
- `src/routes/weather.js`: `const weatherApi = require(...)` ve `weatherApi.getWeather(...)` (bütün nesneyi alarak)

Route'ta bütün nesneyi almamızın sebebi: testlerdeki sahte fonksiyon nesnenin içindeki `getWeather`'ı değiştiriyor. Route parçalayarak alsaydı değişiklikten önceki asıl fonksiyonu tutmaya devam ederdi ve sahte fonksiyon devreye girmezdi.

### `require`'daki yollar

```js
require('./hesap')      // aynı klasördeki hesap.js
require('../src/app')   // bir üst klasör → src → app.js
require('express')      // ./ yok → node_modules'tan paket
require('node:test')    // node: → Node'un içinde hazır gelen modül
```

`.js` uzantısını yazmaya gerek yok.

### İki modül sistemi

| CommonJS (bizim proje) | ES Modules (ESM) |
|---|---|
| `const x = require('x')` | `import x from 'x'` |
| `module.exports = ...` | `export default ...` |

İkisi aynı işi yapar. Dokümanlarda ikisi birden gösteriliyorsa **CJS** olanı oku.

---

## Bölüm 2: npm

Başkalarının yazıp paylaştığı kodlara **paket**, onları indiren araca **npm** denir.

```powershell
npm install express
```

Bu komut üç şey yapar:
1. Paketi indirip `node_modules/express` klasörüne koyar.
2. `package.json`'daki `dependencies` listesine ekler.
3. `package-lock.json`'a tam olarak hangi sürümün indirildiğini yazar.

### `node_modules` neden GitHub'a gönderilmez?

Çok büyük olabiliyor ve gerek de yok. Projeyi indiren biri şunu yazar:

```powershell
npm install
```

npm `package.json`'a bakıp her şeyi yeniden indirir. `package-lock.json` sayesinde birebir aynı sürümler iner.

### Sürüm numarası

`"express": "^5.3.0"` → `5` büyük sürüm, `.3` yeni özellik, `.0` hata düzeltmesi.
`^` işareti "5.x.x içinde daha yenisi çıkarsa onu da kabul et, ama 6'ya geçme" demek. Doküman okurken hangi sürümün dokümanına baktığına dikkat et (biz Express **5** kullanıyoruz).

### `scripts`

```json
"scripts": {
  "dev": "nodemon src/index.js",
  "test": "node --test"
}
```

- `npm test` → `node --test`
- `npm run dev` → `nodemon src/index.js`

`test` özel bir ad olduğu için `run` yazmadan çalışır.

---

## Bölüm 3: Asenkron çalışma (en önemli bölüm)

Bazı işler anında biter (`2 + 3`). Bazıları **zaman alır**: internetten veri çekmek, Redis'e sormak, dosya okumak. Node bu işleri beklerken **durmaz**, başka işlere devam eder. Garson örneği: siparişi mutfağa verir, başka masalara bakar, yemek hazır olunca dönüp alır.

### Deneme 1: Node beklemiyor

```js
console.log('1. Başladım');

setTimeout(() => {
  console.log('2. 2 saniye geçti');
}, 2000);

console.log('3. Bitti');
```

Çıktı:

```
1. Başladım
3. Bitti
2. 2 saniye geçti
```

`setTimeout(fonksiyon, milisaniye)` → "bu kadar süre sonra çalıştır". Node beklemeden sonraki satıra geçer ve süre dolunca geri döner. Fonksiyonu Node ileride çağırır, yani bu da bir **callback**.

### Promise: "ileride sonuç vereceğim" sözü

```js
const sonuc = fetch('https://api.github.com');
console.log(sonuc);   // Promise { <pending> }
```

`fetch` cevabı değil, **cevabın sözünü** verir. Bir Promise'in üç durumu vardır:
- **pending:** Bekleniyor.
- **fulfilled:** Başarıyla tamamlandı.
- **rejected:** Hata oldu.

### `async` / `await`

```js
async function getir() {
  const res = await fetch('https://api.github.com');
  console.log(res.status);   // 200
}

getir();
```

- **`await`:** "Bu Promise bitene kadar bu fonksiyonda bekle, sonucu ver." Sadece **o fonksiyonu** bekletir, bütün programı değil. Sunucu bu sayede bir kullanıcı için API'yi beklerken başka bir kullanıcıya cevap verebiliyor.
- **`async`:** İçeride `await` kullanılabilmesini sağlar.

### Projedeki karşılığı

```js
async function getWeather(city) {
  const res = await fetch(url);     // cevabın başlığını bekle
  const data = await res.json();    // içeriği indirip nesneye çevirmeyi bekle
  return { ... };
}
```

### `async` fonksiyon da Promise döndürür

`async` fonksiyonlar her zaman Promise döndürür. Bu yüzden onları çağıran yer de `await` yazmak, dolayısıyla kendisi de `async` olmak zorunda:

```js
router.get('/:city', async (req, res) => {
  const weather = await weatherApi.getWeather(city);
});
```

Bu zincir genelde Express'in çağırdığı en dıştaki fonksiyona kadar gider.

### `await`'i unutursan

```js
const weather = weatherApi.getWeather(city);   // await yok!
```

`weather` hava durumu değil, `Promise { <pending> }` olur. Yeni başlayanların en sık yaptığı hata budur.

### Hatalar: `try` / `catch`

```js
async function getir() {
  try {
    await fetch('https://boyle-bir-site-yok.com');
  } catch (err) {
    console.log('Hata oldu:', err.message);
  }
}
```

- **`try { }`:** "Bunu dene."
- **`catch (err) { }`:** "Hata olursa buraya atla, hata `err`'de."

Yakalanmayan hata, fonksiyonu çağıran yere doğru yukarı gider. Route'ta da yakalanmazsa Express yakalar ve 500 döner. Aşama 2'deki hatada olan buydu. Aşama 4'te hataları kendimiz yakalayıp anlaşılır cevaplara çevireceğiz.

---

## Özet

| Kavram | Yazım | Ne işe yarar |
|---|---|---|
| Dışarı vermek | `module.exports = { ... }` | Dosyanın içindekini paylaşır |
| İçeri almak | `require('./dosya')` | Başka dosyanın verdiğini alır |
| Paket kurmak | `npm install paket` | Başkasının kodunu indirir |
| Paketleri yeniden kurmak | `npm install` | `package.json`'daki her şeyi indirir |
| Gecikmeli çalıştırmak | `setTimeout(fn, ms)` | Belli bir süre sonra çalıştırır |
| Promise | `Promise { <pending> }` | "İleride sonuç vereceğim" sözü |
| Beklemek | `await` | Promise'in sonucunu alır |
| `await`'e izin vermek | `async function` | İçeride `await` kullanılabilir hâle getirir |
| Hata yakalamak | `try { } catch (err) { }` | Programı çökertmeden hatayı ele alır |

---

## Alıştırma

Çalıştırmadan önce sırayı tahmin et:

```js
async function bekle(saniye) {
  await new Promise((r) => setTimeout(r, saniye * 1000));
  return `${saniye} saniye bekledim`;
}

async function main() {
  console.log('A');
  const sonuc = await bekle(1);
  console.log(sonuc);
  console.log('B');
}

main();
console.log('C');
```

İpucu: `main()` çağrıldıktan sonra Node, `main`'in içindeki `await` beklerken ne yapar?

<details>
<summary>Cevap (tahmin ettikten sonra aç)</summary>

```
A
C
1 saniye bekledim
B
```

`main()` çalışmaya başlar ve `A`'yı yazar. `await bekle(1)` satırına gelince **sadece `main`** bekler. Node dışarıdaki bir sonraki satıra geçip `C`'yi yazar. 1 saniye sonra `main` kaldığı yerden devam eder.

</details>

---

**Sıradaki ders (Ders 3):** Express, yani istek, cevap, adresler, durum kodları ve middleware. Aşama 4'ten önce bilinmesi gerekiyor.
