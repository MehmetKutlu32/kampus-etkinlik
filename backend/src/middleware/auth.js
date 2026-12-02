import mongoose from "mongoose";
import jwt from "jsonwebtoken";

const ONEK = "Bearer ";

function yetkisiz(res, message) {
  return res.status(401).json({ error: { message } });
}

// Korumalı rotalardan önce çalışır: "Bu isteği gönderen kim?"
// Her şey yolundaysa req.user = { id } yazar ve next() ile controller'a geçer;
// sorun varsa 401 verir, controller hiç çalışmaz.
export function requireAuth(req, res, next) {
  const baslik = req.headers.authorization;

  // Başlık yoksa ya da "Bearer " ile başlamıyorsa (çıplak token dahil) -> 401
  if (typeof baslik !== "string" || !baslik.startsWith(ONEK)) {
    return yetkisiz(res, "Authorization header must be: Bearer <token>");
  }
  const token = baslik.slice(ONEK.length).trim();
  if (!token) {
    return yetkisiz(res, "Authorization header must be: Bearer <token>");
  }

  try {
    // decode değil verify: imzayı ve süreyi kontrol eder. Bozuk, başka
    // secret'la imzalanmış ya da süresi dolmuş token'da hata fırlatır.
    // algorithms sabit: "alg": "none" gibi oyunlar kabul edilmez.
    const payload = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
    if (!mongoose.isValidObjectId(payload.sub)) {
      return yetkisiz(res, "Invalid or expired token");
    }
    req.user = { id: payload.sub };
    next();
  } catch {
    return yetkisiz(res, "Invalid or expired token");
  }
}
