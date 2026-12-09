import { startTransition } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

// NavLink açık sayfaya kendisi aria-current="page" ekler.
// end: onsuz "/" her adresle eşleşir, Ana Sayfa hep aktif görünür.
// Menü useAuth ile user'a bakıp karar verir.
function Navigation() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  // Router adres değişimini geçiş (transition) olarak yapar; logout normal
  // öncelikle çalışırsa React önce eski adreste (ör. /admin) user=null ile
  // çizer ve korumalı sayfa /login'e atar. İkisi aynı geçişte olunca tek
  // çizimde ana sayfaya gelinir.
  function handleLogout() {
    startTransition(() => {
      navigate("/");
      logout(); // token silinir, user null olur
    });
  }

  return (
    <nav>
      <NavLink to="/" end>
        Ana Sayfa
      </NavLink>
      <NavLink to="/events">Etkinlikler</NavLink>

      {/* Token kontrolü sürerken giriş/çıkış kısmı gösterilmez (yanıp sönmesin) */}
      {!loading &&
        (user ? (
          <>
            <NavLink to="/admin">Yönetim</NavLink>
            <span className="nav-kullanici">{user.name}</span>
            <button type="button" className="nav-cikis" onClick={handleLogout}>
              Çıkış
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login">Giriş</NavLink>
            <NavLink to="/register">Kayıt</NavLink>
          </>
        ))}
    </nav>
  );
}

export default Navigation;
