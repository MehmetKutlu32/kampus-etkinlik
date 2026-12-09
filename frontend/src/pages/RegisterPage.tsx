import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../api/auth-service";
import { getErrorMessage, getErrorStatus } from "../api/client";
import { useAuth } from "../context/AuthContext";

interface RegisterErrors {
  name?: string;
  email?: string;
  password?: string;
  password2?: string;
}

// Alan kontrolleri vizedeki gibi; geçerse kullanıcı API'de oluşturulur.
function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    // 1. alan kontrolleri
    const found: RegisterErrors = {};
    if (name.trim().length < 3) found.name = "Ad soyad en az 3 karakter olmalı.";
    if (!email.includes("@")) found.email = "Geçerli bir e-posta girin.";
    if (password.length < 6) found.password = "Şifre en az 6 karakter olmalı.";
    if (password2 !== password) found.password2 = "Şifreler aynı değil.";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setServerError("");
    setSubmitting(true);
    try {
      // 2. kayıt; 3. başarılıysa aynı bilgilerle giriş yapılır
      await register(name.trim(), email, password);
      await login(email, password);
      navigate("/admin");
    } catch (err) {
      // 4. hata mesajı
      setServerError(
        getErrorStatus(err) === 409 ? "Bu e-posta zaten kayıtlı." : getErrorMessage(err),
      );
      setSubmitting(false);
    }
  }

  return (
    <div className="form-kart">
      <h2>Kayıt Ol</h2>
      {serverError && (
        <p className="form-mesaj-kutusu hata" role="alert">
          {serverError}
        </p>
      )}
      <form noValidate onSubmit={handleSubmit}>
        <div className="form-grup">
          <label htmlFor="name">Ad Soyad</label>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={errors.name ? true : undefined}
          />
          <span className="hata-mesaji">{errors.name}</span>
        </div>

        <div className="form-grup">
          <label htmlFor="email">E-posta</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={errors.email ? true : undefined}
          />
          <span className="hata-mesaji">{errors.email}</span>
        </div>

        <div className="form-grup">
          <label htmlFor="password">Şifre</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={errors.password ? true : undefined}
          />
          <span className="hata-mesaji">{errors.password}</span>
        </div>

        <div className="form-grup">
          <label htmlFor="password2">Şifre (tekrar)</label>
          <input
            type="password"
            id="password2"
            value={password2}
            onChange={(e) => setPassword2(e.target.value)}
            aria-invalid={errors.password2 ? true : undefined}
          />
          <span className="hata-mesaji">{errors.password2}</span>
        </div>

        <div className="form-butonlar">
          <button type="submit" disabled={submitting}>
            {submitting ? "Kayıt yapılıyor…" : "Kayıt ol"}
          </button>
        </div>
      </form>
      <p>
        <Link to="/login" className="listeye-don-link">
          Zaten hesabın var mı? Giriş yap
        </Link>
      </p>
    </div>
  );
}

export default RegisterPage;
