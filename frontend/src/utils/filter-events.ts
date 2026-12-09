import type { CampusEvent } from "../types/campus-event";

// Arama ve kategori süzmesi artık backend'de (/events?search&category).

/** Tek etkinlik ya da undefined. */
export function findEventById(
  list: CampusEvent[],
  id: string,
): CampusEvent | undefined {
  return list.find((e) => e._id === id);
}
