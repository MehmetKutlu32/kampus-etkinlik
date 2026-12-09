import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getErrorMessage, getErrorStatus } from "../api/client";
import { useAuth } from "../context/AuthContext";

// Alan kontrolleri vizedeki gibi; geçerse bilgiler API'ye gider.
function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return; // istek sürerken ikinci gönderim yok
    // 1. vizedeki alan kontrolleri
    const found: { email?: string; password?: string } = {};
    if (!email.includes("@")) found.email = "Geçerli bir e-posta girin.";
    if (password.length < 6) found.password = "Şifre en az 6 karakter olmalı.";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    // 2. geçtiyse login (await); 3. başarılıysa yönetim sayfası
    setServerError("");
    setSubmitting(true);
    try {
      await login(email, password);
      navigate("/admin");
    } catch (err) {
      // 4. hata: form temizlenmez, mesaj formun üstünde; hangisinin yanlış olduğu söylenmez
      setServerError(
        getErrorStatus(err) === 401 ? "E-posta ya da şifre hatalı." : getErrorMessage(err),
      );
      setSubmitting(false); // düğme yeniden açılır
    }
  }

  return (
    <div className="form-kart">
      <h2>Giriş Yap</h2>
      {serverError && (
        <p className="form-mesaj-kutusu hata" role="alert">
          {serverError}
        </p>
      )}
      <form noValidate onSubmit={handleSubmit}>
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

        <div className="form-butonlar">
          <button type="submit" disabled={submitting}>
            {submitting ? "Giriş yapılıyor…" : "Giriş yap"}
          </button>
        </div>
      </form>
      <p className="form-linkler">
        <Link to="/forgot-password" className="listeye-don-link">
          Şifremi unuttum
        </Link>
        <Link to="/register" className="listeye-don-link">
          Hesabın yok mu? Kayıt ol
        </Link>
      </p>
    </div>
  );
}

export default LoginPage;
