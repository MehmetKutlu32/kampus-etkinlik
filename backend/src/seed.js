import "dotenv/config";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDatabase } from "./config/database.js";
import { Event } from "./models/event-model.js";
import { User } from "./models/user-model.js";
import { seedEvents } from "./data/seed-events.js";

// owner zorunlu olduğu için örnek etkinliklerin de bir sahibi olmalı.
// Sıra: etkinlikleri ve kullanıcıları sil -> seed kullanıcısını oluştur ->
// 6 etkinliğe onun _id'sini owner olarak ver -> ekle.
// Kullanıcılar da silinir; yoksa ikinci çalıştırmada aynı e-posta unique
// hatası verir. Kaç kez çalışırsa çalışsın 1 kullanıcı, 6 etkinlik kalır.
const SEED_KULLANICISI = {
  name: "Kampüs Etkinlik Ekibi",
  email: "seed@kampus.local",
};

try {
  await connectDatabase();
  await Event.deleteMany({});
  await User.deleteMany({});

  // Bu hesapla giriş yapılması gerekmiyor: parola her seferinde rastgele
  // üretilir, hiçbir yere yazılmaz; veritabanında yalnızca hash'i durur.
  const parola = randomBytes(24).toString("hex");
  const sahip = await User.create({
    ...SEED_KULLANICISI,
    passwordHash: await bcrypt.hash(parola, 10),
  });

  const created = await Event.insertMany(
    seedEvents.map((etkinlik) => ({ ...etkinlik, owner: sahip._id }))
  );
  console.log(`1 seed kullanıcısı (${sahip.email}) ve ${created.length} etkinlik eklendi`);
} catch (err) {
  console.error(`Seed başarısız: ${err.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
