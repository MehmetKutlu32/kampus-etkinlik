import axios from "axios";

// Token'ın localStorage'daki anahtarı: AuthContext de aynı adı kullanır.
export const TOKEN_KEY = "token";

// Bütün istekler bu tek istemciden geçer. Adres yalnızca .env'den gelir;
// kodda sabit adres ya da "yoksa şunu kullan" yedeği yoktur.
export const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

// Request interceptor: her istek gönderilmeden hemen önce çalışır
// (backend'deki middleware'in frontend karşılığı). Token varsa
// Authorization başlığına "Bearer <token>" yazar; servisler token'ı elle eklemez.
client.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Yakalanan hatayı kullanıcıya gösterilecek tek bir cümleye çevirir.
export function getErrorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) return "Beklenmeyen bir hata oluştu.";
  // response yoksa sunucuya hiç ulaşılamamıştır (kapalı, CORS, ağ yok)
  if (!error.response) return "Sunucuya ulaşılamadı.";

  switch (error.response.status) {
    case 401:
      return "Giriş yapmalısınız.";
    case 403:
      return "Bu etkinlik size ait değil.";
    case 404:
      return "Kayıt bulunamadı.";
    default: {
      // Backend hataları Sprint 8'den beri { error: { message } } biçiminde
      const data = error.response.data as { error?: { message?: string } } | undefined;
      return data?.error?.message ?? "Beklenmeyen bir hata oluştu.";
    }
  }
}

// Hata nesnesinden durum kodunu okur (yanıt yoksa undefined).
export function getErrorStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined;
}
