// Veri gösteren her sayfanın ortak durum yazıları.

/** Yanıt henüz gelmedi. */
export function Loading() {
  return (
    <p className="sonuc" aria-live="polite">
      Yükleniyor…
    </p>
  );
}

/** İstek başarısız oldu: boş beyaz sayfa yerine anlaşılır bir mesaj. */
export function ErrorMessage({ message }: { message: string }) {
  return (
    <div className="hata-kutusu" role="alert">
      <p className="hata-mesaj-metni">{message}</p>
    </div>
  );
}
