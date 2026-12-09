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

// API adresi yanlışsa (ör. .env'de yok) istek sitenin kendi index.html'ine
// gider ve 200 ile HTML döner. Bu yanıt liste sanılırsa sayfa çöker, beyaz
// kalır. JSON olmayan yanıt hata sayılır; sayfa hata mesajını gösterir.
export class UnexpectedResponseError extends Error {}

client.interceptors.response.use((response) => {
  const contentType = String(response.headers["content-type"] ?? "");
  if (response.status !== 204 && !contentType.includes("application/json")) {
    return Promise.reject(new UnexpectedResponseError("API yerine başka bir yanıt geldi"));
  }
  return response;
});

// Yakalanan hatayı kullanıcıya gösterilecek tek bir cümleye çevirir.
export function getErrorMessage(error: unknown): string {
  if (error instanceof UnexpectedResponseError) return "Sunucuya ulaşılamadı.";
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
