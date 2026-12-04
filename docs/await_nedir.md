await, "bu iş bitene kadar bekle, sonucu al, sonra devam et" demek.

Neden gerekiyor?

Bazı işler hemen bitmez:

İnternetten veri çekmek (fetch)
Servisin açılması (once(server, 'listening'))
İleride Redis'ten veri okumak

JavaScript bu tür işlerde beklemeden bir sonraki satıra geçer. İşin sonucu yerine bir söz (Promise) verir: "Sonuç hazır olunca vereceğim."

Benzetme

Kafede kahve sipariş ettin, sana bir sıra numarası verdiler.

await olmadan: Numarayı alıp hemen kahveyi içmeye çalışıyorsun. Elinde kahve değil, numara var.
await ile: Numaran çağrılana kadar bekliyorsun, kahveyi alıyorsun, sonra içiyorsun.


Kodda farkı

const res = fetch(url);        // res = söz (henüz cevap yok)
const res = await fetch(url);  // res = gerçek cevap

await unutulursa res.status gibi şeyler undefined çıkar ve test anlamsız hatalar verir.

async ile ilişkisi

await sadece başında async yazan fonksiyonların içinde kullanılabilir:

test('...', async (t) => {     // async: "içimde beklemeler var"
  const res = await fetch(url);   // await burada kullanılabilir
});



Bizim kodlardan örnekler

Satır	                                                    Neyi bekliyor
await once(server, 'listening')	                          Servisin açılmasını
await fetch(...)	                                      Cevabın gelmesini
await res.json()	                             Cevabın JavaScript nesnesine çevrilmesini
await getWeather('istanbul')	                   Hava durumu fonksiyonunun bitmesini

Kural: Bir fonksiyon zaman alan bir iş yapıyorsa, yani bir Promise döndürüyorsa, önüne await yaz.