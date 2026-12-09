import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Loading } from "../common/Status";

// Yönetim, ekleme ve düzenleme sayfaları giriş ister. Kontrol her sayfada
// tekrar yazılmaz, bu sarmalayıcı yapar. Asıl kontrol yine backend'dedir (401).
function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();

  // /auth/me yanıtı gelmeden karar verilmez; yoksa giriş yapmış kullanıcı
  // sayfayı yenileyince giriş sayfasına atılır.
  if (loading) return <Loading />;
  // Navigate render edildiği anda kullanıcıyı başka adrese gönderir.
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default ProtectedRoute;
