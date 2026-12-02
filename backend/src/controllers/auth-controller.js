import bcrypt from "bcryptjs";
import { User } from "../models/user-model.js";

// bcrypt maliyeti: büyüdükçe hash yavaşlar, parola tahmini zorlaşır
const HASH_MALIYETI = 10;
const EN_KISA_PAROLA = 6;
const EPOSTA_BICIMI = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Bütün hatalar Sprint 8'den beri aynı biçimde: { error: { message } }
function hata(res, status, message) {
  return res.status(status).json({ error: { message } });
}

// Metin değilse ya da boşluktan ibaretse "eksik" sayılır
function bos(deger) {
  return typeof deger !== "string" || deger.trim() === "";
}

// POST /auth/register
// Sıra: eksik alan 400 -> kısa parola 400 -> kayıtlı e-posta 409 -> hash -> 201
export async function register(req, res, next) {
  try {
    if (!req.is("application/json")) {
      return hata(res, 400, "Body must be JSON (Content-Type: application/json)");
    }
    const { name, email, password } = req.body ?? {};
    if (bos(name) || bos(email) || bos(password)) {
      return hata(res, 400, "name, email and password are required");
    }
    if (password.length < EN_KISA_PAROLA) {
      return hata(res, 400, `Password must be at least ${EN_KISA_PAROLA} characters`);
    }
    // Schema da lowercase/trim yapar; findOne aynı biçimle arasın diye burada da
    const temizEposta = email.trim().toLowerCase();
    if (!EPOSTA_BICIMI.test(temizEposta)) {
      return hata(res, 400, "Email is not valid");
    }
    if (await User.findOne({ email: temizEposta })) {
      return hata(res, 409, "Email is already registered");
    }
    // await unutulursa veritabanına hash değil Promise yazılır
    const passwordHash = await bcrypt.hash(password, HASH_MALIYETI);
    const user = await User.create({ name, email: temizEposta, passwordHash });
    res.status(201).json(user); // toJSON passwordHash'i çıkarır
  } catch (err) {
    // Aynı anda gelen iki kayıt findOne'ı birlikte geçebilir; unique index yakalar
    if (err.code === 11000) return hata(res, 409, "Email is already registered");
    if (err.name === "ValidationError") return hata(res, 400, err.message);
    next(err);
  }
}
