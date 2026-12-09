import { useState } from "react";
import EventFilter from "../components/events/EventFilter";
import EventList from "../components/events/EventList";
import { ErrorMessage, Loading } from "../components/common/Status";
import { useEvents } from "../context/EventsContext";
import type { Category } from "../types/campus-event";
import { filterByCategory, searchEvents } from "../utils/filter-events";

function EventsPage() {
  const { events, loading, error } = useEvents();
  // Arama metnini sadece bu sayfa kullanıyor: state burada kalır.
  const [searchText, setSearchText] = useState("");
  const [category, setCategory] = useState<Category | "">("");

  const categories = [...new Set(events.map((e) => e.category))];
  const filtered = filterByCategory(searchEvents(events, searchText), category);

  return (
    <>
      <h2>Tüm Etkinlikler</h2>
      <EventFilter
        searchText={searchText}
        category={category}
        categories={categories}
        onSearchChange={setSearchText}
        onCategoryChange={setCategory}
      />
      {/* Sırayla: yükleniyor mu? hata var mı? liste boş mu? değilse kartlar */}
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : events.length === 0 ? (
        <p className="sonuc">Henüz etkinlik yok.</p>
      ) : (
        <>
          {filtered.length > 0 && (
            <p className="filtre-sonuc" aria-live="polite">
              {filtered.length} etkinlik listeleniyor.
            </p>
          )}
          <EventList events={filtered} emptyText="Aramanıza uygun etkinlik bulunamadı." />
        </>
      )}
    </>
  );
}

export default EventsPage;
