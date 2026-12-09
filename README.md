# Canlı Adres: https://mehmetkutlu-frontend.vercel.app

# Kampüs Etkinlikleri

Kampüs içindeki seminer, atölye ve söyleşilerin listelendiği, detaylarının görüntülendiği ve yeni etkinlik eklenip güncellenebildiği web uygulaması. Repoda iki uygulama vardır: `frontend/` (React + Vite) ve `backend/` (Node.js + Express REST API, veriler MongoDB'de).

- **Öğrenci:** Mehmet Kutlu — 2416501002
- **Ders:** Web Teknolojileri ve Programlama
- **Canlı Adres:** [https://mehmetkutlu-frontend.vercel.app](https://mehmetkutlu-frontend.vercel.app)
- **Detay adresi:** `/events/:id` — Sprint 11'den itibaren `:id`, MongoDB'nin verdiği `_id`'dir (ör. `/events/6b0f...a416`); eski `event-2` gibi sahte id'ler artık yoktur. `npm run seed` her çalıştığında `_id`'ler yeniden üretildiği için README'ye sabit bir id yazılmadı.
- **Canlı site durumu:** Sprint 11 teslimi GitHub'a push ile yapılır, canlıya alma bu sprintte istenmez; uygulama yerelde iki sunucuyla çalışır (bkz. Kurulum). Backend internete Sprint 12'de çıkacağı için Vercel'deki site şimdilik etkinlikleri gösteremez, "Sunucuya ulaşılamadı." mesajı çıkar.
- **GitHub Repository:** [https://github.com/MehmetKutlu32/kampus-etkinlik](https://github.com/MehmetKutlu32/kampus-etkinlik)

---

## 📁 Proje Klasör Yapısı

```text
.
├── .gitignore
├── README.md
├── sprint1/
│   ├── README.md
│   ├── afis.jpg
│   ├── index.html
│   ├── etkinlikler.html
│   ├── etkinlik-detay.html
│   ├── etkinlik-ekle.html
│   └── etkinlik-guncelle.html
├── sprint2/
│   ├── README.md
│   ├── afis.jpg
│   ├── css/
│   │   └── 2416501002.css
│   ├── index.html
│   ├── etkinlikler.html
│   ├── etkinlik-detay.html
│   ├── etkinlik-ekle.html
│   └── etkinlik-guncelle.html
├── sprint3/
│   ├── README.md
│   ├── afis.jpg
│   ├── css/
│   │   └── 2416501002.css
│   ├── js/
│   │   ├── data.js
│   │   ├── event-list.js
│   │   ├── event-detail.js
│   │   └── event-form.js
│   ├── index.html
│   ├── etkinlikler.html
│   ├── etkinlik-detay.html
│   ├── etkinlik-ekle.html
│   └── etkinlik-guncelle.html
├── frontend/
│   ├── .env.example             VITE_API_BASE_URL (gerçek .env repoya girmez)
│   ├── index.html
│   ├── package.json
│   ├── vercel.json
│   ├── vite.config.ts
│   ├── public/
│   │   ├── afis.svg
│   │   └── favicon.svg
│   └── src/
│       ├── App.tsx
│       ├── App.css
│       ├── index.css
│       ├── main.tsx      AuthProvider > EventsProvider > App
│       ├── vite-env.d.ts import.meta.env tipi
│       ├── api/
│       │   ├── client.ts         Tek Axios istemcisi, Bearer interceptor, hata mesajı yardımcısı
│       │   ├── event-service.ts  getEvents, getUpcomingEvents, getEventById, createEvent, updateEvent, deleteEvent
│       │   └── auth-service.ts   register, login, getCurrentUser
│       ├── components/
│       │   ├── layout/   Header, Navigation, Footer
│       │   ├── events/   EventCard, EventList, EventFilter, EventDetail
│       │   ├── forms/    EventForm
│       │   ├── auth/     ProtectedRoute
│       │   └── common/   Status (Loading, ErrorMessage)
│       ├── context/      AuthContext.tsx, EventsContext.tsx
│       ├── pages/        HomePage, EventsPage, EventDetailPage,
│       │                 AdminPage, AddEventPage, EditEventPage,
│       │                 LoginPage, RegisterPage, ForgotPasswordPage,
│       │                 NotFoundPage
│       ├── types/        campus-event.ts, user.ts
│       └── utils/        filter-events.ts, format-date.ts, validate-event.ts
└── backend/
    ├── README.md                REST sözleşmesi ve çalıştırma
    ├── package.json
    ├── package-lock.json
    ├── .env.example
    ├── .gitignore
    ├── requests/
    │   ├── kampus-api.json      Postman collection (41 istek, 101 test)
    │   └── run-results.json     Newman sonucu (41 istek, 101 test, 0 hata)
    └── src/
        ├── app.js               Express uygulaması, CORS (yalnızca CORS_ORIGIN), /auth ve /events bağlama, hata yakalayıcı
        ├── server.js            .env'i okur, JWT/CORS ayarı yoksa durur, önce MongoDB'ye bağlanır, sonra portu dinler
        ├── seed.js              npm run seed: seed kullanıcısı + ona ait 6 örnek etkinlik
        ├── config/database.js   MONGODB_URI ile Mongoose bağlantısı
        ├── middleware/auth.js   requireAuth: Bearer token'ı jwt.verify ile doğrular
        ├── utils/date.js        GG-AA-YYYY <-> Date (parseDate, formatDate, todayStart)
        ├── models/user-model.js User schema'sı (passwordHash yanıtlarda gizli)
        ├── models/event-model.js Event schema'sı (owner: User _id)
        ├── data/seed-events.js  Seed için 6 örnek etkinlik (2'si geçmiş tarihli)
        ├── routes/auth-routes.js /register, /login, /me
        ├── routes/event-routes.js GET serbest; POST, PATCH, DELETE token ister
        ├── controllers/auth-controller.js
        └── controllers/event-controller.js
```

---

## ⚙️ Kurulum

İki ayrı program çalışır; iki terminal açılır, ikisi de açık olmalıdır.

**Backend** (1. terminal)

```bash
cd backend
npm install
cp .env.example .env   # MONGODB_URI ve JWT_SECRET'ı kendi değerlerinle değiştir
                       # CORS_ORIGIN=http://localhost:5173 (sonunda / yok)
npm run seed           # 1 seed kullanıcısı + 6 örnek etkinlik
npm run dev            # http://localhost:3000
```

**Frontend** (2. terminal)

```bash
cd frontend
npm install
cp .env.example .env   # VITE_API_BASE_URL=http://localhost:3000
npm run dev            # http://localhost:5173
```

`.env` değiştirilince Vite ve backend yeniden başlatılmalıdır.

---

## 🧭 Route Listesi

| Adres | Sayfa |
| --- | --- |
| `/` | HomePage |
| `/events` | EventsPage |
| `/events/:id` | EventDetailPage |
| `/login` | LoginPage |
| `/register` | RegisterPage |
| `/forgot-password` | ForgotPasswordPage |
| `/admin` | AdminPage (giriş ister) |
| `/admin/new` | AddEventPage (giriş ister) |
| `/admin/:id/edit` | EditEventPage (giriş ister, yalnızca sahibi) |
| `*` | NotFoundPage |

---

## 🔌 Backend API

Ayrıntılar ve REST sözleşmesi: [backend/README.md](./backend/README.md)

| Method | Endpoint | Token | Başarılı | Hata |
| --- | --- | --- | --- | --- |
| GET | `/health` | — | 200 | — |
| POST | `/auth/register` | — | 201 | 400, 409 |
| POST | `/auth/login` | — | 200 · `{ token, user }` | 400, 401 |
| GET | `/auth/me` | Gerekli | 200 | 401 |
| GET | `/events` `?search=` & `?category=` | — | 200 | — |
| GET | `/events/upcoming` | — | 200 · tarihe göre sıralı | — |
| GET | `/events/:id` | — | 200 | 404 |
| POST | `/events` | Gerekli | 201 | 400, 401 |
| PATCH | `/events/:id` | Gerekli (sahibi) | 200 · güncel kayıt | 400, 401, 403, 404 |
| DELETE | `/events/:id` | Gerekli (sahibi) | 204 · gövde yok | 401, 403, 404 |

Sprint 8'den itibaren etkinlikler MongoDB'de tutulur; kimlikler MongoDB `_id`'sidir. Tarih her yerde `"GG-AA-YYYY"` (`"15-10-2026"`) biçimindedir. Sprint 10'dan itibaren token `Authorization: Bearer <token>` başlığıyla gönderilir. Bağlantı adresi ve `JWT_SECRET` yalnızca `backend/.env` dosyasındadır. Sprint 11'den itibaren backend yalnızca `CORS_ORIGIN` adresinden (frontend) gelen tarayıcı isteklerine izin verir.

---

## 🚀 Sprintler

- **[Sprint 1 (HTML ve Git)](./sprint1/README.md)**
  - Semantik HTML yapısı, formlar, tablolar ve afiş tasarımı tamamlandı.

- **[Sprint 2 (CSS ve Responsive Tasarım)](./sprint2/README.md)**
  - Numaraya göre dinamik renk tonu (`--ton: mod(2416501002, 360) = 282`), son haneye (`2`) göre `--font: Tahoma` uygulandı.
  - Tablodan CSS Grid kart yapısına geçildi (`<section>` > `<article>`).
  - Mobil öncelikli tam responsive tasarım (tek sütun mobilde, çok sütun masaüstünde).
  - Geniş ekranda afiş solda, künye (`dl`) sağda yerleşim.
  - Formlarda etiketler üstte, hatalı/boş alanlar kırmızı ile belirgin.

- **[Sprint 3 (JavaScript ve DOM)](./sprint3/README.md)**
  - `data.js` modülü ile 6 adet etkinlik içeren merkezi veri havuzu oluşturuldu.
  - Ana sayfada tarihe göre sıralı yaklaşan 2 etkinlik (`data-limit="2"`), etkinlikler sayfasında 6 etkinlik dinamik kart olarak üretildi.
  - Arama kutusu ve kategori filtresi birlikte çalıştırıldı, tekil kategoriler `Set` ile veriden oluşturuldu.
  - `URLSearchParams` ile `?id=` parametresine göre detay sayfası oluşturuldu; geçersiz id'de kırmızı hata kutusu gösterildi.
  - Formlarda tarayıcı balonları kapatılarak (`novalidate`) JavaScript ile alan doğrulaması, hata bildirimleri ve başarı durumunda JSON gösterimi yapıldı.
  - Güncelleme sayfası detay sayfasından id ile açıldığında otomatik dolduruldu, id'siz açıldığında uyarı kutusu gösterildi.

- **Sprint 4 (Vite, TypeScript ve React)**
  - Aynı site `frontend/` klasöründe Vite + React + TypeScript ile yeniden yazıldı.
  - `CampusEvent` arayüzü ve `Category` union tipi tanımlandı; veri `data/events.ts` içinde tipli tutuldu.
  - Arama, kategori filtresi ve id ile bulma işleri `utils/filter-events.ts` içinde saf fonksiyonlara ayrıldı.
  - 5 sayfa tek `App.tsx` içinde `useState` ile değişir (Router yok); listeler `map` + `key` ile çizilir, sekme başlığı `useEffect` ile güncellenir.
  - Vercel ayarı: Root Directory `frontend`, Framework Preset `Vite`.

- **Sprint 6 + Vize (Router, Context ve Yönetim)**
  - React Router ile 10 adres, 10 sayfa (`src/pages/`); `App.tsx` yalnızca Header, Navigation, `Routes` ve Footer içerir, state yoktur.
  - Menü `NavLink`, sayfa içi bağlantılar `Link`, kayıttan sonra geçiş `useNavigate` ile yapılır; detay ve güncelleme sayfası id'yi `useParams` ile okur.
  - Etkinlik listesi ve `addEvent`, `updateEvent`, `deleteEvent` `EventsContext` içinde; sayfalar `useEvents()` ile okur, değişiklik tüm sayfalarda görünür (sayfa yenilenince veri başa döner).
  - Ekle/Güncelle ortak controlled `EventForm` kullanır; `utils/validate-event.ts` ile doğrulama yapılır.
  - Yönetim sayfasında tablo, Düzenle ve onaylı Sil; tablo telefonda karta dönüşür.
  - Giriş, kayıt ve şifremi unuttum sayfalarında form doğrulaması (bilgiler hiçbir yere gönderilmez).
  - `vercel.json` ile tüm adresler `index.html`'e yönlenir; adres elle yazıldığında ve sayfa yenilendiğinde de doğru sayfa açılır.

- **[Sprint 7 (Express ile REST API)](./backend/README.md)**
  - Repoya ikinci uygulama olarak `backend/` eklendi: Node.js + Express, `"type": "module"` ile import/export.
  - Kod görevlerine göre ayrıldı: `app.js` (middleware ve route bağlama), `server.js` (portu dinler), `routes/` (adres eşleme), `controllers/` (iş mantığı), `data/` (bellek içi veri).
  - Port `.env` dosyasından `dotenv` ile okunur; `.env` GitHub'a gönderilmez, gerekli değişkenler `.env.example` içinde.
  - `GET /health` sunucunun ayakta olduğunu ve öğrenci numarasını döndürür.
  - `GET /events` (isteğe bağlı `?category=` filtresi), `GET /events/:id` (bulunamazsa 404) ve `POST /events` (başarılıysa 201, `title`/`category`/`date` eksikse 400) yazıldı; bütün hatalar `{ "error": { "message": "..." } }` biçiminde döner.
  - 6 etkinlik backend'e kendi içerikleriyle taşındı; veri bellekte tutulur, sunucu yeniden başlayınca POST ile eklenenler kaybolur.
  - 6 test isteği Postman'de "Kampüs API" collection'ı olarak hazırlandı ve `backend/requests/kampus-api.json` olarak dışa aktarıldı.
  - Backend bu sprintte canlıya alınmadı; frontend değişmedi.

- **[Sprint 8 (MongoDB ve Mongoose ile kalıcı veri)](./backend/README.md)**
  - Bellek içi dizi kaldırıldı; etkinlikler MongoDB'deki `kampus` veritabanının `events` collection'ında tutulur. Adresler ve status code'lar değişmedi, frontend'e dokunulmadı.
  - `config/database.js` bağlantıyı `.env`'deki `MONGODB_URI` ile kurar; `server.js` önce veritabanına bağlanır, sonra portu dinler. Terminale şifre değil, yalnızca host ve veritabanı adı yazılır.
  - `models/event-model.js` içinde `Event` schema'sı: `required`, `trim`, `minlength`/`maxlength`, `enum`, `min`/`default` kuralları ve `timestamps` (`createdAt`, `updatedAt`).
  - `npm run seed` önce `deleteMany`, sonra `insertMany` ile 6 etkinlik ekler; iki kez çalıştırılınca da 6 kayıt kalır.
  - Controller'lar `async`/`await` ve `try`/`catch` ile `Event.find`, `findById`, `create` kullanır. Biçimi yanlış id `isValidObjectId` ile 404 döner (500 değil); doğrulama hatası (`ValidationError`) 400'e çevrilir.
  - `app.js` sonuna 4 parametreli hata middleware'i eklendi; beklenmeyen hatalar `500 Server error` döner, sunucu çökmez.
  - Postman collection'ı güncellendi: liste isteği ilk `_id`'yi `eventId` değişkenine yazar, tek etkinlik isteği onu kullanır; kaydı olmayan `_id` için 404 isteği eklendi.
  - Sunucu kapatılıp açıldığında `POST` ile eklenen etkinliğin durduğu test edildi.

- **[Sprint 9 (Tam CRUD: PATCH, DELETE ve sorgular)](./backend/README.md)**
  - `PATCH /events/:id` sadece gönderilen alanları değiştirir ve güncel kaydı döner (`returnDocument: "after"`, `runValidators: true`). Boş body, geçersiz kategori, yanlış tarih ve `_id`/`createdAt` gibi korunan alanlar 400; olmayan id 404.
  - `DELETE /events/:id` başarılıysa 204 ve gövdesiz (`res.status(204).end()`) döner; aynı kayıt ikinci kez silinince 404.
  - `GET /events` query string'ten filtre kurar: `?search=` başlıkta büyük/küçük harf duyarsız arar (`$regex`, `$options: "i"`, özel işaretler kaçırılır), `?category=` kategoriye göre süzer; ikisi birlikte de çalışır.
  - `GET /events/upcoming` bugün ve sonrasını en yakın önce listeler (`$gte: todayStart()`); route `/:id`'den önce yazıldı.
  - Tarih API'de `"GG-AA-YYYY"`, veritabanında gerçek `Date`: `utils/date.js` ile schema'da `set: parseDate`, `get: formatDate` ve `toJSON: { getters: true }`. Yanlış biçim (`"2026-12-20"`) 400 döner.
  - Seed'deki 6 etkinliğin 2'si geçmiş tarihli; `/events` 6, `/events/upcoming` 4 kayıt döner.
  - 404 yanıtı controller'daki tek `notFound` fonksiyonundan çıkar (GET, PATCH, DELETE).
  - Postman collection 18 istek / 45 teste güncellendi; Collection Runner ve `newman run https://webdersi.vercel.app/test.json` sonucu: 18 istek, 45 test, 0 hata (`backend/requests/run-results.json`). Frontend değişmedi.

- **[Sprint 10 (Kayıt, giriş ve JWT)](./backend/README.md)**
  - `bcryptjs` ve `jsonwebtoken` kuruldu; `.env`'e `JWT_SECRET` (`crypto.randomBytes` ile üretilmiş) ve `JWT_EXPIRES_IN=1h` eklendi, `.env.example`'da sahte değerleri var. `server.js` bu iki ayardan biri yoksa sunucuyu açmaz; kodda yedek secret yoktur.
  - `User` modeli: `name`, `email` (`unique`, `lowercase`, `trim`), `passwordHash`; `toJSON.transform` ile `passwordHash` ve `__v` hiçbir yanıtta görünmez.
  - `POST /auth/register` parolayı `bcrypt.hash(password, 10)` ile hash'leyip 201 döner; eksik alan ve 6 karakterden kısa parola 400, kayıtlı e-posta (büyük harfle yazılsa da) 409.
  - `POST /auth/login` doğru parolaya `{ token, user }` döner; token'ın payload'ında yalnızca `sub` (kullanıcının `_id`'si) ve `exp` vardır. Yanlış parola ve kayıtsız e-posta aynı mesajla 401 (`Invalid email or password`).
  - `middleware/auth.js` token'ı `jwt.verify` ile doğrular ve `req.user = { id }` yazar; token yok, bozuk, `Bearer` öneki yok, başka secret'la imzalı ya da süresi dolmuşsa 401. `GET /auth/me` token sahibini döner.
  - Etkinliğe zorunlu `owner` alanı (`ObjectId`, `ref: "User"`) eklendi. `POST`, `PATCH`, `DELETE` token ister; `owner` body'den değil token'dan gelir ve PATCH ile değiştirilemez. GET'ler token'sız çalışmaya devam eder.
  - `PATCH` ve `DELETE` önce etkinliği bulur (yoksa 404), sahibi token'daki kullanıcı değilse 403 döner; sahibi güncellerse 200, silerse 204.
  - `npm run seed` kullanıcıları da temizler, rastgele parolası hash'lenmiş bir seed kullanıcısı oluşturur ve mevcut 6 etkinliği (içerikleri değişmeden) onun adına ekler.
  - Postman collection 41 istek / 101 teste güncellendi; giriş istekleri token'ı collection değişkenine yazar, korumalı istekler Bearer Token ile kullanır. Newman sonucu: 41 istek, 101 test, 0 hata (`backend/requests/run-results.json`). Temiz klonda `npm install → npm run seed → npm run dev` denendi. Frontend değişmedi.

- **Sprint 11 (Frontend ile backend'i bağlama)**
  - Sahte veri gitti: `src/data` silindi; liste, detay, ekleme, düzenleme, silme, kayıt ve giriş arayüzden kendi API'mizle yapılır. Bütün istekler Axios ile, `fetch` yok.
  - `frontend/.env` → `VITE_API_BASE_URL`; adres yalnızca buradan okunur (`import.meta.env`), kodda sabit adres ya da yedek adres yok. `.env` repoda değil, `.env.example` var.
  - `api/client.ts`: `axios.create` ile tek istemci; request interceptor `localStorage`'daki token'ı `Authorization: Bearer …` olarak ekler. `getErrorMessage` hatayı tek cümleye çevirir (yanıt yok → "Sunucuya ulaşılamadı.", 401, 403, 404, diğerleri backend'in `error.message`'ı).
  - Tipler API'ye uyduruldu: `id` yerine `_id`, yeni `owner` alanı, `User` tipi. Tarih API'de `GG-AA-YYYY`, tarih kutusunda `YYYY-AA-GG`; `apiDateToInput` / `inputDateToApi` dönüştürür.
  - `EventsContext` listeyi açılışta `useEffect` + `[]` ile ister; `loading` ve `error` state'leri var. Sayfalarda sırayla "Yükleniyor…", hata mesajı (`role="alert"`), "Henüz etkinlik yok." ya da kartlar görünür. Detay sayfası etkinliği id ile kendisi ister; olmayan etkinlikte "bulunamadı" mesajı çıkar.
  - Ana sayfa yaklaşanları `/events/upcoming`'ten alır. Arama ve kategori `/events?search=…&category=…` parametresi olarak gider (yazma 300 ms durunca); süzmeyi backend yapar.
  - `AuthContext`: `login` token'ı `localStorage`'a, kullanıcıyı state'e yazar; `logout` ikisini de siler. Sayfa yenilenince token varsa `/auth/me` ile kullanıcı geri yüklenir, 401 dönerse token silinir.
  - Kayıt ve giriş formları API'ye gider: yanlış şifrede "E-posta ya da şifre hatalı.", kayıtlı e-postada "Bu e-posta zaten kayıtlı."; istek sürerken düğme kilitli. Kayıttan sonra aynı bilgilerle giriş yapılıp yönetim sayfasına geçilir.
  - Menü oturuma göre değişir: girişte Yönetim, kullanıcının adı ve Çıkış; değilse Giriş ve Kayıt. `ProtectedRoute` yönetim, ekleme ve düzenleme sayfalarını korur, token kontrolü bitmeden karar vermez.
  - Ekleme, düzenleme ve silme önce API'ye gider, sonra backend'in yanıtıyla state güncellenir; liste sayfa yenilenmeden değişir. Kaydet düğmesi istek sürerken kilitlidir (çift tıklama tek kayıt). Düzenle, Sil ve "Bu etkinliği güncelle" yalnızca etkinliğin sahibine görünür; düzenleme adresi elle açılırsa sahibi değilse form yerine mesaj çıkar, 403'te "Bu etkinlik size ait değil."
  - Backend'de tek değişiklik: `cors({ origin: process.env.CORS_ORIGIN })`; `.env.example`'a `CORS_ORIGIN` eklendi, tanımlı değilse sunucu açılmaz.
  - Push öncesi kontrol listesi (tarayıcıda iki test kullanıcısıyla denendi):
    - [x] Etkinlik listesi ve detayı API'den geliyor; `src/data` klasörü silindi.
    - [x] Veri beklenirken "Yükleniyor…", liste boşken "Henüz etkinlik yok." yazıyor.
    - [x] Backend kapalıyken sayfada "Sunucuya ulaşılamadı." mesajı görünüyor.
    - [x] Kayıt ve giriş formları çalışıyor; aynı e-posta ve yanlış şifrede mesaj çıkıyor.
    - [x] Giriş yapınca ad menüde görünüyor; sayfayı yenileyince kaybolmuyor.
    - [x] Çıkış düğmesi adı kaldırıyor ve token'ı siliyor.
    - [x] Giriş yapmadan ekleme sayfası açılınca giriş sayfası geliyor.
    - [x] Eklenen etkinlik sayfayı yenilemeden listede görünüyor.
    - [x] Kaydet düğmesine iki kez basınca tek etkinlik oluşuyor.
    - [x] Kendi etkinliğimi düzenleyip silebiliyorum; liste hemen güncelleniyor.
    - [x] Başka kullanıcıyla girince onun etkinliklerinde Düzenle ve Sil düğmesi yok.
    - [x] Kodda `fetch` ve sabit API adresi yok; `.env` dosyaları repoda değil.
    - [x] Backend yalnızca `CORS_ORIGIN` adresine izin veriyor.
    - [x] Ana sayfadaki yaklaşan etkinlikler `/events/upcoming`'ten geliyor.
    - [x] Arama yapınca ve kategori seçince Network sekmesinde parametreli bir `/events` isteği görünüyor.
