package.json projenin kimlik kartı. Projenin adı ne, hangi kütüphanelere ihtiyaç duyuyor, hangi kısayol komutları var, hepsi bu dosyada yazar. 
Her Node.js projesinde bulunur. npm init -y komutu bu dosyayı oluşturdu.


Yanındaki package-lock.json ne?
package.json "Express'in 5.3 ya da uyumlu bir sürümü olsun" der.
package-lock.json ise "tam olarak 5.3.0 kuruldu, onun kullandığı alt paketler de tam olarak şunlar" diye kesin listeyi tutar.
Faydası: Projeyi başka bir bilgisayara alıp npm install yazan kişi seninle birebir aynı sürümleri kurar. "Bende çalışıyordu, sende neden çalışmıyor?" sorununun önüne geçer.
Bu dosyayı elle düzenlemezsin, npm kendisi yönetir.

node_modules ile ilişkisi
package.json: alışveriş listesi (ne lazım?)
package-lock.json: fiş (tam olarak ne alındı?)
node_modules/: alınan ürünler, yani indirilen kütüphanelerin kendisi

node_modules çok büyük olduğu için .gitignore ile GitHub'a gönderilmiyor. Liste ve fiş elinde olduğu sürece herkes npm install yazarak aynı ürünleri yeniden indirebilir.