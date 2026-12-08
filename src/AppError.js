// Kullanıcıya gösterilecek hatalar: mesaj + HTTP durum kodu taşır
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

module.exports = AppError;




// class AppError extends Error {

// class: Yeni bir "kalıp" tanımlıyoruz. Kalıptan istediğimiz kadar nesne üretebiliriz. Kurabiye kalıbı gibi: kalıp bir tane, kurabiye çok.
// AppError: Kalıbın adı. "Uygulama hatası" demek.
// extends Error: "Bu kalıp, JavaScript'in hazır Error kalıbının genişletilmiş hâli" demek. Yani AppError, normal bir hatanın her özelliğini miras alıyor:
// message: hata mesajı
// stack: hatanın kodun neresinde oluştuğu
// throw ile fırlatılabilme ve try/catch ile yakalanabilme

// Biz bunların üstüne sadece bir özellik ekleyeceğiz: durum kodu.

// Benzetme: Error standart bir arıza fişi. AppError aynı fiş, ama köşesinde "müşteriye hangi kodla bildirilecek" diye ek bir kutucuk var.




// Kurucu fonksiyon (constructor)

//  constructor(message, statusCode) {
// constructor: Kalıptan yeni bir nesne üretilirken otomatik çalışan fonksiyon. new AppError(...) yazınca bu çalışır.
// İki bilgi alıyor:
// message: Kullanıcıya gösterilecek yazı, örneğin 'Şehir bulunamadı'.
// statusCode: HTTP durum kodu, örneğin 404.

// Kullanımı, weatherApi.js'teki gibi:

// throw new AppError('Şehir bulunamadı', 404);
// //                  ↑ message          ↑ statusCode





// Mesajı ana kalıba vermek

//    super(message);

// super: "Miras aldığım ana kalıbın (yani Error'ın) kurucusunu çalıştır" demek.
// Mesajı Error'a veriyoruz. O da kendi bildiği işi yapıyor: mesajı this.message'a kaydediyor ve hatanın oluştuğu yeri (stack) not alıyor.
// Neden zorunlu? extends kullanan bir sınıfta, this'e bir şey yazmadan önce super(...) çağrılmak zorunda. Önce ana kalıp kendi işini bitirmeli, sonra biz eklemelerimizi yaparız. Unutursak JavaScript hata verir.

// Benzetme: Önce standart arıza fişi dolduruluyor (super), sonra bizim ek kutucuğumuza yazılıyor.


// Durum kodunu eklemek

//    this.statusCode = statusCode;

// this: "Şu an üretilmekte olan nesne" demek.
// Durum kodunu nesnenin üzerine statusCode adıyla kaydediyoruz.
// Error'ın kendisinde böyle bir alan yok. AppError'ı yazmamızın tek sebebi bu satır.

// Bu satırdan sonra üretilen hata nesnesi şuna benziyor:

// {
//   message: 'Şehir bulunamadı',   // super(message) sayesinde
//   statusCode: 404,               // bu satır sayesinde
//   stack: '...'                   // Error'dan otomatik
// }