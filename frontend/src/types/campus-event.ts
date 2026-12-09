export type Category = "Seminer" | "Atölye" | "Söyleşi" | "Yarışma";

/** Formdaki ve filtredeki sabit kategori listesi (backend'deki enum ile aynı). */
export const CATEGORIES: Category[] = ["Seminer", "Atölye", "Söyleşi", "Yarışma"];

/** API'den gelen etkinlik. */
export interface CampusEvent {
  _id: string; // MongoDB kimliği: id değil _id
  title: string;
  category: Category;
  capacity: number;
  date: string; // GG-AA-YYYY ("15-10-2026"), API böyle verir ve böyle bekler
  time: string; // SS:DD
  location: string;
  description: string;
  owner: string; // etkinliği oluşturan kullanıcının _id'si
  image?: string;
}

/** API'ye gönderilen gövde: _id ve owner yok (owner'ı backend token'dan belirler). */
export type EventPayload = Omit<CampusEvent, "_id" | "owner" | "image">;

/**
 * Formun verisi: input hep metin verdiği için kontenjan string,
 * tarih de input type="date" biçiminde (YYYY-AA-GG).
 */
export interface EventFormData {
  title: string;
  category: Category | "";
  capacity: string;
  date: string; // YYYY-AA-GG
  time: string;
  location: string;
  description: string;
}

/** Her alana en fazla bir hata mesajı. */
export type EventFormErrors = Partial<Record<keyof EventFormData, string>>;
