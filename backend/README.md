# Kampüs Etkinlikleri API

Kampüs etkinliklerini JSON olarak veren Node.js + Express REST API'si. Veriler MongoDB'de (Mongoose ile) tutulur. Frontend (`../frontend`) ile aynı repoda ayrı bir uygulamadır.

- **Öğrenci:** Mehmet Kutlu — 2416501002
- **Sprint:** 11 (Frontend ile backend'i bağlama)
- **Adres:** http://localhost:3000

Sprint 7'de etkinlikler bellekteki bir dizideydi; Sprint 8'de MongoDB'ye taşındı; Sprint 9'da CRUD tamamlandı (`PATCH`, `DELETE`, `?search`, `?category`, `/events/upcoming`, tarih `"GG-AA-YYYY"`). Sprint 10'da kimlik ve yetki geldi: kullanıcı `POST /auth/register` ile kaydolur (parola bcrypt hash'i olarak saklanır), `POST /auth/login` ile JWT alır, `GET /auth/me` ile kim olduğunu sorar. Etkinlik `POST`, `PATCH`, `DELETE` artık token ister; her etkinliğin bir `owner`'ı vardır ve etkinliği yalnızca sahibi değiştirip silebilir. `GET` istekleri Sprint 9'daki gibi token'sız çalışır. Sprint 11'de frontend bu API'ye bağlandı (Axios ile); backend'de CORS yalnızca frontend adresine (`CORS_ORIGIN`) izin verecek şekilde daraltıldı ve `server.js` bu ayar yoksa sunucuyu açmayacak şekilde güncellendi. Endpoint'ler, status code'lar ve yanıt biçimleri değişmedi.

## Çalıştırma

```bash
cd backend
npm install
cp .env.example .env     # sonra MONGODB_URI ve JWT_SECRET'ı kendi değerlerinle değiştir, CORS_ORIGIN frontend adresi
npm run seed             # 1 seed kullanıcısı + 6 örnek etkinlik
npm run dev
```

| Komut | Açıklama |
|---|---|
| `npm run dev` | `JWT_SECRET`/`JWT_EXPIRES_IN`/`CORS_ORIGIN` kontrolü, MongoDB bağlantısı, sonra sunucu `node --watch` ile başlar |
| `npm start` | Aynısı, izleme olmadan |
| `npm run seed` | `events` ve `users` collection'larını siler; hash'li parolalı 1 seed kullanıcısı ve ona ait 6 etkinlik ekler (kaç kez çalışırsa çalışsın 1 kullanıcı, 6 etkinlik) |

Bağlantı başarılıysa terminalde yalnızca host ve veritabanı adı yazılır, şifre yazılmaz:

```text
MongoDB bağlandı (Atlas): ac-...mongodb.net/kampus
API: http://localhost:3000
```

Temiz bir klonda `npm install → npm run seed → npm run dev` sırası hatasız çalışır (yalnızca `.env` dosyasının oluşturulması gerekir). Sprint 11'de repo boş bir klasöre yeniden klonlanıp frontend ile birlikte denendi.

## Ortam Değişkenleri

| Değişken | Örnek (`.env.example`) | Açıklama |
|---|---|---|
| `PORT` | `3000` | Sunucunun dinleyeceği port |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/kampus` | MongoDB bağlantı adresi; sonunda veritabanı adı `/kampus` olmalı |
| `JWT_SECRET` | `buraya-uzun-rastgele-bir-deger-yazin` | Token'ları imzalayan gizli anahtar; uzun ve rastgele olmalı |
| `JWT_EXPIRES_IN` | `1h` | Token'ın geçerlilik süresi (`1h` = 1 saat); süresi dolan token 401 alır |
| `CORS_ORIGIN` | `http://localhost:5173` | İzin verilen tek tarayıcı adresi (frontend). Harfi harfine eşleşmeli: sonunda `/` yok, port doğru; `localhost` ile `127.0.0.1` farklıdır |

Rastgele bir secret üretmek için (çıktı yalnızca `.env`'e yazılır):

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

`.env` GitHub'a gönderilmez (`.gitignore`) ve git geçmişinde hiç yer almamıştır (`git log --all -- .env` boş döner). `.env.example` içindeki değerler gerçek değil, yer tutucudur. Atlas adresi (`mongodb+srv://kullanici:<sifre>@...`) ve gerçek `JWT_SECRET` **yalnızca** `.env` dosyasında durur; kodda, README'de veya Postman collection'ında yer almaz.

Kodda "secret yoksa şunu kullan" diye yedek değer **yoktur**; secret her yerde `process.env.JWT_SECRET` ile okunur. `server.js` açılırken `JWT_SECRET`, `JWT_EXPIRES_IN` ya da `CORS_ORIGIN` eksikse sunucu hiç açılmaz (`CORS_ORIGIN` boş kalsaydı `cors()` her adrese izin verirdi):

```text
Sunucu başlatılamadı: JWT_SECRET tanımlı değil (.env)
Sunucu başlatılamadı: CORS_ORIGIN tanımlı değil (.env)
```

`MONGODB_URI` tanımlı değilse de `Bağlanılamadı: MONGODB_URI tanımlı değil` yazıp kapanır.

## CORS (Sprint 11)

Frontend (`localhost:5173`) ile backend (`localhost:3000`) iki ayrı adrestir; tarayıcı bir sitenin başka adresteki API'ye istek atmasını, backend izin vermedikçe engeller. Sprint 7'den beri ayarsız çağrılan `cors()` internetteki her siteye izin veriyordu. Artık yalnızca kendi frontend adresimize izin var:

```js
app.use(cors({ origin: process.env.CORS_ORIGIN }));
```

```text
Origin: http://localhost:5173   -> Access-Control-Allow-Origin: http://localhost:5173  (izinli)
Origin: http://baska-site.com   -> başlık eşleşmez, tarayıcı yanıtı engeller ("blocked by CORS policy")
```

Postman tarayıcı değildir, CORS'a takılmaz; "Postman'de çalışıyor, tarayıcıda çalışmıyor" çoğu zaman CORS'tur. Çözüm frontend'de değil, `CORS_ORIGIN` ayarındadır; değiştirince backend yeniden başlatılır.

## Frontend Bağlantısı (Sprint 11)

Frontend (`../frontend`) bu API'yi Axios ile kullanır; adresi `frontend/.env`'deki `VITE_API_BASE_URL`'den (`http://localhost:3000`) okur. İki sunucu ayrı terminallerde birlikte çalışır.

| Frontend | Kullandığı endpoint |
|---|---|
| Ana sayfa (yaklaşanlar) | `GET /events/upcoming` |
| Etkinlikler (arama, kategori) | `GET /events`, `GET /events?search=…&category=…` (süzmeyi backend yapar) |
| Detay sayfası | `GET /events/:id` (404 → "Kayıt bulunamadı.") |
| Kayıt formu | `POST /auth/register`, ardından `POST /auth/login` (409 → "Bu e-posta zaten kayıtlı.") |
| Giriş formu | `POST /auth/login` (401 → "E-posta ya da şifre hatalı.") |
| Sayfa yenilenince oturum | `GET /auth/me` (401 → token silinir) |
| Etkinlik ekleme | `POST /events` (`owner` gönderilmez, backend token'dan belirler) |
| Düzenleme / silme | `PATCH /events/:id`, `DELETE /events/:id` (403 → "Bu etkinlik size ait değil.") |

- Login'den gelen `token` tarayıcıda `localStorage`'da durur; `frontend/src/api/client.ts`'teki request interceptor her isteğe `Authorization: Bearer <token>` ekler.
- Tarih API'ye `"GG-AA-YYYY"`, kontenjan sayı olarak gider; frontend tarih kutusunun `YYYY-AA-GG` değerini çevirir.
- Düzenle/Sil düğmelerini yalnızca sahibine göstermek arayüz kolaylığıdır; asıl kontrol yine burada, `PATCH`/`DELETE`'teki sahiplik kontrolündedir (403).
- Backend'e ulaşılamazsa (kapalı, CORS hatası) frontend boş sayfa yerine "Sunucuya ulaşılamadı." gösterir.

## Kimlik ve Yetki (Sprint 10)

### Üç kavram

| Kavram | Bu projede |
|---|---|
| **Hash, şifreleme değil** | Parola `bcryptjs` ile tek yönlü hash'lenir (`"gizli123"` → `"$2b$10$..."`), geri çevrilemez. Her hash'e rastgele salt eklendiği için aynı parola her seferinde farklı hash verir; girişte `bcrypt.compare` kullanılır, `===` değil |
| **JWT** | `header.payload.signature`. Payload'da yalnızca `sub` (kullanıcının `_id`'si), `iat` ve `exp` vardır; payload herkesçe okunur, içine parola konmaz. İmza `JWT_SECRET` ile atılır; payload'ı değiştiren imzayı tutturamaz |
| **401 / 403** | 401 "seni tanımıyorum" (token yok, bozuk, başka secret, süresi dolmuş). 403 "seni tanıyorum ama bu senin değil" (B, A'nın etkinliğini değiştirmeye çalışıyor) |

### User modeli

`src/models/user-model.js` — model adı `User`, collection adı `users`.

| Alan | Tür | Kurallar |
|---|---|---|
| `name` | String | zorunlu, `trim` |
| `email` | String | zorunlu, `unique`, `lowercase`, `trim` (`"Ayse@X.com "` ile `"ayse@x.com"` aynı hesap) |
| `passwordHash` | String | zorunlu; düz parola hiçbir zaman yazılmaz, alanın adı da bunu söyler |

`timestamps: true` ile `createdAt`/`updatedAt` eklenir. Schema'daki `toJSON.transform` kullanıcı JSON'a çevrilirken `passwordHash` ve `__v`'yi siler; register, login ve `/auth/me` yanıtlarında hash kendiliğinden gizlenir, controller'larda tek tek silmek gerekmez.

### `POST /auth/register`

```json
{ "name": "Ayşe", "email": "ayse@ornek.com", "password": "gizli123" }
```

Sıra: eksik alan **400** → parola 6 karakterden kısa **400** → e-posta biçimi yanlış **400** → e-posta kayıtlı **409** → `await bcrypt.hash(password, 10)` → `User.create` → **201**.

```json
{ "_id": "…", "name": "Ayşe", "email": "ayse@ornek.com", "createdAt": "…", "updatedAt": "…" }
```

| Gönderilen | Sonuç |
|---|---|
| `name`, `email`, `password` tam | 201 · `passwordHash` yok |
| Aynı e-posta tekrar (büyük harfle ya da boşluklu da olsa) | 409 · `Email is already registered` |
| `password` (ya da `name`, `email`) eksik | 400 · `name, email and password are required` |
| `password: "12345"` | 400 · `Password must be at least 6 characters` |
| `email: "abc"` | 400 · `Email is not valid` |

409 Conflict: istek mantıklı ama mevcut veriyle çakışıyor. Aynı anda gelen iki kayıt `findOne` kontrolünü birlikte geçse bile `email`'in unique index'i ikincisini durdurur; o hata da (`code 11000`) 409'a çevrilir.

### `POST /auth/login`

```json
{ "email": "ayse@ornek.com", "password": "gizli123" }
```

```json
{ "token": "eyJhbGciOi…", "user": { "_id": "…", "name": "Ayşe", "email": "ayse@ornek.com" } }
```

Alan adı sözleşmedeki gibi `token`'dır (`accessToken`, `jwt` değil). Token şöyle imzalanır:

```js
jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, {
  expiresIn: process.env.JWT_EXPIRES_IN,
});
```

| Gönderilen | Sonuç |
|---|---|
| Doğru e-posta + parola | 200 · `{ token, user }` |
| Yanlış parola | 401 · `Invalid email or password` |
| Kayıtsız e-posta | 401 · `Invalid email or password` (aynı mesaj) |
| `email` ya da `password` eksik | 400 |

"Kullanıcı yok" ile "parola yanlış" aynı kod ve aynı mesajı alır; ayrı mesaj olsaydı saldırgan e-posta deneyerek kimin kayıtlı olduğunu öğrenirdi. Kullanıcı bulunamadığında da sahte bir hash ile `compare` yapılır; yanıt süresi de farkı ele vermez.

### Token middleware'i — `src/middleware/auth.js`

Korumalı her rotadan önce çalışır (`requireAuth`):

1. `Authorization` başlığını okur; yoksa ya da `"Bearer "` ile başlamıyorsa **401**
2. `"Bearer "` önekini atıp token'ı alır
3. `jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] })` — **decode değil verify**: imzayı ve süreyi kontrol eder
4. Hata fırlatırsa (bozuk, başka secret, süresi dolmuş) **401**
5. Başarılıysa `req.user = { id: payload.sub }` yazar ve `next()` ile controller'a geçer

İstemci token'ı her istekte şu başlıkla gönderir:

```text
Authorization: Bearer eyJhbGciOi…
```

### `GET /auth/me`

`router.get("/me", requireAuth, me)` — önce middleware, sonra `me`. `req.user.id` ile kullanıcıyı bulup döndürür; kullanıcı silinmişse 401.

| İstek | Sonuç |
|---|---|
| `Authorization: Bearer <geçerli token>` | 200 · `{ _id, name, email, … }`, `passwordHash` yok |
| Başlık yok | 401 |
| Token'ın son harfi değiştirilmiş (bozuk) | 401 |
| `Authorization: <token>` (Bearer öneki yok) | 401 |
| Başka bir secret ile imzalanmış token | 401 |
| Süresi dolmuş token | 401 |
| `"alg": "none"` ile imzasız token | 401 |

## Veri Modeli

`src/models/event-model.js` — model adı `Event`, MongoDB'deki collection adı `events`.

| Alan | Tür | Kurallar |
|---|---|---|
| `title` | String | zorunlu, `trim`, 3–100 karakter |
| `category` | String | zorunlu, yalnızca `Seminer`, `Atölye`, `Söyleşi`, `Yarışma` |
| `capacity` | Number | en az 0, varsayılan 0 |
| `date` | Date | zorunlu; API'de `"GG-AA-YYYY"` (`set: parseDate`, `get: formatDate`) |
| `time` | String | varsayılan `""` |
| `location` | String | `trim`, varsayılan `""` |
| `description` | String | `trim`, en çok 500 karakter, varsayılan `""` |
| `owner` | ObjectId (`ref: "User"`) | zorunlu; etkinliği oluşturan kullanıcının `_id`'si, **token'dan** gelir, PATCH ile değişmez |

Schema seçenekleri: `timestamps: true` (her kayda `createdAt` ve `updatedAt`), `toJSON: { getters: true }` (yanıtta tarih `"2026-12-01T00:00:00.000Z"` değil `"01-12-2026"` görünür) ve `id: false` (getter açılınca eklenen sanal `id` alanı yok, `_id` yeter). Kimlik MongoDB'nin verdiği `_id`'dir (ör. `6af57a006f13ad018f7b7a55`).

### Tarih: API'de `"GG-AA-YYYY"`, veritabanında gerçek `Date`

`src/utils/date.js` içinde üç yardımcı vardır:

| Fonksiyon | Ne yapar |
|---|---|
| `parseDate("15-10-2026")` | UTC gece yarısı `Date` döner. Biçim yanlışsa (`"2026-10-15"`) ya da gün yoksa (`"31-02-2026"`) `Invalid Date` döner; Mongoose bunu `Cast to date failed` hatasıyla **400**'e çevirir |
| `formatDate(date)` | `Date` → `"15-10-2026"` |
| `todayStart()` | Bugünün başı (UTC 00:00), `/events/upcoming` için |

**Neden metin değil?** `"05-11-2026"` metin olarak `"15-10-2026"`dan küçüktür; Kasım Ekim'den önce sıralanırdı. Tarih `Date` olunca `sort({ date: 1 })` ve `$gte` tarihi tarih olarak karşılaştırır.

| Kavram | Bu projede |
|---|---|
| Database | `kampus` |
| Collection | `events`, `users` |
| Document | Bir etkinlik / bir kullanıcı |
| Model | `Event`, `User` |
| Seed | `npm run seed` (1 seed kullanıcısı, ona ait 6 etkinlik, 2'si geçmiş tarihli) |

### Seed

`src/seed.js` sırasıyla: `events` ve `users`'ı siler → seed kullanıcısını (`Kampüs Etkinlik Ekibi`, `seed@kampus.local`) oluşturur → 6 örnek etkinliğe onun `_id`'sini `owner` olarak verir → ekler. Kullanıcılar da silinir; yoksa ikinci çalıştırmada aynı e-posta unique hatası verirdi. Seed kullanıcısının parolası her çalıştırmada `crypto.randomBytes` ile rastgele üretilir, hiçbir yere yazılmaz; veritabanında yalnızca bcrypt hash'i durur. Örnek etkinliklerin içeriği (`src/data/seed-events.js`) Sprint 9'dakiyle aynıdır.

## REST Sözleşmesi

| Method | Endpoint | Token | Amaç | Başarılı | Hata |
|---|---|---|---|---|---|
| GET | `/health` | — | Sunucu ayakta mı | 200 | — |
| POST | `/auth/register` | — | Yeni kullanıcı | 201 | 400, 409 |
| POST | `/auth/login` | — | Giriş, JWT al | 200 · `{ token, user }` | 400, 401 |
| GET | `/auth/me` | **Gerekli** | Token sahibi | 200 | 401 |
| GET | `/events` | — | Listeyi tarihe göre sıralı getir; `?search=` ve `?category=` isteğe bağlı | 200 | — |
| GET | `/events/upcoming` | — | Bugün ve sonrası, en yakın önce | 200 | — |
| GET | `/events/:id` | — | Tek etkinlik (`_id` ile) | 200 | 404 |
| POST | `/events` | **Gerekli** | Yeni etkinlik, `owner` = token sahibi | 201 | 400, 401 |
| PATCH | `/events/:id` | **Gerekli** (sahibi) | Sadece gönderilen alanları güncelle | 200 · güncel kayıt | 400, 401, 403, 404 |
| DELETE | `/events/:id` | **Gerekli** (sahibi) | Sil | 204 · gövde yok | 401, 403, 404 |

**Status code'lar:** 200 tamam · 201 oluşturuldu · 204 içerik yok · 400 eksik/yanlış veri · 401 kimlik yok/geçersiz · 403 yetki yok (başkasının etkinliği) · 404 bulunamadı · 409 çakışma (kayıtlı e-posta) · 500 sunucu hatası

Bütün hatalar aynı biçimde döner; hiçbir yanıtta `passwordHash` yoktur:

```json
{ "error": { "message": "…" } }
```

### Route'lar

```js
// auth-routes.js  (app.use("/auth", authRoutes))
router.post("/register", register);
router.post("/login", login);
router.get("/me", requireAuth, me);

// event-routes.js  (app.use("/events", eventRoutes))
router.get("/", getEvents);                       // okuma serbest
router.get("/upcoming", getUpcomingEvents);       // /:id'den önce
router.get("/:id", getEventById);
router.post("/", requireAuth, createEvent);       // yazma korumalı
router.patch("/:id", requireAuth, updateEvent);
router.delete("/:id", requireAuth, deleteEvent);
```

Express bir rotaya verilen fonksiyonları sırayla çalıştırır: önce `requireAuth`, token geçerliyse controller. `/upcoming` sabit adresi `/:id`'den **önce** yazılır; yoksa `"upcoming"` bir id sanılır ve `404 Event not found` döner.

### `GET /events` — arama ve filtre

Query string'den (`?` sonrası) bir filtre nesnesi kurulur; sonuç tarihe göre sıralıdır.

| Adres | `filter` |
|---|---|
| `/events` | `{}` |
| `/events?category=Atölye` | `{ category: "Atölye" }` |
| `/events?search=atölye` | `{ title: { $regex: "atölye", $options: "i" } }` |
| `/events?search=atölye&category=Atölye` | ikisi birden |

`$options: "i"` sayesinde büyük/küçük harf fark etmez. `( * ? [ \` gibi işaretler regex'e konmadan önce kaçırılır; `?search=(` 500 yerine boş liste döner.

### `GET /events/upcoming`

```js
Event.find({ date: { $gte: todayStart() } }).sort({ date: 1, time: 1 });
```

Bugün ve sonrası gelir, en yakın önce. Seed'deki 2 geçmiş tarihli etkinlik (`14-11-2026`, `18-11-2026`) bu listede yoktur.

### `GET /events/:id`

| İstek | Sonuç |
|---|---|
| `/events/<listedeki bir _id>` | 200 · etkinlik (`owner` dahil) |
| `/events/507f1f77bcf86cd799439011` (biçim doğru, kayıt yok) | 404 |
| `/events/yok` (biçim yanlış) | 404 · `isValidObjectId` kontrolü (500 değil) |

### `POST /events` (token gerekli)

`owner` **body'den değil token'dan** gelir: body'yi kullanıcı yazar ve istediği id'yi koyabilir; token'ı ise sunucu imzalamıştır. Body'den yalnızca modeldeki alanlar alınır ve `owner` en sona yazılır, böylece body'de sahte bir `owner` olsa bile token'daki kazanır:

```js
const alanlar = { title, category, capacity, date, time, location, description };
const event = await Event.create({ ...alanlar, owner: req.user.id });
```

| İstek | Sonuç |
|---|---|
| Token yok | 401 |
| Token'la, `title`, `category`, `date` tam | 201 · `owner` = token sahibinin `_id`'si |
| B'nin token'ıyla, body'de `"owner": "<A'nın _id'si>"` | 201 · `owner` yine **B** |
| Sadece `title` | 400 · required |
| `date: "2026-12-20"` | 400 · `Cast to date failed` (biçim `GG-AA-YYYY` olmalı) |
| `category: "Parti"` | 400 · enum |
| JSON olmayan body (Text, form-data) | 400 · `Body must be JSON (Content-Type: application/json)` |

### `PATCH /events/:id` ve `DELETE /events/:id` — sahiplik

Sprint 9'da "bul ve güncelle" tek adımdı (`findByIdAndUpdate`). Artık arada bir soru var: **bu kimin?** İki rota da aynı yardımcıyı (`sahibiOlunanEtkinlik`) kullanır:

1. Etkinliği `findById` ile bul → yoksa **404** (olmayan şey için "yetkin yok" denmez)
2. `owner` token'daki kullanıcı değilse → **403**
3. Sahibiyse → güncelle (**200**) ya da sil (**204**)

`owner` bir `ObjectId`, `req.user.id` bir metindir; `===` ile doğrudan karşılaştırılırsa her zaman "farklı" çıkar ve sahibi bile 403 alır. Bu yüzden ikisi de metne çevrilir: `String(event.owner) !== String(req.user.id)`.

Güncellemede body kontrolleri sahiplikten **sonra** yapılır (başkası, boş body gönderse bile 403 alır). Sadece gönderilen alanlar değişir; `event.set(body)` + `event.save()` schema kurallarını (enum, minlength, tarih) çalıştırır.

| İstek | Sonuç |
|---|---|
| B, A'nın etkinliğine `PATCH` / `DELETE` | 403 · `You can only modify your own events` |
| Token'sız `PATCH` / `DELETE` | 401 |
| A, kendi etkinliğine `{ "capacity": 55 }` | 200 · sadece `capacity` değişti |
| A, `{ "date": "25-12-2026" }` | 200 |
| A, `{}` | 400 · `Body is empty` |
| A, `{ "category": "Parti" }` | 400 · enum |
| A, `{ "date": "2026-12-25" }` | 400 |
| A, `{ "_id": "abc" }` / `{ "owner": "…" }` | 400 · `_id`, `owner`, `createdAt`, `updatedAt`, `__v` değiştirilemez |
| A, `{ "$unset": { ... } }` | 400 · MongoDB operatörü body ile gönderilemez |
| A, kendi etkinliğine `DELETE` | 204 · gövde yok |
| Aynı `DELETE` bir daha / `/events/yok` | 404 · `Event not found` |

204'ün gövdesi olmaz; bu yüzden `res.json(...)` değil `res.status(204).end()` kullanılır.

### Hata middleware'i

`src/app.js` sonunda iki middleware vardır: eşleşmeyen adresler için `404 Route not found` ve 4 parametreli hata yakalayıcı. Controller'lardaki `next(err)` hata yakalayıcıya gider; kullanıcıya yalnızca `{ "error": { "message": "Server error" } }` (500) döner, ayrıntı terminalde kalır.

## Klasör Yapısı

```text
backend/
├── src/
│   ├── app.js                          Express uygulaması, CORS (yalnızca CORS_ORIGIN), /auth ve /events bağlama, hata yakalayıcı
│   ├── server.js                       .env'i okur, JWT/CORS ayarı yoksa durur, önce veritabanına bağlanır, sonra portu dinler
│   ├── seed.js                         npm run seed: sil, seed kullanıcısını oluştur, 6 etkinliği ona ait ekle
│   ├── config/database.js              connectDatabase(): MONGODB_URI ile bağlanır
│   ├── middleware/auth.js              requireAuth: Bearer token'ı jwt.verify ile doğrular, req.user = { id }
│   ├── utils/date.js                   parseDate, formatDate, todayStart (GG-AA-YYYY)
│   ├── models/user-model.js            User schema'sı (email unique, passwordHash toJSON'da gizli)
│   ├── models/event-model.js           Event schema'sı (date: Date, owner: ObjectId ref User)
│   ├── data/seed-events.js             Seed için 6 örnek etkinlik (2'si geçmiş tarihli)
│   ├── routes/auth-routes.js           /register, /login, /me (requireAuth)
│   ├── routes/event-routes.js          GET'ler serbest; POST, PATCH, DELETE requireAuth ile
│   ├── controllers/auth-controller.js  register, login, me
│   └── controllers/event-controller.js getEvents, getUpcomingEvents, getEventById, createEvent, updateEvent, deleteEvent
├── requests/
│   ├── kampus-api.json                 Postman collection (41 istek, 101 test)
│   └── run-results.json                Newman sonucu (41 istek, 101 test, 0 hata)
├── .env.example
├── .gitignore
└── package.json
```

## Test

### Collection Runner / Newman

`requests/kampus-api.json` Sprint 9'daki istekleri (artık token'la) ve Sprint 10'un auth, 401 ve 403 senaryolarını içerir:

1. Terminal: `npm run seed`, sonra `npm run dev`
2. Postman › Import › `requests/kampus-api.json`
3. Collection'a sağ tık › **Run collection** › **Run**
4. Hedef: **41 istek, 101 test, hepsi yeşil**

Terminalden aynı test (backend açıkken):

```bash
npm i -g newman
newman run requests/kampus-api.json
```

Token her seferinde elle kopyalanmaz: **11** ve **12** (giriş) isteklerinin Tests sekmesi yanıttaki token'ı `pm.collectionVariables.set("tokenA", …)` ile collection değişkenine yazar; korumalı isteklerin **Authorization** sekmesinde **Bearer Token** seçilidir ve değeri `{{tokenA}}` ya da `{{tokenB}}`'dir. **05** her çalıştırmada `Date.now()` ile yeni e-postalar üretir; collection istenildiği kadar tekrar Run edilebilir. PATCH ve DELETE, **21**'de A'nın oluşturduğu kayıtla (`newId`) çalışır; seed verisi bozulmaz.

| İstekler | Ne test ediliyor |
|---|---|
| 01–04 | Sprint 9 GET'leri token'sız: health (öğrenci no), liste (her etkinlikte `owner`), tek, 404 |
| 05–10 | Register: A ve B 201, `passwordHash` yok; aynı e-posta (büyük harfle de) 409; eksik alan ve kısa parola 400 |
| 11–14 | Login: `{ token, user }`, JWT üç parça, payload'da `sub` = `_id` ve `exp`, parola yok; yanlış parola ve kayıtsız e-posta aynı mesajla 401 |
| 15–19 | `/auth/me`: token'la 200; token'sız, bozuk (son harf değişmiş), Bearer'sız, başka secret'la imzalı 401 |
| 20–23 | `POST /events`: token'sız 401; body'de sahte `owner` ile 201 ve `owner` = A; eksik veri ve yanlış tarih 400 |
| 24–28 | Sahiplik: B, A'nın etkinliğine PATCH/DELETE 403; B, seed etkinliğini silmeye çalışır 403; token'sız PATCH/DELETE 401 |
| 29–35 | A'nın PATCH'leri: 200 (capacity, tarih), boş body/enum/`_id`/`owner` 400, olmayan id 404 |
| 36–38 | Sprint 9 sorguları token'sız: arama, arama + kategori, `/upcoming` |
| 39–41 | A siler 204, tekrar 404; seed etkinliği B'nin denemesinden sonra hâlâ yerinde |

**19**'daki token bilerek herkesin bildiği sahte bir anahtarla (`baska-bir-secret-bu-gercek-degil`) imzalanmıştır; gerçek `JWT_SECRET` ile ilgisi yoktur, sunucu onu reddetmelidir. Süresi dolmuş token gerçek secret'la imzalanmayı gerektirdiği için collection'a konmadı; ayrıca `exp`'i geçmişte olan bir token'la `/auth/me` denenip **401** alındı (aynı denemede `"alg": "none"` token da 401).

Son çalıştırmanın sonucu `requests/run-results.json` içindedir: **41 istek, 101 test, 101 geçti, 0 hata.** Sprint 11'deki CORS değişikliğinden sonra `newman run requests/kampus-api.json` yeniden çalıştırıldı, sonuç aynı: 41 istek, 101 test, 0 hata. Newman de tarayıcı olmadığı için CORS'tan etkilenmez.

```text
│                requests │                 41 │                  0 │
│            test-scripts │                 41 │                  0 │
│      prerequest-scripts │                  3 │                  0 │
│              assertions │                101 │                  0 │
```

### Elle denenen senaryo

1. A ve B kaydedildi, ikisi de giriş yapıp token aldı
2. A'nın token'ıyla etkinlik oluşturuldu (`owner` = A)
3. B'nin token'ıyla o etkinliğe PATCH ve DELETE → **403**; etkinlik değişmedi
4. A'nın token'ıyla PATCH → **200**, DELETE → **204**
5. Token'ın son harfi değiştirilip `/auth/me` → **401**
6. Veritabanında parolalar `$2b$10$…` biçiminde 60 karakterlik bcrypt hash'i; düz `password` alanı ya da düz parola yok

### Tarayıcıdan denenen senaryo (Sprint 11)

1. Backend ve frontend birlikte açıldı; liste, detay ve yaklaşanlar API'den geldi
2. Arayüzden A kaydedildi, aynı e-postayla tekrar kayıt → "Bu e-posta zaten kayıtlı." (409), yanlış şifre → "E-posta ya da şifre hatalı." (401)
3. A etkinlik ekledi (Kaydet'e iki kez basıldı → veritabanında tek kayıt, `owner` = A), düzenledi (200), sildi (204); liste sayfa yenilenmeden güncellendi
4. B ile girildi: A'nın etkinliğinde Düzenle/Sil yok; düzenleme adresi elle açılınca "Bu etkinlik size ait değil."; B'nin token'ıyla doğrudan `DELETE` → 403
5. Tarayıcı Network sekmesinde yanıtlarda `Access-Control-Allow-Origin: http://localhost:5173`; başka bir `Origin` ile gelen isteğe aynı başlık döner, tarayıcı engeller
6. `CORS_ORIGIN` boşken `npm run dev` → `Sunucu başlatılamadı: CORS_ORIGIN tanımlı değil (.env)`

## Sık Karşılaşılan Hatalar

| Ne oluyor | Çözüm |
|---|---|
| Yanıtta `passwordHash` görünüyor | User schema'sında `toJSON.transform` ile `passwordHash` ve `__v` silinmeli |
| Veritabanında parola düz metin ya da `{}` | `bcrypt.hash` çağrılmamış ya da `await` unutulmuş |
| Aynı e-posta 400 dönüyor | Olması gereken **409** |
| Login'de iki farklı mesaj | Kullanıcı yok ve parola yanlış aynı 401 mesajını almalı |
| Yanıtta `accessToken` | Alan adı sözleşmedeki gibi `token` |
| Sahte token kabul ediliyor | `jwt.decode` değil `jwt.verify` |
| Bearer'sız token kabul ediliyor | Başlık `"Bearer "` ile başlamıyorsa 401 |
| `owner` body'den geliyor | `{ ...alanlar, owner: req.user.id }`; owner en sonda, token'dan |
| Sahibi bile 403 alıyor | `ObjectId` ile metin `===` ile karşılaştırılmış; `String(...)` ile aynı türe çevir |
| `npm run dev` → `JWT_SECRET tanımlı değil` / `CORS_ORIGIN tanımlı değil` | `.env`'e `JWT_SECRET`, `JWT_EXPIRES_IN` ve `CORS_ORIGIN` ekle (`.env.example`'a bak) |
| Tarayıcı konsolunda `blocked by CORS policy` | `CORS_ORIGIN` frontend adresiyle harfi harfine aynı olmalı (sonunda `/` yok); backend'i yeniden başlat |
| Seed → `owner: Path owner is required` | Seed etkinliklerine seed kullanıcısının `_id`'sini ver |
| Seed ikinci kez → `E11000 duplicate key` | Seed başında `User.deleteMany({})` |
| `/events/upcoming` → 404 Event not found | `/upcoming` route'unu `/:id`'den önce yaz |
| DELETE → 200 ve gövde | `res.status(204).end()`; 204'ün gövdesi olmaz |

## Teslim Kontrol Listesi

**Auth**

- [x] Register 201, tekrar 409, eksik alan 400 (kısa parola da 400)
- [x] Hiçbir yanıtta `passwordHash` yok (register, login, `/auth/me`, etkinlikler)
- [x] Veritabanında parolalar düz metin değil, bcrypt hash'i
- [x] Login `{ token, user }` döndürüyor
- [x] Yanlış parola ve kayıtsız e-posta aynı mesajla 401
- [x] `/auth/me` token'la 200; token'sız, bozuk, Bearer'sız, başka secret'la imzalı, süresi dolmuş token 401

**Etkinlik ve repo**

- [x] Token'sız etkinlik oluşturulamıyor (401); GET'ler token'sız çalışıyor
- [x] Etkinliğin `owner`'ı token'dan geliyor; body'ye yazılan `owner` dikkate alınmıyor, PATCH ile değişmiyor
- [x] Başkasının etkinliğini değiştirmek veya silmek 403
- [x] Kendi etkinliğimi güncelleyebiliyor (200) ve silebiliyorum (204)
- [x] `.env` repoda ve git geçmişinde yok; kodda yedek secret yok; `.env.example`'da `JWT_SECRET`, `JWT_EXPIRES_IN` ve `CORS_ORIGIN` var
- [x] Temiz klonda `npm install`, `npm run seed` ve `npm run dev` hatasız çalışıyor
- [x] `/health` doğru öğrenci numarasını (`2416501002`) döndürüyor
- [x] Newman: 41 istek, 101 test, 0 hata (`requests/run-results.json`; Sprint 11'de yeniden çalıştırıldı, sonuç aynı)
- [x] Backend yalnızca `CORS_ORIGIN` adresine izin veriyor (Sprint 11); `.env.example`'da `CORS_ORIGIN` var
