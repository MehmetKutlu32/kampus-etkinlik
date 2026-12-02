import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/user-model.js";

// bcrypt maliyeti: büyüdükçe hash yavaşlar, parola tahmini zorlaşır
const HASH_MALIYETI = 10;
const EN_KISA_PAROLA = 6;
const EPOSTA_BICIMI = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// "Kullanıcı yok" ile "parola yanlış" aynı yanıtı alır; ayrı mesaj olursa
// e-posta deneyerek kimin kayıtlı olduğu öğrenilir.
const GIRIS_HATASI = "Invalid email or password";

// Kullanıcı bulunamasa da bir compare yapılır; yanıt süresi de ele vermesin.
// Bu, hiçbir hesaba ait olmayan bir hash'tir (gizli bilgi değil).
const SAHTE_HASH = bcrypt.hashSync("kampus-zamanlama-esitleme", HASH_MALIYETI);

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

// POST /auth/login
// Doğru e-posta + parola -> 200 { token, user }. Token'ın payload'ında
// yalnızca kullanıcının _id'si (sub) ve son geçerlilik zamanı (exp) olur;
// payload herkesçe okunabilir, içine parola konmaz.
export async function login(req, res, next) {
  try {
    if (!req.is("application/json")) {
      return hata(res, 400, "Body must be JSON (Content-Type: application/json)");
    }
    const { email, password } = req.body ?? {};
    if (bos(email) || bos(password)) {
      return hata(res, 400, "email and password are required");
    }
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    // Hash'ler === ile karşılaştırılamaz (her hash'te farklı salt); compare yapar
    const parolaDogru = await bcrypt.compare(password, user ? user.passwordHash : SAHTE_HASH);
    if (!user || !parolaDogru) {
      return hata(res, 401, GIRIS_HATASI);
    }
    const token = jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN,
    });
    res.json({ token, user }); // alan adı token; accessToken ya da jwt değil
  } catch (err) {
    next(err);
  }
}

// GET /auth/me  (önce requireAuth çalışır, req.user.id doludur)
// Ön yüz "elimdeki token hâlâ geçerli mi, kim olarak girişliyim?" diye sorar.
export async function me(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    // Token geçerli ama kullanıcı silinmişse token artık kimseyi temsil etmez
    if (!user) return hata(res, 401, "User no longer exists");
    res.json(user);
  } catch (err) {
    next(err);
  }
}
