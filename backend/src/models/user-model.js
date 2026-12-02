import mongoose from "mongoose";

// Düz parola veritabanına hiç yazılmaz; alanın adı da içinde ne olduğunu
// söyler: passwordHash. Hash'i controller bcryptjs ile üretir.
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true, // aynı e-postayla ikinci hesap açılmaz (MongoDB index)
      lowercase: true, // "Ayse@X.com" ile "ayse@x.com" aynı sayılır
      trim: true, // baştaki/sondaki boşluklar silinir
    },
    passwordHash: { type: String, required: true },
  },
  {
    timestamps: true, // createdAt, updatedAt
    // res.json kullanıcıyı JSON'a çevirirken hash ve __v çıkarılır.
    // register, login, /auth/me... hepsinde kendiliğinden gizlenir.
    toJSON: {
      transform(doc, ret) {
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Model adı "User" -> collection adı "users"
export const User = mongoose.model("User", userSchema);
