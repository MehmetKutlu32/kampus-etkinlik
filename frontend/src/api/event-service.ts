import type { CampusEvent, EventPayload } from "../types/campus-event";
import { client } from "./client";

// Component'ler Axios'u doğrudan çağırmaz, bu fonksiyonları çağırır.
// Her biri ortak istemciyi kullanır ve yanıtın data kısmını döndürür.

export interface EventQuery {
  search?: string;
  category?: string;
}

/** GET /events (?search & ?category): süzmeyi backend yapar. */
export async function getEvents(query: EventQuery = {}): Promise<CampusEvent[]> {
  // Boş değerler gönderilmez: /events?search=&category= yerine /events
  const params: EventQuery = {};
  if (query.search?.trim()) params.search = query.search.trim();
  if (query.category) params.category = query.category;
  const response = await client.get<CampusEvent[]>("/events", { params });
  return response.data;
}

/** GET /events/upcoming: bugün ve sonrası, en yakın önce. */
export async function getUpcomingEvents(): Promise<CampusEvent[]> {
  const response = await client.get<CampusEvent[]>("/events/upcoming");
  return response.data;
}

/** GET /events/:id */
export async function getEventById(id: string): Promise<CampusEvent> {
  const response = await client.get<CampusEvent>(`/events/${id}`);
  return response.data;
}

/** POST /events (token gerekir; owner'ı backend token'dan belirler). */
export async function createEvent(payload: EventPayload): Promise<CampusEvent> {
  const response = await client.post<CampusEvent>("/events", payload);
  return response.data;
}

/** PATCH /events/:id (yalnızca sahibi). */
export async function updateEvent(id: string, payload: EventPayload): Promise<CampusEvent> {
  const response = await client.patch<CampusEvent>(`/events/${id}`, payload);
  return response.data;
}

/** DELETE /events/:id (yalnızca sahibi; 204 gövdesiz döner). */
export async function deleteEvent(id: string): Promise<void> {
  await client.delete(`/events/${id}`);
}
