import mongoose from "mongoose";
import { Event } from "../models/event-model.js";
import { todayStart } from "../utils/date.js";

// Olmayan ya da biçimi yanlış id: aynı 404 tek yerde (GET, PATCH, DELETE)
function notFound(res) {
  return res.status(404).json({ error: { message: "Event not found" } });
}

// PATCH ile değiştirilemeyecek alanlar (owner: etkinlik başkasına devredilemez)
const KORUNAN_ALANLAR = ["_id", "owner", "createdAt", "updatedAt", "__v"];

// GET /events  (?search=git & ?category=Atölye isteğe bağlı, ikisi birlikte de olur)
// Query string'den filtre nesnesi kurulur; await unutulursa res.json'a liste
// yerine Promise gider, yanıt {} olur.
export async function getEvents(req, res, next) {
  try {
    const { category, search } = req.query;
    const filter = {};
    if (category) filter.category = String(category);
    if (search) {
      // ( * ? gibi işaretler regex'i bozmasın: ?search=( 500 yerine boş liste
      const guvenli = String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.title = { $regex: guvenli, $options: "i" }; // büyük/küçük harf fark etmez
    }
    const events = await Event.find(filter).sort({ date: 1 });
    res.json(events);
  } catch (err) {
    next(err); // hata middleware'ine gider, sunucu çökmez
  }
}

// GET /events/upcoming
// Bugün ve sonrası, en yakın önce. date veritabanında Date olduğu için $gte ve
// sort tarihi tarih olarak karşılaştırır; yanıtta yine "01-12-2026" görünür.
export async function getUpcomingEvents(req, res, next) {
  try {
    const events = await Event.find({ date: { $gte: todayStart() } }).sort({
      date: 1,
      time: 1,
    });
    res.json(events);
  } catch (err) {
    next(err);
  }
}

// GET /events/:id
// Biçimi yanlış id ("yok") kontrol edilmezse Mongoose CastError fırlatır ve
// yanıt 500 olur; bu yüzden önce isValidObjectId ile 404 döneriz.
export async function getEventById(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    const event = await Event.findById(req.params.id);
    if (!event) return notFound(res);
    res.json(event);
  } catch (err) {
    next(err);
  }
}

// POST /events  (requireAuth'tan sonra; req.user.id token'dan gelir)
// Doğrulamayı schema yapar (required, enum, minlength...); controller
// ValidationError'ı 400'e çevirir. Sadece bilinen alanlar alınır.
// owner body'den okunmaz: body'yi kullanıcı yazar, istediği id'yi koyabilir;
// token'ı ise sunucu imzalamıştır, değiştirilemez.
export async function createEvent(req, res, next) {
  try {
    // Postman'de Body › raw › Text ya da form-data seçilirse express.json
    // body'yi okumaz; "title required" yerine asıl sorunu söyleyelim.
    if (!req.is("application/json")) {
      return res.status(400).json({
        error: { message: "Body must be JSON (Content-Type: application/json)" },
      });
    }
    const { title, category, capacity, date, time, location, description } =
      req.body ?? {};
    const alanlar = { title, category, capacity, date, time, location, description };
    // owner en sonda: body'de "owner" olsa bile burada token'daki id kazanır
    const event = await Event.create({ ...alanlar, owner: req.user.id });
    res.status(201).json(event);
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ error: { message: err.message } });
    }
    next(err);
  }
}

// PATCH ve DELETE'in ortak ilk adımları. Sıra önemli:
// 1) etkinliği bul, yoksa 404 (olmayan şey için "yetkin yok" denmez)
// 2) sahibi token'daki kullanıcı değilse 403 ("seni tanıyorum ama bu senin değil")
// owner bir ObjectId, req.user.id bir metin: === ile doğrudan karşılaştırılırsa
// her zaman "farklı" çıkar ve sahibi bile 403 alır; önce ikisi de metne çevrilir.
// Etkinliği döndürür; yanıt zaten gönderildiyse null döner.
async function sahibiOlunanEtkinlik(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    notFound(res);
    return null;
  }
  const event = await Event.findById(req.params.id);
  if (!event) {
    notFound(res);
    return null;
  }
  if (String(event.owner) !== String(req.user.id)) {
    res.status(403).json({ error: { message: "You can only modify your own events" } });
    return null;
  }
  return event;
}

// PATCH /events/:id  (requireAuth'tan sonra)
// Sprint 9'da "bul ve güncelle" tek adımdı; artık arada "bu kimin?" sorusu var:
// önce bul, sahibini kontrol et, sonra değiştir. Sadece gönderilen alanlar
// değişir; save() schema kurallarını (enum, minlength, tarih) çalıştırır.
// Body kontrolleri sahiplikten sonra: başkası etkinlik hakkında bilgi alamaz.
export async function updateEvent(req, res, next) {
  try {
    const event = await sahibiOlunanEtkinlik(req, res);
    if (!event) return;

    const body = req.body ?? {};
    if (typeof body !== "object" || Array.isArray(body)) {
      return res.status(400).json({ error: { message: "Body must be an object" } });
    }
    if (Object.keys(body).length === 0) {
      return res.status(400).json({ error: { message: "Body is empty" } });
    }
    const korunan = Object.keys(body).filter((k) => KORUNAN_ALANLAR.includes(k));
    if (korunan.length > 0) {
      return res
        .status(400)
        .json({ error: { message: `${korunan.join(", ")} cannot be changed` } });
    }
    // { "$unset": ... } gibi MongoDB operatörleri body ile gönderilemez
    const operator = Object.keys(body).filter((k) => k.startsWith("$"));
    if (operator.length > 0) {
      return res
        .status(400)
        .json({ error: { message: `${operator.join(", ")} is not allowed` } });
    }

    event.set(body); // schema'da olmayan alanlar yok sayılır (strict)
    await event.save(); // doğrulama burada; yanıtta güncel hal döner
    res.json(event);
  } catch (err) {
    // ValidationError: enum, minlength... CastError: "2026-12-20" gibi yanlış tarih
    if (err.name === "ValidationError" || err.name === "CastError") {
      return res.status(400).json({ error: { message: err.message } });
    }
    next(err);
  }
}

// DELETE /events/:id  (requireAuth'tan sonra)
// Başarılıysa 204 No Content: yanıtın gövdesi olmaz, bu yüzden res.json değil
// res.status(204).end(). Aynı kayıt ikinci kez silinmek istenirse 404.
export async function deleteEvent(req, res, next) {
  try {
    const event = await sahibiOlunanEtkinlik(req, res);
    if (!event) return; // 404 ya da 403 gönderildi; ikinci silme 404'e düşer
    await event.deleteOne();
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
