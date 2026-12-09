import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { getErrorMessage } from "../api/client";
import { getEvents } from "../api/event-service";
import type { CampusEvent, Category, EventFormData } from "../types/campus-event";
import { inputDateToApi } from "../utils/format-date";

interface EventsContextValue {
  events: CampusEvent[];
  loading: boolean; // ilk liste bekleniyor mu?
  error: string; // boşsa hata yok
  addEvent: (data: EventFormData) => void;
  updateEvent: (id: string, data: EventFormData) => void;
  deleteEvent: (id: string) => void;
}

const EventsContext = createContext<EventsContextValue | null>(null);

// toEvent: form verisini CampusEvent'e çevirir
function toEvent(_id: string, data: EventFormData): CampusEvent {
  return {
    _id,
    title: data.title.trim(),
    category: data.category as Category,
    capacity: Number(data.capacity),
    date: inputDateToApi(data.date),
    time: data.time,
    location: data.location.trim(),
    description: data.description.trim(),
    owner: "",
  };
}

export function EventsProvider({ children }: { children: ReactNode }) {
  // Başlangıç değeri sahte liste değil, boş dizi: veri API'den gelir.
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Bileşen ilk açıldığında listeyi bir kez iste. Bağımlılık dizisi []:
  // unutulursa her render'da yeni istek atılır, sonsuz döngü olur.
  useEffect(() => {
    let ignore = false; // StrictMode'da ikinci çalışma ya da kapanan bileşen için
    getEvents()
      .then((list) => {
        if (!ignore) setEvents(list);
      })
      .catch((err: unknown) => {
        if (!ignore) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  // Diziyi değiştirme (push/splice yok), yenisini kur
  function addEvent(data: EventFormData) {
    setEvents([...events, toEvent(`event-${Date.now()}`, data)]);
  }

  function updateEvent(id: string, data: EventFormData) {
    setEvents(events.map((e) => (e._id === id ? toEvent(id, data) : e)));
  }

  function deleteEvent(id: string) {
    setEvents(events.filter((e) => e._id !== id));
  }

  return (
    <EventsContext.Provider value={{ events, loading, error, addEvent, updateEvent, deleteEvent }}>
      {children}
    </EventsContext.Provider>
  );
}

export function useEvents() {
  const value = useContext(EventsContext);
  if (value === null) throw new Error("Provider yok");
  return value;
}
