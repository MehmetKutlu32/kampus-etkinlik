import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { getErrorStatus, TOKEN_KEY } from "../api/client";
import * as authService from "../api/auth-service";
import type { User } from "../types/user";

interface AuthContextValue {
  user: User | null; // giriş yapan kullanıcı ya da null
  loading: boolean; // sayfa açılırken token kontrol ediliyor mu?
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// EventsContext etkinlikleri nasıl paylaşıyorsa AuthContext de kullanıcıyı öyle paylaşır.
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  // Token varsa /auth/me yanıtı gelene kadar karar verilmez
  const [loading, setLoading] = useState(() => localStorage.getItem(TOKEN_KEY) !== null);

  // Sayfa yenilenince state sıfırlanır ama token localStorage'da durur.
  // Token varsa /auth/me'ye sorulur; yanıt gelirse kullanıcı geri yüklenir.
  useEffect(() => {
    if (localStorage.getItem(TOKEN_KEY) === null) return; // yapacak bir şey yok
    let ignore = false;
    authService
      .getCurrentUser()
      .then((me) => {
        if (!ignore) setUser(me);
      })
      .catch((err: unknown) => {
        // 401: token'ın süresi dolmuş ya da geçersiz -> silinir
        if (getErrorStatus(err) === 401) localStorage.removeItem(TOKEN_KEY);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  async function login(email: string, password: string) {
    const data = await authService.login(email, password);
    localStorage.setItem(TOKEN_KEY, data.token); // yenilemede kaybolmasın
    setUser(data.user);
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (value === null) throw new Error("AuthProvider yok");
  return value;
}
