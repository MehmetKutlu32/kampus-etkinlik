// API tarihi "GG-AA-YYYY" ("15-10-2026") verir ve öyle bekler.
// input type="date" ise "YYYY-AA-GG" ("2026-10-15") ister.

/** API → kutu: "15-10-2026" -> "2026-10-15" (düzenleme formunu doldururken). */
export function apiDateToInput(date: string): string {
  return date.split("-").reverse().join("-");
}

/** Kutu → API: "2026-10-15" -> "15-10-2026" (API'ye gönderirken). */
export function inputDateToApi(date: string): string {
  return date.split("-").reverse().join("-");
}

/** Ekranda gösterim: "15-10-2026" -> "15 Ekim 2026". */
export function formatDate(date: string): string {
  const [day, month, year] = date.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
