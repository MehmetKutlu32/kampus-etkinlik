import "dotenv/config";
import app from "./app.js";
import { connectDatabase } from "./config/database.js";

const PORT = process.env.PORT || 3000;

// Token ve CORS ayarları yoksa sunucu hiç açılmaz. Kodda yedek değer yoktur:
// secret yalnızca .env'den gelir, unutulursa burada hemen fark edilir.
// CORS_ORIGIN boş kalsaydı cors() her adrese (*) izin verirdi.
const eksikAyarlar = ["JWT_SECRET", "JWT_EXPIRES_IN", "CORS_ORIGIN"].filter(
  (ad) => !process.env[ad]
);
if (eksikAyarlar.length > 0) {
  console.error(`Sunucu başlatılamadı: ${eksikAyarlar.join(", ")} tanımlı değil (.env)`);
  process.exit(1);
}

// Önce veritabanı, sonra sunucu: bağlantı yoksa istek kabul etmeyiz.
try {
  await connectDatabase();
  app.listen(PORT, (err) => {
    // Express 5: port doluysa (EADDRINUSE) hata buraya gelir
    if (err) {
      console.error(`Sunucu başlatılamadı: ${err.message}`);
      process.exit(1);
    }
    console.log(`API: http://localhost:${PORT}`);
  });
} catch (err) {
  console.error(`Bağlanılamadı: ${err.message}`);
  process.exit(1);
}
