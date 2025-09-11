NestJS Media Library API
Bu proje, kimlik doğrulama, kaynak bazlı yetkilendirme ve medya yönetimi özelliklerine sahip profesyonel bir REST API sunucusudur. NestJS, MongoDB ve JWT kullanılarak geliştirilmiştir.

Temel Özellikler
JWT Kimlik Doğrulama: Access ve Refresh Token mekanizmalarını içeren güvenli bir giriş sistemi.

Medya Yönetimi: Kullanıcıların .jpeg formatında dosya yüklemesi, listelemesi, indirmesi ve silmesi.

Kaynak Bazlı Yetkilendirme: Bir medya dosyasına sadece sahibinin veya sahibinin izin verdiği kullanıcıların erişebildiği granüler bir yetki sistemi.

İzin Yönetimi: Medya sahiplerinin, dosyalarını diğer kullanıcılarla güvenli bir şekilde paylaşabilmesi.

Otomatik API Dokümantasyonu: Swagger (OpenAPI) ile tüm endpoint'lerin otomatik olarak belgelenmesi ve test edilebilir bir arayüz sunulması.

Kullanılan Teknolojiler
Backend: NestJS

Veritabanı: MongoDB (ORM: Mongoose)

Kimlik Doğrulama: JWT (JSON Web Token)

API Dokümantasyonu: Swagger (OpenAPI)

Dil: TypeScript

Kurulum
Projeyi yerel makinenizde çalıştırmak için aşağıdaki adımları izleyin.

Projeyi klonlayın:

Bash

git clone https://github.com/kullanici-adiniz/repo-adiniz.git
cd repo-adiniz
Bağımlılıkları yükleyin:

Bash

npm install
Ortam değişkenlerini ayarlayın:
Proje ana dizininde .env adında bir dosya oluşturun ve içeriğini aşağıdaki şablona göre doldurun.

Ini, TOML

# .env

MONGO_URI=mongodb+srv://<USER>:<PASSWORD>@<CLUSTER_URL>/<DATABASE_NAME>
JWT_ACCESS_SECRET=your_access_secret_key
JWT_REFRESH_SECRET=your_refresh_secret_key
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880
PORT=3000
Uygulamayı çalıştırın:

Bash

npm run start:dev
Uygulama http://localhost:3000 adresinde çalışmaya başlayacaktır.

API Dokümantasyonu
Uygulama çalıştırıldıktan sonra, tüm endpoint'leri görmek ve interaktif olarak test etmek için Swagger arayüzünü ziyaret edebilirsiniz:

http://localhost:3000/api

<details>
<summary><b>API Endpoint Özeti</b></summary>

Metod	Endpoint	Açıklama
POST	/auth/register	Yeni kullanıcı kaydı.
POST	/auth/login	Kullanıcı girişi ve token alımı.
POST	/auth/refresh	Access token yenileme.
GET	/users/me	Giriş yapmış kullanıcının bilgileri.
POST	/media/upload	Medya dosyası yükleme.
GET	/media/my	Kullanıcının kendi medyalarını listeleme.
GET	/media/:id	Medya detayı görüntüleme.
GET	/media/:id/download	Medya dosyası indirme.
DELETE	/media/:id	Medya dosyası silme.
GET	/media/:id/permissions	Medyanın paylaşım listesini görme.
POST	/media/:id/permissions	Medya için izin ekleme/kaldırma.
GET	/health	Sunucu sağlık durumu.